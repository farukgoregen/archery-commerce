# ADR-0003: Blazor Web App, varsayılan Static SSR
- Durum: **Kabul edildi** (2026-12-02)
- Karar: Vitrin (ana sayfa, kategori, ürün, arama, sepet, checkout, hesap) Static SSR + enhanced navigation/forms. Satıcı paneli Interactive Server. Tam WASM SPA yok. Filtreler GET formu ile URL'de.
- Gerekçe: SEO, LCP, tek dil. Bkz. tech-evaluation.md §2.
