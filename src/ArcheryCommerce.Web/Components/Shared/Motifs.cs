using ArcheryCommerce.Catalog.Domain;

namespace ArcheryCommerce.Web.Components.Shared;

/// <summary>
/// Kilim motifleri (K-19). Anahtarlar wwwroot/js/motifler.js içindeki motif adlarıdır.
/// Anlamlar, motifin dokumacılar arasındaki geleneksel karşılığından yola çıkılarak bizim yazdığımız yorumlardır
/// (geleneksel karşılıklar: tr.wikipedia.org/wiki/Kilim_motifleri). Söz alanı: Atasozu=true ise yaygın bilinen bir atasözüdür,
/// değilse bu motif için yazılmış özgün bir sözdür; arayüzde bu ayrım gösterilir, uydurma atasözü sunulmaz.
/// </summary>
public static class Motifs
{
    public sealed record Motif(string Key, string Name, string Meaning, string UsedFor, string Soz, bool Atasozu);

    /// <summary>Sözlük sayfası ve ürün notları için tüm motifler.</summary>
    public static readonly IReadOnlyList<Motif> All =
    [
        new("kocboynuzu", "Koçboynuzu", "Gücün ve yiğitliğin simgesi. Yayı çeken kolun kudretini, geri adım atmayan yüreği anlatır.", "Yaylar ve börkler: güç ve yiğitlik", "Yiğit düştüğü yerden kalkar.", true),
        new("kus", "Kuş", "Talihin ve müjdenin simgesi. Yaydan çıkan ok gibi, umudu ufka doğru taşır.", "Kart kenarları", "Kanadına güvenen kuş, rüzgârdan korkmaz.", false),
        new("muska", "Muska", "Koruyan ve uğur getiren üçgen. Yola çıkanın yanında taşıdığı güveni anlatır.", "Kart kenarları", "Yola güvenle çıkan, yolu yarılamış sayılır.", false),
        new("bukagi", "Bukağı", "Kopmaz bağın simgesi. Verilen sözü, aynı sırada omuz omuza duranları birbirine bağlar.", "Kart kenarları", "Birlikten kuvvet doğar.", true),
        new("yildiz", "Yıldız", "Yol gösteren ışığın simgesi. Karanlıkta yönünü bulmayı, gözünü hedeften ayırmamayı anlatır.", "Bölüm başlıkları", "Yıldızına bakan yolunu kaybetmez.", false),
        new("elibelinde", "Elibelinde", "Elleri belinde dimdik duran figür. Obanın direği olan sarsılmaz duruşu, kararlılığı anlatır.", "Vitrin sütunları", "Duruşu sağlam olanı rüzgâr eğemez.", false),
        new("bereket", "Bereket", "Bolluğun ve bir aradalığın simgesi. Emeğin karşılığını, heybesi dolu bir obayı anlatır.", "Setler", "Damlaya damlaya göl olur.", true),
        new("askbirlesim", "Aşk ve birleşim", "İç içe geçen iki kare. Ayrı parçaların tek bütün olmasını; yay ile okun, el ile kirişin uyumunu anlatır.", "Vitrin sütunları, kart kenarları", "Bir elin nesi var, iki elin sesi var.", true),
        new("suyolu", "Su yolu", "Akan suyun simgesi. Durmadan süren hayatı, bereketin aktığı yolu anlatır.", "Bölüm başlıkları, kart kenarları", "Su akarken testiyi doldurmalı.", true),
        new("hayatagaci", "Hayat ağacı", "Kökü derinde, dalları göğe uzanan ağaç. Köklerinden güç alıp yükselmeyi, sonsuzluğu anlatır.", "Oklar: yükseliş ve yön", "Kökü sağlam olan dal göğe uzanır.", false),
        new("ejder", "Ejder", "Hazinenin bekçisi, göğün ve suyun efendisi. Değerli olanı koruyan cesareti anlatır.", "Bölüm başlıkları, kart kenarları", "Korkunun ecele faydası yok.", true),
        new("kurtagzi", "Kurt ağzı", "Sürüyü kurttan koruyan işaret. Sahip olduğuna sahip çıkmayı, her an tetikte olmayı anlatır.", "Kemerler: bağlılık", "Uyanık çoban sürüsünü kurda yedirmez.", false),
        new("sandikli", "Sandıklı", "Çeyiz sandığından doğan desen. Özenle saklanan değeri, kuşaktan kuşağa geçen emeği anlatır.", "Ustanın tezgâhı, kart kenarları", "Sakla samanı, gelir zamanı.", true),
        new("kupe", "Küpe", "Değerli bir armağanın şekli. Bir ömür taşınacak hatırayı, verilen kıymeti anlatır.", "Vitrin sütunları, kart kenarları", "Kıymet bilen, emanetini ömür boyu taşır.", false),
        new("goz", "Göz", "Kötü bakışı geri çeviren göz. Nazardan korur; okçuya keskin bakışı ve odaklanmayı hatırlatır.", "Zihgirler: korunma; hedefler: odak ve isabet", "Gözü hedefte olanı nazar tutmaz.", false),
        new("el", "El ve parmak", "Emeğin ve korumanın simgesi. Ustanın elinden çıkan işi, kötülüğe karşı kaldırılan avucu anlatır.", "Geleneksel kıyafetler: el işçiliği ve gelenek", "İşleyen demir ışıldar.", true),
        new("hac", "Haç", "Dört yöne açılan işaret. Kötülüğü dörde bölüp dağıtır, dört yanını kollayan dikkati anlatır.", "Zihgirler: korunma", "Dört yanını kollayanı pusu bulmaz.", false),
        new("tarak", "Tarak", "Tarağın dişlerinden doğan desen. Kötülüğü tarayıp uzaklaştırmayı, bereketli yağmuru anlatır.", "Rehberler, kart kenarları", "Tarak geçen yerde düğüm kalmaz.", false),
        new("cengel", "Çengel", "Kötülüğü yakalayıp yok eden kanca. Sıkı tutmayı, bir kez tuttuğunu bırakmamayı anlatır.", "Deri ürünler: bağ ve dayanıklılık", "Tuttuğunu koparan, sözünü de tutar.", false),
        new("pitrak", "Pıtrak", "Dikenli pıtrak çiçeği. Kendini koruyan bolluğu, el sürülemeyen bereketi anlatır.", "Tirkeşler: bereket", "Gülü seven dikenine katlanır.", true),
        new("akrep", "Akrep", "Akrebi sokmadan durduran işaret. Tehlikeye karşı uyanık olmayı, gücü yerinde kullanmayı anlatır.", "Kart kenarları", "Tehlikeyi önceden gören, ona yenilmez.", false),
        new("kurtizi", "Kurt izi", "Kurdun bıraktığı iz. Yolunu kendisi açanı, ardından gelenlere yol gösteren cesareti anlatır.", "Oklar: yükseliş ve yön", "Kervan yolda düzülür.", true),
        new("orumcek", "Örümcek", "Ağını sabırla ören örümcek. Sabrı, ustalığı ve kötülüğe karşı örülen korumayı anlatır.", "Vitrin sütunları, kart kenarları", "Sabrın sonu selamettir.", true),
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

    /// <summary>Başlık motifleri (K-23): okçuluk nesneleri, kilim motifleriyle aynı çizgi.</summary>
    public static readonly IReadOnlyList<(string Key, string Name)> Headings =
    [
        ("yay", "Yay"), ("temren", "Temren"), ("tirkes", "Tirkeş"), ("zihgir", "Zihgir"), ("puta", "Puta"),
        ("kaftan", "Kaftan"), ("set", "Set"), ("carsi", "Çarşı kapısı"), ("seviye", "Basamak"), ("tezgah", "Tezgâh"), ("disiplin", "Dört yön"),
    ];

    /// <summary>Rehber yazılarında seçilebilecek motifler. Mitoloji önerileri onaylanana kadar listede yok.</summary>
    public static IEnumerable<(string Key, string Name)> GuideOptions =>
        Headings.Concat(All.Select(m => (m.Key, m.Name)));

    public static bool IsGuideOption(string key) => GuideOptions.Any(o => o.Key == key);

    /// <summary>Ürün sayfasındaki motif notu için ad (küçük harf), söz ve sözün atasözü olup olmadığı.</summary>
    public static (string Name, string Soz, bool Atasozu) Describe(string ad)
    {
        var m = All.FirstOrDefault(x => x.Key == ad) ?? All[0];
        return (m.Name.ToLower(new System.Globalization.CultureInfo("tr-TR")), m.Soz, m.Atasozu);
    }
}
