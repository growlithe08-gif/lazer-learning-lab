/* T8df: mounts the All-Time Record Holders & Milestone Ledger on each Wing 06 championship page. Data: sports-record-ledgers-data.js */
(function () {
  'use strict';
  var D = window.LLL_RECORD_LEDGERS; if (!D) return;
  var page = (document.documentElement.getAttribute('data-lab-page') || location.pathname.split('/').pop() || '').toLowerCase();
  var P = D.pages[page]; if (!P || document.getElementById('record-ledger')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var host = document.querySelector('main .lllx-wrap') || document.querySelector('main') || document.body;
  var sec = document.createElement('section'); sec.id = 'record-ledger'; sec.className = 'sport-ledger'; sec.setAttribute('aria-labelledby', 'record-ledger-h');
  sec.innerHTML = '<h2 id="record-ledger-h">All-Time Record Holders &amp; Milestone Ledger · ' + esc(P.name) + '</h2><p class="sport-note">' + esc(D.stamp) + '</p>' +
    '<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Record</th><th>Holder</th><th>Figure</th><th>As of</th><th>Source</th></tr></thead><tbody>' +
    P.rows.map(function (r) { var u = D.sources[r[4]] || ''; return '<tr><td>' + esc(r[0]) + '</td><td><strong>' + esc(r[1]) + '</strong></td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td>' + (/^https?:/.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Source ↗</a>' : esc(u === 'athlete-directory.js' ? 'Lab database' : '')) + '</td></tr>'; }).join('') + '</tbody></table></div>';
  host.appendChild(sec);
})();
