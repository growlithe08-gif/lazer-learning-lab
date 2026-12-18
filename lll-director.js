/* T25 Director: opening shots and camera moves for the flagship rooms.
   - Grand Atrium (index.html): the campus arrival. The camera cranes down onto the campus diorama while the welcome copy settles.
   - Wing portals: after a portal door in the Hall of Doors, the wing page opens on two door leaves in the wing's colour parting.
   - Time Machine (time-machine.html): the temporal entry. An iris of clock rings opens on the archive hero.
   - 3D Zoo (animals.html): the entrance crane. The follow camera starts high and wide over the gate and settles behind the explorer.
     Each tram ride opens on a short establishing sweep over the enclosure.
   Each opening plays once per browser tab session, so a revisit is quiet. A click, a tap or a key ends a shot at once.
   With prefers-reduced-motion the camera does not move: pictures fade in, and the 3D camera starts at its rest framing.
   Only transform, opacity, clip-path and filter are animated. */
(function () {
  'use strict';
  var MQ = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var RM = function () { return !!(MQ && MQ.matches); };
  var EASE = 'cubic-bezier(.22,1,.36,1)', GLIDE = 'cubic-bezier(.65,0,.35,1)';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function once(key) { try { if (sessionStorage.getItem('lll_dir_' + key)) return false; sessionStorage.setItem('lll_dir_' + key, '1'); } catch (e) { /* storage off: play */ } return true; }
  function anim(el, frames, o) { if (!el || !el.animate) return null; try { return el.animate(frames, Object.assign({ fill: 'backwards' }, o)); } catch (e) { return null; } }
  function fadeOnly(el, d) { anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: d || 320, easing: 'ease' }); }
  function cutOnInput(list) {
    var stop = function () { list.forEach(function (a) { if (a && a.playState === 'running') a.finish(); }); off(); };
    var off = function () { ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { removeEventListener(t, stop, true); }); };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { addEventListener(t, stop, { capture: true, passive: true }); });
    setTimeout(off, 6500);
  }

  /* The room's "Now entering" title card (lll-exhibit.js) opens most rooms. A shot is held on its first frame
     until that card lifts, so the card reads as the title shot and the camera move follows it. */
  function onClear(fn) {
    var here = location.pathname.split('/').pop() || 'index.html', coming = false;
    try { coming = here !== 'index.html' && !!document.querySelector('script[src*="lll-exhibit"], script[src*="museum-cast"]') && !sessionStorage.getItem('lll-lx-seen:' + here); } catch (e) { /* storage off */ }
    var t0 = performance.now(), seen = false;
    (function poll() {
      var c = document.querySelector('.lx-enter'), up = c && !c.classList.contains('out');
      if (up) seen = true;
      var waited = performance.now() - t0;
      if ((!up && (seen || (!coming && waited > 120))) || waited > 3200) return fn();
      setTimeout(poll, 60);
    })();
  }
  function afterCurtain(list) {
    list = list.filter(Boolean); list.forEach(function (a) { a.pause(); });
    onClear(function () { list.forEach(function (a) { a.play(); }); });
    return list;
  }

  /* 3D camera tween through the engine's own view(yaw, pitch, dist) call. */
  function orbit(api, from, to, ms, done) {
    if (!api || typeof api.view !== 'function') return;
    if (RM()) { api.view(to[0], to[1], to[2]); if (done) done(); return; }
    var t0 = performance.now(), live = true;
    var cut = function () { live = false; api.view(to[0], to[1], to[2]); off(); };
    var off = function () { ['pointerdown', 'keydown', 'wheel'].forEach(function (t) { removeEventListener(t, cut, true); }); };
    ['pointerdown', 'keydown', 'wheel'].forEach(function (t) { addEventListener(t, cut, { capture: true, passive: true }); });
    (function step(now) {
      if (!live) return;
      var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      api.view(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * e);
      if (k < 1) requestAnimationFrame(step); else { off(); if (done) done(); }
    })(t0);
  }

  /* Grand Atrium: campus arrival */
  function atrium() {
    var art = document.querySelector('.campus-hero .campus-art img'), copy = document.querySelector('.campus-hero .campus-copy');
    if (!art || !once('atrium')) return;
    if (RM()) { fadeOnly(art, 420); return; }
    var a = [
      anim(art, [{ transform: 'scale(1.16) translateY(-3.5%)', filter: 'brightness(.72) saturate(.85)' }, { transform: 'none', filter: 'none' }], { duration: 2300, easing: EASE }),
      copy && anim(copy, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 380, easing: EASE })
    ];
    var holder = art.closest('.campus-art'); if (holder) holder.classList.add('dir-frame');
    cutOnInput(afterCurtain(a));
  }

  /* Wing portal arrival: the door the visitor walked through opens on the wing */
  function portalArrival() {
    var raw = null; try { raw = sessionStorage.getItem('lll_portal_in'); sessionStorage.removeItem('lll_portal_in'); } catch (e) { /* storage off */ }
    if (!raw) return;
    var p; try { p = JSON.parse(raw); } catch (e) { return; }
    if (!p || Date.now() - (p.t || 0) > 15000) return;
    var main = document.querySelector('main') || document.body;
    if (RM()) { fadeOnly(main, 300); return; }
    var o = document.createElement('div'); o.className = 'dir-doors'; o.setAttribute('aria-hidden', 'true');
    o.style.setProperty('--c', p.c || '#d8b46a');
    o.innerHTML = '<i class="dir-leaf l"></i><i class="dir-leaf r"></i><b class="dir-seam"></b>';
    document.body.appendChild(o);
    var L = o.querySelector('.l'), R = o.querySelector('.r'), S = o.querySelector('.dir-seam');
    var a = [
      anim(S, [{ opacity: 1, transform: 'scaleY(1)' }, { opacity: 0, transform: 'scaleY(1.4)' }], { duration: 420, easing: 'ease', fill: 'forwards' }),
      anim(L, [{ transform: 'translateX(0)' }, { transform: 'translateX(-102%)' }], { duration: 1050, delay: 160, easing: GLIDE, fill: 'forwards' }),
      anim(R, [{ transform: 'translateX(0)' }, { transform: 'translateX(102%)' }], { duration: 1050, delay: 160, easing: GLIDE, fill: 'forwards' }),
      anim(main, [{ transform: 'scale(1.035)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 1300, delay: 120, easing: EASE })
    ];
    var end = function () { if (o.parentNode) o.remove(); };
    if (a[1]) a[1].onfinish = end; else end();
    setTimeout(end, 2200);
    cutOnInput(a);
  }

  /* Time Machine: temporal entry */
  function timeEntry() {
    var hero = document.querySelector('.institute-foyer') || document.querySelector('.archive-hero');
    if (!hero || !once('time')) return;
    if (RM()) { fadeOnly(hero, 360); return; }
    var r0 = hero.getBoundingClientRect(); if (r0.top > innerHeight * .9) return;   /* not in the opening frame: no shot */
    hero.style.clipPath = 'circle(0% at 50% 20%)';                                   /* held shut under the title card */
    var release = setTimeout(function () { hero.style.clipPath = ''; }, 6000);
    onClear(function () {
      hero.style.clipPath = ''; clearTimeout(release);
      var r = hero.getBoundingClientRect(); if (r.top > innerHeight) return;
      var vis = Math.max(80, Math.min(innerHeight, r.bottom) - Math.max(0, r.top));
      var cy = Math.max(4, Math.min(60, ((Math.max(0, -r.top) + vis * .42) / Math.max(1, r.height)) * 100)).toFixed(1) + '%';
      hero.classList.add('dir-iris-host');
      var ring = document.createElement('div'); ring.className = 'dir-rings'; ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<i></i><i></i><i></i>'; ring.style.top = cy; hero.appendChild(ring);
      var a = [
        anim(hero, [{ clipPath: 'circle(0% at 50% ' + cy + ')', filter: 'blur(6px)' }, { clipPath: 'circle(18% at 50% ' + cy + ')', filter: 'blur(3px)', offset: .35 }, { clipPath: 'circle(150% at 50% ' + cy + ')', filter: 'blur(0)' }], { duration: 1500, easing: GLIDE }),
        anim(ring, [{ opacity: 1, transform: 'translate(-50%,-50%) scale(.2) rotate(-90deg)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(2.4) rotate(0deg)' }], { duration: 1500, easing: EASE, fill: 'forwards' })
      ];
      var b = hero.querySelector('.institute-building'); if (b) a.push(anim(b, [{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 600, easing: EASE }));
      var end = function () { ring.remove(); hero.classList.remove('dir-iris-host'); };
      if (a[1]) a[1].onfinish = end; setTimeout(end, 2600);
      cutOnInput(a);
    });
  }

  /* 3D Zoo: entrance crane, then establishing sweeps on tram rides */
  var REST = [0, 0.42, 8.5];
  function zoo() {
    var tries = 0;
    (function wait() {
      var Z = window.LLL_ZOO_WALK, g = Z && Z.game;
      if (!g || typeof g.view !== 'function') { if (++tries < 80) setTimeout(wait, 250); return; }
      if (!once('zoo')) return;
      var cv = document.getElementById('zw-cv'); if (!cv) return;
      var go = function () { orbit(g, [1.05, 1.12, 13], REST, 2800); };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: .45 });
        io.observe(cv);
      } else go();
    })();
  }
  /* zoo-walk.js calls this after a tram ride teleports the explorer to an enclosure */
  function establish(api) { orbit(api, [0.6, 0.82, 12], REST, 1500); }

  window.LLL_DIRECTOR = { reduced: RM, orbit: orbit, establish: establish };

  function boot() {
    portalArrival();
    if (page === 'index.html' || page === '') atrium();
    if (page === 'time-machine.html') timeEntry();
    if (page === 'animals.html') zoo();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
