# ADR-0005: PostgreSQL + EF Core, modül başına schema
- Durum: **Kabul edildi** (2026-12-02)
- Karar: PostgreSQL (geliştirmede Docker Compose). Npgsql EF Core provider. Modül başına DbContext ve schema: `catalog`, `cart`, `ordering`, `identity`. Modüller arası FK yok. Para `numeric(18,2)`.
- Secret'lar: bağlantı dizesi ve veritabanı şifresi repoda değil (`.env`, user-secrets).
