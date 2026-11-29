# Güvenlik Gereksinimleri (v0.1, taslak)

Hedef: OWASP Top 10 (2021, ve 2025 güncellemesi yayımlandıysa o) ve ASP.NET Core güvenlik önerileri. Bu doküman bir gereksinim listesidir; uygulama Phase 3–6'da yapılacak, Phase 6'da test edilecek.

## 1. Tehdit modeli: öncelikli varlıklar
1. Ödeme bütünlüğü (tutar manipülasyonu, sahte webhook, çift tahsilat)
2. Müşteri kişisel verileri (KVKK: ad, adres, telefon, sipariş geçmişi)
3. Admin hesapları (ürün/fiyat değişikliği, sipariş verisi)
4. Stok ve fiyat tutarlılığı
5. Medya yükleme (zararlı dosya, büyük dosya ile DoS)

## 2. Gereksinimler

| Kod | Gereksinim |
|---|---|
| SEC-01 | Kart verisi sistemde **hiç** işlenmez. Hosted / iframe ödeme formu kullanılır (PCI DSS SAQ A hedefi) |
| SEC-02 | Fiyat, indirim, kargo ve toplam tutar sunucuda yeniden hesaplanır. İstemciden gelen fiyat alanları yok sayılır |
| SEC-03 | Ödeme webhook'larında imza/hash doğrulanır. Inbox tablosunda UNIQUE event id tutulur, işlem idempotent yapılır. Durum sağlayıcı API'sinden sorgulanarak teyit edilir |
| SEC-04 | Sipariş oluşturma ve ödeme başlatmada idempotency anahtarı kullanılır (çift tıklama, ağ tekrarı) |
| SEC-05 | Stok rezervasyonu transaction içinde ve satır kilidiyle (veya optimistic concurrency) yapılır. Negatif stok engellenir |
| SEC-06 | ASP.NET Core Identity: güçlü şifre politikası, lockout, passkey desteği. Admin rolü için **zorunlu MFA**, kısa oturum süresi ve ayrı yetki politikaları (rol + izin) |
| SEC-07 | CSRF: Blazor/Razor antiforgery tüm form POST'larında aktif. Webhook endpoint'leri hariç tutulur ve imzayla korunur |
| SEC-08 | XSS: Razor otomatik encode eder. `MarkupString` yalnızca sanitize edilmiş CMS içeriği için kullanılır (allowlist sanitizer) |
| SEC-09 | SQL injection: yalnızca EF Core / parametreli sorgu. Ham SQL'de `FromSql` interpolasyonu kullanılır |
| SEC-10 | Rate limiting: giriş, kayıt, şifre sıfırlama, kupon denemesi, arama autocomplete ve webhook endpoint'lerinde |
| SEC-11 | Cookie: `Secure`, `HttpOnly`, `SameSite=Lax` (auth), `__Host-` öneki. HSTS + HTTPS yönlendirme |
| SEC-12 | Security header'ları: CSP (nonce tabanlı; model-viewer/CDN kaynakları allowlist'te), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors` |
| SEC-13 | Dosya yükleme: uzantı + magic byte kontrolü, boyut limiti, yeniden kodlama (NetVips), GLB için ayrı doğrulama, rastgele anahtar, web kökü dışında saklama |
| SEC-14 | Secret'lar: repoda yok (gitignore + secret tarama hook'u/CI). Dev ortamında user-secrets, prod ortamında platform secret store. Bağlantı dizeleri loglanmaz |
| SEC-15 | Loglarda PII ve kart verisi yok. E-posta ve telefon maskelenir. Hassas alanlar için Serilog destructuring politikası tanımlanır |
| SEC-16 | Audit log: admin işlemleri (fiyat, stok, sipariş durumu, rol değişikliği) kim / ne / ne zaman / eski→yeni değer olarak kaydedilir. Audit log silinemez ve kapatılamaz |
| SEC-17 | Yetki: her admin endpoint'i politika ile korunur. Müşteri kaynaklarında IDOR kontrolü yapılır (sipariş, adres her sorguda sahiplik filtresinden geçer). Misafir sipariş takibi e-posta + sipariş no + imzalı token ile yapılır |
| SEC-18 | Bağımlılık güvenliği: `dotnet list package --vulnerable`, Dependabot/GitHub security alerts, npm audit (ClientApp). Lisans allowlist kontrolü yapılır |
| SEC-19 | Data Protection anahtarları kalıcı ve şifreli depoda tutulur |
| SEC-20 | Yedekleme: PostgreSQL için günlük tam yedek + WAL/PITR (sağlayıcıya göre). **Geri yükleme provası** yapılır; RPO ve RTO tanımlanır (ör. RPO 24 saat → MVP sonrası 1 saat) |
| SEC-21 | Ortam ayrımı: dev, staging ve prod veritabanları ve anahtarları ayrıdır. Prod veritabanına AI/MCP erişimi verilmez (claude-setup-plan.md) |
| SEC-22 | Yetkisiz erişim testleri: entegrasyon testlerinde rol matrisi (misafir / müşteri / admin) × endpoint |

## 3. Uzman incelemesi gerektirenler
- PCI DSS kapsam teyidi (seçilen ödeme sağlayıcısının entegrasyon türüne göre)
- KVKK teknik ve idari tedbirler listesi (bkz. market-and-compliance.md)
- Canlıya çıkıştan önce harici sızma testi (Phase 6)
