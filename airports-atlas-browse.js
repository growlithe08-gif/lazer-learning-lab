/* Airport Atlas: browse by continent and country. Each country button fills the search and shows that country's airports. Data: airports-atlas-data.js. */
(function () {
  'use strict';
  var D = window.LLL_AIRPORT_ATLAS, host = document.getElementById('cat-map'); if (!D || !host) return;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ORDER = ['Africa', 'Antarctica', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'], by = {};
  D.forEach(function (a) { var c = by[a.cat] || (by[a.cat] = {}); c[a.country] = (c[a.country] || 0) + 1; });
  var sec = document.createElement('section'); sec.className = 'ab-browse'; sec.setAttribute('aria-label', 'Browse airports by continent and country');
  sec.innerHTML = '<h2>Browse by continent and country</h2><p class="ab-lead">' + D.length.toLocaleString('en-GB') + ' airports in ' + Object.keys(D.reduce(function (m, a) { m[a.country] = 1; return m; }, {})).length + ' countries and territories. Open a continent, then choose a country to list its airports.</p>' +
    ORDER.filter(function (c) { return by[c]; }).map(function (c) {
      var cs = Object.keys(by[c]).sort(function (a, b) { return a.localeCompare(b); }), n = cs.reduce(function (s, k) { return s + by[c][k]; }, 0);
      return '<details class="ab-cont"><summary>' + esc(c) + ' <small>' + n.toLocaleString('en-GB') + ' airports · ' + cs.length + ' countries</small></summary><div class="ab-chips">' +
        '<button type="button" class="ab-chip ab-all" data-cont="' + esc(c) + '">All of ' + esc(c) + '</button>' + cs.map(function (k) { return '<button type="button" class="ab-chip" data-country="' + esc(k) + '">' + esc(k) + ' <b>' + by[c][k] + '</b></button>'; }).join('') + '</div></details>';
    }).join('');
  host.parentNode.insertBefore(sec, host.nextSibling);
  sec.addEventListener('click', function (e) {
    var b = e.target.closest('.ab-chip'); if (!b) return; var q = document.getElementById('cat-q'), f = document.getElementById('cat-f'); if (!q || !f) return;
    if (b.dataset.country) { f.value = ''; f.dispatchEvent(new Event('change')); q.value = b.dataset.country; } else { q.value = ''; f.value = b.dataset.cont; f.dispatchEvent(new Event('change')); }
    q.dispatchEvent(new Event('input')); var grid = document.getElementById('cat-grid'); if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
