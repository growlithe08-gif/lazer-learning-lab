/* T8cg: country names in results tables and ranking lists link to the country dossier (research-log.html?c=<code>). */
(function () {
  'use strict';
  var C = window.LLL_COUNTRY_CODES || {}; if (!Object.keys(C).length) return;
  var roots = document.querySelectorAll('[data-country-links],#competition-body'); if (!roots.length) return;
  function code(t) { t = t.replace(/\s*\(incl\. [^)]*\)/i, '').replace(/\*+$/, '').trim(); return C[t] || ''; }
  function scan(r) {
    [].forEach.call(r.querySelectorAll('td,th,li>span,li>b,li>strong:first-child,a.x'), function (el) {
      if (el.dataset.lllCl || el.children.length || el.closest('a,button')) return; el.dataset.lllCl = '1';
      var t = el.textContent.trim(), cc = code(t); if (!cc) return;
      el.innerHTML = '<a class="lll-country-link" href="research-log.html?c=' + cc + '" title="Open the ' + t.replace(/"/g, '') + ' country dossier">' + el.innerHTML + '</a>';
    });
  }
  roots.forEach(function (r) { scan(r); var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { scan(r); }, 100); }).observe(r, { childList: true, subtree: true }); });
})();
