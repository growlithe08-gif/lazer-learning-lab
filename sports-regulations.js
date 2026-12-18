/* T8di: mounts "Official Regulations & Sporting Rules" on each Wing 06 championship page. Data: sports-regulations-data.js */
(function () {
  'use strict';
  var D = window.LLL_REGS; if (!D) return;
  var page = (document.documentElement.getAttribute('data-lab-page') || location.pathname.split('/').pop() || '').toLowerCase();
  var P = D.pages[page]; if (!P || document.getElementById('regulations')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var sec = document.createElement('section'); sec.id = 'regulations'; sec.className = 'sport-ledger reg-section'; sec.setAttribute('aria-labelledby', 'regulations-h');
  sec.innerHTML = '<h2 id="regulations-h">Official Regulations &amp; Sporting Rules · ' + esc(P.name) + '</h2><p class="sport-note">' + esc(D.stamp) + ' <a href="glossary.html">Cross-Sport Glossary</a> · ask Beam “What is ' + esc(P.items[0].t.toLowerCase()) + '?”</p>' +
    '<label class="champ-find reg-find"><span class="sr-only">Search the rules</span><input type="search" placeholder="Search these rules" autocomplete="off"></label>' +
    '<div class="reg-list">' + P.items.map(function (it, i) { return '<details class="reg-item" id="rule-' + i + '"' + (i < 2 ? ' open' : '') + '><summary><b>' + esc(it.t) + '</b> <span class="reg-by">' + esc(it.by) + '</span></summary><p>' + esc(it.b) + '</p></details>'; }).join('') + '</div><p class="champ-count reg-count" aria-live="polite"></p>';
  var anchor = document.getElementById('champions-ledger') || document.getElementById('record-ledger');
  var host = document.querySelector('main .lllx-wrap') || document.querySelector('main') || document.body;
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor); else host.appendChild(sec);
  var inp = sec.querySelector('input'), items = Array.prototype.slice.call(sec.querySelectorAll('.reg-item')), cnt = sec.querySelector('.reg-count');
  inp.addEventListener('input', function () {
    var q = inp.value.trim().toLowerCase(), n = 0;
    items.forEach(function (d) { var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1; d.hidden = !hit; if (hit) { n++; if (q) d.open = true; } });
    cnt.textContent = q ? n + ' of ' + items.length + ' rules match' : '';
  });
})();
