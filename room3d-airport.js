/* R2: the airport terminal as a real 3D building (used by airport-terminal.js when the room runs in 3D).
   Every hub has its own roof, floor, light and landmark (airport-hub-scenes.js names them); other airports get a globe hall.
   Furniture comes from the Blender kit assets/3d/airport.glb; buildings and landmarks are modelled here with ctx.build(). Toy models, not to scale.
   Room units: x = (px - 900) / 40, z = (py - 420) / 40, so every shop, desk and gate stands where the 2D room keeps it. */
(function () {
  'use strict';
  var R3 = window.LLL_ROOM3D = window.LLL_ROOM3D || {}, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  var X = function (px) { return (px - 900) / 40; }, Z = function (py) { return (py - 420) / 40; };
  var NZ = -6.1, SZ = 10.7, WX = 22.6, GATE = [-18.75, -11.25, -3.75, 3.75, 15.4, 19.4], STAND = [-18.75, -11.25, -3.75, 3.75, 11.25, 18.75];
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var COLS = [[-15, 1.1], [-7.6, 1.1], [7.4, 1.1], [14.6, 1.1]];
  R3.airportSolids = function (isSG, hasLandmark, iata) {   // pixels, 3D only
    var HL = R3.HALLS && R3.HALLS[iata], s = (HL && HL.cols === false ? [] : COLS).map(function (c) { return { x: 900 + c[0] * 40 - 14, y: 420 + c[1] * 40 - 14, w: 28, h: 28 }; });
    [[-15, 1], [-7.5, 1], [0, 1]].forEach(function (q) { s.push({ x: 900 + q[0] * 40 - 48, y: 300, w: 96, h: 44 }); });   // gate seating
    s.push({ x: 262, y: 228, w: 136, h: 14 }, { x: 250, y: 645, w: 200, h: 130 }, { x: 590, y: 745, w: 180, h: 40 }, { x: 1120, y: 745, w: 330, h: 40 }, { x: 1482, y: 655, w: 36, h: 22 });   // board, carousel, café, check-in, plaque
    if (isSG) s.push({ x: 752, y: 400, w: 296, h: 150 }, { x: 838, y: 540, w: 124, h: 70 }); else if (!hasLandmark) s.push({ x: 810, y: 500, w: 180, h: 110 });
    if (HL && HL.solids) s = s.concat(HL.solids); if (R3.airportServiceSolids) s = s.concat(R3.airportServiceSolids);
    return s;
  };

  /* time of day, so arriving in London does not feel like arriving in Dubai */
  var SKY = {
    dusk: { sky: '#223a7a', horizon: '#f2a37a', fog: '#b98a92', key: '#ffd0a0', keyI: 1.9, fill: '#c9d6ff', fillI: 1.35, ground: '#8a7f86', stars: false },
    dawn: { sky: '#5a7fc4', horizon: '#ffd3b0', fog: '#d9c0bd', key: '#ffe0bd', keyI: 2.1, fill: '#dbe6ff', fillI: 1.45, ground: '#8f8a90', stars: false },
    day: { sky: '#3f86d8', horizon: '#d6ecfb', fog: '#cfe3f2', key: '#fff3dc', keyI: 2.4, fill: '#e3efff', fillI: 1.5, ground: '#94908a', stars: false },
    night: { sky: '#0c1436', horizon: '#31457f', fog: '#1c2850', key: '#cdd8ff', keyI: 1.2, fill: '#aebcf0', fillI: 1.25, ground: '#6f6a78', stars: true }
  };
  var TIME = { LHR: 'dawn', JFK: 'dusk', HND: 'day', DXB: 'dusk', CDG: 'dawn', FRA: 'day', SYD: 'day', ICN: 'night', LAX: 'dusk', AMS: 'day', HKG: 'night', DOH: 'night', IST: 'dusk', MUC: 'day', ZRH: 'day', SFO: 'dawn', SIN: 'dusk' };
  R3.airportMood = function (iata, hash) { var k = TIME[iata] || ['dusk', 'dawn', 'day', 'night'][hash % 4]; return Object.assign({ fogNear: 45, fogFar: 170 }, SKY[k], { night: k === 'night' }); };

  /* ---------------------------------------------------------------- roofs */
  var ROOFS = {
    wave: { f: function (x) { return 7.6 + 0.75 * sin(x * 0.42); }, step: 1.8, gap: 0.45 },
    glass: { f: function (x, z) { return 7.7 + 0.5 * Math.abs(((x + 60) % 5) - 2.5) / 2.5; }, step: 0, gap: 1 },
    arch: { f: function (x, z) { var t = (z - 2.3) / 8.6; return 6.4 + 2.2 * Math.sqrt(Math.max(0, 1 - t * t)); }, step: 2.2, gap: 0.35 },
    lattice: { f: function (x, z) { return 7.7 + 0.25 * cos(z * 0.5); }, step: 0, gap: 1, diag: true },
    tiles: { f: function () { return 7.4; }, step: 0, gap: 0, coffer: true },
    sails: { f: function (x, z) { var u = ((x + 60) % 7.5) / 7.5; return 6.7 + 2.3 * Math.pow(u, 1.7) - 0.02 * (z - 2) * (z - 2); }, step: 0, gap: 0.12, sail: true },
    ribs: { f: function (x) { return 6.7 + 1.5 * Math.abs(cos(x * 0.21)); }, step: 1.25, gap: 0.55 },
    dome: { f: function (x, z) { var u = ((x + 60) % 7.5) - 3.75, w = ((z + 60) % 5.6) - 2.8; return 6.8 + 1.7 * Math.sqrt(Math.max(0, 1 - (u * u + w * w) / 20)); }, step: 0, gap: 0, dome: true }
  };
  function roof(k, b, type, accent) {
    var R = ROOFS[type] || ROOFS.glass, T = k.THREE, white = '#eef1f7', x, z, seg = 40, steel = 'metal|#8f9bb5';
    var under = new T.MeshToonMaterial({ color: '#f3f0ea', gradientMap: k.gradient(), side: T.DoubleSide }); under.userData.outlineParameters = { visible: false };
    var sky = new T.MeshBasicMaterial({ color: '#dff0ff', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }); sky.userData.outlineParameters = { visible: false };
    var tf = function (x, z) { return R.f(x, z) + 0.05; }, no = { noShadow: true };
    b.sheet(-WX, WX, NZ, SZ, 90, 24, tf, sky, no);
    if (R.step) for (x = -WX; x < WX; x += R.step) b.sheet(x, Math.min(WX, x + R.step * (1 - R.gap)), NZ, SZ, 4, 20, R.f, under, no);
    if (R.coffer) { b.sheet(-WX, WX, NZ, SZ, 1, 1, function () { return 7.75; }, under, no); for (x = -21; x <= 21; x += 3) b.box(0.2, 0.42, SZ - NZ, 'wood|#8a5a34', x, 7.2, 2.3, 0, no); for (z = NZ + 1.2; z < SZ; z += 2.8) b.box(2 * WX, 0.3, 0.18, 'wood|#7a4c2a', 0, 7.3, z, 0, no); for (x = -19.5; x < 21; x += 6) for (z = -3.5; z < 10; z += 5.6) { b.box(1.1, 0.5, 1.1, 'glass|#fff0cf', x, 6.6, z, 0, no); b.box(0.9, 0.42, 0.9, k.lamp('#ffe7b8', 1.15), x, 6.64, z, 0, no); } }
    if (R.sail) for (var s = 0; s < 7; s++) { var x0 = -60 + 7.5 * Math.floor((-WX + 60) / 7.5) + s * 7.5; if (x0 > WX) break; b.sheet(Math.max(-WX, x0), Math.min(WX, x0 + 6.7), NZ, SZ, 14, 14, R.f, under, no); b.tube([-6, -2, 2.3, 6.5, 10.6].map(function (z) { return [Math.min(WX, x0 + 6.75), R.f(x0 + 7.4, z), z]; }), 0.1, 'gold', no); }
    if (R.dome) { b.sheet(-WX, WX, NZ, SZ, 90, 42, R.f, under, no); for (x = -60; x < WX; x += 7.5) for (z = -60; z < SZ; z += 5.6) { var cx = x + 3.75, cz = z + 2.8; if (cx < -WX || cx > WX || cz < NZ || cz > SZ) continue; b.torus(0.8, 0.07, 'gold', cx, 8.42, cz, { rx: PI / 2, noShadow: true }); b.cyl(0.72, 0.72, 0.03, k.lamp('#e6f3ff', 1.2), cx, 8.4, cz, 24, no); } }
    if (R.diag) for (x = -WX - 16; x < WX; x += 3.2) [0, 1].forEach(function (d) { var pts = []; for (var i = 0; i <= 8; i++) { var q = i / 8, px = x + q * 16.8, pz = d ? NZ + q * 16.8 : SZ - q * 16.8; if (px >= -WX && px <= WX) pts.push([px, R.f(px, pz), pz]); } if (pts.length > 1) b.tube(pts, 0.06, 'metal|#e4e9f4', { seg: 12, rad: 5, noShadow: true }); });
    // primary beams follow the roof line
    if (!R.coffer) for (x = -22.5; x <= 22.6; x += 7.5) b.tube([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var z = NZ + (SZ - NZ) * i / 8; return [x, R.f(x, z) - 0.16, z]; }), 0.13, steel, { seg: 24, rad: 7, noShadow: true });
    if (!R.coffer && !R.dome) for (z = NZ; z <= SZ; z += 4.2) { var row = []; for (x = -WX; x <= WX; x += 1.25) row.push([x, R.f(x, z) - 0.1, z]); b.tube(row, 0.07, 'metal|' + white, { seg: 90, rad: 6, noShadow: true }); }
    return R.f;
  }

  /* ---------------------------------------------------------------- landmarks: each stands on the round dais at the middle of the hall */
  var LM = {
    LHR: function (b, k) {   // a pavilion under a wave roof, with a red telephone box beside it
      var f = function (x, z) { return 2.75 + 0.38 * sin(x * 1.7 + 0.4) + z * 0.05; };
      for (var i = -2; i <= 2; i++) { b.cyl(0.05, 0.07, 1.9, 'metal|#eef1f7', i * 0.9, 0, 0, 12); [-1, 1].forEach(function (s) { b.tube([[i * 0.9, 1.85, 0], [i * 0.9 + 0.12, 2.2, s * 0.45], [i * 0.9 + 0.2, f(i * 0.9 + 0.2, s) - 0.05, s * 0.95]], 0.035, 'metal|#eef1f7'); }); }
      var m = new k.THREE.MeshToonMaterial({ color: '#f5f7fb', gradientMap: k.gradient(), side: k.THREE.DoubleSide }); b.sheet(-2.5, 2.5, -1.25, 1.25, 40, 6, f, m); b.sheet(-2.5, 2.5, -1.25, 1.25, 40, 6, function (x, z) { return f(x, z) + 0.09; }, m);
      b.box(4.4, 1.5, 0.05, 'glass|#a9dcf4', 0, 0.1, -0.7, 0, { r: 0 }); b.box(0.62, 1.55, 0.62, 'accent|#c8202c', 1.75, 0, 0.65); b.box(0.44, 1.02, 0.64, 'glass|#cfeaf6', 1.75, 0.34, 0.65); b.box(0.7, 0.12, 0.7, 'accent|#c8202c', 1.75, 1.55, 0.65); b.box(0.5, 0.1, 0.03, k.lamp('#fff3d0', 1.3), 1.75, 1.4, 0.98);
      for (var q = 0; q < 3; q++) b.box(0.46, 0.025, 0.66, 'accent|#c8202c', 1.75, 0.58 + q * 0.26, 0.65, 0, { r: 0 });
    },
    JFK: function (b) {   // a winged concrete shell on four splayed supports, red lounge inside
      var up = [], lo = [], i, u; for (i = 0; i <= 24; i++) { u = i / 12 - 1; up.push([u * 2.6, 1.75 + 1.5 * Math.pow(Math.abs(u), 1.5) - 0.25 * cos(u * PI) + 0.12]); lo.push([u * 2.55, 1.3 + 1.6 * Math.pow(Math.abs(u), 1.6)]); }
      b.ext(up.concat(lo.reverse()), 1.5, 'stone|#f2efe8', 0, 0, 0, 0, { bevel: 0.08 }); b.ext([[-0.95, 0.9], [0.95, 0.9], [0.5, 1.9], [0, 2.3], [-0.5, 1.9]], 2.3, 'stone|#f7f4ee', 0, 0.35, 0, 0, { bevel: 0.1 });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { b.tube([[s[0] * 1.5, 0, s[1] * 1.0], [s[0] * 1.15, 0.7, s[1] * 0.7], [s[0] * 1.45, 1.75, s[1] * 0.5]], 0.17, 'stone|#eceae2'); });
      b.box(2.9, 1.15, 0.05, 'glass|#bfe4f5', 0, 0.1, 0.55, 0, { r: 0 }); b.box(3.0, 0.06, 1.9, 'cloth|#b3202c', 0, 0, 0); b.box(1.6, 0.3, 0.5, 'cloth|#c8303c', 0, 0.06, -0.2); b.box(1.6, 0.35, 0.14, 'cloth|#c8303c', 0, 0.3, -0.45);
    },
    HND: function (b, k) {   // an arched vermilion bridge over a koi pond, a blossom tree beside it
      b.cyl(2.35, 2.35, 0.1, 'stone|#8b8f98', 0, 0, 0, 48); b.cyl(2.2, 2.2, 0.03, 'aquabed|#2a7f96', 0, 0.09, 0, 48); b.cyl(2.2, 2.2, 0.02, 'glass|#5fc4d6', 0, 0.2, 0, 48);
      var arc = function (x) { return 0.2 + 1.0 * (1 - x * x / 5.3); }, i;
      for (i = -10; i <= 10; i++) b.box(0.21, 0.07, 1.0, 'wood|#b98a58', i * 0.215, arc(i * 0.215), 0, 0, { rz: -i * 0.036, r: 0.02 });
      [-0.52, 0.52].forEach(function (z) { [0.0, 0.62].forEach(function (h) { var p = []; for (i = -10; i <= 10; i++) p.push([i * 0.22, arc(i * 0.22) + h, z]); b.tube(p, h ? 0.05 : 0.07, 'accent|#d23a2a'); }); for (i = -4; i <= 4; i++) { b.cyl(0.045, 0.045, 0.75, 'accent|#d23a2a', i * 0.53, arc(i * 0.53), z, 10); b.sph(0.06, 'gold', i * 0.53, arc(i * 0.53) + 0.78, z); } });
      b.tube([[1.75, 0.1, -0.95], [1.65, 0.9, -1.0], [1.85, 1.6, -0.95], [1.6, 2.2, -0.9]], 0.1, 'trunk|#5a3d2c'); [[1.6, 2.4, -0.9, 0.62], [2.05, 2.1, -0.7, 0.46], [1.2, 2.15, -1.0, 0.46], [1.7, 2.75, -1.1, 0.42]].forEach(function (q) { b.add(k.fx.rock(q[3], q[0] * 9, 2), 'leaf|#f4b8cc', q[0], q[1], q[2]); });
      var koi = []; for (i = 0; i < 6; i++) { var g = new k.THREE.Group(), kb = k.build(g); g.userData.live = true; kb.sph(0.13, ['accent|#f2743a', 'panel|#f7f2ea', 'accent|#e0a83a'][i % 3], 0, 0, 0, [0.55, 0.45, 1.6]); kb.ext([[0, 0], [0.13, 0.1], [0.13, -0.1]], 0.02, 'accent|#f2743a', 0, 0, -0.2, PI / 2, { bevel: 0 }); b.group.add(g); koi.push({ g: g, r: 1.2 + 0.13 * i, a: i * 1.1, v: 0.25 + 0.04 * i }); }
      k.tickers.push(function (t) { if (k.RM) t = 1; koi.forEach(function (q) { var a = q.a + t * q.v; q.g.position.set(cos(a) * q.r, 0.17, sin(a) * q.r); q.g.rotation.y = -a + sin(t * 5 + q.a) * 0.14; }); });
    },
    DXB: function (b, k) {   // gold palm columns around a tiered fountain
      [[-1.9, -0.7], [-1.1, 0.75], [1.1, 0.75], [1.9, -0.7], [0, -1.05]].forEach(function (p, n) { b.lathe([[0.2, 0], [0.22, 0.12], [0.11, 0.25], [0.1, 3.0], [0.17, 3.15], [0, 3.15]], 'gold', p[0], 0, p[1], 16); for (var j = 0; j < 9; j++) b.torus(0.115, 0.018, 'gold|#b88a1c', p[0], 0.45 + j * 0.3, p[1], { rx: PI / 2, seg: 14 });
        for (var i = 0; i < 9; i++) { var a = i * PI / 4.5 + n; b.tube([[p[0], 3.1, p[1]], [p[0] + cos(a) * 0.5, 3.6, p[1] + sin(a) * 0.5], [p[0] + cos(a) * 1.0, 3.35, p[1] + sin(a) * 1.0], [p[0] + cos(a) * 1.2, 2.95, p[1] + sin(a) * 1.2]], 0.045, 'gold|#f0cf6a', { seg: 12 }); } });
      fountain(b, k, 0, 0.2, 0.95);
    },
    CDG: function (b, k) {   // a ring building with glass tubes crossing its open centre
      b.lathe([[1.25, 0.5], [2.1, 0.5], [2.25, 0.62], [2.25, 1.6], [2.2, 1.75], [1.25, 1.75], [1.25, 0.5]], 'stone|#dcd8cf', 0, 0, 0, 56); [0.78, 1.12, 1.46].forEach(function (y) { b.torus(2.26, 0.035, 'pane|#2a4468', 0, y, 0, { rx: PI / 2, seg: 60 }); });
      for (var i = 0; i < 20; i++) { var a = i / 20 * PI * 2; b.box(0.14, 0.52, 0.2, 'stone|#c9c4ba', cos(a) * 1.75, 0, sin(a) * 1.75, -a); }
      [[0, 0.75, 1.45], [PI / 3, 1.45, 0.8], [2 * PI / 3, 0.7, 1.35]].forEach(function (q) { var c = cos(q[0]), s = sin(q[0]); b.tube([[-c * 1.25, q[1], -s * 1.25], [0, (q[1] + q[2]) / 2, 0], [c * 1.25, q[2], s * 1.25]], 0.17, 'glass|#bfe9ff', { rad: 14 }); b.tube([[-c * 1.25, q[1] - 0.09, -s * 1.25], [0, (q[1] + q[2]) / 2 - 0.09, 0], [c * 1.25, q[2] - 0.09, s * 1.25]], 0.05, k.lamp('#ffe3a6', 1.2)); });
      b.cyl(0.5, 0.6, 0.12, 'stone|#eceae2', 0, 0, 0); b.cyl(0.42, 0.42, 0.02, 'aquabed|#3a9ab4', 0, 0.12, 0);
    },
    FRA: function (b, k) {   // steel arches over a glass hall, a station clock at the front
      for (var i = 0; i < 7; i++) { var x = -2.1 + i * 0.7, p = []; for (var j = 0; j <= 14; j++) { var a = PI * j / 14; p.push([x, sin(a) * 2.5, cos(a) * 1.15]); } b.tube(p, 0.055, 'metal|#dfe6f3', { seg: 28 }); }
      b.add(new k.THREE.CylinderGeometry(1.12, 1.12, 4.2, 28, 1, true, 0, PI), glassD(k, '#a9dcf4', 0.22), 0, 0, 0, 0, { rz: PI / 2, noShadow: true }).scale.x = 1; [-1.8, -0.6, 0.6, 1.8].forEach(function (x) { b.box(0.8, 0.55, 0.5, 'wood|#8a5a34', x, 0, 0); b.sph(0.32, 'leaf', x, 0.72, 0); });
      b.cyl(0.05, 0.07, 1.9, 'metal|#2a3350', 0, 0, 1.3, 12); b.cyl(0.42, 0.42, 0.16, 'metal|#2a3350', 0, 1.75, 1.3, 32, { rx: PI / 2 }); b.cyl(0.36, 0.36, 0.17, k.lamp('#fff8e6', 1.05), 0, 1.75, 1.31, 32, { rx: PI / 2 });
      var hands = [0.2, 0.29].map(function (L, n) { var g = new k.THREE.Group(); g.userData.live = true; g.position.set(0, 1.84, 1.42); k.build(g).box(0.035, L, 0.02, 'pane|#16203a', 0, 0, 0, 0, { r: 0.005 }); b.group.add(g); return g; });
      k.tickers.push(function () { var d = new Date(); hands[0].rotation.z = -(d.getHours() % 12 + d.getMinutes() / 60) / 12 * PI * 2; hands[1].rotation.z = -d.getMinutes() / 60 * PI * 2; });
    },
    SYD: function (b, k) {   // tall shell sails on a broad podium at the water's edge
      b.box(4.7, 0.42, 2.3, 'stone|#d8c3a0', 0, 0, 0); for (var i = 0; i < 6; i++) b.box(1.7, 0.07, 0.13, 'stone|#c9b18c', 0, i * 0.07, 1.75 - i * 0.12, 0, { r: 0.01 });
      /* each sail: two curved faces meeting at a ridge that climbs from the podium to an overhanging point */
      var sail = function (x0, z0, L, H, W, dir, turn) { [-1, 1].forEach(function (side) { var P = [], I = [], n = 14, m = 10, u, v; for (u = 0; u <= n; u++) for (v = 0; v <= m; v++) { var a = u / n, c = v / m, rx = L * Math.pow(a, 1.25), ry = H * sin(a * PI / 2 * 0.96), fx = L * 0.42 * a, w = W * sin(Math.min(1, a * 1.15) * PI / 2), bow = sin(c * PI) * 0.16 * H * a; P.push(dir * (rx + (fx - rx) * c + bow * 0.35), ry * (1 - c) + bow * 0.55, side * (w * Math.pow(c, 0.75) + bow * 0.5)); }
        for (u = 0; u < n; u++) for (v = 0; v < m; v++) { var q = u * (m + 1) + v; I.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); } var g = new k.THREE.BufferGeometry(); g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); b.add(g, dbl(k, '#fbf9f3'), x0, 0.42, z0, turn); }); };
      [[-2.0, 0.1, 1.5, 1.5, 0.62, 1], [-1.1, 0.1, 1.9, 2.35, 0.78, 1], [-0.05, 0.1, 1.6, 1.8, 0.66, 1], [2.1, 0.1, 1.15, 1.2, 0.55, -1], [1.0, -0.75, 1.1, 1.15, 0.36, 1]].forEach(function (q) { sail(q[0], q[1], q[2], q[3], q[4], q[5], 0.12); }); b.box(4.3, 0.55, 0.05, 'glass|#bfe4f5', 0, 0.42, 0.9, 0, { r: 0 });
    },
    ICN: function (b, k) {   // a hanok pavilion with upturned tiled eaves and paper lanterns
      b.box(4.0, 0.28, 2.3, 'stone|#a9a49a', 0, 0, 0); b.box(3.7, 0.1, 2.0, 'wood|#9a6a3c', 0, 0.28, 0); [-1.6, -0.55, 0.55, 1.6].forEach(function (x) { [-0.8, 0.8].forEach(function (z) { b.cyl(0.09, 0.1, 1.45, 'accent|#a83226', x, 0.38, z, 14); }); }); b.box(3.6, 0.16, 1.9, 'accent|#2f7a66', 0, 1.78, 0);
      var f = function (x, z) { var u = Math.abs(x) / 2.45, v = Math.abs(z) / 1.55; return 3.0 - 1.0 * Math.max(v, u * u * 0.55) + 0.34 * Math.pow(u, 5) + 0.3 * Math.pow(v, 6) * u; }; b.sheet(-2.45, 2.45, -1.55, 1.55, 48, 24, f, dbl(k, '#39424f')); b.sheet(-2.45, 2.45, -1.55, 1.55, 24, 12, function (x, z) { return f(x, z) - 0.12; }, dbl(k, '#7a3a2a'));
      for (var i = -10; i <= 10; i++) { var x = i * 0.23; [-1, 1].forEach(function (s) { b.tube([[x, f(x, 0) + 0.02, 0], [x, f(x, s * 0.8) + 0.02, s * 0.8], [x, f(x, s * 1.54) + 0.02, s * 1.54]], 0.032, 'roof|#2c343f', { seg: 8, rad: 5 }); }); } b.tube([[-2.2, 3.05, 0], [0, 3.03, 0], [2.2, 3.05, 0]], 0.09, 'roof|#2c343f');
      lanterns(b, k, [-1.1, 0, 1.1], 1.5, 1.0, '#ffb060');
    },
    LAX: function (b, k) {   // a saucer restaurant held by two crossing parabolic arches
      [0.55, -0.55].forEach(function (r) { var c = cos(r), s = sin(r), p = []; for (var i = 0; i <= 24; i++) { var u = i / 12 - 1; p.push([u * 2.45 * c, 3.1 * (1 - u * u), u * 2.45 * s]); } b.tube(p, 0.13, 'stone|#f4f3ee', { seg: 40, rad: 10 }); });
      b.cyl(0.38, 0.45, 1.6, 'stone|#e6e3da', 0, 0, 0, 24); b.lathe([[0.4, 1.5], [1.1, 1.62], [1.55, 1.85], [1.55, 1.92], [0.2, 1.92]], 'stone|#f7f6f1', 0, 0, 0, 48); b.cyl(1.38, 1.5, 0.34, 'pane|#58b8d8', 0, 1.92, 0, 40); b.torus(1.46, 0.03, k.lamp('#ffd9a0', 1.6), 0, 1.93, 0, { rx: PI / 2, seg: 50 }); b.lathe([[1.62, 2.26], [1.62, 2.34], [0.6, 2.52], [0, 2.54]], 'stone|#f7f6f1', 0, 0, 0, 48);
      b.cyl(0.02, 0.03, 0.8, 'metal', 0, 3.1, 0, 8); var bc = b.sph(0.08, k.lamp('#ff5a48', 2.4), 0, 3.95, 0, null, { live: true }); k.tickers.push(function (t) { bc.visible = k.RM || (t % 1.6) < 0.9; });
      for (var i = 0; i < 6; i++) { var a = i * PI / 3 + 0.3; b.lathe([[0.03, 0], [0.13, 0.3], [0.05, 0.6], [0, 0.62]], 'accent|' + ['#f0883a', '#2fb0c8', '#e0453f'][i % 3], cos(a) * 1.8, 0, sin(a) * 1.0, 12); }
    },
    AMS: function (b, k) {   // a turning windmill among striped tulip beds
      b.lathe([[0.78, 0], [0.5, 1.7], [0.46, 1.95], [0, 1.95]], 'wood|#8a5a3a', 0, 0, -0.35, 8); b.torus(0.72, 0.05, 'wood|#f1ead9', 0, 0.75, -0.35, { rx: PI / 2 }); b.lathe([[0.55, 1.95], [0.5, 2.15], [0.28, 2.45], [0, 2.52]], 'roof|#3a2c22', 0, 0, -0.35, 12); b.box(0.34, 0.6, 0.06, 'accent|#2f7a4a', 0, 0, 0.36); [0.95, 1.45].forEach(function (y) { b.box(0.22, 0.24, 0.05, k.lamp('#ffd98a', 1.3), 0, y, 0.22 - (y - 0.95) * 0.2); });
      var g = new k.THREE.Group(), q = k.build(g); g.userData.live = true; g.position.set(0, 2.12, 0.42); q.cyl(0.08, 0.08, 0.3, 'metal', 0, -0.15, -0.1, 14, { rx: PI / 2 }); for (var i = 0; i < 4; i++) { var a = i * PI / 2, h = new k.THREE.Group(), w = k.build(h); h.rotation.z = a; w.box(0.05, 1.55, 0.05, 'wood|#5a3d2a', 0, 0, 0, 0, { r: 0.01 }); w.box(0.34, 1.2, 0.015, 'cloth|#f7f2e6', 0.19, 0.3, 0, 0, { r: 0 }); for (var j = 0; j < 6; j++) w.box(0.36, 0.02, 0.03, 'wood|#5a3d2a', 0.19, 0.3 + j * 0.24, 0, 0, { r: 0 }); g.add(h); } k.bake(g); b.group.add(g); k.tickers.push(function (t, dt) { if (!k.RM) g.rotation.z -= dt * 0.7; });
      var col = ['#f0466e', '#f7c63a', '#fbf7f0', '#c45bd8', '#ff8a3a']; [-1, 1].forEach(function (s) { for (var r = 0; r < 5; r++) { b.box(1.5, 0.12, 0.3, 'soil|#5a3f2a', s * 1.6, 0, -0.85 + r * 0.42, 0, { r: 0.02 }); for (var n = 0; n < 8; n++) { var x = s * 1.6 - 0.65 + n * 0.186, z = -0.85 + r * 0.42; b.cyl(0.012, 0.012, 0.18, 'leaf', x, 0.12, z, 5); b.lathe([[0, 0], [0.045, 0.03], [0.052, 0.07], [0.03, 0.12], [0, 0.1]], 'bloom|' + col[r], x, 0.28, z, 8); } } });
    },
    HKG: function (b, k) {   // a red-sailed junk crossing the harbour below a lit skyline
      b.cyl(2.35, 2.4, 0.12, 'stone|#5d6b80', 0, 0, 0, 48); b.cyl(2.22, 2.22, 0.03, 'aquabed|#1d5f80', 0, 0.12, 0, 48); var H = [1.5, 2.2, 1.3, 2.9, 1.9, 2.5, 1.6, 2.05, 1.35];
      H.forEach(function (h, i) { var a = PI + 0.32 + i * 0.31, x = cos(a) * 1.85, z = sin(a) * 1.05 - 0.15; b.box(0.36, h, 0.32, 'pane|' + ['#2a4a78', '#35588a', '#23406a'][i % 3], x, 0.12, z, 0, { r: 0.03 }); for (var r = 0; r < h / 0.2 - 1; r++) for (var c = 0; c < 3; c++) if ((r * 7 + c * 3 + i) % 4) b.box(0.06, 0.08, 0.02, k.lamp(['#ffe3a0', '#9fe0ff', '#ffc0d8'][(r + i) % 3], 1.3), x - 0.1 + c * 0.1, 0.25 + r * 0.2, z + 0.165, 0, { r: 0 }); });
      var g = new k.THREE.Group(), q = k.build(g); g.userData.live = true; q.ext([[-0.8, 0.28], [0.85, 0.36], [0.62, 0], [-0.55, 0]], 0.42, 'wood|#6a3a20', 0, 0, 0, 0, { bevel: 0.06 }); q.box(0.45, 0.2, 0.36, 'wood|#8a5230', -0.45, 0.28, 0); [[-0.35, 1.0, 0.42], [0.2, 1.35, 0.56], [0.62, 0.85, 0.34]].forEach(function (m) { q.cyl(0.02, 0.025, m[1] + 0.2, 'wood|#4a2c18', m[0], 0.3, 0, 8); q.ext([[-m[2] * 0.4, 0], [m[2], 0.1], [m[2] * 0.9, m[1] * 0.62], [m[2] * 0.15, m[1]], [-m[2] * 0.4, m[1] * 0.8]], 0.03, 'cloth|#c4332a', m[0], 0.42, 0.03, 0.25, { bevel: 0.005 }); for (var r = 1; r < 5; r++) q.box(m[2] * 1.3, 0.02, 0.05, 'wood|#4a2c18', m[0] + m[2] * 0.25, 0.42 + m[1] * r / 5.4, 0.03, 0.25, { r: 0 }); }); k.bake(g); b.group.add(g);
      k.tickers.push(function (t) { if (k.RM) t = 0; g.position.set(sin(t * 0.22) * 1.0, 0.13 + sin(t * 1.3) * 0.02, 0.85); g.rotation.z = sin(t * 1.1) * 0.03; g.rotation.y = cos(t * 0.22) > 0 ? 0 : PI; });
    },
    DOH: function (b, k) {   // a very large yellow teddy bear sitting under a desk lamp
      var Y = 'cloth|#f2c52a', D = 'cloth|#dba91e', L = 'cloth|#f8df82'; b.sph(1.0, Y, 0, 1.05, 0, [1, 1.05, 0.9]); b.sph(0.62, L, 0, 1.0, 0.42, [1, 1.1, 0.75]); b.sph(0.72, Y, 0, 2.35, 0.1); b.sph(0.32, L, 0, 2.2, 0.68, [1.1, 0.8, 0.8]); b.sph(0.1, 'pane|#2a1d0a', 0, 2.32, 0.95, [1.3, 0.9, 0.8]); [-1, 1].forEach(function (s) { b.sph(0.26, Y, s * 0.56, 2.95, 0.02, [1, 1, 0.6]); b.sph(0.15, L, s * 0.56, 2.95, 0.14, [1, 1, 0.5]); b.sph(0.075, 'pane|#2a1d0a', s * 0.25, 2.48, 0.72); b.sph(0.36, D, s * 1.0, 1.35, 0.25, [0.75, 1.5, 0.85]).rotation.z = s * 0.45; b.sph(0.42, D, s * 0.72, 0.36, 0.72, [0.9, 0.85, 1.5]); b.sph(0.26, L, s * 0.76, 0.38, 1.3, [1, 1.05, 0.35]); });
      b.cyl(0.6, 0.65, 0.12, 'metal|#2b2f3a', 1.75, 0, -0.5); b.tube([[1.75, 0.1, -0.5], [2.05, 1.8, -0.6], [1.9, 3.3, -0.5], [0.6, 4.3, -0.05]], 0.07, 'metal|#2b2f3a'); b.lathe([[0.2, 0.6], [0.8, 0.02], [0.88, 0], [0.85, 0.05], [0.3, 0.65], [0.18, 0.75]], 'metal|#2b2f3a', 0.35, 3.45, 0.05, 32); b.cyl(0.72, 0.72, 0.03, k.lamp('#fff0c0', 1.9), 0.35, 3.5, 0.05); var h = k.halo('#ffe9b0', 4.2, 0.35); h.position.set(0.35, 3.2, 0.4); b.group.add(h);
    },
    IST: function (b, k) {   // a tiled dome carried by tulip-shaped columns
      for (var i = 0; i < 8; i++) { var a = i * PI / 4 + PI / 8, x = cos(a) * 1.75, z = sin(a) * 1.15; b.lathe([[0.16, 0], [0.18, 0.08], [0.08, 0.18], [0.07, 1.35], [0.2, 1.7], [0.42, 2.0], [0.36, 2.02], [0, 1.9]], 'stone|#f4efe4', x, 0, z, 20); b.torus(0.4, 0.035, 'accent|#d2412f', x, 2.0, z, { rx: PI / 2, seg: 22 }); }
      b.lathe([[2.25, 2.05], [2.3, 2.15], [2.25, 2.3], [1.9, 2.3]], 'stone|#f7f3ea', 0, 0, 0, 56).scale.z = 0.7; var d = b.add(new k.THREE.SphereGeometry(1.95, 48, 18, 0, PI * 2, 0, PI / 2), 'roof|#2d6fb0', 0, 2.3, 0); d.scale.set(1, 0.72, 0.7); for (i = 0; i < 12; i++) { a = i * PI / 6; var p = []; for (var j = 0; j <= 8; j++) { var e = j / 8 * PI / 2; p.push([cos(a) * cos(e) * 1.97, 2.3 + sin(e) * 1.42, sin(a) * cos(e) * 1.38]); } b.tube(p, 0.03, 'gold', { seg: 16, rad: 6 }); } b.lathe([[0.1, 0], [0.14, 0.1], [0.04, 0.2], [0.09, 0.32], [0, 0.55]], 'gold', 0, 3.68, 0, 14); lanterns(b, k, [-0.9, 0, 0.9], 1.45, 0, '#ffcf8a');
    },
    MUC: function (b, k) {   // a blue-and-white striped pole below snowy peaks, chestnut trees and benches
      [[-1.7, 1.8, 1.0], [-0.7, 2.6, 1.15], [0.55, 2.2, 1.1], [1.6, 1.6, 0.95]].forEach(function (m, i) { var g = new k.THREE.ConeGeometry(m[2], m[1], 7, 5), p = g.attributes.position; for (var v = 0; v < p.count; v++) { var y = p.getY(v), n = sin(v * 12.9 + i) * 0.09 * (m[1] / 2 - y); p.setX(v, p.getX(v) * (1 + n)); p.setZ(v, p.getZ(v) * (1 - n)); } g.computeVertexNormals(); b.add(g, 'rock|#7487ab', m[0], m[1] / 2, -0.75); var c = new k.THREE.ConeGeometry(m[2] * 0.42, m[1] * 0.4, 7); b.add(c, 'snow|#f7faff', m[0], m[1] * 0.81, -0.75); });
      b.cyl(0.085, 0.1, 4.0, 'panel|#fbfaf6', 0.2, 0, 0.5, 18); var s = []; for (var i = 0; i <= 90; i++) s.push([0.2 + cos(i * 0.42) * 0.094, 0.1 + i * 0.043, 0.5 + sin(i * 0.42) * 0.094]); b.tube(s, 0.045, 'accent|#2f6fd0', { seg: 200, rad: 5 }); b.torus(0.42, 0.075, 'leaf', 0.2, 3.35, 0.5, { rx: PI / 2 }); b.sph(0.12, 'gold', 0.2, 4.1, 0.5);
      [1.6, 2.2, 2.8].forEach(function (y, n) { b.box(1.3 - n * 0.2, 0.05, 0.05, 'wood|#8a5a32', 0.2, y, 0.5); [-1, 1].forEach(function (q) { b.box(0.24, 0.26, 0.03, 'accent|' + ['#c0392b', '#2f6fd0', '#e0b03a', '#3f7f3a'][(n * 2 + (q > 0)) % 4], 0.2 + q * (0.45 - n * 0.08), y - 0.27, 0.5); }); }); [-1.75, 1.85].forEach(function (x) { b.cyl(0.07, 0.1, 0.9, 'trunk', x, 0, 0.75, 10); b.add(k.fx.rock(0.55, x * 9 + 40, 2), 'leaf|#4c8a3e', x, 1.25, 0.75); });
    }
  };
  function dbl(k, c) { var m = new k.THREE.MeshToonMaterial({ color: c, gradientMap: k.gradient(), side: k.THREE.DoubleSide }); m.userData.outlineParameters = { thickness: 0.0035, color: [0.03, 0.04, 0.09], alpha: 1 }; return m; }
  function glassD(k, c, o) { var m = new k.THREE.MeshToonMaterial({ color: c, gradientMap: k.gradient(), side: k.THREE.DoubleSide, transparent: true, opacity: o, depthWrite: false }); m.userData.outlineParameters = { visible: false }; return m; }
  function lanterns(b, k, xs, y, z, c) { xs.forEach(function (x) { b.sph(0.15, k.lamp(c, 1.5), x, y, z, [1, 1.25, 1]); b.cyl(0.07, 0.07, 0.04, 'wood|#3a2418', x, y + 0.18, z, 12); b.cyl(0.07, 0.07, 0.04, 'wood|#3a2418', x, y - 0.22, z, 12); var h = k.halo(c, 1.1, 0.35); h.position.set(x, y, z); b.group.add(h); }); }
  function fountain(b, k, x, z, r) { k.fountain(b, x, z, (r + 0.08) / 1.38, { frame: 'stone|#efe6d4', frame2: 'stone|#cfc4ae', trim: 'gold|#d8b46a' }); }
  function globe(b, k, d) {   // airports without their own landmark: the Lab's globe, large, with this country in gold
    b.cyl(1.0, 1.08, 0.3, 'stone|#e6dfd0', 0, 0, 0, 48); b.torus(1.02, 0.03, 'gold', 0, 0.3, 0, { rx: PI / 2, seg: 60 }); k.globe(b.group, 0, 0, { s: 1.75, y: 0.3, hi: d.code.toUpperCase(), v: 0.16 });
  }
  function jewel(b, k) {   // Singapore: an indoor waterfall through a glass torus roof, ringed by a terraced garden
    var T = k.THREE, i, r, a, rnd = rng(7), leaf = ['#2f8a4e', '#49b06a', '#1f6a40', '#7cc46a'];
    for (r = 0; r < 4; r++) { var R0 = 1.75 + r * 0.5, h = 0.35 + r * 0.42, s = new T.Shape(); s.absarc(0, 0, R0 + 0.55, 0.1, PI - 0.1, false); s.absarc(0, 0, R0, PI - 0.1, 0.1, true); var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 40 }); g.rotateX(-PI / 2); b.add(g, r % 2 ? 'stone|#a39a8a' : 'stone|#b8ae9c', 0, 0, 0);
      for (i = 0; i < 22 + r * 5; i++) { a = 0.16 + (PI - 0.32) * (i + rnd() * 0.6) / (22 + r * 5); var q = R0 + 0.18 + rnd() * 0.22, x = cos(a) * q, z = -sin(a) * q, sz = 0.13 + rnd() * 0.17; var lf = { leaf: 'leaf|' + leaf[i % 4], leafDark: 'leaf|' + leaf[(i + 2) % 3 === 1 ? 2 : 0] }; if (i % 5 === 0) k.put(b, 'tree', x, z, i, 0.44 + rnd() * 0.12, h, lf); else k.put(b, i % 7 ? 'bush' : 'flowers', x, z, i * 1.7, i % 7 ? sz * 2.3 : 1, h, lf); } }
    b.lathe([[1.5, 0], [1.55, 0.08], [1.55, 0.3], [1.45, 0.34], [1.35, 0.3], [1.35, 0.1], [0, 0.1]], 'stone|#8d99a6', 0, 0, 0.1, 48); b.cyl(1.36, 1.36, 0.02, 'aquabed|#2a86a8', 0, 0.22, 0.1, 44);
    var fall = new T.Mesh(new T.CylinderGeometry(0.62, 0.5, 7.4, 48, 1, true), new T.ShaderMaterial({ uniforms: { t: k.fx.U.uTime }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float t; varying vec2 u; float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.23))) * 43758.5); } void main(){ float c = floor(u.x * 90.); float s = h(vec2(c, 1.)); float y = u.y * (3. + s * 3.) + t * (1.6 + s * 1.4); float k = smoothstep(.15, .9, h(vec2(c, floor(y)))) * smoothstep(0., .5, fract(y)); float a = .28 + .55 * k; a *= smoothstep(1., .97, u.y) ; gl_FragColor = vec4(mix(vec3(.62,.85,1.), vec3(1.05), k), a); }' })); fall.material.userData.outlineParameters = { visible: false }; fall.position.set(0, 3.9, 0.1); fall.userData.live = true; b.group.add(fall);
    b.torus(1.5, 0.12, 'metal|#eef3fb', 0, 7.5, 0.1, { rx: PI / 2, seg: 60 }); b.torus(0.72, 0.09, 'metal|#eef3fb', 0, 7.35, 0.1, { rx: PI / 2, seg: 48 }); for (i = 0; i < 24; i++) { a = i / 24 * PI * 2; b.tube([[cos(a) * 0.72, 7.35, 0.1 + sin(a) * 0.72], [cos(a + 0.12) * 1.15, 7.05, 0.1 + sin(a + 0.12) * 1.15], [cos(a + 0.26) * 1.5, 7.5, 0.1 + sin(a + 0.26) * 1.5]], 0.025, 'metal|#cfe2f5', { seg: 8, rad: 5 }); }
    var mist = []; for (i = 0; i < 7; i++) { var m = k.halo('#dff4ff', 1.6, 0.14); m.userData.p = i / 7; b.group.add(m); mist.push(m); } k.tickers.push(function (t) { if (k.RM) t = 0; mist.forEach(function (m, i) { var u = (m.userData.p + t * 0.09) % 1; m.position.set(cos(i * 2.4) * (0.4 + u), 0.3 + u * 1.1, 0.1 + sin(i * 2.4) * (0.3 + u * 0.7)); m.material.opacity = 0.2 * (1 - u); }); });
    if (k.fx.tier !== 'low') { var rays = k.fx.godRays(3, 6.5, 2, '#d6f0ff', 4); rays.position.y = 0.4; b.group.add(rays); }
  }

  /* ---------------------------------------------------------------- the terminal */
  R3.airport = async function (k, d) {
    var T = k.THREE, sc = k.scene, K = await k.kit('airport'), RM = k.RM, acc = d.accent, over = { accent: acc }, G = function (n, o) { return K.get(n, Object.assign({}, over, o)); }, rnd = rng(d.hash + 11), i, x, z;
    var HL = R3.HALLS && R3.HALLS[d.hub], HT = HL ? HL.h : 7.4, CUT = HL ? HL.cut : 6.6, topAt = function (x, z) { return HL ? HL.f(x, z) + 0.06 : 7.4; }; var hall = new T.Group(), b = k.build(hall); sc.add(hall); var trim = '#' + new T.Color(acc).getHexString(); acc = trim; over.accent = acc;
    k.theme = { frame: 'wood|#9a6a42', frame2: 'metal|#3a4258', trim: 'metal|#e3e8f2', cloth: 'cloth|' + acc, pot: 'pot|#f1ead9', shade: 'metal|' + acc }; var hi = k.fx.tier === 'high', navy = '#1b2546';
    /* floor: polished stone tiles with this hub's own inlay, set in a brass border */
    var fc = document.createElement('canvas'); fc.width = 2048; fc.height = Math.round(2048 * 16.8 / 45.2); var g = fc.getContext('2d'), S = 2048 / 45.2, base = HL ? new T.Color(HL.soft) : new T.Color('#8b95ae').lerp(new T.Color(acc), 0.1); g.fillStyle = '#' + base.getHexString(); g.fillRect(0, 0, fc.width, fc.height);
    for (x = 0; x < 45.2; x += 1.5) for (z = 0; z < 17; z += 1.5) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + (rnd() * 0.1).toFixed(3) + ')' : 'rgba(20,28,60,' + (rnd() * 0.09).toFixed(3) + ')'; g.fillRect(x * S, z * S, 1.5 * S, 1.5 * S); g.strokeStyle = 'rgba(30,38,70,.28)'; g.lineWidth = 1.4; g.strokeRect(x * S, z * S, 1.5 * S, 1.5 * S); }
    if (HL) HL.floor(g, fc.width, fc.height); else if (d.floor) { g.save(); g.globalAlpha = 0.85; g.scale(fc.width / 1800, fc.height / 664); try { d.floor(g, 1800, 664); } catch (e) {} g.restore(); }
    var ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace; ft.anisotropy = 8; var fm = k.fx.surface(new T.MeshToonMaterial({ map: ft, gradientMap: k.gradient() }), 'floor'), fl = new T.Mesh(new T.PlaneGeometry(45.2, 16.8), fm); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 2.3); fl.receiveShadow = true; sc.add(fl);
    var mr = k.fx.mirror(45.2, 16.8, '#aab4cc'); if (mr) { mr.position.set(0, -0.015, 2.3); sc.add(mr); fm.transparent = true; fm.opacity = 0.84; }
    b.box(46, 0.9, 18, 'roof|' + navy, 0, -0.95, 2.3, 0, { r: 0.1 }); [NZ + 0.55, 1.95].forEach(function (z, n) { b.box(44, 0.02, n ? 0.07 : 0.1, 'gold', 0, 0.002, z, 0, { r: 0 }); });

    /* the forecourt behind the check-in wall, so the floor never just stops */
    b.box(46, 0.12, 7.4, 'path|#8791aa', 0, -0.16, 14.9, 0, { r: 0 }); b.box(46, 0.2, 0.3, 'stone|#d9d3c8', 0, -0.1, 18.6, 0); for (x = -20; x <= 20; x += 5) { b.lathe([[0.16, 0], [0.18, 0.1], [0.12, 0.16], [0.12, 0.7], [0.16, 0.78], [0, 0.82]], 'metal|#dfe5f0', x, -0.05, 17.6, 14); if (x % 10 === 0) { b.box(2.2, 0.5, 0.8, 'stone|#c9c2b4', x + 2.5, -0.05, 13.2); for (i = -2; i <= 2; i++) b.add(k.fx.rock(0.34, i * 3 + x + 60, 2), 'leaf|#3f8a4a', x + 2.5 + i * 0.4, 0.62, 13.2); } }
    /* the glass front onto the apron: mullions, transoms and six boarding gates */
    if (HL) {   // the glass follows this building's own roof line, and leans if the real one does
      var fg0 = new T.Group(), fb = k.build(fg0), top = function (x) { return topAt(x, NZ) - 0.05; }, pts = [[-WX, 0], [WX, 0]]; for (x = 22; x >= -22; x -= 1) pts.push([x, top(x)]); pts[2][0] = WX; pts[pts.length - 1][0] = -WX; hall.add(fg0); fg0.position.z = NZ; if (HL.lean) fg0.rotation.x = -HL.lean;
      var gs = fb.add(new T.ShapeGeometry(new T.Shape(pts.map(function (p) { return new T.Vector2(p[0], p[1]); }))), glassD(k, '#a9d8f2', 0.13), 0, 0, 0, 0, { noShadow: true }); gs.renderOrder = 2; var gap = d.hub === 'LHR' ? 1.256 : d.hub === 'HND' ? 2.26 : 1.6;
      for (x = -WX; x <= WX + 0.01; x += gap) fb.box(0.08, top(x), 0.16, 'metal|#e3e8f2', x, 0, 0, 0, { noShadow: true, r: 0.02 }); for (var yy0 = 2.95; yy0 < HT - 0.6; yy0 += d.hub === 'LHR' ? 1.05 : 1.9) fb.box(45.2, d.hub === 'LHR' ? 0.05 : 0.09, d.hub === 'LHR' ? 0.34 : 0.18, 'metal|#e3e8f2', 0, yy0, 0, 0, { noShadow: true, r: 0.02 });
      fb.tube(pts.slice(2).map(function (p) { return [p[0], p[1], 0]; }), 0.12, 'metal|#e3e8f2', { seg: 90, noShadow: true }); b.box(45.2, 0.4, 0.4, 'stone|#6d7896', 0, 0, NZ, 0, { noShadow: true });
    } else {
    var gl = b.add(new T.PlaneGeometry(45.2, 7.4), glassD(k, '#a9d8f2', 0.13), 0, 3.7, NZ, 0, { noShadow: true }); gl.renderOrder = 2;
    for (x = -22.5; x <= 22.6; x += 1.875) b.box(0.09, 7.4, 0.16, 'metal|#e3e8f2', x, 0, NZ, 0, { noShadow: true, r: 0.02 }); [0.05, 2.75, 5.1, 7.3].forEach(function (y) { b.box(45.2, 0.12, 0.2, 'metal|#e3e8f2', 0, y, NZ, 0, { noShadow: true, r: 0.02 }); }); b.box(45.2, 0.4, 0.4, 'stone|#6d7896', 0, 0, NZ, 0, { noShadow: true });
    }
    GATE.forEach(function (gx, n) {
      b.ext([[-1.25, 0], [-1.25, 2.55], [-0.9, 2.9], [0.9, 2.9], [1.25, 2.55], [1.25, 0], [0.95, 0], [0.95, 2.4], [-0.95, 2.4], [-0.95, 0]], 0.5, 'panel|#f1f3f8', gx, 0, NZ + 0.12); b.box(1.9, 2.4, 0.06, 'pane|#22304f', gx, 0, NZ - 0.12, 0, { r: 0 }); b.box(1.7, 0.05, 0.05, k.lamp('#ffe7b8', 1.5), gx, 2.33, NZ + 0.2, 0, { r: 0 });
      b.screen(2.1, 0.62, 128, function (g, w, h) { g.fillStyle = '#0c1330'; g.fillRect(0, 0, w, h); g.fillStyle = acc; g.fillRect(0, 0, h * 1.15, h); g.fillStyle = '#fff'; g.font = '800 ' + h * 0.52 + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.gates[n], h * 0.575, h * 0.53); g.textAlign = 'left'; g.font = '700 ' + h * 0.3 + 'px system-ui'; g.fillStyle = '#ffe9a8'; g.fillText((d.dest(n) || 'Boarding').slice(0, 15), h * 1.3, h * 0.36, w - h * 1.4); g.fillStyle = '#9fd8ff'; g.font = '600 ' + h * 0.22 + 'px system-ui'; g.fillText(d.dest(n) ? 'Gate ' + d.gates[n] : 'Gate open', h * 1.3, h * 0.72); }, gx, 3.28, NZ + 0.42, 0);
      if (n !== 1) { b.box(0.72, 0.95, 0.4, 'panel|#eef1f7', gx + 1.75, 0, NZ + 1.0); b.box(0.78, 0.06, 0.5, 'wood|#9a6a38', gx + 1.75, 0.95, NZ + 1.0); b.box(0.6, 0.12, 0.42, 'accent|' + acc, gx + 1.75, 0.45, NZ + 1.0); }
    });

    /* solid end walls: arrivals to the west, the way out to the east */
    [[-WX, 2.5, 'ARRIVALS'], [WX, 3.5, 'WAY OUT']].forEach(function (w) {
      var g2 = new T.Group(), q = k.build(g2), s = Math.sign(w[0]), L = SZ - NZ; sc.add(g2);
      var tp = [[NZ, 0]]; for (var zq = 0; zq <= 14; zq++) { var zv = NZ + (SZ - NZ) * zq / 14; tp.push([zv, topAt(w[0], zv)]); } tp.push([SZ, 0]); q.ext(tp.map(function (p) { return [-s * p[0], p[1]]; }), 0.35, 'stone|#d9d3c8', w[0] + s * 0.18, 0, 0, -s * PI / 2, { noShadow: true, bevel: 0, holes: [[[w[1] - 1.7, 0.0], [w[1] - 1.7, 2.9], [w[1] + 1.7, 2.9], [w[1] + 1.7, 0.0]].map(function (p) { return [-s * p[0], p[1]]; })] });
      for (var j = 0; j < 8; j++) { var zz = NZ + 1.1 + j * 2.1; if (Math.abs(zz - w[1]) > 2.1) { if (HL && HL.ends) continue; var ph0 = Math.min(5.6, topAt(w[0], zz + Math.sign(zz - 2.3) * 0.9) - 1.3); q.box(0.1, ph0, 1.5, 'wood|#8a6244', w[0] - s * 0.03, 0.7, zz, 0, { noShadow: true }); q.box(0.05, ph0 - 0.4, 0.05, k.lamp('#ffdca0', 1.2), w[0] - s * 0.1, 0.9, zz + 0.85, 0, { r: 0 }); } } q.box(0.2, 0.35, L, 'stone|#6d7896', w[0] - s * 0.02, 0, 2.3, 0, { noShadow: true });
      [-1.75, 1.75].forEach(function (o) { q.box(0.5, 3.05, 0.2, 'metal|#e3e8f2', w[0], 0, w[1] + o); }); q.box(0.5, 0.25, 3.7, 'metal|#e3e8f2', w[0], 2.85, w[1]);
      q.screen(3.4, 0.62, 100, function (g, W, H) { g.fillStyle = s > 0 ? '#0f5a4a' : acc; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '800 ' + H * 0.55 + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w[2] + (s < 0 ? ' · ' + d.iata : ''), W / 2, H * 0.54); }, w[0] - s * 0.28, 3.45, w[1], -s * PI / 2); [-1, 1].forEach(function (o) { q.box(0.06, 2.75, 1.3, 'glass|#bfe4f5', w[0], 0.05, w[1] + o * 1.02, 0, { r: 0 }); });
      if (HL && HL.ends) HL.ends(k, g2, s); k.bake(g2); k.cutaways.push({ o: g2, show: function (c) { return s < 0 ? c.x > -WX + 0.2 : c.x < WX - 0.2; } });
    });
    /* the south wall: check-in hall. It steps aside while the camera stands behind it */
    var sw = new T.Group(), q = k.build(sw); sc.add(sw); if (HL) { var sp = [[-WX, 0]]; for (x = -WX; x <= WX + 0.01; x += WX / 12) sp.push([x, topAt(x, SZ)]); sp.push([WX, 0]); q.ext(sp, 0.3, 'stone|#dcd8cf', 0, 0, SZ + 0.2, 0, { noShadow: true, bevel: 0 }); } else q.box(45.4, 7.4, 0.3, 'stone|#cfc8bc', 0, 0, SZ + 0.2, 0, { noShadow: true }); for (x = -21; x < 22; x += 3) if (!HL || Math.abs(x) < 17) q.box(1.8, HL ? 1.9 : 3.6, 0.1, x % 2 ? 'glass|#a9d8f2' : 'wood|#8a6244', x, 2.9, SZ, 0, { noShadow: true });
    if (HL && HL.extra) HL.extra(k, b, q);
    k.cutaways.push({ o: sw, show: function (c) { return c.z < SZ - 0.1; } }); k.bake(sw);

    /* roof */
    var rg = new T.Group(), rb = k.build(rg); sc.add(rg); var rf = HL ? HL.f : roof(k, rb, d.roof, acc); if (HL) HL.roof(k, rb);
    if (!HL) for (x = -18.75; x <= 19; x += 7.5) for (z = -2; z <= 8; z += 5) { var pd = G('pendant'); rb.put(pd, x + 1.8, z, 0, 1.5, 5.5); var ph = k.halo('#ffdf9e', 2.4, 0.3); ph.position.set(x + 1.8, 5.55, z); rg.add(ph); }
    k.bake(rg); k.cutaways.push({ o: rg, show: function (c) { return c.y < CUT; } });
    /* columns branch into the roof like trees */
    var CL = HL && HL.cols === false ? [] : COLS; CL.forEach(function (c) { b.lathe([[0.42, 0], [0.42, 0.12], [0.3, 0.3], [0.22, 4.6], [0.26, 4.9], [0, 4.9]], 'panel|#eef1f7', c[0], 0, c[1], 28); b.torus(0.31, 0.03, 'gold', c[0], 0.36, c[1], { rx: PI / 2 }); });
    var cg = new T.Group(), cb = k.build(cg); sc.add(cg); CL.forEach(function (c) { for (var a = 0; a < 6; a++) { var u = a * PI / 3 + 0.4, ex = c[0] + cos(u) * 2.3, ez = c[1] + sin(u) * 2.3; cb.tube([[c[0], 4.7, c[1]], [c[0] + cos(u) * 0.7, 5.9, c[1] + sin(u) * 0.7], [ex, rf(ex, ez) - 0.2, ez]], 0.09, 'panel|#eef1f7', { seg: 12, noShadow: true }); } }); k.bake(cg); k.cutaways.push({ o: cg, show: function (c) { return c.y < CUT; } });

    /* furnishings from the Blender kit */
    [-15, -7.5, 0].forEach(function (sx) { b.put(G('seats'), sx, -2.72, PI); b.put(G('seats'), sx, -2.02, 0); b.box(0.5, 0.42, 0.5, 'wood|#8a6244', sx + 1.45, 0, -2.37); }); b.put(G('duffel', { accent: '#c8683a' }), -14.2, -1.35, 0.4); b.put(G('case', { accent: '#e0a83a' }), -8.8, -1.4, 0.5); b.put(G('case', { accent: '#4aa86a' }), 1.4, -1.35, -0.4);
    b.put(G('booth'), X(470), Z(236), 0, 0.98); [-1.5, -0.5, 0.5, 1.5].forEach(function (o, n) { k.put(b, 'stanchion', X(470) + o * 0.9, -2.95); if (n < 3) k.rope(b, X(470) + o * 0.9, -2.95, X(470) + (o + 1) * 0.9, -2.95); });
    b.put(G('infodesk'), X(715), Z(414), 0, 0.98); k.put(b, 'plant', X(715) + 2.5, Z(398), 0, 1.5);
    b.put(G('carousel'), X(350), Z(708), 0, 1.02); b.put(G('trolley', { accent: acc }), X(350) + 3.2, Z(745), 0.7); b.put(G('trolley', { accent: acc }), X(350) + 3.2, Z(715), 0.7);
    [0, 1, 2, 3].forEach(function (n) { var cx = X(1175) + n * 2.1; b.put(G('checkin'), cx, Z(765), 0, 0.98); b.screen(1.5, 0.27, 120, function (g, w, h) { g.fillStyle = '#0c1330'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe9a8'; g.font = '800 ' + h * 0.6 + 'px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CHECK-IN ' + (n + 1), w / 2, h * 0.54); }, cx, 2.02, Z(765) - 0.155, 0); });
    [-0.6, 0.2, 1.0].forEach(function (o) { b.put(G('kiosk'), X(1030) + o, Z(786), 0.0); }); b.put(G('plaque'), X(1500), Z(664), 0, 1);
    [[300, 330], [980, 300], [1560, 400], [420, 640], [1590, 760], [60, 330], [1740, 330], [560, 770], [1060, 330]].forEach(function (p, n) { k.put(b, 'plant', X(p[0]), Z(p[1]), n * 1.3, 1.5 + (n % 3) * 0.12); });
    /* café */
    var kx = X(680), kz = Z(765); [-1.13, 1.13].forEach(function (o) { var q = k.std('counter', { frame: 'wood|#8a5c38' }); q.scale.set(0.83, 1, 1); q.rotation.y = PI; q.position.set(kx + o, 0, kz); hall.add(q); }); b.put(G('coffee'), kx - 1.4, kz + 0.05, 0, 1.1, 1.03); b.box(1.5, 0.5, 0.5, 'glass|#dff2fb', kx + 0.7, 1.03, kz); for (i = 0; i < 6; i++) b.torus(0.08, 0.045, 'bread|#c98a48', kx + 0.15 + i * 0.22, 1.1, kz + 0.02, { rx: PI / 2, seg: 14 }); [-1.5, -0.5, 0.5, 1.5].forEach(function (o) { k.put(b, 'barstool', kx + o, kz - 0.85); });
    if (HL && HL.edo) { var ek = HL.edo(k, 4.9, 1, true); ek.rotation.y = PI; ek.position.set(kx, 0, kz + 1.05); hall.add(ek); } else for (i = 0; i < 9; i++) b.box(0.52, 0.06, 1.0, 'cloth|' + (i % 2 ? '#fbf7ee' : acc), kx - 2.05 + i * 0.51, 2.55, kz - 0.05, 0, { rx: 0.35, r: 0.01 }); [-2.1, 2.1].forEach(function (o) { b.cyl(0.05, 0.05, 2.7, 'metal', kx + o, 0, kz + 0.35, 12); }); b.screen(1.5, 0.5, 120, function (g, w, h) { g.fillStyle = '#3a2418'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe9c0'; g.font = '700 ' + h * 0.55 + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Café', w / 2, h * 0.52); }, kx, 2.98, kz + 0.2, 0);

    /* duty free: an open boutique you can see into */
    var sx = X(1310), z0 = Z(190), z1 = Z(340), zc = (z0 + z1) / 2; b.box(7.5, 0.06, 3.75, 'wood|#b98a58', sx, 0, zc, 0, { r: 0 }); [-1.85, 1.85].forEach(function (o) { b.box(0.16, 2.9, 0.16, 'gold', sx + o * 2, 0, z1 - 0.1); }); b.box(7.7, 0.22, 4.0, 'panel|#f4efe4', sx, 2.9, zc, 0, { r: 0.08 }); b.box(7.6, 0.6, 0.18, 'accent|' + acc, sx, 3.0, z1 + 0.02); b.box(7.4, 0.05, 0.08, k.lamp('#ffe7b8', 1.5), sx, 2.86, z1, 0, { r: 0 });
    b.screen(5.6, 0.5, 110, function (g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = '#fff7e2'; g.font = '700 ' + h * 0.78 + 'px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DUTY FREE · ' + d.iata, w / 2, h * 0.54); }, sx, 3.31, z1 + 0.125, 0, { alpha: true });
    [-2.9, -1.35, 0.2, 1.75, 3.1].forEach(function (o) { b.put(G('shelf'), sx + o * 0.98, z0 + 0.5, 0, 1.02); }); [-1, 1].forEach(function (s) { b.put(G('shelf'), sx + s * 3.45, zc + 0.35, -s * PI / 2, 1); }); k.put(b, 'counter', sx + 1.7, z1 - 0.8, 0, 0.93); b.box(0.4, 0.26, 0.06, 'pane|#16203a', sx + 2.2, 0.98, z1 - 0.8, 0.3);
    [[0.75, 0.3], [0.55, 0.62], [0.32, 0.9]].forEach(function (r, n) { b.cyl(r[0], r[0], 0.05, 'glass|#e6f4ff', sx - 1.4, r[1], z1 - 1.0, 32); for (i = 0; i < 8 - n * 2; i++) { var a = i / (8 - n * 2) * PI * 2; b.lathe([[0.06, 0], [0.07, 0.03], [0.07, 0.13], [0.025, 0.17], [0.025, 0.21], [0, 0.21]], 'goods|' + ['#e0a83a', '#c23a4a', '#7ac0d8', '#b78ad0'][(i + n) % 4], sx - 1.4 + cos(a) * r[0] * 0.75, r[1] + 0.05, z1 - 1.0 + sin(a) * r[0] * 0.75, 10); } }); b.cyl(0.05, 0.08, 1.0, 'gold', sx - 1.4, 0, z1 - 1.0, 12);

    /* landmark on its dais, or the Jewel garden */
    var lg = new T.Group(), lb = k.build(lg); lg.position.set(X(900), 0, Z(d.isSG ? 545 : 555)); sc.add(lg);
    if (d.isSG) (HL ? HL.mark : jewel)(lb, k); else { b.cyl(2.75, 2.85, 0.16, 'stone|#e6dfd0', lg.position.x, 0, lg.position.z, 64).scale.z = 0.62; b.torus(2.8, 0.03, 'gold', lg.position.x, 0.15, lg.position.z, { rx: PI / 2, seg: 72 }).scale.y = 0.62; lg.position.y = 0.16; ((HL && HL.mark) || LM[d.hub] || globe)(lb, k, d); }
    k.bake(lg);

    /* departures board, live */
    b.put(G('board'), X(330), Z(238), 0, 1); var lines = d.rows, bd = b.screen(3.3, 1.55, 200, function (g, w, h, t) {
      g.fillStyle = '#0a1026'; g.fillRect(0, 0, w, h); var rh = h / (lines.length + 1.2); g.textBaseline = 'middle'; g.fillStyle = '#9fb0d6'; g.font = '700 ' + rh * 0.42 + 'px system-ui'; g.fillText('DEPARTURES', w * 0.03, rh * 0.62); g.fillText('GATE', w * 0.72, rh * 0.62);
      var flip = Math.floor(t / 3.2) % lines.length, fr = (t / 3.2) % 1; lines.forEach(function (r, n) { var y = rh * (1.2 + n) + rh / 2; g.fillStyle = n % 2 ? '#0f1734' : '#131d40'; g.fillRect(0, y - rh / 2 + 1, w, rh - 2); var nm = r[0].toUpperCase(); if (n === flip && fr < 0.22 && t) nm = nm.replace(/[A-Z]/g, function (c, j) { return j / nm.length < fr / 0.22 ? c : String.fromCharCode(65 + Math.floor(t * 40 + j * 7) % 26); }); g.fillStyle = '#ffd24a'; g.font = '700 ' + rh * 0.56 + 'px ui-monospace,Menlo,monospace'; g.fillText(nm.slice(0, 17), w * 0.03, y); g.fillText(r[1], w * 0.72, y); g.fillStyle = '#7ff0c0'; g.font = '600 ' + rh * 0.4 + 'px system-ui'; g.fillText('SAMPLE', w * 0.86, y); }); }, X(330), 2.42, Z(238) + 0.125, 0, { live: true });
    var bt = 0; if (!RM) k.tickers.push(function (t, dt) { bt += dt; if (bt > 0.12) { bt = 0; var f = (t / 3.2) % 1; if (f < 0.3) bd.redraw(t); } });
    /* hanging welcome banner with the flag */
    b.screen(5.4, 1.15, 110, function (g, w, h) { var q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#131c40'); q.addColorStop(1, '#22305f'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = acc; g.fillRect(0, h * 0.9, w, h * 0.1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe9a8'; g.font = '700 ' + h * 0.42 + 'px Georgia,serif'; g.fillText('Welcome to ' + d.city, w / 2, h * 0.36, w * 0.92); g.fillStyle = '#cfe0ff'; g.font = '600 ' + h * 0.22 + 'px system-ui'; g.fillText(d.flag + '  ' + d.name, w / 2, h * 0.7, w * 0.92); }, d.isSG ? -9.2 : 0, 5.0, d.isSG ? 2.4 : -1.2, 0, { gain: 1 }); [-2.4, 2.4].forEach(function (o) { b.cyl(0.02, 0.02, 1.6, 'metal', (d.isSG ? -9.2 : 0) + o, 5.55, d.isSG ? 2.4 : -1.2, 6); });
    k.bake(hall);

    /* ------------------------------------------------------------ airside */
    var out = new T.Group(), o = k.build(out); sc.add(out); o.box(220, 0.2, 110, 'stone|' + (d.mood.night ? '#3b445c' : '#7d8496'), 0, -0.5, NZ - 55.4, 0, { r: 0 }); o.box(220, 0.06, 40, 'grass|' + (d.mood.night ? '#2f5a3e' : '#6aa35c'), 0, -0.31, -48, 0, { r: 0 }); o.box(220, 0.08, 6.5, 'stone|' + (d.mood.night ? '#2c3348' : '#646b7e'), 0, -0.31, -41, 0, { r: 0 }); for (x = -100; x < 100; x += 5) { o.box(2.6, 0.02, 0.2, 'panel|#f4f4ee', x, -0.23, -41, 0, { r: 0 }); [-37.4, -44.6].forEach(function (z) { o.sph(0.12, k.lamp('#ffe9a0', 2), x, -0.15, z); }); }
    o.box(200, 0.02, 0.16, 'paint|#f2c94c', 0, -0.29, -18.5, 0, { r: 0 });
    STAND.forEach(function (gx, n) { o.box(0.14, 0.02, 12, 'paint|#f2c94c', gx, -0.29, -12.6, 0, { r: 0 }); [-3.4, 3.4].forEach(function (s) { o.box(0.1, 0.02, 10, 'paint|#f4f4ee', gx + s, -0.29, -11.8, 0, { r: 0 }); }); o.box(1.6, 0.02, 0.12, 'paint|#e04a3a', gx, -0.28, -7.9, 0, { r: 0 });
      var parked = (n + d.hash) % 4 !== 0, col = ['#2fb8a6', '#d8437e', '#d4a937', acc, '#4aa84a', '#e87a3a'][n];
      if (parked) { o.put(K.get('airliner', { accent: col }), gx + 0.35, -12.7, 0, 1.02, -0.3); o.put(K.get('jetbridge', over), gx - 0.95, NZ - 0.55, PI, 0.95, -0.25); if (n % 2) o.put(K.get('tug', { accent: '#f2c94c' }), gx + 2.6, -9.2, 0.5, 1, -0.3); }
      else { o.put(K.get('jetbridge', over), gx - 0.95, NZ - 0.55, PI, 0.95, -0.25); o.put(K.get('tug', { accent: '#f2c94c' }), gx, -11, 1.9, 1, -0.3); } });
    if (HL && HL.tower) HL.tower(o, k); else o.put(K.get('tower'), 27, -34, 0, 1.25, -0.3); for (i = 0; i < 46; i++) { var h = 2 + rnd() * rnd() * 11, wx = -110 + i * 5 + rnd() * 2, wz = -72 - rnd() * 14; o.box(3 + rnd() * 2, h, 3, 'far|' + (d.mood.night ? '#24305a' : ['#8d9bbb', '#a0a8c0', '#8793b0'][i % 3]), wx, -0.4, wz, 0, { r: 0, noShadow: true }); if (d.mood.night || d.mood.key === '#ffd0a0') for (var yy = 0.8; yy < h - 0.6; yy += 1.1) if (rnd() < 0.6) o.box(1.8, 0.22, 0.1, k.lamp('#ffd98a', 0.9), wx, yy, wz + 1.55, 0, { r: 0 }); }
    k.bake(out);
    /* a taxiing jet and one that takes off every so often */
    var taxi = K.get('airliner', { accent: '#d8437e' }); taxi.rotation.y = -PI / 2; taxi.position.set(-30, -0.3, -22.5); k.bake(taxi); sc.add(taxi); var fly = K.get('airliner', { accent: acc }), fg = new T.Group(); k.bake(fly); fly.rotation.y = PI / 2; fg.add(fly); fg.position.set(0, -0.3, -41); sc.add(fg);
    var ease = function (u) { return u * u; }; k.tickers.push(function (t) { if (RM) { fg.visible = false; return; } var u = (t * 0.03 + 0.4) % 1; taxi.position.x = -48 + u * 96; var v = ((t + 6) % 34) / 13; fg.visible = v < 1; if (v < 1) { var lift = Math.max(0, v - 0.55) / 0.45; fg.position.x = 60 - ease(v) * 150; fg.position.y = -0.3 + ease(lift) * 22; fg.rotation.z = -Math.min(1, lift * 3) * 0.2; } });

    /* bags ride the carousel */
    var bags = [], bc = ['#c23a4a', '#3a7bd5', '#e0a83a', '#4aa86a', '#8a5a34', '#5a6480', acc]; for (i = 0; i < 8; i++) { var bg = K.get(i % 3 === 2 ? 'duffel' : 'case', { accent: bc[i % 7] }); k.bake(bg); var bw = new T.Group(); bg.rotation.x = i % 3 === 2 ? 0 : -PI / 2; bg.position.y = i % 3 === 2 ? 0 : 0.13; if (i % 3 !== 2) bg.position.z = 0.36; bw.add(bg); bw.scale.setScalar(0.85); sc.add(bw); bags.push(bw); }
    var LL = 2.1 * 1.02, RR = 1.2 * 1.02, per = 2 * LL + 2 * PI * RR, cxz = [X(350), Z(708)]; k.tickers.push(function (t) { bags.forEach(function (m, n) { var s = ((RM ? 0 : t * 0.42) + n * per / 8) % per, x, z, a; if (s < LL) { x = -LL / 2 + s; z = RR; a = 0; } else if (s < LL + PI * RR) { a = (s - LL) / RR; x = LL / 2 + sin(a) * RR; z = cos(a) * RR; } else if (s < 2 * LL + PI * RR) { x = LL / 2 - (s - LL - PI * RR); z = -RR; a = PI; } else { a = PI + (s - 2 * LL - PI * RR) / RR; x = -LL / 2 + sin(a) * RR; z = cos(a) * RR; } m.position.set(cxz[0] + x, 0.5, cxz[1] + z); m.rotation.set(0.3 * cos(a), a, 0, 'YXZ'); }); });

    /* travellers cross the hall with their bags; they pause, turn and wait if you stand in their way */
    var tr = [], n = { low: 3, balanced: 5, high: 7 }[k.fx.tier]; for (i = 0; i < n; i++) { var av = k.avatar(k.avatarKit, { skin: i % 5, hair: ['short', 'long', 'bun', 'short'][i % 4], hairColor: i % 4, hat: i % 4 === 3 ? 'cap' : 'none', outfit: ['jacket', 'tee'][i % 2], color: (i * 2 + 1) % 7, badge: 'none' }); av.scale.setScalar(1 + (i % 3) * 0.05); sc.add(av); var cs = K.get('case', { accent: bc[(i * 3) % 7] }); k.bake(cs); cs.scale.setScalar(0.8); sc.add(cs); tr.push({ a: av, c: cs, z: i % 2 ? (HL && HL.lane || (d.isSG ? -0.95 : 1.55)) + (i % 3) * 0.12 : 5.9 + (i % 3) * 0.35, x0: i % 2 ? -19 : -6.5, x1: i % 2 ? 19.5 : 13, x: -6 + i * 3.4, dir: i % 3 ? 1 : -1, v: 1.05 + (i % 4) * 0.16, step: i, wait: 0, h: PI / 2 }); }
    k.tickers.push(function (t, dt) { var P = k.playerPos(); tr.forEach(function (w) { var near = Math.abs(P.x - w.x) < 1.1 && (P.x - w.x) * w.dir > 0 && Math.abs(P.z - w.z) < 0.7, go = !RM && !near && w.wait <= 0; w.wait -= dt; if (go) { w.x += w.dir * w.v * dt; w.step += dt * w.v * 7.4; if (w.x > w.x1 || w.x < w.x0) { w.dir *= -1; w.x = Math.max(w.x0, Math.min(w.x1, w.x)); w.wait = 1.5 + (w.step % 3); } }
      var want = w.dir > 0 ? PI / 2 : -PI / 2, dh = Math.atan2(sin(want - w.h), cos(want - w.h)); w.h += dh * Math.min(1, dt * 3.5); w.a.position.set(w.x, 0, w.z); w.a.rotation.y = w.h; w.a.userData.pose(w.step, go, t + w.v * 9); w.c.position.set(w.x - sin(w.h) * 0.5 + cos(w.h) * 0.26, 0, w.z - cos(w.h) * 0.5 - sin(w.h) * 0.26); w.c.rotation.set(go ? -0.32 : 0, w.h, 0, 'YXZ'); }); });

    /* Skytrain: Changi's elevated shuttle glides behind the garden */
    if (d.isSG) { var st = new T.Group(), s2 = k.build(st); s2.box(16, 0.24, 0.9, 'stone|#c3cad8', 9, 4.5, -4.6, 0); for (x = 2; x < 17; x += 4.7) s2.cyl(0.13, 0.16, 4.5, 'stone|#c3cad8', x, 0, -4.9, 14); k.bake(st); sc.add(st); var tn = new T.Group(), t3 = k.build(tn); t3.box(3.4, 0.95, 0.95, 'panel|#f7f9fd', 0, 0, 0, 0, { r: 0.2 }); t3.box(3.1, 0.38, 0.99, 'pane|#22304f', 0, 0.42, 0, 0, { r: 0.08 }); t3.box(3.44, 0.09, 0.98, 'accent|#2fb8a6', 0, 0.18, 0); k.bake(tn); tn.position.set(6, 4.76, -4.6); sc.add(tn); k.tickers.push(function (t) { if (!RM) tn.position.x = 9 + 5.6 * sin(t * 0.22); }); }

    if (R3.airportServices) R3.airportServices(k, d, acc, rf);
    [['#ffd9a0', 34, -14, 5, 1], ['#ffe0b0', 34, 1, 5.4, 0], ['#ffd9a0', 34, 14.5, 5, 2], ['#ffe7c0', 16, sx, 2.6, zc + 0.4], ['#ffd0a0', 16, kx, 3, kz - 0.8]].slice(0, hi ? 5 : 4).forEach(function (l) { var p = new T.PointLight(l[0], l[1], 17, 1.7); p.position.set(l[2], l[3], l[4]); sc.add(p); });
    k.key.shadow.camera.top = 14; k.key.shadow.camera.bottom = -14; k.key.shadow.camera.updateProjectionMatrix();
  };
})();
