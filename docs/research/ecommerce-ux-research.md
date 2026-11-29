# E-ticaret UX Araştırması: Baymard Bulguları, WCAG 2.2 AA, Mobil ve Kıyafet UX'i

> Proje: ArcheryCommerce (geçici ad). Geleneksel Türk okçuluğu malzemeleri ve geleneksel kıyafetler satan premium, uzman bir mağaza. Mobil öncelikli. Stack: ASP.NET Core / Blazor SSR.
> Hazırlanma tarihi: 2026-11-29. Tüm kaynaklara 2026-11-29'da erişildi.

## Etiketler

- **[DOĞRULANDI]**: Belirtilen sayfa 2026-11-29'da açılarak kontrol edildi.
- **[DOĞRULANDI-ÖZET]**: Bilgi resmî sayfanın arama motoru özetinden alındı, sayfa doğrudan açılmadı.
- **[ÇIKARIM]**: Yorum, proje önerisi veya varsayım.
- **[DOĞRULANAMADI]**: Kaynak açılamadı, bilgi kapalı (Premium) içerikte veya bulunamadı.

> Önemli: Baymard'ın ayrıntılı bulgularının çoğu ücretli "Baymard Premium" içeriğinde. Bu dokümanda yalnızca halka açık sayfa ve makalelerdeki bulgular kullanıldı. Baymard'ın URL yapısı `/blog/...` ve `/research-articles/...` arasında değişmiş görünüyor. Bazı eski `/blog/` linkleri yalnızca banner döndürdü (ör. `/blog/load-more-vs-pagination-vs-infinite-scroll`). [DOĞRULANDI]

---

## 1. Sepet terk oranı ve nedenleri

Kaynak: https://baymard.com/lists/cart-abandonment-rate (erişim: 2026-11-29; sayfa güncelleme tarihi 28 Ekim 2026)

- **Ortalama belgelenmiş sepet terk oranı: %70,22.** 2006–2025 arasında yayımlanmış 50 çalışmanın ağırlıksız ortalaması. Aralık %55–%84. [DOĞRULANDI]
- Baymard'ın checkout araştırma sayfası %70,19 değerini veriyor. Bu, iki sayfa arasında güncelleme farkı olduğunu gösteriyor. Güncel liste sayfasındaki %70,22 esas alınmalı. [DOĞRULANDI] — https://baymard.com/research/checkout-usability

**Checkout sırasında terk nedenleri (ABD; "sadece bakıyordum" diyen %42 hariç):** [DOĞRULANDI]

| Neden | Oran |
|---|---|
| Ek maliyetler çok yüksek (kargo, vergi, ücretler) | %40 |
| Teslimat çok yavaş | %20 |
| Siteye kredi kartı bilgisi konusunda güvenmeme | %19 |
| Site hesap oluşturmayı zorunlu tuttu | %18 |
| Checkout çok uzun veya karmaşık | %17 |
| Site hataları veya çökmeler | %17 |
| İade politikası tatmin edici değil | %13 |
| Toplam maliyeti önceden göremedi veya hesaplayamadı | %12 |
| Kredi kartı reddedildi | %10 |
| Yeterli ödeme yöntemi yok | %9 |

- Çözülebilir checkout kullanılabilirlik sorunları giderilirse ortalama büyük bir e-ticaret sitesinde dönüşüm **%35,26** artabilir. [DOĞRULANDI]
- Ortalama ABD checkout'u varsayılan olarak 23,48 form öğesi (14,88 form alanı) gösteriyor. İdeal checkout 12–14 form öğesi (7–8 form alanı). [DOĞRULANDI]
- Not: Veriler ABD ve AB kullanıcılarından. Türkiye'ye özgü değil. Türk kullanıcılarının taksit, kapıda ödeme veya havale beklentileri bu verilerde yok. [ÇIKARIM]

---

## 2. Ana sayfa ve kategori navigasyonu

Kaynak: https://baymard.com/research/homepage-and-category-usability (erişim: 2026-11-29)

- Ortalama üst düzey ABD/AB sitesi Homepage & Category Navigation UX'te "poor" seviyede. Sitelerin %76'sı "mediocre" veya daha kötü. [DOĞRULANDI] Aynı sayfadaki bir makale başlığı %64 diyor. Sayfa iki sayı arasındaki farkı açıklamıyor. [DOĞRULANDI: tutarsızlık]
- Ana navigasyon, kategori taksonomisi ve ara kategori sayfaları en çok iyileştirme gereken alanlar. [DOĞRULANDI]

Kaynak: https://baymard.com/blog/ecommerce-ux-best-practices (35 Data-Driven Ecommerce Best Practices; güncelleme 11 Haziran 2026; erişim: 2026-11-29)

- #237: Ana sayfada geniş bir ürün tipi yelpazesi gösterin. Ürün tiplerinin en az %40'ını hedefleyin. [DOĞRULANDI]
- #241: Arama alanını ana sayfada belirgin yapın. [DOĞRULANDI]
- #261: Kategori ve alt kategorileri yönetilebilir parçalara bölün. Yaklaşık 10 kategoride alt bölümlere ayırın. En derin seviyede en az 10 ürün hedefleyin. [DOĞRULANDI]
- #263: Gereksiz veya örtüşen kategorilerden kaçının. #266: Sığ üst kategorilerden kaçının. [DOĞRULANDI]
- #268: İlgili kategorilerde "Aksesuarlar" alt kategorisi bulunsun. [DOĞRULANDI]
- #1666: "Çok satanlar" kategorisini değerlendirin. [DOĞRULANDI]
- #957: Mobil ana sayfada otomatik dönen carousel'den kaçının. Mobil site ve uygulamaların %52'sinde var. [DOĞRULANDI]
- #239: Ülke ve dil seçimini dikkatli uygulayın (uluslararası faz için). [DOĞRULANDI]
- Proje taksonomisi önerisi: Okçuluk (Yaylar, Oklar, Ok Uçları, Sadak & Kemend, Zihgir & Siper, Hedefler, Aksesuarlar & Bakım) ve Kıyafet (Kaftan, Şalvar, Börk & Başlık, Çizme, Kuşak & Aksesuar). Kategorilerde "Yeni başlayanlar için" ve "Ustalara göre" ara sayfaları olsun. [ÇIKARIM]

---

## 3. Ürün listeleme sayfası (PLP): filtre, sıralama, ürün kartı, yükleme

Kaynak: https://baymard.com/research/ecommerce-product-lists (erişim: 2026-11-29)

- Ürün listesi kullanılabilirliği vasat olan sitelerde terk oranı "67-90%", hafif optimize edilmiş sitelerde aynı aramalarda "17-33%". [DOĞRULANDI]
- Sitelerin %36'sında kullanıcının ürün bulmasına "downright harmful" düzeyde sorunlar var. [DOĞRULANDI]

Kaynak: https://baymard.com/blog/ecommerce-ux-best-practices (erişim: 2026-11-29)

- #531: Listedeki toplam ürün sayısını gösterin. [DOĞRULANDI]
- #501: Endless scrolling ve pagination yerine "Load More" kullanın. [DOĞRULANDI]
- #441: Ürün kartında puan ortalaması ve puan sayısı gösterin. [DOĞRULANDI]
- #448: Ürün kartı bilgi öğeleri görsel olarak ayrışsın. [DOĞRULANDI]
- #1191: "İndirim/Fırsat" filtresi bulunsun. [DOĞRULANDI]
- #479: Filtre seçeneklerinde her zaman checkbox kullanın. [DOĞRULANDI]
- #511: Fiyat, kullanıcı puanı, en çok satan ve en yeniye göre sıralama sunun. [DOĞRULANDI]

**Load more, pagination ve infinite scroll:**

- "Load More" + lazy-loading, masaüstü ve mobil testlerde en iyi performansı gösteren yöntem. Infinite scroll zararlı olarak değerlendiriliyor. Geri tuşu desteği (`history.pushState`) olmadan listedeki yeri kaybetmek terk nedeni. [DOĞRULANDI-ÖZET] — https://baymard.com/blog/ecommerce-ux-best-practices, https://baymard.com/research-articles/return-same-place
- 2024 Product Finding güncellemesinde Baymard pagination konusunda görüşünü yumuşattı: "load more" hâlâ tercih ediliyor, ama pagination doğru uygulanırsa kabul edilebilir. [DOĞRULANDI-ÖZET] — https://baymard.com/blog/product-finding-2024-launch
- Varsayılan yüklenen ürün sayısında sitelerin %52'si hatalı (Ocak 2020 makalesi). [DOĞRULANDI-ÖZET] — https://baymard.com/blog/number-of-items-loaded-by-default
- Ürün detayından listeye dönüldüğünde kullanıcı listede aynı yere döndürülmeli. Sitelerin %13'ü bunu yapmıyor. [DOĞRULANDI-ÖZET] — https://baymard.com/research-articles/return-same-place
- **Kolon sayısı:** Mobil PLP'de 1 veya 2 kolon konusunda halka açık bir Baymard verisi bulunamadı. [DOĞRULANAMADI] Proje önerisi: Kıyafette görsel karşılaştırma için mobilde 2 kolon kullanılsın. Yaylarda yatay ve uzun ürün görseli nedeniyle 1 kolon veya geniş kart tercih edilsin. Bu kullanıcı testi ile doğrulanmalı. [ÇIKARIM]
- Google ile uyum: "Load more" gerçek bir `<a href="?page=2">` olsun (bkz. google-requirements.md SEO-02/06). [ÇIKARIM]

---

## 4. Ürün detay sayfası (PDP)

Kaynak: https://baymard.com/research/product-page (erişim: 2026-11-29)

- 344 sitenin yalnızca %49'u "decent" veya "good" product page UX performansına sahip. [DOĞRULANDI]
- Testlerde 1.300'den fazla PDP kullanılabilirlik sorunu bulundu. [DOĞRULANDI]
- Ana bölümlerde yatay tab kullanmaktan kaçının. Sitelerin %29'u bunu yapmıyor (makale başlığı). [DOĞRULANDI]

Kaynak: https://baymard.com/research-articles/current-state-ecommerce-product-page-ux (Product Page UX 2026; güncelleme 18 Mart 2026; erişim: 2026-11-29)

| Uygulama | Yapmayan site oranı |
|---|---|
| Beden seçiminde dropdown değil görünür butonlar kullanma | %57 |
| "In scale" (ölçek referanslı) görsel | %37 |
| Kıyafet, aksesuar ve kozmetikte insan modelli görsel | %23 |
| Misafirin üye olmadan ürün kaydedebilmesi | %89 |
| Satın alma alanının yanında kargo dahil en düşük toplam maliyet | %67 |
| PDP'de iade politikasına link veya özet | %44 |
| PDP'de hediye seçenekleri bilgisi | %78 |
| Olumsuz yorumlara (ayrı stilde) yanıt verme | %89 |
| Yorum görselleri arasında gezinme | %63 |

[DOĞRULANDI]

- Kullanıcıların %42'si ürün boyutunu görsellerden anlamaya çalışıyor. Kullanıcıların %60'ı iade politikasını PDP'de arıyor (1.032 katılımcı). Katılımcıların %15'i tatmin edici olmayan iade politikası yüzünden siparişi terk etmiş (1.026 katılımcı). [DOĞRULANDI]
- #740: Her ürün için en az 3–5 görsel. #759: Çok satan, karmaşık veya pahalı ürünlerde video. #751: Dikey açılır bölümleri (accordion) değerlendirin. #791: Birincil "Sepete Ekle" butonu belirgin ve benzersiz olsun. #1501: İade politikası kolay okunur olsun. [DOĞRULANDI] — https://baymard.com/blog/ecommerce-ux-best-practices
- "In scale" görsel makalesi: Standart "cut out" görsel dışında ürünü değerlendirmeye önemli ölçüde yardım eden 6 görsel tipi var. [DOĞRULANDI-ÖZET] — https://baymard.com/research-articles/in-scale-product-images
- Ek görseller için thumbnail kullanın (makale 10 Kasım 2026'da güncellenmiş). Gizlenen thumbnail'ler işaretlensin. [DOĞRULANDI: başlık] — https://baymard.com/research/product-page, https://baymard.com/blog/truncating-product-gallery-thumbnails
- Proje uyarlaması [ÇIKARIM]:
  - **Yay:** Tam boy (kurulu ve kurulmamış), insan elinde ölçek görseli, kabza ve kulak (siyah) yakın çekimi, malzeme (boynuz, ağaç, sinir) detayı, çekiş videosu. Teknik tablo: çekiş gücü (lbs @ inç), toplam boy, kiriş boyu, ağırlık, el yönü, malzeme, usta.
  - **Ok:** Spine ve uzunluk seçimi için "ok seçim yardımcısı" (çekiş uzunluğu ve yay lbs'ine göre).
  - **Zihgir:** Başparmak ölçü rehberi (Bölüm 9 ile aynı mantık).
  - **Kıyafet:** Modelli görsel, model ölçüleri ve giydiği beden, kumaş yakın çekimi.
  - Teslimat ve kargo bilgisi ATC'nin yanında olsun: "Tahmini teslim: 3–5 iş günü, X TL üzeri kargo ücretsiz". El yapımı ve sipariş üzerine üretilen ürünlerde üretim süresi ayrıca gösterilsin.

---

## 5. Site içi arama

Kaynak: https://baymard.com/research/ecommerce-search (erişim: 2026-11-29)

- Halka açık sayfa autocomplete ve sıfır sonuç sayfaları için yüzde vermiyor. Yalnızca kılavuz ve örnek sayıları var (ör. 479 "no results" sayfası örneği). [DOĞRULANDI]
- "8 Search Query Types" makalesi: sitelerin %56'sında sorun var (makale başlığı, 29 Nisan 2026). [DOĞRULANDI]
- Baymard mobil benchmark'ına göre en zayıf alanlardan biri Search Autocomplete. [DOĞRULANDI] — https://baymard.com/research/mcommerce-usability

Kaynak: https://baymard.com/blog/ecommerce-ux-best-practices (erişim: 2026-11-29)

- #333: Tam eşleşme varsa ürünü sonuçların en üstüne koyun. #334: "Ürün tipi" aramalarında ilgili ürünleri gösterin. #340: "Özellik" aramalarını destekleyin. #344: Kısaltma, sembol ve argo aramalarını destekleyin. #338: "Semptom" aramalarını destekleyin. [DOĞRULANDI]
- Proje uyarlaması: Türkçe karakter toleransı (`yay`/`yayı`, `zihgir`/`zihgîr`/`zıhgir`/`thumb ring`), eş anlamlılar sözlüğü (`sadak` = `okluk` = `tirkeş`; `kemend` = `yay kılıfı` = `kuburluk`) ve PostgreSQL'de `unaccent` + `pg_trgm` ile yazım hatası toleransı. Sıfır sonuçta öneri, kategori linkleri ve iletişim yardımı gösterilsin. [ÇIKARIM: eş anlamlıların doğruluğu alan uzmanıyla teyit edilmeli]

---

## 6. Sepet ve checkout

Kaynaklar: https://baymard.com/research/checkout-usability, https://baymard.com/blog/checkout-flow-average-form-fields (erişim: 2026-11-29)

- Sitelerin %65'i checkout'ta "mediocre" veya daha kötü. Ortalama sitede 32 checkout iyileştirmesi yapılabilir. [DOĞRULANDI]
- Sitelerin %39'u telefon alanının neden zorunlu olduğunu açıklamıyor (makale başlığı). [DOĞRULANDI]
- Ortalama form alanı sayısı 2024'te 11,3 (2019: 12,7). Ortalama adım sayısı 5,1. Çoğu site için 8 form alanı yeterli. [DOĞRULANDI]
- **Tek "Ad Soyad" alanı kullanın.** Sitelerin %89'u ayrı alan kullanıyor. Test katılımcılarının %42'si en az bir kez tam adını ilk alana yazmış. [DOĞRULANDI]
- "Adres satırı 2"yi bir linkin arkasına gizleyin. Sitelerin %75'i varsayılan olarak gösteriyor. [DOĞRULANDI]
- Kupon alanını bir linkin arkasına gizleyin. Sitelerin %35'i varsayılan olarak gösteriyor. [DOĞRULANDI]
- Fatura adresi varsayılan olarak teslimat adresiyle aynı olsun. [DOĞRULANDI]
- Hesap oluşturmayı onay adımına erteleyin. [DOĞRULANDI] Bu konudaki oran kaynağa göre değişiyor: Makale %84 diyor, daha yeni "delayed account creation" makalesi %42 diyor. [DOĞRULANDI-ÖZET: tutarsızlık] — https://baymard.com/research-articles/delayed-account-creation
- "Misafir olarak devam et" en belirgin seçenek olsun. Sitelerin %47'si bunu yapmıyor (makale başlığı, Ocak 2023). [DOĞRULANDI-ÖZET]
- Inline validation: "Usability Testing of Inline Form Validation: 31% Don't Have It, 4% Get It Wrong". Doğrulama kullanıcı alanı bitirdikten sonra yapılsın, yazarken değil. Uyarlanabilir hata mesajları (%98 yapmıyor). Kart alanlarında hata sonrası verileri koruma (%34 yapmıyor). [DOĞRULANDI-ÖZET] — https://baymard.com/research-articles/collections/cart-and-checkout

**Google / web.dev form önerileri** — https://web.dev/articles/payment-and-address-form-best-practices (erişim: 2026-11-29)

- `<form>`, `<label>` ve `<button>` kullanın. Uygun `autocomplete` değerlerini verin. `name` ve `id` sabit olsun. [DOĞRULANDI]
- Doğru `type` seçin (`email`, `tel`). Kart numarasında `type="number"` değil `inputmode="numeric"` kullanın. [DOĞRULANDI]
- Her alana görünür etiket verin: "Don't use placeholders on their own instead of labels." [DOĞRULANDI]
- Tek isim alanı kullanın. Gereksiz veri istemeyin. Esnek adres alanları kullanın. [DOĞRULANDI]
- Kart numarası tek alanda olsun. Kart tipi seçici koymayın, kart tipi numaradan anlaşılır. [DOĞRULANDI]
- Inline doğrulama yapın, hataları açıkça anlatın, sunucuda da doğrulayın. [DOĞRULANDI]
- Misafir checkout varsayılan olsun, hesap satın alma sonrası önerilsin. Checkout'ta navigasyon ve promosyonlar kaldırılsın. Çift siparişi önlemek için gönder butonu tek tıklamadan sonra devre dışı bırakılsın. [DOĞRULANDI]
- Türkiye adres formu: İl → İlçe → Mahalle hiyerarşisi, açık adres textarea, posta kodu opsiyonel ve otomatik. TCKN yalnızca fatura için gerçekten gerekliyse ve nedeni açıklanarak istensin. Kurumsal fatura (vergi no/daire) bir linkin arkasında olsun. [ÇIKARIM: Türk e-fatura/e-arşiv gereklilikleri bu oturumda doğrulanmadı]

---

## 7. Mobil UX

Kaynak: https://baymard.com/research/mcommerce-usability (erişim: 2026-11-29)

- Mobil trafik birçok e-ticaret sitesinde "often constitutes 50%". [DOĞRULANDI]
- 138 mobil sitenin %0'ı genel "good" puanı almış, %62'si "mediocre" veya daha kötü. [DOĞRULANDI]
- En zayıf alanlar: Main Navigation, Search Autocomplete, Mobile Forms, Mobile Sitewide Features & Elements. [DOĞRULANDI]
- Bazı mobil siteler masaüstünün "less than half as many visitors" kadarını dönüştürüyor. [DOĞRULANDI]
- Mobilde sticky chat öğelerine dikkat edin, içeriği sıkça kapatıyorlar (#940). [DOĞRULANDI] — https://baymard.com/blog/ecommerce-ux-best-practices
- **Sticky Add-to-Cart:** Halka açık Baymard sayfalarında istatistik bulunamadı. [DOĞRULANAMADI] Proje önerisi: Mobil PDP'de, ana ATC ekrandan çıktığında alttan sabit bir ATC barı gösterilsin (fiyat + varyant özeti + buton). WCAG 2.4.11 nedeniyle sabit bar odaklanılan öğeyi tamamen örtmemeli (`scroll-padding-bottom`). [ÇIKARIM]
- **Dokunma hedefleri:** WCAG 2.5.8 en az 24×24 CSS piksel istiyor (Bölüm 8). Proje hedefi birincil kontroller için 44–48 px. Bu WCAG AA şartı değil, iç standart. [ÇIKARIM]
- **Filtre drawer'ı:** Baymard'ın "Mobile Filtering & Sorting" raporu Premium (13 kılavuz). [DOĞRULANDI: kapsam] Proje önerisi: Tam ekran filtre drawer'ı olsun. Uygulanan filtreler drawer dışında "chip" olarak görünsün. "X ürünü göster" butonu canlı sonuç sayısını göstersin. Sıralama ayrı bir buton olsun. [ÇIKARIM]

---

## 8. WCAG 2.2 AA

Kaynaklar: https://www.w3.org/TR/WCAG22/ ve https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ (erişim: 2026-11-29). TR spesifikasyon sayfası doğrudan açılmadı. Yeni kriter bilgisi W3C WAI "What's New in WCAG 2.2" sayfasından doğrulandı.

### 8.1 WCAG 2.2'de gelen yeni kriterler ve e-ticaret karşılıkları

| SC | Seviye | Özet [DOĞRULANDI] | E-ticaret karşılığı [ÇIKARIM] |
|---|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | Odaklanılan öğe, yazar içeriği (sticky banner vb.) tarafından tamamen gizlenmemeli | Sticky header, sticky ATC barı, çerez banner'ı ve canlı destek balonu klavye odağını örtmesin. `scroll-padding-top/bottom` kullanılsın |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | Odak tamamen görünür | Hedef değil, iyi uygulama |
| 2.4.13 Focus Appearance | AAA | Odak göstergesi yeterli boyut ve kontrastta | Hedef değil, belirgin `:focus-visible` stili yine de uygulanır |
| 2.5.7 Dragging Movements | AA | Sürükleme gerektiren her işlem için tek işaretçi alternatifi | Fiyat aralığı slider'ına min/max input veya +/- butonları. Galeri swipe'ına ok butonları. 3D döndürmeye butonlar. Sepette sürükle-bırak olmasın |
| 2.5.8 Target Size (Minimum) | AA | Hedefler en az 24×24 CSS px veya istisnalar (boşluk, eşdeğer kontrol, satır içi, user-agent, zorunlu) | Beden ve renk swatch'ları, adet +/-, filtre checkbox'ları, galeri noktaları, kapatma (×) ikonları |
| 3.2.6 Consistent Help | A | Tekrarlanan yardım mekanizmaları sayfalarda aynı göreli sırada | WhatsApp/telefon/iletişim/SSS linkleri header ve footer'da her sayfada aynı yerde. Checkout'ta da aynı yerde |
| 3.3.7 Redundant Entry | A | Süreçte daha önce girilen bilgi otomatik doldurulmalı veya seçilebilir olmalı | "Fatura adresi teslimat adresiyle aynı" varsayılan. Kayıtlı adres seçimi. Hata sonrası alanlar korunur |
| 3.3.8 Accessible Authentication (Minimum) | AA | Giriş adımı bilişsel test (ezber, transkripsiyon) gerektirmemeli, alternatif sunulmalı | Şifre alanında yapıştırma ve password manager desteği (`autocomplete="current-password"`), e-posta magic link / passkey seçeneği. Görsel bulmaca CAPTCHA zorunlu olmasın. OTP alanında `autocomplete="one-time-code"` |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | Nesne tanıma bulmacaları da yasak | Hedef değil |

- 4.1.1 Parsing WCAG 2.2'de "obsolete" olduğu için kaldırıldı. [DOĞRULANDI]

### 8.2 E-ticaret için özellikle önemli diğer (2.0/2.1 kökenli) AA kriterleri

Bu kriter numara ve adları WCAG 2.x'ten bilinen kriterler. Bu oturumda WCAG22 spesifikasyonu doğrudan açılıp tek tek kontrol edilmedi. [ÇIKARIM: kriter numaraları bilinen spesifikasyondan, metinleri doğrulanmadı]

- 1.1.1 Non-text Content (A): Ürün görsellerinde anlamlı `alt`. Dekoratif desenlerde `alt=""`.
- 1.3.1 Info and Relationships (A): Form etiketleri, beden tablosunda `<th scope>`.
- 1.3.5 Identify Input Purpose (AA): Checkout alanlarında `autocomplete`.
- 1.4.3 Contrast (Minimum) (AA): Metinde 4.5:1. Premium "altın üstüne krem" paletlerine dikkat edin.
- 1.4.4 Resize Text / 1.4.10 Reflow (AA): 320 px genişlikte yatay kaydırma olmamalı (tablolar hariç).
- 1.4.11 Non-text Contrast (AA): Swatch kenarları, form alanı kenarları ve odak göstergesi için 3:1.
- 2.1.1 Keyboard (A): Galeri, varyant seçici, mini sepet ve drawer'lar klavyeyle kullanılabilmeli. Focus trap doğru olmalı.
- 2.2.2 Pause, Stop, Hide (A): Otomatik carousel'lerde durdurma (Baymard de otomatik carousel'den kaçınmayı öneriyor).
- 2.4.3 Focus Order, 2.4.7 Focus Visible (AA).
- 3.3.1 Error Identification, 3.3.3 Error Suggestion (AA), 3.3.4 Error Prevention (Legal, Financial, Data) (AA): Sipariş öncesi özet ve onay.
- 4.1.2 Name, Role, Value (A) ve 4.1.3 Status Messages (AA): "Sepete eklendi" mesajı `role="status"` / `aria-live` ile duyurulsun.

### 8.3 3D görüntüleyici için erişilebilir alternatif [ÇIKARIM]

- 3D model (ör. yay veya zihgir) bir **ek** olmalı, tek bilgi kaynağı olmamalı. Aynı açılar statik görsellerle (önden, yandan, kurulu, kurulmamış, detay) ve metin açıklamasıyla da verilmeli (1.1.1).
- Döndürme ve zoom yalnızca sürüklemeye bağlı olmamalı. "Sola döndür / sağa döndür / yakınlaştır / sıfırla" butonları olmalı (2.5.7, 2.1.1).
- Görüntüleyici klavyeyle odaklanabilmeli ve anlamlı bir erişilebilir ada sahip olmalı (4.1.2). Otomatik dönen animasyon durdurulabilmeli (2.2.2) ve `prefers-reduced-motion`'a saygı gösterilmeli.
- Performans: Kullanıcı "3D görüntüle" butonuna basana kadar yüklenmemeli (LCP ve INP için; bkz. google-requirements.md SEO-24).
- Örnek bileşen olarak `<model-viewer>` kullanılabilir. Bu oturumda erişilebilirlik özellikleri doğrulanmadı. [DOĞRULANAMADI]

---

## 9. Kıyafet satışına özgü UX

Kaynaklar: https://baymard.com/research-articles/apparel-size-information, https://baymard.com/research-articles/apparel-5-best-practices, https://baymard.com/research-articles/human-model, https://baymard.com/blog/apparel-ecommerce-ux-research-launch (erişim: 2026-11-29; arama motoru özetleri)

- Apparel benchmark'ına göre masaüstü giyim sitelerinin %83'ü, mobil sitelerin %87'si yeterli beden bilgisi sağlamıyor. [DOĞRULANDI-ÖZET]
- Giyim sitelerinin %90'ı kullanıcının ürünün görünüşünü, bedenini veya kalıbını doğru değerlendirmesine izin vermiyor. %21'inde modelli görsel yok. [DOĞRULANDI-ÖZET]
- Test sitelerinin %58'inde beden tablolarında kritik ölçüler eksik. [DOĞRULANDI-ÖZET]
- Beden konusunda 10 iyi uygulama [DOĞRULANDI-ÖZET]:
  - Geleneksel (S/M/L) ve sayısal beden bilgisi verin.
  - Ölçüleri hem inç hem cm olarak verin.
  - Uluslararası beden dönüşümü sunun.
  - Doğru ölçü alma ipuçları verin.
  - Beden bilgisini ürün tipine uygun yapın.
  - Beden rehberi linkini beden seçicinin hemen yanına koyun. Uzakta olursa birçok kullanıcı görmüyor.
  - Model ölçülerini ve modelin giydiği bedeni görselin yanında gösterin.
- Beden seçiminde dropdown değil görünür butonlar kullanın. Sitelerin %57'si yapmıyor. [DOĞRULANDI] — Product Page UX 2026
- En az bir "unstyled" modelli görsel kullanın. Farklı beden ve vücut tiplerinde modeller artı değer. [DOĞRULANDI-ÖZET]
- İade: Kullanıcıların %60'ı iade politikasını PDP'de arıyor. %13'ü tatmin edici olmayan iade politikası nedeniyle checkout'ta terk ediyor (sepet terk listesi). [DOĞRULANDI]
- Geleneksel kıyafete özel öneriler [ÇIKARIM]:
  - Kaftan bol kesimli olduğundan "giysi ölçüsü" (garment measurement: boy, göğüs genişliği, kol boyu, etek genişliği) ile "vücut ölçüsü" ayrı tablolarda verilsin. Şalvarda bel (lastik/uçkur aralığı), ağ ve paça ölçüleri verilsin. Börkte baş çevresi ölçü rehberi olsun. Çizmede ayak uzunluğu (cm), baldır çevresi ve EU/UK/US dönüşümü verilsin.
  - "Ölçüme göre bedenim" yardımcısı (boy, kilo, göğüs çevresi → önerilen beden) olsun. Basit kural tabanlı olabilir.
  - Kişiye özel dikim seçeneği sunulursa: ölçü formu, ölçü videoları, iade istisnasının açıkça belirtilmesi (hukuki teyit gerekli, bkz. google-requirements.md 2.5).
  - Kumaş, bakım talimatı, el işi nakış gibi "kusur değil karakter" niteliğindeki farklar önceden açıklansın. Bu iade oranını azaltır.
  - Okçuluk kıyafetinde fonksiyonel bilgi verilsin: kol hareket serbestliği, okçu kolluğu uyumu, sadak kuşağıyla uyum.

---

## 10. Google'ın retail ve mobil UX önerileri

- web.dev "Payment and address form best practices" resmî ve güncel bir Google kaynağı. Bölüm 6'da özetlendi. [DOĞRULANDI] — https://web.dev/articles/payment-and-address-form-best-practices
- Core Web Vitals hedefleri UX'in performans boyutudur. Bkz. google-requirements.md Bölüm 3. [DOĞRULANDI] — https://web.dev/articles/vitals
- Think with Google'ın retail/mobil UX içerikleri bu oturumda açılmadı ve doğrulanmadı. Güncel ve resmî bir "retail UX playbook" bulunamadı. [DOĞRULANAMADI]

---

## 11. Numaralı tasarım ve UX kuralları (UX-01 … UX-40)

| ID | Kural | Kaynak |
|---|---|---|
| UX-01 | Kargo ücreti, vergi ve ek maliyetler PDP'de ATC yanında ve sepette en başta gösterilir. Checkout'ta sürpriz maliyet çıkmaz. | Baymard cart-abandonment (%40, %12); Product Page UX 2026 (%67) |
| UX-02 | Misafir checkout varsayılan ve en belirgin seçenektir. Hesap oluşturma sipariş onay sayfasında tek tıkla önerilir. | Baymard delayed-account-creation, cart-abandonment (%18); web.dev forms |
| UX-03 | Checkout varsayılan olarak en fazla yaklaşık 8 form alanı gösterir. İsteğe bağlı alanlar linklerin arkasındadır. | Baymard checkout-flow-average-form-fields; cart-abandonment (7–8 alan) |
| UX-04 | Tek "Ad Soyad" alanı kullanılır. | Baymard form fields (%89/%42); web.dev |
| UX-05 | "Adres satırı 2", kupon kodu ve kurumsal fatura alanları link arkasında gizlenir. | Baymard form fields (%75, %35) |
| UX-06 | Fatura adresi varsayılan olarak teslimat adresiyle aynıdır. Kayıtlı adresler seçilebilir. | Baymard form fields; WCAG 3.3.7 |
| UX-07 | Inline validation alanı bitirdikten sonra (blur) yapılır. Hata mesajı uyarlanabilir ve açıklayıcıdır. Hata sonrası girilen veriler (kart dahil) korunur. | Baymard inline validation (%31), adaptive errors (%98), CC retention (%34); web.dev |
| UX-08 | Tüm form alanlarında görünür `<label>`, doğru `type`/`inputmode` ve `autocomplete` kullanılır. Placeholder etiket yerine geçmez. | web.dev forms; WCAG 1.3.5 |
| UX-09 | Telefon gibi zorunlu ama nedeni açık olmayan alanlarda neden istendiği yazılır. | Baymard (%39 açıklamıyor) |
| UX-10 | Checkout'ta ana navigasyon ve promosyonlar gizlenir. Adımlar ve ilerleme açıkça gösterilir. Gönder butonu çift tıklamaya karşı korunur. | web.dev forms |
| UX-11 | Güven sinyalleri (güvenli ödeme, iade süresi, iletişim) ödeme alanının yanında gösterilir. | Baymard cart-abandonment (%19 güvensizlik) (ÇIKARIM) |
| UX-12 | Türkiye'de yaygın ödeme yöntemleri (kart, taksit seçenekleri, gerekiyorsa havale/EFT) sunulur. Taksit tablosu PDP'de görünür. | Baymard (%9 yeterli ödeme yöntemi yok) (ÇIKARIM: Türkiye tercihleri doğrulanmadı) |
| UX-13 | İade politikası PDP'de özetlenir ve linklenir (süre, ücret, istisnalar). Footer ve checkout'ta da linklenir. | Product Page UX 2026 (%44, %60); cart-abandonment (%13) |
| UX-14 | Ana sayfa ürün tiplerinin en az %40'ını temsil eder. Arama alanı belirgindir. Otomatik dönen carousel kullanılmaz. | Baymard #237, #241, #957 |
| UX-15 | Kategori taksonomisi yaklaşık 10'dan fazla öğede alt bölümlere ayrılır. En derin seviyede yaklaşık 10+ ürün olur. Örtüşen kategori olmaz. Her ana kategoride "Aksesuarlar" ve "Çok satanlar" bulunur. | Baymard #261, #263, #266, #268, #1666 |
| UX-16 | PLP toplam ürün sayısını gösterir. | Baymard #531 |
| UX-17 | PLP'de "Daha fazla yükle" + lazy-load kullanılır. Infinite scroll kullanılmaz. Buton crawl edilebilir `<a href>` olur. URL `pushState` ile güncellenir. | Baymard #501, 2024 update; Google pagination |
| UX-18 | PDP'den geri dönüldüğünde kullanıcı listede aynı konuma döner. | Baymard return-same-place (%13) |
| UX-19 | Filtre seçenekleri checkbox'tır. Uygulanan filtreler chip olarak gösterilir. "İndirimli" filtresi bulunur. | Baymard #479, #1191 |
| UX-20 | Sıralama: Önerilen, Fiyat (artan/azalan), Puan, Çok satan, En yeni. | Baymard #511 |
| UX-21 | Ürün kartında puan ortalaması ve puan sayısı, fiyat, stok veya üretim süresi bilgisi bulunur. Bilgi öğeleri görsel olarak ayrışır. | Baymard #441, #448 |
| UX-22 | Mobil filtre tam ekran drawer'dır. Canlı sonuç sayısı ve "X ürünü göster" butonu bulunur. Sıralama ayrı kontroldür. | Baymard mobile (Premium kapsam) (ÇIKARIM) |
| UX-23 | Her ürün için en az 3–5 görsel bulunur. Bunlar arasında en az bir "in scale" görsel (insan elinde veya yanında) yer alır. Ek görseller thumbnail ile işaretlenir. | Baymard #740, in-scale (%37, %42) |
| UX-24 | Kıyafette en az bir modelli görsel, model ölçüleri ve giydiği beden gösterilir. | Baymard human-model (%23), apparel sizing #10 |
| UX-25 | Yay ve çok satan veya pahalı ürünlerde video (çekiş, kurulum) bulunur. | Baymard #759 |
| UX-26 | Beden ve varyant seçimi dropdown değil görünür butonlarla yapılır. Stokta olmayan varyant işaretlenir ama seçilebilir ve "gelince haber ver" sunulur. | Product Page UX 2026 (%57) (ÇIKARIM: stok uyarısı) |
| UX-27 | Beden rehberi linki beden seçicinin hemen yanındadır. Rehber cm ve inç, giysi ve vücut ölçüleri, uluslararası dönüşüm ve ölçü alma talimatı içerir. | Baymard apparel-size-information (%83/%87, %58) |
| UX-28 | Yay, ok ve zihgir için ürün tipine özgü seçim rehberleri (çekiş uzunluğu, lbs, spine, başparmak ölçüsü) bulunur. Teknik özellikler tab'da değil accordion veya tabloda görünür. | Baymard #751, yatay tab %29; apparel "product type" (ÇIKARIM: okçuluk uyarlaması) |
| UX-29 | Birincil "Sepete Ekle" butonu belirgin ve benzersizdir. Mobilde ana buton ekrandan çıkınca sticky ATC barı gösterilir. Bu bar odağı örtmez. | Baymard #791; WCAG 2.4.11 (ÇIKARIM: sticky) |
| UX-30 | Tahmini teslim tarihi ve üretim süresi (el yapımı ürünlerde) ATC yanında gösterilir. | Baymard cart-abandonment (%20 yavaş teslimat); Product Page UX 2026 (ÇIKARIM) |
| UX-31 | Misafir kullanıcı üye olmadan favorilere ekleyebilir. | Product Page UX 2026 (%89) |
| UX-32 | Yorumlar yalnızca doğrulanmış alıcılardan alınır. Fotoğraflı yorumlar arasında gezinilebilir. Olumsuz yorumlara görsel olarak ayrışan mağaza yanıtı verilir. | Product Page UX 2026 (%63, %89); Google review snippet |
| UX-33 | Arama tam eşleşmeyi en üste koyar. Ürün tipi, özellik ve kısaltma aramalarını, Türkçe karakter toleransını ve eş anlamlıları destekler. Sıfır sonuçta öneri, kategori ve yardım linki gösterilir. | Baymard #333, #334, #340, #344 (ÇIKARIM: Türkçe) |
| UX-34 | Mobilde autocomplete ürün, kategori ve öneri gösterir. Klavye ve dokunmayla kullanılabilir, ekran okuyucuya sonuç sayısını duyurur. | Baymard mobile (autocomplete zayıf alan); WCAG 4.1.3 (ÇIKARIM) |
| UX-35 | Tüm etkileşimli hedefler en az 24×24 CSS px'dir (WCAG 2.5.8). Birincil mobil kontroller için iç hedef 44 px'dir. | WCAG 2.2 SC 2.5.8 (ÇIKARIM: 44 px iç standart) |
| UX-36 | Sürükleme gerektiren her kontrolün (fiyat slider'ı, galeri, 3D) buton veya input alternatifi vardır. | WCAG 2.2 SC 2.5.7 |
| UX-37 | Sticky header, sticky ATC, çerez banner'ı ve chat balonu klavye odağını örtmez. Otomatik açılan canlı sohbet olmaz. | WCAG 2.2 SC 2.4.11; Baymard #940 |
| UX-38 | Yardım ve iletişim linkleri tüm sayfalarda (checkout dahil) aynı göreli konumdadır. Footer'da SSS linki bulunur. | WCAG 2.2 SC 3.2.6; Baymard #1705 |
| UX-39 | Giriş ve kayıtta yapıştırma ve password manager desteklenir. Magic link veya passkey alternatifi sunulur. Bilişsel bulmaca CAPTCHA zorunlu olmaz. | WCAG 2.2 SC 3.3.8 |
| UX-40 | 3D görüntüleyici yalnızca ektir. Eşdeğer statik görseller ve metin, buton kontrolleri, klavye erişimi ve `prefers-reduced-motion` desteği bulunur. Yalnızca talep üzerine yüklenir. | WCAG 1.1.1, 2.1.1, 2.5.7, 2.2.2 (ÇIKARIM); web.dev vitals |

---

## 12. Doğrulanamayan veya açık kalan noktalar

- Baymard'ın sticky ATC, mobil PLP kolon sayısı, autocomplete ve sıfır sonuç sayfalarıyla ilgili sayısal bulguları Premium içerikte. Halka açık kaynakta bulunamadı.
- Bazı Baymard makaleleri (inline validation, guest checkout, apparel sizing, return-same-place) yalnızca arama özetiyle doğrulandı.
- Baymard sayfaları arasında tutarsız rakamlar var: terk oranı %70,22 / %70,19; ana sayfa "mediocre veya kötü" %76 / %64; hesap oluşturmayı erteleme %84 / %42.
- WCAG 2.2 TR spesifikasyonu doğrudan açılmadı. Yeni kriterler W3C WAI "What's New" sayfasından doğrulandı. Bölüm 8.2'deki eski kriter metinleri tek tek kontrol edilmedi.
- Think with Google içerikleri doğrulanmadı.
- Türkiye'ye özgü kullanıcı davranışı verisi (taksit, kapıda ödeme, adres formatı) bu araştırmada yok. Yerel kullanıcı testi önerilir.
