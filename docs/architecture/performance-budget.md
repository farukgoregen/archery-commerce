# Performans Bütçesi (v0.1, taslak)

**Resmî hedef (Google Core Web Vitals, gerçek kullanıcıların 75. yüzdeliği):** LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1. Kaynak ve ölçüm yöntemi: [../research/google-requirements.md](../research/google-requirements.md).

Aşağıdaki bütçeler **bizim tasarım hipotezimizdir**, Google standardı değildir. Laboratuvar ölçümü: Lighthouse mobil profili (Moto G Power / yavaş 4G). Prototip ve Phase 3 sonrası ölçülüp güncellenecek.

## 1. Sayfa bütçeleri (sıkıştırılmış transfer, ilk yükleme, mobil)

| Sayfa | HTML | CSS | JS (toplam) | Font | Görsel (ilk ekran) | Lab LCP hedefi |
|---|---|---|---|---|---|---|
| Ana sayfa | ≤ 40 KB | ≤ 30 KB | ≤ 60 KB | ≤ 80 KB (2 aile, woff2, subset) | Hero ≤ 150 KB (AVIF) | ≤ 2.0 s |
| PLP | ≤ 60 KB | ≤ 30 KB | ≤ 60 KB | (paylaşımlı) | İlk 4–6 kart ≤ 200 KB | ≤ 2.0 s |
| PDP | ≤ 50 KB | ≤ 30 KB | ≤ 70 KB (**3D hariç**) | (paylaşımlı) | Ana görsel ≤ 150 KB | ≤ 2.0 s |
| Checkout | ≤ 40 KB | ≤ 30 KB | ≤ 60 KB + ödeme sağlayıcı iframe | (paylaşımlı) | — | ≤ 2.0 s |
| 3D Studio | — | — | model-viewer ≈ 250 KB* | — | GLB ≤ 1.5 MB (Draco/Meshopt + KTX2) | Poster LCP ≤ 2.5 s; model etkileşimi ≤ 4 s |

\* Hawk Design'da `model-viewer.min.js` 252 KB transfer olarak ölçüldü (competitor-analysis §3). Kendi build'imizde doğrulanacak.

Referans karşılaştırma (ölçüldü): Hawk Design ilk açılış ~18,7 MB ve GLB 1,94 MB. Hedefimiz bunun **en az 5 kat altında** kalmak.

## 2. Kurallar
- PERF-01 LCP elemanı her zaman bir `<img>` (AVIF/WebP, `srcset` + `sizes`, `fetchpriority="high"`, lazy değil). 3D canvas hiçbir zaman LCP elemanı olmaz.
- PERF-02 Tüm görsellerde `width` ve `height` (veya `aspect-ratio`) tanımlı olur. Font için `size-adjust` ile metric uyumlu fallback kullanılır (CLS).
- PERF-03 Fontlar self-host, woff2 formatında, Latin + Latin Extended (Türkçe) subset, en fazla 2 aile ve 4 kesim. `font-display: swap`.
- PERF-04 Üçüncü taraf script'leri (analitik, chat, tag manager) bütçeye dahildir ve onaya bağlıdır. Yüzen chat widget'ı yok (CMP-17).
- PERF-05 3D JS ve GLB yalnızca kullanıcı "3D incele" dediğinde veya Studio sayfasında yüklenir. PDP'de 3D için yalnızca poster görseli bulunur.
- PERF-06 Brotli sıkıştırma, statik varlıklarda uzun cache süresi + hash'li dosya adları, HTML için kısa cache + output caching.
- PERF-07 Veritabanı: PLP sorgusu tek round-trip (projection), N+1 yok (EF Core sorgu sayısı entegrasyon testinde assert edilir).
- PERF-08 INP: autocomplete debounce (≥150 ms), uzun görevler 50 ms'nin altında. Filtreler GET formu + enhanced navigation ile çalışır.

## 3. Testlere entegrasyon
- **Lighthouse CI**: PR başına ana sayfa, bir PLP ve bir PDP. Bütçe dosyası (`budget.json`) bu tablodan üretilir. Bütçe aşımı build'i uyarı veya hata seviyesinde düşürür.
- **Playwright**: bundle boyutu ve istek sayısı assert'leri (ör. PDP'de `.glb` isteği **yok**).
- **RUM**: `web-vitals` JS kütüphanesi (≈2 KB) ile p75 LCP/INP/CLS kendi endpoint'imize gönderilir (çerez onayı gerekmeyen, anonim ve toplu ölçüm; KVKK açısından teyit edilecek). Search Console CWV raporu ile karşılaştırılır.
