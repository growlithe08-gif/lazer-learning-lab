/* T15a: Creature Assembler. Chunky matte-clay, low-poly 3D animals built from parts (torso, head, snout, jaw, ears, horns,
   limbs, claws, tails, wings, fins) in three.js (vendor/three-0.128.0). One body plan per Field Guide archetype, tuned by name
   (trunk, antlers, long neck, stripes, spots...). Two outputs:
     LLL_C3D.viewer(host, {r, pal, label})  interactive plinth: drag to turn, tap to hop; idle breathing, blinks, tail follow-through
     LLL_C3D.sprite(r, pal)                 cached still renders (two stride poses) that replace the flat 2D sprite where WebGL exists
   Lighting follows DESIGN.md: warm key from the upper left, cool sky fill, rim light, soft penumbra shadow on a plinth.
   No WebGL (or the script fails to load): nothing changes, the 2D sprites stay. Reduced motion: one still pose, no idle loop. */
(function () {
  'use strict';
  if (window.LLL_C3D) return;
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SRC = 'vendor/three-0.128.0/three.min.js', T = null, waiters = [], loading = false, HAS = null;
  function webgl() { if (HAS !== null) return HAS; try { var c = document.createElement('canvas'); HAS = !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { HAS = false; } return HAS; }
  function load(cb) {
    if (!webgl()) return; if (T) return cb(T); if (window.THREE && window.THREE.WebGLRenderer) { T = window.THREE; return cb(T); }
    waiters.push(cb); if (loading) return; loading = true;
    var s = document.createElement('script'); s.src = SRC; s.async = true;
    s.onload = function () { T = window.THREE || null; if (!T) { HAS = false; waiters.length = 0; return; } waiters.splice(0).forEach(function (f) { try { f(T); } catch (e) { if (window.console) console.warn('creature3d', e); } }); };
    s.onerror = function () { HAS = false; waiters.length = 0; }; document.head.appendChild(s);
  }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ---------- materials and primitives (low-poly, flat shaded, roughness .78) ---------- */
  /* R2: MATF is set while assemble() builds a body for the walkable rooms (their own three.js, rounder parts) */
  var MAT = {}, MATF = null;
  function mat(col, o) {
    o = o || {}; if (MATF) return MATF(col, o); var k = col + '|' + (o.r || .78) + '|' + (o.m || 0) + '|' + (o.e || ''); if (MAT[k]) return MAT[k];
    var m = new T.MeshStandardMaterial({ color: lin(col), roughness: o.r || .78, metalness: o.m || 0, flatShading: true });
    if (o.e) { m.emissive = lin(o.e); m.emissiveIntensity = o.ei || .35; }
    return (MAT[k] = m);
  }
  function lin(c) { return new T.Color(c).convertSRGBToLinear(); }
  function mesh(g, m) { var x = new T.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; }
  function blob(rx, ry, rz, m, det) { if (MATF) { var big = Math.max(rx, ry, rz); det = big > .2 ? 4 : big > .07 ? 3 : 2; } var x = mesh(new T.IcosahedronGeometry(1, det == null ? 1 : det), m); x.scale.set(rx, ry, rz); return x; }
  /* limb hanging from its pivot (top at 0, bottom at -len) */
  function limb(len, r1, r2, m, seg) { var g = new T.CylinderGeometry(r1, r2, len, MATF ? 12 : seg || 6, 1); g.translate(0, -len / 2, 0); return mesh(g, m); }
  function cone(r, h, m, seg) { var g = new T.ConeGeometry(r, h, MATF ? 10 : seg || 5); g.translate(0, h / 2, 0); return mesh(g, m); }
  function grp() { return new T.Group(); }
  function at(o, x, y, z) { o.position.set(x || 0, y || 0, z || 0); return o; }

  /* ---------- palette ---------- */
  function colours(pal) {
    pal = pal || {}; var c = function (v, d) { try { return '#' + new T.Color(v || d).getHexString(); } catch (e) { return d; } };
    return { base: c(pal.base, '#8a7a60'), dark: c(pal.dark, '#3a3026'), light: c(pal.light, '#d8cdb4'), pat: pal.pat || '' };
  }

  /* ---------- shared parts ---------- */
  var BONE = false;
  function eyes(head, x, y, z, r, big) {
    var out = []; if (BONE) { [-1, 1].forEach(function (s) { var g = grp(); at(g, x, y, z * s); g.add(blob(r * 1.1, r * 1.1, r * .6, mat('#2a2018', { r: .95 }), 1)); g.userData.socket = 1; head.add(g); out.push(g); }); return out; }
    [-1, 1].forEach(function (s) {
      var e = grp(); at(e, x, y, z * s);
      var w = blob(r, r, r * .7, mat('#f4f1ea', { r: .5 }), 1); e.add(w);
      var p = blob(r * .62, r * .62, r * .5, mat('#14141c', { r: .35 }), 1); at(p, r * .45, 0, 0); e.add(p);
      var hi = blob(r * .2, r * .2, r * .2, mat('#ffffff', { r: .2, e: '#ffffff', ei: .6 }), 0); at(hi, r * .7, r * .3, -r * .15 * s); e.add(hi);
      if (big) e.scale.multiplyScalar(1.25);
      head.add(e); out.push(e);
    }); return out;
  }
  function tailChain(parent, n, len, r0, m, dir) {
    var segs = [], p = parent, seg = len / n;
    for (var i = 0; i < n; i++) {
      var g = grp(); if (i) at(g, -seg, 0, 0); p.add(g);
      var r = r0 * (1 - i / (n + .6)); var piece = mesh(new T.CylinderGeometry(r * .82, r, seg * 1.08, MATF ? 10 : 6), m); piece.rotation.z = Math.PI / 2; at(piece, -seg / 2, 0, 0); g.add(piece);
      if (i === 0 && dir) g.rotation.z = dir; segs.push(g); p = g;
    } return segs;
  }
  function patternOn(torso, rx, ry, rz, C, kind, seed) {
    if (!kind) return; var dm = mat(C.dark), R = seed;
    function rnd() { R = (R * 16807) % 2147483647; return R / 2147483647; }
    if (kind === 'stripes' && MATF) { for (var q = -4; q <= 4; q++) { var qx = q * rx * .2, f = Math.max(Math.sqrt(1 - q * q * .04), .97 * Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(q) * .2 - .5) / .52, 2)))) * 1.012, sb = blob(rx * .045, ry * f, rz * f, dm, 1); at(sb, qx, 0, 0); sb.rotation.z = q * .05; torso.add(sb); } }
    else if (kind === 'stripes') { for (var i = -3; i <= 3; i++) { var b = blob(rx * .07, ry * 1.02, rz * 1.02, dm, 1); at(b, i * rx * .26, 0, 0); b.rotation.z = .25; torso.add(b); } }
    else if ((kind === 'spots' || kind === 'rosettes') && MATF) {   /* flat patches laid on the coat, not beads: evenly spread by a golden-angle spiral, following the chest and rump */
      for (var gi = 0, gn = kind === 'rosettes' ? 64 : 46; gi < gn; gi++) { var gy = 1 - (gi + .5) / gn * 1.45, gr = Math.sqrt(Math.max(0, 1 - gy * gy)), ga = gi * 2.39996 + seed % 7, nx = Math.cos(ga) * gr, nz = Math.sin(ga) * gr, px = nx * rx * .96;
        var pf = Math.max(Math.sqrt(Math.max(.02, 1 - nx * nx * .92)), .97 * Math.sqrt(Math.max(0, 1 - Math.pow((Math.abs(nx) * .96 - .5) / .52, 2)))), ln = Math.hypot(gy, nz) || 1, cy = gy / ln, cz = nz / ln, pz = (.8 + rnd() * .5) * ry * (kind === 'rosettes' ? .1 : .145);
        var pt = blob(pz * 1.1, pz * .22, pz, dm, 1); at(pt, px, cy * ry * pf * .995, cz * rz * pf * .995); pt.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(nx * .25, cy, cz).normalize()); torso.add(pt); } }
    else if (kind === 'spots' || kind === 'rosettes') { for (var k = 0; k < 16; k++) { var th = rnd() * Math.PI * 2, ph = (rnd() * .9 + .05) * Math.PI, d = new T.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); if (d.y < -.4) continue; var s = blob(rx * .065, ry * .09, rz * .09, dm, 0); at(s, d.x * rx * .97, d.y * ry * .97, d.z * rz * .97); torso.add(s); } }
  }

  /* fossil cast: a spine ridge and rib hoops over a slimmer body */
  function ribs(torso, rx, ry, rz, m) {
    if (!BONE) return; torso.children.forEach(function (c) { if (c.isMesh) c.scale.multiplyScalar(.72); });
    var n = 7; for (var i = 0; i < n; i++) { var f = i / (n - 1), x = -rx * .6 + f * rx * 1.15, k = Math.sin(.25 + f * 2.6) * .25 + .75;
      var rib = mesh(new T.TorusGeometry(1, .09, 4, 12, Math.PI * 1.25), m); rib.scale.set(rz * k * 1.02, ry * k * 1.02, ry * k); rib.rotation.set(0, Math.PI / 2, -Math.PI / 8); at(rib, x, 0, 0); torso.add(rib); }
    for (var j = 0; j < 9; j++) { var v = blob(rx * .05, ry * .12, rz * .08, m, 0); at(v, -rx * .9 + j * rx * .22, ry * .98, 0); torso.add(v); }
  }
  /* ---------- body plans ---------- */
  /* every builder returns { root, torso, head, jaw, eyes[], tail[], legs[], wings[], fins[], ears[], float } with feet on y = 0, facing +x */
  function quad(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark), lm = mat(C.light);
    var L = o.L || 1.4, H = o.H || .9, R = o.R || .42, legR = o.legR || R * .28;
    var torso = grp(); at(torso, 0, H, 0); A.root.add(torso); A.torso = torso;
    var body = blob(L / 2, R, R * .86, bm, 1); torso.add(body);
    var belly = blob(L * .4, R * .6, R * .7, lm, 1); at(belly, .02, -R * .38, 0); torso.add(belly);
    if (MATF && !BONE) { torso.add(at(blob(L * .26, R * .97, R * .85, bm), L * .25, 0, 0)); torso.add(at(blob(L * .26, R * .97, R * .86, bm), -L * .25, 0, 0)); }   /* chest and rump round the barrel */
    if (o.hump) { var hu = blob(L * .18, R * .55, R * .5, bm); at(hu, L * .12, R * .7, 0); torso.add(hu); }
    patternOn(torso, L / 2, R, R * .86, C, C.pat, o.seed || 7); ribs(torso, L / 2, R, R * .86, bm);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) {
      var hip = grp(); at(hip, q[0] * L * .32, -R * .35, q[1] * R * .5); torso.add(hip);
      var len = H - R * .35, up = limb(len * .55, legR * (MATF ? 1.45 : 1.25), legR, bm); hip.add(up); if (MATF) hip.add(at(blob(legR * (q[0] < 0 ? 2.3 : 1.9), len * .34, legR * 1.55, bm), q[0] < 0 ? legR * .3 : 0, -len * .08, -q[1] * legR * .2));   /* shoulder and haunch */
      var knee = grp(); at(knee, 0, -len * .55, 0); hip.add(knee); if (MATF) knee.add(blob(legR * 1.02, legR * 1.05, legR, bm));
      knee.add(limb(len * .45, legR, legR * .85, o.sock ? dm : bm));
      var foot = blob(legR * 1.35, legR * .55, legR * 1.1, dm, 0); at(foot, legR * .35, -len * .45, 0); knee.add(foot);
      if (o.claws) for (var k = -1; k <= 1; k++) { var cl = cone(legR * .22, legR * .6, mat('#efe7d6', { r: .55 })); cl.rotation.z = -Math.PI / 2; at(cl, legR * 1.35, -len * .45 - legR * .2, k * legR * .45); knee.add(cl); }
      hip.userData.knee = knee; A.legs.push(hip);
    });
    var neck = grp(); at(neck, L * .42, R * .25, 0); neck.rotation.z = o.neckUp == null ? .7 : o.neckUp; torso.add(neck);
    var nl = o.neck || R * .9; var nk = limb(nl, o.neckR ? o.neckR[0] : R * .42, o.neckR ? o.neckR[1] : R * .55, bm); nk.rotation.z = Math.PI / 2; neck.add(nk);
    var head = grp(); at(head, nl, 0, 0); head.rotation.z = -(o.neckUp == null ? .7 : o.neckUp) + (o.headTilt || 0); neck.add(head); A.head = head; A.neck = neck;
    var hr = o.headR || R * .62; head.add(blob(hr * 1.05, hr * .9, hr * .85, bm));
    var sn = o.snout == null ? hr * .9 : o.snout;
    if (sn > 0) { var snout = blob(sn * .7, hr * .48, hr * .5, o.snoutLight ? lm : bm); at(snout, hr * .6 + sn * .35, -hr * .25, 0); head.add(snout); var nose = blob(hr * .2, hr * .16, hr * .22, mat('#1a1418', { r: .4 }), 0); at(nose, hr * .6 + sn * .95, -hr * .12, 0); head.add(nose); }
    var jaw = grp(); at(jaw, hr * .2, -hr * .5, 0); head.add(jaw); A.jaw = jaw;
    jaw.add(at(blob(Math.max(sn, hr * .5) * .65, hr * .2, hr * .38, o.snoutLight ? lm : bm), hr * .35 + sn * .3, -hr * .05, 0));
    if (o.teeth) for (var t = 0; t < 4; t++) { var th = cone(hr * .07, hr * .22, mat('#f2ecdd', { r: .5 })); th.rotation.z = Math.PI; at(th, hr * .5 + t * sn * .22, -hr * .02, hr * .22 * (t % 2 ? 1 : -1)); head.add(th); }
    A.eyes = eyes(head, hr * .55, hr * .22, hr * .52, hr * .2, o.bigEyes);
    if (o.ear) [-1, 1].forEach(function (s) {
      var e = grp(); at(e, -hr * .2, hr * .7, s * hr * .55); e.rotation.x = s * .3; head.add(e); A.ears.push(e);
      if (o.ear === 'round') e.add(at(blob(hr * .3, hr * .3, hr * .12, bm), 0, hr * .15, 0));
      else if (o.ear === 'flap') { var f = blob(hr * .9, hr * 1.1, hr * .1, bm); at(f, -hr * .2, -hr * .6, s * hr * .3); e.add(f); }
      else { var ce = cone(hr * .28, hr * (o.ear === 'tall' ? 1.1 : .6), bm, 4); e.add(ce); var inner = cone(hr * .14, hr * (o.ear === 'tall' ? .8 : .4), mat('#e8b8a8'), 4); at(inner, hr * .05, hr * .05, 0); e.add(inner); }
    });
    if (o.horns) [-1, 1].forEach(function (s) { var h = cone(hr * .16, hr * (o.horns === 'long' ? 1.6 : .8), mat('#e9e0cc', { r: .6 }), 5); at(h, -hr * .05, hr * .7, s * hr * .35); h.rotation.z = o.horns === 'long' ? .6 : .2; h.rotation.x = s * .35; head.add(h); });
    if (o.antlers) [-1, 1].forEach(function (s) { var a = grp(); at(a, -hr * .1, hr * .75, s * hr * .3); a.rotation.x = s * .45; head.add(a); var bm2 = mat('#a07a4a'); a.add(cone(hr * .09, hr * 1.4, bm2, 4)); [.5, .9, 1.2].forEach(function (y, i) { var tine = cone(hr * .06, hr * .5, bm2, 4); at(tine, 0, hr * y, 0); tine.rotation.z = i % 2 ? .9 : -.7; a.add(tine); }); });
    if (o.rhino) { var rh = cone(hr * .3, hr * 1.1, mat('#d9cfb8'), 5); at(rh, hr * .6 + sn * .7, hr * .1, 0); rh.rotation.z = -.35; head.add(rh); }
    if (o.trunk) { var tr = tailChain(at(grp(), hr * .6 + sn * .2, -hr * .2, 0), 6, hr * 1.9, hr * .34, bm); head.add(tr[0].parent); tr[0].parent.rotation.z = 1.88; A.trunk = tr;
      [-1, 1].forEach(function (s) { var tk = cone(hr * .1, hr * .9, mat('#f4eedd', { r: .5 })); at(tk, hr * .5, -hr * .55, s * hr * .3); tk.rotation.z = -1.9; head.add(tk); }); }
    if (o.mane) { var mn = blob(hr * 1.2, hr * 1.15, hr * 1.05, mat(o.mane)); at(mn, -hr * .35, 0, 0); head.add(mn); }
    if (o.tail !== 0) { var tb = grp(); at(tb, -L * .48, R * .2, 0); torso.add(tb); A.tail = tailChain(tb, o.tailN || 5, o.tail || L * .55, o.tailR || R * .14, bm, o.tailDir == null ? -.6 : o.tailDir);
      if (o.tuft) { var last = A.tail[A.tail.length - 1]; last.add(at(blob(R * .16, R * .2, R * .16, dm, 0), -(o.tail || L * .55) / (o.tailN || 5), 0, 0)); } }
    if (o.spikes) for (var sp = 0; sp < 6; sp++) { var spk = cone(R * .14, R * .45, mat(o.spikes), 4); at(spk, -L * .35 + sp * L * .14, R * .88, 0); torso.add(spk); }
    return A;
  }
  /* kangaroos and wallabies: upright on long hind feet, small arms, a heavy tail that props the body; they hop */
  function hopper(C, o) {
    var A = quad(C, { L: .95, H: .78, R: .32, legR: .085, neck: .22, neckUp: .5, headR: .19, snout: .2, ear: 'tall', claws: true, tail: 1.15, tailN: 6, tailR: .13, tailDir: .25, seed: o.seed }), tl = .75;
    A.torso.rotation.z = tl; A.legs.forEach(function (l) { if (l.position.x > 0) { l.scale.set(.62, .55, .62); l.rotation.z = -.35; } else { l.rotation.z = -tl; l.scale.set(1.25, 1, 1.15); l.userData.knee.children.forEach(function (c) { if (c.position.y < -.1) { c.scale.x *= 2.1; c.position.x += .1; } }); } });
    A.neck.rotation.z = .25; A.head.rotation.z = -.95; A.tail[0].rotation.z = -.55; A.kind = 'hopper'; return A;
  }
  function theropod(C, o) {
    var A = { kind: 'theropod', root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark), lm = mat(C.light);
    var torso = grp(); at(torso, 0, 1.05, 0); torso.rotation.z = .18; A.root.add(torso); A.torso = torso;
    torso.add(blob(.62, .46, .42, bm)); torso.add(at(blob(.48, .3, .34, lm), .1, -.2, 0));
    patternOn(torso, .62, .46, .42, C, C.pat, o.seed || 3); ribs(torso, .62, .46, .42, bm);
    [-1, 1].forEach(function (s) {
      var hip = grp(); at(hip, -.1, -.15, s * .3); torso.add(hip);
      var th = blob(.22, .36, .17, bm); at(th, 0, -.22, 0); hip.add(th);
      var knee = grp(); at(knee, .05, -.5, 0); hip.add(knee); knee.add(limb(.42, .12, .09, bm));
      var ft = blob(.2, .07, .13, dm, 0); at(ft, .12, -.42, 0); knee.add(ft);
      for (var k = -1; k <= 1; k++) { var cl = cone(.04, .13, mat('#f0e8d8', { r: .5 })); cl.rotation.z = -Math.PI / 2; at(cl, .3, -.44, k * .07); knee.add(cl); }
      hip.userData.knee = knee; A.legs.push(hip);
      var arm = grp(); at(arm, .45, -.08, s * .3); torso.add(arm); var ua = limb(.22, .06, .045, bm); ua.rotation.z = .9; arm.add(ua);
      for (var c2 = 0; c2 < 2; c2++) { var ac = cone(.025, .08, mat('#f0e8d8')); ac.rotation.z = -2.2; at(ac, .2, -.14, (c2 - .5) * .05); arm.add(ac); }
    });
    var neck = grp(); at(neck, .52, .18, 0); torso.add(neck); A.neck = neck;
    var head = grp(); at(head, .22, .12, 0); head.rotation.z = -.18; neck.add(head); A.head = head;
    var hs = o.headScale || 1; head.scale.setScalar(hs);
    head.add(blob(.34, .24, .22, bm)); head.add(at(blob(.3, .14, .19, bm), .28, -.04, 0));
    if (o.horns) [-1, 1].forEach(function (s) { var h = cone(.07, .32, mat(o.hornCol || '#e9785a'), 5); at(h, -.05, .18, s * .14); h.rotation.z = .8; h.rotation.x = s * .3; head.add(h); });
    var jaw = grp(); at(jaw, .02, -.12, 0); head.add(jaw); A.jaw = jaw; jaw.add(at(blob(.36, .08, .17, lm), .2, -.03, 0));
    for (var t = 0; t < 6; t++) { var tooth = cone(.022, .07, mat('#f6f1e4', { r: .45 })); tooth.rotation.z = Math.PI; at(tooth, .1 + t * .08, -.13, (t % 2 ? .13 : -.13)); head.add(tooth); }
    A.eyes = eyes(head, .14, .1, .17, .06);
    var brow = blob(.1, .04, .2, dm, 0); at(brow, .16, .17, 0); head.add(brow);
    var tb = grp(); at(tb, -.58, .05, 0); torso.add(tb); A.tail = tailChain(tb, 6, 1.3, .3, bm, .12);
    if (o.plates) for (var p = 0; p < 6; p++) { var pl = cone(.09, .24, mat(o.plates), 4); at(pl, -.45 + p * .17, .42, 0); torso.add(pl); }
    return A;
  }
  function bird(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark), lm = mat(C.light);
    var H = o.H || .6, upright = o.upright;
    var torso = grp(); at(torso, 0, H + .3, 0); torso.rotation.z = upright ? 1.45 : .3; A.root.add(torso); A.torso = torso;
    torso.add(blob(.42, .3, .3, bm)); var bel = blob(.34, .22, .24, lm); at(bel, .05, -.12, 0); torso.add(bel);
    [-1, 1].forEach(function (s) {
      var w = grp(); at(w, .08, .08, s * .27); torso.add(w); var wb = blob(.36, .08, .18, o.wingCol ? mat(o.wingCol) : dm); at(wb, -.2, 0, s * .06); wb.rotation.x = s * .25; w.add(wb); A.wings.push(w);
      var leg = grp(); at(leg, -.02, -.25, s * .1); leg.rotation.z = -torso.rotation.z; torso.add(leg); leg.add(limb(H * .95, .035, .03, mat(o.legCol || '#e0a040')));
      var ft = blob(.1, .025, .07, mat(o.legCol || '#e0a040'), 0); at(ft, .06, -H * .95, 0); leg.add(ft); A.legs.push(leg);
    });
    var neck = grp(); at(neck, .36, .12, 0); neck.rotation.z = (o.neckUp || .9) - torso.rotation.z; torso.add(neck); A.neck = neck;
    if (o.neck) { var nk = limb(o.neck, .07, .1, bm); nk.rotation.z = Math.PI / 2; neck.add(nk); }
    var head = grp(); at(head, (o.neck || .1), 0, 0); head.rotation.z = -(o.neckUp || .9); neck.add(head); A.head = head;
    head.add(blob(.2, .18, .17, o.headCol ? mat(o.headCol) : bm));
    var bk = cone(.07, o.beak || .22, mat(o.beakCol || '#f0b040', { r: .5 }), 5); bk.rotation.z = -Math.PI / 2 + (o.hook ? .35 : 0); at(bk, .16, -.03, 0); head.add(bk);
    var jaw = grp(); at(jaw, .14, -.06, 0); head.add(jaw); A.jaw = jaw;
    A.eyes = eyes(head, .08, .05, .13, .05);
    var tb = grp(); at(tb, -.4, 0, 0); torso.add(tb); var fan = blob(.28, .05, .16, dm, 0); at(fan, -.18, 0, 0); tb.add(fan); A.tail = [tb];
    if (o.crest) { var cr = cone(.06, .2, mat(o.crest), 4); at(cr, -.05, .16, 0); cr.rotation.z = .5; head.add(cr); }
    return A;
  }
  function fish(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [], float: o.float == null ? .55 : o.float }, bm = mat(C.base), dm = mat(C.dark), lm = mat(C.light);
    var L = o.L || 1.2, R = o.R || .3;
    var torso = grp(); at(torso, 0, A.float, 0); A.root.add(torso); A.torso = torso;
    torso.add(blob(L / 2, R, R * (o.flat || .7), bm)); var bel = blob(L * .42, R * .55, R * .6, lm); at(bel, .05, -R * .45, 0); torso.add(bel);
    patternOn(torso, L / 2, R, R * .7, C, C.pat, o.seed || 5);
    var head = grp(); at(head, L * .38, 0, 0); torso.add(head); A.head = head; A.eyes = eyes(head, R * .2, R * .25, R * .5, R * .18);
    var jaw = grp(); at(jaw, R * .3, -R * .35, 0); head.add(jaw); A.jaw = jaw;
    if (o.teeth) for (var t = 0; t < 5; t++) { var th = cone(R * .05, R * .14, mat('#f4f0e4')); th.rotation.z = Math.PI; at(th, R * .1 + t * R * .1, -R * .3, (t % 2 ? .4 : -.4) * R); head.add(th); }
    var dor = cone(R * .35, R * (o.dorsal || 1), dm, 4); at(dor, 0, R * .85, 0); dor.rotation.z = .35; dor.scale.z = .35; torso.add(dor);
    [-1, 1].forEach(function (s) { var f = grp(); at(f, L * .18, -R * .35, s * R * .6); torso.add(f); var fb = blob(R * .55, R * .08, R * .3, dm, 0); at(fb, -R * .2, 0, s * R * .2); f.add(fb); f.rotation.x = s * .4; A.fins.push(f); });
    var tb = grp(); at(tb, -L * .46, 0, 0); torso.add(tb); A.tail = tailChain(tb, 3, L * .32, R * .4, bm, 0);
    var last = A.tail[A.tail.length - 1], fl = blob(R * .25, R * .85, R * .12, dm, 0); at(fl, -L * .14, 0, 0); if (o.fluke) { fl.scale.set(R * .25, R * .12, R * .9); } last.add(fl);
    return A;
  }
  function snake(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); at(torso, 0, .14, 0); A.root.add(torso); A.torso = torso; var segs = [], n = MATF ? 30 : 18, st = 1.53 / n;
    for (var i = 0; i < n; i++) { var s = blob(.13 * (1 - i / (n * 1.5)), .12 * (1 - i / (n * 1.7)), .13 * (1 - i / (n * 1.5)), i % 3 === 0 && C.pat ? dm : bm, 1); var sg = grp(); at(sg, .5 - i * st, 0, Math.sin(i * .55) * .3); sg.add(s); torso.add(sg); segs.push(sg); }
    var neckS = blob(.11, .2, .11, bm, 1); at(neckS, .6, .14, 0); neckS.rotation.z = -.5; torso.add(neckS); var head = grp(); at(head, .72, .32, 0); torso.add(head); A.head = head; head.add(blob(.17, .1, .13, bm)); A.eyes = eyes(head, .08, .06, .1, .04);
    var jaw = grp(); at(jaw, .05, -.06, 0); head.add(jaw); A.jaw = jaw; var tg = cone(.015, .16, mat('#d04060')); tg.rotation.z = -Math.PI / 2; at(tg, .18, -.02, 0); jaw.add(tg);
    A.coils = segs; return A;
  }
  function frog(C, o) {
    var A = quad(C, { L: .8, H: .34, R: .34, legR: .1, neck: .05, neckUp: .2, headR: .3, snout: .05, ear: 0, tail: 0, bigEyes: true });
    A.legs.forEach(function (l, i) { if (l.position.x < 0) { l.scale.set(1.4, .7, 1.3); } });
    A.eyes.forEach(function (e) { e.position.y += .1; e.scale.multiplyScalar(1.3); }); return A;
  }
  function bug(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); at(torso, 0, .3, 0); A.root.add(torso); A.torso = torso;
    torso.add(at(blob(.36, .2, .24, bm), -.25, .02, 0)); torso.add(blob(.16, .14, .15, dm));
    var head = grp(); at(head, .25, .02, 0); torso.add(head); A.head = head; head.add(blob(.13, .12, .13, dm)); A.eyes = eyes(head, .06, .05, .07, .04);
    [-1, 1].forEach(function (s) { var an = limb(.3, .012, .01, dm, 4); an.rotation.z = -2.2; an.rotation.x = s * .4; at(an, .05, .08, s * .04); head.add(an); });
    for (var i = 0; i < 3; i++) [-1, 1].forEach(function (s) { var l = grp(); at(l, -.08 + i * .1, -.05, s * .12); l.rotation.x = s * 1.0; torso.add(l); l.add(limb(.3, .02, .015, dm, 4)); A.legs.push(l); });
    if (o.wings) [-1, 1].forEach(function (s) { var w = grp(); at(w, 0, .12, s * .05); torso.add(w); var wb = blob(.32, .02, .2, mat(o.wings, { r: .4 }), 0); at(wb, -.15, .02, s * .2); w.add(wb); A.wings.push(w); });
    var jaw = grp(); head.add(jaw); A.jaw = jaw; return A;
  }
  function octo(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [], float: .25 }, bm = mat(C.base), lm = mat(C.light);
    var torso = grp(); at(torso, 0, .7, 0); A.root.add(torso); A.torso = torso;
    torso.add(at(blob(.3, .36, .3, bm), -.05, .2, 0)); var head = grp(); at(head, .2, -.05, 0); torso.add(head); A.head = head; A.eyes = eyes(head, .12, .02, .18, .07);
    for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, b = grp(); at(b, Math.cos(a) * .22, -.22, Math.sin(a) * .22); b.rotation.y = -a + Math.PI; torso.add(b); var ch = tailChain(b, 4, .85, .08, bm, .95); ch.forEach(function (c2, j) { if (j) c2.rotation.z = -.32; }); A.tail.push(ch[0]); A.legs.push(b); }
    var jaw = grp(); head.add(jaw); A.jaw = jaw; return A;
  }
  function turtle(C, o) {
    var A = quad(C, { L: .9, H: .32, R: .3, legR: .09, neck: .25, neckUp: .25, headR: .17, snout: .04, tail: .15, tailN: 2 });
    var shell = blob(.6, .38, .5, mat(o.shell || C.dark), 1); at(shell, -.02, .12, 0); A.torso.add(shell);
    var rim = mesh(new T.TorusGeometry(.5, .05, 4, 12), mat(C.light)); rim.rotation.x = Math.PI / 2; rim.scale.set(1.2, 1, 1); at(rim, -.02, -.05, 0); A.torso.add(rim);
    A.legs.forEach(function (l) { l.scale.set(1.3, .8, 1.3); }); return A;
  }
  function seal(C, o) {
    var A = fish(C, { L: 1.3, R: .32, float: .32, dorsal: .01, flat: .85 }); A.float = 0;
    A.head.add(at(blob(.18, .16, .17, mat(C.base)), .1, .12, 0)); A.eyes.forEach(function (e) { e.position.y += .1; });
    var wh = blob(.05, .01, .2, mat('#f0eadc'), 0); at(wh, .26, .06, 0); A.head.add(wh); return A;
  }
  function bat(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [], float: .5 }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); at(torso, 0, .55, 0); A.root.add(torso); A.torso = torso; torso.add(blob(.18, .24, .17, bm));
    var head = grp(); at(head, .05, .28, 0); torso.add(head); A.head = head; head.add(blob(.15, .13, .14, bm)); A.eyes = eyes(head, .1, .03, .08, .035);
    [-1, 1].forEach(function (s) { var e = cone(.06, .18, bm, 4); at(e, -.02, .1, s * .08); e.rotation.x = s * .3; head.add(e); A.ears.push(e);
      var w = grp(); at(w, 0, .1, s * .14); torso.add(w); var wb = blob(.25, .03, .42, dm, 0); at(wb, -.05, 0, s * .38); w.add(wb); A.wings.push(w); });
    var jaw = grp(); head.add(jaw); A.jaw = jaw; return A;
  }
  function primate(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), lm = mat(C.light), dm = mat(C.dark);
    var big = o.big, sc = big ? 1.25 : 1;
    var lean = big ? -.55 : -.2; var torso = grp(); at(torso, 0, .62 * sc, 0); torso.rotation.z = lean; A.root.add(torso); A.torso = torso;
    torso.add(blob(.3 * sc, .4 * sc, .26 * sc, bm)); torso.add(at(blob(.2 * sc, .28 * sc, .2 * sc, lm), .08, -.05, 0));
    [-1, 1].forEach(function (s) {
      var hip = grp(); at(hip, -.05, -.3 * sc, s * .14 * sc); hip.rotation.z = -lean; torso.add(hip); hip.add(limb(.36 * sc, .09 * sc, .07 * sc, bm)); var ft = blob(.1 * sc, .04, .07, dm, 0); at(ft, .06, -.36 * sc, 0); hip.add(ft); A.legs.push(hip);
      var sh = grp(); at(sh, .1, .25 * sc, s * .27 * sc); sh.rotation.z = -lean * .8 + .1; torso.add(sh); sh.add(limb((big ? .62 : .48) * sc, .07 * sc, .055 * sc, bm)); A.wings.push(sh);
    });
    var head = grp(); at(head, .12, .5 * sc, 0); head.rotation.z = -lean * .7; torso.add(head); A.head = head; A.neck = head;
    head.add(blob(.2 * sc, .2 * sc, .19 * sc, bm)); var face = blob(.13 * sc, .14 * sc, .15 * sc, mat(o.face || '#d8b49a')); at(face, .1 * sc, -.02, 0); head.add(face);
    A.eyes = eyes(head, .16 * sc, .04 * sc, .07 * sc, .035 * sc);
    [-1, 1].forEach(function (s) { var e = blob(.05 * sc, .07 * sc, .03, mat(o.face || '#d8b49a'), 0); at(e, 0, .02, s * .2 * sc); head.add(e); A.ears.push(e); });
    var jaw = grp(); at(jaw, .14 * sc, -.1 * sc, 0); head.add(jaw); A.jaw = jaw; jaw.add(blob(.06 * sc, .03, .07 * sc, face.material, 0));
    if (o.tail) { var tb = grp(); at(tb, -.25, -.25 * sc, 0); torso.add(tb); A.tail = tailChain(tb, 6, .8, .045, bm, -1.4); }
    return A;
  }
  function croc(C, o) {
    var A = quad(C, { L: 1.3, H: .3, R: .22, legR: .07, neck: .1, neckUp: .05, headR: .2, snout: o.lizard ? .15 : .55, teeth: !o.lizard, tail: o.lizard ? 1 : 1.1, tailN: 6, tailR: .17, tailDir: .05, claws: true, spikes: o.lizard ? 0 : C.dark, seed: 9 });
    A.legs.forEach(function (l) { l.rotation.x = (l.position.z > 0 ? 1 : -1) * .7; }); A.kind = o.lizard ? 'lizard' : 'croc'; return A;
  }

  /* ---------- archetype + name -> body plan ---------- */
  function plan(r, C) {
    var a = (r && r[4]) || 'small', nm = String((r && r[1]) || ''), seed = hash(r && r[0]);
    var has = function (re) { return re.test(nm); };
    if (a === 'dino') {
      if (has(/brachio|diplodoc|apatos|brontos|argentino|titanos|sauropod|mamenchi/i)) return quad(C, { L: 1.6, H: .95, R: .5, legR: .14, neck: 1.5, neckUp: .95, neckR: [.1, .21], headR: .17, snout: .2, tail: 1.5, tailN: 6, tailR: .17, tailDir: -.15, seed: seed });
      if (has(/tricera|styraco|protocera|centro|cera/i)) return quad(C, { L: 1.3, H: .62, R: .45, legR: .13, neck: .2, neckUp: .2, headR: .32, snout: .25, horns: 'long', rhino: true, tail: .5, tailR: .13, seed: seed });
      if (has(/stego|kentro/i)) { var st = quad(C, { L: 1.4, H: .65, R: .45, legR: .13, neck: .2, neckUp: .1, headR: .16, snout: .12, tail: .8, tailR: .14, spikes: '#d86a4a', seed: seed }); return st; }
      if (has(/ankylo|nodosaur/i)) return quad(C, { L: 1.3, H: .45, R: .45, legR: .12, neck: .1, neckUp: .1, headR: .2, snout: .08, tail: .8, tailR: .12, tuft: true, spikes: C.dark, seed: seed });
      if (has(/ptero|quetzal|pteranodon/i)) return bird(C, { H: .45, neck: .35, beak: .5, crest: C.dark, wingCol: C.dark, legCol: C.dark });
      if (has(/plesio|mosa|ichthyo|elasmo|liopleuro/i)) return fish(C, { L: 1.6, R: .32, teeth: true, dorsal: .3, seed: seed });
      return theropod(C, { horns: has(/carno|allo|cerato/i), plates: has(/spino/i) ? '#d86a4a' : 0, headScale: has(/rex|tyranno|giga|carcharo/i) ? 1.25 : has(/velo|deinon|compso|raptor/i) ? .8 : 1, seed: seed });
    }
    if (a === 'pachy') { if (has(/rhino/i)) return quad(C, { L: 1.5, H: .78, R: .5, legR: .16, neck: .2, neckUp: .1, headR: .34, snout: .3, rhino: true, ear: 'tall', tail: .4, seed: seed });
      if (has(/hippo/i)) return quad(C, { L: 1.5, H: .62, R: .56, legR: .17, neck: .1, neckUp: .05, headR: .42, snout: .35, snoutLight: false, ear: 'round', tail: .25, seed: seed });
      return quad(C, { L: 1.5, H: 1.0, R: .56, legR: .19, neck: .15, neckUp: .25, headR: .42, snout: .05, ear: 'flap', trunk: true, tail: .5, tuft: true, seed: seed }); }
    if (a === 'hoof') {
      if (has(/giraffe|okapi/i)) return quad(C, { L: 1.1, H: 1.25, R: .36, legR: .08, neck: has(/okapi/i) ? .5 : 1.4, neckUp: 1.15, headR: .2, snout: .2, ear: 'tall', horns: has(/giraffe/i) ? 'short' : 0, tail: .5, tuft: true, sock: has(/okapi/i), seed: seed });
      if (has(/camel|dromedar|llama|alpaca|guanaco|vicu/i)) return quad(C, { L: 1.2, H: 1.0, R: .38, legR: .08, neck: .7, neckUp: 1.1, headR: .2, snout: .22, ear: 'tall', hump: has(/camel|dromedar/i), tail: .3, seed: seed });
      return quad(C, { L: 1.2, H: .95, R: .38, legR: .08, neck: .45, neckUp: .95, headR: .22, snout: .25, ear: 'tall', horns: has(/goat|ibex|sheep|antelope|oryx|gazelle|buffalo|bison|cattle|ox\b|yak|kudu|gnu|wildebeest|impala/i) ? (has(/oryx|kudu|ibex|sable/i) ? 'long' : 'short') : 0, antlers: has(/deer|elk|moose|caribou|reindeer|wapiti/i), tail: .25, tuft: has(/zebra|horse|donkey|ass\b|wildebeest|gnu/i), sock: !C.pat, seed: seed });
    }
    if (a === 'cat') return quad(C, { L: 1.25, H: .62, R: .34, legR: .09, neck: .2, neckUp: .45, headR: .27, snout: .14, snoutLight: true, ear: 'round', claws: true, tail: .9, tailN: 6, tailDir: -.3, mane: has(/\blion\b/i) && !has(/sea lion|lioness/i) ? C.dark : 0, seed: seed });
    if (a === 'canid') return quad(C, { L: 1.1, H: .62, R: .3, legR: .08, neck: .25, neckUp: .6, headR: .24, snout: .3, snoutLight: true, ear: 'tall', claws: true, tail: .6, tailR: .09, tailDir: -.4, seed: seed });
    if (a === 'bear') return quad(C, { L: 1.3, H: .72, R: .5, legR: .16, neck: .2, neckUp: .35, headR: .3, snout: .2, snoutLight: true, ear: 'round', claws: true, tail: .08, tailN: 1, seed: seed });
    if (a === 'primate') return primate(C, { big: has(/gorilla|orang|chimp|bonobo/i), tail: !has(/gorilla|orang|chimp|bonobo|gibbon|human/i), face: has(/mandrill|baboon/i) ? '#c86060' : '#d8b49a' });
    if (a === 'croc') return croc(C, {});
    if (a === 'lizard') return croc(C, { lizard: true });
    if (a === 'turtle') return turtle(C, { shell: C.dark });
    if (a === 'snake') return snake(C, {});
    if (a === 'frog') return frog(C, {});
    if (a === 'bug') return bug(C, { wings: has(/butterfly|moth|bee|wasp|fly|dragonfly|beetle/i) ? (has(/butterfly|moth/i) ? C.light : 'rgba(200,220,240,1)') : 0 });
    if (a === 'octo') return octo(C, {});
    if (a === 'bat') return bat(C, {});
    if (a === 'seal') return seal(C, {});
    if (a === 'whale') return fish(C, { L: 1.8, R: .45, dorsal: .25, fluke: true, flat: .8, seed: seed });
    if (a === 'shark') return fish(C, { L: 1.6, R: .3, teeth: true, dorsal: 1.2, seed: seed });
    if (a === 'fish') return fish(C, { L: 1.0, R: .32, flat: .45, dorsal: .6, seed: seed });
    if (a === 'penguin') return bird(C, { H: .12, upright: true, neckUp: .1, beak: .16, beakCol: '#e09030', legCol: '#e09030', wingCol: '#1c1f2a' });
    if (a === 'ratite') return bird(C, { H: .95, neck: .7, neckUp: 1.2, beak: .12, legCol: '#b08a6a' });
    if (a === 'wader') return bird(C, { H: .85, neck: .5, neckUp: 1.0, beak: .42, legCol: has(/flamingo/i) ? '#e88aa0' : '#d8a040' });
    if (a === 'raptor') return bird(C, { H: .45, neck: .05, beak: .16, hook: true, beakCol: '#e8c040', legCol: '#e8c040' });
    if (a === 'bird') return bird(C, { H: .35, neck: .05, beak: .18, crest: has(/cockatoo|crest|hoopoe/i) ? C.light : 0 });
    if (MATF && has(/kangaroo|wallab|wallaroo|quokka|bettong|potoroo/i)) return hopper(C, { seed: seed });
    return quad(C, { L: .8, H: .36, R: .26, legR: .07, neck: .1, neckUp: .4, headR: .22, snout: .14, snoutLight: true, ear: has(/rabbit|hare|bilby/i) ? 'tall' : 'round', claws: true, tail: has(/squirrel|possum|lemur|opossum|rat|mouse/i) ? .55 : .2, tailR: .06, seed: seed });
  }
  function trilobite(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); at(torso, 0, .12, 0); A.root.add(torso); A.torso = torso; var n = o.seg || 10;
    var head = grp(); at(head, .55, 0, 0); torso.add(head); A.head = head; head.add(blob(.28, .1, .42, bm)); A.eyes = eyes(head, .05, .08, .2, .05); A.jaw = grp(); head.add(A.jaw);
    for (var i = 0; i < n; i++) { var f = i / n, w = .4 * (1 - f * .6), sg = blob(.06, .09, w, i % 2 ? dm : bm, 1); at(sg, .3 - i * (.85 / n), 0, 0); torso.add(sg); var ax = blob(.05, .11, .08, bm, 0); at(ax, .3 - i * (.85 / n), .05, 0); torso.add(ax); }
    if (o.spine) [-1, 1].forEach(function (s) { var sp = cone(.03, .5, bm, 4); sp.rotation.z = Math.PI / 2 + .3; sp.rotation.x = s * .5; at(sp, .45, 0, s * .35); torso.add(sp); });
    return A;
  }
  function skull(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); at(torso, 0, .5, 0); A.root.add(torso); A.torso = torso; var head = grp(); torso.add(head); A.head = head;
    head.add(blob(.5, .42, .4, bm)); var face = blob(.3, .3, .34, bm); at(face, .3, -.12, 0); head.add(face);
    if (o.brow) { var br = blob(.12, .08, .38, bm, 0); at(br, .38, .08, 0); head.add(br); }
    if (o.crest) { var cr = blob(.36, .08, .04, bm, 0); at(cr, -.05, .42, 0); head.add(cr); }
    A.eyes = eyes(head, .48, 0, .15, .09); var nose = blob(.05, .09, .07, mat('#2a2018', { r: .95 }), 0); at(nose, .58, -.14, 0); head.add(nose);
    var jaw = grp(); at(jaw, .2, -.36, 0); head.add(jaw); A.jaw = jaw; jaw.add(at(blob(.3, .1, .3, bm), .1, -.04, 0));
    for (var t = 0; t < 6; t++) { var th = blob(.035, .05, .035, mat('#f4ecd8', { r: .6 }), 0); at(th, .5, -.3, (t - 2.5) * .06); head.add(th); }
    return A;
  }
  function plant(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat(C.dark);
    var torso = grp(); A.root.add(torso); A.torso = torso; var st = limb(1.6, .1, .14, bm); st.rotation.z = Math.PI; torso.add(st);
    for (var i = 0; i < 6; i++) { var br = grp(); at(br, 0, .6 + i * .18, 0); br.rotation.y = i * 2.1; torso.add(br); var lf = blob(.32, .05, .1, i % 2 ? dm : bm, 0); at(lf, .3, .08, 0); lf.rotation.z = .4; br.add(lf); }
    A.head = grp(); at(A.head, 0, 1.7, 0); torso.add(A.head); A.head.add(blob(.14, .2, .14, dm)); A.jaw = grp(); A.head.add(A.jaw); A.eyes = [];
    return A;
  }
  function footprint(C, o) {
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [] }, bm = mat(C.base), dm = mat('#2a2018', { r: .95 });
    var torso = grp(); A.root.add(torso); A.torso = torso; var slab = blob(1, .14, .8, bm, 1); at(slab, 0, .14, 0); torso.add(slab);
    [-.5, 0, .5].forEach(function (a) { var toe = blob(.34, .04, .09, dm, 0); toe.rotation.y = a; at(toe, Math.cos(a) * .35, .27, Math.sin(a) * .35); torso.add(toe); });
    var heel = blob(.18, .04, .16, dm, 0); at(heel, -.15, .27, 0); torso.add(heel); A.head = grp(); A.jaw = grp(); A.eyes = []; return A;
  }

  /* ---------- people: the Explorer and the curators as chunky clay figures (same choices as LLLX.drawAvatar) ---------- */
  function figure(av) {
    var X = window.LLLX || {}, SK = X.SKINS || ['#f1c19b'], HC = X.HAIRC || ['#2a1b12'], CO = X.COLORS || [['#45e8d6', '#0f6b66']];
    av = av || {}; var skin = mat(SK[(av.skin || 0) % SK.length]), hair = mat(HC[(av.hairColor || 0) % HC.length]), pc = CO[(av.color || 0) % CO.length];
    var coat = mat(av.outfit === 'labcoat' ? '#eef1f6' : pc[0]), trim = mat(av.outfit === 'labcoat' ? pc[0] : pc[1]), pants = mat('#2a2f45'), shoe = mat('#17171f'), ink = mat('#15151c', { r: .4 });
    var A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [], person: true };
    [-1, 1].forEach(function (s) { var hip = grp(); at(hip, 0, .62, s * .13); A.root.add(hip); hip.add(limb(.56, .1, .085, pants)); var sh = blob(.15, .07, .1, shoe, 0); at(sh, .05, -.58, 0); hip.add(sh); A.legs.push(hip); });
    var torso = grp(); at(torso, 0, .62, 0); A.root.add(torso); A.torso = torso;
    var body = blob(.24, .34, .26, coat); at(body, 0, .3, 0); torso.add(body);
    if (av.outfit === 'labcoat') { var tail2 = blob(.25, .2, .27, coat); at(tail2, -.01, .02, 0); torso.add(tail2); }
    if (av.outfit === 'jacket' || av.outfit === 'labcoat') [-1, 1].forEach(function (s) { var lp = blob(.04, .2, .06, trim, 0); at(lp, .22, .38, s * .07); lp.rotation.x = s * .3; torso.add(lp); });
    if (av.outfit === 'hoodie') { var hood = blob(.2, .12, .24, trim); at(hood, -.12, .6, 0); torso.add(hood); var pk = blob(.05, .1, .16, trim, 0); at(pk, .23, .2, 0); torso.add(pk); }
    if (av.outfit === 'tee') { var hem = blob(.25, .05, .27, trim, 0); at(hem, 0, .02, 0); torso.add(hem); }
    var belt = blob(.245, .035, .265, trim, 0); at(belt, 0, .08, 0); if (av.outfit !== 'tee') torso.add(belt);
    [-1, 1].forEach(function (s) { var sh = grp(); at(sh, 0, .56, s * .29); sh.rotation.x = s * .12; torso.add(sh); sh.add(limb(.44, .075, .065, coat)); var hd = blob(.075, .075, .075, skin, 0); at(hd, 0, -.47, 0); sh.add(hd); A.wings.push(sh); });
    if (av.badge === 'scarf') { var sc = mesh(new T.TorusGeometry(.17, .06, 5, 12), mat('#c0392b')); sc.rotation.x = Math.PI / 2; at(sc, 0, .66, 0); torso.add(sc); }
    if (av.badge === 'backpack') { var bp = blob(.12, .22, .2, mat('#8a5a2a')); at(bp, -.3, .32, 0); torso.add(bp); }
    if (av.badge === 'compass' || av.badge === 'star') { var bd = blob(.04, .05, .05, mat('#d8b46a', { r: .35, m: .5 }), 0); at(bd, .24, .42, -.1); torso.add(bd); }
    var neck = grp(); at(neck, 0, .7, 0); torso.add(neck); A.neck = neck; neck.add(at(blob(.08, .07, .08, skin, 0), 0, .03, 0));
    var head = grp(); at(head, .02, .34, 0); neck.add(head); A.head = head;
    head.add(blob(.33, .32, .31, skin)); var nose = blob(.05, .05, .05, skin, 0); at(nose, .32, -.04, 0); head.add(nose);
    [-1, 1].forEach(function (s) { var ear = blob(.06, .08, .04, skin, 0); at(ear, -.02, -.02, s * .31); head.add(ear); var ck = blob(.05, .03, .05, mat('#f08a8a', { r: .9 }), 0); at(ck, .27, -.1, s * .16); head.add(ck); });
    A.eyes = []; [-1, 1].forEach(function (s) { var e = grp(); at(e, .29, .04, s * .11); head.add(e); e.add(blob(.035, .055, .03, ink, 0)); var hi = blob(.012, .012, .012, mat('#ffffff', { e: '#ffffff', ei: .5 }), 0); at(hi, .02, .02, -.01 * s); e.add(hi); A.eyes.push(e); });
    var jaw = grp(); at(jaw, .3, -.13, 0); head.add(jaw); A.jaw = jaw; var mo = blob(.02, .015, .06, mat('#7a2a2a'), 0); jaw.add(mo);
    var hs = av.hair || 'short';
    if (hs !== 'none' && av.hat !== 'beanie') { var cap = blob(.35, .2, .33, hair); at(cap, -.04, .17, 0); head.add(cap); var back = blob(.24, .26, .3, hair); at(back, -.14, .0, 0); head.add(back);
      var fr = blob(.12, .07, .28, hair, 0); at(fr, .2, .23, 0); fr.rotation.z = -.4; head.add(fr); }
    if (hs === 'long') { var ln = blob(.16, .32, .32, hair); at(ln, -.18, -.24, 0); head.add(ln); }
    if (hs === 'bun') { var bn = blob(.13, .13, .13, hair); at(bn, -.16, .36, 0); head.add(bn); }
    if (hs === 'curly') for (var i = 0; i < 9; i++) { var a = i / 9 * Math.PI * 2, c = blob(.1, .1, .1, hair, 0); at(c, -.06 + Math.cos(a) * .22, .2 + Math.abs(Math.sin(a)) * .06, Math.sin(a) * .26); head.add(c); }
    var hat = av.hat || 'none', hm = mat(av.outfit === 'labcoat' ? '#c0392b' : pc[1]);
    if (hat === 'cap') { var cp = blob(.34, .16, .33, hm); at(cp, -.02, .24, 0); head.add(cp); var bill = blob(.2, .025, .2, hm, 0); at(bill, .3, .2, 0); head.add(bill); }
    if (hat === 'explorer') { var brim = mesh(new T.CylinderGeometry(.5, .5, .04, 14), mat('#b08a52')); at(brim, 0, .24, 0); head.add(brim); var cr = mesh(new T.CylinderGeometry(.26, .32, .22, 12), mat('#c9a066')); at(cr, -.02, .36, 0); head.add(cr); var band = mesh(new T.CylinderGeometry(.325, .325, .05, 12), mat('#5a3a1a')); at(band, -.02, .28, 0); head.add(band); }
    if (hat === 'beanie') { var bb = blob(.35, .26, .34, hm); at(bb, -.03, .17, 0); head.add(bb); var pom = blob(.08, .08, .08, mat('#f4ead2'), 0); at(pom, -.05, .44, 0); head.add(pom); }
    if (hat === 'beret') { var br = blob(.36, .08, .34, hm); at(br, -.04, .3, 0); br.rotation.z = .2; head.add(br); }
    if (av.badge === 'goggles') [-1, 1].forEach(function (s) { var g = mesh(new T.TorusGeometry(.06, .02, 5, 10), mat('#d8b46a', { r: .3, m: .6 })); g.rotation.y = Math.PI / 2; at(g, .3, .17, s * .11); head.add(g); });
    A.arch = 'person'; fit(A); return A;
  }

  /* ---------- machines: Hangar aircraft, armour and ships as diorama models ---------- */
  function capsule(len, r, m, seg) { var g = grp(), c = mesh(new T.CylinderGeometry(r, r, len, seg || 10), m); c.rotation.z = Math.PI / 2; g.add(c); var n = blob(r * 1.6, r, r, m, 1); at(n, len / 2, 0, 0); g.add(n); var t = blob(r * 1.2, r * .9, r * .9, m, 1); at(t, -len / 2, r * .05, 0); g.add(t); return g; }
  function slab(w, h, d, m) { return mesh(new T.BoxGeometry(w, h, d), m); }
  function wingPair(g, x, y, span, chord, sweep, m, dihed) { [-1, 1].forEach(function (s) { var w = slab(chord, .045, span, m); w.geometry.translate(0, 0, s * span / 2); w.position.set(x, y, 0); w.rotation.y = -s * sweep; w.rotation.x = s * (dihed || 0); g.add(w); }); }
  function machine(spec) {
    var sp = spec.sp || 'airliner', cls = spec.cls || '', A = { root: grp(), legs: [], ears: [], tail: [], wings: [], fins: [], machine: true, eyes: [] }, g = grp(); A.root.add(g); A.torso = g; A.head = grp(); A.jaw = grp();
    var white = mat('#eef1f6'), navy = mat('#1f2d55'), gold = mat('#d8b46a', { r: .4, m: .4 }), glass = mat('#2a3a5a', { r: .25, m: .2 }), grey = mat('#8a93a3'), dark = mat('#3a4150'), olive = mat('#5f6b3a'), oliveD = mat('#3c4426'), hull = mat('#6e7787'), deck = mat('#4a4f58'), rub = mat('#1a1a1f', { r: .9 });
    function gear(x, z) { var l = limb(.28, .02, .02, dark, 5); at(l, x, .32, z); g.add(l); var wh = mesh(new T.CylinderGeometry(.07, .07, .05, 10), rub); wh.rotation.x = Math.PI / 2; at(wh, x, .07, z); g.add(wh); }
    if (/narrow|airliner|jumbo/.test(sp)) {
      var L = sp === 'narrow' ? 3 : 3.6, R = sp === 'narrow' ? .2 : .26, y = .62, body = capsule(L, R, white); at(body, 0, y, 0); g.add(body);
      var st = slab(L * .9, .05, R * 2.02, navy); at(st, 0, y - .02, 0); st.scale.z = 1; g.add(st); var cs = slab(L * .9, .03, R * 2.03, gold); at(cs, 0, y + .06, 0); g.add(cs);
      if (sp === 'jumbo') { var hump = blob(L * .2, R * .7, R * .85, white); at(hump, L * .3, y + R * .55, 0); g.add(hump); }
      if (sp === 'jumbo2') { var top = capsule(L * .85, R * .8, white); at(top, -.05, y + R * .8, 0); g.add(top); }
      var ck = blob(R * .5, R * .3, R * .6, glass, 0); at(ck, L / 2 + R * .9, y + R * .35, 0); g.add(ck);
      wingPair(g, -.05, y - R * .45, sp === 'narrow' ? 1.8 : 2.4, .5, .55, white, .06);
      wingPair(g, -L / 2 + .05, y + .05, .8, .26, .55, white);
      var fin = slab(.55, .8, .05, navy); fin.geometry.translate(0, .4, 0); fin.rotation.z = .5; at(fin, -L / 2 + .1, y + .1, 0); g.add(fin);
      var ne = /jumbo/.test(sp) ? 4 : 2; for (var i = 0; i < ne; i++) { var side = i % 2 ? 1 : -1, off = ne === 4 ? (i < 2 ? .55 : 1.05) : .75, en = capsule(.42, .1, grey, 8); at(en, .25 - off * .45, y - R * .75 - .08, side * off); g.add(en); var lip = mesh(new T.TorusGeometry(.1, .025, 5, 12), dark); lip.rotation.y = Math.PI / 2; at(lip, .48 - off * .45, y - R * .75 - .08, side * off); g.add(lip); }
      gear(L * .38, 0); gear(-.15, .3); gear(-.15, -.3);
      A.float = 0;
    } else if (sp === 'fighter' || sp === 'delta') {
      var gm = mat(cls === 'Retired icon' ? '#9aa3b3' : '#7d8794'), y2 = .55; var fb = capsule(2.4, .16, gm); at(fb, 0, y2, 0); g.add(fb); var nose = cone(.15, .55, gm, 8); nose.rotation.z = -Math.PI / 2; at(nose, 1.38, y2, 0); g.add(nose);
      var cn = blob(.32, .12, .12, mat('#c8a24a', { r: .2, m: .5 }), 1); at(cn, .7, y2 + .14, 0); g.add(cn);
      if (sp === 'delta') wingPair(g, -.3, y2 - .02, 1.2, 1.1, .9, gm); else { wingPair(g, -.1, y2 - .02, 1.3, .6, .6, gm); wingPair(g, -1.05, y2, .55, .3, .5, gm); }
      [-1, 1].forEach(function (sd) { var tf = slab(.45, .5, .04, gm); tf.geometry.translate(0, .25, 0); tf.rotation.z = .55; tf.rotation.x = sd * (sp === 'delta' ? 0 : .3); at(tf, -1.0, y2 + .08, sp === 'delta' ? 0 : sd * .18); g.add(tf); if (sp === 'delta') return; });
      var noz = mesh(new T.CylinderGeometry(.13, .11, .2, 10), dark); noz.rotation.z = Math.PI / 2; at(noz, -1.3, y2, 0); g.add(noz);
      var glow = blob(.06, .1, .1, mat('#ffb060', { e: '#ff9a40', ei: .8 }), 0); at(glow, -1.42, y2, 0); g.add(glow);
      gear(.9, 0); gear(-.3, .25); gear(-.3, -.25);
    } else if (sp === 'flatwing' || sp === 'bomber') {
      var bm2 = mat('#555c68');
      if (sp === 'flatwing') { var wb = blob(.7, .14, .45, bm2, 1); at(wb, .1, .5, 0); g.add(wb); wingPair(g, .2, .49, 1.7, 1.0, .95, bm2); var cp = blob(.4, .1, .3, glass, 0); at(cp, .55, .6, 0); g.add(cp); }
      else { var bb = capsule(3, .2, bm2); at(bb, 0, .6, 0); g.add(bb); wingPair(g, 0, .7, 2.2, .55, .5, bm2, -.04); wingPair(g, -1.4, .68, .7, .26, .5, bm2); var bf = slab(.6, .7, .05, bm2); bf.geometry.translate(0, .35, 0); bf.rotation.z = .45; at(bf, -1.4, .72, 0); g.add(bf);
        var n2 = spec.id === 'b-52h' ? 4 : 2; for (var j = 0; j < n2; j++) [-1, 1].forEach(function (sd) { var e2 = capsule(.4, .08, grey, 8); at(e2, .15 - j * .15, .52, sd * (.6 + j * .5)); g.add(e2); }); }
      gear(.6, .3); gear(.6, -.3);
    } else if (sp === 'tank') {
      [-1, 1].forEach(function (sd) { var tr = capsule(1.9, .2, rub); tr.scale.set(1, 1, 1.15); at(tr, 0, .22, sd * .55); g.add(tr); for (var w = 0; w < 5; w++) { var wh = mesh(new T.CylinderGeometry(.14, .14, .08, 10), dark); wh.rotation.x = Math.PI / 2; at(wh, -.75 + w * .37, .2, sd * .65); g.add(wh); } });
      var hl = slab(2.1, .36, 1.05, olive); at(hl, 0, .5, 0); g.add(hl); var gl = slab(.6, .16, 1.05, olive); gl.rotation.z = -.45; at(gl, 1.1, .45, 0); g.add(gl);
      var tur = blob(.55, .22, .5, oliveD, 1); at(tur, -.1, .84, 0); g.add(tur); var gun = limb(1.6, .05, .045, oliveD, 8); gun.rotation.z = Math.PI / 2; at(gun, .25, .86, 0); g.add(gun);
      var hat2 = mesh(new T.CylinderGeometry(.12, .12, .06, 10), oliveD); at(hat2, -.3, 1.06, .15); g.add(hat2);
    } else {
      var Lh = sp === 'carrier' ? 3.6 : 3.2, hb = blob(Lh / 2, .32, .45, hull, 1); hb.scale.set(Lh / 2, .3, sp === 'carrier' ? .55 : .42); at(hb, 0, .32, 0); g.add(hb);
      if (sp === 'sub') { hb.scale.set(Lh / 2, .3, .3); hb.position.y = .38; var sail = slab(.45, .5, .12, hull); at(sail, .3, .85, 0); g.add(sail); var pl = slab(.08, .04, .6, hull); at(pl, .35, .9, 0); g.add(pl); }
      else if (sp === 'carrier') { var dk = slab(Lh * 1.05, .08, 1.15, deck); at(dk, 0, .62, 0); g.add(dk); var isl = slab(.5, .55, .2, hull); at(isl, -.2, .93, .45); g.add(isl); var ln = slab(Lh, .01, .03, mat('#f4ead2')); at(ln, 0, .665, 0); g.add(ln); }
      else { var sup = slab(.8, .4, .45, mat('#8a93a3')); at(sup, .1, .75, 0); g.add(sup); var mast = cone(.06, .7, dark, 5); at(mast, -.05, .95, 0); g.add(mast); var gun2 = limb(.5, .03, .03, dark, 6); gun2.rotation.z = Math.PI / 2; at(gun2, 1.15, .7, 0); g.add(gun2); var tt = blob(.16, .1, .16, hull, 0); at(tt, 1.0, .66, 0); g.add(tt); }
      var wl = slab(Lh * .95, .03, .02, mat('#9a3030')); at(wl, 0, .14, .0); A.float = 0;
    }
    A.arch = 'machine'; fit(A); return A;
  }
  /* fossil kinds (LLL_FOSSIL_SPRITE.kind) to body plans */
  function fossilPlan(kind, name, C) {
    var seed = hash(name), has = function (re) { return re.test(name); };
    switch (kind) {
      case 'theropod': case 'raptor': case 'runner': return theropod(C, { headScale: has(/rex|tyranno|giga|spino|allo/i) ? 1.2 : kind === 'raptor' ? .8 : 1, plates: has(/spino/i) ? C.base : 0, horns: has(/carno|cerato/i), seed: seed });
      case 'hadrosaur': return theropod(C, { headScale: .9, seed: seed });
      case 'sauropod': return quad(C, { L: 1.6, H: .95, R: .5, legR: .14, neck: 1.5, neckUp: .95, neckR: [.1, .21], headR: .17, snout: .2, tail: 1.5, tailN: 6, tailR: .17, tailDir: -.15, seed: seed });
      case 'ceratopsian': return quad(C, { L: 1.3, H: .62, R: .45, legR: .13, neck: .2, neckUp: .2, headR: .32, snout: .25, horns: 'long', rhino: true, tail: .5, tailR: .13, seed: seed });
      case 'stegosaur': case 'sail': return quad(C, { L: 1.4, H: kind === 'sail' ? .45 : .65, R: .42, legR: .12, neck: .2, neckUp: .1, headR: .18, snout: .14, tail: .8, tailR: .13, spikes: C.base, teeth: kind === 'sail', seed: seed });
      case 'ankylosaur': case 'armoured': return quad(C, { L: 1.3, H: .45, R: .45, legR: .12, neck: .1, neckUp: .1, headR: .2, snout: .08, tail: .8, tailR: .12, tuft: true, spikes: C.dark, seed: seed });
      case 'pterosaur': case 'bigbird': case 'avian': return bird(C, { H: kind === 'bigbird' ? .9 : .45, neck: kind === 'bigbird' ? .5 : .3, neckUp: 1.1, beak: kind === 'pterosaur' ? .5 : .25, crest: kind === 'pterosaur' ? C.dark : 0, wingCol: C.dark, legCol: C.dark, beakCol: C.light });
      case 'plesiosaur': return fish(C, { L: 1.5, R: .32, teeth: true, dorsal: .05, float: .4, seed: seed });
      case 'mosasaur': case 'swimmer': return fish(C, { L: 1.7, R: .3, teeth: true, dorsal: .3, float: .4, seed: seed });
      case 'whale': return fish(C, { L: 1.8, R: .42, dorsal: .2, fluke: true, float: .4, seed: seed });
      case 'shark': case 'edestus': return fish(C, { L: 1.6, R: .3, teeth: true, dorsal: 1.1, float: .4, seed: seed });
      case 'fishy': case 'chordate': return fish(C, { L: 1.1, R: .3, flat: .6, dorsal: .5, float: .4, teeth: has(/dunkle/i), seed: seed });
      case 'croc': return croc(C, {});
      case 'lizard': case 'therapsid': return croc(C, { lizard: true });
      case 'snake': return snake(C, {});
      case 'turtle': return turtle(C, { shell: C.dark });
      case 'proboscid': return quad(C, { L: 1.5, H: 1.05, R: .58, legR: .19, neck: .15, neckUp: .25, headR: .44, snout: .05, ear: 'flap', trunk: true, tail: .5, seed: seed });
      case 'pachy': return quad(C, { L: 1.5, H: .78, R: .52, legR: .16, neck: .2, neckUp: .1, headR: .34, snout: .3, rhino: true, ear: 'tall', tail: .4, seed: seed });
      case 'hoof': return quad(C, { L: 1.2, H: .95, R: .38, legR: .08, neck: .45, neckUp: .95, headR: .22, snout: .25, ear: 'tall', antlers: has(/megaloceros|deer|elk/i), tail: .25, seed: seed });
      case 'cat': return quad(C, { L: 1.25, H: .62, R: .34, legR: .1, neck: .2, neckUp: .45, headR: .28, snout: .14, ear: 'round', claws: true, teeth: true, tail: .9, tailN: 6, tailDir: -.3, seed: seed });
      case 'sloth': return quad(C, { L: 1.3, H: .8, R: .55, legR: .17, neck: .2, neckUp: .5, headR: .26, snout: .2, claws: true, tail: .35, seed: seed });
      case 'small': return quad(C, { L: .8, H: .36, R: .26, legR: .07, neck: .1, neckUp: .4, headR: .22, snout: .14, claws: true, tail: .3, seed: seed });
      case 'trilobite': case 'arthropod': case 'anomalocaris': case 'worm': case 'ediacaran': return trilobite(C, { seg: kind === 'worm' ? 16 : 11, spine: has(/paradoxides|anomalocaris/i) });
      case 'skull': return skull(C, { brow: has(/neanderthal|erectus|heidelberg|peking|java/i), crest: has(/paranthropus|boisei|robustus|gorilla/i) });
      case 'plant': return plant(C, {});
      case 'foot': return footprint(C, {});
    }
    return croc(C, { lizard: true });
  }
  /* ---------- T19 armour: faceted plates down the spine and a chunkier head, after the reference look ---------- */
  var BONE_LAST = false;
  function armour(A, C) {
    if (!A || !A.torso || (A.kind !== 'croc' && A.kind !== 'theropod' && A.kind !== 'lizard')) return;
    var body = A.torso.children[0]; if (!body || !body.scale) return;
    var a = body.scale.x, R = body.scale.y, n = A.kind === 'lizard' ? 5 : 7, acc = mat(A.kind === 'theropod' ? '#c8584a' : '#c9a24c', { r: .6 }), dk = mat(C.dark);
    for (var i = 0; i < n; i++) {
      var u = .62 - i * (1.2 / (n - 1)), x = a * u, y = R * Math.sqrt(Math.max(.05, 1 - u * u)) * .93, k = 1 - Math.abs(u) * .45;
      var pl = blob(a * .085, R * (A.kind === 'lizard' ? .2 : .34) * k, R * .07, i % 2 ? acc : dk, 0); at(pl, x, y, 0); pl.rotation.z = .5; A.torso.add(pl);
      if (A.kind === 'croc') [-1, 1].forEach(function (sd) { var sc = blob(a * .05, R * .12, R * .05, dk, 0); at(sc, x, y * .78, sd * R * .42); sc.rotation.z = .4; sc.rotation.x = sd * .5; A.torso.add(sc); });
    }
    (A.tail || []).forEach(function (seg, j) { if (j % 2) return; var tp = blob(.05, .1 - j * .008, .03, j % 4 ? acc : dk, 0); at(tp, 0, .12, 0); tp.rotation.z = .4; seg.add && seg.add(tp); });
    if (A.head) A.head.scale.multiplyScalar(1.12);
  }
  function build(r, pal) { var C = colours(pal), A; BONE = !!(r && r.fossil && !r.alive); /* r.alive: the plan of a fossil, but with skin and no ribs */ BONE_LAST = BONE; try { A = r && r.fossil ? fossilPlan(r.fossil, String(r[1] || ''), C) : plan(r, C); } finally { BONE = false; } A.arch = (r && r[4]) || 'small'; if (!BONE_LAST) armour(A, C); fit(A); return A; }
  function assemble(T2, matf, r, pal) { var T0 = T; T = T2; MATF = matf; try { return build(r, pal); } finally { T = T0; MATF = null; } }
  /* normalise: the creature's longest extent becomes ~2 units, feet stay on 0 */
  function fit(A) {
    var box = new T.Box3().setFromObject(A.root), s = new T.Vector3(); box.getSize(s); var k = 2.3 / Math.max(s.x, s.y, s.z, .001);
    A.root.scale.setScalar(k); A.scale = k; box.setFromObject(A.root); var c = new T.Vector3(); box.getCenter(c);
    A.root.position.x -= c.x; A.root.position.z -= c.z; A.root.position.y -= box.min.y - (A.float ? A.float * k * .3 : 0); A.base = A.root.position.clone(); A.height = box.max.y - box.min.y;
  }

  /* ---------- animation: idle life (breathing, blinks, glances, tail follow-through) and the hop ---------- */
  function animate(A, t, hop) {
    if (A.machine) { A.root.position.y = A.base.y; return 0; }
    var b = Math.sin(t * 1.9), tor = A.torso;
    tor.scale.set(1 + b * .012, 1 + b * .028, 1 + b * .016);
    if (A.head) { var g = Math.sin(t * .45) * .5 + Math.sin(t * .17) * .5; A.head.rotation.y = g * g * g * .5; }
    var bl = (t % 3.7) < .12; A.eyes && A.eyes.forEach(function (e) { if (!e.userData.socket) e.scale.y = bl ? .12 : 1; });
    A.tail && A.tail.forEach(function (s, i) { s.rotation.y = Math.sin(t * 2.1 - i * .7) * (.14 + i * .02); });
    A.ears && A.ears.forEach(function (e, i) { e.rotation.z = (t % 5.3) < .2 ? Math.sin(t * 40) * .15 : 0; });
    A.wings && A.wings.forEach(function (w, i) { var s = i % 2 ? -1 : 1; w.rotation.x = s * (A.arch === 'bat' || A.arch === 'bug' ? Math.sin(t * 9) * .5 : Math.max(0, Math.sin(t * .8)) * .25 * Math.sin(t * 12)); });
    A.fins && A.fins.forEach(function (f, i) { f.rotation.y = Math.sin(t * 3 + i) * .3; });
    A.trunk && A.trunk.forEach(function (s, i) { s.rotation.z = Math.sin(t * 1.3 - i * .5) * .12; });
    if (A.jaw) A.jaw.rotation.z = (t % 6.5) < .6 ? -Math.sin((t % 6.5) / .6 * Math.PI) * .3 : 0;
    if (A.float) A.torso.position.y = A.torso.userData.y0 + Math.sin(t * 1.2) * .03;
    /* hop: anticipation crouch -> arc with stretch -> squash on landing -> settle overshoot */
    var y = 0, sx = 1, sy = 1;
    if (hop >= 0) {
      if (hop < .16) { var k = hop / .16, e = Math.sin(k * Math.PI / 2); sy = 1 - .14 * e; sx = 1 + .08 * e; }
      else if (hop < .62) { var u = (hop - .16) / .46; y = Math.sin(u * Math.PI) * .55; sy = 1 + .1 * Math.sin(u * Math.PI); sx = 1 - .05 * Math.sin(u * Math.PI); }
      else if (hop < .76) { var v = (hop - .62) / .14; sy = 1 - .16 * Math.sin(v * Math.PI); sx = 1 + .1 * Math.sin(v * Math.PI); }
      else if (hop < 1.2) { var w = (hop - .76) / .44; sy = 1 + .04 * Math.sin(w * Math.PI * 2) * (1 - w); }
    }
    A.root.position.y = A.base.y + y; A.root.scale.set(A.scale * sx, A.scale * sy, A.scale * sx);
    return y;
  }
  function stride(A, ph) { A.legs.forEach(function (l, i) { var s = (i % 2 ? 1 : -1) * ((i >> 1) % 2 ? -1 : 1); l.rotation.z = s * ph * .45; if (l.userData.knee) l.userData.knee.rotation.z = Math.max(0, -s * ph) * .5; }); A.tail && A.tail.forEach(function (s, i) { s.rotation.y = ph * .2 * (i + 1) * .5; }); }

  /* ---------- studio: lights, plinth, penumbra shadow ---------- */
  var blobTex = null;
  function shadowTexture() {
    if (blobTex) return blobTex; var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.5, 'rgba(0,0,0,.28)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return (blobTex = new T.CanvasTexture(c));
  }
  function lights(scene, plinth, bare) {
    scene.add(new T.HemisphereLight(lin('#c8d8ff'), lin('#3a2c22'), .6));
    var key = new T.DirectionalLight(lin('#ffe3b0'), 1.25); key.position.set(-2.4, 4.2, 2.6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; var sc = key.shadow.camera; sc.left = sc.bottom = -2.2; sc.right = sc.top = 2.2; sc.near = .5; sc.far = 12; key.shadow.bias = -.002; scene.add(key);
    var rim = new T.DirectionalLight(lin('#9ec8ff'), .6); rim.position.set(2.5, 2.2, -3); scene.add(rim);
    var fill = new T.DirectionalLight(lin('#ffd9a0'), .22); fill.position.set(3, 1, 3); scene.add(fill);
    if (plinth) {
      var top = mesh(new T.CylinderGeometry(1.45, 1.55, .22, 32), new T.MeshStandardMaterial({ color: lin('#1b2342'), roughness: .7 })); at(top, 0, -.11, 0); top.castShadow = false; scene.add(top);
      var ring = mesh(new T.TorusGeometry(1.46, .025, 6, 48), new T.MeshStandardMaterial({ color: lin('#d8b46a'), roughness: .35, metalness: .6 })); ring.rotation.x = Math.PI / 2; at(ring, 0, 0, 0); scene.add(ring);
      var base = mesh(new T.CylinderGeometry(1.6, 1.7, .3, 32), new T.MeshStandardMaterial({ color: lin('#10162a'), roughness: .8 })); at(base, 0, -.36, 0); scene.add(base);
    }
    if (bare) return null;
    var sh = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; at(sh, .12, .004, .08); scene.add(sh);
    var catcher = new T.Mesh(new T.CircleGeometry(1.44, 40), new T.ShadowMaterial({ opacity: .28 })); catcher.rotation.x = -Math.PI / 2; at(catcher, 0, .002, 0); catcher.receiveShadow = true; scene.add(catcher);
    return sh;
  }
  /* ---------- T19 stage: light tiled floor under a pale sky, after the low-poly reference reels ---------- */
  function skyTexture() { var c = document.createElement('canvas'); c.width = 4; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9fc3e4'); gr.addColorStop(.62, '#d4e4f2'); gr.addColorStop(1, '#e9eef2'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; }
  function tileTexture() { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'); g.fillStyle = '#c9ccd0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d3d6da'; g.fillRect(2, 2, 60, 60); g.fillRect(66, 66, 60, 60); g.fillStyle = '#cdd0d4'; g.fillRect(66, 2, 60, 60); g.fillRect(2, 66, 60, 60); var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(6, 6); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; }
  function stage(scene) {
    scene.background = skyTexture(); scene.fog = new T.Fog(lin('#e3ebf2'), 9, 22);
    var fl = new T.Mesh(new T.CircleGeometry(9, 48), new T.MeshStandardMaterial({ map: tileTexture(), roughness: .9 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  }
  function renderer(w, h, alpha) {
    var R = new T.WebGLRenderer({ antialias: true, alpha: !!alpha, preserveDrawingBuffer: !!alpha }); R.setSize(w, h, false);
    R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; return R;
  }

  /* ---------- interactive viewer ---------- */
  var live = 0;
  /* ---------- T21: Blender clay renders ----------
     qa/blender/t21/creatures.py renders every zoo animal, fossil cast and hangar machine in Blender (the same clay
     material, warm key light and contact shadow as the cast and the campus). lll-blender-models.js lists them:
     LLL_BLENDER[group][key] = [frameW, frameH, frames, footLeft, footRight, footTop, footBottom].
     The modal viewers become six-angle turntables and the zoo stills come from the same render; no WebGL needed. */
  var BL = null;
  (function () { if (window.LLL_BLENDER) { BL = window.LLL_BLENDER; return; } var s0 = document.createElement('script'); s0.src = 'lll-blender-models.js'; s0.onload = function () { BL = window.LLL_BLENDER || null; if (BL) { CACHE = {}; READY = 0; hookLoop(3); } }; (document.head || document.documentElement).appendChild(s0); })();
  function bkey(spec) {
    if (!BL || !spec) return null;
    if (spec.machine) return BL.machine && BL.machine[spec.machine.id] ? ['machine', spec.machine.id] : null;
    var r = spec.r; if (!r) return null;
    if (r.fossil && BL.fossil && BL.fossil[r[0]]) return ['fossil', r[0]];
    var zk = r[0] + '|' + (r[4] || ''); if (BL.zoo && BL.zoo[zk]) return ['zoo', zk];
    return null;
  }
  function bfile(g, k) { return 'assets/t21/creature/' + g + '/' + String(k).replace(/[^a-z0-9-]/gi, '_') + '.webp'; }
  function turntable(host, spec, bk) {
    if (!document.getElementById('c3d-tt-css')) { var st = document.createElement('style'); st.id = 'c3d-tt-css';
      st.textContent = '.c3d-tt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:pan-y;outline:none;background:radial-gradient(90% 70% at 50% 85%,rgba(216,180,106,.2),rgba(11,16,33,0) 70%),#0b1021}' +
        '.c3d-tt:active{cursor:grabbing}.c3d-tt:focus-visible{box-shadow:inset 0 0 0 3px #d8b46a}' +
        '.c3d-tt-img{display:block;height:94%;max-width:96%;background-repeat:no-repeat;transform-origin:50% 100%}' +
        '.c3d-tt-floor{position:absolute;left:18%;right:18%;bottom:9%;height:10%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.35),rgba(0,0,0,0))}';
      document.head.appendChild(st); }
    var m = BL[bk[0]][bk[1]], n = Math.min(6, m[2]), url = bfile(bk[0], bk[1]), i = 0, api = { ready: true, blender: 1 };
    var el = document.createElement('div'); el.className = 'c3d-tt' + (bk[0] === 'machine' ? ' c3d-tt-m' : ''); el.tabIndex = 0; el.setAttribute('role', 'img');
    el.setAttribute('aria-label', (spec.label || 'Model') + ': Blender clay model. Drag or use the arrow keys to turn it' + (bk[0] === 'zoo' ? '; tap or press Enter to make it hop.' : '.'));
    el.innerHTML = '<span class="c3d-tt-floor" aria-hidden="true"></span><span class="c3d-tt-img" aria-hidden="true"></span>';
    var im = el.lastChild; im.style.backgroundImage = 'url(' + url + ')'; im.style.backgroundSize = (m[2] * 100) + '% 100%'; im.style.aspectRatio = m[0] + ' / ' + m[1];
    function show() { im.style.backgroundPosition = (m[2] > 1 ? (i / (m[2] - 1)) * 100 : 0) + '% 0'; }
    function turn(d) { i = (i + d + n) % n; show(); }
    var down = null, auto = 0;
    el.addEventListener('pointerdown', function (e) { down = { x: e.clientX, acc: 0, moved: 0 }; stop(); try { el.setPointerCapture(e.pointerId); } catch (x) {} });
    el.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - down.x; down.x = e.clientX; down.acc += dx; down.moved += Math.abs(dx); while (down.acc > 34) { down.acc -= 34; turn(-1); } while (down.acc < -34) { down.acc += 34; turn(1); } });
    el.addEventListener('pointerup', function () { var d = down; down = null; if (d && d.moved < 6) hop(); });
    el.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') turn(1); else if (e.key === 'ArrowRight') turn(-1); else if (e.key === 'Enter' || e.key === ' ') hop(); else return; e.preventDefault(); e.stopPropagation(); stop(); });
    function hop() { if (RM || bk[0] !== 'zoo' || !im.animate) return; im.animate([{ transform: 'translateY(0) scale(1.04,.95)' }, { transform: 'translateY(-14%) scale(.97,1.04)', offset: .4 }, { transform: 'translateY(0) scale(1.05,.94)', offset: .8 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' }); }
    function stop() { clearInterval(auto); auto = 0; }
    if (bk[0] === 'machine' && !RM) auto = setInterval(function () { if (el.isConnected && !document.hidden) turn(-1); }, 1600);
    show(); host.classList.add('c3d-host'); host.appendChild(el);
    api.destroy = function () { stop(); if (el.parentNode) el.parentNode.removeChild(el); };
    if (spec.onready) setTimeout(function () { spec.onready(api); }, 0);
    return api;
  }
  function bsprite(r) {
    var zk = r[0] + '|' + (r[4] || ''), m = BL && BL.zoo && BL.zoo[zk]; if (!m) return undefined;
    var hit = CACHE['b:' + zk]; if (hit) { hit.used = now(); return hit.ok ? hit : null; }
    hit = CACHE['b:' + zk] = { ok: false, used: now() };
    var im = new Image(); im.onload = function () {
      var fw = m[0], fh = m[1], fr = [0, m[2] > 6 ? 6 : 0].map(function (k) { var c = document.createElement('canvas'); c.width = fw; c.height = fh; c.getContext('2d').drawImage(im, k * fw, 0, fw, fh, 0, 0, fw, fh); return c; });
      hit.frames = fr; hit.foot = { left: m[3], right: m[4], top: m[5], bottom: m[6] }; hit.ok = true; READY++;
    }; im.onerror = function () { hit.failed = true; }; im.src = bfile('zoo', zk);
    return null;
  }
  function viewer(host, spec) {
    var bk = host && bkey(spec); if (bk) return turntable(host, spec, bk);
    if (!host || !webgl()) return null; var api = { ready: false, destroy: function () { api.dead = true; } };
    load(function () {
      if (api.dead || !host.isConnected) return; if (live >= 4) return; live++;
      var w = Math.max(120, host.clientWidth || 320), h = host.clientHeight > 40 ? host.clientHeight : Math.round(w * .72);
      var R = renderer(w, h, false), cv = R.domElement; R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false); cv.style.width = '100%'; cv.style.height = '100%'; cv.style.display = 'block'; cv.style.touchAction = 'none'; R.setClearColor((!spec.figure && !spec.machine) ? '#d4e4f2' : '#0b1021', 1);
      cv.className = 'c3d-canvas'; cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', (spec.label || 'Animal') + ': stylised 3D model. Drag or use the arrow keys to turn it' + (spec.machine ? '.' : '; tap or press Enter to make it hop.'));
      var scene = new T.Scene(), sky = !spec.figure && !spec.machine; if (sky) stage(scene); else scene.fog = new T.Fog(lin('#0b1021'), 7, 14);
      var shadow = lights(scene, !sky), A = spec.figure ? figure(spec.figure) : spec.machine ? machine(spec.machine) : build(spec.r, spec.pal); scene.add(A.root); A.torso.userData.y0 = A.torso.position.y;
      api.set = function (av) { scene.remove(A.root); A.root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); A = figure(av); scene.add(A.root); A.torso.userData.y0 = A.torso.position.y; kick(); };
      var cam = new T.PerspectiveCamera(30, w / h, .1, 40), yaw = spec.figure ? 1.2 : .62, pitch = .32, vy = 0, dist = 5.6;
      function place() { dist = (4.7 + A.height * .55) / Math.min(1, (w / h) * 1.15) * (A.machine ? .82 : 1); cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, .6 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, A.height * (A.person ? .5 : .42), 0); }
      host.classList.add('c3d-host'); host.appendChild(cv);
      if (window.ResizeObserver) { var ro = new ResizeObserver(function () { var nw = Math.round(host.clientWidth), nh = Math.round(host.clientHeight) || Math.round(nw * .72); if (nw < 40 || (nw === w && nh === h)) return; w = nw; h = nh; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); kick(); }); ro.observe(host); api.ro = ro; } api.canvas = cv; api.ready = true;
      var t0 = performance.now(), hopAt = -1, down = null, raf = 0, vis = true, last = performance.now();
      function frame(now) {
        raf = 0; if (api.dead || !cv.isConnected) return dispose();
        var dt = Math.min(.05, (now - last) / 1000); last = now;
        if (!down && Math.abs(vy) > .0005) { yaw += vy; vy *= .92; } else if (!down && A.machine && !RM && vis) yaw += dt * .25;
        var t = (now - t0) / 1000, hop = hopAt < 0 ? -1 : (now - hopAt) / 1000; if (hop > 1.2) { hopAt = -1; hop = -1; }
        var y = animate(A, RM ? 0 : t, RM ? -1 : hop);
        var lift = y / .55; if (shadow) { shadow.scale.setScalar(1 - lift * .35); shadow.material.opacity = 1 - lift * .55; }
        place(); R.render(scene, cam);
        if (vis && (!RM || Math.abs(vy) > .0005 || down)) raf = requestAnimationFrame(frame);
      }
      function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, m: 0, lx: e.clientX }; vy = 0; try { cv.setPointerCapture(e.pointerId); } catch (x) {} kick(); });
      cv.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - down.lx; down.lx = e.clientX; down.m += Math.abs(dx); yaw -= dx * .011; vy = -dx * .011 * .5 + vy * .5; pitch = Math.max(.05, Math.min(.85, pitch + (e.movementY || 0) * .004)); kick(); });
      cv.addEventListener('pointerup', function () { var d = down; down = null; if (d && d.m < 6 && !RM) { hopAt = performance.now(); } if (RM) vy = 0; kick(); });
      cv.addEventListener('keydown', function (e) { var k = e.key; if (k === 'ArrowLeft') yaw += .25; else if (k === 'ArrowRight') yaw -= .25; else if (k === 'Enter' || k === ' ') { if (!RM) hopAt = performance.now(); } else return; e.preventDefault(); e.stopPropagation(); kick(); });
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) kick(); }); io.observe(cv); api.io = io; }
      function dispose() { if (api.gone) return; api.gone = true; live--; try { api.io && api.io.disconnect(); api.ro && api.ro.disconnect(); R.dispose(); R.forceContextLoss && R.forceContextLoss(); } catch (e) {} }
      api.destroy = function () { api.dead = true; if (cv.parentNode) cv.parentNode.removeChild(cv); dispose(); };
      kick(); if (spec.onready) spec.onready(api);
    });
    return api;
  }

  /* ---------- still sprites for the 2D zoo (one shared offscreen renderer, two stride poses) ---------- */
  var SR = null, SS = null, SC = null, SSH = null, CACHE = {}, Q = {}, QN = 0, busy = false, TICK = 0, READY = 0, MAXC = 160;
  function now() { return (window.performance && performance.now()) || Date.now(); }
  function sprite(r, pal) {
    if (r && BL) { var b = bsprite(r); if (b !== undefined) return b; }
    if (!webgl() || !r) return null; var key = r[0] + '|' + (r[4] || ''), hit = CACHE[key], t = now();
    if (hit) { hit.used = t; return hit.ok ? hit : null; }
    var q = Q[key]; if (q) { q.last = t; return null; }
    Q[key] = { key: key, r: r, pal: pal, last: t }; QN++; pump(); return null;
  }
  /* most recently asked-for first (what is on screen now); anything not asked for in 2 s is dropped */
  function nextJob() { var best = null, t = now(); for (var k in Q) { var q = Q[k]; if (t - q.last > 2000) { delete Q[k]; QN--; continue; } if (!best || q.last > best.last) best = q; } if (best) { delete Q[best.key]; QN--; } return best; }
  function evict() { if (READY <= MAXC) return; var all = []; for (var k in CACHE) if (CACHE[k].ok) all.push([CACHE[k].used, k]); all.sort(function (a, b) { return a[0] - b[0]; }); for (var i = 0; i < all.length - MAXC; i++) { delete CACHE[all[i][1]]; READY--; } }
  function crop(src, b) { var c = document.createElement('canvas'); c.width = b.right - b.left + 1; c.height = b.bottom - b.top + 1; c.getContext('2d').drawImage(src, b.left, b.top, c.width, c.height, 0, 0, c.width, c.height); return c; }
  function pump() {
    if (busy) return; busy = true;
    load(function () {
      if (!SR) { SR = renderer(200, 170, true); SR.shadowMap.enabled = false; SR.setPixelRatio(1); SR.setClearColor(0x000000, 0); SS = new T.Scene(); SSH = lights(SS, false, true); SC = new T.PerspectiveCamera(26, 200 / 170, .1, 40); }
      var go = function () {
        if (document.hidden) { setTimeout(go, 400); return; }
        var job = nextJob(); if (!job) { busy = false; return; }
        var key = job.key, A;
        try {
          A = build(job.r, job.pal); SS.add(A.root); A.torso.userData.y0 = A.torso.position.y; animate(A, 0, -1);
          var hgt = A.height, d = 6.4; SC.position.set(Math.sin(.62) * d, 1.2 + hgt * .35, Math.cos(.62) * d); SC.lookAt(0, hgt * .45, 0);
          var frames = [], box = null;
          for (var f = 0; f < 2; f++) { stride(A, f ? .7 : -.2); SR.render(SS, SC); var c = document.createElement('canvas'); c.width = 200; c.height = 170; c.getContext('2d').drawImage(SR.domElement, 0, 0); if (!box) box = footY(c); frames.push(c); }
          SS.remove(A.root); A.root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
          if (box.bottom < box.top) CACHE[key] = { ok: false, failed: true };
          else { var pad = { left: Math.max(0, box.left - 6), right: Math.min(199, box.right + 6), top: Math.max(0, box.top - 6), bottom: box.bottom };
            CACHE[key] = { ok: true, used: now(), frames: frames.map(function (c) { return crop(c, pad); }), foot: { left: box.left - pad.left, right: box.right - pad.left, top: box.top - pad.top, bottom: box.bottom - pad.top } }; READY++; evict(); }
        } catch (e) { CACHE[key] = { ok: false, failed: true }; }
        setTimeout(go, 34);
      };
      setTimeout(go, 0);
    });
  }
  /* lowest opaque row and horizontal extent, so the sprite can stand exactly on the 2D ground line */
  function footY(c) { var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, W = c.width, H = c.height, y0 = H, y1 = 0, x0 = W, x1 = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 24) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    return { top: y0, bottom: y1, left: x0, right: x1 }; }

  /* ---------- zoo hook: every LLL_ZOO_ENGINE.DRAW body plan draws the 3D still once it is ready ----------
     The 2D drawer keeps running until the still exists (and forever without WebGL). The still is fitted to the
     2D sprite's own measured footprint, so plaques, pens, hit areas and layouts do not move. */
  var MEAS = {};
  function measure(f, r, pal, kind) {
    var key = r[0] + '|' + (kind || ''); if (MEAS[key]) return MEAS[key];
    var c = document.createElement('canvas'); c.width = 320; c.height = 240; var g = c.getContext('2d'); g.lllNoShadow = true;
    g.translate(160, 200); try { f(g, r, pal, 0, 0, kind); } catch (e) {}
    var d = g.getImageData(0, 0, 320, 240).data, x0 = 320, x1 = -1, y0 = 240, y1 = -1;
    for (var y = 0; y < 240; y++) for (var x = 0; x < 320; x++) if (d[(y * 320 + x) * 4 + 3] > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return (MEAS[key] = x1 < 0 ? null : { x0: x0 - 160, x1: x1 - 160, y0: y0 - 200, y1: y1 - 200 });
  }
  function wrapZoo() {
    var E = window.LLL_ZOO_ENGINE; if (!E || !E.DRAW || !(webgl() || BL)) return;
    Object.keys(E.DRAW).forEach(function (k) {
      var f = E.DRAW[k]; if (typeof f !== 'function' || f.__c3d) return;
      var g = function (c, r, pal, t, bob, kind) {
        var s = r && sprite(r, pal), m = s && measure(f, r, pal, kind);
        if (!s || !m) return f.apply(this, arguments);
        var F = s.foot, pw = F.right - F.left + 1, ph = F.bottom - F.top + 1, mw = m.x1 - m.x0 + 1, mh = m.y1 - m.y0 + 1;
        var sc = Math.sqrt((mw / pw) * (mh / ph)) * 1.08, cx = (m.x0 + m.x1) / 2, by = m.y1, br = RM ? 0 : Math.sin((t || 0) * 1.9);
        var grounded = by > -6;
        if (grounded && !c.lllNoShadow) { c.save(); var w = pw * sc * .46, gr = c.createRadialGradient(cx + 2, by, 1, cx + 2, by, w); gr.addColorStop(0, 'rgba(6,8,20,.36)'); gr.addColorStop(1, 'rgba(6,8,20,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(cx + 2, by + .5, w, w * .24, 0, 0, 6.2832); c.fill(); c.restore(); }
        c.save(); c.translate(cx, by + (grounded ? 0 : (bob || 0))); c.scale(sc * (1 + br * .012), sc * (1 - br * .02));
        c.drawImage(s.frames[(bob || 0) > .35 ? 1 : 0], -(F.left + F.right) / 2, -F.bottom); c.restore();
      };
      g.__c3d = 1; g.orig = f; E.DRAW[k] = g;
    });
  }
  function hookLoop(n) { wrapZoo(); if (n > 0) setTimeout(function () { hookLoop(n - 1); }, 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { hookLoop(8); }); else hookLoop(8);

  /* T21: build-time export for the Blender pipeline (qa/blender/t21/export-models.js). Returns world-space triangles per mesh with the sRGB colour,
     so qa/blender/t21/creatures.py can re-render exactly this model in Blender. Not used at run time. */
  function dumpModel(spec, ph) {
    var A = spec.machine ? machine(spec.machine) : build(spec.r, spec.pal); A.torso.userData.y0 = A.torso.position.y; animate(A, 1.0, -1); if (ph != null) stride(A, ph);
    A.root.updateMatrixWorld(true); var out = [], v = new T.Vector3();
    A.root.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || o.visible === false) return;
      var g = o.geometry, P = g.attributes.position, idx = g.index ? Array.prototype.slice.call(g.index.array) : null, pos = [];
      for (var i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pos.push(+v.x.toFixed(4), +v.y.toFixed(4), +v.z.toFixed(4)); }
      if (!idx) { idx = []; for (var j = 0; j < P.count; j++) idx.push(j); }
      var m = Array.isArray(o.material) ? o.material[0] : o.material, c = m && m.color ? m.color.clone().convertLinearToSRGB().getHexString() : 'cccccc';
      var em = m && m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > .05 ? m.emissive.clone().convertLinearToSRGB().getHexString() : '';
      out.push({ c: c, e: em, r: m && m.roughness != null ? +m.roughness.toFixed(2) : .7, m: m && m.metalness ? +m.metalness.toFixed(2) : 0, o: m && m.transparent ? +m.opacity.toFixed(2) : 1, p: pos, i: idx });
    });
    return { h: A.height, meshes: out };
  }
  window.LLL_C3D = { _dump: function (spec, ph) { return T ? dumpModel(spec, ph) : null; }, available: function () { return !!BL || webgl(); }, blender: function (spec) { return !!bkey(spec); }, load: load, viewer: viewer, sprite: sprite, build: function (r, pal) { return T ? build(r, pal) : null; }, assemble: assemble, reduced: RM, hookZoo: wrapZoo, stats: function () { var n = 0, ok = 0; for (var k in CACHE) { n++; if (CACHE[k].ok) ok++; } return { queued: QN, cached: n, ready: ok, busy: busy, three: !!T }; } };
})();
