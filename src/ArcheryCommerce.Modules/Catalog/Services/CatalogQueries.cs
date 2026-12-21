using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.SharedKernel;
using Microsoft.EntityFrameworkCore;

namespace ArcheryCommerce.Catalog.Services;

public sealed record FacetOption(string Value, string Label, int Count, bool Selected);
public sealed record Facet(string Key, string Label, IReadOnlyList<FacetOption> Options);
public sealed record BrowseResult(Category Category, PagedResult<Product> Products, IReadOnlyList<Facet> Facets, int ActiveFilterCount)
{
    /// <summary>Alt kategoriyse üst kategorisi (sayfa yolu için).</summary>
    public Category? Parent { get; init; }
    /// <summary>Ana kategoriyse vitrindeki alt kategorileri; alt kategoriyse kardeşleri.</summary>
    public IReadOnlyList<Category> Subcategories { get; init; } = [];
}

/// <summary>Vitrin sorguları. Katalog küçük olduğu için (yüzlerce SKU) faceting kategori içinde bellekte yapılır.</summary>
public sealed class CatalogQueries(CatalogDbContext db)
{
    public const int PageSize = 24;

    public static readonly (string Value, string Label, int Min, int Max)[] DrawWeightRanges =
    [
        ("0-25", "25 lb ve altı", 0, 25), ("26-35", "26–35 lb", 26, 35),
        ("36-45", "36–45 lb", 36, 45), ("46-999", "46 lb ve üstü", 46, 999),
    ];

    private IQueryable<Product> Published =>
        db.Products.AsNoTracking().Where(p => p.IsPublished && p.Category!.IsActive)
            .Include(p => p.Specs).Include(p => p.Variants).Include(p => p.Category);

    public Task<List<Category>> GetCategoriesAsync(CancellationToken ct = default) =>
        db.Categories.AsNoTracking().Where(c => c.IsActive).OrderBy(c => c.SortOrder).ThenBy(c => c.Name).ToListAsync(ct);

    /// <summary>Menü ve ana sayfa için yalnızca ana kategoriler (alt kategoriler kendi üst kategorisinin sayfasında listelenir).</summary>
    public async Task<List<Category>> GetMainCategoriesAsync(CancellationToken ct = default) =>
        (await GetCategoriesAsync(ct)).Where(c => c.ParentId is null).ToList();

    /// <summary>Kategori başına yayındaki ürün sayısı; ana kategorinin sayısına alt kategorilerinin ürünleri de eklenir.</summary>
    public async Task<Dictionary<int, int>> CountByCategoryAsync(CancellationToken ct = default)
    {
        var own = await db.Products.Where(p => p.IsPublished).GroupBy(p => p.CategoryId)
            .Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(x => x.Key, x => x.Count, ct);
        var parents = await db.Categories.AsNoTracking().Where(c => c.ParentId != null)
            .Select(c => new { c.Id, Parent = c.ParentId!.Value }).ToListAsync(ct);
        var total = new Dictionary<int, int>(own);
        foreach (var c in parents)
            if (own.TryGetValue(c.Id, out var n)) total[c.Parent] = total.GetValueOrDefault(c.Parent) + n;
        return total;
    }

    public Task<List<Product>> GetFeaturedAsync(int take, CancellationToken ct = default) =>
        Published.Where(p => p.IsFeatured).OrderByDescending(p => p.UpdatedAt).Take(take).AsSplitQuery().ToListAsync(ct);

    public Task<Product?> GetBySlugAsync(string slug, CancellationToken ct = default) =>
        Published.AsSplitQuery().FirstOrDefaultAsync(p => p.Slug == slug, ct);

    public Task<List<Product>> GetRelatedAsync(Product product, int take, CancellationToken ct = default) =>
        Published.Where(p => p.CategoryId == product.CategoryId && p.Id != product.Id)
            .OrderByDescending(p => p.IsFeatured).ThenBy(p => p.Name).Take(take).AsSplitQuery().ToListAsync(ct);

    public async Task<BrowseResult?> BrowseAsync(string categorySlug, IReadOnlyDictionary<string, string[]> filters,
        string? sort, int page, CancellationToken ct = default)
    {
        var category = await db.Categories.AsNoTracking().FirstOrDefaultAsync(c => c.Slug == categorySlug && c.IsActive, ct);
        if (category is null) return null;
        Category? parent = null;
        if (category.ParentId is { } pid)
        {
            parent = await db.Categories.AsNoTracking().FirstOrDefaultAsync(c => c.Id == pid && c.IsActive, ct);
            if (parent is null) return null; // üst kategorisi gizlenmiş alt kategori de gizlidir
        }
        var familyId = parent?.Id ?? category.Id;
        var subcategories = await db.Categories.AsNoTracking().Where(c => c.ParentId == familyId && c.IsActive)
            .OrderBy(c => c.SortOrder).ThenBy(c => c.Name).ToListAsync(ct);

        // Ana kategori sayfası alt kategorilerin ürünlerini de gösterir.
        var ids = parent is null ? subcategories.Select(c => c.Id).Append(category.Id).ToList() : [category.Id];
        var all = await Published.Where(p => ids.Contains(p.CategoryId)).AsSplitQuery().ToListAsync(ct);
        // Alt kategoride filtre tanımlanmadıysa üst kategorinin filtreleri kullanılır.
        var dimensions = BuildDimensions(!CategoryFilters.HasOwn(category) && parent is not null ? parent : category, all);

        string[] Selected(string key) => filters.TryGetValue(key, out var v) ? v : [];
        bool Matches(Product p, Dimension? except) => dimensions.All(d =>
            d == except || Selected(d.Key).Length == 0 || Selected(d.Key).Any(v => d.Test(p, v)));

        var filtered = all.Where(p => Matches(p, null)).ToList();
        var facets = dimensions
            .Select(d => new Facet(d.Key, d.Label, d.Options
                .Select(o => new FacetOption(o.Value, o.Label, all.Count(p => Matches(p, d) && d.Test(p, o.Value)), Selected(d.Key).Contains(o.Value)))
                .Where(o => o.Count > 0 || o.Selected).ToList()))
            .Where(f => f.Options.Count > 0)
            .ToList();

        IEnumerable<Product> ordered = sort switch
        {
            "fiyat-artan" => filtered.OrderBy(p => p.MinPrice),
            "fiyat-azalan" => filtered.OrderByDescending(p => p.MinPrice),
            "yeni" => filtered.OrderByDescending(p => p.CreatedAt),
            _ => filtered.OrderByDescending(p => p.InStock).ThenByDescending(p => p.IsFeatured).ThenBy(p => p.Name),
        };
        page = Math.Max(1, page);
        var items = ordered.Skip((page - 1) * PageSize).Take(PageSize).ToList();
        var active = dimensions.Sum(d => Selected(d.Key).Length);
        return new BrowseResult(category, new PagedResult<Product>(items, filtered.Count, page, PageSize), facets, active)
        {
            Parent = parent, Subcategories = subcategories,
        };
    }

    public async Task<List<Product>> SearchAsync(string query, int take = 48, CancellationToken ct = default)
    {
        var parsed = SearchIndex.Parse(query);
        if (parsed.Terms.Count == 0 && parsed.DrawWeightLb is null) return [];
        var q = Published;
        foreach (var term in parsed.Terms)
        {
            var pattern = "%" + term + "%";
            q = q.Where(p => EF.Functions.ILike(p.SearchText, pattern));
        }
        if (parsed.DrawWeightLb is { } lb)
            q = q.Where(p => p.Variants.Any(v => v.IsActive && v.DrawWeightLb == lb));
        return await q.OrderByDescending(p => p.IsFeatured).ThenBy(p => p.Name).Take(take).AsSplitQuery().ToListAsync(ct);
    }

    public sealed record Suggestion(string Kind, string Label, string Url, string? Meta);

    public async Task<List<Suggestion>> SuggestAsync(string query, CancellationToken ct = default)
    {
        var list = new List<Suggestion>();
        if (TurkishText.Normalize(query).Length < 2) return list;
        var n = TurkishText.Normalize(query);
        var cats = await GetCategoriesAsync(ct);
        list.AddRange(cats.Where(c => TurkishText.Normalize(c.Name).Contains(n)).Take(3)
            .Select(c => new Suggestion("Kategori", c.Name, $"/kategori/{c.Slug}", null)));
        var products = await SearchAsync(query, 6, ct);
        list.AddRange(products.Select(p => new Suggestion("Ürün", p.Name, $"/urun/{p.Slug}", p.MinPrice is { } m ? Money.Format(m) : null)));
        return list;
    }

    // ---- filtre boyutları ----
    private sealed record Dimension(string Key, string Label, IReadOnlyList<(string Value, string Label)> Options, Func<Product, string, bool> Test);

    private static List<Dimension> BuildDimensions(Category category, List<Product> products)
    {
        var dims = new List<Dimension>();
        var variants = products.SelectMany(p => p.ActiveVariants).ToList();

        foreach (var f in CategoryFilters.For(category).Where(f => f.Visible))
        {
            var label = string.IsNullOrWhiteSpace(f.Label) ? FilterSetting.DefaultLabel(f.Kind) : f.Label;
            var hidden = f.Hidden.ToHashSet();
            if (dims.Any(d => d.Key == f.Key)) continue; // aynı grup iki kez eklenmişse ilki geçerli
            switch (f.Kind)
            {
                case FilterSetting.Lb:
                    if (!variants.Any(v => v.DrawWeightLb is not null)) break;
                    var ranges = (f.Ranges.Count > 0 ? f.Ranges : CategoryFilters.DefaultRanges()).Where(r => !hidden.Contains(r.Value)).ToList();
                    if (ranges.Count == 0) break;
                    dims.Add(new Dimension(FilterSetting.Lb, label, ranges.Select(r => (r.Value, r.Label)).ToList(), (p, v) =>
                    {
                        var r = ranges.FirstOrDefault(x => x.Value == v);
                        return r is not null && p.ActiveVariants.Any(x => x.DrawWeightLb >= r.Min && x.DrawWeightLb <= r.Max);
                    }));
                    break;
                case FilterSetting.Hand:
                    AddVariantDimension(dims, variants, f.Key, label, hidden, v => v.Hand, (p, val) => p.ActiveVariants.Any(x => x.Hand == val));
                    break;
                case FilterSetting.Size:
                    AddVariantDimension(dims, variants, f.Key, label, hidden, v => v.Size, (p, val) => p.ActiveVariants.Any(x => x.Size == val));
                    break;
                case FilterSetting.Color:
                    AddVariantDimension(dims, variants, f.Key, label, hidden, v => v.Color, (p, val) => p.ActiveVariants.Any(x => x.Color == val));
                    break;
                case FilterSetting.Stock:
                    dims.Add(new Dimension(FilterSetting.Stock, label, [("var", "Stokta olanlar")], (p, _) => p.InStock));
                    break;
                case FilterSetting.Spec when !string.IsNullOrWhiteSpace(f.SpecName):
                    var specName = f.SpecName;
                    var values = products.Select(p => p.Spec(specName)).Where(v => !string.IsNullOrWhiteSpace(v) && !hidden.Contains(v!))
                        .Distinct().OrderBy(v => v).ToList();
                    if (values.Count == 0) break;
                    dims.Add(new Dimension(f.Key, label, values.Select(v => (v!, v!)).ToList(), (p, val) => p.Spec(specName) == val));
                    break;
            }
        }
        return dims;
    }

    /// <summary>Panel için: ürünlerde bulunan filtre seçenekleri (el, beden, renk ve her ürün özelliği için "spec:Ad").</summary>
    public static Dictionary<string, List<string>> OptionValues(IEnumerable<Product> source)
    {
        var products = source.ToList();
        var variants = products.SelectMany(p => p.Variants).ToList();
        static List<string> D(IEnumerable<string?> x) => x.Where(v => !string.IsNullOrWhiteSpace(v)).Select(v => v!).Distinct().OrderBy(SizeOrder).ThenBy(v => v).ToList();
        var d = new Dictionary<string, List<string>>
        {
            [FilterSetting.Hand] = D(variants.Select(v => v.Hand)),
            [FilterSetting.Size] = D(variants.Select(v => v.Size)),
            [FilterSetting.Color] = D(variants.Select(v => v.Color)),
        };
        foreach (var name in products.SelectMany(p => p.Specs).Select(s => s.Name).Distinct())
            d["spec:" + name] = D(products.Select(p => p.Spec(name)));
        return d;
    }

    private static void AddVariantDimension(List<Dimension> dims, List<ProductVariant> variants, string key, string label,
        HashSet<string> hidden, Func<ProductVariant, string?> selector, Func<Product, string, bool> test)
    {
        var values = variants.Select(selector).Where(v => !string.IsNullOrWhiteSpace(v) && !hidden.Contains(v!)).Distinct()
            .OrderBy(v => SizeOrder(v!)).ThenBy(v => v).ToList();
        if (values.Count > 0) dims.Add(new Dimension(key, label, values.Select(v => (v!, v!)).ToList(), test));
    }

    private static int SizeOrder(string v) => Array.IndexOf<string>(["XS", "S", "M", "L", "XL", "2XL", "3XL"], v) is var i and >= 0 ? i : 100;
}
