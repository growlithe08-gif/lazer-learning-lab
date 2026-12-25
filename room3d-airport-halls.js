/* Terminals modelled on their own real building instead of the shared hall: Jewel Changi (SIN), Heathrow Terminal 5 (LHR) and Haneda Terminal 3 (HND).
   Each entry gives room3d-airport.js its roof curve, glass front, floor, landmark and end walls. Facts and sources: airport-halls-data.js.
   Also here: the service booths every terminal shares (security lane, gate readers, banners, radar). Toy models, not to scale. */
(function () {
  'use strict';
  var R3 = window.LLL_ROOM3D = window.LLL_ROOM3D || {}, PI = Math.PI, sin = Math.sin, cos = Math.cos, NZ = -6.1, SZ = 10.7, WX = 22.6, no = { noShadow: true };
  function flat(k, c, o) { var m = new k.THREE.MeshToonMaterial({ color: c, gradientMap: k.gradient(), side: k.THREE.DoubleSide, transparent: o != null, opacity: o == null ? 1 : o, depthWrite: o == null }); m.userData.outlineParameters = { visible: false }; return m; }
  function rnd(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function line(n, f) { var p = []; for (var i = 0; i <= n; i++) p.push(f(i / n)); return p; }

  /* ------------------------------------------------------------ Jewel Changi: a toroidal glass dome over a terraced garden */
  var ZC = 3.1, OC = 0.075;
  function dome(x, z) { var e = Math.pow(Math.pow(Math.abs(x) / 26, 2.6) + Math.pow(Math.abs(z - ZC) / 11.2, 2.6), 1 / 2.6); if (e < 0.45) return 6.7 + 3.3 * sin(PI / 2 * Math.max(0, (e - OC) / (0.45 - OC))); return 10 - 5.8 * Math.pow((e - 0.45) / 0.55, 2); }
  function dp(e, a) { var c = cos(a), s = sin(a); return [26 * e * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.6), ZC + 11.2 * e * Math.sign(s) * Math.pow(Math.abs(s), 2 / 2.6)]; }
  function inside(p) { return p[0] > -WX && p[0] < WX && p[1] > NZ && p[1] < SZ; }
  function terrace(k, b, cx, cz, r0, a0, a1, n, step, seed, low) {
    var T = k.THREE, R = rnd(seed), leaf = ['#2f8a4e', '#49b06a', '#1f6a40', '#7cc46a'];
    for (var r = 0; r < n; r++) { var R0 = r0 + r * step, h = 0.34 + r * 0.44, s = new T.Shape(); s.absarc(0, 0, R0 + step + 0.05, a0, a1, false); s.absarc(0, 0, R0, a1, a0, true);
      var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 36 }); g.rotateX(-PI / 2); b.add(g, r % 2 ? 'stone|#cfc6b4' : 'stone|#ded6c6', cx, 0, cz);
      var N = Math.round((a1 - a0) * (R0 + step / 2) * 2.7); for (var i = 0; i < N; i++) { var a = a0 + 0.06 + (a1 - a0 - 0.12) * (i + R() * 0.6) / N, q = R0 + step * 0.35 + R() * step * 0.4, x = cx + cos(a) * q, z = cz - sin(a) * q, lf = { leaf: 'leaf|' + leaf[i % 4], leafDark: 'leaf|' + leaf[(i + 2) % 3 === 1 ? 2 : 0] };
        if (i % 6 === 0 && !low) k.put(b, 'tree', x, z, i, 0.46 + R() * 0.16, h, lf); else k.put(b, i % 7 ? 'bush' : 'flowers', x, z, i * 1.7, i % 7 ? 0.36 + R() * 0.34 : 1, h, lf); } }
  }
  function jewel(b, k) {
    var T = k.THREE, i, a;
    terrace(k, b, 0, 0, 1.75, 0.1, PI - 0.1, 4, 0.5, 7);
    b.lathe([[1.5, 0], [1.55, 0.08], [1.55, 0.3], [1.45, 0.34], [1.35, 0.3], [1.35, 0.1], [0, 0.1]], 'stone|#8d99a6', 0, 0, 0, 48); b.cyl(1.36, 1.36, 0.02, 'aquabed|#2a86a8', 0, 0.22, 0, 44);
    b.lathe([[0.98, 0.95], [0.86, 0.7], [0.52, 0.45], [0.46, 0.22]], flat(k, '#d9f2ff', 0.34), 0, 0, 0, 44);   // the clear funnel that catches the water
    var tint = { value: new T.Color('#9fd6ff') }, prof = [[0.42, 0.25], [0.5, 1.2], [0.62, 3.2], [0.82, 5.4], [1.12, 6.7]].map(function (p) { return new T.Vector2(p[0], p[1]); });
    var fall = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(prof).getPoints(24), 56), new T.ShaderMaterial({ uniforms: { t: k.fx.U.uTime, c: tint }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform float t; uniform vec3 c; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.23))) * 43758.5); } void main(){ float q = floor(u.x * 110.); float s = h(vec2(q, 1.)); float y = u.y * (3. + s * 3.) + t * (1.5 + s * 1.4); float k = smoothstep(.15, .9, h(vec2(q, floor(y)))) * smoothstep(0., .5, fract(y)); float a = .3 + .55 * k; gl_FragColor = vec4(mix(c, vec3(1.06), k), a); }' }));
    fall.material.userData.outlineParameters = { visible: false }; fall.userData.live = true; b.group.add(fall);
    if (!k.RM) { var A = new T.Color('#8fccff'), B = new T.Color('#8ff0dc'), C = new T.Color('#ffdf9a'); k.tickers.push(function (t) { var u = (t * 0.05) % 3, f = Math.floor(u), S = [A, B, C]; tint.value.copy(S[f]).lerp(S[(f + 1) % 3], u - f); }); }
    var mist = []; for (i = 0; i < 7; i++) { var m = k.halo('#dff4ff', 1.6, 0.14); m.userData.p = i / 7; b.group.add(m); mist.push(m); }
    k.tickers.push(function (t) { if (k.RM) t = 0; mist.forEach(function (m, i) { var u = (m.userData.p + t * 0.09) % 1; m.position.set(cos(i * 2.4) * (0.4 + u), 0.3 + u * 1.1, sin(i * 2.4) * (0.3 + u * 0.7)); m.material.opacity = 0.2 * (1 - u); }); });
    if (k.fx.tier !== 'low') { var rays = k.fx.godRays(3, 6.2, 2, '#d6f0ff', 4); rays.position.y = 0.4; b.group.add(rays); }
  }

  /* ------------------------------------------------------------ Heathrow Terminal 5: one arched roof held at its edges by pairs of steel legs */
  function arch5(x, z) { var t = (z - NZ) / (SZ - NZ); return 7.9 + 3.5 * sin(PI * (0.06 + 0.88 * t)) - 0.9 * t; }
  var LEGS = [-22, -15, -7.5, 0, 6.05, 17.35, 22];
  function legs(b, xs, s, W) {   // s = -1: north edge, 1: south edge
    var z0 = s < 0 ? NZ + 0.75 : SZ - 0.75, i = -s;
    xs.forEach(function (x) { var n = [x, 5.2, z0 + i * 0.95]; [-0.42, 0.42].forEach(function (o) { b.tube([[x + o * 1.25, 0, z0], n], 0.15, W, { seg: 1, rad: 14 }); b.cyl(0.24, 0.28, 0.3, 'metal|#59647c', x + o * 1.25, 0, z0, 18); });
      b.box(0.62, 0.62, 0.5, 'metal|#aab6ca', n[0], n[1] - 0.3, n[2], 0, { r: 0.1 }); b.cyl(0.17, 0.17, 0.72, 'gold', n[0], n[1] - 0.36, n[2], 18, { rz: PI / 2 });
      [[2.3, 0.13], [4.6, 0.12]].forEach(function (q) { var z = n[2] + i * q[0]; [-0.5, 0.5].forEach(function (o) { b.tube([n, [x + o, arch5(x, z) - 0.3, z]], q[1], W, { seg: 1, rad: 10 }); }); });
      b.tube([n, [x, arch5(x, z0 - i * 0.4) - 0.3, z0 - i * 0.4]], 0.1, W, { seg: 1, rad: 10 }); });
  }
  function bay(b, k) {   // the exhibit on the dais: one roof bay in section, with the floors standing free inside it
    var W = 'metal|#eef2f8', f = function (x) { return 1.72 + 0.95 * cos(x / 2.7 * PI / 2); };
    [-0.62, 0.62].forEach(function (z) { b.tube(line(20, function (u) { var x = -2.62 + u * 5.24; return [x, f(x), z]; }), 0.055, W, { seg: 40, rad: 8 }); [-1, 1].forEach(function (s) { var n = [s * 1.98, 1.22, z]; [-0.16, 0.16].forEach(function (o) { b.tube([[s * 2.28, 0, z + o], n], 0.045, W, { seg: 1, rad: 10 }); }); b.sph(0.1, 'gold', n[0], n[1], n[2]); [1.25, 0.65].forEach(function (x) { b.tube([n, [s * x, f(x) - 0.03, z]], 0.035, W, { seg: 1, rad: 8 }); }); b.tube([n, [s * 2.5, f(2.5), z]], 0.03, W, { seg: 1, rad: 8 }); }); });
    b.add(b.sheet(-2.62, 2.62, -0.95, 0.1, 40, 2, function (x) { return f(x) + 0.07; }, flat(k, '#f3f5f9'), no).geometry.clone(), flat(k, '#dfe6f0'), 0, 0.05, 0, 0, no);
    [0.3, 0.66, 1.02].forEach(function (y, i) { var w = 2.9 - i * 0.35; b.box(w, 0.06, 1.5, 'stone|#d8dde6', 0, y, 0); for (var x = -w / 2 + 0.2; x < w / 2; x += 0.62) [-0.55, 0.55].forEach(function (z) { b.cyl(0.028, 0.028, 0.36, 'metal|#7d899f', x, y - 0.33, z, 8); }); b.box(w - 0.2, 0.02, 0.03, k.lamp('#ffe3ad', 1.5), 0, y - 0.03, 0.74, 0, { r: 0 }); });
    [-1, 1].forEach(function (s) { b.box(0.03, 1.72, 1.7, 'glass|#a9dcf4', s * 2.5, 0, 0, 0, { rz: -s * 0.113, r: 0 }); });
  }
  function tower5(o, k) {   // the slim-shafted control tower: a cone-shaped cab and a lift on the outside of the mast
    var x = -6, z = -33; o.cyl(0.42, 0.5, 13, 'metal|#e9eef6', x, -0.3, z, 24); o.box(0.42, 12.4, 0.42, 'metal|#9fb0c8', x + 0.58, -0.3, z); o.lathe([[0.45, 12.4], [1.5, 13.6], [1.72, 14.2], [1.72, 14.5]], 'metal|#dfe6f0', x, 0, z, 36); o.cyl(1.98, 1.72, 1.15, 'pane|#1d3a5c', x, 14.5, z, 36); o.cyl(2.05, 2.05, 0.2, 'metal|#eef2f8', x, 15.65, z, 36); o.cyl(0.9, 1.2, 0.3, 'metal|#cfd8e6', x, 15.85, z, 28); o.cyl(0.03, 0.05, 2, 'metal', x, 16.1, z, 8); o.sph(0.13, k.lamp('#ff5a48', 2.4), x, 18.1, z);
    [0, 2.1, 4.2].forEach(function (a) { o.tube([[x + cos(a) * 0.3, 9.5, z + sin(a) * 0.3], [x + cos(a) * 5.5, -0.3, z + sin(a) * 5.5]], 0.045, 'metal|#c8d2e2', { seg: 1, rad: 6 }); });
  }

  /* ------------------------------------------------------------ Haneda Terminal 3: a hanging cloud roof, a cobalt floor, Edo shopfronts and the cypress bridge */
  function cloud(x, z) { var t = (SZ - z) / (SZ - NZ); return 6.5 + 3.6 * t * t + 0.12 * sin(x * 0.55 + z * 0.3); }
  function edo(k, W, seed, open) {   // one Edo Koji shopfront, facing +z
    var g = new k.THREE.Group(), b = k.build(g), D = 'wood|#5a3a24', L = 'wood|#a9764a', i;
    if (!open) b.box(W, 2.5, 0.1, 'wood|#3f2a1c', 0, 0, -0.5); [-1, 1].forEach(function (s) { b.box(0.14, 2.7, 0.14, D, s * (W / 2 - 0.07), 0, 0.1); b.box(0.12, 2.5, 0.7, D, s * (W / 2 - 0.06), 0, -0.2); }); b.box(W, 0.16, 0.16, D, 0, 2.2, 0.1); b.box(W - 0.2, 0.62, 0.5, L, 0, 0, -0.12);
    for (i = 0; i < Math.floor(W / 0.16); i++) b.box(0.035, 0.62, 0.05, D, -W / 2 + 0.16 + i * 0.16, 0.0, 0.16, 0, { r: 0 });
    if (!open) b.box(W - 0.3, 1.3, 0.04, k.lamp('#ffdca0', 0.95), 0, 0.72, -0.42, 0, { r: 0 }); for (i = 0; i < 5; i++) b.box(0.3, 0.16 + (i * seed % 3) * 0.08, 0.2, 'goods|' + ['#c23a2c', '#2d4d86', '#e0b04a', '#f1e7d2', '#3f7a52'][(i + seed) % 5], -W / 2 + 0.45 + i * (W - 0.9) / 4, 0.63, -0.1);
    var n = Math.max(3, Math.round(W / 0.55)), cw = (W - 0.4) / n; for (i = 0; i < n; i++) b.box(cw - 0.03, 0.56, 0.02, 'cloth|' + ['#23406e', '#8f2b22', '#2f5a44'][seed % 3], -W / 2 + 0.2 + cw * (i + 0.5), 1.62, 0.15, 0, { r: 0 }); b.cyl(0.02, 0.02, W - 0.2, L, 0, 2.18 - (W - 0.2) / 2, 0.15, 8, { rz: PI / 2 });
    b.ext([[-0.72, 0], [0.62, 0.52], [0.62, 0.62], [-0.72, 0.1]], W + 0.2, 'roof|#38424f', 0, 2.55, 0, PI / 2, { bevel: 0.02 }); for (i = 0; i <= Math.floor(W / 0.24); i++) b.tube([[-W / 2 + i * 0.24, 2.7, 0.72], [-W / 2 + i * 0.24, 3.2, -0.6]], 0.045, 'roof|#2b333e', { seg: 1, rad: 6 });
    [-1, 1].forEach(function (s) { b.sph(0.14, k.lamp('#ff9a58', 1.35), s * (W / 2 - 0.35), 1.9, 0.42, [1, 1.3, 1]); b.cyl(0.07, 0.07, 0.03, 'wood|#2a1a10', s * (W / 2 - 0.35), 2.07, 0.42, 10); }); return g;
  }
  function nihonbashi(b, k) {
    var C = 'wood|#d9b98a', C2 = 'wood|#c7a271', arc = function (x) { return 0.34 + 0.82 * (1 - x * x / 6.6); }, i, T = k.THREE;
    /* folding screens behind the bridge: gold clouds over a small painted city */
    var mur = function (n) { return function (g, w, h) { var q = g.createLinearGradient(0, 0, 0, h), R = rnd(n * 97 + 11), j; q.addColorStop(0, '#d9b45a'); q.addColorStop(1, '#c59a3c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#3f7d8c'; g.beginPath(); g.moveTo(0, h * (0.62 + 0.05 * sin(n))); g.quadraticCurveTo(w / 2, h * (0.52 + 0.08 * sin(n * 2)), w, h * (0.62 + 0.05 * sin(n + 1))); g.lineTo(w, h * 0.78); g.lineTo(0, h * 0.8); g.fill();
        for (j = 0; j < 13; j++) { var x = R() * w, y = h * (0.12 + R() * 0.8), s = 9 + R() * 9; g.fillStyle = '#efe3c4'; g.fillRect(x, y, s * 1.5, s * 0.7); g.fillStyle = '#4a3b34'; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + s * 0.75, y - s * 0.6); g.lineTo(x + s * 1.5 + 3, y); g.fill(); } for (j = 0; j < 9; j++) { g.fillStyle = '#4f7a46'; g.beginPath(); g.arc(R() * w, h * (0.1 + R() * 0.85), 5 + R() * 5, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(236,205,120,.95)'; for (j = 0; j < 7; j++) { var cx = R() * w, cy = h * R(); [-1, 0, 1].forEach(function (o) { g.beginPath(); g.ellipse(cx + o * 20, cy, 24, 7, 0, 0, 7); g.fill(); }); } }; };
    for (i = 0; i < 6; i++) { var px = -2.2 + i * 0.88, ry = (i % 2 ? -1 : 1) * 0.26; b.box(0.9, 2.05, 0.06, 'wood|#2c1c14', px, 0, -1.28, ry); b.screen(0.8, 1.86, 190, mur(i), px + sin(ry) * 0.045, 1.04, -1.28 + cos(ry) * 0.045, ry, { paint: true }); }
    /* the bridge: unpainted cypress, bronze caps on the main posts */
    for (i = -15; i <= 15; i++) b.box(0.158, 0.07, 1.16, i % 2 ? C : C2, i * 0.16, arc(i * 0.16), 0.22, 0, { rz: -i * 0.16 * 0.25, r: 0.015 });
    [-0.36, 0.8].forEach(function (z) { [[-0.06, 0.09], [0.4, 0.035], [0.66, 0.055]].forEach(function (h) { b.tube(line(16, function (u) { var x = -2.4 + u * 4.8; return [x, arc(x) + h[0], z]; }), h[1], h[0] < 0 ? C2 : C, { seg: 32 }); });
      for (i = -5; i <= 5; i++) { var x = i * 0.46, m = i % 5 === 0; b.cyl(m ? 0.075 : 0.045, m ? 0.075 : 0.045, m ? 0.92 : 0.7, C, x, arc(x), z, 14); if (m) b.lathe([[0.085, 0], [0.09, 0.05], [0.05, 0.08], [0.1, 0.16], [0.07, 0.24], [0, 0.32]], 'metal|#7d7350', x, arc(x) + 0.9, z, 16); } });
    [-1.5, 0, 1.5].forEach(function (x) { [-0.3, 0.74].forEach(function (z) { b.cyl(0.075, 0.085, arc(x), C2, x, 0, z, 14); }); b.box(0.13, 0.13, 1.3, C2, x, arc(x) - 0.2, 0.22); });
  }

  R3.HALLS = {
    SIN: { h: 5.2, f: dome, cut: 7.6, lane: -0.95, pitch: 0.07, dist: 9.4, start: { x: 440, y: 560 }, yaw: -0.98, soft: '#d9d4c8', cols: false, mark: jewel,
      roof: function (k, b) {
        var i, j, W = 'metal|#f2f5fa', gl = flat(k, '#d5efff', 0.13); b.sheet(-WX, WX, NZ, SZ, 110, 60, function (x, z) { return dome(x, z) + 0.05; }, gl, no);
        for (i = 0; i < 44; i++) [-1, 1].forEach(function (s) { var run = []; for (j = 0; j <= 40; j++) { var e = OC + (1.12 - OC) * j / 40, p = dp(e, i / 44 * PI * 2 + s * 0.42 * e), on = inside(p) && dome(p[0], p[1]) > 1; if (on) run.push([p[0], dome(p[0], p[1]), p[1]]); if ((!on || j === 40) && run.length) { if (run.length > 2) b.tube(run, 0.034, W, { seg: run.length, rad: 5, noShadow: true }); run = []; } } });
        [OC, 0.16, 0.3, 0.45, 0.6, 0.74].forEach(function (e, n) { b.tube(line(72, function (u) { var p = dp(e, u * PI * 2); return [Math.max(-WX, Math.min(WX, p[0])), dome(p[0], p[1]) - 0.02, Math.max(NZ, Math.min(SZ, p[1]))]; }).slice(0, -1), n ? 0.04 : 0.12, W, { seg: 120, rad: 6, closed: true, noShadow: true }); });
      },
      floor: function (g, w, h) { var S = w / 45.2, cx = w / 2, cy = (ZC - NZ) * S, r; g.lineWidth = 3; for (r = 4.6; r < 24; r += 1.6) { g.strokeStyle = 'rgba(120,104,78,.26)'; g.beginPath(); g.ellipse(cx, cy, r * S, r * S * 0.62, 0, 0, 7); g.stroke(); } for (r = 0; r < 48; r++) { var a = r / 48 * PI * 2; g.strokeStyle = 'rgba(120,104,78,.16)'; g.beginPath(); g.moveTo(cx + cos(a) * 4.6 * S, cy + sin(a) * 2.9 * S); g.lineTo(cx + cos(a) * 24 * S, cy + sin(a) * 15 * S); g.stroke(); } },
      extra: function (k, b) {   // gateway gardens close the corners, so the hall reads as an oval
        terrace(k, b, -WX, SZ, 0.2, 0.02, PI / 2 - 0.02, 2, 0.95, 21, 1); terrace(k, b, WX, SZ, 0.2, PI / 2 + 0.02, PI - 0.02, 3, 1.15, 33);
      },
      solids: [{ x: 0, y: 750, w: 84, h: 90 }, { x: 1660, y: 700, w: 140, h: 140 }] },
    LHR: { h: 8.1, f: arch5, cut: 9.6, pitch: 0.07, dist: 9.6, start: { x: 330, y: 580 }, yaw: -1.02, soft: '#c3cad6', cols: false, mark: bay, tower: tower5, lean: 0.113,
      roof: function (k, b) {
        var x, W = 'metal|#eef2f8', und = flat(k, '#eef1f6'), sk = flat(k, '#d5ecff', 0.18);
        for (x = -WX; x < WX - 0.1; x += 3.767) { b.sheet(x + 0.42, x + 3.35, NZ - 0.5, SZ, 2, 34, function (a, z) { return arch5(a, z) + 0.22; }, und, no); b.sheet(x - 0.42, x + 0.42, NZ - 0.5, SZ, 1, 34, function (a, z) { return arch5(a, z) + 0.24; }, sk, no); }
        LEGS.concat([10.4, 13.6]).forEach(function (x) { [-0.5, 0.5].forEach(function (o) { b.tube(line(20, function (u) { var z = NZ - 0.4 + (SZ - NZ + 0.4) * u; return [x + o, arch5(x, z) - 0.16, z]; }), 0.13, W, { seg: 40, rad: 8, noShadow: true }); }); for (var z = NZ + 0.6; z < SZ; z += 1.4) b.box(1, 0.09, 0.09, W, x, arch5(x, z) - 0.2, z, 0, no); });
        for (var z = NZ + 1; z < SZ; z += 2) b.box(2 * WX, 0.08, 0.08, 'metal|#c9d3e2', 0, arch5(0, z) + 0.08, z, 0, no);
        [-18.8, -11.3, -3.75, 3, 9, 14.5, 20].forEach(function (x) { b.box(0.07, 0.05, 10, k.lamp('#fff2d6', 1.3), x, 9.6, 2.3, 0, { r: 0 }); [-2, 2.3, 6.6].forEach(function (z) { b.cyl(0.01, 0.01, arch5(x, z) - 9.6, 'metal', x, 9.65, z, 5); }); });
      },
      extra: function (k, b, sw) { legs(b, LEGS, -1, 'metal|#eef2f8'); legs(sw, [-22, -15, -7.5, 0, 7.5, 15, 22], 1, 'metal|#eef2f8'); },
      floor: function (g, w, h) { var S = w / 45.2, i; g.fillStyle = 'rgba(255,255,255,.12)'; for (i = 0; i < 12; i++) g.fillRect(i * 3.767 * S - 0.42 * S, 0, 0.84 * S, h); g.fillStyle = 'rgba(40,58,96,.2)'; g.fillRect(0, h * 0.42, w, S * 0.12); g.fillRect(0, h * 0.72, w, S * 0.12); },
      solids: LEGS.map(function (x) { return { x: 900 + x * 40 - 28, y: 196, w: 56, h: 14 }; }) },
    HND: { h: 6.4, f: cloud, cut: 7.8, pitch: 0.07, dist: 9.6, start: { x: 330, y: 580 }, yaw: -1.02, soft: '#3355a4', cols: false, mark: nihonbashi, edo: edo,
      roof: function (k, b) {
        var x, i = 0, two = function (m) { m = m.clone(); m.side = k.THREE.DoubleSide; m.userData.outlineParameters = { visible: false }; return m; }, und = two(k.lamp('#f7f3ea', 0.92)), und2 = two(k.lamp('#e4dfd6', 0.84)), sun = two(k.lamp('#fff3cf', 1.2)), W = 'metal|#eef2f8';
        b.sheet(-WX, WX, NZ, SZ, 60, 24, function (a, z) { return cloud(a, z) + 0.46; }, two(k.lamp('#d9d5cd', 0.8)), no);   // the ceiling behind the stepped panels
        for (x = -WX; x < WX; x += 1.13, i++) { if (i % 8 === 5) { b.sheet(x, x + 1.13, NZ, SZ, 1, 30, cloud, sun, no); continue; } (function (x, d) { b.sheet(x + 0.05, Math.min(WX, x + 1.08), NZ, SZ, 2, 30, function (a, z) { return cloud(a, z) + d + 0.22 * Math.pow((a - x) / 1.13, 2); }, i % 2 ? und : und2, no); })(x, (i * 5 % 4) * 0.07); }
        for (x = -20.7; x < WX; x += 4.52) { b.tube(line(20, function (u) { var z = NZ + (SZ - NZ) * u; return [x, cloud(x, z) - 0.22, z]; }), 0.1, W, { seg: 40, rad: 8, noShadow: true }); b.tube(line(20, function (u) { var z = NZ + (SZ - NZ) * u; return [x, cloud(x, z) - 0.62 - 0.35 * sin(PI * u), z]; }), 0.05, W, { seg: 40, rad: 6, noShadow: true }); for (var u = 0.08; u < 1; u += 0.105) { var z = NZ + (SZ - NZ) * u; b.tube([[x, cloud(x, z) - 0.62 - 0.35 * sin(PI * u), z], [x, cloud(x, z + 0.8) - 0.22, z + 0.8]], 0.03, W, { seg: 1, rad: 5, noShadow: true }); } }
      },
      floor: function (g, w, h) { var S = w / 45.2, i, y = 0, x = w * 0.2; g.save(); g.shadowColor = 'rgba(255,246,214,.9)'; g.shadowBlur = 34; g.strokeStyle = 'rgba(255,248,224,.86)'; g.lineJoin = 'miter'; g.lineWidth = S * 0.34; g.beginPath(); g.moveTo(-10, h * 0.2); [[0.13, 0.33], [0.2, 0.23], [0.36, 0.55], [0.42, 0.42], [0.62, 0.78], [0.67, 0.64], [0.86, 0.95], [1.02, 0.84]].forEach(function (p) { g.lineTo(p[0] * w, p[1] * h); }); g.stroke(); g.restore(); },
      ends: function (k, g2, s) { [[-4.5, 2.6, 1], [-1.7, 2.6, 2], [6.7, 2.7, 3], [9.4, 2.4, 4]].forEach(function (q) { if (s < 0 && q[0] < 0 && q[0] > -3) return; var e = edo(k, q[1], q[2] + (s > 0 ? 1 : 0)); e.position.set(s * (WX - 0.62), 0, q[0]); e.rotation.y = -s * PI / 2; g2.add(e); }); },
      solids: [{ x: 1762, y: 190, w: 60, h: 220 }, { x: 0, y: 190, w: 40, h: 90 }, { x: 1762, y: 630, w: 60, h: 220 }, { x: 0, y: 630, w: 40, h: 220 }] }
  };

  /* ------------------------------------------------------------ booths and idle motion shared by all terminals */
  R3.airportServiceSolids = [{ x: 1200, y: 588, w: 224, h: 34 }, { x: 1262, y: 508, w: 14, h: 10 }, { x: 1262, y: 572, w: 14, h: 14 }];
  R3.airportServices = function (k, d, acc, rf) {
    var T = k.THREE, g = new T.Group(), b = k.build(g), RM = k.RM, i, W = 'panel|#eef1f7', N = 'metal|#33405e', bz = 4.62; k.scene.add(g);
    /* security: a walk-through arch beside an X-ray belt */
    [2.33, 3.95].forEach(function (z) { b.box(0.5, 2.35, 0.24, W, 9.2, 0, z, 0, { r: 0.07 }); b.box(0.54, 0.16, 0.28, N, 9.2, 0, z); }); b.box(0.5, 0.34, 1.86, W, 9.2, 2.2, 3.14, 0, { r: 0.09 }); b.box(0.52, 0.05, 1.3, 'gold', 9.2, 2.17, 3.14, 0, { r: 0 });
    var OFF = k.lamp('#ffd27a', 1.4), ON = k.lamp('#7ff0b8', 1.7), lamps = [2.52, 3.76].map(function (z) { return b.box(0.3, 1.7, 0.03, OFF, 9.2, 0.35, z, 0, { live: true, r: 0 }); });
    b.box(5.5, 0.42, 0.78, N, 10.3, 0.12, bz, 0, { r: 0.06 }); b.box(5.5, 0.05, 0.6, 'rubber|#1a1f2c', 10.3, 0.54, bz, 0, { r: 0 }); [-1, 1].forEach(function (s) { b.box(5.5, 0.12, 0.07, 'metal|#cdd6e4', 10.3, 0.52, bz + s * 0.36); }); for (i = 0; i < 6; i++) b.box(0.09, 0.14, 0.7, N, 7.8 + i, 0, bz);
    [[0, 1.22]].forEach(function () { b.box(1.7, 0.95, 0.94, W, 10.5, 0.62, bz, 0, { r: 0.12 }); b.box(1.72, 0.1, 0.96, 'accent|' + acc, 10.5, 1.2, bz); [-0.87, 0.87].forEach(function (o) { b.box(0.03, 0.5, 0.56, 'rubber|#10141f', 10.5 + o, 0.58, bz, 0, { r: 0 }); }); });
    b.box(0.08, 0.5, 0.08, N, 11.0, 1.55, bz - 0.2); b.box(0.82, 0.54, 0.08, N, 11.0, 1.98, bz - 0.2, 0, { r: 0.05 });
    var xr = b.screen(0.72, 0.44, 260, function (c, w, h, t) { c.fillStyle = '#e9f2ea'; c.fillRect(0, 0, w, h); var x = ((t * 30) % (w + 120)) - 110; c.fillStyle = 'rgba(226,140,40,.75)'; c.fillRect(x, h * 0.3, 90, h * 0.5); c.fillStyle = 'rgba(46,110,170,.7)'; c.fillRect(x + 14, h * 0.42, 34, h * 0.2); c.beginPath(); c.arc(x + 66, h * 0.58, 13, 0, 7); c.fill(); c.strokeStyle = 'rgba(40,60,50,.8)'; c.lineWidth = 3; c.strokeRect(x, h * 0.3, 90, h * 0.5); }, 11.0, 2.25, bz - 0.25, PI, { live: true });
    b.screen(1.7, 0.36, 150, function (c, w, h) { c.fillStyle = '#0c1330'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9a8'; c.font = '800 ' + h * 0.56 + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SECURITY', w / 2, h * 0.54); }, 9.2 - 0.27, 2.75, 3.14, -PI / 2); b.screen(1.7, 0.36, 150, function (c, w, h) { c.fillStyle = '#0c1330'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9a8'; c.font = '800 ' + h * 0.56 + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GATES', w / 2, h * 0.54); }, 9.2 + 0.27, 2.75, 3.14, PI / 2); b.box(0.5, 0.42, 1.84, N, 9.2, 2.54, 3.14, 0, { r: 0.05 });
    var tr = [0, 1, 2, 3].map(function (i) { var q = new T.Group(), t = k.build(q); q.userData.live = true; t.box(0.62, 0.1, 0.44, 'plastic|#8f9bb3', 0, 0, 0, 0, { r: 0.04 }); [function () { t.box(0.36, 0.2, 0.24, 'cloth|#2f6f86', 0, 0.09, 0); }, function () { t.box(0.3, 0.05, 0.22, 'metal|#59647c', 0, 0.1, 0); t.sph(0.05, 'gold', 0.18, 0.12, 0.1); }, function () { t.box(0.42, 0.24, 0.26, 'cloth|#a8482c', 0, 0.09, 0); }, function () { t.cyl(0.05, 0.05, 0.2, 'glass|#bfe6f4', -0.1, 0.09, 0, 12); t.box(0.18, 0.08, 0.2, 'cloth|#3a4a78', 0.12, 0.09, 0); }][i](); k.bake(q); k.scene.add(q); return q; }), xt = 0;
    k.tickers.push(function (t, dt) { var s = RM ? 0.2 : t * 0.34; tr.forEach(function (q, i) { var u = (s + i * 1.32) % 5.3; q.position.set(7.68 + u, 0.6, bz); }); xt += dt; if (!RM && xt > 0.1) { xt = 0; xr.redraw(t); } var on = d.cleared && d.cleared(); lamps.forEach(function (m) { m.material = on ? ON : OFF; }); });
    /* gate readers on each podium */
    [-18.75, -3.75, 3.75, 15.4, 19.4].forEach(function (x) { b.box(0.26, 0.12, 0.3, N, x + 1.6, 1.0, NZ + 1.05, 0, { r: 0.04 }); b.box(0.18, 0.02, 0.2, k.lamp('#8fe6ff', 1.3), x + 1.6, 1.12, NZ + 1.05, 0, { r: 0 }); b.box(0.3, 0.24, 0.04, N, x + 1.95, 1.04, NZ + 0.95, -0.2); });
    /* hanging banners sway on the air from the doors */
    var bn = []; (d.hub === 'SIN' ? [-14.4, -9, 9, 14.4] : [-13, -6.6, 6.6, 13]).forEach(function (x, i) { var z = -0.4, top = Math.min(rf(x, z) - 0.5, 6.7), p = new T.Group(), q = k.build(p); p.userData.live = true; p.position.set(x, top, z); q.cyl(0.03, 0.03, 1.06, 'gold', 0, -0.53, 0, 10, { rz: PI / 2 });
      var pl = new T.Group(); p.add(pl); var c = k.build(pl), draw = function (g, w, h) { g.fillStyle = i % 2 ? '#13204a' : acc; g.fillRect(0, 0, w, h); g.fillStyle = '#d8b46a'; g.fillRect(0, h * 0.955, w, h * 0.045); g.save(); g.translate(w / 2, h * 0.47); g.rotate(-PI / 2); g.fillStyle = '#fff7e4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + w * 0.46 + 'px system-ui'; g.fillText(i % 2 ? d.iata : (d.place || d.city).toUpperCase(), 0, 0, h * 0.84); g.restore(); };
      c.screen(0.94, 2.1, 110, draw, 0, -1.08, 0.012, 0, { paint: true }); c.screen(0.94, 2.1, 110, draw, 0, -1.08, -0.012, PI, { paint: true }); [-0.45, 0.45].forEach(function (o) { q.cyl(0.008, 0.008, 1.4, 'metal', o, 0, 0, 5); }); k.scene.add(p); bn.push({ g: pl, p: i * 1.7 }); });
    if (!RM) k.tickers.push(function (t) { bn.forEach(function (q) { q.g.rotation.x = sin(t * 0.9 + q.p) * 0.05 + sin(t * 2.1 + q.p) * 0.012; }); });
    /* a radar aerial turning by the runway */
    var rx = 12, rz = -35; b.lathe([[1.1, 0], [0.8, 0.3], [0.5, 4.4], [0.9, 4.7], [0, 4.8]], 'metal|#d7dfeb', rx, -0.3, rz, 16); var ra = new T.Group(), r2 = k.build(ra); ra.userData.live = true; ra.position.set(rx, 4.7, rz); r2.cyl(0.14, 0.2, 0.7, 'metal|#8792a8', 0, 0, 0, 12); r2.ext([[-2.1, 0], [-2.1, 0.75], [-1.3, 1.15], [1.3, 1.15], [2.1, 0.75], [2.1, 0], [1.3, -0.2], [-1.3, -0.2]], 0.16, 'accent|#d8512f', 0, 0.75, 0.1, 0, { bevel: 0.03 }); for (i = -3; i <= 3; i++) r2.box(0.06, 1.2, 0.2, 'panel|#fff4ea', i * 0.55, 0.6, 0.14, 0, { r: 0 }); r2.tube([[0, 0.6, 0.1], [0, 0.85, 1.1]], 0.05, 'metal'); r2.box(0.35, 0.2, 0.2, 'metal|#59647c', 0, 0.8, 1.15); k.bake(ra); k.scene.add(ra); if (!RM) k.tickers.push(function (t, dt) { ra.rotation.y += dt * 0.9; });
    k.bake(g);
  };
})();
