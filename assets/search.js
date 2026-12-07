/* Recherche du site Black Diamond Tignes : index JSON généré au build (mksearch.py). */
(function () {
  var fr = location.pathname.indexOf('/fr/') === 0 || location.pathname === '/fr';
  var L = fr ? { ph: 'Rechercher : chalet, piscine, location de ski…', none: 'Aucun résultat. Essayez un autre mot ou écrivez-nous.', close: 'Fermer', faq: 'Question fréquente', n: ' question(s)', all: 'Rechercher sur tout le site' }
             : { ph: 'Search: chalet, pool, ski hire…', none: 'No results. Try another word or email us.', close: 'Close', faq: 'FAQ', n: ' question(s)', all: 'Search the whole site' };
  var IDX = null, loading = null;
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' '); }
  function load() {
    if (IDX) return Promise.resolve(IDX);
    if (!loading) loading = fetch('/assets/search-' + (fr ? 'fr' : 'en') + '.json').then(function (r) { return r.json(); }).then(function (d) { IDX = d; d.forEach(function (x) { x._t = norm(x.t); x._h = norm(x.h); x._x = norm(x.x); }); return d; });
    return loading;
  }
  function search(q) {
    var w = norm(q).split(/\s+/).filter(function (t) { return t.length > 1; });
    if (!w.length) return [];
    var out = [];
    IDX.forEach(function (x) {
      var s = 0, ok = true;
      w.forEach(function (t) {
        var m = 0;
        if (x._t.indexOf(t) > -1) m += 10;
        if (x._h.indexOf(t) > -1) m += 4;
        if (x._x.indexOf(t) > -1) m += 1;
        if (!m) ok = false; s += m;
      });
      if (ok) out.push([s + (x.k === 'faq' ? 1 : 0), x]);
    });
    return out.sort(function (a, b) { return b[0] - a[0]; }).slice(0, 12).map(function (a) { return a[1]; });
  }
  function snip(x, q) {
    var t = x.x, i = norm(t).indexOf(norm(q).split(/\s+/)[0] || '');
    if (i < 0) i = 0; var a = Math.max(0, i - 60);
    return (a ? '… ' : '') + t.slice(a, a + 170) + (t.length > a + 170 ? ' …' : '');
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ov;
  function open() {
    if (!ov) {
      ov = document.createElement('div'); ov.className = 'bds-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = '<div class="bds-box"><div class="bds-top"><input type="search" class="bds-in" autocomplete="off" aria-label="' + L.ph + '" placeholder="' + L.ph + '"><button type="button" class="bds-x" aria-label="' + L.close + '">&times;</button></div><div class="bds-res"></div></div>';
      document.body.appendChild(ov);
      var inp = ov.querySelector('.bds-in'), res = ov.querySelector('.bds-res');
      inp.addEventListener('input', function () {
        var q = inp.value; if (q.trim().length < 2) { res.innerHTML = ''; return; }
        load().then(function () {
          var r = search(q);
          res.innerHTML = r.length ? r.map(function (x) { return '<a class="bds-it" href="' + x.u + '"><span class="bds-k">' + (x.k === 'faq' ? L.faq : esc(x.s || '')) + '</span><b>' + esc(x.t) + '</b><span>' + esc(snip(x, q)) + '</span></a>'; }).join('') : '<p class="bds-none">' + L.none + '</p>';
        });
      });
      ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.bds-x')) close(); });
    }
    ov.style.display = 'flex'; document.documentElement.style.overflow = 'hidden'; load();
    setTimeout(function () { ov.querySelector('.bds-in').focus(); }, 30);
  }
  function close() { if (ov) { ov.style.display = 'none'; document.documentElement.style.overflow = ''; } }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.bds-btn')) { e.preventDefault(); open(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if (e.key === '/' && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); open(); }
  });
  /* Champ de la FAQ : filtre les questions de la page */
  document.addEventListener('input', function (e) {
    var f = e.target; if (!f.classList || !f.classList.contains('bds-faq')) return;
    var w = norm(f.value).split(/\s+/).filter(function (t) { return t.length > 1; });
    var root = document.body, n = 0;
    root.querySelectorAll('details').forEach(function (d) {
      var t = norm(d.textContent), ok = w.every(function (x) { return t.indexOf(x) > -1; });
      d.style.display = ok ? '' : 'none'; if (ok) n++;
      if (w.length) d.open = ok; else d.open = false;
    });
    root.querySelectorAll('[data-faqcat]').forEach(function (c) {
      var vis = Array.prototype.some.call(c.querySelectorAll('details'), function (d) { return d.style.display !== 'none'; });
      c.style.display = vis ? '' : 'none';
    });
    var out = document.querySelector('.bds-faq-n');
    if (out) out.innerHTML = w.length ? (n ? n + L.n : L.none + ' <button type="button" class="bds-btn bds-lnk">' + L.all + '</button>') : '';
  });
})();
