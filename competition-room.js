/* Wing 06 · Competition rooms (one championship per room), 22 Dec 2026.
   Each page sets <main data-comp="<id>"> and loads comp/<id>.js (scripts/build_competitions.py) before this file.
   Renders the room's facts, its finals ledger (the site's table filter adds a search box), and the article's tally tables. No row is added here. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var COLS = [
    ['season', 'Season'], ['winner', 'Champion'], ['wc', 'Country'], ['score', 'Result'], ['runner', 'Runner-up'], ['rc', 'Country'],
    ['third', 'Third place'], ['venue', 'Venue'], ['coach', 'Winning coach'], ['rcoach', 'Runner-up coach'], ['mvp', 'Finals MVP'],
    ['team', 'Team'], ['dist', 'Distance'], ['time', 'Time'], ['margin', 'Margin'], ['stages', 'Stage wins'], ['note', 'Note']];
  var NUM = { score: 1, dist: 1, time: 1, margin: 1, stages: 1 };

  function ledgerTable(rows, id) {
    var cols = COLS.filter(function (c) { return rows.some(function (r) { return r[c[0]]; }); });
    var hasEra = rows.some(function (r) { return r.era; });
    var era = null, body = '';
    rows.forEach(function (r) {
      if (hasEra && r.era && r.era !== era) {
        era = r.era;
        body += '<tr class="cr-era"><th scope="rowgroup" colspan="' + cols.length + '">' + esc(r.era) + '</th></tr>';
      }
      body += '<tr data-q="' + esc(Object.keys(r).map(function (k) { return r[k]; }).join(' ').toLowerCase()) + '">' + cols.map(function (c, i) {
        var v = r[c[0]] || '';
        if (c[0] === 'winner' && !v) v = r.note ? '' : '—';
        var cell = c[0] === 'winner' ? '<b>' + esc(v) + '</b>' : esc(v).replace(/ \/ /g, '<br>');
        return (i === 0 ? '<th scope="row">' : '<td' + (NUM[c[0]] ? ' class="num"' : '') + '>') + cell + (i === 0 ? '</th>' : '</td>');
      }).join('') + '</tr>';
    });
    return '<div class="ar-table-wrap cr-scroll"><table class="ar-table" id="' + id + '"><thead><tr>' +
      cols.map(function (c) { return '<th scope="col">' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function tally(t) {
    return '<details class="ar-acc"><summary>' + esc(t.title) + ' <small>(' + t.rows.length + ' rows)</small></summary><div class="ar-acc-body"><div class="ar-table-wrap"><table class="ar-table"><thead><tr>' +
      t.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i === 0 ? '<th scope="row">' + esc(c) + '</th>' : '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div></div></details>';
  }

  function render(C) {
    $('#cr-facts').innerHTML = C.facts.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('');
    $('#cr-read').textContent = C.read;
    var groups = C.ledgers || [[C.title, C.ledger]];
    $('#cr-ledger').innerHTML = groups.map(function (g, i) {
      return (groups.length > 1 ? '<h3>' + esc(g[0]) + ' <small>(' + g[1].length + ' editions)</small></h3>' : '') + ledgerTable(g[1], 'cr-led-' + i);
    }).join('') + (C.note ? '<p class="ar-sub">' + esc(C.note) + '</p>' : '');
    $('#cr-tables').innerHTML = C.tables.map(tally).join('');
    $('#cr-src').innerHTML = C.src.map(function (s) { return '<a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + '</a>'; }).join(', ');
  }

  function boot() {
    var main = document.querySelector('[data-comp]');
    if (!main) return;
    var C = (window.LLL_COMP || {})[main.getAttribute('data-comp')];
    if (C) render(C);
    else $('#cr-ledger').innerHTML = '<p class="ar-empty">The ledger file for this room did not load. Reload the page to try again.</p>';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
