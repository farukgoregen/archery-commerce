# Karar Kaydı (Decisions Log)

Master brief'in analizi ve Phase 0 sonrası karar durumu. Her karar şu üç durumdan birindedir:
**KESİN** = kullanıcı belirledi, sorgulanmaz · **ÖNERİLEN** = gerekçeli öneri, kullanıcı onayı bekliyor · **AÇIK** = araştırma ve karar gerekiyor.
Onaylanan mimari kararlar `docs/architecture/decisions/` altında ADR olarak kayda geçer.

Son güncelleme: 2026-11-29

## 1. Kesin kararlar (kullanıcı tarafından belirlendi)

| # | Karar | Kaynak |
|---|---|---|
| K-01 | Ana programlama dili **C#** | Brief §1, §20 |
| K-02 | Pazar yeri değil, **tek satıcılı uzman mağaza** | Brief §2 |
| K-03 | Konumlandırma: Specialty Commerce + Premium Brand + Interactive Product Experience | Brief §2 |
| K-04 | Tasarım yaklaşımı: **Contemporary Heritage Commerce**. Müze, parşömen, yoğun altın, hediyelik eşya hissi yok | Brief §4 |
| K-05 | Önce Türkiye pazarı, uluslararası satışa hazır altyapı | Brief §2 |
| K-06 | Başlangıçta mikroservis yok | Brief §22 |
| K-07 | Misafir checkout zorunlu. Kart verisi sistemde saklanmaz | Brief §19 |
| K-08 | Sahte yorum, sahte indirim, sahte stok ve yapay aciliyet yok | Brief §14 |
| K-09 | 3D yalnızca görsel/dekoratif. Silah performansı simülasyonu yok. 3D olmadan da alışveriş eksiksiz yapılabilmeli | Brief §15–16 |
| K-10 | ~~Motif yasak alanları: arama, form, filtre, sepete ekle, checkout, kart çerçevesi, temel navigasyon~~ → **K-18 ile değişti** | Brief §8 |
| K-11 | Hedef: WCAG 2.2 AA, Core Web Vitals p75 (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) | Brief §25–26 |
| K-12 | Geçici kod adı **ArcheryCommerce** | Brief §3 |
| K-13 | Katalog: geleneksel okçuluk **malzemeleri ve kıyafetleri**. Ürün verisi sonradan girilecek | Kullanıcı, 2026-11-29 |
| K-14 | Repo: GitHub `farukgoregen/archery-commerce` (private), yerel klasör Masaüstü/ArcheryCommerce | Kullanıcı, 2026-11-29 |
| K-15 | Rakip araştırması: öncelikli derin (~10–12 site ölçüm, kalanlar hafif tarama) | Kullanıcı, 2026-11-29 |
| K-16 | ~~Tasarım yönü: Konsept 1 "Performans"~~ → **K-19 ile değişti (2026-12-04)**. Eski: (porselen/obsidyen/kızıl, Archivo + Inter, 52 px r2 butonlar, A tipi koyu header). Prototip: `docs/design/prototypes/konsept-1-performans.html` | Kullanıcı, 2026-11-29 |
| K-17 | Marka adı kararı ertelendi; sonradan değiştirilebilir. Prototiplerde geçici çalışma adı **BOZOK** kullanılıyor (kodda ArcheryCommerce) | Kullanıcı, 2026-11-29 |
| K-18 | **Motif kuralı (yeni):** motif header, kategori menüsü ayraçları, ürün kartı ve görsel çerçevesi, bölüm geçişleri, hero, hikâye bölümleri ve footer'da kullanılır. Arama kutusu, form alanları, filtre seçenekleri, fiyat/stok/hata metinleri, butonların içi ve ödeme adımlarının gövdesi motifsiz kalır; ödeme sayfasında yalnızca üstte ince bir kuşak olur | Kullanıcı, 2026-12-04 |
| K-19 | **Tasarım yönü: "Kervansaray ve Ocak"**. Vitrin, hikâye, header ve footer koyu (is, kor, pirinç, bakır); kategori, ürün, sepet ve ödeme açık (kesme taş, avlu, kök boya, çini laciverdi). Yazı: Alegreya SC / Alegreya / Alegreya Sans (OFL). Sepet ikonu heybe, hesap ikonu börklü figür; arama ikonu standart. Prototip: `docs/design/prototypes/konsept-kervansaray.html`. **Kullanıcı onayladı ve siteye uygulandı (2026-12-04)**. Fontlar yerel (wwwroot/fonts, OFL) | Kullanıcı, 2026-12-04 |
| K-20 | Semboller zanaat ve mimariden gelir (Selçuklu yıldızı ve geçmeler, taç kapı ve mukarnas, sivri kemer, kilim su yolu, nişan taşı). Bozkurt ve boy damgaları gibi siyasi çağrışımlı semboller kullanılmaz | Kullanıcı, 2026-12-04 |
| K-21 | **Sepet adı "Heybe"**: arayüzde her yerde heybe (ikon, sayfa başlığı, "Heybeye ekle", mesajlar). Adres `/heybe`; eski `/sepet` adresi de çalışır. K-18 güncellemesi: filtre seçeneklerinde tik yerine geleneksel "göz" baklavası işaret kutusu kullanılır (kullanıcı isteği); işaret küçük ve net, okunabilirlik korunur | Kullanıcı, 2026-12-04 |
| K-22 | **Motif kütüphanesi ve çarşı eşlemesi**: kullanıcının 20 motifli tablosunun tamamı + elibelinde, yıldız, örümcek (toplam 23; `/motifler` sözlük sayfası). Çarşı → motif (#tablo no) → mesaj: Yaylar #20 koçboynuzu (güç ve yiğitlik); Oklar #03 hayat ağacı + #19 kurt izi (yükseliş ve yön); Geleneksel kıyafetler #11 el (el işçiliği ve gelenek); Börkler #20 (güç ve kimlik); Zihgirler #08 göz + #14 haç (korunma); Tirkeşler #17 pıtrak (bereket); Kemerler #05 kurt ağzı (bağlılık); Hedefler #08 göz (odak ve isabet); Deri ürünler #16 çengel (bağ ve dayanıklılık). Börk, kemer ve deri için kategori henüz yok (slug eşlemesi hazır). Kart kenarlarında ürüne özgü ek motifler | Kullanıcı, 2026-12-04 |
| K-23 | **Başlık motifleri ve logo**: ana başlıklar (Çarşı, Seviyene göre başla, Ustanın tezgâhından, Dört disiplin) ve kategori başlıkları geleneksel motif yerine aynı çizim dilinde bizim çizdiğimiz okçuluk motiflerini kullanır (yay, temren, tirkeş, zihgir, puta, kaftan, set, çarşı kapısı, basamak, tezgâh, dört yön); çizilme hareketi aynı. Geleneksel motifler çarşı kapılarında, kartlarda ve ürün sayfasında kalır. Logo kullanıcının taslağından uyarlandı: sekiz köşeli yıldız, sekizgen, kubbeden yükselen üç ok; taslaktaki harf benzeri işaretler K-20 gereği göz baklavalarıyla değiştirildi | Kullanıcı, 2026-12-04 |
| K-24 | **3D ilk ürün: ok çantası, parça renkleri değiştirilebilir** (parça değişimi yok). Palet şimdilik örnek ve dosyadan kolay değiştirilir; montaj ve ayrıntılar bana bırakıldı. Görüntüleyici ve hat: ADR-0014 | Kullanıcı, 2026-12-05 |
| K-25 | **Ok ve ok çantası tamamen ayrı iki 3D ürün** (çantada ok yok, sayfalar arası çapraz bağlantı yok). Çantada motif madalyonu için yalnızca iki yer: yan yüz (orta dilim) ve kapağın üstü; desen 4 seçenek | Kullanıcı, 2026-12-05 |
| K-26 | **Şifre kuralları gevşetildi (geliştirme)**: en az 4 karakter, karmaşıklık kuralı yok; kullanıcı adında her karakter serbest, giriş kullanıcı adı ya da e-postayla. Satıcı paneli Hesap sayfasından kullanıcı adı ve şifre değiştirilir. **Canlıya çıkmadan önce sıkılaştırılacak** (en az 10 karakter, kilitlenme açık) | Kullanıcı, 2026-12-09 |
| K-27 | **Alt kategori tek seviye** (ana kategori → alt kategori); menüde yalnızca ana kategoriler, alt kategoriler ana kategori sayfasında. **Rehberler veritabanında**: satıcı panelinden yazı ve motif seçilir; gövde düz metin (paragraf, `## ` başlık, `- ` madde), HTML kabul edilmez (XSS yüzeyi yok). Motif seçenekleri başlık + kilim motifleri; mitoloji önerileri onaylanana kadar listede yok | Kullanıcı isteği, 2026-12-09 |
| K-28 | **Filtre grupları kategori başına panelden**: grup ekle/çıkar/sırala/adlandır, seçenek gizle, çekiş ağırlığı aralıklarını tanımla; seçeneklerin kendisi ürün özelliklerinden ve varyantlardan gelir (sahte seçenek yok). Ayar kategoride JSON olarak tutulur; ayarsız kategori varsayılanı kullanır | Kullanıcı isteği, 2026-12-09 |
| K-29 | **Tirdan ve 3D kişiselleştirme ücreti**: ok çantasının adı Tirdan; ürün sayfası 3D ile açılır. Her değişiklik (varsayılandan farklı parça rengi, motif, kapağa isim) ücretlidir; ücretler satıcı panelinde, hesap yalnızca sunucuda (istemci gösterir). İsim yalnızca kapağın üstüne yazılır; isim varken kapağa motif konmaz. Varsayılan "Motifsiz". Kişiselleştirilen ürün kişiye özel üretim sayılır (cayma istisnası, hukuk onayıyla netleşecek) | Kullanıcı isteği, 2026-12-09 |

## 2. Önerilen kararlar (onay bekliyor)

| # | Öneri | Gerekçe | Doküman |
|---|---|---|---|
| Ö-01 | Mimari: **Modular monolith**, az sayıda proje | Tek geliştirici, sürdürülebilirlik | architecture.md |
| Ö-02 | Render: **Blazor Web App, varsayılan Static SSR**. Etkileşim yalnızca gereken bileşenlerde | SEO + CWV, C# tek dil | tech-evaluation.md |
| Ö-03 | Veritabanı: PostgreSQL + EF Core | Brief + olgun ekosistem | tech-evaluation.md |
| Ö-04 | Header: **A tipi (arama odaklı)**, premium sadelikte | Katalog + kıyafet varyantları, arama farklılaşması (CMP-05/06) | competitor-analysis.md |
| Ö-05 | Primary buton 48px, radius 4px (keskin kamp) | Ekipman ciddiyeti; Phase 2'de hap varyantıyla karşılaştırılacak | competitor-analysis.md CMP-03 |
| Ö-06 | 3D için ilk aday: Google `<model-viewer>`. Three.js yalnızca gerekirse | Hawk referansı, bundle boyutu, AR | competitor-analysis.md §3 |
| Ö-07 | Kişiselleştirme ayrı "Studio" deneyimi olarak sunulur | Nike By You / Hawk Design kalıbı | CMP-13 |
| Ö-08 | Brief'teki 8 subagent yerine 4–5 ajan | Token maliyeti | claude-setup-plan.md |
| Ö-09 | Phase 2 tasarım çıktısı: tarayıcıda incelenebilir HTML prototipler (Artifact) | Figma MCP bağlı değil | design-exploration-plan.md |

| Ö-10 | **.NET 11** (net11.0, C# 15), 1 günlük uyumluluk spike'ını geçmesi koşuluyla; geçemezse .NET 10 LTS | Destek bitişleri aynı gün (2028-11-14); Static SSR form validation, CacheView ve union types yalnızca 11'de var; .NET 12'ye tek adımda geçiş | tech-evaluation.md §1.7 |
| Ö-11 | **Hibrit özel commerce çekirdeği** (kendi domain + storefront, hazır admin bileşen kütüphanesi). nopCommerce/Virto önerilmez | Puanlı tablo: hibrit 88, nopCommerce 65, Virto 64. nopCommerce lisansı brief'teki gibi GPLv3 değil, **AGPLv3 tabanlı NPL 4.0 + zorunlu "powered by"** | tech-evaluation.md §3 |
| Ö-12 | 2 kaynak projesi (Web + Modules) + 3 test projesi; modüller klasör ve namespace ile ayrılır, sınırlar mimari testlerle korunur | Brief'teki katman × modül yapısı 30+ proje demek | tech-evaluation.md §4.2 |
| Ö-13 | **Lisans politikası:** MediatR 13+, AutoMapper 15+, MassTransit 9+, FluentAssertions 8+, ImageSharp yok | Ticari / reciprocal lisanslara geçtiler | tech-evaluation.md §4.4 |
| Ö-14 | Arama: PostgreSQL FTS (`turkish` + `unaccent`) + `pg_trgm` | Ek altyapı yok; Türkçe karakter toleransı | tech-evaluation.md §4.7 |
| Ö-15 | Marka: **BOZOK** birincil aday; yedekler KAVS ve GEZ; TAMGA kişiselleştirme stüdyosu adı olarak. Kemankeş, Menzil ve Tirkeş elendi | Kemankeş: İstanbul'da aynı adlı okçuluk mağazası var; Menzil: cemaat çağrışımı; Tirkeş: tanımlayıcı terim | brand-naming.md §4 |
| Ö-16 | Pazarlama: organik SEO, içerik, topluluk ve e-posta ağırlıklı. Google Shopping için pilot feed testi; Meta reklamlarına güvenilmez | Merchant politikası yay ve oku adıyla anmıyor ama geniş yorumlanabilir; Meta büyük olasılıkla yasaklıyor | google-requirements.md |
| Ö-17 | MCP: şimdi Microsoft Learn MCP + Context7; Chrome DevTools, Figma ve Postgres MCP gerektiğinde. Resmî Postgres MCP **arşivlendi ve SQLi açığı var**, kullanılmaz | Yerleşik tarayıcı ve gh CLI zaten mevcut | claude-setup-plan.md |

## 3. Açık kararlar

| # | Karar | Kim / ne zaman |
|---|---|---|
| A-01 | **Marka adı** | Kullanıcı, kısa liste sonrası (brand-naming.md) |
| A-02 | **.NET 10 LTS mi .NET 11 STS mi?** (destek bitişleri aynı: 2028-11-14) | Kullanıcı, Phase 3 öncesi |
| A-03 | Özel altyapı mı nopCommerce mı (veya hibrit)? | Kullanıcı, tech-evaluation sonrası |
| A-04 | Ödeme sağlayıcısı. **Öneri: önce iyzico'ya, paralelde PayTR'ye başvurup yazılı ön onay almak.** PayTR "ateşli silah veya bıçak satan siteler"i kabul etmiyor; iyzico'nun listesinde yay ve ok yok; Stripe Türkiye'yi desteklemiyor (market-and-compliance.md) | Kullanıcı, sağlayıcılardan yazılı teyit sonrası |
| A-11 | Katalog dışı tutulacaklar: **arbalet, bıçak, kılıç** (6136 / EGM yorumu) ve MVP'de av tipi ok uçları | Kullanıcı + avukat |
| A-05 | 3 tasarım konseptinden hangisinin ilerleyeceği | Kullanıcı, Phase 2 sonunda |
| A-06 | Hosting bölgesi (Türkiye içi / AB) ve KVKK yurt dışı aktarım durumu | Kullanıcı + hukuk |
| A-07 | Ok uçlarının (özellikle av tipi) katalogda yer alıp almayacağı | Kullanıcı, mevzuat ve politika bulgularına göre |
| A-08 | Kıyafette beden standardı ve üretim modeli (hazır mı, ölçüye özel mi?) | Kullanıcı |
| A-09 | Uluslararası satışın hangi fazda başlayacağı | Kullanıcı, ROADMAP |
| A-10 | Fiziksel ürün fotoğrafçılığı ve 3D modelleme kaynağı (iç ekip / dış hizmet) | Kullanıcı, Phase 5 öncesi |

## 4. Varsayımlar (doğrulanana kadar geçerli)

| # | Varsayım | Doğrulama yolu |
|---|---|---|
| V-01 | Başlangıç katalogu 100–500 SKU (varyantlar dahil) | Kullanıcı ürün listesini paylaşınca |
| V-02 | İlk sürüm yalnızca Türkçe, TRY. Altyapı çok dil ve çok para birimine hazır | ROADMAP |
| V-03 | Sipariş hacmi başlangıçta düşük (günde <100). Redis, arama motoru ve CDN dışı ölçekleme ihtiyacı yok | Analitik |
| V-04 | Tek geliştirici + AI asistanı | Kullanıcı |
| V-05 | Kişiye özel ürünler (isim işlemeli sadak vb.) cayma hakkı istisnasına girebilir | Hukuk onayı (market-and-compliance.md) |
| V-06 | Rakip ölçümü Black Friday haftasına denk geldi, renk gözlemleri buna göre okunmalı | Kampanya dışı tekrar ölçüm |

## 5. Değişiklik geçmişi

- 2026-11-29: İlk sürüm (brief analizi + kullanıcının 3 cevabı + rakip ölçümü).
