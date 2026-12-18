/* Championship room glue. A room is locked to one championship (body[data-sports-room]):
   the engine in script.js renders only that championship's tab, and league rooms add their own champions-by-season table. */
(function () {
  'use strict';
  var room = document.body && document.body.dataset.sportsRoom; if (!room) return;
  var DOM = { 'premier-league': ['premierLeague', 'pl'], 'la-liga': ['laLiga', 'laliga'], bundesliga: ['bundesliga', 'bundesliga'], seriea: ['serieA', 'seriea'], ligue1: ['ligue1', 'ligue1'] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function leagueTable() {
    var d = DOM[room], L = window.LLL_DOMESTIC_LEAGUES; if (!d || !L || !L.leagues[d[0]]) return;
    var body = document.getElementById('sport-body'); if (!body || body.querySelector('.sr-league-table')) return;
    var lg = L.leagues[d[0]], rows = lg.rows.slice().sort(function (a, b) { return b.year - a.year; });
    var box = document.createElement('section'); box.className = 'sr-league-table'; box.setAttribute('aria-label', lg.name + ' champions by season');
    box.innerHTML = '<h3>' + esc(lg.name) + ' champions by season</h3><p class="sr-note">' + esc(lg.note || '') + ' Source: <a href="' + esc(lg.source) + '" target="_blank" rel="noopener noreferrer">' + esc(lg.source.replace(/^https?:\/\//, '').split('/')[0]) + ' ↗</a></p><div class="table-wrap"><table><thead><tr><th>Season</th><th>Champion</th></tr></thead><tbody>' +
      rows.map(function (r) { var n = r.champion, ok = window.LLL_TEAM_PROFILE && window.LLL_TEAM_PROFILE.resolve(d[1], n);
        return '<tr><td>' + esc(r.season) + '</td><td>' + (ok ? '<button type="button" class="ally-chip ltp-link" data-open-team="' + esc(n) + '" data-lll-league="' + d[1] + '">' + esc(n) + '</button>' : esc(n)) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    body.insertBefore(box, body.firstChild);
  }
  function go() { leagueTable(); }
  new MutationObserver(go).observe(document.getElementById('sports-panel') || document.body, { childList: true, subtree: false });
  document.addEventListener('DOMContentLoaded', go); setTimeout(go, 300);
})();
