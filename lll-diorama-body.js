/* T25 · Toy-diorama body for every room (styles in lll-diorama-body.css). Presentation only: it never changes text. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (/^(index|terms|privacy|cookies|404)\.html$/.test(file)) return;
  var root = document.documentElement;
  function add() {
    var main = document.querySelector('main'); if (!main) return;
    if (!document.getElementById('lx-body-css')) { var l = document.createElement('link'); l.id = 'lx-body-css'; l.rel = 'stylesheet'; l.href = 'lll-diorama-body.css'; document.head.appendChild(l); }
    if (!document.getElementById('lx-clay-css')) { var c = document.createElement('link'); c.id = 'lx-clay-css'; c.rel = 'stylesheet'; c.href = 'lll-clay-interior.css'; document.head.appendChild(c); }
    root.classList.add('lx-body', 'lx-clay');
    var SKIP = /lx-|hero|stage|scene|canvas|map|globe|walk|dome|viewer|player|modal|dialog|hud|vortex|board|sky|band|museum27|site-head|footer|tunnel|portal/i;
    var kids = main.querySelectorAll(':scope > section, :scope > article, :scope > div > section');
    Array.prototype.forEach.call(kids, function (el) {
      var c = typeof el.className === 'string' ? el.className : '';
      if (SKIP.test(c) || SKIP.test(el.id || '')) return;
      if (el.querySelector(':scope > canvas, :scope > .scene, :scope > iframe')) return;
      if ((el.textContent || '').trim().length < 40) return;
      var s = getComputedStyle(el);
      if (s.position === 'fixed' || s.display === 'none') return;
      var bg = s.backgroundColor, framed = (bg && bg !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(bg)) || s.backgroundImage !== 'none' || parseFloat(s.borderTopWidth) > 0 || (s.boxShadow && s.boxShadow !== 'none');
      if (framed) return;
      if (el.getBoundingClientRect().width < 240) return;
      el.classList.add('lx-slab');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
})();
