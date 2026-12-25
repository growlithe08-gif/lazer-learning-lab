/* T36: one search bar for every sports, motorsport and music room, and for the artist and people pages.
   It looks through the people of that room's sport (known name, ring or stage name, nickname, birth or legal name, earlier names) and through
   what is written on the page. The name lists (registry/names/<sport>.js, built by scripts/t35/build_names.py) load only when the box is used.
   A clear match opens its card at once: the known name is the headline, and the birth or legal name is a line inside, only when it differs. */
(function () {
  'use strict';
  if (window.LLLRoomSearch) return;
  var FM = 'football-men', page = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '');
  var ROOMS = { nba: 'nba', wnba: 'wnba', nfl: 'nfl', mlb: 'mlb', nhl: 'nhl', tennis: 'tennis-atp tennis-wta', cricket: 'cricket', 'boxing-championship': 'boxing', ufc: 'mma', wrestling: 'wrestling', 'fifa-world-cup': FM + ' football-women', olympics: 'olympic-medal', f1: 'f1', cota: 'f1', 'mexico-city-2026': 'f1', 'pit-stop-challenge': 'f1', motogp: 'motogp', 'motogp-heritage': 'motogp', 'tour-de-france': 'cycling', 'giro-d-italia': 'cycling', vuelta: 'cycling' };
  'premier-league la-liga serie-a bundesliga ligue-1 efl champions-league europa-league conference-league copa-libertadores afc-champions-league caf-champions-league euro copa-america afcon asian-cup'.split(' ').forEach(function (p) { ROOMS[p] = FM; });
  'sports-sim glossary venues-atlas field-hockey euroleague chess continental-hall nascar world-rally athlete-registry'.split(' ').forEach(function (p) { ROOMS[p] = p === 'athlete-registry' ? '*' : ''; });
  'tony-design-gallery awards-tonys-2025-2026 latin-grammy-2026-categories soundtracks music-best-selling-albums music-best-selling-singles music-concert-tours music-best-selling-artists stage-longest-broadway christmas-songs'.split(' ').forEach(function (p) { ROOMS[p] = 'figures'; });
  if (!(page in ROOMS)) return;
  var LABEL = { nba: 'NBA', wnba: 'WNBA', nfl: 'NFL', mlb: 'MLB', nhl: 'NHL', 'tennis-atp': 'Tennis (men)', 'tennis-wta': 'Tennis (women)', cricket: 'Cricket', boxing: 'Boxing', mma: 'Mixed martial arts', wrestling: 'Professional wrestling', 'football-men': 'Football (men)', 'football-women': 'Football (women)', 'olympic-medal': 'Olympic medallist', f1: 'Formula One', motogp: 'MotoGP', cycling: 'Cycling', figures: 'Artists and figures' };
  var EG = { wrestling: 'Hulk Hogan or Terry Bollea', boxing: 'Muhammad Ali or Cassius Clay', figures: 'Bruno Mars or Peter Gene Hernandez', mma: 'a fighter, ring name or legal name', '': 'a name, team, place or word' };
  var ALL = Object.keys(LABEL).filter(function (k) { return k !== 'figures'; }), SETS = ROOMS[page] === '*' ? ALL : ROOMS[page].split(' ').filter(Boolean);
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/đ/gi, 'd').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
  var loads = {}, IX = {}, ready = 0;
  function script(src) { return loads[src] || (loads[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = function () { delete loads[src]; no(new Error(src)); }; document.head.appendChild(s); })); }
  function index(set) {   // one flat list per sport: [folded names, headline, letter, position, legal, aliases]
    if (IX[set]) return Promise.resolve(IX[set]);
    return script('registry/names/' + set + '.js').then(function () {
      var d = window.LLL_RIX[set], out = []; Object.keys(d.rows).forEach(function (l) { d.rows[l].split('\n').forEach(function (n, i) { var k = l + i, x = d.x[k]; out.push([' ' + fold(n) + ' ', n, l, i, x ? x[0] : '', x ? x[1] : '', x ? ' ' + fold(x[0] + ' | ' + x[1] + (x[2] ? ' | ' + x[2] : '')) + ' ' : '']); }); });
      return (IX[set] = out);
    });
  }
  function score(r, q, toks) {   // whole name first, then the start of a name, then every word somewhere
    var n = r[0], a = r[6], s = 0; if (n === ' ' + q + ' ') return 100; if (a && a.indexOf(' ' + q + ' ') >= 0) s = 90;
    if (n.indexOf(' ' + q) === 0) s = Math.max(s, 80); else if (n.indexOf(' ' + q) > 0) s = Math.max(s, 70); if (s) return s; if (toks.length > 1 && r[4]) { var L = fold(r[4]).replace(/ (jr|sr|ii|iii|iv)$/, '').split(' '); if (L[0] === toks[0] && L[L.length - 1] === toks[toks.length - 1]) return 92; }   // first and last of a birth name
    if (a && a.indexOf(' ' + q) >= 0) return 60;
    for (var i = 0; i < toks.length; i++) if (n.indexOf(' ' + toks[i]) < 0 && (!a || a.indexOf(' ' + toks[i]) < 0)) return 0; return 40;
  }
  function date(d) { if (!d) return ''; var c = /^c\. /.test(d) ? 'c. ' : '', p = d.replace(/^c\. /, '').split('-'), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return c + (p.length === 3 ? +p[2] + ' ' + M[p[1] - 1] + ' ' + p[0] : p.length === 2 ? M[p[1] - 1] + ' ' + p[0] : p[0]); }
  function wiki(a) { return a ? '<a class="rs-a" href="https://en.wikipedia.org/wiki/' + esc(encodeURIComponent(a).replace(/%2F/g, '/')) + '" target="_blank" rel="noopener noreferrer">Wikipedia ↗</a>' : ''; }
  function row(set, r) {   // the full record behind a hit, in one shape for every source
    if (set === 'figures') { var f = window.LLL_LEGAL_NAMES[r[1]] || {}; return Promise.resolve({ born: f.b, place: f.p, died: f.d, from: f.c, note: f.o, wp: f.w || r[1] }); }
    if (set === 'wrestling') return script('wrestling/roster-' + r[2] + '.js').then(function () { var w = window.LLL_WR['roster-' + r[2]][r[3]]; return { born: w[3], died: w[4], from: w[6], note: [w[9] ? (/^\d{4}$/.test(w[9]) ? 'Active from ' : 'Active ') + w[9] : '', w[7] ? w[7] + ' cm' : '', w[8] ? w[8] + ' kg' : ''].filter(Boolean).join(' · '), wp: w[10], slug: w[12] }; });
    return script('registry/' + set + '/' + r[2] + '.js').then(function () { var w = window.LLL_REG[set + '/' + r[2]][r[3]]; return { born: w[2], died: w[3], from: w[5], note: w[7], wp: w[6], slug: w[8] }; });
  }
  var box, inp, list, card, stat, seq = 0, timer = 0, hits = [];
  function open(set, r, quiet) {
    var mine = ++seq; row(set, r).then(function (d) { if (mine !== seq) return;
      var f = function (k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + esc(v) + '</dd></div>' : ''; };
      card.innerHTML = '<article class="rs-card"><button type="button" class="rs-x" aria-label="Close this card">×</button><p class="rs-k">' + esc(LABEL[set] || '') + '</p><h3>' + esc(r[1]) + '</h3><dl>' + f('Birth / legal name', r[4]) + f('Also known as', r[5].split('|').join(', ')) + f('Born', [date(d.born), d.place].filter(Boolean).join(', ')) + f('Died', date(d.died)) + f('Country', d.from) + f(set === 'figures' ? 'Known for' : 'Record', d.note) + '</dl><p class="rs-l">' + [d.slug ? '<a class="rs-a" href="people.html#p/' + esc(d.slug) + '">Full profile</a>' : '', wiki(d.wp)].filter(Boolean).join('') + '</p></article>';
      if (!quiet) { var x = card.querySelector('h3'); x.tabIndex = -1; x.focus({ preventScroll: true }); }
    }).catch(function () { if (mine === seq) card.innerHTML = '<p class="rs-s">That card did not load. Check your connection and choose the name again.</p>'; });
  }
  function here(q, toks) {   // words on this page
    var out = [], seen = {}, main = document.querySelector('main') || document.body, E = main.querySelectorAll('h2,h3,h4,td:first-child,td:nth-child(2),th[scope=row],strong,b,summary,button,figcaption');
    for (var i = 0; i < E.length && out.length < 8; i++) { var e = E[i]; if (e.closest('.rs,.fig-modal,nav,[class*=beam],script,.lllx-stage')) continue; var t = (e.textContent || '').replace(/\s+/g, ' ').trim(); if (t.length < 2 || t.length > 90 || seen[t]) continue; var n = ' ' + fold(t) + ' '; if (n.indexOf(' ' + q) < 0) continue; seen[t] = 1; out.push([t, e]); } return out;
  }
  function go(e) {
    for (var p = e; p && p !== document.body; p = p.parentElement) { if (p.tagName === 'DETAILS') p.open = true; if (p.hidden && p.id) { var b = document.querySelector('[aria-controls="' + p.id + '"],[href="#' + p.id + '"]'); if (b) b.click(); } }
    var rm = matchMedia('(prefers-reduced-motion: reduce)').matches, t = e.closest('tr,article,li,figure') || e; t.scrollIntoView({ block: 'center', behavior: rm ? 'auto' : 'smooth' }); t.classList.add('rs-hit'); setTimeout(function () { t.classList.remove('rs-hit'); }, 2600); if (/^(BUTTON|SUMMARY)$/.test(e.tagName)) e.focus({ preventScroll: true });
  }
  function run() {
    var q = fold(inp.value), toks = q.split(' '), mine = ++seq; if (q.length < 2) { list.innerHTML = ''; card.innerHTML = ''; stat.textContent = ''; return; }
    var onpage = here(q, toks); if (SETS.length) stat.textContent = ready ? '' : 'Opening the name index…';
    Promise.all(SETS.map(function (s) { return index(s).then(function (L) { return L.map(function (r) { return [score(r, q, toks), s, r]; }).filter(function (h) { return h[0]; }); }, function () { return []; }); })).then(function (G) {
      if (mine !== seq) return; ready = 1; var A = [].concat.apply([], G).sort(function (a, b) { return b[0] - a[0] || (b[2][5] ? 1 : 0) - (a[2][5] ? 1 : 0) || a[2][1].length - b[2][1].length; }); hits = A.slice(0, 12);
      list.innerHTML = (hits.length ? '<li class="rs-g">People</li>' + hits.map(function (h, i) { var r = h[2], via = h[0] < 100 && r[0].indexOf(' ' + q) < 0 && (r[4] || r[5]); return '<li><button type="button" data-h="' + i + '"><b>' + esc(r[1]) + '</b>' + (via ? '<span>' + esc(r[4] || r[5].split('|')[0]) + '</span>' : '') + (SETS.length > 1 ? '<i>' + esc(LABEL[h[1]]) + '</i>' : '') + '</button></li>'; }).join('') : '') + (onpage.length ? '<li class="rs-g">On this page</li>' + onpage.map(function (o, i) { return '<li><button type="button" data-p="' + i + '"><b>' + esc(o[0]) + '</b></button></li>'; }).join('') : '');
      list._p = onpage; stat.textContent = A.length || onpage.length ? (A.length ? A.length.toLocaleString('en-GB') + (A.length === 1 ? ' person' : ' people') + (A.length > 12 ? ', the closest 12 shown' : '') : '') + (A.length && onpage.length ? ' · ' : '') + (onpage.length ? onpage.length + ' on this page' : '') : 'Nothing found for “' + inp.value.trim() + '”. Try a surname, a ring or stage name, or a birth name.';
      if (hits.length && (hits[0][0] >= 90 || A.length === 1) && !(hits[1] && hits[1][0] === hits[0][0])) open(hits[0][1], hits[0][2], true); else card.innerHTML = '';
    });
  }
  function build() {
    var main = document.querySelector('main'); if (!main || document.querySelector('.rs')) return;
    var st = document.createElement('link'); st.rel = 'stylesheet'; st.href = 'lll-room-search.css'; document.head.appendChild(st);
    box = document.createElement('section'); box.className = 'rs'; box.setAttribute('role', 'search'); box.setAttribute('aria-label', 'Search this room');
    box.innerHTML = '<label for="rs-q">Search this room</label><input type="search" id="rs-q" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Try ' + esc(EG[SETS[0] || ''] || 'a player, nickname or birth name') + '"><p class="rs-s" role="status" aria-live="polite"></p><div class="rs-r"><ul class="rs-o"></ul><div class="rs-c"></div></div>';
    var h = main.querySelector('h1'), at = h; while (at && at.parentElement !== main) at = at.parentElement; if (at) at.insertAdjacentElement('afterend', box); else main.insertBefore(box, main.firstChild);
    inp = box.querySelector('input'); list = box.querySelector('.rs-o'); card = box.querySelector('.rs-c'); stat = box.querySelector('.rs-s');
    inp.addEventListener('focus', function () { SETS.length < 4 && SETS.forEach(function (s) { index(s).catch(function () {}); }); }, { once: true });
    inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 130); });
    inp.addEventListener('keydown', function (e) { var b = list.querySelector('button'); if (e.key === 'Enter' && b) { e.preventDefault(); clearTimeout(timer); b.click(); } else if (e.key === 'ArrowDown' && b) { e.preventDefault(); b.focus(); } else if (e.key === 'Escape') { inp.value = ''; run(); } });
    list.addEventListener('keydown', function (e) { if (!/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); var B = [].slice.call(list.querySelectorAll('button')), i = B.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (B[i] || (i < 0 ? inp : B[B.length - 1])).focus(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-h]'), p = e.target.closest('[data-p]'); if (b) { var h = hits[+b.getAttribute('data-h')]; open(h[1], h[2]); } else if (p) go(list._p[+p.getAttribute('data-p')][1]); else if (e.target.closest('.rs-x')) { card.innerHTML = ''; inp.focus(); } });
  }
  window.LLLRoomSearch = { sets: SETS, search: function (q) { inp.value = q; run(); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
