using ArcheryCommerce.Catalog.Domain;

namespace ArcheryCommerce.Web.Components.Shared;

/// <summary>
/// Kilim motifleri (K-19). Anahtarlar wwwroot/js/motifler.js içindeki motif adlarıdır.
/// Anlamlar dokumacılardan derlenen halk yorumlarıdır (kaynak: tr.wikipedia.org/wiki/Kilim_motifleri);
/// arayüzde "dokumacıların dilinde" diye sunulur, kesin tanım gibi gösterilmez.
/// </summary>
public static class Motifs
{
    public sealed record Motif(string Key, string Name, string Meaning, string UsedFor);

    /// <summary>Sözlük sayfası ve ürün notları için tüm motifler.</summary>
    public static readonly IReadOnlyList<Motif> All =
    [
        new("kocboynuzu", "Koçboynuzu", "Güç, kahramanlık, doğurganlık; erkeklik ilkesi", "Yaylar ve börkler: güç ve yiğitlik"),
        new("kus", "Kuş", "Talih, mutluluk, güç ve haber beklentisi", "Kart kenarları"),
        new("muska", "Muska", "Koruma, talih ve nazardan korunma", "Kart kenarları"),
        new("bukagi", "Bukağı", "Birlik ve evlilik; aileyi ve sevenleri birbirine bağlama", "Kart kenarları"),
        new("yildiz", "Yıldız", "Mutluluk, doğurganlık ve evlilik", "Bölüm başlıkları"),
        new("elibelinde", "Elibelinde", "Doğurganlık, annelik, evlilik; kadınlık ilkesi", "Vitrin sütunları"),
        new("bereket", "Bereket", "Elibelinde ile koçboynuzu bir arada: aile, bolluk, evlilik", "Setler"),
        new("askbirlesim", "Aşk ve birleşim", "Evlilik, sevgi ve birleşme", "Vitrin sütunları, kart kenarları"),
        new("suyolu", "Su yolu", "Temiz su, yaşam ve bolluk", "Bölüm başlıkları, kart kenarları"),
        new("hayatagaci", "Hayat ağacı", "Ölümsüzlük ve sonsuz hayat", "Oklar: yükseliş ve yön"),
        new("ejder", "Ejder", "Koruma; havanın ve suyun efendisi, hazinenin koruyucusu", "Bölüm başlıkları, kart kenarları"),
        new("kurtagzi", "Kurt ağzı", "Sürüleri kurtlardan koruma", "Kemerler: bağlılık"),
        new("sandikli", "Sandıklı", "Evlilik ve çocuk; genç kızların çeyiz sandığı", "Ustanın tezgâhı, kart kenarları"),
        new("kupe", "Küpe", "Evlilik; yaygın bir düğün hediyesi", "Vitrin sütunları, kart kenarları"),
        new("goz", "Göz", "Nazarı uzak tutma", "Zihgirler: korunma; hedefler: odak ve isabet"),
        new("el", "El ve parmak", "Tarak ailesinden: nazara karşı koruma, doğum ve evlilik (ad şekle göre en yakın karşılık)", "Geleneksel kıyafetler: el işçiliği ve gelenek"),
        new("hac", "Haç", "Nazarı dörde parçalayarak koruma", "Zihgirler: korunma"),
        new("tarak", "Tarak", "Koruma, doğum ve evlilik; yağmuru da simgeleyebilir", "Rehberler, kart kenarları"),
        new("cengel", "Çengel", "Nazarı yok etme", "Deri ürünler: bağ ve dayanıklılık"),
        new("pitrak", "Pıtrak", "Koruma, bolluk ve nazardan korunma", "Tirkeşler: bereket"),
        new("akrep", "Akrep", "Akreplerden ve kötülükten korunma", "Kart kenarları"),
        new("kurtizi", "Kurt izi", "Sürüleri kurtlardan koruma; kurt ağzıyla aynı aile (ad şekle göre en yakın karşılık)", "Oklar: yükseliş ve yön"),
        new("orumcek", "Örümcek", "Koruma; yengeç ya da kaplumbağa diye de anılır", "Vitrin sütunları, kart kenarları"),
    ];

    // Kullanıcının eşleme tablosu (K-22): çarşı → referans motif (#numara kullanıcının 20 motifli tablosundaki sıra) → tasarımsal mesaj.
    // Börk (#20, güç ve kimlik) ve kemer (#05 kurt ağzı, bağlılık) için henüz kategori yok; açılınca slug eşlemesine eklenir.
    public static string ForKind(string? artKind) => artKind switch
    {
        ArtKinds.Arrows => "hayatagaci",   // #03 (+ #19 kenarlarda)
        ArtKinds.Quiver => "pitrak",       // #17
        ArtKinds.Sadak => "cengel",        // #16 deri ürünler
        ArtKinds.Ring => "goz",            // #08 (+ #14 kenarlarda)
        ArtKinds.Target => "goz",          // #08
        ArtKinds.Kaftan => "el",           // #11
        ArtKinds.Set => "bereket",
        _ => "kocboynuzu",                 // #20 yaylar
    };

    /// <summary>Çarşının ikinci referans motifi (varsa); kart kenarlarında ilk sırada kullanılır.</summary>
    public static string? SecondFor(string? artKind) => artKind switch
    {
        ArtKinds.Arrows => "kurtizi",      // #19
        ArtKinds.Ring => "hac",            // #14
        _ => null,
    };

    /// <summary>Kullanıcının tablosundaki tasarımsal mesaj.</summary>
    public static string MessageFor(string? artKind) => artKind switch
    {
        ArtKinds.Arrows => "oklarda yükselişi ve yönü",
        ArtKinds.Quiver => "tirkeşlerde bereketi",
        ArtKinds.Sadak => "deri ürünlerde bağı ve dayanıklılığı",
        ArtKinds.Ring => "zihgirlerde korunmayı",
        ArtKinds.Target => "hedeflerde odağı ve isabeti",
        ArtKinds.Kaftan => "geleneksel kıyafetlerde el işçiliğini ve geleneği",
        ArtKinds.Set => "setlerde bir aradalığı ve bolluğu",
        _ => "yaylarda gücü ve yiğitliği",
    };

    public static string ForCategorySlug(string slug) => slug switch
    {
        "oklar" => "hayatagaci", "tasima" => "pitrak", "aksesuar" => "goz", "hedefler" => "goz",
        "giyim" => "el", "setler" => "bereket", "borkler" => "kocboynuzu", "kemerler" => "kurtagzi", "deri" => "cengel",
        _ => "kocboynuzu",
    };

    /// <summary>Kategori başlığının motifi: geleneksel motif değil, aynı çizim dilinde bizim çizimimiz (motifler.js "başlık motifleri").</summary>
    public static string HeadingFor(string slug) => slug switch
    {
        "oklar" => "temren", "tasima" => "tirkes", "aksesuar" => "zihgir", "hedefler" => "puta",
        "giyim" => "kaftan", "setler" => "set", _ => "yay",
    };

    // Kart kenarlarında ürünü koruyan, bereket getiren motifler: her ürün kendi ikilisini alır, komşu kartlar farklı görünür.
    private static readonly string[] Pool =
        ["cengel", "hac", "pitrak", "orumcek", "kurtagzi", "kurtizi", "akrep", "goz", "ejder", "tarak", "el", "suyolu", "kupe", "sandikli", "askbirlesim", "hayatagaci", "yildiz"];

    /// <summary>Ürüne özgü iki ek motif (slug'dan kararlı biçimde seçilir; her sayfa açılışında aynı kalır).</summary>
    public static string ExtrasFor(string slug, string own, string? second = null)
    {
        if (second is not null) return $"{second} {Pick(slug, own, second)}";
        return Pair(slug, own);
    }

    private static string Pick(string slug, string own, string second)
    {
        var h = Hash(slug);
        for (var i = 0; i < Pool.Length; i++)
        {
            var k = Pool[(h + i) % Pool.Length];
            if (k != own && k != second) return k;
        }
        return own;
    }

    private static int Hash(string slug)
    {
        var h = 17;
        foreach (var ch in slug) h = unchecked(h * 31 + ch);
        return h & int.MaxValue;
    }

    private static string Pair(string slug, string own)
    {
        var h = 17;
        foreach (var ch in slug) h = unchecked(h * 31 + ch);
        h &= int.MaxValue;
        var a = Pool[h % Pool.Length];
        var b = Pool[(h / Pool.Length + 5) % Pool.Length];
        if (b == a) b = Pool[(h + 7) % Pool.Length];
        return a == own ? $"{b} {Pool[(h + 3) % Pool.Length]}" : $"{a} {b}";
    }

    /// <summary>Ürün sayfasındaki motif notu için ad ve anlam.</summary>
    public static (string Name, string Meaning) Describe(string key)
    {
        var m = All.FirstOrDefault(x => x.Key == key) ?? All[1];
        return (m.Name.ToLower(new System.Globalization.CultureInfo("tr-TR")), m.Meaning.ToLower(new System.Globalization.CultureInfo("tr-TR")));
    }
}
