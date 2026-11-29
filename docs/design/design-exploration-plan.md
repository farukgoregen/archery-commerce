# Tasarım Keşif Planı: Phase 2 (v0.1)

**Amaç:** Birbirinden gerçekten farklı üç görsel yön üretmek ve her birini tarayıcıda incelenebilir prototip ekranlar halinde sunmak. Konseptler aynı şablonun renk değiştirilmiş kopyaları olmayacak.
**Girdi:** [competitor-analysis.md](../research/competitor-analysis.md) (CMP kuralları), [ecommerce-ux-research.md](../research/ecommerce-ux-research.md), brief §4–§17.
**Çıktı formatı:** Her konsept için tek dosyalık HTML prototip (Artifact olarak yayınlanır), masaüstü (1440) ve mobil (390) görünümler. Figma MCP bağlı değil; prototipler ileride Figma'ya taşınabilir.

## 1. Tüm konseptlerde sabit kalanlar (değişken değil)

Bunlar UX kurallarıdır, estetik tercih değildir. Üç konseptte de aynı uygulanır:
- Arama header'da görünür (CMP-05). Kategori → ürün yolu en fazla 2 tık.
- Primary CTA ≥48px, mobil dokunma hedefi ≥44×44, görünür focus state, gövde metni 16px.
- PLP/PDP/sepet/checkout yüzeyleri açık renkli ve motifsiz (brief §7–8). Checkout'ta marka dekorasyonu yok.
- 3D zorunlu değil. Galeride "3D incele" ikincil bir aksiyondur, model görsel posterden sonra lazy yüklenir (CMP-12).
- Fiyat, kargo ücreti ve teslimat tahmini PDP'de görünür. Sahte aciliyet yok.
- Renk oranı hipotezi: %65 açık / %25 koyu / %7 aksiyon / %3 dekoratif (brief §7). Prototiplerde bu oran ölçülüp raporlanacak.

### Kontrast bulgusu (hesaplandı, WCAG 2.x formülü)

| Renk | Açık zemin (#F7F7F4 / #FAFAF8 / #F6F5F0) | Koyu zemin |
|---|---|---|
| Bronz #AD946C | **2.71 ✗** | 6.42 ✓ (#111312) |
| Pirinç #C1A77C | **2.21 ✗** | 7.49 ✓ (#101C24) |
| Bakır #B87B49 | **3.22 ✗** (yalnızca büyük metinde AA) | 4.20 (#252923, yalnızca büyük metin) |
| Kızıl #A63825 | 6.09 ✓ | beyaz metin üstünde 6.53 ✓ |
| Petrol #146C73 | 5.87 ✓ | beyaz metin üstünde 6.14 ✓ |
| Orman #526346 | 5.95 ✓ | — |

**Kural:** Metal tonlar (bronz, pirinç, bakır) açık zeminde **metin veya ikon rengi olarak kullanılamaz**. Yalnızca koyu zeminde, dekoratif çizgilerde ve motiflerde kullanılır. Açık zeminde metal tonlu metin gerekiyorsa koyulaştırılmış bir varyant kullanılır (ör. bakır #8C5A2B → 5.15 ✓).

## 2. Üç konsept

### Konsept 1: "MENZİL / Performans": modern spor markası
**Referans ruhu:** Nike, modern sport. **Soru:** Geleneksel okçuluk bir *spor* olarak satılırsa nasıl görünür?

| Boyut | Karar |
|---|---|
| Palet | Porselen #F7F7F4 (zemin) · Obsidyen #111312 (metin, koyu bloklar) · **Kızıl #A63825** (aksiyon) · Taş #DCDDD7 (ayırıcı) · Bronz #AD946C (yalnızca koyu zeminde) |
| Tipografi | **Archivo** (variable, genişlik ekseni: başlıklarda condensed ve çok kalın, büyük harf) + **Inter** gövde. İkisi de OFL ve Türkçe glif destekli (Phase 2'de doğrulanacak) |
| Header | A tipi, kompakt: logo · geniş arama · hesap/favori/sepet; altında kategori satırı. Koyu (obsidyen) header |
| Hero | Tam genişlikte **hareket fotoğrafı** (çekiş anı, ok çıkışı), sol altta 96px condensed başlık + tek CTA. Altında hemen yatay kategori şeridi |
| Butonlar | Keskin (2px radius), 52px, büyük harf, kızıl primary / obsidyen çerçeveli secondary |
| Kart | 4:5, kenarlıksız, ürün adı + 3 spec rozeti (30 lb · 52" · Sağ) + fiyat; favori sağ üstte |
| Motif | Minimum: yalnızca **hız çizgisi olarak yorumlanmış geçme** bölüm geçişlerinde ve footer'da. Logo sembolü: ok ucu + menzil işareti |
| Ana sayfa kompozisyonu | Asimetrik ve dinamik: hero → kategori şeridi → "Seviyene göre başla" (yeni başlayan / deneyimli / atlı okçu) → çok satanlar → tam genişlikte sporcu hikâyesi bandı → 3D Studio teaser → rehberler |
| 3D | PDP galerisinde "360° / 3D" sekmesi. Studio, siyah zeminde stadyum ışığı estetiğiyle |
| Risk | Fazla "spor" görünüp kültürel derinliği kaybetmek. Nike taklidi gibi algılanmak |

### Konsept 2: "ATÖLYE / Teknik Ekipman": premium donanım mağazası
**Referans ruhu:** Peak Design, Leica, B&H. **Soru:** Yay bir hassas alet olarak sunulursa nasıl görünür?

| Boyut | Karar |
|---|---|
| Palet | Beyaz #FFFFFF + Kireç #F4F4F1 (zemin) · Mürekkep #16191B (metin) · **Petrol #146C73** (aksiyon; Selçuklu turkuazının modern, koyulaştırılmış yorumu) · Grafit #5C615C (ikincil metin, 5.89 ✓) · Sis #DDE5E3 (yüzey) |
| Tipografi | **Geist** (gövde ve başlık) + **Geist Mono** (spesifikasyonlar, ölçüler, SKU). Tek aile, iki stil |
| Header | A tipi, beyaz, ince alt çizgi. Arama 480×44 ortada, otomatik tamamlamada ürün + rehber + kategori |
| Hero | Stüdyo ürün fotoğrafı (yay nötr zeminde, **ölçü çizgileri ve etiket anotasyonları**: kabza, sal, kepade, zih). Teknik çizim estetiği |
| Butonlar | 4px radius, 48px, normal harf, 600 weight. Petrol primary, mürekkep çerçeveli secondary |
| Kart | 1:1 açık gri zemin üzerinde ürün; altında mono font spec satırı. PLP'de grid/liste geçişi (CMP-08) |
| Motif | Yalnızca **ölçü ve ızgara sistemi** olarak: Selçuklu yıldızının geometrik iskeleti, ince 1px çizgilerle teknik plan gibi kullanılır (hero arka planı, koleksiyon kapakları) |
| Ana sayfa kompozisyonu | Bilgi yoğun ama sakin: hero → "Yayını seç" sihirbazı (çekiş ağırlığı, boy, el yönü → sonuçlar) → kategori matrisi → yeni gelenler → "Malzeme ve işçilik" (boynuz-sinir / laminasyon / fiberglas karşılaştırması) → usta profilleri → rehberler |
| 3D | PDP'de **parça anotasyonlu** viewer (hotspot'larla parça isimleri). Studio'da patlatılmış görünüm |
| Risk | Soğuk ve "elektronik mağazası" hissi. Kıyafet kategorisinin bu dilde zayıf kalması |

### Konsept 3: "KEMANKEŞ / Çağdaş Editoryal": kültür ve zanaat
**Referans ruhu:** Cartier'nin miras anlatımı, Leica'nın sadeliği, Fjällräven'in doğa hikâyesi. **Soru:** Kültür modern bir dergi gibi anlatılırsa nasıl görünür?

| Boyut | Karar |
|---|---|
| Palet | Kemik #F4F1EA (zemin) · Gece #1B2A33 (metin ve koyu bloklar, 13.06 ✓) · **Bakır-koyu #8C5A2B** (aksiyon, 5.15 ✓) · Pirinç #C8A16A (yalnızca gece zemininde, 6.15 ✓) · Sis #DDE5E3 |
| Tipografi | **Manrope** (gövde ve arayüz) + **Cormorant Garamond** (yalnızca editoryal başlıklar ve koleksiyon isimleri; brief §9 izin veriyor). Arayüz bileşenlerinde serif yok |
| Header | **B tipi** (premium marka): logo · kategoriler + "Hikâye" · arama ikonu ve tıklanınca açılan tam genişlikte arama paneli. Kategori sayısı az tutulursa uygun. Arama yine görünür bir etiketle sunulur ("Ara"), sadece ikon değil |
| Hero | Editoryal bölünmüş kompozisyon: solda büyük serif başlık + kısa metin, sağda belgesel tarzı portre (usta atölyede veya okçu bozkırda) |
| Butonlar | 0px radius, 48px; bakır-koyu primary, ince gece çerçeveli secondary; altı çizili tertiary |
| Kart | 4:5, ürün + bağlam fotoğrafı (hover'da ikinci görsel), serif koleksiyon etiketi |
| Motif | En fazla bu konseptte, yine de %3 sınırında: **rumi ve geçme motifleri modern çizgi sanatına çevrilir**. Koleksiyon kapaklarında, bölüm ayırıcılarda ve footer'da kullanılır. Ürün listeleme ve satın alma alanlarında hiç kullanılmaz |
| Ana sayfa kompozisyonu | Dergi gibi: hero → koleksiyonlar (büyük-küçük asimetrik mozaik) → "Ustanın elinden" hikâye bandı (koyu) → çok satanlar → Okmeydanı'ndan bugüne kısa kültür şeridi → rehberler → topluluk etkinlikleri |
| 3D | Studio, "dijital atölye" olarak sunulur: sadak ve kemend kişiselleştirmede deri dokusu, nakış ve monogram önizlemesi |
| Risk | Brief'in reddettiği "müze" hissine kayma. Serif ve motif oranının kontrolden çıkması |

## 3. Her konsept için üretilecek ekranlar (brief §33, Phase 2)

1. Ana sayfa (masaüstü)
2. Kategori sayfası / PLP (masaüstü, filtre paneli açık)
3. Ürün detayı / PDP (masaüstü: galeri + 3D giriş noktası)
4. Mobil ana sayfa
5. Mobil PDP (sticky satın alma çubuğu)
6. Header: masaüstü, mobil ve mega menü durumu
7. Buton sistemi: primary, secondary, tertiary ve icon; default/hover/focus/disabled/loading
8. Renk paleti + kontrast tablosu
9. Tipografi ölçeği (Türkçe örnek metin: "Kemankeş ğüşıöç İĞÜŞÖÇ")
10. Motif kullanım örnekleri (doğru ve yanlış kullanım)
11. 3D deneyimi yerleşimi (PDP girişi + Studio ekranı tel kafes)

## 4. Prototip içeriği

- Ürün verisi henüz yok. Prototiplerde **açıkça "örnek" diye etiketlenmiş** yer tutucu ürünler kullanılır (ör. "Örnek Türk yayı: 35 lb, 54""). Gerçek ticari veri gibi sunulmaz.
- Fotoğraflar: telif güvenli kaynaklar (kendi üretimimiz veya lisanslı stok). Prototipte nötr yer tutucu kompozisyonlar ve SVG çizimler kullanılır. Başka markaların ürün fotoğrafları kullanılmaz.
- Motifler için özgün SVG çizimler hazırlanır. Tarihî bir eserin birebir kopyası kullanılmaz; kaynak gösterilerek yorumlanır.

## 5. Değerlendirme kriterleri (kullanıcının seçimine yardım için)

| Kriter | Ağırlık |
|---|---|
| "Müze değil, modern spor ekipmanı markası" hissi | 25% |
| Alışveriş kullanılabilirliği (bulma, karşılaştırma, satın alma) | 25% |
| Özgünlük (şablon veya AI SaaS gibi görünmemek) | 20% |
| Kıyafet ve ekipmanı aynı dilde taşıyabilme | 15% |
| Uygulama maliyeti ve performans (font, görsel, animasyon) | 15% |

Kullanıcı tek bir konsept seçebilir ya da konseptleri birleştirebilir (ör. Konsept 2'nin yapısı + Konsept 3'ün hikâye bölümleri). Birleşik seçim için bir tur daha prototip yapılır.

## 6. Sonraki adım

Kullanıcı bu planı onaylar ve marka adı kısa listesine bakarsa (logo yer tutucusu için), üç prototip Phase 2'de sırayla üretilir. Önerilen sıra: 2 → 1 → 3. Konsept 2 en riskli UX kararlarını (arama, spec gösterimi) test ediyor.
