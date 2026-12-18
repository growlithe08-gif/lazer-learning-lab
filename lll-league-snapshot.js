/* Adds dated league snapshot panels (league-snapshots-2026-12-15.js) to a league room, keyed by page file name. */
(function () {
  'use strict';
  var S = window.LLL_SNAP; if (!S) return;
  var key = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''); var list = S[key]; if (!list) return;
  var host = document.getElementById('site-primary') || document.querySelector('main'); if (!host) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sec = document.createElement('section'); sec.className = 'lls-wrap'; sec.id = 'lll-snapshots'; sec.setAttribute('aria-label', 'Dated league snapshots');
  sec.innerHTML = list.map(function (p) {
    var body = p.text ? '<p>' + esc(p.text) + '</p>' :
      '<div class="lls-scroll"><table class="lls-table"><thead><tr>' + p.head.map(function (h, i) { return '<th' + (i ? ' class="n"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      p.rows.map(function (r, n) { return '<tr>' + (p.head.length === 7 ? '<td class="n">' + (n + 1) + '</td>' : '') + r.map(function (c, i) { var num = typeof c === 'number'; return '<td' + (num ? ' class="n"' : '') + '>' + esc(num && c > 0 && p.head[i] === 'GD' ? '+' + c : c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    if (p.head && p.head.length === 7) body = body.replace('<thead><tr>', '<thead><tr><th class="n">#</th>');
    return '<article class="lls-card"><h3>' + esc(p.title) + '</h3><p class="lls-asof">As of ' + esc(p.asof) + '</p>' + body + (p.note ? '<p class="lls-note">' + esc(p.note) + '</p>' : '') + '<p class="lls-src">Source: ' + esc(p.src) + ' This is a dated snapshot, not an official table.</p></article>';
  }).join('');
  host.appendChild(sec);
})();
