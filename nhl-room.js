/* NHL room (Wing 06): standings snapshot, 32 franchise cards, Stanley Cup ledger, career records, current-season and playoff head-to-head compare, arenas. Data: nhl-data.js */
(function () {
  'use strict';
  var D = window.LLL_NHL, root = document.getElementById('nhl-root'); if (!D || !root) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the NHL source</a>';
  var fmt = function (n) { return n == null ? NS : Number(n).toLocaleString('en-US'); };
  var T = D.teams.map(function (t) { return { id: t[0], name: t[1], code: t[2], st: t[3], conf: t[4], div: t[5], joined: t[6], city: t[7], arena: t[8], cap: t[9], icons: t[10], lineage: t[11], cups: t[12] }; });
  var byId = {}, bySt = {}; T.forEach(function (t) { byId[t.id] = t; bySt[t.st] = t; });
  var rec = {}; Object.keys(D.standings).forEach(function (d) { D.standings[d].forEach(function (r, i) { rec[r[0]] = { gp: r[1], w: r[2], l: r[3], otl: r[4], pts: r[5], divRank: i + 1 }; }); });
  var ordinal = function (n) { return n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]); };
  var table = function (head, rows, cls) { return '<div class="nhl-scroll"><table class="nhl-table ' + (cls || '') + '"><thead><tr>' + head.map(function (h, i) { return '<th' + (i ? ' class="n"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; };
  var teamBtn = function (t, label) { return '<button type="button" class="nhl-link" data-team="' + t.id + '">' + esc(label || t.name) + '</button>'; };

  /* playoff series 2016 to 2026 from brackets-data.js */
  var series = [];
  try {
    (typeof BRACKETS !== 'undefined' && BRACKETS.nhl || []).forEach(function (y) { y.rounds.forEach(function (r) { r[1].forEach(function (s) { var p = s.split('|'); series.push({ year: y.year, round: r[0], w: p[0], l: p[1], sc: p[2] }); }); }); });
  } catch (e) { series = []; }
  var codesOf = function (t) { return t.id === 'uta' ? ['UTA', 'ARI'] : [t.code]; };
  var finalOf = {}; series.forEach(function (s) { if (s.round === 'Stanley Cup Final') finalOf[s.year] = s; });

  var h = '';
  h += '<nav class="nhl-nav" aria-label="NHL room sections"><a href="#nhl-standings">Standings</a><a href="#nhl-teams">32 franchises</a><a href="#nhl-ledger">Stanley Cup ledger</a><a href="#nhl-records">Career records</a><a href="#nhl-compare">Compare</a><a href="#nhl-arenas">Arenas</a></nav>';
  /* standings */
  h += '<section id="nhl-standings" class="nhl-sec"><h2>2026–27 standings</h2><p class="nhl-asof">As of ' + esc(D.standingsAsOf) + '. ESPN standings page, not the NHL’s own table. Teams have played different numbers of games, so points per game is the fair comparison; a points percentage is shown.</p><div class="nhl-grid2">' +
    ['Atlantic', 'Metropolitan', 'Central', 'Pacific'].map(function (d) {
      var rows = D.standings[d].map(function (r, i) { var t = bySt[r[0]]; return '<tr><td class="n">' + (i + 1) + '</td><td>' + teamBtn(t) + '</td><td class="n">' + r[1] + '</td><td class="n">' + r[2] + '</td><td class="n">' + r[3] + '</td><td class="n">' + r[4] + '</td><td class="n"><b>' + r[5] + '</b></td><td class="n">' + (r[5] / (2 * r[1])).toFixed(3).replace(/^0/, '') + '</td></tr>'; });
      return '<div><h3>' + d + ' Division <small>(' + (d === 'Atlantic' || d === 'Metropolitan' ? 'Eastern' : 'Western') + ' Conference)</small></h3>' + table(['#', 'Team', 'GP', 'W', 'L', 'OTL', 'PTS', 'PTS%'], rows) + '</div>';
    }).join('') + '</div><p class="nhl-note">Wild-card order, goals for and against and the 7 December games are ' + NS + '.</p></section>';
  /* teams */
  h += '<section id="nhl-teams" class="nhl-sec"><h2>All 32 franchises</h2><div class="nhl-bar"><label>Filter <select id="nhl-div"><option value="">All divisions</option><option>Atlantic</option><option>Metropolitan</option><option>Central</option><option>Pacific</option></select></label><label>Search <input id="nhl-q" type="search" placeholder="Team, city, arena or player"></label><span id="nhl-count" role="status"></span></div><div class="nhl-teams" id="nhl-teamgrid"></div></section>';
  /* ledger */
  h += '<section id="nhl-ledger" class="nhl-sec"><h2>Stanley Cup champions, 1893–2026</h2><p class="nhl-asof">Winners from the NHL.com complete list, read 7 December 2026. For 1906, 1907 and 1910 two clubs held the Cup in the same year; the list shows the club the source gave first. Runner-up and series score: 2016 to 2026 from this site’s bracket data; 1915 to 2015 from Wikipedia’s List of Stanley Cup champions, read 11 December 2026. Before 1915 the Cup was a challenge trophy with no single final.</p><div class="nhl-bar"><label>Search <input id="nhl-lq" type="search" placeholder="Year or club"></label><span id="nhl-lcount" role="status"></span></div><div id="nhl-ledgerbox"></div></section>';
  /* records */
  h += '<section id="nhl-records" class="nhl-sec"><h2>Career record holders</h2><p class="nhl-asof">Regular-season NHL totals. Skater totals are through 2025–26 unless the note says otherwise; goalie win totals are ' + NS + '.</p>' +
    table(['Player', 'Pos', 'GP', 'Goals', 'Assists', 'Points', 'SO', 'Wins'], D.records.map(function (r) { return '<tr><td><b>' + esc(r.n) + '</b><br><small>' + esc(r.team) + '</small></td><td>' + esc(r.pos) + '</td><td class="n">' + fmt(r.gp) + '</td><td class="n">' + (r.pos === 'G' ? '–' : fmt(r.g)) + '</td><td class="n">' + (r.pos === 'G' ? '–' : fmt(r.a)) + '</td><td class="n">' + (r.pos === 'G' ? '–' : fmt(r.pts)) + '</td><td class="n">' + (r.so == null ? '–' : r.so) + '</td><td class="n">' + (r.pos === 'G' ? (r.wins == null ? 'Not in the NHL source' : r.wins) : '–') + '</td></tr>'; })) +
    '<ul class="nhl-notes">' + D.records.filter(function (r) { return r.note; }).map(function (r) { return '<li><b>' + esc(r.n) + ':</b> ' + esc(r.note) + (r.pos === 'G' ? ' Wins: ' + NS + '.' : '') + '</li>'; }).join('') + '</ul></section>';
  /* compare */
  var opt = function (sel) { return T.slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; }).map(function (t) { return '<option value="' + t.id + '"' + (t.id === sel ? ' selected' : '') + '>' + esc(t.name) + '</option>'; }).join(''); };
  h += '<section id="nhl-compare" class="nhl-sec"><h2>Compare two teams</h2><p class="nhl-asof">Current season is the standings snapshot above; all-time is Stanley Cups and the playoff series on this site from 2016 to 2026. All-time regular-season head-to-head records are ' + NS + '.</p><div class="nhl-bar"><label>Team A <select id="nhl-a">' + opt('car') + '</select></label><label>Team B <select id="nhl-b">' + opt('edm') + '</select></label></div><div id="nhl-cmp"></div></section>';
  /* arenas */
  h += '<section id="nhl-arenas" class="nhl-sec"><h2>The 32 arenas</h2><p class="nhl-asof">Hockey capacities from Wikipedia’s list of NHL arenas (stored copy read 23 November 2026), sorted by capacity. Open the <a href="venues-atlas.html">Venues Atlas</a> for map pins and photographs.</p>' +
    table(['Arena', 'Team', 'City', 'Capacity'], T.slice().sort(function (a, b) { return b.cap - a.cap; }).map(function (t) { return '<tr><td>' + esc(t.arena) + '</td><td>' + teamBtn(t) + '</td><td>' + esc(t.city) + '</td><td class="n">' + t.cap.toLocaleString('en-US') + '</td></tr>'; })) + '</section>';
  root.innerHTML = h;

  /* team grid */
  var grid = document.getElementById('nhl-teamgrid');
  function drawTeams() {
    var d = document.getElementById('nhl-div').value, q = document.getElementById('nhl-q').value.toLowerCase().trim(), n = 0;
    grid.innerHTML = T.filter(function (t) { var hay = (t.name + ' ' + t.city + ' ' + t.arena + ' ' + t.icons).toLowerCase(); return (!d || t.div === d) && (!q || hay.indexOf(q) >= 0); }).map(function (t) { n++; var r = rec[t.st]; return '<button type="button" class="nhl-card" data-team="' + t.id + '"><b>' + esc(t.name) + '</b><span>' + t.div + ' · ' + (t.conf === 'East' ? 'Eastern' : 'Western') + '</span><span>' + t.cups.length + ' Stanley Cup' + (t.cups.length === 1 ? '' : 's') + '</span><span>' + (r ? r.w + '-' + r.l + '-' + r.otl + ', ' + r.pts + ' pts' : '') + '</span></button>'; }).join('');
    document.getElementById('nhl-count').textContent = n + ' of 32 franchises';
  }
  document.getElementById('nhl-div').addEventListener('change', drawTeams); document.getElementById('nhl-q').addEventListener('input', drawTeams); drawTeams();

  /* ledger */
  function drawLedger() {
    var q = document.getElementById('nhl-lq').value.toLowerCase().trim(), n = 0;
    var rows = D.ledger.slice().reverse().filter(function (r) { return !q || (r[0] + ' ' + r[1]).toLowerCase().indexOf(q) >= 0; }).map(function (r) {
      n++; var t = byId[r[2]], f = finalOf[r[0]], none = r[1] === 'No award given';
      var runner = f ? (function () { var los = f.w === t.code || (t.id === 'uta' && f.w === 'ARI') ? f.l : f.w; var lt = T.filter(function (x) { return codesOf(x).indexOf(los) >= 0; })[0]; return (lt ? lt.name : los) + ' (' + f.sc + ')'; })() : '';
      return '<tr><td class="n">' + r[0] + '</td><td>' + (none ? '<i>No award given</i>' : (t ? teamBtn(t, r[1]) : esc(r[1]))) + '</td><td>' + (none ? (r[0] === 1919 ? 'Series cancelled by the influenza epidemic' : 'Season lost to the lockout') : (f ? esc(runner) : (D.ledgerRU && D.ledgerRU[r[0]]) ? esc(D.ledgerRU[r[0]]) : r[0] < 1915 ? '<span class="nhl-dim">Challenge-cup era: see the challenge table in the ledger below</span>' : '<span class="nhl-dim">' + NS + '</span>')) + '</td></tr>';
    });
    document.getElementById('nhl-ledgerbox').innerHTML = rows.length ? table(['Year', 'Champion', 'Runner-up (series)'], rows) : '<p>No match.</p>';
    document.getElementById('nhl-lcount').textContent = n + ' entries';
  }
  document.getElementById('nhl-lq').addEventListener('input', drawLedger); drawLedger();

  /* compare */
  function drawCmp() {
    var a = byId[document.getElementById('nhl-a').value], b = byId[document.getElementById('nhl-b').value], box = document.getElementById('nhl-cmp');
    if (a === b) { box.innerHTML = '<p>Choose two different teams.</p>'; return; }
    var ra = rec[a.st], rb = rec[b.st], pct = function (r) { return (r.pts / (2 * r.gp)).toFixed(3).replace(/^0/, ''); };
    var ca = codesOf(a), cb = codesOf(b);
    var meet = series.filter(function (s) { return (ca.indexOf(s.w) >= 0 && cb.indexOf(s.l) >= 0) || (cb.indexOf(s.w) >= 0 && ca.indexOf(s.l) >= 0); });
    var wa = meet.filter(function (s) { return ca.indexOf(s.w) >= 0; }).length;
    var row = function (k, x, y, better) { var bx = better && x !== y && ((better === 'hi' && x > y) || (better === 'lo' && x < y)); var by = better && x !== y && ((better === 'hi' && y > x) || (better === 'lo' && y < x)); return '<tr><td class="n' + (bx ? ' nhl-best' : '') + '">' + x + '</td><th scope="row">' + k + '</th><td class="n' + (by ? ' nhl-best' : '') + '">' + y + '</td></tr>'; };
    var s = '<div class="nhl-scroll"><table class="nhl-table nhl-cmp"><thead><tr><th class="n">' + esc(a.name) + '</th><th></th><th class="n">' + esc(b.name) + '</th></tr></thead><tbody>' +
      row('Stanley Cups (all time)', a.cups.length, b.cups.length, 'hi') + row('Most recent Cup', a.cups.length ? a.cups[a.cups.length - 1] : '–', b.cups.length ? b.cups[b.cups.length - 1] : '–') + row('Joined the NHL', a.joined, b.joined) +
      row('Arena capacity', a.cap.toLocaleString('en-US'), b.cap.toLocaleString('en-US')) +
      row('2026–27 games played', ra.gp, rb.gp) + row('Record (W-L-OTL)', ra.w + '-' + ra.l + '-' + ra.otl, rb.w + '-' + rb.l + '-' + rb.otl) + row('Points', ra.pts, rb.pts, 'hi') + row('Points percentage', pct(ra), pct(rb), 'hi') + row('Division', a.div, b.div) +
      row('Playoff series won against each other, 2016–2026', wa, meet.length - wa, 'hi') + '</tbody></table></div>';
    s += '<p class="nhl-note">' + (meet.length ? 'Playoff meetings on this site, 2016–2026: ' + meet.map(function (m) { var wt = T.filter(function (x) { return codesOf(x).indexOf(m.w) >= 0; })[0]; return m.year + ' ' + esc(m.round) + ', ' + esc(wt.name) + ' won ' + esc(m.sc); }).join('; ') + '.' : 'These teams did not meet in the playoffs between 2016 and 2026 in this site’s bracket data.') + ' All-time regular-season record between them: ' + NS + '.</p>';
    box.innerHTML = s;
  }
  document.getElementById('nhl-a').addEventListener('change', drawCmp); document.getElementById('nhl-b').addEventListener('change', drawCmp); drawCmp();

  /* team profile dialog */
  var dlg = document.createElement('dialog'); dlg.className = 'nhl-dlg'; dlg.setAttribute('aria-label', 'Team profile'); document.body.appendChild(dlg); var lastBtn = null;
  function open(id) {
    var t = byId[id]; if (!t) return; var r = rec[t.st];
    dlg.innerHTML = '<button type="button" class="nhl-x" aria-label="Close">×</button><h2>' + esc(t.name) + '</h2><p>' + t.div + ' Division · ' + (t.conf === 'East' ? 'Eastern' : 'Western') + ' Conference</p><dl class="nhl-dl">' +
      '<dt>Joined the NHL</dt><dd>' + t.joined + '</dd><dt>Arena</dt><dd>' + esc(t.arena) + ', ' + esc(t.city) + ' · ' + t.cap.toLocaleString('en-US') + ' seats</dd>' +
      '<dt>Stanley Cups</dt><dd>' + t.cups.length + (t.cups.length ? ' (' + t.cups.join(', ') + ')' : '') + '</dd>' +
      '<dt>2026–27</dt><dd>' + (r ? r.w + '-' + r.l + '-' + r.otl + ', ' + r.pts + ' points from ' + r.gp + ' games, ' + ordinal(r.divRank) + ' in the ' + t.div + ' Division' : NS) + '</dd>' +
      '<dt>Franchise icons</dt><dd>' + esc(t.icons) + '</dd><dt>Current roster</dt><dd>' + NS + '</dd></dl>' + (t.lineage ? '<p class="nhl-note">' + esc(t.lineage) + '</p>' : '') +
      '<p class="nhl-note">Joined-NHL years and franchise icons are editor-compiled and were not re-checked on 7 December 2026. Cup years come from the NHL.com list. <a href="nhl.html#nhl-compare">Compare this team</a> · <a href="venues-atlas.html">Venues Atlas</a></p>';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    dlg.querySelector('.nhl-x').addEventListener('click', function () { dlg.close(); });
    try { document.getElementById('nhl-a').value = id; drawCmp(); } catch (e) {}
  }
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (lastBtn) try { lastBtn.focus(); } catch (e) {} });
  root.addEventListener('click', function (e) { var b = e.target.closest('[data-team]'); if (b) { lastBtn = b; open(b.getAttribute('data-team')); } });
  var m = location.hash.match(/^#team=([a-z]+)$/); if (m) open(m[1]);
})();
