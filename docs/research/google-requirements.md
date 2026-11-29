# Google Gereksinimleri: SEO, Structured Data, Core Web Vitals ve Reklam/Listeleme Politikaları

> Proje: ArcheryCommerce (geçici ad). Geleneksel Türk okçuluğu malzemeleri ve geleneksel kıyafetler satan premium, uzman bir e-ticaret mağazası (pazar yeri değil).
> Hedef: Türkiye'de başlamak, sonra uluslararası pazara açılmak. Stack büyük ihtimalle ASP.NET Core / Blazor SSR + PostgreSQL. Mobil öncelikli.
> Hazırlanma tarihi: 2026-11-29. Tüm kaynaklara 2026-11-29'da erişildi.

## Etiketler

- **[DOĞRULANDI]**: İddia, belirtilen resmî sayfa 2026-11-29'da açılarak kontrol edildi.
- **[ÇIKARIM]**: Doğrulanmış bilgiden yapılan yorum, uygulama önerisi veya varsayım. Resmî kaynakta birebir yazmıyor.
- **[DOĞRULANAMADI]**: Kaynak açılamadı veya resmî kaynakta konu ele alınmıyor.

> Not: Sayfalar bir özetleme aracıyla okundu (WebFetch). Kısa alıntılar İngilizce bırakıldı. Uygulamaya geçmeden önce kritik politika maddelerini (özellikle Bölüm 6) Merchant Center hesabında gerçek ürünlerle test edin.

---

## 1. Google Search Central e-ticaret rehberi

Rehberin ana sayfası 8 alt sayfa listeliyor: ecommerce içeriğinin Google'da görüneceği yerler, ürün verisini paylaşma, structured data, yeni site açma, kaliteli yorum yazma, URL yapısı, site yapısı, sayfalama. [DOĞRULANDI] — https://developers.google.com/search/docs/specialty/ecommerce (erişim: 2026-11-29)

### 1.1 URL yapısı

Kaynak: https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites (erişim: 2026-11-29)

- Ürün URL'lerinde açıklayıcı kelimeler kullanın. Rehber `/product/black-t-shirt-with-a-white-collar` biçimini, yalnızca ID'den oluşan `/product/3243` biçimine tercih ediyor. [DOĞRULANDI]
- Her varyanta kendi URL'sini verin. Bu path segmenti (`/t-shirt/green`) veya query parametresi (`/t-shirt?color=green`) olabilir. İsteğe bağlı parametre kullanılıyorsa parametresiz sürüm canonical olur. [DOĞRULANDI]
- Query parametrelerinde `key=value` kullanın (`?color=green`, `?green` değil). Aynı parametreyi tekrarlamayın. Session ID veya tracking kodu gibi geçici parametrelere link vermeyin. [DOĞRULANDI]
- Farklı içerik göstermek için fragment (`#`) kullanmayın: "Google does not use fragment identifiers in indexing". [DOĞRULANDI]
- Sunucu büyük/küçük harfi aynı sayıyorsa URL'leri tek bir harf biçimine çevirin. [DOĞRULANDI]
- İç linklerde, sitemap'te ve canonical'da aynı URL biçimini kullanın. İndekslenebilir sayfalarda self-referencing canonical kullanın. [DOĞRULANDI]
- Kalıcı lokasyon parametreleri (`?location=UK`) kullanın, kullanıcıya göre değişen değerler (`location=nearby`) kullanmayın. [DOĞRULANDI]
- Proje önerisi: Türkçe slug'lar ASCII'ye çevrilsin (`ı→i`, `ş→s`, `ğ→g`, `ç→c`, `ö→o`, `ü→u`), tümü küçük harf ve tire ile ayrılsın. Örnek: `/okculuk/yaylar/geleneksel-turk-yayi-45-lbs`, `/kiyafet/kaftanlar/ipek-kaftan-lacivert`. [ÇIKARIM]
- Proje önerisi: Uluslararası açılıma hazırlık için dil ön ekli path kullanılsın (`/tr/...`, `/en/...`) veya Türkçe kökte kalıp diğer diller alt dizine alınsın. İki seçeneği de hreflang destekler (Bölüm 4.2). [ÇIKARIM]

### 1.2 Site yapısı

Kaynak: https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure (erişim: 2026-11-29)

- En çok satan ürünlere ana sayfadan veya blog/bülten içeriğinden link verin. Bu, Google'ın "how important the product is" bilgisini anlamasına yardım eder. [DOĞRULANDI]
- Menüden kategorilere, kategoriden alt kategorilere, alt kategorilerden tüm ürün sayfalarına link verin. [DOĞRULANDI]
- Link için `<a href>` kullanın. Başka DOM öğelerindeki JavaScript olaylarına güvenmeyin. [DOĞRULANDI]
- Yalnızca site içi arama kutusuyla ulaşılabilen ürünler crawl ile bulunamayabilir. Bu durumda sitemap veya Merchant Center feed kullanın. [DOĞRULANDI]
- Breadcrumb, ilgili ürün linkleri ve stokta olmayan ürünler bu sayfada ele alınmıyor. [DOĞRULANAMADI: bu sayfada yok, diğer kaynaklar Bölüm 1.5 ve 2.6'da]

### 1.3 Sayfalama (pagination) ve artımlı yükleme

Kaynak: https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading (erişim: 2026-11-29)

- `rel="next"` / `rel="prev"`: "Google no longer uses these tags". Başka arama motorları kullanabilir. [DOĞRULANDI]
- Sayfaları sırayla `<a href>` linkleriyle birbirine bağlayın. Her sayfadan ilk sayfaya link vermeyi de düşünün. [DOĞRULANDI]
- Her sayfaya kendi URL'sini verin (ör. `?page=n`). [DOĞRULANDI]
- Tüm sayfaların canonical'ını ilk sayfaya yönlendirmeyin. Her sayfa kendi canonical URL'sine sahip olsun. [DOĞRULANDI]
- Sayfa numarası için `#` fragment kullanmayın. [DOĞRULANDI]
- "Load more" ve infinite scroll genelde JavaScript ile yapılır. Google crawler'ları butonlara tıklamaz. İçerik crawl edilebilir linklerle erişilebilir olmalı. Sitemap veya Merchant Center feed yardımcı olur. [DOĞRULANDI]
- Filtre ve sıralama varyasyonlarının çift indekslenmesini önlemek için `noindex` veya robots.txt kuralları kullanın. [DOĞRULANDI]
- **View-all ve paginate karşılaştırması:** Güncel rehber "view-all" sayfasından bahsetmiyor. [DOĞRULANAMADI] Eski "view-all canonical" önerisi güncel dokümanda yok. Bu yüzden view-all'u ana strateji yapmayın. [ÇIKARIM]
- Proje önerisi (UX ile uyumlu): Kullanıcıya "Daha fazla yükle" butonu gösterilsin. Buton gerçek bir `<a href="?page=2">` olsun ve JS ile progressive enhancement yapılsın. URL `history.pushState` ile güncellensin. Böylece Baymard'ın "load more" önerisi (bkz. ecommerce-ux-research.md) ve Google'ın crawl edilebilir sayfalama gereksinimi aynı anda karşılanır. [ÇIKARIM]

### 1.4 Faceted navigation (filtreler)

Kaynak: https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation (erişim: 2026-11-29). Sayfada son güncelleme tarihi okunamadı. [DOĞRULANAMADI: tarih]

- **Filtreli URL'lerin indekslenmesine gerek yoksa:** robots.txt ile filtre parametreli URL'lerin crawl edilmesini engelleyin. Tekil ürün sayfalarına ve filtresiz listeleme sayfasına izin verin. [DOĞRULANDI]
- Filtreleri `#` sonrasına koymak da bir seçenek. Google Search "generally doesn't support URL fragments in crawling and indexing". [DOĞRULANDI]
- **Filtreli URL'lerin indekslenmesi gerekiyorsa:**
  - Parametreler arasında standart `&` ayırıcısını kullanın. Virgül, noktalı virgül ve köşeli parantezden kaçının. [DOĞRULANDI]
  - Filtre path içindeyse sırayı sabit tutun ve aynı filtrenin tekrarını engelleyin. [DOĞRULANDI]
  - Sonuç vermeyen, tekrarlanan veya anlamsız filtre kombinasyonları ile var olmayan sayfa numaraları için **404** döndürün. Genel bir hata sayfasına redirect yapmayın. [DOĞRULANDI]
  - `rel="canonical"` ile filtresiz veya daha basit sürümü gösterin. Uzun vadede yukarıdaki yöntemlerden daha az etkili. [DOĞRULANDI]
  - Filtreli sayfalara verilen linklerde `rel="nofollow"` kullanın. Etkili olması için o URL'ye giden tüm linklerde bulunmalı. [DOĞRULANDI]
- Bu URL'lerin crawl edilmesi sunucu kaynağını artırır ve yeni URL'lerin keşfini yavaşlatabilir. [DOĞRULANDI]
- Proje stratejisi: Arama hacmi olan birkaç "facet landing page" (ör. `/okculuk/yaylar/kemik-boynuz-yay`, `/kiyafet/kaftanlar/kadin`) temiz path URL'si alan, elle seçilmiş statik kategori sayfası olsun ve indekslensin. Diğer tüm filtre kombinasyonları `?` parametreleriyle gelsin, robots.txt'te disallow edilsin, linkleri `nofollow` olsun. Boş kombinasyonlar 404 dönsün. [ÇIKARIM]

### 1.5 Stokta olmayan ve kalıcı olarak kaldırılan ürünler

- Geçici olarak stokta olmayan ürünler için Removals Tool kullanmayın. Sayfayı yayında tutup "out of stock" olarak işaretlemek daha iyi. Structured data'yı güncel stok durumuna göre güncelleyin. Çok sayıda sayfa için sitemap ile yeniden crawl isteyin. [DOĞRULANDI] — https://developers.google.com/search/docs/crawling-indexing/pause-online-business (erişim: 2026-11-29)
- Kalıcı olarak satıştan kalkan ürün: Search açısından sayfayı silmek (404/410) uygun. Kullanılabilirlik açısından bir süre tutmak veya ilgili bir sayfaya redirect yapmak düşünülebilir. 404'ler sitenin genel crawl'ını etkilemez. [DOĞRULANDI] — https://developers.google.com/search/help/office-hours/2022/november (erişim: 2026-11-29; bu sayfa arama sonucu özetiyle doğrulandı, doğrudan açılmadı)
- `Offer.availability` değerleri arasında `InStock`, `OutOfStock`, `SoldOut`, `Discontinued`, `BackOrder`, `PreOrder`, `LimitedAvailability` var. Kısa adlar da destekleniyor. [DOĞRULANDI] — https://developers.google.com/search/docs/appearance/structured-data/merchant-listing (erişim: 2026-11-29)
- Proje kuralı: El yapımı yaylar gibi tek seferlik ürünler satıldığında sayfa `SoldOut` ile kalsın ve "benzer ustadan diğer yaylar" bloğu gösterilsin. Ürün kesin kaldırıldığında en yakın ürüne veya kategoriye 301 yapılsın. Alternatif yoksa 410 dönülsün. [ÇIKARIM]

### 1.6 Ürün varyantları

- Kaynak: https://developers.google.com/search/docs/appearance/structured-data/product-variants (erişim: 2026-11-29). Ayrıntılar Bölüm 2.3'te.
- URL rehberine göre varyant sayfalarında canonical, canonical ürün URL'sini gösterebilir. [DOĞRULANDI: URL rehberi özeti] Varyant dokümanı ise **single-page** yaklaşımda ProductGroup'un tek bir canonical'ı olmasını, her varyantın ayrı ve önceden seçilebilir URL'si olmasını söylüyor. **Multi-page** yaklaşımda her sayfa kendi markup'ını eksiksiz taşır. [DOĞRULANDI]
- Proje kararı: Kıyafet beden ve renkleri ile yay çekiş gücü (lbs) varyantları için **single-page** yaklaşım seçilsin: `/kiyafet/kaftan-x?renk=lacivert&beden=m`. Canonical parametresiz URL olsun. [ÇIKARIM]

---

## 2. Structured data

### 2.1 Product ve Offer: merchant listing ile product snippet farkı

Kaynak: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing (erişim: 2026-11-29)

| Konu | Merchant listing | Product snippet |
|---|---|---|
| Kullanım | Kullanıcının ürünü satın alabildiği sayfalar. Satıcı merchant'ın kendisi. | Editoryal ürün inceleme sayfaları |
| Offer | "merchant listings require an Offer" (satıcı merchant olmalı) | `Offer` veya `AggregateOffer` |
| Fiyat | "price greater than zero" | — |

[DOĞRULANDI]

- **Zorunlu:** `Product.name`, `Product.image`, `Product.offers`, `Offer.price` (veya `priceSpecification.price`), `Offer.priceCurrency` (ISO 4217, ör. `TRY`). [DOĞRULANDI]
- **Önerilen:** `availability`, `shippingDetails`, `hasMerchantReturnPolicy`, GTIN (`gtin8/12/13/14`), `brand.name`, `priceValidUntil`, `itemCondition`, `size`, `color`. [DOĞRULANDI]
- **Görseller:** Crawl ve indeks edilebilir olmalı. Birden fazla yüksek çözünürlüklü görsel verin (genişlik × yükseklik en az 50K piksel), 16x9, 4x3 ve 1x1 oranlarında. Ürünü net gösteren görseller (ör. beyaz zemin) tercih edilir. [DOĞRULANDI]
- JavaScript ile üretilen markup Shopping crawl'larını daha seyrek ve daha az güvenilir hâle getirebilir. Fiyat ve stok gibi hızlı değişen veriler için bu sorun olabilir. [DOĞRULANDI: arama sonucu özeti, product-snippet/merchant-listing dokümanı] Bu yüzden JSON-LD sunucu tarafında (SSR) HTML'e basılmalı. [ÇIKARIM]
- El yapımı ürünlerde GTIN çoğu zaman olmaz. GTIN uydurmayın. `sku` ve `mpn` ile `brand` (usta/atölye adı) verin. Merchant Center'da "identifier exists = no" kullanın. [ÇIKARIM: Merchant Center'ın `identifier_exists` özelliği bu oturumda ayrıca doğrulanmadı]

### 2.2 Organization ve OnlineStore

Kaynak: https://developers.google.com/search/docs/appearance/structured-data/organization (erişim: 2026-11-29)

- En spesifik `Organization` alt tipini kullanın. Online mağaza için `OnlineBusiness` yerine `OnlineStore` öneriliyor. [DOĞRULANDI]
- `hasMerchantReturnPolicy` ve `hasShippingService` organizasyon düzeyinde verilebilir. Ürün düzeyindeki markup bunları override eder. [DOĞRULANDI]
- Önerilen alanlar: `url`, `logo`, `name` (site adıyla aynı), `alternateName`, `sameAs`, `address`, `contactPoint`, `vatID`, `taxID` (adres ülkesiyle eşleşmeli), `iso6523Code`. [DOĞRULANDI]
- Yerleşim: Ana sayfa veya "Hakkımızda" sayfası. Her sayfada bulunması gerekmiyor. [DOĞRULANDI]

### 2.3 ProductGroup + hasVariant + variesBy (kıyafet ve yay varyantları)

Kaynak: https://developers.google.com/search/docs/appearance/structured-data/product-variants (erişim: 2026-11-29)

- `ProductGroup`, aynı ana ürünün varyantlarını gruplar ve merchant listing'de varyant bilgisi gösterilmesini sağlar. [DOĞRULANDI]
- `hasVariant`: Varyant `Product`'larını grup altında listeler. Alternatif olarak her varyant `isVariantOf` ile ana gruba işaret edebilir. [DOĞRULANDI]
- `variesBy`: Tam Schema.org URL'leriyle verilir. Desteklenen değerler: `https://schema.org/color`, `size`, `suggestedAge`, `suggestedGender`, `material`, `pattern`. [DOĞRULANDI]
- `productGroupID` (ana SKU) grup üzerinde, veya `inProductGroupWithID` her varyantta verilir. İkisi birlikte verilirse eşleşmelidir. [DOĞRULANDI]
- Zorunlu: grup üzerinde `name`, her varyantta benzersiz ID (`sku`/`gtin`), grup ID'si ve merchant listing için gereken Product alanları. [DOĞRULANDI]
- Önerilen: `brand`, `description`, `aggregateRating`, `review`, `hasAdultConsideration`, `variesBy`, `hasVariant`, `productGroupID`. `url` yalnızca single-page sitede verilir. [DOĞRULANDI]
- **Yay çekiş gücü (lbs), boy (inç), el yönü (sağ/sol)** desteklenen `variesBy` değerleri arasında değil. [DOĞRULANDI: liste] Bunlar ayrı ürün (Product) olarak, veya varyant adında ve `additionalProperty` ile ifade edilmeli. Google'ın bunları varyant boyutu olarak tanıması beklenmemeli. [ÇIKARIM]
- `hasAdultConsideration` önerilen alanlar arasında. Ok ucu gibi ürünlerde kullanılıp kullanılmaması hukuki değerlendirme gerektirir. [ÇIKARIM]

Örnek iskelet (single-page kaftan):

```json
{
  "@context": "https://schema.org",
  "@type": "ProductGroup",
  "name": "İpek Kaftan",
  "productGroupID": "KFT-001",
  "url": "https://example.com/tr/kiyafet/kaftanlar/ipek-kaftan",
  "brand": { "@type": "Brand", "name": "ArcheryCommerce" },
  "variesBy": ["https://schema.org/size", "https://schema.org/color"],
  "hasVariant": [{
    "@type": "Product",
    "sku": "KFT-001-LAC-M",
    "name": "İpek Kaftan – Lacivert – M",
    "size": "M",
    "color": "Lacivert",
    "image": "https://example.com/img/kft-001-lac-1.jpg",
    "offers": {
      "@type": "Offer",
      "url": "https://example.com/tr/kiyafet/kaftanlar/ipek-kaftan?renk=lacivert&beden=m",
      "price": 4500, "priceCurrency": "TRY",
      "availability": "https://schema.org/InStock"
    }
  }]
}
```

[ÇIKARIM: örnek, dokümandaki alanlara göre hazırlandı. Rich Results Test ile doğrulanmalı]

### 2.4 BreadcrumbList

Kaynak: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb (erişim: 2026-11-29)

- `itemListElement` zorunlu ve en az iki `ListItem` içermeli. `ListItem` için `position` (1 = başlangıç), `name` ve `item` (URL) zorunlu. Son öğede `item` gerekmez, Google içeren sayfanın URL'sini kullanır. [DOĞRULANDI]
- Doküman şunu söylüyor: "available on desktop in all regions and languages". Mobilde gösterilip gösterilmediği sayfada açıkça yazmıyor. [DOĞRULANDI: ifade] Mobil SERP'te breadcrumb gösterimi kaldırılmış olabilir, ama bu kaynakta doğrulanmadı. [DOĞRULANAMADI]

### 2.5 Kargo ve iade politikası markup'ı

**MerchantReturnPolicy** — https://developers.google.com/search/docs/appearance/structured-data/return-policy (erişim: 2026-11-29)

- `applicableCountry` (ISO 3166-1 alpha-2, en fazla 50) ve `returnPolicyCategory` (`MerchantReturnFiniteReturnWindow` / `MerchantReturnNotPermitted` / `MerchantReturnUnlimitedWindow`). [DOĞRULANDI]
- `merchantReturnDays` (finite window için zorunlu, teslim tarihinden itibaren), `returnMethod` (`ReturnByMail` vb.), `returnFees` (`FreeReturn` / `ReturnFeesCustomerResponsibility` / `ReturnShippingFees`), `returnShippingFeesAmount` (yalnızca `ReturnShippingFees` ile verilir, sıfırdan büyük olmalı), `refundType`, `returnPolicyCountry`. [DOĞRULANDI]
- Alternatif olarak `merchantReturnLink` ile iade sayfasına link verilebilir. [DOĞRULANDI]
- Organizasyon düzeyi (`OnlineStore.hasMerchantReturnPolicy`) standart politikadır. Offer düzeyi ürün özelinde override eder ve daha az alan destekler. [DOĞRULANDI]

**ShippingService / OfferShippingDetails** — https://developers.google.com/search/docs/appearance/structured-data/shipping-policy (erişim: 2026-11-29)

- Organizasyon düzeyinde `hasShippingService` → `ShippingService` → `shippingConditions` (zorunlu). Birden fazla koşul geçerliyse Google en düşük maliyetliyi gösterir, eşitlikte en hızlıyı. [DOĞRULANDI]
- `shippingDestination` (`DefinedRegion`, `addressCountry`), `handlingTime` (`ServicePeriod`: `businessDays`, `cutoffTime`, `duration`), `transitTime`, `shippingRate` (`MonetaryAmount` veya `ShippingRateSettings`), `orderValue`, `weight` (`KGM`/`LBR`). [DOĞRULANDI]
- Ücretsiz kargo eşiği ayrı bir özellik değil. `orderValue` aralığında `shippingRate` = 0 olarak ifade edilir. [DOĞRULANDI]
- **Öncelik sırası (güçlüden zayıfa):** Content API → Merchant Center/Search Console ayarları → ürün düzeyi markup → organizasyon düzeyi markup. Search Console'da ayar varsa "Google will only use the information provided in Search Console". [DOĞRULANDI]
- Politika sık değişiyorsa Merchant Center'da yapılandırma öneriliyor. [DOĞRULANDI]
- Proje kuralı: Tek kaynak (single source of truth) olarak Merchant Center'daki kargo ve iade ayarları kullanılsın. Site markup'ı (organizasyon düzeyi) bununla birebir aynı olsun. Ok ucu gibi özel ürünlerde farklı iade kuralı varsa offer düzeyinde override edilsin. [ÇIKARIM]

> Türkiye notu: Mesafeli sözleşmelerde 14 günlük cayma hakkı ve kişiye özel üretilen ürünlerdeki istisna Türk mevzuatından geliyor. Bu oturumda resmî metinden doğrulanmadı. [DOĞRULANAMADI] Hukuk danışmanıyla teyit edin. Kişiye özel ölçü kaftan veya isme özel yay gibi ürünler için `MerchantReturnNotPermitted` offer düzeyinde kullanılabilir. [ÇIKARIM]

### 2.6 Review ve AggregateRating kuralları

Kaynak: https://developers.google.com/search/docs/appearance/structured-data/review-snippet (erişim: 2026-11-29)

- **Self-serving yasağı:** "If the entity that's being reviewed controls the reviews about itself" ise sayfa yıldız özelliği için uygun değildir. Bu kural LocalBusiness/Organization için geçerli. [DOĞRULANDI] Pratikte: Mağazanın kendisi (OnlineStore) hakkındaki, kendi sitemizde topladığımız yorumlara rating markup koymayın. Yalnızca ürün (Product) yorumlarına koyun. [ÇIKARIM]
- İşaretlenen yorum içeriği sayfada kullanıcıya görünür olmalı. AggregateRating kullanılıyorsa "users should be able to see that aggregate rating on the page". [DOĞRULANDI]
- AggregateRating zorunlu alanları: `itemReviewed` (iç içe kullanımda gerekmez), `ratingValue`, `ratingCount` veya `reviewCount`. [DOĞRULANDI]
- Proje kuralı: Yorumlar yalnızca doğrulanmış alıcılardan toplansın. Satın alma karşılığında yalnızca olumlu yorum isteme veya yorum satın alma yapılmasın. Bu durumda markup verilmesin. [ÇIKARIM: Google'ın ayrı spam politikaları bu oturumda açılmadı]

---

## 3. Core Web Vitals

Kaynaklar: https://web.dev/articles/vitals ve https://web.dev/articles/inp (erişim: 2026-11-29)

| Metrik | İyi (Good) | Kötü (Poor) | Durum |
|---|---|---|---|
| LCP | ≤ 2,5 sn | > 4 sn | İyi eşiği [DOĞRULANDI]. Kötü eşiği bu oturumda açılan sayfalarda yoktu, web.dev/articles/lcp'den alındı [DOĞRULANAMADI] |
| INP | ≤ 200 ms | > 500 ms | [DOĞRULANDI] (200–500 ms "needs improvement") |
| CLS | ≤ 0,1 | > 0,25 | İyi eşiği [DOĞRULANDI]. Kötü eşiği [DOĞRULANAMADI] |

- Değerlendirme, sayfa yüklemelerinin **75. persentili** (p75) üzerinden ve mobil/masaüstü ayrı segmentlenerek yapılır. Sayfa, üç metrikte de p75'te hedefi tutturursa geçer. [DOĞRULANDI]
- INP, FID'in yerini alan metrik ("successor metric"). [DOĞRULANDI] Geçiş tarihi (Mart 2024) bu oturumda açılan sayfada yoktu. [DOĞRULANAMADI]
- **Ölçüm araçları:** CrUX (gerçek kullanıcı verisi; DevTools, PageSpeed Insights ve Search Console'u besler), Search Console Core Web Vitals raporu, PageSpeed Insights (CrUX ve lab verisi), `web-vitals` JS kütüphanesi ("small, production-ready wrapper"). Kendi RUM ölçümünüz CrUX'a ek olarak öneriliyor. [DOĞRULANDI]
- Proje kuralları [ÇIKARIM]:
  - PDP'de LCP öğesi genelde ana ürün görselidir. `fetchpriority="high"` verin, lazy-load yapmayın, `width`/`height` veya `aspect-ratio` verin (CLS için), AVIF/WebP ve `srcset` kullanın.
  - Blazor: Sayfalar static SSR olsun. Interaktif bileşenler (galeri, varyant seçici, sepete ekle) küçük "island"lar olarak ve mümkünse JS-hafif yazılsın. Blazor Server'ın SignalR devresi ve WebAssembly indirmesi INP ve LCP'yi kötüleştirebilir. Bunu ilk sprintte web-vitals ile ölçün.
  - 3D görüntüleyici (varsa) yalnızca kullanıcı etkileşiminde yüklensin, LCP yolunda olmasın.
  - Web fontları `font-display: swap` ve preload ile yüklensin. Kaftan desenli dekoratif görseller CSS arka planı olarak LCP adayı olmasın.

---

## 4. Teknik SEO kontrol listesi

### 4.1 Canonical

- İndekslenebilir sayfalarda self-referencing canonical kullanın. İç link, sitemap ve canonical aynı URL biçimini kullansın. [DOĞRULANDI] — URL yapısı rehberi (yukarıda)
- Sayfalanmış listelerde her sayfa kendi canonical'ını taşısın. [DOĞRULANDI] — pagination rehberi
- Varyant parametreli URL → parametresiz ürün URL'si. [DOĞRULANDI] — URL yapısı rehberi

### 4.2 hreflang (çok dile hazırlık)

Kaynak: https://developers.google.com/search/docs/specialty/international/localized-versions (erişim: 2026-11-29)

- Üç eşdeğer yöntem var: HTML `<link>`, HTTP `Link:` header, XML sitemap `xhtml:link`. Birini seçin. [DOĞRULANDI]
- Karşılıklı (return) link zorunlu: "If two pages don't both point to each other, the tags will be ignored." [DOĞRULANDI]
- Her sürüm kendisini de listelesin. Set tüm sürümlerde aynı olsun. [DOĞRULANDI]
- `x-default` ile yedek sayfa verin. [DOĞRULANDI]
- Dil kodu ISO 639-1, opsiyonel bölge kodu ISO 3166-1 Alpha 2. Tek başına ülke kodu kullanılamaz. `UK` değil `GB` kullanın. [DOĞRULANDI]
- Tam nitelikli URL (protokol dahil) kullanın. [DOĞRULANDI]
- Google sayfa dilini `hreflang` veya `lang` ile değil, kendi algoritmalarıyla belirler. [DOĞRULANDI]
- IP tabanlı otomatik yönlendirme bu sayfada ele alınmıyor. [DOĞRULANAMADI] Proje önerisi: Otomatik IP yönlendirmesi yapmayın, öneri banner'ı gösterin. [ÇIKARIM]
- Proje: Başlangıçta `tr` (veya `tr-TR`) ve `x-default` olsun. Uluslararası fazda `en` eklensin. Fiyat ve para birimi farklıysa dil + bölge (`en-GB`, `de-DE`) kullanılsın. [ÇIKARIM]

### 4.3 Sitemap (ürün ve görsel)

- Görsel sitemap namespace'i `http://www.google.com/schemas/sitemap-image/1.1`. `<image:image>` ve `<image:loc>` (zorunlu) kullanılır. Bir `<url>` en fazla 1.000 görsel içerebilir. `caption`, `geo_location`, `title` ve `license` etiketleri dokümandan kaldırıldı. [DOĞRULANDI] — https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps (erişim: 2026-11-29)
- Ürün keşfi için sitemap ve Merchant Center feed önerilir. [DOĞRULANDI] — site yapısı rehberi
- Stok değişikliklerinde sitemap ile yeniden crawl isteyin. [DOĞRULANDI] — pause-online-business
- Proje: Sitemap index altında ayrı dosyalar olsun: `sitemap-products.xml` (görsel uzantılı), `sitemap-categories.xml`, `sitemap-content.xml`. `<lastmod>` yalnızca içerik gerçekten değiştiğinde güncellensin. [ÇIKARIM]

### 4.4 robots.txt ve noindex

- Filtre parametreli URL'ler robots.txt ile disallow edilsin. [DOĞRULANDI] — faceted navigation
- Filtre ve sıralama varyasyonları için `noindex` veya robots.txt kullanılsın. [DOĞRULANDI] — pagination
- **Dikkat:** robots.txt ile engellenen bir URL'deki `noindex` Google tarafından görülmez. Bir URL'ye ya disallow ya da noindex uygulayın, ikisini birlikte uygulamayın. [ÇIKARIM: genel Google davranışı, bu oturumda ilgili sayfa açılmadı]
- `noindex` JS ile kaldırılırsa çalışmayabilir. Google `noindex` gördüğünde render'ı atlayabilir. [DOĞRULANDI] — JS SEO temelleri (aşağıda)

| Sayfa tipi | Öneri | Etiket |
|---|---|---|
| Sepet `/sepet` | `noindex` + iç linkler normal | [ÇIKARIM] |
| Checkout `/odeme/*` | `noindex`; robots.txt disallow da olabilir | [ÇIKARIM] |
| Hesap `/hesabim/*`, giriş, kayıt | `noindex` | [ÇIKARIM] |
| İç arama sonuçları `/ara?q=` | robots.txt disallow (sonsuz URL alanı) | [ÇIKARIM: faceted/pagination ilkelerinden] |
| Filtre/sıralama kombinasyonları `?beden=&renk=&sirala=` | robots.txt disallow + `nofollow` link | [DOĞRULANDI: faceted] |
| Seçilmiş facet landing sayfaları | index, self canonical | [ÇIKARIM] |
| Sayfalı kategori `?page=n` | index, self canonical | [DOĞRULANDI] |
| Karşılaştırma, favori listesi | `noindex` | [ÇIKARIM] |

### 4.5 404 / 410 / 301

- Sonuç vermeyen filtre kombinasyonu ve var olmayan sayfa numarası için 404 dönün, genel hata sayfasına redirect yapmayın. [DOĞRULANDI] — faceted navigation
- Kalıcı olarak kaldırılan içerik için 404 veya 410 dönün, ya da kullanıcıya yardımcı olacak bir sayfaya redirect yapın. [DOĞRULANDI] — office hours 2022/11
- Soft 404'ten kaçının. SPA/istemci yönlendirmesinde gerçek 404 için sunucu URL'sine yönlendirin veya `noindex` kullanın. [DOĞRULANDI] — JS SEO
- Slug değiştiğinde eski URL'den yeniye 301 yapılsın. Bunun için veritabanında `url_redirects` tablosu tutulsun. [ÇIKARIM]

### 4.6 JavaScript SEO ve SSR

Kaynak: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics (erişim: 2026-11-29)

- Google JS uygulamalarını üç aşamada işler: crawl, render, index. Render ayrı bir kuyruktadır. [DOĞRULANDI]
- "server-side or pre-rendering is still a great idea because it makes your website faster for users and crawlers". Tüm botlar JS çalıştıramaz. [DOĞRULANDI]
- Linkler `<a href>` olmalı. Client-side routing için History API kullanın, fragment kullanmayın. [DOĞRULANDI]
- Proje kararı: **Blazor Static SSR** tüm indekslenebilir sayfalar için zorunlu olsun. Ürün adı, fiyat, stok, açıklama, breadcrumb, JSON-LD, canonical, hreflang ve meta etiketleri ilk HTML yanıtında bulunsun. Blazor'un "enhanced navigation" özelliği kullanılsa bile her URL doğrudan istekte tam HTML dönsün. [ÇIKARIM]

---

## 5. Organik SEO uygunluğu (ücretli reklamdan ayrı)

- Google Search Central'ın e-ticaret, structured data ve faceted navigation dokümanlarında ürün kategorisine (silah, okçuluk vb.) göre organik indekslemeyi kısıtlayan bir kural bulunmadı. [DOĞRULANDI: incelenen sayfalarda böyle bir kural yok]
- Yasal ürünlerin organik sonuçlarda yer alması reklam politikalarına tabi değildir. Reklam politikaları (Google Ads, Merchant Center) ücretli reklamlar ve Merchant Center üzerinden gösterilen listelemeler için geçerlidir. [ÇIKARIM]
- Merchant listing rich result'ları (fiyat, stok, kargo bilgisinin organik sonuçta zengin gösterimi) **Search Central structured data** ile tetiklenir. Bunlar Merchant Center'daki Shopping politikalarıyla aynı yaptırıma tabi mi? Bu oturumda resmî bir açıklama bulunamadı. [DOĞRULANAMADI] Yay ve ok ürünlerinin merchant listing deneyimlerinde (Shopping tab, organik ürün ızgarası) kısıtlanma ihtimali var. [ÇIKARIM]
- Sonuç: Okçuluk ürünleri için **organik SEO** ana trafik kanalı olarak planlanmalı. İçerik pazarlaması (geleneksel Türk okçuluğu tarihi, yay yapım süreci, zihgir kullanımı, kaftan ve börk rehberleri) öncelikli olmalı. [ÇIKARIM]

---

## 6. Google Merchant Center ve Google Ads politikaları (ücretli ve Merchant listelemeleri)

### 6.1 Doğrulanan politika metinleri

**Merchant Center — Dangerous products** — https://support.google.com/merchants/answer/17233785 (erişim: 2026-11-29). Sayfa başlığı: "Dangerous products - Google Merchant Center Help".

- "Guns" bölümü, "functional devices that appear to discharge a projectile at high velocity, whether for sport, self-defense, or combat" ürünlerini yasaklıyor. [DOĞRULANDI]
- Guns örnekleri: "Handguns, rifles, shotguns, hunting guns, functioning antique guns"; "airsoft guns, paintball guns ..., bb guns, 3D-printed guns"; mühimmat, şarjör, susturucu, dürbün/nişangah vb. [DOĞRULANDI]
- "Other weapons" bölümü: Modern kullanımda "designed or promoted ... as products that can be used to injure an opponent" olan bıçaklar ve "any knife design that provides a confrontational advantage" (gizli görünüm, yardımlı açılma). [DOĞRULANDI]
- Other weapons örnekleri: "Switchblades, fighting knives, sword-canes, balisongs, military knives, push daggers, throwing axes"; "Throwing stars, brass knuckles, tasers, pepper spray"; bunların 3D baskı rehberleri. [DOĞRULANDI]
- **"crossbow", "bow", "slingshot" kelimeleri sayfada geçmiyor.** "hunting" yalnızca "hunting guns" ifadesinde geçiyor. [DOĞRULANDI]
- Yerel mevzuat: Satıcı, işletmenin bulunduğu yerin ve reklamların gösterildiği yerlerin yasalarına uymalı. Türkiye'ye özgü bir silah istisnası yok. Ülkeye özgü tek madde Rusya ile ilgili. [DOĞRULANDI]
- Yaptırım: Genellikle askıya almadan en az 7 gün önce uyarı verilir. [DOĞRULANDI]

**Merchant Center — Shopping ads and listings policies** — https://support.google.com/merchants/answer/6149970 (erişim: 2026-11-29)

- "Dangerous products" Prohibited content altında yer alıyor. Örnekler arasında "weapons, ammunition, explosive materials and fireworks" var. Silahlar "Restricted content" altında değil, **Prohibited** altında. [DOĞRULANDI]
- Politika merkezi "Shopping ads and listings" adını taşıyor. [DOĞRULANDI] Free listings için ayrı politika sayfası (https://support.google.com/merchants/answer/12073010) arama sonucu özetine göre Dangerous products'ı yasaklı içerik olarak listeliyor. Merchant Center change log'u bu politikanın hem Shopping ads hem free listings için geçerli olduğunu belirtiyor. [DOĞRULANDI: arama sonucu özeti üzerinden, sayfalar doğrudan açılmadı]

**Google Ads — Dangerous products or services** — https://support.google.com/adspolicy/answer/6014299 (erişim: 2026-11-29)

- Aynı "Guns" tanımı (yüksek hızda mermi fırlatan fonksiyonel cihazlar) ve aynı "Other weapons" bıçak kuralları geçerli. Ayrıca "designed to ... injure an opponent in sport, self-defense, or combat" olan diğer tüm ürünler için bir catch-all kural var. [DOĞRULANDI]
- Yay, ok, okçuluk ve ok ucu adıyla geçmiyor. [DOĞRULANDI]
- Ülkeye özgü not olarak yalnızca ABD'de Ekim 2026'dan itibaren bazı ateşli silah aksesuarlarına izin verildiği belirtiliyor. Türkiye için bir not yok. [DOĞRULANDI]

**Merchant Center ülke desteği** — https://support.google.com/merchants/answer/160637 (erişim: 2026-11-29)

- "Turkey † | Turkish Lira (TRY)": Türkiye Shopping ads ve free listings için destekleniyor. † işareti Shopping sekmesinin Türkiye'deki kullanıcılara açık olduğunu gösteriyor. [DOĞRULANDI]

### 6.2 Yorum: Okçuluk ürünleri nasıl sınıflanır?

- Google politika metinleri yay ve oku **ne açıkça yasaklıyor ne de açıkça izin veriyor**. [DOĞRULANDI]
- İki olası yorum yolu var [ÇIKARIM]:
  1. **"Guns" tanımı:** Yay oku "projectile" olarak fırlatır. "high velocity" ifadesi esas olarak ateşli ve havalı silahlar için yazılmış (örnekler bunlar). Klasik yayın bu kapsama girmesi zayıf bir yorum. **Crossbow (arbalet)** bu tanıma daha yakın ve daha riskli.
  2. **"Other weapons" catch-all:** "designed to injure an opponent in sport, self-defense, or combat". Geleneksel hedef ve okçuluk yayları rakibi yaralamak için tasarlanmamıştır. Ancak "savaş yayı", "harp oku", "savaşçı" gibi pazarlama dili, ürünü "combat" olarak "promoted" kategorisine itebilir. Politika "designed **or promoted**" diyor.
- Üçüncü taraf bir ajans kaynağı (crimsonagility.us), compound bow, longbow ve crossbow'un Google Ads'te reklamının yapılamayacağını öne sürüyor. Bu Google'ın resmî ifadesi değil, güvenilirliği düşük. [DOĞRULANAMADI]
- Avlanma ok uçları (broadhead) hayvanı yaralamak ve öldürmek için tasarlanır. Politika "opponent" diyor, hayvanlardan söz etmiyor. Ancak Merchant Center'ın otomatik sınıflandırıcıları "blade/broadhead" görselini "dangerous knives / other weapons" olarak işaretleyebilir. Yüksek risk. [ÇIKARIM]
- Merchant Center'da "Dangerous products" altında alt red nedenleri (other weapons, guns and parts, dangerous knives...) olduğu bir üçüncü taraf kaynağa dayanıyor (stubgroup.com). [DOĞRULANAMADI: resmî kaynakta görülmedi]

### 6.3 Kategori bazında uygunluk tablosu

Gösterim: ✅ büyük olasılıkla uygun · ⚠️ belirsiz veya riskli (test edin) · ❌ büyük olasılıkla reddedilir. Tüm hücreler, politika metninden yapılan **[ÇIKARIM]** niteliğindedir. Resmî metinde okçuluk adıyla geçmiyor.

| Ürün grubu | Organik SEO | Merchant Center free listings | Shopping ads (Performance Max dahil) | Search ads (metin) | Meta (FB/IG) reklam | Not |
|---|---|---|---|---|---|---|
| Geleneksel Türk yayı (hedef/spor) | ✅ | ⚠️ | ⚠️ | ⚠️ | ❌ | Meta "shoot ... harm" ifadesiyle yasaklı. Google'da "sport/target archery" dili kullanın, "savaş" dili kullanmayın |
| Ok (sivri olmayan hedef/field ucu) | ✅ | ⚠️ | ⚠️ | ⚠️ | ❌ | "penetrate" kapsamı (Meta) |
| Ok ucu – hedef/field point | ✅ | ⚠️ | ⚠️ | ⚠️ | ❌ | Görseller keskin bıçak gibi görünmemeli |
| Ok ucu – broadhead/av, keskin tarihî replika uçlar | ✅ (yerel yasaya uygunsa) | ❌/⚠️ | ❌ | ❌/⚠️ | ❌ | Reklamda göstermeyin. Merchant feed'den hariç tutun |
| Arbalet (satılacaksa) | ✅ | ❌/⚠️ | ❌ | ❌ | ❌ | "projectile at high velocity" tanımına en yakın ürün |
| Bıçak, hançer, kılıç replikaları (kıyafet aksesuarı olarak) | ✅ | ⚠️/❌ | ⚠️/❌ | ⚠️/❌ | ❌ ("non-culinary knives/blades") | "fighting knives", "military knives", "throwing axes" açıkça yasaklı |
| Sadak, kemend (yay kılıfı), ok çantası | ✅ | ✅ | ✅ | ✅ | ⚠️ (18+ hedefleme) | Meta: silahı taşıyan ürünler 18+ hedeflemeyle izinli |
| Zihgir (başparmak yüzüğü), siper, okçu eldiveni, kol koruyucu | ✅ | ✅ | ✅ | ✅ | ⚠️ (18+ olabilir) | Meta: "competition equipment" 18+ |
| Hedef, hedef kağıdı, hedef ayağı | ✅ | ✅ | ✅ | ✅ | ⚠️ (18+) | Meta "shooting targets" örneği verilmiş |
| Kiriş, tüy, nock, yay bakım malzemesi | ✅ | ✅/⚠️ | ✅/⚠️ | ✅ | ⚠️ | Silah parçası sayılma riski düşük. Görseller nötr olmalı |
| Kaftan, şalvar, börk, çizme, kuşak, kıyafetler | ✅ | ✅ | ✅ | ✅ | ✅ | Standart apparel kuralları geçerli (beden, renk, cinsiyet, yaş grubu attribute'ları) |
| Kitap, eğitim, kurs, etkinlik | ✅ | ✅ | ✅ | ✅ | ✅ | Bilgilendirici içerik |

### 6.4 Meta (Facebook/Instagram) reklam politikası

Kaynak: https://transparency.meta.com/policies/ad-standards/restricted-goods-services/weapons-ammunitions-explosives/ (erişim: 2026-11-29)

- Yasaklı: "Weapons or weapon accessories that can cut, slice, strike, penetrate, shoot or harm people or animals"; "non-culinary knives/blades/spears". [DOĞRULANDI]
- İzinli: "Plastic guns, swords and toy weapons"; askerî, polis, spor veya avcılık bağlamında, şiddet içermeyen ve satış amacı taşımayan silah görüntüleri. [DOĞRULANDI]
- Yalnızca 18+ hedeflemeyle izinli: Fiziksel silahın parçası olmayan avcılık, öz savunma ve yarışma ekipmanları (ör. hedefler, kılıflar), askerî kıyafet, silahı taşıyan veya koruyan ürünler (çanta, kasa). [DOĞRULANDI]
- Yay ve ok adıyla geçmiyor. Ancak "shoot ... harm ... animals" ifadesi nedeniyle **yay ve ok satış reklamları büyük olasılıkla yasaklı**. Sadak, hedef ve zihgir gibi ürünler 18+ hedeflemeyle muhtemelen mümkün. [ÇIKARIM]
- Organik paylaşımlar reklam standartlarına değil Community Standards'a tabi. [DOĞRULANAMADI: üçüncü taraf kaynak]

### 6.5 Strateji önerileri (ücretli kanal)

1. Merchant Center feed'i **iki katmanlı** kurun: (a) kıyafet, aksesuar, sadak, zihgir, hedef → tam feed; (b) yay ve ok → ayrı bir data source veya `custom_label` ile pilot, küçük bütçeli test. Broadhead, keskin replika ve arbalet → feed dışı. [ÇIKARIM]
2. Ürün başlığı, açıklama ve görsellerde "spor okçuluğu", "hedef okçuluğu", "geleneksel okçuluk" dilini kullanın. "Savaş", "öldürücü", "av" gibi ifadeleri reklam ve feed metinlerinden çıkarın. Organik sayfa içeriğinde tarihî bağlam anlatılabilir. [ÇIKARIM]
3. Hesap düzeyinde askıya alma riskini azaltmak için Merchant Center'daki politika uyarılarını haftalık izleyin. Tekrarlanan ihlal hesabı askıya aldırabilir ve bu durum kıyafet satışını da etkiler. [DOĞRULANDI: tekrar/ciddi ihlalde askıya alma — 6149970] [ÇIKARIM: risk değerlendirmesi]
4. Gerekirse kıyafet satışı için Merchant Center hesabını riskli ürünlerden izole etmeyi değerlendirin. [ÇIKARIM: bunun Google politikalarına uygunluğu (ör. çoklu hesap kuralları) bu oturumda doğrulanmadı]
5. Türk mevzuatı (ör. bıçak ve kesici aletlere ilişkin düzenlemeler, ok uçlarının durumu) bu oturumda doğrulanmadı. Satıştan önce hukuki görüş alın. [DOĞRULANAMADI]

---

## 7. Projede uygulanacak kurallar (SEO-01 … SEO-30)

| ID | Kural | Kaynak |
|---|---|---|
| SEO-01 | Tüm indekslenebilir sayfalar Blazor Static SSR ile tam HTML döner. İçerik, meta, canonical ve JSON-LD ilk yanıtta bulunur. | JS SEO temelleri |
| SEO-02 | Tüm navigasyon, sayfalama ve "daha fazla yükle" öğeleri gerçek `<a href>` linklerdir. JS yalnızca progressive enhancement için kullanılır. | Site yapısı, JS SEO |
| SEO-03 | URL'ler küçük harf, ASCII, tire ayraçlı ve açıklayıcı slug'lardır. Ürün URL'sinde yalnızca ID kullanılmaz. Büyük harfli istekler 301 ile küçük harfe yönlendirilir. | URL yapısı |
| SEO-04 | İçerik değiştiren durumlar için asla `#` fragment kullanılmaz. Sayfa numarası, varyant ve filtre query veya path ile verilir. | URL yapısı, pagination |
| SEO-05 | Varyantlar single-page modeldedir: `?renk=&beden=` önceden seçilebilir URL. Canonical parametresiz ürün URL'sidir. | Varyant dokümanı, URL yapısı |
| SEO-06 | Sayfalama `?page=n` ile yapılır. Her sayfa kendi canonical'ını taşır. `rel=next/prev` SEO amacıyla kullanılmaz. Var olmayan sayfa 404 döner. | Pagination, faceted |
| SEO-07 | Filtre ve sıralama parametreleri robots.txt'te disallow edilir. Filtre linklerinde `rel="nofollow"` kullanılır. Parametre sırası sabittir ve ayırıcı `&`'dir. | Faceted navigation |
| SEO-08 | Arama hacmi olan facet'ler elle seçilmiş, temiz URL'li ve indekslenen landing sayfaları olur (benzersiz başlık, H1 ve metin). | Faceted (ÇIKARIM) |
| SEO-09 | Sonuçsuz filtre kombinasyonları 404 döner. Genel hata sayfasına redirect yapılmaz. | Faceted |
| SEO-10 | Sepet, checkout, hesap, giriş, favoriler ve karşılaştırma sayfaları `noindex` olur. İç arama `/ara` robots.txt'te disallow edilir. Aynı URL'ye hem disallow hem noindex uygulanmaz. | Pagination (ÇIKARIM) |
| SEO-11 | `noindex` yalnızca sunucu HTML'inde verilir. JS ile eklenip kaldırılmaz. | JS SEO |
| SEO-12 | Geçici stok yokluğunda sayfa yayında kalır ve `availability` = `OutOfStock` (veya `BackOrder`/`PreOrder`) olur. Removals Tool kullanılmaz. | pause-online-business |
| SEO-13 | Kalıcı olarak kaldırılan ürün en yakın ürüne veya kategoriye 301 ile yönlendirilir. Alternatif yoksa 410 döner. Slug değişikliklerinde redirect tablosu tutulur. | Office hours 2022/11 |
| SEO-14 | Her PDP'de `Product` + `Offer` JSON-LD (merchant listing) bulunur: `name`, `image`, `price` > 0, `priceCurrency=TRY`, `availability`, `sku`, `brand`, `itemCondition`. | Merchant listing |
| SEO-15 | Beden ve renk varyantlı ürünlerde `ProductGroup` + `hasVariant` + `variesBy` (`size`, `color`, `material`, `pattern`, `suggestedGender`, `suggestedAge`) + `productGroupID` kullanılır. | Product variants |
| SEO-16 | Yaylarda lbs, boy ve el yönü gibi desteklenmeyen boyutlar ayrı SKU olarak tutulur. Varyant adı ve `additionalProperty` ile ifade edilir, `variesBy`'a uydurulmaz. | Product variants (ÇIKARIM) |
| SEO-17 | GTIN yalnızca gerçekse verilir. El yapımı ürünlerde uydurulmaz. `sku` ve `mpn` + `brand` kullanılır. | Merchant listing (ÇIKARIM) |
| SEO-18 | Ana sayfada `OnlineStore` JSON-LD bulunur: `name`, `url`, `logo`, `sameAs`, `contactPoint`, `address`, `vatID`/`taxID`, `hasMerchantReturnPolicy`, `hasShippingService`. | Organization |
| SEO-19 | Kargo ve iade politikasının tek kaynağı Merchant Center ayarlarıdır. Site markup'ı bununla birebir aynıdır. Farklı ürünler offer düzeyinde override edilir. | Return/shipping policy |
| SEO-20 | Tüm kategori ve ürün sayfalarında görünür breadcrumb ve `BreadcrumbList` (en az 2 öğe) bulunur. | Breadcrumb |
| SEO-21 | `AggregateRating` ve `Review` yalnızca ürünlerde, sayfada görünür yorumlarla ve doğrulanmış alıcılardan verilir. Mağaza (Organization) için kendi topladığımız yorumlara markup verilmez. | Review snippet |
| SEO-22 | Ürün görselleri crawl edilebilir. Her ürün için 1x1, 4x3 ve 16x9 oranlarında, en az 50K piksel, beyaz/nötr zeminli en az bir görsel bulunur. | Merchant listing |
| SEO-23 | Core Web Vitals hedefleri p75'te, mobil ve masaüstü ayrı: LCP ≤ 2,5 sn, INP ≤ 200 ms, CLS ≤ 0,1. CI'da Lighthouse, üretimde `web-vitals` RUM ölçümü ve Search Console CWV raporu izlenir. | web.dev/vitals |
| SEO-24 | PDP LCP görseli `fetchpriority="high"` alır ve lazy-load yapılmaz. Tüm görsel ve gömülü öğelere boyut verilir. 3D ve video yalnızca etkileşimle yüklenir. | web.dev (ÇIKARIM) |
| SEO-25 | Sitemap index; ürün (görsel uzantılı), kategori ve içerik sitemap'lerinden oluşur. `lastmod` gerçek değişiklikte güncellenir. Stok ve fiyat değişikliklerinde sitemap yeniden gönderilir. | Image sitemaps, pause-online-business |
| SEO-26 | Çok dile geçişte hreflang tek yöntemle (tercihen sitemap veya HTML link) verilir. Karşılıklı ve self-referencing olur, `x-default` içerir, tam URL kullanılır. IP tabanlı zorunlu yönlendirme yapılmaz. | Localized versions |
| SEO-27 | Merchant Center feed iki katmanlıdır. Kıyafet ve aksesuarlar tam feed'dedir. Yay ve oklar pilot ve izlenen bir segmenttir. Broadhead, keskin replika bıçak/hançer ve arbalet feed dışında tutulur. | Merchant Dangerous products (ÇIKARIM) |
| SEO-28 | Reklam ve feed metinlerinde "spor/hedef/geleneksel okçuluk" dili kullanılır. "Savaş, öldürücü, av" gibi ifadeler kullanılmaz. Görsellerde insana veya hayvana nişan alma gösterilmez. | Ads Dangerous products ("designed or promoted") (ÇIKARIM) |
| SEO-29 | Meta reklamları yalnızca kıyafet, kitap/eğitim ve (18+ hedeflemeyle) sadak, hedef, zihgir gibi aksesuarlar için kullanılır. Yay, ok ve ok ucu satış reklamı yapılmaz. | Meta weapons policy |
| SEO-30 | Okçuluk ürünleri için ana büyüme kanalı organik SEO ve içeriktir (rehberler, usta hikâyeleri, tarih). Ücretli kanallara bağımlı bir iş planı kurulmaz. Merchant Center politika bildirimleri haftalık izlenir. | Bölüm 5–6 (ÇIKARIM) |

---

## 8. Doğrulanamayan veya açık kalan noktalar

- Google'ın yay, ok ve broadhead'i Merchant Center ve Ads'te açıkça nasıl sınıfladığı. Resmî metinde adları geçmiyor. **Gerçek feed ile pilot test şart.**
- Merchant listing **organik** rich result'larının Dangerous products politikasıyla filtrelenip filtrelenmediği.
- LCP ve CLS "poor" eşikleri (4 sn ve 0,25) ile INP'nin FID'in yerini alma tarihi bu oturumda açılan sayfalarda yoktu.
- Breadcrumb'ın mobil SERP'te gösterilip gösterilmediği.
- Free listings politika sayfası (12073010) doğrudan açılmadı, arama özetiyle doğrulandı.
- Türk mevzuatı (cayma hakkı istisnaları, kesici alet ve ok ucu düzenlemeleri) doğrulanmadı.
- Faceted navigation dokümanının son güncelleme tarihi okunamadı.
