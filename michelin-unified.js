/* T9a: one At the Table room. Fills three panels of michelin.html (tabs from at-the-table-isolation.js):
   - Leaderboards: Olympic-style tables (rank by most three-star restaurants, then two-star, then one-star, like gold-first medal tables,
     or by most total stars) for countries, cities, restaurants and chefs.
   - Restaurant Directory: the full MICHELIN Guide World Atlas (formerly michelin-world.html).
   - Guide Editions: the dated regional editions (formerly their own pages), already in the page markup.
   Country, city and restaurant tables count the guide snapshot of 2 December 2026 in michelin-world-data.js (every starred restaurant).
   The chef table counts only restaurants the Lab has matched to a chef in its sourced chef files; stars are awarded to restaurants, not chefs. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var board = $('leaderboards'), dir = $('directory'), eds = $('editions');
  if (!board || !dir || !eds) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* the room's tab row (at-the-table-isolation.js) sets html[data-at-tab]; the snapshot loads when a tab needs it */
  function onTab() {
    var t = document.documentElement.getAttribute('data-at-tab');
    if (t === 'leaderboards') loadWorld(drawBoard); else if (t === 'directory') loadWorld(drawDir);
  }
  new MutationObserver(onTab).observe(document.documentElement, { attributes: true, attributeFilter: ['data-at-tab'] });
  /* the 906 KB guide snapshot loads only when a tab needs it */
  var world = 0, waiting = [];
  function loadWorld(cb) {
    if (window.LLL_MICH) return cb();
    waiting.push(cb); if (world) return; world = 1;
    var bb = board.querySelector('.mlb-body'); if (!bb.innerHTML) bb.innerHTML = '<p class="mlb-note">Loading the guide snapshot…</p>';
    var s = document.createElement('script'); s.src = 'michelin-world-data.js'; s.onload = function () { waiting.splice(0).forEach(function (f) { f(); }); };
    s.onerror = function () { board.querySelector('.mlb-body').innerHTML = '<p class="mlb-note">The guide snapshot could not be loaded.</p>'; };
    document.head.appendChild(s);
  }
  var dirDrawn = 0;
  function drawDir() { if (dirDrawn) return; dirDrawn = 1; var s = document.createElement('script'); s.src = 'michelin-world.js'; document.head.appendChild(s); }

  /* ---------- leaderboards ---------- */
  var st = { view: 'country', rank: 'three', country: '', shown: 25 };
  var VIEWS = [['country', 'Countries & territories'], ['guide', 'Guide editions'], ['city', 'Cities'], ['restaurant', 'Restaurants'], ['chef', 'Chefs']];
  function tally(rows, key) {
    var m = {};
    rows.forEach(function (r) { var k = key(r); if (!k) return; var t = m[k] || (m[k] = { k: k, g: 0, s: 0, b: 0, n: 0, r: 0, green: 0 }); if (r.a === 3) t.g++; else if (r.a === 2) t.s++; else t.b++; t.n += r.a; t.r++; if (r.green) t.green++; });
    return Object.keys(m).map(function (k) { return m[k]; });
  }
  function order(list) {
    var three = function (a, b) { return b.g - a.g || b.s - a.s || b.b - a.b; }, total = function (a, b) { return b.n - a.n || b.r - a.r || b.g - a.g; };
    var f = st.rank === 'three' ? three : total;
    list.sort(function (a, b) { return f(a, b) || String(a.label || a.k).localeCompare(String(b.label || b.k)); });
    list.forEach(function (x, i) { x.rank = i && !f(list[i - 1], x) ? list[i - 1].rank : i + 1; });
    return list;
  }
  function starred() {
    var M = window.LLL_MICH, C = M.countries, out = [];
    M.rows.forEach(function (r) { if (r[3] >= 1 && r[3] <= 3) out.push({ name: r[0], city: r[1], country: C[r[2]], a: r[3], green: !!r[4], path: r[9] }); });
    return out;
  }
  var BIB = null;
  function bibs() { if (BIB) return BIB; BIB = { country: {}, city: {} }; var M = window.LLL_MICH; M.rows.forEach(function (r) { if (r[3] !== 4) return; var c = M.countries[r[2]]; BIB.country[c] = (BIB.country[c] || 0) + 1; var k = r[1] + '|' + c; BIB.city[k] = (BIB.city[k] || 0) + 1; }); return BIB; }
  var CACHE = null;
  function data() { return CACHE || (CACHE = starred()); }
  function chefRows() {
    var R = window.MICHELIN_RESTAURANTS || [], V = window.MICHELIN_CHEF_VERIFIED || {}, C = window.MICHELIN_CHEFS || [], name = {}, rows = [];
    C.forEach(function (c) { name[c.id] = c.name; });
    R.forEach(function (r) { var v = V[r.id]; if (v && v.v && v.stars >= 1) rows.push({ chef: r.chef, chefName: name[r.chef] || r.chef, a: v.stars, name: r.name, city: r.city, country: r.country }); });
    return rows;
  }
  function head(label) {
    var G = '<th class="g" title="Three-star restaurants">★★★</th>', S = '<th class="s" title="Two-star restaurants">★★</th>', B = '<th class="b" title="One-star restaurants">★</th>', T = '<th title="Total Michelin stars">Total ★</th><th title="Starred restaurants">Restaurants</th>' + (st.view === 'country' || st.view === 'city' ? '<th title="Bib Gourmand restaurants in the snapshot">Bib</th>' : '');
    return '<thead><tr><th>#</th><th>' + label + '</th>' + (st.rank === 'three' ? G + S + B + T : T + G + S + B) + '</tr></thead>';
  }
  function cells(r) {
    var G = '<td class="g">' + r.g + '</td>', S = '<td class="s">' + r.s + '</td>', B = '<td class="b">' + r.b + '</td>', T = '<td class="t">' + r.n + '</td><td class="t">' + r.r + '</td>' + (r.bib != null ? '<td class="t">' + r.bib + '</td>' : '');
    return st.rank === 'three' ? G + S + B + T : T + G + S + B;
  }
  function medal(rank) { return rank <= 3 ? '<span class="mlb-medal m' + rank + '" aria-label="Rank ' + rank + '">' + rank + '</span>' : rank; }
  function drawBoard() {
    if (!window.LLL_MICH) return;
    var rows = data(), body = '', note = '', html;
    if (st.view === 'country' || st.view === 'city') {
      var list = tally(st.country && st.view === 'city' ? rows.filter(function (r) { return r.country === st.country; }) : rows, st.view === 'country' ? function (r) { return r.country; } : function (r) { return r.city + '|' + r.country; });
      list.forEach(function (x) { x.label = st.view === 'city' ? x.k.split('|')[0] : x.k; x.bib = bibs()[st.view][x.k] || 0; });
      order(list);
      body = list.slice(0, st.shown).map(function (x) {
        var nm = st.view === 'city' ? esc(x.label) + ' <small>' + esc(x.k.split('|')[1]) + '</small>' : esc(x.label);
        return '<tr><td class="rk">' + medal(x.rank) + '</td><td class="nm">' + nm + (x.green ? ' <span class="mlb-green" title="Green Stars">' + x.green + ' green</span>' : '') + '</td>' + cells(x) + '</tr>';
      }).join('');
      html = '<table class="sport-table mlb-table">' + head(st.view === 'country' ? 'Country or territory' : 'City') + '<tbody>' + body + '</tbody></table>';
      if (list.length > st.shown) html += '<p class="mlb-more"><button type="button" class="lllx-btn" data-mlb-more="1">Show more (' + (list.length - st.shown) + ' left)</button></p>';
      note = list.length + (st.view === 'country' ? ' countries and territories' : ' cities') + ' with at least one starred restaurant. Stars, Green Stars and Bib Gourmands are counted from the MICHELIN Guide snapshot of 2 December 2026; Greenland and Puerto Rico have no restaurant in it (see Guide editions).';
    } else if (st.view === 'guide') {
      var T = window.LLL_MICH_TERR, gl = T ? T.rows.map(function (r) { return { k: r[0], yr: r[1], kind: r[2], g: r[3] || 0, s: r[4] || 0, b: r[5] || 0, raw: r, n: (r[3] || 0) * 3 + (r[4] || 0) * 2 + (r[5] || 0), r: (r[3] || 0) + (r[4] || 0) + (r[5] || 0) }; }) : [];
      var ns = function (v) { return v == null ? '<span class="mlb-ns" title="Not stated in the source table">–</span>' : Number(v).toLocaleString('en'); };
      var kinds = [['national', 'National and multi-country guides'], ['regional', 'City and regional guides']];
      html = kinds.map(function (kd) {
        var L = order(gl.filter(function (x) { return x.kind === kd[0]; }));
        return '<h4 class="mlb-sub-h">' + kd[1] + ' (' + L.length + ')</h4><table class="sport-table mlb-table"><thead><tr><th>#</th><th>Guide</th><th>Edition</th>' + (st.rank === 'three' ? '<th class="g">★★★</th><th class="s">★★</th><th class="b">★</th><th>Total ★</th>' : '<th>Total ★</th><th class="g">★★★</th><th class="s">★★</th><th class="b">★</th>') + '<th title="Green Stars">Green</th><th>Bib</th><th>Selected</th><th>All</th></tr></thead><tbody>' + L.map(function (x) {
          var st3 = '<td class="g">' + x.g + '</td><td class="s">' + x.s + '</td><td class="b">' + x.b + '</td>', tt = '<td class="t">' + x.n + '</td>';
          return '<tr><td class="rk">' + medal(x.rank) + '</td><td class="nm">' + esc(x.k) + '</td><td>' + (x.yr || '–') + '</td>' + (st.rank === 'three' ? st3 + tt : tt + st3) + '<td>' + ns(x.raw[6]) + '</td><td>' + ns(x.raw[7]) + '</td><td>' + ns(x.raw[8]) + '</td><td>' + esc(x.raw[9] || '–') + '</td></tr>';
        }).join('') + '</tbody></table>';
      }).join('') + (T ? '<div class="mlb-spots">' + T.spot.map(function (p) { return '<article class="mlb-spot"><h4>' + esc(p.name) + '</h4><p>' + esc(p.text) + '</p><small>' + esc(p.src) + '</small></article>'; }).join('') + '</div>' : '');
      note = 'Every MICHELIN Guide edition, with the latest edition year, from the tables of guide editions in the English Wikipedia article “Michelin Guide” (read ' + (T ? T.read : '') + '). Total ★ counts three for a three-star restaurant, two for a two-star and one for a one-star. A dash means the table does not state the figure. City and regional guides sit inside national ones, so the two tables are ranked separately and never added together.';
    } else if (st.view === 'restaurant') {
      var rr = (st.country ? rows.filter(function (r) { return r.country === st.country; }) : rows).slice();
      rr.sort(function (a, b) { return b.a - a.a || (b.green - a.green) || a.name.localeCompare(b.name); });
      rr.forEach(function (x, i) { x.rank = i && rr[i - 1].a === x.a ? rr[i - 1].rank : i + 1; });
      html = '<table class="sport-table mlb-table"><thead><tr><th>#</th><th>Restaurant</th><th>City</th><th>Country</th><th>Stars</th><th>Green Star</th></tr></thead><tbody>' + rr.slice(0, st.shown).map(function (x) {
        return '<tr><td class="rk">' + medal(x.rank) + '</td><td class="nm"><a href="https://guide.michelin.com/en/' + esc(x.path) + '" target="_blank" rel="noopener noreferrer">' + esc(x.name) + '</a></td><td>' + esc(x.city) + '</td><td>' + esc(x.country) + '</td><td class="' + (x.a === 3 ? 'g' : x.a === 2 ? 's' : 'b') + '">' + '★'.repeat(x.a) + '</td><td>' + (x.green ? '<span class="mlb-green">Green</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
      if (rr.length > st.shown) html += '<p class="mlb-more"><button type="button" class="lllx-btn" data-mlb-more="1">Show more (' + (rr.length - st.shown) + ' left)</button></p>';
      note = rr.length.toLocaleString() + ' starred restaurants. Restaurants with the same number of stars share a rank.';
    } else {
      var cr = chefRows(), cl = tally(cr, function (r) { return r.chef; }), nm2 = {}, by = {};
      cr.forEach(function (r) { nm2[r.chef] = r.chefName; (by[r.chef] = by[r.chef] || []).push(r); });
      cl.forEach(function (x) { x.label = nm2[x.k]; }); order(cl);
      html = '<table class="sport-table mlb-table">' + head('Chef') + '<tbody>' + cl.map(function (x) {
        var list = by[x.k].sort(function (a, b) { return b.a - a.a; }).map(function (r) { return esc(r.name) + ' ' + '★'.repeat(r.a) + ' <small>' + esc(r.city) + '</small>'; }).join(' · ');
        return '<tr><td class="rk">' + medal(x.rank) + '</td><td class="nm"><a href="people.html#q/' + encodeURIComponent(x.label) + '">' + esc(x.label) + '</a><div class="mlb-sub">' + list + '</div></td>' + cells(x) + '</tr>';
      }).join('') + '</tbody></table>';
      note = 'Counts only the ' + cr.length + ' starred restaurants the Lab has matched to a chef in its sourced chef files, so these are not career totals. Restaurants that are not yet matched are not counted. Every chef name opens their page in the People Registry.';
    }
    var countries = st.view === 'city' || st.view === 'restaurant' ? '<label>Country <select data-mlb="country"><option value="">All countries</option>' + Object.keys(tally(rows, function (r) { return r.country; }).reduce(function (m, x) { m[x.k] = 1; return m; }, {})).sort().map(function (c) { return '<option' + (c === st.country ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' : '';
    board.querySelector('.mlb-body').innerHTML =
      '<div class="mlb-controls" role="group" aria-label="Leaderboard view">' + VIEWS.map(function (v) { return '<button type="button" class="mlb-view' + (v[0] === st.view ? ' on' : '') + '" data-mlb-view="' + v[0] + '" aria-pressed="' + (v[0] === st.view) + '">' + v[1] + '</button>'; }).join('') +
      (st.view === 'restaurant' ? '' : '<label>Rank by <select data-mlb="rank"><option value="three"' + (st.rank === 'three' ? ' selected' : '') + '>Most 3★ restaurants (then 2★, then 1★)</option><option value="total"' + (st.rank === 'total' ? ' selected' : '') + '>Most total stars</option></select></label>') + countries + '</div>' +
      '<p class="mlb-note">' + note + '</p><div class="sport-table-wrap">' + html + '</div>';
  }
  board.addEventListener('click', function (e) {
    var v = e.target.closest('[data-mlb-view]'); if (v) { st.view = v.dataset.mlbView; st.shown = 25; if (st.view === 'country' || st.view === 'chef') st.country = ''; drawBoard(); return; }
    if (e.target.closest('[data-mlb-more]')) { st.shown += 50; drawBoard(); }
  });
  board.addEventListener('change', function (e) { var k = e.target.dataset.mlb; if (!k) return; st[k] = e.target.value; st.shown = 25; drawBoard(); });

  /* guide editions: one picker, one edition shown at a time */
  var picks = eds.querySelectorAll('[data-edition]'), panes = eds.querySelectorAll('.mich-edition');
  function edition(id) { panes.forEach(function (p) { p.hidden = p.id !== id; }); picks.forEach(function (b) { var on = b.dataset.edition === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); }
  eds.addEventListener('click', function (e) { var b = e.target.closest('[data-edition]'); if (b) { edition(b.dataset.edition); history.replaceState(null, '', '#' + b.dataset.edition); } });
  /* each edition's restaurant grid pages at 24, as the edition pages did (T9a) */
  function pageGrid(grid, STEP) {
    var limit = STEP, bar = document.createElement('div'); bar.className = 'lll-pager'; bar.setAttribute('aria-live', 'polite');
    grid.parentNode.insertBefore(bar, grid.nextSibling);
    function apply() {
      var cards = Array.prototype.filter.call(grid.children, function (c) { return c.nodeType === 1; }), shown = Math.min(limit, cards.length);
      cards.forEach(function (c, i) { c.classList.toggle('lll-page-off', i >= limit); });
      if (cards.length <= STEP) { bar.hidden = true; bar.innerHTML = ''; return; }
      bar.hidden = false;
      bar.innerHTML = '<span>Showing ' + shown + ' of ' + cards.length + '</span>' + (shown < cards.length ? '<button type="button" data-more>Show ' + Math.min(STEP, cards.length - shown) + ' more</button><button type="button" data-all>Show all ' + cards.length + '</button>' : '<button type="button" data-top>Back to first ' + STEP + '</button>');
    }
    bar.addEventListener('click', function (e) {
      if (e.target.closest('[data-more]')) limit += STEP; else if (e.target.closest('[data-all]')) limit = 1e9;
      else if (e.target.closest('[data-top]')) { limit = STEP; grid.scrollIntoView({ block: 'start' }); } else return;
      apply();
    });
    apply();
    var h = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (h && grid.contains(h)) { limit = 1e9; apply(); }
  }
  panes.forEach(function (p) { p.querySelectorAll('.verified-grid').forEach(function (g) { pageGrid(g, 24); }); });
  if (panes[0]) edition(panes[0].id);

  /* deep links from the old edition pages: #edition-<id> */
  function route() { var h = location.hash.slice(1); if (/^edition-/.test(h) && $(h)) edition(h); }
  route(); window.addEventListener('hashchange', route); onTab();
})();
