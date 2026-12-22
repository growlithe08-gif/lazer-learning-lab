/* F1 Databank (Wing 06): every World Championship driver, constructor, circuit and race since 1950, from the open F1DB dataset. */
(function () {
  'use strict';
  var D = window.LLL_F1DB, app = document.getElementById('f1d-main');
  if (!D || !app) return;
  var DR = D.drivers, CO = D.cons, CI = D.circ, RA = D.races, NAT = D.nat, GP = D.gps, SE = D.seasons, MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var dIdx = {}, cIdx = {}, xIdx = {}, rIdx = {};
  DR.forEach(function (r, i) { dIdx[r[0]] = i; }); CO.forEach(function (r, i) { cIdx[r[0]] = i; }); CI.forEach(function (r, i) { xIdx[r[0]] = i; }); RA.forEach(function (r, i) { rIdx[r[0]] = i; });
  /* ---------- data-refresh-overrides.js: fresh results applied on top of the generated data (see README) ---------- */
  D.pending = 0;
  (function () {
    var O = window.LLL_OVERRIDES && window.LLL_OVERRIDES.f1; if (!O) return;
    var di = function (id) { return id && dIdx[id] != null ? dIdx[id] : -1; }, ci = function (id) { return id && cIdx[id] != null ? cIdx[id] : -1; };
    var open = {}; SE.forEach(function (x) { var rs = RA.filter(function (r) { return r[1] === x[0]; }); if (rs.length && rs[rs.length - 1][6] < 0) open[x[0]] = 1; });
    (O.races || []).forEach(function (o) {
      var r = RA.filter(function (x) { return x[1] === o.year && x[2] === o.round; })[0]; if (!r || r[6] >= 0) return;
      var w = di(o.winner), t = ci(o.team); if (w < 0 || t < 0) return;
      r[6] = w; r[7] = t; r[8] = di(o.pole); r[9] = di(o.fastestLap); if (o.laps) r[10] = o.laps; r[11] = di(o.second); r[12] = di(o.third); if (o.time) r[14] = o.time;
      if (D.next && D.next[0] && D.next[0][0] === r[0]) D.next = [];
      DR[w][10]++; [w, r[11], r[12]].forEach(function (i) { if (i >= 0) DR[i][11]++; }); if (r[8] >= 0) DR[r[8]][12]++; if (r[9] >= 0) DR[r[9]][13]++; CO[t][6]++; CO[t][7]++; D.pending++;
      D.through = o.year + ' ' + (GP[r[4]] ? GP[r[4]][0] : r[4]) + ' GP (round ' + o.round + ', from data-refresh-overrides.js)';
    });
    Object.keys(O.champions || {}).forEach(function (y) {
      var c = O.champions[y], row = SE.filter(function (x) { return x[0] === +y; })[0]; if (!row || !open[y]) return; var d = di(c.driver), t = ci(c.constructor);
      if (d >= 0) { row[2] = d; row[3] = c.points == null ? null : c.points; DR[d][14]++; D.pending++; }
      if (t >= 0) { row[4] = t; row[5] = c.constructorPoints == null ? null : c.constructorPoints; CO[t][10]++; }
    });
    Object.keys(O.standings || {}).forEach(function (y) {
      var s = O.standings[y]; if (!D.stand[y]) return;
      if (s.drivers) D.stand[y].d = s.drivers.map(function (x, k) { return [di(x.driver), ci(x.team), x.points, k + 1, x.wins || 0]; }).filter(function (x) { return x[0] >= 0; });
      if (s.constructors) D.stand[y].c = s.constructors.map(function (x, k) { return [ci(x.team), x.points, k + 1, x.wins || 0]; }).filter(function (x) { return x[0] >= 0; });
    });
  })();
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { if (n == null || n === '') return '–'; n = +n; return n % 1 ? n.toFixed(1).replace(/\.0$/, '') : String(n); };
  var natN = function (id) { return NAT[id] ? NAT[id][1] || NAT[id][0] : id || '–'; };
  var isoOf = function (id) { return (window.LLL_F1_ISO || {})[id] || ''; };
  var slugOf = function (n) { return String(n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  /* Driver header shared by every driver page: portrait slot, number, flag, country, born/died and world titles, as on the Formula 1 athlete card */
  var drvHead = function (i, r) {
    var iso = isoOf(r[2]), yrs = [];
    Object.keys(D.stand || {}).forEach(function (y) { var d = D.stand[y].d; if (d && d[0] && d[0][0] === i && +y < +(D.through[0] || 9999)) yrs.push(y); });
    var sub = (iso ? '<img class="f1d-flag" src="flags/' + iso + '.png" alt="" onerror="this.remove()"> ' : '') + esc(natN(r[2])) + ' · born ' + esc(r[3] || 'date not recorded') + (r[5] ? ' in ' + esc(r[5]) : '') + (r[4] ? ' · died ' + esc(r[4]) : '');
    return '<div class="f1d-head"><div class="f1d-ph"><img src="f1-' + slugOf(r[1]) + '.jpg" alt="Portrait of ' + esc(r[1]) + '" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden>Portrait coming soon</span></div>' +
      (r[7] ? '<div class="f1d-num"><b>#' + esc(r[7]) + '</b><small>driver number</small></div>' : '') +
      '<div class="f1d-who"><h2>' + esc(r[1]) + '</h2><p class="f1d-sub">' + sub + '</p></div>' +
      '<div class="f1d-wdc"><b>' + (r[14] || 0) + '</b><small>world title' + (r[14] === 1 ? '' : 's') + '</small>' + (yrs.length && yrs.length === r[14] ? '<em>' + yrs.join(' · ') + '</em>' : '') + '</div></div>';
  };
  var cntN = function (id) { return NAT[id] ? NAT[id][0] : id || '–'; };
  var gpN = function (id) { return GP[id] ? GP[id][0] : id; };
  var dName = function (i) { return i < 0 ? '–' : DR[i][1]; }, cName = function (i) { return i < 0 ? '–' : CO[i][1]; };
  var dBtn = function (i) { return i < 0 ? '–' : '<button type="button" class="f1d-l" data-k="d" data-i="' + i + '">' + esc(DR[i][1]) + '</button>'; };
  var cBtn = function (i) { return i < 0 ? '–' : '<button type="button" class="f1d-l" data-k="c" data-i="' + i + '">' + esc(CO[i][1]) + '</button>'; };
  var xBtn = function (i) { return i < 0 ? '–' : '<button type="button" class="f1d-l" data-k="x" data-i="' + i + '">' + esc(CI[i][1]) + '</button>'; };
  var rBtn = function (i, t) { return '<button type="button" class="f1d-l" data-k="r" data-i="' + i + '">' + esc(t) + '</button>'; };
  var raceLabel = function (r) { return r[1] + ' ' + gpN(r[4]) + ' GP'; };
  var $ = function (s, el) { return (el || document).querySelector(s); };

  /* ---------- tables with sortable headers and a "show more" cap ---------- */
  var tid = 0, TABLES = {};
  function table(cols, rows, o) {
    o = o || {}; var id = 't' + (++tid), cap = o.cap || 100;
    TABLES[id] = { cols: cols, rows: rows, cap: cap, shown: cap, sort: o.sort == null ? -1 : o.sort, dir: o.dir || -1 };
    return '<div class="f1d-tw" data-t="' + id + '">' + tbl(id) + '</div>';
  }
  function tbl(id) {
    var t = TABLES[id], rows = t.rows.slice();
    if (t.sort >= 0) { var c = t.cols[t.sort]; rows.sort(function (a, b) { var x = c.v(a), y = c.v(b); if (x == null) x = t.dir < 0 ? -1e12 : 1e12; if (y == null) y = t.dir < 0 ? -1e12 : 1e12; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * t.dir; }); }
    var h = '<table class="f1d-t"><thead><tr>' + t.cols.map(function (c, i) { return '<th scope="col"' + (c.num ? ' class="n"' : '') + '><button type="button" class="f1d-th" data-s="' + i + '"' + (t.sort === i ? ' aria-sort="' + (t.dir > 0 ? 'ascending' : 'descending') + '"' : '') + '>' + esc(c.h) + (t.sort === i ? (t.dir > 0 ? ' ▲' : ' ▼') : '') + '</button></th>'; }).join('') + '</tr></thead><tbody>';
    rows.slice(0, t.shown).forEach(function (r) { h += '<tr>' + t.cols.map(function (c) { return '<td' + (c.num ? ' class="n"' : '') + '>' + c.f(r) + '</td>'; }).join('') + '</tr>'; });
    h += '</tbody></table><p class="f1d-more">' + (rows.length > t.shown ? '<button type="button" class="f1d-btn" data-more="' + id + '">Show 100 more (' + (rows.length - t.shown) + ' left)</button> ' : '') + '<span>' + rows.length + ' row' + (rows.length === 1 ? '' : 's') + '</span></p>';
    return h;
  }
  app.addEventListener('click', function (e) {
    var th = e.target.closest('.f1d-th'), mo = e.target.closest('[data-more]');
    if (th) { var id = th.closest('.f1d-tw').dataset.t, t = TABLES[id], s = +th.dataset.s; if (t.sort === s) t.dir = -t.dir; else { t.sort = s; t.dir = t.cols[s].num ? -1 : 1; } th.closest('.f1d-tw').innerHTML = tbl(id); return; }
    if (mo) { var t2 = TABLES[mo.dataset.more]; t2.shown += 100; mo.closest('.f1d-tw').innerHTML = tbl(mo.dataset.more); return; }
  });

  /* ---------- dialog ---------- */
  var dlg = document.createElement('div'); dlg.className = 'f1d-modal'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'F1 dossier');
  document.body.appendChild(dlg); var lastFocus = null;
  function openD(html) { lastFocus = document.activeElement; dlg.innerHTML = '<div class="f1d-box"><button type="button" class="f1d-x" aria-label="Close">✕</button>' + html + '</div>'; dlg.hidden = false; dlg.scrollTop = 0; dlg.querySelector('.f1d-x').focus(); document.documentElement.classList.add('f1d-lock'); }
  function closeD() { dlg.hidden = true; document.documentElement.classList.remove('f1d-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.f1d-x')) closeD(); else linkClick(e); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) closeD(); });
  document.addEventListener('click', function (e) { if (!dlg.contains(e.target)) linkClick(e); });
  function linkClick(e) {
    var b = e.target.closest('.f1d-l'); if (!b) return; var k = b.dataset.k, i = +b.dataset.i;
    if (k === 'd' || k === 'c' || k === 'x') showProfile(k, i); else if (k === 'r') raceD(i); else if (k === 's') { go('seasons'); setYear(i); closeD(); } else if (k === 'n') { nationD(b.dataset.n); }
  }
  var stats = function (a) { return '<dl class="f1d-stats">' + a.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; };

  /* ---------- dossiers ---------- */
  function driverD(i) {
    var r = DR[i], s = D.dseas[i] || [];
    var wins = RA.filter(function (x) { return x[6] === i; });
    var tm = function (a) { return a.map(cBtn).join(', '); };
    var h = drvHead(i, r);
    h += stats([['Titles', r[14]], ['Race wins', r[10]], ['Podiums', r[11]], ['Poles', r[12]], ['Fastest laps', r[13]], ['Starts', r[8]], ['Entries', r[9]], ['Career points', fmt(r[15])], ['Best finish', r[16] ? 'P' + r[16] : '–'], ['Best grid', r[17] ? 'P' + r[17] : '–'], ['Seasons', r[18] ? r[18] + (r[19] !== r[18] ? '–' + r[19] : '') : '–'], ['Laps raced', r[20]]]);
    if (s.length) h += '<h3>Season by season</h3>' + table([{ h: 'Year', v: function (x) { return x[0]; }, f: function (x) { return '<button type="button" class="f1d-l" data-k="s" data-i="' + x[0] + '">' + x[0] + '</button>'; }, num: 1 }, { h: 'Team', v: function (x) { return cName(x[1][0]); }, f: function (x) { return tm(x[1]); } }, { h: 'Races', v: function (x) { return x[2]; }, f: function (x) { return x[2]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }, { h: 'Points', v: function (x) { return x[5]; }, f: function (x) { return fmt(x[5]); }, num: 1 }, { h: 'Final pos.', v: function (x) { return x[6]; }, f: function (x) { return x[6] ? (x[6] === 1 ? '🏆 1' : x[6]) : '–'; }, num: 1 }], s, { sort: 0, dir: 1, cap: 40 });
    if (wins.length) h += '<h3>Grand Prix wins (' + wins.length + ')</h3>' + table(raceCols(), wins, { sort: 1, dir: 1, cap: 30 });
    h += '<p class="f1d-fine">Source: F1DB (CC BY 4.0). Results through ' + esc(D.through) + '.</p>'; openD(h);
  }
  function raceCols() {
    return [{ h: 'Race', v: function (r) { return r[1] * 100 + r[2]; }, f: function (r) { return rBtn(rIdx[r[0]], raceLabel(r)); } }, { h: 'Year', v: function (r) { return r[1]; }, f: function (r) { return r[1]; }, num: 1 }, { h: 'Circuit', v: function (r) { return r[5] >= 0 ? CI[r[5]][1] : ''; }, f: function (r) { return xBtn(r[5]); } }, { h: 'Winner', v: function (r) { return dName(r[6]); }, f: function (r) { return dBtn(r[6]); } }, { h: 'Team', v: function (r) { return cName(r[7]); }, f: function (r) { return cBtn(r[7]); } }];
  }
  function conD(i) {
    var r = CO[i], s = D.cseas[i] || [], wins = RA.filter(function (x) { return x[7] === i; });
    var h = '<h2>' + esc(r[2] || r[1]) + '</h2><p class="f1d-sub">' + esc(cntN(r[3])) + ' · ' + (r[13] ? r[13] + (r[14] !== r[13] ? '–' + r[14] : '') : 'seasons not recorded') + '</p>';
    h += stats([['Titles', r[10]], ['Race wins', r[6]], ['Podiums', r[7]], ['Poles', r[8]], ['Fastest laps', r[9]], ['Starts', r[4]], ['1-2 finishes', r[16]], ['Points', fmt(r[11])], ['Best finish', r[12] ? 'P' + r[12] : '–'], ['Best championship', r[15] ? 'P' + r[15] : '–']]);
    var cnt = {}; wins.forEach(function (x) { cnt[x[6]] = (cnt[x[6]] || 0) + 1; });
    var top = Object.keys(cnt).map(function (k) { return [+k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10);
    if (top.length) h += '<h3>Most wins for the team</h3><p>' + top.map(function (t) { return dBtn(t[0]) + ' (' + t[1] + ')'; }).join(' · ') + '</p>';
    if (s.length) h += '<h3>Season by season</h3>' + table([{ h: 'Year', v: function (x) { return x[0]; }, f: function (x) { return '<button type="button" class="f1d-l" data-k="s" data-i="' + x[0] + '">' + x[0] + '</button>'; }, num: 1 }, { h: 'Races', v: function (x) { return x[1]; }, f: function (x) { return x[1]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[2]; }, f: function (x) { return x[2]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }, { h: 'Points', v: function (x) { return x[4]; }, f: function (x) { return fmt(x[4]); }, num: 1 }, { h: 'Champ. pos.', v: function (x) { return x[5]; }, f: function (x) { return x[5] ? (x[5] === 1 ? '🏆 1' : x[5]) : '–'; }, num: 1 }], s, { sort: 0, dir: 1, cap: 40 });
    h += '<p class="f1d-fine">Source: F1DB (CC BY 4.0). Championship points follow the rules of each year.</p>'; openD(h);
  }
  function circD(i) {
    var r = CI[i], rs = RA.filter(function (x) { return x[5] === i; }), f = D.circfast[i];
    var h = '<h2>' + esc(r[2] || r[1]) + '</h2><p class="f1d-sub">' + esc(r[5] || '') + ', ' + esc(cntN(r[6])) + ' · ' + esc((r[3] || '').toLowerCase()) + (r[4] ? ' · ' + esc(r[4].toLowerCase().replace('_', '-')) : '') + '</p>';
    h += stats([['Grands Prix held', r[11]], ['First / last', (r[12] || '–') + ' / ' + (r[13] || '–')], ['Length', r[9] ? r[9].toFixed(3) + ' km' : 'Length not in the F1 dataset'], ['Turns', r[10] || 'Turn count not in the F1 dataset'], ['Fastest race lap on record', f ? esc(f[0]) + ' · ' + dBtn(f[1]) + ' (' + f[2] + ')' : 'No race fastest lap logged here']]);
    if (r[7] != null) h += '<p><a class="f1d-a" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps?q=' + r[7] + ',' + r[8] + '">View on Google Maps</a></p>';
    var cnt = {}; rs.forEach(function (x) { if (x[6] >= 0) cnt[x[6]] = (cnt[x[6]] || 0) + 1; });
    var top = Object.keys(cnt).map(function (k) { return [+k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8);
    if (top.length) h += '<h3>Most wins here</h3><p>' + top.map(function (t) { return dBtn(t[0]) + ' (' + t[1] + ')'; }).join(' · ') + '</p>';
    h += '<h3>Every Grand Prix held here</h3>' + table(raceCols(), rs, { sort: 1, dir: -1, cap: 30 });
    h += '<p class="f1d-fine">Fastest race lap is the quickest recorded in a Grand Prix on the layout most recently used. It is not a qualifying record. Source: F1DB (CC BY 4.0).</p>'; openD(h);
  }
  function nationD(id) {
    var ds = DR.map(function (r, i) { return [i, r]; }).filter(function (x) { return x[1][2] === id; }).sort(function (a, b) { return b[1][10] - a[1][10] || b[1][8] - a[1][8]; });
    var w = ds.reduce(function (s, x) { return s + x[1][10]; }, 0), t = ds.reduce(function (s, x) { return s + x[1][14]; }, 0);
    var h = '<h2>' + esc(cntN(id)) + ' in Formula 1</h2>' + stats([['Drivers', ds.length], ['Race wins', w], ['Titles', t]]) + '<h3>Drivers</h3>' + table([{ h: 'Driver', v: function (x) { return x[1][1]; }, f: function (x) { return dBtn(x[0]); } }, { h: 'Starts', v: function (x) { return x[1][8]; }, f: function (x) { return x[1][8]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[1][10]; }, f: function (x) { return x[1][10]; }, num: 1 }, { h: 'Titles', v: function (x) { return x[1][14]; }, f: function (x) { return x[1][14]; }, num: 1 }], ds, { sort: 2, cap: 40 });
    openD(h);
  }
  var loaded = {};
  function loadDecade(y, cb) {
    var d = Math.floor(y / 10) * 10, k = 'f1-results-' + d + 's.js'; if (loaded[k] === true) return cb();
    if (loaded[k]) { loaded[k].push(cb); return; } loaded[k] = [cb];
    var s = document.createElement('script'); s.src = k; s.onload = function () { var q = loaded[k]; loaded[k] = true; q.forEach(function (f) { f(); }); }; s.onerror = function () { var q = loaded[k]; loaded[k] = true; q.forEach(function (f) { f(); }); }; document.head.appendChild(s);
  }
  function raceD(i) {
    var r = RA[i]; openD('<h2>' + esc(raceLabel(r)) + '</h2><p>Loading the full classification…</p>');
    loadDecade(r[1], function () {
      var rows = (window.LLL_F1R || {})[r[0]];
      var h = '<h2>' + esc(raceLabel(r)) + '</h2><p class="f1d-sub">' + esc(r[13] || '') + '</p>';
      h += stats([['Round', r[2]], ['Date', esc(r[3])], ['Circuit', xBtn(r[5])], ['Laps', r[10] || '–'], ['Winner', dBtn(r[6]) + ' (' + cBtn(r[7]) + ')'], ['Pole', dBtn(r[8])], ['Fastest lap', dBtn(r[9])]]);
      if (!rows) h += '<p>' + (r[6] < 0 ? 'This Grand Prix has not been run yet, so no classification exists yet.' : 'The F1DB dataset holds no classification rows for this Grand Prix.') + '</p>';
      else h += '<h3>Full classification</h3>' + table([{ h: 'Pos', v: function (x) { return /^\d+$/.test(x[0]) ? +x[0] : 999; }, f: function (x) { return esc(x[0]); }, num: 1 }, { h: 'No.', v: function (x) { return +x[8] || 0; }, f: function (x) { return esc(x[8]); }, num: 1 }, { h: 'Driver', v: function (x) { return dName(x[1]); }, f: function (x) { return dBtn(x[1]); } }, { h: 'Team', v: function (x) { return cName(x[2]); }, f: function (x) { return cBtn(x[2]); } }, { h: 'Grid', v: function (x) { return x[5]; }, f: function (x) { return x[5] == null ? '–' : x[5]; }, num: 1 }, { h: 'Laps', v: function (x) { return x[3]; }, f: function (x) { return x[3] == null ? '–' : x[3]; }, num: 1 }, { h: 'Time / gap', v: function (x) { return x[4]; }, f: function (x) { return esc(x[4]) || '–'; } }, { h: 'Pts', v: function (x) { return x[6]; }, f: function (x) { return fmt(x[6]); }, num: 1 }, { h: 'Status', v: function (x) { return x[7]; }, f: function (x) { return esc(x[7]) || (/^\d+$/.test(x[0]) ? 'Classified' : esc(x[0])); } }], rows, { sort: 0, dir: 1, cap: 60 });
      h += '<p class="f1d-fine">DNF = did not finish, DNS = did not start, DNQ = did not qualify, DSQ = disqualified, NC = not classified. Source: F1DB (CC BY 4.0).</p>'; openD(h);
    });
  }

  /* ---------- tabs ---------- */
  var TABS = [['overview', 'Overview'], ['seasons', 'Seasons & races'], ['drivers', 'Drivers'], ['constructors', 'Constructors'], ['calendar', 'Calendar'], ['circuits', 'Circuits'], ['nations', 'Nations'], ['engines', 'Engines'], ['records', 'Record book'], ['leaders', 'Leaderboards'], ['compare', 'Compare drivers'], ['today', 'On this day']];
  var cur = 'overview', nav = $('#f1d-nav'), body = $('#f1d-body');
  nav.innerHTML = TABS.map(function (t) { return '<button type="button" class="f1d-tab" data-tab="' + t[0] + '" role="tab">' + t[1] + '</button>'; }).join('');
  nav.addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); });
  function go(t) { cur = t; [].forEach.call(nav.children, function (b) { b.setAttribute('aria-selected', b.dataset.tab === t ? 'true' : 'false'); }); body.innerHTML = ''; (VIEWS[t] || VIEWS.overview)(); try { if (app.offsetParent !== null) history.replaceState(null, '', '#db/' + t); } catch (e) { } }
  var lastSeason = SE[SE.length - 1][0];
  var curYear = lastSeason;

  var VIEWS = {};
  function standTables(y) {
    var S = D.stand[y]; if (!S) return '<p>The F1DB dataset holds no standings for this season.</p>';
    var dt = table([{ h: 'Pos', v: function (x) { return x[3]; }, f: function (x) { return x[3] || '–'; }, num: 1 }, { h: 'Driver', v: function (x) { return dName(x[0]); }, f: function (x) { return dBtn(x[0]); } }, { h: 'Team', v: function (x) { return cName(x[1]); }, f: function (x) { return cBtn(x[1]); } }, { h: 'Points', v: function (x) { return x[2]; }, f: function (x) { return fmt(x[2]); }, num: 1 }, { h: 'Wins', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }], S.d, { sort: 0, dir: 1, cap: 30 });
    var ct = S.c.length ? table([{ h: 'Pos', v: function (x) { return x[2]; }, f: function (x) { return x[2] || '–'; }, num: 1 }, { h: 'Team', v: function (x) { return cName(x[0]); }, f: function (x) { return cBtn(x[0]); } }, { h: 'Points', v: function (x) { return x[1]; }, f: function (x) { return fmt(x[1]); }, num: 1 }, { h: 'Wins', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }], S.c, { sort: 0, dir: 1, cap: 30 }) : '<p>The Constructors\' Championship did not exist before 1958.</p>';
    return '<div class="f1d-two"><div><h3>' + y + ' Drivers\' Championship</h3>' + dt + '</div><div><h3>' + y + ' Constructors\' Championship</h3>' + ct + '</div></div>';
  }
  VIEWS.overview = function () {
    var s = SE[SE.length - 1], done = RA.filter(function (r) { return r[6] >= 0; }), last = done[done.length - 1], nx = D.next && D.next[0], isOpen = RA.some(function (r) { return r[1] === lastSeason && r[6] < 0; });
    var h = '<h2>Formula 1 statistics &amp; history</h2><p class="f1d-lead">Every World Championship Grand Prix since 1950: ' + DR.length + ' drivers, ' + CO.length + ' constructors, ' + CI.length + ' circuits and ' + done.length + ' completed races. Results run through the ' + esc(D.through) + '.</p>';
    h += stats([[lastSeason + (isOpen ? ' championship leader' : ' World Champion'), s[2] >= 0 ? dBtn(s[2]) + ' (' + fmt(s[3]) + ' pts)' + (isOpen ? ' · title not yet decided' : '') : 'Season not yet started'], [lastSeason + (isOpen ? ' constructors\' leader' : ' Constructors\' Champion'), s[4] >= 0 ? cBtn(s[4]) + ' (' + fmt(s[5]) + ' pts)' + (isOpen ? ' · title not yet decided' : '') : 'Season not yet started'], ['Rounds completed', done.filter(function (r) { return r[1] === lastSeason; }).length + ' of ' + s[1]], ['Latest race', rBtn(rIdx[last[0]], raceLabel(last)) + ', won by ' + dBtn(last[6])], ['Next race', nx ? esc(nx[1] + ' ' + gpN(nx[4]) + ' GP, ' + nx[3]) : 'Race not yet run']]);
    h += standTables(lastSeason) + '<p class="f1d-fine">Open any name for a dossier. Use the tabs for every season, every race classification, the record book and the leaderboards.</p>'; body.innerHTML = h;
  };
  var yearSel;
  VIEWS.seasons = function () {
    var h = '<h2>Seasons &amp; races</h2><label class="f1d-lb">Season <select id="f1d-year" aria-label="Choose a season">' + SE.slice().reverse().map(function (s) { return '<option>' + s[0] + '</option>'; }).join('') + '</select></label><div id="f1d-season"></div>';
    body.innerHTML = h; yearSel = $('#f1d-year'); yearSel.value = curYear; yearSel.addEventListener('change', function () { curYear = +yearSel.value; renderSeason(); }); renderSeason();
  };
  function setYear(y) { curYear = y; if (yearSel) { yearSel.value = y; renderSeason(); } }
  function renderSeason() {
    var y = curYear, s = SE.filter(function (x) { return x[0] === y; })[0], rs = RA.filter(function (r) { return r[1] === y; });
    var h = '<p class="f1d-lead">' + y + ': ' + s[1] + ' round' + (s[1] === 1 ? '' : 's') + '. ' + (s[2] >= 0 ? 'Drivers\' champion ' + dBtn(s[2]) + ' (' + fmt(s[3]) + ' pts)' : 'Drivers\' champion to be decided') + (s[4] >= 0 ? '; constructors\' champion ' + cBtn(s[4]) + '.' : '.') + '</p>';
    h += '<h3>Calendar &amp; results</h3>' + table([{ h: 'Rd', v: function (r) { return r[2]; }, f: function (r) { return r[2]; }, num: 1 }, { h: 'Grand Prix (official name)', v: function (r) { return r[13] || gpN(r[4]); }, f: function (r) { return rBtn(rIdx[r[0]], r[13] || gpN(r[4]) + ' GP') + (r[13] ? '<small class="f1d-gp-short">' + esc(gpN(r[4])) + ' GP</small>' : ''); } }, { h: 'Date', v: function (r) { return r[3]; }, f: function (r) { return esc(r[3]); } }, { h: 'Circuit', v: function (r) { return r[5] >= 0 ? CI[r[5]][1] : ''; }, f: function (r) { return xBtn(r[5]); } }, { h: 'Winner', v: function (r) { return dName(r[6]); }, f: function (r) { return r[6] < 0 ? 'Race not yet run' : dBtn(r[6]); } }, { h: 'Team', v: function (r) { return cName(r[7]); }, f: function (r) { return cBtn(r[7]); } }, { h: 'Pole', v: function (r) { return dName(r[8]); }, f: function (r) { return dBtn(r[8]); } }, { h: 'Fastest lap', v: function (r) { return dName(r[9]); }, f: function (r) { return dBtn(r[9]); } }], rs, { sort: 0, dir: 1, cap: 30 }) + standTables(y);
    $('#f1d-season').innerHTML = h;
  }
  var drvState = { q: '', nat: '', f: 'all' };
  VIEWS.drivers = function () {
    var nats = {}; DR.forEach(function (r) { nats[r[2]] = 1; });
    var h = '<h2>Drivers</h2><div class="f1d-bar"><label class="f1d-lb">Search <input type="search" id="f1d-dq" placeholder="Name, e.g. Senna" value="' + esc(drvState.q) + '"></label><label class="f1d-lb">Nationality <select id="f1d-dn"><option value="">All</option>' + Object.keys(nats).sort(function (a, b) { return natN(a).localeCompare(natN(b)); }).map(function (k) { return '<option value="' + k + '"' + (drvState.nat === k ? ' selected' : '') + '>' + esc(natN(k)) + '</option>'; }).join('') + '</select></label><label class="f1d-lb">Show <select id="f1d-df">' + [['all', 'All drivers'], ['champ', 'World Champions'], ['win', 'Race winners'], ['active', 'On the ' + lastSeason + ' grid'], ['pole', 'Pole sitters']].map(function (o) { return '<option value="' + o[0] + '"' + (drvState.f === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div><div id="f1d-dt"></div>';
    body.innerHTML = h; var up = function () { drvState.q = $('#f1d-dq').value; drvState.nat = $('#f1d-dn').value; drvState.f = $('#f1d-df').value; drawDrivers(); }; $('#f1d-dq').addEventListener('input', up); $('#f1d-dn').addEventListener('change', up); $('#f1d-df').addEventListener('change', up); drawDrivers();
  };
  function drawDrivers() {
    var q = drvState.q.trim().toLowerCase(), rows = DR.map(function (r, i) { return [i, r]; }).filter(function (x) {
      var r = x[1]; if (q && r[1].toLowerCase().indexOf(q) < 0) return false; if (drvState.nat && r[2] !== drvState.nat) return false;
      if (drvState.f === 'champ') return r[14] > 0; if (drvState.f === 'win') return r[10] > 0; if (drvState.f === 'pole') return r[12] > 0; if (drvState.f === 'active') return r[19] === lastSeason; return true;
    });
    $('#f1d-dt').innerHTML = table([{ h: 'Driver', v: function (x) { return x[1][1]; }, f: function (x) { return dBtn(x[0]); } }, { h: 'Nation', v: function (x) { return natN(x[1][2]); }, f: function (x) { return esc(natN(x[1][2])); } }, { h: 'Seasons', v: function (x) { return x[1][18]; }, f: function (x) { return x[1][18] ? x[1][18] + (x[1][19] !== x[1][18] ? '–' + x[1][19] : '') : '–'; } }, { h: 'Starts', v: function (x) { return x[1][8]; }, f: function (x) { return x[1][8]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[1][10]; }, f: function (x) { return x[1][10]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[1][11]; }, f: function (x) { return x[1][11]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[1][12]; }, f: function (x) { return x[1][12]; }, num: 1 }, { h: 'Fast laps', v: function (x) { return x[1][13]; }, f: function (x) { return x[1][13]; }, num: 1 }, { h: 'Titles', v: function (x) { return x[1][14]; }, f: function (x) { return x[1][14]; }, num: 1 }, { h: 'Points', v: function (x) { return x[1][15]; }, f: function (x) { return fmt(x[1][15]); }, num: 1 }], rows, { sort: 4, cap: 100 });
  }
  var conState = { q: '', f: 'all' };
  VIEWS.constructors = function () {
    var h = '<h2>Constructors</h2><div class="f1d-bar"><label class="f1d-lb">Search <input type="search" id="f1d-cq" placeholder="Team, e.g. Lotus" value="' + esc(conState.q) + '"></label><label class="f1d-lb">Show <select id="f1d-cf">' + [['all', 'All constructors'], ['active', 'On the ' + lastSeason + ' grid'], ['win', 'Race winners'], ['champ', 'Champions']].map(function (o) { return '<option value="' + o[0] + '"' + (conState.f === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div><div id="f1d-ct"></div>';
    body.innerHTML = h; var up = function () { conState.q = $('#f1d-cq').value; conState.f = $('#f1d-cf').value; drawCons(); }; $('#f1d-cq').addEventListener('input', up); $('#f1d-cf').addEventListener('change', up); drawCons();
  };
  function drawCons() {
    var q = conState.q.trim().toLowerCase(), rows = CO.map(function (r, i) { return [i, r]; }).filter(function (x) { var r = x[1]; if (q && (r[1] + ' ' + r[2]).toLowerCase().indexOf(q) < 0) return false; if (conState.f === 'active') return r[14] === lastSeason; if (conState.f === 'win') return r[6] > 0; if (conState.f === 'champ') return r[10] > 0; return true; });
    $('#f1d-ct').innerHTML = table([{ h: 'Team', v: function (x) { return x[1][1]; }, f: function (x) { return cBtn(x[0]); } }, { h: 'Country', v: function (x) { return cntN(x[1][3]); }, f: function (x) { return esc(cntN(x[1][3])); } }, { h: 'Titles', v: function (x) { return x[1][10]; }, f: function (x) { return x[1][10]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[1][6]; }, f: function (x) { return x[1][6]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[1][7]; }, f: function (x) { return x[1][7]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[1][8]; }, f: function (x) { return x[1][8]; }, num: 1 }, { h: 'Grands Prix', v: function (x) { return x[1][4]; }, f: function (x) { return x[1][4]; }, num: 1 }, { h: 'Seasons', v: function (x) { return x[1][13]; }, f: function (x) { return x[1][13] ? x[1][13] + '–' + (x[1][14] === lastSeason ? '' : x[1][14]) : '–'; } }], rows, { sort: 3, cap: 100 });
  }
  VIEWS.circuits = function () {
    var rows = CI.map(function (r, i) { return [i, r]; });
    body.innerHTML = '<h2>Circuits</h2><p class="f1d-lead">' + CI.length + ' circuits have hosted a World Championship Grand Prix.</p>' + table([{ h: 'Circuit', v: function (x) { return x[1][1]; }, f: function (x) { return xBtn(x[0]); } }, { h: 'Place', v: function (x) { return x[1][5] || ''; }, f: function (x) { return esc(x[1][5] || '–'); } }, { h: 'Country', v: function (x) { return cntN(x[1][6]); }, f: function (x) { return esc(cntN(x[1][6])); } }, { h: 'Type', v: function (x) { return x[1][3] || ''; }, f: function (x) { return esc((x[1][3] || '–').toLowerCase()); } }, { h: 'Length (km)', v: function (x) { return x[1][9]; }, f: function (x) { return x[1][9] ? x[1][9].toFixed(3) : '–'; }, num: 1 }, { h: 'Turns', v: function (x) { return x[1][10]; }, f: function (x) { return x[1][10] || '–'; }, num: 1 }, { h: 'GPs held', v: function (x) { return x[1][11]; }, f: function (x) { return x[1][11]; }, num: 1 }, { h: 'Years', v: function (x) { return x[1][12]; }, f: function (x) { return x[1][12] ? x[1][12] + '–' + x[1][13] : '–'; } }], rows, { sort: 6, cap: 100 });
  };
  VIEWS.nations = function () {
    var m = {}; DR.forEach(function (r) { var k = r[2] || '?'; var o = m[k] || (m[k] = { id: k, d: 0, w: 0, p: 0, t: 0, s: 0 }); o.d++; o.w += r[10]; o.p += r[12]; o.t += r[14]; o.s += r[8]; });
    var rows = Object.keys(m).map(function (k) { return m[k]; });
    body.innerHTML = '<h2>Nations</h2><p class="f1d-lead">Drivers grouped by their sporting nationality.</p>' + table([{ h: 'Nation', v: function (x) { return natN(x.id); }, f: function (x) { return '<button type="button" class="f1d-l" data-k="n" data-n="' + esc(x.id) + '">' + esc(cntN(x.id)) + '</button>'; } }, { h: 'Drivers', v: function (x) { return x.d; }, f: function (x) { return x.d; }, num: 1 }, { h: 'Starts', v: function (x) { return x.s; }, f: function (x) { return x.s; }, num: 1 }, { h: 'Wins', v: function (x) { return x.w; }, f: function (x) { return x.w; }, num: 1 }, { h: 'Poles', v: function (x) { return x.p; }, f: function (x) { return x.p; }, num: 1 }, { h: 'Titles', v: function (x) { return x.t; }, f: function (x) { return x.t; }, num: 1 }], rows, { sort: 3, cap: 100 });
  };
  VIEWS.engines = function () {
    body.innerHTML = '<h2>Engine manufacturers</h2>' + table([{ h: 'Manufacturer', v: function (x) { return x[1]; }, f: function (x) { return esc(x[1]); } }, { h: 'Country', v: function (x) { return cntN(x[2]); }, f: function (x) { return esc(cntN(x[2])); } }, { h: 'Starts', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[5]; }, f: function (x) { return x[5]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[6]; }, f: function (x) { return x[6]; }, num: 1 }, { h: 'Titles', v: function (x) { return x[7]; }, f: function (x) { return x[7]; }, num: 1 }, { h: 'Best finish', v: function (x) { return x[9]; }, f: function (x) { return x[9] ? 'P' + x[9] : '–'; }, num: 1 }], D.eng, { sort: 4, cap: 100 });
  };
  function holder(r) {
    var k = r[2], id = r[3];
    if (k === 'd') return dBtn(dIdx[id]); if (k === 'c') return cBtn(cIdx[id]); if (k === 'x') return xBtn(xIdx[id]); if (k === 'n') return '<button type="button" class="f1d-l" data-k="n" data-n="' + esc(id) + '">' + esc(cntN(id)) + '</button>';
    if (k === 'r') return rBtn(rIdx[id], raceLabel(RA[rIdx[id]])); if (k === 's') return '<button type="button" class="f1d-l" data-k="s" data-i="' + id + '">' + id + ' season</button>'; return esc(id);
  }
  VIEWS.records = function () {
    var h = '<h2>Record book</h2><p class="f1d-lead">' + D.records.length + ' records computed from every race result since 1950. Ties are listed together. Tap a holder for the dossier.</p>';
    D.recsecs.forEach(function (sec) {
      h += '<h3>' + esc(sec) + '</h3><div class="f1d-tw"><table class="f1d-t"><thead><tr><th>Record</th><th>Holder</th><th class="n">Value</th><th>Set</th></tr></thead><tbody>' + D.records.filter(function (r) { return r[0] === sec; }).map(function (r) { return '<tr><td>' + esc(r[1]) + '</td><td>' + holder(r) + '</td><td class="n"><b>' + esc(r[4]) + '</b></td><td>' + esc(r[5] || '–') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    });
    body.innerHTML = h + '<p class="f1d-fine">Computed from F1DB (CC BY 4.0) results. Pole positions follow the dataset\'s qualifying data; very early seasons have gaps.</p>';
  };
  VIEWS.leaders = function () {
    var keys = Object.keys(D.lb);
    body.innerHTML = '<h2>Leaderboards</h2><label class="f1d-lb">Statistic <select id="f1d-lb">' + keys.map(function (k) { return '<option value="' + k + '">' + esc(D.lb[k][0]) + '</option>'; }).join('') + '</select></label><div id="f1d-lbt"></div>';
    var draw = function () {
      var L = D.lb[$('#f1d-lb').value], kind = L[1];
      var who = function (v) { return kind === 'd' ? dBtn(v) : kind === 'c' ? cBtn(v) : kind === 'x' ? xBtn(v) : '<button type="button" class="f1d-l" data-k="n" data-n="' + esc(v) + '">' + esc(cntN(v)) + '</button>'; };
      $('#f1d-lbt').innerHTML = table([{ h: '#', v: function (x) { return x[2]; }, f: function (x) { return x[2]; }, num: 1 }, { h: kind === 'd' ? 'Driver' : kind === 'c' ? 'Team' : kind === 'x' ? 'Circuit' : 'Nation', v: function (x) { return String(x[0]); }, f: function (x) { return who(x[0]); } }, { h: L[0], v: function (x) { return x[1]; }, f: function (x) { return '<b>' + fmt(x[1]) + '</b>'; }, num: 1 }], L[2].map(function (r, i) { return [r[0], r[1], i + 1]; }), { sort: 0, dir: 1, cap: 25 });
    };
    $('#f1d-lb').addEventListener('change', draw); draw();
  };
  VIEWS.compare = function () {
    var opts = DR.map(function (r) { return '<option value="' + esc(r[1]) + '"></option>'; }).join('');
    body.innerHTML = '<h2>Compare drivers</h2><p class="f1d-lead">Pick any two drivers from 1950 to now.</p><div class="f1d-bar"><label class="f1d-lb">Driver A <input id="f1d-ca" list="f1d-dl" value="Ayrton Senna"></label><label class="f1d-lb">Driver B <input id="f1d-cb" list="f1d-dl" value="Alain Prost"></label></div><datalist id="f1d-dl">' + opts + '</datalist><div id="f1d-cmp"></div>';
    var find = function (n) { n = n.trim().toLowerCase(); for (var i = 0; i < DR.length; i++) if (DR[i][1].toLowerCase() === n) return i; return -1; };
    var draw = function () {
      var a = find($('#f1d-ca').value), b = find($('#f1d-cb').value), out = $('#f1d-cmp');
      if (a < 0 || b < 0) { out.innerHTML = '<p>Choose two driver names from the list.</p>'; return; }
      var A = DR[a], B = DR[b], rows = [['Titles', 14], ['Race wins', 10], ['Podiums', 11], ['Pole positions', 12], ['Fastest laps', 13], ['Starts', 8], ['Career points', 15]];
      var win = function (x, y) { return x > y ? 'f1d-win' : ''; };
      var h = '<div class="f1d-tw"><table class="f1d-t"><thead><tr><th></th><th class="n">' + dBtn(a) + '</th><th class="n">' + dBtn(b) + '</th></tr></thead><tbody>';
      rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td class="n ' + win(A[r[1]], B[r[1]]) + '">' + fmt(A[r[1]]) + '</td><td class="n ' + win(B[r[1]], A[r[1]]) + '">' + fmt(B[r[1]]) + '</td></tr>'; });
      h += '<tr><td>Win rate</td><td class="n">' + (A[8] ? (100 * A[10] / A[8]).toFixed(1) + '%' : '–') + '</td><td class="n">' + (B[8] ? (100 * B[10] / B[8]).toFixed(1) + '%' : '–') + '</td></tr><tr><td>Seasons</td><td class="n">' + (A[18] ? A[18] + '–' + A[19] : '–') + '</td><td class="n">' + (B[18] ? B[18] + '–' + B[19] : '–') + '</td></tr></tbody></table></div>';
      var sa = D.dseas[a] || [], sb = D.dseas[b] || [], sh = sa.filter(function (x) { return sb.some(function (y) { return y[0] === x[0]; }); });
      if (sh.length) h += '<h3>Seasons they both raced (' + sh.length + ')</h3>' + table([{ h: 'Year', v: function (x) { return x[0]; }, f: function (x) { return x[0]; }, num: 1 }, { h: DR[a][1], v: function (x) { return x[5]; }, f: function (x) { var y = sa.filter(function (z) { return z[0] === x[0]; })[0]; return fmt(y[5]) + ' pts, P' + (y[6] || '–') + ' · ' + y[1].map(cName).join(', '); } }, { h: DR[b][1], v: function (x) { return x[5]; }, f: function (x) { var y = sb.filter(function (z) { return z[0] === x[0]; })[0]; return fmt(y[5]) + ' pts, P' + (y[6] || '–') + ' · ' + y[1].map(cName).join(', '); } }], sh, { sort: 0, dir: 1, cap: 30 });
      else h += '<p>They never raced in the same season.</p>';
      out.innerHTML = h;
    };
    $('#f1d-ca').addEventListener('input', draw); $('#f1d-cb').addEventListener('input', draw); draw();
  };
  VIEWS.today = function () {
    var n = new Date();
    body.innerHTML = '<h2>On this day in Formula 1</h2><div class="f1d-bar"><label class="f1d-lb">Month <select id="f1d-om">' + MON.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (i === n.getMonth() ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label><label class="f1d-lb">Day <input type="number" id="f1d-od" min="1" max="31" value="' + n.getDate() + '"></label></div><div id="f1d-ot"></div>';
    var draw = function () {
      var m = +$('#f1d-om').value, d = +$('#f1d-od').value, pad = function (x) { return (x < 10 ? '0' : '') + x; }, key = pad(m) + '-' + pad(d);
      var rs = RA.filter(function (r) { return r[3].slice(5) === key; });
      var bs = DR.map(function (r, i) { return [i, r]; }).filter(function (x) { return x[1][3] && x[1][3].slice(5) === key; }), ds = DR.map(function (r, i) { return [i, r]; }).filter(function (x) { return x[1][4] && x[1][4].slice(5) === key; });
      var h = '<p class="f1d-lead">' + MON[m - 1] + ' ' + d + ': ' + rs.length + ' Grand Prix, ' + bs.length + ' driver birthdays, ' + ds.length + ' driver deaths.</p>';
      if (rs.length) h += '<h3>Grands Prix held on this date</h3>' + table([{ h: 'Race', v: function (r) { return r[1]; }, f: function (r) { return rBtn(rIdx[r[0]], raceLabel(r)); } }, { h: 'Winner', v: function (r) { return dName(r[6]); }, f: function (r) { return dBtn(r[6]); } }, { h: 'Team', v: function (r) { return cName(r[7]); }, f: function (r) { return cBtn(r[7]); } }], rs, { sort: 0, dir: -1, cap: 30 });
      if (bs.length) h += '<h3>Driver birthdays</h3>' + table([{ h: 'Driver', v: function (x) { return x[1][1]; }, f: function (x) { return dBtn(x[0]); } }, { h: 'Born', v: function (x) { return x[1][3]; }, f: function (x) { return esc(x[1][3]); } }, { h: 'Wins', v: function (x) { return x[1][10]; }, f: function (x) { return x[1][10]; }, num: 1 }], bs, { sort: 2, cap: 30 });
      if (ds.length) h += '<h3>Remembered today</h3>' + table([{ h: 'Driver', v: function (x) { return x[1][1]; }, f: function (x) { return dBtn(x[0]); } }, { h: 'Died', v: function (x) { return x[1][4]; }, f: function (x) { return esc(x[1][4]); } }], ds, { sort: 1, cap: 30 });
      $('#f1d-ot').innerHTML = h;
    };
    $('#f1d-om').addEventListener('change', draw); $('#f1d-od').addEventListener('input', draw); draw();
  };

  /* ---------- full profile pages (drivers, constructors, circuits) + calendar ---------- */
  var PCB = null, backTab = 'overview';
  function withProf(cb) {
    if (window.LLL_F1P) return cb(window.LLL_F1P);
    if (PCB) { PCB.push(cb); return; } PCB = [cb];
    var s = document.createElement('script'); s.src = 'f1-profiles-data.js';
    var done = function () { var q = PCB; PCB = null; q.forEach(function (f) { f(window.LLL_F1P); }); };
    s.onload = done; s.onerror = done; document.head.appendChild(s);
  }
  var ord = function (n) { var v = n % 100; return n + (['th', 'st', 'nd', 'rd'][(v - 20) % 10] || ['th', 'st', 'nd', 'rd'][v] || 'th'); };
  var ageT = function (a) { return a ? a[0] + 'y ' + a[1] + 'm ' + a[2] + 'd' : 'Birth date not in the dataset'; };
  var dateT = function (s) { if (!s) return '–'; var p = s.split('-'); return +p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0]; };
  var posT = function (p) { return p == null ? '–' : p; };
  var champT = function (p) { return p ? 'P' + p : '–'; };
  var SPR = {};
  function sprintSet(P) { if (!SPR.done && P) { (P.sprint || []).forEach(function (i) { SPR[i] = 1; }); SPR.done = 1; } return SPR; }
  function showProfile(kind, i) {
    closeD(); var id = (kind === 'd' ? DR : kind === 'c' ? CO : CI)[i][0];
    if (cur !== 'profile') backTab = cur; cur = 'profile';
    [].forEach.call(nav.children, function (b) { b.setAttribute('aria-selected', 'false'); });
    body.innerHTML = '<p class="f1d-lead">Loading the full profile…</p>';
    try { if (app.offsetParent !== null) history.replaceState(null, '', '#db/' + kind + '/' + id); } catch (e) { }
    withProf(function (P) {
      if (!P) { body.innerHTML = '<p>The profile data file could not be loaded. Reload the page to try again.</p>'; return; }
      body.innerHTML = '<p class="f1d-back"><button type="button" class="f1d-btn" data-back="1">← Back to ' + esc((TABS.filter(function (t) { return t[0] === backTab; })[0] || ['', 'the Databank'])[1]) + '</button></p>' + (kind === 'd' ? driverP(i, P) : kind === 'c' ? conP(i, P) : circP(i, P));
      body.querySelectorAll('[data-chips]').forEach(function (el) { el._init && el._init(); });
      window.scrollTo(0, 0); var hh = $('h2', body); if (hh) { hh.setAttribute('tabindex', '-1'); hh.focus(); }
    });
  }
  body.addEventListener('click', function (e) { if (e.target.closest('[data-back]')) go(backTab || 'overview'); });
  function agg(rows, keyf) { var m = {}; rows.forEach(function (r) { var k = keyf(r); (m[k] = m[k] || []).push(r); }); return m; }
  function driverP(i, P) {
    var r = DR[i], p = P.d[i];
    if (!p) return '<h2>' + esc(r[1]) + '</h2><p class="f1d-sub">' + esc(natN(r[2])) + ' · born ' + esc(r[3] || 'date not recorded') + '</p><p>F1DB lists this driver but holds no race entry for them.</p>';
    var s = p.s, last = s[s.length - 1];
    var h = drvHead(i, r);
    if (D.pending) h += '<p class="f1d-fine">Career totals include ' + D.pending + ' fresh result' + (D.pending === 1 ? '' : 's') + ' entered in data-refresh-overrides.js. The season and Grand Prix tables below update at the next dataset refresh.</p>';
    var f = p.f, deb = f.debut ? RA[rIdx[f.debut[0]]] : null;
    h += stats([['World Championships', r[14]], ['Career wins', r[10]], ['Podiums', r[11]], ['Pole positions', r[12]], ['Fastest laps', r[13]], ['Hat tricks', p.n], ['Grands Prix', r[8]], ['Career points', fmt(r[15])], ['Driver of the Day awards', p.dd], ['Grand Prix debut', deb ? rBtn(rIdx[f.debut[0]], raceLabel(deb)) : 'Debut race not in the F1 dataset'], ['Seasons', r[18] ? r[18] + (r[19] !== r[18] ? '–' + r[19] : '') : '–'], ['Best grid / finish', (r[17] ? 'P' + r[17] : '–') + ' / ' + (r[16] ? 'P' + r[16] : '–')]]);
    var lt = last ? last[0] : null;
    if (last) h += '<p class="f1d-lead"><strong>' + lt + ' season:</strong> ' + (last[2] ? ord(last[2]) : 'unclassified') + ', ' + fmt(last[3]) + ' points, ' + last[5] + ' win' + (last[5] === 1 ? '' : 's') + ', ' + last[6] + ' podium' + (last[6] === 1 ? '' : 's') + ' (' + last[4] + ' Grands Prix).</p>';
    var tmLast = p.t.filter(function (x) { return x[1] === lt; });
    if (tmLast.length) h += '<p class="f1d-lead"><strong>' + lt + ' vs teammate:</strong> ' + tmLast.map(function (x) { return dBtn(x[0]) + ': qualifying ' + x[2] + '–' + x[3] + ', races ' + x[4] + '–' + x[5]; }).join(' · ') + '</p>';
    h += '<p class="f1d-fine"><a class="f1d-a" href="people.html#q/' + encodeURIComponent(r[1]) + '">Everything else about ' + esc(r[1]) + ' on the Lab (personal card, other roles)</a></p>';
    h += '<h3>' + esc(r[1]) + ' season by season</h3>' + table([{ h: 'Season', v: function (x) { return x[0]; }, f: function (x) { return '<button type="button" class="f1d-l" data-k="s" data-i="' + x[0] + '">' + x[0] + '</button>'; }, num: 1 }, { h: 'Team', v: function (x) { return cName(x[1][0]); }, f: function (x) { return x[1].map(cBtn).join(', '); } }, { h: 'Championship', v: function (x) { return x[2] || 99; }, f: function (x) { return champT(x[2]); }, num: 1 }, { h: 'Points', v: function (x) { return x[3] || 0; }, f: function (x) { return fmt(x[3]); }, num: 1 }, { h: 'Grands Prix', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[5]; }, f: function (x) { return x[5]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[6]; }, f: function (x) { return x[6]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[7]; }, f: function (x) { return x[7]; }, num: 1 }, { h: 'Fastest laps', v: function (x) { return x[8]; }, f: function (x) { return x[8]; }, num: 1 }], s, { sort: 0, dir: -1, cap: 100 });
    var FN = [['debut', 'Grand Prix debut'], ['points', 'First points'], ['podium', 'First podium'], ['fl', 'First fastest lap'], ['pole', 'First pole position'], ['ht', 'First hat trick'], ['win', 'First win'], ['lead', 'First championship lead'], ['title', 'World title']];
    var fr = FN.filter(function (x) { return f[x[0]]; }).map(function (x) { var v = f[x[0]]; return [x[1], v[0], v[1], v[2]]; });
    h += '<h3>' + esc(r[1]) + '\'s career firsts</h3>' + table([{ h: 'Milestone', v: function (x) { return x[0]; }, f: function (x) { return esc(x[0]); } }, { h: 'Grand Prix', v: function (x) { return x[1]; }, f: function (x) { return rBtn(rIdx[x[1]], raceLabel(RA[rIdx[x[1]]])); } }, { h: 'Start no.', v: function (x) { return x[2] || 0; }, f: function (x) { return x[2] || '–'; }, num: 1 }, { h: 'Age', v: function (x) { return x[3] ? x[3][0] * 372 + x[3][1] * 31 + x[3][2] : 0; }, f: function (x) { return ageT(x[3]); } }], fr, { sort: -1 }) + '<p class="f1d-fine">Hat trick = pole position, win and fastest lap in the same Grand Prix. First lap led is left out: the dataset does not record laps led. Start no. counts the driver\'s own starts; shared-car drives in the 1950s are not counted as starts.</p>';
    if (p.r.length) h += '<h3>' + esc(r[1]) + ' in the all-time Formula 1 records</h3>' + table([{ h: 'Record', v: function (x) { return x[0]; }, f: function (x) { return esc(x[0]); } }, { h: 'Place', v: function (x) { return x[1]; }, f: function (x) { return ord(x[1]) + ' of ' + x[2]; }, num: 1 }, { h: 'Value', v: function (x) { return x[3]; }, f: function (x) { return fmt(x[3]); }, num: 1 }, { h: 'When', v: function (x) { return x[4] || 0; }, f: function (x) { return x[4] || 'Career'; }, num: 1 }], p.r, { sort: 1, dir: 1, cap: 25 });
    // teammates
    var tg = agg(p.t, function (x) { return x[0]; }), trows = Object.keys(tg).map(function (k) {
      var a = tg[k], q = [0, 0], rc = [0, 0], g = 0, gn = 0, n = 0, ys = [], cs = {};
      a.forEach(function (x) { q[0] += x[2]; q[1] += x[3]; rc[0] += x[4]; rc[1] += x[5]; g += x[6]; gn += x[7]; n += x[8]; ys.push(x[1]); cs[x[9]] = 1; });
      return { i: +k, ys: ys, n: n, q: q, r: rc, g: gn ? g / gn : null, gn: gn, cs: Object.keys(cs).map(Number) };
    });
    if (trows.length) h += '<h3>Teammates and head-to-heads (' + trows.length + ')</h3>' + table([{ h: 'Teammate', v: function (x) { return dName(x.i); }, f: function (x) { return dBtn(x.i); } }, { h: 'Team', v: function (x) { return cName(x.cs[0]); }, f: function (x) { return x.cs.map(cBtn).join(', '); } }, { h: 'Seasons', v: function (x) { return x.ys[0]; }, f: function (x) { return x.ys.length > 2 ? x.ys[0] + '–' + x.ys[x.ys.length - 1] + ' (' + x.ys.length + ')' : x.ys.join(', '); }, num: 1 }, { h: 'Races together', v: function (x) { return x.n; }, f: function (x) { return x.n; }, num: 1 }, { h: 'Qualifying (this driver–teammate)', v: function (x) { return x.q[0] - x.q[1]; }, f: function (x) { return x.q[0] + '–' + x.q[1]; }, num: 1 }, { h: 'Races (both classified)', v: function (x) { return x.r[0] - x.r[1]; }, f: function (x) { return x.r[0] + '–' + x.r[1]; }, num: 1 }, { h: 'Qualifying gap', v: function (x) { return x.g == null ? 99 : x.g; }, f: function (x) { return x.g == null ? 'No shared qualifying session' : (x.g > 0 ? '+' : '') + x.g.toFixed(2) + '%'; }, num: 1 }], trows, { sort: 3, dir: -1, cap: 15 }) + '<p class="f1d-fine">Head-to-head counts only Grands Prix where both drivers were in the same team. Qualifying counts the better qualifying position; races count the better finishing position where both were classified. Qualifying gap is the average difference in best qualifying time as a percentage of the teammate\'s time (positive means this driver was slower); it is left blank where no times exist. Teams with shared cars are excluded.</p>';
    // teams
    var tm = {}; s.forEach(function (x) { x[1].forEach(function (c) { var o = tm[c] || (tm[c] = { c: c, ys: [], gp: 0 }); o.ys.push(x[0]); }); });
    p.e.forEach(function (e) { if (e[4] !== 'DNS' && e[4] !== 'DNQ' && e[4] !== 'DNPQ' && e[4] !== 'DNP' && e[4] !== 'EX' && !(e[8] & 8)) { var o = tm[e[1]]; o.gp++; o.w = (o.w || 0) + (e[4] === '1' ? 1 : 0); o.p = (o.p || 0) + (/^[123]$/.test(e[4]) ? 1 : 0); } });
    h += '<h3>Teams</h3>' + table([{ h: 'Team', v: function (x) { return cName(x.c); }, f: function (x) { return cBtn(x.c); } }, { h: 'Seasons', v: function (x) { return x.ys[0]; }, f: function (x) { return x.ys[0] + (x.ys.length > 1 ? '–' + x.ys[x.ys.length - 1] + ' (' + x.ys.length + ')' : ''); }, num: 1 }, { h: 'Grands Prix', v: function (x) { return x.gp; }, f: function (x) { return x.gp; }, num: 1 }, { h: 'Wins', v: function (x) { return x.w || 0; }, f: function (x) { return x.w || 0; }, num: 1 }, { h: 'Podiums', v: function (x) { return x.p || 0; }, f: function (x) { return x.p || 0; }, num: 1 }], Object.keys(tm).map(function (k) { return tm[k]; }), { sort: 1, dir: 1 });
    // results by circuit
    var cm = {}; p.e.forEach(function (e) {
      if (e[4] === 'DNS' || e[4] === 'DNQ' || e[4] === 'DNPQ' || e[4] === 'DNP' || e[4] === 'EX') return; var x = RA[rIdx[e[0]]][5], o = cm[x] || (cm[x] = { x: x, s: 0, w: 0, p: 0, pl: 0, b: 0, pts: 0 }); if (!(e[8] & 8)) o.s++; if (e[4] === '1') o.w++; if (/^[123]$/.test(e[4])) o.p++; if (e[8] & 1) o.pl++; var n = /^\d+$/.test(e[4]) ? +e[4] : 0; if (n && (!o.b || n < o.b)) o.b = n; o.pts += e[5];
    });
    h += '<h3>Results by circuit</h3>' + table([{ h: 'Circuit', v: function (x) { return CI[x.x][1]; }, f: function (x) { return xBtn(x.x); } }, { h: 'Starts', v: function (x) { return x.s; }, f: function (x) { return x.s; }, num: 1 }, { h: 'Wins', v: function (x) { return x.w; }, f: function (x) { return x.w; }, num: 1 }, { h: 'Podiums', v: function (x) { return x.p; }, f: function (x) { return x.p; }, num: 1 }, { h: 'Poles', v: function (x) { return x.pl; }, f: function (x) { return x.pl; }, num: 1 }, { h: 'Best finish', v: function (x) { return x.b ? -x.b : -999; }, f: function (x) { return x.b ? 'P' + x.b : '–'; }, num: 1 }, { h: 'Points', v: function (x) { return x.pts; }, f: function (x) { return fmt(x.pts); }, num: 1 }], Object.keys(cm).map(function (k) { return cm[k]; }), { sort: 1, dir: -1, cap: 30 });
    // every GP with filters
    var FL = [['all', 'Every Grand Prix', function () { return true; }], ['win', 'Wins', function (e) { return e[4] === '1'; }], ['pod', 'Podiums', function (e) { return /^[123]$/.test(e[4]); }], ['pole', 'Poles', function (e) { return e[8] & 1; }], ['fl', 'Fastest laps', function (e) { return e[8] & 2; }], ['ht', 'Hat tricks', function (e) { return (e[8] & 3) === 3 && e[4] === '1'; }], ['dd', 'Driver of the Day', function (e) { return e[8] & 4; }], ['dnf', 'Retirements (DNF)', function (e) { return e[4] === 'DNF'; }], ['dsq', 'Disqualifications', function (e) { return e[4] === 'DSQ'; }], ['dns', 'Non-starts', function (e) { return e[4] === 'DNS' || e[4] === 'DNQ' || e[4] === 'DNPQ' || e[4] === 'DNP'; }]];
    var egp = 'egp' + i;
    h += '<h3>All Grands Prix</h3><div class="f1d-chips" id="' + egp + '-c" data-chips="1" role="group" aria-label="Filter Grands Prix">' + FL.map(function (x) { var n = p.e.filter(x[2]).length; return n || x[0] === 'all' ? '<button type="button" class="f1d-chip" data-f="' + x[0] + '" aria-pressed="' + (x[0] === 'all') + '">' + x[1] + ' (' + n + ')</button>' : ''; }).join('') + '</div><div id="' + egp + '">' + gpTable(p.e) + '</div>';
    setTimeout(function () {
      var c = document.getElementById(egp + '-c'); if (!c) return;
      c.addEventListener('click', function (ev) { var b = ev.target.closest('[data-f]'); if (!b) return; [].forEach.call(c.children, function (z) { z.setAttribute('aria-pressed', z === b ? 'true' : 'false'); }); var fl = FL.filter(function (x) { return x[0] === b.dataset.f; })[0]; document.getElementById(egp).innerHTML = gpTable(p.e.filter(fl[2])); });
    }, 0);
    h += '<p class="f1d-fine">Source: F1DB (CC BY 4.0), results through ' + esc(D.through) + '. Not copied from any other site. Where the dataset has no value the cell names the missing field.</p>';
    return h;
  }
  function gpTable(rows) {
    return table([{ h: 'Grand Prix', v: function (e) { var r = RA[rIdx[e[0]]]; return r[1] * 100 + r[2]; }, f: function (e) { var r = RA[rIdx[e[0]]]; return rBtn(rIdx[e[0]], raceLabel(r)); } }, { h: 'Date', v: function (e) { return RA[rIdx[e[0]]][3]; }, f: function (e) { return dateT(RA[rIdx[e[0]]][3]); } }, { h: 'Circuit', v: function (e) { return CI[RA[rIdx[e[0]]][5]][1]; }, f: function (e) { return xBtn(RA[rIdx[e[0]]][5]); } }, { h: 'Team', v: function (e) { return cName(e[1]); }, f: function (e) { return cBtn(e[1]); } }, { h: 'No.', v: function (e) { return +e[9] || 0; }, f: function (e) { return esc(e[9] || '–'); }, num: 1 }, { h: 'Qual.', v: function (e) { return e[2] || 99; }, f: function (e) { return posT(e[2]); }, num: 1 }, { h: 'Grid', v: function (e) { return e[3] || 99; }, f: function (e) { return posT(e[3]); }, num: 1 }, { h: 'Result', v: function (e) { return /^\d+$/.test(e[4]) ? +e[4] : 999; }, f: function (e) { return esc(e[4]) + ((e[8] & 8) ? ' (shared)' : '') + ((e[8] & 1) ? ' ·pole' : '') + ((e[8] & 2) ? ' ·FL' : '') + ((e[8] & 4) ? ' ·DotD' : ''); }, num: 1 }, { h: 'Points', v: function (e) { return e[5]; }, f: function (e) { return fmt(e[5]); }, num: 1 }, { h: 'Laps', v: function (e) { return e[6] || 0; }, f: function (e) { return e[6] == null ? '–' : e[6]; }, num: 1 }, { h: 'Notes', v: function (e) { return e[7] || ''; }, f: function (e) { return esc(e[7] || ''); } }], rows, { sort: 1, dir: -1, cap: 50 });
  }
  function conP(i, P) {
    var r = CO[i], p = P.c[i]; if (!p) return '<h2>' + esc(r[2] || r[1]) + '</h2><p>No race entries in the dataset for this constructor.</p>';
    var h = '<h2>' + esc(r[2] || r[1]) + '</h2><p class="f1d-sub">' + esc(cntN(r[3])) + ' · ' + (r[13] ? r[13] + (r[14] !== r[13] ? '–' + r[14] : '') : 'seasons not recorded') + '</p>';
    var f = p.f, FNm = [['debut', 'Grand Prix debut'], ['points', 'First points'], ['podium', 'First podium'], ['fl', 'First fastest lap'], ['pole', 'First pole position'], ['win', 'First win']];
    h += stats([['Constructors\' titles', r[10]], ['Race wins', r[6]], ['Podiums', r[7]], ['Pole positions', r[8]], ['Fastest laps', r[9]], ['1-2 finishes', r[16]], ['Race starts', r[4]], ['Career points', fmt(r[11])], ['Best finish', r[12] ? 'P' + r[12] : '–'], ['Best championship', r[15] ? 'P' + r[15] : '–'], ['Debut', f.debut ? rBtn(rIdx[f.debut[0]], raceLabel(RA[rIdx[f.debut[0]]])) : 'Debut race not in the F1 dataset']]);
    h += '<h3>' + esc(r[1]) + ' season by season</h3>' + table([{ h: 'Season', v: function (x) { return x[0]; }, f: function (x) { return '<button type="button" class="f1d-l" data-k="s" data-i="' + x[0] + '">' + x[0] + '</button>'; }, num: 1 }, { h: 'Championship', v: function (x) { return x[1] || 99; }, f: function (x) { return champT(x[1]); }, num: 1 }, { h: 'Points', v: function (x) { return x[2] || 0; }, f: function (x) { return fmt(x[2]); }, num: 1 }, { h: 'Races', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[5]; }, f: function (x) { return x[5]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[6]; }, f: function (x) { return x[6]; }, num: 1 }, { h: 'Fastest laps', v: function (x) { return x[7]; }, f: function (x) { return x[7]; }, num: 1 }, { h: 'Drivers (races)', v: function (x) { return x[8].length; }, f: function (x) { return x[8].map(function (d) { return dBtn(d[0]) + ' (' + d[1] + ')'; }).join(', '); } }], p.s, { sort: 0, dir: -1, cap: 100 }) + '<p class="f1d-fine">Races counts Grands Prix the team entered; wins, podiums, poles and fastest laps count Grands Prix, not cars.</p>';
    var fr = FNm.filter(function (x) { return f[x[0]]; }).map(function (x) { return [x[1], f[x[0]][0]]; });
    h += '<h3>Career firsts</h3>' + table([{ h: 'Milestone', v: function (x) { return x[0]; }, f: function (x) { return esc(x[0]); } }, { h: 'Grand Prix', v: function (x) { return x[1]; }, f: function (x) { return rBtn(rIdx[x[1]], raceLabel(RA[rIdx[x[1]]])); } }, { h: 'Date', v: function (x) { return RA[rIdx[x[1]]][3]; }, f: function (x) { return dateT(RA[rIdx[x[1]]][3]); } }], fr, { sort: -1 });
    var dm = {}; p.s.forEach(function (x) { x[8].forEach(function (d) { var o = dm[d[0]] || (dm[d[0]] = { i: d[0], n: 0, ys: [] }); o.n += d[1]; o.ys.push(x[0]); }); });
    h += '<h3>Drivers (' + Object.keys(dm).length + ')</h3>' + table([{ h: 'Driver', v: function (x) { return dName(x.i); }, f: function (x) { return dBtn(x.i); } }, { h: 'Races', v: function (x) { return x.n; }, f: function (x) { return x.n; }, num: 1 }, { h: 'Seasons', v: function (x) { return x.ys[0]; }, f: function (x) { return x.ys[0] + (x.ys.length > 1 ? '–' + x.ys[x.ys.length - 1] + ' (' + x.ys.length + ')' : ''); }, num: 1 }, { h: 'Wins', v: function (x) { return DR[x.i][10]; }, f: function (x) { return DR[x.i][10]; }, num: 1 }], Object.keys(dm).map(function (k) { return dm[k]; }), { sort: 1, dir: -1, cap: 25 });
    h += '<h3>Results by circuit</h3>' + table([{ h: 'Circuit', v: function (x) { return CI[x[0]][1]; }, f: function (x) { return xBtn(x[0]); } }, { h: 'Races', v: function (x) { return x[1]; }, f: function (x) { return x[1]; }, num: 1 }, { h: 'Wins', v: function (x) { return x[2]; }, f: function (x) { return x[2]; }, num: 1 }, { h: 'Podiums', v: function (x) { return x[3]; }, f: function (x) { return x[3]; }, num: 1 }, { h: 'Poles', v: function (x) { return x[4]; }, f: function (x) { return x[4]; }, num: 1 }, { h: 'Best finish', v: function (x) { return x[5] ? -x[5] : -999; }, f: function (x) { return x[5] ? 'P' + x[5] : '–'; }, num: 1 }, { h: 'Points', v: function (x) { return x[6]; }, f: function (x) { return fmt(x[6]); }, num: 1 }], p.x, { sort: 1, dir: -1, cap: 30 });
    var wins = RA.filter(function (x) { return x[7] === i; });
    if (wins.length) h += '<h3>Grand Prix wins (' + wins.length + ')</h3>' + table(raceCols(), wins, { sort: 1, dir: -1, cap: 30 });
    return h + '<p class="f1d-fine">Source: F1DB (CC BY 4.0). Championship points follow the rules of each year.</p>';
  }
  function circP(i, P) {
    var r = CI[i], p = P.x[i], rs = RA.filter(function (x) { return x[5] === i; }), sp = sprintSet(P);
    var h = '<h2>' + esc(r[2] || r[1]) + '</h2><p class="f1d-sub">' + esc(r[5] || '') + ', ' + esc(cntN(r[6])) + ' · ' + esc((r[3] || '').toLowerCase()) + (r[4] ? ' · ' + esc(r[4].toLowerCase().replace('_', '-')) : '') + '</p>';
    var f = D.circfast[i], done = rs.filter(function (x) { return x[6] >= 0; });
    h += stats([['Grands Prix held', done.length], ['First / last', (r[12] || '–') + ' / ' + (r[13] || '–')], ['Length (current layout)', r[9] ? r[9].toFixed(3) + ' km' : 'Length not in the F1 dataset'], ['Turns', r[10] || 'Turn count not in the F1 dataset'], ['Race lap record', f ? esc(f[0]) + ' · ' + dBtn(f[1]) + ' (' + f[2] + ')' : 'No race fastest lap logged here'], ['Pole converted to a win', p && p.pn ? p.pw + ' of ' + p.pn + ' (' + Math.round(100 * p.pw / p.pn) + '%)' : 'No poles at this circuit'] , ['Race entries', p ? p.e : '–'], ['Retirements', p && p.e ? p.rt + ' (' + Math.round(100 * p.rt / p.e) + '%)' : '–']]);
    if (r[7] != null) h += '<p><a class="f1d-a" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps?q=' + r[7] + ',' + r[8] + '">View on Google Maps</a></p>';
    if (p && p.l.length) h += '<h3>Layouts</h3>' + table([{ h: 'Layout', v: function (x) { return x[0]; }, f: function (x) { return esc(x[0]) + (x[1] ? ' (current)' : ''); } }, { h: 'Length', v: function (x) { return x[2] || 0; }, f: function (x) { return x[2] ? x[2].toFixed(3) + ' km' : 'Length not in the F1 dataset'; }, num: 1 }, { h: 'Turns', v: function (x) { return x[3] || 0; }, f: function (x) { return x[3] || '–'; }, num: 1 }, { h: 'Used', v: function (x) { return x[4] || 0; }, f: function (x) { return x[4] ? x[4] + (x[5] !== x[4] ? '–' + x[5] : '') : 'Not used in a Grand Prix'; }, num: 1 }, { h: 'Grands Prix', v: function (x) { return x[6]; }, f: function (x) { return x[6]; }, num: 1 }, { h: 'Fastest race lap', v: function (x) { return x[7] ? x[7][0] : 1e12; }, f: function (x) { return x[7] ? esc(x[7][1]) + ' · ' + dBtn(x[7][2]) + ' (' + x[7][3] + ')' : 'No fastest lap logged'; } }], p.l, { sort: 4, dir: -1, cap: 20 });
    var lst = function (t, a, bt) { return a && a.length ? '<h3>' + t + '</h3><p>' + a.map(function (z) { return bt(z[0]) + ' (' + z[1] + ')'; }).join(' · ') + '</p>' : ''; };
    if (p) h += lst('Most wins here', p.w, dBtn) + lst('Most pole positions here', p.p, dBtn) + lst('Most podiums here', p.pod, dBtn) + lst('Most fastest laps here', p.f, dBtn) + lst('Teams with most wins here', p.c, cBtn);
    h += '<h3>Every Grand Prix held here</h3>' + table([{ h: 'Race', v: function (r) { return r[1] * 100 + r[2]; }, f: function (x) { return rBtn(rIdx[x[0]], raceLabel(x)) + (sp[x[0]] ? ' <small>(sprint)</small>' : ''); } }, { h: 'Date', v: function (x) { return x[3]; }, f: function (x) { return dateT(x[3]); } }, { h: 'Winner', v: function (x) { return dName(x[6]); }, f: function (x) { return x[6] >= 0 ? dBtn(x[6]) : 'Race not yet run'; } }, { h: 'Team', v: function (x) { return cName(x[7]); }, f: function (x) { return cBtn(x[7]); } }, { h: 'Pole', v: function (x) { return dName(x[8]); }, f: function (x) { return x[8] >= 0 ? dBtn(x[8]) : '–'; } }, { h: 'Fastest lap', v: function (x) { return dName(x[9]); }, f: function (x) { return x[9] >= 0 ? dBtn(x[9]) : '–'; } }, { h: 'Laps', v: function (x) { return x[10] || 0; }, f: function (x) { return x[10] || '–'; }, num: 1 }, { h: 'Time', v: function (x) { return x[14] || ''; }, f: function (x) { return esc(x[14] || '–'); } }], rs, { sort: 1, dir: -1, cap: 30 });
    return h + '<p class="f1d-fine">Race lap record is the quickest lap recorded in a Grand Prix on that layout, not a qualifying record. Pole conversion counts Grands Prix with a recorded pole. Source: F1DB (CC BY 4.0).</p>';
  }
  /* calendar tab */
  var calYear = null;
  VIEWS.calendar = function () {
    calYear = calYear || lastSeason;
    body.innerHTML = '<h2>Formula 1 calendar</h2><label class="f1d-lb">Season <select id="f1d-cy" aria-label="Choose a season">' + SE.slice().reverse().map(function (s) { return '<option>' + s[0] + '</option>'; }).join('') + '</select></label><div id="f1d-cal"></div>';
    var sel = $('#f1d-cy'); sel.value = calYear; var draw = function () { calYear = +sel.value; withProf(function (P) { drawCal(P); }); }; sel.addEventListener('change', draw); draw();
  };
  function drawCal(P) {
    var y = calYear, rs = RA.filter(function (r) { return r[1] === y; }), sp = sprintSet(P), done = rs.filter(function (r) { return r[6] >= 0; }), nx = rs.filter(function (r) { return r[6] < 0; })[0];
    var nSp = rs.filter(function (r) { return sp[r[0]]; }).length;
    var h = stats([['Season', y], ['Rounds', rs.length], ['Raced', done.length + ' of ' + rs.length], ['Next race', nx ? rBtn(rIdx[nx[0]], gpN(nx[4]) + ' GP') + ' · ' + dateT(nx[3]) : 'Season complete'], ['Sprint weekends', P ? nSp : 'Profile file not loaded']]);
    h += table([{ h: 'Round', v: function (r) { return r[2]; }, f: function (r) { return r[2]; }, num: 1 }, { h: 'Grand Prix (official name)', v: function (r) { return r[13] || gpN(r[4]); }, f: function (r) { return rBtn(rIdx[r[0]], r[13] || gpN(r[4]) + ' GP') + (r[13] ? '<small class="f1d-gp-short">' + esc(gpN(r[4])) + ' GP</small>' : ''); } }, { h: 'Circuit', v: function (r) { return r[5] >= 0 ? CI[r[5]][1] : ''; }, f: function (r) { return xBtn(r[5]); } }, { h: 'Date', v: function (r) { return r[3]; }, f: function (r) { return dateT(r[3]) + (sp[r[0]] ? ' (sprint)' : ''); } }, { h: 'Winner', v: function (r) { return dName(r[6]); }, f: function (r) { return r[6] >= 0 ? dBtn(r[6]) : 'Race not yet run'; } }, { h: 'Team', v: function (r) { return cName(r[7]); }, f: function (r) { return r[7] >= 0 ? cBtn(r[7]) : '–'; } }, { h: 'Pole', v: function (r) { return dName(r[8]); }, f: function (r) { return r[8] >= 0 ? dBtn(r[8]) : (r[6] >= 0 ? 'Pole sitter not in the F1 dataset' : '–'); } }, { h: 'Fastest lap', v: function (r) { return dName(r[9]); }, f: function (r) { return r[9] >= 0 ? dBtn(r[9]) : (r[6] >= 0 ? 'Pole sitter not in the F1 dataset' : '–'); } }], rs, { sort: 0, dir: 1, cap: 40 });
    h += '<p class="f1d-fine">Sprint weekends are marked (sprint). Races not yet run read Race not yet run. Source: F1DB (CC BY 4.0), results through ' + esc(D.through) + '.</p>';
    $('#f1d-cal').innerHTML = h;
  }
  /* ---------- quick search: every result opens its dossier ---------- */
  var qs = $('#f1d-q'), qr = $('#f1d-qr'); var IDX = null;
  function idx() { if (IDX) return IDX; IDX = []; DR.forEach(function (r, i) { IDX.push(['d', i, r[1], 'Driver · ' + (r[10] ? r[10] + ' wins' : r[8] + ' starts')]); }); CO.forEach(function (r, i) { IDX.push(['c', i, r[2] || r[1], 'Constructor · ' + r[6] + ' wins']); }); CI.forEach(function (r, i) { IDX.push(['x', i, r[2] || r[1], 'Circuit · ' + cntN(r[6])]); }); RA.forEach(function (r, i) { if (r[6] >= 0) IDX.push(['r', i, raceLabel(r), 'Race · ' + r[3]]); }); return IDX; }
  function fold(s) { try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { } return s.toLowerCase(); }
  qs.addEventListener('input', function () {
    var q = fold(qs.value.trim()); if (q.length < 2) { qr.hidden = true; qr.innerHTML = ''; return; }
    var toks = q.split(/\s+/), res = idx().filter(function (x) { var t = fold(x[2]); return toks.every(function (k) { return t.indexOf(k) >= 0; }); });
    res.sort(function (a, b) { return (fold(a[2]).indexOf(q) === 0 ? 0 : 1) - (fold(b[2]).indexOf(q) === 0 ? 0 : 1) || (a[0] === 'd' ? 0 : 1) - (b[0] === 'd' ? 0 : 1); });
    qr.hidden = false; qr.innerHTML = res.length ? res.slice(0, 12).map(function (x) { return '<button type="button" class="f1d-l f1d-hit" data-k="' + x[0] + '" data-i="' + x[1] + '"><strong>' + esc(x[2]) + '</strong><small>' + esc(x[3]) + '</small></button>'; }).join('') + (res.length > 12 ? '<p class="f1d-fine">' + res.length + ' matches, top 12 shown. Add more letters to narrow.</p>' : '') : '<p class="f1d-fine">No match. Try a surname, a team or a circuit.</p>';
  });
  qr.addEventListener('click', function () { setTimeout(function () { qr.hidden = true; }, 0); });
  function route() {
    var h0 = (location.hash || '').slice(1).replace(/^db\/?/, ''), pm = /^([dcx])\/(.+)$/.exec(h0);
    if (pm) { var arr = pm[1] === 'd' ? dIdx : pm[1] === 'c' ? cIdx : xIdx, ii = arr[decodeURIComponent(pm[2])]; if (ii != null) { if (cur !== 'profile') go('overview'); showProfile(pm[1], ii); return; } }
    go(TABS.some(function (t) { return t[0] === h0; }) ? h0 : 'overview');
  }
  window.addEventListener('hashchange', route); route();
})();
