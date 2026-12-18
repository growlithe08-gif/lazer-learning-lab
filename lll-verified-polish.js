/* Edition / ledger pages (.verified-grid): Observatory surfaces, 24-per-page paging, no duplicate legacy header or partial name chips. */
(function () {
  'use strict';
  function pager(grid, STEP) {
    var limit = STEP, bar = document.createElement('div'); bar.className = 'lll-pager'; bar.setAttribute('aria-live', 'polite');
    var host = grid.tagName === 'TBODY' ? (grid.closest('table') || grid) : grid;
    host.parentNode.insertBefore(bar, host.nextSibling);
    var busy = false;
    function apply() {
      var cards = Array.prototype.slice.call(grid.children).filter(function (c) { return c.nodeType === 1; });
      cards.forEach(function (c, i) { c.classList.toggle('lll-page-off', i >= limit); });
      var shown = Math.min(limit, cards.length);
      if (cards.length <= STEP) { bar.innerHTML = ''; bar.hidden = true; return; }
      bar.hidden = false;
      bar.innerHTML = '<span>Showing ' + shown + ' of ' + cards.length + '</span>' +
        (shown < cards.length ? '<button type="button" data-more>Show ' + Math.min(STEP, cards.length - shown) + ' more</button><button type="button" data-all>Show all ' + cards.length + '</button>' : '<button type="button" data-top>Back to first ' + STEP + '</button>');
    }
    bar.addEventListener('click', function (e) {
      if (e.target.closest('[data-more]')) limit += STEP;
      else if (e.target.closest('[data-all]')) limit = 1e9;
      else if (e.target.closest('[data-top]')) { limit = STEP; grid.scrollIntoView({ block: 'start' }); }
      else return;
      apply();
    });
    new MutationObserver(function () { if (busy) return; busy = true; limit = STEP; apply(); busy = false; }).observe(grid, { childList: true });
    apply();
    /* a hash that points at a card beyond the page limit reveals everything */
    if (location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)))) { limit = 1e9; apply(); }
  }
  window.lllPager = pager;
  function run() { var grid = document.querySelector('.verified-grid'); if (!grid) return; document.body.classList.add('lll-verified'); pager(grid, 24); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 120); }); else setTimeout(run, 120);
})();
