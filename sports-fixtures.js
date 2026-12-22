/* T9b: "Every match, in order" for the football league rooms.
   Pick a season and a club to see the exact order in which that club met every opponent, with venue side, score and result,
   or read the whole season round by round. Fixtures: openfootball football.json (CC0), lazy-loaded per league (fixtures-<code>.js).
   Club file: grounds, sponsors and best-documented players from Wikidata (CC0), lazy-loaded (club-facts.js).
   Matches dated before 10 December 2026 with no score in the source read "No score in source"; nothing is guessed. */
(function () {
  'use strict';
  var ROOM = (document.body && document.body.dataset.sportsRoom) || (/efl\.html$/.test(location.pathname) ? 'efl' : '');
  var MAP = { 'premier-league': ['premier-league'], 'la-liga': ['la-liga'], seriea: ['serie-a'], bundesliga: ['bundesliga'], ligue1: ['ligue-1'], efl: ['efl-championship', 'efl-league-one', 'efl-league-two'] };
  var codes = MAP[ROOM]; if (!codes) return;
  var NAMES = { 'premier-league': 'Premier League', 'la-liga': 'La Liga', 'serie-a': 'Serie A', bundesliga: 'Bundesliga', 'ligue-1': 'Ligue 1', 'efl-championship': 'Championship', 'efl-league-one': 'League One', 'efl-league-two': 'League Two' };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var state = { code: codes[0], season: '', team: '', view: 'club' };
  var loading = {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(src, test) {
    if (test()) return Promise.resolve();
    if (loading[src]) return loading[src];
    return (loading[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));
  }
  function fx() { return (window.LLL_FIXTURES || {})[state.code]; }
  function day(d) { return +d.slice(6, 8) + ' ' + MONTHS[+d.slice(4, 6) - 1] + '<span class="sfx-yr"> ' + d.slice(0, 4) + '</span>'; }
  function seasonLabel(s) { return s.slice(0, 4) + '–' + s.slice(5); }
  var box;
  function mount() {
    if (box) return;
    var main = document.getElementById('site-primary') || document.querySelector('main');
    if (!main) return;
    box = document.createElement('section'); box.className = 'sfx'; box.id = 'every-match'; box.setAttribute('aria-labelledby', 'sfx-h');
    box.innerHTML = '<h2 id="sfx-h">Every match, in order</h2><p class="sfx-lead">Choose a season and a club to see who they played, in the order they played them. Switch to the full season to read every round.</p><div class="sfx-bar" role="group" aria-label="Fixture filters"></div><div class="sfx-out" aria-live="polite"><p class="sfx-note">Loading fixtures…</p></div>';
    main.appendChild(box);  /* after the room's own ledgers, inside main */
    box.addEventListener('change', onChange); box.addEventListener('click', onClick);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '400px' }) : null;
    if (io) io.observe(box); else start();
    if (location.hash === '#every-match') start();
    /* some rooms re-flow their panels after load and the observer can miss the section; start anyway once the page settles */
    setTimeout(function () { if (io) io.disconnect(); start(); }, 2500);
  }
  function start() {
    load('fixtures-' + state.code + '.js', function () { return !!fx(); }).then(function () {
      var F = fx(), ss = Object.keys(F.seasons).sort();
      if (!state.season || !F.seasons[state.season]) state.season = ss[ss.length - 1];
      var T = F.seasons[state.season].teams; if (T.indexOf(state.team) < 0) state.team = T[0];
      bar(); render();
    }, function () { box.querySelector('.sfx-out').innerHTML = '<p class="sfx-note">The fixture file could not be loaded.</p>'; });
  }
  function bar() {
    var F = fx(), ss = Object.keys(F.seasons).sort().reverse(), T = F.seasons[state.season].teams;
    var h = '';
    if (codes.length > 1) h += '<label>Division <select data-f="code">' + codes.map(function (c) { return '<option value="' + c + '"' + (c === state.code ? ' selected' : '') + '>' + NAMES[c] + '</option>'; }).join('') + '</select></label>';
    h += '<label>Season <select data-f="season">' + ss.map(function (s) { return '<option value="' + s + '"' + (s === state.season ? ' selected' : '') + '>' + seasonLabel(s) + '</option>'; }).join('') + '</select></label>';
    h += '<label>Club <select data-f="team"' + (state.view === 'club' ? '' : ' disabled') + '>' + T.map(function (t) { return '<option' + (t === state.team ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
    h += '<div class="sfx-seg" role="radiogroup" aria-label="View"><button type="button" role="radio" data-v="club" aria-checked="' + (state.view === 'club') + '">One club</button><button type="button" role="radio" data-v="rounds" aria-checked="' + (state.view === 'rounds') + '">Whole season</button></div>';
    box.querySelector('.sfx-bar').innerHTML = h;
  }
  function onChange(e) {
    var k = e.target.dataset && e.target.dataset.f; if (!k) return;
    state[k] = e.target.value; if (k === 'code') state.season = '';
    start();
  }
  function onClick(e) {
    var v = e.target.closest('[data-v]'); if (v) { state.view = v.dataset.v; bar(); render(); return; }
    var t = e.target.closest('[data-team]'); if (t) { state.team = t.dataset.team; state.view = 'club'; bar(); render(); box.querySelector('.sfx-bar').scrollIntoView({ block: 'nearest' }); }
  }
  function score(m) { return m.length === 6 ? m[4] + '–' + m[5] : null; }
  function render() {
    var F = fx(), S = F.seasons[state.season], T = S.teams, out = box.querySelector('.sfx-out');
    var note = S.note ? '<p class="sfx-season-note">' + esc(S.note) + '</p>' : '';
    var foot = '<p class="sfx-src">Fixtures and scores: <a href="https://github.com/openfootball/football.json" target="_blank" rel="noopener noreferrer">openfootball football.json ↗</a> (public domain), read 10 December 2026. Past matches with no score in that source are marked No score in source.</p>';
    if (state.view === 'rounds') {
      var byR = {}, order = [];
      S.m.forEach(function (m) { var k = m[0] || 0; if (!byR[k]) { byR[k] = []; order.push(k); } byR[k].push(m); });
      order.sort(function (a, b) { return a - b; });
      out.innerHTML = note + '<div class="sfx-rounds">' + order.map(function (r) {
        return '<section class="sfx-round"><h3>' + (r ? 'Round ' + r : 'Play-offs and extra matches') + '</h3><ol>' + byR[r].map(function (m) {
          var sc = score(m);
          return '<li><time>' + day(m[1]) + '</time><button type="button" class="sfx-t" data-team="' + esc(T[m[2]]) + '">' + esc(T[m[2]]) + '</button><b class="sfx-sc' + (sc ? '' : ' is-open') + '">' + (sc || (m[4] === 'f' ? 'v' : 'No score in source')) + '</b><button type="button" class="sfx-t" data-team="' + esc(T[m[3]]) + '">' + esc(T[m[3]]) + '</button></li>';
        }).join('') + '</ol></section>';
      }).join('') + '</div>' + foot;
      return;
    }
    var ti = T.indexOf(state.team), rows = S.m.filter(function (m) { return m[2] === ti || m[3] === ti; });
    var w = 0, d = 0, l = 0, gf = 0, ga = 0, n = 0, open = 0, future = 0;
    var body = rows.map(function (m, i) {
      var home = m[2] === ti, opp = T[home ? m[3] : m[2]], sc = score(m), res = '', cls = '';
      if (sc) {
        var f = home ? m[4] : m[5], a = home ? m[5] : m[4]; n++; gf += f; ga += a;
        if (f > a) { w++; res = 'W'; cls = 'w'; } else if (f < a) { l++; res = 'L'; cls = 'l'; } else { d++; res = 'D'; cls = 'd'; }
        sc = f + '–' + a;
      } else if (m[4] === 'f') future++; else open++;
      return '<tr><td class="num">' + (i + 1) + '</td><td>' + day(m[1]) + '</td><td class="num">' + (m[0] || '–') + '</td><td><span class="sfx-long">' + (home ? 'Home' : 'Away') + '</span><span class="sfx-short" aria-hidden="true">' + (home ? 'H' : 'A') + '</span></td><td><button type="button" class="sfx-t" data-team="' + esc(opp) + '">' + esc(opp) + '</button></td><td class="num">' + (sc || (m[4] === 'f' ? 'To be played' : 'No score in source')) + '</td><td>' + (res ? '<span class="sfx-r sfx-r-' + cls + '">' + res + '</span>' : '') + '</td></tr>';
    }).join('');
    var sum = '<dl class="sfx-sum"><div><dt>Matches</dt><dd>' + rows.length + '</dd></div><div><dt>Won · drawn · lost</dt><dd>' + w + ' · ' + d + ' · ' + l + '</dd></div><div><dt>Goals for · against</dt><dd>' + gf + ' · ' + ga + '</dd></div><div><dt>Points from scored matches</dt><dd>' + (w * 3 + d) + '</dd></div></dl>' +
      ((open || future) ? '<p class="sfx-note">' + (open ? open + ' past match' + (open > 1 ? 'es have' : ' has') + ' no score in the source. ' : '') + (future ? future + ' still to be played.' : '') + '</p>' : '');
    out.innerHTML = note + '<div class="sfx-club"><div><h3>' + esc(state.team) + ', ' + seasonLabel(state.season) + '</h3>' + sum +
      '<div class="table-wrap"><table class="sfx-tbl"><caption class="sfx-vh">' + esc(state.team) + ' matches in order</caption><thead><tr><th scope="col">#</th><th scope="col">Date</th><th scope="col">Round</th><th scope="col">Venue</th><th scope="col">Opponent</th><th scope="col">Score</th><th scope="col">Result</th></tr></thead><tbody>' + body + '</tbody></table></div></div><aside class="sfx-file" aria-label="Club file"><p class="sfx-note">Loading club file…</p></aside></div>' + foot;
    clubFile(state.team);
  }
  function yrs(s, e) { return s && e ? (s === e ? '' + s : s + '–' + e) : s ? 'from ' + s : e ? 'until ' + e : 'years not listed in Wikidata'; }
  function clubFile(name) {
    load('club-facts.js', function () { return !!window.LLL_CLUB_FACTS; }).then(function () {
      var el = box.querySelector('.sfx-file'); if (!el || state.team !== name) return;
      var C = window.LLL_CLUB_FACTS, q = C.names[name], r = q && C.clubs[q];
      if (!r) { el.innerHTML = '<h3>Club file</h3><p class="sfx-note">This club has no matching entry in the Wikidata club file.</p>'; return; }
      var li = function (a) { return '<li>' + esc(a[0]) + ' <span>' + yrs(a[1], a[2]) + '</span></li>'; };
      var h = '<h3>Club file</h3><dl class="sfx-facts"><div><dt>Founded</dt><dd>' + (r.f || 'Founding year not in Wikidata') + '</dd></div>' + (r.w ? '<div><dt>Website</dt><dd><a href="' + esc(r.w) + '" target="_blank" rel="noopener noreferrer">' + esc(r.w.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + ' ↗</a></dd></div>' : '') + '</dl>';
      h += '<h4>Grounds</h4>' + (r.v.length ? '<ul class="sfx-list">' + r.v.map(li).join('') + '</ul>' : '<p class="sfx-note">Wikidata lists no home ground for this club.</p>');
      h += '<h4>Sponsors in Wikidata</h4>' + (r.s.length ? '<ul class="sfx-list">' + r.s.map(li).join('') + '</ul>' : '<p class="sfx-note">Wikidata lists no sponsor for this club.</p>');
      h += '<h4>Best-documented players, past and present</h4>' + (r.p.length ? '<ul class="sfx-list sfx-players">' + r.p.map(function (p) { return '<li><a href="people.html#q/' + encodeURIComponent(p[0]) + '">' + esc(p[0]) + '</a> <span>' + (p[1].length ? p[1].map(function (s) { return yrs(s[0], s[1]); }).join(', ') : 'years not listed in Wikidata') + '</span></li>'; }).join('') + '</ul>' : '<p class="sfx-note">Wikidata lists no players for this club.</p>');
      h += '<p class="sfx-src">Club file: <a href="https://www.wikidata.org/wiki/' + esc(q) + '" target="_blank" rel="noopener noreferrer">Wikidata ' + esc(q) + ' ↗</a> (CC0), read 10 December 2026. Players are ranked by how many Wikipedia editions write about them.</p>';
      el.innerHTML = h;
    }, function () { var el = box.querySelector('.sfx-file'); if (el) el.innerHTML = '<p class="sfx-note">The club file could not be loaded.</p>'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
