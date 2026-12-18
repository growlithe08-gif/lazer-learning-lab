/* lll-life.js — T19 "Illusion of Life" driver for the walking sprites (room masters, the Atrium docent and Beam).
   - Facing follows velocity only: a walker faces the way it moves, and turns to the front when it stops.
   - Walkers never cross an obstacle (the room diorama, benches, fountains): targets and paths stay on their own side.
   - Slow in, slow out: speed eases up from rest and eases down into the stop.
   - Anticipation: a small dip before the first step and before a turn.
   - Squash and stretch on each step, a soft curved bob, idle breathing and a blink-like settle,
     and a contact shadow that shrinks as the body lifts.
   - prefers-reduced-motion: walkers stand still, no bob, no breathing. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SIZE = {};
  function sheetSize(url, cb) {
    if (SIZE[url]) return cb(SIZE[url]);
    var im = new Image(); im.onload = function () { SIZE[url] = [im.naturalWidth, im.naturalHeight]; cb(SIZE[url]); }; im.onerror = function () { cb(null); }; im.src = url;
  }
  /* fit the sprite box to one frame of the sheet so the whole figure (head included) is drawn */
  function fitSprite(sp, url, frames, w) {
    sp.style.backgroundSize = (frames * 100) + '% 100%';
    sheetSize(url, function (s) {
      if (!s) return; var fw = s[0] / frames, h = Math.round(w * s[1] / fw);
      sp.style.width = w + 'px'; sp.style.height = h + 'px';
      var b = sp.parentElement; if (b) { b.style.width = w + 'px'; b.style.height = (h + 4) + 'px'; }
    });
  }
  function ease(u) { return u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); }
  /* obstacles: [x0, x1] in floor pixels, padded by half a walker */
  function freeAt(x, obs, half) { for (var i = 0; i < obs.length; i++) if (x + half > obs[i][0] && x - half < obs[i][1]) return false; return true; }
  function sideOf(x, obs) { /* the free run [a, b] that contains x */
    var a = 0, b = Infinity;
    obs.forEach(function (o) { if (o[1] <= x && o[1] > a) a = o[1]; if (o[0] >= x && o[0] < b) b = o[0]; });
    return [a, b];
  }
  /* entries: [{ el, sp, url, frames, x (0..1) }]; opts: { obstacles: function(floorRect) -> [[x0,x1],...] (px), width: sprite px, speed } */
  function roam(floor, entries, opts) {
    opts = opts || {};
    var SW = opts.width || 46, half = SW / 2 + 6;
    var ks = entries.map(function (e, i) {
      fitSprite(e.sp, e.url, e.frames, SW);
      e.el.classList.add('ll-life');
      return { e: e, x: null, fx: e.x, tx: null, from: 0, dist: 0, face: 1, wait: 700 + i * 1300, f: 0, ft: 0, ant: 0, seed: (e.seed || 99 + i * 7919) >>> 0, ph: i * 1.7, lastVx: 0 };
    });
    function obstacles() {
      try { return (opts.obstacles ? opts.obstacles(floor.getBoundingClientRect()) : []) || []; } catch (err) { return []; }
    }
    function rnd(k) { k.seed = (k.seed * 1103515245 + 12345) >>> 0; return (k.seed % 10000) / 10000; }
    /* T21: walkers keep their personal space: nobody walks through anybody else (the Atrium Docent never passes through Beam) */
    var GAP = SW + 12;
    function clearOf(k, t) { for (var i = 0; i < ks.length; i++) { var o = ks[i]; if (o === k || o.x == null) continue;
      if (Math.abs(t - o.x) < GAP || (t - o.x) * (k.x - o.x) < 0) return false;
      if (o.tx != null && (Math.abs(t - o.tx) < GAP || (t - o.tx) * (k.x - o.tx) < 0)) return false; } return true; }
    function bumps(k, nx) { for (var i = 0; i < ks.length; i++) { var o = ks[i]; if (o === k || o.x == null) continue; var d = Math.abs(nx - o.x); if (d < GAP && d < Math.abs(k.x - o.x)) return true; } return false; }
    function pick(k, W, obs) {
      var run = sideOf(k.x, obs), lo = Math.max(half, run[0] + half), hi = Math.min(W - half, run[1] - half);
      if (hi - lo < 40) { lo = half; hi = W - half; }
      for (var n = 0; n < 10; n++) { var t = lo + rnd(k) * (hi - lo); if (Math.abs(t - k.x) > 50 && freeAt(t, obs, half) && clearOf(k, t)) return t; }
      return k.x;
    }
    function draw(k, t) {
      var e = k.e, fr = e.frames, moving = k.tx != null && k.ant <= 0;
      var bob = 0, sx = 1, sy = 1, sh = 1;
      if (moving) {
        var ph = k.step || 0, s = Math.abs(Math.sin(ph));
        bob = -3.2 * s; sy = 1 + .035 * s - .03 * (1 - s); sx = 1 / sy; sh = 1 - .28 * s;
      } else if (k.ant > 0) { sy = .955; sx = 1.035; }
      else { var br = Math.sin(t / 900 + k.ph); sy = 1 + .012 * br; sx = 1 - .006 * br; }
      e.el.style.transform = 'translate3d(' + (k.x - SW / 2).toFixed(1) + 'px,' + bob.toFixed(2) + 'px,0)';
      var frame = fr >= 3 ? (moving ? k.f : 0) : 0; /* T25: 2-frame sheets (Beam) keep frame 0; the second frame sits 6 px higher, so swapping made him hop */ /* 3-frame sheets: 0 = front, 1-2 = walk (drawn facing right) */
      if (e.map) frame = e.map[frame] != null ? e.map[frame] : frame;   /* T21 5-frame sheets: idle, blink, wave, walkA, walkB */
      if (fr >= 5 && !moving) { if (!(k.blk > 0) && rnd(k) < .004) k.blk = 130; if (k.blk > 0) { k.blk -= 16; frame = 1; } }
      e.sp.style.backgroundPosition = (fr > 1 ? frame / (fr - 1) * 100 : 0) + '% 100%';
      var flip = fr >= 3 && moving && k.face < 0 ? -1 : 1;
      e.sp.style.transformOrigin = '50% 100%';
      e.sp.style.transform = 'scale(' + (sx * flip).toFixed(3) + ',' + sy.toFixed(3) + ')';
      e.el.style.setProperty('--ll-shadow', sh.toFixed(3));
    }
    if (RM) {
      var W0 = floor.clientWidth || 600;
      ks.forEach(function (k) { k.x = k.fx * W0; k.tx = null; draw(k, 0); });
      return;
    }
    var vis = true, last = 0, raf = 0;
    function frame(t) {
      var dt = Math.min(64, t - (last || t)); last = t;
      var W = floor.clientWidth || 600, obs = obstacles(), v = (opts.speed || .055) * Math.max(.8, Math.min(1.3, W / 700)); /* px per ms */
      ks.forEach(function (k) {
        if (k.x == null) { k.x = k.fx * W; if (!freeAt(k.x, obs, half)) { var r = sideOf(k.x, obs); k.x = r[0] > 0 ? r[0] - half : half; } }
        for (var q = 0; q < ks.length; q++) { var oq = ks[q]; if (oq !== k && oq.x != null && Math.abs(k.x - oq.x) < GAP && !k.tx) { k.x = oq.x + (k.x >= oq.x ? GAP : -GAP); if (k.x < half || k.x > W - half) k.x = oq.x + (k.x < half ? GAP : -GAP); } }
        k.x = Math.max(half, Math.min(W - half, k.x));
        if (k.tx == null) {
          k.wait -= dt;
          if (k.wait <= 0) {
            var nt = pick(k, W, obs);
            if (nt !== k.x) { k.tx = nt; k.from = k.x; k.dist = Math.abs(nt - k.x); var nf = nt > k.x ? 1 : -1; k.ant = 140 + (nf !== k.face ? 90 : 0); k.face = nf; k.step = 0; }
            else k.wait = 1200;
          }
        } else if (k.ant > 0) { k.ant -= dt; if (k.ant <= 0) k.f = 1; }
        else {
          var done = Math.abs(k.x - k.from), u = k.dist ? done / k.dist : 1;
          var spd = v * (.25 + .75 * Math.min(ease(u * 4), ease((1 - u) * 4))); /* slow in, slow out */
          var nx = k.x + k.face * spd * dt;
          if (!freeAt(nx, obs, half)) { k.tx = null; k.wait = 900; draw(k, t); return; } /* never walk into a bench or the diorama */
          if (bumps(k, nx)) { k.tx = null; k.f = 0; k.wait = 700 + rnd(k) * 900; draw(k, t); return; }
          k.x = nx; k.step += spd * dt * .11;
          k.ft += dt; if (k.ft > 165) { k.ft = 0; k.f = k.f === 1 ? 2 : 1; }
          if ((k.face > 0 && k.x >= k.tx) || (k.face < 0 && k.x <= k.tx)) { k.x = k.tx; k.tx = null; k.f = 0; k.wait = 1800 + rnd(k) * 3600; }
        }
        draw(k, t);
      });
      raf = vis && !document.hidden ? requestAnimationFrame(frame) : 0;
    }
    function go() { if (!raf && vis && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; go(); }).observe(floor);
    document.addEventListener('visibilitychange', go); go();
    return { walkers: ks };
  }
  /* any element that stands on the floor line counts as an obstacle */
  function overlapObstacles(selectors, host) {
    return function (fr) {
      var out = [];
      [].forEach.call((host || document).querySelectorAll(selectors), function (el) {
        var r = el.getBoundingClientRect(); if (!r.width) return;
        if (r.bottom < fr.top - 4 || r.top > fr.bottom) return;
        var a = Math.max(0, r.left - fr.left), b = Math.min(fr.width, r.right - fr.left); if (b > a) out.push([a, b]);
      });
      return out;
    };
  }
  try {
    var s = document.createElement('style'); s.id = 'll-life-css';
    s.textContent = '.ll-life:after{transform:scaleX(var(--ll-shadow,1));transform-origin:50% 50%;opacity:calc(.35 + .65 * var(--ll-shadow,1))}.ll-life .lx-sprite{will-change:transform;background-repeat:no-repeat}';
    (document.head || document.documentElement).appendChild(s);
  } catch (e) { }
  /* T19 · optional site-wide reading comfort, chosen on accessibility-lab.html and stored on this device only */
  (function () {
    var css = 'html.llr-space body{line-height:1.9!important;letter-spacing:.03em;word-spacing:.1em}html.llr-big{font-size:112.5%}html.llr-calm body{background:#1b1a17!important;color:#efe6d0!important}html.llr-still *,html.llr-still *::before,html.llr-still *::after{animation-play-state:paused!important;transition-duration:0s!important}';
    function apply() {
      var o = null; try { o = JSON.parse(localStorage.getItem('lll-reading') || 'null'); } catch (e) { }
      var h = document.documentElement; ['space', 'big', 'calm', 'still'].forEach(function (k) { h.classList.toggle('llr-' + k, !!(o && o[k])); });
      if (o && !document.getElementById('llr-css')) { var st = document.createElement('style'); st.id = 'llr-css'; st.textContent = css; (document.head || h).appendChild(st); }
    }
    apply(); window.LLLReading = { apply: apply };
  })();
  window.LLLLife = { roam: roam, fitSprite: fitSprite, overlapObstacles: overlapObstacles, reduced: RM };
})();
