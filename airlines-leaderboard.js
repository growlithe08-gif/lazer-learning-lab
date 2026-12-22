/* T8cz: airline leaderboard and side-by-side comparison for aircraft-airlines.html. Uses LLL_AVIATION (after aviation-merge.js). */
(function () {
  'use strict';
  var D = window.LLL_AVIATION, root = document.querySelector('#cat-root'); if (!D || !root || !D._merged) return;
  var NS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the infobox</a>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var AL = D.airlines, by = {}; AL.forEach(function (a) { by[a.id] = a; });
  var M = [
    { k: 'fleet', label: 'Fleet size', unit: '', num: 1 }, { k: 'dest', label: 'Destinations', num: 1 }, { k: 'ctry', label: 'Countries served', num: 1 },
    { k: 'years', label: 'Years of operation', num: 1 }, { k: 'flights', label: 'Est. annual flights', num: 1 }, { k: 'rev', label: 'Est. revenue (US$ bn)', num: 1 },
    { k: 'alliance', label: 'Alliance', num: 0 }, { k: 'name', label: 'A–Z', num: 0 }
  ];
  var st = { k: 'fleet', dir: -1, q: '', al: '', picks: [] };
  var sec = document.createElement('section'); sec.className = 'lb'; sec.id = 'airline-leaderboard'; sec.setAttribute('aria-label', 'Airline leaderboard');
  sec.innerHTML = '<h2>Airline leaderboard</h2><p class="cat-lede">Rank all ' + AL.length + ' airlines by fleet size, destinations, countries served, years of operation, estimated annual flights, estimated revenue, alliance or A–Z. Tick any two rows to compare them side by side. Blank cells read Not in the infobox: they are never guessed.</p>' +
    '<div class="lb-bar"><label for="lb-k">Rank by<select id="lb-k">' + M.map(function (m) { return '<option value="' + m.k + '">' + esc(m.label) + '</option>'; }).join('') + '</select></label>' +
    '<label for="lb-d">Order<select id="lb-d"><option value="-1">Highest first</option><option value="1">Lowest first</option></select></label>' +
    '<label for="lb-al">Alliance<select id="lb-al"><option value="">All alliances</option><option>Star Alliance</option><option>SkyTeam</option><option>Oneworld</option><option>None</option></select></label>' +
    '<label for="lb-q">Find<input id="lb-q" type="search" autocomplete="off" placeholder="Name, code or country"></label></div>' +
    '<p class="lb-status" id="lb-st" role="status" aria-live="polite"></p><div class="lb-tw"><table class="lb-t"><caption class="sr-only" style="position:absolute;left:-9999px">Airline leaderboard</caption><thead id="lb-h"></thead><tbody id="lb-b"></tbody></table></div>' +
    '<div class="lb-cmp" id="lb-cmp" aria-live="polite"></div>';
  root.appendChild(sec);
  var h = sec.querySelector('#lb-h'), b = sec.querySelector('#lb-b'), stt = sec.querySelector('#lb-st'), cmpBox = sec.querySelector('#lb-cmp');
  function cell(a, m) { var v = a[m.k]; if (v === null || v === undefined || v === '') return NS; if (m.k === 'rev') return v.toLocaleString('en-GB'); if (typeof v === 'number') return v.toLocaleString('en-GB'); return esc(v); }
  function list() {
    var q = fold(st.q.trim()), r = AL.filter(function (a) { return (!st.al || a.alliance === st.al) && (!q || fold(a.name + ' ' + a.iata + ' ' + a.icao + ' ' + a.country + ' ' + (a.hub || '')).indexOf(q) >= 0); });
    var m = M.filter(function (x) { return x.k === st.k; })[0];
    r.sort(function (x, y) {
      if (m.num) { var xv = x[m.k], yv = y[m.k], xn = xv === null || xv === undefined, yn = yv === null || yv === undefined; if (xn !== yn) return xn ? 1 : -1; if (!xn && xv !== yv) return (xv - yv) * st.dir; }
      else { var c = fold(String(x[m.k])).localeCompare(fold(String(y[m.k]))); if (c) return c * (st.k === 'name' ? st.dir * -1 : st.dir * -1); }
      return x.name.localeCompare(y.name);
    });
    return r;
  }
  function draw() {
    var r = list(), cols = M.filter(function (m) { return m.k !== 'name'; });
    h.innerHTML = '<tr><th scope="col">#</th><th scope="col">Compare</th><th scope="col">Airline</th>' + cols.map(function (m) { return '<th scope="col"' + (m.num ? ' class="n"' : '') + '>' + esc(m.label) + '</th>'; }).join('') + '</tr>';
    b.innerHTML = r.map(function (a, i) {
      var on = st.picks.indexOf(a.id) >= 0;
      return '<tr' + (on ? ' class="on"' : '') + '><td class="rk">' + (i + 1) + '</td><td><input class="lb-pick" type="checkbox" data-pick="' + esc(a.id) + '" aria-label="Compare ' + esc(a.name) + '"' + (on ? ' checked' : '') + '></td>' +
        '<td>' + (a.cc ? D.flag(a.cc) + ' ' : '') + '<a class="nm" href="#airlines-' + esc(a.id) + '" data-set="airlines" data-id="' + esc(a.id) + '">' + esc(a.name) + '</a> <small>' + esc(a.iata) + '</small></td>' +
        cols.map(function (m) { return '<td class="' + (m.num ? 'n' : '') + (m.k === st.k ? ' key' : '') + '">' + cell(a, m) + '</td>'; }).join('') + '</tr>';
    }).join('') || '<tr><td colspan="9">Nothing matches. Try a shorter word.</td></tr>';
    var withVal = M.filter(function (x) { return x.k === st.k; })[0].num ? r.filter(function (a) { return a[st.k] !== null && a[st.k] !== undefined; }).length : r.length;
    stt.textContent = r.length + ' airline' + (r.length === 1 ? '' : 's') + (M.filter(function (x) { return x.k === st.k; })[0].num ? ' · ' + withVal + ' with a figure for this ranking, the rest listed last as Not in the infobox' : '');
    cmp();
  }
  var CF = [{ k: 'country', label: 'Home country', t: 's' }, { k: 'alliance', label: 'Alliance', t: 's' }, { k: 'founded', label: 'Year founded', cmp: 'old' }, { k: 'years', label: 'Years of operation', cmp: 'max' }, { k: 'fleet', label: 'Fleet size', cmp: 'max' }, { k: 'dest', label: 'Destinations', cmp: 'max' }, { k: 'ctry', label: 'Countries served', cmp: 'max' }, { k: 'flights', label: 'Est. annual flights (model)', cmp: 'max' }, { k: 'rev', label: 'Est. revenue (US$ bn)', cmp: 'max' }, { k: 'hub', label: 'Main hubs', t: 's' }, { k: 'callsign', label: 'Callsign', t: 's' }];
  function cmp() {
    if (st.picks.length < 2) { cmpBox.innerHTML = '<p class="cat-lede">' + (st.picks.length ? 'Tick one more airline to compare.' : 'Tick two airlines in the table to compare them side by side.') + '</p>'; return; }
    var A = by[st.picks[0]], B = by[st.picks[1]];
    var rows = CF.map(function (f) { var x = A[f.k], y = B[f.k], w = '';
      if (f.cmp && typeof x === 'number' && typeof y === 'number' && x !== y) w = (f.cmp === 'max' ? x > y : x < y) ? 'a' : 'b';
      var vx = (x === null || x === undefined || x === '') ? NS : (typeof x === 'number' ? x.toLocaleString('en-GB') : esc(x)), vy = (y === null || y === undefined || y === '') ? NS : (typeof y === 'number' ? y.toLocaleString('en-GB') : esc(y));
      return '<tr><th scope="row">' + esc(f.label) + (f.cmp ? ' <small>(' + (f.cmp === 'max' ? 'higher' : 'older') + ' wins)</small>' : '') + '</th><td' + (w === 'a' ? ' class="win"' : '') + '>' + vx + '</td><td' + (w === 'b' ? ' class="win"' : '') + '>' + vy + '</td></tr>'; }).join('');
    cmpBox.innerHTML = '<h3>Side by side</h3><div class="cat-tw"><table class="cat-t"><thead><tr><th></th><th><a href="#airlines-' + esc(A.id) + '" data-set="airlines" data-id="' + esc(A.id) + '">' + esc(A.name) + '</a></th><th><a href="#airlines-' + esc(B.id) + '" data-set="airlines" data-id="' + esc(B.id) + '">' + esc(B.name) + '</a></th></tr></thead><tbody>' + rows + '</tbody></table></div><p><button type="button" class="am-chip" id="lb-clear">Clear comparison</button></p>';
  }
  sec.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'lb-k') { st.k = t.value; st.dir = M.filter(function (m) { return m.k === st.k; })[0].num ? -1 : 1; sec.querySelector('#lb-d').value = String(st.dir); }
    else if (t.id === 'lb-d') st.dir = +t.value; else if (t.id === 'lb-al') st.al = t.value;
    else if (t.dataset && t.dataset.pick) { var i = st.picks.indexOf(t.dataset.pick); if (i >= 0) st.picks.splice(i, 1); else { st.picks.push(t.dataset.pick); if (st.picks.length > 2) st.picks.shift(); } }
    draw();
  });
  sec.addEventListener('input', function (e) { if (e.target.id === 'lb-q') { st.q = e.target.value; draw(); } });
  sec.addEventListener('click', function (e) { if (e.target.id === 'lb-clear') { st.picks = []; draw(); } });
  window.LLL_LB = { state: st, draw: draw };
  draw();
})();
