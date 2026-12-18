/* World Mythology & Legends Archive: filter, search and full-screen dossiers (exact scroll restoration comes from lll-profile-modal.js). */
(function () {
  'use strict';
  var root = document.getElementById('myth-archive'), D = window.LLL_MYTH_ARCHIVE || [], T = window.LLL_MYTH_TRAD || [];
  if (!root || !D.length) return;
  var X = window.LLLX || { esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); } };
  var esc = X.esc, ACC = { greek: '#6ec1ff', roman: '#e06a5a', norse: '#9fb8d8', egyptian: '#e8c25a', hindu: '#ff9a4d', chinese: '#ef5b5b', japanese: '#f3a6c4', mesopotamian: '#c9a46a', celtic: '#6fcf8e', arthurian: '#b79bff', polynesian: '#4fd6c8', seasia: '#f0c44c' };
  var tr = {}; T.forEach(function (t) { tr[t.id] = t; });
  var by = {}, MC = window.LLL_MYTH_CN || {}; Object.keys(MC).forEach(function (c) { by[c] = { flag: MC[c][0], name: MC[c][1] }; });
  var KINDS = ['Deity', 'Hero', 'Creature', 'Epic'], st = { t: 'all', k: 'all', q: '' };
  function fold(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function commons(w) { return 'https://commons.wikimedia.org/w/index.php?search=' + encodeURIComponent(w) + '&ns6=1&ns0=1'; }
  function seen(id) { try { var s = X.load && X.load(); if (!s) return; s.rooms = s.rooms || {}; var r = s.rooms.myth = s.rooms.myth || {}; r.dossiers = r.dossiers || []; if (r.dossiers.indexOf(id) < 0) { r.dossiers.push(id); X.save(); } } catch (e) {} }

  root.innerHTML = '<div class="mya-tools"><input id="mya-q" type="search" placeholder="Search a god, hero, creature, epic or tradition…" aria-label="Search the archive"></div>' +
    '<div class="mya-chips" id="mya-t" role="group" aria-label="Filter by tradition"></div><div class="mya-chips" id="mya-k" role="group" aria-label="Filter by kind"></div>' +
    '<p class="mya-count" id="mya-n" aria-live="polite"></p><div class="mya-grid" id="mya-g"></div>' +
    '<div class="lllx-modal mya-modal" id="mya-m" hidden role="dialog" aria-modal="true" aria-label="Mythology dossier"></div>';
  var G = root.querySelector('#mya-g'), M = root.querySelector('#mya-m');
  function chips(el, items, key) { el.innerHTML = items.map(function (i) { return '<button type="button" class="mya-chip" data-' + key + '="' + i[0] + '" aria-pressed="' + (st[key] === i[0]) + '">' + esc(i[1]) + '</button>'; }).join(''); }
  function draw() {
    chips(root.querySelector('#mya-t'), [['all', 'All traditions']].concat(T.map(function (t) { return [t.id, t.n]; })), 't');
    chips(root.querySelector('#mya-k'), [['all', 'All kinds']].concat(KINDS.map(function (k) { return [k, ({ Epic: 'Epics', Deity: 'Deities', Hero: 'Heroes', Creature: 'Creatures' })[k]]; })), 'k');
    var q = fold(st.q), list = D.filter(function (d) { return (st.t === 'all' || d.t === st.t) && (st.k === 'all' || d.k === st.k) && (!q || fold(d.n + ' ' + d.s + ' ' + tr[d.t].n).indexOf(q) >= 0); });
    root.querySelector('#mya-n').textContent = list.length + ' of ' + D.length + ' dossiers';
    G.innerHTML = list.map(function (d) { return '<a class="mya-card" href="#mya-' + d.id + '" data-id="' + d.id + '" style="--acc:' + ACC[d.t] + '"><span class="mya-emb" aria-hidden="true">' + (window.LLL_SPR ? LLL_SPR.svg(d.t, '', '#2a2250') : '') + '</span><small>' + esc(tr[d.t].n) + ' · ' + esc(d.k) + '</small><strong>' + esc(d.n) + '</strong><span>' + esc(d.s) + '</span></a>'; }).join('') || '<p>No dossier matches. Try another word.</p>';
  }
  function open(id) {
    var d = D.filter(function (x) { return x.id === id; })[0]; if (!d) return;
    var has = !window.lllImageExists || window.lllImageExists(d.file);
    var nat = d.cn.filter(function (c) { return by[c]; }).map(function (c) { return '<a href="research-log.html?c=' + c + '">' + by[c].flag + ' ' + esc(by[c].name) + ' ↗</a>'; }).join('');
    M.style.setProperty('--acc', ACC[d.t]);
    M.innerHTML = '<button type="button" class="mya-x" aria-label="Close" data-x>×</button><article class="mya-dos"><div class="kick">' + esc(tr[d.t].n) + ' · ' + esc(d.k) + ' · ' + esc(tr[d.t].r) + '</div><h2>' + esc(d.n) + '</h2><p>' + esc(d.s) + '</p>' +
      '<figure class="mya-photo"><div class="frame">' + (has ? '<img src="' + d.file + '" alt="' + esc(d.n) + '" onerror="this.onerror=null;this.parentNode.innerHTML=\'<div class=ph></div>\'">' : '<div class="ph"></div>') + '</div></figure>' +
      '<div class="mya-links">' +
      (d.con ? '<a href="milky-way.html">✦ Constellation: ' + esc(d.con) + ' ↗</a>' : '') + (d.art ? '<a href="gallery.html">🖼 Artwork: ' + esc(d.art) + ' ↗</a>' : '') + nat + '<a href="library.html">📚 Library ↗</a></div></article>';
    M.hidden = false; M.scrollTop = 0; seen(d.id);
    var x = M.querySelector('[data-x]'); if (x) x.focus({ preventScroll: true });
  }
  function close() { M.hidden = true; M.innerHTML = ''; }
  root.addEventListener('click', function (e) {
    var c = e.target.closest('[data-id]'); if (c && G.contains(c)) { e.preventDefault(); open(c.dataset.id); return; }
    if (e.target.closest('[data-x]')) { close(); return; }
    var t = e.target.closest('[data-t]'), k = e.target.closest('[data-k]');
    if (t) { st.t = t.dataset.t; draw(); } else if (k) { st.k = k.dataset.k; draw(); }
  });
  root.querySelector('#mya-q').addEventListener('input', function (e) { st.q = e.target.value; draw(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !M.hidden) close(); });
  var h = (location.hash || '').replace('#', ''); draw(); if (h) { var f = D.filter(function (x) { return x.id === h; })[0]; if (f) open(f.id); }
})();
