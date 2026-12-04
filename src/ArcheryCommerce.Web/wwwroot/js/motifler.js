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
  const M = {
    elibelinde: { ad: "Elibelinde", kisa: "annelik ve bereket", anlam: "Annelik, bereket ve doğurganlık", parts: [
      { t: "half", p: [[24,4],[29,9],[24,14]] },
      { t: "half", p: [[24,15],[28,15],[28,27],[35,34],[38,38],[38,41],[34,41],[34,44],[24,44]] },
      { t: "poly", mx: 1, p: [[30,16],[36,21],[36,25],[31,30],[28,28],[32,24],[32,21],[29,18]] },
      { t: "dot", d: [24,21,2.2] }, { t: "dot", d: [24,36,3] }, { t: "dot", d: [24,9,1.6] } ] },

    kocboynuzu: { ad: "Koçboynuzu", kisa: "güç ve kahramanlık", anlam: "Güç, kahramanlık ve erkeklik", parts: [
      { t: "half", p: [[24,22],[30,16],[36,16],[41,21],[41,28],[36,33],[32,29],[35,26],[35,23],[33,21],[30,21],[27,24],[27,41],[24,41]] },
      { t: "half", p: [[24,4],[29,9],[24,14]] },
      { t: "line", mx: 1, p: [[24,45],[33,45]] },
      { t: "dot", d: [24,9,1.8] }, { t: "dot", d: [24,32,2] } ] },

    bereket: { ad: "Bereket", kisa: "aile ve bolluk", anlam: "Elibelinde ile koçboynuzu bir arada: aile ve bolluk", parts: [
      { t: "half", p: [[24,6],[28,10],[24,14]] },
      { t: "line", mx: 1, p: [[27,8],[30,4],[34,4],[35,7],[33,9]] },
      { t: "half", p: [[24,15],[28,15],[28,27],[35,34],[38,38],[38,41],[34,41],[34,44],[24,44]] },
      { t: "poly", mx: 1, p: [[30,16],[36,21],[36,25],[31,30],[28,28],[32,24],[32,21],[29,18]] },
      { t: "dot", d: [24,22,2] }, { t: "dot", d: [24,36,3] } ] },

    hayatagaci: { ad: "Hayat ağacı", kisa: "sonsuz hayat", anlam: "Ölümsüzlük ve sonsuz hayat", parts: [
      { t: "line", p: [[24,45],[24,4]] },
      { t: "line", mx: 1, p: [[24,12],[29,8],[31,10]] },
      { t: "line", mx: 1, p: [[24,20],[31,14],[34,17]] },
      { t: "line", mx: 1, p: [[24,29],[33,22],[37,26]] },
      { t: "line", mx: 1, p: [[24,38],[35,31],[39,35]] },
      { t: "line", mx: 1, p: [[24,45],[30,47]] },
      { t: "dot", mx: 1, d: [31,10,1.8] }, { t: "dot", mx: 1, d: [34,17,2] }, { t: "dot", mx: 1, d: [37,26,2.2] },
      { t: "dot", mx: 1, d: [39,35,2.4] }, { t: "dot", d: [24,4,2] } ] },

    kurtagzi: { ad: "Kurt ağzı", kisa: "kötülükten korunma", anlam: "Sürüyü ve evi kötülükten koruma", parts: [
      { t: "half", p: [[24,4],[44,24],[24,44]] },
      { t: "line", mx: 1, my: 1, p: [[24,11],[27,14],[29,12],[31,16],[33,14],[37,22]] },
      { t: "dot", d: [24,24,3.4] } ] },

    goz: { ad: "Göz", kisa: "nazardan korunma", anlam: "Nazardan korunma", parts: [
      { t: "half", p: [[24,12],[34,18],[44,24],[34,30],[24,36]] },
      { t: "line", mx: 1, p: [[24,18],[31,24],[24,30]] },
      { t: "line", mx: 1, my: 1, p: [[31,15],[33,10]] },
      { t: "line", my: 1, p: [[24,12],[24,7]] },
      { t: "dot", d: [24,24,3] } ] },

    muska: { ad: "Muska", kisa: "koruma ve uğur", anlam: "Kötülükten korunma ve uğur", parts: [
      { t: "half", p: [[24,5],[40,33],[24,33]] },
      { t: "line", mx: 1, p: [[24,13],[34,29],[24,29]] },
      { t: "line", p: [[24,33],[24,41]] },
      { t: "line", mx: 1, p: [[17,33],[17,39]] },
      { t: "dot", d: [24,43,2.4] }, { t: "dot", mx: 1, d: [17,41,2] }, { t: "dot", d: [24,22,2.2] } ] },

    yildiz: { ad: "Yıldız", kisa: "mutluluk ve umut", anlam: "Mutluluk ve umut", parts: [
      { t: "half", p: [[24,3],[28,13],[37,9],[33,18],[44,24],[33,30],[37,39],[28,35],[24,45]] },
      { t: "line", mx: 1, p: [[24,15],[33,24],[24,33]] },
      { t: "dot", d: [24,24,2.6] } ] },

    kus: { ad: "Kuş", kisa: "haber ve özgürlük", anlam: "Mutluluk, haber ve özgürlük", parts: [
      { t: "poly", p: [[9,29],[17,24],[30,24],[37,18],[44,20],[40,24],[44,28],[36,30],[29,34],[17,34]] },
      { t: "poly", p: [[18,24],[25,11],[30,11],[28,24]] },
      { t: "line", p: [[9,29],[3,25]] }, { t: "line", p: [[9,29],[3,33]] },
      { t: "line", p: [[22,34],[22,41]] }, { t: "line", p: [[28,34],[28,41]] },
      { t: "dot", d: [39,22,1.4] } ] },

    pitrak: { ad: "Pıtrak", kisa: "bereket ve koruma", anlam: "Bereket ve nazardan korunma", parts: [
      { t: "half", p: [[24,16],[32,24],[24,32]] },
      { t: "line", mx: 1, my: 1, p: [[32,24],[42,24],[42,19],[39,19]] },
      { t: "line", mx: 1, my: 1, p: [[24,16],[24,6],[29,6],[29,9]] },
      { t: "dot", d: [24,24,2.4] } ] },

    bukagi: { ad: "Bukağı", kisa: "sevgi bağı", anlam: "Aile birliği ve sevgi bağı", parts: [
      { t: "poly", mx: 1, p: [[12,24],[20,16],[28,24],[20,32]] },
      { t: "line", mx: 1, p: [[3,24],[12,24]] },
      { t: "dot", mx: 1, d: [16,24,1.6] }, { t: "dot", d: [24,24,1.8] } ] },

    cengel: { ad: "Çengel", kisa: "kötülükten korunma", anlam: "Nazardan ve kötülükten korunma", parts: [
      { t: "half", p: [[24,14],[34,24],[24,34]] },
      { t: "line", mx: 1, my: 1, p: [[29,19],[35,13],[39,17],[36,20]] },
      { t: "line", my: 1, p: [[24,14],[24,5]] },
      { t: "dot", d: [24,24,2.6] }, { t: "dot", my: 1, d: [24,4,1.6] } ] },

    suyolu: { ad: "Su yolu", kisa: "hayatın devamı", anlam: "Hayatın devamı ve bereketli su", parts: [
      { t: "line", p: [[17,2],[31,2],[31,10],[17,10],[17,18],[31,18],[31,26],[17,26],[17,34],[31,34],[31,42],[17,42],[17,46]] },
      { t: "dot", d: [36,6,1.6] }, { t: "dot", d: [12,14,1.6] }, { t: "dot", d: [36,22,1.6] }, { t: "dot", d: [12,30,1.6] }, { t: "dot", d: [36,38,1.6] } ] },

    akrep: { ad: "Akrep", kisa: "kötülüğe karşı koruma", anlam: "Akrep sokmasına ve kötülüğe karşı koruma", parts: [
      { t: "half", p: [[24,16],[28,20],[28,30],[24,34]] },
      { t: "line", mx: 1, p: [[27,18],[31,12],[35,12],[35,16]] },
      { t: "line", mx: 1, p: [[28,22],[34,20],[36,22]] },
      { t: "line", mx: 1, p: [[28,26],[35,26],[37,28]] },
      { t: "line", mx: 1, p: [[28,30],[33,33]] },
      { t: "line", p: [[24,34],[24,40],[28,44],[31,42]] },
      { t: "dot", d: [24,13,2] } ] },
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
    const g = el("g", { class: "motif", "data-motif": key });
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

  /* ---------- 1) Kenar suyu: kaydırdıkça değişen, durunca olduğu gibi kalan motifler ---------- */
  // Her kenarda sabit aralıklı yuvalar var. Sayfa kaydıkça (ADIM px'te bir) sıradaki yuvanın motifi çizilerek silinir,
  // yerine bulunduğun bölümün (data-motifler) motifi çizilir. Kaydırma durunca hiçbir şey değişmez.
  // Ödeme, hesap formları ve satıcı panelinde kapalı (K-18).
  const KAPALI = /^\/(odeme|satici|Account)(\/|$)/i;
  const VARSAYILAN = "elibelinde kocboynuzu hayatagaci yildiz goz muska bereket pitrak bukagi kus kurtagzi cengel suyolu".split(" ");
  const YUVA = 5, ADIM = 110, SIL = 1700;
  let sides = null, sira = 0, yuvaSira = 0, sonY = 0, birikim = 0;

  function bolumSeti() {
    const mid = innerHeight / 2;
    let hit = null;
    document.querySelectorAll("[data-motifler]").forEach((b) => { const r = b.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) hit = b; });
    const list = hit ? hit.dataset.motifler.split(/\s+/).filter((k) => M[k]) : [];
    return list.length ? list : VARSAYILAN;
  }

  function sil(s) {
    if (!s || s.classList.contains("sil")) return;
    if (reduced) { s.remove(); return; }
    s.classList.add("sil");
    setTimeout(() => s.remove(), SIL + 100);
  }

  /** side (0/1) kenarının slot numaralı yuvasına motif koyar; varsa eskisini çizerek siler. */
  function yerlestir(side, slot, key, aninda) {
    const rail = sides[side];
    if (rail.offsetWidth < 52) return;
    const eski = rail.querySelector(`.motif-svg[data-yuva="${slot}"]:not(.sil)`);
    sil(eski);
    const size = Math.min(72, rail.offsetWidth - 16);
    const s = motifSvg(key, size, aninda || reduced ? "ciz" : "");
    s.dataset.yuva = slot;
    s.style.top = ((slot + 0.5) / YUVA * 100).toFixed(2) + "%";
    s.style.marginLeft = s.style.marginTop = -size / 2 + "px";
    rail.appendChild(s);
    if (!aninda && !reduced) setTimeout(() => draw(s), eski ? 450 : 0); // eskisi silinmeye başlasın, sonra yenisi çizilsin
  }

  function doldur() {
    const set = bolumSeti();
    for (let slot = 0; slot < YUVA; slot++)
      for (let side = 0; side < 2; side++)
        yerlestir(side, slot, set[(sira++) % set.length], false);
  }

  function kaydirildi() {
    if (!sides || !sides[0].classList.contains("acik")) return;
    const y = scrollY;
    birikim += Math.abs(y - sonY);
    sonY = y;
    while (birikim >= ADIM) {
      birikim -= ADIM;
      const set = bolumSeti();
      const n = yuvaSira++;
      // iki kenar sırayla, yuvalar kaydırma yönünde dolaşır
      yerlestir(n % 2, Math.floor(n / 2) % YUVA, set[(sira++) % set.length], false);
    }
  }

  function rails() {
    if (!sides) {
      sides = ["sol", "sag"].map((side) => {
        const r = document.createElement("div");
        r.className = "kenar kenar-" + side;
        r.setAttribute("aria-hidden", "true");
        document.body.appendChild(r);
        return r;
      });
      let pending = false;
      addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; kaydirildi(); }); } }, { passive: true });
      // pencere genişleyip kenarlar görünür olduysa ve boşsa bir kez doldur
      let rz = 0;
      addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => {
        if (sides[0].classList.contains("acik") && sides[0].offsetWidth >= 52 && !sides[0].querySelector(".motif-svg:not(.sil)")) doldur();
      }, 200); });
    }
    sides.forEach((r) => r.classList.toggle("acik", !KAPALI.test(location.pathname)));
    sonY = scrollY; birikim = 0;
    doldur(); // yeni sayfa: yuvalar o sayfanın bölüm setiyle bir kez çizilir, sonra yalnızca kaydırınca değişir
  }

  /* ---------- 2) Ürün kartı: üzerine gelince etrafına motif çizilir ---------- */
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
        const w = card.offsetWidth + 28, h = card.offsetHeight + 28, k = 10; // 14px dışarıda, kademeli köşe
        o.setAttribute("viewBox", `0 0 ${w} ${h}`);
        o.innerHTML = "";
        // çerçeve: kilim kenarı gibi kademeli köşeler, üst ortadan iki yana açılır
        const half = [[w/2,1],[w-k-1,1],[w-k-1,k/2],[w-k/2,k/2],[w-k/2,k+1],[w-1,k+1],[w-1,h-k-1],[w-k/2,h-k-1],[w-k/2,h-k/2],[w-k-1,h-k/2],[w-k-1,h-1],[w/2,h-1]];
        const left = half.map(([x, y]) => [w - x, y]);
        [half, left].forEach((pts) => o.appendChild(el("path", { d: pathOf(pts), class: "m-cizgi cerceve", pathLength: "1" })));
        [[0,0],[w-34,0],[0,h-34],[w-34,h-34]].forEach(([x, y], i) => {
          const s = el("svg", { x, y, width: 34, height: 34, viewBox: "0 0 48 48", class: "kose-motif" });
          s.style.setProperty("--k", i);
          s.appendChild(motif(key));
          o.appendChild(s);
        });
      };
      let silZaman = 0;
      const on = () => { clearTimeout(silZaman); build(); o.classList.remove("ciz", "sil"); card.classList.add("cizili"); if (reduced) o.classList.add("ciz"); else draw(o); };
      const off = () => {
        card.classList.remove("cizili");
        if (reduced) { o.classList.remove("ciz"); return; }
        o.classList.add("sil"); // çizimin tersi: göz → renk → kontur
        silZaman = setTimeout(() => o.classList.remove("ciz", "sil"), 800);
      };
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

  function init() { defs(); rails(); cards(); onView(); kemerler(); }
  window.Motif = { M, motif, motifSvg, init };
  init();
  // Blazor enhanced navigation sayfa içeriğini fetch ile değiştirir; yeni içerik için yeniden tara.
  if (window.Blazor && typeof window.Blazor.addEventListener === "function") window.Blazor.addEventListener("enhancedload", init);
})();
