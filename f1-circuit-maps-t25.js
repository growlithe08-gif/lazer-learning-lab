/* T25 F1 circuit maps: the 23 GPS-derived outlines (bacinger/f1-circuits, MIT) drawn as plain maps with the archive's circuit facts.
   The driving game moved to the Multi-Sport Simulation Arena (sports-sim.html). */
(function () {
  'use strict';
  var host = document.getElementById('f1-map-grid'); if (!host) return;
  var A = typeof LLL_ARCADE_2026 === 'undefined' ? [] : LLL_ARCADE_2026;
  var G = (window.LLL_CIRCUIT_GEO_HIGH32 || {}).routes || {};
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function path(id) {
    var g = G[id]; if (!g || !g.points || !g.points.length) return '';
    var p = g.points, minx = 1, miny = 1, maxx = 0, maxy = 0;
    p.forEach(function (q) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); });
    var s = 88 / Math.max(maxx - minx, maxy - miny || 1e-6), ox = 50 - (minx + maxx) / 2 * s, oy = 50 - (miny + maxy) / 2 * s;
    var d = p.map(function (q, i) { return (i ? 'L' : 'M') + (q[0] * s + ox).toFixed(1) + ' ' + (q[1] * s + oy).toFixed(1); }).join('') + 'Z';
    var st = p[0];
    return '<path d="' + d + '" class="f1m-kerb"/><path d="' + d + '" class="f1m-road"/><circle cx="' + (st[0] * s + ox).toFixed(1) + '" cy="' + (st[1] * s + oy).toFixed(1) + '" r="2.6" class="f1m-start"/>';
  }
  host.innerHTML = A.map(function (t) {
    var g = G[t.id];
    return '<article class="f1m-card" id="circuit-' + esc(t.id) + '"><svg viewBox="0 0 100 100" role="img" aria-label="Outline of ' + esc(t.name) + '">' + path(t.id) + '</svg>'
      + '<div class="f1m-body"><span class="f1m-round">Round ' + t.round + '</span><h3>' + esc(t.name) + '</h3><p>' + esc(t.city + ', ' + t.country) + '</p>'
      + '<dl><div><dt>Lap</dt><dd>' + Number(t.lengthKm).toFixed(3) + ' km</dd></div><div><dt>Corners</dt><dd>' + t.turns + '</dd></div></dl>'
      + '<a href="sports-sim.html?sim=kart&amp;track=' + encodeURIComponent(t.id) + '">Race this circuit →</a></div></article>';
  }).join('');
  var n = document.getElementById('f1-map-count'); if (n) n.textContent = A.length + ' circuits';
})();
