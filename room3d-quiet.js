/* Shared parts for the two quiet rooms (Study Room and Exam Hall): banker's lamps with tight warm pools, a pendulum clock that shows the
   visitor's own local time, dust in the lamp light, the five build stages for a whole room, and one piece of furniture that comes apart. */
(function () {
  'use strict';
  var R3 = window.LLL_ROOM3D = window.LLL_ROOM3D || {}, PI = Math.PI, sin = Math.sin, cos = Math.cos;
  R3.quiet = function (k) {
    var T = k.THREE, R = k.room, sc = k.scene, RM = k.RM, low = k.fx.tier === 'low', Q = {}, i;
    var S = new T.Group(), D = new T.Group(), L = new T.Group(); sc.add(S); sc.add(D); sc.add(L);   // S: structure (stages 1 to 5), D: fine detail (4 and 5), L: lit parts (5)
    Q.S = k.build(S); Q.D = k.build(D); Q.L = k.build(L); var walls = [], lights = [], lamps = [], inst = [], halos = [], units = [], ink = new T.LineBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.8 }), flat = new T.MeshBasicMaterial({ color: '#173a78' }); flat.userData.outlineParameters = { visible: false };
    var clayM = Q.S.M('plaster|#cdbfa9');

    /* a banker's lamp: brass foot and stem, a bevelled half-barrel shade in green or amber glass, a pull chain */
    var SH = []; for (i = 0; i <= 14; i++) SH.push([cos(PI * i / 14) * 0.13, sin(PI * i / 14) * 0.115]); for (i = 14; i >= 0; i--) SH.push([cos(PI * i / 14) * 0.108, sin(PI * i / 14) * 0.092]);
    Q.lampParts = function (b, d, x, y, z, col) {   // unturned: used inside a piece that comes apart
      b.lathe([[0.1, 0], [0.105, 0.018], [0.06, 0.04], [0.02, 0.055], [0.016, 0.3], [0, 0.3]], 'gold', x, y, z, 18); b.ext(SH, 0.46, 'enamel|' + (col || '#1f7d4c'), x, y + 0.29, z + 0.04, PI / 2, { bevel: 0.006 });
      d.box(0.03, 0.02, 0.06, 'gold', x, y + 0.4, z + 0.03, 0, { r: 0 }); d.cyl(0.003, 0.003, 0.13, 'gold', x + 0.14, y + 0.17, z + 0.05, 5); d.sph(0.011, 'gold', x + 0.14, y + 0.165, z + 0.05); [-1, 1].forEach(function (s) { d.sph(0.018, 'gold', x + s * 0.235, y + 0.33, z + 0.04); });
    };
    Q.spot = function (x, y, z, shift) { lamps.push([x, y, z + 0.04, 0, shift || 0, 1]); return lamps.length - 1; };
    Q.lamp = function (s, d, x, y, z, ry, col, shift, size) {
      var g = new T.Group(), h = new T.Group(); [g, h].forEach(function (q) { q.position.set(x, y, z); q.rotation.y = ry || 0; }); s.group.add(g); d.group.add(h); Q.lampParts(k.build(g), k.build(h), 0, 0, 0, col); lamps.push([x + sin(ry || 0) * 0.04, y, z + cos(ry || 0) * 0.04, ry || 0, shift || 0, size || 1]); return lamps.length - 1;
    };
    function lit() {
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), a = g.createRadialGradient(64, 64, 4, 64, 64, 64); a.addColorStop(0, 'rgba(255,214,140,1)'); a.addColorStop(0.35, 'rgba(255,190,104,.62)'); a.addColorStop(0.75, 'rgba(255,170,80,.14)'); a.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = a; g.fillRect(0, 0, 128, 128);
      var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; var M = function (o, m) { var q = new T.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }, o)); q.userData.outlineParameters = { visible: false }; return q; };
      var n = lamps.length, pool = new T.InstancedMesh(new T.PlaneGeometry(1.2, 1.05), M({ map: tx, opacity: 0.62 }), n), bulb = new T.InstancedMesh(new T.CylinderGeometry(0.045, 0.045, 0.38, 10), k.lamp('#ffdf9c', 1.5), n), cone = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.52, 0.32, 24, 1, true), M({ color: '#ffcf86', opacity: 0.085 }), n), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1);
      lamps.forEach(function (p, i) { pool.setMatrixAt(i, m.compose(new T.Vector3(p[0] + cos(p[3]) * p[4], p[1] + 0.022, p[2] - sin(p[3]) * p[4]), q.setFromEuler(e.set(-PI / 2, 0, p[3])), new T.Vector3(p[5], p[5], 1))); bulb.setMatrixAt(i, m.compose(new T.Vector3(p[0], p[1] + 0.335, p[2]), q.setFromEuler(e.set(0, p[3], PI / 2, 'YXZ')), one)); cone.setMatrixAt(i, m.compose(new T.Vector3(p[0], p[1] + 0.165, p[2]), q.setFromEuler(e.set(0, p[3], 0)), new T.Vector3(1.25, 1, 0.9))); });
      [pool, bulb, cone].forEach(function (o) { o.computeBoundingSphere(); o.castShadow = false; R.live(o); L.add(o); }); inst = [pool, bulb, cone]; if (!low) halos = lamps.map(function (p) { return R.glow(L, p[0], p[1] + 0.33, p[2], '#ffc878', 0.95, 0.3); });
    }

    /* the lamp on a piece that comes apart goes dark while the piece is open */
    function dim(n, off) { inst.forEach(function (o) { var m = new T.Matrix4(); o.userData.m = o.userData.m || {}; if (!o.userData.m[n]) { o.getMatrixAt(n, m); o.userData.m[n] = m.clone(); } m.copy(o.userData.m[n]); if (off) m.scale(new T.Vector3(0.0001, 0.0001, 0.0001)); o.setMatrixAt(n, m); o.instanceMatrix.needsUpdate = true; }); if (halos[n]) halos[n].visible = !off; }

    /* wall clock: the hands show the visitor's own time; the pendulum hangs in a glazed case */
    Q.clock = function (x, y, z, r, len) {
      var s = Q.S, d = Q.D, g = new T.Group(), p = new T.Group(), H = [], o = { noShadow: true }; s.cyl(r * 1.16, r * 1.16, 0.16, 'wood|#4a2c1a', x, y - 0.08, z, 44, { rx: PI / 2 }); s.torus(r * 1.03, r * 0.075, 'gold', x, y, z + 0.09, { seg: 52 });
      d.screen(r * 2, r * 2, 300 / (r * 2), function (c, W) { var h = W / 2; c.clearRect(0, 0, W, W); c.fillStyle = '#f6eedb'; c.beginPath(); c.arc(h, h, h, 0, 7); c.fill(); c.fillStyle = c.strokeStyle = '#2a1c12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + W * 0.095 + 'px Georgia,serif'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach(function (t, i) { var a = i * PI / 6; c.save(); c.translate(h + sin(a) * h * 0.74, h - cos(a) * h * 0.74); c.rotate(a); c.fillText(t, 0, 0); c.restore(); }); for (var i = 0; i < 60; i++) { var a = i * PI / 30, u = i % 5 ? 0.92 : 0.88; c.lineWidth = i % 5 ? 1.5 : 4; c.beginPath(); c.moveTo(h + sin(a) * h * u, h - cos(a) * h * u); c.lineTo(h + sin(a) * h * 0.96, h - cos(a) * h * 0.96); c.stroke(); } }, x, y, z + 0.1, 0, { alpha: true, paint: true });
      g.position.set(x, y, z + 0.12); D.add(g); [[0.5, 0.075, 'ink|#20140c'], [0.76, 0.05, 'ink|#20140c'], [0.8, 0.018, 'accent|#b8402c']].forEach(function (q, i) { var h = new T.Group(); k.build(h).box(r * q[1], r * q[0], 0.012, q[2], 0, -r * 0.1, i * 0.014, 0, { r: 0, noShadow: true }); R.live(h); g.add(h); H.push(h); }); d.cyl(r * 0.06, r * 0.06, 0.05, 'gold', x, y - 0.025, z + 0.16, 16, { rx: PI / 2 });
      s.box(r * 1.15, len, 0.2, 'wood|#4a2c1a', x, y - r - len, z - 0.02, 0, { r: 0.03 }); s.box(r * 0.93, len - 0.16, 0.03, 'wood|#24140b', x, y - r - len + 0.08, z + 0.09, 0, { r: 0 }); [-1, 1].forEach(function (e) { s.box(r * 0.1, len, 0.26, 'gold', x + e * r * 0.55, y - r - len, z, 0, { r: 0.01 }); }); s.ext([[-r * 0.66, 0], [r * 0.66, 0], [0, -r * 0.4]], 0.24, 'wood|#4a2c1a', x, y - r - len, z);
      p.position.set(x, y - r * 0.95, z + 0.13); var q = k.build(p); q.box(0.025, len * 0.74, 0.012, 'gold', 0, -len * 0.74, 0, 0, { r: 0 }); q.cyl(r * 0.2, r * 0.2, 0.04, 'gold', 0, -len * 0.76 - 0.02, 0, 26, { rx: PI / 2 }); R.live(p); D.add(p);
      k.tickers.push(function (t) { var n = new Date(), S0 = n.getSeconds() + (RM ? 0 : n.getMilliseconds() / 1000), m = n.getMinutes() + S0 / 60; H[0].rotation.z = -((n.getHours() % 12) + m / 60) * PI / 6; H[1].rotation.z = -m * PI / 30; H[2].rotation.z = -S0 * PI / 30; p.rotation.z = RM ? 0 : sin(t * PI) * 0.12; });
    };

    /* one corner of a page lifts now and then */
    Q.page = function (x, y, z, n) { if (RM) return; var g = new T.Group(); g.position.set(x, y, z); var a = new T.BufferGeometry(); a.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -0.13, 0, 0, 0, 0, -0.13], 3)); a.computeVertexNormals(); var m = new T.Mesh(a, R.face('#fffaf0', { noLine: true })); g.add(m); R.live(g); D.add(g); k.tickers.push(function (t) { var u = (t * 0.16 + n * 0.37) % 1; m.rotation.set(0, 0, 0); m.rotation.z = u < 0.12 ? -sin(u / 0.12 * PI) * 0.55 : 0; }); };
    /* fine dust that drifts only near the lamps */
    Q.dust = function (per) { if (RM || low) return; var n = lamps.length * per, p = new Float32Array(n * 3), q = [], g = new T.BufferGeometry(), i; for (i = 0; i < n; i++) q.push([lamps[i % lamps.length], Math.random(), Math.random() * 6.28, 0.12 + Math.random() * 0.42]); g.setAttribute('position', new T.BufferAttribute(p, 3)); var o = new T.Points(g, new T.PointsMaterial({ color: '#ffdca4', size: 0.017, transparent: true, opacity: 0.5, depthWrite: false })); o.frustumCulled = false; R.live(o); L.add(o);
      k.tickers.push(function (t) { if (!L.visible) return; for (var i = 0; i < n; i++) { var c = q[i], u = (c[1] + t * 0.018) % 1, a = c[2] + t * 0.07; p[i * 3] = c[0][0] + cos(a) * c[3]; p[i * 3 + 1] = c[0][1] + 0.62 - u * 0.58; p[i * 3 + 2] = c[0][2] + sin(a) * c[3] * 0.8; } g.attributes.position.needsUpdate = true; }); };
    Q.light = function (c, I, x, y, z, d) { var l = R.light(c, I, x, y, z, d); l.userData.I = I; lights.push(l); return l; };
    Q.wall = function (fn, show) { var g = R.wall(fn, show); walls.push(g); return g; };
    Q.floor = function (m) { walls.push(m); };

    /* a piece that comes apart: parts = [[name, [dx, dy, dz], fn(builder, detailBuilder)]] built around (x, z) */
    Q.unit = function (x, z, parts, o) {
      var u = { x: x, z: z, e: 0, want: 0, parts: parts.map(function (p, i) {
        var h = new T.Group(), a = new T.Group(), d = new T.Group(); h.position.set(x, 0, z); sc.add(h); h.add(a); h.add(d); p[2](k.build(a), k.build(d)); k.bake(a); k.bake(d); R.live(h);
        var box = new T.Box3().setFromObject(h), c = new T.Vector3(); box.getCenter(c); var tag = k.label(p[0], { size: 24, scale: (o && o.tag) || 0.0046, bg: 'rgba(11,16,33,.94)', color: '#f5e6bd', edge: '#d8b46a' }); tag.visible = false; tag.renderOrder = 9; tag.position.set((p[3] || [c.x - x + (i % 2 ? 0.5 : -0.5)])[0], (p[3] || [0, box.max.y + 0.12])[1], c.z - z); h.add(tag); walls.push(a); return { name: p[0], h: h, a: a, d: d, dir: new T.Vector3(p[1][0], p[1][1], p[1][2]), tag: tag }; }) };
      units.push(u); k.tickers.push(function (t, dt) { if (Math.abs(u.want - u.e) < 0.001 && u.last === u.want) return; u.e = RM ? u.want : u.e + (u.want - u.e) * Math.min(1, dt * 9); if (Math.abs(u.want - u.e) < 0.001) u.e = u.want; u.last = u.e; if (o && o.lamp != null && inst.length && u.dark !== u.e > 0.03) { u.dark = u.e > 0.03; dim(o.lamp, u.dark); } var e = u.e * u.e * (3 - 2 * u.e); u.parts.forEach(function (p) { p.h.position.set(x + p.dir.x * e, p.dir.y * e, z + p.dir.z * e); p.tag.visible = u.e > 0.35; }); }); return u;
    };

    /* the stage switch: 1 blueprint, 2 clay, 3 materials, 4 fine detail, 5 focal lighting */
    var now = 5, list = null, hemi = null, key = null;
    function gather() { list = []; [S, D].concat(walls).forEach(function (g) { g.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh && !o.material.isShaderMaterial && !o.isReflector) { list.push([o, o.material]); } }); }); sc.children.forEach(function (o) { if (o.isHemisphereLight) hemi = [o, o.intensity]; if (o.isDirectionalLight) key = [o, o.intensity]; }); }
    Q.stage = function (n) {
      if (!list) gather(); if (n === now) return; now = n; D.visible = n >= 4; L.visible = n === 5; units.forEach(function (u) { u.parts.forEach(function (p) { p.d.visible = n >= 4; }); }); lights.forEach(function (l) { l.intensity = n === 5 ? l.userData.I : 0; }); if (hemi) hemi[0].intensity = hemi[1] * (n === 5 ? 1 : 1.55); if (key) key[0].intensity = key[1] * (n === 5 ? 1 : 1.5);
      list.forEach(function (q) { var o = q[0]; o.material = n === 1 ? flat : n === 2 ? clayM : q[1]; if (n === 1 && !o.userData.ink) { var l = new T.LineSegments(new T.EdgesGeometry(o.geometry, 14), ink); l.userData.live = true; o.userData.ink = l; o.add(l); } if (o.userData.ink) o.userData.ink.visible = n === 1; });
      sc.traverse(function (o) { if (o.userData && o.userData.quietGlow) o.visible = n === 5; });
    };
    /* bake what stands still, then light it */
    Q.done = function () { k.bake(S); k.bake(D); lit(); };
    Q.api = function (o) { var u = units[0]; return { stage: Q.stage, apart: function (v) { u.want = v; }, parts: u.parts.map(function (p) { return p.name; }), view: function (n, tall) { this.quiet = !!o[n]; var v = o[n]; if (!v) { k.shot(null); return; } v = tall && v[2] ? v[2] : v; k.shot(v[0], v[1]); }, state: function () { return { stage: now, e: u.e, detail: D.visible, lit: L.visible, tags: u.parts.filter(function (p) { return p.tag.visible; }).length, lamps: lamps.length }; } }; };
    /* a run of shelving with books: w wide, h high, facing +z, standing at (x, z) and turned by ry */
    Q.shelves = function (x, z, ry, w, h, o) {
      o = o || {}; var g = new T.Group(), b = k.build(g), n = Math.max(1, Math.round(w / 1.25)), bw = w / n, rows = Math.round((h - 0.75) / 0.52), ws = o.wood || 'wood|#4a2e1c', C = o.books || ['#6e2a2a', '#2f4a3a', '#8a6230', '#26385e', '#4a2f22', '#7a5a2a', '#39504e', '#5a2230'], j, r, s = o.seed || 1, rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, r0 = { r: 0 }; g.position.set(x, 0, z); g.rotation.y = ry || 0; if (o.at) g.position.y = o.at; (o.into || o.parent || S).add(g);
      b.box(w, h, 0.05, 'wood|#2c1a10', 0, 0, -0.17, 0, r0); b.box(w + 0.06, 0.62, 0.44, ws, 0, 0, 0.02, 0, { r: 0.02 }); b.box(w + 0.16, 0.16, 0.5, ws, 0, h, 0.02, 0, { r: 0.05 }); b.box(w + 0.1, 0.05, 0.47, 'gold', 0, h - 0.05, 0.02, 0, r0);
      for (j = 0; j <= n; j++) b.box(0.07, h, 0.4, ws, -w / 2 + j * bw, 0, 0.01, 0, { r: 0.02 }); for (j = 0; j < n; j++) { b.box(bw - 0.2, 0.42, 0.03, 'wood|#5c3a24', -w / 2 + (j + 0.5) * bw, 0.1, 0.25, 0, { r: 0.02 }); b.sph(0.025, 'gold', -w / 2 + (j + 0.5) * bw, 0.31, 0.28); }
      for (r = 0; r < rows; r++) { var y = 0.62 + r * 0.52; b.box(w, 0.04, 0.38, ws, 0, y, 0, 0, r0); for (j = 0; j < n; j++) { var X = -w / 2 + j * bw + 0.07, end = X + bw - 0.14; while (X < end - 0.06) { var t = 0.045 + rnd() * 0.05, bh = 0.27 + rnd() * 0.14; if (rnd() < 0.07) { X += 0.12; continue; } if (X + t > end) break; b.box(t - 0.004, bh, 0.24, 'cloth|' + C[Math.floor(rnd() * C.length)], X + t / 2, y + 0.04, 0.03, 0, r0); X += t; } } }
      if (!o.keep && !o.into) k.bake(g); return g;
    };
    return Q;
  };
  /* the text a lectern or station plaque shows */
  R3.quietPlaque = function (b, x, y, z, ry, title, sub, o) { o = o || {}; var w = o.w || 1.3, h = o.h || 0.42; return b.screen(w, h, 230, function (c, W, H) { c.fillStyle = '#b98f45'; c.fillRect(0, 0, W, H); c.strokeStyle = '#3a2410'; c.lineWidth = H * 0.03; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); c.fillStyle = '#231408'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 ' + H * 0.3 + 'px Georgia,serif'; c.fillText(title, W / 2, H * 0.38, W * 0.9); c.font = '600 ' + H * 0.135 + 'px system-ui,sans-serif'; c.fillText(sub || 'Toy-style model, not 1:1 with real life', W / 2, H * 0.74, W * 0.9); }, x, y, z, ry, Object.assign({ paint: true }, o)); };
})();
