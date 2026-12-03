# ArcheryCommerce

> Geçici proje adı. Marka adı henüz belirlenmedi ([docs/research/brand-naming.md](docs/research/brand-naming.md)).

Geleneksel Türk okçuluğu malzemeleri ve kıyafetleri için C# tabanlı, premium bir uzman e-ticaret platformu.
Konumlandırma: **Specialty Commerce + Premium Brand + Interactive Product Experience**.

## Durum

**Commerce MVP (çalışıyor, ödemesiz).** Vitrin, sepet, sipariş, müşteri hesabı ve satıcı paneli kodlandı. Ödeme entegrasyonu, 3D ve marka adı sonraki fazlarda. Mimari kararlar: ADR-0001…0006.
Güncel durum için [docs/PROGRESS.md](docs/PROGRESS.md), kararlar için [docs/DECISIONS-LOG.md](docs/DECISIONS-LOG.md) dosyasına bakın.

## Geliştirme

Gereksinimler: .NET SDK 11.0.100 (`global.json`), Docker Desktop.

1. Secret'lar repoda değil, Web projesinin user-secrets'ında durur (ilk kurulumda bir kez):
   ```powershell
   dotnet user-secrets set "Dev:PostgresPassword" "<güçlü-şifre>" --project src/ArcheryCommerce.Web
   dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=127.0.0.1;Port=5433;Database=archerycommerce;Username=archery;Password=<aynı-şifre>" --project src/ArcheryCommerce.Web
   dotnet user-secrets set "Seed:AdminEmail" "satici@archerycommerce.test" --project src/ArcheryCommerce.Web
   dotnet user-secrets set "Seed:AdminPassword" "<en-az-10-karakter>" --project src/ArcheryCommerce.Web
   ```
2. **Başlatma (tek adım):** kökteki `start.cmd`'ye çift tıkla veya `.\scripts\start.ps1` çalıştır. Docker Desktop kapalıysa açar, PostgreSQL'i başlatır (127.0.0.1:5433), siteyi çalıştırır ve hazır olunca http://localhost:5225 adresini tarayıcıda açar. Durdurmak: pencerede Ctrl+C. Tarayıcısız: `.\scripts\start.ps1 -NoBrowser`.
3. Elle: `scripts/db-up.ps1`, ardından `dotnet run --project src/ArcheryCommerce.Web --launch-profile http`. Geliştirmede migration'lar ve örnek katalog otomatik yüklenir.
4. Testler: `dotnet test` (entegrasyon testleri aynı PostgreSQL'de geçici bir veritabanı açıp siler; bağlantı yoksa "atlandı" görünür).

| Alan | Adres |
|---|---|
| Vitrin | `/`, `/kategori/{slug}`, `/urun/{slug}`, `/ara?q=`, `/yay-secim-sihirbazi` |
| Sepet ve sipariş | `/sepet`, `/odeme`, `/siparis-takip` |
| Müşteri | `/Account/Login`, `/Account/Register`, `/hesap`, `/hesap/adresler` |
| Satıcı paneli | `/satici` (Admin rolü; üretimde iki adımlı doğrulama zorunlu) |

## Doküman haritası

| Alan | Dosya |
|---|---|
| Ürün gereksinimleri | [docs/PRD.md](docs/PRD.md) |
| Yol haritası | [docs/ROADMAP.md](docs/ROADMAP.md) |
| Rakip analizi | [docs/research/competitor-analysis.md](docs/research/competitor-analysis.md) |
| E-ticaret UX | [docs/research/ecommerce-ux-research.md](docs/research/ecommerce-ux-research.md) |
| Google / SEO | [docs/research/google-requirements.md](docs/research/google-requirements.md) |
| Mevzuat ve ödeme | [docs/research/market-and-compliance.md](docs/research/market-and-compliance.md) |
| Sektör | [docs/research/archery-market.md](docs/research/archery-market.md) |
| Teknoloji değerlendirmesi | [docs/architecture/tech-evaluation.md](docs/architecture/tech-evaluation.md) |
| Mimari | [docs/architecture/architecture.md](docs/architecture/architecture.md) |
| Tasarım keşif planı | [docs/design/design-exploration-plan.md](docs/design/design-exploration-plan.md) |
| Claude Code kurulum planı | [docs/tooling/claude-setup-plan.md](docs/tooling/claude-setup-plan.md) |
