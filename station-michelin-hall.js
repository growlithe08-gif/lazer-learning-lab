/* Michelin Restaurant Walk: a roamable hall with one tasting counter per region. Walk your avatar to a table and press E (or tap it)
   to open the restaurant's dossier. Restaurants are drawn from the Lab's own sourced Michelin datasets (Singapore, Malaysia, Dubai, Hong Kong and Macau, worldwide).
   Chef profiles exist only for restaurants in the curated list; the rest say they are not in the curated list. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X || !X.Roam) return;
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the curated list</a>';
  var CUR = window.MICHELIN_RESTAURANTS || [], CH = window.MICHELIN_CHEFS || [];
  var curByName = {}; CUR.forEach(function (r) { curByName[String(r.name).toLowerCase()] = r; });
  function pick(list, n) {
    return list.filter(function (r) { return r.stars >= 1; }).sort(function (a, b) { return (b.stars - a.stars) || ((curByName[String(b.name).toLowerCase()] ? 1 : 0) - (curByName[String(a.name).toLowerCase()] ? 1 : 0)) || String(a.name).localeCompare(b.name); }).slice(0, n);
  }
  var norm = function (a, city, country, ed) { return (a || []).map(function (r) { return { name: r.name, stars: r.stars || 0, city: r.city || r.region || city, country: r.country || country, edition: ed, source: r.source }; }); };
  var SG = window.LLL_MICHELIN_SG_2026, MY = window.LLL_MICHELIN_MALAYSIA_2026, DX = window.LLL_MICHELIN_DUBAI_2026, HK = window.LLL_MICHELIN_HK_MO_2026, WW = window.MICHELIN_WORLDWIDE;
  var starsOf = function (d) { return /Three/i.test(d) ? 3 : /Two/i.test(d) ? 2 : /One/i.test(d) ? 1 : 0; };
  var ZONES = [
    { id: 'sg', name: 'Singapore', icon: '🇸🇬', col: '#7a1d2b', list: SG ? (SG.restaurants || []).map(function (r) { return { name: r.name, stars: starsOf(r.distinction), city: 'Singapore', country: 'Singapore', edition: 'MICHELIN Guide Singapore 2026', source: r.source }; }) : [] },
    { id: 'my', name: 'Malaysia', icon: '🇲🇾', col: '#1d4f7a', list: MY ? norm(MY.restaurants, 'Kuala Lumpur', 'Malaysia', 'MICHELIN Guide Kuala Lumpur & Penang 2026') : [] },
    { id: 'ae', name: 'Dubai', icon: '🇦🇪', col: '#7a5a1d', list: DX ? norm(DX.restaurants, 'Dubai', 'United Arab Emirates', 'MICHELIN Guide Dubai 2026') : [] },
    { id: 'hk', name: 'Hong Kong & Macau', icon: '🇭🇰', col: '#3d1d7a', list: HK ? norm(HK.restaurants, 'Hong Kong', 'Hong Kong / Macau', 'MICHELIN Guide Hong Kong & Macau 2026') : [] },
    { id: 'ww', name: 'Worldwide', icon: '🌍', col: '#1d7a52', list: WW ? norm(WW.restaurants, '', '', 'MICHELIN Guide, three-star list (3 Nov 2026)').map(function (r) { r.stars = 3; return r; }) : [] }
  ];
  var PER = 4, ZW = 300, W = ZW * ZONES.length, H = 340, tables = [];
  ZONES.forEach(function (z, zi) { pick(z.list, PER).forEach(function (r, i) { r.z = z; tables.push({ r: r, zi: zi, x: zi * ZW + 45 + i * 70 }); }); });
  if (!tables.length) return;
  var sec = S.mount('station-michelin-hall', S.head('🍷', 'Michelin Restaurant Walk', 'Walk the hall past five regional tasting counters (Singapore, Malaysia, Dubai, Hong Kong &amp; Macau, Worldwide) and press E, or tap, at a table to open its dossier, chef profile and map link. The hall seats ' + tables.length + ' of the guide’s highest-starred restaurants, not the whole guide.') +
    '<div class="st-bar"><strong id="mh-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="mh-bar" style="width:0"></i></span></div>' +
    '<div class="st-stage" id="mh-stage" style="aspect-ratio:' + W + '/' + H + '"><canvas id="mh-cv" aria-label="A restaurant hall with five regional tasting counters. Use the arrow keys or W A S D to walk and E to open a table’s dossier."></canvas></div>' +
    '<div class="st-out" id="mh-out" role="status" aria-live="polite">Walk to a table to read its dossier.</div>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  var seen = function () { return S.list('mhall', 'seen'); };
  function paint() { var n = seen().length; $('mh-count').textContent = n + ' / ' + tables.length + ' tables visited'; $('mh-bar').style.width = Math.round(n / tables.length * 100) + '%'; }
  paint();
  var star = function (n) { return n ? new Array(n + 1).join('★') : ''; };
  var dlg = null;
  function open(t) {
    var r = t.r, cur = curByName[String(r.name).toLowerCase()], chef = cur && CH.filter(function (x) { return x.id === cur.chef; })[0];
    $('mh-out').textContent = r.name + ' · ' + star(r.stars) + ' · ' + r.z.name;
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'fig-modal mh-modal'; document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.fig-close')) dlg.close(); });
      dlg.addEventListener('close', function () { var cv = document.getElementById('mh-cv'); if (cv && cv.focus) cv.focus({ preventScroll: true }); }); }
    if (dlg.open) return;
    var q = encodeURIComponent(r.name + ' ' + (r.city || '') + ' restaurant');
    dlg.innerHTML = '<div class="fig-card mh-card"><button type="button" class="fig-close" aria-label="Close restaurant dossier">×</button><p class="mh-kicker">' + S.esc(r.z.icon + ' ' + r.z.name.toUpperCase()) + ' · TASTING COUNTER</p><h3>' + S.esc(r.name) + '</h3><p class="mh-stars" aria-label="' + r.stars + ' Michelin stars">' + star(r.stars) + '</p>' +
      '<dl class="mh-facts"><div><dt>Distinction</dt><dd>' + r.stars + ' Michelin ' + (r.stars === 1 ? 'star' : 'stars') + '</dd></div><div><dt>City</dt><dd>' + (r.city ? S.esc(r.city) : NS) + '</dd></div><div><dt>Edition</dt><dd>' + S.esc(r.edition) + '</dd></div><div><dt>Chef</dt><dd>' + (chef ? S.esc(chef.name) : NS) + '</dd></div></dl>' +
      (cur && cur.history ? '<p class="mh-hist">' + S.esc(cur.history) + '</p>' : '<p class="mh-hist">A fuller write-up is ' + NS + '. See the regional Michelin pages for the whole edition.</p>') +
      '<p class="mh-links"><a class="st-btn" href="https://www.google.com/maps/search/?api=1&amp;query=' + q + '" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a> ' + (r.source ? '<a class="st-btn" href="' + S.esc(r.source) + '" target="_blank" rel="noopener noreferrer">Michelin Guide source ↗</a>' : '') + '</p></div>';
    dlg.showModal(); var x = dlg.querySelector('.fig-close'); if (x) x.focus({ preventScroll: true });
    if (S.add('mhall', 'seen', r.name)) {
      paint(); S.award('mhall-first', '🍷', 'First table', 'Michelin Restaurant Walk', 'Opened a first restaurant dossier.');
      if (seen().length >= tables.length) S.award('mhall-all', '🌍', 'Hall complete', 'Michelin Restaurant Walk', 'Visited every table in the hall.');
    }
  }
  var spots = tables.map(function (t, i) { return { id: 'mh' + i, x: t.x, y: 260, r: 38, label: 'Open ' + t.r.name, use: function () { open(t); } }; });
  [['book', 590, 'Open the red guide', 'hist'], ['desk', 910, 'Sit at the inspector’s desk', 'insp']].forEach(function (q) { spots.push({ id: 'mh-' + q[0], x: q[1], y: 582, r: 44, label: q[2], use: function () { if (window.LLL_MICHELIN_GUIDE) window.LLL_MICHELIN_GUIDE.open(q[3]); } }); });
  function back(c) {
    var R = window.LLL_ROOM, I = window.LLL_ISO; if (!R || !I) { c.fillStyle = '#140d10'; c.fillRect(0, 0, W, H); return; }
    R.wall(c, 0, 0, W, 160, '#3a2128');
    ZONES.forEach(function (z, zi) {
      var x0 = zi * ZW; c.fillStyle = R.lin(c, 0, 0, 0, 10, [[0, z.col], [1, I.shade(z.col, -.4)]]); c.fillRect(x0 + 6, 0, ZW - 12, 9);
      var g = c.createLinearGradient(0, 10, 0, 140); g.addColorStop(0, z.col + '66'); g.addColorStop(1, z.col + '14'); c.fillStyle = g; c.fillRect(x0 + 6, 9, ZW - 12, 131);
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.strokeRect(x0 + 6.5, 9.5, ZW - 13, 130);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.font = '700 15px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(z.icon + ' ' + z.name, x0 + ZW / 2 + 1, 41);
      c.fillStyle = '#f5ecd2'; c.fillText(z.icon + ' ' + z.name, x0 + ZW / 2, 40);
      R.pendant(c, x0 + ZW / 2 - 70, 9, 22, .22); R.pendant(c, x0 + ZW / 2 + 70, 9, 22, .22);
      R.counter(c, x0 + 14, 176, ZW - 28, 44);
    });
    R.floor(c, 0, 222, W, H - 222, '#2b1b1e', '#1a0f12');
    tables.forEach(function (t) { var on = seen().indexOf(t.r.name) >= 0, x = t.x;
      R.table(c, x, 232, on);
      c.fillStyle = on ? '#D4AF37' : '#eaf4f8'; c.font = '600 9px system-ui'; c.textAlign = 'center'; var n = t.r.name; c.fillText(n.length > 12 ? n.slice(0, 11) + '…' : n, x, 276); c.fillText(star(t.r.stars), x, 288); });
  }
  /* R2: the banqueting hall is built by room3d-michelin.js on the same coordinates; without WebGL the 2D hall above is used */
  function room3d() { var R3 = window.LLL_ROOM3D; if (!R3 || !R3.hall) return {}; return { mood: R3.hallMood, camPitch: .26, camDist: 8, camBox: [null, null, -.9, null], start: { x: 150, y: 310 }, solids3: R3.hallSolids(), bounds3: R3.hallBounds, scene3d: function (k) { return R3.hall(k, { zones: ZONES, tables: tables, seen: seen }); } }; }
  window.LLL_MICHELIN_HALL = { n: tables.length, roam: X.Roam.create(Object.assign({ canvas: $('mh-cv'), host: $('mh-stage'), world: { w: W, h: H }, start: { x: 60, y: 300 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 285 && y < 325; }, solids: [], npcs: [], spots: spots, drawBack: back, zoom: 1.15 }, room3d())), spots: spots };
})();
