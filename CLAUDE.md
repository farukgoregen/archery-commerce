# ArcheryCommerce: Claude çalışma kuralları

Geleneksel Türk okçuluğu malzemeleri ve kıyafetleri için premium uzman e-ticaret platformu. Ana dil **C#**. Geçici ad: ArcheryCommerce (marka kesinleşene kadar kodda bu ad kullanılır).

## Şu anki aşama
Phase 0–1 (araştırma ve ürün mimarisi). **Onaylanmış ADR olmadan uygulama scaffold'u yapma.** Durum: `docs/PROGRESS.md`. Kararlar: `docs/DECISIONS-LOG.md` ve `docs/architecture/decisions/`.

## Değişmez kurallar
- İş kuralları UI'da yaşamaz. Fiyat, stok, kupon ve ödeme tutarı her zaman sunucuda hesaplanır ve doğrulanır.
- Kart verisi sistemde saklanmaz (hosted/iframe ödeme). Secret'lar repoya girmez.
- Sahte yorum, sahte indirim, sahte stok veya aciliyet mesajı yok. Structured data sayfadaki gerçek içerikle birebir uyumlu olmalı.
- Motifler (K-18): header, menü ayraçları, kart/görsel çerçevesi, bölüm geçişleri, hero ve footer'da olur. Arama kutusu, form alanları, fiyat/stok/hata metinleri, buton içleri ve ödeme adımlarının gövdesi motifsiz kalır; filtrelerde yalnızca göz baklavası işaret kutusu (K-21). Siyasi çağrışımlı semboller (bozkurt, boy damgaları) kullanılmaz. Sepetin arayüzdeki adı "Heybe"dir (K-21).
- 3D yalnızca görsel ve dekoratif amaçlıdır. Silah performansı veya modifikasyon simülasyonu yapılmaz. Alışveriş 3D olmadan da eksiksiz çalışmalı.
- Gereksiz NuGet/npm bağımlılığı eklenmez. Yeni bağımlılık eklenecekse önce lisansı kontrol edilir (bkz. tech-evaluation.md, "lisans tuzakları").
- Doğrulanmış bilgi varsayımdan ayrılır. Çalıştırılmamış test "geçti" diye raporlanmaz.

## Git
- Çalışma dalları `eleven/<YYYY-MM-DD>-<konu>` biçiminde açılır. main dalına doğrudan commit veya push yapılmaz.
- Git komutları `git -C "<yol>" ...` biçiminde ve her biri ayrı çalıştırılır.

## Dokümantasyon referansları
- Ürün: `docs/PRD.md`, `docs/ROADMAP.md`
- Araştırma: `docs/research/*`
- Tasarım: `docs/design/*` (token'lar `design-tokens.json` dosyasında, Phase 2'de oluşturulacak)
- Mimari / güvenlik / performans: `docs/architecture/*`
- Araç ve MCP planı: `docs/tooling/claude-setup-plan.md`

## Oturum sonu
Önemli bir oturumun sonunda `docs/PROGRESS.md` güncellenir.

<!-- Komutlar (build/test/run) Phase 3 scaffold ile eklenecek. -->
