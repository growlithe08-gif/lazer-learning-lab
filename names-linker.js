/* Names linker (23 Nov 2026). Turns plain-text athlete, coach and manager names in a Sports room into buttons that open that
   person's card. Each room only matches names from its OWN sport, so a name never opens another sport's record.
   Names with no individual profile open a short card built from the site's own award or roster records ("Not in the room records" for the rest). */
(function () {
  'use strict';
  var panel = document.getElementById('sports-panel'); if (!panel) return;
  var ROOM = { nfl: 'nfl', nba: 'nba', mlb: 'mlb', 'premier-league': 'pl', tdf: 'tdf', brackets: 'brackets' };
  var COMP_SPORT = { 'wc-men': 'worldcup', 'wc-women': 'worldcup', nba: 'nba', mlb: 'mlb', nfl: 'nfl', t20: 'cricket', ipl: 'cricket', nhl: 'nhl', wbc: 'wbc' };
  var cache = {};
  // surname/short-form aliases -> canonical full name, per room only (never shared across sports)
  var ALIAS = { pl: { 'Konsa': 'Ezri Konsa', 'Madueke': 'Noni Madueke' }, mlb: {} };
  var EXTRA = { mlb: ['Miguel Rojas'] };
  function awardNames(comps) {
    var out = []; if (typeof BRACKET_AWARDS === 'undefined') return out;
    comps.forEach(function (c) { var A = BRACKET_AWARDS[c]; if (!A) return; Object.keys(A.years || {}).forEach(function (y) { Object.keys(A.years[y]).forEach(function (id) {
      if (id === 'fair') return; var w = A.years[y][id], list = Array.isArray(w[0]) ? w : [w]; list.forEach(function (x) { if (x[0] && /\s/.test(x[0])) out.push(x[0]); }); }); }); });
    return out;
  }
  function rosterNames(sp) {
    var out = [], V = window.LLL_VERIFIED_ROSTERS && window.LLL_VERIFIED_ROSTERS.data && window.LLL_VERIFIED_ROSTERS.data[sp]; if (!V) return out;
    Object.keys(V).forEach(function (t) { if (V[t].coach) out.push(V[t].coach); V[t].groups.forEach(function (g) { g.players.forEach(function (p) { out.push(p[0]); }); }); });
    return out;
  }
  function namesFor(sport) {
    if (cache[sport]) return cache[sport];
    var n = [];
    var CL = typeof CHAMPION_LINEUPS !== 'undefined' && CHAMPION_LINEUPS[sport] && CHAMPION_LINEUPS[sport].coach ? [CHAMPION_LINEUPS[sport].coach] : [];
    if (sport === 'nfl') n = CL.concat(rosterNames('nfl'), awardNames(['nfl']));
    else if (sport === 'nba') n = CL.concat(rosterNames('nba'), awardNames(['nba']), typeof NBA_CHAMPIONS !== 'undefined' ? NBA_CHAMPIONS.map(function (r) { return r.mvp; }) : []);
    else if (sport === 'mlb') n = CL.concat(rosterNames('mlb'), awardNames(['mlb']));
    else if (sport === 'pl') { if (typeof PL_CLUBS !== 'undefined') PL_CLUBS.forEach(function (c) { n = n.concat(c.players || []); if (c.manager) n.push(c.manager); });
      if (typeof PL_SEASONS !== 'undefined') PL_SEASONS.forEach(function (r) { String(r.topScorer || '').split(', ').forEach(function (x) { n.push(x); }); }); }
    else if (sport === 'tdf') n = typeof TDF_WINNERS !== 'undefined' ? TDF_WINNERS.map(function (r) { return r.rider; }) : [];
    else if (sport === 'nhl') n = awardNames(['nhl']);
    else if (sport === 'wbc') n = awardNames(['wbc']);
    else if (sport === 'worldcup' || sport === 'cricket') n = awardNames(sport === 'worldcup' ? ['wc-men', 'wc-women'] : ['t20', 'ipl']);
    if (EXTRA[sport]) n = n.concat(EXTRA[sport]);
    var al = ALIAS[sport] || {}, full = new Set(n); Object.keys(al).forEach(function (k) { if (full.has(al[k])) n.push(k); });
    n = Array.from(new Set(n.filter(function (x) { return x && (/\s/.test(x) || al[x]) && x.length > 5 || (al[x] && true); }))).sort(function (a, b) { return b.length - a.length; });
    var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var set = new Set(n);
    cache[sport] = { alias: al, set: set, re: n.length ? new RegExp('(^|[^\\p{L}\\p{N}])(' + n.map(esc).join('|') + ')(?![\\p{L}\\p{N}])', 'gu') : null };
    return cache[sport];
  }
  var SKIP = 'a,button,summary,script,style,select,option,input,textarea,label,[data-ath],.ath-link,.ath-name-link,.verified-roster-player,.ath-modal,h1,h2';
  function linkIn(root, sport) {
    var idx = namesFor(sport); if (!idx.re) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = w.nextNode())) { if (n.nodeValue.trim().length < 6) continue; var p = n.parentElement; if (!p || p.closest(SKIP)) continue; idx.re.lastIndex = 0; if (idx.re.test(n.nodeValue)) nodes.push(n); }
    nodes.forEach(function (node) {
      var t = node.nodeValue, frag = document.createDocumentFragment(), last = 0, m; idx.re.lastIndex = 0;
      while ((m = idx.re.exec(t))) {
        var start = m.index + m[1].length; frag.appendChild(document.createTextNode(t.slice(last, start)));
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ath-name-link'; b.dataset.ath = sport; b.dataset.athName = (idx.alias && idx.alias[m[2]]) || m[2]; b.title = 'Open ' + ((idx.alias && idx.alias[m[2]]) || m[2]) + "'s card"; b.textContent = m[2];
        frag.appendChild(b); last = start + m[2].length;
      }
      frag.appendChild(document.createTextNode(t.slice(last))); node.parentNode.replaceChild(frag, node);
    });
  }
  var busy = false, timer = 0;
  function run() {
    if (busy) return; busy = true;
    try {
      var tab = document.querySelector('#sports-tabs .week-tab.active'), id = tab && tab.dataset.id, body = document.getElementById('sport-body'); if (!body) return;
      if (id === 'brackets') { var c = body.querySelector('[data-comp].active'); var s = c && COMP_SPORT[c.dataset.comp]; if (s) linkIn(body, s); }
      else if (ROOM[id]) linkIn(body, ROOM[id]);
    } finally { busy = false; }
  }
  new MutationObserver(function () { if (busy) return; clearTimeout(timer); timer = setTimeout(run, 80); }).observe(panel, { childList: true, subtree: true });
  run();
  window.LLL_NAMES_LINKER = { run: run, namesFor: namesFor };
})();
