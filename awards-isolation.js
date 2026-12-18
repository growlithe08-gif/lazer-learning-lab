/* Awards hub — strict topic isolation: one tab per topic, duplicate notice merged, card grid paged. */
(function () {
  'use strict';
  if (document.documentElement.getAttribute('data-lab-page') !== 'awards.html') return;
  function run() {
    var main = document.querySelector('main') || document.body, hero = document.getElementById('main-content');
    if (!hero || document.getElementById('lll-aw-tabs')) return;
    var secs = Array.prototype.slice.call(document.querySelectorAll('section'));
    function byHead(re) { return secs.filter(function (s) { var h = s.querySelector('h2'); return h && re.test(h.textContent) && !s.closest('section ~ section section'); })[0]; }
    function find(sel) { return document.querySelector(sel); }

    var rel = find('.lll-release-card'); if (rel) rel.classList.add('lll-at-gone');   /* duplicate of the disclaimer + What's New */
    var finder = secs.filter(function (s) { return s.querySelector('#awards-tabs'); })[0];
    var finderIntro = byHead(/Awards from around the world/i);
    if (finderIntro) finderIntro.classList.add('lll-at-gone');   /* repeats the hero lede */
    var gap = secs.filter(function (s) { return s.className.indexOf('hazard') > -1; })[0];
    document.querySelectorAll('.hazard').forEach(function (h) { h.classList.add('lll-at-gone'); });
    var P = [
      { k: 'find', t: 'Find an award', n: [finder] },
      { k: 'categories', t: 'Categories', n: [find('#high43-category-register')] },
      { k: 'desk', t: 'Research desk', n: [find('#awards-research-desk')] },
      { k: 'years', t: 'Year by year', n: [find('#awy-workbench')] },
      { k: 'nobel', t: 'Nobel hall', n: [find('#nobel-hall')] },
      { k: 'audit', t: 'Coverage & sources', n: [byHead(/How complete is each awards archive/i), byHead(/Trace an award to its source/i)] }
    ];
    var missingSel = []; var EXP = { find: 1, categories: 1, desk: 1, years: 1, nobel: 1, audit: 2 };
    P.forEach(function (p) { if (p.n.filter(Boolean).length < (EXP[p.k] || 1)) missingSel.push(p.k); p.n = p.n.filter(Boolean); p.n.forEach(function (e) { e.setAttribute('data-aw-panel', p.k); e.classList.add('lll-at-panel'); }); });
    P = P.filter(function (p) { return p.n.length; });

    var nav = document.createElement('nav'); nav.id = 'lll-aw-tabs'; nav.className = 'lll-room-tabs'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Awards topics');
    nav.innerHTML = P.map(function (p) { return '<button type="button" role="tab" data-aw="' + p.k + '" aria-selected="false">' + p.t + '</button>'; }).join('') + '<a class="lll-room-tabs-more" href="awards-gap-ledger.html">Gap ledger ↗</a>';
    hero.parentNode.insertBefore(nav, hero.nextSibling);

    function show(k, push) {
      P.forEach(function (p) { p.n.forEach(function (e) { e.classList.toggle('lll-at-off', p.k !== k); }); });
      nav.querySelectorAll('button').forEach(function (b) { var on = b.getAttribute('data-aw') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      document.documentElement.setAttribute('data-aw-tab', k);
      var map = {}; P.forEach(function (p) { map[p.k] = p.n; }); if (window.lllTabsA11y) window.lllTabsA11y(nav, k, map);
      try { if (push) history.replaceState(null, '', location.pathname + '?tab=' + k + location.hash); } catch (e) {}
    }
    nav.addEventListener('click', function (e) { var b = e.target.closest('button[data-aw]'); if (b) show(b.getAttribute('data-aw'), true); });
    nav.addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var bs = Array.prototype.slice.call(nav.querySelectorAll('button')), i = bs.indexOf(document.activeElement); if (i < 0) return; var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); e.preventDefault(); });
    var start = 'find', m = /[?&]tab=(\w+)/.exec(location.search);
    if (m && P.some(function (p) { return p.k === m[1]; })) start = m[1];
    else if (location.hash.length > 1) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); var pn = t && t.closest('[data-aw-panel]'); if (pn) start = pn.getAttribute('data-aw-panel'); }
    show(start, false);
    if (window.lllTabsReport) window.lllTabsReport('awards.html', P.length, missingSel);
    function openUp(t) { for (var d = t && t.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true; }
    if (location.hash.length > 1) { var ht = document.getElementById(decodeURIComponent(location.hash.slice(1))); openUp(ht); if (ht) setTimeout(function () { ht.scrollIntoView(); }, 250); }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      var t = document.getElementById(a.getAttribute('href').slice(1)); var pn = t && t.closest('[data-aw-panel]');
      if (pn && pn.classList.contains('lll-at-off')) { e.preventDefault(); show(pn.getAttribute('data-aw-panel'), true); openUp(t); t.scrollIntoView({ behavior: 'smooth' }); if (window.lllFocus) window.lllFocus(t); }
    });

    /* page the 64-programme grid (re-rendered on every tab/group change) */
    var panel = document.getElementById('awards-panel');
    if (panel && window.lllPager) {
      var busy = false;
      var page = function () { if (busy) return; busy = true; var g = panel.querySelector('.award-grid'); if (g && !g.getAttribute('data-paged') && g.children.length > 24) { g.setAttribute('data-paged', '1'); window.lllPager(g, 24); } busy = false; };
      new MutationObserver(function () { setTimeout(page, 0); }).observe(panel, { childList: true, subtree: true });
      page();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 150); }); else setTimeout(run, 150);
})();
