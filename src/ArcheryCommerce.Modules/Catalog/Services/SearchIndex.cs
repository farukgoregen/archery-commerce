using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.SharedKernel;

namespace ArcheryCommerce.Catalog.Services;

/// <summary>Ürünün aranabilir metnini ve sorgu genişletmesini (eş anlamlılar) üretir.</summary>
public static class SearchIndex
{
    // Sorgu tarafı: kullanıcının yazdığı ifade → arama metninde bulunan terim
    private static readonly (string From, string To)[] QuerySynonyms =
    [
        ("basparmak yuzugu", "zihgir"), ("thumb ring", "zihgir"),
        ("okluk", "tirkes"), ("quiver", "tirkes"), ("ok kabi", "tirkes"),
        ("yay kilifi", "sadak"), ("horsebow", "atli"), ("horse bow", "atli"),
        ("turkish bow", "turk yay"), ("geleneksel yay", "yay"), ("kostum", "kiyafet"),
    ];

    // İndeks tarafı: görsel türüne göre eklenen terimler
    private static readonly Dictionary<string, string> KindTerms = new()
    {
        [ArtKinds.Bow] = "yay yaylar bow",
        [ArtKinds.Arrows] = "ok oklar arrow",
        [ArtKinds.Quiver] = "tirkes okluk quiver",
        [ArtKinds.Ring] = "zihgir basparmak yuzugu thumb ring",
        [ArtKinds.Kaftan] = "kiyafet giyim kaftan",
        [ArtKinds.Target] = "hedef puta target",
        [ArtKinds.Sadak] = "sadak yay kilifi kilif",
        [ArtKinds.Set] = "set baslangic seti",
    };

    public static string Build(Product p, string? categoryName)
    {
        var parts = new List<string?> { p.Name, p.Subtitle, categoryName, KindTerms.GetValueOrDefault(p.ArtKind) };
        parts.AddRange(p.Specs.Select(s => s.Value));
        foreach (var v in p.Variants)
        {
            if (v.DrawWeightLb is { } lb) parts.Add($"{lb}lb");
            parts.Add(v.Hand); parts.Add(v.Size); parts.Add(v.Color); parts.Add(v.Sku);
        }
        var text = TurkishText.Normalize(string.Join(' ', parts.Where(s => !string.IsNullOrWhiteSpace(s))));
        return string.Join(' ', text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Distinct());
    }

    public sealed record ParsedQuery(IReadOnlyList<string> Terms, int? DrawWeightLb);

    /// <summary>"35 lb sol el türk yayı" → terimler [sol, el, turk, yayi→yay] + çekiş ağırlığı 35.</summary>
    public static ParsedQuery Parse(string query)
    {
        var n = TurkishText.Normalize(query);
        foreach (var (from, to) in QuerySynonyms)
            if (n.Contains(from)) n = n.Replace(from, to);

        int? lb = null;
        var m = System.Text.RegularExpressions.Regex.Match(n, @"(\d{2})\s*(lb|lbs|libre|#)");
        if (m.Success) { lb = int.Parse(m.Groups[1].Value); n = n.Remove(m.Index, m.Length); }

        var terms = n.Split([' ', ',', '.', '-', '/'], StringSplitOptions.RemoveEmptyEntries)
            .Where(t => t.Length >= 2 && t is not ("el" or "ve" or "icin"))
            .Select(Stem)
            .Distinct()
            .ToList();
        return new ParsedQuery(terms, lb);
    }

    // Basit Türkçe ek budama: "yayi", "yaylari", "oklar", "tirkesi" → "yay", "ok", "tirkes". Kökü 2 harften kısaltmaz.
    // "-si/-yi" kaynaştırmalı ekler bilinçli olarak yok: "yayı"yı "ya"ya, "tirkeşi"ni "tirke"ye indirgiyordu.
    // Kalan tek "i" düşse bile arama ILIKE '%terim%' ile yapıldığı için kök yine eşleşir.
    internal static string Stem(string t)
    {
        string[] suffixes = ["lari", "leri", "lar", "ler", "i"];
        foreach (var s in suffixes)
            if (t.Length - s.Length >= 2 && t.EndsWith(s, StringComparison.Ordinal))
                return t[..^s.Length];
        return t;
    }
}
