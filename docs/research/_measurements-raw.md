# Ham ölçüm notları (yerleşik tarayıcı, 2026-11-29)

Yöntem: Desktop app yerleşik tarayıcısında viewport 1440×900 (masaüstü) ve 390×844 / 375×812 (mobil) emüle edildi. Değerler `getComputedStyle` ve `getBoundingClientRect` ile **ölçüldü**. Perf değerleri tek bir yüklemeden alındı (TTFB / DCL / load ms). Ağ ve cihaz koşulları kontrol edilmediği için perf rakamları **yalnızca göstergedir**. "hdr" = [x, y, w, h, position, bg]. Butonlar = metin|yükseklik|genişlik|bg|renk|radius|font-size|weight|border|transform.

Not: Ölçüm tarihi Black Friday haftasına denk geliyor. Birçok site kampanya temasında olduğu için renk ve hero gözlemleri buna göre okunmalı.

## Hawk: hawkchair.com (masaüstü 1440)
- hdr: [0,20,1435,91,fixed,#000]. Üstte 20 px duyuru şeridi (kayan metin). Header siyah, logo solda (138×50 webp).
- Gövde: font "avertape" 13px, bg #FBFBFB, metin #212529. Display: Cabinet Grotesk 900, h2 96px, letter-spacing -0.96px ("BLACKHAWK").
- Nav: Oyuncu Koltuğu, Oyuncu Masaları, Çalışma Koltuğu, Oyuncu Ekipmanları, %İndirim! (kırmızı hap). Sağda ikonlar.
- CTA: "Tüm fırsatları gör ›" 48px yükseklik, radius 999px (hap), beyaz bg, siyah metin, 900 weight 13px.
- max-width: 1600px (ağırlıklı), 1640, 1200. Ürün görselleri PNG (webp değil), 185×306 ve 222×367 boyutlarında.
- Fontlar: avertape, Cabinet Grotesk, Roboto, Font Awesome 5, swiper-icons (5 aile, gereğinden fazla).
- Perf: TTFB 315, DCL 680, load 1363 ms (ikinci yükleme, cache sıcak). 37 script etiketi. Sayfa yüksekliği 12.723 px.
- Gözlem: Black Friday teması (kırmızı/siyah, geri sayım sayacı, indirim etiketleri). Kampanya ağırlıklı, yoğun.

## Hawk Design: design.hawkchair.com (3D konfigüratör, masaüstü 1440)
- **Teknoloji: Google `<model-viewer>`** (model-viewer.min.js 252 KB). Three.js veya Babylon global'i yok, tek canvas.
- Model: `futureOrj2.glb` 1.938 KB. Sayfa toplamı ~18.695 KB, 92 kaynak (yaklaşık 22 sn sonra ölçüldü).
- **Zorunlu yükleme ekranı:** "Kazanmak artı…" → "SON RÖTUŞLAR… Veriler analiz ediliyor…" (~10 sn). Brief'in kaçınılacaklar listesinde olan bir kalıp.
- Yerleşim: sol panel model seçimi (Future/Fab/Fame/Aksesuar sekmeleri, hap butonlar) + renk temaları (Black, Coal, Stone, Gray, Dream, Dark; küçük görsel ızgara). Ortada büyük 3D model. Sağda bileşen butonları (Ön Sırt, Arka Sırt, Bel Desteği, İsim Yazdırma, Yastık Logo) + logo/desen ızgarası. Sağ altta "Sepete Ekle".
- Canlı fiyat dökümü: Koltuk + Desen + İsim Yazdırma + Ön Sırt + Bel Desteği + Arka Sırt. Sol altta kırmızı sabit "Toplam Fiyat: 13.999 ₺".
- "Evinde Görüntüle" (AR; QR üretimi için qrious.min.js) ve "RESET" var. Analitik: Microsoft Clarity, Sentry tracing.
- Ders: (1) model-viewer, konfigüratör için yeterli ve hafif bir çözüm. (2) Fiyat dökümünün şeffaf olması iyi bir uygulama. (3) Zorunlu yükleme ekranı ve 18 MB sayfa ağırlığı kaçınılacak şeyler. (4) Konfigüratör ayrı bir subdomain'de çalışıyor, mağaza performansını etkilemiyor.
