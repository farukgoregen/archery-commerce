using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Services;

/// <summary>Diğer modüllerin (Cart, Ordering) kataloğa erişebildiği tek yüzey.</summary>
public interface ICatalogApi
{
    Task<IReadOnlyDictionary<int, VariantSnapshot>> GetVariantsAsync(IEnumerable<int> variantIds, CancellationToken ct = default);

    /// <summary>Stoğu atomik olarak düşer. Herhangi bir satırda yeterli stok yoksa hiçbirini düşmez.</summary>
    Task<bool> TryReserveStockAsync(IReadOnlyCollection<(int VariantId, int Quantity)> lines, CancellationToken ct = default);

    Task ReleaseStockAsync(IReadOnlyCollection<(int VariantId, int Quantity)> lines, CancellationToken ct = default);

    /// <summary>Varyantın ürünü kişiselleştirilebiliyorsa seçimi doğrular ve ek ücreti hesaplar; değilse null döner (seçim yok sayılmaz, reddedilir).</summary>
    Task<Result<CustomizationQuote>?> QuoteCustomizationAsync(int variantId, string? json, CancellationToken ct = default);
}

public sealed record VariantSnapshot(
    int VariantId, int ProductId, string ProductName, string ProductSlug, string VariantLabel, string Sku,
    decimal UnitPrice, int Stock, bool IsAvailable, string ArtKind, string ArtColor, string? ImageUrl);

internal sealed class CatalogApi(CatalogDbContext db) : ICatalogApi
{
    public async Task<Result<CustomizationQuote>?> QuoteCustomizationAsync(int variantId, string? json, CancellationToken ct = default)
    {
        var model = await db.Variants.Where(v => v.Id == variantId).Select(v => v.Product!.Model3d).FirstOrDefaultAsync(ct);
        var svc = new ConfiguratorService(db);
        if (model is null || !await svc.HasOptionsAsync(model, ct))
            return string.IsNullOrWhiteSpace(json) ? null : Result<CustomizationQuote>.Fail("Bu ürün kişiselleştirilemiyor.");
        return await svc.QuoteAsync(model, ConfiguratorService.Parse(json), ct);
    }

    public async Task<IReadOnlyDictionary<int, VariantSnapshot>> GetVariantsAsync(IEnumerable<int> variantIds, CancellationToken ct = default)
    {
        var ids = variantIds.Distinct().ToArray();
        if (ids.Length == 0) return new Dictionary<int, VariantSnapshot>();
        var rows = await db.Variants.AsNoTracking().Include(v => v.Product)
            .Where(v => ids.Contains(v.Id)).ToListAsync(ct);
        return rows.ToDictionary(v => v.Id, v => new VariantSnapshot(
            v.Id, v.ProductId, v.Product!.Name, v.Product.Slug, v.Label, v.Sku, v.Price, v.Stock,
            v.IsActive && v.Product.IsPublished, v.Product.ArtKind, v.Product.ArtColor, v.Product.ImageUrl));
    }

    public async Task<bool> TryReserveStockAsync(IReadOnlyCollection<(int VariantId, int Quantity)> lines, CancellationToken ct = default)
    {
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        foreach (var (variantId, qty) in lines.OrderBy(l => l.VariantId)) // sabit kilit sırası: deadlock önlemi
        {
            var updated = await db.Variants
                .Where(v => v.Id == variantId && v.IsActive && v.Stock >= qty)
                .ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, v => v.Stock - qty), ct);
            if (updated == 0)
            {
                await tx.RollbackAsync(ct);
                return false;
            }
        }
        await tx.CommitAsync(ct);
        return true;
    }

    public async Task ReleaseStockAsync(IReadOnlyCollection<(int VariantId, int Quantity)> lines, CancellationToken ct = default)
    {
        foreach (var (variantId, qty) in lines)
            await db.Variants.Where(v => v.Id == variantId)
                .ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, v => v.Stock + qty), ct);
    }
}
