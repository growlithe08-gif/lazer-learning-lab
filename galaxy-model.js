/* A model of the Milky Way built from published measurements; shared by the 3D room, the flat view, the sky strip and the pictures.
   Plane axes in kiloparsecs, centre at 0: x points to the Sun, y points the way the Sun moves, z is north. Seen from the north the galaxy turns clockwise.
   Arms: Reid and others (2019), table 2: ln(R / Rk) = -(b - bk) tan p, with b the angle from the Sun's direction and a different pitch p on each side of bk.
   "seen" is the range of b where the arm was measured; the rest is the same curve carried on. Bar: 5.0 kpc half-length, 28 to 33 degrees
   (Bland-Hawthorn and Gerhard 2016). Disc scale length 2.6 kpc, thin disc 0.3 kpc, thick disc 0.9 kpc (same review). The single stars are random draws. */
(function (root) {
  'use strict';
  var D = Math.PI / 180, R0 = 8.15, LY = 3261.56, BAR = { half: 5.0, angle: 30 }, h = 2.6;
  var ARMS = [
    { id: 'norma', name: 'Norma Arm', bk: 18, rk: 4.46, p1: -1.0, p2: 19.5, w: 0.14, seen: [5, 54], b: [-34, 70] }, { id: 'norma', name: 'Outer Arm', bk: 18, rk: 12.24, p1: 3.0, p2: 9.4, w: 0.65, seen: [-16, 71], b: [-60, 326] },
    { id: 'scutum', name: 'Scutum–Centaurus Arm', bk: 23, rk: 4.91, p1: 14.1, p2: 12.1, w: 0.23, seen: [0, 104], b: [-235, 132] }, { id: 'sagittarius', name: 'Sagittarius–Carina Arm', bk: 24, rk: 6.04, p1: 17.1, p2: 1.0, w: 0.27, seen: [2, 97], b: [-150, 175] },
    { id: 'local', name: 'Local Arm', bk: 9, rk: 8.26, p1: 11.4, p2: 11.4, w: 0.31, seen: [-8, 34], b: [-24, 66] }, { id: 'perseus', name: 'Perseus Arm', bk: 40, rk: 8.87, p1: 10.3, p2: 8.7, w: 0.35, seen: [-23, 115], b: [-150, 330] }
  ];
  function armR(a, b) { return a.rk * Math.exp(-(b - a.bk) * D * Math.tan((b <= a.bk ? a.p1 : a.p2) * D)); }
  function armPoint(a, b) { var r = armR(a, b); return [r * Math.cos(b * D), r * Math.sin(b * D)]; }
  /* a seeded random source, so the galaxy looks the same on every visit */
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function gauss(r) { var u = 0, i; for (i = 0; i < 6; i++) u += r(); return (u - 3) / 0.7071; }
  /* smooth random clouds, for clumps of stars and dust */
  function h3(x, y, z) { var n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function vn(x, y, s) { var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var p = h3(a, b, s), q = h3(a + 1, b, s), r = h3(a, b + 1, s), t = h3(a + 1, b + 1, s); return p + (q - p) * u + (r - p) * v + (p - q - r + t) * u * v; }
  function fbm(x, y, s) { return (vn(x, y, s) * 0.5 + vn(x * 2.1 + 5, y * 2.1 + 5, s + 1) * 0.28 + vn(x * 4.3 + 9, y * 4.3 + 9, s + 2) * 0.22); }
  /* density on a grid of 0.125 kpc: arms, smooth disc, bar and gas */
  var N = 288, HALF = 18, CELL = 2 * HALF / N, grid = null;
  function build() {
    if (grid) return grid; var A = new Float32Array(N * N), i, j, cb = Math.cos(BAR.angle * D), sb = Math.sin(BAR.angle * D); ARMS.forEach(function (a) { for (var b = a.b[0]; b <= a.b[1]; b += 0.5) { var p = armPoint(a, b), r = Math.hypot(p[0], p[1]); if (r > 17.4 || r < 2.9) continue; var fade = 0.4 * Math.min(1, (b - a.b[0]) / 26, (a.b[1] - b) / 26, (r - 2.9) / 1.1), w = 0.26 + a.w * 0.6, ci = (p[0] + HALF) / CELL, cj = (p[1] + HALF) / CELL, k = Math.ceil(w * 2.6 / CELL), s = r * 0.5 * D / w * (a.id === 'local' ? 0.7 : 1) * fade; for (j = Math.max(0, Math.floor(cj - k)); j <= Math.min(N - 1, cj + k); j++) for (i = Math.max(0, Math.floor(ci - k)); i <= Math.min(N - 1, ci + k); i++) { var dx = (i + 0.5 - ci) * CELL, dy = (j + 0.5 - cj) * CELL; A[j * N + i] += s * Math.exp(-(dx * dx + dy * dy) / (2 * w * w)); } } });
    var S = new Float32Array(N * N), B = new Float32Array(N * N), H = new Float32Array(N * N), O = new Float32Array(N * N); for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = (i + 0.5) * CELL - HALF, y = (j + 0.5) * CELL - HALF, r = Math.hypot(x, y), q = j * N + i, u = x * cb + y * sb, v = -x * sb + y * cb, edge = r < 15 ? 1 : Math.max(0, 1 - (r - 15) / 2.5); var nz = 0.45 + 1.1 * fbm(x * 0.9 + 40, y * 0.9 + 40, 3); A[q] = Math.min(1.5, A[q] * nz * (0.35 + 0.95 * Math.exp(-r / 8))) * edge; S[q] = Math.exp(-r / h) * edge * (0.6 + 0.4 * Math.min(1, r / 4)) * (0.75 + 0.5 * fbm(x * 0.6 + 9, y * 0.6 + 9, 7)); B[q] = Math.exp(-Math.pow(Math.pow(Math.abs(u) / (BAR.half * 0.52), 2.4) + Math.pow(Math.abs(v) / 0.85, 2.4), 1 / 2.4) * 1.25) + 0.8 * Math.exp(-r * r / 1.6); var ins = Math.max(0.15, Math.min(1, (r - 1.6) / 2.4)); H[q] = ins * (0.16 + A[q] * 0.95) * Math.min(1, Math.exp(-(r - 11) / 5)) * edge; O[q] = ins * (A[q] + 0.22) * Math.exp(-r / 6); }
    return grid = { arm: A, disc: S, bar: B, gas: H, dust: O };
  }
  function at(f, x, y) { var i = Math.floor((x + HALF) / CELL), j = Math.floor((y + HALF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : f[j * N + i]; }
  /* n random points that follow one part of the model. kind: arm, disc, thick, bar, gas */
  function sample(kind, n, seed) {
    var g = build(), r = rng(seed), out = [], x, y, z, t = 0, w; while (out.length < n && t++ < n * 90) {
      x = (r() * 2 - 1) * (kind === 'bar' ? 5.6 : 17); y = (r() * 2 - 1) * (kind === 'bar' ? 5.6 : 17); var R = Math.hypot(x, y); if (R > 17) continue;
      w = kind === 'arm' ? at(g.arm, x, y) / 1.5 * (0.25 + 0.75 * Math.exp(-R / 9)) : kind === 'bar' ? at(g.bar, x, y) / 1.8 : kind === 'gas' ? at(g.gas, x, y) : at(g.disc, x, y) * 1.3 + 0.012; if (r() > w) continue;
      z = kind === 'bar' ? gauss(r) * (0.42 + 0.35 * Math.min(1, R / 1.8)) * Math.exp(-R / 6) : kind === 'thick' ? -Math.log(1 - r() * 0.99) * 0.9 * (r() < 0.5 ? -1 : 1) : kind === 'arm' ? gauss(r) * 0.09 : kind === 'gas' ? gauss(r) * (0.1 + R * 0.012) : -Math.log(1 - r() * 0.99) * 0.3 * (r() < 0.5 ? -1 : 1); out.push([x, y, z, r()]);
    } return out;
  }
  /* the plane as seen from the north, drawn on a canvas. o: { band, hi: arm id, scale: px per kpc, cx, cy } ; the Sun is below the centre */
  var PAL = { optical: [[150, 186, 255], [255, 214, 150]], infrared: [[255, 150, 84], [255, 222, 160]], radio: [[70, 214, 190], [40, 110, 120]], gamma: [[120, 96, 92], [255, 176, 128]] };
  function plan(g2, W, H, o) {
    var g = build(), band = o.band || 'optical', c = PAL[band], s = o.scale, im = g2.createImageData(W, H), d = im.data, q = 0, hiA = o.hi ? ARMS.filter(function (a) { return a.id === o.hi; }) : null, pts = null; if (hiA && hiA.length) { pts = []; hiA.forEach(function (a) { for (var b = a.b[0]; b <= a.b[1]; b += 2) pts.push(armPoint(a, b)); }); }
    for (var py = 0; py < H; py++) for (var px = 0; px < W; px++, q += 4) {
      var y = -(px - o.cx) / s, x = (py - o.cy) / s, a = at(g.arm, x, y), S = at(g.disc, x, y), B = at(g.bar, x, y), dust = 0, n; if (pts) { var m = 9; for (n = 0; n < pts.length; n++) { var e = Math.abs(pts[n][0] - x) + Math.abs(pts[n][1] - y); if (e < m) m = e; } a *= m < 1.0 ? 1.5 : 0.28; }
      if (band === 'optical') { var R = Math.hypot(x, y), k = 1 - 0.36 / Math.max(2, R); dust = Math.max(0, at(g.arm, x * k + y * 0.03, y * k - x * 0.03) - a * 0.5) * 1.5; }
      var u = band === 'radio' ? at(g.gas, x, y) * 0.9 : a * (band === 'infrared' ? 0.6 : 0.95), v = band === 'radio' ? S * 0.15 : S * 0.75 + B * 1.1, f = 1 - Math.min(0.78, dust), z0 = o.bare ? 0 : 1, r = 8 * z0 + (c[0][0] * u + c[1][0] * v) * f, G = 12 * z0 + (c[0][1] * u + c[1][1] * v) * f, b2 = 28 * z0 + (c[0][2] * u + c[1][2] * v) * f; d[q] = Math.min(255, r); d[q + 1] = Math.min(255, G); d[q + 2] = Math.min(255, b2); d[q + 3] = 255;
    } g2.putImageData(im, 0, 0); if (o.stars !== false) { var rr = rng(77), M = sample('arm', Math.round(W * H / 130), 5); M.forEach(function (p) { g2.fillStyle = band === 'radio' ? 'rgba(150,240,220,.35)' : band === 'infrared' ? 'rgba(255,214,170,.6)' : 'rgba(226,236,255,.7)'; var t = rr() < 0.06 ? 1.8 : 0.9; g2.fillRect(o.cx - p[1] * s, o.cy + p[0] * s, t, t); }); }
  }
  /* the sky from here: longitude 180 on the left through 0 in the middle to -180 on the right. The light is added up along every line of sight; in
     visible light the dust on the way dims it. A drawing made from this model, not a photograph. */
  function sky(g2, W, H, band, bmax) {
    var g = build(), im = g2.createImageData(W, H), d = im.data, q = 0, c = PAL[band], n = 74, i; for (var py = 0; py < H; py++) { var b = (0.5 - (py + 0.5) / H) * 2 * bmax * D, cb = Math.cos(b), sb = Math.sin(b); for (var px = 0; px < W; px++, q += 4) {
      var l = (180 - (px + 0.5) / W * 360) * D, cl = Math.cos(l), sl = Math.sin(l), I = 0, J = 0, tau = 0; for (i = 0; i < n; i++) { var s = 0.06 * Math.pow(1.085, i), ds = s * 0.085; if (s > 24) break; var x = R0 - s * cb * cl, y = s * cb * sl, z = Math.abs(s * sb), R = Math.hypot(x, y), T = band === 'optical' ? Math.exp(-tau) : 1; if (z < 6) { if (band === 'radio') I += at(g.gas, x, y) * Math.exp(-z / (0.13 + R * 0.01)) * ds * 1.15; else { I += (at(g.arm, x, y) * 0.5 * Math.exp(-z / 0.13) + at(g.disc, x, y) * 1.7 * Math.exp(-z / 0.32) + at(g.disc, x, y) * 0.08 * Math.exp(-z / 0.9)) * T * ds; J += at(g.bar, x, y) * Math.exp(-z / 0.62) * T * ds * 1.4; } } if (band === 'optical') { var o3 = Math.floor(i / 12), p = Math.max(0, fbm(l * (3.2 + o3 * 1.7) + 60 + o3 * 13, b * (13 + o3 * 5) + 60, 20 + o3) - 0.33) * 5; tau += at(g.dust, x, y) * Math.exp(-z / 0.11) * ds * 2.6 * p; } }
      if (band === 'gamma') { I *= 0.35; J *= 0.5; } var u = 1 - Math.exp(-I * (band === 'optical' ? 1.5 : 0.62)), v = 1 - Math.exp(-J * 0.6), r = 5 + c[0][0] * u + c[1][0] * v, G = 8 + c[0][1] * u + c[1][1] * v, b2 = 20 + c[0][2] * u + c[1][2] * v;
      if (band === 'gamma') { var ld = l / D, bd = Math.abs(b / D), wd = 20 * Math.sin(Math.min(1, bd / 50) * Math.PI * 0.86 + 0.32), e = Math.abs(ld) / Math.max(1, wd), f = bd < 50 ? Math.max(0, 1 - Math.pow(e, 6)) * (0.42 + 0.34 * Math.pow(Math.min(1, e), 5)) * Math.min(1, (50 - bd) / 5) : 0; r += 226 * f; G += 88 * f; b2 += 62 * f; } d[q] = Math.min(255, r); d[q + 1] = Math.min(255, G); d[q + 2] = Math.min(255, b2); d[q + 3] = 255; } } g2.putImageData(im, 0, 0);
  }
  /* rotation. G in kpc (km/s)^2 per solar mass. Visible matter: 6e10 solar masses of stars plus gas at 12% of that, in an exponential disc treated
     as a sphere (a simple estimate). Dark halo: the NFW shape Eilers and others fitted, concentration 12.8 and 7.25e11 solar masses; only its mass changes. */
  var GN = 4.30091e-6, MS = 6.7e10, CN = 12.8, fn = function (x) { return Math.log(1 + x) - x / (1 + x); }; function mStars(r) { var x = r / h; return MS * (1 - (1 + x) * Math.exp(-x)); } function vStars(r) { return Math.sqrt(GN * mStars(r) / r); } function vHalo(r, m) { if (m <= 0) return 0; var rv = 189 * Math.cbrt(m / 7.25e11), rs = rv / CN; return Math.sqrt(GN * m * fn(r / rs) / fn(CN) / r); } function vAll(r, m) { return Math.sqrt(Math.pow(vStars(r), 2) + Math.pow(vHalo(r, m), 2)); } function mass(r, v) { return v * v * r / GN; }
  root.LLL_GALAXY = { arms: ARMS, armR: armR, armPoint: armPoint, bar: BAR, R0: R0, LY: LY, sample: sample, plan: plan, sky: sky, rng: rng, pal: PAL, vStars: vStars, vHalo: vHalo, vAll: vAll, mass: mass, mStars: mStars, period: function (v) { return 2 * Math.PI * R0 / v * 977.79; } };
})(window);
