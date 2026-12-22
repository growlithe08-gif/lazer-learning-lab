/* Wing 06 · UFC Championship Room (ufc.html), 23 Dec 2026. Data: ufc/ufc-data.js (scripts/build_ufc.py), loaded after the page. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function render(U) {
    $('#uf-read').textContent = U.read;
    var reigns = U.divs.reduce(function (a, d) { return a + d.rows.filter(function (r) { return r.no; }).length; }, 0);
    $('#uf-facts').innerHTML = [['Current men\'s champions', U.current.Men.length], ['Current women\'s champions', U.current.Women.length], ['Title lineages', U.divs.length], ['Title reigns recorded', reigns]]
      .map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('');
    $('#uf-current').innerHTML = ['Men', 'Women'].map(function (g) {
      return '<h3>' + (g === 'Men' ? 'Men\'s divisions' : 'Women\'s divisions') + '</h3><div class="ar-table-wrap"><table class="ar-table"><thead><tr><th scope="col">Division</th><th scope="col">Champion</th><th scope="col">Nationality</th><th scope="col">Since</th><th scope="col">Defences</th></tr></thead><tbody>' +
        U.current[g].map(function (c) { return '<tr><td>' + esc(c.div) + '</td><td><b>' + esc(c.champ) + '</b></td><td>' + esc(c.nat) + '</td><td class="num">' + esc(c.since) + '</td><td class="num">' + esc(c.def) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }).join('');
    $('#uf-lineage').innerHTML = U.divs.map(function (d) {
      var n = d.rows.filter(function (r) { return r.no; }).length;
      return '<details class="ar-acc"><summary>' + esc(d.name) + (d.weight ? ' · ' + esc(d.weight) : '') + ' · ' + n + ' reigns <small>(' + esc(d.group) + ')</small></summary><div class="ar-acc-body"><div class="ar-table-wrap"><table class="ar-table"><thead><tr><th scope="col">No.</th><th scope="col">Champion</th><th scope="col">Won at</th><th scope="col">Date</th><th scope="col">Reign</th><th scope="col">Defences</th></tr></thead><tbody>' +
        d.rows.map(function (r) {
          if (r.note) return '<tr class="note"><td colspan="6">' + esc(r.note) + '</td></tr>';
          return '<tr><td class="num">' + esc(r.no === '—' ? 'Interim' : r.no) + '</td><td><b>' + esc(r.name) + '</b>' + (r.how ? '<br><small>' + esc(r.how) + '</small>' : '') + (r.nat ? '<br><small>' + esc(r.nat) + '</small>' : '') + '</td><td>' + esc(r.event) + '</td><td class="num">' + esc(r.date) + '</td><td class="num">' + esc(r.reign) + '</td><td><small>' + esc(r.def) + '</small></td></tr>';
        }).join('') + '</tbody></table></div></div></details>';
    }).join('');
    $('#uf-fighters').innerHTML = U.fighters.map(function (f) {
      var r = f.rec, row = function (k, lab) { return r[k] ? '<tr><td>' + lab + '</td><td class="num">' + r[k][0] + '</td><td class="num">' + r[k][1] + '</td></tr>' : ''; };
      return '<article class="ar-card" style="cursor:default"><h3>' + esc(f.n) + '</h3><div class="ar-rec"><span><b>' + (r.wins || 0) + '</b><small>wins</small></span><span><b>' + (r.losses || 0) + '</b><small>losses</small></span><span><b>' + (r.draws || 0) + '</b><small>draws</small></span>' + (r['no contests'] ? '<span><b>' + r['no contests'] + '</b><small>no contest</small></span>' : '') + '</div>' +
        '<table class="ar-table"><thead><tr><th scope="col">Method</th><th scope="col">Wins</th><th scope="col">Losses</th></tr></thead><tbody>' + row('knockout', 'Knockout') + row('submission', 'Submission') + row('decision', 'Decision') + '</tbody></table>' +
        '<h4 style="margin:.8rem 0 .3rem;color:#f6e7c3">UFC title reigns</h4>' + (f.reigns.length ? '<ul>' + f.reigns.map(function (x) { return '<li>' + esc(x.div) + ': won ' + esc(x.date) + ' at ' + esc(x.event.split(' · ')[0]) + (x.how ? ' (' + esc(x.how) + ')' : '') + ', reign ' + esc(x.reign) + '</li>'; }).join('') + '</ul>' : '<p>No undisputed UFC title reign.</p>') +
        '<details class="ar-acc"><summary>Profile</summary><div class="ar-acc-body"><dl class="ar-dl">' + f.facts.map(function (x) { return '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl></div></details>' +
        '<p class="ar-src">Professional MMA record from <a href="' + esc(f.src) + '" target="_blank" rel="noopener noreferrer">Wikipedia</a>, read ' + esc(U.read) + '.</p></article>';
    }).join('');
  }
  function start() {
    if (window.LLL_UFC) return render(window.LLL_UFC);
    var s = document.createElement('script'); s.src = 'ufc/ufc-data.js'; s.async = true;
    s.onload = function () { render(window.LLL_UFC); };
    s.onerror = function () { var c = $('#uf-current'); if (c) c.textContent = 'The championship data did not load. Reload the page to try again.'; };
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
