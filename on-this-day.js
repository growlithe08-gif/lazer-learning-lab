(function () {
  'use strict';
  var H = window.LLL_HISTORY, host = document.getElementById('otd-app');
  if (!H || !host) return;
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'], DIM = [31,29,31,30,31,30,31,31,30,31,30,31];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function yr(y) { return y < 0 ? (-y) + ' BCE' : String(y); }
  var total = 0; Object.keys(H).forEach(function (k) { ['e','b','d'].forEach(function (s) { total += H[k][s].length; }); });
  host.innerHTML = '<div class="otd"><p class="otd-lead">All 366 days, including 29 February. Pick a date, or search every day at once for a name, place or event.</p>' +
    '<div class="otd-bar"><label>Month <select id="otd-m">' + MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + '</option>'; }).join('') + '</select></label>' +
    '<label>Day <select id="otd-d"></select></label><button type="button" class="otd-btn" id="otd-today">Today</button>' +
    '<label class="otd-s">Search all days <input type="search" id="otd-q" placeholder="e.g. Curie, Apollo, treaty"></label></div>' +
    '<p id="otd-sum" role="status" aria-live="polite"></p><div id="otd-out"></div>' +
    '<p class="otd-note">Honest provenance: ' + total + ' entries compiled from general historical knowledge, not individually source-checked. Each date links to its Wikipedia day page so you can verify. Quiet dates simply have fewer entries; nothing is padded.</p></div>';
  var sm = document.getElementById('otd-m'), sd = document.getElementById('otd-d'), out = document.getElementById('otd-out'), sum = document.getElementById('otd-sum'), q = document.getElementById('otd-q');
  function days(m, keep) { sd.innerHTML = ''; for (var i = 1; i <= DIM[m - 1]; i++) sd.insertAdjacentHTML('beforeend', '<option>' + i + '</option>'); if (keep && keep <= DIM[m - 1]) sd.value = keep; }
  function col(title, rows) {
    return '<section class="otd-col"><h3>' + title + ' <small>' + rows.length + '</small></h3>' + (rows.length ? '<ul>' + rows.map(function (r) { return '<li><b>' + yr(r[0]) + '</b> ' + esc(r[1]) + '</li>'; }).join('') + '</ul>' : '<p class="otd-none">No major entry filed for this date.</p>') + '</section>';
  }
  var UN = window.LLL_UN_OBS;
  function unFor(m, d) {
    if (!UN) return [];
    var r = UN.days.filter(function (x) { return x[0] === m && x[1] === d; }).map(function (x) { return { n: x[2], a: x[3], k: 'Day' }; }), v = m * 100 + d;
    UN.weeks.forEach(function (w) { if (v >= w[0] * 100 + w[1] && v <= w[2] * 100 + w[3]) r.push({ n: w[4], a: w[5], k: 'Week' }); });
    r.forEach(function (x) { x.t = (UN.themes && UN.themes[x.n]) || ''; });
    return r;
  }
  function unBox(m, d) {
    var r = unFor(m, d);
    return '<section class="otd-un" aria-label="UN observances"><h3>UN international days and weeks <small>' + r.length + '</small></h3>' + (r.length ? '<ul>' + r.map(function (x) { return '<li><b>' + x.k + '</b> ' + esc(x.n) + ' <span>' + esc(x.a) + '</span>' + (x.t && UN.themeNames ? ' <em class="otd-unt">' + x.t.split('').map(function (c) { return esc(UN.themeNames[c]); }).join(' · ') + '</em>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="otd-none">No fixed UN international day on this date.</p>') + '<p class="otd-unnote">Search every UN day and week by theme in the <a href="accessibility-lab.html#un-obs-app">Accessibility Lab</a> or in <a href="alliances.html#un-observances">Wing 05, World &amp; Cultures</a>. Dates are checked against Wikipedia’s “List of United Nations observances” (read 15 December 2026), which follows un.org.</p></section>';
  }
  var PP = window.LLL_OTD_PEOPLE;
  function ppBox(m, d) {
    if (!PP) return '';
    var r = PP[m + '-' + d] || [], li = function (x) { return '<li><b>' + yr(x[1]) + '</b> <a href="people.html#p/' + encodeURIComponent(x[3]) + '">' + esc(x[2]) + '</a></li>'; };
    var part = function (k, t) { var a = r.filter(function (x) { return x[0] === k; }); return '<div><h4>' + t + ' <small>' + a.length + '</small></h4>' + (a.length ? '<ul>' + a.slice(0, 12).map(li).join('') + '</ul>' + (a.length > 12 ? '<details><summary>Show all ' + a.length + '</summary><ul>' + a.slice(12).map(li).join('') + '</ul></details>' : '') : '<p class="otd-none">No verified ' + t.toLowerCase() + ' in the registry for this date yet.</p>') + '</div>'; };
    return '<section class="otd-pp" aria-label="People Registry births and deaths"><h3>From the People Registry</h3><div class="otd-pp-grid">' + part('b', 'Born') + part('d', 'Died') + '</div><p class="otd-unnote">Only people whose dates are verified appear here; each person\u2019s page in the <a href="people.html">People Registry</a> names the source of the dates.</p></section>';
  }
  function day() {
    var m = +sm.value, d = +sd.value, o = H[m + '-' + d];
    sum.textContent = MON[m - 1] + ' ' + d + ': ' + o.e.length + ' events, ' + o.b.length + ' births, ' + o.d.length + ' deaths.';
    out.innerHTML = '<div class="otd-grid">' + col('Events', o.e) + col('Births', o.b) + col('Deaths', o.d) + '</div>' + ppBox(m, d) + unBox(m, d) + '<p><a class="otd-link" target="_blank" rel="noopener noreferrer" href="https://en.wikipedia.org/wiki/' + MON[m - 1] + '_' + d + '">Check this date on Wikipedia (research background)</a></p>';
  }
  function search(t) {
    var res = [], re = t.toLowerCase();
    Object.keys(H).forEach(function (k) {
      var p = k.split('-'), o = H[k];
      [['e','Event'],['b','Birth'],['d','Death']].forEach(function (s) { o[s[0]].forEach(function (r) { if (r[1].toLowerCase().indexOf(re) > -1) res.push({ m: +p[0], d: +p[1], k: s[1], y: r[0], t: r[1] }); }); });
    });
    if (UN) {
      UN.days.forEach(function (x) { if ((x[2] + ' ' + x[3]).toLowerCase().indexOf(re) > -1) res.push({ m: x[0], d: x[1], k: 'UN day', y: null, t: x[2] }); });
      UN.weeks.forEach(function (x) { if ((x[4] + ' ' + x[5]).toLowerCase().indexOf(re) > -1) res.push({ m: x[0], d: x[1], k: 'UN week', y: null, t: x[4] }); });
    }
    if (PP) Object.keys(PP).forEach(function (k) { var p = k.split('-'); PP[k].forEach(function (x) { if (x[2].toLowerCase().indexOf(re) > -1) res.push({ m: +p[0], d: +p[1], k: x[0] === 'b' ? 'Born' : 'Died', y: x[1], t: x[2] }); }); });
    res.sort(function (a, b) { return a.m - b.m || a.d - b.d; });
    sum.textContent = res.length + (res.length === 1 ? ' match' : ' matches') + ' for “' + t + '” across all 366 days' + (res.length > 80 ? ' (showing the first 80)' : '') + '.';
    out.innerHTML = res.length ? '<ul class="otd-res">' + res.slice(0, 80).map(function (r) { return '<li><button type="button" class="otd-go" data-m="' + r.m + '" data-d="' + r.d + '">' + MON[r.m - 1].slice(0, 3) + ' ' + r.d + '</button> <i>' + r.k + '</i> ' + (r.y == null ? '' : '<b>' + yr(r.y) + '</b> ') + esc(r.t) + '</li>'; }).join('') + '</ul>' : '<p class="otd-none">Not yet sourced: nothing in our calendar matches that search.</p>';
  }
  function set(m, d) { sm.value = m; days(m, d); q.value = ''; day(); }
  sm.addEventListener('change', function () { days(+sm.value, +sd.value); q.value = ''; day(); });
  sd.addEventListener('change', function () { q.value = ''; day(); });
  document.getElementById('otd-today').addEventListener('click', function () { var n = new Date(); set(n.getMonth() + 1, n.getDate()); });
  q.addEventListener('input', function () { var t = q.value.trim(); if (t.length < 2) day(); else search(t); });
  out.addEventListener('click', function (e) { var b = e.target.closest('.otd-go'); if (b) { set(+b.dataset.m, +b.dataset.d); host.scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  function fromHash() { var h = /^#otd-(\d{1,2})-(\d{1,2})$/.exec(location.hash); if (!h) return false; var mm = +h[1], dd = +h[2]; if (mm < 1 || mm > 12 || dd < 1 || dd > DIM[mm - 1]) return false; set(mm, dd); host.scrollIntoView({ block: 'start' }); return true; }
  window.addEventListener('hashchange', fromHash);
  if (!fromHash()) { var n = new Date(); days(n.getMonth() + 1, n.getDate()); sm.value = n.getMonth() + 1; sd.value = n.getDate(); day(); }
})();
