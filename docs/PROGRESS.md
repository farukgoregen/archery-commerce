# İlerleme Durumu

## Şu anki faz
**Phase 0: Araştırma ve Keşif**: v0.1 tamamlandı (2026-11-29). **Kapı 0 incelemesi bekleniyor.**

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
- **Henüz çalıştırılmadı / test edilmedi.** Uygulama bir kez bile başlatılmadı; migration ve seed çalışması doğrulanmadı.

## Yarın kaldığımız yer (sıradaki adımlar)
1. `.claude/launch.json` ekle (http://localhost:5225), uygulamayı çalıştır, migration + seed + vitrin akışını tarayıcıda kontrol et.
2. Müşteri hesabı sayfaları: `/hesap` (siparişlerim), `/hesap/siparis/{no}`, `/hesap/adresler`; Identity sayfalarını Türkçeleştir ve stillendir.
3. Satıcı paneli (`/satici`, Interactive Server, `SellerPolicy`): özet, ürünler (liste + ekle/düzenle + varyant/özellik), kategoriler, stok, siparişler (durum değiştirme), müşteriler.
4. Yay seçim sihirbazı sayfası (`/yay-secim-sihirbazi`; menüde bağlantısı var, sayfa yok).
5. Unit testler (TurkishText, SearchIndex.Parse, kargo hesabı) + entegrasyon testleri (stok rezervasyonu, fiyat manipülasyonu).
6. Satıcı girişi: e-posta `satici@archerycommerce.test`, şifre user-secrets'ta (`dotnet user-secrets list --project src/ArcheryCommerce.Web`).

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
