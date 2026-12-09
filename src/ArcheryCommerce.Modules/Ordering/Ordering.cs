using System.ComponentModel.DataAnnotations;
using ArcheryCommerce.Cart;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Ordering;

public enum OrderStatus
{
    PendingPayment = 0,
    Paid = 1,
    Preparing = 2,
    Shipped = 3,
    Delivered = 4,
    Cancelled = 9,
}

public static class OrderStatusText
{
    public static string Label(OrderStatus s) => s switch
    {
        OrderStatus.PendingPayment => "Ödeme bekleniyor",
        OrderStatus.Paid => "Ödendi",
        OrderStatus.Preparing => "Hazırlanıyor",
        OrderStatus.Shipped => "Kargoda",
        OrderStatus.Delivered => "Teslim edildi",
        OrderStatus.Cancelled => "İptal edildi",
        _ => s.ToString(),
    };

    /// <summary>İzin verilen durum geçişleri. Ödeme entegrasyonu gelene kadar "Ödendi"yi satıcı işaretler.</summary>
    public static IReadOnlyList<OrderStatus> NextOptions(OrderStatus s) => s switch
    {
        OrderStatus.PendingPayment => [OrderStatus.Paid, OrderStatus.Cancelled],
        OrderStatus.Paid => [OrderStatus.Preparing, OrderStatus.Cancelled],
        OrderStatus.Preparing => [OrderStatus.Shipped, OrderStatus.Cancelled],
        OrderStatus.Shipped => [OrderStatus.Delivered],
        _ => [],
    };
}

public sealed class ShippingAddress
{
    public string FullName { get; set; } = "";
    public string Phone { get; set; } = "";
    public string Line1 { get; set; } = "";
    public string District { get; set; } = "";
    public string City { get; set; } = "";
    public string? PostalCode { get; set; }
}

public sealed class Order
{
    public int Id { get; set; }
    public string Number { get; set; } = "";
    public string? UserId { get; set; }
    public string Email { get; set; } = "";
    public ShippingAddress Address { get; set; } = new();
    public OrderStatus Status { get; set; }
    public decimal Subtotal { get; set; }
    public decimal ShippingFee { get; set; }
    public decimal Total { get; set; }
    public string? CustomerNote { get; set; }
    public string? TrackingNumber { get; set; }
    /// <summary>Ön bilgilendirme ve mesafeli satış onayının zamanı ve metin sürümü.</summary>
    public DateTimeOffset TermsAcceptedAt { get; set; }
    public string TermsVersion { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public List<OrderLine> Lines { get; set; } = [];
    public List<OrderStatusChange> History { get; set; } = [];
}

public sealed class OrderLine
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public int VariantId { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = "";
    public string ProductSlug { get; set; } = "";
    public string VariantLabel { get; set; } = "";
    public string Sku { get; set; } = "";
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal LineTotal { get; set; }
    public string ArtKind { get; set; } = "";
    public string ArtColor { get; set; } = "";
    /// <summary>Kişiselleştirme özeti (sipariş anındaki hâli; ör. "Kapak: Lacivert; Kapakta isim: Ali").</summary>
    public string? Customization { get; set; }
    /// <summary>Üretim için doğrulanmış seçim JSON'u.</summary>
    public string? CustomizationJson { get; set; }
}

public sealed class OrderStatusChange
{
    public int Id { get; set; }
    public int OrderId { get; set; }
    public OrderStatus From { get; set; }
    public OrderStatus To { get; set; }
    public string ChangedBy { get; set; } = "";
    public DateTimeOffset ChangedAt { get; set; }
}

public sealed class OrderingDbContext(DbContextOptions<OrderingDbContext> options) : DbContext(options)
{
    public const string Schema = "ordering";
    public DbSet<Order> Orders => Set<Order>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.HasDefaultSchema(Schema);
        b.Entity<Order>(e =>
        {
            e.Property(x => x.Number).HasMaxLength(32);
            e.HasIndex(x => x.Number).IsUnique();
            e.Property(x => x.UserId).HasMaxLength(64);
            e.HasIndex(x => x.UserId);
            e.Property(x => x.Email).HasMaxLength(256);
            e.HasIndex(x => x.Email);
            e.Property(x => x.Subtotal).HasPrecision(18, 2);
            e.Property(x => x.ShippingFee).HasPrecision(18, 2);
            e.Property(x => x.Total).HasPrecision(18, 2);
            e.Property(x => x.CustomerNote).HasMaxLength(1000);
            e.Property(x => x.TrackingNumber).HasMaxLength(64);
            e.Property(x => x.TermsVersion).HasMaxLength(32);
            e.HasIndex(x => new { x.Status, x.CreatedAt });
            e.OwnsOne(x => x.Address, a =>
            {
                a.Property(p => p.FullName).HasMaxLength(120);
                a.Property(p => p.Phone).HasMaxLength(32);
                a.Property(p => p.Line1).HasMaxLength(300);
                a.Property(p => p.District).HasMaxLength(80);
                a.Property(p => p.City).HasMaxLength(80);
                a.Property(p => p.PostalCode).HasMaxLength(10);
            });
            e.HasMany(x => x.Lines).WithOne().HasForeignKey(l => l.OrderId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.History).WithOne().HasForeignKey(h => h.OrderId).OnDelete(DeleteBehavior.Cascade);
        });
        b.Entity<OrderLine>(e =>
        {
            e.Property(x => x.UnitPrice).HasPrecision(18, 2);
            e.Property(x => x.LineTotal).HasPrecision(18, 2);
            e.Property(x => x.ProductName).HasMaxLength(160);
            e.Property(x => x.ProductSlug).HasMaxLength(160);
            e.Property(x => x.VariantLabel).HasMaxLength(120);
            e.Property(x => x.Sku).HasMaxLength(64);
            e.Property(x => x.ArtKind).HasMaxLength(20);
            e.Property(x => x.ArtColor).HasMaxLength(9);
            e.Property(x => x.Customization).HasMaxLength(1000);
            e.Property(x => x.CustomizationJson).HasMaxLength(4000);
        });
        b.Entity<OrderStatusChange>(e => e.Property(x => x.ChangedBy).HasMaxLength(256));
    }
}

public sealed class CheckoutInput
{
    [Required(ErrorMessage = "E-posta adresini yaz."), EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi yaz."), StringLength(256)]
    public string Email { get; set; } = "";
    [Required(ErrorMessage = "Ad soyad gerekli."), StringLength(120)] public string FullName { get; set; } = "";
    [Required(ErrorMessage = "Telefon numarası gerekli."), RegularExpression(@"^[0-9 +()-]{10,20}$", ErrorMessage = "Telefonu 05xx xxx xx xx biçiminde yaz.")]
    public string Phone { get; set; } = "";
    [Required(ErrorMessage = "Adres gerekli."), StringLength(300, MinimumLength = 10, ErrorMessage = "Adresi mahalle, sokak ve numara ile yaz.")]
    public string Line1 { get; set; } = "";
    [Required(ErrorMessage = "İlçe gerekli."), StringLength(80)] public string District { get; set; } = "";
    [Required(ErrorMessage = "İl gerekli."), StringLength(80)] public string City { get; set; } = "";
    [RegularExpression(@"^\d{5}$", ErrorMessage = "Posta kodu 5 haneli olmalı.")] public string? PostalCode { get; set; }
    [StringLength(1000)] public string? Note { get; set; }
    [Range(typeof(bool), "true", "true", ErrorMessage = "Devam etmek için ön bilgilendirme formunu ve mesafeli satış sözleşmesini onayla.")]
    public bool AcceptTerms { get; set; }
}

public sealed record OrderSummary(int Id, string Number, string Email, string CustomerName, OrderStatus Status, decimal Total, int ItemCount, DateTimeOffset CreatedAt);

public sealed class OrderService(OrderingDbContext db, ICartService carts, ICatalogApi catalog, TimeProvider clock)
{
    /// <summary>Sözleşme metinleri hukuk incelemesinden geçince sürüm artırılır.</summary>
    public const string CurrentTermsVersion = "taslak-2026-12";

    public async Task<Result<Order>> PlaceOrderAsync(Guid cartId, CheckoutInput input, string? userId, CancellationToken ct = default)
    {
        if (!input.AcceptTerms) return Result<Order>.Fail("Sözleşme onayı gerekli.");
        var cart = await carts.GetAsync(cartId, ct);
        if (cart.IsEmpty) return Result<Order>.Fail("Heyben boş.");
        if (cart.HasProblems) return Result<Order>.Fail("Heybendeki bazı ürünlerin stoğu veya satış durumu değişti. Heybeni kontrol edip tekrar dene.");

        var reservation = cart.Lines.Select(l => (l.VariantId, l.Quantity)).ToList();
        if (!await catalog.TryReserveStockAsync(reservation, ct))
            return Result<Order>.Fail("Bu sırada bir ürünün stoğu tükendi. Heybeni kontrol edip tekrar dene.");

        var now = clock.GetUtcNow();
        var order = new Order
        {
            UserId = userId,
            Email = input.Email.Trim().ToLowerInvariant(),
            Address = new ShippingAddress
            {
                FullName = input.FullName.Trim(), Phone = input.Phone.Trim(), Line1 = input.Line1.Trim(),
                District = input.District.Trim(), City = input.City.Trim(), PostalCode = input.PostalCode?.Trim(),
            },
            Status = OrderStatus.PendingPayment,
            Subtotal = cart.Subtotal, ShippingFee = cart.Shipping, Total = cart.Total,
            CustomerNote = string.IsNullOrWhiteSpace(input.Note) ? null : input.Note.Trim(),
            TermsAcceptedAt = now, TermsVersion = CurrentTermsVersion,
            CreatedAt = now, UpdatedAt = now,
            Lines = cart.Lines.Select(l => new OrderLine
            {
                VariantId = l.VariantId, ProductId = l.ProductId, ProductName = l.ProductName, ProductSlug = l.ProductSlug,
                VariantLabel = l.VariantLabel, Sku = l.Sku, UnitPrice = l.UnitPrice, Quantity = l.Quantity, LineTotal = l.LineTotal,
                ArtKind = l.ArtKind, ArtColor = l.ArtColor,
                Customization = l.CustomizationJson is null ? null : l.Customization, CustomizationJson = l.CustomizationJson,
            }).ToList(),
        };

        try
        {
            await using var tx = await db.Database.BeginTransactionAsync(ct);
            db.Orders.Add(order);
            await db.SaveChangesAsync(ct);
            order.Number = $"AC-{now:yyyy}-{order.Id:D6}";
            await db.SaveChangesAsync(ct);
            await tx.CommitAsync(ct);
        }
        catch
        {
            await catalog.ReleaseStockAsync(reservation, CancellationToken.None);
            throw;
        }

        await carts.ClearAsync(cartId, ct);
        return Result<Order>.Ok(order);
    }

    public Task<Order?> GetByNumberAsync(string number, CancellationToken ct = default) =>
        db.Orders.AsNoTracking().Include(o => o.Lines).Include(o => o.History).AsSplitQuery().FirstOrDefaultAsync(o => o.Number == number, ct);

    /// <summary>Misafir sipariş takibi: sipariş numarası ve e-posta birlikte eşleşmeli.</summary>
    public async Task<Order?> FindForGuestAsync(string number, string email, CancellationToken ct = default)
    {
        var o = await GetByNumberAsync(number.Trim().ToUpperInvariant(), ct);
        return o is not null && string.Equals(o.Email, email.Trim(), StringComparison.OrdinalIgnoreCase) ? o : null;
    }

    public Task<List<Order>> ListForUserAsync(string userId, CancellationToken ct = default) =>
        db.Orders.AsNoTracking().Include(o => o.Lines).Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt).AsSplitQuery().ToListAsync(ct);

    public async Task<PagedResult<OrderSummary>> ListAsync(OrderStatus? status, string? search, int page, int pageSize = 25, CancellationToken ct = default)
    {
        var q = db.Orders.AsNoTracking().AsQueryable();
        if (status is { } s) q = q.Where(o => o.Status == s);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var t = search.Trim();
            q = q.Where(o => o.Number.Contains(t.ToUpper()) || EF.Functions.ILike(o.Email, "%" + t + "%") || EF.Functions.ILike(o.Address.FullName, "%" + t + "%"));
        }
        var total = await q.CountAsync(ct);
        page = Math.Max(1, page);
        var items = await q.OrderByDescending(o => o.CreatedAt).Skip((page - 1) * pageSize).Take(pageSize)
            .Select(o => new OrderSummary(o.Id, o.Number, o.Email, o.Address.FullName, o.Status, o.Total, o.Lines.Sum(l => l.Quantity), o.CreatedAt))
            .ToListAsync(ct);
        return new PagedResult<OrderSummary>(items, total, page, pageSize);
    }

    public Task<Order?> GetAsync(int id, CancellationToken ct = default) =>
        db.Orders.AsNoTracking().Include(o => o.Lines).Include(o => o.History).AsSplitQuery().FirstOrDefaultAsync(o => o.Id == id, ct);

    public async Task<Result> ChangeStatusAsync(int id, OrderStatus to, string changedBy, string? trackingNumber, CancellationToken ct = default)
    {
        var o = await db.Orders.Include(x => x.Lines).FirstOrDefaultAsync(x => x.Id == id, ct);
        if (o is null) return Result.Fail("Sipariş bulunamadı.");
        if (!OrderStatusText.NextOptions(o.Status).Contains(to))
            return Result.Fail($"\"{OrderStatusText.Label(o.Status)}\" durumundan \"{OrderStatusText.Label(to)}\" durumuna geçilemez.");
        if (to == OrderStatus.Shipped && string.IsNullOrWhiteSpace(trackingNumber))
            return Result.Fail("Kargoya verirken takip numarası gir.");

        var now = clock.GetUtcNow();
        o.History.Add(new OrderStatusChange { From = o.Status, To = to, ChangedBy = changedBy, ChangedAt = now });
        o.Status = to;
        o.UpdatedAt = now;
        if (to == OrderStatus.Shipped) o.TrackingNumber = trackingNumber!.Trim();
        await db.SaveChangesAsync(ct);

        if (to == OrderStatus.Cancelled)
            await catalog.ReleaseStockAsync(o.Lines.Select(l => (l.VariantId, l.Quantity)).ToList(), ct);
        return Result.Ok();
    }

    public async Task<(int Pending, int ToShip, decimal Last30Revenue, int Last30Orders)> GetStatsAsync(CancellationToken ct = default)
    {
        var since = clock.GetUtcNow().AddDays(-30);
        var recent = db.Orders.Where(o => o.CreatedAt >= since && o.Status != OrderStatus.Cancelled);
        return (await db.Orders.CountAsync(o => o.Status == OrderStatus.PendingPayment, ct),
                await db.Orders.CountAsync(o => o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing, ct),
                await recent.Where(o => o.Status != OrderStatus.PendingPayment).SumAsync(o => (decimal?)o.Total, ct) ?? 0,
                await recent.CountAsync(ct));
    }
}
