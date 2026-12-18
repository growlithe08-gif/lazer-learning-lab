/* Portal swirl for the Hall of Doors. The swirl can be switched off (saved in this browser). */
(function () {
  'use strict';
  const KEY = 'lll_portal_swirl';
  const reduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = () => { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } };
  function go(url, color, x, y) {
    if (!on() || reduced()) { location.href = url; return; }
    try { sessionStorage.setItem('lll_portal_in', JSON.stringify({ c: color || '#d8b46a', t: Date.now() })); } catch (e) { /* storage off */ }
    if (/[?&]wing=1(?!\d)/.test(url)) return tunnel(url, x, y);
    const wm = /[?&]wing=([2-9])(?!\d)/.exec(url);
    if (wm && SCENES[wm[1]]) return scene(url, x, y, SCENES[wm[1]]);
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
  const SCENES = {
    /* 02 Time & Civilisations: brass clock gears turn faster and fold into a temporal vortex. */
    2: { end: '#1a1208', init: (W, H) => ({ gears: Array.from({ length: 9 }, (_, i) => ({ r: 40 + i * 34, n: 10 + i * 3, dir: i % 2 ? 1 : -1 })) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = 'rgba(20,13,6,' + (0.35 + 0.5 * (1 - k)) + ')'; g.fillRect(0, 0, W, H);
        const cx = x + (W / 2 - x) * ease(k), cy = y + (H / 2 - y) * ease(k), sp = 1 + 14 * k * k;
        s.gears.forEach((q, i) => {
          const a = (performance.now() / 1000) * sp * q.dir * (0.6 - i * 0.04), rr = q.r * (1 + 1.6 * k * k);
          g.strokeStyle = i % 3 ? '#c89b4a' : '#ffd27a'; g.globalAlpha = 0.85 - i * 0.06; g.lineWidth = 3 + (i % 2) * 2;
          g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke();
          for (let t = 0; t < q.n; t++) { const ang = a + t * TAU / q.n; g.beginPath(); g.moveTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); g.lineTo(cx + Math.cos(ang) * (rr + 12), cy + Math.sin(ang) * (rr + 12)); g.stroke(); }
        });
        g.globalAlpha = 1; g.strokeStyle = '#fff3d6'; g.lineWidth = 4;
        const h = performance.now() / 120 * (1 + 6 * k);
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(h) * 70, cy + Math.sin(h) * 70); g.stroke();
        g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(h / 12) * 44, cy + Math.sin(h / 12) * 44); g.stroke();
      } },
    /* 03 Arts & Entertainment: velvet curtains part and a gold spotlight sweeps the gallery. */
    3: { end: '#160409', draw(g, W, H, k) {
        g.fillStyle = '#0d0508'; g.fillRect(0, 0, W, H);
        const sx = W * (0.2 + 0.6 * Math.sin(k * Math.PI * 0.9)), grd = g.createRadialGradient(sx, H * 0.62, 10, sx, H * 0.62, W * 0.45);
        grd.addColorStop(0, 'rgba(255,226,160,' + (0.9 * Math.min(1, k * 2.5)) + ')'); grd.addColorStop(1, 'rgba(255,226,160,0)');
        g.fillStyle = grd; g.fillRect(0, 0, W, H);
        const open = ease(Math.min(1, k * 1.3)) * W * 0.5, folds = 9;
        [[0, 1], [W, -1]].forEach(([edge, d]) => {
          const w = W * 0.5 - open * 0.92;
          for (let i = 0; i < folds; i++) { const fx = edge + d * (i * w / folds); g.fillStyle = i % 2 ? '#7a1424' : '#5c0d1b'; g.fillRect(d > 0 ? fx : fx - w / folds, 0, w / folds + 1, H); }
          g.fillStyle = '#d8b46a'; g.fillRect(d > 0 ? edge + w - 4 : edge - w, 0, 4, H);
        });
        g.fillStyle = '#3a0812'; g.fillRect(0, 0, W, 46); g.fillStyle = '#d8b46a'; g.fillRect(0, 44, W, 3);
      } },
    /* 04 Discovery & Innovation: a blueprint grid expands from the door and an atom spins up. */
    4: { end: '#06203a', draw(g, W, H, k, x, y) {
        g.fillStyle = '#062a4a'; g.fillRect(0, 0, W, H);
        const sc = 1 + 5 * k * k, step = 28 * sc; g.strokeStyle = 'rgba(160,215,255,.28)'; g.lineWidth = 1;
        for (let gx = x % step; gx < W; gx += step) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, H); g.stroke(); }
        for (let gy = y % step; gy < H; gy += step) { g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke(); }
        const r = 50 + 260 * ease(k), sp = performance.now() / 160 * (1 + 4 * k);
        g.strokeStyle = '#bfe6ff'; g.lineWidth = 2;
        for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(i * Math.PI / 3); g.beginPath(); g.ellipse(0, 0, r, r * 0.34, 0, 0, TAU); g.stroke();
          g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(Math.cos(sp + i * 2) * r, Math.sin(sp + i * 2) * r * 0.34, 6, 0, TAU); g.fill(); g.restore(); }
        g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 10 + 20 * k, 0, TAU); g.fill();
      } },
    /* 05 World & Cultures: a compass rose spins while a globe grows and zooms toward you. */
    5: { end: '#08243a', draw(g, W, H, k, x, y) {
        g.fillStyle = 'rgba(6,22,36,' + (0.4 + 0.5 * (1 - k)) + ')'; g.fillRect(0, 0, W, H);
        const cx = x + (W / 2 - x) * ease(k), cy = y + (H / 2 - y) * ease(k), R = 60 + Math.max(W, H) * 0.7 * k * k;
        g.fillStyle = '#2b6f9e'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4;
        const rot = performance.now() / 400;
        for (let m = 0; m < 12; m++) { const ph = Math.cos(rot + m * Math.PI / 6); g.beginPath(); g.ellipse(cx, cy, Math.abs(ph) * R, R, 0, 0, TAU); g.stroke(); }
        for (let p = -2; p <= 2; p++) { g.beginPath(); g.ellipse(cx, cy + p * R / 3, R * Math.cos(p / 3 * 1.2), R * 0.12, 0, 0, TAU); g.stroke(); }
        g.restore();
        g.save(); g.translate(cx, cy); g.rotate(rot * 3 * (1 + k)); g.fillStyle = '#d8b46a';
        for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -R * 1.25); g.lineTo(10, 0); g.lineTo(-10, 0); g.closePath(); g.fill(); }
        g.restore();
      } },
    /* 06 Sports & Champions: stadium floodlights switch on in sequence and track lanes launch forward. */
    6: { end: '#04140a', draw(g, W, H, k) {
        g.fillStyle = '#040a12'; g.fillRect(0, 0, W, H);
        const hz = H * 0.42; g.fillStyle = '#0f3d22'; g.fillRect(0, hz, W, H - hz);
        const lanes = 8, off = (k * k * 6) % 1;
        g.fillStyle = '#b44a2e'; g.beginPath(); g.moveTo(W * 0.44, hz); g.lineTo(W * 0.56, hz); g.lineTo(W * 1.1, H); g.lineTo(-W * 0.1, H); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2;
        for (let i = 0; i <= lanes; i++) { const t = i / lanes; g.beginPath(); g.moveTo(W * (0.44 + 0.12 * t), hz); g.lineTo(W * (-0.1 + 1.2 * t), H); g.stroke(); }
        for (let j = 0; j < 10; j++) { const d = ((j / 10 + off) % 1), yy = hz + (H - hz) * d * d; g.globalAlpha = d; g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
        g.globalAlpha = 1;
        [0.12, 0.32, 0.68, 0.88].forEach((fx, i) => { const on = k > 0.1 + i * 0.12; const lx = W * fx, ly = H * 0.12;
          g.fillStyle = '#333c48'; g.fillRect(lx - 2, ly, 4, hz - ly);
          g.fillStyle = on ? '#fffbe8' : '#3b4452'; g.fillRect(lx - 26, ly - 14, 52, 16);
          if (on) { const gl = g.createRadialGradient(lx, ly, 4, lx, ly + H * 0.3, H * 0.6); gl.addColorStop(0, 'rgba(255,250,220,.55)'); gl.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); } });
      } },
    /* 07 People & Legacies: a lantern glows and portrait frames cascade past it. */
    7: { end: '#140d06', init: (W, H) => ({ fr: Array.from({ length: 16 }, () => ({ x: rnd(0, W), y: rnd(-H, 0), w: rnd(50, 110), v: rnd(0.6, 1.4) })) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = '#0e0905'; g.fillRect(0, 0, W, H);
        const lx = x + (W / 2 - x) * ease(k), ly = y + (H / 2 - y) * ease(k), R = 80 + Math.max(W, H) * k;
        const gl = g.createRadialGradient(lx, ly, 6, lx, ly, R); gl.addColorStop(0, 'rgba(255,200,110,.95)'); gl.addColorStop(0.4, 'rgba(200,130,50,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gl; g.fillRect(0, 0, W, H);
        s.fr.forEach(f => { const yy = f.y + (H * 2) * k * f.v, h = f.w * 1.3;
          g.fillStyle = '#d8b46a'; g.fillRect(f.x - 4, yy - 4, f.w + 8, h + 8); g.fillStyle = '#2a1c10'; g.fillRect(f.x, yy, f.w, h);
          g.fillStyle = '#6b5236'; g.beginPath(); g.arc(f.x + f.w / 2, yy + h * 0.38, f.w * 0.2, 0, TAU); g.fill(); g.fillRect(f.x + f.w * 0.25, yy + h * 0.6, f.w * 0.5, h * 0.4); });
        g.fillStyle = '#c89b4a'; g.fillRect(lx - 14, ly - 30, 28, 6); g.fillStyle = 'rgba(255,220,150,.9)'; g.fillRect(lx - 11, ly - 24, 22, 34); g.fillStyle = '#c89b4a'; g.fillRect(lx - 14, ly + 10, 28, 6);
      } },
    /* 08 Library & Connections: book pages riffle from the centre and a scroll unrolls over the screen. */
    8: { end: '#f1e6cc', draw(g, W, H, k) {
        g.fillStyle = '#1b130b'; g.fillRect(0, 0, W, H);
        const cx = W / 2, cy = H / 2, pw = Math.min(W * 0.36, 320), ph = pw * 1.3;
        g.fillStyle = '#5a3a22'; g.fillRect(cx - pw - 10, cy - ph / 2 - 10, pw * 2 + 20, ph + 20);
        g.fillStyle = '#efe3c4'; g.fillRect(cx - pw, cy - ph / 2, pw * 2, ph);
        const flips = 7;
        for (let i = 0; i < flips; i++) { const t = Math.min(1, Math.max(0, k * 1.6 - i * 0.1)), a = t * Math.PI, w = Math.cos(a) * pw;
          g.fillStyle = i % 2 ? '#e6d6ae' : '#f6edd6'; g.strokeStyle = 'rgba(90,58,34,.4)';
          g.beginPath(); g.moveTo(cx, cy - ph / 2); g.lineTo(cx + w, cy - ph / 2 - Math.sin(a) * 18); g.lineTo(cx + w, cy + ph / 2 - Math.sin(a) * 18); g.lineTo(cx, cy + ph / 2); g.closePath(); g.fill(); g.stroke(); }
        const u = Math.max(0, (k - 0.5) / 0.5), sh = H * ease(u);
        if (u > 0) { g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, W, sh); g.fillStyle = '#8a5a2b'; g.fillRect(0, sh - 10, W, 20); }
      } },
    /* 09 At the Table: a hearth glows warm and steam rises and shimmers up the screen. */
    9: { end: '#2a1206', init: (W, H) => ({ p: Array.from({ length: 70 }, () => ({ x: rnd(W * 0.25, W * 0.75), y: rnd(H * 0.6, H), r: rnd(18, 60), v: rnd(0.4, 1.2), ph: rnd(0, 6) })) }),
      draw(g, W, H, k, x, y, s) {
        const gl = g.createLinearGradient(0, H, 0, 0); gl.addColorStop(0, '#7a2e0c'); gl.addColorStop(0.35 + 0.3 * k, '#2a1206'); gl.addColorStop(1, '#120804');
        g.fillStyle = gl; g.fillRect(0, 0, W, H);
        const em = g.createRadialGradient(W / 2, H, 10, W / 2, H, H * (0.4 + 0.6 * k)); em.addColorStop(0, 'rgba(255,170,70,.9)'); em.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = em; g.fillRect(0, 0, W, H);
        s.p.forEach(q => { const yy = q.y - H * 1.2 * k * q.v, xx = q.x + Math.sin(k * 8 + q.ph) * 30;
          g.fillStyle = 'rgba(255,240,225,' + (0.08 + 0.12 * (1 - k)) + ')'; g.beginPath(); g.arc(xx, yy, q.r * (1 + k), 0, TAU); g.fill(); });
      } }
  };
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
