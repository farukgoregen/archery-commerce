namespace ArcheryCommerce.Catalog.Domain;

public sealed class Category
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
    /// <summary>Bu kategoride filtre olarak gösterilecek özellik adları (ör. "Stil,Malzeme,Seviye").</summary>
    public string FilterKeys { get; set; } = string.Empty;
    /// <summary>Satıcının panelden kurduğu filtre grupları (JSON, bkz. CategoryFilters). Boşsa varsayılan gruplar kullanılır.</summary>
    public string? FilterConfig { get; set; }
    /// <summary>Alt kategoriyse üst kategorisi (tek seviye: üst kategorinin kendisi alt kategori olamaz).</summary>
    public int? ParentId { get; set; }
    public Category? Parent { get; set; }
    public List<Category> Children { get; set; } = [];
    public List<Product> Products { get; set; } = [];

    public IReadOnlyList<string> FilterKeyList =>
        FilterKeys.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
}

/// <summary>Ürün görselinin türü. Gerçek fotoğraf yüklenene kadar vitrinde bu türün çizimi gösterilir.</summary>
public static class ArtKinds
{
    public const string Bow = "bow", Arrows = "arrows", Quiver = "quiver", Ring = "ring",
        Kaftan = "kaftan", Target = "target", Sadak = "sadak", Set = "set";

    public static readonly IReadOnlyDictionary<string, string> Labels = new Dictionary<string, string>
    {
        [Bow] = "Yay", [Arrows] = "Ok", [Quiver] = "Tirkeş", [Ring] = "Zihgir",
        [Kaftan] = "Kıyafet", [Target] = "Hedef", [Sadak] = "Yay kılıfı", [Set] = "Set"
    };
}

public sealed class Product
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Name { get; set; }
    public string Subtitle { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
    public bool IsPublished { get; set; }
    /// <summary>Örnek (gerçek olmayan) ürün. Vitrinde "Örnek ürün" etiketi gösterilir.</summary>
    public bool IsSample { get; set; }
    public bool IsFeatured { get; set; }
    public string ArtKind { get; set; } = ArtKinds.Bow;
    public string ArtColor { get; set; } = "#5A3420";
    public string? ImageUrl { get; set; }
    /// <summary>Ürün sayfasında açılacak 3D model (wwwroot/3d/{Model3d}.glb). Kişiselleştirme ücretleri ConfiguratorOption'da.</summary>
    public string? Model3d { get; set; }
    /// <summary>Türkçe-normalize arama metni; kaydederken yeniden üretilir.</summary>
    public string SearchText { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
    public List<ProductSpec> Specs { get; set; } = [];
    public List<ProductVariant> Variants { get; set; } = [];

    public string? Spec(string name) => Specs.FirstOrDefault(s => s.Name == name)?.Value;
    public IEnumerable<ProductVariant> ActiveVariants => Variants.Where(v => v.IsActive);
    public decimal? MinPrice => ActiveVariants.Select(v => (decimal?)v.Price).Min();
    public decimal? MaxPrice => ActiveVariants.Select(v => (decimal?)v.Price).Max();
    public bool InStock => ActiveVariants.Any(v => v.Stock > 0);
}

/// <summary>Ürün özelliği (ör. Stil = Türk, Malzeme = Lamine). Filtrelerde ve teknik tabloda kullanılır.</summary>
public sealed class ProductSpec
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public required string Name { get; set; }
    public required string Value { get; set; }
    public int SortOrder { get; set; }
}

public sealed class ProductVariant
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product? Product { get; set; }
    public required string Sku { get; set; }
    public int? DrawWeightLb { get; set; }
    public string? Hand { get; set; }
    public string? Size { get; set; }
    public string? Color { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public bool IsActive { get; set; } = true;
    /// <summary>PostgreSQL xmin ile iyimser eşzamanlılık.</summary>
    public uint Version { get; set; }

    public string Label
    {
        get
        {
            var parts = new List<string>();
            if (DrawWeightLb is { } lb) parts.Add($"{lb} lb");
            if (!string.IsNullOrWhiteSpace(Hand)) parts.Add($"{Hand} el");
            if (!string.IsNullOrWhiteSpace(Size)) parts.Add(Size!);
            if (!string.IsNullOrWhiteSpace(Color)) parts.Add(Color!);
            return parts.Count == 0 ? "Standart" : string.Join(", ", parts);
        }
    }
}
