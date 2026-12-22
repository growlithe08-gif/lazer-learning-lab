/* T33-P3 table rooms: renders every table in window.LLL_TROOM (written by scripts/t33p3/gen_table_rooms.py).
   Each column: {k,label,num,best:'max'|'min',dec,link,unit,sortk}; sortk names a numeric row key to sort a text column by. Tap a heading to sort; gold marks only the leader of a measurable column. */
(function () {
  'use strict';
  var D = window.LLL_TROOM; if (!D || !D.tables) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v, d) { return typeof v !== 'number' ? esc(v) : v.toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: d || 0 }); }
  function cell(r, c) {
    var v = r[c.k];
    if (v == null || v === '') return '';
    var t = c.num && !c.plain ? num(v, c.dec) : esc(v);
    if (c.link && r[c.link]) t = '<a href="' + esc(r[c.link]) + '" target="_blank" rel="noopener noreferrer">' + t + '</a>';
    return t;
  }
  D.tables.forEach(function (T) {
    var el = document.getElementById(T.id); if (!el) return;
    var key = T.sort || null, dir = T.dir === 'asc' ? 1 : -1, leaders = {};
    T.cols.forEach(function (c) {
      if (!c.best) return;
      var vals = T.rows.map(function (r) { return r[c.k]; }).filter(function (v) { return typeof v === 'number'; });
      if (vals.length) leaders[c.k] = (c.best === 'min' ? Math.min : Math.max).apply(null, vals);
    });
    var table = document.createElement('table'); table.className = 'rm-table';
    table.innerHTML = '<caption class="rm-cap">' + esc(T.heading) + '</caption><thead></thead><tbody></tbody>';
    el.appendChild(table);
    function draw() {
      var rs = T.rows.slice();
      var sk = key; T.cols.forEach(function (c) { if (c.k === key && c.sortk) sk = c.sortk; });
      if (key) rs.sort(function (a, b) {
        var x = a[sk], y = b[sk];
        if (x == null || x === '') return 1; if (y == null || y === '') return -1;
        if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
        return String(x).localeCompare(String(y)) * dir;
      });
      table.tHead.innerHTML = '<tr>' + T.cols.map(function (c) {
        var s = key === c.k ? (dir < 0 ? 'descending' : 'ascending') : 'none';
        return '<th class="rm-th" scope="col" aria-sort="' + s + '"><button type="button" data-k="' + c.k + '">' + esc(c.label) + (key === c.k ? (dir < 0 ? ' ↓' : ' ↑') : '') + '</button></th>';
      }).join('') + '</tr>';
      table.tBodies[0].innerHTML = rs.map(function (r) {
        return '<tr>' + T.cols.map(function (c) {
          var v = r[c.k], best = c.best && typeof v === 'number' && v === leaders[c.k];
          return '<td class="' + (c.num ? 'n' : '') + (best ? ' best' : '') + '">' + cell(r, c) + '</td>';
        }).join('') + '</tr>';
      }).join('');
      /* keep the page's row filter (lll-polish.js) applied after a re-sort */
      var f = el.querySelector('.lll-tfilter'); if (f && f.value) f.dispatchEvent(new Event('input'));
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k'); if (key === k) dir = -dir; else { key = k; dir = -1; }
      draw(); var nb = el.querySelector('button[data-k="' + k + '"]'); if (nb) nb.focus();
    });
    draw();
  });
})();
