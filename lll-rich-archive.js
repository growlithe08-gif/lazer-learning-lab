/* T33-P3 rich-profile archive (23 December 2026): filter, search and full-screen encyclopedic profiles.
   Used by the Mythology archive and the two Christmas rooms. Cards come from the page's data file; each
   group's full profiles load on first open from a small detail script, so no page carries one giant inline script.
   Every profile sentence is copied from the English Wikipedia article it cites (CC BY-SA 4.0); empty fields are left out. */
(function () {
  'use strict';
  var C = window.LLL_RICH_CFG;
  if (!C && window.LLL_MYTH_ARCHIVE) {
    C = { root: 'myth-archive', cards: window.LLL_MYTH_ARCHIVE, groups: window.LLL_MYTH_TRAD, store: 'myth', emblem: true,
      kinds: [['Deity', 'Deities'], ['Hero', 'Heroes'], ['Mortal', 'Legendary mortals'], ['Creature', 'Creatures'], ['Spirit', 'Spirits']],
      detail: function (g) { return 'myth-detail-' + g + '.js'; }, key: function (g) { return 'myth-' + g; },
      noun: ['figure', 'figures'], search: 'Search a god, hero, creature, spirit or tradition…', cn: window.LLL_MYTH_CN || {},
      acc: { greek: '#6ec1ff', roman: '#e06a5a', norse: '#9fb8d8', egyptian: '#e8c25a', hindu: '#ff9a4d', chinese: '#ef5b5b', japanese: '#f3a6c4', mesopotamian: '#c9a46a', celtic: '#6fcf8e', arthurian: '#c9a46a', polynesian: '#4fd6c8', seasia: '#f0c44c' } };
  }
  if (!C) return;
  if (!C.detail && C.detailPrefix) { C.detail = function (g) { return C.detailPrefix + g + '.js'; }; C.key = function (g) { return C.detailPrefix + g; }; }
  var root = document.getElementById(C.root), D = C.cards || [], T = C.groups || [];
  if (!root || !D.length) return;
  var X = window.LLLX || {};
  var esc = X.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ACC = C.acc || {}, tr = {}, KINDS = C.kinds || [], st = { t: 'all', k: 'all', q: '' }, by = {}, loading = {};
  T.forEach(function (t) { tr[t.id] = t; if (t.acc) ACC[t.id] = t.acc; });
  Object.keys(C.cn || {}).forEach(function (c) { by[c] = { flag: C.cn[c][0], name: C.cn[c][1] }; });
  var kindLabel = {}; KINDS.forEach(function (k) { kindLabel[k[0]] = k[2] || k[0]; });
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function acc(d) { return ACC[d.t] || '#d8b46a'; }
  function seen(id) { try { var s = X.load && X.load(); if (!s) return; s.rooms = s.rooms || {}; var r = s.rooms[C.store] = s.rooms[C.store] || {}; r.dossiers = r.dossiers || []; if (r.dossiers.indexOf(id) < 0) { r.dossiers.push(id); X.save(); } } catch (e) {} }

  root.innerHTML = '<div class="mya-tools"><input id="mya-q" type="search" placeholder="' + esc(C.search || 'Search…') + '" aria-label="Search the archive"></div>' +
    '<div class="mya-chips" id="mya-t" role="group" aria-label="Filter by group"></div>' + (KINDS.length ? '<div class="mya-chips" id="mya-k" role="group" aria-label="Filter by kind"></div>' : '') +
    '<p class="mya-count" id="mya-n" aria-live="polite"></p><div class="mya-grid" id="mya-g"></div>' +
    '<div class="lllx-modal mya-modal" id="mya-m" hidden role="dialog" aria-modal="true" aria-label="Profile"></div>';
  var G = root.querySelector('#mya-g'), M = root.querySelector('#mya-m'), lastFocus = null;
  function chips(el, items, key) { if (!el) return; el.innerHTML = items.map(function (i) { return '<button type="button" class="mya-chip" data-' + key + '="' + esc(i[0]) + '" aria-pressed="' + (st[key] === i[0]) + '">' + esc(i[1]) + '</button>'; }).join(''); }
  function draw() {
    chips(root.querySelector('#mya-t'), [['all', C.allLabel || 'All']].concat(T.map(function (t) { return [t.id, t.n]; })), 't');
    chips(root.querySelector('#mya-k'), [['all', 'All kinds']].concat(KINDS.map(function (k) { return [k[0], k[1]]; })), 'k');
    var q = fold(st.q), list = D.filter(function (d) { return (st.t === 'all' || d.t === st.t) && (st.k === 'all' || d.k === st.k) && (!q || fold(d.n + ' ' + d.s + ' ' + (tr[d.t] ? tr[d.t].n : '') + ' ' + (d.x || '')).indexOf(q) >= 0); });
    var noun = C.noun || ['profile', 'profiles'];
    root.querySelector('#mya-n').textContent = list.length + ' of ' + D.length + ' ' + (D.length === 1 ? noun[0] : noun[1]);
    G.innerHTML = list.map(function (d, i) {
      return '<a class="mya-card" href="#mya-' + esc(d.id) + '" data-id="' + esc(d.id) + '" style="--acc:' + acc(d) + ';--i:' + Math.min(i, 12) + '">' +
        (C.emblem && window.LLL_SPR ? '<span class="mya-emb" aria-hidden="true">' + LLL_SPR.svg(d.t, '', '#2a2250') + '</span>' : '') +
        '<small>' + esc(tr[d.t] ? tr[d.t].n : '') + (d.k ? ' · ' + esc(kindLabel[d.k] || d.k) : '') + '</small><strong>' + esc(d.n) + '</strong>' +
        (d.x ? '<em class="mya-sub">' + esc(d.x) + '</em>' : '') + '<span>' + esc(d.s) + '</span></a>';
    }).join('') || '<p>No profile matches that search. Try another word.</p>';
  }
  function photo(file, alt, cap) {
    var has = !window.lllImageExists || window.lllImageExists(file);
    return '<figure class="myr-fig"><div class="frame">' + (has ? '<img src="' + esc(file) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.onerror=null;this.parentNode.innerHTML=\'<div class=ph></div>\'">' : '<div class="ph"></div>') +
      '</div>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
  }
  function block(b, d) {
    if (b[0] === 'r') return '<dl class="myr-rows">' + b[1].map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (b[0] === 'p') return '<p>' + esc(b[1]) + '</p>';
    if (b[0] === 'i') return '<div class="myr-item"><h4>' + esc(b[1]) + '</h4><p>' + esc(b[2]) + '</p></div>';
    if (b[0] === 'f') return photo(b[2], d.n, b[1]);
    if (b[0] === 's') return '<ul class="myr-src">' + b[1].map(function (s) { return '<li><b>' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p>' + (s[2] ? '<small>' + esc(s[2]) + '</small>' : '') + '</li>'; }).join('') + '</ul>';
    if (b[0] === 't') return '<div class="myr-tablewrap"><table class="myr-table"><thead><tr>' + b[1].map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + b[2].map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    return '';
  }
  function profileHtml(d, P) {
    var secs = P.sec || [];
    var toc = secs.length > 2 ? '<nav class="myr-toc" aria-label="Profile sections">' + secs.map(function (s, i) { return '<button type="button" data-go="' + i + '">' + esc(s[0]) + '</button>'; }).join('') + '</nav>' : '';
    return toc + secs.map(function (s, i) { return '<section class="myr-sec" id="myr-s' + i + '" style="--i:' + i + '"><h3>' + esc(s[0]) + '</h3>' + s[1].map(function (b) { return block(b, d); }).join('') + '</section>'; }).join('') +
      '<p class="myr-cite">Adapted from the English Wikipedia article <a href="' + esc(P.src) + '" target="_blank" rel="noopener">' + esc(P.title) + '</a> (CC BY-SA 4.0)' + (P.mod ? ', revision of ' + esc(P.mod) : '') + ', read ' + esc(C.read || '23 December 2026') + '.</p>';
  }
  // An inline dossier (the room's main subject) rendered with the same blocks as the profiles: C.feature = {sec, src, title, mod}.
  (function () {
    var F = C.feature, el = F && document.getElementById(C.root + '-feature');
    if (!el || !F.sec || !F.sec.length) return;
    var d = { n: F.title || '' };
    var toc = F.sec.length > 2 ? '<nav class="myr-toc" aria-label="Dossier sections">' + F.sec.map(function (s, i) { return '<a href="#mf-s' + i + '">' + esc(s[0]) + '</a>'; }).join('') + '</nav>' : '';
    el.innerHTML = '<div class="myr mya-feature">' + toc + F.sec.map(function (s, i) { return '<section class="myr-sec" id="mf-s' + i + '" style="--i:' + Math.min(i, 6) + '"><h3>' + esc(s[0]) + '</h3>' + s[1].map(function (b) { return block(b, d); }).join('') + '</section>'; }).join('') +
      '<p class="myr-cite">Adapted from the English Wikipedia article <a href="' + esc(F.src) + '" target="_blank" rel="noopener noreferrer">' + esc(F.title) + '</a> (CC BY-SA 4.0)' + (F.mod ? ', revision of ' + esc(F.mod) : '') + ', read ' + esc(C.read || '') + '.</p></div>';
  })();
  function withDetail(g, cb) {
    var key = C.key(g), store = window.LLL_RICH_DETAIL || {};
    if (store[key]) return cb(store[key]);
    if (loading[key]) { loading[key].push(cb); return; }
    loading[key] = [cb];
    var s = document.createElement('script'); s.src = C.detail(g); s.async = true;
    s.onload = function () { var v = (window.LLL_RICH_DETAIL || {})[key] || null; (loading[key] || []).forEach(function (f) { f(v); }); delete loading[key]; };
    s.onerror = function () { (loading[key] || []).forEach(function (f) { f(null); }); delete loading[key]; };
    document.head.appendChild(s);
  }
  function open(id) {
    var d = D.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    lastFocus = document.activeElement;
    var nat = (d.cn || []).filter(function (c) { return by[c]; }).map(function (c) { return '<a href="research-log.html?c=' + c + '">' + by[c].flag + ' ' + esc(by[c].name) + ' ↗</a>'; }).join('');
    var links = (d.con ? '<a href="milky-way.html">✦ Constellation: ' + esc(d.con) + ' ↗</a>' : '') + (d.art ? '<a href="gallery.html">🖼 Artwork: ' + esc(d.art) + ' ↗</a>' : '') + nat + (C.links || '');
    M.style.setProperty('--acc', acc(d));
    M.innerHTML = '<button type="button" class="mya-x" aria-label="Close" data-x>×</button><article class="mya-dos myr"><div class="kick">' + esc(tr[d.t] ? tr[d.t].n : '') + (d.k ? ' · ' + esc(kindLabel[d.k] || d.k) : '') + (tr[d.t] && tr[d.t].r ? ' · ' + esc(tr[d.t].r) : '') + '</div><h2>' + esc(d.n) + '</h2>' +
      (d.x ? '<p class="myr-sub">' + esc(d.x) + '</p>' : '') + '<p class="myr-lede">' + esc(d.s) + '</p><div class="myr-body" aria-busy="true"><p class="myr-wait">Opening the full profile…</p></div>' +
      (links ? '<div class="mya-links">' + links + '</div>' : '') + '</article>';
    M.hidden = false; M.scrollTop = 0; seen(d.id); document.documentElement.classList.add('myr-open');
    var x = M.querySelector('[data-x]'); if (x) x.focus({ preventScroll: true });
    withDetail(d.t, function (S) {
      var body = M.querySelector('.myr-body'); if (!body || M.hidden) return;
      var P = S && S[d.id];
      body.removeAttribute('aria-busy');
      body.innerHTML = P ? profileHtml(d, P) : '<p class="myr-wait">The full profile could not load just now. Close and open it again to retry.</p>';
    });
  }
  function close() { M.hidden = true; M.innerHTML = ''; document.documentElement.classList.remove('myr-open'); if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  root.addEventListener('click', function (e) {
    var c = e.target.closest('[data-id]'); if (c && G.contains(c)) { e.preventDefault(); open(c.dataset.id); return; }
    if (e.target.closest('[data-x]')) { close(); return; }
    var go = e.target.closest('[data-go]'); if (go) { var sec = M.querySelector('#myr-s' + go.dataset.go); if (sec) sec.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    var t = e.target.closest('[data-t]'), k = e.target.closest('[data-k]');
    if (t && !M.contains(t)) { st.t = t.dataset.t; draw(); } else if (k && !M.contains(k)) { st.k = k.dataset.k; draw(); }
  });
  root.querySelector('#mya-q').addEventListener('input', function (e) { st.q = e.target.value; draw(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !M.hidden) close(); });
  var h = (location.hash || '').replace('#mya-', '').replace('#', ''); draw(); if (h) { var f = D.filter(function (x) { return x.id === h; })[0]; if (f) open(f.id); }
})();
