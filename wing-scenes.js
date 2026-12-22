/* T33-P2 wing scenes: one entry animation for each of the 21 wings, drawn on a canvas for about a second.
   The Hall of Doors (atrium-doors.js) plays a wing's scene before it opens the wing; wing-entry.js plays it the first time a visitor
   reaches any page of that wing in a tab session. Every scene ends on its own wing's shade (END, written by scripts/build_campus.py),
   so the page that opens next starts from the same colour. */
(function () {
  'use strict';
  const TAU = Math.PI * 2, ease = t => 1 - Math.pow(1 - t, 3), rnd = (a, b) => a + Math.random() * (b - a);
  const END = { 1: '#1a3547', 2: '#1e3b43', 3: '#213e40', 4: '#1e432d', 5: '#333d24', 6: '#4b3816', 7: '#2e2041', 8: '#40212c', 9: '#46351b', 10: '#1d2f44', 11: '#204036', 12: '#214024', 13: '#3c3d24', 14: '#43231e', 15: '#412032', 16: '#2e3928', 17: '#443c1d', 18: '#473c1a', 19: '#4b3516', 20: '#3e232e', 21: '#323b26' };
  const S = {
    /* 01 Cosmos & Astronomy: stars stream out of the door and stretch into hyperspace lines. */
    1: { init: (W, H) => ({ st: Array.from({ length: 360 }, () => ({ a: rnd(0, TAU), r: rnd(0, 40), z: Math.random(), c: Math.random() < 0.18 ? '#ffd27a' : (Math.random() < 0.5 ? '#9fe8ff' : '#ffffff') })) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = 'rgba(4,7,15,' + (0.3 + 0.5 * (1 - k)) + ')'; g.fillRect(0, 0, W, H);
        const cx = x + (W / 2 - x) * ease(k), cy = y + (H / 2 - y) * ease(k), sp = 2 + 55 * k * k * k; g.lineCap = 'round';
        s.st.forEach(q => { const r0 = q.r; q.r += sp * (0.4 + q.z) * (1 + q.r / 220); if (q.r > Math.hypot(W, H)) { q.r = rnd(0, 30); return; }
          g.strokeStyle = q.c; g.globalAlpha = Math.min(1, 0.25 + q.r / 300); g.lineWidth = 0.6 + q.z * 1.6 * (0.5 + k);
          g.beginPath(); g.moveTo(cx + Math.cos(q.a) * r0, cy + Math.sin(q.a) * r0); g.lineTo(cx + Math.cos(q.a) * q.r, cy + Math.sin(q.a) * q.r); g.stroke(); });
        g.globalAlpha = 1;
      } },
    /* 02 Matter, Physics & Chemistry: a blueprint grid expands from the door and an atom spins up. */
    2: { draw(g, W, H, k, x, y) {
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
    /* 03 Wildlife, Fossils & Natural History: fern fronds part like a forest opening and a trail of footprints walks in. */
    3: { init: (W, H) => ({ l: Array.from({ length: 44 }, () => ({ x: rnd(0, W), y: rnd(0, H), a: rnd(0, TAU), s: rnd(30, 90), v: rnd(0.5, 1.5) })) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = '#08201c'; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 10; i++) { const t = i / 10; if (k < t * 0.8) break; const fx = W / 2 + (i % 2 ? 18 : -18), fy = H - H * 0.55 * t;
          g.fillStyle = 'rgba(200,170,110,.75)'; g.beginPath(); g.ellipse(fx, fy, 9, 14, 0, 0, TAU); g.fill();
          for (let d = -1; d <= 1; d++) { g.beginPath(); g.arc(fx + d * 7, fy - 17, 4, 0, TAU); g.fill(); } }
        s.l.forEach(q => { const r = q.s * (0.6 + ease(k)), px = q.x + (q.x - W / 2) * k * 0.9, py = q.y + (q.y - H / 2) * k * 0.9;
          g.save(); g.translate(px, py); g.rotate(q.a + k * q.v); g.fillStyle = q.v > 1 ? '#3f8f5a' : '#2f6f4a';
          g.beginPath(); g.ellipse(0, 0, r * 0.35, r, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(180,230,190,.5)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r); g.stroke(); g.restore(); });
      } },
    /* 04 Discovery, Computing & Innovation: circuit traces grow out of the door and light up a chip. */
    4: { init: (W, H, x, y) => ({ t: Array.from({ length: 26 }, (_, i) => { const p = [[x, y]]; let cx = x, cy = y, d = i % 4;
          for (let j = 0; j < 7; j++) { const L = rnd(40, 140); if (d === 0) cx += L; else if (d === 1) cy += L; else if (d === 2) cx -= L; else cy -= L; p.push([cx, cy]); d = (d + (Math.random() < 0.5 ? 1 : 3)) % 4; }
          return p; }) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = '#071a14'; g.fillRect(0, 0, W, H); g.lineWidth = 2.5; g.lineCap = 'round';
        s.t.forEach((p, i) => { const n = (p.length - 1) * Math.min(1, ease(k) * 1.15), j = Math.floor(n), f = n % 1;
          g.strokeStyle = i % 3 ? '#4fd39a' : '#9ff5c8'; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(p[0][0], p[0][1]);
          for (let m = 1; m <= j; m++) g.lineTo(p[m][0], p[m][1]);
          if (j < p.length - 1) g.lineTo(p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f);
          g.stroke(); const e = p[Math.min(p.length - 1, Math.ceil(n))]; g.globalAlpha = 1; g.fillStyle = '#ffd27a'; g.fillRect(e[0] - 4, e[1] - 4, 8, 8); });
        const cs = 40 + 30 * k; g.fillStyle = '#0d2a21'; g.strokeStyle = '#9ff5c8'; g.lineWidth = 2; g.fillRect(x - cs / 2, y - cs / 2, cs, cs); g.strokeRect(x - cs / 2, y - cs / 2, cs, cs);
      } },
    /* 05 World & Cultures: a compass rose spins while a globe grows and zooms toward you. */
    5: { draw(g, W, H, k, x, y) {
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
    6: { draw(g, W, H, k) {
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
    7: { init: (W, H) => ({ fr: Array.from({ length: 16 }, () => ({ x: rnd(0, W), y: rnd(-H, 0), w: rnd(50, 110), v: rnd(0.6, 1.4) })) }),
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
    /* 08 Library, Language & Connections: book pages riffle from the centre and a scroll unrolls over the screen. */
    8: { draw(g, W, H, k) {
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
    9: { init: (W, H) => ({ p: Array.from({ length: 70 }, () => ({ x: rnd(W * 0.25, W * 0.75), y: rnd(H * 0.6, H), r: rnd(18, 60), v: rnd(0.4, 1.2), ph: rnd(0, 6) })) }),
      draw(g, W, H, k, x, y, s) {
        const gl = g.createLinearGradient(0, H, 0, 0); gl.addColorStop(0, '#7a2e0c'); gl.addColorStop(0.35 + 0.3 * k, '#2a1206'); gl.addColorStop(1, '#120804');
        g.fillStyle = gl; g.fillRect(0, 0, W, H);
        const em = g.createRadialGradient(W / 2, H, 10, W / 2, H, H * (0.4 + 0.6 * k)); em.addColorStop(0, 'rgba(255,170,70,.9)'); em.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = em; g.fillRect(0, 0, W, H);
        s.p.forEach(q => { const yy = q.y - H * 1.2 * k * q.v, xx = q.x + Math.sin(k * 8 + q.ph) * 30;
          g.fillStyle = 'rgba(255,240,225,' + (0.08 + 0.12 * (1 - k)) + ')'; g.beginPath(); g.arc(xx, yy, q.r * (1 + k), 0, TAU); g.fill(); });
      } },
    /* 10 Earth, Oceans & Climate: layers of ocean swell rise and the sun sinks below the waves. */
    10: { draw(g, W, H, k) {
        const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0a1830'); sky.addColorStop(1, '#1d4f7a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(255,236,190,' + (0.85 * (1 - k)) + ')'; g.beginPath(); g.arc(W * 0.76, H * (0.2 + 0.4 * k), 36, 0, TAU); g.fill();
        const t = performance.now() / 600;
        ['#2a6fa8', '#1f5a8f', '#174a7a', '#123c66'].forEach((c, i) => { const lvl = H * (1.05 - ease(k) * (0.55 + i * 0.15)); g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
          for (let px = 0; px <= W + 16; px += 16) g.lineTo(px, lvl + Math.sin(px / 90 + t * (1 + i * 0.3) + i) * (14 + i * 4)); g.lineTo(W, H); g.closePath(); g.fill(); });
      } },
    /* 11 Human Body, Mind & Medicine: a heartbeat trace runs across a monitor grid and the room pulses with it. */
    11: { draw(g, W, H, k) {
        g.fillStyle = '#061612'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(143,227,200,.12)'; g.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 24) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, H); g.stroke(); }
        for (let gy = 0; gy < H; gy += 24) { g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke(); }
        const cy = H / 2, end = W * Math.min(1, ease(k) * 1.05), B = 260; g.strokeStyle = '#8fe3c8'; g.lineWidth = 3; g.shadowColor = '#8fe3c8'; g.shadowBlur = 12;
        g.beginPath(); g.moveTo(0, cy);
        for (let px = 0; px < end; px += 3) { const ph = (px % B) / B; let dy = 0;
          if (ph > 0.30 && ph < 0.36) dy = -10 * Math.sin((ph - 0.30) / 0.06 * Math.PI);
          else if (ph >= 0.42 && ph < 0.45) dy = 14 * (ph - 0.42) / 0.03; else if (ph >= 0.45 && ph < 0.48) dy = 14 - 104 * (ph - 0.45) / 0.03;
          else if (ph >= 0.48 && ph < 0.52) dy = -90 + 110 * (ph - 0.48) / 0.04; else if (ph >= 0.52 && ph < 0.55) dy = 20 - 20 * (ph - 0.52) / 0.03;
          else if (ph > 0.64 && ph < 0.74) dy = -16 * Math.sin((ph - 0.64) / 0.10 * Math.PI);
          g.lineTo(px, cy + dy); }
        g.stroke(); g.shadowBlur = 0;
        const beat = Math.max(0, Math.sin(k * Math.PI * 4)), gl = g.createRadialGradient(W / 2, cy, 10, W / 2, cy, H * 0.6);
        gl.addColorStop(0, 'rgba(244,165,151,' + (0.35 * beat) + ')'); gl.addColorStop(1, 'rgba(244,165,151,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      } },
    /* 12 Engineering, Aviation & Megastructures: a steel truss bridge is drawn bay by bay as an airliner crosses the blueprint. */
    12: { draw(g, W, H, k) {
        g.fillStyle = '#0a2238'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(160,215,255,.18)'; g.lineWidth = 1;
        for (let gx = 0; gx < W; gx += 32) { g.beginPath(); g.moveTo(gx, 0); g.lineTo(gx, H); g.stroke(); }
        for (let gy = 0; gy < H; gy += 32) { g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke(); }
        const base = H * 0.78, top = H * 0.5, n = 12, seg = W / n, shown = n * ease(Math.min(1, k * 1.2)), reach = Math.min(W, shown * seg);
        g.strokeStyle = '#cfe8ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, base); g.lineTo(reach, base); g.moveTo(0, top); g.lineTo(reach, top); g.stroke();
        for (let i = 0; i < shown; i++) { const a = i * seg, b = a + seg; g.beginPath(); g.moveTo(a, base); g.lineTo(a, top); if (i % 2) { g.moveTo(a, base); g.lineTo(b, top); } else { g.moveTo(a, top); g.lineTo(b, base); } g.stroke(); }
        g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(reach, (base + top) / 2, 8, 0, TAU); g.fill();
        const ax = -120 + (W + 240) * k, ay = H * 0.24; g.fillStyle = 'rgba(220,235,255,.9)';
        g.beginPath(); g.moveTo(ax + 60, ay); g.lineTo(ax - 50, ay - 8); g.lineTo(ax - 50, ay + 8); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(ax + 5, ay); g.lineTo(ax - 20, ay - 40); g.lineTo(ax - 30, ay - 40); g.lineTo(ax - 15, ay); g.lineTo(ax - 30, ay + 40); g.lineTo(ax - 20, ay + 40); g.closePath(); g.fill();
      } },
    /* 13 Time Machine & Chronicles: brass clock gears turn faster and fold into a temporal vortex. */
    13: { init: (W, H) => ({ gears: Array.from({ length: 9 }, (_, i) => ({ r: 40 + i * 34, n: 10 + i * 3, dir: i % 2 ? 1 : -1 })) }),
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
    /* 14 Visual Arts & World Museum of Antiquities: a gilt frame flies out of the door until the painting inside fills the screen. */
    14: { draw(g, W, H, k, x, y) {
        g.fillStyle = '#160b0a'; g.fillRect(0, 0, W, H);
        const s = ease(k), fw = 80 + W * 1.25 * s * s, fh = fw * 0.72, cx = x + (W / 2 - x) * s, cy = y + (H / 2 - y) * s;
        const bg = g.createLinearGradient(cx - fw / 2, cy - fh / 2, cx + fw / 2, cy + fh / 2); bg.addColorStop(0, '#5a3a2c'); bg.addColorStop(0.5, '#b9876a'); bg.addColorStop(1, '#3a2420');
        g.fillStyle = bg; g.fillRect(cx - fw / 2, cy - fh / 2, fw, fh);
        const cw = fw * 0.12; g.fillStyle = 'rgba(238,224,200,.88)'; g.fillRect(cx - cw / 2, cy - fh * 0.32, cw, fh * 0.64);
        g.fillRect(cx - cw * 0.8, cy - fh * 0.36, cw * 1.6, fh * 0.05); g.fillRect(cx - cw * 0.8, cy + fh * 0.31, cw * 1.6, fh * 0.05);
        g.strokeStyle = 'rgba(120,90,70,.5)'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { const fx = cx - cw / 2 + cw * i / 5; g.beginPath(); g.moveTo(fx, cy - fh * 0.32); g.lineTo(fx, cy + fh * 0.32); g.stroke(); }
        const b = Math.max(10, fw * 0.06); g.strokeStyle = '#d8b46a'; g.lineWidth = b; g.strokeRect(cx - fw / 2 - b / 2, cy - fh / 2 - b / 2, fw + b, fh + b);
        g.strokeStyle = '#8a6a2f'; g.lineWidth = 2; g.strokeRect(cx - fw / 2, cy - fh / 2, fw, fh);
      } },
    /* 15 Screen, Awards & Prizes: film sprockets roll past a 3-2-1 leader countdown under a spotlight. */
    15: { draw(g, W, H, k) {
        g.fillStyle = '#120a10'; g.fillRect(0, 0, W, H); const off = (k * 1400) % 80;
        [H * 0.1, H * 0.9].forEach(yy => { g.fillStyle = '#2b1626'; g.fillRect(0, yy - 28, W, 56); g.fillStyle = '#ecb2d2'; for (let px = -80 + off; px < W; px += 80) g.fillRect(px, yy - 10, 28, 20); });
        const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.26; g.strokeStyle = 'rgba(236,178,210,.6)'; g.lineWidth = 3;
        g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, R * 0.8, 0, TAU); g.stroke();
        g.fillStyle = 'rgba(236,178,210,.25)'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * ((k * 3) % 1)); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx - R, cy); g.lineTo(cx + R, cy); g.moveTo(cx, cy - R); g.lineTo(cx, cy + R); g.stroke();
        g.fillStyle = '#f6e7f0'; g.font = 'bold ' + Math.round(R * 0.7) + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(3 - Math.min(2, Math.floor(k * 3))), cx, cy);
        const gl = g.createRadialGradient(cx, 0, 10, cx, H * 0.6, H); gl.addColorStop(0, 'rgba(255,236,200,' + (0.5 * k) + ')'); gl.addColorStop(1, 'rgba(255,236,200,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      } },
    /* 16 Conquerors, Empires & Military History: campaign arrows sweep across a parchment map. */
    16: { init: (W, H) => ({ c: Array.from({ length: 12 }, () => [rnd(0, W), rnd(0, H), rnd(40, 160), rnd(20, 80), rnd(0, 3)]),
          a: Array.from({ length: 7 }, () => ({ x: rnd(W * 0.08, W * 0.4), y: rnd(H * 0.2, H * 0.8), dx: rnd(W * 0.3, W * 0.5), dy: rnd(-H * 0.25, H * 0.25), c: Math.random() < 0.5 ? '#9a3426' : '#2f4f7a' })) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = '#d9c79e'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(90,70,40,.28)'; g.lineWidth = 1.2;
        s.c.forEach(c => { g.beginPath(); g.ellipse(c[0], c[1], c[2], c[3], c[4], 0, TAU); g.stroke(); });
        s.a.forEach((q, i) => { const t = ease(Math.min(1, Math.max(0, k * 1.4 - i * 0.06))); if (t <= 0) return;
          const ex = q.x + q.dx * t, ey = q.y + q.dy * t; g.strokeStyle = q.c; g.lineWidth = 10; g.lineCap = 'round';
          g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + q.dx * t * 0.5, q.y + q.dy * t * 0.5 - 30 * t, ex, ey); g.stroke();
          g.fillStyle = q.c; g.save(); g.translate(ex, ey); g.rotate(Math.atan2(ey - (q.y + q.dy * t * 0.5 - 30 * t), ex - (q.x + q.dx * t * 0.5))); g.beginPath(); g.moveTo(22, 0); g.lineTo(-8, -16); g.lineTo(-8, 16); g.closePath(); g.fill(); g.restore(); });
        g.strokeStyle = '#6b4a22'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
      } },
    /* 17 Global Brands & Industry: a market chart builds bar by bar over a scrolling ticker. */
    17: { init: () => ({ b: Array.from({ length: 18 }, () => rnd(0.2, 1)) }),
      draw(g, W, H, k, x, y, s) {
        g.fillStyle = '#14110a'; g.fillRect(0, 0, W, H); const n = s.b.length, bw = W * 0.8 / (n * 1.3), base = H * 0.82;
        s.b.forEach((v, i) => { const h = H * 0.6 * v * ease(Math.max(0, Math.min(1, k * 1.3 - i * 0.02))), bx = W * 0.1 + i * bw * 1.3; g.fillStyle = i % 4 ? '#ecd57f' : '#fff0b8'; g.fillRect(bx, base - h, bw, h); });
        g.strokeStyle = '#ecd57f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, base); g.lineTo(W, base); g.stroke();
        g.fillStyle = 'rgba(236,213,127,.9)'; g.font = '600 16px ui-monospace,monospace'; g.textBaseline = 'middle';
        const tick = 'OPEN · TRADE · BUILD · SHIP · GROW · ', tw = g.measureText(tick).width, off = (k * 900) % tw; for (let px = -tw + off; px < W; px += tw) g.fillText(tick, px, H * 0.92);
      } },
    /* 18 Destinations & Journeys: a flight path arcs across a dusk sky and the clouds part for the plane. */
    18: { init: (W, H) => ({ cl: Array.from({ length: 14 }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(40, 120), d: Math.random() < 0.5 ? -1 : 1 })) }),
      draw(g, W, H, k, x, y, s) {
        const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1d2c4a'); sky.addColorStop(1, '#d9a86a'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        const x0 = W * 0.08, y0 = H * 0.8, x1 = W * 0.92, y1 = H * 0.3, mx = W / 2, my = H * 0.05, t = ease(k), B = (u, a, b, c) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
        g.setLineDash([10, 10]); g.strokeStyle = 'rgba(255,246,220,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0);
        for (let i = 1; i <= 40 * t; i++) { const u = i / 40; g.lineTo(B(u, x0, mx, x1), B(u, y0, my, y1)); } g.stroke(); g.setLineDash([]);
        const px = B(t, x0, mx, x1), py = B(t, y0, my, y1), ang = Math.atan2(2 * (1 - t) * (my - y0) + 2 * t * (y1 - my), 2 * (1 - t) * (mx - x0) + 2 * t * (x1 - mx));
        g.save(); g.translate(px, py); g.rotate(ang); g.fillStyle = '#fff6dc'; g.beginPath(); g.moveTo(26, 0); g.lineTo(-20, -5); g.lineTo(-20, 5); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(4, 0); g.lineTo(-8, -22); g.lineTo(-13, -22); g.lineTo(-6, 0); g.lineTo(-13, 22); g.lineTo(-8, 22); g.closePath(); g.fill(); g.restore();
        s.cl.forEach(c => { const cx = c.x + c.d * W * 0.6 * t; g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(cx, c.y, c.r, 0, TAU); g.arc(cx + c.r * 0.8, c.y + c.r * 0.2, c.r * 0.7, 0, TAU); g.fill(); });
        g.fillStyle = '#ffd27a'; [[x0, y0], [x1, y1]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], 7, 0, TAU); g.fill(); });
      } },
    /* 19 Motorsport, Cycling & Endurance: five start lights come on, go out, and a chequered flag sweeps through the speed lines. */
    19: { draw(g, W, H, k) {
        g.fillStyle = '#0b0d10'; g.fillRect(0, 0, W, H); const cx = W / 2;
        if (k < 0.6) { const lit = Math.min(5, Math.floor(k / 0.5 * 6)), gw = Math.min(340, W * 0.86), sp = gw / 5;
          g.fillStyle = '#1b1f26'; g.fillRect(cx - gw / 2, H * 0.32, gw, 70);
          for (let i = 0; i < 5; i++) { g.fillStyle = i < lit ? '#ff2d2d' : '#3a2020'; g.beginPath(); g.arc(cx - gw / 2 + sp * (i + 0.5), H * 0.32 + 35, Math.min(22, sp * 0.36), 0, TAU); g.fill(); } }
        else { const u = (k - 0.6) / 0.4; g.strokeStyle = 'rgba(255,198,116,.8)'; g.lineWidth = 2;
          for (let i = 0; i < 70; i++) { const yy = (i * 97) % H, len = W * 0.2 + W * u, xx = W - ((i * 53 + u * W * 3) % (W + len)); g.globalAlpha = 0.3 + ((i * 37) % 70) / 100; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + len * 0.3, yy); g.stroke(); }
          g.globalAlpha = 1; const sq = Math.max(20, W / 24), fx = -W + W * 2 * ease(u);
          for (let r = 0; r * sq < H; r++) for (let c = 0; c * sq < W; c++) { if ((r + c) % 2) continue; g.fillStyle = '#f4f4f4'; g.fillRect(fx + c * sq, r * sq, sq, sq); } }
      } },
    /* 20 Music, Theatre & Performing Arts: velvet curtains part and a gold spotlight sweeps the stage. */
    20: { draw(g, W, H, k) {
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
    /* 21 Laws, Treaties & World Order: the scales settle, the clauses are written and a wax seal presses onto the treaty. */
    21: { draw(g, W, H, k) {
        g.fillStyle = '#10140f'; g.fillRect(0, 0, W, H); const pw = Math.min(W * 0.5, 420), ph = pw * 1.25, px = W / 2 - pw / 2, py = H / 2 - ph / 2 + 30;
        g.fillStyle = '#efe6cf'; g.fillRect(px, py, pw, ph); g.fillStyle = 'rgba(60,50,30,.55)';
        for (let i = 0, n = Math.floor(14 * Math.min(1, k * 1.5)); i < n; i++) g.fillRect(px + pw * 0.1, py + ph * 0.12 + i * ph * 0.05, pw * (i % 3 === 2 ? 0.5 : 0.8), 3);
        const cx = W / 2, top = py - 70, tilt = Math.sin(k * TAU * 1.5) * 0.12 * (1 - k); g.strokeStyle = '#c4d9a6'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(cx, top - 30); g.lineTo(cx, top + 30); g.stroke(); g.save(); g.translate(cx, top - 20); g.rotate(tilt);
        g.beginPath(); g.moveTo(-90, 0); g.lineTo(90, 0); g.stroke();
        [-90, 90].forEach(sx => { g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx - 20, 36); g.moveTo(sx, 0); g.lineTo(sx + 20, 36); g.stroke(); g.beginPath(); g.arc(sx, 36, 22, 0, Math.PI); g.stroke(); });
        g.restore();
        const sd = Math.min(1, Math.max(0, (k - 0.45) / 0.3)), sr = 48 * (1.8 - 0.8 * sd), sx = px + pw * 0.72, sy = py + ph * 0.8 - (1 - sd) * 200;
        g.globalAlpha = Math.min(1, sd * 2); g.fillStyle = '#8f1f22'; g.beginPath();
        for (let i = 0; i < 16; i++) { const a = i * TAU / 16, rr = sr * (i % 2 ? 0.92 : 1); g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } g.closePath(); g.fill();
        g.strokeStyle = '#d8b46a'; g.lineWidth = 2; g.beginPath(); g.arc(sx, sy, sr * 0.6, 0, TAU); g.stroke(); g.globalAlpha = 1;
      } },
  };
  Object.keys(S).forEach(n => { S[n].end = END[n] || '#0b1021'; });
  /* Plays scene n on a fixed canvas. mode 'go': ends by loading url. mode 'reveal': ends by fading the canvas away to show the page. */
  function play(n, opt) {
    const sc = S[n]; if (!sc) return null;
    opt = opt || {};
    const c = document.createElement('canvas'); c.className = 'portal-tunnel lll-wing-scene'; c.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    c.width = W * dpr; c.height = H * dpr; c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483000;pointer-events:none;transition:opacity .38s cubic-bezier(.23,1,.32,1)';
    document.body.appendChild(c);
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const x = opt.x == null ? W / 2 : opt.x, y = opt.y == null ? H / 2 : opt.y;
    const st = sc.init ? sc.init(W, H, x, y) : {}, t0 = performance.now(), D = sc.dur || 1100;
    let done = false; setTimeout(() => finish(), D + 900);
    function finish() {
      if (done) return; done = true;
      if (opt.url) { location.href = opt.url; return; }
      c.style.opacity = '0'; setTimeout(() => c.remove(), 420); if (opt.onend) opt.onend();
    }
    (function step(now) {
      if (done) return;
      const k = Math.max(0, Math.min(1, (now - t0) / D));
      try { g.save(); sc.draw(g, W, H, k, x, y, st); g.restore(); } catch (e) { finish(); return; }
      if (k > 0.84) { g.fillStyle = sc.end; g.globalAlpha = (k - 0.84) / 0.16; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (k < 1) requestAnimationFrame(step); else finish();
    })(t0);
    return { canvas: c, skip: finish };
  }
  window.LLL_WING_SCENES = { scenes: S, end: END, play: play };
})();
