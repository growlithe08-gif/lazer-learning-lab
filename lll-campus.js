/* T16 Grand Atrium welcome page: Beam's search desk on the hero, and Beam with the Atrium Docent walking the campus floor. */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function askBeam(q) {
    var fab = document.querySelector('.lab-assist-fab');
    if (!fab) { location.href = 'site-directory.html'; return; }
    var panel = document.querySelector('.lab-assist-panel');
    if (!panel || panel.hidden) fab.click();
    var tries = 0, t = setInterval(function () {
      var inp = document.querySelector('.lab-assist-in'), go = document.querySelector('.lab-assist-go');
      if (inp && go && !go.disabled) { clearInterval(t); inp.value = q; go.click(); }
      else if (++tries > 40) clearInterval(t);
    }, 80);
  }
  function wire() {
    var form = document.querySelector('.campus-ask'); if (!form) return;
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = form.querySelector('input').value.trim(); askBeam(v || 'Where should I start?'); });
    form.querySelectorAll('[data-q]').forEach(function (b) { b.addEventListener('click', function () { askBeam(b.getAttribute('data-q')); }); });
    var floor = document.querySelector('.campus-floor'), C = window.LLL_CAST;
    if (!floor) return;
    var people = [{ slug: 'beam', name: 'Beam', kind: 'beam', frames: 2 }];
    var doc = C && C.rooms ? C.rooms.filter(function (r) { return r.f === 'index.html'; })[0] : null;
    if (doc) people.push({ slug: 'index', name: doc.name, kind: 'room', ref: doc, frames: 5, map: [0, 3, 4], t21: 1 });
    var ks = people.map(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lx-walker'; b.setAttribute('aria-label', 'Meet ' + p.name);
      var url = (p.t21 ? 'assets/t21/cast/' : 'assets/t16/cast/') + p.slug + '.webp'; p.url = url;
      b.innerHTML = '<span class="lx-sprite" style="background-image:url(' + url + ');background-size:' + (p.frames * 100) + '% auto"></span><span class="lx-name" aria-hidden="true"></span>';
      b.lastChild.setAttribute('data-n', p.name);
      b.addEventListener('click', function () { if (p.kind === 'beam') { var f = document.querySelector('.lab-assist-fab'); if (f) return f.click(); } if (window.LLL_TALK) window.LLL_TALK(p.kind, p.ref); else if (window.LLL_CAST_OPEN) window.LLL_CAST_OPEN(p.kind, p.ref); });
      floor.appendChild(b); return { p: p, el: b, sp: b.firstChild, x: .3 + i * .35, tx: .3, dir: 1, wait: 900 + i * 1500, f: 0, ft: 0, s: 77 + i * 991 };
    });
    if (window.LLLLife) { /* T19: shared Illusion of Life driver */
      window.LLLLife.roam(floor, ks.map(function (k, i) { k.el.style.transform = ''; return { el: k.el, sp: k.sp, url: k.p.url, frames: k.p.frames, map: k.p.map, x: k.x, seed: k.s }; }),
        { obstacles: window.LLLLife.overlapObstacles('.campus-bench, .lx-obstacle', floor.parentElement) });
      return;
    }
    function place(k, W) { k.el.style.transform = 'translateX(' + (k.x * W).toFixed(1) + 'px)'; }
    if (RM) { ks.forEach(function (k) { place(k, floor.clientWidth); }); return; }
    var vis = true, last = 0, raf = 0;
    function frame(t) {
      var dt = Math.min(64, t - (last || t)); last = t; var W = floor.clientWidth || 500;
      ks.forEach(function (k) {
        var fr = k.p.frames;
        if (k.wait > 0) { k.wait -= dt; k.f = 0; if (fr === 2) { k.ft += dt; if (k.ft > 520) { k.ft = 0; k.f = 1; } } if (k.wait <= 0) { k.s = (k.s * 1103515245 + 12345) >>> 0; k.tx = .02 + (k.s % 1000) / 1000 * .86; k.dir = k.tx > k.x ? 1 : -1; } }
        else { k.x += k.dir * dt * .00006 * (700 / W); k.ft += dt; if (k.ft > 170) { k.ft = 0; k.f = fr === 3 ? (k.f === 1 ? 2 : 1) : (k.f ? 0 : 1); }
          if ((k.dir > 0 && k.x >= k.tx) || (k.dir < 0 && k.x <= k.tx)) { k.x = k.tx; k.s = (k.s * 1103515245 + 12345) >>> 0; k.wait = 2000 + k.s % 4000; k.f = 0; } }
        place(k, W);
        if (fr === 2) k.f = 0;   /* T25: Beam's two frames are 6 px apart; holding one stops the stutter */
        k.sp.style.backgroundPosition = (fr === 3 ? k.f * 50 : k.f * 100) + '% 100%';
        k.sp.style.transform = fr === 3 && k.f && k.dir < 0 ? 'scaleX(-1)' : 'none';
      });
      raf = vis && !document.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (!raf && vis && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(floor);
    document.addEventListener('visibilitychange', go); go();
  }
  function css() { if (document.getElementById('lx-css')) return; var l = document.createElement('link'); l.id = 'lx-css'; l.rel = 'stylesheet'; l.href = 'lll-exhibit.css'; document.head.appendChild(l); }
  function boot() { css(); var n = 0, t = setInterval(function () { if ((window.LLL_CAST && window.LLL_CAST.rooms) || ++n > 30) { clearInterval(t); wire(); } }, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
