/* T8cw: Fossil Sprite Renderer. Every specimen in fossils.html gets its own isometric display tile: a stone plinth in the colour of its rock layer with the fossil laid out on it in relief.
   The anatomy is drawn per body plan (theropod, sauropod, ceratopsian, stegosaur, ankylosaur, hadrosaur, pterosaur, ichthyosaur, plesiosaur, mosasaur, sabre-cat, mammoth, hominid skull, trilobite, fern and so on),
   then tuned per species (horn and crest layout, sail, plates, tusks, tooth count, proportions, bone and rock tint) from a trait table and a seed taken from the species id.
   These are stylised museum illustrations, not measured reconstructions. Public API: window.LLL_FOSSIL_SPRITE = { svg(fossil, px), kind(fossil) }. */
(function () {
  'use strict';
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var s = seed || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  /* ---------- primitives (local plane: x -45..45 length, y -22..22 width; head toward +x) ---------- */
  var B, D, SH;
  function C(x, y, r) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(Math.max(.3, r)) + '" fill="' + B + '" stroke="' + D + '" stroke-width=".7"/>'; }
  function E(x, y, rx, ry, rot) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" transform="rotate(' + (rot || 0) + ' ' + f1(x) + ' ' + f1(y) + ')" fill="' + B + '" stroke="' + D + '" stroke-width=".5"/>'; }
  function P(d, fill) { return '<path d="' + d + '" fill="' + (fill || B) + '" stroke="' + D + '" stroke-width=".6" stroke-linejoin="round"/>'; }
  function L(x1, y1, x2, y2, w, col) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + (col || B) + '" stroke-width="' + f1(w) + '" stroke-linecap="round"/>'; }
  function poly(pts, fill) { return P('M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z', fill); }
  function along(pts, t) { var tot = 0, seg = [], i; for (i = 1; i < pts.length; i++) { var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; } var want = t * tot, acc = 0; for (i = 0; i < seg.length; i++) { if (acc + seg[i] >= want || i === seg.length - 1) { var u = seg[i] ? (want - acc) / seg[i] : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; } acc += seg[i]; } return pts[pts.length - 1]; }
  function spine(pts, n, r0, r1, wid) { var o = ''; for (var i = 0; i < pts.length - 1; i++) o += L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], wid || (Math.min(r0, r1) * 1.2), D); for (i = 0; i < n; i++) { var t = n === 1 ? 0 : i / (n - 1), p = along(pts, t); o += C(p[0], p[1], r0 + (r1 - r0) * t); } return o; }
  function ribs(pts, a, b, n, len, side) { var o = ''; for (var i = 0; i < n; i++) { var t = a + (b - a) * (n === 1 ? 0 : i / (n - 1)), p = along(pts, t), l = len * (1 - Math.abs(i / Math.max(1, n - 1) - .45) * .7); o += P('M' + f1(p[0]) + ' ' + f1(p[1]) + 'q' + f1(l * .3 * (side || 1)) + ' ' + f1(l * .9) + ' ' + f1(-l * .1) + ' ' + f1(l * 1.3), 'none').replace('stroke-width=".6"', 'stroke-width="1"'); } return o; }
  function limb(x, y, l1, l2, a1, a2, w) { var r1 = a1 * Math.PI / 180, r2 = (a1 + a2) * Math.PI / 180, kx = x + Math.cos(r1) * l1, ky = y + Math.sin(r1) * l1, fx = kx + Math.cos(r2) * l2, fy = ky + Math.sin(r2) * l2; return L(x, y, kx, ky, w, D) + L(x, y, kx, ky, w * .6) + L(kx, ky, fx, fy, w * .8, D) + L(kx, ky, fx, fy, w * .5) + C(kx, ky, w * .5) + '<ellipse cx="' + f1(fx) + '" cy="' + f1(fy) + '" rx="' + f1(w * .9) + '" ry="' + f1(w * .5) + '" fill="' + B + '" stroke="' + D + '" stroke-width=".4"/>'; }
  function teeth(x, y, n, w, h, dir) { var o = ''; for (var i = 0; i < n; i++) o += poly([[x + i * w, y], [x + i * w + w * .45, y], [x + i * w + w * .22, y + h * (dir || 1)]], '#f4efe2'); return o; }
  function eye(x, y, r) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + D + '"/>'; }
  function jaw(x, y, w, h, snout, n) { return P('M' + x + ' ' + y + 'l' + w * .55 + ' ' + -h * .35 + 'l' + w * .45 * snout + ' ' + h * .1 + 'l0 ' + h * .35 + 'l' + -w * .45 * snout + ' ' + h * .15 + 'l' + -w * .5 + ' ' + h * .3 + 'z') + teeth(x + w * .55, y - h * .25 + h * .35, n, w * .45 * snout / Math.max(1, n), h * .2); }
  /* ---------- archetypes ---------- */
  var K = {};
  K.theropod = function (p) { /* big-headed biped */
    var s = p.s, tail = [[-44 * s, 5], [-26 * s, 3], [-6 * s, 0]], back = [[-6 * s, 0], [12 * s, -3], [26 * s, -8]], o = '';
    o += spine(tail.concat(back.slice(1)), 26, 2.6 * s, 1.1 * s, 2) + ribs([[-4 * s, 0], [14 * s, -3]], 0, 1, 7, 7 * s, 1);
    o += limb(-4 * s, 2, 14 * s, 14 * s, 60, 30, 3.3 * s) + limb(0, 0, 13 * s, 13 * s, 70, 20, 2.8 * s);
    o += limb(14 * s, -2, p.arm, p.arm * .8, 80, 25, 1.2 * s) + L(14 * s + 1, -2 + p.arm * .9, 14 * s + 4, -2 + p.arm * 1.1, .8, D);
    var hx = 27 * s, hy = -9 * s;
    o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(7 * s) + ' ' + f1(-4 * s) + 'l' + f1(11 * s * p.snout) + ' ' + f1(1 * s) + 'l' + f1(1 * s) + ' ' + f1(4 * s) + 'l' + f1(-12 * s * p.snout) + ' ' + f1(2.2 * s) + 'l' + f1(-6 * s) + ' ' + f1(3 * s) + 'z');
    o += teeth(hx + 7 * s, hy + 1.6 * s, p.teeth, 11 * s * p.snout / p.teeth, 2.6 * s) + teeth(hx + 2 * s, hy + 6 * s, p.teeth - 1, 11 * s * p.snout / p.teeth, -2.4 * s) + eye(hx + 6 * s, hy - 1.3 * s, 1.2 * s);
    if (p.horns) o += poly([[hx + 8 * s, hy - 3.6 * s], [hx + 9.5 * s, hy - 8 * s], [hx + 10.5 * s, hy - 3.6 * s]]) + poly([[hx + 4 * s, hy - 2.4 * s], [hx + 5.5 * s, hy - 6 * s], [hx + 6.4 * s, hy - 2.4 * s]]);
    if (p.crest === 'twin') o += P('M' + f1(hx + 5 * s) + ' ' + f1(hy - 3 * s) + 'q' + f1(5 * s) + ' ' + f1(-7 * s) + ' ' + f1(11 * s) + ' ' + f1(-1 * s) + 'l' + f1(-10 * s) + ' ' + f1(1 * s) + 'z') + P('M' + f1(hx + 5 * s) + ' ' + f1(hy - 1 * s) + 'q' + f1(5 * s) + ' ' + f1(-6 * s) + ' ' + f1(11 * s) + ' ' + f1(0) + 'z');
    if (p.crest === 'ridge') o += P('M' + f1(hx + 6 * s) + ' ' + f1(hy - 3.5 * s) + 'q' + f1(6 * s) + ' ' + f1(-6 * s) + ' ' + f1(12 * s) + ' ' + f1(0) + 'z');
    if (p.crest === 'fan') o += P('M' + f1(hx + 4 * s) + ' ' + f1(hy - 3 * s) + 'q' + f1(2 * s) + ' ' + f1(-9 * s) + ' ' + f1(8 * s) + ' ' + f1(-2 * s) + 'z');
    if (p.sail) { var fan = ''; for (var i = 0; i < 12; i++) { var q = along(back.concat([[26 * s, -8]]), i / 11), h2 = 12 * Math.sin(Math.PI * (i / 11) * .9 + .15) * s; fan += L(q[0] - 8 * s, q[1], q[0] - 8 * s, q[1] - h2, .9, D); } o = '<path d="M' + f1(-12 * s) + ' ' + f1(-1) + 'Q' + f1(4 * s) + ' ' + f1(-22 * s) + ' ' + f1(20 * s) + ' ' + f1(-6 * s) + 'Z" fill="' + SH + '" stroke="' + D + '" stroke-width=".5"/>' + fan + o; }
    return o;
  };
  K.raptor = function (p) { /* light feathered biped with sickle claw */
    var s = p.s, o = '', pts = [[-42 * s, 3], [-24 * s, 1], [-4 * s, 0], [12 * s, -3], [22 * s, -8]];
    if (p.wings4) o += P('M-4 -2L-26 -16L-30 -9L-12 3z', SH) + P('M-4 2L-22 17L-28 11L-10 5z', SH);
    o += spine(pts, 24, 1.8 * s, .8 * s, 1.4) + ribs([[-2 * s, 0], [14 * s, -3]], 0, 1, 6, 5 * s, 1);
    if (p.plume) o += P('M-40 3L-52 -4L-50 7z', SH) + P('M-40 3L-50 12L-47 1z', SH);
    o += limb(-3 * s, 2, 11 * s, 11 * s, 70, 30, 2.4 * s) + limb(0, 0, 10 * s, 10 * s, 75, 25, 2 * s) + poly([[-3 * s + 14, 22 * s], [-3 * s + 20 * s * .5, 24 * s], [-3 * s + 12, 24 * s]], '#f4efe2');
    o += P('M-4 -1l' + f1(16 * s) + ' ' + f1(-10 * s) + 'l' + f1(2) + ' ' + f1(2 * s) + 'z', SH) + P('M10 -4l' + f1(14 * s) + ' ' + f1(-12 * s) + 'l' + f1(2) + ' ' + f1(2 * s) + 'z', SH);
    var hx = 22 * s, hy = -9 * s;
    o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(5 * s) + ' ' + f1(-3 * s) + 'l' + f1(7 * s) + ' ' + f1(1.2 * s) + 'l' + f1(.6) + ' ' + f1(2.4 * s) + 'l' + f1(-7 * s) + ' ' + f1(1.4 * s) + 'l' + f1(-5 * s) + ' ' + f1(2.4 * s) + 'z') + teeth(hx + 5 * s, hy + 0.7 * s, 6, 1.1 * s, 1.5 * s) + eye(hx + 5 * s, hy - 1 * s, 1 * s);
    if (p.crest) o += P('M' + f1(hx + 6 * s) + ' ' + f1(hy - 3.2 * s) + 'q' + f1(3 * s) + ' ' + f1(-6 * s) + ' ' + f1(7 * s) + ' ' + f1(-1.5 * s) + 'z');
    return o;
  };
  K.runner = function (p) { /* ornithomimid / oviraptorosaur: long legs, small beaked head */
    var s = p.s, o = '', pts = [[-42 * s, 3], [-20 * s, 1], [0, -1], [12 * s, -6], [20 * s, -14 * s]];
    o += spine([[-42 * s, 3], [-20 * s, 1], [0, 0], [10 * s, -4]], 18, 2 * s, 1 * s, 1.4) + spine([[10 * s, -4], [16 * s, -12 * s], [24 * s, -14 * s]], 8, 1 * s, .7 * s, 1) + ribs([[-2 * s, 0], [10 * s, -3]], 0, 1, 6, 6 * s, 1);
    o += limb(-3 * s, 2, 15 * s, 15 * s, 62, 28, 2.4 * s) + limb(0, 0, 14 * s, 14 * s, 68, 24, 2 * s) + limb(9 * s, -3, 11 * s, 8 * s, 75, 20, 1 * s);
    if (p.claws) o += L(9 * s, 0, 9 * s + 6, 18 * s, 1.1, '#f4efe2') + L(12 * s, 0, 14 * s + 6, 19 * s, 1.1, '#f4efe2');
    var hx = 24 * s, hy = -14 * s; o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(4 * s) + ' ' + f1(-2.4 * s) + 'l' + f1(p.beak * s) + ' ' + f1(.8 * s) + 'l' + f1(-.4) + ' ' + f1(1.8 * s) + 'l' + f1(-p.beak * s) + ' ' + f1(.6 * s) + 'l' + f1(-3 * s) + ' ' + f1(2 * s) + 'z') + eye(hx + 3 * s, hy - .6 * s, .8 * s);
    if (p.crest) o += P('M' + f1(hx + 2 * s) + ' ' + f1(hy - 2 * s) + 'q' + f1(3 * s) + ' ' + f1(-8 * s) + ' ' + f1(6 * s) + ' ' + f1(0) + 'z');
    if (p.fan) o += P('M-40 3L-52 -3L-50 8z', SH);
    return o;
  };
  K.sauropod = function (p) {
    var s = p.s, o = '', hipx = -6 * s, nk = p.neck, tail = [[-44 * s, 7], [-26 * s, 4], [hipx, 0]], body = [[hipx, 0], [10 * s, -1]], neck = [[10 * s, -1], [18 * s, -4 - nk * 4], [26 * s, -6 - nk * 9], [33 * s, -10 - nk * 12]];
    o += spine(tail, 24, 2.3 * s, 1 * s, 1.8) + ribs([[hipx, 0], [10 * s, -1]], 0, 1, 9, 8 * s, 1) + spine(body, 5, 2.5 * s, 2.5 * s, 3) + spine(neck, 12 + p.n2, 2.2 * s, .9 * s, 1.5);
    if (p.spines) for (var i = 0; i < 9; i++) { var q = along(neck, i / 8); o += L(q[0], q[1], q[0] + 1, q[1] - p.spines * (1 + (8 - i) * .05), .9, D); }
    o += limb(-8 * s, 0, 8 * s, 9 * s, 85, 5, 3 * s * p.leg) + limb(-4 * s, 2, 8 * s, 9 * s, 90, 0, 3 * s * p.leg) + limb(9 * s, 0, 8 * s, 8 * s, 85, 8, 2.8 * s * p.leg) + limb(12 * s, 2, 8 * s, 8 * s, 90, 0, 2.8 * s * p.leg);
    var h = neck[neck.length - 1]; o += P('M' + f1(h[0]) + ' ' + f1(h[1]) + 'l' + f1(5 * s * p.snout) + ' ' + f1(-1.4) + 'l' + f1(2.4) + ' ' + f1(2.4) + 'l' + f1(-5 * s * p.snout) + ' ' + f1(1.6) + 'z') + eye(h[0] + 2, h[1] - .3, .7) + teeth(h[0] + 3, h[1] + 1.4, 4, 1, 1.4);
    if (p.wide) o += poly([[h[0] + 3, h[1] - 1.6], [h[0] + 7, h[1] - 4], [h[0] + 7, h[1] + 4], [h[0] + 3, h[1] + 2]]);
    return o;
  };
  K.ceratopsian = function (p) {
    var s = p.s, o = '', pts = [[-40 * s, 5], [-22 * s, 2], [0, 0], [14 * s, -1]];
    o += spine(pts, 22, 2.4 * s, 1.3 * s, 2) + ribs([[-14 * s, 1], [12 * s, 0]], 0, 1, 9, 9 * s, 1);
    o += limb(-8 * s, 3, 9 * s, 9 * s, 80, 10, 3 * s) + limb(-4 * s, 3, 9 * s, 9 * s, 85, 5, 3 * s) + limb(10 * s, 2, 8 * s, 8 * s, 80, 10, 2.8 * s) + limb(13 * s, 3, 8 * s, 8 * s, 85, 5, 2.8 * s);
    var hx = 20 * s, hy = -2 * s;
    o += P('M' + f1(hx - 2 * s) + ' ' + f1(hy - p.frill * s) + 'q' + f1(-4 * s) + ' ' + f1(p.frill * 1.1 * s) + ' ' + f1(0) + ' ' + f1(p.frill * 2.1 * s) + 'l' + f1(7 * s) + ' ' + f1(-4 * s) + 'l' + f1(0) + ' ' + f1(-p.frill * 1.4 * s) + 'z', SH);
    for (var i = 0; i < p.studs; i++) { var a = -p.frill + (i + .5) * (p.frill * 2 / p.studs); o += C(hx - 4.5 * s, hy + a * s, 1 * s); }
    o += P('M' + f1(hx) + ' ' + f1(hy - 3 * s) + 'l' + f1(9 * s) + ' ' + f1(-1 * s) + 'l' + f1(7 * s * p.snout) + ' ' + f1(3 * s) + 'l' + f1(-3 * s) + ' ' + f1(4 * s) + 'l' + f1(-13 * s) + ' ' + f1(0) + 'z') + eye(hx + 6 * s, hy - 1 * s, 1 * s);
    if (p.nose) o += poly([[hx + 14 * s, hy - 1 * s], [hx + 17 * s, hy - 7 * s * p.nose], [hx + 18.5 * s, hy - .6 * s]]);
    if (p.nobump) o += E(hx + 15 * s, hy - 1.6 * s, 2.4 * s, 2 * s, 0);
    for (i = 0; i < p.brow; i++) o += poly([[hx + 4 * s + i * 1.6, hy - 3 * s], [hx + 6.5 * s + i * 1.6 + (p.brow > 2 ? 0 : 1.4), hy - 3 * s - 11 * s * p.bl], [hx + 8 * s + i * 1.6, hy - 2.4 * s]]);
    return o;
  };
  K.stegosaur = function (p) {
    var s = p.s, o = '', pts = [[-42 * s, 6], [-24 * s, 3], [-6 * s, -3], [10 * s, -1], [20 * s, 5], [28 * s, 8]];
    o += spine(pts, 24, 2.4 * s, 1 * s, 2) + ribs([[-14 * s, 0], [8 * s, -1]], 0, 1, 8, 8 * s, 1);
    for (var i = 0; i < p.plates; i++) { var q = along(pts, .22 + .5 * (i / Math.max(1, p.plates - 1))), h = p.ph * Math.sin(Math.PI * (.15 + .7 * i / Math.max(1, p.plates - 1))) + 3; o += poly([[q[0] - 3.4, q[1] - 2], [q[0] - 1.6, q[1] - 2 - h], [q[0] + 1.4, q[1] - 2 - h * .9], [q[0] + 3.4, q[1] - 2]], SH); }
    for (i = 0; i < p.tspikes; i++) { var t = along(pts, .06 + i * .045); o += poly([[t[0] - 1.4, t[1] + 1], [t[0] + 1.2, t[1] + 7 * p.sp], [t[0] + 2, t[1] + 1]], '#f4efe2'); }
    o += limb(-8 * s, 3, 8 * s, 8 * s, 85, 5, 3 * s) + limb(-4 * s, 4, 8 * s, 8 * s, 90, 0, 3 * s) + limb(14 * s, 4, 6 * s, 6 * s, 85, 8, 2.2 * s) + limb(17 * s, 5, 6 * s, 6 * s, 90, 0, 2.2 * s);
    o += P('M' + f1(28 * s) + ' ' + f1(7 * s) + 'l' + f1(7 * s) + ' ' + f1(1 * s) + 'l' + f1(4 * s) + ' ' + f1(2 * s) + 'l' + f1(-1) + ' ' + f1(2) + 'l' + f1(-10 * s) + ' ' + f1(-1) + 'z') + eye(33 * s, 8.4 * s, .7);
    return o;
  };
  K.ankylosaur = function (p) {
    var s = p.s, o = '', pts = [[-40 * s, 6], [-24 * s, 3], [0, 0], [18 * s, 1], [28 * s, 3]];
    o += P('M' + f1(-16 * s) + ' ' + f1(-12 * s) + 'Q' + f1(4 * s) + ' ' + f1(-18 * s) + ' ' + f1(22 * s) + ' ' + f1(-10 * s) + 'L' + f1(24 * s) + ' ' + f1(12 * s) + 'Q' + f1(4 * s) + ' ' + f1(18 * s) + ' ' + f1(-16 * s) + ' ' + f1(12 * s) + 'Z', SH);
    for (var i = 0; i < p.rows; i++) for (var j = 0; j < 4; j++) o += E(-12 * s + i * 7 * s, -9 * s + j * 6.4 * s, 2.2 * s, 2.2 * s, 0);
    for (i = 0; i < p.spk; i++) o += poly([[-14 * s + i * 9 * s, -13 * s], [-12.4 * s + i * 9 * s, -18 * s], [-10.8 * s + i * 9 * s, -13 * s]], '#f4efe2') + poly([[-14 * s + i * 9 * s, 13 * s], [-12.4 * s + i * 9 * s, 18 * s], [-10.8 * s + i * 9 * s, 13 * s]], '#f4efe2');
    o += spine([[-40 * s, 6], [-22 * s, 3], [-14 * s, 0]], 14, 1.6 * s, .8 * s, 1);
    if (p.club) o += E(-44 * s, 6, 5 * s, 4 * s, 0) + E(-38 * s, 6, 3 * s, 2.4 * s, 0);
    o += P('M' + f1(24 * s) + ' ' + f1(-5 * s) + 'l' + f1(9 * s) + ' ' + f1(-2 * s) + 'l' + f1(4 * s) + ' ' + f1(5 * s) + 'l' + f1(-9 * s) + ' ' + f1(5 * s) + 'z') + eye(31 * s, -4 * s, .9) + poly([[24 * s, -4 * s], [22 * s, -8 * s], [26 * s, -6 * s]], '#f4efe2');
    return o;
  };
  K.hadrosaur = function (p) {
    var s = p.s, o = '', pts = [[-44 * s, 5], [-26 * s, 3], [-4 * s, 0], [12 * s, -3], [24 * s, -9]];
    if (p.sail) { for (var i = 0; i < 10; i++) { var q = along(pts.slice(1, 4), i / 9); o += L(q[0], q[1], q[0], q[1] - 3 - 9 * Math.sin(Math.PI * i / 9), .9, D); } o = P('M-24 0Q-8 -16 10 -3Z', SH) + o; }
    o += spine(pts, 26, 2.5 * s, 1.1 * s, 2) + ribs([[-4 * s, 0], [14 * s, -3]], 0, 1, 8, 8 * s, 1);
    o += limb(-4 * s, 3, 13 * s, 13 * s, 62, 28, 3.2 * s) + limb(0, 1, 12 * s, 12 * s, 70, 20, 2.8 * s) + limb(13 * s, -2, 9 * s, 8 * s, 78, 15, 1.7 * s);
    var hx = 24 * s, hy = -9 * s;
    o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(5 * s) + ' ' + f1(-3.6 * s) + 'l' + f1(9 * s) + ' ' + f1(.6 * s) + 'l' + f1(2 * s) + ' ' + f1(2.6 * s) + 'l' + f1(-10 * s) + ' ' + f1(1.6 * s) + 'l' + f1(-6 * s) + ' ' + f1(3 * s) + 'z') + eye(hx + 5 * s, hy - 1.2 * s, 1 * s) + E(hx + 14 * s, hy + .8 * s, 3 * s, 1.6 * s, 0);
    if (p.crest === 'tube') o += P('M' + f1(hx + 4 * s) + ' ' + f1(hy - 3 * s) + 'Q' + f1(hx - 14 * s) + ' ' + f1(hy - 16 * s) + ' ' + f1(hx - 20 * s) + ' ' + f1(hy - 4 * s) + 'L' + f1(hx - 16 * s) + ' ' + f1(hy - 3 * s) + 'Q' + f1(hx - 12 * s) + ' ' + f1(hy - 9 * s) + ' ' + f1(hx + 2 * s) + ' ' + f1(hy - 1 * s) + 'Z');
    if (p.crest === 'dome') o += P('M' + f1(hx + 3 * s) + ' ' + f1(hy - 2.8 * s) + 'q' + f1(3 * s) + ' ' + f1(-9 * s) + ' ' + f1(8 * s) + ' ' + f1(-1 * s) + 'z');
    if (p.crest === 'axe') o += P('M' + f1(hx + 4 * s) + ' ' + f1(hy - 3 * s) + 'l' + f1(-2 * s) + ' ' + f1(-10 * s) + 'l' + f1(9 * s) + ' ' + f1(8 * s) + 'z');
    if (p.crest === 'spike') o += poly([[hx + 5 * s, hy - 3 * s], [hx + 2 * s, hy - 12 * s], [hx + 7 * s, hy - 3 * s]]);
    return o;
  };
  K.pachy = function (p) { var s = p.s, o = K.hadrosaur({ s: s, sail: 0, crest: 'none' }), hx = 24 * s, hy = -9 * s; o += E(hx + 5 * s, hy - 4.2 * s, 5 * s, 4 * s, -10); for (var i = 0; i < p.knobs; i++) o += C(hx + 11 * s + i * .01, hy - 1 * s + i * 2 - p.knobs, 1.1 * s) + C(hx - 1 * s, hy - 2 * s + i * 1.6, 1 * s); return o; };
  K.avian = function (p) { /* early birds, with wings spread */
    var s = p.s, o = '';
    o += P('M-2 -3L-14 -22L-30 -20L-24 -12L-30 -8L-4 3Z', SH) + P('M-2 3L-14 22L-30 20L-24 12L-30 8L-4 -3Z', SH);
    for (var i = 0; i < 6; i++) o += L(-2 - i * 4.4, -3 - i * 3, -9 - i * 4.8, -17 - i * 1.2, .8, D) + L(-2 - i * 4.4, 3 + i * 3, -9 - i * 4.8, 17 + i * 1.2, .8, D);
    if (p.tail === 'long') o += spine([[-6, 0], [-44, 1]], 16, 1.2, .6, 1) + P('M-18 0L-44 -6L-44 8Z', SH);
    else o += P('M-6 -2L-24 -4L-22 6L-6 2Z', SH);
    o += E(4 * s, 0, 11 * s, 4.6 * s, 0) + ribs([[-4, 0], [10, 0]], 0, 1, 5, 4, 1);
    o += P('M' + f1(14 * s) + ' ' + f1(-2) + 'l' + f1(7 * s * p.beak) + ' ' + f1(-1) + 'l' + f1(5 * s * p.beak) + ' ' + f1(2) + 'l' + f1(-5 * s * p.beak) + ' ' + f1(1.6) + 'l' + f1(-7 * s * p.beak) + ' ' + f1(0) + 'z') + eye(17 * s, -1.2, .8);
    if (p.teeth) o += teeth(21 * s, 0, 5, 1.2, 1.4);
    if (p.crown) o += P('M14 -3q-2 -8 6 -6z');
    return o;
  };
  K.pterosaur = function (p) {
    var s = p.s, o = '', span = p.span;
    o += P('M-4 -3L-12 ' + f1(-span * .45) + 'L' + f1(-12 - span * .55) + ' ' + f1(-span * .5) + 'L-16 -6Z', SH) + P('M-4 3L-12 ' + f1(span * .45) + 'L' + f1(-12 - span * .55) + ' ' + f1(span * .5) + 'L-16 6Z', SH);
    for (var i = 0; i < 4; i++) { o += L(-5 - i * 1.5, -3, -12 - i * (span * .13), -span * .46 + i * 1.2, .6, D) + L(-5 - i * 1.5, 3, -12 - i * (span * .13), span * .46 - i * 1.2, .6, D); }
    o += L(-4, -3, -12, -span * .46, 1.6, D) + L(-4, 3, -12, span * .46, 1.6, D) + L(-4, -3, -12, -span * .46, .9) + L(-4, 3, -12, span * .46, .9);
    if (p.tail) o += spine([[-6, 0], [-30, 2], [-40, 0]], 12, .9, .4, .8) + poly([[-40, 0], [-46, -4], [-46, 4]], SH);
    o += E(0, 0, 8 * s, 3.2 * s, 0) + ribs([[-4, 0], [6, 0]], 0, 1, 4, 3, 1);
    var hx = 8 * s; o += P('M' + f1(hx) + ' ' + f1(-2) + 'l' + f1(p.head * s) + ' ' + f1(-.4) + 'l' + f1(1) + ' ' + f1(1.4) + 'l' + f1(-p.head * s) + ' ' + f1(1.2) + 'l' + f1(-5) + ' ' + f1(1) + 'z') + eye(hx + 3, -1.4, .7);
    if (p.crest) o += P('M' + f1(hx + 1) + ' ' + f1(-2.4) + 'q' + f1(-p.crest * .5) + ' ' + f1(-p.crest * .5) + ' ' + f1(-p.crest) + ' ' + f1(-p.crest * .15) + 'l' + f1(p.crest * .8) + ' ' + f1(p.crest * .35) + 'z');
    if (p.teeth) o += teeth(hx + 5, -.4, 6, 1.4, 1.5);
    return o;
  };
  K.swimmer = function (p) { /* ichthyosaur */
    var s = p.s, o = '';
    o += P('M-34 -2Q-44 -14 -46 -16Q-40 -4 -44 0Q-40 4 -46 16Q-44 14 -34 2Z', SH);
    o += P('M-34 0Q-14 -11 8 -6Q22 -2 34 -1L36 1Q22 2 8 6Q-14 11 -34 0Z') + spine([[-34, 0], [-6, 0], [14, 0]], 22, 1.8, 1, 1.4) + ribs([[-22, 0], [8, 0]], 0, 1, 10, 6.5, 1);
    o += P('M-4 -5L-8 -12L4 -6Z', SH) + P('M2 4L-6 15L8 5Z', SH) + P('M-12 5L-18 10L-8 6Z', SH);
    o += P('M34 -1l' + f1(14 * p.snout) + ' ' + f1(.2) + 'l0 1.6l' + f1(-14 * p.snout) + ' ' + f1(.6) + 'z') + teeth(36, 1, 10, 1.1 * p.snout, 1.2) + E(33, -1.2, 3.4, 2.2, 0) + eye(34, -1.4, 1.5);
    return o;
  };
  K.plesiosaur = function (p) {
    var s = p.s, o = '', neckN = p.neck;
    o += P('M-34 0L-44 -3L-44 3Z', SH) + E(-8, 0, 17, 9, 0) + ribs([[-18, 0], [2, 0]], 0, 1, 8, 7, 1) + spine([[-8, 0], [-20, 0], [-36, 0]], 10, 1.4, .7, 1);
    var neck = [[8, 0], [16, -4 * neckN], [26, -2 * neckN], [34, 3 * neckN]]; o += spine(neck, 12 + p.n2, 1.8, 1, 1.4);
    o += P('M-8 -6L-18 -22L-4 -20L4 -7Z', SH) + P('M-8 6L-18 22L-4 20L4 7Z', SH) + P('M-22 -4L-34 -14L-28 -5Z', SH) + P('M-22 4L-34 14L-28 5Z', SH);
    for (var i = 0; i < 5; i++) o += L(-8 - i * 2.4, -7 - i * 2.8, -12 - i * 2.4, -20, .5, D) + L(-8 - i * 2.4, 7 + i * 2.8, -12 - i * 2.4, 20, .5, D);
    var h = neck[3]; o += P('M' + f1(h[0]) + ' ' + f1(h[1]) + 'l' + f1(p.skull) + ' ' + f1(-1.5) + 'l' + f1(p.skull * .8) + ' ' + f1(.6) + 'l0 ' + f1(2) + 'l' + f1(-p.skull * .8) + ' ' + f1(.8) + 'l' + f1(-p.skull) + ' ' + f1(1.5) + 'z') + teeth(h[0] + p.skull * .9, h[1] + .6, 6, p.skull * .12, 1.5) + eye(h[0] + 3, h[1] - .4, .9);
    return o;
  };
  K.mosasaur = function (p) {
    var s = p.s, o = '';
    o += P('M-40 0Q-46 -10 -44 -14Q-48 -4 -52 0Q-48 6 -44 14Q-46 10 -40 0Z', SH) + spine([[-40, 0], [-30, -6], [-16, 4], [0, -2], [14, 0], [22, 0]], 34, 1.9, 1, 1.4) + ribs([[-14, 2], [6, -1]], 0, 1, 8, 5, 1);
    o += P('M-2 3L-6 11L4 5Z', SH) + P('M8 2L6 10L14 4Z', SH);
    o += P('M22 -4l' + f1(16 * p.snout) + ' ' + f1(.8) + 'l' + f1(1) + ' ' + f1(2.2) + 'l' + f1(-16 * p.snout) + ' ' + f1(1.6) + 'l' + f1(-3) + ' ' + f1(2) + 'z') + teeth(24, .4, 9, 1.4 * p.snout, 1.6) + teeth(24, 3.6, 8, 1.4 * p.snout, -1.5) + eye(26, -2, 1.2);
    return o;
  };
  K.turtle = function (p) { var s = p.s, o = ''; o += E(0, 0, 24 * s, 16 * s, 0) + E(0, 0, 20 * s, 12 * s, 0).replace(B, SH); for (var i = -2; i <= 2; i++) o += L(i * 7 * s, -12 * s, i * 7 * s, 12 * s, .6, D); o += L(-18 * s, 0, 18 * s, 0, .8, D); o += P('M-24 -4L-36 -22L-26 -20L-18 -12Z', SH) + P('M-24 4L-36 22L-26 20L-18 12Z', SH) + P('M18 -10L34 -22L28 -8Z', SH) + P('M18 10L34 22L28 8Z', SH) + E(30 * s, 0, 7 * s, 4.4 * s, 0) + eye(33 * s, -1.4, 1) + (p.beak ? poly([[36 * s, -1], [42 * s, 1], [36 * s, 3]]) : ''); if (p.spk) for (i = -2; i <= 2; i++) o += poly([[i * 7 * s - 1.2, -16 * s], [i * 7 * s, -20 * s], [i * 7 * s + 1.2, -16 * s]], '#f4efe2'); return o; };
  K.whale = function (p) { var s = p.s, o = ''; o += spine([[-44, 2], [-20, 0], [10, 0], [26, -1]], p.vert, 2.2, 1.2, 1.4) + ribs([[-14, 0], [14, 0]], 0, 1, 8, 6, 1); if (p.legs) o += limb(-10, 2, 7, 7, 80, 10, 1.8) + limb(10, 2, 7, 7, 80, 10, 1.8); o += P('M-44 2L-52 -6L-50 4L-52 10Z', SH); o += P('M26 -3l' + f1(14 * p.snout) + ' ' + f1(.6) + 'l0 ' + f1(2.4) + 'l' + f1(-14 * p.snout) + ' ' + f1(1.4) + 'l' + f1(-3) + ' ' + f1(1.6) + 'z') + teeth(28, .6, 9, 1.4 * p.snout, 1.8) + eye(30, -1.4, 1.1); return o; };
  K.cat = function (p) { /* sabre-tooth, quadruped */
    var s = p.s, o = '', pts = [[-34 * s, 3], [-20 * s, 0], [0, -1], [14 * s, 0]];
    o += spine(pts, 18, 2 * s, 1.6 * s, 2) + ribs([[-12 * s, 0], [12 * s, 0]], 0, 1, 8, 7 * s, 1) + spine([[-34 * s, 3], [-42 * s, 7 * s], [-46 * s, 10 * s]], p.tail, 1.2, .7, 1);
    o += limb(-16 * s, 2, 9 * s, 9 * s, 70, 30, 3 * s) + limb(-12 * s, 3, 9 * s, 9 * s, 80, 10, 2.4 * s) + limb(10 * s, 2, 9 * s, 9 * s, 80, 10, 2.6 * s) + limb(14 * s, 3, 9 * s, 9 * s, 85, 5, 2.4 * s);
    var hx = 16 * s, hy = -4 * s; o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(6 * s) + ' ' + f1(-3 * s) + 'l' + f1(7 * s) + ' ' + f1(1 * s) + 'l' + f1(1 * s) + ' ' + f1(4 * s) + 'l' + f1(-7 * s) + ' ' + f1(2 * s) + 'l' + f1(-6 * s) + ' ' + f1(2.4 * s) + 'z') + eye(hx + 6 * s, hy - .6 * s, 1) + poly([[hx + 9 * s, hy + 1.6 * s], [hx + 9.4 * s + 1, hy + 1.6 * s + p.fang * s], [hx + 10.8 * s, hy + 1.6 * s]], '#f4efe2') + poly([[hx + 7 * s, hy + 1.8 * s], [hx + 7.4 * s + 1, hy + 1.8 * s + p.fang * s * .9], [hx + 8.6 * s, hy + 1.8 * s]], '#f4efe2');
    if (p.pouch) o += poly([[hx + 8 * s, hy + 4 * s], [hx + 9 * s, hy + 9 * s], [hx + 11 * s, hy + 4 * s]], '#f4efe2');
    return o;
  };
  K.proboscid = function (p) {
    var s = p.s, o = '', pts = [[-28 * s, 0], [-10 * s, -2], [10 * s, -1]];
    o += E(-4 * s, -1, 24 * s, 11 * s, 0) + ribs([[-16 * s, -1], [10 * s, -1]], 0, 1, 8, 8 * s, 1) + spine([[-30 * s, -1], [-24 * s, 0], [-14 * s, -1]], 9, 2, 1.4, 1.4);
    o += limb(-12 * s, 6, 9 * s, 8 * s, 85, 5, 4 * s) + limb(-6 * s, 8, 9 * s, 8 * s, 90, 0, 4 * s) + limb(10 * s, 6, 9 * s, 8 * s, 85, 5, 3.6 * s) + limb(14 * s, 8, 9 * s, 8 * s, 90, 0, 3.6 * s);
    var hx = 20 * s; o += E(hx + 4 * s, -2, 8 * s, 7 * s, 0) + eye(hx + 6 * s, -4, 1.1);
    if (p.dome) o += E(hx + 2 * s, -8 * s, 6 * s, 4 * s, 0);
    var t = p.tusk; o += P('M' + f1(hx + 9 * s) + ' ' + f1(1) + 'q' + f1(t * 6 * s) + ' ' + f1(10 * s) + ' ' + f1(t * 14 * s) + ' ' + f1(-2 * s) + 'q' + f1(-t * 3 * s) + ' ' + f1(6 * s) + ' ' + f1(-t * 12 * s) + ' ' + f1(-3 * s) + 'z', '#f4efe2') + P('M' + f1(hx + 9 * s) + ' ' + f1(-3) + 'q' + f1(t * 6 * s) + ' ' + f1(-10 * s) + ' ' + f1(t * 14 * s) + ' ' + f1(2 * s) + 'q' + f1(-t * 3 * s) + ' ' + f1(-6 * s) + ' ' + f1(-t * 12 * s) + ' ' + f1(3 * s) + 'z', '#f4efe2');
    if (p.trunk) o += spine([[hx + 10 * s, 0], [hx + 16 * s, 6], [hx + 14 * s, 14]], 8, 1.4, .8, 1.4);
    if (p.shovel) o += poly([[hx + 8 * s, 1], [hx + 22 * s, 4], [hx + 22 * s, -4], [hx + 8 * s, -1]], '#f4efe2');
    return o;
  };
  K.armoured = function (p) { var s = p.s, o = ''; o += E(0, 0, 22 * s, 14 * s, 0) + E(0, 0, 18 * s, 10 * s, 0).replace(B, SH); for (var i = -3; i <= 3; i++) for (var j = -2; j <= 2; j++) o += '<polygon points="' + f1(i * 5.4 * s) + ',' + f1(j * 4.6 * s - 2.4) + ' ' + f1(i * 5.4 * s + 2.6) + ',' + f1(j * 4.6 * s) + ' ' + f1(i * 5.4 * s) + ',' + f1(j * 4.6 * s + 2.4) + ' ' + f1(i * 5.4 * s - 2.6) + ',' + f1(j * 4.6 * s) + '" fill="none" stroke="' + D + '" stroke-width=".5"/>'; o += E(-24 * s, 0, 5 * s, 4 * s, 0) + (p.tail === 'mace' ? P('M-28 0L-44 0', 'none') + E(-46 * s, 0, 6 * s, 5 * s, 0) + [0, 1, 2, 3, 4].map(function (i) { return poly([[-46 * s + Math.cos(i * 1.256) * 5 * s, Math.sin(i * 1.256) * 5 * s], [-46 * s + Math.cos(i * 1.256) * 9 * s, Math.sin(i * 1.256) * 9 * s], [-46 * s + Math.cos(i * 1.256 + .3) * 5 * s, Math.sin(i * 1.256 + .3) * 5 * s]], '#f4efe2'); }).join('') : L(-24 * s, 0, -46 * s, 0, 3, D)) + E(26 * s, 0, 6 * s, 4.6 * s, 0) + eye(29 * s, -1.6, 1); return o; };
  K.sloth = function (p) { var s = p.s, o = '', pts = [[-28 * s, 4], [-10 * s, 0], [8 * s, -4]]; o += E(-6 * s, 0, 22 * s, 11 * s, 0) + ribs([[-16 * s, 0], [8 * s, 0]], 0, 1, 8, 7 * s, 1) + spine([[-28 * s, 4], [-42 * s, 8]], 8, 1.8, 1, 1.4) + limb(-12 * s, 5, 8 * s, 8 * s, 80, 10, 3.6 * s) + limb(12 * s, 5, 9 * s, 8 * s, 70, 25, 3.2 * s) + L(12 * s + 5, 5 + 14, 12 * s + 8, 5 + 17, 1.2, '#f4efe2') + L(12 * s + 3, 5 + 14, 12 * s + 5, 5 + 18, 1.2, '#f4efe2') + E(24 * s, -4, 6 * s, 4.6 * s, 0) + eye(27 * s, -5, 1); return o; };
  K.hoof = function (p) { /* hoofed, antlered or horned quadruped */
    var s = p.s, o = '', pts = [[-30 * s, 0], [-10 * s, -1], [10 * s, -1]];
    o += E(-6 * s, 0, 22 * s, 8 * s, 0) + ribs([[-16 * s, 0], [8 * s, 0]], 0, 1, 7, 6 * s, 1) + spine([[-28 * s, 0], [-38 * s, 4]], 7, 1.4, .8, 1);
    o += limb(-14 * s, 5, 10 * s * p.leg, 9 * s * p.leg, 85, 5, 2.4 * s) + limb(-9 * s, 6, 10 * s * p.leg, 9 * s * p.leg, 90, 0, 2.4 * s) + limb(8 * s, 5, 10 * s * p.leg, 9 * s * p.leg, 85, 5, 2.2 * s) + limb(12 * s, 6, 10 * s * p.leg, 9 * s * p.leg, 90, 0, 2.2 * s);
    var nk = [[14 * s, -2], [22 * s, -8 * p.neck], [27 * s, -10 * p.neck]]; o += spine(nk, 7, 1.8, 1.1, 1.6);
    var hx = nk[2][0], hy = nk[2][1]; o += P('M' + f1(hx) + ' ' + f1(hy) + 'l' + f1(5 * s) + ' ' + f1(-2 * s) + 'l' + f1(8 * s * p.snout) + ' ' + f1(1.6 * s) + 'l' + f1(.6) + ' ' + f1(2.6 * s) + 'l' + f1(-8 * s * p.snout) + ' ' + f1(1 * s) + 'l' + f1(-5 * s) + ' ' + f1(1.4 * s) + 'z') + eye(hx + 4 * s, hy - .6, .9) + teeth(hx + 6 * s, hy + 2 * s, 4, 1.3, 1.4, 1);
    if (p.antler) { for (var i = 0; i < p.antler; i++) { var ax = hx + 1 * s + i * 1.4; o += P('M' + f1(ax) + ' ' + f1(hy - 1 * s) + 'q' + f1(-4 * s) + ' ' + f1(-10 * s - i * 2) + ' ' + f1(-12 * s - i * 3) + ' ' + f1(-14 * s) + 'l' + f1(2) + ' ' + f1(2) + 'q' + f1(8 * s) + ' ' + f1(4 * s) + ' ' + f1(10 * s - i * 2) + ' ' + f1(10 * s) + 'z', B) + L(ax - 5 * s, hy - 6 * s - i, ax - 8 * s, hy - 14 * s - i, .9, B); } }
    if (p.horn) o += poly([[hx + 8 * s, hy - 1 * s], [hx + 12 * s, hy - 13 * s * p.horn], [hx + 11 * s, hy - 1 * s]], '#f4efe2');
    if (p.horn2) o += poly([[hx + 2 * s, hy - 1.4 * s], [hx - 1 * s, hy - 9 * s], [hx + 4 * s, hy - 1.4 * s]], '#f4efe2');
    if (p.tusk) o += poly([[hx + 9 * s, hy + 3 * s], [hx + 10 * s, hy + 9 * s], [hx + 11 * s, hy + 3 * s]], '#f4efe2');
    if (p.hump) o += E(8 * s, -9 * s, 6 * s, 3 * s, 0);
    return o;
  };
  K.small = function (p) { var s = p.s, o = '', pts = [[-26 * s, 2], [-10 * s, 0], [8 * s, -1]]; o += spine([[-26 * s, 3], [-34 * s, 5], [-42 * s, 3]], 10, 1, .5, .8) + E(-6 * s, 0, 14 * s, 6.4 * s, 0) + ribs([[-12 * s, 0], [4 * s, 0]], 0, 1, 7, 5 * s, 1) + limb(-10 * s, 4, 6 * s, 6 * s, 70, 30, 2 * s) + limb(6 * s, 4, 6 * s, 6 * s, 80, 20, 1.8 * s) + P('M' + f1(8 * s) + ' ' + f1(-3 * s) + 'l' + f1(5 * s) + ' ' + f1(-1 * s) + 'l' + f1(8 * s * p.snout) + ' ' + f1(1.6) + 'l' + f1(-8 * s * p.snout) + ' ' + f1(2.6) + 'l' + f1(-5 * s) + ' ' + f1(1) + 'z') + eye(14 * s, -3.4, .9) + teeth(14 * s, -.4, 5, 1.2 * p.snout, 1.3); if (p.fur) o += P('M-20 -6q10 -6 22 -3', 'none'); if (p.wing) o += P('M-4 -4L-8 -22L-22 -14L-12 -2Z', SH) + P('M-4 4L-8 22L-22 14L-12 2Z', SH); return o; };
  K.sail = function (p) { /* Dimetrodon / Edaphosaurus */
    var s = p.s, o = '', pts = [[-40 * s, 4], [-22 * s, 2], [0, 0], [16 * s, -1]];
    for (var i = 0; i < 13; i++) { var q = along(pts, .15 + .5 * i / 12), h = 6 + 15 * s * Math.sin(Math.PI * i / 12) * p.sail; o += L(q[0], q[1], q[0] + p.cross * ((i % 2) ? 2 : -2), q[1] - h, .9, D) + (p.cross ? L(q[0] - 2, q[1] - h * .6, q[0] + 2, q[1] - h * .6, .6, D) : ''); }
    o = '<path d="M' + f1(-22 * s) + ' ' + f1(1) + 'Q' + f1(-6 * s) + ' ' + f1(-22 * s * p.sail - 6) + ' ' + f1(8 * s) + ' ' + f1(-1) + 'Z" fill="' + SH + '" stroke="' + D + '" stroke-width=".5"/>' + o;
    o += spine(pts, 22, 2 * s, 1.3 * s, 2) + ribs([[-14 * s, 1], [10 * s, 0]], 0, 1, 8, 8 * s, 1) + limb(-8 * s, 3, 7 * s, 8 * s, 60, 40, 2.6 * s) + limb(10 * s, 3, 7 * s, 8 * s, 60, 40, 2.4 * s) + limb(-4 * s, 3, 7 * s, 8 * s, 70, 30, 2.4 * s);
    var hx = 16 * s; o += P('M' + f1(hx) + ' ' + f1(-3) + 'l' + f1(5 * s) + ' ' + f1(-2 * s) + 'l' + f1(8 * s) + ' ' + f1(1) + 'l' + f1(1) + ' ' + f1(4 * s) + 'l' + f1(-8 * s) + ' ' + f1(1.4) + 'l' + f1(-6 * s) + ' ' + f1(1.6) + 'z') + teeth(hx + 5 * s, 0, 6, 1.4, 2) + eye(hx + 5 * s, -3, 1);
    return o;
  };
  K.therapsid = function (p) { var s = p.s, o = '', pts = [[-34 * s, 3], [-14 * s, 0], [8 * s, -1]]; o += spine([[-34 * s, 3], [-42 * s, 6]], 7, 1.2, .6, 1) + E(-8 * s, 0, 20 * s, 9 * s, 0) + ribs([[-18 * s, 0], [4 * s, 0]], 0, 1, 7, 6 * s, 1) + limb(-12 * s, 4, 7 * s, 8 * s, 65, 35, 3 * s) + limb(8 * s, 4, 7 * s, 8 * s, 65, 35, 2.8 * s) + P('M' + f1(14 * s) + ' ' + f1(-4 * s) + 'l' + f1(6 * s * p.head) + ' ' + f1(-2 * s) + 'l' + f1(8 * s * p.head) + ' ' + f1(1.4) + 'l' + f1(1) + ' ' + f1(4 * s) + 'l' + f1(-9 * s * p.head) + ' ' + f1(1.4) + 'l' + f1(-6 * s) + ' ' + f1(1.6) + 'z') + eye(19 * s, -4, 1) + (p.fang ? poly([[22 * s, 0], [23 * s, p.fang], [24 * s, 0]], '#f4efe2') : '') + teeth(22 * s, 0, 4, 1.4, 1.6); if (p.dome) o += E(18 * s, -7 * s, 5 * s, 3 * s, 0); if (p.horn) o += poly([[24 * s, -3], [26 * s, -9], [27 * s, -3]], '#f4efe2'); return o; };
  K.snake = function (p) { var o = '', pts = []; for (var i = 0; i <= 60; i++) { var t = i / 60; pts.push([-44 + t * 88, Math.sin(t * Math.PI * p.waves) * p.amp * (1 - t * .3)]); } o += spine(pts, p.n, 2.2 * p.thick, .6, 1.4 * p.thick); var h = pts[pts.length - 1]; o += P('M' + f1(h[0]) + ' ' + f1(h[1]) + 'l' + f1(4) + ' ' + f1(-3) + 'l' + f1(8) + ' ' + f1(.4) + 'l0 ' + f1(4) + 'l' + f1(-8) + ' ' + f1(.8) + 'z') + eye(h[0] + 4, h[1] - 1.4, 1) + teeth(h[0] + 5, h[1] + .6, 4, 1.2, 1.4); if (p.legs) o += limb(-24, 0, 5, 5, 80, 5, 1.4); return o; };
  K.croc = function (p) { var s = p.s, o = '', pts = [[-44 * s, 3], [-26 * s, 1], [-6 * s, 0], [12 * s, 0]]; o += spine(pts, 26, 2.4 * s, 1.2 * s, 2) + ribs([[-14 * s, 0], [10 * s, 0]], 0, 1, 8, 7 * s, 1); for (var i = 0; i < 16; i++) { var q = along(pts, i / 15); o += poly([[q[0] - 1.4, q[1] - 2], [q[0], q[1] - 4.4], [q[0] + 1.4, q[1] - 2]], SH); } o += limb(-8 * s, 3, 7 * s, 7 * s, 65, 35, 2.6 * s) + limb(10 * s, 3, 7 * s, 7 * s, 65, 35, 2.4 * s) + P('M' + f1(12 * s) + ' ' + f1(-3) + 'l' + f1(6 * s) + ' ' + f1(-1.4) + 'l' + f1(22 * s * p.snout) + ' ' + f1(1.6) + 'l' + f1(.6) + ' ' + f1(3.2) + 'l' + f1(-22 * s * p.snout) + ' ' + f1(1.4) + 'l' + f1(-6 * s) + ' ' + f1(1.6) + 'z') + teeth(18 * s, 1, Math.round(10 * p.snout), 2 * p.snout, 1.8) + eye(17 * s, -3, 1.2); if (p.bulb) o += E(12 * s + 28 * s * p.snout, -1, 2, 1.6, 0); return o; };
  K.lizard = function (p) { var s = p.s, o = '', pts = [[-44 * s, 6], [-24 * s, 2], [0, 0], [14 * s, 0]]; o += spine(pts, 26, 1.8 * s, 1 * s, 1.6) + ribs([[-12 * s, 0], [10 * s, 0]], 0, 1, 7, 5 * s, 1) + limb(-8 * s, 3, 7 * s, 7 * s, 55, 45, 2 * s) + limb(10 * s, 3, 7 * s, 7 * s, 55, 45, 2 * s) + P('M' + f1(14 * s) + ' ' + f1(-3) + 'l' + f1(5 * s) + ' ' + f1(-1.4) + 'l' + f1(10 * s * p.snout) + ' ' + f1(1.4) + 'l' + f1(.6) + ' ' + f1(2.6) + 'l' + f1(-10 * s * p.snout) + ' ' + f1(1.2) + 'l' + f1(-5 * s) + ' ' + f1(1.4) + 'z') + eye(19 * s, -3, 1) + teeth(20 * s, .4, 6, 1.4, 1.5); if (p.neck) o += spine([[14 * s, 0], [24 * s, -4], [34 * s, -8]], 10, 1, .7, .9); return o; };
  K.fishy = function (p) { var s = p.s, o = ''; o += P('M-36 0Q-46 -12 -48 -14Q-43 -2 -46 0Q-43 2 -48 14Q-46 12 -36 0Z', SH) + P('M-36 0Q-16 -' + f1(10 * s) + ' 14 -' + f1(5 * s) + 'Q28 -2 34 0Q28 3 14 ' + f1(5 * s) + 'Q-16 ' + f1(10 * s) + ' -36 0Z'); for (var i = 0; i < 6; i++) for (var j = -1; j <= 1; j++) o += '<path d="M' + f1(-26 + i * 8) + ' ' + f1(j * 4 * s - 1.6) + 'q3 1.6 0 3.4" fill="none" stroke="' + D + '" stroke-width=".4"/>'; o += P('M-6 ' + f1(-9 * s) + 'L2 ' + f1(-16 * s * p.fin) + 'L10 ' + f1(-7 * s) + 'Z', SH) + P('M2 ' + f1(7 * s) + 'L-2 ' + f1(14 * s) + 'L12 ' + f1(6 * s) + 'Z', SH) + L(-16, 0, 20, 0, .6, D) + E(26, -1, 6, 4.4, 0) + eye(28, -2, 1.4) + teeth(32, 0, 5, 1, 1.3); if (p.armor) o += P('M14 -7Q24 -9 32 -3L32 3Q24 7 14 7Z', SH) + teeth(30, 1, 5, 1.2, -2); if (p.lobe) o += E(-4, 9 * s, 7, 3, 20) + E(-4, -9 * s, 7, 3, -20); if (p.tetra) o += limb(-10, 5, 5, 5, 70, 20, 1.6) + limb(8, 5, 5, 5, 70, 20, 1.6); return o; };
  K.chordate = function (p) { var o = P('M-34 0Q-14 -9 8 -5Q22 -2 30 0Q22 3 8 5Q-14 9 -34 0Z', SH); for (var i = 0; i < 11; i++) o += L(-28 + i * 5, -6 + Math.abs(i - 5) * .4, -28 + i * 5 + 1, 6 - Math.abs(i - 5) * .4, .8, D); o += L(-34, 0, 28, 0, 1, D) + eye(27, -.8, .9); for (i = 0; i < p.fil; i++) o += L(30, -1 + i, 38, -3 + i * 2, .6, D); return o; };
  K.shark = function (p) { var o = ''; o += p.spiral ? (function () { var s = ''; for (var i = 0; i < 28; i++) { var a = i * .5, r = 4 + i * .9; s += poly([[Math.cos(a) * r, Math.sin(a) * r * .7], [Math.cos(a + .22) * (r + 4), Math.sin(a + .22) * (r + 4) * .7], [Math.cos(a + .4) * r, Math.sin(a + .4) * r * .7]], '#f4efe2'); } return s + E(0, 0, 3, 2.4, 0); })() : (p.tooth ? (function () { return P('M-20 14Q0 -24 20 14L10 16Q0 -4 -10 16Z', '#f4efe2') + P('M-14 10Q0 -16 14 10', 'none') + P('M-20 14L20 14', 'none') + P('M-8 12L0 -8L8 12', SH); })() : (K.fishy({ s: 1, fin: 1, armor: 0, lobe: 0, tetra: 0 }) + (p.dorsal ? E(-2, -14, 10, 3, -30) : '') + (p.anvil ? P('M-4 -9L-10 -20L4 -20Z', SH) : '') + (p.spine ? L(-16, -8, -16, -18, 2, D) : ''))); return o; };
  K.edestus = function () { var o = ''; for (var i = 0; i < 9; i++) o += poly([[-30 + i * 6, -8], [-27 + i * 6, -16], [-24 + i * 6, -8]], '#f4efe2') + poly([[-30 + i * 6, 8], [-27 + i * 6, 16], [-24 + i * 6, 8]], '#f4efe2'); return P('M-34 -8L28 -8L28 8L-34 8Z', SH) + o; };
  K.skull = function (p) { /* hominid / primate skull, three-quarter plan view */
    var s = p.s, o = '';
    o += P('M-20 -2Q-24 -20 0 -22Q24 -20 20 -2Q22 12 10 16L-10 16Q-22 12 -20 -2Z', B) + P('M-20 -2Q-22 -14 -4 -20', 'none');
    if (p.crest) o += P('M-3 -22L-3 -6L3 -6L3 -22Z', SH);
    o += P('M-12 -2Q-14 -8 -8 -8Q-4 -8 -4 -2Q-4 3 -8 3Q-13 3 -12 -2Z', '#2b2118') + P('M4 -2Q4 -8 8 -8Q14 -8 12 -2Q13 3 8 3Q4 3 4 -2Z', '#2b2118');
    o += poly([[-1.5, 2], [1.5, 2], [0, 7 + p.nose]], D);
    o += P('M-10 10L10 10L9 16L-9 16Z', '#f4efe2') + teeth(-9, 10, 8, 2.2, 3);
    if (p.brow) o += P('M-16 -9Q0 -' + (10 + p.brow) + ' 16 -9L16 -6Q0 -' + (7 + p.brow) + ' -16 -6Z', SH);
    if (p.jaw) o += P('M-12 14Q0 ' + (22 + p.jaw) + ' 12 14L10 16Q0 ' + (20 + p.jaw) + ' -10 16Z', SH);
    return o;
  };
  K.foot = function () { var o = ''; for (var i = 0; i < 5; i++) { var x = -32 + i * 16, y = (i % 2 ? 5 : -5); o += E(x, y, 5.4, 2.8, 8) + [0, 1, 2, 3, 4].map(function (k) { return C(x + 5.4 + k * .1, y - 2 + k * 1, .8); }).join(''); } return o; };
  K.trilobite = function (p) { var o = '', n = p.seg; o += E(0, 0, 38, 17, 0) + E(-26, 0, 11, 15, 0).replace(B, SH); for (var i = 0; i < n; i++) { var x = -14 + i * (44 / n); o += P('M' + f1(x) + ' -16Q' + f1(x + 2) + ' 0 ' + f1(x) + ' 16', 'none'); } o += L(-14, 0, 30, 0, 1.4, D) + P('M-34 -10Q-30 -14 -26 -10', 'none') + E(-30, -6, 1.6, 1.2, 0) + E(-30, 6, 1.6, 1.2, 0) + E(36, 0, 5, 9, 0); if (p.spine) for (i = 0; i < 6; i++) o += L(-30 + i * 3, -15, -32 + i * 3, -21, .8, D) + L(-30 + i * 3, 15, -32 + i * 3, 21, .8, D); return o; };
  K.arthropod = function (p) { var s = p.s, o = ''; for (var i = 0; i < p.seg; i++) { var x = -36 + i * (62 / p.seg), w = (14 - Math.abs(i - p.seg * .3) * .6) * s; o += E(x, 0, 4.4, w, 0) + L(x, w, x - 3, w + 5, .8, D) + L(x, -w, x - 3, -w - 5, .8, D); } o += E(30, 0, 9 * s, 8 * s, 0) + eye(34, -3, 1.2) + eye(34, 3, 1.2); if (p.claws) o += P('M36 -4q10 -4 14 -12q-6 2 -14 4z') + P('M36 4q10 4 14 12q-6 -2 -14 -4z'); if (p.tail) o += poly([[-40, 0], [-50, -4], [-50, 4]], SH); if (p.paddle) o += E(-46, 0, 7, 3, 0); return o; };
  K.anomalocaris = function () { var o = ''; for (var i = 0; i < 9; i++) o += E(-30 + i * 7, 0, 5, 9 + Math.sin(i * .5) * 3, 0) + P('M' + f1(-30 + i * 7) + ' -9q-3 -7 -9 -10', 'none') + P('M' + f1(-30 + i * 7) + ' 9q-3 7 -9 10', 'none'); o += P('M-34 0L-48 -3L-48 3Z', SH) + E(34, 0, 6, 8, 0) + eye(36, -6, 1.4) + eye(36, 6, 1.4) + P('M40 -2q10 -3 8 -9q-6 4 -8 5z') + P('M40 2q10 3 8 9q-6 -4 -8 -5z') + C(40, 0, 3.4).replace(B, SH); return o; };
  K.worm = function (p) { var pts = []; for (var i = 0; i <= 30; i++) pts.push([-40 + i * 2.6, Math.sin(i * .35) * 5]); var o = spine(pts, p.n, 2.6, 1.6, 3.4); if (p.spk) for (i = 0; i < 7; i++) { var q = pts[4 + i * 3]; o += L(q[0], q[1], q[0] - 1, q[1] - 11, 1, D) + L(q[0], q[1], q[0] - 1, q[1] + 11, 1, D); } if (p.legs) for (i = 0; i < 7; i++) { var u = pts[5 + i * 3]; o += L(u[0], u[1], u[0] - 2, u[1] + 9, 1.2, D) + L(u[0], u[1], u[0] - 2, u[1] - 9, 1.2, D); } if (p.proboscis) o += P('M-44 ' + f1(pts[0][1]) + 'q-8 -4 -12 0q4 4 12 3z') + teeth(-52, pts[0][1] - 1, 6, 1.4, 1.6); return o; };
  K.ediacaran = function (p) { var o = ''; if (p.shape === 'frond') { o += L(0, 20, 0, -22, 1.6, D); for (var i = 0; i < 9; i++) o += P('M0 ' + f1(16 - i * 4) + 'q-10 -3 -12 -10q8 2 12 7z') + P('M0 ' + f1(16 - i * 4) + 'q10 -3 12 -10q-8 2 -12 7z'); o += E(0, 22, 6, 3, 0); } else if (p.shape === 'ribbed') { o += E(0, 0, 32, 17, 0); for (var j = 0; j < 14; j++) o += P('M' + f1(-26 + j * 4) + ' -15Q' + f1(-25 + j * 4) + ' 0 ' + f1(-26 + j * 4) + ' 15', 'none'); o += L(-30, 0, 30, 0, 1.2, D); } else { o += E(0, 0, 28, 15, 0); for (var k = 0; k < 11; k++) o += P('M' + f1(-20 + k * 3.6) + ' -13Q' + f1(-19 + k * 3.6) + ' 0 ' + f1(-20 + k * 3.6) + ' 13', 'none'); o += E(-26, 0, 6, 10, 0).replace(B, SH) + (p.shape === 'slug' ? E(26, 0, 6, 8, 0) : ''); } return o; };
  K.plant = function (p) {
    var o = '';
    if (p.shape === 'club') { o += poly([[-8, 22], [8, 22], [5, -20], [-5, -20]]); for (var i = 0; i < 10; i++) for (var j = 0; j < 3; j++) o += '<polygon points="' + (-4 + j * 3.4) + ',' + (18 - i * 4) + ' ' + (-2.4 + j * 3.4) + ',' + (15 - i * 4) + ' ' + (-.8 + j * 3.4) + ',' + (18 - i * 4) + '" fill="none" stroke="' + D + '" stroke-width=".5"/>'; o += L(0, -20, -14, -30, 1.2, D) + L(0, -20, 14, -30, 1.2, D) + L(0, -20, 0, -32, 1.2, D); }
    else if (p.shape === 'leaf') { o += P('M-34 6Q-10 -24 34 -4Q10 22 -34 6Z'); o += L(-34, 6, 34, -4, 1, D); for (var k = 0; k < 9; k++) o += L(-28 + k * 6, 5 - k * 1.1, -22 + k * 6, -9 + k * 1.2, .5, D) + L(-28 + k * 6, 5 - k * 1.1, -22 + k * 6, 14 - k * 1.2, .5, D); }
    else if (p.shape === 'tower') { o += P('M-10 22L10 22L12 -22L-12 -22Z', SH); for (var m = 0; m < 9; m++) o += P('M-11 ' + (18 - m * 4.4) + 'L11 ' + (18 - m * 4.4), 'none'); }
    else if (p.shape === 'branch') { o += L(0, 22, 0, -4, 3, D) + L(0, 22, 0, -4, 1.6); for (var b = 0; b < 4; b++) { o += L(0, 14 - b * 5, -14, 8 - b * 7, 1.4, D); o += L(0, 14 - b * 5, 14, 8 - b * 7, 1.4, D); o += P('M' + (-14) + ' ' + (8 - b * 7) + 'q-5 -4 -8 -1q4 4 8 1z') + P('M14 ' + (8 - b * 7) + 'q5 -4 8 -1q-4 4 -8 1z'); } }
    else { o += L(0, 22, 0, -8, 1.8, D) + L(0, 8, -12, -8, 1.4, D) + L(0, 8, 12, -8, 1.4, D); if (p.shape === 'sporangia') o += E(0, -10, 2.6, 4.4, 0) + E(-12, -10, 2.2, 3.6, 0) + E(12, -10, 2.2, 3.6, 0); else o += C(-12, -9, 2.4) + C(12, -9, 2.4) + C(0, -10, 2.4); }
    return o;
  };
  K.bigbird = function (p) { var s = p.s, o = '', neck = p.long; o += E(-4, 0, 16 * s, 11 * s, 0) + ribs([[-12, 0], [4, 0]], 0, 1, 6, 6, 1) + P('M-18 0L-34 -6L-34 6Z', SH) + limb(-2, 6, 12 * s, 14 * s, 80, 0, 2.6 * s) + limb(4, 8, 12 * s, 14 * s, 85, 0, 2.6 * s) + spine([[10, -2], [18, -10 * neck], [24, -18 * neck]], 8, 2, 1.2, 1.6); var hx = 24, hy = -18 * neck; o += E(hx, hy, 5 * s, 4 * s, 0) + P('M' + f1(hx + 4) + ' ' + f1(hy - 1.6) + 'l' + f1(p.beak * s) + ' ' + f1(2) + 'l' + f1(-p.beak * s * .8) + ' ' + f1(2.6) + 'z') + eye(hx + 1, hy - 1, 1); if (p.wings) o += P('M0 -8L-8 -26L-28 -22L-14 -6Z', SH) + P('M0 8L-8 26L-28 22L-14 6Z', SH); if (p.pointed) for (var i = 0; i < 6; i++) o += poly([[hx + 6 + i * 1.6, hy + 2], [hx + 7 + i * 1.6, hy + 5], [hx + 8 + i * 1.6, hy + 2]], '#f4efe2'); return o; };
  /* ---------- classification and per-species traits ---------- */
  var RULES = [
    [/laetoli/i, 'foot', {}], [/megalodon|livyatan.*tooth/i, 'shark', { tooth: 1 }], [/helicoprion/i, 'shark', { spiral: 1 }], [/edestus/i, 'edestus', {}], [/stethacanthus/i, 'shark', { anvil: 1 }], [/cladoselache/i, 'shark', { dorsal: 1 }],
    [/dunkleosteus/i, 'fishy', { s: 1.1, fin: .6, armor: 1 }], [/tiktaalik|eusthenopteron|coelacanth/i, 'fishy', { s: .9, fin: .8, lobe: 1, tetra: /tiktaalik/i.test('') ? 0 : 0 }], [/leedsichthys|xiphactinus|haikouichthys/i, 'fishy', { s: .8, fin: 1 }], [/pikaia/i, 'chordate', { fil: 3 }],
    [/trilobite|paradoxides|isotelus/i, 'trilobite', {}], [/anomalocaris/i, 'anomalocaris', {}], [/opabinia|hallucigenia|wiwaxia|ottoia|aysheaia|tully/i, 'worm', {}], [/dickinsonia|charnia|spriggina|kimberella/i, 'ediacaran', {}],
    [/eurypterus|jaekelopterus|pterygotus|arthropleura|marrella|sidneyia|meganeura/i, 'arthropod', {}],
    [/rhynia|cooksonia|glossopteris|lepidodendron|archaeopteris|prototaxites/i, 'plant', {}],
    [/lucy|neanderthal|hobbit|taung|turkana|peking|java man|naledi|ardi|toum|cro-magnon|denisovan|paranthropus|habilis|heidelbergensis|rudolfensis|antecessor|luzonensis|sediba|kenyanthropus|orrorin|little foot|gigantopithecus|aegyptopithecus|proconsul/i, 'skull', {}],
    [/spinosaurus|baryonyx|suchomimus/i, 'theropod', {}], [/microraptor|anchiornis|yi qi|caihong|sinornithosaurus|sinosauropteryx|velociraptor|deinonychus|utahraptor|troodon|compsognathus|coelophysis|eoraptor|herrerasaurus/i, 'raptor', {}],
    [/gallimimus|struthiomimus|deinocheirus|pelecanimimus|oviraptor|citipati|gigantoraptor|caudipteryx|epidexipteryx|therizinosaurus/i, 'runner', {}],
    [/archaeopteryx|confuciusornis|ichthyornis|hesperornis/i, 'avian', {}], [/dinornis|gastornis|argentavis|phorusrhacos|titanis|genyornis|pelagornis/i, 'bigbird', {}],
    [/triceratops|pentaceratops|styracosaurus|chasmosaurus|torosaurus|centrosaurus|pachyrhinosaurus|protoceratops|psittacosaurus/i, 'ceratopsian', {}], [/stegosaurus|kentrosaurus|huayangosaurus/i, 'stegosaur', {}],
    [/ankylosaurus|gastonia|sauropelta|minmi|zuul|scelidosaurus/i, 'ankylosaur', {}], [/pachycephalosaurus|stegoceras/i, 'pachy', {}],
    [/parasaurolophus|corythosaurus|lambeosaurus|saurolophus|edmontosaurus|maiasaura|hadrosaurus|iguanodon|ouranosaurus|muttaburrasaurus|heterodontosaurus|hypsilophodon|leaellynasaura/i, 'hadrosaur', {}],
    [/diplodocus|apatosaurus|brachiosaurus|giraffatitan|camarasaurus|argentinosaurus|dreadnoughtus|patagotitan|mamenchisaurus|sauroposeidon|nigersaurus|amargasaurus|saltasaurus|rapetosaurus|shunosaurus|plateosaurus/i, 'sauropod', {}],
    [/tyrannosaurus|albertosaurus|allosaurus|giganotosaurus|carcharodontosaurus|tarbosaurus|daspletosaurus|gorgosaurus|yutyrannus|majungasaurus|megalosaurus|ceratosaurus|cryolophosaurus|carnotaurus|australovenator|concavenator|guanlong|dilong|dilophosaurus/i, 'theropod', {}],
    [/pteranodon|nyctosaurus|anhanguera|quetzalcoatlus|hatzegopteryx|tapejara|dsungaripterus|pterodactylus|dimorphodon|rhamphorhynchus|eudimorphodon/i, 'pterosaur', {}],
    [/ichthyosaurus|ophthalmosaurus|stenopterygius|shonisaurus|cymbospondylus/i, 'swimmer', {}], [/plesiosaurus|elasmosaurus|cryptoclidus|nothosaurus|kronosaurus|liopleurodon|pliosaurus/i, 'plesiosaur', {}], [/mosasaurus|tylosaurus/i, 'mosasaur', {}],
    [/archelon|stupendemys/i, 'turtle', {}], [/basilosaurus|ambulocetus|pakicetus|rodhocetus/i, 'whale', {}],
    [/smilodon|homotherium|thylacosmilus|thylacoleo/i, 'cat', {}], [/mammoth|mastodon|deinotherium|platybelodon|moeritherium|palaeoloxodon|straight-tusked/i, 'proboscid', {}],
    [/glyptodon|doedicurus/i, 'armoured', {}], [/megatherium|mylodon/i, 'sloth', {}],
    [/dimetrodon|edaphosaurus/i, 'sail', {}], [/lystrosaurus|cynognathus|inostrancevia|moschops|estemmenosuchus|archaeothyris/i, 'therapsid', {}],
    [/titanoboa|gigantophis|vasuki|sanajeh/i, 'snake', {}], [/sarcosuchus|deinosuchus|purussaurus|postosuchus/i, 'croc', {}], [/tanystropheus|hylonomus|mesosaurus|scutosaurus|varanus|megalania/i, 'lizard', {}],
    [/eryops|ichthyostega|acanthostega|seymouria|diplocaulus/i, 'lizard', {}],
    [/morganucodon|juramaia|eomaia|castorocauda|repenomamus|purgatorius|hyaenodon|icaronycteris|andrewsarchus/i, 'small', {}],
    [/paraceratherium|rhinoceros|elasmotherium|brontotherium|arsinoitherium|uintatherium|macrauchenia|irish elk|megaloceros|sivatherium|palaeotherium|hyracotherium|eohippus|entelodon|diprotodon|procoptodon/i, 'hoof', {}]
  ];
  var T = { /* trait overrides by species id fragment */
    'tyrannosaurus': { s: 1.05, arm: 3, snout: 1.05, teeth: 8 }, 'albertosaurus': { s: .95, arm: 2.6, snout: 1, teeth: 8 }, 'allosaurus': { s: 1, arm: 7, snout: 1.15, teeth: 8, crest: 'ridge' }, 'giganotosaurus': { s: 1.08, arm: 5, snout: 1.2, teeth: 9 }, 'carcharodontosaurus': { s: 1.08, arm: 5, snout: 1.2, teeth: 9, crest: 'ridge' }, 'tarbosaurus': { s: 1, arm: 2.2, snout: 1, teeth: 8 }, 'daspletosaurus': { s: 1, arm: 2.6, snout: 1, teeth: 8 }, 'gorgosaurus': { s: .98, arm: 2.6, snout: 1, teeth: 8 }, 'yutyrannus': { s: .9, arm: 4, snout: 1, teeth: 7, crest: 'ridge' }, 'majungasaurus': { s: .95, arm: 2, snout: .8, teeth: 7 }, 'megalosaurus': { s: .95, arm: 6, snout: 1.15, teeth: 8 }, 'ceratosaurus': { s: .9, arm: 5, snout: 1.1, teeth: 9, horns: 1 }, 'cryolophosaurus': { s: .85, arm: 5, snout: 1.1, teeth: 8, crest: 'fan' }, 'carnotaurus': { s: .9, arm: 1.2, snout: .7, teeth: 7, horns: 1 }, 'australovenator': { s: .8, arm: 7, snout: 1.1, teeth: 8 }, 'concavenator': { s: .85, arm: 6, snout: 1.1, teeth: 7, sail: 1 }, 'guanlong': { s: .7, arm: 6, snout: 1.1, teeth: 7, crest: 'ridge' }, 'dilong': { s: .6, arm: 6, snout: 1.1, teeth: 7 }, 'dilophosaurus': { s: .9, arm: 6, snout: 1.1, teeth: 8, crest: 'twin' },
    'spinosaurus': { s: 1.05, arm: 7, snout: 1.5, teeth: 10, sail: 1 }, 'baryonyx': { s: .9, arm: 7, snout: 1.5, teeth: 10 }, 'suchomimus': { s: 1, arm: 7, snout: 1.5, teeth: 10, sail: 0 },
    'microraptor': { s: .55, wings4: 1, plume: 1 }, 'anchiornis': { s: .5, wings4: 1 }, 'yi-qi': { s: .5, wings4: 1 }, 'caihong': { s: .55, crest: 1, plume: 1 }, 'sinornithosaurus': { s: .6, plume: 1 }, 'sinosauropteryx': { s: .6, plume: 1 }, 'velociraptor': { s: .65, plume: 1 }, 'deinonychus': { s: .75 }, 'utahraptor': { s: .95 }, 'troodon': { s: .7 }, 'compsognathus': { s: .5 }, 'coelophysis': { s: .8 }, 'eoraptor': { s: .55 }, 'herrerasaurus': { s: .8 },
    'gallimimus': { s: 1, beak: 9, claws: 0 }, 'struthiomimus': { s: .9, beak: 8 }, 'deinocheirus': { s: 1.1, beak: 9, claws: 1, fan: 1 }, 'pelecanimimus': { s: .8, beak: 10 }, 'oviraptor': { s: .8, beak: 5, crest: 1 }, 'citipati': { s: .95, beak: 5, crest: 1, fan: 1 }, 'gigantoraptor': { s: 1.1, beak: 6, crest: 1, fan: 1 }, 'caudipteryx': { s: .65, beak: 5, fan: 1 }, 'epidexipteryx': { s: .5, beak: 5, fan: 1 }, 'therizinosaurus': { s: 1.05, beak: 5, claws: 1 },
    'archaeopteryx': { s: .7, tail: 'long', beak: .8, teeth: 1 }, 'confuciusornis': { s: .7, tail: 'long', beak: 1, teeth: 0 }, 'ichthyornis': { s: .8, tail: 'short', beak: 1, teeth: 1 }, 'hesperornis': { s: 1, tail: 'short', beak: 1.3, teeth: 1 },
    'dinornis': { s: 1.1, long: 1.3, beak: 7 }, 'gastornis': { s: 1, long: .8, beak: 9 }, 'argentavis': { s: 1, long: .5, beak: 8, wings: 1 }, 'phorusrhacos': { s: 1, long: .9, beak: 11 }, 'titanis': { s: 1.05, long: 1, beak: 10 }, 'genyornis': { s: 1, long: 1.1, beak: 6 }, 'pelagornis': { s: 1, long: .4, beak: 10, wings: 1, pointed: 1 },
    'triceratops': { s: 1, frill: 8, studs: 8, brow: 2, bl: 1.1, nose: 0, nobump: 1, snout: .9 }, 'pentaceratops': { s: 1, frill: 11, studs: 8, brow: 2, bl: 1.1, nobump: 1, snout: .8 }, 'styracosaurus': { s: .9, frill: 8, studs: 6, brow: 0, bl: 0, nose: 1.8, snout: .8 }, 'chasmosaurus': { s: .9, frill: 10, studs: 6, brow: 2, bl: .4, nobump: 1 }, 'torosaurus': { s: 1, frill: 12, studs: 6, brow: 2, bl: .8, nobump: 1 }, 'centrosaurus': { s: .9, frill: 8, studs: 6, brow: 0, nose: 1.4 }, 'pachyrhinosaurus': { s: .9, frill: 8, studs: 4, brow: 0, nobump: 1, nose: 0 }, 'protoceratops': { s: .6, frill: 7, studs: 0, brow: 0, nobump: 1, snout: .8 }, 'psittacosaurus': { s: .5, frill: 3, studs: 0, brow: 0, snout: .7 },
    'stegosaurus': { s: 1, plates: 9, ph: 12, tspikes: 4, sp: 1.2 }, 'kentrosaurus': { s: .8, plates: 7, ph: 6, tspikes: 8, sp: 1.6 }, 'huayangosaurus': { s: .65, plates: 8, ph: 5, tspikes: 3, sp: 1 },
    'ankylosaurus': { s: 1, rows: 6, spk: 5, club: 1 }, 'gastonia': { s: .8, rows: 5, spk: 6 }, 'sauropelta': { s: .9, rows: 6, spk: 7 }, 'minmi': { s: .6, rows: 4, spk: 2 }, 'zuul': { s: .85, rows: 6, spk: 4, club: 1 }, 'scelidosaurus': { s: .6, rows: 5, spk: 2 },
    'pachycephalosaurus': { s: .9, knobs: 5 }, 'stegoceras': { s: .55, knobs: 3 },
    'parasaurolophus': { s: 1, crest: 'tube' }, 'corythosaurus': { s: 1, crest: 'dome' }, 'lambeosaurus': { s: 1, crest: 'axe' }, 'saurolophus': { s: 1, crest: 'spike' }, 'edmontosaurus': { s: 1.05, crest: 'none' }, 'maiasaura': { s: .95, crest: 'dome' }, 'hadrosaurus': { s: .95, crest: 'none' }, 'iguanodon': { s: .95, crest: 'spike' }, 'ouranosaurus': { s: .9, sail: 1 }, 'muttaburrasaurus': { s: .9, crest: 'dome' }, 'heterodontosaurus': { s: .45 }, 'hypsilophodon': { s: .45 }, 'leaellynasaura': { s: .45 },
    'diplodocus': { s: 1.1, neck: .45, n2: 4, leg: .8, spines: 0, snout: .8 }, 'apatosaurus': { s: 1.05, neck: .4, n2: 2, leg: 1, snout: .8 }, 'brachiosaurus': { s: 1.05, neck: 1, n2: 2, leg: 1, snout: 1 }, 'giraffatitan': { s: 1.05, neck: 1.1, n2: 3, leg: 1, snout: 1 }, 'camarasaurus': { s: .9, neck: .55, leg: 1, snout: .7 }, 'argentinosaurus': { s: 1.1, neck: .6, n2: 3, leg: 1.2, snout: .9 }, 'dreadnoughtus': { s: 1.05, neck: .55, n2: 3, leg: 1.2 }, 'patagotitan': { s: 1.1, neck: .6, n2: 4, leg: 1.2 }, 'mamenchisaurus': { s: 1, neck: 1.2, n2: 6, leg: .9 }, 'sauroposeidon': { s: 1.05, neck: 1.2, n2: 5, leg: 1 }, 'nigersaurus': { s: .8, neck: .4, wide: 1 }, 'amargasaurus': { s: .8, neck: .4, spines: 9, snout: .8 }, 'saltasaurus': { s: .7, neck: .4 }, 'rapetosaurus': { s: .8, neck: .5 }, 'shunosaurus': { s: .7, neck: .4 }, 'plateosaurus': { s: .75, neck: .45, leg: .7 },
    'pteranodon': { s: 1, span: 44, crest: 12, head: 14 }, 'nyctosaurus': { s: .8, span: 40, crest: 14, head: 11 }, 'anhanguera': { s: .9, span: 38, crest: 6, head: 14, teeth: 1 }, 'quetzalcoatlus': { s: 1.1, span: 48, head: 18 }, 'hatzegopteryx': { s: 1.2, span: 42, head: 17 }, 'tapejara': { s: .8, span: 30, crest: 14, head: 11 }, 'dsungaripterus': { s: .8, span: 32, crest: 5, head: 15 }, 'pterodactylus': { s: .6, span: 30, head: 11, teeth: 1 }, 'dimorphodon': { s: .65, span: 24, tail: 1, head: 8, teeth: 1 }, 'rhamphorhynchus': { s: .65, span: 28, tail: 1, head: 9, teeth: 1 }, 'eudimorphodon': { s: .6, span: 22, tail: 1, head: 8, teeth: 1 },
    'ichthyosaurus': { s: .9, snout: 1 }, 'ophthalmosaurus': { s: .9, snout: .8 }, 'stenopterygius': { s: .9, snout: 1.1 }, 'shonisaurus': { s: 1.05, snout: 1.2 }, 'cymbospondylus': { s: 1, snout: 1 },
    'plesiosaurus': { neck: 1, n2: 2, skull: 7 }, 'elasmosaurus': { neck: 1.3, n2: 8, skull: 6 }, 'cryptoclidus': { neck: .9, n2: 3, skull: 7 }, 'nothosaurus': { neck: .6, n2: 0, skull: 9 }, 'kronosaurus': { neck: .25, n2: -4, skull: 16 }, 'liopleurodon': { neck: .25, n2: -4, skull: 15 }, 'pliosaurus': { neck: .25, n2: -4, skull: 15 },
    'mosasaurus': { snout: 1 }, 'tylosaurus': { snout: 1.3 }, 'archelon': { s: 1, beak: 1, spk: 0 }, 'stupendemys': { s: 1, beak: 0, spk: 1 },
    'basilosaurus': { vert: 40, snout: .8, legs: 1 }, 'ambulocetus': { vert: 24, snout: 1, legs: 1 }, 'pakicetus': { vert: 22, snout: 1.1, legs: 1 }, 'rodhocetus': { vert: 26, snout: 1, legs: 1 },
    'smilodon': { s: 1, fang: 9, tail: 3 }, 'homotherium': { s: 1, fang: 6, tail: 3 }, 'thylacosmilus': { s: .9, fang: 8, tail: 5, pouch: 1 }, 'thylacoleo': { s: .85, fang: 4, tail: 6 },
    'woolly-mammoth': { s: 1, tusk: 1, trunk: 1, dome: 1 }, 'american-mastodon': { s: .95, tusk: .8, trunk: 1 }, 'deinotherium': { s: 1.1, tusk: .4, trunk: 1 }, 'platybelodon': { s: .9, tusk: .3, shovel: 1 }, 'moeritherium': { s: .5, tusk: .2, trunk: 0 }, 'palaeoloxodon': { s: 1.1, tusk: 1.1, trunk: 1 }, 'straight-tusked': { s: 1.1, tusk: 1.1, trunk: 1 },
    'glyptodon': { s: 1, tail: 'plain' }, 'doedicurus': { s: 1.05, tail: 'mace' }, 'megatherium': { s: 1.1 }, 'mylodon': { s: .9 },
    'dimetrodon': { s: 1, sail: 1, cross: 0 }, 'edaphosaurus': { s: .9, sail: .9, cross: 1 },
    'lystrosaurus': { s: .6, head: .7, dome: 0, horn: 0 }, 'cynognathus': { s: .8, head: 1.2, fang: 3 }, 'inostrancevia': { s: 1, head: 1.3, fang: 6 }, 'moschops': { s: .9, head: .8, dome: 1 }, 'estemmenosuchus': { s: 1, head: .9, horn: 1 }, 'archaeothyris': { s: .5, head: 1 },
    'titanoboa': { waves: 3.4, amp: 11, n: 52, thick: 1.4 }, 'gigantophis': { waves: 2.6, amp: 10, n: 46, thick: 1.1 }, 'vasuki': { waves: 3, amp: 9, n: 50, thick: 1.2 }, 'sanajeh': { waves: 2.2, amp: 8, n: 30, thick: .7, legs: 1 },
    'sarcosuchus': { s: 1, snout: 1.2, bulb: 1 }, 'deinosuchus': { s: 1.05, snout: .8 }, 'purussaurus': { s: 1.05, snout: .7 }, 'postosuchus': { s: .8, snout: .6 },
    'tanystropheus': { s: .8, neck: 1, snout: .8 }, 'hylonomus': { s: .35, snout: .7 }, 'mesosaurus': { s: .5, snout: 1.4 }, 'scutosaurus': { s: .8, snout: .5 }, 'varanus': { s: 1, snout: 1 }, 'eryops': { s: .8, snout: .6 }, 'ichthyostega': { s: .7, snout: .8 }, 'acanthostega': { s: .6, snout: .8 }, 'seymouria': { s: .6, snout: .6 }, 'diplocaulus': { s: .6, snout: .5 },
    'morganucodon': { s: .3, snout: .8 }, 'juramaia': { s: .3, snout: .8 }, 'eomaia': { s: .3, snout: .8 }, 'castorocauda': { s: .45, snout: .8 }, 'repenomamus': { s: .5, snout: .9 }, 'purgatorius': { s: .3, snout: .7 }, 'hyaenodon': { s: .8, snout: 1.2 }, 'icaronycteris': { s: .4, snout: .7, wing: 1 }, 'andrewsarchus': { s: 1, snout: 1.6 },
    'paraceratherium': { s: 1.15, leg: 1.3, neck: 1.2, snout: 1 }, 'woolly-rhinoceros': { s: 1, leg: .8, horn: 1, horn2: 1, neck: .4, snout: 1.1 }, 'elasmotherium': { s: 1.05, leg: .9, horn: 1.5, neck: .4 }, 'brontotherium': { s: 1, leg: .8, horn: .8, neck: .4 }, 'arsinoitherium': { s: .95, leg: .8, horn: 1.2, neck: .4 }, 'uintatherium': { s: .9, leg: .8, horn: .6, horn2: 1, tusk: 1, neck: .4 }, 'macrauchenia': { s: 1, leg: 1.1, neck: 1.1, snout: 1.2 }, 'irish-elk': { s: 1, leg: 1, antler: 3, neck: .9 }, 'sivatherium': { s: 1, leg: 1, antler: 2, neck: .9 }, 'palaeotherium': { s: .7, leg: .8, neck: .6 }, 'hyracotherium': { s: .4, leg: .9, neck: .6 }, 'entelodon': { s: .9, leg: .9, tusk: 1, neck: .3, snout: 1.2 }, 'diprotodon': { s: 1, leg: .7, neck: .3 }, 'procoptodon': { s: .9, leg: 1.1, neck: .6 }
  };
  var DEF = { s: 1, snout: 1, teeth: 8, arm: 5, neck: .6, n2: 2, leg: 1, span: 32, head: 11, vert: 28, skull: 8, tail: 3, fang: 5, seg: 11, rows: 5, spk: 3, plates: 7, ph: 8, tspikes: 3, sp: 1, frill: 8, studs: 5, brow: 0, bl: 1, waves: 2.6, amp: 9, n: 40, thick: 1, beak: 1, long: .8, tusk: .6, sail: 1, cross: 0, head2: 1, knobs: 4, fil: 2, antler: 0, horn: 0 };
  function slugOf(f) { return String(f.id || f.name || '').toLowerCase(); }
  function traitsFor(f) { var id = slugOf(f), best = null; for (var k in T) if (id.indexOf(k) === 0 || id.indexOf(k) > -1) { if (!best || k.length > best.length) best = k; } var o = {}, k2; for (k2 in DEF) o[k2] = DEF[k2]; if (best) for (k2 in T[best]) o[k2] = T[best][k2]; return o; }
  function kindOf(f) {
    var nm = f.name || '', i, r; for (i = 0; i < RULES.length; i++) { r = RULES[i]; if (r[0].test(nm) || r[0].test(f.id || '')) return { k: r[1], extra: r[2] }; }
    var g = f.group || ''; if (/Dinosaur/i.test(g)) return { k: 'theropod', extra: {} }; if (/Marine/i.test(g)) return { k: 'swimmer', extra: {} }; if (/Pterosaur/i.test(g)) return { k: 'pterosaur', extra: {} }; if (/Snake/i.test(g)) return { k: 'snake', extra: {} }; if (/Fish/i.test(g)) return { k: 'fishy', extra: {} }; if (/Human/i.test(g)) return { k: 'skull', extra: {} }; if (/Plant/i.test(g)) return { k: 'plant', extra: {} }; if (/Invertebrate|arthropod|Insect/i.test(g)) return { k: 'arthropod', extra: {} }; if (/Mammal/i.test(g)) return { k: 'hoof', extra: {} }; if (/Bird/i.test(g)) return { k: 'avian', extra: {} };
    return { k: 'lizard', extra: {} };
  }
  /* per-species shape fixes for the shared body plans */
  function finish(f, kd, p, rnd) {
    var id = slugOf(f), k = kd.k;
    if (k === 'skull') { var d = { s: 1, crest: 0, nose: 2, brow: 0, jaw: 0 }; if (/paranthropus|boisei|robustus/.test(id)) { d.crest = 1; d.jaw = 3; d.brow = 1; } if (/neanderthal|heidelbergensis|erectus|peking|java|turkana|antecessor/.test(id)) { d.brow = 3; d.nose = 3; } if (/gigantopithecus/.test(id)) { d.jaw = 6; d.brow = 3; d.nose = 1; } if (/hobbit|floresiensis|naledi|luzonensis/.test(id)) { d.s = .75; d.brow = 1; } if (/lucy|afarensis|taung|africanus|sediba|little-foot|ardi|toum|orrorin|kenyanthropus|aegyptopithecus|proconsul/.test(id)) { d.nose = 1; d.jaw = 2; d.brow = 1; } if (/cro-magnon|sapiens/.test(id)) { d.nose = 3; d.jaw = 1; d.brow = 0; } if (/denisovan/.test(id)) { d.brow = 2; d.jaw = 3; } if (/habilis|rudolfensis/.test(id)) { d.brow = 1; d.jaw = 2; d.nose = 2; } var out = {}; for (var q in d) out[q] = d[q]; return out; }
    if (k === 'plant') { var shape = /lepidodendron/.test(id) ? 'club' : /glossopteris/.test(id) ? 'leaf' : /prototaxites/.test(id) ? 'tower' : /archaeopteris/.test(id) ? 'branch' : /cooksonia/.test(id) ? 'sporangia' : 'rhynia'; return { shape: shape }; }
    if (k === 'ediacaran') return { shape: /charnia/.test(id) ? 'frond' : /dickinsonia/.test(id) ? 'ribbed' : /kimberella/.test(id) ? 'slug' : 'spriggina' };
    if (k === 'worm') { if (/opabinia/.test(id)) return { n: 20, proboscis: 1, legs: 1 }; if (/hallucigenia/.test(id)) return { n: 22, spk: 1 }; if (/wiwaxia/.test(id)) return { n: 18, spk: 1, legs: 0 }; if (/ottoia/.test(id)) return { n: 24, proboscis: 1 }; if (/aysheaia/.test(id)) return { n: 20, legs: 1 }; return { n: 22, proboscis: 1 }; }
    if (k === 'arthropod') { if (/arthropleura/.test(id)) return { seg: 22, s: .7, claws: 0 }; if (/jaekelopterus|pterygotus/.test(id)) return { seg: 11, s: 1, claws: 1, tail: 1 }; if (/eurypterus/.test(id)) return { seg: 11, s: .8, tail: 1, paddle: 1 }; if (/meganeura/.test(id)) return { seg: 8, s: .6, claws: 0 }; if (/marrella/.test(id)) return { seg: 12, s: .5, claws: 0 }; return { seg: 12, s: .9, claws: 0, tail: 1 }; }
    if (k === 'trilobite') return { seg: /paradoxides/.test(id) ? 17 : /isotelus/.test(id) ? 8 : 12, spine: /paradoxides/.test(id) ? 1 : 0 };
    if (k === 'fishy') { var o2 = { s: 1, fin: 1, armor: 0, lobe: 0, tetra: 0 }; if (/dunkleosteus/.test(id)) { o2.armor = 1; o2.s = 1.1; o2.fin = .6; } if (/tiktaalik/.test(id)) { o2.tetra = 1; o2.lobe = 1; o2.s = .8; } if (/eusthenopteron|coelacanth/.test(id)) { o2.lobe = 1; o2.s = .9; } if (/leedsichthys/.test(id)) { o2.s = 1.1; o2.fin = .5; } if (/xiphactinus/.test(id)) { o2.fin = 1.2; o2.s = .75; } if (/haikouichthys/.test(id)) { o2.s = .5; o2.fin = .4; } return o2; }
    if (k === 'shark') return kd.extra;
    return p;
  }
  var KFIX = { 'pachy': K.pachy };
  function palette(f, rnd) {
    var g = f.group || '', rockHue = 24 + Math.floor(rnd() * 24), L = 36 + Math.floor(rnd() * 14);
    var layerShift = /Cambrian|Ediacaran|Ordovician|Silurian/.test(f.period || '') ? 210 : /Carboniferous|Devonian/.test(f.period || '') ? 20 : /Permian|Triassic/.test(f.period || '') ? 12 : /Jurassic/.test(f.period || '') ? 28 : /Cretaceous/.test(f.period || '') ? 34 : 38;
    var hue = layerShift + Math.floor(rnd() * 14), sat = /Cambrian|Ediacaran|Ordovician|Silurian/.test(f.period || '') ? 12 : 26;
    var boneL = 78 + Math.floor(rnd() * 10), boneH = 38 + Math.floor(rnd() * 14);
    return { top: 'hsl(' + hue + ',' + sat + '%,' + L + '%)', left: 'hsl(' + hue + ',' + sat + '%,' + (L - 12) + '%)', right: 'hsl(' + hue + ',' + sat + '%,' + (L - 19) + '%)', bone: 'hsl(' + boneH + ',34%,' + boneL + '%)', dark: 'hsl(' + boneH + ',30%,26%)', shade: 'hsl(' + boneH + ',26%,' + (boneL - 18) + '%)', grain: 'hsl(' + hue + ',' + sat + '%,' + (L + 8) + '%)' };
  }
  var ERR = [];
  var UID = 0;
  function svg(f, px) {
    var id = slugOf(f), seed = hash(id), rnd = rng(seed), kd = kindOf(f), p = traitsFor(f), pal = palette(f, rnd), kind = kd.k;
    var fn = K[kind] || K.lizard, params = finish(f, kd, p, rnd), merged = {}, q; for (q in p) merged[q] = p[q]; for (q in params) merged[q] = params[q]; if (kind === 'swimmer') merged.snout = p.snout;
    var jitter = .96 + rnd() * .08; merged.s = (merged.s || 1) * (kind === 'trilobite' || kind === 'skull' || kind === 'plant' || kind === 'ediacaran' ? 1 : 1) * jitter;
    var draw = function (fill, stroke, shade) { B = fill; D = stroke; SH = shade; try { return fn(merged); } catch (e) { ERR.push(id + ': ' + e.message); return ''; } };
    var art = draw(pal.bone, pal.dark, pal.shade), under = draw('#2a1d12', '#2a1d12', '#2a1d12');
    var scale = kind === 'sauropod' || kind === 'theropod' || kind === 'plesiosaur' || kind === 'snake' || kind === 'mosasaur' || kind === 'swimmer' || kind === 'pterosaur' || kind === 'whale' || kind === 'stegosaur' || kind === 'raptor' || kind === 'hadrosaur' ? .6 : kind === 'skull' || kind === 'trilobite' || kind === 'ediacaran' || kind === 'plant' || kind === 'foot' ? 1.02 : .8;
    var grains = '', i, gx, gy; for (i = 0; i < 14; i++) { gx = 20 + rnd() * 80; gy = 46 + rnd() * 22; grains += '<circle cx="' + f1(gx) + '" cy="' + f1(gy) + '" r="' + f1(.5 + rnd() * .9) + '" fill="' + pal.grain + '" opacity=".6"/>'; }
    /* T9c: bigger specimens, rock grain with real relief, and bones lit so they stand proud of the matrix */
    scale *= scale < .7 ? 1.3 : scale < .9 ? 1.1 : .96; var uid = 'fs' + (++UID);
    var defs = '<defs><filter id="' + uid + 'r" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="' + (seed % 97) + '" result="n"/>' +
      '<feDiffuseLighting in="n" surfaceScale="1.3" diffuseConstant="1.08" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting>' +
      '<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.12" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>' +
      '<radialGradient id="' + uid + 'g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>' +
      '<filter id="' + uid + 'u" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".9"/></filter>' +
      '<filter id="' + uid + 'b" x="-10%" y="-10%" width="120%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation=".9" result="h"/>' +
      '<feSpecularLighting in="h" surfaceScale="2.6" specularConstant=".7" specularExponent="16" lighting-color="#fff6e2" result="sp"><feDistantLight azimuth="235" elevation="42"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/>' +
      '<feDiffuseLighting in="h" surfaceScale="2.6" diffuseConstant="1.1" lighting-color="#fff" result="df"><feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>' +
      '<feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1.15" result="lit"/><feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k2=".75" k3=".25" result="mx"/>' +
      '<feComposite in="spc" in2="mx" operator="arithmetic" k2=".45" k3="1" result="o"/><feComposite in="o" in2="SourceAlpha" operator="in"/></filter></defs>';
    var iso = 'translate(60 56) matrix(' + f1(.866 * scale) + ' ' + f1(.5 * scale) + ' ' + f1(-.866 * scale) + ' ' + f1(.5 * scale) + ' 0 0)';
    var a11y = (f.name ? f.name + ' fossil, isometric illustration' : 'Fossil illustration');
    var out = '<svg class="fs-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 92" width="' + (px || 120) + '" height="' + Math.round((px || 120) * 92 / 120) + '" role="img" aria-label="' + a11y.replace(/[<>"&]/g, '') + '" focusable="false">' + defs +
      '<polygon points="8,56 60,32 112,56 60,80" fill="' + pal.top + '"/><polygon points="8,56 60,80 60,90 8,66" fill="' + pal.left + '"/><polygon points="112,56 60,80 60,90 112,66" fill="' + pal.right + '"/>' + grains +
      '<polygon points="8,56 60,32 112,56 60,80" fill="' + pal.top + '" filter="url(#' + uid + 'r)"/>' +
      '<polygon points="8,56 60,32 112,56 60,80" fill="url(#' + uid + 'g)"/>' +
      '<polygon points="8,56 60,32 112,56 60,80" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".8"/><path d="M8 66L60 90L112 66" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1"/>' +
      '<g transform="' + iso + ' translate(0 3)" opacity=".7" filter="url(#' + uid + 'u)">' + under + '</g><g filter="url(#' + uid + 'b)"><g transform="' + iso + '">' + art + '</g></g></svg>'
    return window.LLL_STUDIO ? window.LLL_STUDIO.svg(out, { cy: .965, rx: .44, ry: .05, key: .2, bounce: .2 }) : out;
  }
  window.LLL_FOSSIL_SPRITE = { errors: ERR, svg: svg, kind: function (f) { return kindOf(f).k; }, hash: hash };
})();
