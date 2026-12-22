/* T8cg: every winner / recipient name in an awards table opens the Awards recipient profile card (awards-search.js).
   Cells under a Winner / Recipient / Laureate column are wrapped in <button class="aws-name-btn" data-aws-name>. */
(function () {
  'use strict';
  var COL = /^(winners?|recipients?|laureates?|awardees?|honou?rees?|champions?|winner\(s\)|recipient\(s\))$/i;
  var SKIP = /^(—|–|-|n\/a|none|no score in source|no award|not awarded|vacant|tbd|unknown|\d+)$/i;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function scan(root) {
    [].forEach.call((root || document).querySelectorAll('table'), function (t) {
      if (t.closest('.aws-card')) return;
      var th = t.querySelectorAll('thead th'); if (!th.length) th = t.querySelectorAll('tr:first-child th');
      var idx = -1; [].forEach.call(th, function (h, i) { if (idx < 0 && COL.test(h.textContent.trim())) idx = i; });
      if (idx < 0) return;
      [].forEach.call(t.querySelectorAll('tbody tr'), function (tr) {
        var cell = tr.children[idx]; if (!cell || cell.dataset.lllWl) return; cell.dataset.lllWl = '1';
        if (cell.querySelector('a,button')) return;
        var txt = cell.textContent.trim().replace(/\s+/g, ' '); if (!txt || txt.length > 70 || SKIP.test(txt) || cell.children.length) return;
        cell.innerHTML = '<button type="button" class="aws-name-btn" data-aws-name="' + esc(txt) + '" title="Open ' + esc(txt) + '’s profile card">' + esc(txt) + '</button>';
      });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.aws-name-btn'); if (!b) return;
    e.preventDefault(); if (window.LLL_AWARDS_SEARCH) window.LLL_AWARDS_SEARCH.open(b.dataset.awsName);
  });
  var t = 0; function later() { clearTimeout(t); t = setTimeout(function () { scan(); }, 120); }
  function start() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
