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
        b.Entity<CartLine>(e => e.HasIndex(x => new { x.CartId, x.VariantId }).IsUnique());
    }
}

public sealed class ShippingOptions
{
    public decimal FlatFee { get; set; } = 189m;
    public decimal FreeThreshold { get; set; } = 5000m;
}

public sealed record CartLineView(int VariantId, int ProductId, string ProductName, string ProductSlug, string VariantLabel,
    string Sku, decimal UnitPrice, int Quantity, int Stock, bool IsAvailable, string ArtKind, string ArtColor, string? ImageUrl)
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
    Task<Result<Guid>> AddAsync(Guid? cartId, int variantId, int quantity, CancellationToken ct = default);
    Task<Result> SetQuantityAsync(Guid cartId, int variantId, int quantity, CancellationToken ct = default);
    Task RemoveAsync(Guid cartId, int variantId, CancellationToken ct = default);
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
        var lines = cart.Lines.OrderBy(l => l.Id)
            .Where(l => variants.ContainsKey(l.VariantId))
            .Select(l =>
            {
                var v = variants[l.VariantId];
                return new CartLineView(v.VariantId, v.ProductId, v.ProductName, v.ProductSlug, v.VariantLabel, v.Sku,
                    v.UnitPrice, l.Quantity, v.Stock, v.IsAvailable, v.ArtKind, v.ArtColor, v.ImageUrl);
            }).ToList();
        var subtotal = lines.Where(l => l.IsAvailable).Sum(l => l.LineTotal);
        return new CartView(cart.Id, lines, subtotal, ShippingFor(subtotal, opts), opts.FreeThreshold);
    }

    public static decimal ShippingFor(decimal subtotal, ShippingOptions opts) =>
        subtotal <= 0 || subtotal >= opts.FreeThreshold ? 0 : opts.FlatFee;

    public async Task<int> CountAsync(Guid? cartId, CancellationToken ct = default) =>
        cartId is null ? 0 : await db.Set<CartLine>().Where(l => l.CartId == cartId).SumAsync(l => (int?)l.Quantity, ct) ?? 0;

    public async Task<Result<Guid>> AddAsync(Guid? cartId, int variantId, int quantity, CancellationToken ct = default)
    {
        if (quantity < 1) return Result<Guid>.Fail("Adet en az 1 olmalı.");
        var variants = await catalog.GetVariantsAsync([variantId], ct);
        if (!variants.TryGetValue(variantId, out var v) || !v.IsAvailable) return Result<Guid>.Fail("Bu ürün şu an satışta değil.");
        if (v.Stock <= 0) return Result<Guid>.Fail("Bu seçenek stokta yok.");

        var now = clock.GetUtcNow();
        var cart = cartId is null ? null : await db.Carts.Include(c => c.Lines).FirstOrDefaultAsync(c => c.Id == cartId, ct);
        if (cart is null)
        {
            cart = new ShoppingCart { Id = Guid.NewGuid(), CreatedAt = now };
            db.Carts.Add(cart);
        }
        var line = cart.Lines.FirstOrDefault(l => l.VariantId == variantId);
        var desired = (line?.Quantity ?? 0) + quantity;
        var capped = Math.Min(desired, Math.Min(MaxQuantityPerLine, v.Stock));
        if (line is null) cart.Lines.Add(new CartLine { VariantId = variantId, Quantity = capped });
        else line.Quantity = capped;
        cart.UpdatedAt = now;
        await db.SaveChangesAsync(ct);
        return capped < desired
            ? new Result<Guid>(true, cart.Id, $"Stok sınırı nedeniyle heybeye {capped} adet eklendi.")
            : Result<Guid>.Ok(cart.Id);
    }

    public async Task<Result> SetQuantityAsync(Guid cartId, int variantId, int quantity, CancellationToken ct = default)
    {
        if (quantity <= 0) { await RemoveAsync(cartId, variantId, ct); return Result.Ok(); }
        var variants = await catalog.GetVariantsAsync([variantId], ct);
        var stock = variants.TryGetValue(variantId, out var v) ? v.Stock : 0;
        var capped = Math.Min(quantity, Math.Min(MaxQuantityPerLine, Math.Max(stock, 1)));
        await db.Set<CartLine>().Where(l => l.CartId == cartId && l.VariantId == variantId)
            .ExecuteUpdateAsync(s => s.SetProperty(l => l.Quantity, capped), ct);
        return capped < quantity ? Result.Fail($"Bu üründen en fazla {capped} adet alabilirsin.") : Result.Ok();
    }

    public Task RemoveAsync(Guid cartId, int variantId, CancellationToken ct = default) =>
        db.Set<CartLine>().Where(l => l.CartId == cartId && l.VariantId == variantId).ExecuteDeleteAsync(ct);

    public Task ClearAsync(Guid cartId, CancellationToken ct = default) =>
        db.Set<CartLine>().Where(l => l.CartId == cartId).ExecuteDeleteAsync(ct);
}
