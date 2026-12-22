/* Rakesh Bantu: research site. Plain JS, no dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css = function (v) { return getComputedStyle(root).getPropertyValue(v).trim(); };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var fmt = function (n) { return n.toLocaleString('en-US'); };

  /* ---------- theme ---------- */
  var themeBtn = $('#theme');
  var redrawers = [];
  function syncThemeLabel() {
    var dark = root.getAttribute('data-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  syncThemeLabel();
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    syncThemeLabel();
    redrawers.forEach(function (f) { f(); });
  });

  /* ---------- header + menu ---------- */
  var top = $('#top');
  var onScroll = function () { top.classList.toggle('is-scrolled', scrollY > 8); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var menu = $('#menu'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

  // current section in nav
  if ('IntersectionObserver' in window) {
    var links = $$('a', nav);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- Fig. 1: leaderboard dumbbells ---------- */
  (function leaderboard() {
    var rows = (window.TDC || []).slice(); if (!rows.length) return;
    var host = $('#lb-chart'), tip = $('#lb-tip'), fig = $('#fig1');
    var sortKey = 'knn';
    var metricName = function (m) { return m.replace(' ↓', '').replace(' ↑', '').toUpperCase().replace('ROC-AUC', 'AUROC').replace('PR-AUC', 'AUPRC'); };
    var dir = function (m) { return m.indexOf('↓') > -1 ? 'lower is better' : 'higher is better'; };

    function render() {
      rows.sort(function (a, b) { return sortKey === 'knn' ? b.knnShare - a.knnShare : b.pcShare - a.pcShare; });
      var w = host.clientWidth || 640;
      var narrow = w < 520;
      var labW = narrow ? 128 : 178, rowH = narrow ? 21 : 23, top = 6, bottom = 44, right = 12;
      var H = top + rows.length * rowH + bottom;
      var x0 = labW + 8, x1 = w - right;
      var X = function (v) { return x0 + Math.max(0, Math.min(1, v)) * (x1 - x0); };
      host.innerHTML = '';
      var s = svgEl('svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, role: 'img', 'aria-label': 'Dot plot: share of the top leaderboard entry\'s gain reached by kNN-5 lookup baselines on 21 TDC ADMET tasks. Median 0.67 for fingerprints, 0.54 for physicochemical descriptors.' }, host);
      [0, .25, .5, .75, 1].forEach(function (v) {
        svgEl('line', { class: 'grid', x1: X(v), x2: X(v), y1: top - 4, y2: top + rows.length * rowH }, s);
        var tx = svgEl('text', { class: 't-axis', x: X(v), y: H - 26, 'text-anchor': v === 0 ? 'start' : v === 1 ? 'end' : 'middle' }, s);
        tx.textContent = String(v);
      });
      var l0 = svgEl('text', { class: 't-axis', x: X(0), y: H - 8, 'text-anchor': 'start' }, s); l0.textContent = narrow ? 'constant' : 'constant predictor';
      var l1 = svgEl('text', { class: 't-axis', x: X(1), y: H - 8, 'text-anchor': 'end' }, s); l1.textContent = narrow ? 'best entry' : 'best submission';
      svgEl('line', { class: 'med', x1: X(.67), x2: X(.67), y1: top - 4, y2: top + rows.length * rowH }, s);

      rows.forEach(function (r, i) {
        var y = top + i * rowH + rowH / 2;
        var g = svgEl('g', { class: 'row', tabindex: '0', 'data-i': i, 'aria-label': r.name + ': fingerprint kNN-5 reaches ' + r.knnShare + ' of the top gain, beating ' + r.knnBeat[0] + ' of ' + r.knnBeat[1] + ' entries' }, s);
        svgEl('rect', { class: 'hit', x: 0, y: y - rowH / 2, width: w, height: rowH, rx: 3 }, g);
        var name = svgEl('text', { class: 't-name', x: 0, y: y + 4 }, g);
        name.textContent = narrow ? r.name.replace(/\s*\(.+\)/, '').replace('Drug-induced liver injury', 'Liver injury (DILI)').replace('Blood–brain barrier', 'Blood–brain') : r.name;
        svgEl('line', { class: 'track', x1: X(0), x2: X(1), y1: y, y2: y }, g);
        svgEl('line', { class: 'link', x1: X(r.knnShare), x2: X(r.pcShare), y1: y, y2: y }, g);
        svgEl('circle', { class: 'pc', cx: X(r.pcShare), cy: y, r: 4.2 }, g);
        svgEl('circle', { class: 'knn', cx: X(r.knnShare), cy: y, r: 4.6 }, g);
        var show = function () {
          $$('.row', s).forEach(function (n) { n.classList.remove('on'); });
          g.classList.add('on');
          tip.innerHTML = '<b>' + r.name + '</b>' +
            metricName(r.metric) + ', ' + dir(r.metric) + '<br>' +
            '<span class="m">kNN-5 ' + r.knn + ' · physchem ' + r.pc + ' · constant ' + r.null + '</span><br>' +
            '<span class="m">top ' + r.top + ' (' + r.topModel + ')</span><br>' +
            'kNN-5 beats ' + r.knnBeat[0] + ' of ' + r.knnBeat[1] + ' entries';
          var fr = fig.getBoundingClientRect(), hr = host.getBoundingClientRect();
          var tx = hr.left - fr.left + Math.min(X(Math.max(r.knnShare, r.pcShare)) + 14, w - 250);
          var ty = hr.top - fr.top + y - 10;
          tip.style.left = Math.max(0, tx) + 'px'; tip.style.top = ty + 'px';
          tip.style.transform = 'translateY(-100%)';
          tip.classList.add('show');
        };
        var hide = function () { g.classList.remove('on'); tip.classList.remove('show'); };
        g.addEventListener('mouseenter', show); g.addEventListener('focus', show);
        g.addEventListener('mouseleave', hide); g.addEventListener('blur', hide);
      });
    }
    function table() {
      var t = $('#lb-table');
      var byName = rows.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      t.innerHTML = '<thead><tr><th>Task</th><th>Metric</th><th>Constant</th><th>kNN-5</th><th>Physchem</th><th>Top entry</th><th>Entries beaten</th><th>Share</th></tr></thead><tbody>' +
        byName.map(function (r) {
          return '<tr><td>' + r.name + '</td><td>' + r.metric + '</td><td class="n">' + r.null + '</td><td class="n">' + r.knn + '</td><td class="n">' + r.pc + '</td><td class="n">' + r.top + '</td><td class="n">' + r.knnBeat[0] + ' / ' + r.knnBeat[1] + '</td><td class="n">' + r.knnShare.toFixed(2) + '</td></tr>';
        }).join('') + '</tbody>';
    }
    $$('[data-sort]').forEach(function (b) {
      b.addEventListener('click', function () {
        sortKey = b.dataset.sort;
        $$('[data-sort]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        render();
      });
    });
    table(); render();
    var lastW = 0;
    new ResizeObserver(function () { var w = host.clientWidth; if (Math.abs(w - lastW) > 2) { lastW = w; render(); } }).observe(host);
  })();

  /* ---------- Fig. 3: PK bars (grow once when seen) ---------- */
  (function pk() {
    var fig = $('#fig4'); if (!fig) return;
    function fill() {
      var max = Math.log10(2000);
      $$('#funnel i').forEach(function (i) { i.style.width = (Math.log10(+i.dataset.w) / max * 100).toFixed(1) + '%'; });
      $$('#acc i').forEach(function (i) { i.style.width = i.dataset.v + '%'; });
    }
    if (reduce || !('IntersectionObserver' in window)) return fill();
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fill(); io.disconnect(); } }, { threshold: .35 });
    io.observe(fig);
  })();

  /* ---------- Figs. 2 and 3: bars that grow once when seen ---------- */
  function growOnce(figSel, barSel, scale) {
    var fig = $(figSel); if (!fig) return;
    var fill = function () { $$(barSel).forEach(function (i) { i.style.width = Math.min(100, i.dataset.v * scale) + '%'; }); };
    if (reduce || !('IntersectionObserver' in window)) return fill();
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fill(); io.disconnect(); } }, { threshold: .35 });
    io.observe(fig);
  }
  growOnce('#fig2', '#scaf i', 100 / 25);  // axis runs 0-25%
  growOnce('#fig3', '#abl i', 1);

  /* ---------- BibTeX ---------- */
  var BIB = {
    bantu2025: '@article{bantu2025pk,\n  title   = {Advancing the development of deep learning and machine learning models for oral drugs through diverse descriptor classes: a focus on pharmacokinetic parameters ({Vdss} and {PPB})},\n  author  = {Bantu, Rakesh and Phukan, Samiron and Haydar, Simon N.},\n  journal = {Molecular Diversity},\n  volume  = {30},\n  number  = {2},\n  pages   = {1785--1801},\n  year    = {2025},\n  doi     = {10.1007/s11030-025-11235-1}\n}'
  };
  $$('[data-cite]').forEach(function (b) {
    var label = b.textContent;
    b.addEventListener('click', function () {
      var text = BIB[b.dataset.cite];
      var done = function () { b.textContent = 'Copied to clipboard'; setTimeout(function () { b.textContent = label; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { prompt('BibTeX', text); });
      else prompt('BibTeX', text);
    });
  });
})();
