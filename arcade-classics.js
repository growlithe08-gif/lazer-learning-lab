/* T33-P2 Arcade & Fighting Game Classics Hall (Wing 04). Data: arcade-classics-data.js (LLL_ARCADE), each row from the
   lead of the game's English Wikipedia article. A museum label, not a playable copy of any game. */
(function () {
  'use strict';
  var D = window.LLL_ARCADE; if (!D) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var grid = document.getElementById('ac-grid'), chips = document.getElementById('ac-filter'), count = document.getElementById('ac-count'), tl = document.getElementById('ac-timeline');
  var F = [['all', 'All cabinets'], ['arcade', 'Arcade'], ['fighting', 'Fighting games']], cur = 'all';
  chips.innerHTML = F.map(function (f) { return '<button type="button" class="rm-chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === cur) + '">' + f[1] + '</button>'; }).join('');
  var games = D.games.slice().sort(function (a, b) { return a.year - b.year || a.name.localeCompare(b.name); });
  function draw() {
    var rows = games.filter(function (g) { return cur === 'all' || g.type === cur; });
    count.textContent = rows.length + ' cabinets, ' + rows[0].year + ' to ' + rows[rows.length - 1].year + '.';
    grid.innerHTML = rows.map(function (g) {
      return '<article class="rm-card ac-card"><p class="ac-year">' + g.year + '</p><h3>' + esc(g.name) + '</h3><p class="meta">' + esc(g.maker) + ' · ' + (g.type === 'fighting' ? 'Fighting game' : esc(g.genre)) + '</p><p>' + esc(g.about) + '</p><p class="meta"><a href="' + esc(g.src) + '" target="_blank" rel="noopener noreferrer">Wikipedia: ' + esc(g.name) + '</a></p></article>';
    }).join('');
  }
  chips.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; cur = b.getAttribute('data-f'); [].forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); }); draw(); });
  if (tl) {
    var y0 = games[0].year, y1 = games[games.length - 1].year;
    tl.innerHTML = '<ol class="ac-tl">' + games.map(function (g) { return '<li style="--p:' + ((g.year - y0) / (y1 - y0 || 1)).toFixed(3) + '" class="' + g.type + '"><b>' + g.year + '</b> ' + esc(g.name) + '</li>'; }).join('') + '</ol>';
  }
  draw();
})();
