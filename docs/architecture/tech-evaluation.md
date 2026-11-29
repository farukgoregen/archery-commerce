# ArcheryCommerce — Teknoloji Değerlendirmesi

> Durum: Taslak (karar önerisi) · Tarih: 2026-11-29 · Yazar: mimari değerlendirme (AI destekli)
> Kapsam: Tek satıcılı, premium, geleneksel Türk okçuluğu e-ticaret platformu. Ana dil C#.

## 0. Okuma kılavuzu

- **[DOĞRULANDI]**: İddia, aşağıdaki kaynak tablosundaki URL'den 2026-11-29 tarihinde okunarak teyit edildi.
- **[ÇIKARIM]**: Mimari yargı, deneyime dayalı tahmin veya yalnızca ikincil kaynaktan (blog, karşılaştırma sitesi) gelen bilgi. Karar vermeden önce yeniden doğrulanmalı.
- **[DOĞRULANAMADI]**: Resmî kaynağa erişilemedi (403, sayfa yok vb.); bilgi ikincil kaynaktan.
- Kaynaklar metin içinde `[Kx]` kimliğiyle anılır; tam URL ve erişim tarihi en alttaki **Kaynaklar** tablosundadır. Tüm kaynaklar için **erişim: 2026-11-29**.

### Özet karar (TL;DR)

| Konu | Öneri |
|---|---|
| Runtime | **.NET 11 (STS)**, 1 günlük uyumluluk spike'ı geçerse; geçmezse .NET 10 LTS. Her iki yol da Kasım 2027–2028 arası .NET 12 LTS'ye geçişle biter. |
| Render | **Blazor Web App, varsayılan Static SSR + streaming + enhanced navigation**; etkileşim yalnızca "island" bileşenlerde (sepet/konfigüratör), admin Interactive Server. Tam WASM SPA yok. |
| Commerce çekirdeği | **Özel ASP.NET Core (hibrit)**: kendi domain/storefront'umuz + hazır admin bileşen kütüphanesi. nopCommerce/Virto önerilmez. |
| Backend | Modular monolith, **2 src projesi** (Web + Modules), modül başına PostgreSQL schema, MediatR/AutoMapper/MassTransit **yok**. |
| Veri | PostgreSQL + EF Core + Npgsql; arama başlangıçta PostgreSQL FTS (`turkish` snowball + `unaccent` + `pg_trgm`). |
| 3D | `<model-viewer>` ile başla (görüntüleyici + AR + variants); konfigüratör karmaşıklaşırsa saf Three.js modülü. |
| Stil | Saf CSS custom properties tabanlı design token sistemi (+ isteğe bağlı Tailwind v4 standalone CLI). |
| Görsel işleme | **ImageSharp yerine NetVips (libvips)** veya imgproxy/Cloudflare Images. |
| Test | xUnit v3 (MTP), bUnit, Testcontainers.PostgreSql, Playwright for .NET, axe-core, Lighthouse CI. Assertion: Shouldly veya FluentAssertions 7.x. |

---

## 1. .NET 10 LTS vs .NET 11 STS

### 1.1 Destek süreleri

| Sürüm | Tür | Çıkış | Destek sonu | Not |
|---|---|---|---|---|
| .NET 8 | LTS | 2023-11 | **2026-11-10 (bitti)** | Makinedeki tek SDK (8.0.425) artık desteksiz. [DOĞRULANDI] [K1] |
| .NET 9 | STS | 2024-11 | 2026-11-10 (bitti) | [DOĞRULANDI] [K1] |
| .NET 10 | LTS | 2025-11-11 | 2028-11-14 | Kullanıcı tarafından doğrulanmış ortam bilgisi; Learn kurulum sayfası .NET 10 ve 11'i "supported" listeliyor. [DOĞRULANDI] [K19] |
| .NET 11 | STS | 2026-11-10 | 2028-11-14 | STS "two years of support"; STS ve LTS aynı kalite/servis politikasına sahip. [DOĞRULANDI] [K1] |
| .NET 12 | LTS | Kasım 2027 (beklenen) | ~Kasım 2030 | [ÇIKARIM] (Microsoft'un yıllık Kasım ritmi) |

**Kritik gözlem:** .NET 10 ve .NET 11 **aynı gün** (2028-11-14) desteğini kaybediyor. Bu nedenle klasik "LTS daha uzun yaşar" argümanı bu projede **geçersiz**. Karar; özellik değeri, ekosistem olgunluğu ve .NET 12'ye geçiş maliyeti üzerinden verilmelidir. [ÇIKARIM]

### 1.2 Dil: C# 14 (net10.0) vs C# 15 (net11.0)

- **C# 15** (net11.0 varsayılanı): **union types** (switch ifadelerinde exhaustiveness kontrolü), **closed hierarchies** (`closed` sınıf yalnızca kendi assembly'sinde türetilebilir), collection expression argümanları (`[with(StringComparer.OrdinalIgnoreCase), ...]`), extension indexers, etiketli `break`/`continue`. Memory safety çalışması hâlâ preview. [DOĞRULANDI] [K1]
- **C# 14** (net10.0): extension members (`extension` blokları), `field` anahtar kelimesi, null-conditional assignment vb. [ÇIKARIM — bu oturumda resmî "What's new in C# 14" sayfası ayrıca açılmadı]
- **Bu proje için değer:** Union types, ödeme/sipariş akışlarında `Result<T>`/hata modellemesini kütüphanesiz ve derleyici denetimli yapar (`PaymentResult = Approved | Declined | Requires3DS | ProviderError`). Closed hierarchies domain durum makinelerinde (OrderStatus) güvenlik sağlar. [ÇIKARIM]

### 1.3 ASP.NET Core / Blazor

**ASP.NET Core 10** [DOĞRULANDI] [K2]:
- `[PersistentState]` attribute ile prerender → interaktif geçişte state taşıma kolaylaştı; circuit state persistence, enhanced navigation için persistent state desteği.
- `NavigationManager.NotFound()` hem Static SSR hem interaktif modda; Router'a `NotFoundPage` parametresi; şablonda `NotFound.razor`.
- ASP.NET Core Identity **passkey** (WebAuthn/FIDO2) desteği.
- `blazor.web.js` ~183 KB → ~43 KB (ikincil kaynak; LCP için önemli). [ÇIKARIM — ikincil kaynak, Telerik/Medium]
- `ReconnectModal` bileşeni, `[ValidatableType]` ile iç içe form doğrulama, yeni JS interop API'leri (`InvokeConstructorAsync`, `GetValueAsync`, `SetValueAsync`). [ÇIKARIM — ikincil kaynak]

**ASP.NET Core 11** [DOĞRULANDI] [K1]:
- **`CacheView`**: Static SSR sırasında bir bileşen alt ağacının render çıktısını önbelleğe alır → PLP/ana sayfa gibi ağır SSR sayfalarda TTFB/LCP kazancı.
- **Static SSR formları için client-side validation** → Static SSR checkout/adres formlarında ek JS yazmadan anında geri bildirim (INP ve UX için doğrudan değer).
- Minimal API ve Blazor formlarında **asenkron validation** (ör. "bu e-posta kayıtlı mı?" DB kontrolü).
- Pasif Interactive Server sekmeleri için opt-in **otomatik circuit pause** (ek paket + konfigürasyon) → admin panelinde sunucu belleği tasarrufu.
- SignalR'da yeniden bağlanmadan auth yenileme; OpenAPI 3.2 varsayılan; QuickGrid/Virtualize belirli öğeye kaydırma.
- `Microsoft.AspNetCore.Components.AI` deneysel, .NET 11 boyunca prerelease → kullanmayın.

### 1.4 EF Core 10 vs 11 ve Npgsql

- **EF Core 11**: daha fazla senaryoda gereksiz join kaldırma, daha iyi `GroupBy` çevirisi, LINQ `FullJoin` çevirisi, complex type ve JSON kolonlarının TPT/TPC kalıtımla çalışması; vektör araması SQL Server için deneysel. **EF Core 11, .NET 11 gerektirir.** [DOĞRULANDI] [K1]
- **Npgsql.EntityFrameworkCore.PostgreSQL**: `11.0.0` stabil sürümü **2026-11-20**'de yayımlandı (rc.3: 2026-10-28); 11.0.x için henüz patch yok. 10.x serisinin son sürümü `10.0.4` (2026-11-20). [DOĞRULANDI] [K3]
- Npgsql EF 10.x, `Microsoft.EntityFrameworkCore (>= 10.0.x && < 11.0.0)` bağımlılığına sahip; yani EF Core 11 için 11.x provider şart. [DOĞRULANDI — NuGet bağımlılık aralığı, ikincil arama özetiyle] [K3]
- PostgreSQL güncel ana sürümü **19** (2026-11-19 duyurusu). [DOĞRULANDI] [K13] Npgsql 11'in PG 19 özellik desteği ayrıca kontrol edilmeli. [ÇIKARIM]

### 1.5 Üçüncü taraf kütüphane uyumu

- .NET'te `net8.0`/`net10.0`/`netstandard2.0` hedefleyen paketler net11.0 uygulamada ileri uyumlu çalışır; asıl risk, **framework sürümüne kilitli** paketlerdir (EF Core provider'ları, Blazor bileşen kütüphaneleri, kaynak üreteçleri, analyzer'lar). [ÇIKARIM]
- .NET 11 runtime x86/x64 için minimum donanım tabanını **x86-64-v2**'ye yükseltti → çok eski VPS CPU'larında sorun çıkabilir; hosting seçerken kontrol edin. [DOĞRULANDI] [K1]
- Bir okuyucu yorumu (makalenin kendisi değil) `double → decimal` dönüşümünde yuvarlama davranışının değiştiğini iddia ediyor; **para hesabı yapan kod için** Microsoft breaking changes listesinden teyit edilmeli. [DOĞRULANAMADI] [K1]
- Hazır platformlar (nopCommerce 4.90/5.00, Smartstore, GrandNode) LTS'yi (.NET 10) hedefliyor; özel geliştirmede bu bağlayıcı değil. [DOĞRULANDI kısmen: nopCommerce README ".NET 10" [K9]]

### 1.6 .NET 12 LTS'ye geçiş yolu

| Yol | Geçiş adımı | Risk |
|---|---|---|
| .NET 10 → .NET 12 | 2 major atlama (Kasım 2027 sonrası, 2028-11-14'ten önce) | Biriken breaking change'ler tek seferde. |
| .NET 11 → .NET 12 | 1 major atlama | Daha küçük, sık yapılan sıçrama. |

Geçiş disiplini (her iki yolda da) [ÇIKARIM]:
1. `global.json` ile SDK sabitleme (`rollForward: latestFeature`).
2. `Directory.Build.props` içinde tek `TargetFramework` ve `LangVersion` tanımı; `Directory.Packages.props` ile Central Package Management.
3. CI'da `net12.0` preview'a karşı haftalık "canary" build (RC döneminde, Eylül–Ekim 2027).
4. .NET 12 GA + ~1–2 ay (ilk patch, Npgsql provider stabil) sonra geçiş; hedef: 2028 Q1.

### 1.7 Öneri

**Öneri: .NET 11 (net11.0, C# 15)** — koşullu. [ÇIKARIM]

Gerekçe:
1. Destek sonu .NET 10 ile aynı; .NET 11 seçmek destek süresinden hiçbir şey kaybettirmiyor.
2. Bu projenin tam ihtiyacına denk gelen özellikler sadece 11'de: Static SSR form client-side validation, `CacheView`, async validation, circuit pause, C# 15 unions.
3. .NET 12'ye geçiş tek major sıçrama.
4. Proje henüz kod içermiyor; canlıya çıkış aylar sonra olacak — 11.0.x patch'leri ve Npgsql 11.0.x o zamana kadar olgunlaşır.

**Koşul (1 günlük spike):** `net11.0` hedefli boş bir Blazor Web App'te şu paketlerin derlenip temel senaryoyu geçmesi: Npgsql EF 11, bUnit, Playwright, Testcontainers.PostgreSql, Serilog.AspNetCore, OpenTelemetry, NetVips, seçilen admin bileşen kütüphanesi, iyzico/PayTR .NET istemcisi (veya kendi HTTP istemcimiz). Biri kırılırsa **.NET 10 LTS**'ye düş — kayıp yalnızca birkaç özellik olur, mimari değişmez.

---

## 2. Frontend render stratejisi

### 2.1 Seçenekler

| Seçenek | HTML sunucuda mı? | JS/WASM maliyeti | Bağlantı | E-ticaret uygunluğu |
|---|---|---|---|---|
| **Blazor Static SSR** | Evet | Yalnızca `blazor.web.js` (enhanced nav/forms) | Yok | Katalog, içerik, SEO sayfaları için ideal. [ÇIKARIM] |
| **Streaming rendering** (`[StreamRendering]`) | Evet, parça parça | Aynı | Tek HTTP yanıtı | Yavaş veri (stok, öneriler) varken iskelet HTML'i hemen göndermek; LCP için faydalı, CLS için yer tutucu boyutları şart. [ÇIKARIM] |
| **Enhanced navigation** | Evet | `fetch` + DOM patch | Yok | SPA hissi; ama sayfa script'lerinin yeniden çalışması için `enhancedload` olayı gerekir (3D viewer dispose/init). [ÇIKARIM] |
| **Enhanced form handling** (`Enhance`, `data-enhance`) | Evet | Aynı | Yok | Sepete ekle / favori / filtre için JS'siz POST, tam sayfa yenileme yok. [ÇIKARIM] |
| **Interactive Server** | Prerender ile evet | Küçük | **Kalıcı SignalR (WebSocket) circuit** | Admin için çok iyi; vitrin için riskli. |
| **Interactive WebAssembly** | Prerender ile evet | **.NET runtime + DLL'ler (MB seviyesinde)** | Yok | Konfigüratör gibi ağır istemci mantığı için; vitrinde ilk yükleme maliyeti yüksek. |
| **Interactive Auto** | Evet | İlk ziyaret Server, sonra WASM | Önce circuit | İki modun karmaşıklığını birden taşır; tek geliştirici için gereksiz. [ÇIKARIM] |
| **Per-component interactivity ("islands")** | Sayfa SSR, ada interaktif | Sadece adanın modu | Adaya göre | Önerilen model. |
| **ASP.NET Core MVC / Razor Pages** | Evet | Sıfır framework JS | Yok | Olgun, SEO-dostu; fakat Blazor bileşen modelini (admin ile ortak UI) kaybedersiniz. |

### 2.2 Tam WASM SPA neden olmaz

- **SEO:** Prerender kapatılırsa crawler'lar boş kabuk görür; açılırsa zaten SSR yapıyorsunuz demektir. [ÇIKARIM]
- **İlk yükleme / LCP:** .NET WASM runtime + uygulama DLL'leri mobil 4G'de LCP ≤ 2.5 s hedefini ciddi zorlar; AOT boyutu daha da büyütür. [ÇIKARIM]
- **INP:** Hydration sonrası UI thread'i tek iş parçacıklı WASM'de; büyük render ağaçlarında etkileşim gecikmesi artabilir. Prerender → interaktif geçiş aralığında tıklamalar "ölü" kalır (INP ölçümüne yansır). [ÇIKARIM]

### 2.3 Blazor Server'ın vitrin için maliyetleri

- Her sekme = sunucuda bir circuit (bellek) + açık WebSocket; ziyaretçi sayısıyla doğrusal büyür. Yatay ölçeklemede **sticky session** veya Azure SignalR Service gerekir. [ÇIKARIM]
- **Mobil kopmalar:** Arka plana alınan sekme, tünel/asansör, ağ değişimi → reconnect modal'ı; uzun kopmada state kaybı. .NET 10 circuit persistence ve .NET 11 circuit pause bunu hafifletir ama ortadan kaldırmaz. [DOĞRULANDI özellikler: K1, K2; değerlendirme: ÇIKARIM]
- Her etkileşim bir sunucu round-trip'i → Türkiye dışı sunucuda gecikme INP'ye eklenir. [ÇIKARIM]

### 2.4 Static SSR sayfalarda küçük etkileşimler

| Etkileşim | 1. tercih | Alternatif |
|---|---|---|
| Sepete ekle | Enhanced form POST → sunucu sepet sayacını içeren parçayı döner; JS kapalıyken de çalışır (progressive enhancement). | 1–2 KB'lık vanilla JS modülü (`fetch` + `aria-live` bildirim). |
| Favori | Enhanced form POST | Küçük JS modülü (optimistic UI). |
| PLP filtre/sıralama | `GET` form (query string → indekslenebilir/paylaşılabilir URL), enhanced navigation | htmx benzeri kısmi güncelleme — ek kütüphane yerine kendi 30 satırlık `fetch`+`replaceWith` yardımcı fonksiyonu. |
| Varyant seçimi (renk/beden) | URL'ye yansıyan link/form (SEO + paylaşım) | JS modülü |
| 3D görüntüleyici | JS modülü (lazy, `IntersectionObserver`) | Interactive island (yalnızca konfigüratörde) |
| Mini sepet çekmecesi | `<dialog>` + JS modülü | Interactive Server island |

**htmx hakkında:** Kullanılabilir ama Blazor enhanced navigation ile aynı DOM'u yamalamaya çalışan iki mekanizma çakışma riski taşır; tercih edilmez. [ÇIKARIM]

### 2.5 Sayfa bazlı render önerisi

| Sayfa | Render modu | Gerekçe |
|---|---|---|
| Ana sayfa | Static SSR + `CacheView` (11) + output caching | SEO, LCP; içerik nadiren değişir. |
| PLP (kategori) | Static SSR + streaming (stok/fiyat bloğu) + GET filtreleri | İndekslenebilir filtre URL'leri, canonical yönetimi. |
| PDP | Static SSR + streaming; 3D viewer lazy JS modülü; sepete ekle enhanced form | LCP elemanı = ürün görseli (3D değil!); 3D poster görseli ile başlar. |
| Arama | Static SSR (GET `?q=`); otomatik tamamlama küçük JS modülü + JSON endpoint | `noindex` arama sonuçları; INP için debounce. |
| Sepet | Static SSR + enhanced forms | Adet güncelleme form POST; circuit gereksiz. |
| Checkout | Static SSR + enhanced forms + client-side validation (11); ödeme iyzico/PayTR iframe/redirect | Güvenlik (PCI kapsamı dışında kalmak), mobil kopmaya dayanıklılık. |
| Hesap | Static SSR (Identity UI) | Basit CRUD, passkey/MFA akışları. |
| Admin | **Interactive Server** (+ circuit pause) | Zengin grid/form; az kullanıcı, iç ağ benzeri kullanım; SEO yok. |
| 3D Studio / Konfigüratör | **Interactive island**: Three.js/model-viewer JS modülü + gerekirse Interactive Server adası (fiyat hesaplama) | Ağır istemci render'ı JS'te; .NET WASM'e gerek yok. Seçimler JSON olarak sepete/siparişe POST edilir. |

---

## 3. Commerce altyapısı

### 3.1 Adaylar

**nopCommerce**
- Güncel: README ".NET 10 with an MS SQL 2012 (or higher)" diyor. [DOĞRULANDI] [K9] 5.00 sürümünün 2026-10-27'de, 4.90'ın .NET 9 ile 2025-10-20'de çıktığı bilgisi ikincil kaynaktan; resmî release notes sayfası 403 döndü. [DOĞRULANAMADI] [K10]
- **Lisans (brief'teki varsayım düzeltmesi):** Brief "GPLv3" diyor; güncel LICENSE.md **nopCommerce Public License 4.0 (NPL)** — **GNU AGPL v3** tabanlı + ek koşul: "powered by nopCommerce" metni her UI ekranında, aynı konumda, nopcommerce.com'a bağlantılı olarak görünmeli. [DOĞRULANDI] [K8] AGPL, ağ üzerinden sunulan değiştirilmiş kodun kaynağını kullanıcılara açma yükümlülüğü getirir (GPL'den daha sıkı). [ÇIKARIM — hukuki yorum değildir]
- "Powered by" kaldırma anahtarı: resmî sayfa snippet'ine göre **500 USD**, mağaza (URL) başına tek seferlik. Resmî sayfa 403 döndü. [DOĞRULANAMADI] [K10]
- Tema/frontend: Razor (MVC) tema sistemi; tam özgür tasarım mümkün ama nopCommerce'in view model'lerine ve plugin mimarisine bağımlı kalırsınız. Varsayılan veritabanı ekosistemi SQL Server merkezli (PostgreSQL desteği var). [ÇIKARIM]
- Türkiye ödeme pluginleri: iyzico/PayTR için marketplace/topluluk pluginleri olduğu biliniyor; güncel 5.00 uyumluluğu doğrulanamadı. [DOĞRULANAMADI]

**Virto Commerce**
- GitHub organizasyonu kodu "Virto Commerce Open Software License" altında, "source-available" olarak tanımlıyor; lisans başvurusu, grubu yıllık 1M USD üzeri cirolu şirketler **veya production kullanımı** için zorunlu. [DOĞRULANDI] [K11] "Open source" → "source-available" etiket değişiminin tarihi doğrulanamadı. [DOĞRULANAMADI]
- Headless, modüler, B2B/kurumsal odaklı; Azure/Elastic gibi ağır altyapı, Vue tabanlı storefront. Tek geliştirici + tek satıcılı B2C için aşırı. [ÇIKARIM]

**Smartstore**: AGPL-3.0, 6.4.0 (Mayıs 2026), .NET 10 tabanlı. [ÇIKARIM — ikincil kaynak; GrandNode'un rakip karşılaştırma sayfası] [K20] Alman pazarı odaklı özellik seti. [ÇIKARIM]

**GrandNode**: GPL-3.0, .NET 10 + **MongoDB** (PostgreSQL hedefimizle çelişir). [ÇIKARIM — vendor sayfası] [K20]

**SimplCommerce**: Apache-2.0, son etiketli sürüm v1.0.0 (~6 yıl önce), ara sıra commit. Pratikte bakımsız. [ÇIKARIM — ikincil kaynak] [K21]

### 3.2 Puanlı karşılaştırma [ÇIKARIM]

Puan 1–5; ağırlık toplamı 100. Ağırlıklı skor = Σ(puan × ağırlık) / 5.

| Kriter (ağırlık) | Özel ASP.NET Core | **Hibrit (özel + admin UI kit)** | nopCommerce | Virto | Smartstore | GrandNode | SimplCommerce |
|---|---|---|---|---|---|---|---|
| Tasarım özgürlüğü (15) | 5 | 5 | 2 | 4 | 2 | 3 | 3 |
| 3D/konfigüratör entegrasyonu (10) | 5 | 5 | 3 | 4 | 3 | 3 | 3 |
| SEO kontrolü (10) | 5 | 5 | 4 | 4 | 4 | 4 | 3 |
| Güvenlik (10) | 4 | 4 | 4 | 4 | 3 | 3 | 2 |
| Performans / CWV (10) | 5 | 5 | 3 | 4 | 3 | 3 | 3 |
| Geliştirme süresi (10) | 2 | 3 | 5 | 3 | 4 | 4 | 3 |
| Lisans (10) | 5 | 5 | 2 | 1 | 2 | 3 | 5 |
| Bakım maliyeti (5) | 3 | 3 | 3 | 2 | 3 | 3 | 2 |
| Türkiye entegrasyonları (5) | 3 | 3 | 4 | 1 | 2 | 2 | 1 |
| Öğrenme katkısı (5) | 5 | 5 | 2 | 3 | 2 | 2 | 3 |
| Uzun vadeli sürdürülebilirlik (10) | 4 | 4 | 4 | 3 | 3 | 3 | 1 |
| **Ağırlıklı skor (/100)** | **86** | **88** | **65** | **64** | **57** | **62** | **55** |

Notlar: "Türkiye entegrasyonları"nda özel çözüm 3 alıyor çünkü iyzico/PayTR/e-arşiv/kargo entegrasyonlarını her durumda HTTP istemcisi düzeyinde biz yazacağız; hazır pluginler sürüm uyumu ve kalite açısından garanti değil. [ÇIKARIM]

### 3.3 Öneri

**Hibrit özel çözüm** [ÇIKARIM]:
- **Kendi yazdıklarımız:** Katalog, varyant/fiyat, sepet, sipariş (konfigürasyon JSON snapshot'ı dahil), ödeme orkestrasyonu, fatura, kargo, içerik/SEO, storefront UI.
- **Hazır aldıklarımız:** Admin UI için MIT lisanslı bir Blazor bileşen kütüphanesi (aday: Microsoft Fluent UI Blazor veya MudBlazor — lisans ve .NET 11 uyumu spike'ta kontrol edilecek [DOĞRULANAMADI]), QuickGrid (framework içi), ASP.NET Core Identity.
- **Gerekçe:** Premium marka deneyimi ve 3D konfigüratörün sipariş kaydına aktarılması, platform eklenti noktalarına sığdırılmak yerine domain'in birinci sınıf parçası olmalı. Tek satıcı + orta ölçekli katalog, hazır platformların çoklu mağaza/çoklu satıcı/B2B karmaşıklığına ihtiyaç duymuyor. AGPL (nopCommerce/Smartstore) yükümlülükleri ve Virto lisansı riskleri ortadan kalkar.
- **Kabul edilen bedel:** Daha uzun ilk geliştirme süresi. MVP kapsamı dar tutulmalı (kupon motoru, çoklu para birimi, iade portalı sonraki fazlara).

---

## 4. Backend mimarisi

### 4.1 Brief'teki yapının sorgulanması

Brief'teki `Commerce.Web / Domain / Application / Infrastructure / Modules` yaklaşımı **katman başına proje + modül başına proje** demektir; 9 modül × 3–4 katman = 30+ proje. Tek geliştirici için derleme süresi, referans yönetimi ve bilişsel yük maliyeti faydasından büyük. Ayrıca katman projeleri (Domain/Application/Infrastructure) ile modül projeleri birlikte iki eksenli bir matris oluşturur ve modül sınırlarını bulanıklaştırır. [ÇIKARIM]

### 4.2 Önerilen solution yapısı [ÇIKARIM]

```
ArcheryCommerce.sln
├─ global.json, Directory.Build.props, Directory.Packages.props, .editorconfig
├─ src/
│  ├─ ArcheryCommerce.Web/            # Host: Blazor Web App, endpoints, admin, DI kompozisyonu
│  │  ├─ Components/ (Storefront/, Admin/, Shared/)
│  │  ├─ Endpoints/ (webhook'lar, JSON API'ler)
│  │  └─ ClientApp/                   # 3D/konfigüratör JS (Vite/esbuild ile bundle, wwwroot/dist'e çıktı)
│  └─ ArcheryCommerce.Modules/        # Tüm modüller tek assembly, klasör + namespace ile ayrılır
│     ├─ SharedKernel/                # Money, Result/union'lar, IClock, Outbox abstraction
│     ├─ Catalog/   (Domain/, Features/, Data/CatalogDbContext.cs, CatalogModule.cs)
│     ├─ Cart/
│     ├─ Ordering/
│     ├─ Payments/  (Iyzico/, PayTr/)
│     ├─ Invoicing/ (e-Arşiv entegratör istemcisi)
│     ├─ Shipping/
│     ├─ Customers/ (Identity entegrasyonu)
│     ├─ Configurator/
│     └─ Content/   (CMS sayfaları, SEO meta, sitemap)
└─ tests/
   ├─ ArcheryCommerce.UnitTests/      # domain + bUnit
   ├─ ArcheryCommerce.IntegrationTests/ # Testcontainers + WebApplicationFactory + mimari testler
   └─ ArcheryCommerce.E2ETests/       # Playwright + axe
```

- **Klasör mü proje mi?** Başlangıçta **klasör/namespace**. Sınır ihlallerini derleyici değil **mimari testler** yakalar (ör. ArchUnitNET veya NetArchTest — lisanslarını doğrulayın [DOĞRULANAMADI]): "Catalog, Ordering.Data'ya referans veremez", "modüller arası iletişim yalnızca `*.Contracts` namespace'i üzerinden". Bir modül büyüdüğünde veya ayrı deploy/ekip ihtiyacı doğduğunda kendi projesine taşınır (namespace zaten hazır).
- Her modül içinde **vertical slice** (`Features/AddToCart/…`), katman klasörleri yerine.
- Modüller arası çağrı: senkron için modülün public `I<Module>Api` arayüzü; asenkron için in-process domain event + outbox.

### 4.3 EF Core + PostgreSQL

- Modül başına ayrı `DbContext` ve `modelBuilder.HasDefaultSchema("catalog")`; migration geçmişi tablosu da modül şemasında (`MigrationsHistoryTable("__ef_migrations", "catalog")`). [ÇIKARIM]
- Tek veritabanı, tek connection string (başlangıç); modüller arası FK yok, ID ile referans. Raporlama için read-only view'lar.
- Para: `numeric(18,2)` + `Money` value object (complex type); `double` asla. (Ayrıca bkz. 1.5'teki decimal dönüşüm notu.)
- Konfigüratör seçimleri: `Ordering.OrderLine.Configuration` → **jsonb** snapshot (sürümlü şema: `{ "schemaVersion": 1, "modelId": ..., "options": {...}, "priceBreakdown": [...] }`) + render edilmiş önizleme görselinin storage anahtarı.

### 4.4 Lisans tuzakları: MediatR, AutoMapper, MassTransit, FluentAssertions (ve Polly)

| Paket | Durum | Son serbest sürüm | Kaynak |
|---|---|---|---|
| **MediatR** | 13.0.0+ Lucky Penny Software altında **RPL-1.5 (reciprocal/copyleft) veya ticari lisans**; Community Edition: yıllık ciro < 5M USD, dış sermaye < 10M USD (yıllık yenilenen anahtar). | 12.x (Apache-2.0; ikincil kaynak 12.5.0 diyor) | [DOĞRULANDI] [K4] |
| **AutoMapper** | 15.0.0+ aynı model | 14.x (MIT; ikincil kaynak 14.0.0) | [DOĞRULANDI] [K4] |
| **MassTransit** | 9.0.0+ (2026-01) Massient ticari lisansı; v8 Apache-2.0 kalıyor, resmî bakım 2026 sonunda bitiyor. Runtime'da lisans anahtarı gerekiyor. | 8.5.x (8.5.12, 2026-10-21) | [ÇIKARIM — ikincil kaynaklar] [K5] |
| **FluentAssertions** | 8.0.0+ (2025-01) Xceed Community License: yalnızca ticari olmayan kullanım ücretsiz; ticari ~129.95 USD/geliştirici/yıl. | 7.2.x (Apache-2.0) | [ÇIKARIM — ikincil kaynak] [K6] |
| **Polly** (ek uyarı) | 2026-11-16'dan sonra çıkacak **sonraki major sürüm** için Open Source Maintenance Fee (OSMF): ürününden ≥20.000 USD kazanan kuruluşlardan 20 USD/ay; lisans BSD-3 kalıyor; `Microsoft.Extensions.Http.Resilience` üzerinden dolaylı kullanım kapsam dışı. | Mevcut 8.x | [DOĞRULANDI — proje duyurusu] [K7] |

**Öneri — bu paketlerden kaçın** [ÇIKARIM]:
- MediatR yerine: doğrudan handler sınıfları + DI (`AddToCartHandler.HandleAsync`), gerekirse 50 satırlık kendi dispatcher'ı; ya da MIT lisanslı kaynak üreteçli `Mediator` (martinothamar) — lisansı doğrulanmalı. [DOĞRULANAMADI]
- AutoMapper yerine: elle yazılmış `ToDto()` extension'ları veya **Mapperly** (kaynak üreteci). [ÇIKARIM]
- MassTransit yerine: in-process outbox + `BackgroundService` dispatcher; harici broker gerektiğinde Wolverine/Rebus (lisanslarını o gün kontrol et). Modular monolith'te broker başlangıçta gereksiz.
- FluentAssertions yerine: **Shouldly** veya xUnit `Assert`; ya da 7.2.x'te sabitleme.
- Polly: doğrudan referans yerine `Microsoft.Extensions.Http.Resilience` kullan.
- **Kural:** CI'da NuGet lisans kontrolü (ör. `dotnet list package --include-transitive` + lisans allowlist script'i). Bkz. claude-setup-plan.md hook önerileri.

### 4.5 Kimlik: ASP.NET Core Identity + admin MFA

- Müşteri: e-posta/şifre + **passkey** (.NET 10+ Identity yerleşik). [DOĞRULANDI] [K2]
- Admin: ayrı role + **zorunlu MFA** (TOTP authenticator; tercihen passkey), admin alanı için ayrı cookie şeması / kısa oturum süresi, IP rate limiting (`Microsoft.AspNetCore.RateLimiting`), lockout. Admin route'ları `/admin` altında `[Authorize(Policy="AdminMfa")]` — politika `amr` claim'inde `mfa` arar. [ÇIKARIM]
- Data Protection anahtarları kalıcı depoda (PostgreSQL veya dosya + şifreleme); container yeniden başladığında cookie'ler geçersiz olmamalı. [ÇIKARIM]

### 4.6 Outbox ve idempotency (ödeme webhook'ları)

[ÇIKARIM — standart desen]
1. **Inbox/idempotency tablosu** (`payments.inbound_webhooks`): `(provider, provider_event_id)` UNIQUE. Webhook gelince önce imza/hash doğrula (iyzico/PayTR hash algoritmaları resmî dokümandan uygulanacak [DOĞRULANAMADI]), sonra `INSERT ... ON CONFLICT DO NOTHING`; çakışma varsa 200 dön ve çık.
2. Aynı transaction'da sipariş durumunu güncelle + **outbox** satırı yaz (`OrderPaid` event'i).
3. `BackgroundService` outbox'ı `FOR UPDATE SKIP LOCKED` ile okuyup e-arşiv fatura oluşturma, kargo etiketi, e-posta gibi yan etkileri tetikler; her tüketici kendi idempotency anahtarıyla.
4. Callback (kullanıcının dönüş URL'si) asla tek doğruluk kaynağı değildir; sunucudan sağlayıcı API'sine "ödeme sorgula" çağrısıyla teyit edilir.
5. Uzlaştırma işi: günlük, sağlayıcı raporu ↔ sipariş tablosu karşılaştırması.

### 4.7 Arama

- PostgreSQL **`turkish` Snowball stemmer** mevcut; `unaccent` filtreleme sözlüğü olarak stemmer'dan önce zincire eklenebilir (`CREATE TEXT SEARCH CONFIGURATION turkish_unaccent (COPY = turkish)` + `ALTER MAPPING ... WITH unaccent, turkish_stem`). [DOĞRULANDI] [K13]
- Dikkat: `unaccent` Türkçe ı/İ/ş/ğ'yi ASCII'ye indirger ("kılıç" → "kilic"); bu, kullanıcıların Türkçe karaktersiz yazdığı aramalar için **istenen** davranış, ancak stemmer'ın aksanı kaldırılmış kelimelerde doğruluğu düşebilir. Hem `turkish` hem `turkish_unaccent` vektörü tutup birleşik sıralama denenmeli. Ayrıca `lower()`/ILIKE için veritabanı collation'ı (ICU `tr-TR`) ve İ/i dönüşümü test edilmeli. [ÇIKARIM]
- `pg_trgm`: yazım hatası toleransı ve otomatik tamamlama (GIN trigram index). [ÇIKARIM]
- **Öneri:** Katalog büyüklüğü (yüzler–birkaç bin SKU) için PostgreSQL FTS + pg_trgm yeterli; ek servis yok. Eşanlamlı/fasetli arama/yazım toleransı ihtiyacı bunu aşarsa **Meilisearch** veya **Typesense** (lisans ve self-host maliyeti o gün doğrulanmalı [DOĞRULANAMADI]) bir `ISearchIndex` arkasına eklenir.

---

## 5. 3D görüntüleyici ve konfigüratör

### 5.1 Karşılaştırma

| Ölçüt | Google `<model-viewer>` | Three.js | Babylon.js |
|---|---|---|---|
| Model | Web component, deklaratif | Düşük seviye kütüphane | Tam motor |
| AR | `ar` + `ar-modes` (WebXR, Scene Viewer, Quick Look) yerleşik [ÇIKARIM — docs sayfası tam okunamadı] | Kendi WebXR kodunuz | Yerleşik WebXR |
| Variants | glTF `KHR_materials_variants`: `availableVariants`, `variantName` (null → orijinal) [DOĞRULANDI] [K14] | Manuel | Manuel/yardımcılar |
| Malzeme API | `model.materials[i].pbrMetallicRoughness.setBaseColorFactor()`, `getMaterialByName`, `createTexture`, `exportScene()` (glTF/GLB Blob) [DOĞRULANDI] [K14] | Tam kontrol | Tam kontrol |
| Bağımlılık | three.js **peer dependency**, model-viewer'ın test ettiği sürüme kilitlenmeli; v4.0.0 three r169'a geçti, npm'de güncel 4.4.0 [DOĞRULANDI kısmen] [K15] | — | — |
| Bundle | three.js'i içerir (yüzlerce KB, gzip'te ~100–200 KB bandı) [ÇIKARIM — ölçülemedi] | Tree-shaking ile ayarlanabilir | En büyük |
| Öğrenme eğrisi | En düşük | Orta | Orta–yüksek |

### 5.2 Varlık hattı (asset pipeline) [ÇIKARIM]

- Format: **GLB** (glTF 2.0 binary). Geometri sıkıştırma: **Meshopt** (hızlı decode, model-viewer/three destekli) veya Draco; dokular **KTX2 (Basis Universal)** → GPU belleği ve indirme boyutu düşer.
- Araç: `gltf-transform` CLI (Node 24 mevcut) — `optimize`, `meshopt`, `ktx2`/`uastc`/`etc1s`, `resize`, `dedup`, `prune`. Blender'dan export → CI'da gltf-transform → R2'ye versiyonlu anahtar.
- Bütçe: PDP modeli ≤ 2–3 MB (sıkıştırılmış), poster görseli AVIF/WebP; 3D asla LCP elemanı olmamalı.

### 5.3 Blazor entegrasyonu [ÇIKARIM]

- Static SSR PDP'de: `<model-viewer>` script'i **yalnızca** kullanıcı "3D görüntüle"ye tıklayınca veya bileşen viewport'a girince (`IntersectionObserver`) dinamik `import()` ile yüklenir. `poster` + `loading="lazy"` + `reveal="interaction"`.
- Enhanced navigation sayfa değiştirdiğinde script'ler tekrar çalışmaz → `Blazor.addEventListener('enhancedload', ...)` ile yeniden bağlama, eski örneklerde WebGL context'i serbest bırakma (`renderer.dispose()`, geometri/doku `dispose()`).
- Interactive island (konfigüratör): `IJSObjectReference` ile JS modülü import, `IAsyncDisposable.DisposeAsync` içinde `module.invokeVoidAsync("dispose")` ve `JSDisconnectedException` yakalama. .NET 10'daki `InvokeConstructorAsync` vb. API'ler JS sınıf örneklerini yönetmeyi kolaylaştırır.
- CLS: viewer kapsayıcısına sabit `aspect-ratio`.

### 5.4 Konfigüratör önerisi [ÇIKARIM]

- **Faz 1 — model-viewer yeterli:** Seçenekler önceden tasarlanmış sonlu malzeme setleri ise (yay sapı deri rengi, kabza sargısı, sadak deseni) `KHR_materials_variants` + `setBaseColorFactor` + `createTexture` ile doku değişimi yeterli. Parça göster/gizle için ayrı varyant veya mesh başına materyal hilesi gerekir (resmî API'de doğrudan node görünürlüğü yok; GitHub tartışmaları bunu workaround ile çözüyor [ÇIKARIM]).
- **Faz 2 — Three.js'e geç:** Parametrik geometri (boy/uzunluk), parça ekleme/çıkarma, gravür/metin dokusu, özel shader gerekiyorsa. model-viewer zaten three.js kullandığından varlık hattı aynı kalır.
- **Sipariş kaydı:** İstemci yalnızca seçim kimliklerini gönderir; **fiyat ve geçerlilik sunucuda** `Configurator` modülünde yeniden hesaplanır; sipariş satırına sürümlü JSON snapshot + `exportScene()` / canvas `toBlob()` ile üretilen önizleme yazılır (önizleme yalnızca görsel amaçlı, güvenilir veri değil).

---

## 6. Stil sistemi

| Ölçüt | Tailwind CSS v4 | Saf CSS custom properties + design tokens |
|---|---|---|
| Build | v4 standalone CLI tek binary, Node gerekmez; konfigürasyon CSS içinde (`tailwind.config.js` yok); Node olmadan npm pluginleri kurulamaz (resmî pluginler gömülü). Güncel 4.3.x. [DOĞRULANDI kısmen] [K18] | Build yok; Blazor CSS isolation (`.razor.css`) + global token dosyası. |
| Blazor ile | `.razor` dosyalarını içerik kaynağı olarak taraması için `@source` ayarı; `dotnet watch` ile paralel `--watch` süreci; CI'da ek adım. [ÇIKARIM] | Sıfır ek araç. |
| Premium/özgün tasarım | Utility sınıfları hızlı; ancak markup kalabalığı ve "Tailwind görünümü" riski. | Marka kimliği token'larla (renk, tipografi, boşluk, hareket) tek yerden. |
| CWV | Kullanılmayan CSS atılır, küçük çıktı. | Elle disiplin gerekir; yine de küçük. |

**Öneri** [ÇIKARIM]: **Saf CSS design token sistemi** (`tokens.css`: `--color-*`, `--font-*`, `--space-*`, `--radius-*`, `--motion-*`; `@layer reset, tokens, base, components, utilities`; modern CSS: `container queries`, `:has()`, `clamp()` tipografi) + bileşen başına CSS isolation. Ekip büyür veya prototip hızı kritikleşirse Tailwind v4 standalone CLI, aynı token'ları `@theme` olarak tüketecek şekilde sonradan eklenebilir.

---

## 7. Altyapı

- **Docker Compose (geliştirme):** `postgres:19` (veya prod ile aynı ana sürüm), `minio` (S3 uyumlu yerel storage), `mailpit` (SMTP yakalama); Redis yalnızca çoklu instance (output cache/Data Protection/SignalR backplane) gerektiğinde. [ÇIKARIM]
- **Loglama:** Serilog (Console + OpenTelemetry sink) veya doğrudan `Microsoft.Extensions.Logging` + OTel log exporter; PII maskeleme (TCKN, kart, adres) zorunlu. [ÇIKARIM]
- **OpenTelemetry:** ASP.NET Core, HttpClient, Npgsql (Npgsql 10 metrik adlarını OTel semantik konvansiyonlarına göre değiştirdi — dashboard'lar buna göre) [ÇIKARIM — ikincil kaynak]; OTLP → Grafana/Seq/Aspire Dashboard (geliştirmede).
- **Storage:** S3 API soyutlaması (`AWSSDK.S3` veya `Minio` istemcisi) → geliştirmede MinIO, prod'da Cloudflare R2 (egress ücretsiz modeli; fiyatları kontrol edin [DOĞRULANAMADI]) veya Türkiye'de S3 uyumlu sağlayıcı.
- **Görsel optimizasyonu — ImageSharp tuzağı:** Six Labors Split License: doğrudan (direct) paket bağımlılığı olarak kullanan, yıllık cirosu ≥ 1M USD kâr amaçlı kuruluşlar ticari lisans almalı; altında Apache-2.0. **ImageSharp 4.0 ile build-time lisans anahtarı (`sixlabors.lic`) zorunluluğu** geldi (ikincil kaynağa göre ciro altı için ücretsiz community anahtarı başvuruyla). [DOĞRULANDI lisans koşulları; anahtar detayı ÇIKARIM] [K12]
  - **Öneri:** **NetVips** (libvips bağlayıcısı; MIT/LGPL native — dağıtım koşullarını kontrol edin [DOĞRULANAMADI]) ile yükleme anında AVIF/WebP türevleri üret; veya CDN tarafında **imgproxy** (self-host) / **Cloudflare Images**. Responsive `srcset` + `sizes`, LCP görseline `fetchpriority="high"`, diğerlerine `loading="lazy"`.
- **CDN:** Cloudflare (statik varlıklar, görseller, GLB; HTML için kısa TTL + `stale-while-revalidate`). [ÇIKARIM]
- **Hosting ve KVKK** [ÇIKARIM — hukuki görüş değildir]:
  - Müşteri kişisel verileri (ad, adres, telefon, sipariş geçmişi) KVKK kapsamında. Yurt dışına aktarım 2024 KVKK değişiklikleriyle (yeterlilik kararı / standart sözleşme + Kurum'a bildirim) şartlara bağlı. CDN/e-posta/log hizmetleri de "aktarım" sayılabilir.
  - Seçenekler: (a) Türkiye'de VPS/bulut (veri yerelliği en basit), (b) AB bölgesi bulut + standart sözleşme, (c) hibrit: veritabanı Türkiye'de, statik varlık/CDN global.
  - e-Arşiv fatura için GİB onaylı **özel entegratör** seçimi (API'li) ayrı bir karar; fatura saklama yükümlülükleri entegratörde. VERBİS kayıt yükümlülüğü eşiklere bağlı.
  - Karar öncesi bir KVKK danışmanıyla görüşülmesi önerilir.

---

## 8. Test stratejisi

| Katman | Araç | Not |
|---|---|---|
| Unit | **xUnit v3** (4.0.0, 2026-08-14) — Microsoft Testing Platform (MTP) v2 varsayılan; `xunit.v3.mtp-v2` paketi; VSTest filtre sözdizimi MTP'de farklı. [DOĞRULANDI] [K16] | .NET 10+ SDK'da VSTest için `global.json` ayarı gerekebilir. |
| Bileşen | **bUnit** | Admin ve island bileşenleri; .NET 11 uyumu spike'ta. [DOĞRULANAMADI] |
| Entegrasyon | **Testcontainers.PostgreSql** (`new PostgreSqlBuilder("postgres:…").Build()`) + `WebApplicationFactory` [DOĞRULANDI] [K17] | Gerçek PostgreSQL ile FTS/`unaccent`/jsonb testleri; Respawn benzeri temizleme. |
| Mimari | ArchUnitNET / NetArchTest | Modül sınırları. |
| E2E | **Playwright for .NET** | Checkout (iyzico/PayTR sandbox), konfigüratör → sipariş akışı, mobil viewport. |
| Erişilebilirlik | **axe-core** (Playwright içinde `Deque.AxeCore.Playwright` veya JS enjeksiyonu) | WCAG 2.2 AA; her kritik sayfada sıfır "serious/critical". [ÇIKARIM] |
| Performans | **Lighthouse CI** (Node 24) | Bütçe: LCP ≤ 2.5 s, CLS ≤ 0.1, TBT proxy; INP gerçek kullanıcıda ölçülür → `web-vitals` JS ile RUM endpoint'i. [ÇIKARIM] |
| Assertion | Shouldly veya FluentAssertions 7.2.x | Bkz. §4.4. |

---

## 9. Sonuç

### 9.1 Önerilen stack

| Alan | Seçim | Etiket |
|---|---|---|
| Runtime / dil | .NET 11 + C# 15 (spike geçmezse .NET 10 + C# 14) | [ÇIKARIM] |
| Web | ASP.NET Core 11 Blazor Web App — Static SSR + streaming + enhanced nav/forms; admin Interactive Server; konfigüratör island | [ÇIKARIM] |
| Mimari | Modular monolith, 2 src + 3 test projesi, vertical slice, mimari testler | [ÇIKARIM] |
| Veri | PostgreSQL 18/19 + EF Core 11 + Npgsql 11; modül başına schema; jsonb konfigürasyon snapshot'ı | [DOĞRULANDI sürümler: K3, K13] |
| Arama | PostgreSQL FTS (`turkish` + `unaccent`) + `pg_trgm` | [DOĞRULANDI yetenek: K13] |
| Kimlik | ASP.NET Core Identity + passkey + admin MFA zorunlu | [DOĞRULANDI passkey: K2] |
| Mesajlaşma | In-process outbox + BackgroundService (broker yok) | [ÇIKARIM] |
| 3D | `<model-viewer>` (Faz 1) → Three.js (Faz 2); GLB + Meshopt + KTX2; gltf-transform | [ÇIKARIM] |
| Stil | CSS custom properties token sistemi + CSS isolation | [ÇIKARIM] |
| Görsel | NetVips veya imgproxy/Cloudflare Images (ImageSharp değil) | [ÇIKARIM] |
| Storage / CDN | S3 API: MinIO (dev) / R2 veya TR sağlayıcı (prod); Cloudflare CDN | [ÇIKARIM] |
| Gözlemlenebilirlik | Serilog + OpenTelemetry (OTLP) | [ÇIKARIM] |
| Test | xUnit v3 (MTP), bUnit, Testcontainers, Playwright, axe-core, Lighthouse CI | [DOĞRULANDI kısmen: K16, K17] |
| Kaçınılacak | MediatR ≥13, AutoMapper ≥15, MassTransit ≥9, FluentAssertions ≥8, ImageSharp (doğrudan), Polly (doğrudan, sonraki major) | [DOĞRULANDI: K4, K7, K12; ÇIKARIM: K5, K6] |

### 9.2 Kullanıcıya bırakılan kararlar

1. .NET 11 mi .NET 10 mu (spike sonucuna göre onay).
2. Ödeme sağlayıcısı: iyzico mu PayTR mı, yoksa ikisi birden (yedekli) mi; komisyon/valör karşılaştırması.
3. e-Arşiv özel entegratör seçimi.
4. Kargo firması/firmaları ve entegrasyon yolu (doğrudan API vs. aggregator).
5. Hosting bölgesi (Türkiye / AB / hibrit) ve KVKK hukuki değerlendirmesi.
6. Admin bileşen kütüphanesi (Fluent UI Blazor vs MudBlazor).
7. 3D içerik üretimi: modelleri kim yapacak, hangi ürünlerde 3D/konfigüratör olacak, AR gerekli mi.
8. Görsel işleme: kendi sunucumuzda NetVips mı, yönetilen hizmet (Cloudflare Images) mı.
9. Tailwind v4'e gelecekte izin verilip verilmeyeceği.

### 9.3 ADR başlık listesi

- ADR-0001: .NET 11 (STS) hedefleme ve .NET 12 LTS geçiş takvimi
- ADR-0002: Özel (hibrit) commerce çekirdeği — nopCommerce/Virto reddi
- ADR-0003: Modular monolith; 2 src projesi, klasör tabanlı modüller ve mimari testler
- ADR-0004: Blazor Web App render stratejisi (Static SSR varsayılan, islands, admin Interactive Server)
- ADR-0005: PostgreSQL + EF Core + Npgsql; modül başına schema
- ADR-0006: Lisans politikası ve yasaklı paketler (MediatR, AutoMapper, MassTransit, FluentAssertions, ImageSharp, Polly)
- ADR-0007: CQRS/mediator kütüphanesiz handler deseni
- ADR-0008: Outbox, inbox ve ödeme webhook idempotency'si
- ADR-0009: Ödeme sağlayıcı entegrasyonu (iyzico/PayTR) ve PCI kapsamı (hosted/iframe)
- ADR-0010: e-Arşiv fatura entegratörü
- ADR-0011: Kargo entegrasyonu
- ADR-0012: Kimlik doğrulama — Identity, passkey, admin MFA
- ADR-0013: Arama — PostgreSQL FTS (`turkish`, `unaccent`, `pg_trgm`); harici arama motoruna geçiş kriterleri
- ADR-0014: 3D görüntüleyici — model-viewer → Three.js; varlık hattı (GLB/Meshopt/KTX2)
- ADR-0015: Konfigüratör veri modeli ve sipariş snapshot'ı (sürümlü jsonb)
- ADR-0016: Stil sistemi — CSS design tokens
- ADR-0017: Görsel işleme ve CDN (NetVips/imgproxy, Cloudflare)
- ADR-0018: Hosting, veri yerelliği ve KVKK
- ADR-0019: Gözlemlenebilirlik — Serilog + OpenTelemetry
- ADR-0020: Test stratejisi ve CWV/erişilebilirlik bütçeleri (CI kapıları)

---

## Kaynaklar

Tüm kaynaklar için **erişim: 2026-11-29**.

| Kimlik | Konu | URL | Not |
|---|---|---|---|
| K1 | .NET 11 duyurusu (C# 15, ASP.NET Core 11, EF Core 11, destek) | https://devblogs.microsoft.com/dotnet/announcing-dotnet-11/ | Resmî |
| K2 | What's new in ASP.NET Core in .NET 10 | https://learn.microsoft.com/en-us/aspnet/core/release-notes/aspnetcore-10.0?view=aspnetcore-10.0 | Resmî (arama özeti üzerinden) |
| K3 | Npgsql.EntityFrameworkCore.PostgreSQL sürüm geçmişi | https://www.nuget.org/packages/Npgsql.EntityFrameworkCore.PostgreSQL/ | Resmî paket deposu |
| K4 | Lucky Penny Software lisans SSS (MediatR, AutoMapper) | https://luckypennysoftware.com/faq | Resmî |
| K5 | MassTransit lisans durumu | https://dariusz-wozniak.github.io/fossed/library/masstransit · https://codingdroplets.com/masstransit-commercial-license-dotnet | İkincil |
| K6 | FluentAssertions lisans durumu | https://dariusz-wozniak.github.io/fossed/ | İkincil |
| K7 | Polly OSMF duyurusu | https://thepollyproject.org/2026/07/14/polly-osmf-announcement.html · https://github.com/App-vNext/Polly/discussions/3183 | Proje resmî sitesi |
| K8 | nopCommerce LICENSE.md (NPL 4.0, AGPLv3 tabanlı) | https://raw.githubusercontent.com/nopSolutions/nopCommerce/develop/LICENSE.md | Resmî repo |
| K9 | nopCommerce README (.NET 10) | https://github.com/nopSolutions/nopCommerce | Resmî repo |
| K10 | nopCommerce release notes / copyright removal key | https://www.nopcommerce.com/en/release-notes · https://www.nopcommerce.com/en/nopcommerce-copyright-removal-key | 403 döndü; bilgi arama özetinden |
| K11 | Virto Commerce lisans | https://github.com/VirtoCommerce · https://virtocommerce.com/request-license | Resmî (arama özeti) |
| K12 | Six Labors lisans değişikliği, ImageSharp 4.0 | https://sixlabors.com/posts/license-changes/ · https://sixlabors.com/posts/announcing-imagesharp-400/ · https://github.com/SixLabors/ImageSharp/blob/main/LICENSE | Resmî (arama özeti) |
| K13 | PostgreSQL 19 — Text Search Dictionaries (turkish, unaccent) | https://www.postgresql.org/docs/current/textsearch-dictionaries.html | Resmî |
| K14 | model-viewer scenegraph / variants | https://modelviewer.dev/examples/scenegraph/ · https://modelviewer.dev/docs/ · https://github.com/google/model-viewer/blob/master/packages/model-viewer/src/features/scene-graph/api.ts | Resmî |
| K15 | model-viewer v4.0.0 sürüm notları | https://github.com/google/model-viewer/releases/tag/v4.0.0 · https://www.npmjs.com/package/@google/model-viewer | Resmî |
| K16 | xUnit v3 4.0.0, MTP | https://xunit.net/releases/v3/4.0.0 · https://xunit.net/docs/getting-started/v3/microsoft-testing-platform | Resmî |
| K17 | Testcontainers for .NET — PostgreSQL | https://dotnet.testcontainers.org/modules/postgres/ | Resmî |
| K18 | Tailwind CLI / standalone | https://tailwindcss.com/docs/installation/tailwind-cli | Resmî (arama özeti) |
| K19 | Install .NET on Windows (winget, desteklenen sürümler) | https://learn.microsoft.com/en-us/dotnet/core/install/windows | Resmî |
| K20 | ASP.NET e-ticaret platformları karşılaştırması (Smartstore, GrandNode, Virto) | https://grandnode.com/the-best-open-source-e-commerce-web-applications | İkincil, rakip vendor |
| K21 | SimplCommerce bakım durumu | https://dotnet.libhunt.com/compare-grandnode-vs-simplcommerce | İkincil |

### Doğrulanamayanlar (açık kalanlar)

- nopCommerce 5.00 çıkış tarihi ve "powered by" anahtar fiyatı (resmî sayfa 403).
- nopCommerce için güncel iyzico/PayTR plugin uyumluluğu.
- Virto "source-available" geçişinin tarihi.
- MassTransit ve FluentAssertions lisans detayları (yalnızca ikincil kaynak).
- model-viewer/three.js bundle boyutları ve model-viewer 4.4'ün three.js sürümü; Babylon.js güncel durumu.
- C# 14 özellik listesi (resmî sayfa bu oturumda ayrıca açılmadı).
- Admin bileşen kütüphaneleri, bUnit, Mediator, Mapperly, ArchUnitNET, NetVips, Meilisearch/Typesense lisansları ve .NET 11 uyumu.
- .NET 11 `double → decimal` dönüşüm davranışı iddiası.
- iyzico/PayTR webhook imza algoritmaları; Cloudflare R2/Images fiyatları; KVKK yurt dışı aktarım gereklilikleri.
