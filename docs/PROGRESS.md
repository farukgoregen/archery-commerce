# İlerleme Durumu

## Şu anki faz
**Phase 0: Araştırma ve Keşif**: v0.1 tamamlandı (2026-11-29). **Kapı 0 incelemesi bekleniyor.**

## Tamamlananlar (2026-11-29)
- Proje çalışma alanı: `Desktop/ArcheryCommerce`, git, `eleven/2026-11-29-phase0-arastirma` dalı, private GitHub repo `farukgoregen/archery-commerce`.
- Ortam incelemesi: .NET SDK yalnızca 8.0.425 (**desteği 2026-11-10'da bitti**), Node 24, Docker 29, gh (giriş yapılmış), Python 3.12. Blender ve psql yok. MCP: yalnızca Claude Docs.
- Rakip ölçümü (yerleşik tarayıcı): 10 site, masaüstü ve mobil, 18 ekran görüntüsü → `research/competitor-analysis.md` (CMP-01…20).
- Paralel araştırma (4 subagent): Google/SEO/UX (SEO-01…30, UX-01…40), mevzuat ve ödeme (COMP-xx), teknoloji ve mimari, sektör ve marka.
- Sentez: DECISIONS-LOG, PRD v0.1, ROADMAP v0.1, architecture v0.1, security v0.1, performance-budget v0.1, design-exploration-plan v0.1.

## Devam eden
- Yok (kullanıcı incelemesi bekleniyor).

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
