/* T8cc: instant team and athlete search at the top of every championship room.
   Athletes open the full-screen Personal Profile Card; teams open the team profile. Rooms without person or team cards
   (tennis, cricket, World Cup, boxing) jump to the matching table row instead. */
(function () {
  'use strict';
  var path = (location.pathname.split('/').pop() || '').replace('.html', '');
  var ROOMS = {
    f1: { sports: ['f1'], label: 'Formula 1' }, motogp: { sports: ['moto'], label: 'MotoGP' }, 'tour-de-france': { sports: ['tdf'], label: 'Tour de France' },
    'world-rally': { sports: ['wrc'], label: 'World Rally' }, chess: { sports: ['chess'], label: 'Chess' }, olympics: { sports: ['oly'], label: 'the Olympic Games' },
    nba: { sports: ['nba'], league: 'nba', label: 'NBA' }, mlb: { sports: ['mlb'], league: 'mlb', label: 'MLB' }, nfl: { sports: ['nfl'], league: 'nfl', label: 'NFL' },
    'premier-league': { sports: ['pl'], league: 'pl', label: 'Premier League' }, 'la-liga': { sports: ['laliga'], league: 'laliga', label: 'La Liga' },
    'serie-a': { sports: ['seriea'], league: 'seriea', label: 'Serie A' }, bundesliga: { sports: ['bundesliga'], league: 'bundesliga', label: 'Bundesliga' }, 'ligue-1': { sports: ['ligue1'], league: 'ligue1', label: 'Ligue 1' },
    tennis: { sports: [], label: 'Tennis', jump: true }, cricket: { sports: [], label: 'Cricket', jump: true }, 'fifa-world-cup': { sports: [], label: 'the FIFA World Cup', jump: true }, 'boxing-championship': { sports: [], label: 'World Boxing', jump: true }
  };
  var R = ROOMS[path]; if (!R) return;
  var EURO_KEY = { laliga: 'laliga', bundesliga: 'bundesliga', seriea: 'seriea', ligue1: 'ligue1' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nk(n) { return String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  var idx = null;
  function build() {
    if (idx) return idx; idx = []; var seen = {};
    function add(o) { var k = o.kind + '|' + (o.sport || o.lg || '') + '|' + nk(o.name); if (seen[k]) return; seen[k] = 1; o.k = nk(o.name); idx.push(o); }
    try { (window.LLL_ATHLETE_DIRECTORY || []).forEach(function (a) { if (R.sports.indexOf(a.sport) >= 0) add({ kind: 'athlete', sport: a.sport, name: a.name, detail: a.detail || '' }); }); } catch (e) {}
    try { if (typeof ATHLETE_BIOS !== 'undefined') R.sports.forEach(function (s) { Object.keys(ATHLETE_BIOS[s] || {}).forEach(function (n) { add({ kind: 'athlete', sport: s, name: n, detail: '' }); }); }); } catch (e) {}
    try { if (R.sports.indexOf('chess') >= 0 && typeof CHESS_PLAYERS !== 'undefined') Object.keys(CHESS_PLAYERS).forEach(function (n) { add({ kind: 'athlete', sport: 'chess', name: n, detail: 'World Chess Championship' }); }); } catch (e) {}
    try { if (R.sports.indexOf('tdf') >= 0 && typeof TDF_WINNERS !== 'undefined') TDF_WINNERS.forEach(function (w) { if (w.rider || w.name || w.winner) add({ kind: 'athlete', sport: 'tdf', name: w.rider || w.name || w.winner, detail: 'Tour de France winner' }); }); } catch (e) {}
    try { if (R.sports.indexOf('wrc') >= 0 && typeof WRC_CHAMPIONS !== 'undefined') WRC_CHAMPIONS.forEach(function (w) { if (w.driver) add({ kind: 'athlete', sport: 'wrc', name: w.driver, detail: 'World Rally champion ' + w.year }); }); } catch (e) {}
    try { if (R.sports.indexOf('f1') >= 0 && typeof F1_TEAMS !== 'undefined') F1_TEAMS.forEach(function (t) { add({ kind: 'team', f1: t.id, name: t.name, detail: '2026 Formula 1 team' }); }); } catch (e) {}
    try { if (R.league && window.LLL_TEAM_FACTS && LLL_TEAM_FACTS.teams[R.league]) Object.keys(LLL_TEAM_FACTS.teams[R.league]).forEach(function (n) { add({ kind: 'team', lg: R.league, name: n, detail: R.label + ' team' }); }); } catch (e) {}
    try { var E = window.LLL_EURO && LLL_EURO.data[EURO_KEY[R.league]]; if (E) E.clubs.forEach(function (c) { c.groups.forEach(function (g) { g.players.forEach(function (p) { add({ kind: 'athlete', sport: EURO_KEY[R.league], name: '' + p[0], detail: c.name }); }); }); }); } catch (e) {}
    try { if (R.league === 'pl' && typeof PL_CLUBS !== 'undefined') PL_CLUBS.forEach(function (c) { (c.players || []).forEach(function (p) { add({ kind: 'athlete', sport: 'pl', name: p, detail: c.name }); }); }); } catch (e) {}
    if (R.jump) { document.querySelectorAll('main table tbody tr').forEach(function (tr) { var t = [].map.call(tr.children, function (c) { return c.textContent.replace(/\s+/g, ' ').trim(); }).filter(Boolean).join(' · '); if (t) add({ kind: 'row', name: t.slice(0, 90), detail: 'Table row', el: tr }); }); }
    return idx;
  }
  var olyReady = null;
  function olyRows() {
    if (typeof athLoadAllOlympics !== 'function') return Promise.resolve([]);
    return (olyReady = olyReady || athLoadAllOlympics().then(function () {
      var out = [], seen = {}; Object.keys(OLY_STORE || {}).forEach(function (g) { (OLY_STORE[g].rows || []).forEach(function (r) { var k = r[0] + '|' + r[1]; if (!seen[k]) { seen[k] = 1; out.push({ kind: 'athlete', sport: 'oly', noc: r[1], name: r[0], k: nk(r[0]), detail: (typeof OLY_NOC !== 'undefined' && OLY_NOC[r[1]] ? OLY_NOC[r[1]][0] : r[1]) + ' · Olympic medallist' }); } }); }); return out; }));
  }
  function open(o) {
    if (o.kind === 'athlete' && typeof openAthlete === 'function') return openAthlete(o.sport, o.name, o.noc || '');
    if (o.kind === 'team' && o.f1) { var tile = document.querySelector('[data-f1-team="' + o.f1 + '"]'); if (tile) tile.click(); return; }
    if (o.kind === 'team' && window.LLL_TEAM_PROFILE) return LLL_TEAM_PROFILE.open(o.lg, o.name);
    if (o.kind === 'row' && o.el) { o.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); o.el.classList.add('srs-flash'); setTimeout(function () { o.el.classList.remove('srs-flash'); }, 2200); }
  }
  function mount() {
    if (document.querySelector('.srs-bar')) return;
    var host = document.querySelector('main') || document.body;
    var sec = document.createElement('section'); sec.className = 'srs-bar'; sec.setAttribute('aria-label', 'Search teams and athletes');
    sec.innerHTML = '<label for="srs-q"><b>Find a team or athlete</b> <span>in ' + esc(R.label) + '</span></label><input id="srs-q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="srs-list" placeholder="Start typing a name…"/><ul id="srs-list" role="listbox" hidden></ul><p class="srs-note" id="srs-note" role="status" aria-live="polite"></p>';
    var first = host.firstElementChild; if (first && first.matches('a.lll-wing-label')) first = first.nextElementSibling;
    if (first && first.nextSibling && /hero|head/i.test(first.className + first.tagName)) first.after(sec); else host.insertBefore(sec, host.firstChild);
    var q = sec.querySelector('#srs-q'), ul = sec.querySelector('#srs-list'), note = sec.querySelector('#srs-note'), cur = [], act = -1, token = 0;
    function render() {
      ul.innerHTML = cur.map(function (o, i) { return '<li role="option" id="srs-o' + i + '" data-i="' + i + '"' + (i === act ? ' aria-selected="true"' : '') + '><a href="#srs-result" tabindex="-1"><b>' + esc(o.name) + '</b><span>' + (o.kind === 'team' ? 'Team' : o.kind === 'row' ? 'Row' : 'Athlete') + (o.detail ? ' · ' + esc(o.detail) : '') + '</span></a></li>'; }).join('');
      ul.hidden = !cur.length; q.setAttribute('aria-expanded', cur.length ? 'true' : 'false');
    }
    function run() {
      var t = nk(q.value), my = ++token; act = -1;
      if (t.length < 2) { cur = []; render(); note.textContent = ''; return; }
      var base = build();
      var go = function (rows) {
        if (my !== token) return; var terms = t.split(' ');
        var hit = rows.filter(function (o) { return terms.every(function (x) { return o.k.indexOf(x) >= 0; }); });
        hit.sort(function (a, b) { return (b.k.indexOf(t) === 0) - (a.k.indexOf(t) === 0) || (a.kind === 'team' ? -1 : 0) - (b.kind === 'team' ? -1 : 0) || a.k.localeCompare(b.k); });
        cur = hit.slice(0, 12); render(); note.textContent = hit.length ? hit.length + (hit.length === 1 ? ' match' : ' matches') + (hit.length > 12 ? ', showing the first 12' : '') : 'No match in ' + R.label + '.';
      };
      if (R.sports.indexOf('oly') >= 0) { note.textContent = 'Searching every Olympic Games…'; olyRows().then(function (r) { go(base.concat(r)); }); } else go(base);
    }
    q.addEventListener('input', run);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!cur.length) return; e.preventDefault(); act = (act + (e.key === 'ArrowDown' ? 1 : -1) + cur.length) % cur.length; render(); q.setAttribute('aria-activedescendant', 'srs-o' + act); }
      else if (e.key === 'Enter' && cur.length) { e.preventDefault(); var o = cur[act < 0 ? 0 : act]; ul.hidden = true; open(o); }
      else if (e.key === 'Escape') { ul.hidden = true; }
    });
    ul.addEventListener('click', function (e) { e.preventDefault(); var li = e.target.closest('li'); if (!li) return; var o = cur[+li.dataset.i]; ul.hidden = true; open(o); });
    document.addEventListener('click', function (e) { if (!sec.contains(e.target)) ul.hidden = true; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
