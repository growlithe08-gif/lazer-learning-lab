/* T18 presentation layer (Week of 16 December 2026). Presentation only: it never changes text.
   1. Marks pages that carry the exhibit band, so the wayfinding trail says where you are once.
   2. Quietens kicker labels that only repeat the wing name above a heading.
   3. Flattens a framed panel when it holds framed cards, so every exhibit has one level of framing. */
(function () {
  'use strict';
  var root = document.documentElement;
  /* T25: every room also gets the toy-diorama body layer */
  if (!document.getElementById('lx-body-js')) { var bj = document.createElement('script'); bj.id = 'lx-body-js'; bj.src = 'lll-diorama-body.js'; bj.defer = true; document.head.appendChild(bj); }
  var SKIP = /stage|scene|map|viewer|dome|globe|band|modal|dialog|hud|console|canvas|sky|diorama|vortex|terminal|board|player|lx-|cast-|lab-assist|museum27|site-head|footer/i;
  function cls(el) { return typeof el.className === 'string' ? el.className : (el.getAttribute('class') || ''); }
  function framed(el, s) {
    s = s || getComputedStyle(el);
    if (s.borderTopStyle === 'none' || parseFloat(s.borderTopWidth) < 1) return false;
    if (parseFloat(s.borderTopLeftRadius) < 6) return false;
    var m = s.borderTopColor.match(/[\d.]+/g); return !(m && m[3] !== undefined && +m[3] < 0.12);
  }
  function band() {
    if (document.querySelector('.lx-band')) root.classList.add('t18-has-band');
  }
  function quietLabels() {
    var main = document.querySelector('main') || document.body;
    var list = main.querySelectorAll('.eyebrow,.kicker,[class*="eyebrow"],[class*="kicker"]');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.closest('.lx-band,header,nav,[role="dialog"],.cast-modal,table')) continue;
      var next = el.nextElementSibling;
      while (next && getComputedStyle(next).display === 'none') next = next.nextElementSibling;
      if (!next || !/^H[1-3]$/.test(next.tagName)) continue;
      var t = (el.textContent || '').trim();
      if (t.length < 60 && /\bWING\b/i.test(t) && el.querySelectorAll('a,button,input').length === 0) el.classList.add('t18-quiet-label');
    }
  }
  function flatten() {
    var main = document.querySelector('main'); if (!main) return;
    var all = main.querySelectorAll('div,section,article,aside,ul,ol,form');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList.contains('t18-flat') || SKIP.test(cls(el)) || el.closest('[role="dialog"],.cast-modal')) continue;
      var r = el.getBoundingClientRect(); if (r.width < 560 || r.height < 120) continue;
      var s = getComputedStyle(el); if (!framed(el, s) || s.backgroundImage !== 'none') continue;
      if (el.querySelector(':scope > canvas, :scope > svg')) continue;
      var cards = 0, kids = el.querySelectorAll('div,article,li,a,section,figure');
      for (var j = 0; j < kids.length && cards < 2; j++) {
        var k = kids[j], kr = k.getBoundingClientRect();
        if (kr.width < 180 || kr.height < 60 || kr.width > r.width - 24) continue;
        if (framed(k)) cards++;
      }
      if (cards >= 2) el.classList.add('t18-flat');
    }
  }
  function run() { band(); quietLabels(); flatten(); }
  function start() {
    run();
    /* Rooms build parts of themselves after load (bands, dossiers, card grids): look again twice. */
    setTimeout(run, 1200); setTimeout(run, 3500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
