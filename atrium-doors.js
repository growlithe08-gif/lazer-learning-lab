/* Portal swirl for the Hall of Doors. The swirl can be switched off (saved in this browser). */
(function () {
  'use strict';
  const KEY = 'lll_portal_swirl';
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  function go(url, color, x, y) {
    if (!on() || reduced()) { location.href = url; return; }
    try { sessionStorage.setItem('lll_portal_in', JSON.stringify({ c: color || '#d8b46a', t: Date.now() })); } catch (e) { /* storage off */ }
    /* T33-P2: all 21 wings have their own scene in wing-scenes.js; each ends on its wing's shade, which the wing page then opens from. */
    const wm = /[?&]wing=(\d+)(?!\d)/.exec(url), WS = window.LLL_WING_SCENES;
    if (wm && WS && WS.scenes[wm[1]]) {
      try { sessionStorage.setItem('lll_portal_in', JSON.stringify({ c: WS.end[wm[1]], t: Date.now(), w: +wm[1] })); } catch (e) { /* storage off */ }
      return WS.play(+wm[1], { url: url, x: x, y: y });
    }
    if (/[?&]wing=1(?!\d)/.test(url)) return tunnel(url, x, y);
    const c2 = '#ffd27a', o = document.createElement('div');
    o.className = 'portal-swirl'; o.setAttribute('aria-hidden', 'true');
    o.style.setProperty('--c', color || '#67d7f0'); o.style.setProperty('--c2', c2);
    o.style.setProperty('--x', x + 'px'); o.style.setProperty('--y', y + 'px');
    o.innerHTML = '<i></i>'; document.body.appendChild(o);
    setTimeout(() => { location.href = url; }, 1050);
  }
  /* T12: the Cosmos door opens onto a hyperspace tunnel. Stars stream out from the door and speed up until they become lines. */
  function tunnel(url, x, y) {
    const c = document.createElement('canvas'); c.className = 'portal-tunnel'; c.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; document.body.appendChild(c);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const N = 420, stars = [];
    for (let i = 0; i < N; i++) stars.push({ a: Math.random() * Math.PI * 2, r: Math.random() * 40, z: Math.random(), hue: Math.random() < 0.18 ? '#ffd27a' : (Math.random() < 0.5 ? '#9fe8ff' : '#ffffff') });
    const t0 = performance.now(), D = 1000;
    let cx = x, cy = y;
    (function step(now) {
      const k = Math.min(1, (now - t0) / D), sp = 2 + 60 * k * k * k;
      cx += (W / 2 - cx) * 0.06; cy += (H / 2 - cy) * 0.06;
      g.fillStyle = 'rgba(4,7,15,' + (0.25 + 0.55 * (1 - k)) + ')'; g.fillRect(0, 0, W, H);
      g.lineCap = 'round';
      stars.forEach(s => {
        const r0 = s.r; s.r += sp * (0.4 + s.z) * (1 + s.r / 220);
        if (s.r > Math.hypot(W, H)) { s.r = Math.random() * 30; return; }
        g.strokeStyle = s.hue; g.globalAlpha = Math.min(1, 0.25 + s.r / 300); g.lineWidth = 0.6 + s.z * 1.6 * (0.5 + k);
        g.beginPath(); g.moveTo(cx + Math.cos(s.a) * r0, cy + Math.sin(s.a) * r0); g.lineTo(cx + Math.cos(s.a) * s.r, cy + Math.sin(s.a) * s.r); g.stroke();
      });
      g.globalAlpha = 1;
      if (k > 0.82) { g.fillStyle = 'rgba(255,255,255,' + ((k - 0.82) / 0.18) * 0.9 + ')'; g.fillRect(0, 0, W, H); }
      if (k < 1) requestAnimationFrame(step); else location.href = url;
    })(t0);
  }

  /* T25: every wing door has its own entry. Each scene draws on one canvas for about a second, then the next room loads.
     Reduced motion and the swirl switch skip all of them (see go()). */
  const TAU = Math.PI * 2, ease = t => 1 - Math.pow(1 - t, 3), rnd = (a, b) => a + Math.random() * (b - a);
  function scene(url, x, y, S) {
    const c = document.createElement('canvas'); c.className = 'portal-tunnel'; c.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; document.body.appendChild(c);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const st = S.init ? S.init(W, H, x, y) : {}, t0 = performance.now(), D = S.dur || 1100;
    (function step(now) {
      const k = Math.min(1, (now - t0) / D);
      g.save(); S.draw(g, W, H, k, x, y, st); g.restore();
      if (k > 0.84) { g.fillStyle = S.end || '#0b1021'; g.globalAlpha = (k - 0.84) / 0.16; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (k < 1) requestAnimationFrame(step); else location.href = url;
    })(t0);
  }
  const SCENES = {}; /* T33-P2: moved to wing-scenes.js */
  /* T12: the Atrium's orb and stars drift a little with the pointer, so the hall has depth. Desktop pointers only, never the text. */
  const intro = document.querySelector('main > .intro');
  if (intro && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced()) {
    let tx = 0, ty = 0, px = 0, py = 0, raf = 0;
    const tick = () => { px += (tx - px) * 0.08; py += (ty - py) * 0.08; intro.style.setProperty('--px', px.toFixed(4)); intro.style.setProperty('--py', py.toFixed(4)); raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.001 ? requestAnimationFrame(tick) : 0; };
    intro.addEventListener('pointermove', e => { const r = intro.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5; if (!raf) raf = requestAnimationFrame(tick); });
    intro.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }
  window.LLLPortal = { go };
  window.addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.portal-swirl').forEach(n => n.remove()); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a.door'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    const r = a.getBoundingClientRect(), f = a.querySelector('.door-frame').getBoundingClientRect();
    go(a.href, getComputedStyle(a).getPropertyValue('--c').trim(), f.left + f.width / 2, f.top + f.height / 2);
  });
  const t = document.getElementById('swirl-toggle');
  if (t) {
    const paint = () => { const v = on(); t.setAttribute('aria-pressed', String(v)); t.textContent = 'Portal swirl: ' + (v ? 'On' : 'Off'); };
    t.addEventListener('click', () => { try { localStorage.setItem(KEY, on() ? 'off' : 'on'); } catch (e) { /* storage off */ } paint(); });
    paint();
  }
})();
