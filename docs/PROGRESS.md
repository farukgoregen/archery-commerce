# İlerleme Durumu

## Şu anki faz
**Commerce MVP (ödemesiz)**: çalışıyor, 38/38 test geçti (2026-12-09). Tasarım "Kervansaray ve Ocak" (K-19) siteye uygulandı (2026-12-04). Phase 0 araştırması 2026-11-29'da tamamlandı.

## Tamamlananlar (2026-11-29)
- Proje çalışma alanı: `Desktop/ArcheryCommerce`, git, `eleven/2026-11-29-phase0-arastirma` dalı, private GitHub repo `farukgoregen/archery-commerce`.
- Ortam incelemesi: .NET SDK yalnızca 8.0.425 (**desteği 2026-11-10'da bitti**), Node 24, Docker 29, gh (giriş yapılmış), Python 3.12. Blender ve psql yok. MCP: yalnızca Claude Docs.
- Rakip ölçümü (yerleşik tarayıcı): 10 site, masaüstü ve mobil, 18 ekran görüntüsü → `research/competitor-analysis.md` (CMP-01…20).
- Paralel araştırma (4 subagent): Google/SEO/UX (SEO-01…30, UX-01…40), mevzuat ve ödeme (COMP-xx), teknoloji ve mimari, sektör ve marka.
- Sentez: DECISIONS-LOG, PRD v0.1, ROADMAP v0.1, architecture v0.1, security v0.1, performance-budget v0.1, design-exploration-plan v0.1.

## Phase 2 başladı (2026-11-29)
- Kullanıcı Konsept 1 "Performans"ı seçti; marka adı sonraya bırakıldı (çalışma adı BOZOK).
- Tıklanabilir site prototipi: `design/prototypes/konsept-1-performans.html` (dal `eleven/2026-11-29-konsept1-prototip`). İçerik: ana sayfa, PLP (çalışan facet filtreleri, URL'de durum), PDP (lb/el yönü, GPP hesabı, 3D incele yer tutucusu, mobil sticky bar), sepet çekmecesi, Türkçe karakter toleranslı arama + öneriler, yay seçim sihirbazı, tasarım sistemi sayfası. Tüm ürün ve fiyatlar örnek.
- Doğrulama: script `node --check` ile söz dizimi kontrolünden geçti. Tarayıcıda görsel kontrol yapılmadı (artifact claude.ai oturumu istiyor).

## Commerce MVP kodlaması başladı (2026-12-02), dal `eleven/2026-12-02-commerce-mvp`
Kullanıcı talimatı: marka adını boşver, Konsept 1'e göre siteyi kodla; 3D ve ödeme sonra. Ürün listesi, satıcı paneli ve müşteri kısmı yapılacak.
- ADR-0001…0006 kabul edildi (`architecture/decisions/`). .NET 11 SDK (11.0.100) kuruldu. PostgreSQL 17 Docker'da (127.0.0.1:5433), şifreler user-secrets'ta (repoda değil). Başlatmak için: `scripts/db-up.ps1`.
- Docker Desktop açılış hatası: `%LOCALAPPDATA%\Docker\run` içindeki bozuk socket dosyaları. Klasör `run.stale-…` olarak yeniden adlandırıldı (silinemedi; istenirse yeniden başlatma sonrası silinebilir).
- **Bitti, derleniyor:** Modules (Catalog: domain, facet'li listeleme, Türkçe toleranslı arama, satıcı servisleri; Cart; Ordering: sipariş, stok rezervasyonu, durum geçişleri; Customers: Identity + adresler), 4 migration, geliştirme seed'i (örnek katalog + satıcı hesabı), Program.cs, güvenlik başlıkları, Konsept 1 CSS'i, layout, ana sayfa, kategori (filtre/sıralama/sayfalama), ürün detayı (varyant seçimi, GPP, JSON-LD), arama + öneri API'si, sepet, sipariş verme (ödemesiz, "Ödeme bekleniyor"), sipariş onayı (imzalı bağlantı), misafir sipariş takibi.
- (2026-12-02 akşamı itibarıyla henüz çalıştırılmamıştı; 2026-12-03'te çalıştırıldı, aşağıya bakın.)

## MVP çalışır hale geldi (2026-12-03)
- Uygulama çalıştırıldı; migration'lar ve seed (7 kategori, 19 örnek ürün, satıcı hesabı) çalıştı.
- **Tarayıcıda doğrulandı:** ana sayfa; kategori filtreleri ("26–35 lb" + "Sol" → 6 ürün, sayaçlar doğru); ürün sayfasında varyant seçimi ve sepete ekleme; sepet; ödeme formu doğrulaması (Türkçe hatalar, veri korunuyor); sipariş `AC-2026-000001` (veritabanında stok 8 → 7); satıcı girişi, özet, sipariş durumunu "Ödendi" yapma (geçmişiyle); ürün düzenleme kaydı; mobil ürün sayfası ve sabit satın alma çubuğu; yay seçim sihirbazı.
- Eklenenler: müşteri hesabı (`/hesap`, sipariş detayı, adresler), satıcı paneli (`/satici`: özet, ürünler + yay varyant üretici, kategoriler, siparişler, müşteriler), yay seçim sihirbazı, Identity sayfaları Türkçe ve Konsept 1 stilinde, yeniden bağlanma uyarısı Türkçe.
- Düzeltmeler: DbContext'ler transient (statik SSR'de layout ve sayfa eşzamanlı sorgu yapıyordu); stemmer "yayı"yı "ya"ya indirgiyordu; Identity şema sürümü `ModuleRegistration`'a taşındı.
- **Testler: 32/32 geçti** (`dotnet test`; unit + gerçek PostgreSQL'de entegrasyon: eşzamanlı son stok rezervasyonu, sunucu tarafı fiyat, iptalde stok iadesi, stok yetersizken siparişin reddi, misafir sipariş sorgusunda e-posta eşleşmesi).
- Satıcı girişi: `satici@archerycommerce.test`, şifre user-secrets'ta (`dotnet user-secrets list --project src/ArcheryCommerce.Web`).

## Kervansaray tasarımı siteye uygulandı (2026-12-04), dal `eleven/2026-12-04-kervansaray-tasarim`
- Kullanıcı kararları: K-18 (yeni motif kuralı), K-19 (tasarım yönü "Kervansaray ve Ocak"), K-20 (siyasi semboller yok).
- Prototip: `design/prototypes/konsept-kervansaray.html` + `motifler.js` (12 kilim motifi ve anlamları, motif sözlüğü).
- Site: yeni palet ve Alegreya yazı tipleri (yerel, OFL; Google Fonts bağlantısı ve CSP izni kaldırıldı); header'da heybe (sepet) ve börklü figür (hesap) ikonları; taç kapı hero; kemerli kategori kapıları (çarşı); mihrabiye nişinde ürün görseli, köşebentlerde hayat ağacı ve ürünün çarşı simgesi; geniş ekranda sayfa kenarlarında çizilip kaybolan motifler (ödeme, hesap formları ve satıcı panelinde kapalı); ürün kartı hover'ında kilim çerçeve, köşe motifleri ve anlam etiketi; saçak, kuşak ve su yolu geçişleri. "Hareketi azalt" tercihinde motifler hareketsiz.
- En üstteki duyuru şeridi kaldırıldı (kullanıcı isteği).
- **Doğrulandı (tarayıcı, 5226 portunda ayrı kopya):** ana sayfa, kategori + kart hover, ürün sayfası, sepete ekleme ve sepet, ödeme sayfası (kenar motifleri kapalı), satıcı paneli, mobil 390 px (taşma yok). Fontların yerelden yüklendiği ve Türkçe küçük büyük harflerde "İ" doğru çıktığı kontrol edildi. **Testler: 32/32 geçti.**
- Zenginleştirme (aynı gün, kullanıcı geri bildirimi "hâlâ çok sade"): motifler çift konturlu (koyu alt iplik + altın iplik), yeni motifler çengel ve su yolu; motifler çizilerek kaybolur (göz → renk → kontur). Taç kapıya yan motif sütunları, kitabe kuşağı, köşe rozetleri, inci dizisi, kor kıvılcımları; başlık altında tezhip; vitrin altında kilim kenar suyu. Çarşı kapıları taç kapı panosu (desenli taş çerçeve, kök boya noktalı kemer, kilit taşı, kilim taban, çarşı simgesi). Sayfa kenarı motifleri denendi, sonra kullanıcı isteğiyle kaldırıldı (kalabalık). Doğrulandı: tarayıcıda 1870 px ve 390 px, bölüm geçişinde set değişimi ve silinme sırası ölçüldü; 32/32 test.
- Kartlar kemerli niş + desenli taş + simge + tezhip + köşe taşları + baklava etiketler + kilim taban; filtre paneli çerçeveli, göz baklavası işaret kutuları; rehberler çerçeveli ve motifli, güven satırı madalyonlu; ürün sayfası kemeri desenli taş zeminde, köşelerde ürünün kendi simgesi. Sepet adı her yerde "Heybe" (K-21).
- Motif kütüphanesi 23 motif (kullanıcının 20'lik tablosu tamamen çizildi), `/motifler` sözlük sayfası, footer motif şeridi, çarşı → motif eşlemesi (K-22), kart kenarlarında ürüne özgü motifler, kart işlemesi tam kenar ve köşelere oturuyor (görsel çerçevesiyle çakışma yok).
- İşlev alanları şıklaştırıldı (motif kuralı K-18 korunarak, içler motifsiz): arama kutusu baklava uçlu çerçeve, arama simgesi yerine göz motifi; sıralama ve adet seçimi çerçeveli, baklava oklu; satın alma paneli kilim üst şeritli çerçeve, fiyat levhası ("KDV dahil"), seçenekler karo düğme (seçili karoda kök boya baklava, tükenen taralı), Heybeye ekle düğmesinde heybe simgesi; Açıklama / Teknik özellikler / Uyumlu oklar panelleri motif simgeli ve baklava açma işaretli, özellik tablosu zebra; GPP kutusu formül çipleriyle. Doğrulandı: 1640 px ve 375 px (taşma yok); 32/32 test.
- Detay başlıklarında motif yerine tomar/ölçü/ok/denk simgeleri; kategori menüsü baklava uçlu çizgi ve tezhip işaretiyle sadeleşti; başlıklara 11 yeni okçuluk motifi ve yeni logo (K-23). Doğrulandı: tarayıcı, 32/32 test.
- Bilinen: mobilde fare olmadığından kart hover'ı yok (istenirse kart ekrana gelince bir kez çizilebilir).

## 3D başladı (2026-12-05), dal `eleven/2026-12-04-kervansaray-tasarim`
- ADR-0014: GLB varlık hattı + bağımlılıksız WebGL görüntüleyici; renk paleti `wwwroot/3d/renkler.json` (derlemesiz değişir, renkler şimdilik örnek).
- Kullanıcının 7 parçalı ok çantası STL'leri `assets/3d/ok-cantasi/`; montaj `montaj.json` (geometriden çıkarıldı: gövde parçaları 250 mm'de üst üste, 10 mm geçme yuvası, kapak menteşesi). `tools/model3d/stl2glb.py` ile tek GLB (1,98 MB ham).
- Önizleme: `/3d/ok-cantasi` (noindex). Döndür, yakınlaştır (tekerlek/iki parmak/klavye), parçaya tıklayıp seç, renk değiştir, parçaları ayır/birleştir. Modül yalnızca 3D bölümü olan sayfada yüklenir.
- Doğrulandı: tarayıcıda 1440 px ve 375 px (taşma yok), seçim, renk değişimi, ayırma; 32/32 test.
- Motifler 3D: motifler.js tanımlarından kabartma plaket (madalyon + zemin + işleme), orta dilimin yüzüne kıvrılarak oturur; seçenekler pıtrak, koçboynuzu, göz, hayat ağacı. Parçalı ok (temren motifinden bıçaklı uç, gövde, iki tüy + horoz tüyü, gez) çantanın bölmesinde; 'Oku çıkar' ve 'Parçaları ayır' ile ayrışır, her parça renklendirilir. `tools/model3d/uretec.py`. GLB 2,26 MB.
- Kullanıcı videosundaki hata giderildi: sayfalar arası geçişte (enhanced navigation) eski görüntüleyici kapanmıyor, iki model aynı tuvalde karışıyordu; artık her kurulum kendi tuvali ve dinleyicileriyle açılıp ürün değişince kapanıyor. Ok çantadan çıkarıldı (K-25); motif yeri seçimi: yan yüz / kapağın üstü.
- Sıradaki: montajı kullanıcı kontrol etsin; renkler ve parça seçenekleri satıcı paneline + veritabanına taşınsın, seçim Heybe'ye yazılsın (sunucu doğrulamalı); ürün sayfasına "3D incele" bağlantısı; GLB'yi 1,5 MB bütçesine indirmek (kulp seyreltme, konum nicemleme).

## Alt kategoriler ve rehber yazıları (2026-12-09), dal `eleven/2026-12-04-kervansaray-tasarim`
- Kullanıcı isteği: kategorilerin alt kategorileri panelden yönetilsin; ana sayfadaki rehber kartları "Devamını oku" ile tam sayfaya gitsin, satıcı yeni yazı ekleyip motifini seçebilsin (K-27).
- Alt kategori: `Category.ParentId` (tek seviye). Panelde "Üst kategori" seçimi, ağaç görünümü; ürün formunda alt kategoriler "— " ile. Menü ve ana sayfa yalnızca ana kategorileri gösterir; ana kategori sayfası alt kategorilerin ürünlerini de listeler ve "Tümü · alt kategoriler" satırı çıkar; alt kategori sayfasında yol üst kategoriyi içerir, filtre boşsa üst kategorinin filtreleri kullanılır.
- Rehber: `catalog.Guides` tablosu (migration `AltKategoriVeRehber`), `GuideService`, `/rehberler`, `/rehber/{adres}`, satıcı paneli `/satici/rehberler` (başlık, adres, özet, yazı, motif + canlı önizleme, ek bağlantı, sıra, yayın/taslak, iki adımlı silme). Yazı düz metin: boş satır paragraf, `## ` ara başlık, `- ` madde; HTML yorumlanmaz. Geliştirme seed'i mevcut üç rehberi uzun metinleriyle ekler.
- Düzeltme: `motifler.js` içinde mitoloji bloğu 4 kez kopyalanmıştı (103 KB → 47 KB; eski kopyalar son kopyanın alt kümesiydi).
- Geliştirmede satıcı şifresi kurtarma: `dotnet run -- --Seed:ResetAdminPassword=true` (yeni şifre user-secrets'taki `Seed:AdminPassword`).
- **Doğrulandı:** 35/35 test (yeni entegrasyon testleri: alt kategori listeleme ve sayımı, tek seviye ve silme kuralı, rehber kaydı/taslak/adres çakışması). Tarayıcıda (5226): ana sayfa kartları ve "Devamını oku", rehber sayfası, `/rehberler`, olmayan rehber mesajı, alt kategori satırının görünümü (örnek işaretlemeyle), motif önizleme fonksiyonu. **Doğrulanmadı:** satıcı panelindeki rehber ve kategori formları tarayıcıda (giriş gerekiyor; kullanıcı dener).
- Önceden kalan iki sorun aynı gün düzeltildi: genel 404 sayfası Türkçe ve site tasarımında (404 durum kodu, noindex); her sayfadaki CSP hatasının kaynağı Blazor `<ImportMap />` satır içi betiğiydi, kaldırıldı (modüller zaten parmak izli `src` ile yükleniyor, dinamik import yok). Doğrulandı: 404 sayfası, import map yok, iki modül yükleniyor, enhanced navigation çalışıyor, yeni yüklemede CSP hatası yok.

## Kategori filtreleri panelden (2026-12-09), aynı dal
- Kullanıcının asıl isteği: kategori sayfasının solundaki filtre grupları (Çekiş ağırlığı, El yönü, Stil, Malzeme…) panelden eklenip çıkarılabilsin (K-28).
- `Category.FilterConfig` (JSON, migration `KategoriFiltreAyari`): grup listesi ve sırası, başlık, göster/gizle, gizlenen seçenekler, çekiş ağırlığı aralıkları. Ayar kaydedilmemiş kategoriler eskisi gibi görünür (varsayılan gruplar + FilterKeys). Alt kategori "Üst kategorinin filtrelerini kullan" seçebilir.
- Panel → Kategoriler → Düzenle → "Yandaki filtreler": sırala (▲▼), adlandır, göster/gizle, kaldır, seçenekleri tek tek gizle, lb aralığı ekle/sil, "Filtre ekle" (el yönü, beden, renk, stok, ürünlerdeki özellikler ya da yeni özellik adı). Seçenekler ürünlerden gelir.
- Rehber hatası (kullanıcı videosu `bozuk.mp4`): boşluksuz çok uzun kelime yazı sayfasını yana taşırıyordu. `overflow-wrap: anywhere` eklendi (rehber kartları ve sayfası, kategori başlığı, filtreler). Doğrulandı: aynı rehberde sayfa genişliği pencereyi aşmıyor.
- **Doğrulandı:** 36/36 test (yeni: kaydedilmiş filtre ayarı grup sırası, başlık, gizli seçenek, özel aralık ve geçersiz aralık reddi). Tarayıcıda yaylar sayfasının filtreleri değişmedi, "26–35 lb + Sol" yine 6 ürün. **Doğrulanmadı:** paneldeki filtre düzenleyici tarayıcıda (giriş gerekiyor).

- Rehber önizlemesi: panelde "Önizle" düğmesi formdaki hâli kaydetmeden, vitrin stilleriyle (ana sayfa kartı + yazı sayfası) bir pencerede gösterir; Esc ya da Kapat ile kapanır.
- Filtre düzenleyici hatası (kullanıcı: "kaldır deyip kaydediyorum, bazen geri geliyor"): Kaldır/Taşı düğmeleri satırı sıra numarasıyla buluyordu; bağlantı gecikip ekran güncellenmeden ikinci tıklama gelirse yanlış satır siliniyordu. Satır artık kendisiyle bulunuyor, satırlara `@key` eklendi. Sunucu logu okunamadı (kullanıcı durdurdu); neden kod incelemesiyle bulundu, panelde tarayıcıda denenmedi.

## Tirdan: 3D kişiselleştirmeli ürün (2026-12-09), aynı dal
- Kullanıcı isteği: çantanın adı Tirdan; ürün olarak eklensin, ürün sayfası 3D ile açılsın; montaj hataları düzeltilsin; kapağa isim; her kişiselleştirme ücretli, ücretler panelden (K-29).
- Montaj (`assets/3d/ok-cantasi/montaj.json`, STL ölçümüyle): kulp ve tutucu gövdenin ince yüzüne (yuvarlak uç, y=126; tutucunun kavisli tabanı r 42.1 bu yüzeye göre çizilmiş); gövde üst ve alt parça yer değiştirdi (kullanıcı kararı; "son" parçanın 5 mm kapalı tabanı artık ortada kalıyor, kullanıcıya bildirildi); kapak 2.5 mm geçme oluğu ağız halkasının kenarına oturacak şekilde 767.5'e indi (önceden havadaydı). GLB yeniden üretildi.
- Motif seçimine "Motifsiz" (varsayılan) eklendi; madalyon motifsizde gizli ("!" koşulu). Kapağa isim: görüntüleyicide tuvalden dokulu yazı (Alegreya SC, altın dolgu, koyu kontur), isim yazılınca "Kapağın üstü" kilitlenir; sunucu da reddeder.
- Fiyat: `ConfiguratorOption` tablosu (renk, parça varsayılanı, motif, isim; ücretler 0 başlar), `ConfiguratorService.QuoteAsync` sunucuda doğrular ve hesaplar (varsayılan renk ücretsiz, farklı her parça renginin ücreti, motif, isim; bilinmeyen parça/renk/motif ve geçersiz isim reddedilir). `/api/3d/{model}/secenekler` (palet) ve `/api/3d/{model}/fiyat` (gösterim). Heybe satırı seçimi normalize JSON olarak taşır; fiyat her okumada güncel tabloyla hesaplanır; aynı seçim birleşir, farklı seçim ayrı satır; sipariş satırı özet + JSON saklar. Panel: `/satici/kisisellestirme` (renk ekle, ücret, aç/kapa, parça varsayılan rengi), ürün formunda "3D model" seçimi.
- Tirdan ürünü geliştirme seed'iyle eklendi: **örnek** işaretli, fiyat (2.400 ₺) ve stok gerçek değil; satıcı panelden gerçek fiyatı girmeli.
- Düzeltmeler: rehber panelindeki `.motif-secim` stili 3D motif ızgarasını bozuyordu (sayfa yana taşıyordu), ayrı sınıf yapıldı; görüntüleyicide yeni `durum()` fonksiyonu durum yazısını gölgeliyordu ("yükleniyor" kapanmıyordu).
- **Doğrulandı:** 38/38 test (yeni: sunucu fiyat hesabı ve ret kuralları; heybede ayrı/birleşik satırlar, fiyat ve siparişe geçiş). Tarayıcıda (5226): ürün sayfası 3D ile açılıyor, isim kapakta görünüyor, kapak seçeneği kilitleniyor, fiyat kutusu sunucudan geliyor, heybeye kişiselleştirme özetiyle ekleniyor; kulp ince yanda; parçalar ayrılınca gövde sırası doğru. **Doğrulanmadı:** `/satici/kisisellestirme` tarayıcıda (giriş gerekiyor); kapak oturuşu yakın plan (görüntüleyicide kaydırma yok, ölçüyle doğrulandı). Bilinen: parçalar ayrılınca kamera en üst parçaları tam sığdırmıyor.

## Sıradaki adımlar
1. Ödeme entegrasyonu (iyzico/PayTR; sağlayıcının ürün kategorisini kabul ettiği teyit edildikten sonra).
2. Ödeme onay kutusunun erişilebilir adını düzelt ("True" okunuyor). (Fontlar 2026-12-04'te yerele alındı.)
3. Yasal metinler (mesafeli satış, ön bilgilendirme, KVKK) hukukçu onayıyla; şu an sözleşme sürümü `taslak-2026-12`.
4. E-posta bildirimleri (sipariş onayı, durum değişikliği), ürün görselleri yükleme.
5. 3D inceleme (dekoratif) ve marka adı.

## Devam eden
- Kullanıcının prototip geri bildirimi bekleniyor.

## Açık problemler / riskler
1. Ödeme sağlayıcılarının okçuluk ürünlerini kabul edip etmediği yazılı olarak teyit edilmedi (bkz. market-and-compliance.md).
2. Google Merchant ve Meta reklam uygunluğu belirsiz veya olumsuz → pazarlama planı organik kanallara dayanıyor.
3. Ölçülemeyen siteler: 3Rivers (Cloudflare bot doğrulaması), Amazon ve Etsy (denenmedi; bot koruması bekleniyor).
4. Rakip ölçümleri Black Friday haftasına denk geldi.
5. Terminoloji belirsizliği: sadak / tirkeş / kemend kullanımları kaynaklar arasında farklı.
6. Ürün verisi ve fotoğraf yok; tasarım doğrulaması için en az 10 gerçek ürün gerekiyor.

## Sonraki görevler (Kapı 0 sonrası)
1. Kullanıcı kararları: marka kısa listesi, .NET yönü, hibrit altyapı, terminoloji.
2. Ödeme sağlayıcılarına (iyzico, PayTR) ürün kategorisi teyidi için başvuru (kullanıcı yapar).
3. Phase 1: PRD v1.0, `architecture/database.md`, ADR-0001…0006.
4. .NET 11 SDK kurulumu (onayla) + 1 günlük spike.
5. Phase 2: üç konsept prototipi.
