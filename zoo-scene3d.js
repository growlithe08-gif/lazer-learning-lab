/* The Wildlife Zoo in 3D (T37): conservatory gate, arrival plaza, boardwalk and sunken pond, and habitats dug into the ground.
   Each kind of animal gets the barrier it needs: a deep moat, a ha-ha ditch behind a timber fence, underwater glass, a timber-framed bay, an aviary
   net or a row of cases. Only the habitats nearest the explorer are built in full; the others stay as plain ground behind the same rockwork.
   zoo-walk.js plans the grounds and calls LLL_ZOO_SCENE(k, Z). Models: assets/3d/zoo.glb (qa/blender/build_zoo.py) and the Lab's shared kit. */
(function () {
  'use strict';
  var PI = Math.PI;
  function ss(a, b, x) { var u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
  window.LLL_ZOO_SCENE = function (k, Z) { return k.kit('zoo').then(function (K) { build(k, Z, K); }); };

  function build(k, Z, K) {
    var T = k.THREE, sc = k.scene, PX = k.PX, toV = function (x, y) { return k.toV(x, y, 0); }, RM = k.RM, LOW = !k.fx || k.fx.tier === 'low', rng = Z.rng, hash = Z.hash, E = Z.E, U = function (v) { return v / PX; };
    var D = U(Z.PH), HD = D / 2, DEEP = 3.2;
    /* hazy hills that stay on the horizon wherever the explorer walks */
    (function () { var g = new T.Group(), R = rng(9), cols = ['#8f8a96', '#a39a9c', '#7f8590']; for (var i = 0; i < 26; i++) { var a = i / 26 * PI * 2, r = 150 + (i % 3) * 45, m = new T.MeshBasicMaterial({ color: cols[i % 3], fog: false }); m.userData.outlineParameters = { visible: false }; var q = new T.Mesh(new T.SphereGeometry(1, 20, 12), m); q.scale.set(38 + R() * 30, 9 + R() * 14 + (i % 3) * 5, 30); q.position.set(Math.cos(a) * r, -5, Math.sin(a) * r); q.rotation.y = -a + PI / 2; q.frustumCulled = false; g.add(q); } sc.add(g); k.tickers.push(function () { var P = k.playerPos(); g.position.set(P.x, 0, P.z); }); })();
    /* clear, low-glare glass: only a faint tint and slanting reflections */
    var clearM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 vP; void main(){ float u = vP.x + vP.z + vP.y * 0.7 + (cameraPosition.x - vP.x) * 0.12; float s = smoothstep(0.9, 1.0, sin(u * 0.9)) * 0.10 + smoothstep(0.94, 1.0, sin(u * 2.3 + 1.0)) * 0.06; gl_FragColor = vec4(vec3(0.86, 0.95, 1.0), 0.045 + s); }' }); clearM.userData.outlineParameters = { visible: false };
    /* the rock models are open at the back: draw both sides, without an ink line */
    function rockMat(name) { return function (o) { o.traverse(function (m) { if (m.isMesh && /^(moss)?rock/.test(m.userData.role || '')) { m.material.side = T.DoubleSide; m.material.userData.outlineParameters = { visible: false }; } else if (m.isMesh && /^leaf|^petal/.test(m.userData.role || '')) { m.material.side = T.DoubleSide; m.material.userData.outlineParameters = { visible: false }; } else if (m.isMesh && /^glass/.test(m.userData.role || '')) { m.material = clearM; m.castShadow = false; m.renderOrder = 6; } }); return o; }; }
    var kget = K.get; K = { map: K.map, get: function (n, over) { return rockMat(n)(kget(n, over)); } };
    k.theme = { frame: 'wood|#6b4a32', frame2: 'iron|#20262f', pot: 'pot|#b8683f', cloth: 'cloth|#c8683a' };

    /* ---------- rock and leaf colours for each zone ---------- */
    var A = 'mossrock__978b78', B = 'mossrock__7c7264', rk = function (a, b) { var o = {}; o[A] = a; o[B] = b; return o; };
    var ROCK = { std: {}, red: rk('rock|#b98a62', 'rock|#96694a'), ice: rk('rock|#bccbd8', 'rock|#8fa5b8'), dark: rk('rock|#4b4a66', 'rock|#35334c'), sea: rk('mossrock|#587078', 'mossrock|#41585f'), old: rk('mossrock|#86705c', 'mossrock|#665242') };
    var RSTYLE = { 1: 'red', 2: 'ice', 5: 'red', 8: 'dark', 9: 'red', 16: 'old', 18: 'red' };
    function rockOf(p) { return ROCK[p.kind === 'ocean' || p.kind === 'tank' ? 'sea' : p.kind === 'cavern' ? 'dark' : RSTYLE[p.zone] || 'std']; }
    var GROUND = { 0: '#4f8a46', 1: '#c2a052', 2: '#e4edf4', 3: '#cdbb86', 4: '#6aa04e', 5: '#d2ac72', 6: '#7f9a7e', 7: '#5f8f58', 8: '#3a3858', 9: '#b7a85a', 10: '#5f8464', 11: '#a3a35a', 12: '#6a9a66', 13: '#69a552', 14: '#8fae62', 15: '#a59f56', 16: '#7d7a48', 17: '#6fa04a', 18: '#c6a468', 19: '#6a9a7a' };
    var TREE = { 0: 'palm', 1: 'acacia', 2: '', 3: 'palm', 4: 'tree', 5: 'cactus', 6: 'pine', 7: 'tree', 8: 'shroom', 9: 'acacia', 10: 'pine', 11: 'tree', 12: 'tree', 13: 'tree', 14: 'tree', 15: 'tree', 16: 'palm', 17: 'bamboo', 18: 'cactus', 19: 'tree' };
    var UNDER = { 0: 'fern', 1: 'grass', 2: '', 3: 'grass', 4: 'fern', 5: 'grass', 6: 'fern', 7: 'reeds', 8: '', 9: 'grass', 10: 'fern', 11: 'grass', 12: 'reeds', 13: 'grass', 14: 'grass', 15: 'grass', 16: 'fern', 17: 'fern', 18: 'grass', 19: 'reeds' };
    var DRY = { leaf: 'leaf|#a99a48', leafDark: 'leafDark|#85783a' }, GREEN = { leaf: 'leaf|#4f9440', leafDark: 'leafDark|#336f36' }, SAV = { leaf: 'leaf|#8a9a40', leafDark: 'leafDark|#66772e' };
    function leafOf(z) { return z === 1 || z === 5 || z === 9 || z === 18 || z === 11 ? (TREE[z] === 'acacia' ? SAV : DRY) : GREEN; }

    /* ---------- shared materials ---------- */
    var earth = new T.MeshToonMaterial({ vertexColors: true, gradientMap: k.gradient() }); k.fx.surface(earth, 'turf'); earth.userData.outlineParameters = { visible: false };
    var FOG = sc.fog, WV = 'varying vec3 vP; varying float vD; uniform float uTime; uniform float uAmp; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.y += uAmp * (sin(w.x * 1.3 + uTime * 1.1) + sin(w.z * 1.7 - uTime * 0.9)); vP = w.xyz; vec4 m = viewMatrix * w; vD = -m.z; gl_Position = projectionMatrix * m; }';
    var WF = `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uO; uniform vec3 uF; uniform vec2 uFR; varying vec3 vP; varying float vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main(){ vec2 p = vP.xz; float a = n(p * 0.55 + uTime * 0.12), b = n(p * 1.6 + vec2(uTime * 0.35, -uTime * 0.27) + a * 2.0), c = n(p * 1.6 - vec2(uTime * 0.31, uTime * 0.22) + 7.0);
        float line = smoothstep(0.075, 0.0, abs(b - c)); vec3 v = normalize(cameraPosition - vP); float fr = pow(1.0 - clamp(v.y, 0.0, 1.0), 2.5);
        vec3 col = mix(uA, uB, a * 0.6 + fr * 0.28) + line * vec3(0.4, 0.5, 0.5) * (0.4 + 0.3 * fr); float f = smoothstep(uFR.x, uFR.y, vD);
        gl_FragColor = vec4(mix(col, uF, f), min(1.0, uO + fr * 0.12 + line * 0.2));
        #include <colorspace_fragment>
      }`;
    var waters = {};
    function water(a, b, o) { var key = a + b + o; if (waters[key]) return waters[key]; var c = function (h) { return new T.Color(h).convertSRGBToLinear ? new T.Color(h) : new T.Color(h); }; var m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: k.fx.U.uTime, uAmp: { value: RM ? 0 : .012 }, uA: { value: c(a) }, uB: { value: c(b) }, uO: { value: o }, uF: { value: FOG.color }, uFR: { value: new T.Vector2(FOG.near, FOG.far) } }, vertexShader: WV, fragmentShader: WF }); m.userData.outlineParameters = { visible: false }; return (waters[key] = m); }
    var fallM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: k.fx.U.uTime }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; p.z += (1.0 - uv.y) * (1.0 - uv.y) * 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: 'uniform float uTime; varying vec2 vUv; float h(float x){ return fract(sin(x * 127.1) * 43758.5); } float n(float x){ float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); } void main(){ float s = n(vUv.x * 14.0) * 0.6 + n(vUv.x * 37.0 + 4.0) * 0.4; float d = fract(vUv.y * 1.6 + uTime * (0.55 + s * 0.35) + s * 5.0); float foam = smoothstep(0.55, 1.0, d) * 0.5 + smoothstep(0.22, 0.0, vUv.y) * 0.7; float e = smoothstep(0.0, 0.12, vUv.x + s * 0.06) * smoothstep(1.0, 0.88, vUv.x + s * 0.06); gl_FragColor = vec4(mix(vec3(0.36, 0.66, 0.74), vec3(0.93, 0.98, 1.0), clamp(foam + s * 0.25, 0.0, 1.0)), e * (0.5 + 0.45 * foam)); }' });
    fallM.userData.outlineParameters = { visible: false };
    var tint = function (c, o) { var m = new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide }); m.userData.outlineParameters = { visible: false }; return m; };
    var volM = tint('#2f9fc0', .1), backM = tint('#1a6f94', .55), volD = tint('#0d3a66', .42), netM = new T.LineBasicMaterial({ color: '#cfd6dc', transparent: true, opacity: .32 }); netM.userData.outlineParameters = { visible: false };
    function plane(g, m, w, d, x, y, z, vertical) { var q = new T.Mesh(new T.PlaneGeometry(w, d, vertical ? 1 : 12, vertical ? 1 : 8), m); if (!vertical) q.rotation.x = -PI / 2; q.position.set(x, y, z); q.renderOrder = 3; q.userData.live = q.userData.wet = true; g.add(q); return q; }

    /* ---------- far-away parts are switched off by distance ---------- */
    var chunks = [], M4 = new T.Matrix4(), Q4 = new T.Quaternion(), UPV = new T.Vector3(0, 1, 0), V1 = new T.Vector3(), V2 = new T.Vector3(), C1 = new T.Color();
    function many(src, list) {   /* copies of one model, drawn as instances in blocks of 36 units */
      var by = {}; list.forEach(function (o) { var c = Math.floor(o.x / 36) + ',' + Math.floor(o.z / 36); (by[c] = by[c] || []).push(o); }); src.updateMatrixWorld(true);
      Object.keys(by).forEach(function (c) { var L = by[c], g = new T.Group(), cx = 0, cz = 0; L.forEach(function (o) { cx += o.x / L.length; cz += o.z / L.length; });
        src.traverse(function (m) { if (!m.isMesh) return; var q = new T.InstancedMesh(m.geometry, m.material, L.length); L.forEach(function (o, i) { Q4.setFromAxisAngle(UPV, o.ry || 0); M4.compose(V1.set(o.x, o.y || 0, o.z), Q4, V2.set(o.s * (o.sx || 1), o.s * (o.sy || 1), o.s)); q.setMatrixAt(i, M4.multiply(m.matrixWorld)); }); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); g.add(q); });
        sc.add(g); chunks.push({ g: g, x: cx, z: cz }); });
    }
    var zooM = function (n, over, list) { if (list.length) many(K.get(n, over), list); }, stdM = function (n, over, list) { if (list.length) many(k.std(n, over), list); };

    /* ---------- the ground: everything stands on a base 3.2 units down, so moats and ponds can be dug ---------- */
    var under = new T.Mesh(new T.BoxGeometry(U(Z.WORLD.w) + 90, .5, U(Z.WORLD.h) + 90), k.toon('turf', '#4c7a42')); under.position.y = -DEEP - .25; under.receiveShadow = true; sc.add(under);
    var slabs = new T.Group(); sc.add(slabs);
    function slab(x, y, w, h, top, m) { if (w < 2 || h < 2) return; var q = new T.Mesh(new T.BoxGeometry(U(w), DEEP + top, U(h)), m), v = toV(x + w / 2, y + h / 2); q.position.set(v.x, (top - DEEP) / 2, v.z); q.receiveShadow = true; slabs.add(q); return q; }
    var paveM = k.toon('flag', '#cdb794'), avM = k.toon('flag', '#bfae92'), tunM = k.toon('stone', '#3d6f82'), plazaM = k.toon('flag', '#dac7a4'), lawn = k.toon('turf', '#5a944a');
    Z.streets.forEach(function (s, i) { if (s.kind === 'plaza') return; slab(s.x, s.y, s.w, s.h, s.kind === 'avenue' ? .02 : s.kind === 'main' ? .045 : .03, s.kind === 'avenue' ? avM : s.kind === 'tunnel' ? tunM : s.kind === 'main' ? plazaM : paveM); });
    Z.zones.forEach(function (z) { if (!z.pens.length) return; var m = k.toon('turf', GROUND[z.bi]), end = Z.ZM + z.bands * Z.BANDH; slab(z.x, z.y, z.w, Z.ZM, 0, m); z.fill.forEach(function (f) { slab(f.x, f.y, f.w, f.h, 0, m); }); slab(z.x, z.y + end, z.w, z.hh - end, 0, m); });
    var GD = Z.GARDEN, PL = Z.PLAZA, ed = GD.edge;
    slab(GD.x, GD.y, ed.l[0] - GD.x, Z.PH, 0, lawn); slab(ed.r[0], GD.y, GD.x + GD.w - ed.r[0], Z.PH, 0, lawn); slab(GD.x, GD.y + Z.PH + Z.SH, ed.l[1] - GD.x, Z.PH, 0, lawn); slab(ed.r[1], GD.y + Z.PH + Z.SH, GD.x + GD.w - ed.r[1], Z.PH, 0, lawn);
    slab(0, PL.y, PL.x, PL.h + 400, 0, lawn); slab(PL.x + PL.w, PL.y, Z.WORLD.w - PL.x - PL.w, PL.h + 400, 0, lawn); slab(PL.x, PL.y + PL.h, PL.w, 400, 0, lawn);

    k.bake(slabs); slabs.children.forEach(function (m) { m.castShadow = false; });

    /* ---------- rockwork behind and between the habitats, and trees at the back: the same whether a habitat is built or not ---------- */
    var rocks = {}, trees = {}, LOWROCK = { paddock: 1, farm: 1, yard: 1, marsh: 1 };
    function rput(style, n, o) { var c = (rocks[style] = rocks[style] || {}); (c[n] = c[n] || []).push(o); }
    Z.pens.forEach(function (p) {
      var c = toV(p.x + p.w / 2, p.y + Z.PH / 2), w = U(p.w), R = rng(hash('rk' + p.idx)), f = p.top ? 0 : PI, st = p.kind === 'ocean' || p.kind === 'tank' ? 'sea' : p.kind === 'cavern' ? 'dark' : RSTYLE[p.zone] || 'std', low = LOWROCK[p.kind], n = Math.max(2, Math.round(w / 3.2)), sg = p.top ? 1 : -1;
      p.cx = c.x; p.cz = c.z; p.W3 = w; p.sg = sg;
      var at = function (lx, lz, ry, n0, s, y, sy) { rput(st, n0, { x: c.x + lx * sg, z: c.z + lz * sg, ry: ry + f, s: s, y: y || 0, sy: sy || 1 }); };
      for (var i = 0; i < n; i++) at(-w / 2 + (i + .5) * w / n, -HD + .55 + R() * .3, (R() - .5) * .16, low ? 'bank_' + 'ab'[i % 2] : 'cliff_' + 'abc'[Math.floor(R() * 3)], (w / n) / 3.25 * (low ? .95 : 1), -.45, low ? .62 : p.kind === 'ocean' ? 1.25 : .85 + R() * .3);
      [-1, 1].forEach(function (s) { [[-4.2, .95, .8], [-1.3, .9, .62], [1.5, .8, .42]].forEach(function (q, j) { at(s * (w / 2 - .28), q[0], -s * PI / 2, low ? 'bank_' + 'ab'[j % 2] : j ? 'bank_' + 'ab'[(j + (s > 0 ? 1 : 0)) % 2] : 'cliff_a', q[1], -.4, q[2] * (low ? .7 : 1)); }); });
      var tr = TREE[p.zone]; if (tr && tr !== 'shroom' && !/ocean|tank|cavern/.test(p.kind)) for (var j = 0, m = 1 + Math.round(w / 9); j < m; j++) { var key = tr + '|' + p.zone, s0 = tr === 'palm' ? 1.35 : tr === 'acacia' ? 1.3 : tr === 'cactus' ? 1.5 : tr === 'bamboo' ? 1.2 : 1.15, lx = -w / 2 + 1.6 + (w - 3.2) * (j + R()) / m, lz = -HD + 1.5 + R() * .7; (trees[key] = trees[key] || []).push({ x: c.x + lx * sg, z: c.z + lz * sg, ry: R() * 6.28, s: s0 * (.85 + R() * .4), y: -.05 }); }
    });
    Object.keys(rocks).forEach(function (st) { Object.keys(rocks[st]).forEach(function (n) { zooM(n, ROCK[st], rocks[st][n]); }); });
    Object.keys(trees).forEach(function (key) { var a = key.split('|'), z = +a[1], o = leafOf(z); if (a[0] === 'tree' || a[0] === 'pine') stdM(a[0], a[0] === 'pine' ? { leaf: 'leaf|#3b7f5c', leafDark: 'leafDark|#28604a' } : { leaf: 'leaf|' + (z === 11 || z === 15 ? '#8a9a48' : '#5a9a4c'), leafDark: 'leafDark|#3f7a40' }, trees[key]); else zooM(a[0], a[0] === 'cactus' ? { leaf: 'leaf|#4f9560' } : o, trees[key]); });
    (function () { var L = { tree: [], pine: [], palm: [], acacia: [] }, R = rng(77); Z.decor.trees.forEach(function (t) { var v = toV(t.x, t.y), kd = t.z === 2 || t.z === 6 || t.z === 10 ? 'pine' : t.z === 1 || t.z === 9 ? 'acacia' : t.palm ? 'palm' : 'tree'; L[kd].push({ x: v.x, z: v.z, ry: R() * 6.28, s: (kd === 'tree' ? 1.05 : 1.2) * (.8 + R() * .5) * (t.r > 18 ? 1.15 : 1) }); });
      stdM('tree', { leaf: 'leaf|#5a9a4c', leafDark: 'leafDark|#3f7a40' }, L.tree); stdM('pine', { leaf: 'leaf|#3b7f5c', leafDark: 'leafDark|#28604a' }, L.pine); zooM('palm', GREEN, L.palm); zooM('acacia', SAV, L.acacia); })();

    /* the plain top of a habitat that is not built yet */
    var simple = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), k.toon('turf', '#ffffff'), Z.pens.length);
    function plain(p, on) { M4.compose(V1.set(p.cx, -DEEP / 2 - .02, p.cz), Q4.identity(), V2.set(on ? p.W3 : 0, on ? DEEP : 0, on ? D : 0)); simple.setMatrixAt(p.idx, M4); simple.instanceMatrix.needsUpdate = true; }
    Z.pens.forEach(function (p) { plain(p, true); simple.setColorAt(p.idx, C1.set(GROUND[p.zone])); }); simple.receiveShadow = true; simple.frustumCulled = false; sc.add(simple);

    /* ---------- one habitat ---------- */
    var deepRe = /angler|lantern|jelly|gulper|viperfish|dragonfish|hatchet|vampire squid|giant squid|colossal squid|firefly squid|siphonophore|cookiecutter|deep|abyss|nautilus/i;
    function habitat(p) {
      var g = new T.Group(), F = new T.Group(), b = k.build(g), fb = k.build(F), R = rng(hash('hab' + p.idx)), w = p.W3, hw = w / 2, a = R() * 6, c = R() * 6, kd = p.kind, H = p.home, z0 = p.zone, rock = rockOf(p), leaf = leafOf(z0), i;
      g.add(F); F.userData.live = true;
      var S = function (B, n, x, z, ry, s, y, over) { return B.put(K.get(n, over), x, z, ry, s || 1, y || 0); };
      var lump = function (x, z) { return Math.sin(x * .55 + a) * Math.cos(z * .6 + c) * .5 + Math.sin(x * 1.3 + z * .9 + c) * .2; };
      var side = function (x) { return Math.pow(Math.abs(x) / hw, 4); };
      var outer = function (x) { return 4.7 + .3 * Math.sin(x * .45 + a); }, inner = function (x) { return 1.7 + .65 * Math.sin(x * .34 + c) + .3 * Math.sin(x * .92 + a) - 1.5 * side(x); };
      var hf, wy = null, water0 = null, floorY = -2.35, ar = { x: hw - 1.7, z0: -4.4, z1: function (x) { return inner(x) - .9; } }, avoid = [], pond = null;
      var rise = function (z) { return 1.0 * ss(-1.2, -5.4, z); };
      if (kd === 'moat' || kd === 'giant') {
        if (kd === 'giant') { floorY = -1.7; var i0 = inner; inner = function (x) { return i0(x) + 1.0; }; }
        pond = H.wet || kd === 'giant' || p.flag ? { x: (R() < .5 ? -1 : 1) * hw * .3, z: -1.1, rx: Math.min(3, hw * .3), rz: 1.35, y: -.22 } : null;
        hf = function (x, z) { var o = outer(x), n = inner(x), isl = -.02 + lump(x, z) * .22 + rise(z); if (pond) { var q = Math.pow((x - pond.x) / pond.rx, 2) + Math.pow((z - pond.z) / pond.rz, 2); isl = q < 1.7 ? isl * ss(.8, 1.7, q) + -.75 * (1 - ss(.45, 1.15, q)) : isl; } var f = floorY + .12 * Math.sin(x * 1.7 + z); if (z > o) return 0; if (z > o - .4) return f * ss(o, o - .4, z); if (z > n) return f; return f + (isl - f) * ss(n, n - .5, z); };
        if (H.wet) water0 = -.62;
      } else if (kd === 'paddock') {
        pond = { x: (R() < .5 ? -1 : 1) * hw * .38, z: -1.6, rx: Math.min(3.4, hw * .26), rz: 1.3, y: -.2 }; ar.z1 = function (x) { return inner(x) + 1.0; };
        hf = function (x, z) { var o = outer(x) + .1, n = inner(x) + 1.7, isl = lump(x, z) * .3 + rise(z) * .8, q = Math.pow((x - pond.x) / pond.rx, 2) + Math.pow((z - pond.z) / pond.rz, 2); if (q < 1.7) isl = isl * ss(.8, 1.7, q) - .7 * (1 - ss(.45, 1.15, q)); if (z > o) return 0; if (z > n) return -1.05 * ss(o, o - .35, z); return -1.05 + (isl + 1.05) * ss(n, n - 1.6, z); };
      } else if (kd === 'pool') {
        floorY = -1.5; water0 = 1.32; ar.z1 = function () { return -1.5; }; wy = [-.7, .95]; p.sz = [1.4, 4.4];
        hf = function (x, z) { var n = .2 + .5 * Math.sin(x * .4 + a); return z > n ? floorY + .1 * Math.sin(x * 1.4) : floorY + (1.55 + lump(x, z) * .12 + rise(z) * .5 - floorY) * ss(n, n - 1.7, z); };
      } else if (kd === 'ocean' || kd === 'tank') {
        floorY = -1.6; water0 = 3.0; wy = [-.7, 2.3]; p.sz = [-3.6, 4.2]; hf = function (x, z) { return floorY + .35 * lump(x, z) + 1.3 * ss(-2.5, -5.8, z); };
      } else if (kd === 'marsh') {
        water0 = -.2; ar.z1 = function () { return 4.0; }; hf = function (x, z) { if (z > outer(x) + .3) return 0; var u = lump(x, z); return -.42 + .75 * ss(.12, .5, u) + .7 * ss(-2.6, -5, z); };
      } else { hf = function (x, z) { return z > 5 ? 0 : (lump(x, z) * .14 + rise(z) * .7) * ss(5, 3.6, z); }; ar.z1 = function () { return kd === 'bay' || kd === 'cavern' ? 4.0 : 4.3; }; }
      p.hf = hf; p.ar = ar; p.avoid = avoid; p.wy = wy; p.pondy = pond;
      var gy = function (x, z) { return hf(x, z); };

      /* the ground itself, coloured by slope and height */
      (function () {
        var nx = Math.max(24, Math.round(w * (LOW ? 1.6 : 2.6))), nz = LOW ? 26 : 40, G = new T.PlaneGeometry(1, 1, nx, nz), P = G.attributes.position, col = new Float32Array(P.count * 3), base = new T.Color(GROUND[z0]), sand = new T.Color(z0 === 2 ? '#cfdfe9' : z0 === 8 ? '#4a4668' : '#c4a878'), rockC = new T.Color(z0 === 2 ? '#9fb4c4' : kd === 'cavern' ? '#3a3852' : '#7d7564'), wetC = new T.Color('#5f6a58'), dark = new T.Color('#4c5148');
        for (var i = 0; i < P.count; i++) { var x = P.getX(i) * w, z = -P.getY(i) * D, y = hf(x, z), sl = Math.hypot(hf(x + .15, z) - hf(x - .15, z), hf(x, z + .15) - hf(x, z - .15)) / .3; P.setXYZ(i, x, y, z);
          C1.copy(base).lerp(sand, (kd === 'moat' ? .35 : .15) * ss(-.1, .5, Math.sin(x * .7 + c) * Math.cos(z * .9 + a))); C1.lerp(rockC, ss(.55, 1.3, sl)); var lv = water0 != null ? water0 : pond ? pond.y : -9; if (y < lv + .28 && y > -9 && (water0 != null || (pond && Math.pow((x - pond.x) / pond.rx, 2) + Math.pow((z - pond.z) / pond.rz, 2) < 2.2))) C1.lerp(y < lv - .1 ? wetC : sand, ss(lv + .28, lv + .02, y)); if (y < -1 && kd !== 'pool' && kd !== 'ocean' && kd !== 'tank') C1.lerp(dark, .6); C1.toArray(col, i * 3); }
        G.setAttribute('color', new T.BufferAttribute(col, 3)); G.computeVertexNormals(); var bed = kd === 'ocean' || kd === 'tank' || kd === 'pool', m = new T.Mesh(G, bed && kd !== 'pool' ? k.toon(p.deep ? 'abyss' : 'aquabed', p.deep ? '#12304a' : z0 === 19 || z0 === 12 ? '#6f8a6a' : '#b7a878') : earth); m.receiveShadow = true; m.userData.live = true; g.add(m);
        if (kd === 'pool') { b.sheet(-hw + .1, hw - .1, .7, 5.4, 24, 8, function (x, z) { return Math.max(hf(x, z) + .02, floorY + .05); }, k.toon('aquabed', '#7fa6a6')).userData.live = true; }
      })();

      /* the visitor side: a path edge, barrier and low planting */
      var along = function (B, n, len, z, s, over, y) { var N = Math.max(1, Math.round(w / len)); for (var i = 0; i < N; i++) { var x = -hw + (i + .5) * w / N, q = S(B, n, x, z(x), Math.atan(-(z(x + .4) - z(x - .4)) / .8), 1, y || 0, over); q.scale.set(w / N / len * 1.01, s || 1, 1); } };
      var rl = function (x) { return 5.72 + .13 * Math.sin(x * .45 + a); }, flat = function (z) { return function () { return z; }; };
      if (kd === 'moat' || kd === 'giant' || kd === 'marsh') along(fb, 'rail', 3.2, rl);
      else if (kd === 'paddock' || kd === 'farm') along(fb, 'fence', 3.2, rl, z0 === 16 ? 1.3 : 1);
      else if (kd === 'yard' || kd === 'aviary') along(fb, 'glassrail', 3.2, rl, kd === 'yard' ? .72 : 1);
      else if (kd !== 'house') along(fb, 'glasswall', 3.3, flat(5.45), kd === 'ocean' ? 1.25 : 1, kd === 'cavern' ? ROCK.dark : null);
      if (kd !== 'house') for (i = 0; i < w / (LOW ? 2.2 : 1.25); i++) { var fx0 = -hw + .6 + R() * (w - 1.2), kn = R(), open = kd === 'moat' || kd === 'giant' || kd === 'paddock' || kd === 'marsh' || kd === 'farm'; if (open) S(b, kn < .55 ? 'grass' : 'fern', fx0, 5.0 + R() * .35, R() * 6, .55 + R() * .3, 0, leaf); else if (i % 3 === 0) S(fb, kn < .5 ? 'grass' : 'fern', fx0, 5.95, R() * 6, .5 + R() * .2, 0, leaf); }

      /* name boards on the barrier, one for each animal */
      p.sp.forEach(function (s) { var x = (U(s.sign.x) - U(p.x + p.w / 2)) * p.sg, bw = Math.min(1.9, U(p.w - (kd === 'house' ? 90 : 180)) / p.sp.length - .2), tall = /pool|ocean|tank|bay|cavern/.test(kd); if (kd === 'house') x = caseX(p, p.sp.indexOf(s));
        fb.box(bw + .12, .5, .07, 'timber|#5e3f28', x, tall ? .12 : .34, kd === 'house' ? 5.35 : 6.02, 0, { r: .02 });
        var q = fb.screen(bw, .4, 150, function (c, W, Hh) { c.fillStyle = '#12182e'; c.fillRect(0, 0, W, Hh); c.strokeStyle = '#d8b46a'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, Hh - 6); var ic = Z.IUC[s.r[6]], ox = 0; if (ic) { ox = 12; c.fillStyle = ic; c.beginPath(); c.arc(22, Hh / 2, 8, 0, 7); c.fill(); c.strokeStyle = '#f4ead0'; c.lineWidth = 2; c.stroke(); } var fs = 30; c.fillStyle = '#ffeec0'; do { c.font = '700 ' + fs + 'px Georgia, serif'; fs -= 2; } while (c.measureText(s.r[1]).width > W - 30 - ox * 2.4 && fs > 11); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.r[1], W / 2 + ox, Hh / 2 + 2, W - 24 - ox * 2); }, x, (tall ? .12 : .34) + .25, (kd === 'house' ? 5.35 : 6.02) + .041, 0); q.material.color.setScalar(.98); });

      /* what stands inside */
      var bush = function (n, x0, x1, zz0, zz1, s) { var u = UNDER[z0]; if (!u) return; for (var i = 0; i < n * (LOW ? .5 : 1); i++) { var x = x0 + R() * (x1 - x0), z = zz0 + R() * (zz1 - zz0), y = gy(x, z); if (pond && Math.pow((x - pond.x) / pond.rx, 2) + Math.pow((z - pond.z) / pond.rz, 2) < .9) continue; S(b, u, x, z, R() * 6, (s || .9) * (.7 + R() * .6), y - .04, leaf); } };
      var boulders = function (n, x0, x1, zz0, zz1, s) { for (var i = 0; i < n; i++) { var x = x0 + R() * (x1 - x0), z = zz0 + R() * (zz1 - zz0); S(b, 'boulder_' + 'abc'[Math.floor(R() * 3)], x, z, R() * 6, (s || .8) * (.6 + R() * .6), gy(x, z) - .12, rock); } };
      var den = function (x, z, s) { S(b, 'den', x, z, x > 0 ? -.35 : .35, s || .95, gy(x, z) - .1, rock); avoid.push([x, z, 2.3 * (s || .95)]); };
      var pool = function () { if (!pond) return; var q = plane(g, water('#1f6a78', '#6fc0c4', .78), pond.rx * 2.6, pond.rz * 2.6, pond.x, pond.y, pond.z); q.renderOrder = 2; for (var i = 0; i < 9; i++) { var t = i / 9 * PI * 2 + R() * .3, x = pond.x + Math.cos(t) * pond.rx * 1.12, z = pond.z + Math.sin(t) * pond.rz * 1.15; S(b, i % 3 ? 'boulder_a' : 'boulder_b', x, z, R() * 6, .5 + R() * .4, gy(x, z) - .12, rock); } if (z0 !== 2) for (i = 0; i < 3; i++) S(b, 'reeds', pond.x + (R() - .5) * pond.rx * 1.7, pond.z - pond.rz * .95, R() * 6, .9, -.25, leaf); };
      var fall = function (x, hgt) { var q = new T.Mesh(new T.PlaneGeometry(1.7, hgt, 1, 10), fallM); q.position.set(x, hgt / 2 - .25, -HD + 2.0); q.userData.live = true; q.renderOrder = 4; g.add(q); S(b, 'boulder_c', x - 1.2, -HD + 1.9, 1, .7, hgt - .9, rock); S(b, 'boulder_c', x + 1.2, -HD + 1.9, 4, .7, hgt - 1.0, rock); };
      if (kd === 'moat' || kd === 'giant') {
        if (H.wet) plane(g, water('#17525c', '#5fb0ae', .8), w - .3, 6.6, 0, water0, 2.6);
        for (i = 0; i < Math.round(w / 2.7); i++) { var bx = -hw + 1.2 + (i + .5) * (w - 2.4) / Math.round(w / 2.7); S(b, 'bank_' + 'ab'[i % 2], bx, inner(bx) - .5, Math.atan(-(inner(bx + .4) - inner(bx - .4)) / .8), kd === 'giant' ? .62 : .84, floorY - .05, rock); }
        [-1, 1].forEach(function (s) { S(b, 'bank_a', s * (hw - .25), 3.4, -s * PI / 2, .92, floorY - .05, rock); S(b, 'bank_b', s * (hw - .25), 1.0, -s * PI / 2, .92, floorY - .05, rock); });
        den((pond ? -Math.sign(pond.x) : 1) * hw * .52, -4.0, kd === 'giant' ? 1.25 : 1); pool(); if (H.wet || p.flag) fall(pond ? pond.x : 0, 3.1);
        if (kd === 'moat') { S(b, 'log', -Math.sign(pond ? pond.x : 1) * hw * .12, -.7, R() * 2, 1.1, gy(0, -.7)); if (/cat|bear/.test(p.sp[0].r[4])) { var cx0 = Math.sign(pond ? -pond.x : 1) * hw * .16; S(b, 'climber', cx0, -3.7, .2, 1.15, gy(cx0, -3.7) - .05); avoid.push([cx0, -3.7, 1.9]); } }
        else { S(b, 'snag', -Math.sign(pond ? pond.x : 1) * hw * .1, -3.6, R() * 6, 1.2, gy(0, -3.6)); avoid.push([0, -3.6, .8]); }
        bush(12, -hw + 1, hw - 1, -5, -2.4); bush(6, -hw + 1, hw - 1, -2, .4, .7); boulders(5, -hw + 1, hw - 1, -5, .5);
      } else if (kd === 'paddock' || kd === 'farm') {
        pool(); if (kd === 'farm') { S(b, 'barn', hw * .55, -3.9, -.25, 1.05, gy(hw * .55, -3.9)); avoid.push([hw * .55, -3.9, 2.4]); for (i = 0; i < 4; i++) { var hx = -hw * .5 + i * .95; b.cyl(.42, .42, .8, 'cane|#d9b45a', hx, gy(hx, -3.6), -3.6 + (i % 2) * .5, 18); } b.box(2.2, .42, .5, 'timber|#7c5538', -hw * .1, gy(-hw * .1, 1.4), 1.4); b.box(2.0, .06, .34, 'water|#5fb0c4', -hw * .1, gy(-hw * .1, 1.4) + .38, 1.4); avoid.push([-hw * .1, 1.4, 1.3]); }
        else { S(b, 'shelter', -Math.sign(pond.x) * hw * .55, -4.2, .15 * Math.sign(pond.x), .95, gy(-Math.sign(pond.x) * hw * .55, -4.2)); avoid.push([-Math.sign(pond.x) * hw * .55, -4.2, 2]); S(b, 'log', 0, -3.2, .4, 1, gy(0, -3.2)); }
        bush(20, -hw + 1, hw - 1, -5, 2.6, .95); boulders(4, -hw + 1, hw - 1, -5, 0, .7);
      } else if (kd === 'pool') {
        plane(g, water('#1d7896', '#8fdcea', .55), w - .2, 7.4, 0, water0, 1.8); plane(g, volM, w - .3, water0 - floorY, 0, (water0 + floorY) / 2, 5.25, true);
        for (i = 0; i < Math.round(w / 2.6); i++) { var px = -hw + 1 + (i + .5) * (w - 2) / Math.round(w / 2.6); S(b, 'boulder_' + 'bc'[i % 2], px, .1 + .5 * Math.sin(px * .4 + a) - 1.5, R() * 6, .8 + R() * .3, .85 + R() * .2, z0 === 2 ? ROCK.ice : rock); }
        [-1, 1].forEach(function (s) { S(b, 'cliff_a', s * (hw - .2), 3.7, -s * PI / 2, .95, floorY, rock); S(b, 'bank_a', s * (hw - .2), 1.2, -s * PI / 2, 1, floorY, rock); }); den(hw * .5, -4.3, .85); fall(-hw * .4, 3.2);
        if (p.key === 'penguin' || z0 === 2) for (i = 0; i < 3; i++) { var ix = -hw * .4 + i * 1.6; b.add(k.fx.rock(.75 - i * .1, i + 2, 1), 'ice|#dff1fb', ix, 1.75, -4.2 + i * .35); avoid.push([ix, -4.2, .8]); } else S(b, 'log', -hw * .15, -2.6, .5, 1.1, 1.6);
        rays(w, 2.2, 3.4, 3); bush(8, -hw + 1, hw - 1, -5.2, -2.6);
      } else if (kd === 'ocean' || kd === 'tank') {
        plane(g, water(p.deep ? '#0a2c50' : '#1c7fa6', p.deep ? '#2a5c8a' : '#8fe0f0', .5), w - .2, D - .9, 0, water0, -.4); plane(g, p.deep ? volD : volM, w - .3, water0 - floorY, 0, (water0 + floorY) / 2, 5.25, true); plane(g, p.deep ? volD : backM, w - .3, water0 - floorY, 0, (water0 + floorY) / 2, -4.6, true);
        [-1, 1].forEach(function (s) { [4.2, 1.2, -1.8].forEach(function (z, j) { S(b, 'cliff_' + 'abc'[j], s * (hw - .15), z, -s * PI / 2, .98, floorY, rock); }); });
        var CC = ['#e8788a', '#f0a860', '#d8689a', '#f2d070', '#6fc0a0']; if (z0 === 3 && !p.deep) for (i = 0; i < 9; i++) { var qx = -hw + 1.4 + R() * (w - 2.8), qz = -3.6 + R() * 7, qy = hf(qx, qz), cc = CC[i % 5]; if (i % 3 === 0) for (var j = 0; j < 7; j++) { var t = j * .9; b.tube([[qx, qy, qz], [qx + Math.cos(t) * .25, qy + .4, qz + Math.sin(t) * .25], [qx + Math.cos(t) * .5, qy + .75 + R() * .3, qz + Math.sin(t) * .5]], .07, 'bloom|' + cc, { seg: 6, rad: 6 }); } else if (i % 3 === 1) b.sph(.55, 'bloom|' + cc, qx, qy + .15, qz, [1, .7, 1]); else for (j = 0; j < 4; j++) b.lathe([[.0, 0], [.09, .02], [.12, .5 + j * .12], [.2, .6 + j * .12], [.13, .55 + j * .12]], 'bloom|' + cc, qx + (j % 2) * .3, qy, qz + (j > 1 ? .3 : 0), 12); }
        boulders(7, -hw + 1, hw - 1, -4.6, 3.6, 1); for (i = 0; i < 5; i++) { var kx = -hw + 1.2 + R() * (w - 2.4), kz = -4 + R() * 3; for (j = 0; j < 3; j++) { var hh = 1.6 + R() * 1.6, ky = hf(kx, kz); b.tube([[kx + j * .2, ky, kz], [kx + j * .2 + .16, ky + hh * .4, kz], [kx + j * .2 - .12, ky + hh * .75, kz + .1], [kx + j * .2 + .06, ky + hh, kz]], .05, 'leaf|' + (p.deep ? '#2f6a6a' : '#5f9a4a'), { seg: 10, rad: 5 }); } }
        if (p.deep) { if (!LOW) { var pk = k.fx.plankton(w - 1, 3.6, D - 2, '#5ff2ff', 220); pk.position.y = floorY + .5; pk.userData.live = true; g.add(pk); } } else rays(w, 4.2, D - 2, 5);
      } else if (kd === 'marsh') {
        plane(g, water('#3d5f48', '#8fb89a', .8), w - .2, 10.2, 0, water0, -.1); for (i = 0; i < 12; i++) S(b, 'reeds', -hw + 1 + R() * (w - 2), -4.6 + R() * 8.4, R() * 6, 1 + R() * .5, -.4, leaf); for (i = 0; i < 6; i++) S(b, 'lily', -hw + 1.4 + R() * (w - 2.8), -1.5 + R() * 5, R() * 6, .8 + R() * .5, water0 + .02); S(b, 'log', hw * .3, .6, .5, 1.2, -.38); S(b, 'snag', -hw * .5, -2.8, R() * 6, 1, -.4); boulders(4, -hw + 1, hw - 1, -4.8, -2, .8); bush(8, -hw + 1, hw - 1, -5.2, -3.6);
      } else if (kd === 'aviary') {
        var top = 5.6, arch = function (z) { var P = []; for (var i = 0; i <= 14; i++) { var t = PI * i / 14; P.push([-Math.cos(t) * (hw - .3), Math.pow(Math.sin(t), .6) * top, z]); } return P; };
        [5.5, 1.8, -1.9, -5.4].forEach(function (z) { fb.tube(arch(z), .075, 'steel|#59626f', { seg: 40, rad: 8 }); }); var pts = [], P0 = arch(0); for (i = 0; i < 14; i++) for (var zz = -5.4; zz < 5.5; zz += .78) { pts.push(P0[i][0], P0[i][1], zz, P0[i + 1][0], P0[i + 1][1], zz); if (zz + .78 < 5.6) pts.push(P0[i][0], P0[i][1], zz, P0[i][0], P0[i][1], zz + .78); } for (i = 1; i < 14; i++) pts.push(P0[i][0], 1.7, 5.5, P0[i][0], P0[i][1], 5.5); for (var ny = 2.2; ny < top; ny += .6) { var nxw = (hw - .3) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.pow(ny / top, 1 / .6), 2))); pts.push(-nxw, ny, 5.5, nxw, ny, 5.5); }
        var ng = new T.BufferGeometry(); ng.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); var net = new T.LineSegments(ng, netM); net.userData.live = true; F.add(net);
        Z.sim(p).per.forEach(function (q) { var x = (q[0] - .5) * (w - 2.4), z = perchZ(q[0]), y = gy(x, z); b.tube([[x - .05, y - .1, z - .05], [x + .04, y + 1.0, z], [x, 2.02, z]], .075, 'bark|#7a6048', { seg: 10, rad: 8 }); b.tube([[x - .95, 1.98, z + .1], [x, 2.03, z], [x + .95, 2.0, z - .12]], .055, 'bark|#8a6848', { seg: 12, rad: 8 }); avoid.push([x, z, .5]); });
        S(b, 'snag', hw * .3, -4.0, 1, 1.15, gy(hw * .3, -4)); b.lathe([[0, 0], [.32, .02], [.2, .12], [.12, .6], [.55, .78], [.6, .9], [.5, .84], [0, .8]], 'stone|#b8ab94', -hw * .12, gy(-hw * .12, 1.6), 1.6, 24); avoid.push([-hw * .12, 1.6, .8]); bush(14, -hw + 1, hw - 1, -5, 3.4); boulders(3, -hw + 1, hw - 1, -4.8, 0, .7);
      } else if (kd === 'bay') {
        S(b, 'climber', -hw * .38, -2.2, .1, 1.35, gy(-hw * .38, -2.2) - .05); avoid.push([-hw * .38, -2.2, 2.2]); p.decks = [[-hw * .38 - .7, 1.52, -2.2], [-hw * .38 + .85, 2.6, -2.25]];
        S(b, 'snag', hw * .42, -2.6, R() * 6, 1.2, gy(hw * .42, -2.6)); avoid.push([hw * .42, -2.6, .8]); if (w > 15) { S(b, 'snag', hw * .05, -4, R() * 6, 1.1, gy(0, -4)); b.tube([[-hw * .3, 3.0, -2.2], [hw * .02, 2.35, -2.8], [hw * .4, 2.9, -2.6]], .04, 'rope|#c9b07a', { seg: 20, rad: 6 }); }
        if (p.sp.some(function (s) { return s.hang; })) { b.tube([[-hw + 1.2, 2.75, .2], [-hw * .3, 2.95, .3], [hw * .4, 2.85, .15], [hw - 1.2, 3.0, .2]], .1, 'bark|#7a6048', { seg: 30, rad: 9 }); [-hw + 1.3, hw - 1.3].forEach(function (x) { b.tube([[x, -.1, .2], [x + .1, 1.5, .25], [x, 3.0, .2]], .12, 'bark|#6e5238', { seg: 12, rad: 9 }); }); }
        [[hw * .72, -4.4, 0], [hw * .5, -4.6, .75], [hw * .8, -3.6, .35]].forEach(function (q) { S(b, 'boulder_c', q[0], q[1], R() * 6, .95, q[2] + .1, rock); }); avoid.push([hw * .66, -4.3, 1.8]); S(b, 'log', hw * .1, 1.2, .3, .95, gy(0, 1.2)); avoid.push([hw * .1, 1.2, 1.1]); b.lathe([[0, .04], [.75, .05], [.95, .2], [1.05, .16], [1.0, 0], [0, 0]], rock[B] || 'mossrock|#7c7264', -hw * .1, gy(0, 2.2), 2.6, 26); b.cyl(.88, .88, .03, 'water|#5fb0c4', -hw * .1, gy(0, 2.2) + .13, 2.6, 26); avoid.push([-hw * .1, 2.6, 1.2]);
        bush(14, -hw + 1, hw - 1, -5, 3.4, .85); if (TREE[z0] === 'palm' || z0 === 4) for (i = 0; i < 2; i++) S(b, 'bamboo', -hw + 1.3 + i * 1.1, -4.6, R() * 6, 1, .6, GREEN);
      } else if (kd === 'yard') {
        if (p.key === 'dog' || p.key === 'housecat') { var kc = ['#a8483a', '#3f7f8a', '#c89a4a']; p.sp.forEach(function (s, i) { var x = (-.5 + (i + .5) / p.sp.length) * (w - 3), z = -3.8; b.box(1.5, 1.0, 1.4, 'timber|#c9a878', x, gy(x, z) - .05, z); b.ext([[-.95, 0], [0, .75], [.95, 0], [.95, .1], [0, .87], [-.95, .1]], 1.7, 'shingle|' + kc[i % 3], x, gy(x, z) + .93, z, 0, { bevel: .02 }); b.ext([[-.32, 0], [-.32, .45], [-.2, .66], [0, .74], [.2, .66], [.32, .45], [.32, 0]], .06, 'pane|#10131c', x, gy(x, z), z + .7, 0, { bevel: 0 }); avoid.push([x, z, 1.2]); }); if (p.key === 'housecat') { b.cyl(.14, .14, 1.8, 'rope|#d8c493', 0, 0, .2, 16); b.box(1.1, .1, .8, 'cloth|#3f7f8a', 0, 1.8, .2); b.box(.9, .1, .7, 'cloth|#3f7f8a', .3, .9, .2); avoid.push([0, .2, .8]); } else { b.cyl(.35, .35, 2.2, 'cloth|#c8683a', 0, 0, 1, 20, { rz: PI / 2 }).position.y = .36; avoid.push([0, 1, 1.3]); b.sph(.18, 'enamel|#d84a4a', hw * .4, gy(hw * .4, 2.2) + .18, 2.2); } }
        else { den(hw * .45, -3.9, .75); boulders(4, -hw + 1, hw - 1, -4.6, 1, .7); }
        S(b, 'log', -hw * .45, -1.2, .8, .85, gy(-hw * .45, -1.2)); bush(9, -hw + 1, hw - 1, -5, 3.6, .7);
      } else if (kd === 'cavern') {
        [-1, 1].forEach(function (s) { S(b, 'cliff_b', s * (hw - .2), 3, -s * PI / 2, 1.05, -.2, ROCK.dark); S(b, 'cliff_c', s * (hw - .2), -.3, -s * PI / 2, 1.05, -.2, ROCK.dark); }); fb.tube([[-hw + .6, 3.05, .2], [-hw * .3, 3.25, .3], [hw * .3, 3.1, .1], [hw - .6, 3.3, .2]], .1, 'bark|#4f4438', { seg: 30, rad: 9 });
        for (i = 0; i < 9; i++) { var mx = -hw + 1.2 + R() * (w - 2.4), mz = -4.4 + R() * 7, ms = .5 + R() * .8, mc = ['#5fe0c4', '#7ad0ff', '#ffb87a'][i % 3]; b.lathe([[0, 0], [.09, .01], [.06, .45], [0, .5]], 'stone|#cfc6d8', mx, gy(mx, mz), mz, 10).scale.setScalar(ms); b.add(new T.SphereGeometry(.3 * ms, 14, 8, 0, PI * 2, 0, PI / 2), k.lamp(mc, 1.15), mx, gy(mx, mz) + .42 * ms, mz); if (!LOW && i < 4) k.room.glow(g, mx, gy(mx, mz) + .5 * ms, mz, mc, 1.6, .28).userData.live = true; }
        boulders(6, -hw + 1, hw - 1, -4.8, 2.6); if (!LOW) { var ff = k.fx.plankton(w - 1, 3, D - 3, '#ffd36a', 60); ff.position.y = .4; ff.userData.live = true; g.add(ff); }
      } else if (kd === 'house') {
        p.sp.forEach(function (s, q) { var x = caseX(p, q); S(fb, 'case', x, 4.35, 0, 1.52, 0); var L = k.room.glow(F, x, 3.4, 4.7, '#ffe6b0', 1.8, .2); L.userData.live = true; });
        S(b, 'shelter', 0, -2.6, 0, 1.15, gy(0, -2.6)); bush(18, -hw + 1, hw - 1, -5, 2.2); boulders(5, -hw + 1, hw - 1, -5, 1); for (i = 0; i < Math.max(1, w / 7); i++) S(b, i % 2 ? 'bamboo' : 'palm', -hw + 1.5 + (w - 3) * R(), .8 - R() * 3, R() * 6, 1.1, 0, GREEN);
      }
      function rays(ww, h, d, n) { if (LOW) return; var q = k.fx.godRays(ww - .8, h, d, '#c4f1ff', n); q.position.set(0, floorY + .1, kd === 'pool' ? 3 : 0); q.children.forEach(function (o) { o.userData.live = true; }); q.userData.live = true; g.add(q); }
      k.bake(F); k.bake(g); g.position.set(p.cx, 0, p.cz); g.rotation.y = p.top ? 0 : PI; g.userData.front = F; return g;
    }
    function caseX(p, q) { return (-.5 + (q + .5) / p.sp.length) * (U(p.w) - 1.2); }
    function perchZ(u) { return -.8 + 1.3 * Math.sin(u * 9.2); }
    function dispose(g) { g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map && o.isMesh) { o.material.map.dispose(); o.material.dispose(); } }); }

    /* ---------- animals: jointed models that walk, fly, swim, wade or hang inside the part of the habitat that is theirs ---------- */
    function makeAnimal(o, i, p) {
      var c = k.creature(o.sp.r, E.palFor(o.sp.r)); if (!c) return null; var h = p.kind === 'house';
      var sz = .92 * Math.pow(o.sp.size || .85, 1.15) * (.94 + .12 * (((o.ph || 0) * 7.3) % 1)) * (p.kind === 'giant' ? 1.45 : p.kind === 'moat' ? 1.25 : p.kind === 'ocean' ? 1.35 : 1); if (h) sz = Math.max(.5, Math.min(.78, sz * .85));
      c.obj.scale.setScalar(sz); c.sz = sz; c.o = o; c.i = i; c.yaw = (o.dir || 1) > 0 ? 0 : PI; c.tilt = 0; c.deck = p.decks && p.home.climb && i < p.decks.length ? p.decks[i] : null; c.wet = !!(p.wy && (o.sp.swim || p.kind === 'ocean' || p.kind === 'tank' || i % 2 === 1)); return c;
    }
    function placeAnimal(c, p, t, dt) {
      var o = c.o, sp = o.sp, w = p.W3, x = (o.u - .5) * w, z, y, m = c.obj, first = c.px == null, mode = c.wet ? 'swim' : sp.hang ? 'hang' : sp.air && o.mode === 'fly' ? 'fly' : 'walk';
      if (p.kind === 'house') { var q = p.sp.indexOf(sp); x = caseX(p, q) + Math.max(-.85, Math.min(.85, (o.u - o.cx) * 5)); z = 4.2 + (o.v - .5) * .5; y = 1.12 + (sp.swim ? .7 * o.v : 0); mode = sp.swim ? 'swim' : 'walk'; }
      else if (c.deck) { x = c.deck[0]; y = c.deck[1]; z = c.deck[2]; }
      else if (c.wet) { x = Math.max(-w / 2 + 1.6, Math.min(w / 2 - 1.6, x)); z = p.sz[0] + (p.sz[1] - p.sz[0]) * o.v; y = p.wy[0] + (p.wy[1] - p.wy[0]) * (.5 + .5 * Math.sin((o.ph || 0) * 3 + (RM ? 0 : t * .32))); }
      else if (sp.hang) { x = (o.u - .5) * (w - 2); z = .25; y = 2.9; }
      else if (sp.air && p.kind === 'aviary') { x = (o.u - .5) * (w - 2.4); z = perchZ(o.u); y = 2.08 + (mode === 'fly' ? 1.3 * Math.sin(Math.min(1, o.fl) * PI) : 0); }
      else {
        x = Math.max(-p.ar.x, Math.min(p.ar.x, x)); var z1 = p.ar.z1(x); z = p.ar.z0 + (z1 - p.ar.z0) * o.v;
        for (var j = 0; j < p.avoid.length; j++) { var a = p.avoid[j], dx0 = x - a[0], dz0 = z - a[1], d0 = Math.hypot(dx0, dz0) || .01; if (d0 < a[2]) { var f = a[2] / d0; x = a[0] + dx0 * f; z = Math.min(z1, a[1] + dz0 * f); } }
        y = p.hf(x, z); if (p.kind === 'marsh') y = Math.max(y, -.36); if (p.pondy) y = Math.max(y, p.pondy.y - .28);
      }
      if (first) { c.px = x; c.py = y; c.pz = z; }
      var e = first ? 1 : Math.min(1, dt * 7), nx = c.px + (x - c.px) * e, ny = c.py + (y - c.py) * e, nz = c.pz + (z - c.pz) * e, dx = nx - c.px, dz = nz - c.pz, d = Math.hypot(dx, dz), v0 = dt > 0 && !first ? d / dt : 0;
      if (v0 > .05) { var q1 = Math.atan2(-dz, dx) - c.yaw; q1 = Math.atan2(Math.sin(q1), Math.cos(q1)); var turn = Math.max(-1, Math.min(1, q1)) * Math.min(1, dt * 5); c.yaw += turn; if (dt > 0) c.tilt += ((mode === 'fly' || mode === 'swim' ? turn / dt * .12 : 0) - c.tilt) * Math.min(1, dt * 4); }
      c.px = nx; c.py = ny; c.pz = nz; m.position.set(nx, ny + .02, nz); m.rotation.set(mode === 'hang' ? PI : c.tilt, c.yaw, 0, 'YXZ'); c.update(RM ? 0 : t, RM ? 0 : dt, { v: RM ? 0 : v0, mode: mode, scale: c.sz });
    }

    entrance(k, Z, K, { U: U, toV: toV, water: water, fallM: fallM, zooM: zooM, plazaM: plazaM, slab: slab, GREEN: GREEN, ROCK: ROCK, LOW: LOW, rng: rng });

    /* street furniture */
    (function () {
      var near = [], at = Z.decor.lamps.map(function (q) { return toV(q.x, q.y); }), foot = function (n, L) { L.forEach(function (o) { k.footprint(n, o.x, o.z, o.ry, o.s); }); return L; };
      stdM('lamppost', { frame: 'iron|#20262f' }, foot('lamppost', at.map(function (v) { return { x: v.x, z: v.z, s: 1 }; }))); stdM('bench', null, foot('bench', Z.decor.benches.map(function (q) { var v = toV(q.x, q.y); return { x: v.x, z: v.z, ry: PI, s: 1 }; })));
      zooM('bin', null, Z.decor.bins.map(function (q) { var v = toV(q.x, q.y); k.solids.push({ x: q.x - 10, y: q.y - 10, w: 20, h: 20, kit: 'bin' }); return { x: v.x, z: v.z, s: 1 }; }));
      for (var i = 0; i < 8; i++) { var h = k.halo('#ffc878', 2.6, .5); h.visible = false; sc.add(h); near.push(h); }
      var nx = -1; k.tickers.push(function (t) { if (t < nx) return; nx = t + .4; var P = k.playerPos(); at.slice().sort(function (a, b) { return Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z); }).slice(0, 8).forEach(function (v, i) { near[i].visible = true; near[i].position.set(v.x, 2.5, v.z); });
        chunks.forEach(function (c) { c.g.visible = Math.hypot(c.x - P.x, c.z - P.z) < (LOW ? 62 : 92); }); });
      /* zone boards at both ends of every street */
      Z.zones.forEach(function (z) { if (!z.pens.length) return; z.streets.forEach(function (s) { [0, 1].forEach(function (e) { var v = toV(e ? s.x + s.w + 30 : s.x - 30, s.y + Z.SH + 28), g = new T.Group(), b = k.build(g); [-1.25, 1.25].forEach(function (x) { b.box(.16, 2.5, .16, 'timber|#5e3f28', x, 0, 0); b.sph(.1, 'gold', x, 2.56, 0); }); b.box(3.0, 1.0, .14, 'timber|#7c5538', 0, 1.35, 0); b.box(3.3, .1, .4, 'shingle|#6e5140', 0, 2.42, 0);
        [1, -1].forEach(function (f) { b.screen(2.8, .82, 130, function (c, W, H) { c.fillStyle = '#12182e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8b46a'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#ffeec0'; c.textAlign = 'center'; c.textBaseline = 'middle'; var fs = 40; do { c.font = '700 ' + fs + 'px Georgia, serif'; fs -= 2; } while (c.measureText(z.name).width > W - 34); c.fillText(z.name, W / 2, H * .42); c.font = '600 19px system-ui, sans-serif'; c.fillStyle = '#c9d6e6'; c.fillText(z.sp.length + ' animals', W / 2, H * .76); }, 0, 1.85, f * .075, f > 0 ? 0 : PI); }); k.bake(g); g.position.set(v.x, 0, v.z); g.rotation.y = e ? PI / 2 : -PI / 2; sc.add(g); chunks.push({ g: g, x: v.x, z: v.z }); k.solids.push({ x: (e ? s.x + s.w + 30 : s.x - 30) - 5, y: s.y + Z.SH + 28 - 54, w: 10, h: 108, kit: 'board' }); }); }); });
    })();

    /* selective light: a warm pool travels with the explorer and two spots pick out the nearest habitats; the rest stays in evening shade */
    var lamp = new T.PointLight('#ffdca6', 20, 17, 1.6), spots = [0, 1].map(function () { var s = new T.SpotLight('#ffe0ae', 210, 34, .62, .7, 1.7); sc.add(s); sc.add(s.target); return s; }); sc.add(lamp);

    /* other visitors: they walk the streets near the explorer, stop at the glass and stroll on */
    var folk = Z.visitors.slice(0, LOW ? 5 : 11).map(function (v) { var a = k.avatar(k.avatarKit, v.look); a.traverse(function (m) { if (m.isMesh) m.castShadow = false; }); sc.add(a); v.h = 0; return { v: v, a: a }; }), FR = rng(31);
    function resettle(v, P) { for (var i = 0; i < 30; i++) { var x = P.x + (FR() - .5) * 1700, y = P.y + (FR() - .5) * 1300, d = Math.hypot(x - P.x, y - P.y); if (d > 150 && Z.walkable(x, y) && !k.solids.some(function (s) { return x > s.x - 12 && x < s.x + s.w + 12 && y > s.y - 12 && y < s.y + s.h + 12; })) { v.x = v.tx = x; v.y = v.ty = y; v.wait = FR() * 3; return; } } }

    var N = LOW ? 5 : 8, MAXA = LOW ? 5 : 8, pool = [], lastPick = -1, lastMini = -1, cam = new T.Vector3();
    for (var i = 0; i < N; i++) pool.push({ g: null, pen: null, an: [] });
    Z.pens.forEach(function (p) { p.deep = (p.kind === 'ocean' || p.kind === 'tank') && p.sp.some(function (q) { return deepRe.test(q.r[1]); }); });
    function assign(it, p) { it.pen = p; it.inside = false; it.g = habitat(p); sc.add(it.g); plain(p, false); it.an = Z.sim(p).ag.slice(0, MAXA).map(function (o, i) { return makeAnimal(o, i, p); }).filter(Boolean); it.an.forEach(function (c) { it.g.add(c.obj); placeAnimal(c, p, 0, 0); }); }
    function release(it) { it.an.forEach(function (c) { it.g.remove(c.obj); c.dispose(); }); if (it.g) { sc.remove(it.g); dispose(it.g); plain(it.pen, true); } it.g = null; it.pen = null; it.an = []; }
    function dist(p, P) { var dx = Math.max(p.x - P.x, 0, P.x - p.x - p.w), dy = Math.max(p.y - P.y, 0, P.y - p.y - Z.PH); return Math.hypot(dx, dy) + .15 * Math.hypot(p.x + p.w / 2 - P.x, p.y + Z.PH / 2 - P.y); }
    k.tickers.push(function (t, dt) {
      var game = Z.game(); if (!game) return; var P = game.player, pv = toV(P.x, P.y); dt = Math.min(.05, dt);
      if (t - lastMini > .2) { lastMini = t; try { Z.drawMini(P, t); } catch (e) {} }
      lamp.position.set(pv.x + .5, 4.2, pv.z + 1.5);
      if (t - lastPick > .22) {
        lastPick = t; var near = Z.pens.filter(function (p) { return p.x < P.x + 2000 && p.x + p.w > P.x - 2000 && p.y < P.y + 1500 && p.y + Z.PH > P.y - 1500; }).sort(function (a, b) { return dist(a, P) - dist(b, P); }).slice(0, N);
        pool.forEach(function (it) { if (it.pen && near.indexOf(it.pen) < 0) release(it); });
        for (var q = 0; q < near.length; q++) { var p0 = near[q]; if (pool.some(function (it) { return it.pen === p0; })) continue; var fr = pool.filter(function (x) { return !x.pen; })[0]; if (fr) assign(fr, p0); break; }   /* one new habitat at a time, nearest first */
        near.slice(0, 2).forEach(function (p, i) { spots[i].position.set(p.cx, 11, p.cz + p.sg * 7); spots[i].target.position.set(p.cx, 0, p.cz - p.sg * 1); });
        if (window.LLL_ZOO_SOUND) { var n0 = near.filter(function (p) { return dist(p, P) < 420; }); LLL_ZOO_SOUND.near(n0.map(function (p) { return p.sp.map(function (s) { return s.r; }); }), { water: Math.hypot(P.x - Z.FOUNT.x, P.y - Z.FOUNT.y) < 900 || n0.some(function (p) { return p.pondy || p.wy; }), plaza: P.y > Z.PLAZA.y - 300 }); }
      }
      cam.copy(k.camera.position);
      pool.forEach(function (it) { var p = it.pen; if (!p) return; var S0 = Z.sim(p); if (!RM) S0.ag.forEach(function (o) { Z.step(o, dt, t, S0); }); it.an.forEach(function (c) { placeAnimal(c, p, t, dt); }); var lx = (cam.x - p.cx) * p.sg, lz = (cam.z - p.cz) * p.sg; var inside = Math.abs(lx) < p.W3 / 2 + 1 && lz < 6.3 && lz > -HD - 1; if (it.inside !== inside) { it.inside = inside; it.g.userData.front.visible = !inside; if (p.wy) { it.g.visible = !inside; plain(p, inside); } else it.g.children.forEach(function (o) { if (o.userData.wet) o.visible = !inside; }); } it.an.forEach(function (c) { var d2 = Math.hypot(c.px - lx, c.pz - lz); c.obj.visible = !(inside && (c.wet || d2 < 5.5)); }); });   /* when the camera backs into the habitat behind, its front, water and nearest animals step aside */
      folk.forEach(function (f, i) { var v = f.v; if (Math.hypot(v.x - P.x, v.y - P.y) > 1500) resettle(v, P); Z.stepVisitor(v, dt); var q = toV(v.x, v.y), dx = v.tx - v.x, dy = v.ty - v.y, want = v.moving ? Math.atan2(dx, dy) : v.h; v.h += Math.atan2(Math.sin(want - v.h), Math.cos(want - v.h)) * Math.min(1, dt * 5); f.a.position.set(q.x, .05, q.z); f.a.rotation.y = v.h; f.a.userData.pose(v.step, !!v.moving, t + i * 1.7); });
    });
    if (/[?&]gl=force\b/.test(location.search)) window.LLL_ZOO_BUILT = function () { return pool.filter(function (x) { return x.pen; }).map(function (x) { return x.pen.kind + ':' + x.pen.sp[0].r[1]; }); };
  }

  /* ---------- gate, plaza, booths, boardwalk, pond and tram ---------- */
  function entrance(k, Z, K, o) {
    var T = k.THREE, sc = k.scene, U = o.U, toV = o.toV, RM = k.RM, R = o.rng(515), PL = Z.PLAZA, F = toV(Z.FOUNT.x, Z.FOUNT.y), rx = U(Z.POND.rx), rz = U(Z.POND.ry), G = new T.Group(), b = k.build(G); sc.add(G);
    var S = function (n, x, z, ry, s, y, over) { return b.put(K.get(n, over), x, z, ry || 0, s || 1, y || 0); }, solid = function (x, z, w, d) { k.solids.push({ x: x * k.PX + k.W / 2 - w * k.PX / 2, y: z * k.PX + k.H / 2 - d * k.PX / 2, w: w * k.PX, h: d * k.PX, kit: 'plaza' }); };
    /* the plaza floor, with the pond cut out of it */
    var c = toV(PL.x + PL.w / 2, PL.y + PL.h / 2), hw = U(PL.w) / 2, hh = U(PL.h) / 2, sh = new T.Shape(); sh.moveTo(-hw, -hh); sh.lineTo(hw, -hh); sh.lineTo(hw, hh); sh.lineTo(-hw, hh); var ho = new T.Path(); ho.absellipse(F.x - c.x, -(F.z - c.z), rx - .25, rz - .25, 0, PI * 2, true); sh.holes.push(ho);
    var fg = new T.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false, curveSegments: 48 }), fm = new T.Mesh(fg, o.plazaM); fm.rotation.x = -PI / 2; fm.position.set(c.x, -1.56, c.z); fm.receiveShadow = true; sc.add(fm);
    /* the sunken pond: pebbled bed, water, a ring of mossy boulders, reeds, lilies and the fountain */
    b.cyl(rx, rx, .1, 'aquabed|#5f8a86', F.x, -1.5, F.z, 48).scale.z = rz / rx; var wt = new T.Mesh(new T.CircleGeometry(1, 56), o.water('#1b6674', '#8ed4d2', .72)); wt.rotation.x = -PI / 2; wt.scale.set(rx, rz, 1); wt.position.set(F.x, -.32, F.z); wt.renderOrder = 2; sc.add(wt);
    for (var i = 0; i < 34; i++) { var t = i / 34 * PI * 2, q = .98 + R() * .05; if (Math.abs(Math.cos(t)) < .16 && Math.sin(t) > 0) continue; S('boulder_' + 'aab'[i % 3], F.x + Math.cos(t) * rx * q, F.z + Math.sin(t) * rz * q, R() * 6, .62 + R() * .4, -.2); }
    for (i = 0; i < 12; i++) { t = R() * 6.28; S(i % 2 ? 'reeds' : 'fern', F.x + Math.cos(t) * rx * .9, F.z + Math.sin(t) * rz * .88, R() * 6, 1.1 + R() * .3, i % 2 ? -.55 : -.12, o.GREEN); } for (i = 0; i < 9; i++) { t = R() * 6.28; var d = .45 + R() * .35; S('lily', F.x + Math.cos(t) * rx * d, F.z + Math.sin(t) * rz * d, R() * 6, .9 + R() * .5, -.3); }
    var fo = new T.Group(); fo.position.y = -.42; sc.add(fo); k.fountain(k.build(fo), F.x, F.z, 1.7, { frame: 'mossrock|#978b78', frame2: 'mossrock|#7c7264' });
    [-1, 1].forEach(function (s) { S('snag', F.x + s * rx * .72, F.z - rz * .4, s, 1, -.6); S('boulder_c', F.x + s * rx * .66, F.z - rz * .3, 2, .8, -.55); S('palm', F.x + s * rx * .82, F.z - rz * .62, s * 2, 1.45, -.3, o.GREEN); });
    /* the gate and its name */
    var gv = toV(Z.CX, Z.GATEY); S('gate', gv.x, gv.z);
    var name = function (z, ry) { b.screen(5.5, .74, 150, function (c, W, H) { c.clearRect(0, 0, W, H); var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe9b8'); g.addColorStop(1, '#d8b46a'); c.font = '700 82px "Playfair Display", Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#241408'; c.fillText('LAZER WILDLIFE ZOO', W / 2 + 3, H / 2 + 7, W - 24); c.fillStyle = g; c.fillText('LAZER WILDLIFE ZOO', W / 2, H / 2 + 3, W - 24); }, gv.x, 4.45, gv.z + z, ry, { alpha: true }); }; name(2.68, 0);
    [-1, 1].forEach(function (s) { k.lantern(b, gv.x + s * 3.3, gv.z + 1.9, 2.0, 2.4); k.room.glow(G, gv.x + s * 6.2, 3.2, gv.z + 1.6, '#ffc070', 4, .3); });
    /* the boardwalk to the pond, with a viewing deck at the water */
    var z0 = gv.z - 2.6, z1 = F.z + rz + .4; for (var z = z0; z > z1; z -= 1.5) S('deck', gv.x, z, 0, 1, .07); [-3.2, 0, 3.2].forEach(function (x) { S('deck', gv.x + x, z1 + .3, 0, 1, .07); S('roperail', gv.x + x, z1 - .5, 0, 1, .1); });
    for (z = z0 - 2.4, i = 0; z > z1 + 3; z -= 3.2, i++) if (i % 2 === 0) [-1, 1].forEach(function (s) { S('roperail', gv.x + s * 1.75, z, PI / 2, 1, .06); solid(gv.x + s * 1.75, z, .12, 3.0); });
    /* planted beds beside the boardwalk */
    Z.SOLID.forEach(function (q) { if (!q.bed) return; var v = toV(q.x, q.y), bx = U(q.rx), bz = U(q.ry); var m = b.sph(1, 'soil|#5a4632', v.x, -.05, v.z, [bx, .42, bz]); m.castShadow = false; for (var j = 0; j < 14; j++) { var t = j / 14 * 6.28; S('boulder_a', v.x + Math.cos(t) * bx * .97, v.z + Math.sin(t) * bz * .97, R() * 6, .5 + R() * .25, -.06); }
      S('palm', v.x - bx * .35, v.z, R() * 6, 1.3 + R() * .2, .3, o.GREEN); S('bamboo', v.x + bx * .45, v.z - .2, R() * 6, .95, .25, o.GREEN); for (j = 0; j < 9; j++) { t = R() * 6.28; var d = Math.sqrt(R()) * .8; S(j % 3 ? 'fern' : 'grass', v.x + Math.cos(t) * bx * d, v.z + Math.sin(t) * bz * d, R() * 6, .9 + R() * .4, .3 * (1 - d * d), o.GREEN); }
      for (j = 0; j < 22; j++) { t = R() * 6.28; d = Math.sqrt(R()) * .85; b.sph(.075 + R() * .04, 'bloom|' + ['#f2a0b8', '#ffd76a', '#f4f0e4', '#e8785a'][j % 4], v.x + Math.cos(t) * bx * d, .34 * (1 - d * d) + .22 + R() * .12, v.z + Math.sin(t) * bz * d, [1, .7, 1]); } });
    /* booths: a keeper behind each counter, a lit board, warm lamps */
    Z.KIOSKS.forEach(function (q, i) { var v = toV(q.x, q.y), g = new T.Group(), kb = k.build(g); g.position.set(v.x, .04, v.z); g.rotation.y = q.ry; sc.add(g); kb.put(K.get('booth_' + q.k), 0, 0, 0, 1, 0); k.bake(g);
      kb.screen(2.36, .36, 160, function (c, W, H) { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8b46a'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#ffe4a6'; c.font = '700 34px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.t, W / 2, H / 2 + 2, W - 30); }, 0, 2.42, 1.79);
      var a = k.avatar(k.avatarKit, { skin: (i * 2 + 1) % 6, hair: ['bun', 'short', 'curly', 'long'][i], hairColor: i, hat: 'cap', outfit: 'jacket', color: 3, badge: 'none' }); a.position.set(.1, .34, .35); g.add(a); k.tickers.push(function (t) { a.userData.pose(0, false, t + i * 2.3); }); var hi = 0; k.tickers.push(function () { var P = k.playerPos(), d = Math.hypot(P.x - v.x, P.z - v.z); if (d < 4.2 && !hi) { hi = 1; a.userData.wave(); } else if (d > 8) hi = 0; });
      k.room.glow(g, 0, 2.2, .9, '#ffc070', 3.4, .26); var L = new T.PointLight('#ffc27a', 9, 7, 1.7); L.position.set(0, 2.1, .7); if (!o.LOW && i < 2) g.add(L); });
    /* fingerposts, bins, benches and tram */
    var arms = [[Z.CX - 175, Z.SIGY + Z.PH + Z.SH + 70], [Z.CX + 210, Z.GATEY - 520], [Z.CX - 125, Z.SIGY - 40]]; arms.forEach(function (q) { var v = toV(q[0], q[1]); S('fingerpost', v.x, v.z, .4, 1.15); solid(v.x, v.z, .3, .3); });
    var ob = new T.Mesh(new T.BoxGeometry(17, 3.4, 4.6), new T.MeshBasicMaterial()); ob.position.set(gv.x, 5.7, gv.z); ob.visible = false; ob.updateMatrixWorld(true); sc.add(ob); k.occluders.push(ob);   /* the camera dips under the canopy instead of passing through the name board */
    [-1, 1].forEach(function (s) { var ow = ob.clone(); ow.scale.set(.3, 1.2, .6); ow.position.set(gv.x + s * 6.1, 1.9, gv.z); ow.updateMatrixWorld(true); sc.add(ow); k.occluders.push(ow); });
    Z.LAKES.forEach(function (l) { var v = toV(l.x, l.y), a = U(l.rx), c = U(l.ry), w = new T.Mesh(new T.CircleGeometry(1, 48), o.water('#1f6a78', '#8ed4d2', .92)); w.rotation.x = -PI / 2; w.scale.set(a, c, 1); w.position.set(v.x, .06, v.z); sc.add(w); for (var i = 0; i < 40; i++) { var t = i / 40 * 6.28; S('boulder_' + 'aab'[i % 3], v.x + Math.cos(t) * a, v.z + Math.sin(t) * c, R() * 6, .7 + R() * .6, -.15); if (i % 4 === 0) S('reeds', v.x + Math.cos(t) * a * .92, v.z + Math.sin(t) * c * .9, R() * 6, 1.3, -.1, o.GREEN); } });
    k.bake(G);
    var tram = new T.Group(); tram.add(K.get('tram')); k.bake(tram); sc.add(tram); var ty = Z.SIGY - Z.AV + 34, tv = toV(Z.CX, ty), x0 = toV(Z.AV + 260, 0).x, x1 = toV(Z.WORLD.w - Z.AV - 260, 0).x, tx = tv.x - 12, vx = 0, dir = 1; tram.position.set(tx, .04, tv.z);
    k.tickers.push(function (t, dt) { if (RM) return; var P = k.playerPos(), ahead = (P.x - tx) * dir, wait = Math.abs(P.z - tv.z) < 1.5 && ahead > -5 && ahead < 8, end = dir > 0 ? x1 - tx : tx - x0, want = wait ? 0 : Math.min(2.6, Math.max(.05, end * .5)); vx += (want - vx) * Math.min(1, dt * (want < vx ? 3 : .7)); tx += dir * vx * dt; if (end < .3) { dir *= -1; vx = 0; tram.rotation.y += PI; } tram.position.x = tx; tram.rotation.z = Math.sin(t * 7) * .004 * vx; });
  }
})();
