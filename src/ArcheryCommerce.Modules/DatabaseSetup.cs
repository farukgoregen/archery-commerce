using ArcheryCommerce.Cart;
using ArcheryCommerce.Catalog.Data;
using ArcheryCommerce.Catalog.Domain;
using ArcheryCommerce.Catalog.Services;
using ArcheryCommerce.Customers;
using ArcheryCommerce.Ordering;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ArcheryCommerce;

/// <summary>Migration'ları uygular; geliştirmede örnek katalog ve satıcı hesabını oluşturur.</summary>
public static class DatabaseSetup
{
    public static async Task MigrateAsync(IServiceProvider root, CancellationToken ct = default)
    {
        using var scope = root.CreateScope();
        var sp = scope.ServiceProvider;
        await sp.GetRequiredService<CustomersDbContext>().Database.MigrateAsync(ct);
        await sp.GetRequiredService<CatalogDbContext>().Database.MigrateAsync(ct);
        await sp.GetRequiredService<CartDbContext>().Database.MigrateAsync(ct);
        await sp.GetRequiredService<OrderingDbContext>().Database.MigrateAsync(ct);
    }

    public static async Task SeedDevelopmentAsync(IServiceProvider root, IConfiguration config, CancellationToken ct = default)
    {
        using var scope = root.CreateScope();
        var sp = scope.ServiceProvider;
        var log = sp.GetRequiredService<ILoggerFactory>().CreateLogger("Seed");

        var roles = sp.GetRequiredService<RoleManager<IdentityRole>>();
        if (!await roles.RoleExistsAsync(Roles.Admin)) await roles.CreateAsync(new IdentityRole(Roles.Admin));

        var email = config["Seed:AdminEmail"];
        var password = config["Seed:AdminPassword"];
        if (!string.IsNullOrWhiteSpace(email) && !string.IsNullOrWhiteSpace(password))
        {
            var users = sp.GetRequiredService<UserManager<ApplicationUser>>();
            // Satıcı giriş adını panelden değiştirdiyse eski adresle yeni hesap açılmasın: zaten bir yönetici varsa dokunma.
            var yoneticiler = await users.GetUsersInRoleAsync(Roles.Admin);
            if (yoneticiler.Count > 0)
            {
                // Şifresini unutan satıcı için tek seferlik kurtarma (yalnızca Development, çünkü bu metot orada çağrılır):
                //   dotnet run -- --Seed:ResetAdminPassword=true
                // Yeni şifre kullanıcının kendi user-secrets'ındaki Seed:AdminPassword'dür; koda ya da loga yazılmaz.
                if (config.GetValue("Seed:ResetAdminPassword", false))
                {
                    foreach (var y in yoneticiler)
                    {
                        var token = await users.GeneratePasswordResetTokenAsync(y);
                        var rr = await users.ResetPasswordAsync(y, token, password);
                        if (rr.Succeeded)
                        {
                            await users.SetLockoutEndDateAsync(y, null);
                            await users.ResetAccessFailedCountAsync(y);
                            log.LogWarning("Satıcı şifresi user-secrets'taki Seed:AdminPassword ile sıfırlandı. Giriş adı: {UserName}", y.UserName);
                        }
                        else log.LogWarning("Satıcı şifresi sıfırlanamadı: {Errors}", string.Join("; ", rr.Errors.Select(e => e.Description)));
                    }
                }

                var db0 = sp.GetRequiredService<CatalogDbContext>();
                if (!await db0.Categories.AnyAsync(ct)) await SeedCatalogAsync(db0, ct);
                if (!await db0.Guides.AnyAsync(ct)) await SeedGuidesAsync(db0, ct);
                await SeedTirdanAsync(db0, ct);
                return;
            }
            var admin = await users.FindByEmailAsync(email);
            if (admin is null)
            {
                admin = new ApplicationUser { UserName = email, Email = email, EmailConfirmed = true, FullName = "Mağaza Yöneticisi", CreatedAt = DateTimeOffset.UtcNow };
                var r = await users.CreateAsync(admin, password);
                if (!r.Succeeded) log.LogWarning("Satıcı hesabı oluşturulamadı: {Errors}", string.Join("; ", r.Errors.Select(e => e.Description)));
            }
            if (!await users.IsInRoleAsync(admin, Roles.Admin)) await users.AddToRoleAsync(admin, Roles.Admin);
        }
        else log.LogInformation("Seed:AdminEmail/Seed:AdminPassword tanımlı değil; satıcı hesabı oluşturulmadı.");

        var db = sp.GetRequiredService<CatalogDbContext>();
        if (!await db.Categories.AnyAsync(ct)) await SeedCatalogAsync(db, ct);
        if (!await db.Guides.AnyAsync(ct)) await SeedGuidesAsync(db, ct);
        await SeedTirdanAsync(db, ct);
    }

    /// <summary>
    /// Tirdan (geçmeli ok çantası, 3D kişiselleştirmeli). Fiyat ve stok gerçek değil: ürün "örnek" işaretli,
    /// satıcı panelden gerçek fiyatı girene kadar. Kişiselleştirme ücretleri 0 başlar.
    /// </summary>
    private static async Task SeedTirdanAsync(CatalogDbContext db, CancellationToken ct)
    {
        await new ConfiguratorService(db).SeedTirdanAsync(ct);
        if (await db.Products.AnyAsync(p => p.Slug == "tirdan", ct)) return;
        var cat = await db.Categories.FirstOrDefaultAsync(c => c.Slug == "tasima", ct) ?? await db.Categories.OrderBy(c => c.SortOrder).FirstOrDefaultAsync(ct);
        if (cat is null) return;
        var now = DateTimeOffset.UtcNow;
        var p = new Product
        {
            Slug = "tirdan", Name = "Tirdan", CategoryId = cat.Id, IsPublished = true, IsSample = true, IsFeatured = true,
            Subtitle = "Kendi renklerinle tasarladığın geçmeli ok çantası",
            Description = "Tirdan, yedi geçmeli parçadan oluşan oval gövdeli bir ok çantası: üç gövde dilimi, ağız halkası, menteşeli kapak, kulp tutucu ve kulp. " +
                          "Üstteki 3D görünümde her parçanın rengini seçebilir, gövdeye ya da kapağa kilim motifi ekleyebilir, kapağa ismini yazdırabilirsin. " +
                          "Yaptığın her seçimin ücreti fiyata eklenir ve heybede ayrı ayrı görünür.",
            ArtKind = ArtKinds.Quiver, ArtColor = "#5A3A22", Model3d = "ok-cantasi", CreatedAt = now, UpdatedAt = now,
            Specs =
            [
                new ProductSpec { Name = "Yapı", Value = "Geçmeli, 7 parça", SortOrder = 0 },
                new ProductSpec { Name = "Ölçü", Value = "Yaklaşık 77 × 18 × 10 cm (3D modelden)", SortOrder = 1 },
            ],
            Variants = [new ProductVariant { Sku = "TIRDAN-STD", Price = 2400m, Stock = 10 }],
        };
        p.SearchText = SearchIndex.Build(p, cat.Name);
        db.Products.Add(p);
        await db.SaveChangesAsync(ct);
    }

    /// <summary>Ana sayfadaki üç rehber kartının ilk yazıları. Satıcı panelinden (/satici/rehberler) değiştirilebilir.</summary>
    private static async Task SeedGuidesAsync(CatalogDbContext db, CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        db.Guides.AddRange(
            new Guide
            {
                Slug = "kac-libre-yayla-baslamaliyim", Title = "Kaç libre yayla başlamalıyım?", Motif = "tarak", SortOrder = 1,
                LinkUrl = "/yay-secim-sihirbazi", LinkText = "Sihirbazı aç", CreatedAt = now, UpdatedAt = now,
                Summary = "Kaynakların çoğu yeni başlayanlara 20–35 lb aralığını öneriyor. Çekiş boyun etiketteki değeri değiştirir.",
                Body = """
                    Çekiş ağırlığı, yayı tam çekişte tutmak için gereken kuvvettir ve libre (lb) ile yazılır. Yeni başlayanların en sık yaptığı hata gereğinden ağır bir yayla başlamaktır: form bozulur, omuz yorulur, atış zevki kaçar.

                    ## Genel aralık
                    - Yetişkin yeni başlayanlar için kaynakların çoğu 20–35 lb aralığını önerir.
                    - Çocuk ve gençler için bu aralık daha düşüktür.
                    - Düzenli çalışan bir okçu, formu oturdukça ağırlığı adım adım artırabilir.

                    ## Çekiş boyu etiketi değiştirir
                    Yayın üzerindeki değer çoğunlukla 28" çekiş boyunda ölçülür. Senin çekiş boyun daha kısaysa yay daha hafif, daha uzunsa daha ağır hisseder. Farkın ne kadar olduğu yaydan yaya değişir; ürün sayfasındaki ölçü notunu oku.

                    ## Kendini dene
                    Yayı titremeden tam çekebiliyor, birkaç saniye tutabiliyor ve bir atış seansı boyunca formunu koruyorsan ağırlık sana uygundur. Omzun kalkıyorsa ya da kirişi her seferinde aynı noktaya çekemiyorsan yay ağır geliyordur.

                    Emin değilsen bir hocayla ya da kulüple birlikte dene. Yay seçim sihirbazı da boyuna, kol açıklığına ve deneyimine göre bir aralık önerir.
                    """,
            },
            new Guide
            {
                Slug = "ok-agirligi-ve-gpp", Title = "Ok ağırlığı ve GPP", Motif = "kus", SortOrder = 2, CreatedAt = now, UpdatedAt = now,
                Summary = "Geleneksel yaylarda libre başına en az 9 grain önerilir. Her yay sayfasında senin seçtiğin libreye göre hesaplıyoruz.",
                Body = """
                    GPP (grain per pound), okun toplam ağırlığının yayın çekiş ağırlığına bölümüdür. Okun yay için yeterince ağır olup olmadığını gösterir.

                    ## Neden önemli
                    Çok hafif bir ok, yayın biriktirdiği enerjinin tamamını taşıyamaz; artan enerji yayın kollarına ve kirişe geri döner. Bu, boş atışa benzer bir zorlanmadır ve yaya zarar verebilir.

                    ## Alt sınır
                    - Geleneksel yaylarda libre başına en az 9 grain yaygın bir öneridir.
                    - Bazı üreticiler kendi yayları için farklı bir alt sınır yazar; üreticinin değeri her zaman önce gelir.

                    ## Hesap örneği
                    35 lb bir yay için 35 × 9 = en az 315 grain'lik ok gerekir. Bir grain yaklaşık 0,065 gram olduğundan bu, yaklaşık 20 gram eder.

                    ## Ağır ok, hafif ok
                    Ağır ok daha yavaş ama daha sessizdir ve yaya daha az yük bindirir. Hafif ok daha hızlı ve düz uçar, ama alt sınırın altına inmemelidir.

                    Her yay sayfasında seçtiğin libreye göre bu alt sınırı senin için hesaplıyoruz.
                    """,
            },
            new Guide
            {
                Slug = "zihgir-olcusu-nasil-alinir", Title = "Zihgir ölçüsü nasıl alınır?", Motif = "bukagi", SortOrder = 3, CreatedAt = now, UpdatedAt = now,
                Summary = "Başparmak tabanını ve eklemini ayrı ölç, ikisinin arasını seç. Gün sonunda ölçmek daha doğru sonuç verir.",
                Body = """
                    Zihgir, Türk okçuluğunda kirişi başparmakla çekmek için takılan yüzüktür. Doğru ölçü hem rahatlık hem güvenlik içindir: bol bir zihgir atış sırasında dönebilir ya da parmaktan kayabilir, dar bir zihgir parmağı sıkar.

                    ## Nasıl ölçülür
                    - İnce bir kâğıt şerit ya da esnemeyen bir ip al.
                    - Kirişi çeken elinin başparmağını ölç (sağ elle çekiyorsan sağ başparmak).
                    - Önce başparmak tabanının çevresini, sonra eklemin üzerinden çevresini ölç.
                    - Şeridi işaretle ve cetvelle milimetre olarak oku.

                    ## Hangi ölçüyü seçmeli
                    Zihgir eklemden geçip tabana oturur. Eklem tabandan kalınsa ikisinin arasındaki bir ölçüyü seç: eklemden biraz zorlanarak geçmeli, tabanda ise dönmemeli.

                    ## Ne zaman ölçmeli
                    Parmaklar gün içinde ve sıcakta bir miktar kalınlaşır. Gün sonunda, oda sıcaklığında ölçmek daha doğru sonuç verir.
                    """,
            });
        await db.SaveChangesAsync(ct);
    }

    private static async Task SeedCatalogAsync(CatalogDbContext db, CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        Category Cat(string slug, string name, int order, string filters, string? desc = null) => new() { Slug = slug, Name = name, SortOrder = order, FilterKeys = filters, Description = desc };
        var cats = new[]
        {
            Cat("yaylar", "Yaylar", 1, "Stil,Malzeme,Seviye", "Çekiş ağırlıkları 28\" çekiş boyunda ölçülmüştür. Kendi çekiş boyun daha kısaysa yay daha hafif hissettirir."),
            Cat("oklar", "Oklar ve temrenler", 2, "Malzeme"),
            Cat("tasima", "Tirkeş ve kılıf", 3, "Malzeme"),
            Cat("aksesuar", "Zihgir ve aksesuar", 4, "Malzeme"),
            Cat("hedefler", "Hedefler", 5, "Malzeme"),
            Cat("giyim", "Giyim", 6, "Kumaş"),
            Cat("setler", "Setler", 7, ""),
        };
        db.Categories.AddRange(cats);
        await db.SaveChangesAsync(ct);
        var c = cats.ToDictionary(x => x.Slug);

        var n = 0;
        Product P(string cat, string slug, string name, string sub, string kind, string color, bool featured, (string, string)[] specs, params ProductVariant[] variants)
        {
            var p = new Product
            {
                Slug = slug, Name = name, Subtitle = sub, CategoryId = c[cat].Id, IsPublished = true, IsSample = true, IsFeatured = featured,
                ArtKind = kind, ArtColor = color, CreatedAt = now.AddMinutes(-n), UpdatedAt = now.AddMinutes(-n++),
                Description = $"{sub}. Bu bir örnek üründür; gerçek ürün açıklaması usta ve atölye bilgileriyle birlikte yazılacak.",
                Specs = specs.Select((s, i) => new ProductSpec { Name = s.Item1, Value = s.Item2, SortOrder = i }).ToList(),
                Variants = variants.ToList(),
            };
            p.SearchText = SearchIndex.Build(p, c[cat].Name);
            return p;
        }
        ProductVariant[] Bow(string code, decimal price, int[] lbs, string[] hands, int[] outOfStock) =>
            lbs.SelectMany(lb => hands.Select(h => new ProductVariant
            {
                Sku = $"{code}-{lb}-{(h == "Sağ" ? "R" : "L")}", DrawWeightLb = lb, Hand = h, Price = price,
                Stock = outOfStock.Contains(lb) ? 0 : 3 + (lb % 7),
            })).ToArray();
        ProductVariant V(string sku, decimal price, int stock, string? size = null, string? color = null, string? hand = null, int? lb = null) =>
            new() { Sku = sku, Price = price, Stock = stock, Size = size, Color = color, Hand = hand, DrawWeightLb = lb };

        db.Products.AddRange(
            P("yaylar", "menzil-lamine", "Menzil Lamine", "Lamine Türk yayı, puta ve menzil için", ArtKinds.Bow, "#5A3420", true,
                [("Stil", "Türk"), ("Malzeme", "Lamine"), ("Seviye", "Orta"), ("Kirişli boy", "52\"")], Bow("ML", 16500, [30, 35, 40, 45, 50], ["Sağ", "Sol"], [50])),
            P("yaylar", "bozkir", "Bozkır", "Fiberglas Türk yayı, ilk yay için", ArtKinds.Bow, "#2F3A33", true,
                [("Stil", "Türk"), ("Malzeme", "Fiberglas"), ("Seviye", "Başlangıç"), ("Kirişli boy", "50\"")], Bow("BZ", 2400, [20, 25, 30, 35], ["Sağ", "Sol"], [])),
            P("yaylar", "kepaze-egitim", "Kepaze Eğitim", "Kirişsiz form ve çekiş çalışması", ArtKinds.Bow, "#8A6A44", false,
                [("Stil", "Kepaze"), ("Malzeme", "Fiberglas"), ("Seviye", "Başlangıç"), ("Kirişli boy", "48\"")], Bow("KE", 1650, [15, 20, 25], ["Sağ", "Sol"], [])),
            P("yaylar", "puta-pro", "Puta Pro", "Karbon laminasyonlu yarışma yayı", ArtKinds.Bow, "#1A1C1B", false,
                [("Stil", "Türk"), ("Malzeme", "Karbon"), ("Seviye", "İleri"), ("Kirişli boy", "52\"")], Bow("PP", 24800, [35, 40, 45, 50, 55], ["Sağ", "Sol"], [55])),
            P("yaylar", "akin", "Akın", "Macar tipi atlı okçuluk yayı", ArtKinds.Bow, "#6B3F24", false,
                [("Stil", "Macar"), ("Malzeme", "Lamine"), ("Seviye", "Orta"), ("Kirişli boy", "54\"")], Bow("AK", 7900, [25, 30, 35, 40], ["Sağ", "Sol"], [])),
            P("yaylar", "tolga", "Tolga", "Moğol tipi uzun siyahlı yay", ArtKinds.Bow, "#3B2B20", false,
                [("Stil", "Moğol"), ("Malzeme", "Lamine"), ("Seviye", "Orta"), ("Kirişli boy", "58\"")], Bow("TL", 9400, [35, 40, 45, 50], ["Sağ"], [35])),
            P("yaylar", "kivrim", "Kıvrım", "Kore tipi kısa yay, hızlı çekiş", ArtKinds.Bow, "#7A2E22", false,
                [("Stil", "Kore"), ("Malzeme", "Fiberglas"), ("Seviye", "Orta"), ("Kirişli boy", "48\"")], Bow("KV", 5600, [30, 35, 40, 45], ["Sağ", "Sol"], [])),
            P("yaylar", "ruzgar", "Rüzgâr", "Hafif atlı okçuluk yayı", ArtKinds.Bow, "#4F5B4A", false,
                [("Stil", "Macar"), ("Malzeme", "Fiberglas"), ("Seviye", "Başlangıç"), ("Kirişli boy", "53\"")], Bow("RZ", 4300, [20, 25, 30, 35], ["Sağ", "Sol"], [])),
            P("yaylar", "usta-serisi", "Usta Serisi", "Boynuz-sinir kompozit, tezhipli", ArtKinds.Bow, "#2A1A12", false,
                [("Stil", "Türk"), ("Malzeme", "Boynuz-sinir"), ("Seviye", "İleri"), ("Kirişli boy", "46\"")], Bow("US", 46000, [40, 45, 50], ["Sağ"], [40, 45])),
            P("yaylar", "menzil-flight", "Menzil Flight", "Uçuş atışı için kısa, sert yay", ArtKinds.Bow, "#5B1F17", false,
                [("Stil", "Türk"), ("Malzeme", "Karbon"), ("Seviye", "İleri"), ("Kirişli boy", "44\"")], Bow("MF", 19900, [50, 55, 60, 70], ["Sağ", "Sol"], [])),
            P("oklar", "bambu-ok-seti", "Bambu Ok Seti", "6 adet, doğal tüy, 30\"", ArtKinds.Arrows, "#8A6A44", false,
                [("Malzeme", "Bambu"), ("Uzunluk", "30\""), ("Adet", "6")], V("BOS-30", 1450, 12)),
            P("oklar", "karbon-geleneksel-ok", "Karbon Geleneksel Ok", "12 adet, spine 500", ArtKinds.Arrows, "#3D403D", false,
                [("Malzeme", "Karbon"), ("Spine", "500"), ("Uzunluk", "31\""), ("Adet", "12")], V("KGO-500", 2650, 8)),
            P("tasima", "atli-tirkes", "Atlı Tirkeş", "Hakiki deri, bel tipi, işlemeli", ArtKinds.Quiver, "#6B3F24", true,
                [("Malzeme", "Hakiki deri"), ("Kapasite", "15 ok"), ("Giyim şekli", "Bel")], V("AT-R", 3900, 5, hand: "Sağ"), V("AT-L", 3900, 2, hand: "Sol")),
            P("tasima", "yay-kilifi", "Yay Kılıfı", "Keçe astarlı, 52\" yaylara uygun", ArtKinds.Sadak, "#2E2A26", false,
                [("Malzeme", "Keçe"), ("Uyumlu boy", "52\" yaylar")], V("YK-52", 1250, 9)),
            P("aksesuar", "boynuz-zihgir", "Boynuz Zihgir", "El yapımı başparmak yüzüğü", ArtKinds.Ring, "#E2D6BF", true,
                [("Malzeme", "Boynuz")], V("BZH-S", 1150, 4, size: "S", hand: "Sağ"), V("BZH-M", 1150, 6, size: "M", hand: "Sağ"), V("BZH-L", 1150, 3, size: "L", hand: "Sağ")),
            P("aksesuar", "deri-zihgir", "Deri Zihgir", "Başlangıç için yumuşak deri", ArtKinds.Ring, "#8A5A35", false,
                [("Malzeme", "Deri")], V("DZH-STD", 390, 25)),
            P("giyim", "atis-kaftani", "Atış Kaftanı", "Keten, geniş koltuk altı kesimi", ArtKinds.Kaftan, "#1F3A44", false,
                [("Kumaş", "Keten"), ("Kesim", "Atışa uygun geniş kol")],
                V("AKF-S-GC", 4200, 3, "S", "Gece mavisi"), V("AKF-M-GC", 4200, 5, "M", "Gece mavisi"), V("AKF-L-GC", 4200, 4, "L", "Gece mavisi"),
                V("AKF-XL-GC", 4200, 0, "XL", "Gece mavisi"), V("AKF-M-TB", 4200, 2, "M", "Taba"), V("AKF-L-TB", 4200, 2, "L", "Taba")),
            P("hedefler", "eva-puta", "EVA Puta", "İç ve dış mekân hedefi, 60×80 cm", ArtKinds.Target, "#E8E2D2", false,
                [("Malzeme", "EVA"), ("Boyut", "60×80 cm")], V("EVA-6080", 2100, 7)),
            P("setler", "ilk-yay-seti", "İlk Yay Seti", "Yay, 6 ok, tirkeş ve zihgir", ArtKinds.Set, "#C9A27A", false,
                [("İçerik", "Bozkır yay, 6 bambu ok, bel tirkeşi, deri zihgir")],
                V("IYS-25-R", 4650, 6, hand: "Sağ", lb: 25), V("IYS-25-L", 4650, 3, hand: "Sol", lb: 25))
        );
        await db.SaveChangesAsync(ct);
    }
}
