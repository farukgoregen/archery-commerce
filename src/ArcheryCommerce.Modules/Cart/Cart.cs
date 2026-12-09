using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace ArcheryCommerce.Cart;

public sealed class ShoppingCart
{
    public Guid Id { get; set; }
    public string? UserId { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public List<CartLine> Lines { get; set; } = [];
}

public sealed class CartLine
{
    public int Id { get; set; }
    public Guid CartId { get; set; }
    public int VariantId { get; set; }
    public int Quantity { get; set; }
    /// <summary>3D kişiselleştirme seçimi (sunucuda doğrulanmış, normalize JSON). Boşsa standart ürün.</summary>
    public string? Customization { get; set; }
}

public sealed class CartDbContext(DbContextOptions<CartDbContext> options) : DbContext(options)
{
    public const string Schema = "cart";
    public DbSet<ShoppingCart> Carts => Set<ShoppingCart>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema(Schema);
        b.Entity<ShoppingCart>(e =>
        {
            e.ToTable("Carts");
            e.Property(x => x.UserId).HasMaxLength(64);
            e.HasIndex(x => x.UserId);
            e.HasMany(x => x.Lines).WithOne().HasForeignKey(l => l.CartId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<CartLine>(e =>
        {
            // Aynı varyant farklı kişiselleştirmelerle ayrı satır olabilir; birleştirme kodda yapılır.
            e.HasIndex(x => new { x.CartId, x.VariantId });
            e.Property(x => x.Customization).HasMaxLength(4000);
        });
    }
}

public sealed class ShippingOptions
{
    public decimal FlatFee { get; set; } = 189m;
    public decimal FreeThreshold { get; set; } = 5000m;
}

public sealed record CartLineView(int VariantId, int ProductId, string ProductName, string ProductSlug, string VariantLabel,
    string Sku, decimal UnitPrice, int Quantity, int Stock, bool IsAvailable, string ArtKind, string ArtColor, string? ImageUrl,
    int LineId = 0, string? Customization = null, string? CustomizationJson = null, decimal CustomizationExtra = 0)
{
    public decimal LineTotal => UnitPrice * Quantity;
    public bool QuantityExceedsStock => Quantity > Stock;
}

public sealed record CartView(Guid? CartId, IReadOnlyList<CartLineView> Lines, decimal Subtotal, decimal Shipping, decimal FreeShippingThreshold)
{
    public static CartView Empty(decimal threshold) => new(null, [], 0, 0, threshold);
    public decimal Total => Subtotal + Shipping;
    public int ItemCount => Lines.Sum(l => l.Quantity);
    public bool IsEmpty => Lines.Count == 0;
    public bool HasProblems => Lines.Any(l => !l.IsAvailable || l.QuantityExceedsStock);
    public decimal RemainingForFreeShipping => Math.Max(0, FreeShippingThreshold - Subtotal);
}

public interface ICartService
{
    Task<CartView> GetAsync(Guid? cartId, CancellationToken ct = default);
    Task<int> CountAsync(Guid? cartId, CancellationToken ct = default);
    /// <param name="customization">3D seçim JSON'u; sunucuda doğrulanır ve ücreti hesaplanır.</param>
    Task<Result<Guid>> AddAsync(Guid? cartId, int variantId, int quantity, string? customization = null, CancellationToken ct = default);
    Task<Result> SetQuantityAsync(Guid cartId, int lineId, int quantity, CancellationToken ct = default);
    Task RemoveAsync(Guid cartId, int lineId, CancellationToken ct = default);
    Task ClearAsync(Guid cartId, CancellationToken ct = default);
}

/// <summary>Sepet her okunduğunda katalogdan güncel fiyat ve stokla yeniden fiyatlanır; istemciden fiyat alınmaz.</summary>
internal sealed class CartService(CartDbContext db, ICatalogApi catalog, IOptions<ShippingOptions> shipping, TimeProvider clock) : ICartService
{
    public const int MaxQuantityPerLine = 10;

    public async Task<CartView> GetAsync(Guid? cartId, CancellationToken ct = default)
    {
        var opts = shipping.Value;
        if (cartId is null) return CartView.Empty(opts.FreeThreshold);
        var cart = await db.Carts.AsNoTracking().Include(c => c.Lines).FirstOrDefaultAsync(c => c.Id == cartId, ct);
        if (cart is null || cart.Lines.Count == 0) return CartView.Empty(opts.FreeThreshold) with { CartId = cart?.Id };

        var variants = await catalog.GetVariantsAsync(cart.Lines.Select(l => l.VariantId), ct);
        var lines = new List<CartLineView>();
        foreach (var l in cart.Lines.OrderBy(l => l.Id).Where(l => variants.ContainsKey(l.VariantId)))
        {
            var v = variants[l.VariantId];
            decimal extra = 0; string? summary = null; var available = v.IsAvailable;
            if (l.Customization is not null)
            {
                // Kişiselleştirme ücreti her okumada güncel ücret tablosuyla yeniden hesaplanır.
                var q = await catalog.QuoteCustomizationAsync(l.VariantId, l.Customization, ct);
                if (q is { Succeeded: true, Value: { } quote }) { extra = quote.Extra; summary = quote.Summary; }
                else { available = false; summary = "Bu kişiselleştirme artık sunulmuyor; satırı kaldırıp yeniden seç."; }
            }
            lines.Add(new CartLineView(v.VariantId, v.ProductId, v.ProductName, v.ProductSlug, v.VariantLabel, v.Sku,
                v.UnitPrice + extra, l.Quantity, v.Stock, available, v.ArtKind, v.ArtColor, v.ImageUrl, l.Id, summary, l.Customization, extra));
        }
        var subtotal = lines.Where(l => l.IsAvailable).Sum(l => l.LineTotal);
        return new CartView(cart.Id, lines, subtotal, ShippingFor(subtotal, opts), opts.FreeThreshold);
    }

    public static decimal ShippingFor(decimal subtotal, ShippingOptions opts) =>
        subtotal <= 0 || subtotal >= opts.FreeThreshold ? 0 : opts.FlatFee;

    public async Task<int> CountAsync(Guid? cartId, CancellationToken ct = default) =>
        cartId is null ? 0 : await db.Set<CartLine>().Where(l => l.CartId == cartId).SumAsync(l => (int?)l.Quantity, ct) ?? 0;

    public async Task<Result<Guid>> AddAsync(Guid? cartId, int variantId, int quantity, string? customization = null, CancellationToken ct = default)
    {
        if (quantity < 1) return Result<Guid>.Fail("Adet en az 1 olmalı.");
        var variants = await catalog.GetVariantsAsync([variantId], ct);
        if (!variants.TryGetValue(variantId, out var v) || !v.IsAvailable) return Result<Guid>.Fail("Bu ürün şu an satışta değil.");
        if (v.Stock <= 0) return Result<Guid>.Fail("Bu seçenek stokta yok.");
        string? json = null;
        var quote = await catalog.QuoteCustomizationAsync(variantId, customization, ct);
        if (quote is not null)
        {
            if (!quote.Succeeded) return Result<Guid>.Fail(quote.Error ?? "Kişiselleştirme geçersiz.");
            json = quote.Value!.HasChanges ? quote.Value.Json : null; // standart seçim, standart satırla birleşir
        }

        var now = clock.GetUtcNow();
        var cart = cartId is null ? null : await db.Carts.Include(c => c.Lines).FirstOrDefaultAsync(c => c.Id == cartId, ct);
        if (cart is null)
        {
            cart = new ShoppingCart { Id = Guid.NewGuid(), CreatedAt = now };
            db.Carts.Add(cart);
        }
        var line = cart.Lines.FirstOrDefault(l => l.VariantId == variantId && l.Customization == json);
        var others = cart.Lines.Where(l => l.VariantId == variantId && l != line).Sum(l => l.Quantity);
        var desired = (line?.Quantity ?? 0) + quantity;
        var capped = Math.Min(desired, Math.Min(MaxQuantityPerLine, Math.Max(0, v.Stock - others)));
        if (capped <= 0) return Result<Guid>.Fail("Bu seçeneğin stoğundaki adetlerin hepsi zaten heybende.");
        if (line is null) cart.Lines.Add(new CartLine { VariantId = variantId, Quantity = capped, Customization = json });
        else line.Quantity = capped;
        cart.UpdatedAt = now;
        await db.SaveChangesAsync(ct);
        return capped < desired
            ? new Result<Guid>(true, cart.Id, $"Stok sınırı nedeniyle heybeye {capped} adet eklendi.")
            : Result<Guid>.Ok(cart.Id);
    }

    public async Task<Result> SetQuantityAsync(Guid cartId, int lineId, int quantity, CancellationToken ct = default)
    {
        if (quantity <= 0) { await RemoveAsync(cartId, lineId, ct); return Result.Ok(); }
        var line = await db.Set<CartLine>().AsNoTracking().FirstOrDefaultAsync(l => l.CartId == cartId && l.Id == lineId, ct);
        if (line is null) return Result.Fail("Bu satır heybende yok.");
        var variants = await catalog.GetVariantsAsync([line.VariantId], ct);
        var stock = variants.TryGetValue(line.VariantId, out var v) ? v.Stock : 0;
        var others = await db.Set<CartLine>().Where(l => l.CartId == cartId && l.VariantId == line.VariantId && l.Id != lineId).SumAsync(l => (int?)l.Quantity, ct) ?? 0;
        var capped = Math.Min(quantity, Math.Min(MaxQuantityPerLine, Math.Max(stock - others, 1)));
        await db.Set<CartLine>().Where(l => l.CartId == cartId && l.Id == lineId)
            .ExecuteUpdateAsync(s => s.SetProperty(l => l.Quantity, capped), ct);
        return capped < quantity ? Result.Fail($"Bu üründen en fazla {capped} adet alabilirsin.") : Result.Ok();
    }

    public Task RemoveAsync(Guid cartId, int lineId, CancellationToken ct = default) =>
        db.Set<CartLine>().Where(l => l.CartId == cartId && l.Id == lineId).ExecuteDeleteAsync(ct);

    public Task ClearAsync(Guid cartId, CancellationToken ct = default) =>
        db.Set<CartLine>().Where(l => l.CartId == cartId).ExecuteDeleteAsync(ct);
}
