using System.Text.Json;
using System.Text.Json.Serialization;

namespace ArcheryCommerce.Catalog.Domain;

/// <summary>
/// Kategori sayfasının yanındaki filtre gruplarından biri. Liste sırası ekrandaki sıradır.
/// Seçeneklerin kendisi ürünlerden gelir (ör. Stil = Türk); satıcı burada grubu açar/kapatır, adını ve sırasını değiştirir,
/// istemediği seçenekleri gizler. Çekiş ağırlığı aralıkları ise burada tanımlanır.
/// </summary>
public sealed class FilterSetting
{
    public const string Lb = "lb", Hand = "el", Size = "beden", Color = "renk", Stock = "stok", Spec = "spec";

    /// <summary>lb, el, beden, renk, stok ya da spec (ürün özelliği).</summary>
    public string Kind { get; set; } = Spec;
    /// <summary>Kind = spec ise ürün özelliğinin adı (ör. "Malzeme").</summary>
    public string? SpecName { get; set; }
    /// <summary>Ekranda görünen başlık.</summary>
    public string Label { get; set; } = "";
    public bool Visible { get; set; } = true;
    /// <summary>Gizlenen seçenek değerleri.</summary>
    public List<string> Hidden { get; set; } = [];
    /// <summary>Yalnızca çekiş ağırlığı için.</summary>
    public List<LbRange> Ranges { get; set; } = [];

    /// <summary>Adres satırındaki parametre adı.</summary>
    [JsonIgnore] public string Key => Kind == Spec ? SharedKernel.TurkishText.Slugify(SpecName ?? "") : Kind;

    public static string DefaultLabel(string kind) => kind switch
    {
        Lb => "Çekiş ağırlığı", Hand => "El yönü", Size => "Beden", Color => "Renk", Stock => "Stok durumu", _ => "Özellik",
    };

    public FilterSetting Clone() => new()
    {
        Kind = Kind, SpecName = SpecName, Label = Label, Visible = Visible, Hidden = [.. Hidden],
        Ranges = Ranges.Select(r => new LbRange { Min = r.Min, Max = r.Max, Label = r.Label }).ToList(),
    };
}

public sealed class LbRange
{
    public int Min { get; set; }
    public int Max { get; set; }
    public string Label { get; set; } = "";
    [JsonIgnore] public string Value => $"{Min}-{Max}";
}

public static class CategoryFilters
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public static List<LbRange> DefaultRanges() =>
    [
        new() { Min = 0, Max = 25, Label = "25 lb ve altı" }, new() { Min = 26, Max = 35, Label = "26–35 lb" },
        new() { Min = 36, Max = 45, Label = "36–45 lb" }, new() { Min = 46, Max = 999, Label = "46 lb ve üstü" },
    ];

    /// <summary>Ayar kaydedilmemiş kategori için eski davranış: otomatik gruplar + FilterKeys özellikleri + stok.</summary>
    public static List<FilterSetting> Defaults(Category c)
    {
        var list = new List<FilterSetting>
        {
            new() { Kind = FilterSetting.Lb, Label = FilterSetting.DefaultLabel(FilterSetting.Lb), Ranges = DefaultRanges() },
            new() { Kind = FilterSetting.Hand, Label = FilterSetting.DefaultLabel(FilterSetting.Hand) },
            new() { Kind = FilterSetting.Size, Label = FilterSetting.DefaultLabel(FilterSetting.Size) },
            new() { Kind = FilterSetting.Color, Label = FilterSetting.DefaultLabel(FilterSetting.Color) },
        };
        list.AddRange(c.FilterKeyList.Select(k => new FilterSetting { Kind = FilterSetting.Spec, SpecName = k, Label = k }));
        list.Add(new FilterSetting { Kind = FilterSetting.Stock, Label = FilterSetting.DefaultLabel(FilterSetting.Stock) });
        return list;
    }

    /// <summary>Kategorinin kendi filtre ayarı var mı (yoksa alt kategori üst kategorininkini kullanır).</summary>
    public static bool HasOwn(Category c) => !string.IsNullOrWhiteSpace(c.FilterConfig) || c.FilterKeyList.Count > 0;

    public static List<FilterSetting> For(Category c)
    {
        if (string.IsNullOrWhiteSpace(c.FilterConfig)) return Defaults(c);
        try { return JsonSerializer.Deserialize<List<FilterSetting>>(c.FilterConfig, Json) ?? Defaults(c); }
        catch (JsonException) { return Defaults(c); }
    }

    public static string Serialize(IEnumerable<FilterSetting> list) => JsonSerializer.Serialize(list, Json);
}
