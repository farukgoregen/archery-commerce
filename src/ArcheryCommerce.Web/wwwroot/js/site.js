// Küçük ilerletici iyileştirmeler. Sayfalar JS olmadan da çalışır (arama formu, filtre formu GET ile gönderilir).
(() => {
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  // ---- arama önerileri ----
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let controller;
  const render = async (input) => {
    const box = document.getElementById(input.getAttribute('aria-controls'));
    if (!box) return;
    const q = input.value.trim();
    if (q.length < 2) { box.hidden = true; input.setAttribute('aria-expanded', 'false'); return; }
    controller?.abort(); controller = new AbortController();
    try {
      const res = await fetch('/api/arama/oneri?q=' + encodeURIComponent(q), { signal: controller.signal });
      const items = await res.json();
      const groups = {};
      items.forEach(i => (groups[i.kind] ||= []).push(i));
      let html = Object.entries(groups).map(([k, list]) => `<h4>${esc(k)}</h4>` + list.map(i =>
        `<a role="option" href="${esc(i.url)}"><span>${esc(i.label)}</span>${i.meta ? `<small>${esc(i.meta)}</small>` : ''}</a>`).join('')).join('');
      html += `<a role="option" href="/ara?q=${encodeURIComponent(q)}"><span>"${esc(q)}" için tüm sonuçlar</span></a>`;
      box.innerHTML = html; box.hidden = false; input.setAttribute('aria-expanded', 'true');
    } catch (e) { if (e.name !== 'AbortError') box.hidden = true; }
  };
  const onInput = debounce(render, 160);
  document.addEventListener('input', e => { if (e.target.matches('[data-suggest]')) onInput(e.target); });
  document.addEventListener('keydown', e => {
    const input = e.target.closest?.('[data-suggest]'); if (!input) return;
    const box = document.getElementById(input.getAttribute('aria-controls')); if (!box || box.hidden) return;
    const opts = [...box.querySelectorAll('a')]; const i = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const j = e.key === 'ArrowDown' ? (i + 1) % opts.length : (i - 1 + opts.length) % opts.length;
      opts.forEach((o, k) => o.setAttribute('aria-selected', k === j));
    } else if (e.key === 'Enter' && i >= 0) { e.preventDefault(); opts[i].click(); }
    else if (e.key === 'Escape') { box.hidden = true; input.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.search')) document.querySelectorAll('.suggest').forEach(b => b.hidden = true);
  });

  // ---- mobil filtre paneli ----
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-toggle-filters]'); if (!t) return;
    const panel = document.getElementById('filters'); if (!panel) return;
    const open = panel.classList.toggle('open');
    t.setAttribute('aria-expanded', open);
  });

  // ---- filtre değişince formu gönder (masaüstü) ----
  document.addEventListener('change', e => {
    const always = e.target.closest('form[data-autosubmit-always]');
    if (always) { always.requestSubmit(); return; }
    const f = e.target.closest('form[data-autosubmit]');
    if (f && window.matchMedia('(min-width: 961px)').matches) f.requestSubmit();
  });
})();
