/* T33-P2 Destinations Atlas renderer. Data: destinations-data.js (LLL_DEST). Gold marks the leader of a measurable column only. */
(function () {
  'use strict';
  var D = window.LLL_DEST; if (!D) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ext(u, t) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + '</a>' : ''; }
  function num(v, d) { return v == null || v === '' ? '' : Number(v).toLocaleString('en-GB', { maximumFractionDigits: d || 0 }); }
  /* cols: {k,label,num,best:'max'|null,fmt} */
  function table(host, rows, cols, sortKey) {
    var el = document.getElementById(host); if (!el) return;
    var key = sortKey, dir = -1;
    var leaders = {};
    cols.forEach(function (c) {
      if (!c.best) return; var vals = rows.map(function (r) { return r[c.k]; }).filter(function (v) { return typeof v === 'number'; });
      if (vals.length) leaders[c.k] = Math.max.apply(null, vals);
    });
    function draw() {
      var rs = rows.slice();
      if (key) rs.sort(function (a, b) { var x = a[key], y = b[key]; if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir; return String(x).localeCompare(String(y)) * dir; });
      el.innerHTML = '<table class="rm-table"><thead><tr>' + cols.map(function (c) {
        var s = key === c.k ? (dir < 0 ? 'descending' : 'ascending') : 'none';
        return '<th class="rm-th" aria-sort="' + s + '"><button type="button" data-k="' + c.k + '">' + esc(c.label) + (key === c.k ? (dir < 0 ? ' ↓' : ' ↑') : '') + '</button></th>';
      }).join('') + '</tr></thead><tbody>' + rs.map(function (r) {
        return '<tr>' + cols.map(function (c) {
          var v = r[c.k], best = c.best && typeof v === 'number' && v === leaders[c.k];
          return '<td class="' + (c.num ? 'n' : '') + (best ? ' best' : '') + '">' + (c.fmt ? c.fmt(r) : esc(v)) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k'); if (key === k) dir = -dir; else { key = k; dir = -1; } draw();
      var nb = el.querySelector('button[data-k="' + k + '"]'); if (nb) nb.focus();
    });
    draw();
  }
  /* operators */
  var ch = document.getElementById('ds-chains');
  if (ch) ch.innerHTML = D.chains.map(function (c) {
    return '<details><summary>' + esc(c.name) + ' · ' + c.parks.length + ' parks</summary><div><p class="rm-sub">Headquarters: ' + esc(c.hq) + '. ' + esc(c.note) + ' ' + ext(c.site, 'Official site') + ' · ' + ext(c.wiki, 'Wikipedia') + '</p>' +
      '<div class="rm-tablewrap" tabindex="0" role="region" aria-label="Table, scrolls sideways on small screens"><table class="rm-table"><thead><tr><th>Park</th><th>Location</th><th>Opened</th></tr></thead><tbody>' +
      c.parks.slice().sort(function (a, b) { return a[2] - b[2]; }).map(function (p) { return '<tr><td>' + esc(p[0]) + '</td><td>' + esc(p[1]) + '</td><td class="n">' + esc(p[2]) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div></details>';
  }).join('');
  table('ds-parks', D.parks, [
    { k: 'name', label: 'Park', fmt: function (r) { return ext(r.wiki, r.name) + '<br><small>' + esc(r.place) + (r.owner ? ' · ' + esc(r.owner) : '') + '</small>' + (r.extra ? '<br><small>' + esc(r.extra) + '</small>' : ''); } },
    { k: 'opened', label: 'Opened', num: 1 },
    { k: 'rides', label: 'Rides', num: 1, best: 'max' },
    { k: 'coasters', label: 'Roller coasters', num: 1, best: 'max' },
    { k: 'att', label: 'Attendance (m)', num: 1, best: 'max', fmt: function (r) { return r.att == null ? '' : num(r.att, 2) + (r.attY ? ' <small>(' + esc(r.attY) + ')</small>' : ''); } },
    { k: 'area_ha', label: 'Area (ha)', num: 1, best: 'max', fmt: function (r) { return num(r.area_ha, 1); } }
  ], 'att');
  table('ds-aqua', D.aqua, [
    { k: 'name', label: 'Aquarium', fmt: function (r) { return esc(r.name) + '<br><small>' + esc(r.place) + '</small>' + (r.note ? '<br><small>' + esc(r.note) + '</small>' : ''); } },
    { k: 'vol', label: 'Total water (litres)', num: 1, best: 'max', fmt: function (r) { return num(r.vol); } },
    { k: 'tank', label: 'Largest tank (litres)', num: 1, best: 'max', fmt: function (r) { return num(r.tank); } }
  ], 'vol');
  table('ds-zoos', D.zoos, [
    { k: 'name', label: 'Zoo', fmt: function (r) { return ext(r.wiki, r.name) + '<br><small>' + esc(r.place) + '</small>' + (r.note ? '<br><small>' + esc(r.note) + '</small>' : ''); } },
    { k: 'opened', label: 'Opened', num: 1 },
    { k: 'area_ha', label: 'Area (ha)', num: 1, best: 'max', fmt: function (r) { return num(r.area_ha, 1); } },
    { k: 'animals', label: 'Animals', num: 1, best: 'max', fmt: function (r) { return num(r.animals) + (r.yr ? ' <small>(' + esc(r.yr) + ')</small>' : ''); } },
    { k: 'species', label: 'Species', num: 1, best: 'max', fmt: function (r) { return num(r.species); } }
  ], 'animals');
  table('ds-cruise', D.cruise, [
    { k: 'name', label: 'Cruise line', fmt: function (r) { return ext(r.site || r.wiki, r.name) + '<br><small>' + esc(r.parent || '') + '</small>'; } },
    { k: 'founded', label: 'Founded', num: 1 },
    { k: 'ships', label: 'Ships', num: 1, best: 'max', fmt: function (r) { return num(r.ships) + (r.shipsAsOf ? ' <small>(' + esc(r.shipsAsOf) + ')</small>' : ''); } }
  ], 'ships');
})();
