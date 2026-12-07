/* Kilim motif kütüphanesi ve çizim hareketi. Kaynak prototip: docs/design/prototypes/motifler.js.
   Motifler 48 birimlik dokuma ızgarasında, özgün çizimlerdir. Anlamlar Anadolu dokumacılarından
   derlenen halk yorumlarıdır (kaynak: tr.wikipedia.org/wiki/Kilim_motifleri); kesin tanım değildir.
   Hareket karakteri: Premium. İmza eğrisi cubic-bezier(.4,0,.2,1). Süreler: 180 / 450 / 1400 ms. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const C = 24; // simetri ekseni

  // Parça türleri:
  //  half  : eksenden (x=24) başlayıp eksende biten yarım kontur; aynası alınır, dolgu tek parça kapanır
  //  poly  : kapalı çokgen (mx/my ile aynası)
  //  line  : açık çizgi (mx/my ile aynası)
  //  dot   : küçük dolu baklava [x, y, r] (mx/my ile aynası)
  // Kullanıcının verdiği 20 motifli tablo (#1–#20) + elibelinde, yıldız, örümcek. Çizimler özgündür, şekle sadıktır.
  const M = {
    // #1 iç içe iki kare
    askbirlesim: { ad: "Aşk ve birleşim", kisa: "birlik ve uyum", anlam: "Evlilik, sevgi ve birleşme", parts: [
      { t: "poly", p: [[19,5],[33,19],[19,33],[5,19]] },
      { t: "poly", p: [[29,15],[43,29],[29,43],[15,29]] },
      { t: "line", p: [[12,19],[26,19]] }, { t: "line", p: [[19,12],[19,26]] },
      { t: "dot", d: [29,29,2.2] } ] },
    // #2 zikzak
    suyolu: { ad: "Su yolu", kisa: "akan hayat", anlam: "Temiz su, yaşam ve bolluk", parts: [
      { t: "line", p: [[3,14],[13,28],[23,14],[33,28],[45,14]] },
      { t: "line", p: [[3,24],[13,38],[23,24],[33,38],[45,24]] },
      { t: "dot", d: [13,9,1.6] }, { t: "dot", d: [33,9,1.6] }, { t: "dot", d: [23,40,1.6] } ] },
    // #3 dallı gövde
    hayatagaci: { ad: "Hayat ağacı", kisa: "köklerden yükseliş", anlam: "Ölümsüzlük ve sonsuz hayat", parts: [
      { t: "line", p: [[24,46],[24,3]] },
      { t: "line", mx: 1, p: [[24,11],[31,6]] }, { t: "line", mx: 1, p: [[24,19],[33,12]] },
      { t: "line", mx: 1, p: [[24,27],[34,20]] }, { t: "line", mx: 1, p: [[24,35],[34,28]] },
      { t: "dot", d: [24,3,2] }, { t: "dot", mx: 1, d: [35,29,1.6] } ] },
    // #4 baklava içinde S
    ejder: { ad: "Ejder", kisa: "cesur koruyucu", anlam: "Koruma; havanın ve suyun efendisi, hazinenin koruyucusu", parts: [
      { t: "half", p: [[24,4],[44,24],[24,44]] },
      { t: "line", p: [[31,15],[19,15],[19,24],[29,24],[29,33],[17,33]] },
      { t: "dot", d: [33,15,1.7] }, { t: "dot", d: [15,33,1.7] } ] },
    // #5 açık çene (kum saati)
    kurtagzi: { ad: "Kurt ağzı", kisa: "sahip çıkmak", anlam: "Sürüleri kurtlardan koruma", parts: [
      { t: "poly", p: [[6,6],[42,6],[22,22]] },
      { t: "poly", p: [[22,27],[42,42],[6,42]] },
      { t: "line", p: [[22,22],[22,27]] },
      { t: "dot", d: [26,11,1.8] }, { t: "dot", d: [24,37,1.8] } ] },
    // #6 kare ve çapraz merdiven
    sandikli: { ad: "Sandıklı", kisa: "saklı değer", anlam: "Evlilik ve çocuk; genç kızların hazırladığı çeyiz sandığı", parts: [
      { t: "half", p: [[24,7],[41,7],[41,41],[24,41]] },
      { t: "line", p: [[8,8],[40,40]] },
      { t: "line", p: [[17,23],[23,17]] }, { t: "line", p: [[22,28],[28,22]] }, { t: "line", p: [[27,33],[33,27]] },
      { t: "dot", d: [35,13,1.6] }, { t: "dot", d: [13,35,1.6] } ] },
    // #7 basamaklı çift haç (sarkan küpe)
    kupe: { ad: "Küpe", kisa: "değerli armağan", anlam: "Evlilik; yaygın bir düğün hediyesi", parts: [
      { t: "half", p: [[24,4],[28,4],[28,10],[35,10],[35,18],[28,18],[28,25],[37,25],[37,33],[28,33],[28,44],[24,44]] },
      { t: "dot", d: [24,14,1.8] }, { t: "dot", d: [24,29,1.8] } ] },
    // #8 ışınlı baklava, ortası kum saati
    goz: { ad: "Göz", kisa: "keskin bakış", anlam: "Nazarı uzak tutma", parts: [
      { t: "half", p: [[24,4],[31,11],[29,13],[41,13],[41,35],[29,35],[31,37],[24,44]] },
      { t: "poly", p: [[18,17],[30,17],[24,24]] }, { t: "poly", p: [[18,31],[30,31],[24,24]] },
      { t: "dot", mx: 1, d: [36,24,1.8] } ] },
    // #9 kanat ve gövde
    kus: { ad: "Kuş", kisa: "talih ve müjde", anlam: "Talih, mutluluk, güç ve haber beklentisi", parts: [
      { t: "poly", p: [[4,19],[24,6],[44,19],[35,21],[24,14],[13,21]] },
      { t: "poly", p: [[6,27],[24,22],[42,27],[24,44]] },
      { t: "dot", d: [24,31,2.2] } ] },
    // #10 kollu figür
    bereket: { ad: "Bereket", kisa: "bolluk ve bir aradalık", anlam: "Elibelinde ile koçboynuzu bir arada: aile, bolluk, evlilik", parts: [
      { t: "half", p: [[24,3],[30,9],[24,15]] },
      { t: "line", mx: 1, p: [[24,22],[43,22]] },
      { t: "line", p: [[15,14],[33,33]] }, { t: "line", p: [[33,14],[15,33]] },
      { t: "half", p: [[24,31],[37,44],[24,44]] },
      { t: "dot", d: [24,9,1.6] } ] },
    // #11 el ve parmaklar
    el: { ad: "El ve parmak", kisa: "emek ve koruma", anlam: "Tarak ailesinden: nazara karşı koruma, doğum ve evlilik", parts: [
      { t: "half", p: [[24,22],[24,6],[27,6],[27,18],[30,18],[30,8],[33,8],[33,20],[36,20],[36,13],[39,13],[39,27],[44,21],[46,23],[38,34],[34,40],[24,40]] },
      { t: "line", mx: 1, p: [[17,44],[31,44]] },
      { t: "dot", d: [24,32,2.6] } ] },
    // #12 ortadan bağlı çubuklar
    bukagi: { ad: "Bukağı", kisa: "kopmaz bağ", anlam: "Birlik ve evlilik; aileyi ve sevenleri birbirine bağlama", parts: [
      { t: "line", p: [[24,5],[24,43]] },
      { t: "line", mx: 1, p: [[24,8],[39,8]] }, { t: "line", mx: 1, p: [[24,24],[34,24]] }, { t: "line", mx: 1, p: [[24,40],[39,40]] },
      { t: "dot", mx: 1, d: [42,8,1.6] }, { t: "dot", mx: 1, d: [42,40,1.6] }, { t: "dot", d: [24,24,2] } ] },
    // #13 oyuklu üçgen
    muska: { ad: "Muska", kisa: "koruma ve uğur", anlam: "Koruma, talih ve nazardan korunma", parts: [
      { t: "half", p: [[24,4],[43,42],[33,42],[29,33],[24,33]] },
      { t: "dot", d: [24,21,2.4] } ] },
    // #14 basamaklı haç, içinde haç
    hac: { ad: "Haç", kisa: "dört yanı kollamak", anlam: "Nazarı dörde parçalayarak koruma", parts: [
      { t: "half", p: [[24,4],[29,4],[29,14],[34,14],[34,19],[44,19],[44,29],[34,29],[34,34],[29,34],[29,44],[24,44]] },
      { t: "line", p: [[24,17],[24,31]] }, { t: "line", p: [[19,22],[29,22]] },
      { t: "dot", mx: 1, my: 1, d: [39,9,1.6] } ] },
    // #15 baklava başlı, dişli tabanlı
    tarak: { ad: "Tarak", kisa: "kötülüğü taramak", anlam: "Koruma, doğum ve evlilik; yağmuru da simgeleyebilir", parts: [
      { t: "half", p: [[24,3],[32,11],[24,19]] },
      { t: "line", p: [[24,19],[24,36]] }, { t: "line", mx: 1, p: [[24,28],[31,36]] },
      { t: "line", mx: 1, p: [[24,36],[42,36]] },
      { t: "line", mx: 1, p: [[30,36],[30,43]] }, { t: "line", mx: 1, p: [[36,36],[36,43]] }, { t: "line", mx: 1, p: [[42,36],[42,43]] }, { t: "line", p: [[24,36],[24,43]] },
      { t: "dot", d: [24,11,1.8] } ] },
    // #16 basamaklı çengel
    cengel: { ad: "Çengel", kisa: "tuttuğunu bırakmamak", anlam: "Nazarı yok etme", parts: [
      { t: "line", p: [[13,31],[8,36],[8,41],[25,41],[25,8],[40,8],[40,14],[35,19]] },
      { t: "dot", d: [16,35,1.6] }, { t: "dot", d: [33,14,1.6] } ] },
    // #17 köşeleri haçlı baklava halka
    pitrak: { ad: "Pıtrak", kisa: "korunan bereket", anlam: "Koruma, bolluk ve nazardan korunma", parts: [
      { t: "half", p: [[24,5],[43,24],[24,43]] },
      { t: "line", mx: 1, p: [[24,14],[34,24],[24,34]] },
      { t: "line", my: 1, p: [[19,5],[29,5]] }, { t: "line", mx: 1, p: [[43,19],[43,29]] },
      { t: "line", mx: 1, my: 1, p: [[31,12],[36,17]] },
      { t: "dot", d: [24,24,2.2] } ] },
    // #18 kalkık kuyruk, taralı gövde
    akrep: { ad: "Akrep", kisa: "uyanıklık", anlam: "Akreplerden ve kötülükten korunma", parts: [
      { t: "poly", p: [[9,42],[24,21],[39,42]] },
      { t: "line", p: [[24,21],[30,14],[22,11],[29,4]] },
      { t: "line", p: [[15,36],[19,42]] }, { t: "line", p: [[21,36],[25,42]] }, { t: "line", p: [[27,36],[31,42]] },
      { t: "line", p: [[5,42],[43,42]] }, { t: "line", p: [[14,36],[34,36]] } ] },
    // #19 art arda oklar
    kurtizi: { ad: "Kurt izi", kisa: "yolunu açmak", anlam: "Sürüleri kurtlardan koruma (kurt ağzıyla aynı aile)", parts: [
      { t: "line", mx: 1, p: [[24,13],[35,5]] }, { t: "line", mx: 1, p: [[24,22],[35,14]] },
      { t: "line", mx: 1, p: [[24,31],[35,23]] },
      { t: "half", p: [[24,36],[35,32],[24,45]] } ] },
    // #20 baklava üstünde boynuz
    kocboynuzu: { ad: "Koçboynuzu", kisa: "güç ve yiğitlik", anlam: "Güç, kahramanlık, doğurganlık; erkeklik ilkesi", parts: [
      { t: "half", p: [[24,19],[36,31],[24,43]] },
      { t: "line", mx: 1, p: [[27,22],[32,13],[40,13],[45,19],[43,25],[38,23]] },
      { t: "dot", d: [24,31,2.4] } ] },

    // bizim çizimlerimiz
    elibelinde: { ad: "Elibelinde", kisa: "sarsılmaz duruş", anlam: "Doğurganlık, annelik, evlilik; kadınlık ilkesi", parts: [
      { t: "half", p: [[24,4],[29,9],[24,14]] },
      { t: "half", p: [[24,15],[28,15],[28,27],[35,34],[38,38],[38,41],[34,41],[34,44],[24,44]] },
      { t: "poly", mx: 1, p: [[30,16],[36,21],[36,25],[31,30],[28,28],[32,24],[32,21],[29,18]] },
      { t: "dot", d: [24,21,2.2] }, { t: "dot", d: [24,36,3] }, { t: "dot", d: [24,9,1.6] } ] },
    yildiz: { ad: "Yıldız", kisa: "yol gösteren ışık", anlam: "Mutluluk, doğurganlık ve evlilik", parts: [
      { t: "half", p: [[24,3],[28,13],[37,9],[33,18],[44,24],[33,30],[37,39],[28,35],[24,45]] },
      { t: "line", mx: 1, p: [[24,15],[33,24],[24,33]] },
      { t: "dot", d: [24,24,2.6] } ] },
    orumcek: { ad: "Örümcek", kisa: "sabır ve ustalık", anlam: "Koruma; yengeç ya da kaplumbağa diye de anılır", parts: [
      { t: "half", p: [[24,7],[41,24],[24,41]] },
      { t: "line", mx: 1, my: 1, p: [[32.5,15.5],[36,12],[40,16]] },
      { t: "line", mx: 1, p: [[41,24],[46,24]] }, { t: "line", my: 1, p: [[24,7],[24,2]] },
      { t: "line", mx: 1, p: [[24,17],[31,24],[24,31]] },
      { t: "dot", d: [24,24,2.4] } ] },

    // Başlık motifleri: geleneksel motif değil, bizim çizimlerimiz. Aynı ızgara, aynı çift iplik dili; okçuluğun nesneleri.
    yay: { ad: "Yay", kisa: "güç", anlam: "Kabzası, kolları ve siyahlarıyla Türk yayı", parts: [
      { t: "poly", p: [[14,20],[18,20],[18,28],[14,28]] },
      { t: "line", my: 1, p: [[16,20],[19,13],[24,8],[29,6],[33,2]] },
      { t: "line", p: [[29,6],[29,42]] },
      { t: "line", p: [[9,24],[29,24]] }, { t: "poly", p: [[3,24],[9,20.5],[9,27.5]] },
      { t: "line", my: 1, p: [[29,24],[34,20]] },
      { t: "dot", d: [38,24,1.6] } ] },
    temren: { ad: "Temren", kisa: "isabet", anlam: "Kanatlı ok ucu ve sapı", parts: [
      { t: "half", p: [[24,3],[37,21],[30,22],[28,30],[24,30]] },
      { t: "line", p: [[24,10],[24,25]] },
      { t: "line", p: [[24,30],[24,45]] },
      { t: "line", p: [[20,35],[28,35]] }, { t: "line", p: [[20,39],[28,39]] },
      { t: "dot", mx: 1, d: [33,30,1.5] } ] },
    tirkes: { ad: "Tirkeş", kisa: "hazırlık", anlam: "Okları taşıyan kılıf", parts: [
      { t: "half", p: [[24,14],[33,14],[35,18],[32,44],[24,44]] },
      { t: "line", p: [[24,14],[24,3]] }, { t: "line", mx: 1, p: [[29,14],[33,4]] },
      { t: "dot", d: [24,3,1.8] }, { t: "dot", mx: 1, d: [33,4,1.8] },
      { t: "line", p: [[15,22],[33,22]] }, { t: "line", p: [[16,37],[32,37]] },
      { t: "dot", d: [24,29.5,2.4] } ] },
    zihgir: { ad: "Zihgir", kisa: "koruma", anlam: "Başparmağı kirişten koruyan yüzük", parts: [
      { t: "half", p: [[24,8],[31,8],[38,15],[38,26],[31,33],[24,33]] },
      { t: "line", mx: 1, p: [[24,15],[28,15],[32,19],[32,22],[28,26],[24,26]] },
      { t: "poly", p: [[18,33],[30,33],[24,44]] },
      { t: "dot", d: [24,20.5,1.8] } ] },
    puta: { ad: "Puta", kisa: "odak", anlam: "Hedef ve ona saplanan ok", parts: [
      { t: "half", p: [[24,6],[42,24],[24,42]] },
      { t: "line", mx: 1, p: [[24,14],[34,24],[24,34]] },
      { t: "line", p: [[27,21],[44,4]] },
      { t: "line", p: [[44,4],[44,10]] }, { t: "line", p: [[44,4],[38,4]] },
      { t: "dot", d: [24,24,2.8] } ] },
    kaftan: { ad: "Kaftan", kisa: "gelenek", anlam: "Yakalı, kuşaklı kaftan", parts: [
      { t: "half", p: [[24,14],[20,6],[14,9],[6,13],[4,25],[9,26],[11,18],[13,20],[11,44],[24,44]] },
      { t: "line", p: [[24,14],[24,44]] },
      { t: "line", p: [[12,28],[36,28]] },
      { t: "dot", mx: 1, d: [28,21,1.4] }, { t: "dot", mx: 1, d: [28,36,1.4] } ] },
    set: { ad: "Set", kisa: "bir aradalık", anlam: "Çaprazlanmış iki ok", parts: [
      { t: "line", mx: 1, p: [[10,42],[37,7]] },
      { t: "poly", mx: 1, p: [[39,4],[31,7],[36,12]] },
      { t: "line", mx: 1, p: [[10,42],[10,36]] }, { t: "line", mx: 1, p: [[10,42],[16,42]] },
      { t: "half", p: [[24,17],[31,24],[24,31]] },
      { t: "dot", d: [24,24,1.8] } ] },
    carsi: { ad: "Çarşı kapısı", kisa: "giriş", anlam: "Sivri kemerli kapı", parts: [
      { t: "half", p: [[24,4],[31,8],[36,14],[38,22],[38,44],[24,44]] },
      { t: "line", mx: 1, p: [[24,13],[29,17],[31,24],[31,44]] },
      { t: "line", mx: 1, p: [[38,44],[45,44]] },
      { t: "dot", d: [24,8,1.6] }, { t: "dot", d: [24,32,2] } ] },
    seviye: { ad: "Basamak", kisa: "ilerleme", anlam: "Yükselen üç basamak", parts: [
      { t: "poly", p: [[8,42],[16,42],[16,32],[8,32]] },
      { t: "poly", p: [[20,42],[28,42],[28,22],[20,22]] },
      { t: "poly", p: [[32,42],[40,42],[40,12],[32,12]] },
      { t: "line", p: [[4,45],[44,45]] },
      { t: "dot", d: [12,27,2] }, { t: "dot", d: [24,17,2] }, { t: "dot", d: [36,7,2] } ] },
    tezgah: { ad: "Tezgâh", kisa: "ustalık", anlam: "Örs ve çekiç", parts: [
      { t: "poly", p: [[5,22],[40,22],[40,28],[31,30],[29,36],[35,42],[13,42],[19,36],[17,30],[10,27]] },
      { t: "poly", p: [[24,5],[38,5],[38,11],[24,11]] },
      { t: "line", p: [[31,11],[31,18]] },
      { t: "dot", d: [20,16,1.4] }, { t: "dot", d: [43,15,1.4] }, { t: "dot", d: [15,11,1.2] } ] },
    disiplin: { ad: "Dört yön", kisa: "birlik", anlam: "Tek merkezden dört yöne ok", parts: [
      { t: "half", p: [[24,17],[31,24],[24,31]] },
      { t: "line", my: 1, p: [[24,17],[24,8]] }, { t: "line", mx: 1, p: [[31,24],[40,24]] },
      { t: "poly", my: 1, p: [[24,3],[20.5,9],[27.5,9]] }, { t: "poly", mx: 1, p: [[45,24],[39,20.5],[39,27.5]] },
      { t: "dot", mx: 1, my: 1, d: [36,12,1.6] }, { t: "dot", d: [24,24,2] } ] },
    // Mitoloji sembolleri (öneri; docs/research/mitoloji-motifleri.md). Hayvanlar yalnız baş olarak, başlık motifleriyle aynı iplik.
    // Ok ve yay için başlık motifleri (temren, yay) kullanılır.
    okyay: { ad: "Ok ve yay", kisa: "hâkimiyet işareti", anlam: "Selçuklu fetihnamelerinin başındaki ok ve yay", parts: [
      { t: "half", p: [[24,14],[33,16],[40,21],[43,28],[47,26],[46,33],[41,29],[37,24],[32,20],[24,19]] },
      { t: "line", mx: 1, p: [[44,31],[24,42]] },
      { t: "line", p: [[24,8],[24,44]] },
      { t: "half", p: [[24,1],[31,10],[26,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25,38],[30,42],[30,47],[25,44]] },
      { t: "dot", d: [24,16.5,1.8] } ] },
    altinyay: { ad: "Altın yay ve üç ok", kisa: "ok gibi olun", anlam: "Oğuz Kağan destanı: yay hükümdarlık, oklar elçilik", parts: [
      { t: "half", p: [[24,2],[33,5],[40,10],[43,16],[47,14],[46,21],[41,17],[37,12],[32,9],[24,7]] },
      { t: "line", p: [[24,22],[24,46]] }, { t: "line", mx: 1, p: [[16,46],[20,24]] },
      { t: "half", p: [[24,13],[29,22],[24,20]] },
      { t: "poly", mx: 1, p: [[21,15],[24,24],[17,22]] },
      { t: "poly", mx: 1, p: [[24.8,40],[28,43],[28,47],[24.8,45]] },
      { t: "dot", d: [24,4.5,1.6] } ] },
    atliokcu: { ad: "Atlı okçu", kisa: "bozkırın ustası", anlam: "Sırt sırta iki at başı ve gerili yay: atlı okçuluğun amblemi", parts: [
      { t: "half", p: [[24,2],[32,4],[38,8],[40,12],[43,11],[41,15.5],[37,11.5],[31,7.5],[24,6]] },
      { t: "line", p: [[6,14.5],[42,14.5]] },
      { t: "line", p: [[24,5],[24,46]] },
      { t: "half", p: [[24,0.5],[27,5.5],[24,4.5]] },
      { t: "poly", mx: 1, p: [[25.5,46],[25.5,33],[28,25],[33,20],[40,21],[45,26],[44,30],[39,29],[34,31],[30,38],[29.5,46]] },
      { t: "line", mx: 1, p: [[30,22.5],[31,17]] },
      { t: "line", mx: 1, p: [[27,27],[29,33]] },
      { t: "dot", mx: 1, d: [37.5,24.5,1.2] } ] },
    demirkazik: { ad: "Demirkazık", kisa: "göğün direği", anlam: "Kutup Yıldızı: göğün etrafında döndüğü demir kazık", parts: [
      { t: "half", p: [[24,1.5],[27.3,4.8],[32.3,4.8],[32.3,9.7],[35.6,13],[32.3,16.3],[32.3,21.3],[27.3,21.3],[24,24.6]] },
      { t: "line", mx: 1, p: [[24,8],[29,13],[24,18]] },
      { t: "poly", p: [[22,24],[26,24],[26,44],[22,44]] },
      { t: "line", mx: 1, p: [[24,45.5],[37,45.5]] },
      { t: "poly", mx: 1, p: [[38,27],[42,31],[38,35],[34,31]] },
      { t: "line", mx: 1, p: [[26,31],[34,31]] },
      { t: "dot", d: [24,13,1.8] } ] },
    ulukayin: { ad: "Ulu Kayın", kisa: "yerden göğe eksen", anlam: "Yeri göğe bağlayan ağaç; tepesinde kartal bekler", parts: [
      { t: "half", p: [[24,12],[26,12],[27,40],[24,40]] },
      { t: "poly", mx: 1, p: [[26,30],[39,22],[39,27],[26,35]] },
      { t: "poly", mx: 1, p: [[26,20],[36,13],[36,18],[26,25]] },
      { t: "poly", mx: 1, p: [[25,40],[35,46],[30,47],[25,43]] },
      { t: "half", p: [[24,2],[30,5],[39,2],[33,9],[24,11]] },
      { t: "dot", mx: 1, d: [41,24.5,1.6] }, { t: "dot", mx: 1, d: [38,15.5,1.6] } ] },
    tug: { ad: "Tuğ", kisa: "uğur ve kut", anlam: "At kuyruklu sancak: uğurun ve kutun işareti", parts: [
      { t: "half", p: [[24,10],[25.6,10],[25.6,46],[24,46]] },
      { t: "half", p: [[24,1],[29,7],[25.5,10],[24,10]] },
      { t: "poly", p: [[13,11],[35,11],[35,14.5],[13,14.5]] },
      { t: "poly", mx: 1, p: [[30.5,14.5],[34.5,14.5],[35.5,32],[31,35]] },
      { t: "poly", mx: 1, p: [[26.5,14.5],[29.5,14.5],[30,30],[27,32]] },
      { t: "dot", mx: 1, d: [33.5,37,1.6] }, { t: "dot", mx: 1, d: [28.5,34,1.4] } ] },
    kun: { ad: "Kün", kisa: "güneş ve dirlik", anlam: "Güneş kursu: aydınlığın, sıcaklığın ve dirliğin kaynağı", parts: [
      { t: "half", p: [[24,3],[28.2,13.8],[38.9,9.1],[34.2,19.8],[45,24],[34.2,28.2],[38.9,38.9],[28.2,34.2],[24,45]] },
      { t: "line", mx: 1, p: [[24,16],[29.5,18.5],[32,24],[29.5,29.5],[24,32]] },
      { t: "line", mx: 1, p: [[24,20],[28,24],[24,28]] },
      { t: "dot", d: [24,24,2.2] } ] },
    kamdavulu: { ad: "Kam davulu", kisa: "üç dünya", anlam: "Şaman davulu: gök, yer ve yeraltı tek çemberde", parts: [
      { t: "half", p: [[24,3],[34,6],[41,14],[43,24],[41,34],[34,42],[24,45]] },
      { t: "line", mx: 1, p: [[24,7],[32,9.5],[37.5,15.5],[39,24],[37.5,32.5],[32,38.5],[24,41]] },
      { t: "line", mx: 1, p: [[24,25],[38,25]] },
      { t: "line", p: [[24,25],[24,11]] }, { t: "line", mx: 1, p: [[24,16],[29,12]] }, { t: "line", mx: 1, p: [[24,20],[31,16]] },
      { t: "line", mx: 1, p: [[24,29],[29,35],[24,37]] },
      { t: "dot", mx: 1, d: [32,13,1.4] }, { t: "dot", mx: 1, d: [33,32,1.3] } ] },
    od: { ad: "Od", kisa: "arınma", anlam: "Ateş: kötülükten arındıran, ocağı yaşatan güç", parts: [
      { t: "half", p: [[24,2],[29,10],[27,15],[33,12],[36,22],[34,30],[30,34],[24,36]] },
      { t: "line", mx: 1, p: [[24,14],[27,20],[26,26],[24,30]] },
      { t: "line", p: [[12,38],[36,45]] }, { t: "line", p: [[12,45],[36,38]] },
      { t: "dot", mx: 1, d: [37,8,1.5] }, { t: "dot", mx: 1, d: [40,16,1.2] }, { t: "dot", d: [24,24,1.6] } ] },
    balbal: { ad: "Balbal", kisa: "verilen söz", anlam: "Taş insan: kahramanın sözünü ve hatırasını taşa işleyen anıt", parts: [
      { t: "half", p: [[24,2],[29,3],[31,8],[30,15],[33,17],[34,41],[24,43]] },
      { t: "line", mx: 1, p: [[24,13.5],[28,12.5]] },
      { t: "line", mx: 1, p: [[33,20],[27,25]] },
      { t: "poly", p: [[20,21],[28,21],[27,27],[21,27]] },
      { t: "line", mx: 1, p: [[24,32],[34,32]] },
      { t: "line", p: [[30,32],[32.5,41]] },
      { t: "dot", mx: 1, d: [27,8.5,1.3] } ] },
    geyik: { ad: "Geyik", kisa: "uzun ömür ve av", anlam: "Saka kurganlarının baş figürü; yurdun sınırlarını gözeten hayvan", parts: [
      { t: "half", p: [[24,21],[28,21],[31,26],[29,34],[26,42],[24,44]] },
      { t: "poly", mx: 1, p: [[29,23],[37,20],[31.5,27]] },
      { t: "line", mx: 1, p: [[27,21],[30,14],[34,8],[39,4]] },
      { t: "line", mx: 1, p: [[30,14],[37,13]] }, { t: "line", mx: 1, p: [[33.5,9.5],[31,3.5]] }, { t: "line", mx: 1, p: [[36,6.5],[42,8.5]] },
      { t: "line", mx: 1, p: [[24,26],[26.5,30],[24,34]] },
      { t: "dot", mx: 1, d: [27.5,29,1.3] }, { t: "dot", d: [24,41,1.6] } ] },
    teke: { ad: "Teke", kisa: "zirvelere tırmanış", anlam: "Altay kaya resimlerinin dağ keçisi: sarp yolu seçen hayvan", parts: [
      { t: "half", p: [[24,20],[28,20],[30,24],[28,34],[25.5,41],[24,42]] },
      { t: "poly", mx: 1, p: [[26,20],[29,12],[33,6],[39,2.5],[44,4.5],[40,6],[35,9.5],[31.5,15],[29.5,21]] },
      { t: "line", mx: 1, p: [[30,13],[33.5,14.5]] }, { t: "line", mx: 1, p: [[33.5,8],[36.5,10]] },
      { t: "poly", mx: 1, p: [[29.5,22.5],[36,24],[30,26.5]] },
      { t: "line", p: [[24,42],[24,47]] }, { t: "line", mx: 1, p: [[25,42],[26.5,46.5]] },
      { t: "dot", mx: 1, d: [27,27,1.2] } ] },
    koc: { ad: "Koç", kisa: "yiğitlik ve hatıra", anlam: "Koçbaşı mezar taşları: yiğitliği ve gidenin hatırasını taşıyan figür", parts: [
      { t: "half", p: [[24,17],[28,17],[30,23],[28,33],[25.5,40],[24,41]] },
      { t: "line", mx: 1, p: [[27,18],[32,12.5],[38.5,12.5],[43,17.5],[43,25],[38.5,29.5],[34,27],[34,22],[38.5,21]] },
      { t: "line", mx: 1, p: [[24,22],[26.5,26],[24,30]] },
      { t: "dot", mx: 1, d: [27.5,25.5,1.2] }, { t: "dot", d: [24,38,1.5] } ] },
    pars: { ad: "Pars", kisa: "çeviklik ve güç", anlam: "Saka hayvan üslubunun parsı: sessiz, çevik ve güçlü avcı", parts: [
      { t: "half", p: [[24,14],[29,14],[34,18],[36,25],[34,32],[29,37],[24,39]] },
      { t: "poly", mx: 1, p: [[28,15],[33,8.5],[35.5,17]] },
      { t: "poly", mx: 1, p: [[26.5,23.5],[31.5,22],[30,26]] },
      { t: "half", p: [[24,28.5],[26.5,30.5],[24,33]] },
      { t: "line", mx: 1, p: [[24,33],[27,36]] },
      { t: "line", mx: 1, p: [[30,31.5],[40,30]] }, { t: "line", mx: 1, p: [[30,33.5],[39,36]] },
      { t: "dot", mx: 1, d: [31,18.5,1.2] }, { t: "dot", mx: 1, d: [33.5,27,1.1] }, { t: "dot", d: [24,19,1.3] } ] },
    aslan: { ad: "Aslan", kisa: "güç ve koruma", anlam: "Selçuklu sanatında gücün ve korumanın figürü", parts: [
      { t: "half", p: [[24,3],[29.7,10.1],[38.9,9.1],[37.9,18.3],[45,24],[37.9,29.7],[38.9,38.9],[29.7,37.9],[24,45]] },
      { t: "line", mx: 1, p: [[24,13],[30,15],[33,22],[31,30],[27,34],[24,35]] },
      { t: "line", mx: 1, p: [[24,27],[26.5,29.5]] },
      { t: "dot", mx: 1, d: [28,22,1.4] }, { t: "dot", d: [24,31,1.4] } ] },
    kartal: { ad: "Kartal", kisa: "göksel kudret", anlam: "Uygurlarda hakanın simgesi: göğün gücü, adalet ve koruma", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,9],[37,10],[42,13],[46,18],[43,24],[40,19],[34,21],[30,28],[22,34],[20,42]] },
      { t: "line", p: [[29,13],[37,13]] },
      { t: "line", p: [[40,19],[45,18.5]] },
      { t: "line", p: [[16,32],[22,28]] }, { t: "line", p: [[15,37],[21,33]] },
      { t: "dot", d: [33,15.5,1.6] } ] },
    oksoko: { ad: "Öksökö", kisa: "gök kapısının bekçisi", anlam: "Çift başlı kartal: göksel kudret, keskin göz ve koruma", parts: [
      { t: "poly", mx: 1, p: [[24.5,46],[24.5,30],[27,20],[33,13],[40,12],[45,16],[47,21],[44,25],[42,20],[37,21],[33,27],[28.5,36],[26.5,46]] },
      { t: "line", mx: 1, p: [[33,15.5],[40,15]] },
      { t: "line", mx: 1, p: [[42,20],[46,19.5]] },
      { t: "half", p: [[24,4],[27,8],[24,12]] },
      { t: "dot", mx: 1, d: [38,17.5,1.3] } ] },
    tulpar: { ad: "Tulpar", kisa: "kahramanlık ve hız", anlam: "Kanatlı at: kahramanın yoldaşı, özgürlüğün ve hızın simgesi", parts: [
      { t: "half", p: [[24,14],[27,14],[29,20],[28,32],[27,40],[24,42]] },
      { t: "poly", mx: 1, p: [[25.5,14.5],[28,7],[29.5,15.5]] },
      { t: "poly", mx: 1, p: [[29,22],[36,12],[38,16],[42,8],[44,14],[47,10],[45,22],[37,28],[30,28]] },
      { t: "line", mx: 1, p: [[33,25],[39,16]] }, { t: "line", mx: 1, p: [[37,27],[44,15]] },
      { t: "line", p: [[24,14],[24,21]] },
      { t: "dot", mx: 1, d: [26.8,22,1.2] }, { t: "dot", mx: 1, d: [25.6,38,1] } ] },
    grifon: { ad: "Grifon", kisa: "gök ve yerin gücü", anlam: "Kartal başlı aslan: göğün ve yerin hâkimi bir arada", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,10],[37,11],[42,14],[46,19],[43,25],[40,20],[34,22],[30,29],[22,35],[20,42]] },
      { t: "line", p: [[22,14],[17,5]] }, { t: "line", p: [[26,11.5],[24.5,3]] },
      { t: "line", p: [[40,20],[45,19.5]] },
      { t: "line", p: [[14,33],[9,36],[6,42]] }, { t: "line", p: [[16,37],[12,41],[11,46]] },
      { t: "dot", d: [33,16,1.6] } ] },
    evren: { ad: "Evren", kisa: "göksel güç", anlam: "Ejder başı: gök düzeninin koruyucusu, karanlıkla savaşan güç", parts: [
      { t: "half", p: [[24,12],[29,12],[33,18],[32,26],[36,32],[31,36],[28,44],[24,46]] },
      { t: "line", mx: 1, p: [[28,13],[32,6],[38,2.5]] }, { t: "line", mx: 1, p: [[30.5,15],[38,12]] },
      { t: "poly", mx: 1, p: [[26,19],[31,18],[29,22]] },
      { t: "line", mx: 1, p: [[28,36],[29,40]] },
      { t: "line", mx: 1, p: [[34.5,32],[43,36],[45,42]] },
      { t: "dot", mx: 1, d: [26,40,1.2] }, { t: "dot", d: [24,16,1.4] } ] },
    dogan: { ad: "Doğan", kisa: "avcının gözü", anlam: "Av kuşu: avcının yoldaşı, keskin gözün ve çevikliğin simgesi", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,17],[27,11],[35,11],[41,15],[44,20],[41,24],[39,20],[34,21],[30,27],[22,33],[20,42]] },
      { t: "line", p: [[33,18.5],[30,27]] },
      { t: "line", p: [[39,20],[43,19.5]] },
      { t: "line", p: [[16,33],[21,29]] }, { t: "line", p: [[15,38],[20,34]] },
      { t: "dot", d: [33,16,1.6] } ] },
    tugrul: { ad: "Tuğrul", kisa: "ölümsüzlük", anlam: "Zümrüdüanka: zor anda yardıma gelen, küllerinden doğan kuş", parts: [
      { t: "poly", p: [[14,44],[15,30],[20,20],[28,15],[36,16],[41,19],[44,24],[41,27],[39,23],[34,24],[30,30],[23,36],[22,44]] },
      { t: "poly", p: [[20,19],[15,8],[23,15],[23,4],[28,13],[31,3],[32,14]] },
      { t: "line", p: [[18,34],[24,30]] }, { t: "line", p: [[17,39],[23,35]] },
      { t: "dot", d: [34,20,1.5] } ] },
    rumi: { ad: "Rumi", kisa: "Selçuklu kıvrımı", anlam: "Hayvan biçimlerinin üsluplaşmasından doğan Selçuklu süsü", parts: [
      { t: "half", p: [[24,4],[31,9],[35,17],[41,14],[46,21],[42,30],[33,33],[29,41],[24,45]] },
      { t: "line", mx: 1, p: [[24,12],[29,18],[33,25],[39,22]] },
      { t: "line", mx: 1, p: [[24,36],[29,31],[36,29]] },
      { t: "dot", d: [24,25,2] }, { t: "dot", mx: 1, d: [41,21,1.4] } ] },
    cintemani: { ad: "Çintemani", kisa: "güç ve koruma", anlam: "Üç benek ve iki dalga: pars postu gibi gücün işareti", parts: [
      { t: "poly", p: [[21.5,3],[26.5,3],[30,6.5],[30,11.5],[26.5,15],[21.5,15],[18,11.5],[18,6.5]] },
      { t: "poly", mx: 1, p: [[29.5,15],[34.5,15],[38,18.5],[38,23.5],[34.5,27],[29.5,27],[26,23.5],[26,18.5]] },
      { t: "poly", p: [[3,34],[10,30],[17,34],[24,30],[31,34],[38,30],[45,34],[45,37],[38,33],[31,37],[24,33],[17,37],[10,33],[3,37]] },
      { t: "poly", p: [[3,42],[10,38],[17,42],[24,38],[31,42],[38,38],[45,42],[45,45],[38,41],[31,45],[24,41],[17,45],[10,41],[3,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", mx: 1, d: [32,21,1.8] } ] },
    // Mitoloji sembolleri (öneri; docs/research/mitoloji-motifleri.md). Hayvanlar yalnız baş olarak, başlık motifleriyle aynı iplik.
    // Ok ve yay için başlık motifleri (temren, yay) kullanılır.
    okyay: { ad: "Ok ve yay", kisa: "hâkimiyet işareti", anlam: "Selçuklu fetihnamelerinin başındaki ok ve yay", parts: [
      { t: "half", p: [[24,14],[33,16],[40,21],[43,28],[47,26],[46,33],[41,29],[37,24],[32,20],[24,19]] },
      { t: "line", mx: 1, p: [[44,31],[24,42]] },
      { t: "line", p: [[24,8],[24,44]] },
      { t: "half", p: [[24,1],[31,10],[26,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25,38],[30,42],[30,47],[25,44]] },
      { t: "dot", d: [24,16.5,1.8] } ] },
    altinyay: { ad: "Altın yay ve üç ok", kisa: "ok gibi olun", anlam: "Oğuz Kağan destanı: yay hükümdarlık, oklar elçilik", parts: [
      { t: "half", p: [[24,2],[33,5],[40,10],[43,16],[47,14],[46,21],[41,17],[37,12],[32,9],[24,7]] },
      { t: "line", p: [[24,22],[24,46]] }, { t: "line", mx: 1, p: [[16,46],[20,24]] },
      { t: "half", p: [[24,13],[29,22],[24,20]] },
      { t: "poly", mx: 1, p: [[21,15],[24,24],[17,22]] },
      { t: "poly", mx: 1, p: [[24.8,40],[28,43],[28,47],[24.8,45]] },
      { t: "dot", d: [24,4.5,1.6] } ] },
    atliokcu: { ad: "Atlı okçu", kisa: "bozkırın ustası", anlam: "Sırt sırta iki at başı ve gerili yay: atlı okçuluğun amblemi", parts: [
      { t: "half", p: [[24,2],[32,4],[38,8],[40,12],[43,11],[41,15.5],[37,11.5],[31,7.5],[24,6]] },
      { t: "line", p: [[6,14.5],[42,14.5]] },
      { t: "line", p: [[24,5],[24,46]] },
      { t: "half", p: [[24,0.5],[27,5.5],[24,4.5]] },
      { t: "poly", mx: 1, p: [[25.5,46],[25.5,33],[28,25],[33,20],[40,21],[45,26],[44,30],[39,29],[34,31],[30,38],[29.5,46]] },
      { t: "line", mx: 1, p: [[30,22.5],[31,17]] },
      { t: "line", mx: 1, p: [[27,27],[29,33]] },
      { t: "dot", mx: 1, d: [37.5,24.5,1.2] } ] },
    demirkazik: { ad: "Demirkazık", kisa: "göğün direği", anlam: "Kutup Yıldızı: göğün etrafında döndüğü demir kazık", parts: [
      { t: "half", p: [[24,1.5],[27.3,4.8],[32.3,4.8],[32.3,9.7],[35.6,13],[32.3,16.3],[32.3,21.3],[27.3,21.3],[24,24.6]] },
      { t: "line", mx: 1, p: [[24,8],[29,13],[24,18]] },
      { t: "poly", p: [[22,24],[26,24],[26,44],[22,44]] },
      { t: "line", mx: 1, p: [[24,45.5],[37,45.5]] },
      { t: "poly", mx: 1, p: [[38,27],[42,31],[38,35],[34,31]] },
      { t: "line", mx: 1, p: [[26,31],[34,31]] },
      { t: "dot", d: [24,13,1.8] } ] },
    ulukayin: { ad: "Ulu Kayın", kisa: "yerden göğe eksen", anlam: "Yeri göğe bağlayan ağaç; tepesinde kartal bekler", parts: [
      { t: "half", p: [[24,12],[26,12],[27,40],[24,40]] },
      { t: "poly", mx: 1, p: [[26,30],[39,22],[39,27],[26,35]] },
      { t: "poly", mx: 1, p: [[26,20],[36,13],[36,18],[26,25]] },
      { t: "poly", mx: 1, p: [[25,40],[35,46],[30,47],[25,43]] },
      { t: "half", p: [[24,2],[30,5],[39,2],[33,9],[24,11]] },
      { t: "dot", mx: 1, d: [41,24.5,1.6] }, { t: "dot", mx: 1, d: [38,15.5,1.6] } ] },
    tug: { ad: "Tuğ", kisa: "uğur ve kut", anlam: "At kuyruklu sancak: uğurun ve kutun işareti", parts: [
      { t: "half", p: [[24,10],[25.6,10],[25.6,46],[24,46]] },
      { t: "half", p: [[24,1],[29,7],[25.5,10],[24,10]] },
      { t: "poly", p: [[13,11],[35,11],[35,14.5],[13,14.5]] },
      { t: "poly", mx: 1, p: [[30.5,14.5],[34.5,14.5],[35.5,32],[31,35]] },
      { t: "poly", mx: 1, p: [[26.5,14.5],[29.5,14.5],[30,30],[27,32]] },
      { t: "dot", mx: 1, d: [33.5,37,1.6] }, { t: "dot", mx: 1, d: [28.5,34,1.4] } ] },
    kun: { ad: "Kün", kisa: "güneş ve dirlik", anlam: "Güneş kursu: aydınlığın, sıcaklığın ve dirliğin kaynağı", parts: [
      { t: "half", p: [[24,3],[28.2,13.8],[38.9,9.1],[34.2,19.8],[45,24],[34.2,28.2],[38.9,38.9],[28.2,34.2],[24,45]] },
      { t: "line", mx: 1, p: [[24,16],[29.5,18.5],[32,24],[29.5,29.5],[24,32]] },
      { t: "line", mx: 1, p: [[24,20],[28,24],[24,28]] },
      { t: "dot", d: [24,24,2.2] } ] },
    kamdavulu: { ad: "Kam davulu", kisa: "üç dünya", anlam: "Şaman davulu: gök, yer ve yeraltı tek çemberde", parts: [
      { t: "half", p: [[24,3],[34,6],[41,14],[43,24],[41,34],[34,42],[24,45]] },
      { t: "line", mx: 1, p: [[24,7],[32,9.5],[37.5,15.5],[39,24],[37.5,32.5],[32,38.5],[24,41]] },
      { t: "line", mx: 1, p: [[24,25],[38,25]] },
      { t: "line", p: [[24,25],[24,11]] }, { t: "line", mx: 1, p: [[24,16],[29,12]] }, { t: "line", mx: 1, p: [[24,20],[31,16]] },
      { t: "line", mx: 1, p: [[24,29],[29,35],[24,37]] },
      { t: "dot", mx: 1, d: [32,13,1.4] }, { t: "dot", mx: 1, d: [33,32,1.3] } ] },
    od: { ad: "Od", kisa: "arınma", anlam: "Ateş: kötülükten arındıran, ocağı yaşatan güç", parts: [
      { t: "half", p: [[24,2],[29,10],[27,15],[33,12],[36,22],[34,30],[30,34],[24,36]] },
      { t: "line", mx: 1, p: [[24,14],[27,20],[26,26],[24,30]] },
      { t: "line", p: [[12,38],[36,45]] }, { t: "line", p: [[12,45],[36,38]] },
      { t: "dot", mx: 1, d: [37,8,1.5] }, { t: "dot", mx: 1, d: [40,16,1.2] }, { t: "dot", d: [24,24,1.6] } ] },
    balbal: { ad: "Balbal", kisa: "verilen söz", anlam: "Taş insan: kahramanın sözünü ve hatırasını taşa işleyen anıt", parts: [
      { t: "half", p: [[24,2],[29,3],[31,8],[30,15],[33,17],[34,41],[24,43]] },
      { t: "line", mx: 1, p: [[24,13.5],[28,12.5]] },
      { t: "line", mx: 1, p: [[33,20],[27,25]] },
      { t: "poly", p: [[20,21],[28,21],[27,27],[21,27]] },
      { t: "line", mx: 1, p: [[24,32],[34,32]] },
      { t: "line", p: [[30,32],[32.5,41]] },
      { t: "dot", mx: 1, d: [27,8.5,1.3] } ] },
    geyik: { ad: "Geyik", kisa: "uzun ömür ve av", anlam: "Saka kurganlarının baş figürü; yurdun sınırlarını gözeten hayvan", parts: [
      { t: "half", p: [[24,21],[28,21],[31,26],[29,34],[26,42],[24,44]] },
      { t: "poly", mx: 1, p: [[29,23],[37,20],[31.5,27]] },
      { t: "line", mx: 1, p: [[27,21],[30,14],[34,8],[39,4]] },
      { t: "line", mx: 1, p: [[30,14],[37,13]] }, { t: "line", mx: 1, p: [[33.5,9.5],[31,3.5]] }, { t: "line", mx: 1, p: [[36,6.5],[42,8.5]] },
      { t: "line", mx: 1, p: [[24,26],[26.5,30],[24,34]] },
      { t: "dot", mx: 1, d: [27.5,29,1.3] }, { t: "dot", d: [24,41,1.6] } ] },
    teke: { ad: "Teke", kisa: "zirvelere tırmanış", anlam: "Altay kaya resimlerinin dağ keçisi: sarp yolu seçen hayvan", parts: [
      { t: "half", p: [[24,20],[28,20],[30,24],[28,34],[25.5,41],[24,42]] },
      { t: "poly", mx: 1, p: [[26,20],[29,12],[33,6],[39,2.5],[44,4.5],[40,6],[35,9.5],[31.5,15],[29.5,21]] },
      { t: "line", mx: 1, p: [[30,13],[33.5,14.5]] }, { t: "line", mx: 1, p: [[33.5,8],[36.5,10]] },
      { t: "poly", mx: 1, p: [[29.5,22.5],[36,24],[30,26.5]] },
      { t: "line", p: [[24,42],[24,47]] }, { t: "line", mx: 1, p: [[25,42],[26.5,46.5]] },
      { t: "dot", mx: 1, d: [27,27,1.2] } ] },
    koc: { ad: "Koç", kisa: "yiğitlik ve hatıra", anlam: "Koçbaşı mezar taşları: yiğitliği ve gidenin hatırasını taşıyan figür", parts: [
      { t: "half", p: [[24,17],[28,17],[30,23],[28,33],[25.5,40],[24,41]] },
      { t: "line", mx: 1, p: [[27,18],[32,12.5],[38.5,12.5],[43,17.5],[43,25],[38.5,29.5],[34,27],[34,22],[38.5,21]] },
      { t: "line", mx: 1, p: [[24,22],[26.5,26],[24,30]] },
      { t: "dot", mx: 1, d: [27.5,25.5,1.2] }, { t: "dot", d: [24,38,1.5] } ] },
    pars: { ad: "Pars", kisa: "çeviklik ve güç", anlam: "Saka hayvan üslubunun parsı: sessiz, çevik ve güçlü avcı", parts: [
      { t: "half", p: [[24,14],[29,14],[34,18],[36,25],[34,32],[29,37],[24,39]] },
      { t: "poly", mx: 1, p: [[28,15],[33,8.5],[35.5,17]] },
      { t: "poly", mx: 1, p: [[26.5,23.5],[31.5,22],[30,26]] },
      { t: "half", p: [[24,28.5],[26.5,30.5],[24,33]] },
      { t: "line", mx: 1, p: [[24,33],[27,36]] },
      { t: "line", mx: 1, p: [[30,31.5],[40,30]] }, { t: "line", mx: 1, p: [[30,33.5],[39,36]] },
      { t: "dot", mx: 1, d: [31,18.5,1.2] }, { t: "dot", mx: 1, d: [33.5,27,1.1] }, { t: "dot", d: [24,19,1.3] } ] },
    aslan: { ad: "Aslan", kisa: "güç ve koruma", anlam: "Selçuklu sanatında gücün ve korumanın figürü", parts: [
      { t: "half", p: [[24,3],[29.7,10.1],[38.9,9.1],[37.9,18.3],[45,24],[37.9,29.7],[38.9,38.9],[29.7,37.9],[24,45]] },
      { t: "line", mx: 1, p: [[24,13],[30,15],[33,22],[31,30],[27,34],[24,35]] },
      { t: "line", mx: 1, p: [[24,27],[26.5,29.5]] },
      { t: "dot", mx: 1, d: [28,22,1.4] }, { t: "dot", d: [24,31,1.4] } ] },
    kartal: { ad: "Kartal", kisa: "göksel kudret", anlam: "Uygurlarda hakanın simgesi: göğün gücü, adalet ve koruma", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,9],[37,10],[42,13],[46,18],[43,24],[40,19],[34,21],[30,28],[22,34],[20,42]] },
      { t: "line", p: [[29,13],[37,13]] },
      { t: "line", p: [[40,19],[45,18.5]] },
      { t: "line", p: [[16,32],[22,28]] }, { t: "line", p: [[15,37],[21,33]] },
      { t: "dot", d: [33,15.5,1.6] } ] },
    oksoko: { ad: "Öksökö", kisa: "gök kapısının bekçisi", anlam: "Çift başlı kartal: göksel kudret, keskin göz ve koruma", parts: [
      { t: "poly", mx: 1, p: [[24.5,46],[24.5,30],[27,20],[33,13],[40,12],[45,16],[47,21],[44,25],[42,20],[37,21],[33,27],[28.5,36],[26.5,46]] },
      { t: "line", mx: 1, p: [[33,15.5],[40,15]] },
      { t: "line", mx: 1, p: [[42,20],[46,19.5]] },
      { t: "half", p: [[24,4],[27,8],[24,12]] },
      { t: "dot", mx: 1, d: [38,17.5,1.3] } ] },
    tulpar: { ad: "Tulpar", kisa: "kahramanlık ve hız", anlam: "Kanatlı at: kahramanın yoldaşı, özgürlüğün ve hızın simgesi", parts: [
      { t: "half", p: [[24,14],[27,14],[29,20],[28,32],[27,40],[24,42]] },
      { t: "poly", mx: 1, p: [[25.5,14.5],[28,7],[29.5,15.5]] },
      { t: "poly", mx: 1, p: [[29,22],[36,12],[38,16],[42,8],[44,14],[47,10],[45,22],[37,28],[30,28]] },
      { t: "line", mx: 1, p: [[33,25],[39,16]] }, { t: "line", mx: 1, p: [[37,27],[44,15]] },
      { t: "line", p: [[24,14],[24,21]] },
      { t: "dot", mx: 1, d: [26.8,22,1.2] }, { t: "dot", mx: 1, d: [25.6,38,1] } ] },
    grifon: { ad: "Grifon", kisa: "gök ve yerin gücü", anlam: "Kartal başlı aslan: göğün ve yerin hâkimi bir arada", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,10],[37,11],[42,14],[46,19],[43,25],[40,20],[34,22],[30,29],[22,35],[20,42]] },
      { t: "line", p: [[22,14],[17,5]] }, { t: "line", p: [[26,11.5],[24.5,3]] },
      { t: "line", p: [[40,20],[45,19.5]] },
      { t: "line", p: [[14,33],[9,36],[6,42]] }, { t: "line", p: [[16,37],[12,41],[11,46]] },
      { t: "dot", d: [33,16,1.6] } ] },
    evren: { ad: "Evren", kisa: "göksel güç", anlam: "Ejder başı: gök düzeninin koruyucusu, karanlıkla savaşan güç", parts: [
      { t: "half", p: [[24,12],[29,12],[33,18],[32,26],[36,32],[31,36],[28,44],[24,46]] },
      { t: "line", mx: 1, p: [[28,13],[32,6],[38,2.5]] }, { t: "line", mx: 1, p: [[30.5,15],[38,12]] },
      { t: "poly", mx: 1, p: [[26,19],[31,18],[29,22]] },
      { t: "line", mx: 1, p: [[28,36],[29,40]] },
      { t: "line", mx: 1, p: [[34.5,32],[43,36],[45,42]] },
      { t: "dot", mx: 1, d: [26,40,1.2] }, { t: "dot", d: [24,16,1.4] } ] },
    dogan: { ad: "Doğan", kisa: "avcının gözü", anlam: "Av kuşu: avcının yoldaşı, keskin gözün ve çevikliğin simgesi", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,17],[27,11],[35,11],[41,15],[44,20],[41,24],[39,20],[34,21],[30,27],[22,33],[20,42]] },
      { t: "line", p: [[33,18.5],[30,27]] },
      { t: "line", p: [[39,20],[43,19.5]] },
      { t: "line", p: [[16,33],[21,29]] }, { t: "line", p: [[15,38],[20,34]] },
      { t: "dot", d: [33,16,1.6] } ] },
    tugrul: { ad: "Tuğrul", kisa: "ölümsüzlük", anlam: "Zümrüdüanka: zor anda yardıma gelen, küllerinden doğan kuş", parts: [
      { t: "poly", p: [[14,44],[15,30],[20,20],[28,15],[36,16],[41,19],[44,24],[41,27],[39,23],[34,24],[30,30],[23,36],[22,44]] },
      { t: "poly", p: [[20,19],[15,8],[23,15],[23,4],[28,13],[31,3],[32,14]] },
      { t: "line", p: [[18,34],[24,30]] }, { t: "line", p: [[17,39],[23,35]] },
      { t: "dot", d: [34,20,1.5] } ] },
    rumi: { ad: "Rumi", kisa: "Selçuklu kıvrımı", anlam: "Hayvan biçimlerinin üsluplaşmasından doğan Selçuklu süsü", parts: [
      { t: "half", p: [[24,4],[31,9],[35,17],[41,14],[46,21],[42,30],[33,33],[29,41],[24,45]] },
      { t: "line", mx: 1, p: [[24,12],[29,18],[33,25],[39,22]] },
      { t: "line", mx: 1, p: [[24,36],[29,31],[36,29]] },
      { t: "dot", d: [24,25,2] }, { t: "dot", mx: 1, d: [41,21,1.4] } ] },
    cintemani: { ad: "Çintemani", kisa: "güç ve koruma", anlam: "Üç benek ve iki dalga: pars postu gibi gücün işareti", parts: [
      { t: "poly", p: [[21.5,3],[26.5,3],[30,6.5],[30,11.5],[26.5,15],[21.5,15],[18,11.5],[18,6.5]] },
      { t: "poly", mx: 1, p: [[29.5,15],[34.5,15],[38,18.5],[38,23.5],[34.5,27],[29.5,27],[26,23.5],[26,18.5]] },
      { t: "poly", p: [[3,34],[10,30],[17,34],[24,30],[31,34],[38,30],[45,34],[45,37],[38,33],[31,37],[24,33],[17,37],[10,33],[3,37]] },
      { t: "poly", p: [[3,42],[10,38],[17,42],[24,38],[31,42],[38,38],[45,42],[45,45],[38,41],[31,45],[24,41],[17,45],[10,41],[3,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", mx: 1, d: [32,21,1.8] } ] },
    // Teknik denemeleri (aynı sembol, farklı çizim tekniği ve malzeme)
    aslan_saka: { ad: "Aslan (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Eğrisel hayvan üslubu: omuz ve kalçada sarmal, altın plaka", parts: [
      { t: "path", fill: 1, d: "M10 28 C10 21 17 18 25 19 C31 20 33 22 34 25 C35 30 31 33 24 33 C17 33 10 33 10 28 Z" },
      { t: "path", fill: 1, d: "M37 7 Q41 6 42 9 Q46 9 45 13 Q48 16 45 19 Q46 23 42 23 Q41 26 37 25 Q33 26 32 23 Q28 23 29 19 Q26 16 29 13 Q28 9 32 9 Q33 6 37 7 Z" },
      { t: "path", d: "M37 11 C41 11 42 14 42 16 C42 19 40 21 37 21 C34 21 32 19 32 16 C32 13 34 11 37 11 Z" },
      { t: "path", d: "M36 18 L37 19 L38 18" },
      { t: "path", fill: 1, d: "M29 30 C30 35 30 38 32 41 L36 41 L36 43 L29 43 C27 39 26 35 26 31 Z" },
      { t: "path", fill: 1, d: "M14 30 C13 35 14 39 16 41 L20 41 L20 43 L13 43 C11 39 10 35 11 30 Z" },
      { t: "path", d: "M10 27 C5 25 3 20 5 15 C6 12 9 11 11 13" },
      { t: "path", fill: 1, d: "M11 13 C13 10 16 11 15 14 C14 16 12 15 11 13 Z" },
      { t: "path", d: "M28 23 C31 23 32 26 30 28 C28 29.5 26 28 26.5 26 C27 24.5 29 24.5 29 26" },
      { t: "path", d: "M16 23 C19 23 20 26 18 28 C16 29.5 14 28 14.5 26 C15 24.5 17 24.5 17 26" },
      { t: "dot", d: [35.3,15,1] }, { t: "dot", d: [38.7,15,1] } ] },
    aslan_tas: { ad: "Aslan (Selçuklu taş kabartma)", stil: "tas", kisa: "kabartma", anlam: "Taşa oyulmuş gibi: açık yüzey, koyu gölge, ışık alan kenar", parts: [
      { t: "path", fill: 1, d: "M9 27 C9 21 15 18 24 19 C31 20 34 23 34 27 L33 32 C27 34 15 34 10 32 Z" },
      { t: "path", fill: 1, d: "M31 21 C30 15 33 10 38 9 C43 8 46 12 45 16 C47 18 45 21 43 21 L40 22 C38 24 35 25 33 25 Z" },
      { t: "path", d: "M33 12 C35 15 34 19 31 21" }, { t: "path", d: "M36 10 C38 14 37 19 34 22" }, { t: "path", d: "M39 9.5 C41 13 40 18 37 22" },
      { t: "path", d: "M45 16 L41 17" },
      { t: "path", fill: 1, d: "M30 32 L31 41 L35 41 L35 43 L28 43 L27 33 Z" },
      { t: "path", fill: 1, d: "M33 27 C36 28 38 26 40 23 L42 24 C40 28 37 31 33 31 Z" },
      { t: "path", fill: 1, d: "M13 32 L12 41 L16 41 L16 43 L9 43 L10 32 Z" },
      { t: "path", d: "M9 26 C5 22 6 15 11 13 C14 12 16 14 15 17" },
      { t: "path", fill: 1, d: "M15 17 C19 14 22 16 20 19 C18 21 15 20 15 17 Z" },
      { t: "path", d: "M12 25 C18 23 26 23 31 26" }, { t: "path", d: "M12 29 C18 28 26 28 31 30" },
      { t: "dot", d: [41.5,13.5,1.1] } ] },
    aslan_kaya: { ad: "Aslan (kaya resmi)", stil: "kaya", kisa: "petroglif", anlam: "Kayaya vurularak işlenmiş yalın siluet", parts: [
      { t: "path", fill: 1, d: "M9 27 C14 23 27 23 33 25 L32 31 C25 33 16 33 10 31 Z" },
      { t: "path", fill: 1, d: "M33 25 C33 20 36 16 40 16 C44 16 45 20 43 23 C41 26 36 27 33 25 Z" },
      { t: "path", d: "M12 30 L10 41" }, { t: "path", d: "M16 31 L17 41" }, { t: "path", d: "M28 31 L27 41" }, { t: "path", d: "M31 30 L35 40" },
      { t: "path", d: "M36 17 L34 11" }, { t: "path", d: "M40 16 L41 10" }, { t: "path", d: "M43.5 18.5 L47 15" },
      { t: "path", d: "M9 27 C5 24 5 18 8 15" } ] },
    aslan_tezhip: { ad: "Aslan (tezhip)", stil: "tezhip", kisa: "altın varak", anlam: "Kitap süslemesi gibi: altın varak üstüne ince lacivert kalem", parts: [
      { t: "path", fill: 1, d: "M40 24 Q44.3 32.4 35.3 35.3 Q32.4 44.3 24 40 Q15.6 44.3 12.7 35.3 Q3.7 32.4 8 24 Q3.7 15.6 12.7 12.7 Q15.6 3.7 24 8 Q32.4 3.7 35.3 12.7 Q44.3 15.6 40 24 Z" },
      { t: "path", d: "M24 13 C30 13 33 17 33 22 C33 28 29 33 24 34 C19 33 15 28 15 22 C15 17 18 13 24 13 Z" },
      { t: "path", d: "M17 15 C15 12 17 10 19 12" }, { t: "path", d: "M31 15 C33 12 31 10 29 12" },
      { t: "path", d: "M19 21 Q21 19.5 23 21" }, { t: "path", d: "M25 21 Q27 19.5 29 21" },
      { t: "path", fill: 1, d: "M22 26 L24 28 L26 26 Z" },
      { t: "path", d: "M24 28 L24 30 M20 31 Q24 33 28 31" },
      { t: "path", d: "M12 18 Q9 24 12 30" }, { t: "path", d: "M36 18 Q39 24 36 30" },
      { t: "dot", d: [21,21.6,0.9] }, { t: "dot", d: [27,21.6,0.9] } ] },
    geyik_saka: { ad: "Geyik (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Bacakları altında toplanmış, boynuzları sırtına uzanan Saka geyiği", parts: [
      { t: "path", fill: 1, d: "M8 30 C8 25 13 22 20 22 L30 22 C34 22 36 24 37 27 C38 31 35 33 30 33 L14 33 C10 33 8 32 8 30 Z" },
      { t: "path", fill: 1, d: "M30 22 C31 17 33 14 37 13 L44 14 C46 15 46 17 44 18 L39 19 C37 20 36 22 35 25 Z" },
      { t: "path", fill: 1, d: "M38 13 L36 9 L40.5 12 Z" },
      { t: "path", d: "M36 13 C33 9 28 8 24 9 C20 10 16 12 12 11" },
      { t: "path", d: "M30 8.6 C30 5 32 3 34.5 3.5" }, { t: "path", d: "M24 9 C23 5.5 24 3 27 2.5" }, { t: "path", d: "M18 10.5 C16.5 7 17 5 19.5 4.5" }, { t: "path", d: "M12 11 C10.5 8 11 6 13.5 5.5" },
      { t: "path", d: "M30 33 C33 36 31 39 27 39 L21 39 C20 38 21 36.5 23 36.5 L27 36.5" },
      { t: "path", d: "M14 33 C11.5 36 13 39 16.5 39 L21 39" },
      { t: "path", d: "M15 25 C18 25 19 28 17 30 C15 31.5 13 30 13.5 28 C14 26.5 16 26.5 16 28" },
      { t: "dot", d: [41,15.6,1.1] }, { t: "dot", d: [27,27.5,1.3] } ] },
    // Mitoloji sembolleri (öneri; docs/research/mitoloji-motifleri.md). Hayvanlar yalnız baş olarak, başlık motifleriyle aynı iplik.
    // Ok ve yay için başlık motifleri (temren, yay) kullanılır.
    okyay: { ad: "Ok ve yay", kisa: "hâkimiyet işareti", anlam: "Selçuklu fetihnamelerinin başındaki ok ve yay", parts: [
      { t: "half", p: [[24,14],[33,16],[40,21],[43,28],[47,26],[46,33],[41,29],[37,24],[32,20],[24,19]] },
      { t: "line", mx: 1, p: [[44,31],[24,42]] },
      { t: "line", p: [[24,8],[24,44]] },
      { t: "half", p: [[24,1],[31,10],[26,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25,38],[30,42],[30,47],[25,44]] },
      { t: "dot", d: [24,16.5,1.8] } ] },
    altinyay: { ad: "Altın yay ve üç ok", kisa: "ok gibi olun", anlam: "Oğuz Kağan destanı: yay hükümdarlık, oklar elçilik", parts: [
      { t: "half", p: [[24,2],[33,5],[40,10],[43,16],[47,14],[46,21],[41,17],[37,12],[32,9],[24,7]] },
      { t: "line", p: [[24,22],[24,46]] }, { t: "line", mx: 1, p: [[16,46],[20,24]] },
      { t: "half", p: [[24,13],[29,22],[24,20]] },
      { t: "poly", mx: 1, p: [[21,15],[24,24],[17,22]] },
      { t: "poly", mx: 1, p: [[24.8,40],[28,43],[28,47],[24.8,45]] },
      { t: "dot", d: [24,4.5,1.6] } ] },
    atliokcu: { ad: "Atlı okçu", kisa: "bozkırın ustası", anlam: "Sırt sırta iki at başı ve gerili yay: atlı okçuluğun amblemi", parts: [
      { t: "half", p: [[24,2],[32,4],[38,8],[40,12],[43,11],[41,15.5],[37,11.5],[31,7.5],[24,6]] },
      { t: "line", p: [[6,14.5],[42,14.5]] },
      { t: "line", p: [[24,5],[24,46]] },
      { t: "half", p: [[24,0.5],[27,5.5],[24,4.5]] },
      { t: "poly", mx: 1, p: [[25.5,46],[25.5,33],[28,25],[33,20],[40,21],[45,26],[44,30],[39,29],[34,31],[30,38],[29.5,46]] },
      { t: "line", mx: 1, p: [[30,22.5],[31,17]] },
      { t: "line", mx: 1, p: [[27,27],[29,33]] },
      { t: "dot", mx: 1, d: [37.5,24.5,1.2] } ] },
    demirkazik: { ad: "Demirkazık", kisa: "göğün direği", anlam: "Kutup Yıldızı: göğün etrafında döndüğü demir kazık", parts: [
      { t: "half", p: [[24,1.5],[27.3,4.8],[32.3,4.8],[32.3,9.7],[35.6,13],[32.3,16.3],[32.3,21.3],[27.3,21.3],[24,24.6]] },
      { t: "line", mx: 1, p: [[24,8],[29,13],[24,18]] },
      { t: "poly", p: [[22,24],[26,24],[26,44],[22,44]] },
      { t: "line", mx: 1, p: [[24,45.5],[37,45.5]] },
      { t: "poly", mx: 1, p: [[38,27],[42,31],[38,35],[34,31]] },
      { t: "line", mx: 1, p: [[26,31],[34,31]] },
      { t: "dot", d: [24,13,1.8] } ] },
    ulukayin: { ad: "Ulu Kayın", kisa: "yerden göğe eksen", anlam: "Yeri göğe bağlayan ağaç; tepesinde kartal bekler", parts: [
      { t: "half", p: [[24,12],[26,12],[27,40],[24,40]] },
      { t: "poly", mx: 1, p: [[26,30],[39,22],[39,27],[26,35]] },
      { t: "poly", mx: 1, p: [[26,20],[36,13],[36,18],[26,25]] },
      { t: "poly", mx: 1, p: [[25,40],[35,46],[30,47],[25,43]] },
      { t: "half", p: [[24,2],[30,5],[39,2],[33,9],[24,11]] },
      { t: "dot", mx: 1, d: [41,24.5,1.6] }, { t: "dot", mx: 1, d: [38,15.5,1.6] } ] },
    tug: { ad: "Tuğ", kisa: "uğur ve kut", anlam: "At kuyruklu sancak: uğurun ve kutun işareti", parts: [
      { t: "half", p: [[24,10],[25.6,10],[25.6,46],[24,46]] },
      { t: "half", p: [[24,1],[29,7],[25.5,10],[24,10]] },
      { t: "poly", p: [[13,11],[35,11],[35,14.5],[13,14.5]] },
      { t: "poly", mx: 1, p: [[30.5,14.5],[34.5,14.5],[35.5,32],[31,35]] },
      { t: "poly", mx: 1, p: [[26.5,14.5],[29.5,14.5],[30,30],[27,32]] },
      { t: "dot", mx: 1, d: [33.5,37,1.6] }, { t: "dot", mx: 1, d: [28.5,34,1.4] } ] },
    kun: { ad: "Kün", kisa: "güneş ve dirlik", anlam: "Güneş kursu: aydınlığın, sıcaklığın ve dirliğin kaynağı", parts: [
      { t: "half", p: [[24,3],[28.2,13.8],[38.9,9.1],[34.2,19.8],[45,24],[34.2,28.2],[38.9,38.9],[28.2,34.2],[24,45]] },
      { t: "line", mx: 1, p: [[24,16],[29.5,18.5],[32,24],[29.5,29.5],[24,32]] },
      { t: "line", mx: 1, p: [[24,20],[28,24],[24,28]] },
      { t: "dot", d: [24,24,2.2] } ] },
    kamdavulu: { ad: "Kam davulu", kisa: "üç dünya", anlam: "Şaman davulu: gök, yer ve yeraltı tek çemberde", parts: [
      { t: "half", p: [[24,3],[34,6],[41,14],[43,24],[41,34],[34,42],[24,45]] },
      { t: "line", mx: 1, p: [[24,7],[32,9.5],[37.5,15.5],[39,24],[37.5,32.5],[32,38.5],[24,41]] },
      { t: "line", mx: 1, p: [[24,25],[38,25]] },
      { t: "line", p: [[24,25],[24,11]] }, { t: "line", mx: 1, p: [[24,16],[29,12]] }, { t: "line", mx: 1, p: [[24,20],[31,16]] },
      { t: "line", mx: 1, p: [[24,29],[29,35],[24,37]] },
      { t: "dot", mx: 1, d: [32,13,1.4] }, { t: "dot", mx: 1, d: [33,32,1.3] } ] },
    od: { ad: "Od", kisa: "arınma", anlam: "Ateş: kötülükten arındıran, ocağı yaşatan güç", parts: [
      { t: "half", p: [[24,2],[29,10],[27,15],[33,12],[36,22],[34,30],[30,34],[24,36]] },
      { t: "line", mx: 1, p: [[24,14],[27,20],[26,26],[24,30]] },
      { t: "line", p: [[12,38],[36,45]] }, { t: "line", p: [[12,45],[36,38]] },
      { t: "dot", mx: 1, d: [37,8,1.5] }, { t: "dot", mx: 1, d: [40,16,1.2] }, { t: "dot", d: [24,24,1.6] } ] },
    balbal: { ad: "Balbal", kisa: "verilen söz", anlam: "Taş insan: kahramanın sözünü ve hatırasını taşa işleyen anıt", parts: [
      { t: "half", p: [[24,2],[29,3],[31,8],[30,15],[33,17],[34,41],[24,43]] },
      { t: "line", mx: 1, p: [[24,13.5],[28,12.5]] },
      { t: "line", mx: 1, p: [[33,20],[27,25]] },
      { t: "poly", p: [[20,21],[28,21],[27,27],[21,27]] },
      { t: "line", mx: 1, p: [[24,32],[34,32]] },
      { t: "line", p: [[30,32],[32.5,41]] },
      { t: "dot", mx: 1, d: [27,8.5,1.3] } ] },
    geyik: { ad: "Geyik", kisa: "uzun ömür ve av", anlam: "Saka kurganlarının baş figürü; yurdun sınırlarını gözeten hayvan", parts: [
      { t: "half", p: [[24,21],[28,21],[31,26],[29,34],[26,42],[24,44]] },
      { t: "poly", mx: 1, p: [[29,23],[37,20],[31.5,27]] },
      { t: "line", mx: 1, p: [[27,21],[30,14],[34,8],[39,4]] },
      { t: "line", mx: 1, p: [[30,14],[37,13]] }, { t: "line", mx: 1, p: [[33.5,9.5],[31,3.5]] }, { t: "line", mx: 1, p: [[36,6.5],[42,8.5]] },
      { t: "line", mx: 1, p: [[24,26],[26.5,30],[24,34]] },
      { t: "dot", mx: 1, d: [27.5,29,1.3] }, { t: "dot", d: [24,41,1.6] } ] },
    teke: { ad: "Teke", kisa: "zirvelere tırmanış", anlam: "Altay kaya resimlerinin dağ keçisi: sarp yolu seçen hayvan", parts: [
      { t: "half", p: [[24,20],[28,20],[30,24],[28,34],[25.5,41],[24,42]] },
      { t: "poly", mx: 1, p: [[26,20],[29,12],[33,6],[39,2.5],[44,4.5],[40,6],[35,9.5],[31.5,15],[29.5,21]] },
      { t: "line", mx: 1, p: [[30,13],[33.5,14.5]] }, { t: "line", mx: 1, p: [[33.5,8],[36.5,10]] },
      { t: "poly", mx: 1, p: [[29.5,22.5],[36,24],[30,26.5]] },
      { t: "line", p: [[24,42],[24,47]] }, { t: "line", mx: 1, p: [[25,42],[26.5,46.5]] },
      { t: "dot", mx: 1, d: [27,27,1.2] } ] },
    koc: { ad: "Koç", kisa: "yiğitlik ve hatıra", anlam: "Koçbaşı mezar taşları: yiğitliği ve gidenin hatırasını taşıyan figür", parts: [
      { t: "half", p: [[24,17],[28,17],[30,23],[28,33],[25.5,40],[24,41]] },
      { t: "line", mx: 1, p: [[27,18],[32,12.5],[38.5,12.5],[43,17.5],[43,25],[38.5,29.5],[34,27],[34,22],[38.5,21]] },
      { t: "line", mx: 1, p: [[24,22],[26.5,26],[24,30]] },
      { t: "dot", mx: 1, d: [27.5,25.5,1.2] }, { t: "dot", d: [24,38,1.5] } ] },
    pars: { ad: "Pars", kisa: "çeviklik ve güç", anlam: "Saka hayvan üslubunun parsı: sessiz, çevik ve güçlü avcı", parts: [
      { t: "half", p: [[24,14],[29,14],[34,18],[36,25],[34,32],[29,37],[24,39]] },
      { t: "poly", mx: 1, p: [[28,15],[33,8.5],[35.5,17]] },
      { t: "poly", mx: 1, p: [[26.5,23.5],[31.5,22],[30,26]] },
      { t: "half", p: [[24,28.5],[26.5,30.5],[24,33]] },
      { t: "line", mx: 1, p: [[24,33],[27,36]] },
      { t: "line", mx: 1, p: [[30,31.5],[40,30]] }, { t: "line", mx: 1, p: [[30,33.5],[39,36]] },
      { t: "dot", mx: 1, d: [31,18.5,1.2] }, { t: "dot", mx: 1, d: [33.5,27,1.1] }, { t: "dot", d: [24,19,1.3] } ] },
    aslan: { ad: "Aslan", kisa: "güç ve koruma", anlam: "Selçuklu sanatında gücün ve korumanın figürü", parts: [
      { t: "half", p: [[24,3],[29.7,10.1],[38.9,9.1],[37.9,18.3],[45,24],[37.9,29.7],[38.9,38.9],[29.7,37.9],[24,45]] },
      { t: "line", mx: 1, p: [[24,13],[30,15],[33,22],[31,30],[27,34],[24,35]] },
      { t: "line", mx: 1, p: [[24,27],[26.5,29.5]] },
      { t: "dot", mx: 1, d: [28,22,1.4] }, { t: "dot", d: [24,31,1.4] } ] },
    kartal: { ad: "Kartal", kisa: "göksel kudret", anlam: "Uygurlarda hakanın simgesi: göğün gücü, adalet ve koruma", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,9],[37,10],[42,13],[46,18],[43,24],[40,19],[34,21],[30,28],[22,34],[20,42]] },
      { t: "line", p: [[29,13],[37,13]] },
      { t: "line", p: [[40,19],[45,18.5]] },
      { t: "line", p: [[16,32],[22,28]] }, { t: "line", p: [[15,37],[21,33]] },
      { t: "dot", d: [33,15.5,1.6] } ] },
    oksoko: { ad: "Öksökö", kisa: "gök kapısının bekçisi", anlam: "Çift başlı kartal: göksel kudret, keskin göz ve koruma", parts: [
      { t: "poly", mx: 1, p: [[24.5,46],[24.5,30],[27,20],[33,13],[40,12],[45,16],[47,21],[44,25],[42,20],[37,21],[33,27],[28.5,36],[26.5,46]] },
      { t: "line", mx: 1, p: [[33,15.5],[40,15]] },
      { t: "line", mx: 1, p: [[42,20],[46,19.5]] },
      { t: "half", p: [[24,4],[27,8],[24,12]] },
      { t: "dot", mx: 1, d: [38,17.5,1.3] } ] },
    tulpar: { ad: "Tulpar", kisa: "kahramanlık ve hız", anlam: "Kanatlı at: kahramanın yoldaşı, özgürlüğün ve hızın simgesi", parts: [
      { t: "half", p: [[24,14],[27,14],[29,20],[28,32],[27,40],[24,42]] },
      { t: "poly", mx: 1, p: [[25.5,14.5],[28,7],[29.5,15.5]] },
      { t: "poly", mx: 1, p: [[29,22],[36,12],[38,16],[42,8],[44,14],[47,10],[45,22],[37,28],[30,28]] },
      { t: "line", mx: 1, p: [[33,25],[39,16]] }, { t: "line", mx: 1, p: [[37,27],[44,15]] },
      { t: "line", p: [[24,14],[24,21]] },
      { t: "dot", mx: 1, d: [26.8,22,1.2] }, { t: "dot", mx: 1, d: [25.6,38,1] } ] },
    grifon: { ad: "Grifon", kisa: "gök ve yerin gücü", anlam: "Kartal başlı aslan: göğün ve yerin hâkimi bir arada", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,10],[37,11],[42,14],[46,19],[43,25],[40,20],[34,22],[30,29],[22,35],[20,42]] },
      { t: "line", p: [[22,14],[17,5]] }, { t: "line", p: [[26,11.5],[24.5,3]] },
      { t: "line", p: [[40,20],[45,19.5]] },
      { t: "line", p: [[14,33],[9,36],[6,42]] }, { t: "line", p: [[16,37],[12,41],[11,46]] },
      { t: "dot", d: [33,16,1.6] } ] },
    evren: { ad: "Evren", kisa: "göksel güç", anlam: "Ejder başı: gök düzeninin koruyucusu, karanlıkla savaşan güç", parts: [
      { t: "half", p: [[24,12],[29,12],[33,18],[32,26],[36,32],[31,36],[28,44],[24,46]] },
      { t: "line", mx: 1, p: [[28,13],[32,6],[38,2.5]] }, { t: "line", mx: 1, p: [[30.5,15],[38,12]] },
      { t: "poly", mx: 1, p: [[26,19],[31,18],[29,22]] },
      { t: "line", mx: 1, p: [[28,36],[29,40]] },
      { t: "line", mx: 1, p: [[34.5,32],[43,36],[45,42]] },
      { t: "dot", mx: 1, d: [26,40,1.2] }, { t: "dot", d: [24,16,1.4] } ] },
    dogan: { ad: "Doğan", kisa: "avcının gözü", anlam: "Av kuşu: avcının yoldaşı, keskin gözün ve çevikliğin simgesi", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,17],[27,11],[35,11],[41,15],[44,20],[41,24],[39,20],[34,21],[30,27],[22,33],[20,42]] },
      { t: "line", p: [[33,18.5],[30,27]] },
      { t: "line", p: [[39,20],[43,19.5]] },
      { t: "line", p: [[16,33],[21,29]] }, { t: "line", p: [[15,38],[20,34]] },
      { t: "dot", d: [33,16,1.6] } ] },
    tugrul: { ad: "Tuğrul", kisa: "ölümsüzlük", anlam: "Zümrüdüanka: zor anda yardıma gelen, küllerinden doğan kuş", parts: [
      { t: "poly", p: [[14,44],[15,30],[20,20],[28,15],[36,16],[41,19],[44,24],[41,27],[39,23],[34,24],[30,30],[23,36],[22,44]] },
      { t: "poly", p: [[20,19],[15,8],[23,15],[23,4],[28,13],[31,3],[32,14]] },
      { t: "line", p: [[18,34],[24,30]] }, { t: "line", p: [[17,39],[23,35]] },
      { t: "dot", d: [34,20,1.5] } ] },
    rumi: { ad: "Rumi", kisa: "Selçuklu kıvrımı", anlam: "Hayvan biçimlerinin üsluplaşmasından doğan Selçuklu süsü", parts: [
      { t: "half", p: [[24,4],[31,9],[35,17],[41,14],[46,21],[42,30],[33,33],[29,41],[24,45]] },
      { t: "line", mx: 1, p: [[24,12],[29,18],[33,25],[39,22]] },
      { t: "line", mx: 1, p: [[24,36],[29,31],[36,29]] },
      { t: "dot", d: [24,25,2] }, { t: "dot", mx: 1, d: [41,21,1.4] } ] },
    cintemani: { ad: "Çintemani", kisa: "güç ve koruma", anlam: "Üç benek ve iki dalga: pars postu gibi gücün işareti", parts: [
      { t: "poly", p: [[21.5,3],[26.5,3],[30,6.5],[30,11.5],[26.5,15],[21.5,15],[18,11.5],[18,6.5]] },
      { t: "poly", mx: 1, p: [[29.5,15],[34.5,15],[38,18.5],[38,23.5],[34.5,27],[29.5,27],[26,23.5],[26,18.5]] },
      { t: "poly", p: [[3,34],[10,30],[17,34],[24,30],[31,34],[38,30],[45,34],[45,37],[38,33],[31,37],[24,33],[17,37],[10,33],[3,37]] },
      { t: "poly", p: [[3,42],[10,38],[17,42],[24,38],[31,42],[38,38],[45,42],[45,45],[38,41],[31,45],[24,41],[17,45],[10,41],[3,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", mx: 1, d: [32,21,1.8] } ] },
    // Teknik denemeleri (aynı sembol, farklı çizim tekniği ve malzeme)
    aslan_saka: { ad: "Aslan (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Eğrisel hayvan üslubu: omuz ve kalçada sarmal, altın plaka", parts: [
      { t: "path", fill: 1, d: "M10 28 C10 21 17 18 25 19 C31 20 33 22 34 25 C35 30 31 33 24 33 C17 33 10 33 10 28 Z" },
      { t: "path", fill: 1, d: "M37 7 Q41 6 42 9 Q46 9 45 13 Q48 16 45 19 Q46 23 42 23 Q41 26 37 25 Q33 26 32 23 Q28 23 29 19 Q26 16 29 13 Q28 9 32 9 Q33 6 37 7 Z" },
      { t: "path", d: "M37 11 C41 11 42 14 42 16 C42 19 40 21 37 21 C34 21 32 19 32 16 C32 13 34 11 37 11 Z" },
      { t: "path", d: "M36 18 L37 19 L38 18" },
      { t: "path", fill: 1, d: "M29 30 C30 35 30 38 32 41 L36 41 L36 43 L29 43 C27 39 26 35 26 31 Z" },
      { t: "path", fill: 1, d: "M14 30 C13 35 14 39 16 41 L20 41 L20 43 L13 43 C11 39 10 35 11 30 Z" },
      { t: "path", d: "M10 27 C5 25 3 20 5 15 C6 12 9 11 11 13" },
      { t: "path", fill: 1, d: "M11 13 C13 10 16 11 15 14 C14 16 12 15 11 13 Z" },
      { t: "path", d: "M28 23 C31 23 32 26 30 28 C28 29.5 26 28 26.5 26 C27 24.5 29 24.5 29 26" },
      { t: "path", d: "M16 23 C19 23 20 26 18 28 C16 29.5 14 28 14.5 26 C15 24.5 17 24.5 17 26" },
      { t: "dot", d: [35.3,15,1] }, { t: "dot", d: [38.7,15,1] } ] },
    aslan_tas: { ad: "Aslan (Selçuklu taş kabartma)", stil: "tas", kisa: "kabartma", anlam: "Taşa oyulmuş gibi: açık yüzey, koyu gölge, ışık alan kenar", parts: [
      { t: "path", fill: 1, d: "M9 27 C9 21 15 18 24 19 C31 20 34 23 34 27 L33 32 C27 34 15 34 10 32 Z" },
      { t: "path", fill: 1, d: "M31 21 C30 15 33 10 38 9 C43 8 46 12 45 16 C47 18 45 21 43 21 L40 22 C38 24 35 25 33 25 Z" },
      { t: "path", d: "M33 12 C35 15 34 19 31 21" }, { t: "path", d: "M36 10 C38 14 37 19 34 22" }, { t: "path", d: "M39 9.5 C41 13 40 18 37 22" },
      { t: "path", d: "M45 16 L41 17" },
      { t: "path", fill: 1, d: "M30 32 L31 41 L35 41 L35 43 L28 43 L27 33 Z" },
      { t: "path", fill: 1, d: "M33 27 C36 28 38 26 40 23 L42 24 C40 28 37 31 33 31 Z" },
      { t: "path", fill: 1, d: "M13 32 L12 41 L16 41 L16 43 L9 43 L10 32 Z" },
      { t: "path", d: "M9 26 C5 22 6 15 11 13 C14 12 16 14 15 17" },
      { t: "path", fill: 1, d: "M15 17 C19 14 22 16 20 19 C18 21 15 20 15 17 Z" },
      { t: "path", d: "M12 25 C18 23 26 23 31 26" }, { t: "path", d: "M12 29 C18 28 26 28 31 30" },
      { t: "dot", d: [41.5,13.5,1.1] } ] },
    aslan_kaya: { ad: "Aslan (kaya resmi)", stil: "kaya", kisa: "petroglif", anlam: "Kayaya vurularak işlenmiş yalın siluet", parts: [
      { t: "path", fill: 1, d: "M9 27 C14 23 27 23 33 25 L32 31 C25 33 16 33 10 31 Z" },
      { t: "path", fill: 1, d: "M33 25 C33 20 36 16 40 16 C44 16 45 20 43 23 C41 26 36 27 33 25 Z" },
      { t: "path", d: "M12 30 L10 41" }, { t: "path", d: "M16 31 L17 41" }, { t: "path", d: "M28 31 L27 41" }, { t: "path", d: "M31 30 L35 40" },
      { t: "path", d: "M36 17 L34 11" }, { t: "path", d: "M40 16 L41 10" }, { t: "path", d: "M43.5 18.5 L47 15" },
      { t: "path", d: "M9 27 C5 24 5 18 8 15" } ] },
    aslan_tezhip: { ad: "Aslan (tezhip)", stil: "tezhip", kisa: "altın varak", anlam: "Kitap süslemesi gibi: altın varak üstüne ince lacivert kalem", parts: [
      { t: "path", fill: 1, d: "M40 24 Q44.3 32.4 35.3 35.3 Q32.4 44.3 24 40 Q15.6 44.3 12.7 35.3 Q3.7 32.4 8 24 Q3.7 15.6 12.7 12.7 Q15.6 3.7 24 8 Q32.4 3.7 35.3 12.7 Q44.3 15.6 40 24 Z" },
      { t: "path", d: "M24 13 C30 13 33 17 33 22 C33 28 29 33 24 34 C19 33 15 28 15 22 C15 17 18 13 24 13 Z" },
      { t: "path", d: "M17 15 C15 12 17 10 19 12" }, { t: "path", d: "M31 15 C33 12 31 10 29 12" },
      { t: "path", d: "M19 21 Q21 19.5 23 21" }, { t: "path", d: "M25 21 Q27 19.5 29 21" },
      { t: "path", fill: 1, d: "M22 26 L24 28 L26 26 Z" },
      { t: "path", d: "M24 28 L24 30 M20 31 Q24 33 28 31" },
      { t: "path", d: "M12 18 Q9 24 12 30" }, { t: "path", d: "M36 18 Q39 24 36 30" },
      { t: "dot", d: [21,21.6,0.9] }, { t: "dot", d: [27,21.6,0.9] } ] },
    geyik_saka: { ad: "Geyik (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Bacakları altında toplanmış, boynuzları sırtına uzanan Saka geyiği", parts: [
      { t: "path", fill: 1, d: "M8 30 C8 25 13 22 20 22 L30 22 C34 22 36 24 37 27 C38 31 35 33 30 33 L14 33 C10 33 8 32 8 30 Z" },
      { t: "path", fill: 1, d: "M30 22 C31 17 33 14 37 13 L44 14 C46 15 46 17 44 18 L39 19 C37 20 36 22 35 25 Z" },
      { t: "path", fill: 1, d: "M38 13 L36 9 L40.5 12 Z" },
      { t: "path", d: "M36 13 C33 9 28 8 24 9 C20 10 16 12 12 11" },
      { t: "path", d: "M30 8.6 C30 5 32 3 34.5 3.5" }, { t: "path", d: "M24 9 C23 5.5 24 3 27 2.5" }, { t: "path", d: "M18 10.5 C16.5 7 17 5 19.5 4.5" }, { t: "path", d: "M12 11 C10.5 8 11 6 13.5 5.5" },
      { t: "path", d: "M30 33 C33 36 31 39 27 39 L21 39 C20 38 21 36.5 23 36.5 L27 36.5" },
      { t: "path", d: "M14 33 C11.5 36 13 39 16.5 39 L21 39" },
      { t: "path", d: "M15 25 C18 25 19 28 17 30 C15 31.5 13 30 13.5 28 C14 26.5 16 26.5 16 28" },
      { t: "dot", d: [41,15.6,1.1] }, { t: "dot", d: [27,27.5,1.3] } ] },
    aslan_lake: { ad: "Aslan (yay lakesi)", stil: "lake", kisa: "yay işlemesi", anlam: "Yayların lake yüzeyine altınla işlenen kartuş, rumi kıvrım ve pul", parts: [
      { t: "path", d: "M24 4 C38 4 46 13 46 24 C46 35 38 44 24 44 C10 44 2 35 2 24 C2 13 10 4 24 4 Z" },
      { t: "path", fill: 1, d: "M11 26 C11 21 15 19 21 19.5 C26 20 29 19 31 18 C33 22 33 26 31 29 C26 31 18 31 13 30 C11.5 29 11 28 11 26 Z" },
      { t: "path", fill: 1, d: "M34 10 Q37.5 9.5 38.5 12 Q41.5 12.5 41 15.5 Q43 18 40.5 20 Q40.5 23 37.5 23.5 Q36 26 33 25 Q30 26 29 23 Q26.5 22 27.5 19 Q26 16 28.5 14 Q28.5 11 31.5 11 Q32 9.5 34 10 Z" },
      { t: "path", d: "M34.5 13.5 C37 13.5 38.5 15.5 38.5 17.5 C38.5 20 36.5 21.5 34.5 21.5 C32.5 21.5 31 20 31 17.5 C31 15.5 32.5 13.5 34.5 13.5 Z" },
      { t: "path", d: "M37.6 19 L39.5 19.5" },
      { t: "path", fill: 1, d: "M30 28 C32 30 34 30 36 28.5 C37 28 37.5 29.5 36.5 30.5 C34 32.5 30.5 32 28.5 30 Z" },
      { t: "path", fill: 1, d: "M27 30 L27.5 36 L30 36 L30 37 L26 37 L25 30.5 Z" },
      { t: "path", fill: 1, d: "M15 30 L14 36 L17 36 L17 37 L12.5 37 L13 30 Z" },
      { t: "path", fill: 1, d: "M19 30.5 L19.5 36 L22 36 L22 37 L18 37 L17.5 30.5 Z" },
      { t: "path", d: "M11.5 24 C7 22 6 18 9 15 C11 13 14 14 14 16.5" },
      { t: "path", fill: 1, d: "M14 16.5 C17 13 20.5 13.5 21 15.5 C18.5 15 16 16.5 14 16.5 Z" },
      { t: "path", d: "M15 25 C15 22.5 18 22 19.5 23.5 C21 25 20 27 18 27 C16.5 27 16 25.5 17.5 25" },
      { t: "path", d: "M22 25 C23 22.5 26.5 22.5 27 25 C27.5 27 25 28 24 26.5" },
      { t: "path", d: "M20 21.8 Q23 20.6 25.5 22" },
      { t: "path", fill: 1, d: "M24 40.5 C22 39.5 22 37.5 24 37 C26 37.5 26 39.5 24 40.5 Z" },
      { t: "path", d: "M16 39.5 Q20 37.5 24 39.5 Q28 37.5 32 39.5" },
      { t: "dot", d: [35.7,16.8,0.7] },
      { t: "dot", d: [44.5,24,0.8] }, { t: "dot", d: [41.8,33,0.8] }, { t: "dot", d: [34.3,39.6,0.8] }, { t: "dot", d: [13.8,39.6,0.8] }, { t: "dot", d: [6.2,33,0.8] },
      { t: "dot", d: [3.5,24,0.8] }, { t: "dot", d: [6.2,15,0.8] }, { t: "dot", d: [13.8,8.4,0.8] }, { t: "dot", d: [24,6,0.8] }, { t: "dot", d: [34.3,8.4,0.8] }, { t: "dot", d: [41.8,15,0.8] },
      { t: "dot", d: [9,33,0.7] }, { t: "dot", d: [40.5,29,0.7] }, { t: "dot", d: [21,11.5,0.7] }, { t: "dot", d: [26.5,13.5,0.6] }, { t: "dot", d: [9.5,20,0.6] } ] },
    aslan_sirma: { ad: "Aslan (sadak sırması)", stil: "sirma", kisa: "sadak işlemesi", anlam: "Sadak ve tirkeşlerin kadifesine sırma ile işlenen kabarık altın, gümüş pul", parts: [
      { t: "path", d: "M24 4 C38 4 46 13 46 24 C46 35 38 44 24 44 C10 44 2 35 2 24 C2 13 10 4 24 4 Z" },
      { t: "path", fill: 1, d: "M11 26 C11 21 15 19 21 19.5 C26 20 29 19 31 18 C33 22 33 26 31 29 C26 31 18 31 13 30 C11.5 29 11 28 11 26 Z" },
      { t: "path", fill: 1, d: "M34 10 Q37.5 9.5 38.5 12 Q41.5 12.5 41 15.5 Q43 18 40.5 20 Q40.5 23 37.5 23.5 Q36 26 33 25 Q30 26 29 23 Q26.5 22 27.5 19 Q26 16 28.5 14 Q28.5 11 31.5 11 Q32 9.5 34 10 Z" },
      { t: "path", d: "M34.5 13.5 C37 13.5 38.5 15.5 38.5 17.5 C38.5 20 36.5 21.5 34.5 21.5 C32.5 21.5 31 20 31 17.5 C31 15.5 32.5 13.5 34.5 13.5 Z" },
      { t: "path", d: "M37.6 19 L39.5 19.5" },
      { t: "path", fill: 1, d: "M30 28 C32 30 34 30 36 28.5 C37 28 37.5 29.5 36.5 30.5 C34 32.5 30.5 32 28.5 30 Z" },
      { t: "path", fill: 1, d: "M27 30 L27.5 36 L30 36 L30 37 L26 37 L25 30.5 Z" },
      { t: "path", fill: 1, d: "M15 30 L14 36 L17 36 L17 37 L12.5 37 L13 30 Z" },
      { t: "path", fill: 1, d: "M19 30.5 L19.5 36 L22 36 L22 37 L18 37 L17.5 30.5 Z" },
      { t: "path", d: "M11.5 24 C7 22 6 18 9 15 C11 13 14 14 14 16.5" },
      { t: "path", fill: 1, d: "M14 16.5 C17 13 20.5 13.5 21 15.5 C18.5 15 16 16.5 14 16.5 Z" },
      { t: "path", d: "M15 25 C15 22.5 18 22 19.5 23.5 C21 25 20 27 18 27 C16.5 27 16 25.5 17.5 25" },
      { t: "path", d: "M22 25 C23 22.5 26.5 22.5 27 25 C27.5 27 25 28 24 26.5" },
      { t: "path", d: "M20 21.8 Q23 20.6 25.5 22" },
      { t: "path", fill: 1, d: "M24 40.5 C22 39.5 22 37.5 24 37 C26 37.5 26 39.5 24 40.5 Z" },
      { t: "path", d: "M16 39.5 Q20 37.5 24 39.5 Q28 37.5 32 39.5" },
      { t: "dot", d: [35.7,16.8,0.7] },
      { t: "dot", d: [44.5,24,0.8] }, { t: "dot", d: [41.8,33,0.8] }, { t: "dot", d: [34.3,39.6,0.8] }, { t: "dot", d: [13.8,39.6,0.8] }, { t: "dot", d: [6.2,33,0.8] },
      { t: "dot", d: [3.5,24,0.8] }, { t: "dot", d: [6.2,15,0.8] }, { t: "dot", d: [13.8,8.4,0.8] }, { t: "dot", d: [24,6,0.8] }, { t: "dot", d: [34.3,8.4,0.8] }, { t: "dot", d: [41.8,15,0.8] },
      { t: "dot", d: [9,33,0.7] }, { t: "dot", d: [40.5,29,0.7] }, { t: "dot", d: [21,11.5,0.7] }, { t: "dot", d: [26.5,13.5,0.6] }, { t: "dot", d: [9.5,20,0.6] } ] },
    // Mitoloji sembolleri (öneri; docs/research/mitoloji-motifleri.md). Hayvanlar yalnız baş olarak, başlık motifleriyle aynı iplik.
    // Ok ve yay için başlık motifleri (temren, yay) kullanılır.
    okyay: { ad: "Ok ve yay", kisa: "hâkimiyet işareti", anlam: "Selçuklu fetihnamelerinin başındaki ok ve yay", parts: [
      { t: "half", p: [[24,14],[33,16],[40,21],[43,28],[47,26],[46,33],[41,29],[37,24],[32,20],[24,19]] },
      { t: "line", mx: 1, p: [[44,31],[24,42]] },
      { t: "line", p: [[24,8],[24,44]] },
      { t: "half", p: [[24,1],[31,10],[26,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25,38],[30,42],[30,47],[25,44]] },
      { t: "dot", d: [24,16.5,1.8] } ] },
    altinyay: { ad: "Altın yay ve üç ok", kisa: "ok gibi olun", anlam: "Oğuz Kağan destanı: kubbe gibi yay ve ondan yükselen üç ok (logodaki gibi)", parts: [
      { t: "half", p: [[24,29],[30.5,31],[34.5,38],[24,38]] },
      { t: "line", p: [[24,29],[24,7]] }, { t: "line", mx: 1, p: [[24,29],[13.5,10]] },
      { t: "half", p: [[24,2],[28.5,8.5],[24,7]] },
      { t: "poly", mx: 1, p: [[11,4.5],[17,8.5],[12.5,11.5]] },
      { t: "line", mx: 1, p: [[24,25],[27,22.5]] }, { t: "line", mx: 1, p: [[19,21],[22,19.5]] },
      { t: "line", mx: 1, p: [[24,41],[37,41]] },
      { t: "dot", mx: 1, d: [36,24,1.5] }, { t: "dot", d: [24,34,1.6] } ] },
    atliokcu: { ad: "Atlı okçu", kisa: "bozkırın ustası", anlam: "Sırt sırta iki at başı ve gerili yay: atlı okçuluğun amblemi", parts: [
      { t: "half", p: [[24,2],[32,4],[38,8],[40,12],[43,11],[41,15.5],[37,11.5],[31,7.5],[24,6]] },
      { t: "line", p: [[6,14.5],[42,14.5]] },
      { t: "line", p: [[24,5],[24,46]] },
      { t: "half", p: [[24,0.5],[27,5.5],[24,4.5]] },
      { t: "poly", mx: 1, p: [[25.5,46],[25.5,33],[28,25],[33,20],[40,21],[45,26],[44,30],[39,29],[34,31],[30,38],[29.5,46]] },
      { t: "line", mx: 1, p: [[30,22.5],[31,17]] },
      { t: "line", mx: 1, p: [[27,27],[29,33]] },
      { t: "dot", mx: 1, d: [37.5,24.5,1.2] } ] },
    demirkazik: { ad: "Demirkazık", kisa: "göğün direği", anlam: "Kutup Yıldızı: göğün etrafında döndüğü demir kazık", parts: [
      { t: "half", p: [[24,1.5],[27.3,4.8],[32.3,4.8],[32.3,9.7],[35.6,13],[32.3,16.3],[32.3,21.3],[27.3,21.3],[24,24.6]] },
      { t: "line", mx: 1, p: [[24,8],[29,13],[24,18]] },
      { t: "poly", p: [[22,24],[26,24],[26,44],[22,44]] },
      { t: "line", mx: 1, p: [[24,45.5],[37,45.5]] },
      { t: "poly", mx: 1, p: [[38,27],[42,31],[38,35],[34,31]] },
      { t: "line", mx: 1, p: [[26,31],[34,31]] },
      { t: "dot", d: [24,13,1.8] } ] },
    ulukayin: { ad: "Ulu Kayın", kisa: "yerden göğe eksen", anlam: "Yeri göğe bağlayan ağaç; tepesinde kartal bekler", parts: [
      { t: "half", p: [[24,12],[26,12],[27,40],[24,40]] },
      { t: "poly", mx: 1, p: [[26,30],[39,22],[39,27],[26,35]] },
      { t: "poly", mx: 1, p: [[26,20],[36,13],[36,18],[26,25]] },
      { t: "poly", mx: 1, p: [[25,40],[35,46],[30,47],[25,43]] },
      { t: "half", p: [[24,2],[30,5],[39,2],[33,9],[24,11]] },
      { t: "dot", mx: 1, d: [41,24.5,1.6] }, { t: "dot", mx: 1, d: [38,15.5,1.6] } ] },
    tug: { ad: "Tuğ", kisa: "uğur ve kut", anlam: "At kuyruklu sancak: uğurun ve kutun işareti", parts: [
      { t: "half", p: [[24,10],[25.6,10],[25.6,46],[24,46]] },
      { t: "half", p: [[24,1],[29,7],[25.5,10],[24,10]] },
      { t: "poly", p: [[13,11],[35,11],[35,14.5],[13,14.5]] },
      { t: "poly", mx: 1, p: [[30.5,14.5],[34.5,14.5],[35.5,32],[31,35]] },
      { t: "poly", mx: 1, p: [[26.5,14.5],[29.5,14.5],[30,30],[27,32]] },
      { t: "dot", mx: 1, d: [33.5,37,1.6] }, { t: "dot", mx: 1, d: [28.5,34,1.4] } ] },
    kun: { ad: "Kün", kisa: "güneş ve dirlik", anlam: "Güneş kursu: aydınlığın, sıcaklığın ve dirliğin kaynağı", parts: [
      { t: "half", p: [[24,3],[28.2,13.8],[38.9,9.1],[34.2,19.8],[45,24],[34.2,28.2],[38.9,38.9],[28.2,34.2],[24,45]] },
      { t: "line", mx: 1, p: [[24,16],[29.5,18.5],[32,24],[29.5,29.5],[24,32]] },
      { t: "line", mx: 1, p: [[24,20],[28,24],[24,28]] },
      { t: "dot", d: [24,24,2.2] } ] },
    kamdavulu: { ad: "Kam davulu", kisa: "üç dünya", anlam: "Şaman davulu: gök, yer ve yeraltı tek çemberde", parts: [
      { t: "half", p: [[24,3],[34,6],[41,14],[43,24],[41,34],[34,42],[24,45]] },
      { t: "line", mx: 1, p: [[24,7],[32,9.5],[37.5,15.5],[39,24],[37.5,32.5],[32,38.5],[24,41]] },
      { t: "line", mx: 1, p: [[24,25],[38,25]] },
      { t: "line", p: [[24,25],[24,11]] }, { t: "line", mx: 1, p: [[24,16],[29,12]] }, { t: "line", mx: 1, p: [[24,20],[31,16]] },
      { t: "line", mx: 1, p: [[24,29],[29,35],[24,37]] },
      { t: "dot", mx: 1, d: [32,13,1.4] }, { t: "dot", mx: 1, d: [33,32,1.3] } ] },
    od: { ad: "Od", kisa: "arınma", anlam: "Ateş: kötülükten arındıran, ocağı yaşatan güç", parts: [
      { t: "half", p: [[24,2],[29,10],[27,15],[33,12],[36,22],[34,30],[30,34],[24,36]] },
      { t: "line", mx: 1, p: [[24,14],[27,20],[26,26],[24,30]] },
      { t: "line", p: [[12,38],[36,45]] }, { t: "line", p: [[12,45],[36,38]] },
      { t: "dot", mx: 1, d: [37,8,1.5] }, { t: "dot", mx: 1, d: [40,16,1.2] }, { t: "dot", d: [24,24,1.6] } ] },
    balbal: { ad: "Balbal", kisa: "verilen söz", anlam: "Taş insan: kahramanın sözünü ve hatırasını taşa işleyen anıt", parts: [
      { t: "half", p: [[24,2],[29,3],[31,8],[30,15],[33,17],[34,41],[24,43]] },
      { t: "line", mx: 1, p: [[24,13.5],[28,12.5]] },
      { t: "line", mx: 1, p: [[33,20],[27,25]] },
      { t: "poly", p: [[20,21],[28,21],[27,27],[21,27]] },
      { t: "line", mx: 1, p: [[24,32],[34,32]] },
      { t: "line", p: [[30,32],[32.5,41]] },
      { t: "dot", mx: 1, d: [27,8.5,1.3] } ] },
    geyik: { ad: "Geyik", kisa: "uzun ömür ve av", anlam: "Saka kurganlarının baş figürü; yurdun sınırlarını gözeten hayvan", parts: [
      { t: "half", p: [[24,21],[28,21],[31,26],[29,34],[26,42],[24,44]] },
      { t: "poly", mx: 1, p: [[29,23],[37,20],[31.5,27]] },
      { t: "line", mx: 1, p: [[27,21],[30,14],[34,8],[39,4]] },
      { t: "line", mx: 1, p: [[30,14],[37,13]] }, { t: "line", mx: 1, p: [[33.5,9.5],[31,3.5]] }, { t: "line", mx: 1, p: [[36,6.5],[42,8.5]] },
      { t: "line", mx: 1, p: [[24,26],[26.5,30],[24,34]] },
      { t: "dot", mx: 1, d: [27.5,29,1.3] }, { t: "dot", d: [24,41,1.6] } ] },
    teke: { ad: "Teke", kisa: "zirvelere tırmanış", anlam: "Altay kaya resimlerinin dağ keçisi: sarp yolu seçen hayvan", parts: [
      { t: "half", p: [[24,20],[28,20],[30,24],[28,34],[25.5,41],[24,42]] },
      { t: "poly", mx: 1, p: [[26,20],[29,12],[33,6],[39,2.5],[44,4.5],[40,6],[35,9.5],[31.5,15],[29.5,21]] },
      { t: "line", mx: 1, p: [[30,13],[33.5,14.5]] }, { t: "line", mx: 1, p: [[33.5,8],[36.5,10]] },
      { t: "poly", mx: 1, p: [[29.5,22.5],[36,24],[30,26.5]] },
      { t: "line", p: [[24,42],[24,47]] }, { t: "line", mx: 1, p: [[25,42],[26.5,46.5]] },
      { t: "dot", mx: 1, d: [27,27,1.2] } ] },
    koc: { ad: "Koç", kisa: "yiğitlik ve hatıra", anlam: "Koçboynuzu motifinden doğan koç başı: güç, yiğitlik ve gidenin hatırası", parts: [
      { t: "half", p: [[24,14],[29,16],[30.5,26],[27.5,36],[24,42]] },
      { t: "line", mx: 1, p: [[27.5,17],[32,9],[40,9],[45.5,15],[43.5,21.5],[38,19.5],[38.5,15.5]] },
      { t: "line", mx: 1, p: [[24,30],[27,33],[24,36]] },
      { t: "dot", mx: 1, d: [27.5,23.5,1.2] }, { t: "dot", d: [24,20,1.8] } ] },
    pars: { ad: "Pars", kisa: "çeviklik ve güç", anlam: "Saka hayvan üslubunun parsı: sessiz, çevik ve güçlü avcı", parts: [
      { t: "half", p: [[24,14],[29,14],[34,18],[36,25],[34,32],[29,37],[24,39]] },
      { t: "poly", mx: 1, p: [[28,15],[33,8.5],[35.5,17]] },
      { t: "poly", mx: 1, p: [[26.5,23.5],[31.5,22],[30,26]] },
      { t: "half", p: [[24,28.5],[26.5,30.5],[24,33]] },
      { t: "line", mx: 1, p: [[24,33],[27,36]] },
      { t: "line", mx: 1, p: [[30,31.5],[40,30]] }, { t: "line", mx: 1, p: [[30,33.5],[39,36]] },
      { t: "dot", mx: 1, d: [31,18.5,1.2] }, { t: "dot", mx: 1, d: [33.5,27,1.1] }, { t: "dot", d: [24,19,1.3] } ] },
    aslan: { ad: "Aslan", kisa: "güç ve koruma", anlam: "Selçuklu sanatında gücün ve korumanın figürü", parts: [
      { t: "half", p: [[24,3],[29.7,10.1],[38.9,9.1],[37.9,18.3],[45,24],[37.9,29.7],[38.9,38.9],[29.7,37.9],[24,45]] },
      { t: "line", mx: 1, p: [[24,13],[30,15],[33,22],[31,30],[27,34],[24,35]] },
      { t: "line", mx: 1, p: [[24,27],[26.5,29.5]] },
      { t: "dot", mx: 1, d: [28,22,1.4] }, { t: "dot", d: [24,31,1.4] } ] },
    kartal: { ad: "Kartal", kisa: "göksel kudret", anlam: "Kanatları açık, başı yana dönük kartal: Uygurlarda hakanın simgesi", parts: [
      { t: "half", p: [[24,14],[27,15],[29,20],[37,14],[47,12],[44,18],[47,21],[40,24],[33,27],[30,31],[33,40],[27,37],[24,44]] },
      { t: "poly", p: [[21.5,16],[22.5,9],[27,5.5],[31.5,6.5],[35,9],[31,11],[28,11],[26.5,16]] },
      { t: "line", mx: 1, p: [[30,22],[40,16.5]] }, { t: "line", mx: 1, p: [[31,26],[41,21.5]] },
      { t: "line", mx: 1, p: [[24,32],[27,36],[24,40]] },
      { t: "dot", d: [28,8.5,1] } ] },
    oksoko: { ad: "Öksökö", kisa: "gök kapısının bekçisi", anlam: "Çift başlı kartal: göksel kudret, keskin göz ve koruma", parts: [
      { t: "poly", mx: 1, p: [[24.5,46],[24.5,30],[27,20],[33,13],[40,12],[45,16],[47,21],[44,25],[42,20],[37,21],[33,27],[28.5,36],[26.5,46]] },
      { t: "line", mx: 1, p: [[33,15.5],[40,15]] },
      { t: "line", mx: 1, p: [[42,20],[46,19.5]] },
      { t: "half", p: [[24,4],[27,8],[24,12]] },
      { t: "dot", mx: 1, d: [38,17.5,1.3] } ] },
    tulpar: { ad: "Tulpar", kisa: "kahramanlık ve hız", anlam: "Kanatlı at: kahramanın yoldaşı, özgürlüğün ve hızın simgesi", parts: [
      { t: "half", p: [[24,14],[27,14],[29,20],[28,32],[27,40],[24,42]] },
      { t: "poly", mx: 1, p: [[25.5,14.5],[28,7],[29.5,15.5]] },
      { t: "poly", mx: 1, p: [[29,22],[36,12],[38,16],[42,8],[44,14],[47,10],[45,22],[37,28],[30,28]] },
      { t: "line", mx: 1, p: [[33,25],[39,16]] }, { t: "line", mx: 1, p: [[37,27],[44,15]] },
      { t: "line", p: [[24,14],[24,21]] },
      { t: "dot", mx: 1, d: [26.8,22,1.2] }, { t: "dot", mx: 1, d: [25.6,38,1] } ] },
    grifon: { ad: "Grifon", kisa: "gök ve yerin gücü", anlam: "Kartal başlı aslan: göğün ve yerin hâkimi bir arada", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,16],[28,10],[37,11],[42,14],[46,19],[43,25],[40,20],[34,22],[30,29],[22,35],[20,42]] },
      { t: "line", p: [[22,14],[17,5]] }, { t: "line", p: [[26,11.5],[24.5,3]] },
      { t: "line", p: [[40,20],[45,19.5]] },
      { t: "line", p: [[14,33],[9,36],[6,42]] }, { t: "line", p: [[16,37],[12,41],[11,46]] },
      { t: "dot", d: [33,16,1.6] } ] },
    evren: { ad: "Evren", kalin: 1, kisa: "göksel güç", anlam: "Selçuklu çift ejderi: gövdeleri düğümlenmiş, inciyi bekleyen iki ejder", parts: [
      { t: "line", mx: 1, p: [[24,44],[30,40],[37,42],[43,36],[40,30],[32,31],[28,26],[33,22],[38,21]] },
      { t: "poly", mx: 1, p: [[38,16],[34,12],[28,12],[25,15],[30,16],[26,19.5],[32,20],[37,21.5]] },
      { t: "line", mx: 1, p: [[36,12.5],[39,6.5],[43.5,5.5]] },
      { t: "line", mx: 1, p: [[40,30],[45,27.5]] }, { t: "line", mx: 1, p: [[37,42],[40,46]] },
      { t: "half", p: [[24,1],[27.5,4.5],[24,8]] },
      { t: "half", p: [[24,39],[27.5,42.5],[24,46]] },
      { t: "dot", mx: 1, d: [33,14.5,1.1] }, { t: "dot", mx: 1, d: [38,36,1.2] }, { t: "dot", mx: 1, d: [31.5,35.5,1.1] } ] },
    dogan: { ad: "Doğan", kisa: "avcının gözü", anlam: "Başlıklı av doğanı: avcının yoldaşı, sabrın ve keskin gözün simgesi", parts: [
      { t: "poly", p: [[12,42],[13,28],[19,17],[27,11],[35,11],[41,15],[44,20],[41,24],[39,20],[34,21],[30,27],[22,33],[20,42]] },
      { t: "poly", p: [[18,18.5],[26,12],[34.5,12],[36.5,17],[30,19],[22,22.5]] },
      { t: "line", p: [[27,12],[25,5],[28.5,2]] },
      { t: "line", p: [[22,21],[34,16]] },
      { t: "line", p: [[16,33],[21,29]] }, { t: "line", p: [[15,38],[20,34]] },
      { t: "dot", d: [24.5,7,1.1] } ] },
    tugrul: { ad: "Tuğrul", kisa: "ölümsüzlük", anlam: "Zümrüdüanka: zor anda yardıma gelen, küllerinden doğan kuş", parts: [
      { t: "poly", p: [[14,44],[15,30],[20,20],[28,15],[36,16],[41,19],[44,24],[41,27],[39,23],[34,24],[30,30],[23,36],[22,44]] },
      { t: "poly", p: [[20,19],[15,8],[23,15],[23,4],[28,13],[31,3],[32,14]] },
      { t: "line", p: [[18,34],[24,30]] }, { t: "line", p: [[17,39],[23,35]] },
      { t: "dot", d: [34,20,1.5] } ] },
    rumi: { ad: "Rumi", kisa: "Selçuklu kıvrımı", anlam: "Hayvan biçimlerinin üsluplaşmasından doğan Selçuklu süsü", parts: [
      { t: "half", p: [[24,4],[31,9],[35,17],[41,14],[46,21],[42,30],[33,33],[29,41],[24,45]] },
      { t: "line", mx: 1, p: [[24,12],[29,18],[33,25],[39,22]] },
      { t: "line", mx: 1, p: [[24,36],[29,31],[36,29]] },
      { t: "dot", d: [24,25,2] }, { t: "dot", mx: 1, d: [41,21,1.4] } ] },
    cintemani: { ad: "Çintemani", kisa: "güç ve koruma", anlam: "Üç benek ve iki dalga: pars postu gibi gücün işareti", parts: [
      { t: "poly", p: [[21.5,3],[26.5,3],[30,6.5],[30,11.5],[26.5,15],[21.5,15],[18,11.5],[18,6.5]] },
      { t: "poly", mx: 1, p: [[29.5,15],[34.5,15],[38,18.5],[38,23.5],[34.5,27],[29.5,27],[26,23.5],[26,18.5]] },
      { t: "poly", p: [[3,34],[10,30],[17,34],[24,30],[31,34],[38,30],[45,34],[45,37],[38,33],[31,37],[24,33],[17,37],[10,33],[3,37]] },
      { t: "poly", p: [[3,42],[10,38],[17,42],[24,38],[31,42],[38,38],[45,42],[45,45],[38,41],[31,45],[24,41],[17,45],[10,41],[3,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", mx: 1, d: [32,21,1.8] } ] },
    // Teknik denemeleri (aynı sembol, farklı çizim tekniği ve malzeme)
    aslan_saka: { ad: "Aslan (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Eğrisel hayvan üslubu: omuz ve kalçada sarmal, altın plaka", parts: [
      { t: "path", fill: 1, d: "M10 28 C10 21 17 18 25 19 C31 20 33 22 34 25 C35 30 31 33 24 33 C17 33 10 33 10 28 Z" },
      { t: "path", fill: 1, d: "M37 7 Q41 6 42 9 Q46 9 45 13 Q48 16 45 19 Q46 23 42 23 Q41 26 37 25 Q33 26 32 23 Q28 23 29 19 Q26 16 29 13 Q28 9 32 9 Q33 6 37 7 Z" },
      { t: "path", d: "M37 11 C41 11 42 14 42 16 C42 19 40 21 37 21 C34 21 32 19 32 16 C32 13 34 11 37 11 Z" },
      { t: "path", d: "M36 18 L37 19 L38 18" },
      { t: "path", fill: 1, d: "M29 30 C30 35 30 38 32 41 L36 41 L36 43 L29 43 C27 39 26 35 26 31 Z" },
      { t: "path", fill: 1, d: "M14 30 C13 35 14 39 16 41 L20 41 L20 43 L13 43 C11 39 10 35 11 30 Z" },
      { t: "path", d: "M10 27 C5 25 3 20 5 15 C6 12 9 11 11 13" },
      { t: "path", fill: 1, d: "M11 13 C13 10 16 11 15 14 C14 16 12 15 11 13 Z" },
      { t: "path", d: "M28 23 C31 23 32 26 30 28 C28 29.5 26 28 26.5 26 C27 24.5 29 24.5 29 26" },
      { t: "path", d: "M16 23 C19 23 20 26 18 28 C16 29.5 14 28 14.5 26 C15 24.5 17 24.5 17 26" },
      { t: "dot", d: [35.3,15,1] }, { t: "dot", d: [38.7,15,1] } ] },
    aslan_tas: { ad: "Aslan (Selçuklu taş kabartma)", stil: "tas", kisa: "kabartma", anlam: "Taşa oyulmuş gibi: açık yüzey, koyu gölge, ışık alan kenar", parts: [
      { t: "path", fill: 1, d: "M9 27 C9 21 15 18 24 19 C31 20 34 23 34 27 L33 32 C27 34 15 34 10 32 Z" },
      { t: "path", fill: 1, d: "M31 21 C30 15 33 10 38 9 C43 8 46 12 45 16 C47 18 45 21 43 21 L40 22 C38 24 35 25 33 25 Z" },
      { t: "path", d: "M33 12 C35 15 34 19 31 21" }, { t: "path", d: "M36 10 C38 14 37 19 34 22" }, { t: "path", d: "M39 9.5 C41 13 40 18 37 22" },
      { t: "path", d: "M45 16 L41 17" },
      { t: "path", fill: 1, d: "M30 32 L31 41 L35 41 L35 43 L28 43 L27 33 Z" },
      { t: "path", fill: 1, d: "M33 27 C36 28 38 26 40 23 L42 24 C40 28 37 31 33 31 Z" },
      { t: "path", fill: 1, d: "M13 32 L12 41 L16 41 L16 43 L9 43 L10 32 Z" },
      { t: "path", d: "M9 26 C5 22 6 15 11 13 C14 12 16 14 15 17" },
      { t: "path", fill: 1, d: "M15 17 C19 14 22 16 20 19 C18 21 15 20 15 17 Z" },
      { t: "path", d: "M12 25 C18 23 26 23 31 26" }, { t: "path", d: "M12 29 C18 28 26 28 31 30" },
      { t: "dot", d: [41.5,13.5,1.1] } ] },
    aslan_kaya: { ad: "Aslan (kaya resmi)", stil: "kaya", kisa: "petroglif", anlam: "Kayaya vurularak işlenmiş yalın siluet", parts: [
      { t: "path", fill: 1, d: "M9 27 C14 23 27 23 33 25 L32 31 C25 33 16 33 10 31 Z" },
      { t: "path", fill: 1, d: "M33 25 C33 20 36 16 40 16 C44 16 45 20 43 23 C41 26 36 27 33 25 Z" },
      { t: "path", d: "M12 30 L10 41" }, { t: "path", d: "M16 31 L17 41" }, { t: "path", d: "M28 31 L27 41" }, { t: "path", d: "M31 30 L35 40" },
      { t: "path", d: "M36 17 L34 11" }, { t: "path", d: "M40 16 L41 10" }, { t: "path", d: "M43.5 18.5 L47 15" },
      { t: "path", d: "M9 27 C5 24 5 18 8 15" } ] },
    aslan_tezhip: { ad: "Aslan (tezhip)", stil: "tezhip", kisa: "altın varak", anlam: "Kitap süslemesi gibi: altın varak üstüne ince lacivert kalem", parts: [
      { t: "path", fill: 1, d: "M40 24 Q44.3 32.4 35.3 35.3 Q32.4 44.3 24 40 Q15.6 44.3 12.7 35.3 Q3.7 32.4 8 24 Q3.7 15.6 12.7 12.7 Q15.6 3.7 24 8 Q32.4 3.7 35.3 12.7 Q44.3 15.6 40 24 Z" },
      { t: "path", d: "M24 13 C30 13 33 17 33 22 C33 28 29 33 24 34 C19 33 15 28 15 22 C15 17 18 13 24 13 Z" },
      { t: "path", d: "M17 15 C15 12 17 10 19 12" }, { t: "path", d: "M31 15 C33 12 31 10 29 12" },
      { t: "path", d: "M19 21 Q21 19.5 23 21" }, { t: "path", d: "M25 21 Q27 19.5 29 21" },
      { t: "path", fill: 1, d: "M22 26 L24 28 L26 26 Z" },
      { t: "path", d: "M24 28 L24 30 M20 31 Q24 33 28 31" },
      { t: "path", d: "M12 18 Q9 24 12 30" }, { t: "path", d: "M36 18 Q39 24 36 30" },
      { t: "dot", d: [21,21.6,0.9] }, { t: "dot", d: [27,21.6,0.9] } ] },
    geyik_saka: { ad: "Geyik (Saka altın plaka)", stil: "altin", kisa: "hayvan üslubu", anlam: "Bacakları altında toplanmış, boynuzları sırtına uzanan Saka geyiği", parts: [
      { t: "path", fill: 1, d: "M8 30 C8 25 13 22 20 22 L30 22 C34 22 36 24 37 27 C38 31 35 33 30 33 L14 33 C10 33 8 32 8 30 Z" },
      { t: "path", fill: 1, d: "M30 22 C31 17 33 14 37 13 L44 14 C46 15 46 17 44 18 L39 19 C37 20 36 22 35 25 Z" },
      { t: "path", fill: 1, d: "M38 13 L36 9 L40.5 12 Z" },
      { t: "path", d: "M36 13 C33 9 28 8 24 9 C20 10 16 12 12 11" },
      { t: "path", d: "M30 8.6 C30 5 32 3 34.5 3.5" }, { t: "path", d: "M24 9 C23 5.5 24 3 27 2.5" }, { t: "path", d: "M18 10.5 C16.5 7 17 5 19.5 4.5" }, { t: "path", d: "M12 11 C10.5 8 11 6 13.5 5.5" },
      { t: "path", d: "M30 33 C33 36 31 39 27 39 L21 39 C20 38 21 36.5 23 36.5 L27 36.5" },
      { t: "path", d: "M14 33 C11.5 36 13 39 16.5 39 L21 39" },
      { t: "path", d: "M15 25 C18 25 19 28 17 30 C15 31.5 13 30 13.5 28 C14 26.5 16 26.5 16 28" },
      { t: "dot", d: [41,15.6,1.1] }, { t: "dot", d: [27,27.5,1.3] } ] },
    aslan_lake: { ad: "Aslan (yay lakesi)", stil: "lake", kisa: "yay işlemesi", anlam: "Yayların lake yüzeyine altınla işlenen kartuş, rumi kıvrım ve pul", parts: [
      { t: "path", d: "M24 4 C38 4 46 13 46 24 C46 35 38 44 24 44 C10 44 2 35 2 24 C2 13 10 4 24 4 Z" },
      { t: "path", fill: 1, d: "M11 26 C11 21 15 19 21 19.5 C26 20 29 19 31 18 C33 22 33 26 31 29 C26 31 18 31 13 30 C11.5 29 11 28 11 26 Z" },
      { t: "path", fill: 1, d: "M34 10 Q37.5 9.5 38.5 12 Q41.5 12.5 41 15.5 Q43 18 40.5 20 Q40.5 23 37.5 23.5 Q36 26 33 25 Q30 26 29 23 Q26.5 22 27.5 19 Q26 16 28.5 14 Q28.5 11 31.5 11 Q32 9.5 34 10 Z" },
      { t: "path", d: "M34.5 13.5 C37 13.5 38.5 15.5 38.5 17.5 C38.5 20 36.5 21.5 34.5 21.5 C32.5 21.5 31 20 31 17.5 C31 15.5 32.5 13.5 34.5 13.5 Z" },
      { t: "path", d: "M37.6 19 L39.5 19.5" },
      { t: "path", fill: 1, d: "M30 28 C32 30 34 30 36 28.5 C37 28 37.5 29.5 36.5 30.5 C34 32.5 30.5 32 28.5 30 Z" },
      { t: "path", fill: 1, d: "M27 30 L27.5 36 L30 36 L30 37 L26 37 L25 30.5 Z" },
      { t: "path", fill: 1, d: "M15 30 L14 36 L17 36 L17 37 L12.5 37 L13 30 Z" },
      { t: "path", fill: 1, d: "M19 30.5 L19.5 36 L22 36 L22 37 L18 37 L17.5 30.5 Z" },
      { t: "path", d: "M11.5 24 C7 22 6 18 9 15 C11 13 14 14 14 16.5" },
      { t: "path", fill: 1, d: "M14 16.5 C17 13 20.5 13.5 21 15.5 C18.5 15 16 16.5 14 16.5 Z" },
      { t: "path", d: "M15 25 C15 22.5 18 22 19.5 23.5 C21 25 20 27 18 27 C16.5 27 16 25.5 17.5 25" },
      { t: "path", d: "M22 25 C23 22.5 26.5 22.5 27 25 C27.5 27 25 28 24 26.5" },
      { t: "path", d: "M20 21.8 Q23 20.6 25.5 22" },
      { t: "path", fill: 1, d: "M24 40.5 C22 39.5 22 37.5 24 37 C26 37.5 26 39.5 24 40.5 Z" },
      { t: "path", d: "M16 39.5 Q20 37.5 24 39.5 Q28 37.5 32 39.5" },
      { t: "dot", d: [35.7,16.8,0.7] },
      { t: "dot", d: [44.5,24,0.8] }, { t: "dot", d: [41.8,33,0.8] }, { t: "dot", d: [34.3,39.6,0.8] }, { t: "dot", d: [13.8,39.6,0.8] }, { t: "dot", d: [6.2,33,0.8] },
      { t: "dot", d: [3.5,24,0.8] }, { t: "dot", d: [6.2,15,0.8] }, { t: "dot", d: [13.8,8.4,0.8] }, { t: "dot", d: [24,6,0.8] }, { t: "dot", d: [34.3,8.4,0.8] }, { t: "dot", d: [41.8,15,0.8] },
      { t: "dot", d: [9,33,0.7] }, { t: "dot", d: [40.5,29,0.7] }, { t: "dot", d: [21,11.5,0.7] }, { t: "dot", d: [26.5,13.5,0.6] }, { t: "dot", d: [9.5,20,0.6] } ] },
    aslan_sirma: { ad: "Aslan (sadak sırması)", stil: "sirma", kisa: "sadak işlemesi", anlam: "Sadak ve tirkeşlerin kadifesine sırma ile işlenen kabarık altın, gümüş pul", parts: [
      { t: "path", d: "M24 4 C38 4 46 13 46 24 C46 35 38 44 24 44 C10 44 2 35 2 24 C2 13 10 4 24 4 Z" },
      { t: "path", fill: 1, d: "M11 26 C11 21 15 19 21 19.5 C26 20 29 19 31 18 C33 22 33 26 31 29 C26 31 18 31 13 30 C11.5 29 11 28 11 26 Z" },
      { t: "path", fill: 1, d: "M34 10 Q37.5 9.5 38.5 12 Q41.5 12.5 41 15.5 Q43 18 40.5 20 Q40.5 23 37.5 23.5 Q36 26 33 25 Q30 26 29 23 Q26.5 22 27.5 19 Q26 16 28.5 14 Q28.5 11 31.5 11 Q32 9.5 34 10 Z" },
      { t: "path", d: "M34.5 13.5 C37 13.5 38.5 15.5 38.5 17.5 C38.5 20 36.5 21.5 34.5 21.5 C32.5 21.5 31 20 31 17.5 C31 15.5 32.5 13.5 34.5 13.5 Z" },
      { t: "path", d: "M37.6 19 L39.5 19.5" },
      { t: "path", fill: 1, d: "M30 28 C32 30 34 30 36 28.5 C37 28 37.5 29.5 36.5 30.5 C34 32.5 30.5 32 28.5 30 Z" },
      { t: "path", fill: 1, d: "M27 30 L27.5 36 L30 36 L30 37 L26 37 L25 30.5 Z" },
      { t: "path", fill: 1, d: "M15 30 L14 36 L17 36 L17 37 L12.5 37 L13 30 Z" },
      { t: "path", fill: 1, d: "M19 30.5 L19.5 36 L22 36 L22 37 L18 37 L17.5 30.5 Z" },
      { t: "path", d: "M11.5 24 C7 22 6 18 9 15 C11 13 14 14 14 16.5" },
      { t: "path", fill: 1, d: "M14 16.5 C17 13 20.5 13.5 21 15.5 C18.5 15 16 16.5 14 16.5 Z" },
      { t: "path", d: "M15 25 C15 22.5 18 22 19.5 23.5 C21 25 20 27 18 27 C16.5 27 16 25.5 17.5 25" },
      { t: "path", d: "M22 25 C23 22.5 26.5 22.5 27 25 C27.5 27 25 28 24 26.5" },
      { t: "path", d: "M20 21.8 Q23 20.6 25.5 22" },
      { t: "path", fill: 1, d: "M24 40.5 C22 39.5 22 37.5 24 37 C26 37.5 26 39.5 24 40.5 Z" },
      { t: "path", d: "M16 39.5 Q20 37.5 24 39.5 Q28 37.5 32 39.5" },
      { t: "dot", d: [35.7,16.8,0.7] },
      { t: "dot", d: [44.5,24,0.8] }, { t: "dot", d: [41.8,33,0.8] }, { t: "dot", d: [34.3,39.6,0.8] }, { t: "dot", d: [13.8,39.6,0.8] }, { t: "dot", d: [6.2,33,0.8] },
      { t: "dot", d: [3.5,24,0.8] }, { t: "dot", d: [6.2,15,0.8] }, { t: "dot", d: [13.8,8.4,0.8] }, { t: "dot", d: [24,6,0.8] }, { t: "dot", d: [34.3,8.4,0.8] }, { t: "dot", d: [41.8,15,0.8] },
      { t: "dot", d: [9,33,0.7] }, { t: "dot", d: [40.5,29,0.7] }, { t: "dot", d: [21,11.5,0.7] }, { t: "dot", d: [26.5,13.5,0.6] }, { t: "dot", d: [9.5,20,0.6] } ] },
  };

  const mirX = (pts) => pts.map(([x, y]) => [2 * C - x, y]);
  const mirY = (pts) => pts.map(([x, y]) => [x, 2 * C - y]);
  const pathOf = (pts, close) => "M" + pts.map((q) => q.join(" ")).join("L") + (close ? "Z" : "");
  const variants = (pts, mx, my) => {
    const out = [pts];
    if (mx) out.push(mirX(pts));
    if (my) out.slice().forEach((v) => out.push(mirY(v)));
    return out;
  };
  const el = (name, attrs) => {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  /** Motifi bir <g> olarak üretir. Sınıflar: .m-cizgi (çizilecek), .m-dolgu (boyanacak), .m-goz (belirecek). */
  function motif(key) {
    const def = M[key];
    const g = el("g", { class: "motif" + (def.kalin ? " kalin" : "") + (def.stil ? " stil-" + def.stil : ""), "data-motif": key });
    const strokes = [], fills = [], dots = [];
    def.parts.forEach((part) => {
      if (part.t === "half") {
        const half = part.p, other = mirX(half);
        fills.push(pathOf(half.concat(other.slice().reverse().slice(1)), true));
        strokes.push(pathOf(half), pathOf(other));
      } else if (part.t === "poly") {
        variants(part.p, part.mx, part.my).forEach((v) => { fills.push(pathOf(v, true)); strokes.push(pathOf(v, true)); });
      } else if (part.t === "line") {
        variants(part.p, part.mx, part.my).forEach((v) => strokes.push(pathOf(v)));
      } else if (part.t === "path") {
        // eğri çizim (teknik denemeleri): d = SVG yol verisi; fill: 1 ise içi de boyanır
        if (part.fill) fills.push(part.d);
        strokes.push(part.d);
      } else if (part.t === "dot") {
        const [x, y, r] = part.d;
        const base = [[x, y]];
        variants(base, part.mx, part.my).forEach(([[px, py]]) => dots.push(pathOf([[px, py - r], [px + r, py], [px, py + r], [px - r, py]], true)));
      }
    });
    fills.forEach((d) => { g.appendChild(el("path", { d, class: "m-dolgu" })); g.appendChild(el("path", { d, class: "m-dokuma", fill: "url(#p-dokuma)" })); });
    // çift kontur (nakış gibi): önce koyu alt iplik, üstüne altın iplik; ikisi birlikte çizilir ve silinir
    strokes.forEach((d, i) => { const p = el("path", { d, class: "m-cizgi m-alt", pathLength: "1" }); p.style.setProperty("--i", i); g.appendChild(p); });
    strokes.forEach((d, i) => { const p = el("path", { d, class: "m-cizgi", pathLength: "1" }); p.style.setProperty("--i", i); g.appendChild(p); });
    dots.forEach((d, i) => { const p = el("path", { d, class: "m-goz" }); p.style.setProperty("--i", i); g.appendChild(p); });
    return g;
  }

  /** Tek başına bir motif SVG'si. */
  function motifSvg(key, size, cls) {
    const s = el("svg", { viewBox: "0 0 48 48", width: size, height: size, class: "motif-svg " + (cls || ""), "aria-hidden": "true", focusable: "false" });
    s.appendChild(motif(key));
    return s;
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const draw = (svg) => requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add("ciz")));

  // Dokuma deseni bir kez belgeye eklenir (renkler sabit: currentColor <pattern> içine akmaz).
  function defs() {
    if (document.getElementById("p-dokuma")) return;
    const s = el("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });
    s.innerHTML = '<defs><pattern id="p-dokuma" width="2" height="2" patternUnits="userSpaceOnUse">' +
      '<path d="M0 .5h2" stroke="#F3E3C3" stroke-opacity=".22" stroke-width=".45"/>' +
      '<path d="M0 1.5h2" stroke="#000" stroke-opacity=".14" stroke-width=".45"/></pattern></defs>';
    document.body.appendChild(s);
  }

  /* ---------- 1) Ürün kartı: üzerine gelince kartın kenarında işleme belirir ---------- */
  function cards() {
    document.querySelectorAll(".card[data-motif]:not([data-motif-hazir])").forEach((card) => {
      card.dataset.motifHazir = "1";
      const key = card.dataset.motif, def = M[key];
      if (!def) return;
      const o = el("svg", { class: "kart-cizim", "aria-hidden": "true", focusable: "false" });
      const cap = document.createElement("span");
      cap.className = "kart-anlam";
      cap.setAttribute("aria-hidden", "true");
      cap.textContent = def.ad + ": " + def.kisa;
      card.append(o, cap);
      const build = () => {
        // Katman kartın kenar kutusuyla birebir (CSS: -1px, +2px). Çerçeve kartın kendi kenar çizgisinde;
        // köşe motiflerinin merkezi tam kartın köşesinde, kenar motiflerinin merkezi tam kenarın ortasında.
        // Boyutlar, içeri uzanan kısım görsel çerçevesine (kenardan 13px içeride) değmeyecek şekilde seçildi.
        const w = card.offsetWidth, h = card.offsetHeight, e = 0.75, KOSE = 22, KENAR = 16;
        // kenar ortalarında ürüne özgü ek motifler (data-ek), yoksa ürünün kendi simgesi
        const ek = (card.dataset.ek || "").split(/\s+/).filter((k) => M[k]);
        const yan = ek[0] || key, alt = ek[1] || ek[0] || key;
        o.setAttribute("viewBox", `0 0 ${w} ${h}`);
        o.innerHTML = "";
        const half = [[w / 2, e], [w - e, e], [w - e, h - e], [w / 2, h - e]];
        const left = half.map(([x, y]) => [w - x, y]);
        [half, left].forEach((pts) => o.appendChild(el("path", { d: pathOf(pts), class: "m-cizgi cerceve", pathLength: "1" })));
        const koy = (cx, cy, size, n, k) => {
          const sv = el("svg", { x: cx - size / 2, y: cy - size / 2, width: size, height: size, viewBox: "0 0 48 48", class: "kose-motif" });
          sv.style.setProperty("--k", n);
          sv.appendChild(motif(k));
          o.appendChild(sv);
        };
        koy(0, 0, KOSE, 0, key); koy(w, 0, KOSE, 1, key); koy(0, h, KOSE, 2, key); koy(w, h, KOSE, 3, key);
        koy(0, h / 2, KENAR, 1, yan); koy(w, h / 2, KENAR, 2, yan); koy(w / 2, h, KENAR, 3, alt);
      };
      let silZaman = 0;
      const on = () => { clearTimeout(silZaman); build(); o.classList.remove("ciz"); card.classList.add("cizili"); if (reduced) o.classList.add("ciz"); else draw(o); };
      // ayrılınca hızlı kaybolur (0,18 sn); bir sonraki kartın açılışını beklemez
      const off = () => { card.classList.remove("cizili"); silZaman = setTimeout(() => o.classList.remove("ciz"), 200); };
      card.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") on(); });
      card.addEventListener("pointerleave", off);
      card.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) on(); });
      card.addEventListener("focusout", off);
    });
  }

  /* ---------- 3) Görünür olunca bir kez çizilen motifler (başlıklar, ürün sayfası) ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const s = e.target;
    if (reduced) s.classList.add("ciz"); else setTimeout(() => s.classList.add("ciz"), +(s.dataset.gecikme || 0));
    io.unobserve(s);
  }), { threshold: 0.4 });
  function onView() {
    document.querySelectorAll("[data-ciz]:not([data-ciz-hazir])").forEach((host) => {
      host.dataset.cizHazir = "1";
      if (!M[host.dataset.ciz]) return;
      const s = motifSvg(host.dataset.ciz, host.dataset.boyut || 40, "");
      if (host.dataset.gecikme) s.dataset.gecikme = host.dataset.gecikme;
      host.appendChild(s);
      io.observe(s);
    });
  }

  function kemerler() {
    document.querySelectorAll(".kemer:not([data-kemer-hazir])").forEach((k) => {
      k.dataset.kemerHazir = "1";
      k.addEventListener("pointerenter", () => {
        const s = k.querySelector(".kemer-simge .motif-svg"); if (!s || reduced) return;
        s.classList.remove("ciz"); void s.getBoundingClientRect(); draw(s);
      });
    });
  }

  // 3D görüntüleyici yalnızca 3D bölümü olan sayfada yüklenir (PERF-05); enhanced navigation yeni <script> çalıştırmadığı için buradan.
  function model3d() {
    if (!document.querySelector("[data-model3d]")) return;
    if (window.Model3D) { window.Model3D.boot(); return; }
    if (document.getElementById("js-model3d")) return;
    const s = document.createElement("script"); s.id = "js-model3d"; s.src = "/js/model3d.js"; document.head.appendChild(s);
  }
  function init() { defs(); cards(); onView(); kemerler(); model3d(); }
  window.Motif = { M, motif, motifSvg, init };
  init();
  // Blazor enhanced navigation sayfa içeriğini fetch ile değiştirir; yeni içerik için yeniden tara.
  if (window.Blazor && typeof window.Blazor.addEventListener === "function") window.Blazor.addEventListener("enhancedload", init);
})();
