# Ürün Gereksinimleri Dokümanı (PRD) v0.1

> Durum: **Taslak.** Kapı 0 incelemesinden sonra v1.0'a yükseltilecek. Kaynaklar: [research/](research/), [DECISIONS-LOG.md](DECISIONS-LOG.md).

## 1. Ürün özeti

Geleneksel Türk okçuluğu ekipmanı ve kıyafetleri için Türkiye merkezli, ileride uluslararası satış yapacak, **premium ve uzman** bir online mağaza. Üç farklılaşma alanı:
1. **Uzmanlık:** Okçuluk terminolojisini anlayan arama, teknik filtreler (lb, ölçüm boyu, el yönü, spine, GPP) ve yeni başlayanlar için seçim sihirbazı. Türk rakiplerde teknik filtre yok (archery-market §1.8). Pazar yerlerinde arama alakası düşük (competitor-analysis §4).
2. **Marka:** "Contemporary Heritage": müze değil, köklü bir kültürden beslenen modern bir spor ekipmanı markası.
3. **Etkileşimli deneyim:** Seçili ürünlerde 3D görüntüleme ve dekoratif kişiselleştirme (tirkeş, sadak, zihgir, kıyafet işleme).

**Pazar bağlamı [DOĞRULANDI, archery-market §7]:** TGTOF 2019'da kuruldu; 2024'te yaklaşık 22 bin sporcu ve 700'den fazla kulüp açıkladı. Geleneksel Türk okçuluğu 2019'dan beri UNESCO listesinde. Türk pazarı üretici merkezli ve dağınık; premium, çok dilli bir perakendeci yok.

## 2. Hedefler ve başarı ölçütleri

| Hedef | Ölçüt (lansman + 6 ay, hipotez) |
|---|---|
| Kolay satın alma | Checkout tamamlama oranı ≥ %50 (sepete ekleyenler içinde); mobil ve masaüstü arasında ≤ 10 puan fark |
| Uzman güveni | Ürün başına iade oranı ≤ %5; "yanlış ürün seçimi" kaynaklı iade ≤ %2 |
| Performans | CWV p75 her üç metrikte "iyi" (Search Console) |
| Erişilebilirlik | Otomatik axe taramasında 0 kritik hata; manuel WCAG 2.2 AA denetimi geçti |
| Keşif | Organik trafik payı ≥ %40; rehber → ürün geçiş oranı takip edilir |
| 3D | Studio'ya giren kullanıcıların ≥ %15'i sepete ekliyor; 3D'nin PDP LCP'ye etkisi 0 |

## 3. Kullanıcı profilleri (personalar)

Ayrıntı ve kaynaklar: archery-market §5.

| Persona | İhtiyaç | Kritik özellik |
|---|---|---|
| **P1 Yeni başlayan yetişkin** | "Hangi yayı, kaç libre, hangi ok?" | Seçim sihirbazı, başlangıç setleri, rehberler, sade dil |
| **P2 Deneyimli / lisanslı okçu** | Teknik veriye göre hızlı seçim, yarışma ekipmanı | Teknik filtreler, spec karşılaştırma, TGTOF uygunluk rozetleri, liste görünümü |
| **P3 Atlı okçu** | Hafif ve kısa yay, eyer tirkeşi | Disiplin filtresi, horsebow kategorisi |
| **P4 Kulüp / eğitmen** | Toplu alım, yedek parça | (v1) Toplu sipariş, kulüp fiyatı, fatura bilgileri |
| **P5 Kültür, hediye ve canlandırma alıcısı** | Otantik görünüm, hediye | Kıyafet setleri, zihgir takı, hediye paketi, kişiselleştirme |
| **P6 Uluslararası / diaspora** | İngilizce içerik, uluslararası kargo | (v2) Çok dil, çok para birimi, hreflang |

## 4. Kullanıcı yolculukları (MVP)

1. **Keşif → satın alma (P1):** Ana sayfa → "Seviyene göre başla" → seçim sihirbazı (boy, güç, disiplin, el yönü) → önerilen yaylar (PLP, filtreler dolu gelir) → PDP (uyumlu oklar önerisi) → sepet → misafir checkout → onay e-postası.
2. **Hedefli arama (P2):** Arama "35 lb türk yayı sol el" → autocomplete (ürün + kategori + rehber) → PLP (çekiş ağırlığı, el yönü ve stil facet'leri seçili) → karşılaştır → PDP → satın al.
3. **Kıyafet (P5):** Giyim → Kaftan → beden tablosu → beden seçimi (görünür butonlar) → sepete ekle.
4. **Sipariş sonrası:** Misafir sipariş takibi (e-posta + sipariş no) → kargo takibi → cayma/iade talebi (MVP'de form + manuel süreç).
5. **Admin:** Ürün ekle (ProductGroup + varyantlar) → görseller → SEO alanları → yayınla → sipariş durumu güncelle → kargo etiketi.

## 5. Site haritası (MVP)

```
/                                  Ana sayfa
/yaylar, /oklar, /tasima, /aksesuarlar, /hedefler, /giyim, /setler, /bakim   (kategori kökleri, PLP)
/yaylar/turk-osmanli-yaylari ...   (alt kategoriler)
/urun/{slug}                       PDP (ProductGroup; varyant ?v= ile; canonical = group)
/ara?q=                            Arama (noindex)
/rehber, /rehber/{slug}            Rehberler (yay seçimi, GPP, zihgir ölçüsü, bakım)
/yay-secim-sihirbazi               Seçim sihirbazı
/sepet, /odeme                     (noindex)
/hesap/...                         (noindex)
/siparis-takip                     Misafir sipariş takibi
/hakkimizda, /iletisim, /sss
/kargo-ve-teslimat, /iade-ve-cayma
/yasal/{kvkk-aydinlatma, cerez-politikasi, mesafeli-satis, on-bilgilendirme, uyelik-sozlesmesi}
/studio (Phase 5)
/sitemap.xml, /robots.txt
```

Kategori adları sektör terminolojisine göre son haline getirilecek (açık soru: **"sadak", "tirkeş" ve "kemend" terimlerinin mağazada nasıl kullanılacağı**; kaynaklar arasında anlam farkı var, archery-market §3).

## 6. Kapsam: MVP / v1 / v2

### MVP (Phase 4): satılabilir mağaza
| Alan | Özellikler |
|---|---|
| Katalog | Kategori ağacı (2 seviye), ProductGroup + varyant (beden, renk, lb, el yönü), kategoriye özgü attribute şeması, ürün görselleri (AVIF/WebP türevleri), stok durumu |
| Keşif | Header araması + autocomplete, Türkçe karakter toleranslı FTS, eş anlamlılar, kategoriye özgü filtreler, sıralama, aktif filtre çipleri, sayfalama / "daha fazla yükle", sıfır sonuç ekranı |
| PDP | Galeri + zoom, seçenekler (görünür butonlar), fiyat, stok, kargo ücreti ve teslimat tahmini, beden tablosu (kıyafet/zihgir), teknik özellikler, bakım, iade özeti, ilgili ürünler, "uyumlu oklar" (GPP kuralı) |
| Rehber | Seçim sihirbazı (kural tabanlı), 4–6 temel rehber |
| Sepet / checkout | Misafir + üye checkout, adet düzenleme, kargo ücreti erken gösterimi, adres formu, ön bilgilendirme ve mesafeli satış onayı, hosted ödeme, 3D Secure, sipariş onayı |
| Hesap | Kayıt/giriş (e-posta + passkey), şifre sıfırlama, adresler, sipariş geçmişi, KVKK ve İYS tercihleri |
| Sipariş | Durum makinesi, e-posta bildirimleri, e-arşiv fatura, tek kargo firması entegrasyonu ve takip numarası |
| İade | Cayma talebi formu + admin'de manuel süreç |
| Admin | Ürün, kategori, varyant, stok, fiyat, sipariş, müşteri (salt okunur + KVKK talepleri), içerik sayfaları, SEO alanları, 301 yönlendirmeleri, roller (Admin / Operasyon), audit log, MFA |
| SEO | SSR HTML, title/meta/canonical, Product/ProductGroup/Offer/BreadcrumbList/Organization JSON-LD, organizasyon düzeyinde iade/kargo politikası, sitemap'ler, robots, facet indeksleme kuralları, OG görselleri |
| Uyum | Çerez onay yönetimi, KVKK aydınlatma, İYS onay kaydı, sözleşme snapshot'ları, indirimde son 10 günün en düşük fiyatı kuralı, künye/ETBİS bilgileri, işlem kayıtlarının 10 yıl saklanması, kişiye özel üründe cayma istisnasının ön bilgilendirmede açıkça belirtilmesi |

### v1 (lansman + 1–3 ay)
Doğrulanmış alıcı yorumları · favoriler (üye) · kupon ve kampanya motoru · iade portalı (self-servis) · ürün karşılaştırma · ikinci kargo firması · kulüp/toplu sipariş talebi · "stoğa gelince haber ver" · rehber içeriğinin genişlemesi.

### v2
3D Studio (Phase 5: önce tek aksesuar, ardından genişleme) · İngilizce + uluslararası gönderim + çok para birimi · topluluk ve etkinlik takvimi · B2B kulüp hesapları · gelişmiş arama (gerekirse Meilisearch/Typesense).

### Kapsam dışı (şimdilik)
Pazar yeri / çok satıcı · mobil uygulama · abonelik · yay performans simülasyonu (kalıcı olarak kapsam dışı).

## 7. Fonksiyonel gereksinimler ve kabul kriterleri (MVP, seçilmiş)

| ID | Gereksinim | Kabul kriteri |
|---|---|---|
| FR-01 | Türkçe karakter toleranslı arama | "okculuk", "okçuluk", "OKÇULUK" aynı sonuç kümesini döndürür; "zihgir" araması "başparmak yüzüğü" etiketli ürünleri de bulur |
| FR-02 | Kategoriye özgü filtre | Yaylar PLP'sinde çekiş ağırlığı, ölçüm boyu, el yönü, stil, malzeme filtreleri bulunur; Giyim'de beden, renk, kumaş. Filtre değişimi URL'ye yansır, geri tuşu çalışır |
| FR-03 | Facet indeksleme kuralı | Tek facet'li ve izin listesindeki kombinasyonlar indexlenebilir; diğerleri `noindex` + canonical alır; sonuçsuz kombinasyon 404 döner (google-requirements SEO kuralları) |
| FR-04 | Varyant seçimi | Beden, lb ve el yönü görünür butonlarla seçilir (dropdown değil). Stokta olmayan varyant üstü çizili ve seçilemez halde gösterilir, gizlenmez |
| FR-05 | Sunucu tarafı fiyat | Sepet ve checkout'ta istemciden gelen fiyat yok sayılır. Entegrasyon testi manipüle edilmiş POST ile doğrular |
| FR-06 | Kargo ücreti erken gösterimi | PDP ve sepette kargo ücreti (veya ücretsiz kargo eşiği) checkout'tan önce görünür |
| FR-07 | Misafir checkout | Hesap açmadan sipariş verilebilir. Sipariş sonrası tek tıkla hesap oluşturma teklif edilir (zorunlu değil) |
| FR-08 | Form dayanıklılığı | Doğrulama hatası olduğunda girilen veriler silinmez. Hata mesajı alanın yanında ve ekran okuyucuya duyurulur |
| FR-09 | Sözleşme kaydı | Siparişte ön bilgilendirme ve mesafeli satış metinleri, onay zaman damgasıyla ve sürüm numarasıyla saklanır |
| FR-10 | Ödeme idempotency | Aynı webhook iki kez gelirse sipariş bir kez "ödendi" olur. Test edilir |
| FR-11 | Stok tutarlılığı | Son ürüne eşzamanlı iki sipariş geldiğinde yalnızca biri başarılı olur. Test edilir |
| FR-12 | İndirim dürüstlüğü | Üstü çizili fiyat, indirim başlangıcından önceki **son 10 günün** en düşük fiyatıdır (RG 01.07.2026/33297, yürürlük 1.8.2026). Fiyat geçmişi saklanır; kural otomatik testle doğrulanır |
| FR-17 | Doğrulanmış yorum | Yalnızca satın alması doğrulanmış alıcılar yorum yapabilir; yorumlar filtrelenmeden en az 1 yıl yayında kalır (aynı değişiklik; v1 kapsamı) |
| FR-13 | Structured data tutarlılığı | JSON-LD'deki fiyat, para birimi ve stok değeri sayfada görünen değerle aynıdır. Otomatik testle doğrulanır |
| FR-14 | Erişilebilir modal ve drawer | Filtre drawer'ı, sepet paneli ve galeri: focus trap, ESC ile kapanma, kapanınca focus'un geri dönmesi |
| FR-15 | Admin MFA | MFA tanımlanmamış admin kullanıcısı admin alanına giremez |
| FR-16 | Seçim sihirbazı | 4 soru sonunda önerilen lb aralığını ve filtreli PLP'yi gösterir. Sonuç sayfası paylaşılabilir URL'ye sahiptir |

Tam liste Phase 1'de genişletilecek (yaklaşık 60–80 FR).

## 8. Fonksiyonel olmayan gereksinimler
- Performans: [architecture/performance-budget.md](architecture/performance-budget.md)
- Güvenlik: [architecture/security.md](architecture/security.md)
- Erişilebilirlik: WCAG 2.2 AA ([research/ecommerce-ux-research.md](research/ecommerce-ux-research.md))
- SEO: [research/google-requirements.md](research/google-requirements.md) (SEO-01…30)
- Uyum: [research/market-and-compliance.md](research/market-and-compliance.md) (COMP-xx)

## 9. Kanal kısıtları (önemli)
- **Google Merchant Center / Shopping:** Yay ve ok politikada adıyla geçmiyor; "yüksek hızda mermi fırlatan işlevsel cihaz" ifadesi geniş yorumlanabilir. → Küçük bir pilot feed ile test edilecek. Kıyafet ve aksesuarlar büyük olasılıkla uygun. Broadhead ve keskin replikalar feed'e konmayacak (google-requirements.md).
- **Meta reklamları:** Yay, ok ve ok ucu satış reklamları büyük olasılıkla yasak. Pazarlama planı **organik SEO, içerik, topluluk ve e-posta** ağırlıklı kurulmalı.
- Ürün metinlerinde savaş, yaralama veya av vurgusu yapılmaz ("designed or promoted" kuralı + Türkiye'de okla avlanma kısıtları; bkz. market-and-compliance.md).

## 10. Açık sorular
Bkz. [DECISIONS-LOG.md §3](DECISIONS-LOG.md). PRD'yi en çok etkileyenler: ürün listesi ve SKU sayısı, ödeme sağlayıcısı teyidi, ok ucu politikası, kıyafet üretim modeli, terminoloji (sadak / tirkeş / kemend).
