/* The Study Room: a warm collegiate reading room at dusk. Twelve oak carrels under green and amber banker's lamps, dark shelving round the walls,
   tall frosted windows, a pendulum clock and a cabinet that holds the visitor's own trophies. The scholars are scripted, not real visitors.
   Room units: x = (px - 600) / 40, z = (py - 380) / 40. Shared parts: room3d-quiet.js. */
(function () {
  'use strict';
  var R3 = window.LLL_ROOM3D = window.LLL_ROOM3D || {}, PI = Math.PI, sin = Math.sin, cos = Math.cos, W = 1200, H = 760, X = function (p) { return (p - W / 2) / 40; }, Z = function (p) { return (p - H / 2) / 40; };
  /* n: number on the brass tag; use: what the visitor can do there; look and act: the scripted scholar */
  var CX = [-9.2, -5.2, 5.2, 9.2], CZ = [-4.4, -0.4, 3.6], C = []; CZ.forEach(function (z, r) { CX.forEach(function (x, c) { C.push({ n: r * 4 + c + 1, x: x, z: z }); }); });
  C[5].use = 'recall'; C[6].use = 'compare';
  R3.STUDY = { W: W, H: H, carrels: C, px: function (x) { return x * 40 + W / 2; }, py: function (z) { return z * 40 + H / 2; }, desk: { x: 0, z: 5.1 }, shelf: { x: 0, z: -8.2 }, globe: { x: 0, z: -2.2 } };
  var box = function (x, z, w, d) { return { x: (x - w / 2) * 40 + W / 2, y: (z - d / 2) * 40 + H / 2, w: w * 40, h: d * 40 }; };
  R3.STUDY.solids = C.map(function (c) { return box(c.x, c.z + 0.05, 2.15, 1.1); }).concat([box(0, 5.1, 3.5, 1.0), box(0, -8.9, 7.2, 1.5), box(0, -2.2, 1.1, 1.1)]);
  R3.studyMood = { sky: '#0d1730', horizon: '#2c3a5c', fog: '#1a1a22', fogNear: 34, fogFar: 110, key: '#ffd9a6', keyI: 0.62, fill: '#ffe0bd', fillI: 0.62, ground: '#4a2f1e', stars: false };
  R3.studySolids = [box(-11.9, 7.4, 1.5, 1.4), box(-8.9, 7.9, 1.4, 1.3), box(-10.4, 6.9, 0.9, 0.9), box(12.6, 8.0, 1.0, 1.0), box(-3.2, 8.7, 0.7, 0.7), box(3.2, 8.7, 0.7, 0.7)];
  R3.study = function (k, d) {
    var T = k.THREE, R = k.room, sc = k.scene, Q = R3.quiet(k), S = Q.S, D = Q.D, NZ = -9.5, SZ = 9.5, WX = 15, HH = 6.3, oak = 'wood|#a8743f', oak2 = 'wood|#8a5a30', dk = 'wood|#4a2e1c', pan = 'panel|#5a3a24', wall = 'panel|#3d4a44', i, no = { noShadow: true }, r0 = { r: 0 }, r2 = { r: 0.02 };
    k.theme = { frame: 'wood|#6a4226', frame2: dk, cloth: 'cloth|#23503f', pot: 'pot|#7a4a30', fur: 'fur|#8a6a4a', fur2: 'fur|#6a4c34', fur3: 'fur|#e6dcc8' };
    Q.floor(R.floor(S.group, 2 * WX, SZ - NZ, 0, 0, function (g, w, h, s) {
      for (var y = 0, r = 0; y < h; y += s * 0.36, r++) for (var x = -(r % 5) * s * 0.7; x < w; x += s * 2.6) { g.fillStyle = ['#604229', '#583c25', '#67482d', '#523722'][(r * 3 + Math.round(x / s * 2)) & 3]; g.fillRect(x + 1, y + 1, s * 2.6 - 2, s * 0.36 - 1.5); }
      var rug = function (cx, cz, rw, rd) { var X0 = (cx + WX) * s, Y0 = (cz - NZ) * s; [['#1c3f33', 0], ['#c9a45a', 0.14], ['#1c3f33', 0.2], ['#7a2f2a', 0.42], ['#c9a45a', 0.5], ['#234c3d', 0.55]].forEach(function (q) { g.fillStyle = q[0]; g.fillRect(X0 - (rw / 2 - q[1]) * s, Y0 - (rd / 2 - q[1]) * s, (rw - q[1] * 2) * s, (rd - q[1] * 2) * s); }); g.fillStyle = 'rgba(201,164,90,.55)'; for (var a = -rd / 2 + 1; a < rd / 2 - 0.6; a += 0.8) { g.save(); g.translate(X0, Y0 + a * s); g.rotate(PI / 4); g.fillRect(-s * 0.13, -s * 0.13, s * 0.26, s * 0.26); g.restore(); } };
      rug(0, 0.2, 3.5, 13.6); rug(-10.4, 7.4, 5.2, 3.2);
    }, { px: 66 }));

    S.box(2 * WX + 40, 0.1, 40, 'far|#12161f', 0, -0.16, 0, 0, no);
    S.box(2 * WX, 0.1, 9, 'wood|#3a2517', 0, -0.13, 9.5 + 4.5, 0, no);
    /* ---- walls ---- */
    Q.wall(function (b) {
      b.box(2 * WX, 0.9, 0.3, wall, 0, 0, NZ - 0.12, 0, r0); b.box(2 * WX, 1.2, 0.3, wall, 0, HH - 1.2, NZ - 0.12, 0, r0);
      [[-15, -11.6], [-9.4, -7.3], [-5.1, 5.1], [7.3, 9.4], [11.6, 15]].forEach(function (p) { b.box(p[1] - p[0], HH, 0.3, wall, (p[0] + p[1]) / 2, 0, NZ - 0.12, 0, r0); }); b.box(2 * WX, 0.16, 0.44, dk, 0, HH - 0.16, NZ + 0.08); b.box(2 * WX, 0.08, 0.36, 'gold', 0, HH - 0.3, NZ + 0.04, 0, r0);
      [-10.5, -6.2, 6.2, 10.5].forEach(function (x) { b.box(2.3, 0.14, 0.42, oak2, x, 0.88, NZ + 0.12); [-1.12, 1.12].forEach(function (e) { b.box(0.14, 4.2, 0.3, oak2, x + e, 0.92, NZ + 0.02, 0, r2); }); b.box(2.5, 0.18, 0.36, oak2, x, 5.08, NZ + 0.04); [-0.37, 0.37].forEach(function (e) { b.box(0.05, 4.1, 0.1, oak2, x + e, 0.98, NZ + 0.02, 0, r0); }); [1.8, 2.6, 3.4, 4.2].forEach(function (y) { b.box(2.2, 0.05, 0.1, oak2, x, y, NZ + 0.02, 0, r0); }); });
    }, function (c) { return c.z > NZ + 0.2; });
    /* frosted glass: only the colour of the evening comes through */
    var frost = R.tex(64, 256, function (g, w, h) { var a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#24406e'); a.addColorStop(0.4, '#6d7f93'); a.addColorStop(0.72, '#dda06e'); a.addColorStop(1, '#f6c98c'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (var i = 0; i < 500; i++) { g.fillStyle = 'rgba(255,255,255,' + (i % 5) * 0.012 + ')'; g.fillRect((i * 37) % w, (i * 91) % h, 2, 2); } });
    var pane = new T.MeshBasicMaterial({ map: frost }); pane.color.setScalar(0.92); pane.userData.outlineParameters = { visible: false }; [-10.5, -6.2, 6.2, 10.5].forEach(function (x) { var m = new T.Mesh(new T.PlaneGeometry(2.2, 4.15), pane); m.position.set(x, 3.0, NZ - 0.04); Q.floor(m); sc.add(m); if (k.fx.tier !== 'low') { var h = R.glow(sc, x, 2.8, NZ + 0.5, '#f0a878', 3.4, 0.13); h.userData.quietGlow = true; } });
    [[-13.3, 2.6, 1], [-8.35, 1.55, 2], [8.35, 1.55, 3], [13.3, 2.6, 4]].forEach(function (q) { Q.shelves(q[0], NZ + 0.36, 0, q[1], 4.4, { seed: q[2] * 91 }); });
    [-1, 1].forEach(function (s) { Q.wall(function (b, g) { b.box(0.3, HH, SZ - NZ, wall, s * (WX + 0.12), 0, 0, 0, no); b.box(0.44, 0.16, SZ - NZ, dk, s * (WX - 0.06), HH - 0.16, 0); b.box(0.3, 0.08, SZ - NZ, 'gold', s * (WX - 0.04), HH - 0.3, 0, 0, r0); [-6.3, 0, 6.3].forEach(function (z, n) { Q.shelves(s * (WX - 0.32), z, -s * PI / 2, 5.6, 4.4, { seed: 700 + n * 53 + s * 17, parent: g, keep: true }); }); [-3.15, 3.15].forEach(function (z) { b.box(0.16, 4.6, 0.5, pan, s * (WX - 0.1), 0, z, 0, r2); b.box(0.05, 0.3, 0.12, 'gold', s * (WX - 0.22), 2.7, z, 0, r0); b.lathe([[0.05, 0], [0.13, 0.02], [0.17, 0.2], [0.15, 0.2], [0.05, 0.04]], k.lamp('#ffcf8a', 1.05), s * (WX - 0.36), 2.86, z, 16); }); }, function (c) { return s < 0 ? c.x > -WX + 0.5 : c.x < WX - 0.5; }); });
    Q.wall(function (b) { b.box(2 * WX, HH, 0.3, wall, 0, 0, SZ + 0.15, 0, no); b.box(2 * WX, 1.3, 0.08, pan, 0, 0, SZ - 0.03, 0, no); b.box(2.6, 3.3, 0.2, oak2, 0, 0, SZ - 0.06); [-0.61, 0.61].forEach(function (e) { b.box(1.14, 3.05, 0.1, dk, e, 0, SZ - 0.18); b.box(0.8, 1.1, 0.05, oak2, e, 0.3, SZ - 0.24, 0, r2); b.box(0.8, 1.1, 0.05, oak2, e, 1.65, SZ - 0.24, 0, r2); b.cyl(0.02, 0.02, 0.4, 'gold', e > 0 ? 0.13 : -0.13, 1.2, SZ - 0.28, 10); }); }, function (c) { return c.z < SZ - 0.4; });
    Q.wall(function (b) { b.box(2 * WX, 0.14, SZ - NZ, 'panel|#6e4c30', 0, HH, 0, 0, no); for (i = -4; i <= 4; i++) b.box(0.3, 0.3, SZ - NZ, dk, i * 3.6, HH - 0.28, 0, 0, no); [-6.4, -3.2, 0, 3.2, 6.4].forEach(function (z) { b.box(2 * WX, 0.24, 0.26, dk, 0, HH - 0.22, z, 0, no); }); }, function (c) { return c.y < HH - 0.4; });

    /* ---- progress shelf: the visitor's own trophies ---- */
    var cw = 6.8, cz = -8.85; S.box(cw, 3.1, 0.1, 'wood|#2c1a10', 0, 0, NZ + 0.1, 0, r0); S.box(cw + 0.1, 0.62, 1.0, oak2, 0, 0, cz + 0.02); S.box(cw + 0.3, 0.1, 1.12, oak, 0, 0.62, cz + 0.04); [-1, 1].forEach(function (s) { S.box(0.16, 2.9, 0.86, oak2, s * cw / 2, 0.2, cz); }); S.box(cw + 0.34, 0.18, 1.06, oak, 0, 3.08, cz); S.ext([[-1.5, 0], [1.5, 0], [1.1, 0.26], [0, 0.4], [-1.1, 0.26]], 0.24, oak2, 0, 3.26, cz + 0.36);
    [1.42, 2.22].forEach(function (y) { S.box(cw - 0.1, 0.06, 0.78, oak, 0, y, cz, 0, r2); }); for (i = 0; i < 5; i++) { S.box(1.2, 0.42, 0.04, dk, -2.6 + i * 1.3, 0.11, cz + 0.53, 0, r2); D.sph(0.035, 'gold', -2.6 + i * 1.3, 0.32, cz + 0.58); } [0.7, 1.48, 2.28].forEach(function (y) { D.box(cw - 0.4, 0.025, 0.04, k.lamp('#ffdc9a', 1.3), 0, y + 0.69, cz + 0.36, 0, r0); });
    R3.quietPlaque(D, 0, 3.4, cz + 0.5, 0, 'PROGRESS SHELF', 'Your trophies, stamps and trails', { w: 1.7, h: 0.34 });
    var spin = [], shown = -1, SY = [2.28, 1.48, 0.72], sx = function (i) { return -2.85 + (i % 7) * 0.95; }; for (i = 0; i < 21; i++) S.cyl(0.2, 0.24, 0.06, dk, sx(i), SY[Math.floor(i / 7)], cz + 0.08, 22);
    var fill = function () { var all = d.trophies(); if (all.length === shown) return; shown = all.length; spin.forEach(function (g) { sc.remove(g); }); spin = all.slice(-21).reverse().map(function (q, i) { var g = new T.Group(), a = k.build(g); a.lathe([[0.1, 0], [0.12, 0.03], [0.03, 0.08], [0.03, 0.15], [0, 0.15]], 'gold', 0, 0, 0, 18); a.cyl(0.2, 0.2, 0.045, 'gold', 0, 0.32, 0, 28, { rx: PI / 2 }); [0.028, -0.028].forEach(function (o) { var m = new T.Mesh(new T.CircleGeometry(0.175, 26), R.picture(R.tex(96, 96, function (c, w) { c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, w); c.font = '58px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.icon || '🎁', w / 2, w * 0.54); }))); m.position.set(0, 0.32, o); if (o < 0) m.rotation.y = PI; g.add(m); }); k.bake(g); g.position.set(sx(i), SY[Math.floor(i / 7)] + 0.06, cz + 0.08); sc.add(g); return g; }); }; fill(); document.addEventListener('lllx:change', fill);
    if (!k.RM) k.tickers.push(function (t) { spin.forEach(function (g, i) { g.rotation.y = sin(t * 0.5 + i * 0.5) * 0.4; }); });
    Q.clock(0, 5.15, NZ + 0.12, 0.5, 0.72);

    /* ---- carrels ---- */
    var side = [[-0.5, 0], [0.5, 0], [0.5, 0.82], [0.34, 0.86], [0.12, 1.24], [-0.5, 1.34]], green = '#1d7a49', amber = '#d08a2c';
    function cabinet(b, x, z) { b.box(0.52, 0.54, 0.8, oak2, x + 0.62, 0.14, z + 0.02, 0, r2); [0, 1].forEach(function (n) { b.box(0.44, 0.22, 0.03, oak, x + 0.62, 0.17 + n * 0.26, z + 0.43, 0, r2); }); }
    function sides(b, x, z) { [-1, 1].forEach(function (s) { b.ext(side.map(function (p) { return [-p[0], p[1]]; }), 0.07, oak, x + s * 0.99, 0, z, PI / 2, { bevel: 0.014 }); }); }
    function top(b, x, z) { b.box(1.92, 0.07, 0.96, oak, x, 0.7, z, 0, { r: 0.022 }); b.box(1.9, 0.07, 0.05, oak2, x, 0.63, z + 0.42, 0, r2); }
    function back(b, x, z) { b.box(1.92, 0.62, 0.05, oak2, x, 0.74, z - 0.46, 0, r2); b.box(1.92, 0.04, 0.24, oak, x, 1.14, z - 0.35, 0, { r: 0.012 }); b.box(2.02, 0.07, 0.13, oak, x, 1.33, z - 0.45, 0, { r: 0.025 }); }
    function blotter(b, x, z, n) { b.box(1.02, 0.014, 0.6, 'leather|' + (n % 2 ? '#5a2424' : '#1f4a38'), x - 0.02, 0.772, z + 0.1, 0, { r: 0.006 }); }
    function things(b, x, z, n) {
      b.box(0.3, 0.02, 0.4, 'paper|#fbf4e2', x - 0.17, 0.787, z + 0.12, 0.03, r0); b.box(0.3, 0.02, 0.4, 'paper|#f6ecd4', x + 0.14, 0.787, z + 0.13, 0.03, r0); b.box(0.02, 0.024, 0.41, 'cloth|#7a2a2a', x - 0.015, 0.784, z + 0.125, 0.03, r0); for (var i = 0; i < 6; i++) { b.box(0.22, 0.002, 0.008, 'ink|#6a6f86', x - 0.17, 0.807, z + i * 0.05, 0.03, r0); if (i < 3 + n % 3) b.box(0.2, 0.002, 0.008, 'ink|#6a6f86', x + 0.14, 0.807, z + i * 0.05, 0.03, r0); }
      b.box(0.34, 0.03, 0.1, dk, x + 0.62, 0.772, z + 0.02, 0, r0); b.box(0.3, 0.012, 0.018, 'accent|#c9a03a', x + 0.62, 0.8, z, 0, r0); b.box(0.28, 0.012, 0.018, 'accent|#8a2f2a', x + 0.61, 0.8, z + 0.035, 0, r0);
      [0, 1].forEach(function (q) { b.box(0.14, 0.02, 0.03, 'gold', x + 0.62, 0.27 + q * 0.26, z + 0.455, 0, r0); }); var X0 = x - 0.8; ['#7a2f2a', '#26385e', '#c08a3a', '#2f5a48', '#5a2a3a'].forEach(function (c, i) { var t = 0.05 + ((i + n) % 3) * 0.012, h = 0.17 - ((i * 2 + n) % 4) * 0.012; b.box(t - 0.003, h, 0.17, 'cloth|' + c, X0 + t / 2, 1.18, z - 0.34, 0, r0); X0 += t; }); b.box(0.02, 0.13, 0.14, 'gold', X0 + 0.012, 1.18, z - 0.34, 0, r0); b.box(0.1, 0.012, 0.14, 'gold', X0 + 0.05, 1.18, z - 0.34, 0, r0);
    }
    var tags = R.tex(512, 384, function (g, w, h) { for (var i = 0; i < 12; i++) { var x = (i % 4) * 128, y = Math.floor(i / 4) * 128; g.fillStyle = '#c79d4c'; g.fillRect(x, y, 128, 128); g.strokeStyle = '#4a2f10'; g.lineWidth = 5; g.strokeRect(x + 9, y + 9, 110, 110); g.fillStyle = '#2a1808'; g.font = '700 74px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x + 64, y + 70); } }), tagM = R.picture(tags);
    function tag(g, n, x, y, z, ry) { var q = new T.PlaneGeometry(0.2, 0.16), u = q.attributes.uv, c = (n - 1) % 4, r = Math.floor((n - 1) / 4); for (var i = 0; i < 4; i++) u.setXY(i, (c + u.getX(i)) / 4, 1 - (r + 1 - u.getY(i)) / 3); var m = new T.Mesh(q, tagM); m.position.set(x, y, z); m.rotation.y = ry || 0; g.add(m); }
    C.forEach(function (c, i) {
      var x = c.x, z = c.z, col = (i + Math.floor(i / 4)) % 2 ? amber : green;
      if (c.use === 'recall') {
        Q.unit(x, z, [['Side screens', [0, 0, -0.5], function (b) { sides(b, 0, 0); }, [-1.45, 0.95]], ['Back rail and book ledge', [0, 1.05, -0.75], function (b, d) { back(b, 0, 0); tag(d.group, c.n, 0.72, 1.255, -0.43); }, [1.75, 1.2]], ['Oak writing top', [0, 0.32, 0], function (b) { top(b, 0, 0); }, [1.5, 0.86]], ['Leather blotter', [0, 0.72, 0.1], function (b) { blotter(b, 0, 0, i); }, [1.15, 0.78]], ['Notebook, pen tray and bookends', [0, 1.22, 0.3], function (b, d) { things(d, 0, 0, i); }, [1.75, 0.82]], ['Drawer cabinet', [1.05, 0, 0.75], function (b) { cabinet(b, 0, 0); b.box(0.06, 0.7, 0.8, oak2, -0.86, 0, 0.02, 0, r2); }, [0.62, 0.82]], ['Banker’s lamp and pull chain', [-0.95, 1.1, 0.2], function (b, d) { Q.lampParts(b, d, -0.68, 0.77, -0.14, col); }, [-0.68, 1.36]]], { lamp: Q.spot(x - 0.68, 0.77, z - 0.14, 0.3) });
      } else { sides(S, x, z); back(S, x, z); top(S, x, z); blotter(S, x, z, i); cabinet(S, x, z); S.box(0.06, 0.7, 0.8, oak2, x - 0.86, 0, z + 0.02, 0, r2); things(D, x, z, i); Q.lamp(S, D, x - 0.68, 0.77, z - 0.14, 0, col, 0.3); tag(D.group, c.n, x + 0.72, 1.255, z - 0.43); }
      if (!k.RM && i % 3 === 0) Q.page(x + 0.285, 0.81, z + 0.32, i);
      k.put(S, 'chair', x + (c.who ? 0 : 0.12), z + 0.98, PI + (c.who ? 0 : 0.25), 1); if (c.who) { var a = k.avatar(k.avatarKit, c.who); a.position.set(x, -0.3, z + 0.86); a.rotation.y = PI; sc.add(a); k.tickers.push(function (t) { a.userData.pose(0, false, t + i * 4); a.rotation.set(0.1 + (k.RM ? 0 : sin(t * 0.6 + i) * 0.03), PI + (k.RM ? 0 : sin(t * 0.21 + i * 2) * 0.12), 0, 'YXZ'); }); }
    });

    /* ---- check-in desk ---- */
    S.box(3.4, 0.98, 0.72, oak2, 0, 0, 5.02); S.box(3.62, 0.09, 0.94, oak, 0, 0.98, 5.06); for (i = 0; i < 4; i++) S.box(0.7, 0.66, 0.05, dk, -1.24 + i * 0.826, 0.16, 5.39, 0, r2); S.box(3.44, 0.1, 0.76, dk, 0, 0, 5.02, 0, r2); R3.quietPlaque(D, 0, 0.5, 5.425, 0, 'CHECK-IN', 'Free reading, timed study or active recall', { w: 1.5, h: 0.4 });
    Q.lamp(S, D, -1.2, 1.07, 4.98, 0, green); D.box(0.62, 0.05, 0.44, 'cloth|#7a2a2a', 0.1, 1.07, 5.1, 0, r2); D.box(0.56, 0.02, 0.4, 'paper|#fbf4e2', 0.1, 1.12, 5.1, 0, r0); D.lathe([[0.07, 0], [0.085, 0.02], [0.03, 0.04], [0.03, 0.1], [0.05, 0.13], [0, 0.16]], 'gold', 0.72, 1.07, 5.06, 16); D.lathe([[0.1, 0], [0.1, 0.02], [0.07, 0.08], [0, 0.1]], 'gold', 1.25, 1.07, 5.1, 18); D.box(0.22, 0.03, 0.15, 'accent|#26385e', -0.5, 1.07, 5.12, 0, r2);
    /* globe, reading corner, plants */
    k.globe(0, -2.2, { s: 0.95 }); [[-11.9, 7.4, 0.75, 'cloth|#7a2f2a'], [-8.9, 7.9, -0.55, 'cloth|#23503f']].forEach(function (q) { k.put(S, 'armchair', q[0], q[1], PI + q[2], 1.15, 0, { cloth: q[3] }); }); k.cat(-8.9, 7.9, 2.2, { y: 0.56, s: 0.85 });
    S.cyl(0.42, 0.42, 0.05, oak, -10.4, 0.58, 6.9, 30); S.lathe([[0.26, 0], [0.24, 0.04], [0.06, 0.1], [0.05, 0.58], [0, 0.58]], oak2, -10.4, 0, 6.9, 20); Q.lamp(S, D, -10.4, 0.63, 6.85, 0.1, amber, 0, 0.66); [[12.6, 8.0, 1.35], [-3.2, 8.7, 1.05], [3.2, 8.7, 1.05]].forEach(function (q, n) { k.put(S, 'plant', q[0], q[1], n * 2.1, q[2], 0, { pot: 'pot|#5a3a28' }); });
    d.browse.forEach(function (s, n) { R.walker(s.look, n % 2 ? -6.6 : -7.0, s.a, s.b, { v: 0.45, stop: 0.5, gaze: PI }); });

    Q.dust(14); Q.done();
    Q.light('#ffc274', 17, -7.2, 2.3, -0.6, 8.5); Q.light('#ffc274', 17, 7.2, 2.3, -0.6, 8.5); Q.light('#ffd49a', 15, 0, 2.6, 6.2, 8); Q.light('#ffd9a0', 16, 0, 3.2, -6.6, 8); Q.light('#f0a078', 9, -8.4, 3.0, -7.6, 8); Q.light('#f0a078', 9, 8.4, 3.0, -7.6, 8);
    /* study tips drift above one scholar at a time */
    var busy = C.filter(function (c) { return c.who; }), Lb = d.tips.map(function (t) { var s = k.label(t, { bg: 'rgba(250,240,214,.97)', color: '#2a1c10', edge: '#d8b46a', size: 26, scale: 0.0075 }); s.visible = false; sc.add(s); return s; }); k.tickers.push(function (t) { var n = Math.floor(t / 9), on = t % 9 < 5.5 && !api.quiet; Lb.forEach(function (s, i) { s.visible = on && i === n % Lb.length; if (s.visible) { var c = busy[n % busy.length]; s.position.set(c.x, 1.95 + (k.RM ? 0 : sin(t * 1.4) * 0.02), c.z + 0.8); } }); });
    var u = C[5], api = Q.api({ room: [[0, 5.4, 15.2], [0, 1.1, -1.5], [[0, 7.6, 21], [0, 1.0, 0]]], piece: [[u.x + 1.2, 2.35, u.z + 4.6], [u.x + 0.1, 1.15, u.z], [[u.x + 1.0, 2.9, u.z + 7.4], [u.x + 0.1, 1.05, u.z]]] }); R3.studyApi = api; if (d.ready) d.ready(api);
  };
})();
