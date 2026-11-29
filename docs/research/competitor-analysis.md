# Rakip ve Referans Site Analizi (v0.1)

**Tarih:** 2026-11-29 · **Yöntem:** Claude desktop yerleşik tarayıcısı. Viewport 1440×900 (masaüstü) ve 390×844 (mobil). Değerler `getComputedStyle` ve `getBoundingClientRect` ile ölçüldü. Ham notlar: [_measurements-raw.md](_measurements-raw.md). Ekran görüntüleri: [screenshots/](screenshots/).

**Etiketler:** **[Ö]** = ölçüldü · **[G]** = ekran görüntüsünden gözlendi · **[Ç]** = ölçülmedi, genel bilgiye ve çıkarıma dayanıyor.

> **Uyarı 1:** Ölçüm Black Friday / Cyber Monday haftasına denk geldi. Hawk, Peak Design, Nike, Thomann ve Trendyol kampanya temasındaydı. Renk ve hero gözlemleri sitelerin normal kimliğini tam yansıtmayabilir.
> **Uyarı 2:** Perf değerleri tek bir yüklemeden alındı, ağ ve cihaz kontrolü yapılmadı. Yalnızca gösterge niteliğindedir; Core Web Vitals verisi değildir.
> **Uyarı 3:** Ödeme akışlarında form doldurulmadı ve sipariş verilmedi. Sepet ve checkout gözlemleri [Ç] olarak işaretlendi.

## 1. Kapsam

| Grup | Derin incelenen (ölçüm) | Ölçülemeyen / hafif tarama |
|---|---|---|
| Okçuluk | Lancaster Archery | 3Rivers (**Cloudflare bot doğrulaması**, aşılmadı), Hood Archery, White Feather [Ç] |
| Niş uzman | Hawk, Hawk Design (3D), Thomann, Decathlon TR | B&H, Sweetwater, RevZilla, REI, iFixit [Ç] |
| Premium marka | Apple (buy-mac), Nike By You, Peak Design, Leica | Bang & Olufsen, Cartier, Fjällräven, IKEA [Ç] |
| Pazar yeri | Trendyol | Amazon, Hepsiburada, Etsy, eBay, Zalando [Ç] |

Sektördeki diğer Türk ve dünya mağazaları: [archery-market.md](archery-market.md).

## 2. Ölçüm tablosu: masaüstü (1440)

| Site | Header yük. / konum | Arama | Gövde fontu | Display / H1 | Ana CTA | Radius | İçerik max-width | Kart görsel oranı |
|---|---|---|---|---|---|---|---|---|
| Hawk | 20 duyuru + 91, **fixed**, siyah [Ö] | ikon (açılır) [G] | avertape 13px [Ö] | Cabinet Grotesk 900, 96px, ls −0.96 [Ö] | Beyaz hap, 48px, 900 weight [Ö] | 999px [Ö] | 1600 [Ö] | ~3:5 dikey PNG [Ö] |
| Peak Design | 121 (32 duyuru + ~89), **sticky**, beyaz [Ö] | Header ortası 412×48, r4 [Ö] | **Geist 16px** [Ö] | Exposure 80px/400, ls −2 [Ö] | Turuncu #FC774D, 48px, BÜYÜK HARF, 700 [Ö] | **4px** [Ö] | 1024 / 1280 [Ö] | **4:5** (328×410) [Ö] |
| Leica | Şeffaf, hero üstünde [G] | ikon [G] | **Outfit 16px** (tek aile) [Ö] | 76px / **400** [Ö] | #222 hap, 48px, 20px/600 [Ö] | 24px [Ö] | 1920 (tam genişlik) [Ö] | — |
| Apple buy | 44, absolute [Ö] | ikon [G] | SF Pro 17px [Ö] | H1 48/600 [Ö] | Mavi #0071E3, 36px [Ö] | 8px; seçim kartları ~12–18 [Ö] | 980–1024 [Ö] | — |
| Nike By You | 36 yardımcı + 60 ana + promo şeridi [Ö] | Hap 124×36, #F5F5F5 bg, r24 [Ö] | Helvetica Now 16px, #111 [Ö] | H1 24/500 (görsel ağırlıklı) [Ö] | #111 hap 36px [Ö] | 30px [Ö] | 1824 / 1920 [Ö] | 3:2 (450×300) [Ö] |
| Lancaster | **176**, static [Ö] | Header'da 400×55, r0 [Ö] | Inter 16px [Ö] | — | Siyah dikdörtgen, 53–63px, 700 [Ö] | 0px [Ö] | — | **1:1** (263) [Ö] |
| Thomann | 78 kampanya + 132 [Ö] | **Ortada** 448×48 hap [Ö] | Open Sans 16px [Ö] | — | Hap 48px [Ö] | 9999px [Ö] | 1512 [Ö] | Liste görünümü 168×168 [Ö] |
| Decathlon TR | 48 duyuru + 133 [Ö] | **Ortada** 524×40 [Ö] | Decathlon VF 16px [Ö] | H2 32/600 [Ö] | Mavi #3643BA [Ö] | 0 / hap çip [Ö] | 1800 [Ö] | 1:1 [G] |
| Trendyol | 167, static [Ö] | **Ortada**, geniş [G] | Source Sans 3, 16px [Ö] | — | Turuncu çerçeveli "Sepete Ekle" [G] | 4px [Ö] | — | **2:3** (233×348) [Ö] |

### Mobil (390)

| Site | Header | Dokunma hedefi | Önemli gözlem |
|---|---|---|---|
| Hawk | 30 duyuru + 50, fixed [Ö] | İkonlar **24×24** [Ö] (WCAG 2.5.8 minimumu olan 24'ü karşılıyor, 44 önerisinin altında) | WhatsApp, chat ve yan ikon rayı içeriğin üstüne biniyor [G] |
| Peak Design | 64, sticky (duyuru scroll'da gizleniyor) [Ö] | **56×64** [Ö] | Stok yoksa dürüst bilgi: "Estimated restock: 5–7 weeks" [G]. Çerez banner'ı ekranın ~%35'ini kaplıyor [G] |
| Decathlon TR | 56 + tam genişlik arama satırı [Ö] | 48×48 [Ö] | Arama mobilde header'ın altında, her zaman görünür. Kategori çipleri görselli, yatay kayıyor [G] |
| Trendyol | Arama sonucu başlığı + yapışkan "Sırala / Filtrele / Marka" çip satırı [G] | — | 2 kolon kart, favori sağ üstte, kartta "Sepete Ekle". **"Son 30 Günün En Düşük Fiyatı"** etiketi görünüyor [G]. "Uygulamada Aç" banner'ı [G] |

## 3. 3D ve kişiselleştirme: Hawk Design (en önemli referans)

| Konu | Bulgu |
|---|---|
| Teknoloji | **Google `<model-viewer>`** web bileşeni (model-viewer.min.js **252 KB**). Three.js veya Babylon kullanılmıyor [Ö] |
| Model | Tek GLB: `futureOrj2.glb` **1,94 MB** [Ö] |
| Sayfa ağırlığı | ~**18,7 MB**, 92 kaynak [Ö] |
| Açılış | **~10 sn'lik zorunlu yükleme ekranı** ("Veriler analiz ediliyor…") [G]. Kaçınılacak bir kalıp |
| Yerleşim | Sol: model sekmeleri + renk teması ızgarası. Orta: büyük model. Sağ: bileşen butonları + logo/desen ızgarası + Sepete Ekle [G] |
| Fiyat | **Canlı ve şeffaf fiyat dökümü** (koltuk, desen, isim, bileşenler) + sabit "Toplam Fiyat" [G] |
| AR | "Evinde Görüntüle" (QR ile telefona aktarım) [G] |
| Mimari | Konfigüratör ayrı subdomain'de çalışıyor (design.), ana mağazanın performansını etkilemiyor [Ö] |

**Nike By You** [G/Ç]: Önce bir giriş sayfası (tam genişlikte görsel + "Start Customizing") gösteriliyor, ardından adım adım tasarım ekranı geliyor. Kişiselleştirme bir "deneyim" olarak ayrı bir yerde sunuluyor, standart PDP'yi karmaşıklaştırmıyor.
**Apple buy-mac** [Ö/G]: Adım başlıkları "**Model.** Choose your size." biçiminde (kalın ilk kelime + gri açıklama). Seçenekler büyük seçilebilir kartlar halinde, fiyat her kartın içinde. Tek mavi primary buton ve bol beyaz alan kullanılıyor.

## 4. Arama ve katalog bulguları

| Test | Sonuç | Ders |
|---|---|---|
| Trendyol "geleneksel yay" | 1.323+ sonuç, ilk satırda **alakasız ürünler** (el yayı, çim, kapı yayı, bal) [G] | "yay" kelimesi çok anlamlı. Alana özgü eş anlamlı ve kategori farkındalığı olan arama bir **farklılaşma alanı** |
| Trendyol "okculuk yay" (mobil) | 3.649+ sonuç, alakalı. Rakipler: KONURALP OKÇULUK "Geleneksel Lamine Yay" 16.000 TL, Navek klasik yay seti 13.185 TL [G] | Türk geleneksel yay üreticileri pazar yerinde zaten satıyor. Fiyat bandı ~13–16 bin TL (tek gözlem) |
| Lancaster "horse bow" | 1.002 sonuç, yay dışı ürünler karışık. **Ürünler / İçerik sekmeleri** var [G/Ö] | İçerik (rehber) aramaya dahil edilmeli, ancak alaka sıralaması kritik |
| Decathlon TR "okculuk" (ç olmadan) | 19 sonuç, doğru kategori [G] | Türkçe karakter toleransı (ç/c, ı/i, ş/s) zorunlu |
| Thomann "classical guitar" | 3.637 sonuç. **Aranabilir facet listeleri** (kategori ve marka içinde arama), liste görünümünde spesifikasyon maddeleri ve stok durumu, "Need help?" uzman avatarları [G] | Teknik ürünlerde liste görünümü ve kısa spesifikasyon maddeleri işe yarıyor. Uzman danışmanlığı güven veriyor |
| Lancaster 404 | "Page Not Found" + Continue Shopping + "How About These?" ürün önerileri [G] | 404 sayfası arama kutusu ve öneriler içermeli |

Lancaster filtreleri [Ö]: Category, Rebate, **Archery Style** (Olympic Recurve, Compound, Traditional, Barebow…), Featured, Free Shipping, Open Box, Pro Pick / Staff Pick. Sıralama: Featured / Price ↑↓ / Newest / Best Selling. Grid 3 kolon.
Trendyol filtreleri [Ö]: Hızlı çipler (Kargo Bedava, Hızlı Teslimat, Yüksek Puanlı…) + sol panelde Kategori ve Marka.

## 5. Ortak kalıplar (ne tekrar ediyor?)

1. **Body 16px** neredeyse standart (Hawk 13px istisna). Apple 17px kullanıyor.
2. **Tek veya iki font ailesi:** premium markalarda bir gövde fontu + bir display fontu (Peak: Geist + Exposure; Hawk: avertape + Cabinet; Leica: yalnızca Outfit). Hawk 5 aile yüklüyor (fazla).
3. **Ana CTA yüksekliği 48px** (Peak, Leica, Hawk, Thomann). Apple daha kompakt (36px). Lancaster 53–63px.
4. Radius iki kampa ayrılıyor: **keskin (0–4px)** = teknik, ekipman, ciddiyet (Peak, Lancaster, Decathlon); **hap (24–999px)** = lifestyle, spor (Nike, Leica, Hawk, Thomann).
5. **Kalabalık katalogda arama ortada** (Thomann, Decathlon, Trendyol, Peak). **Marka odaklı sitelerde arama ikon olarak** duruyor (Apple, Leica, Nike küçük hap).
6. Mobilde arama ya header'ın altında tam genişlikte (Decathlon) ya da ikon olarak (Peak) duruyor. Mobil header 50–64px.
7. Kart görsel oranı kategoriye göre değişiyor: **ekipman 1:1** (Lancaster, Decathlon), **giyim ve çanta 4:5 veya 2:3** (Peak, Trendyol).
8. PDP: masaüstünde sol galeri ~%60 (Peak'te 2×2 ızgara), sağda başlık → puan → seçenekler (segmentli butonlar, fotoğraflı renk swatch'ları) → fiyat → CTA. Aşağıda akordeonlar.
9. Çerez banner'ları mobilde içeriği büyük ölçüde kapatıyor (Peak, Decathlon). Decathlon TR'de **Reddet / Kabul Et / Ayarlar** eşit ağırlıkta (KVKK için iyi örnek).
10. Ölçülen içerik genişlikleri: 980–1024 (Apple, Peak metin), 1512–1600 (Thomann, Hawk), 1800–1920 (Decathlon, Nike, Leica tam genişlik).

## 6. Hatalar (yapmayacaklarımız)

- Zorunlu yükleme ekranı ve ilk açılışta 18 MB (Hawk Design).
- 5 font ailesi ve PNG ürün görselleri (Hawk ana sayfa).
- İçeriğin üstüne binen yüzen widget'lar (WhatsApp, chat, yan ray: Hawk mobil).
- Alaka düzeyi düşük arama (Trendyol, Lancaster).
- Kampanya ve geri sayım baskısı (Hawk BF teması). Brief'in "yapay aciliyet yok" kuralıyla çelişiyor.
- Mobilde ekranın üçte birini kaplayan çerez banner'ı.
- Kampanya şeritlerinin üst üste binmesi (Nike: yardımcı bar + header + promo; Thomann: 78px kampanya bandı).

## 7. Kendi kurallarımız (CMP-xx)

Bunlar tasarım hipotezidir. Phase 2 prototiplerinde doğrulanacak.

| Kod | Kural | Dayanak |
|---|---|---|
| CMP-01 | Gövde metni 16px, satır yüksekliği 1.5. Mobilde de 16px (iOS input zoom'unu önler) | §5.1 |
| CMP-02 | En fazla 2 font ailesi: bir gövde fontu (Geist/Inter sınıfı) + bir display fontu. Türkçe glif kontrolü zorunlu | §5.2, Hawk hatası |
| CMP-03 | Primary CTA 48px (mobil 48–52px), radius **4px**. Teknik ve ekipman ciddiyeti için keskin kamp seçildi (Phase 2'de hap varyantıyla A/B karşılaştırması yapılacak) | §5.3–5.4 |
| CMP-04 | Header: masaüstünde duyuru (≤32) + ana satır (72–80). Kampanya şeridi tek satır ve kapatılabilir olmalı. Mobil header 56–64 + sticky | §2, §6 |
| CMP-05 | **Arama header'da görünür bir alan** olarak durur (marka-ikon yaklaşımı değil). Katalogda yüzlerce SKU ve kıyafet bulunacağı için. Mobilde header altında tam genişlik veya tek dokunuşla açılan alan | §5.5–5.6, Header A seçeneği |
| CMP-06 | Arama: Türkçe karakter toleransı, okçuluk eş anlamlıları ("yay" → geleneksel yay; "zihgir" ↔ "başparmak yüzüğü" ↔ "thumb ring"), ürün ve rehber sekmeleri, sıfır sonuç ekranında öneriler | §4 |
| CMP-07 | Kart oranı kategoriye göre: ekipman 1:1 veya 4:5 (uzun ürünlerde yatay kırpma yerine özel kompozisyon), kıyafet 4:5. Bir grid içinde tek oran kullanılır | §5.7 |
| CMP-08 | Ekipman PLP'sinde isteğe bağlı **liste görünümü** ve 3 spesifikasyon maddesi (ör. 30 lb · 52" · sağ el) | Thomann |
| CMP-09 | Kategoriye özgü facet'ler + aranabilir uzun facet listeleri. Mobilde yapışkan "Sırala / Filtrele" çip satırı + drawer | Lancaster, Thomann, Trendyol |
| CMP-10 | PDP: galeri %58 / bilgi %42. Galeride "3D incele" ve "360°" rozeti (Peak'in "Rotate 360°" rozetine benzer şekilde) | Peak |
| CMP-11 | Stok yoksa dürüst bilgi verilir (tahmini yeniden stok tarihi + haber ver). Sahte stok uyarısı yok | Peak |
| CMP-12 | 3D konfigüratör: **lazy yükleme**, yükleme ekranı yok (görsel poster → model). Fiyat dökümü canlı ve şeffaf. Mağaza sayfalarında 3D JS'i hiç yüklenmez. İlk aday teknoloji `<model-viewer>` (kesin karar ADR'de verilecek) | Hawk Design |
| CMP-13 | Kişiselleştirme ayrı bir "Studio" deneyimi olarak sunulur. PDP'de ikincil bir aksiyonla Studio'ya bağlanır | Nike By You, Hawk |
| CMP-14 | Konfigüratör adımları "**Kalın etiket.** açıklama" biçiminde ve seçilebilir büyük kartlarla sunulur | Apple |
| CMP-15 | Üstü çizili fiyat, indirimden önceki **son 10 günün** en düşük fiyatı olmalı (1.8.2026'dan beri yürürlükte, RG 01.07.2026/33297; önceki kural 30 gündü). Bkz. market-and-compliance.md | Trendyol hâlâ "Son 30 Günün En Düşük Fiyatı" etiketini gösteriyor (gözlem) |
| CMP-16 | Çerez banner'ı: Reddet / Kabul / Ayarlar eşit ağırlıkta. Mobilde ekranın en fazla ~%25'ini kaplar | Decathlon TR, Peak hatası |
| CMP-17 | Yüzen widget yok. Destek, header veya footer'daki "Yardım" bağlantısıyla sunulur (WCAG 3.2.6 tutarlı yardım) | Hawk hatası |
| CMP-18 | 404 sayfasında arama kutusu, popüler kategoriler ve ürün önerileri bulunur | Lancaster |
| CMP-19 | Mobil dokunma hedefi ≥44×44 (WCAG minimumu 24, hedefimiz 44) | Peak 56×64 |
| CMP-20 | Uzman güveni: PDP'de "Usta / uzmana sor" kanalı ve yeni başlayanlar için seçim rehberi (çekiş ağırlığı, el yönü) | Thomann "Need help?" |

## 8. Açık sorular ve sonraki ölçümler

- 3Rivers, Amazon ve Etsy bot koruması nedeniyle otomatik araçla ölçülemedi veya ölçülmedi. Gerekirse kullanıcı kendi tarayıcısında birkaç ekran görüntüsü paylaşabilir.
- Checkout akışları ölçülmedi (form doldurma yok). Baymard bulguları [ecommerce-ux-research.md](ecommerce-ux-research.md) dosyasında.
- Kampanya dışı bir haftada Hawk, Peak ve Nike için renk gözlemi tekrarlanmalı.
