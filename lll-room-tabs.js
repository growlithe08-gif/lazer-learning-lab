/* Wings 01–02 rooms: strict topic isolation via room tabs, duplicate intros removed, long grids paged. Per-page config. */
(function () {
  'use strict';
  var page = document.documentElement.getAttribute('data-lab-page');
  var H = function (re) { return { h: re }; };
  var CFG = {
    'time-machine.html': { tabs: [
      ['timeline', 'Timeline', ['.archive-hero', '#timeline-detail', '.tm-source', '#timeline-figures', '#timeline-buttons', H(/Chronicle Corridor — 33/i), H(/Beyond one timeline/i)]],
      ['doors', 'Eight doors through time', ['#time-portals']],
      ['newton', 'Newton’s orchard', ['#newton-orchard', '#newton-gravity-lab']],
      ['empires', 'Empires &amp; Conquerors', ['#empires-explorer']]
    ] },
    'architecture.html': { gone: ['.lll-niche-intro'] },
    'lost-worlds.html': { gone: ['.lll-lost-intro'] },
    'map.html': { pager: ['#map-country-list', 24] },
    'countries.html': { pager: ['#countries-grid', 24] },
    'gallery.html': { pager: ['#archive-grid', 24] },
    'animals.html': { pager: ['#animals-grid', 24] },
    'musicals.html': { pager: ['#musicals-grid', 24] },
    'nobel-peace-history.html': { pager: ['#matches', 24] },
    'awards-active-categories.html': { pager: ['#aac-root', 24] },
    'awards-owner-64.html': { pager: ['#winners', 24] },
    'makers.html': { months: 'section.archive-month' },
    'moments.html': { months: 'section.archive-month' },
    'in-memoriam.html': { pager: ['#memorial-gallery', 24] },
    'quotes.html': { pager: ['#quotes-grid', 24] },
    'library.html': { pager: ['#archive-grid', 24] },
    /* T25: dictionary.js pages its own list (120 at a time) */
    'makers-and-moments-2026.html': { pager: ['#weeks', 24] },
    'awards-coverage-desk.html': { pager: ['#category-grid', 24] },
    'awards-booker-ledger.html': { pager: ['#booker-rows', 24] },
    'awards-pritzker-chronicle.html': { pager: ['#prize-rows', 24] },
    'fossils.html': { pager: ['#fossils-grid', 24] }
  };
  var LEGACY = {};
  ['latin-grammy-2026-categories.html','awards-30-master.html','awards-gap-ledger.html','awards-coverage-desk.html','awards-booker-ledger.html','awards-eight-rooms.html','awards-international-booker-chronicle.html','awards-pritzker-chronicle.html','economic-ideas.html','interdisciplinary-lab.html','nobel-peace-history.html','culture-culinary.html','expedition-route-studio.html','global-breadth.html','global-journeys.html','field-notes-challenge.html','milky-way.html','observatory.html','chronicle-corridor.html','in-memoriam.html','makers-and-moments-2026.html','makers-and-moments-week.html','discovery-crossroads.html','dictionary.html'].forEach(function (p) { LEGACY[p] = 1; });
  var cfg = CFG[page] || (LEGACY[page] ? {} : null); if (!cfg) return;
  function q(s) { return document.querySelector(s); }
  function resolve(x) {
    if (typeof x === 'string') return q(x);
    return Array.prototype.slice.call(document.querySelectorAll('section,div.wrap,div')).filter(function (s) { var h = s.querySelector('h1,h2,h3'); return h && x.h.test(h.textContent) && s.getBoundingClientRect; })[0];
  }
  function run() {
    (cfg.gone || []).forEach(function (s) { document.querySelectorAll(s).forEach(function (e) { e.classList.add('lll-at-gone'); }); });
    if (LEGACY[page]) document.querySelectorAll('body > header:not([class*="museum27"])').forEach(function (e) { if (!e.querySelector('h1')) e.classList.add('lll-at-gone'); });   /* old header bar linked out to unrelated wings */
    if (cfg.pager && window.lllPager) {
      var g = q(cfg.pager[0]);
      if (g) {
        var go = function () { if (g.children.length > cfg.pager[1] && !g.getAttribute('data-paged')) { g.setAttribute('data-paged', '1'); window.lllPager(g, cfg.pager[1]); } };
        go(); new MutationObserver(go).observe(g, { childList: true });
      }
    }
    if (cfg.months && !cfg.tabs) {
      var secs = Array.prototype.slice.call(document.querySelectorAll(cfg.months));
      if (secs.length > 1) {
        var cur = 'month-' + ('0' + (new Date().getMonth() + 1)).slice(-2);
        cfg.tabs = secs.map(function (s) { var h = s.querySelector('h2,h3'); var lab = h ? h.textContent.trim() : s.id; return [s.id, lab.replace(/\s*\(\d+\)\s*$/, '') + ' <small>' + ((lab.match(/\((\d+)\)/) || [])[1] || '') + '</small>', ['#' + s.id]]; });
        cfg.defaultTab = document.getElementById(cur) ? cur : secs[0].id;
      }
    }
    if (!cfg.tabs || document.getElementById('lll-rt-tabs')) return;
    var missingSel = [];
    var P = cfg.tabs.map(function (t) { return { k: t[0], t: t[1], n: t[2].map(function (x) { var n = resolve(x); if (!n) missingSel.push(t[0] + ':' + (typeof x === 'string' ? x : String(x.h))); return n; }).filter(Boolean) }; }).filter(function (p) { return p.n.length; });
    if (P.length < 2) { if (window.lllTabsReport) window.lllTabsReport(page, P.length, missingSel.length ? missingSel : ['no-panels']); return; }
    P.forEach(function (p) { p.n.forEach(function (e) { e.setAttribute('data-rt-panel', p.k); e.classList.add('lll-at-panel'); }); });
    var nav = document.createElement('nav'); nav.id = 'lll-rt-tabs'; nav.className = 'lll-room-tabs'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'In this room');
    nav.innerHTML = P.map(function (p) { return '<button type="button" role="tab" data-rt="' + p.k + '" aria-selected="false">' + p.t + '</button>'; }).join('');
    var anchor = q('.institute-foyer') || q('#lll-room-description') || q('.lll-wayrow');
    anchor.parentNode.insertBefore(nav, anchor.nextSibling);
    function show(k, push) {
      P.forEach(function (p) { p.n.forEach(function (e) { e.classList.toggle('lll-at-off', p.k !== k); }); });
      nav.querySelectorAll('button').forEach(function (b) { var on = b.getAttribute('data-rt') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      var map = {}; P.forEach(function (p) { map[p.k] = p.n; }); if (window.lllTabsA11y) window.lllTabsA11y(nav, k, map);
      try { if (push) history.replaceState(null, '', location.pathname + '?tab=' + k + location.hash); } catch (e) {}
    }
    nav.addEventListener('click', function (e) { var b = e.target.closest('button[data-rt]'); if (b) show(b.getAttribute('data-rt'), true); });
    nav.addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var bs = Array.prototype.slice.call(nav.querySelectorAll('button')), i = bs.indexOf(document.activeElement); if (i < 0) return; var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); e.preventDefault(); });
    var start = cfg.defaultTab && P.some(function (p) { return p.k === cfg.defaultTab; }) ? cfg.defaultTab : P[0].k, m = /[?&]tab=(\w+)/.exec(location.search);
    if (m && P.some(function (p) { return p.k === m[1]; })) start = m[1];
    else if (location.hash.length > 1) { var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); var pn = t && t.closest('[data-rt-panel]'); if (pn) start = pn.getAttribute('data-rt-panel'); }
    show(start, false);
    if (window.lllTabsReport) window.lllTabsReport(page, P.length, missingSel);
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      var t = document.getElementById(a.getAttribute('href').slice(1)); var pn = t && t.closest('[data-rt-panel]');
      if (pn && pn.classList.contains('lll-at-off')) { e.preventDefault(); show(pn.getAttribute('data-rt-panel'), true); t.scrollIntoView({ behavior: 'smooth' }); if (window.lllFocus) window.lllFocus(t); }
    });
    if (location.hash.length > 1) { var ht = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (ht) setTimeout(function () { ht.scrollIntoView(); }, 250); }
  }
  /* sections built by other scripts (month archives) may not exist yet: retry for a few seconds */
  function start(n) { if (cfg.months && !document.querySelector(cfg.months) && n < 20) return setTimeout(function () { start(n + 1); }, 250); run(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(function () { start(0); }, 200); }); else setTimeout(function () { start(0); }, 200);
})();
