# Yol Haritası (v0.1)

Süreler **tahmindir** (tek geliştirici + AI asistanı, yarı zamanlı değil). Her faz bir **kapı** ile biter: kapıdaki kararlar verilmeden sonraki faz başlamaz.

```mermaid
flowchart LR
  P0[Phase 0<br/>Araştırma] --> G0{Kapı 0}
  G0 --> P1[Phase 1<br/>Ürün mimarisi]
  P1 --> G1{Kapı 1}
  G1 --> P2[Phase 2<br/>Tasarım keşfi]
  G1 --> S[.NET spike<br/>1 gün]
  P2 --> G2{Kapı 2}
  S --> G2
  G2 --> P3[Phase 3<br/>Teknik temel]
  P3 --> P4[Phase 4<br/>Commerce MVP]
  P4 --> G4{Kapı 4<br/>soft launch}
  G4 --> P5[Phase 5<br/>3D / Studio]
  G4 --> P6[Phase 6<br/>Üretim hazırlığı]
  P5 --> P6
```

| Faz | İçerik | Çıktı | Tahmini süre | Bağımlılık |
|---|---|---|---|---|
| **0. Araştırma** | Rakip, UX, Google, mevzuat, teknoloji, sektör, marka | `docs/research/*`, DECISIONS-LOG | ✅ 2026-11-29 (v0.1) | — |
| **Kapı 0** | Kullanıcı incelemesi: marka kısa listesi, .NET yönü, hibrit altyapı, ödeme sağlayıcısı başvurusu | Onaylanan / reddedilen öneriler | — | Phase 0 |
| **1. Ürün mimarisi** | PRD v1.0, kullanıcı yolculukları, site haritası, veri modeli taslağı (database.md), ADR-0001…0006 | Onaylı PRD + ADR'ler | 1–2 hafta | Kapı 0 |
| **Kapı 1** | MVP kapsam onayı. **Ödeme sağlayıcılarından okçuluk ürünleri için yazılı teyit**. Mali müşavir ön görüşmesi | — | — | Phase 1 |
| **2. Tasarım keşfi** | 3 konsept prototipi (design-exploration-plan.md), seçim, design-tokens.json, component-rules | Seçilmiş görsel yön + token sistemi | 2–3 hafta | Kapı 1 |
| **.NET spike** | net11.0 uyumluluk spike'ı (tech-evaluation §1.7) | ADR-0002 | 1 gün | Kapı 1 (SDK kurulumu onayı) |
| **Kapı 2** | Tasarım yönü + .NET sürümü kesinleşir | — | — | Phase 2, spike |
| **3. Teknik temel** | Solution, Docker Compose (PostgreSQL), config, Serilog/OTel, Identity, test altyapısı, CI (build + test + lisans + Lighthouse), token → CSS, temel bileşenler | Çalışan iskelet, yeşil CI | 2–3 hafta | Kapı 2 |
| **4. Commerce MVP** | Katalog, kategori, arama, PLP/PDP, sepet, misafir checkout, ödeme, sipariş, e-arşiv, tek kargo firması, temel admin, yasal sayfalar, SEO temeli | Kapalı beta / soft launch | 8–12 hafta | Phase 3, Kapı 1 teyitleri |
| **Kapı 4** | Hukuk incelemesi (sözleşmeler, KVKK metinleri), ETBİS kaydı, gerçek ürün verisi ve fotoğraflar | Canlıya çıkış onayı | — | Phase 4 |
| **5. Etkileşimli deneyim** | Tek aksesuarda (sadak önerilir) 3D viewer → görsel kişiselleştirme → siparişe aktarım; performans ve fallback | Studio v1 | 4–6 hafta | Kapı 4 (3D model kaynağı) |
| **6. Üretim hazırlığı** | Güvenlik testleri, sızma testi, erişilebilirlik (otomatik + manuel), performans (RUM), yedekleme provası, izleme | Genel lansman | 2–4 hafta | Phase 4–5 |

## Sürüm planı (özet; ayrıntı PRD §6'da)
- **MVP (Phase 4):** satılabilir mağaza, Türkiye, TRY, Türkçe.
- **v1 (lansman sonrası 1–3 ay):** yorumlar, kupon ve kampanyalar, favoriler, iade portalı, rehber içerik genişlemesi, ikinci kargo firması.
- **v2:** Studio genişlemesi (kemend, zihgir, kıyafet işleme), İngilizce + uluslararası gönderim, topluluk ve etkinlik takvimi, olası entegrasyon: masaüstündeki `okçuluk` atış analizi projesiyle içerik bağlantısı (ayrı ürün; yalnızca fikir).

## Kritik yol riskleri
1. **Ödeme sağlayıcısının okçuluk ürünlerini kabul etmesi.** Kabul edilmezse MVP durur. → Kapı 1'de yazılı teyit alınır, alternatif sağlayıcı belirlenir.
2. **Gerçek ürün verisi ve fotoğraf.** Bunlar olmadan PLP/PDP tasarımı doğrulanamaz. → Phase 2'de en az 10 gerçek ürünle prototip yapılması önerilir.
3. **Kargo:** uzun paketler (yay, ok) için desi maliyeti ve firma kısıtları. → Phase 1'de fiyat teklifi alınır.
4. **3D model üretimi:** model kaynağı ve maliyeti belirsiz (Blender kurulu değil). → Phase 5 öncesinde karar verilir.
