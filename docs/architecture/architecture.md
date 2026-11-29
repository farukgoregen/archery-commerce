# Yazılım Mimarisi (v0.1, öneri)

> Durum: **Öneri.** Onaylanmadan scaffold yapılmaz. Ayrıntılı karşılaştırma ve kaynaklar: [tech-evaluation.md](tech-evaluation.md). Açık kararlar: [../DECISIONS-LOG.md](../DECISIONS-LOG.md).

## 1. Mimari ilkeler

1. **Modular monolith.** Tek deploy birimi. Modül sınırları kodda açık olur ve mimari testlerle korunur.
2. **Sunucu doğruluğun kaynağıdır.** Fiyat, stok, kupon, kargo ücreti ve ödeme tutarı yalnızca sunucuda hesaplanır. İstemciden gelen değerlere güvenilmez.
3. **Varsayılan HTML'dir.** Sayfalar Static SSR ile üretilir. JavaScript yalnızca gerçek etkileşim gerektiren adalarda kullanılır.
4. **3D ayrı bir yetenektir.** Mağazanın çekirdeği 3D olmadan eksiksiz çalışır. 3D varlıklar ve JS yalnızca talep edildiğinde yüklenir.
5. **Az proje, çok namespace.** Brief'teki katman × modül matrisi (30+ proje) yerine 2 kaynak projesi + 3 test projesi.
6. **Lisansı belirsiz bağımlılık yok.** Bağımlılık eklemeden önce lisans kontrolü zorunlu (tech-evaluation §4.4).

## 2. Bağlam (C4 seviye 1)

```mermaid
flowchart LR
  shopper[Müşteri<br/>tarayıcı / mobil] -->|HTTPS| app[ArcheryCommerce<br/>ASP.NET Core / Blazor]
  admin[Mağaza yöneticisi] -->|HTTPS + MFA| app
  app --> db[(PostgreSQL)]
  app --> obj[(S3 uyumlu depolama<br/>görseller, GLB)]
  cdn[CDN] --> obj
  shopper --> cdn
  app <-->|hosted ödeme formu + webhook| psp[Ödeme sağlayıcı<br/>iyzico / PayTR]
  app -->|e-Arşiv| einv[e-Fatura entegratörü]
  app -->|etiket / takip| cargo[Kargo API]
  app -->|e-posta / SMS| msg[İleti sağlayıcı + İYS]
```

## 3. Önerilen yapı (C4 seviye 2–3)

```
src/
  ArcheryCommerce.Web        ← host: Blazor bileşenleri (Storefront / Admin), endpoint'ler, DI
    ClientApp/               ← 3D viewer / Studio JS modülleri (ayrı bundle)
  ArcheryCommerce.Modules    ← tüm modüller; klasör + namespace ile ayrılır
    SharedKernel  Catalog  Inventory*  Cart  Ordering  Payments  Invoicing
    Shipping  Customers  Promotions*  Reviews*  Content  Media  Configurator
tests/
  UnitTests  IntegrationTests (Testcontainers + mimari testler)  E2ETests (Playwright + axe)
```
`*` = MVP'de basit tutulur veya sonraki faza bırakılır (bkz. PRD §6).

### Modül sorumlulukları

| Modül | Sorumluluk | MVP |
|---|---|---|
| Catalog | Ürün, ProductGroup/varyant, kategori ağacı, özellik (attribute) şeması, SEO alanları | ✓ |
| Inventory | Stok miktarı, rezervasyon (sipariş anında), stok hareketi | ✓ (basit) |
| Cart | Misafir ve üye sepeti, sunucuda fiyat yeniden hesaplama | ✓ |
| Ordering | Sipariş durum makinesi, sözleşme ve ön bilgilendirme snapshot'ı, konfigürasyon JSON snapshot'ı | ✓ |
| Payments | Sağlayıcı soyutlaması, hosted form, webhook inbox + idempotency, uzlaştırma | ✓ |
| Invoicing | e-Arşiv entegratör istemcisi | ✓ (MVP sonu) |
| Shipping | Kargo ücreti kuralları (desi, uzun paket), etiket, takip | ✓ (tek firma) |
| Customers | Identity, adres defteri, KVKK rıza ve İYS onay kayıtları | ✓ |
| Content | CMS sayfaları, rehberler, sitemap, yönlendirmeler (301), yasal metin sürümleri | ✓ |
| Media | Görsel yükleme, doğrulama, NetVips/imgproxy türevleri, GLB varlıkları | ✓ |
| Promotions | Kupon ve kampanya; fiyat geçmişi ve indirimde son 10 günün en düşük fiyatı kuralı (fiyat geçmişi tablosu MVP'de Catalog'da tutulur) | v1 |
| Reviews | Doğrulanmış alıcı yorumları, moderasyon | v1 |
| Configurator | Model ve seçenek tanımları, kural doğrulama, fiyat etkisi | Phase 5 |
| Search | Başlangıçta Catalog içinde PostgreSQL FTS; ihtiyaç doğarsa ayrı modül | ✓ (Catalog içinde) |

### Modüller arası iletişim
- Senkron: her modülün public `I<Modül>Api` arayüzü (`*.Contracts` namespace'i). Başka bir modülün `Data` veya `Domain` katmanına erişim mimari testle yasaklanır.
- Asenkron: in-process domain event + **transactional outbox** (`BackgroundService`). Mesaj broker'ı yok.
- Veri: tek veritabanı, **modül başına schema**. Modüller arasında FK yok, kayıtlar ID ile referans verilir.

## 4. Render haritası

Ayrıntı: tech-evaluation §2.5. Özet: Ana sayfa, PLP, PDP, arama, sepet, checkout ve hesap **Static SSR** + enhanced navigation/forms ile çalışır. Admin **Interactive Server** ile, Studio ise **JS island** olarak (gerekirse sunucu adası) çalışır. Tam WASM SPA kullanılmaz.

## 5. Kritik akışlar

### Sipariş ve ödeme (özet)
1. Checkout POST → sunucu sepeti yeniden fiyatlar → stok rezerve eder → `Order(PendingPayment)` oluşturur. Bu sırada sözleşme metinleri (ön bilgilendirme, mesafeli satış) **sürüm numarasıyla** siparişe kopyalanır.
2. Sağlayıcının hosted ödeme formu / 3D Secure çalışır. Kart verisi bize hiç gelmez.
3. Webhook → imza doğrulama → inbox (UNIQUE provider_event_id) → `OrderPaid` + outbox (aynı transaction).
4. Outbox tüketicileri: e-arşiv fatura, kargo kaydı, e-posta. Her tüketici idempotent çalışır.
5. Kullanıcının dönüş URL'si doğruluk kaynağı değildir; durum sağlayıcı API'sinden sorgulanarak teyit edilir.
6. Zaman aşımına uğrayan rezervasyonlar arka plan işiyle serbest bırakılır.

### Konfigüratör → sipariş
Studio seçimleri `{schemaVersion, modelId, options, priceBreakdown}` JSON'u olarak sepete POST edilir. Sunucu seçenekleri **kendi kural tablosuna göre** yeniden doğrular ve yeniden fiyatlar. Sipariş satırında jsonb snapshot + önizleme görselinin anahtarı saklanır.

## 6. Kesişen konular

| Konu | Yaklaşım |
|---|---|
| Hata yönetimi | `ProblemDetails`, merkezi exception handler, domain sonuçları için `Result`/union |
| Loglama | Serilog (yapılandırılmış, PII maskeli) → OpenTelemetry (trace + metrik) |
| Config | `appsettings` + environment variables; secret'lar user-secrets (dev) / platform secret store (prod) |
| Cache | Output caching + CacheView (.NET 11). Redis yalnızca ölçülmüş bir ihtiyaç doğarsa |
| i18n | Kaynak dosyaları + URL'de dil öneki için hazırlık (`/en/...`). İlk sürümde yalnızca Türkçe |
| Para | `Money` value object, `numeric(18,2)`, TRY. Çok para birimine hazır |
| Zaman | `TimeProvider` / `IClock`, UTC saklama, Europe/Istanbul gösterim |

## 7. Güvenlik ve performans
- Güvenlik: [security.md](security.md)
- Performans bütçesi: [performance-budget.md](performance-budget.md)

## 8. ADR listesi (önerilen başlıklar)

ADR-0001 Modular monolith ve 2 projelik yapı · ADR-0002 .NET sürümü (10 vs 11, spike sonucuna göre) · ADR-0003 Blazor Static SSR varsayılanı · ADR-0004 Özel commerce çekirdeği (hibrit) · ADR-0005 PostgreSQL, modül başına schema · ADR-0006 Lisans politikası (MediatR/AutoMapper/MassTransit/FA/ImageSharp yok) · ADR-0007 Arama: PostgreSQL FTS + pg_trgm · ADR-0008 3D: model-viewer önce · ADR-0009 CSS token sistemi · ADR-0010 Ödeme sağlayıcısı · ADR-0011 Görsel işleme (NetVips/imgproxy) · ADR-0012 Hosting bölgesi.

ADR dosyaları, karar kullanıcıyla netleştikçe `decisions/` altına yazılacak.
