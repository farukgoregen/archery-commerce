using ArcheryCommerce.Catalog.Domain;

namespace ArcheryCommerce.Web.Components.Shared;

/// <summary>
/// Her çarşının kilim simgesi (K-19). Anahtarlar wwwroot/js/motifler.js içindeki motif adlarıdır.
/// Anlamlar dokumacılardan derlenen halk yorumlarıdır; arayüzde "dokumacıların dilinde" diye sunulur.
/// </summary>
public static class Motifs
{
    public static string ForKind(string? artKind) => artKind switch
    {
        ArtKinds.Arrows => "kus",
        ArtKinds.Quiver or ArtKinds.Sadak => "muska",
        ArtKinds.Ring => "bukagi",
        ArtKinds.Target => "yildiz",
        ArtKinds.Kaftan => "elibelinde",
        ArtKinds.Set => "bereket",
        _ => "kocboynuzu",
    };

    public static string ForCategorySlug(string slug) => slug switch
    {
        "oklar" => "kus", "tasima" => "muska", "aksesuar" => "bukagi", "hedefler" => "yildiz",
        "giyim" => "elibelinde", "setler" => "bereket", _ => "kocboynuzu",
    };

    /// <summary>Ürün sayfasındaki motif notu için ad ve anlam.</summary>
    public static (string Name, string Meaning) Describe(string key) => key switch
    {
        "kus" => ("kuş", "haber, sevinç ve özgürlük"),
        "muska" => ("muska", "kötülükten korunma ve uğur"),
        "bukagi" => ("bukağı", "aile birliği ve sevgi bağı"),
        "yildiz" => ("yıldız", "mutluluk ve umut"),
        "elibelinde" => ("elibelinde", "annelik, bereket ve doğurganlık"),
        "bereket" => ("bereket", "aile ve bolluk"),
        _ => ("koçboynuzu", "güç ve kahramanlık"),
    };
}
