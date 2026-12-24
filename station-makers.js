/* T35: the walkable Memorial Garden on makers.html. One calendar month at a time: everyone in the archive who died in that month has a monument.
   Press E at a monument to place a candle on its ledge and open the person's card. Candles are kept in this browser with the other room progress.
   People responsible for mass atrocities have no monument here; their factual entries stay in the archive list below. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX, A = (window.LLL_PEOPLE_ARCHIVE || {}).makers; if (!S || !X || !X.Roam || !A) return;
  var NOT = ['Adolf Hitler', 'Adolf Eichmann', 'Osama bin Laden', 'Joseph Stalin', 'Vladimir Lenin', 'Mao Zedong', 'Yahya Sinwar', 'Charles Manson'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], N = window.LLL_LEGAL_NAMES || {};
  var ALL = A.filter(function (p) { return NOT.indexOf(p.name) < 0; }), by = MON.map(function (m, i) { return ALL.filter(function (p) { return +p.date.slice(5, 7) === i + 1; }).sort(function (a, b) { return a.date.slice(5) < b.date.slice(5) ? -1 : 1; }); });
  var when = function (p) { return +p.date.slice(8, 10) + ' ' + MON[+p.date.slice(5, 7) - 1].slice(0, 3) + ' ' + p.date.slice(0, 4).replace(/^0/, ''); }, long = function (p) { return +p.date.slice(8, 10) + ' ' + MON[+p.date.slice(5, 7) - 1] + ' ' + p.date.slice(0, 4).replace(/^0/, ''); };
  var fold = function (s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
  var sec = S.mount('station-makers', S.head('🕯', 'The Memorial Garden by night', 'Walk the gravel paths among the monuments and press E, or tap, to place a candle and read about a life. The garden shows one month at a time, by date of passing.') +
    '<div class="st-bar mk-bar"><button type="button" class="st-btn" id="mk-prev" aria-label="Previous month">←</button><label>Month <select id="mk-m">' + MON.map(function (m, i) { return '<option value="' + i + '">' + m + ' (' + by[i].length + ')</option>'; }).join('') + '</select></label><button type="button" class="st-btn" id="mk-next" aria-label="Next month">→</button><label class="mk-find">Find someone <input type="search" id="mk-q" list="mk-l" placeholder="Stage name or legal name" autocomplete="off"></label><datalist id="mk-l"></datalist></div>' +
    '<div class="st-bar"><strong id="mk-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="mk-bar" style="width:0"></i></span></div><div class="st-stage" id="mk-stage"></div><div class="st-out" id="mk-out" role="status" aria-live="polite">Walk to a monument and place a candle.</div><p class="st-note">Monuments are carved toy models, shared by people in similar work: an open book for writers, an obelisk for public life and science, a column for performers, an arch for everyone else.</p>');
  var h1 = document.querySelector('main .archive-controls'); if (h1 && h1.parentNode) h1.parentNode.insertBefore(sec, h1);
  var $ = function (i) { return sec.querySelector('#' + i); }, roam = null, plan = null, people = [], month = new Date().getMonth(), dlg = null;
  $('mk-l').innerHTML = ALL.map(function (p) { return '<option value="' + S.esc(p.name) + '">'; }).join('');
  function lit() { return S.list('makers', 'lit'); }
  function paint() { var L = lit(), n = people.filter(function (p) { return L.indexOf(p.name) >= 0; }).length; $('mk-count').textContent = n + ' / ' + people.length + ' candles in ' + MON[month] + ' · ' + L.length + ' in all'; $('mk-bar').style.width = (people.length ? n / people.length * 100 : 0) + '%'; }
  function card(p) {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'fig-modal mk-modal'; document.body.appendChild(dlg); dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.fig-close')) dlg.close(); }); dlg.addEventListener('close', function () { var c = $('mk-cv'); if (c) c.focus({ preventScroll: true }); }); }
    if (dlg.open) return; var e = N[fold(p.name)] || {}, u = /^https?:/.test(p.source || '') ? p.source : '', bio = p.biography || p.intro || '';
    dlg.innerHTML = '<div class="fig-card mk-card"><button type="button" class="fig-close" aria-label="Close card">×</button><p class="mk-k">🕯 Your candle is burning</p><h3>' + S.esc(p.name) + '</h3><dl class="mk-f">' + (e.l ? '<div><dt>Birth / legal name</dt><dd>' + S.esc(e.l) + '</dd></div>' : '') + '<div><dt>Died</dt><dd><time datetime="' + S.esc(p.date) + '">' + long(p) + '</time></dd></div>' + (p.role ? '<div><dt>Known for</dt><dd>' + S.esc(p.role) + '</dd></div>' : '') + '</dl>' + (bio ? '<p>' + S.esc(bio) + '</p>' : '') + (p.connection ? '<p>' + S.esc(p.connection) + '</p>' : '') + '<p class="mk-a">' + (p.weekId ? '<a class="st-btn" href="makers-and-moments-week.html?week=' + encodeURIComponent(p.weekId) + '">Original archived week</a> ' : '') + (u ? '<a class="st-btn" href="' + S.esc(u) + '" target="_blank" rel="noopener noreferrer">Research background ↗</a>' : '') + '</p></div>';
    dlg.showModal(); var x = dlg.querySelector('.fig-close'); if (x) x.focus({ preventScroll: true });
  }
  function light(p) {
    var added = S.add('makers', 'lit', p.name); $('mk-out').textContent = (added ? 'You placed a candle for ' : 'Your candle for ') + p.name + (added ? '.' : ' is still burning.'); paint();
    if (added) { S.award('makers-first', '🕯', 'First candle', 'Memorial Garden', 'Placed a first candle.'); var L = lit(); if (L.length === 25) S.award('makers-25', '✨', 'Twenty-five candles', 'Memorial Garden'); if (people.every(function (q) { return L.indexOf(q.name) >= 0; })) S.award('makers-m' + month, '🌙', MON[month] + ' remembered', 'Memorial Garden', 'A candle for everyone in ' + MON[month] + '.'); }
    setTimeout(function () { card(p); }, added ? 900 : 60);
  }
  function back(c) {
    c.fillStyle = '#16263a'; c.fillRect(0, 0, plan.W, plan.H); c.fillStyle = '#2f4a38'; c.fillRect(20, 40, plan.W - 40, plan.H - 60); c.fillStyle = '#8f8674'; c.fillRect(plan.W / 2 - 34, 60, 68, plan.H - 60);
    plan.rows.forEach(function (z) { c.fillRect(50, plan.H / 2 + z * 40 - 28, plan.W - 100, 56); }); var L = lit();
    people.forEach(function (p, i) { var a = plan.at[i], x = a.px, y = a.py, on = L.indexOf(p.name) >= 0; c.fillStyle = '#7f7b72'; c.fillRect(x - 26, y + 8, 52, 12); c.fillStyle = '#b4aea2'; c.beginPath(); c.moveTo(x - 19, y + 8); c.lineTo(x - 19, y - 34); c.quadraticCurveTo(x, y - 62, x + 19, y - 34); c.lineTo(x + 19, y + 8); c.fill(); if (on) { c.fillStyle = 'rgba(255,190,90,.35)'; c.beginPath(); c.arc(x, y + 14, 24, 0, 7); c.fill(); c.fillStyle = '#ffd27a'; c.beginPath(); c.ellipse(x, y + 10, 4, 8, 0, 0, 7); c.fill(); } c.fillStyle = '#f0e6cf'; c.font = '600 11px system-ui'; c.textAlign = 'center'; c.fillText(p.name.length > 18 ? p.name.slice(0, 17) + '…' : p.name, x, y + 36); });
  }
  function build(m, go) {
    month = (m + 12) % 12; people = by[month]; $('mk-m').value = month; var R3 = window.LLL_ROOM3D || {}; plan = R3.makersPlan ? R3.makersPlan(people.length) : null; if (!plan) return;
    if (roam) roam.stop(); var st = $('mk-stage'); st.innerHTML = '<canvas id="mk-cv" aria-label="A memorial garden at night with ' + people.length + ' monuments for ' + MON[month] + '. Use the arrow keys or W A S D to walk and E to place a candle."></canvas>'; st.className = 'st-stage';
    var spots = people.map(function (p, i) { var a = plan.at[i]; return { id: 'm' + i, x: a.px, y: a.py + 46, r: 52, ly: 2.5, label: 'Place a candle for ' + p.name, use: function () { light(p); } }; }), at = go != null && plan.at[go];
    roam = X.Roam.create({ canvas: $('mk-cv'), host: st, world: { w: plan.W, h: plan.H }, start: at ? { x: at.px, y: at.py + 62 } : plan.start, bounds: R3.makersBounds(plan), solids: R3.makersSolids(plan), npcs: [], spots: spots, drawBack: back, zoom: 1.05, camPitch: 0.27, camDist: 7.6, groundY: R3.makersGround(plan), mood: R3.makersMood,
      scene3d: function (k) { return R3.makers(k, { plan: plan, people: people, when: when, lit: lit }); } }); paint();
  }
  $('mk-m').addEventListener('change', function () { build(+this.value); }); $('mk-prev').addEventListener('click', function () { build(month - 1); }); $('mk-next').addEventListener('click', function () { build(month + 1); });
  function find() { var q = fold($('mk-q').value); if (q.length < 3) return; var hit = ALL.filter(function (p) { return fold(p.name) === q; })[0] || ALL.filter(function (p) { var e = N[fold(p.name)]; return e && [e.l].concat(e.a || []).some(function (n) { return n && fold(n) === q; }); })[0]; if (!hit) return; var m = +hit.date.slice(5, 7) - 1, i = by[m].indexOf(hit); $('mk-out').textContent = hit.name + ' is in ' + MON[m] + '.'; if (m === month && roam) roam.teleport(plan.at[i].px, plan.at[i].py + 62); else build(m, i); }
  $('mk-q').addEventListener('input', find); $('mk-q').addEventListener('change', find);
  build(month); window.LLL_MAKERS_GARDEN = { build: build, get roam() { return roam; }, months: by.map(function (a) { return a.length; }), card: card };
})();
