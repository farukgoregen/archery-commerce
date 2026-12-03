# ADR-0001: Modular monolith, 2 kaynak projesi
- Durum: **Kabul edildi** (2026-12-02, kullanıcı "siteyi kodla" talimatıyla önerileri onayladı)
- Bağlam: Tek geliştirici + AI asistanı; mikroservis istenmiyor (brief §22). Katman × modül projeleri 30+ proje demek.
- Karar: `ArcheryCommerce.Web` (host, Blazor bileşenleri) + `ArcheryCommerce.Modules` (Catalog, Cart, Ordering, Customers, SharedKernel; klasör + namespace ile ayrılır). Modüller arası erişim yalnızca `*.Contracts`/public servis arayüzleri üzerinden; başka modülün DbContext'ine erişim yasak.
- Sonuç: Hızlı derleme, düşük bilişsel yük. Sınırlar ileride mimari testlerle korunacak.
