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

  /* ---------- 1) Kenar suyu: geniş ekranda sayfanın iki yanında çizilip kaybolan motifler ---------- */
  // Ödeme, hesap formları ve satıcı panelinde kapalı (K-18: işlev alanları sade).
  const KAPALI = /^\/(odeme|satici|Account)(\/|$)/i;
  const SET = "elibelinde kocboynuzu hayatagaci yildiz goz muska bereket pitrak bukagi kus kurtagzi akrep".split(" ");
  let sides = null;
  function rails() {
    if (!sides) {
      sides = ["sol", "sag"].map((side) => {
        const r = document.createElement("div");
        r.className = "kenar kenar-" + side;
        r.setAttribute("aria-hidden", "true");
        document.body.appendChild(r);
        return r;
      });
      if (reduced) {
        sides.forEach((r, si) => [0.25, 0.55, 0.85].forEach((y, i) => {
          const s = motifSvg(SET[(i * 2 + si) % SET.length], 56, "ciz"); s.style.top = y * 100 + "%"; r.appendChild(s);
        }));
      } else {
        let n = 0; const last = [-1, -1];
        const spawn = () => {
          if (document.hidden || innerWidth < 1480 || !sides[0].classList.contains("acik")) return;
          const side = n % 2, rail = sides[side];
          if (rail.childElementCount >= 2) return;
          let y; do { y = 0.18 + Math.random() * 0.72; } while (Math.abs(y - last[side]) < 0.22);
          last[side] = y;
          const s = motifSvg(SET[(n * 5 + side) % SET.length], 60);
          s.style.top = (y * 100).toFixed(1) + "%";
          rail.appendChild(s);
          draw(s);
          setTimeout(() => s.classList.add("sil"), 5200);
          setTimeout(() => s.remove(), 6000);
          n++;
        };
        setTimeout(spawn, 600); setTimeout(spawn, 1900);
        setInterval(spawn, 2600);
      }
    }
    const open = !KAPALI.test(location.pathname);
    sides.forEach((r) => r.classList.toggle("acik", open));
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
      const on = () => { build(); o.classList.remove("ciz"); card.classList.add("cizili"); if (reduced) o.classList.add("ciz"); else draw(o); };
      const off = () => { card.classList.remove("cizili"); o.classList.remove("ciz"); };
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

  function init() { defs(); rails(); cards(); onView(); }
  window.Motif = { M, motif, motifSvg, init };
  init();
  // Blazor enhanced navigation sayfa içeriğini fetch ile değiştirir; yeni içerik için yeniden tara.
  if (window.Blazor && typeof window.Blazor.addEventListener === "function") window.Blazor.addEventListener("enhancedload", init);
})();
