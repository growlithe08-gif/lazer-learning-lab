/* T33-P2 Antiquities & sculptures cards for the World Museum of Antiquities (gallery.html). Data: gallery-antiquities-data.js. */
(function () {
  'use strict';
  var D = window.LLL_ANTIQ, host = document.getElementById('antiq-grid'); if (!D || !host) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  host.innerHTML = D.items.map(function (it) {
    return '<article class="rm-card"><h3>' + esc(it.name) + '</h3>' + (it.kind ? '<p class="meta">' + esc(it.kind) + '</p>' : '') + '<p>' + esc(it.text) + '</p><p class="meta"><a href="' + esc(it.src) + '" target="_blank" rel="noopener noreferrer">Wikipedia: ' + esc(it.name) + '</a></p></article>';
  }).join('');
})();
