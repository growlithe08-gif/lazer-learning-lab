/* T8dg: mounts the Champions Ledger (every year, champion and runner-up) on each Wing 06 championship page. Data: sports-champions-ledger-data.js */
(function () {
  'use strict';
  var D = window.LLL_CHAMPIONS_LEDGER; if (!D) return;
  var page = (document.documentElement.getAttribute('data-lab-page') || location.pathname.split('/').pop() || '').toLowerCase();
  var P = D.pages[page]; if (!P || document.getElementById('champions-ledger')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var host = document.querySelector('main .lllx-wrap') || document.querySelector('main') || document.body;
  var sec = document.createElement('section'); sec.id = 'champions-ledger'; sec.className = 'sport-ledger champ-ledger'; sec.setAttribute('aria-labelledby', 'champions-ledger-h');
  var html = '<h2 id="champions-ledger-h">Champions Ledger · ' + esc(P.name) + '</h2><p class="sport-note">' + esc(D.stamp) + '</p>';
  P.tables.forEach(function (t, ti) {
    var N = 12;
    html += '<div class="champ-block" data-t="' + ti + '"><div class="champ-head"><h3>' + esc(t.title) + '</h3>' +
      '<label class="champ-find"><span class="sr-only">Filter ' + esc(t.title) + '</span><input type="search" placeholder="Filter year, team or name" autocomplete="off"></label></div>' +
      (t.note ? '<p class="sport-note">' + esc(t.note) + '</p>' : '') +
      '<div class="sport-table-wrap"><table class="sport-table champ-table"><thead><tr>' + t.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.rows.map(function (r, i) { return '<tr' + (i >= N ? ' data-more="1" hidden' : '') + '>' + r.map(function (c, j) { var v = String(c == null ? '' : c); return '<' + (j === 0 ? 'th scope="row"' : 'td') + (v === 'Not on the ledger' ? ' class="champ-ns"' : '') + '>' + (j === 1 ? '<strong>' + esc(v) + '</strong>' : esc(v)) + '</' + (j === 0 ? 'th' : 'td') + '>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="champ-foot"><button type="button" class="champ-toggle" aria-expanded="false">Show all ' + t.rows.length + ' rows</button> <span class="champ-count"></span> · As of ' + esc(t.asOf) + ' · ' +
      (/^https?:/.test(t.url) ? '<a href="' + esc(t.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.src) + ' ↗</a>' : esc(t.src)) + '</p></div>';
  });
  sec.innerHTML = html;
  var rl = document.getElementById('record-ledger');
  if (rl && rl.parentNode) rl.parentNode.insertBefore(sec, rl); else host.appendChild(sec);
  Array.prototype.forEach.call(sec.querySelectorAll('.champ-block'), function (b) {
    var tb = b.querySelector('tbody'), btn = b.querySelector('.champ-toggle'), inp = b.querySelector('input'), cnt = b.querySelector('.champ-count');
    var trs = Array.prototype.slice.call(tb.rows), open = false;
    function apply() {
      var q = inp.value.trim().toLowerCase(), n = 0;
      trs.forEach(function (tr, i) {
        var hit = !q || tr.textContent.toLowerCase().indexOf(q) > -1;
        var show = q ? hit : (open || i < 12);
        tr.hidden = !show; if (show) n++;
      });
      btn.hidden = !!q || trs.length <= 12; cnt.textContent = q ? n + ' of ' + trs.length + ' rows match' : '';
      btn.textContent = open ? 'Show latest 12 only' : 'Show all ' + trs.length + ' rows'; btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { open = !open; apply(); });
    inp.addEventListener('input', apply); apply();
  });
})();
