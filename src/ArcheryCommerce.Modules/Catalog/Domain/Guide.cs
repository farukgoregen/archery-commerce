namespace ArcheryCommerce.Catalog.Domain;

/// <summary>
/// Rehber yazısı (ana sayfadaki "Rehberler" kartları ve /rehber/{adres} sayfası).
/// Gövde düz metindir: boş satır paragraf ayırır, "## " ile başlayan satır ara başlık, "- " ile başlayan satır madde olur.
/// HTML kabul edilmez; sayfada metin olarak basılır.
/// </summary>
public sealed class Guide
{
    public int Id { get; set; }
    public required string Slug { get; set; }
    public required string Title { get; set; }
    /// <summary>Kartta görünen kısa özet.</summary>
    public string Summary { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    /// <summary>Kartın ve sayfanın simgesi: wwwroot/js/motifler.js içindeki motif anahtarı.</summary>
    public string Motif { get; set; } = "goz";
    /// <summary>İsteğe bağlı ek bağlantı (ör. yay seçim sihirbazı).</summary>
    public string? LinkUrl { get; set; }
    public string? LinkText { get; set; }
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset UpdatedAt { get; set; }
}
