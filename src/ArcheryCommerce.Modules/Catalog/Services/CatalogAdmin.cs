using System.ComponentModel.DataAnnotations;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Services;

public sealed class ProductEditModel
{
    public int? Id { get; set; }
    [Required(ErrorMessage = "Ürün adı gerekli."), StringLength(160)] public string Name { get; set; } = "";
    [StringLength(160), RegularExpression("^[a-z0-9]+(-[a-z0-9]+)*$", ErrorMessage = "Adres yalnızca küçük harf, rakam ve tire içerebilir.")]
    public string? Slug { get; set; }
    [StringLength(300)] public string Subtitle { get; set; } = "";
    [StringLength(8000)] public string Description { get; set; } = "";
    [Range(1, int.MaxValue, ErrorMessage = "Kategori seçin.")] public int CategoryId { get; set; }
    public bool IsPublished { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsSample { get; set; }
    public string ArtKind { get; set; } = ArtKinds.Bow;
    [RegularExpression("^#[0-9A-Fa-f]{6}$", ErrorMessage = "Renk #RRGGBB biçiminde olmalı.")] public string ArtColor { get; set; } = "#5A3420";
    [StringLength(500), Url(ErrorMessage = "Geçerli bir adres girin.")] public string? ImageUrl { get; set; }
    /// <summary>Ürün sayfasında açılacak 3D model; boşsa yok.</summary>
    [StringLength(40)] public string? Model3d { get; set; }
    public List<SpecRow> Specs { get; set; } = [];
    public List<VariantRow> Variants { get; set; } = [new()];

    public sealed class SpecRow
    {
        [StringLength(60)] public string Name { get; set; } = "";
        [StringLength(200)] public string Value { get; set; } = "";
    }

    public sealed class VariantRow
    {
        public int? Id { get; set; }
        [Required(ErrorMessage = "Stok kodu gerekli."), StringLength(64)] public string Sku { get; set; } = "";
        [Range(5, 120, ErrorMessage = "Çekiş ağırlığı 5–120 lb arasında olmalı.")] public int? DrawWeightLb { get; set; }
        [StringLength(10)] public string? Hand { get; set; }
        [StringLength(20)] public string? Size { get; set; }
        [StringLength(40)] public string? Color { get; set; }
        [Range(typeof(decimal), "0", "10000000", ErrorMessage = "Fiyat 0 veya üzeri olmalı.")] public decimal Price { get; set; }
        [Range(0, 100000, ErrorMessage = "Stok 0 veya üzeri olmalı.")] public int Stock { get; set; }
        public bool IsActive { get; set; } = true;
    }
}

public sealed class CategoryEditModel
{
    public int? Id { get; set; }
    [Required(ErrorMessage = "Kategori adı gerekli."), StringLength(120)] public string Name { get; set; } = "";
    [StringLength(120)] public string? Slug { get; set; }
    [StringLength(1000)] public string? Description { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    [StringLength(300)] public string FilterKeys { get; set; } = "";
    /// <summary>Boşsa ana kategori; doluysa bu kategorinin alt kategorisi.</summary>
    public int? ParentId { get; set; }
    /// <summary>Kategori sayfasının yanındaki filtre grupları, ekrandaki sırasıyla.</summary>
    public List<FilterSetting> Filters { get; set; } = [];
    /// <summary>Alt kategori kendi filtrelerini tutmaz, üst kategorininkini kullanır.</summary>
    public bool InheritFilters { get; set; }
}

public sealed record ProductRow(int Id, string Name, string Slug, string Category, bool IsPublished, bool IsSample,
    int VariantCount, int TotalStock, decimal? MinPrice, DateTimeOffset UpdatedAt);

public sealed record LowStockRow(int VariantId, int ProductId, string ProductName, string Label, string Sku, int Stock);

/// <summary>Satıcı paneli katalog işlemleri.</summary>
public sealed class CatalogAdmin(CatalogDbContext db, TimeProvider clock)
{
    public async Task<PagedResult<ProductRow>> ListProductsAsync(string? search, int? categoryId, int page, int pageSize = 25, CancellationToken ct = default)
    {
        var q = db.Products.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = "%" + TurkishText.Normalize(search) + "%";
            q = q.Where(p => EF.Functions.ILike(p.SearchText, pattern) || EF.Functions.ILike(p.Name, "%" + search + "%"));
        }
        if (categoryId is > 0) q = q.Where(p => p.CategoryId == categoryId);
        var total = await q.CountAsync(ct);
        page = Math.Max(1, page);
        var rows = await q.OrderByDescending(p => p.UpdatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => new ProductRow(p.Id, p.Name, p.Slug, p.Category!.Name, p.IsPublished, p.IsSample,
                p.Variants.Count, p.Variants.Sum(v => v.Stock), p.Variants.Where(v => v.IsActive).Min(v => (decimal?)v.Price), p.UpdatedAt))
            .ToListAsync(ct);
        return new PagedResult<ProductRow>(rows, total, page, pageSize);
    }

    public async Task<ProductEditModel?> GetProductAsync(int id, CancellationToken ct = default)
    {
        var p = await db.Products.AsNoTracking().Include(x => x.Specs).Include(x => x.Variants).AsSplitQuery()
            .FirstOrDefaultAsync(x => x.Id == id, ct);
        if (p is null) return null;
        return new ProductEditModel
        {
            Id = p.Id, Name = p.Name, Slug = p.Slug, Subtitle = p.Subtitle, Description = p.Description,
            CategoryId = p.CategoryId, IsPublished = p.IsPublished, IsFeatured = p.IsFeatured, IsSample = p.IsSample,
            ArtKind = p.ArtKind, ArtColor = p.ArtColor, ImageUrl = p.ImageUrl, Model3d = p.Model3d,
            Specs = p.Specs.OrderBy(s => s.SortOrder).Select(s => new ProductEditModel.SpecRow { Name = s.Name, Value = s.Value }).ToList(),
            Variants = p.Variants.OrderBy(v => v.DrawWeightLb).ThenBy(v => v.Hand).ThenBy(v => v.Id).Select(v => new ProductEditModel.VariantRow
            {
                Id = v.Id, Sku = v.Sku, DrawWeightLb = v.DrawWeightLb, Hand = v.Hand, Size = v.Size, Color = v.Color,
                Price = v.Price, Stock = v.Stock, IsActive = v.IsActive,
            }).ToList(),
        };
    }

    public async Task<Result<int>> SaveProductAsync(ProductEditModel m, CancellationToken ct = default)
    {
        if (m.Variants.Count == 0) return Result<int>.Fail("En az bir varyant (stok kodu ve fiyat) gerekli.");
        var skus = m.Variants.Select(v => v.Sku.Trim()).ToList();
        if (skus.Distinct(StringComparer.OrdinalIgnoreCase).Count() != skus.Count) return Result<int>.Fail("Aynı stok kodu birden fazla varyantta kullanılmış.");
        var category = await db.Categories.FirstOrDefaultAsync(c => c.Id == m.CategoryId, ct);
        if (category is null) return Result<int>.Fail("Seçilen kategori bulunamadı.");

        var slug = string.IsNullOrWhiteSpace(m.Slug) ? TurkishText.Slugify(m.Name) : m.Slug.Trim();
        if (await db.Products.AnyAsync(p => p.Slug == slug && p.Id != m.Id, ct)) return Result<int>.Fail($"\"{slug}\" adresi başka bir üründe kullanılıyor.");
        var taken = await db.Variants.Where(v => skus.Contains(v.Sku) && v.ProductId != m.Id).Select(v => v.Sku).FirstOrDefaultAsync(ct);
        if (taken is not null) return Result<int>.Fail($"\"{taken}\" stok kodu başka bir üründe kullanılıyor.");

        var now = clock.GetUtcNow();
        Product p;
        if (m.Id is { } id)
        {
            p = await db.Products.Include(x => x.Specs).Include(x => x.Variants).AsSplitQuery().FirstOrDefaultAsync(x => x.Id == id, ct)
                ?? throw new InvalidOperationException("Ürün bulunamadı.");
        }
        else
        {
            p = new Product { Name = m.Name, Slug = slug, CreatedAt = now };
            db.Products.Add(p);
        }

        p.Name = m.Name.Trim(); p.Slug = slug; p.Subtitle = m.Subtitle.Trim(); p.Description = m.Description.Trim();
        p.CategoryId = m.CategoryId; p.IsPublished = m.IsPublished; p.IsFeatured = m.IsFeatured; p.IsSample = m.IsSample;
        p.ArtKind = ArtKinds.Labels.ContainsKey(m.ArtKind) ? m.ArtKind : ArtKinds.Bow;
        p.ArtColor = m.ArtColor; p.ImageUrl = string.IsNullOrWhiteSpace(m.ImageUrl) ? null : m.ImageUrl.Trim(); p.UpdatedAt = now;
        p.Model3d = string.IsNullOrWhiteSpace(m.Model3d) ? null : ConfiguratorService.Models.ContainsKey(m.Model3d) ? m.Model3d : null;

        p.Specs.Clear();
        var order = 0;
        foreach (var s in m.Specs.Where(s => !string.IsNullOrWhiteSpace(s.Name) && !string.IsNullOrWhiteSpace(s.Value)))
            p.Specs.Add(new ProductSpec { Name = s.Name.Trim(), Value = s.Value.Trim(), SortOrder = order++ });

        var keep = m.Variants.Where(v => v.Id is not null).Select(v => v.Id!.Value).ToHashSet();
        p.Variants.RemoveAll(v => !keep.Contains(v.Id));
        foreach (var row in m.Variants)
        {
            var v = row.Id is { } vid ? p.Variants.First(x => x.Id == vid) : null;
            if (v is null) { v = new ProductVariant { Sku = row.Sku }; p.Variants.Add(v); }
            v.Sku = row.Sku.Trim(); v.DrawWeightLb = row.DrawWeightLb; v.Hand = Clean(row.Hand); v.Size = Clean(row.Size);
            v.Color = Clean(row.Color); v.Price = row.Price; v.Stock = row.Stock; v.IsActive = row.IsActive;
        }

        p.SearchText = SearchIndex.Build(p, category.Name);
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateConcurrencyException)
        {
            return Result<int>.Fail("Bu ürün siz düzenlerken değişti (ör. bir sipariş stoğu düşürdü). Sayfayı yenileyip tekrar deneyin.");
        }
        return Result<int>.Ok(p.Id);
    }

    public async Task<Result> DeleteProductAsync(int id, CancellationToken ct = default)
    {
        var n = await db.Products.Where(p => p.Id == id).ExecuteDeleteAsync(ct);
        return n == 0 ? Result.Fail("Ürün bulunamadı.") : Result.Ok();
    }

    public async Task<Result> SetStockAsync(int variantId, int stock, CancellationToken ct = default)
    {
        if (stock < 0) return Result.Fail("Stok negatif olamaz.");
        var n = await db.Variants.Where(v => v.Id == variantId).ExecuteUpdateAsync(s => s.SetProperty(v => v.Stock, stock), ct);
        return n == 0 ? Result.Fail("Varyant bulunamadı.") : Result.Ok();
    }

    public Task<List<LowStockRow>> GetLowStockAsync(int threshold, int take, CancellationToken ct = default) =>
        db.Variants.AsNoTracking().Where(v => v.IsActive && v.Stock <= threshold && v.Product!.IsPublished)
            .OrderBy(v => v.Stock).Take(take)
            .Select(v => new LowStockRow(v.Id, v.ProductId, v.Product!.Name,
                (v.DrawWeightLb != null ? v.DrawWeightLb + " lb " : "") + (v.Hand ?? "") + " " + (v.Size ?? "") + " " + (v.Color ?? ""),
                v.Sku, v.Stock))
            .ToListAsync(ct);

    public async Task<(int Products, int Published, int Variants, int OutOfStock)> GetStatsAsync(CancellationToken ct = default) =>
        (await db.Products.CountAsync(ct), await db.Products.CountAsync(p => p.IsPublished, ct),
         await db.Variants.CountAsync(ct), await db.Variants.CountAsync(v => v.IsActive && v.Stock == 0, ct));

    // ---- kategoriler ----
    public Task<List<Category>> ListCategoriesAsync(CancellationToken ct = default) =>
        db.Categories.AsNoTracking().OrderBy(c => c.SortOrder).ThenBy(c => c.Name).ToListAsync(ct);

    /// <summary>Ana kategorileri sırayla, her birinin altına kendi alt kategorilerini dizer.</summary>
    public static List<Category> OrderAsTree(IReadOnlyList<Category> all)
    {
        static IOrderedEnumerable<Category> Sort(IEnumerable<Category> x) => x.OrderBy(c => c.SortOrder).ThenBy(c => c.Name);
        var ids = all.Select(c => c.Id).ToHashSet();
        var list = new List<Category>();
        foreach (var top in Sort(all.Where(c => c.ParentId is null || !ids.Contains(c.ParentId.Value))))
        {
            list.Add(top);
            list.AddRange(Sort(all.Where(c => c.ParentId == top.Id)));
        }
        return list;
    }

    public async Task<Result<int>> SaveCategoryAsync(CategoryEditModel m, CancellationToken ct = default)
    {
        var slug = string.IsNullOrWhiteSpace(m.Slug) ? TurkishText.Slugify(m.Name) : TurkishText.Slugify(m.Slug);
        if (await db.Categories.AnyAsync(c => c.Slug == slug && c.Id != m.Id, ct)) return Result<int>.Fail($"\"{slug}\" adresi kullanılıyor.");
        int? parentId = m.ParentId is > 0 ? m.ParentId : null;
        if (parentId is { } pid)
        {
            if (pid == m.Id) return Result<int>.Fail("Kategori kendisinin alt kategorisi olamaz.");
            var parent = await db.Categories.AsNoTracking().FirstOrDefaultAsync(x => x.Id == pid, ct);
            if (parent is null) return Result<int>.Fail("Seçilen üst kategori bulunamadı.");
            if (parent.ParentId is not null) return Result<int>.Fail("Üst kategori olarak yalnızca ana kategoriler seçilebilir (tek seviye alt kategori).");
            if (m.Id is { } self && await db.Categories.AnyAsync(x => x.ParentId == self, ct))
                return Result<int>.Fail("Bu kategorinin kendi alt kategorileri var; önce onları taşıyın, sonra bunu alt kategori yapın.");
        }
        var c = m.Id is { } id ? await db.Categories.FirstAsync(x => x.Id == id, ct) : db.Categories.Add(new Category { Name = m.Name, Slug = slug }).Entity;
        c.Name = m.Name.Trim(); c.Slug = slug; c.Description = m.Description?.Trim(); c.SortOrder = m.SortOrder; c.IsActive = m.IsActive;
        c.ParentId = parentId;
        var inherit = parentId is not null && m.InheritFilters;
        if (inherit) { c.FilterConfig = null; c.FilterKeys = ""; }
        else
        {
            var check = ValidateFilters(m.Filters);
            if (check is not null) return Result<int>.Fail(check);
            c.FilterConfig = CategoryFilters.Serialize(m.Filters);
            c.FilterKeys = string.Join(',', m.Filters.Where(f => f.Kind == FilterSetting.Spec && f.Visible).Select(f => f.SpecName!.Trim()));
        }
        await db.SaveChangesAsync(ct);
        return Result<int>.Ok(c.Id);
    }

    /// <summary>Panelde düzenlemek için kategorinin geçerli filtre grupları (kaydedilmemişse varsayılanlar).</summary>
    public static List<FilterSetting> FiltersFor(Category c) => CategoryFilters.For(c).Select(f => f.Clone()).ToList();

    /// <summary>Kategorideki (ana kategoriyse alt kategorileriyle) ürünlerden gelen seçenekler; panelde gizle/göster için.</summary>
    public async Task<Dictionary<string, List<string>>> GetFilterOptionsAsync(int? categoryId, CancellationToken ct = default)
    {
        if (categoryId is not { } id) return CatalogQueries.OptionValues([]);
        var ids = await db.Categories.Where(c => c.Id == id || c.ParentId == id).Select(c => c.Id).ToListAsync(ct);
        var products = await db.Products.AsNoTracking().Where(p => ids.Contains(p.CategoryId))
            .Include(p => p.Specs).Include(p => p.Variants).AsSplitQuery().ToListAsync(ct);
        return CatalogQueries.OptionValues(products);
    }

    private static string? ValidateFilters(List<FilterSetting> filters)
    {
        string[] kinds = [FilterSetting.Lb, FilterSetting.Hand, FilterSetting.Size, FilterSetting.Color, FilterSetting.Stock, FilterSetting.Spec];
        if (filters.Count > 20) return "En fazla 20 filtre grubu eklenebilir.";
        foreach (var f in filters)
        {
            if (!kinds.Contains(f.Kind)) return "Bilinmeyen filtre türü.";
            if (f.Kind == FilterSetting.Spec && string.IsNullOrWhiteSpace(f.SpecName)) return "Ürün özelliği filtresinde özellik adı boş olamaz.";
            f.SpecName = f.Kind == FilterSetting.Spec ? f.SpecName!.Trim() : null;
            f.Label = string.IsNullOrWhiteSpace(f.Label) ? (f.SpecName ?? FilterSetting.DefaultLabel(f.Kind)) : f.Label.Trim();
            if (f.Label.Length > 60) return "Filtre başlığı en fazla 60 karakter.";
            f.Hidden = f.Hidden.Where(h => !string.IsNullOrWhiteSpace(h)).Distinct().ToList();
            if (f.Kind != FilterSetting.Lb) f.Ranges = [];
            foreach (var r in f.Ranges)
            {
                if (r.Min < 0 || r.Max > 999 || r.Min > r.Max) return $"Çekiş ağırlığı aralığı geçersiz: {r.Min}–{r.Max} lb (0–999, alt değer üst değerden büyük olamaz).";
                r.Label = string.IsNullOrWhiteSpace(r.Label) ? $"{r.Min}–{r.Max} lb" : r.Label.Trim();
            }
        }
        var groups = filters.GroupBy(f => f.Key).FirstOrDefault(g => g.Count() > 1);
        if (groups is not null) return $"\"{groups.First().Label}\" filtresi iki kez eklenmiş.";
        return null;
    }

    public async Task<Result> DeleteCategoryAsync(int id, CancellationToken ct = default)
    {
        if (await db.Products.AnyAsync(p => p.CategoryId == id, ct)) return Result.Fail("Bu kategoride ürün var. Önce ürünleri başka kategoriye taşıyın.");
        if (await db.Categories.AnyAsync(c => c.ParentId == id, ct)) return Result.Fail("Bu kategorinin alt kategorileri var. Önce onları silin ya da başka bir üst kategoriye taşıyın.");
        await db.Categories.Where(c => c.Id == id).ExecuteDeleteAsync(ct);
        return Result.Ok();
    }

    private static string? Clean(string? s) => string.IsNullOrWhiteSpace(s) ? null : s.Trim();
}
