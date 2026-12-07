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
    // Mitoloji sembolleri (öneri; docs/research/mitoloji-motifleri.md). Aynı ızgara, kalın iplik, dolgun gövdeler.
    hakanyay: { ad: "Yay", kalin: 1, kisa: "hâkimiyet ve gök kubbe", anlam: "Eski Türklerde hükümdarlığın ve göğün işareti", parts: [
      { t: "half", p: [[24,6],[34,9],[41,15],[44,22],[47,20],[46,28],[41.5,24.5],[38.5,19],[33,14],[24,12]] },
      { t: "line", mx: 1, p: [[24,9],[33,11.5],[39.5,17],[42.5,23]] },
      { t: "poly", p: [[21,7],[27,7],[27,15],[21,15]] },
      { t: "line", p: [[5,28],[43,28]] },
      { t: "half", p: [[24,31],[28.5,36],[24,41]] },
      { t: "dot", mx: 1, d: [14,35,1.8] }, { t: "dot", d: [24,11,1.6] } ] },
    elciok: { ad: "Ok", kalin: 1, kisa: "söz ve haber", anlam: "Elçinin taşıdığı ok: sözün ve bağlılığın işareti", parts: [
      { t: "line", p: [[24,14],[24,40]] },
      { t: "half", p: [[24,1],[33,12],[28,12],[27,16],[24,16]] },
      { t: "poly", p: [[16,20],[32,20],[32,30],[16,30]] },
      { t: "line", p: [[19,25],[29,25]] },
      { t: "poly", mx: 1, p: [[25,33],[33,40],[33,47],[25,41]] },
      { t: "dot", d: [24,9,1.6] }, { t: "dot", mx: 1, d: [19,25,1.4] } ] },
    okyay: { ad: "Ok ve yay", kalin: 1, kisa: "hâkimiyet işareti", anlam: "Selçuklu fetihnamelerinin başındaki ok ve yay", parts: [
      { t: "half", p: [[24,14],[33,16],[40,21],[43,28],[47,26],[46,33],[41,29],[37,24],[32,20],[24,19]] },
      { t: "line", mx: 1, p: [[44,31],[24,42]] },
      { t: "line", p: [[24,8],[24,44]] },
      { t: "half", p: [[24,1],[31,10],[26,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25,38],[30,42],[30,47],[25,44]] },
      { t: "dot", d: [24,16.5,1.8] } ] },
    altinyay: { ad: "Altın yay ve üç ok", kalin: 1, kisa: "ok gibi olun", anlam: "Oğuz Kağan destanı: yay hükümdarlık, oklar elçilik", parts: [
      { t: "half", p: [[24,2],[33,5],[40,10],[43,16],[47,14],[46,21],[41,17],[37,12],[32,9],[24,7]] },
      { t: "line", p: [[24,22],[24,46]] }, { t: "line", mx: 1, p: [[16,46],[20,24]] },
      { t: "half", p: [[24,13],[29,22],[24,20]] },
      { t: "poly", mx: 1, p: [[21,15],[24,24],[17,22]] },
      { t: "poly", mx: 1, p: [[24.8,40],[28,43],[28,47],[24.8,45]] },
      { t: "dot", d: [24,4.5,1.6] } ] },
    demirkazik: { ad: "Demirkazık", kalin: 1, kisa: "göğün direği", anlam: "Kutup Yıldızı: göğün etrafında döndüğü demir kazık", parts: [
      { t: "half", p: [[24,1.5],[27.3,4.8],[32.3,4.8],[32.3,9.7],[35.6,13],[32.3,16.3],[32.3,21.3],[27.3,21.3],[24,24.6]] },
      { t: "line", mx: 1, p: [[24,8],[29,13],[24,18]] },
      { t: "poly", p: [[22,24],[26,24],[26,44],[22,44]] },
      { t: "line", mx: 1, p: [[24,45.5],[37,45.5]] },
      { t: "poly", mx: 1, p: [[38,27],[42,31],[38,35],[34,31]] },
      { t: "line", mx: 1, p: [[26,31],[34,31]] },
      { t: "dot", d: [24,13,1.8] } ] },
    ulukayin: { ad: "Ulu Kayın", kalin: 1, kisa: "yerden göğe eksen", anlam: "Yeri göğe bağlayan ağaç; tepesinde kartal bekler", parts: [
      { t: "half", p: [[24,12],[26,12],[27,40],[24,40]] },
      { t: "poly", mx: 1, p: [[26,30],[39,22],[39,27],[26,35]] },
      { t: "poly", mx: 1, p: [[26,20],[36,13],[36,18],[26,25]] },
      { t: "poly", mx: 1, p: [[25,40],[35,46],[30,47],[25,43]] },
      { t: "half", p: [[24,2],[30,5],[39,2],[33,9],[24,11]] },
      { t: "dot", mx: 1, d: [41,24.5,1.6] }, { t: "dot", mx: 1, d: [38,15.5,1.6] } ] },
    tug: { ad: "Tuğ", kalin: 1, kisa: "uğur ve kut", anlam: "At kuyruklu sancak: uğurun ve kutun işareti", parts: [
      { t: "half", p: [[24,10],[25.6,10],[25.6,46],[24,46]] },
      { t: "half", p: [[24,1],[29,7],[25.5,10],[24,10]] },
      { t: "poly", p: [[13,11],[35,11],[35,14.5],[13,14.5]] },
      { t: "poly", mx: 1, p: [[30.5,14.5],[34.5,14.5],[35.5,32],[31,35]] },
      { t: "poly", mx: 1, p: [[26.5,14.5],[29.5,14.5],[30,30],[27,32]] },
      { t: "dot", mx: 1, d: [33.5,37,1.6] }, { t: "dot", mx: 1, d: [28.5,34,1.4] } ] },
    geyik: { ad: "Geyik", kalin: 1, kisa: "uzun ömür ve av", anlam: "Saka kurganlarının baş figürü; yurdun sınırlarını gözeten hayvan", parts: [
      { t: "poly", p: [[10,23],[34,23],[34,32],[10,32]] },
      { t: "poly", p: [[29,23],[33,13],[41,13],[42,17],[37,18],[35,23]] },
      { t: "poly", p: [[11,32],[14,32],[14,43],[11,43]] }, { t: "poly", p: [[16,32],[19,32],[19,43],[16,43]] },
      { t: "poly", p: [[26,32],[29,32],[29,43],[26,43]] }, { t: "poly", p: [[31,32],[34,32],[34,43],[31,43]] },
      { t: "line", p: [[35,13],[32,7],[27,4]] }, { t: "line", p: [[33.5,10],[29,10]] }, { t: "line", p: [[30,5],[29,1.5]] },
      { t: "line", p: [[38,13],[40,6],[45,2]] }, { t: "line", p: [[39.5,8.5],[45,8.5]] }, { t: "line", p: [[42,4.5],[41,1]] },
      { t: "line", p: [[12,27.5],[32,27.5]] },
      { t: "line", p: [[10,24],[7,20]] },
      { t: "dot", d: [38,15.5,1.2] } ] },
    oksoko: { ad: "Öksökö", kalin: 1, kisa: "gök kapısının bekçisi", anlam: "Çift başlı kartal: göksel kudret, keskin göz ve koruma", parts: [
      { t: "half", p: [[24,13],[28,13],[30,18],[37,14],[42,15],[47,19],[43,21],[46,24],[40,25],[34,28],[30,31],[34,41],[28,38],[24,45]] },
      { t: "poly", mx: 1, p: [[26,13.5],[29,13.5],[31.5,8],[28.5,7]] },
      { t: "poly", mx: 1, p: [[28.5,7],[33,3.5],[38.5,5.5],[34,8.5],[31.5,8.5]] },
      { t: "line", mx: 1, p: [[24,19],[28,23.5],[24,28]] },
      { t: "line", mx: 1, p: [[33,21],[41,19]] },
      { t: "dot", mx: 1, d: [32,6,1.1] }, { t: "dot", d: [24,23.5,1.8] } ] },
    tulpar: { ad: "Tulpar", kalin: 1, kisa: "kahramanlık ve hız", anlam: "Kanatlı at: kahramanın yoldaşı, özgürlüğün ve hızın simgesi", parts: [
      { t: "poly", p: [[12,25],[32,25],[34,32],[12,32]] },
      { t: "poly", p: [[28,25],[33,15],[40,12],[44,16],[38,19],[35,25]] },
      { t: "poly", p: [[16,25],[11,9],[17,13],[19,4],[24,13],[28,6],[29,25]] },
      { t: "poly", p: [[13,32],[16,32],[12,43],[9,43]] }, { t: "poly", p: [[18,32],[21,32],[21,43],[18,43]] },
      { t: "poly", p: [[27,32],[30,32],[30,43],[27,43]] }, { t: "poly", p: [[31,32],[34,32],[38.5,42],[35.5,43]] },
      { t: "poly", p: [[12,26],[6,30],[4,41],[9,33]] },
      { t: "line", p: [[18,22],[15,13]] }, { t: "line", p: [[23,22],[21,10]] },
      { t: "line", p: [[33,16],[30,21]] },
      { t: "dot", d: [39,15,1.2] } ] },
    evren: { ad: "Evren", kalin: 1, kisa: "göksel güç", anlam: "Selçuklu çift ejderi: gök düzeninin koruyucusu, karanlıkla savaşan güç", parts: [
      { t: "line", mx: 1, p: [[24,40],[30,36],[36,38],[40,32],[36,26],[30,28],[28,22],[32,17],[37,14]] },
      { t: "poly", mx: 1, p: [[35,10],[46,6],[43,12],[46,16],[36,15]] },
      { t: "half", p: [[24,4],[28.5,9.5],[24,15]] },
      { t: "half", p: [[24,36],[28,40.5],[24,45]] },
      { t: "dot", mx: 1, d: [37,32,1.4] }, { t: "dot", mx: 1, d: [30.5,31.5,1.2] }, { t: "dot", mx: 1, d: [40,10.5,1.1] } ] },
    grifon: { ad: "Grifon", kalin: 1, kisa: "gök ve yerin gücü", anlam: "Kartal başlı aslan: göğün ve yerin hâkimi bir arada", parts: [
      { t: "poly", p: [[13,26],[33,26],[33,34],[13,34]] },
      { t: "poly", p: [[29,26],[33,16],[38,13],[45,16],[39,19],[35,26]] },
      { t: "poly", p: [[18,26],[15,10],[22,16],[25,7],[29,18],[28,26]] },
      { t: "poly", p: [[14,34],[17,34],[17,43],[13,43]] }, { t: "poly", p: [[19,34],[22,34],[22,43],[19,43]] },
      { t: "poly", p: [[27,34],[30,34],[30,43],[27,43]] }, { t: "poly", p: [[31,34],[34,34],[35,43],[31,43]] },
      { t: "line", p: [[45,16],[43,21]] }, { t: "line", p: [[34,15],[33,9]] },
      { t: "line", p: [[13,28],[8,24],[6,17]] },
      { t: "dot", d: [6,15,1.8] }, { t: "dot", d: [38.5,15.5,1.2] } ] },
    aslan: { ad: "Aslan", kalin: 1, kisa: "güç ve koruma", anlam: "Selçuklu sanatında gücün ve korumanın figürü", parts: [
      { t: "poly", p: [[9,27],[29,27],[29,35],[9,35]] },
      { t: "poly", p: [[44,20],[40,23],[39.5,28],[35,26],[30.5,28],[30,23],[26,20],[30,17],[30.5,12],[35,14],[39.5,12],[40,17]] },
      { t: "line", p: [[35,16.5],[38.5,20],[35,23.5],[31.5,20],[35,16.5]] },
      { t: "poly", p: [[10,35],[13,35],[13,44],[10,44]] }, { t: "poly", p: [[15,35],[18,35],[18,44],[15,44]] },
      { t: "poly", p: [[23,35],[26,35],[26,44],[23,44]] }, { t: "poly", p: [[27,35],[30,35],[30,44],[27,44]] },
      { t: "line", p: [[9,28],[5,23],[7,17]] },
      { t: "dot", d: [7,15.5,1.8] }, { t: "dot", d: [35,20,1.2] } ] },
    tugrul: { ad: "Tuğrul", kalin: 1, kisa: "ölümsüzlük", anlam: "Zümrüdüanka: zor anda yardıma gelen, küllerinden doğan kuş", parts: [
      { t: "half", p: [[24,10],[27,12],[28,17],[35,10],[45,7],[42,15],[46,16],[38,22],[30,25],[29,31],[24,33]] },
      { t: "half", p: [[24,3],[27.5,6.5],[24,10]] },
      { t: "line", mx: 1, p: [[24,3],[28,0.5]] },
      { t: "line", mx: 1, p: [[30,18],[40,11]] },
      { t: "poly", mx: 1, p: [[25.5,33],[29,33],[35,45],[31,46]] }, { t: "half", p: [[24,33],[25.5,33],[25.5,46],[24,46]] },
      { t: "dot", mx: 1, d: [33,46,1.6] } ] },
    rumi: { ad: "Rumi", kalin: 1, kisa: "Selçuklu kıvrımı", anlam: "Hayvan biçimlerinin üsluplaşmasından doğan Selçuklu süsü", parts: [
      { t: "half", p: [[24,4],[31,9],[35,17],[41,14],[46,21],[42,30],[33,33],[29,41],[24,45]] },
      { t: "line", mx: 1, p: [[24,12],[29,18],[33,25],[39,22]] },
      { t: "line", mx: 1, p: [[24,36],[29,31],[36,29]] },
      { t: "dot", d: [24,25,2] }, { t: "dot", mx: 1, d: [41,21,1.4] } ] },
    cintemani: { ad: "Çintemani", kalin: 1, kisa: "güç ve koruma", anlam: "Üç benek ve iki dalga: pars postu gibi gücün işareti", parts: [
      { t: "poly", p: [[21.5,3],[26.5,3],[30,6.5],[30,11.5],[26.5,15],[21.5,15],[18,11.5],[18,6.5]] },
      { t: "poly", mx: 1, p: [[29.5,15],[34.5,15],[38,18.5],[38,23.5],[34.5,27],[29.5,27],[26,23.5],[26,18.5]] },
      { t: "poly", p: [[3,34],[10,30],[17,34],[24,30],[31,34],[38,30],[45,34],[45,37],[38,33],[31,37],[24,33],[17,37],[10,33],[3,37]] },
      { t: "poly", p: [[3,42],[10,38],[17,42],[24,38],[31,42],[38,38],[45,42],[45,45],[38,41],[31,45],[24,41],[17,45],[10,41],[3,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", mx: 1, d: [32,21,1.8] } ] },
    atliokcu: { ad: "Atlı okçu", kalin: 1, kisa: "bozkırın ustası", anlam: "Kaya resimlerinden atlı okçu: geri dönüp atan bozkır savaşçısı", parts: [
      { t: "poly", p: [[10,28],[32,28],[34,35],[10,35]] },
      { t: "poly", p: [[28,28],[32,19],[38,16],[41,20],[36,22],[34,28]] },
      { t: "poly", p: [[11,35],[14,35],[10,45],[7,45]] }, { t: "poly", p: [[16,35],[19,35],[19,45],[16,45]] },
      { t: "poly", p: [[27,35],[30,35],[30,45],[27,45]] }, { t: "poly", p: [[31,35],[34,35],[38,44],[35,45]] },
      { t: "poly", p: [[10,29],[5,33],[3,42],[8,35]] },
      { t: "poly", p: [[18,28],[23,28],[23,17],[18,17]] },
      { t: "poly", p: [[20.5,9],[24,12.5],[20.5,16],[17,12.5]] },
      { t: "line", p: [[12,9],[8,15],[8,21],[12,27]] }, { t: "line", p: [[12,9],[17,18],[12,27]] },
      { t: "line", p: [[19,19],[4,18]] },
      { t: "dot", d: [37,18.5,1.1] } ] },
    teke: { ad: "Teke", kalin: 1, kisa: "zirvelere tırmanış", anlam: "Altay kaya resimlerinin dağ keçisi: yükseklere çıkan, sarp yolu seçen hayvan", parts: [
      { t: "poly", p: [[11,26],[32,26],[32,34],[11,34]] },
      { t: "poly", p: [[28,26],[32,18],[39,18],[39,22],[35,22],[34,26]] },
      { t: "poly", p: [[12,34],[15,34],[15,44],[12,44]] }, { t: "poly", p: [[17,34],[20,34],[20,44],[17,44]] },
      { t: "poly", p: [[26,34],[29,34],[29,44],[26,44]] }, { t: "poly", p: [[30,34],[33,34],[33,44],[30,44]] },
      { t: "line", p: [[33,18],[30,10],[24,5],[17,6],[13,11],[15,16]] },
      { t: "line", p: [[35.5,18],[33.5,10.5]] },
      { t: "line", p: [[37,22],[37,27]] },
      { t: "line", p: [[11,27],[8,24]] },
      { t: "line", p: [[13,30],[30,30]] },
      { t: "dot", d: [36.5,20,1.1] } ] },
    dogan: { ad: "Doğan", kalin: 1, kisa: "avcının gözü", anlam: "Av kuşu: avcının yoldaşı, keskin gözün ve çevikliğin simgesi", parts: [
      { t: "half", p: [[24,9],[27,11],[28,16],[38,12],[47,17],[40,19],[44,23],[35,24],[31,28],[31,35],[33,40],[27,37],[24,42]] },
      { t: "half", p: [[24,3],[27.5,5.5],[27,9],[24,10]] },
      { t: "poly", mx: 1, p: [[25.2,7.5],[27,9.5],[25.2,11]] },
      { t: "line", mx: 1, p: [[29,19],[39,15.5]] }, { t: "line", mx: 1, p: [[29,23],[38,21]] },
      { t: "line", mx: 1, p: [[26,42],[29,46]] },
      { t: "dot", d: [24,22,1.8] } ] },
    pars: { ad: "Pars", kalin: 1, kisa: "çeviklik ve güç", anlam: "Saka hayvan üslubunun parsı: sessiz, çevik ve güçlü avcı", parts: [
      { t: "poly", p: [[8,25],[34,25],[36,32],[8,32]] },
      { t: "poly", p: [[32,25],[35,18],[43,18],[45,23],[38,26]] },
      { t: "poly", p: [[9,32],[12,32],[11,42],[8,42]] }, { t: "poly", p: [[14,32],[17,32],[17,42],[14,42]] },
      { t: "poly", p: [[27,32],[30,32],[30,42],[27,42]] }, { t: "poly", p: [[32,32],[35,32],[37,42],[34,42]] },
      { t: "line", p: [[36,18],[35.5,14]] }, { t: "line", p: [[41,18],[42,14]] },
      { t: "line", p: [[8,26],[4,22],[4,15],[8,12],[11,14]] },
      { t: "dot", d: [13,28.5,1.5] }, { t: "dot", d: [19,28.5,1.5] }, { t: "dot", d: [25,28.5,1.5] }, { t: "dot", d: [16,30.8,1.1] }, { t: "dot", d: [22,30.8,1.1] }, { t: "dot", d: [40,21,1.2] } ] },
    kartal: { ad: "Kartal", kalin: 1, kisa: "göksel kudret", anlam: "Uygurlarda hakanın simgesi: göğün gücü, adalet ve koruma", parts: [
      { t: "half", p: [[24,12],[28,14],[30,19],[38,12],[47,10],[44,16],[47,18],[42,22],[45,25],[37,27],[31,30],[31,37],[28,35],[24,44]] },
      { t: "half", p: [[24,3],[27.5,5],[28.5,10],[24,12]] },
      { t: "poly", p: [[24,8],[26,11],[24,13.5],[22,11]] },
      { t: "line", mx: 1, p: [[31,22],[42,15]] }, { t: "line", mx: 1, p: [[31,26],[41,21]] },
      { t: "line", mx: 1, p: [[24,30],[27,35],[24,40]] },
      { t: "dot", mx: 1, d: [26,6.5,1] } ] },
    kun: { ad: "Kün", kalin: 1, kisa: "güneş ve dirlik", anlam: "Güneş kursu: aydınlığın, sıcaklığın ve dirliğin kaynağı", parts: [
      { t: "half", p: [[24,3],[28.2,13.8],[38.9,9.1],[34.2,19.8],[45,24],[34.2,28.2],[38.9,38.9],[28.2,34.2],[24,45]] },
      { t: "line", mx: 1, p: [[24,16],[29.5,18.5],[32,24],[29.5,29.5],[24,32]] },
      { t: "line", mx: 1, p: [[24,20],[28,24],[24,28]] },
      { t: "dot", d: [24,24,2.2] } ] },
    kamdavulu: { ad: "Kam davulu", kalin: 1, kisa: "üç dünya", anlam: "Şaman davulu: gök, yer ve yeraltı tek çemberde", parts: [
      { t: "half", p: [[24,3],[34,6],[41,14],[43,24],[41,34],[34,42],[24,45]] },
      { t: "line", mx: 1, p: [[24,7],[32,9.5],[37.5,15.5],[39,24],[37.5,32.5],[32,38.5],[24,41]] },
      { t: "line", mx: 1, p: [[24,25],[38,25]] },
      { t: "line", p: [[24,25],[24,11]] }, { t: "line", mx: 1, p: [[24,16],[29,12]] }, { t: "line", mx: 1, p: [[24,20],[31,16]] },
      { t: "line", mx: 1, p: [[24,29],[29,35],[24,37]] },
      { t: "dot", mx: 1, d: [32,13,1.4] }, { t: "dot", mx: 1, d: [33,32,1.3] } ] },
    koc: { ad: "Koç", kalin: 1, kisa: "yiğitlik ve hatıra", anlam: "Koçbaşı mezar taşları: yiğitliği ve gidenin hatırasını taşıyan figür", parts: [
      { t: "poly", p: [[8,22],[33,22],[33,35],[8,35]] },
      { t: "poly", p: [[31,22],[37,16],[44,18],[44,25],[37,27]] },
      { t: "line", p: [[37,17],[33,12],[28.5,13.5],[29,19],[34,19.5]] },
      { t: "poly", p: [[10,35],[14,35],[14,40],[10,40]] }, { t: "poly", p: [[27,35],[31,35],[31,40],[27,40]] },
      { t: "line", p: [[5,42],[38,42]] },
      { t: "line", p: [[11,26.5],[30,26.5]] }, { t: "line", p: [[11,30.5],[30,30.5]] },
      { t: "dot", d: [40,20.5,1.2] } ] },
    balbal: { ad: "Balbal", kalin: 1, kisa: "verilen söz", anlam: "Taş insan: kahramanın sözünü ve hatırasını taşa işleyen anıt", parts: [
      { t: "half", p: [[24,2],[29,3],[31,8],[30,15],[33,17],[34,41],[24,43]] },
      { t: "line", mx: 1, p: [[24,13.5],[28,12.5]] },
      { t: "line", mx: 1, p: [[33,20],[27,25]] },
      { t: "poly", p: [[20,21],[28,21],[27,27],[21,27]] },
      { t: "line", mx: 1, p: [[24,32],[34,32]] },
      { t: "line", p: [[30,32],[32.5,41]] },
      { t: "dot", mx: 1, d: [27,8.5,1.3] } ] },
    od: { ad: "Od", kalin: 1, kisa: "arınma", anlam: "Ateş: kötülükten arındıran, ocağı yaşatan güç", parts: [
      { t: "half", p: [[24,2],[29,10],[27,15],[33,12],[36,22],[34,30],[30,34],[24,36]] },
      { t: "line", mx: 1, p: [[24,14],[27,20],[26,26],[24,30]] },
      { t: "line", p: [[12,38],[36,45]] }, { t: "line", p: [[12,45],[36,38]] },
      { t: "dot", mx: 1, d: [37,8,1.5] }, { t: "dot", mx: 1, d: [40,16,1.2] }, { t: "dot", d: [24,24,1.6] } ] },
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
    const g = el("g", { class: "motif" + (def.kalin ? " kalin" : ""), "data-motif": key });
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
