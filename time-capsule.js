/* T8dd: The Walk-In Time Machine. Step into an isometric time-machine capsule, choose a destination era on the Temporal Console, press
   Activate, ride the temporal warp and arrive in a roamable 2.5D era scene. Walk (arrow keys, WASD or tap), read artifact plaques and talk to
   the era's inventors and thinkers. Era text comes from time-eras.js (window.LLL_TIME_ERAS). Everything is drawn in code; dates are indicative
   documented milestones. */
(function () {
  'use strict';
  var ERAS = window.LLL_TIME_ERAS;
  var anchor = document.getElementById('time-eras') || document.getElementById('timeline-detail') || document.querySelector('.archive-hero');
  if (!ERAS || !anchor || document.getElementById('time-capsule')) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var D = window.LLL_TC_DATA || { THINK: {}, ITEMS: {}, FACE: {}, SUITS: {} }, THINK = D.THINK, ITEMS = D.ITEMS, FACE = D.FACE, SUITS = D.SUITS, LX = window.LLLX;
  /* era costume for the universal avatar (the same LLLX.drawAvatar renderer as city-walk and the island) and the era's hat */
  var ERA_DRESS = { dinosaurs: 'field', ancient: 'egypt', classical: 'toga', islamic: 'robe', renaissance: 'doublet', '1666': 'wig', industrial: 'victorian', electric: 'edwardian', space: 'aviator', digital: 'digital' };
  var ERA_HAT = { dinosaurs: 'explorer', renaissance: 'beret' };
  var BALD = { wig: 1, egypt: 1, robe: 1, victorian: 1, edwardian: 1, aviator: 1 };

  /* per-era look: platform top/side colours, glow hue, label */
  var LOOK = {
    dinosaurs: { top: '#79a35a', l: '#557a3e', r: '#3c5a2c', glow: '110,60%,58%' },
    electric: { top: '#a89a7e', l: '#7a6e58', r: '#574d3e', glow: '48,100%,62%' },
    ancient: { top: '#e2c47c', l: '#b58f4a', r: '#8e6c33', glow: '48,90%,62%' },
    classical: { top: '#9fc58a', l: '#6e8f63', r: '#4f6b47', glow: '160,60%,60%' },
    islamic: { top: '#d9b873', l: '#a98445', r: '#7f6232', glow: '190,80%,62%' },
    renaissance: { top: '#8dbb6e', l: '#6a8f50', r: '#4c6b3a', glow: '12,80%,64%' },
    '1666': { top: '#6fa65a', l: '#4f7d40', r: '#375c2d', glow: '95,65%,62%' },
    industrial: { top: '#8a8d92', l: '#62666c', r: '#454850', glow: '28,85%,60%' },
    space: { top: '#b9bfd0', l: '#8b92a8', r: '#646b82', glow: '265,80%,72%' },
    digital: { top: '#2b3a5c', l: '#1f2b47', r: '#16203a', glow: '170,100%,58%' }
  };


  var U = 24, sc = 1, ox = 0, oy = 0;
  /* ---------- isometric helpers (unit = 1 tile) ---------- */
  function P(x, y, z) { return [ox + (x - y) * U * sc, oy + (x + y) * U * sc * .5 - z * U * sc * .85]; }
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; f = f < 0 ? 0 : f; return 'rgb(' + Math.min(255, Math.round(r * f)) + ',' + Math.min(255, Math.round(g * f)) + ',' + Math.min(255, Math.round(b * f)) + ')'; }
  function poly(pts, fill, stroke) { ctx.beginPath(); pts.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); } }
  function box(x, y, z, w, d, h, c, edge) {
    var t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    poly([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], shade(c, .78), edge);
    poly([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)], shade(c, .58), edge);
    poly(t, shade(c, 1.04), edge);
  }
  function pyramid(x, y, z, w, d, h, c) {
    var a = P(x + w / 2, y + d / 2, z + h), p0 = P(x, y + d, z), p1 = P(x + w, y + d, z), p2 = P(x + w, y, z);
    poly([p0, p1, a], shade(c, .86)); poly([p1, p2, a], shade(c, .6));
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; for (var k = 1; k < 5; k++) { var f = k / 5; ctx.beginPath(); ctx.moveTo(p0[0] + (a[0] - p0[0]) * f, p0[1] + (a[1] - p0[1]) * f); ctx.lineTo(p1[0] + (a[0] - p1[0]) * f, p1[1] + (a[1] - p1[1]) * f); ctx.lineTo(p2[0] + (a[0] - p2[0]) * f, p2[1] + (a[1] - p2[1]) * f); ctx.stroke(); }
  }
  function prism(x, y, z, w, d, h, c) { /* gabled roof, ridge along y */
    var a = P(x + w / 2, y, z + h), b = P(x + w / 2, y + d, z + h);
    poly([P(x, y + d, z), P(x + w, y + d, z), b], shade(c, .8)); poly([P(x + w, y, z), P(x + w, y + d, z), b, a], shade(c, .62)); poly([P(x, y, z), P(x, y + d, z), b, a], shade(c, 1.0));
  }
  function cyl(x, y, z, r, h, c) {
    var b = P(x, y, z), t = P(x, y, z + h), rx = r * U * sc * 1.15, ry = rx * .5;
    ctx.fillStyle = shade(c, .72); ctx.beginPath(); ctx.moveTo(b[0] - rx, b[1]); ctx.lineTo(t[0] - rx, t[1]); ctx.lineTo(t[0] + rx, t[1]); ctx.lineTo(b[0] + rx, b[1]); ctx.ellipse(b[0], b[1], rx, ry, 0, 0, Math.PI); ctx.fill();
    var g = ctx.createLinearGradient(t[0] - rx, 0, t[0] + rx, 0); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)'); ctx.fillStyle = g; ctx.fillRect(t[0] - rx, t[1], rx * 2, b[1] - t[1]);
    ctx.fillStyle = shade(c, 1.08); ctx.beginPath(); ctx.ellipse(t[0], t[1], rx, ry, 0, 0, 7); ctx.fill();
  }
  function cone(x, y, z, r, h, c) { var b = P(x, y, z), t = P(x, y, z + h), rx = r * U * sc * 1.15; ctx.fillStyle = shade(c, .8); ctx.beginPath(); ctx.moveTo(b[0] - rx, b[1]); ctx.lineTo(t[0], t[1]); ctx.lineTo(b[0] + rx, b[1]); ctx.ellipse(b[0], b[1], rx, rx * .5, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = shade(c, .55); ctx.beginPath(); ctx.moveTo(b[0], b[1] + rx * .5); ctx.lineTo(t[0], t[1]); ctx.lineTo(b[0] + rx, b[1]); ctx.ellipse(b[0], b[1], rx, rx * .5, 0, 0, Math.PI * .5); ctx.fill(); }
  function dome(x, y, z, r, c) { var b = P(x, y, z), rx = r * U * sc * 1.15, g = ctx.createRadialGradient(b[0] - rx * .35, b[1] - rx * .7, rx * .1, b[0], b[1] - rx * .3, rx * 1.1); g.addColorStop(0, shade(c, 1.4)); g.addColorStop(1, shade(c, .6)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(b[0], b[1], rx, rx * .5, 0, Math.PI, 0, true); ctx.bezierCurveTo(b[0] + rx, b[1] - rx * 1.25, b[0] - rx, b[1] - rx * 1.25, b[0] - rx, b[1]); ctx.fill(); }
  function tree(x, y, z, r, c, trunk) { cyl(x, y, z, .1, .8, trunk || '#6b4a2b'); var t = P(x, y, z + 1.5); ctx.fillStyle = shade(c, .85); ctx.beginPath(); ctx.ellipse(t[0], t[1], r * U * sc * 1.1, r * U * sc * .95, 0, 0, 7); ctx.fill(); ctx.fillStyle = shade(c, 1.12); ctx.beginPath(); ctx.ellipse(t[0] - r * U * sc * .3, t[1] - r * U * sc * .3, r * U * sc * .6, r * U * sc * .5, 0, 0, 7); ctx.fill(); }
  function glow(x, y, r, hsl, a) { var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'hsla(' + hsl + ',' + a + ')'); g.addColorStop(1, 'hsla(' + hsl + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

  /* floating slab: grass/sand top, strata sides, tapering stratified rock underside */
  function slab(n, depth, look, rock) {
    var A = P(0, 0, 0), B = P(n, 0, 0), C = P(n, n, 0), D = P(0, n, 0), dz = depth, tp = P(n / 2, n / 2, -dz - n * .95);
    var Dl = P(0, n, -dz), Cl = P(n, n, -dz), Bl = P(n, 0, -dz);
    var rk = rock || ['#7a6044', '#5a4632', '#8a7152', '#463525', '#6b5438'];
    poly([D, C, Cl, Dl], shade(look.l, 1), null); poly([C, B, Bl, Cl], shade(look.r, 1), null);
    /* stratified underside */
    var steps = 6;
    for (var k = 0; k < steps; k++) {
      var f0 = k / steps, f1 = (k + 1) / steps, lerp = function (p, q, f) { return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
      var a0 = lerp(Dl, tp, f0), a1 = lerp(Cl, tp, f0), a2 = lerp(Cl, tp, f1), a3 = lerp(Dl, tp, f1);
      poly([a0, a1, a2, a3], shade(rk[k % rk.length], .92)); var b0 = lerp(Cl, tp, f0), b1 = lerp(Bl, tp, f0), b2 = lerp(Bl, tp, f1), b3 = lerp(Cl, tp, f1); poly([b0, b1, b2, b3], shade(rk[(k + 2) % rk.length], .62));
    }
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(Dl[0], Dl[1]); ctx.lineTo(tp[0], tp[1]); ctx.lineTo(Bl[0], Bl[1]); ctx.moveTo(Cl[0], Cl[1]); ctx.lineTo(tp[0], tp[1]); ctx.stroke();
    poly([A, B, C, D], look.top, 'rgba(255,255,255,.18)');
    /* tile grid */
    ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1; for (var g = 1; g < n; g++) { var p0 = P(g, 0, 0), p1 = P(g, n, 0), q0 = P(0, g, 0), q1 = P(n, g, 0); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.stroke(); }
  }

  /* ---------- era dioramas (local tile coordinates 0..6; draw back to front) ---------- */
  var t = 0;
  function puff(x, y, z, k) { var f = RM ? .3 : (t * .5 + k) % 1, p = P(x, y, z + f * 3.2); ctx.fillStyle = 'rgba(235,235,240,' + (.55 * (1 - f)).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(p[0] + f * 10, p[1], (5 + f * 10) * sc, 0, 7); ctx.fill(); }
  var DIORAMA = {
    ancient: function () {
      ctx.fillStyle = 'rgba(70,150,200,.9)'; poly([P(0, 4.6, .02), P(6, 4.6, .02), P(6, 5.4, .02), P(0, 5.4, .02)], '#4aa3d4');
      pyramid(.6, .6, 0, 3.2, 3.2, 3.4, '#e4c27a'); pyramid(3.9, .5, 0, 1.4, 1.4, 1.5, '#d9b36a'); pyramid(4.2, 2.4, 0, 1.1, 1.1, 1.1, '#d3ab62');
      box(3.8, 3.2, 0, 1.6, 1.2, .5, '#c58f5c'); box(4.1, 3.4, .5, 1.0, .8, .5, '#b98350'); box(4.4, 3.6, 1, .5, .4, .5, '#ad7745');
      cyl(.5, 4.2, 0, .12, 2.2, '#e9d8a4'); cone(.5, 4.2, 2.2, .14, .5, '#e0b36a'); tree(5.6, 5.6, 0, .55, '#4f8f3d', '#7a5a2b'); tree(.9, 5.4, 0, .45, '#4f8f3d', '#7a5a2b');
    },
    classical: function () {
      box(.5, .6, 0, 4.6, 3.2, .35, '#efe9d8'); for (var k = 0; k < 6; k++) { cyl(.9 + k * .75, 1.0, .35, .16, 1.9, '#f4efe0'); cyl(.9 + k * .75, 3.4, .35, .16, 1.9, '#f4efe0'); }
      box(.5, .6, 2.25, 4.6, 3.2, .3, '#e8e1cd'); prism(.5, .6, 2.55, 4.6, 3.2, .9, '#d7ccb0');
      for (var j = 0; j < 4; j++) { box(.4 + j * 1.2, 4.7, 0, 1.0, .8, 1.6, '#c9b79a'); var a = P(.9 + j * 1.2, 4.7, .9); ctx.fillStyle = '#3a3226'; ctx.beginPath(); ctx.ellipse(a[0] + 6 * sc, a[1], 7 * sc, 12 * sc, 0, 0, 7); ctx.fill(); }
      tree(5.6, 2.2, 0, .55, '#7b9a5a', '#6b5a3a');
    },
    islamic: function () {
      box(.8, .8, 0, 3.6, 3.2, 1.6, '#e9d7aa'); box(1.2, 1.2, 1.6, 2.8, 2.4, .5, '#e2cc93'); dome(2.6, 2.4, 2.1, 1.35, '#2fb5a9'); cyl(2.6, 2.4, 3.3, .05, .6, '#d4af37');
      [[.5, .5], [4.5, .5]].forEach(function (m) { cyl(m[0], m[1], 0, .26, 3.6, '#f1e4bf'); cyl(m[0], m[1], 3.6, .34, .3, '#d9b873'); cone(m[0], m[1], 3.9, .26, .9, '#2fb5a9'); });
      var f = P(2.6, 5, .02); ctx.fillStyle = '#3aa0c8'; ctx.beginPath(); ctx.ellipse(f[0], f[1], 36 * sc, 17 * sc, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e9d7aa'; ctx.lineWidth = 3; ctx.stroke();
      cyl(2.6, 5, 0, .08, 1.2, '#cfe9f5'); var o = P(5.3, 4.8, 1.4); ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o[0], o[1], 15 * sc, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(o[0] - 15 * sc, o[1]); ctx.lineTo(o[0] + 15 * sc, o[1]); ctx.moveTo(o[0], o[1] - 15 * sc); ctx.lineTo(o[0], o[1] + 15 * sc); ctx.stroke(); cyl(5.3, 4.8, 0, .06, 1.3, '#8a6a2a');
      tree(5.5, 1.0, 0, .5, '#4b8f4a', '#6b5a3a');
    },
    renaissance: function () {
      box(.8, .8, 0, 3.6, 3.6, 1.4, '#f1e2c8'); box(1.3, 1.3, 1.4, 2.6, 2.6, 1.3, '#efdcc0'); dome(2.6, 2.6, 2.7, 1.45, '#d4583b'); cyl(2.6, 2.6, 4.0, .07, .8, '#f1e2c8');
      for (var k = 0; k < 5; k++) { var p = P(2.6, 2.6, 2.7), q = P(2.6 + (k - 2) * .5, 2.6 + 1.4, 2.7); ctx.strokeStyle = 'rgba(255,230,200,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo((p[0] + q[0]) / 2, p[1] - 30 * sc, p[0], p[1] - 62 * sc); ctx.stroke(); }
      box(4.9, .6, 0, .8, .8, 3.8, '#e8d4b6'); prism(4.8, .5, 3.8, 1.0, 1.0, .5, '#c0583d'); box(.4, 4.7, 0, 1.4, .9, .7, '#a9784a'); box(.6, 4.8, .7, .9, .5, .4, '#8a5f38');
      var e = P(3.6, 5.2, 1.0); ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e[0] - 10 * sc, e[1] + 30 * sc); ctx.lineTo(e[0], e[1] - 8 * sc); ctx.lineTo(e[0] + 10 * sc, e[1] + 30 * sc); ctx.stroke(); ctx.fillStyle = '#f6efe0'; ctx.fillRect(e[0] - 14 * sc, e[1] - 12 * sc, 28 * sc, 24 * sc); ctx.fillStyle = '#c9553d'; ctx.fillRect(e[0] - 10 * sc, e[1] - 6 * sc, 9 * sc, 10 * sc); ctx.fillStyle = '#3a6ea5'; ctx.fillRect(e[0] + 1 * sc, e[1] - 6 * sc, 9 * sc, 10 * sc);
      cyl(5.6, 4.9, 0, .18, 2.1, '#2f5d3a'); cone(5.6, 4.9, 1.9, .3, 1.6, '#2f6a3a');
    },
    '1666': function () {
      box(.5, .6, 0, 3.6, 2.6, 1.4, '#c8bba0'); prism(.4, .5, 1.4, 3.8, 2.8, 1.6, '#7a5f4a'); box(3.3, .9, 2.0, .4, .4, 1.5, '#a1583f');
      [[1.2, 3.2], [2.2, 3.2], [3.2, 3.2]].forEach(function (w) { var a = P(w[0], w[1], .75); ctx.fillStyle = '#ffd98a'; ctx.fillRect(a[0] - 5 * sc, a[1] - 7 * sc, 10 * sc, 13 * sc); });
      box(0, 4.3, 0, 6, .25, .55, '#9a8f78');
      cyl(4.6, 4.9, 0, .22, 1.9, '#6b4a2b'); var c = P(4.6, 4.9, 2.9), r = 70 * sc; ctx.fillStyle = '#3b7a3a'; ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * .82, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4f9a47'; ctx.beginPath(); ctx.ellipse(c[0] - r * .25, c[1] - r * .25, r * .6, r * .5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d83a3a'; [[-34, -6], [20, -20], [34, 14], [-8, 24], [-40, 18]].forEach(function (d) { ctx.beginPath(); ctx.arc(c[0] + d[0] * sc, c[1] + d[1] * sc, 5.5 * sc, 0, 7); ctx.fill(); });
      var fall = RM ? .5 : (t * .45) % 1.6, fy = Math.min(1, fall / 1.1), ax = c[0] + 22 * sc, ay = c[1] + 24 * sc + (P(4.6, 4.9, 0)[1] - (c[1] + 24 * sc) + 10 * sc) * fy * fy; ctx.fillStyle = '#e0302f'; ctx.beginPath(); ctx.arc(ax, ay, 7 * sc, 0, 7); ctx.fill(); ctx.fillStyle = '#3b7a3a'; ctx.fillRect(ax - 1, ay - 11 * sc, 2, 4 * sc);
    },
    industrial: function () {
      box(.4, .6, 0, 4.4, 2.8, 1.5, '#a5543a'); for (var k = 0; k < 3; k++) prism(.4 + k * 1.47, .6, 1.5, 1.47, 2.8, .8, '#7c3d2a');
      [[.8, 3.7], [2.0, 3.7], [3.2, 3.7]].forEach(function (c, i) { cyl(c[0], c[1], 0, .26, 3.3 + i * .25, '#8c4a34'); cyl(c[0], c[1], 3.3 + i * .25, .3, .2, '#2c2c30'); puff(c[0], c[1], 3.5 + i * .25, i * .31); puff(c[0], c[1], 3.5 + i * .25, i * .31 + .5); });
      for (var r = 0; r < 12; r++) { var a = P(.2 + r * .5, 5.1, .02), b = P(.2 + r * .5, 5.9, .02); ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
      var q = RM ? 2 : (t * .7) % 5; box(.3 + q, 5.2, .1, 1.4, .6, .55, '#1f2530'); cyl(.5 + q, 5.5, .65, .2, .7, '#2c2c30'); box(1.7 + q, 5.25, .1, .9, .5, .45, '#8a5a2a'); puff(.5 + q, 5.5, 1.3, .2);
      var gp = P(5.2, 1.6, 1.3); ctx.strokeStyle = '#d8a24a'; ctx.lineWidth = 5 * sc; ctx.setLineDash([5 * sc, 5 * sc]); ctx.lineDashOffset = -(RM ? 0 : t * 14); ctx.beginPath(); ctx.arc(gp[0], gp[1], 28 * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(gp[0], gp[1], 12 * sc, 0, 7); ctx.stroke();
    },
    dinosaurs: function () {
      poly([P(0, 4.5, .02), P(6, 4.5, .02), P(6, 6, .02), P(0, 6, .02)], '#4a9aa8', 'rgba(255,255,255,.3)');
      cone(1.7, 1.5, 0, 2.0, 4.0, '#5a4038'); var m = P(1.7, 1.5, 4.0); glow(m[0], m[1], (36 + (RM ? 6 : Math.sin(t * 3) * 5)) * sc, '18,100%,55%', .7);
      ctx.strokeStyle = '#ff7a3a'; ctx.lineWidth = 3 * sc; [[-.5, .8], [.6, 1.0], [.1, .5]].forEach(function (d) { var e = P(1.7 + d[0] * 1.2, 1.5 + d[1] * 1.0, 1.6); ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(e[0], e[1]); ctx.stroke(); });
      puff(1.7, 1.5, 4.1, 0); puff(1.7, 1.5, 4.1, .5);
      [[4.4, 2.6], [5.0, 3.0], [4.8, 2.2]].forEach(function (e) { var q = P(e[0], e[1], .1); ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 4 * sc, 6 * sc, 8 * sc, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.stroke(); });
      box(3.7, 3.3, 0, .5, .5, .35, '#8a8070'); box(5.3, 3.4, 0, .6, .5, .5, '#7a7062');
    },
    electric: function () {
      box(.4, .6, 0, 3.8, 2.4, 1.5, '#9a6a46'); prism(.3, .5, 1.5, 4.0, 2.6, 1.1, '#5a3a2a'); box(3.4, .8, 2.0, .35, .35, 1.4, '#7a4a38');
      [0, 1, 2].forEach(function (j) { var a = P(.8 + j * 1.15, 3.02, .85); ctx.fillStyle = '#ffd98a'; ctx.fillRect(a[0] - 6 * sc, a[1] - 8 * sc, 12 * sc, 16 * sc); glow(a[0], a[1], 22 * sc, '42,100%,65%', .35); });
      [[.5, 4.6], [2.9, 4.6], [5.3, 4.6]].forEach(function (q, i, arr) { cyl(q[0], q[1], 0, .07, 3.2, '#4a3a2a'); var top = P(q[0], q[1], 3.1); ctx.strokeStyle = '#2a1f1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(top[0] - 12 * sc, top[1]); ctx.lineTo(top[0] + 12 * sc, top[1]); ctx.stroke(); if (i) { var pr = P(arr[i - 1][0], arr[i - 1][1], 3.1); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(pr[0], pr[1]); ctx.quadraticCurveTo((pr[0] + top[0]) / 2, (pr[1] + top[1]) / 2 + 14 * sc, top[0], top[1]); ctx.stroke(); } });
      var wv = P(5.3, 4.6, 3.4); for (var w = 0; w < 3; w++) { var f = RM ? .5 : ((t * .6 + w * .33) % 1); ctx.strokeStyle = 'rgba(255,230,150,' + (1 - f).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(wv[0], wv[1], (8 + f * 40) * sc, 0, 7); ctx.stroke(); }
      box(4.4, .8, 0, 1.4, 1.0, .7, '#3a4a5a'); cyl(5.1, 1.3, .7, .5, .35, '#b87333'); var dw = P(5.1, 1.3, 1.3), ang = RM ? .5 : t * 4; ctx.strokeStyle = '#d8d8e0'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(dw[0], dw[1], 11 * sc, 0, 7); ctx.moveTo(dw[0], dw[1]); ctx.lineTo(dw[0] + Math.cos(ang) * 11 * sc, dw[1] + Math.sin(ang) * 6 * sc); ctx.stroke();
      [[.3, 5.6], [5.6, 3.0]].forEach(function (q) { cyl(q[0], q[1], 0, .06, 2.2, '#2a2a30'); var o = P(q[0], q[1], 2.4); glow(o[0], o[1], 34 * sc, '44,100%,62%', .7); ctx.fillStyle = '#fff3c0'; ctx.beginPath(); ctx.arc(o[0], o[1], 5 * sc, 0, 7); ctx.fill(); });
    },
    space: function () {
      [[2, 2.6, 1.4], [4.6, 1.2, .9]].forEach(function (c) { var p = P(c[0], c[1], 0); ctx.fillStyle = 'rgba(70,80,110,.35)'; ctx.beginPath(); ctx.ellipse(p[0], p[1], c[2] * U * sc, c[2] * U * sc * .5, 0, 0, 7); ctx.fill(); });
      /* Apollo 11 landing site: lunar module, flag, rocket */
      var mp = P(1.9, 1.9, 0); ctx.fillStyle = 'rgba(190,195,210,.55)'; ctx.beginPath(); ctx.ellipse(mp[0], mp[1], 2.1 * U * sc, 1.05 * U * sc, 0, 0, 7); ctx.fill();
      [[1.2, 1.2], [2.6, 1.2], [1.2, 2.6], [2.6, 2.6]].forEach(function (q) { var a = P(1.9, 1.9, .65), b = P(q[0] + (q[0] < 1.9 ? -.4 : .4), q[1] + (q[1] < 1.9 ? -.4 : .4), 0); ctx.strokeStyle = '#b8b8c0'; ctx.lineWidth = 2.4 * sc; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
      box(1.35, 1.35, .6,1.1, 1.1, .6, '#d9b04a'); box(1.5, 1.5, 1.2, .8, .8, .6, '#c8ccd8'); cyl(1.9, 1.9, 1.8, .03, .7, '#ddd');
      cyl(3.4, 2.5, 0, .03, 1.9, '#ccc'); poly([P(3.4, 2.5, 1.9), P(3.4, 3.4, 1.9), P(3.4, 3.4, 1.35), P(3.4, 2.5, 1.35)], '#b22234'); poly([P(3.4, 2.5, 1.9), P(3.4, 2.95, 1.9), P(3.4, 2.95, 1.62), P(3.4, 2.5, 1.62)], '#3c3b6e');
      cyl(5.1, 1.0, 0, .3, 3.3, '#f3f4f8'); cyl(5.1, 1.0, 1.0, .31, .25, '#222'); cone(5.1, 1.0, 3.3, .3, 1.0, '#e6e8f0'); var bl = RM ? .5 : (Math.sin(t * 6) + 1) / 2; glow(P(5.1, 1.0, .2)[0], P(5.1, 1.0, .2)[1], 44 * sc, '28,100%,60%', .25 + .2 * bl);
      /* Fleming's laboratory bench with a mould dish */
      box(4.3, 3.7, 0, 1.6, 1.4, 1.1, '#d8d2c0'); prism(4.2, 3.6, 1.1, 1.8, 1.6, .7, '#8a5a3a'); var wn = P(4.3, 5.1, .7); ctx.fillStyle = '#a9d4e8'; ctx.fillRect(wn[0] + 14 * sc, wn[1] - 8 * sc, 14 * sc, 14 * sc);
      box(4.6, 5.3, 0, 1.0, .6, .55, '#8a6a3a'); var dd = P(5.1, 5.6, .6); ctx.fillStyle = '#eef6f8'; ctx.beginPath(); ctx.ellipse(dd[0], dd[1], 14 * sc, 6 * sc, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8fa8b0'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#7fae4a'; ctx.beginPath(); ctx.ellipse(dd[0] - 3 * sc, dd[1], 5 * sc, 2.2 * sc, 0, 0, 7); ctx.fill();
      /* the Wright Flyer on its launching rail */
      box(0, 4.8, 0, 4.0, .2, .1, '#6b5a3a'); box(.6, 4.0, .7, .9, 1.8, .07, '#eadfc5'); box(.6, 4.0, .2, .9, 1.8, .07, '#eadfc5'); [[.7, 4.1], [.7, 5.7], [1.4, 4.1], [1.4, 5.7]].forEach(function (q) { cyl(q[0], q[1], .25, .025, .5, '#6b5a3a'); }); box(.3, 4.85, .12, 2.4, .08, .08, '#7a5a30'); box(2.5, 4.2, .4, .45, 1.4, .05, '#eadfc5'); var pr = P(.2, 4.9, .6), pa = RM ? .3 : t * 14; ctx.strokeStyle = 'rgba(80,60,40,.85)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(pr[0], pr[1] - Math.sin(pa) * 14 * sc); ctx.lineTo(pr[0], pr[1] + Math.sin(pa) * 14 * sc); ctx.stroke();
    },
    digital: function () {
      ctx.strokeStyle = 'rgba(0,255,220,.5)'; ctx.lineWidth = 1.6; [[0, 1, 6, 1], [0, 3, 3, 3], [3, 3, 3, 5], [5, 0, 5, 6], [1, 5, 4, 5]].forEach(function (l, i) { var a = P(l[0], l[1], .02), b = P(l[2], l[3], .02); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); var f = RM ? .4 : (t * .6 + i * .23) % 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 3 * sc, 0, 7); ctx.fill(); });
      for (var k = 0; k < 3; k++) { box(.6 + k * 1.15, .6, 0, 1.0, 1.4, 2.0 + (k % 2) * .6, '#27344f'); for (var r = 0; r < 4; r++) { var a = P(.6 + k * 1.15 + .5, 2.0, .35 + r * .42), on = RM ? r % 2 : (Math.sin(t * 3 + k * 2 + r) > 0); ctx.fillStyle = on ? '#00ffd0' : '#116b66'; ctx.fillRect(a[0] - 12 * sc, a[1] - 3 * sc, 22 * sc, 5 * sc); } }
      cyl(5.0, 1.4, 0, .1, 4.4, '#8b92a8'); for (var w = 0; w < 3; w++) { var rp = P(5.0, 1.4, 4.3), f = RM ? .5 : ((t * .7 + w * .33) % 1); ctx.strokeStyle = 'rgba(0,255,220,' + (1 - f).toFixed(2) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(rp[0], rp[1], (10 + f * 55) * sc, 0, 7); ctx.stroke(); } glow(P(5.0, 1.4, 4.4)[0], P(5.0, 1.4, 4.4)[1], 22 * sc, '170,100%,60%', .8);
      var m = P(3.0, 4.2, 0); poly([[m[0] - 54 * sc, m[1] - 8 * sc], [m[0] + 54 * sc, m[1] - 8 * sc], [m[0] + 54 * sc, m[1] - 92 * sc], [m[0] - 54 * sc, m[1] - 92 * sc]], '#0c1426', '#00ffd0'); ctx.fillStyle = '#00d8b4'; for (var l = 0; l < 6; l++) ctx.fillRect(m[0] - 44 * sc, m[1] - 82 * sc + l * 12 * sc, (30 + ((l * 37) % 50)) * sc, 4 * sc);
      ctx.fillStyle = '#00ffd0'; ctx.fillRect(m[0] + 20 * sc, m[1] - 40 * sc, 22 * sc, 22 * sc);
    }
  };


  /* ---------- scene DOM ---------- */
  var YEAR = { dinosaurs: -150000000, ancient: -3000, classical: -500, islamic: 800, renaissance: 1450, '1666': 1666, industrial: 1769, electric: 1879, space: 1903, digital: 1971 };
  var yl = function (y) { return y <= -100000 ? (Math.abs(y) / 1e6).toFixed(Math.abs(y) < 1e7 ? 1 : 0) + ' Mya' : y < 0 ? Math.abs(y) + ' BCE' : String(y); };
  var sec = document.createElement('section'); sec.className = 'tc'; sec.id = 'time-capsule'; sec.setAttribute('aria-labelledby', 'tc-h');
  sec.innerHTML = '<span class="tc-kick">THE TIME MACHINE · WING 02</span><h2 id="tc-h">Walk into the Time Machine</h2>' +
    '<p class="tc-lede">Walk into the capsule (arrow keys, WASD or tap the floor), choose a destination on the Temporal Console and press <b>Activate Time Machine</b>. You will arrive in a scene you can roam: walk up to the glowing plaques and the inventors and thinkers of the era to learn what happened and how it still shapes today. Dates are indicative of documented milestones.</p>' +
    '<div class="tc-stage"><canvas id="tc-canvas" tabindex="0" role="application" aria-label="Isometric Time Machine. Use the arrow keys or WASD to walk, E or Enter to inspect. The Temporal Console buttons below do the same things with a mouse or keyboard."></canvas><div class="tc-hud" id="tc-hud" role="status" aria-live="polite"></div></div>' +
    '<div class="tc-console" id="tc-console" role="group" aria-label="Temporal Console"><div class="tc-c-head"><b>Temporal Console</b><span id="tc-dest">Choose a destination</span></div><div class="tc-rail" role="radiogroup" aria-label="Destination era">' +
    ERAS.map(function (e, i) { return '<button type="button" role="radio" aria-checked="false" data-i="' + i + '" id="tc-era-' + esc(e.id) + '"><b>' + esc(e.n) + '</b><small>' + esc(e.y) + '</small></button>'; }).join('') +
    '</div><div class="tc-c-act"><button type="button" id="tc-enter">Walk into the capsule</button><button type="button" id="tc-go" disabled>Activate Time Machine</button><button type="button" id="tc-back" hidden>Return to the capsule</button></div></div>' +
    '<div class="tc-info" id="tc-info" aria-live="polite"><p class="tc-hint">Pick an era on the console, step inside the capsule and press Activate. The plaque and briefing for each era appear here.</p></div>';
  anchor.parentNode.insertBefore(sec, anchor);
  var cv = document.getElementById('tc-canvas'), ctx = cv.getContext('2d'), hud = document.getElementById('tc-hud'), info = document.getElementById('tc-info');
  var rail = sec.querySelector('.tc-rail'), bGo = document.getElementById('tc-go'), bEnter = document.getElementById('tc-enter'), bBack = document.getElementById('tc-back'), destEl = document.getElementById('tc-dest');

  /* ---------- state ---------- */
  var mode = 'hall', dest = -1, cur = -1, W = 1000, H = 640, narrow = false, SC = 1.6, scene = null, warp = null, near = null, card = null, target = null;
  var P0 = { x: 3, y: 9.5, vx: 0, vy: 0, face: 1, walk: 0 }, keys = {};
  var HALL = { w: 16, h: 12, cx: 8.2, cy: 5.2, R: 3.3 };
  function size() { narrow = sec.clientWidth < 720; var cw = cv.parentNode.clientWidth || 800, dpr = Math.min(2, window.devicePixelRatio || 1); W = narrow ? 640 : 1000; H = narrow ? 820 : 640; SC = narrow ? 1.25 : 1.6; cv.style.aspectRatio = W + '/' + H; cv.width = Math.round(cw * dpr); cv.height = Math.round(cw * dpr * H / W); }

  /* ---------- world <-> screen ---------- */
  var cam = { x: 8, y: 6 };
  function setOrigin(wx, wy) { sc = SC; ox = W / 2 + ((wx - cam.x) - (wy - cam.y)) * U * sc; oy = H * .58 + ((wx - cam.x) + (wy - cam.y)) * U * sc * .5; }
  function toWorld(px, py) { var sx = (px - W / 2) / (U * SC), sy = (py - H * .58) / (U * SC * .5); return { x: cam.x + (sx + sy) / 2, y: cam.y + (sy - sx) / 2 }; }
  function wP(x, y, z) { setOrigin(0, 0); return P(x, y, z || 0); }

  /* ---------- figures: the universal avatar (LLLX.drawAvatar) plus an era costume drawn in the same avatar space ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function bodyFill(c, by, col, edge) { c.fillStyle = col; rr(c, -11, -35 + by, 22, 24, 7); c.fill(); c.strokeStyle = edge || 'rgba(0,0,0,.35)'; c.lineWidth = 1.4; c.stroke(); }
  var DRESS = {
    field: function (c, by) { bodyFill(c, by, '#b9a27a', '#7a6a48'); c.fillStyle = '#8f7a52'; c.fillRect(-8, -28 + by, 6, 6); c.fillRect(2, -28 + by, 6, 6); c.fillStyle = '#6b3a22'; c.fillRect(-11, -19 + by, 22, 2.5); },
    egypt: function (c, by, hy) { bodyFill(c, by, '#f3ecd6', '#b8a878'); c.fillStyle = '#d4af37'; c.beginPath(); c.ellipse(0, -34 + by, 10, 4.5, 0, 0, Math.PI); c.fill(); c.fillStyle = '#2c4f9e'; c.beginPath(); c.arc(0, hy + 3, 11.8, Math.PI, 0); c.fill(); c.fillRect(-12.5, hy + 3, 4, 13); c.fillRect(8.5, hy + 3, 4, 13); c.fillStyle = '#d4af37'; c.fillRect(-11.8, hy - 1, 23.6, 2); },
    toga: function (c, by, hy) { bodyFill(c, by, '#f7f4ea', '#b9b29c'); c.strokeStyle = '#7a2a6a'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-9, -34 + by); c.lineTo(9, -14 + by); c.stroke(); c.strokeStyle = '#4f8f3d'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, hy + 3, 11, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); c.fillStyle = '#6fb04d'; for (var k = 0; k < 6; k++) { var a = Math.PI * (1.08 + k * .16); c.beginPath(); c.ellipse(Math.cos(a) * 11, hy + 3 + Math.sin(a) * 11, 2.4, 1.3, a, 0, 7); c.fill(); } },
    robe: function (c, by, hy) { bodyFill(c, by, '#1f8f86', '#0f5f59'); c.fillStyle = '#d4af37'; c.fillRect(-1, -35 + by, 2, 24); c.fillRect(-11, -14 + by, 22, 3); c.fillStyle = '#f4eedb'; c.beginPath(); c.ellipse(0, hy - 3, 12.5, 6.5, 0, 0, 7); c.fill(); c.strokeStyle = '#c9bfa0'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#1f8f86'; c.fillRect(-12, hy - 2, 24, 2.2); c.fillStyle = '#d4af37'; c.beginPath(); c.arc(4, hy - 4, 2, 0, 7); c.fill(); },
    doublet: function (c, by, hy) { bodyFill(c, by, '#8a2b3b', '#4f1020'); c.fillStyle = '#d8b36a'; for (var k = 0; k < 4; k++) { c.beginPath(); c.arc(0, -30 + by + k * 5, 1.1, 0, 7); c.fill(); } c.fillRect(-11, -19 + by, 22, 2); c.fillStyle = '#f6f1e4'; c.beginPath(); c.ellipse(0, -35 + by, 12.5, 4.2, 0, 0, 7); c.fill(); c.strokeStyle = '#cfc6ae'; c.lineWidth = 1; c.stroke(); },
    wig: function (c, by, hy) { bodyFill(c, by, '#2b2630', '#12101a'); c.fillStyle = '#d4af37'; for (var k = 0; k < 3; k++) { c.beginPath(); c.arc(0, -29 + by + k * 5, 1, 0, 7); c.fill(); } c.fillStyle = '#f6f3ee'; c.beginPath(); c.moveTo(-3.5, -35 + by); c.lineTo(3.5, -35 + by); c.lineTo(0, -26 + by); c.closePath(); c.fill(); c.fillStyle = '#e6e1d8'; c.beginPath(); c.arc(0, hy + 3, 12.2, Math.PI, 0); c.fill(); c.fillRect(-12.2, hy + 3, 24.4, 3); [[-11.5, 9], [11.5, 9], [-11.8, 16], [11.8, 16]].forEach(function (q) { c.beginPath(); c.arc(q[0], hy + q[1], 4.6, 0, 7); c.fill(); }); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.beginPath(); c.arc(0, hy + 3, 12.2, Math.PI, 0); c.stroke(); },
    victorian: function (c, by, hy) { bodyFill(c, by, '#34363f', '#17181d'); c.fillStyle = '#8a6a3a'; c.fillRect(-5, -33 + by, 10, 18); c.fillStyle = '#f2efe6'; c.beginPath(); c.moveTo(-3, -35 + by); c.lineTo(3, -35 + by); c.lineTo(0, -29 + by); c.closePath(); c.fill(); c.fillStyle = '#a03a3a'; c.fillRect(-2, -35 + by, 4, 3); c.fillStyle = '#17171c'; c.beginPath(); c.ellipse(0, hy + .5, 13, 3.2, 0, 0, 7); c.fill(); rr(c, -8, hy - 15, 16, 15, 2); c.fill(); c.fillStyle = '#a03a3a'; c.fillRect(-8, hy - 3, 16, 2.6); },
    edwardian: function (c, by, hy) { bodyFill(c, by, '#5a4a3a', '#2a2018'); c.fillStyle = '#3a2f26'; c.fillRect(-5, -33 + by, 10, 18); c.strokeStyle = '#d4af37'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-4, -24 + by); c.quadraticCurveTo(0, -19 + by, 4, -24 + by); c.stroke(); c.fillStyle = '#232328'; c.beginPath(); c.arc(0, hy + 2, 10, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(0, hy + 2, 13, 3, 0, 0, 7); c.fill(); c.strokeStyle = '#2a1b12'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, hy + 12); c.quadraticCurveTo(-3, hy + 8.5, 0, hy + 10.5); c.quadraticCurveTo(3, hy + 8.5, 7, hy + 12); c.stroke(); },
    aviator: function (c, by, hy) { bodyFill(c, by, '#7a5230', '#3a2412'); c.fillStyle = '#d8cdb8'; c.beginPath(); c.ellipse(0, -35 + by, 11, 4, 0, 0, 7); c.fill(); c.fillStyle = '#f4f1e6'; c.beginPath(); c.moveTo(-9, -38 + by); c.lineTo(-21, -35 + by); c.lineTo(-19, -29 + by); c.lineTo(-8, -33 + by); c.closePath(); c.fill(); c.fillStyle = '#5a3a20'; c.beginPath(); c.arc(0, hy + 3, 11.2, Math.PI, 0); c.fill(); c.fillRect(-11.5, hy + 3, 3, 8); c.fillRect(8.5, hy + 3, 3, 8); c.fillStyle = '#9fd8e8'; c.strokeStyle = '#222'; c.lineWidth = 1.2; [-3.5, 4].forEach(function (x) { c.beginPath(); c.arc(x, hy - 1, 3.2, 0, 7); c.fill(); c.stroke(); }); },
    suit: function (c, by, hy) { bodyFill(c, by, '#f5f5f7', '#9aa0b0'); c.fillStyle = '#9aa0b0'; c.fillRect(-6, -30 + by, 12, 8); c.fillStyle = '#e8662a'; c.fillRect(-11, -16 + by, 22, 3); c.fillStyle = '#c9cfdd'; c.fillRect(-9, -37 + by, 18, 3); c.fillStyle = 'rgba(205,230,255,.22)'; c.strokeStyle = '#e8eef8'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, hy + 5, 14, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(212,175,55,.3)'; c.beginPath(); c.ellipse(0, hy + 4, 9, 6, 0, 0, 7); c.fill(); },
    digital: function (c, by, hy) { bodyFill(c, by, '#2a2f45', '#10131f'); c.strokeStyle = '#45e8d6'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-3, -35 + by); c.lineTo(0, -25 + by); c.lineTo(3, -35 + by); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-3, -25 + by, 6, 4); c.strokeStyle = '#111'; c.lineWidth = 2.2; c.beginPath(); c.arc(0, hy + 2, 12, Math.PI, 0); c.stroke(); c.fillStyle = '#111'; c.fillRect(-13.5, hy + 2, 4, 7); c.fillRect(9.5, hy + 2, 4, 7); c.strokeStyle = '#111'; c.lineWidth = 1.1; [-2.5, 4].forEach(function (x) { c.beginPath(); c.arc(x, hy + 6, 3.2, 0, 7); c.stroke(); }); }
  };
  function avatar(p, s, look, step, dir, dress) {
    look = look || {}; step = step || 0; dir = dir || 1;
    var by = -Math.abs(Math.sin(step)) * 2.2, hy = -47 + by;
    if (LX && LX.drawAvatar) LX.drawAvatar(ctx, p[0], p[1], s, look, step, dir); else { ctx.fillStyle = '#45e8d6'; ctx.fillRect(p[0] - 8 * s, p[1] - 40 * s, 16 * s, 40 * s); }
    var d = dress && DRESS[dress];
    if (d || look.beard) { ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(dir * s, s); if (d) d(ctx, by, hy); if (look.beard) { ctx.fillStyle = look.beard; ctx.beginPath(); ctx.moveTo(-7, hy + 12); ctx.quadraticCurveTo(0, hy + 23, 7, hy + 12); ctx.quadraticCurveTo(0, hy + 14.5, -7, hy + 12); ctx.fill(); } ctx.restore(); }
  }
  function figure(x, y, o) { var p = wP(x, y, 0); avatar(p, SC * .88, o.look, o.walking ? o.walk * 9 : 0, o.face || 1, o.dress); return p; }
  function playerLook(inEra) {
    var l = Object.assign({ skin: 2, hair: 'short', hairColor: 1, hat: 'none', outfit: 'jacket', color: 0, badge: 'compass' }, LX && LX.getAvatar ? LX.getAvatar() : {});
    if (!inEra) return l;
    var d = ERA_DRESS[ERAS[cur] && ERAS[cur].id]; l.hat = ERA_HAT[ERAS[cur].id] || 'none'; if (BALD[d]) l.hair = 'none'; return l;
  }
  var playerDress = function () { return mode === 'hall' ? null : ERA_DRESS[ERAS[cur] && ERAS[cur].id]; };
  /* ---------- painted sprites for dinosaurs and invention plaques (side view, feet at the origin, facing right) ---------- */
  function sprite(kind, p, s) {
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function ell(x, y, rx, ry, c, rot) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fill(); }
    function pg(pts, c) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill(); }
    function ln(a, b, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    var br = RM ? 0 : Math.sin(t * 2) * 1.2;
    if (kind !== 'ptero') ell(0, 1, kind === 'brach' ? 40 : 32, 7, 'rgba(0,0,0,.25)');
    if (kind === 'trex') {
      ln([-6, -26], [-2, -4], 9, '#1f4a33'); ln([-2, -4], [11, 0], 5, '#1f4a33');
      pg([[-18, -46], [-66, -30], [-62, -26], [-18, -26]], '#2f6a4a'); ell(0, -36 + br, 26, 15, '#2f6a4a', -.2); ell(4, -29 + br, 15, 6, '#b9c98a', -.2);
      ln([5, -26], [9, -4], 10, '#3a7a56'); ln([9, -4], [22, 0], 5, '#3a7a56');
      pg([[14, -46], [26, -72], [40, -68], [28, -40]], '#2f6a4a'); pg([[28, -74], [58, -72], [63, -64], [57, -58], [30, -58]], '#2f6a4a'); pg([[30, -59], [57, -59], [53, -53], [34, -52]], '#1f4a33');
      [[40, -59], [46, -59], [52, -59]].forEach(function (q) { pg([[q[0], q[1]], [q[0] + 3, q[1]], [q[0] + 1.5, q[1] + 4]], '#fff'); });
      ell(46, -68, 2.2, 2.2, '#fff'); ell(46.6, -68, 1, 1, '#111'); ln([22, -42], [31, -35], 3.2, '#1f4a33');
    } else if (kind === 'tric') {
      [-14, -4, 14, 24].forEach(function (x, i) { ln([x, -18], [x, 0], 8, i % 2 ? '#8a6a40' : '#74562f'); });
      pg([[-28, -32], [-54, -14], [-28, -18]], '#a07a4a'); ell(0, -26 + br, 30, 16, '#a07a4a'); ell(2, -19 + br, 22, 7, '#b9c98a');
      ell(26, -40, 11, 17, '#c8553d', -.35); ell(42, -24, 15, 10, '#a07a4a');
      pg([[40, -33], [68, -50], [45, -26]], '#f1ead2'); pg([[33, -33], [56, -55], [38, -27]], '#f1ead2'); pg([[54, -26], [66, -23], [54, -19]], '#f1ead2');
      ell(44, -29, 2, 2, '#fff'); ell(44.6, -29, 1, 1, '#111');
    } else if (kind === 'brach') {
      [-16, -5, 12, 23].forEach(function (x, i) { ln([x, -32], [x, 0], 9, i % 2 ? '#7b9bb8' : '#506f8a'); });
      pg([[-24, -52], [-72, -26], [-68, -22], [-24, -34]], '#6a8aa8'); ell(0, -44 + br, 28, 15, '#6a8aa8'); ell(2, -36 + br, 20, 7, '#d5e2ee');
      ctx.strokeStyle = '#6a8aa8'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(20, -52); ctx.quadraticCurveTo(40, -78, 31, -114); ctx.stroke();
      ell(33, -118, 8, 5, '#6a8aa8', -.3); ell(35, -119, 1.6, 1.6, '#111');
    } else if (kind === 'ptero') {
      var f = RM ? 0 : Math.sin(t * 3) * 10; ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 1, 26, 6, 0, 0, 7); ctx.fill(); ctx.translate(0, -62 + br * 3);
      pg([[-4, 0], [-54, -8 - f], [-38, 8], [-6, 5]], '#d09a6a'); ell(0, 0, 13, 4.5, '#b0704a'); pg([[4, 1], [50, -3 + f * .6], [34, 10], [6, 6]], '#8a5236'); pg([[10, -2], [42, 2], [10, 3.5]], '#b0704a'); pg([[4, -3], [-16, -15], [0, 1]], '#b0704a'); ell(9, -1, 1.4, 1.4, '#111');
    } else if (kind === 'cycad') {
      pg([[-5, 0], [5, 0], [4, -36], [-4, -36]], '#6b5a3a'); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; for (var q = 0; q < 6; q++) { ctx.beginPath(); ctx.moveTo(-4, -q * 6); ctx.lineTo(4, -q * 6 - 3); ctx.stroke(); }
      for (var k = 0; k < 9; k++) { var a = -Math.PI * (.08 + .84 * k / 8), ex = Math.cos(a) * 40, ey = Math.sin(a) * 28 - 36; ctx.strokeStyle = k % 2 ? '#2f7a3a' : '#3f9a4a'; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(Math.cos(a) * 20, Math.sin(a) * 38 - 44, ex, ey + 8); ctx.stroke(); }
    } else if (kind === 'bulb') {
      pg([[-14, 0], [14, 0], [11, -9], [-11, -9]], '#8a8d92'); ln([0, -9], [0, -16], 5, '#555');
      var fl = RM ? .8 : .75 + Math.sin(t * 5) * .1; var g = ctx.createRadialGradient(0, -38, 2, 0, -38, 36); g.addColorStop(0, 'rgba(255,236,150,' + fl + ')'); g.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -38, 36, 0, 7); ctx.fill();
      ell(0, -38, 13, 15, 'rgba(255,244,190,.92)'); pg([[-5, -24], [5, -24], [4, -17], [-4, -17]], '#9a9a9a'); ctx.strokeStyle = '#d86a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3, -25); ctx.quadraticCurveTo(-5, -38, -1, -42); ctx.quadraticCurveTo(2, -38, 3, -25); ctx.stroke();
    } else if (kind === 'phone') {
      pg([[-9, 0], [9, 0], [9, -8], [-9, -8]], '#6a4a2a'); rr(ctx, -11, -44, 22, 36, 3); ctx.fillStyle = '#8a5a3a'; ctx.fill(); ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 1.5; ctx.stroke();
      ell(-5, -38, 3.6, 3.6, '#d4af37'); ell(5, -38, 3.6, 3.6, '#d4af37'); ell(0, -26, 4.5, 3, '#222'); ln([0, -26], [0, -20], 2, '#222'); ln([11, -32], [19, -24], 3.4, '#222'); ell(20, -23, 3, 4, '#222', -.6); ln([-11, -28], [-17, -24], 2.4, '#b8860b');
    } else if (kind === 'flyer') {
      ln([-44, 0], [52, 0], 3, '#6b5a3a'); pg([[-34, -36], [34, -42], [40, -38], [-30, -32]], '#eadfc5'); pg([[-34, -20], [34, -26], [40, -22], [-30, -16]], '#eadfc5');
      [[-28, -34, -26], [28, -40, -22], [-28, -20, -20]].forEach(function () { }); ln([-28, -33], [-28, -19], 1.6, '#6b5a3a'); ln([28, -39], [28, -25], 1.6, '#6b5a3a'); ln([0, -37], [0, -23], 1.6, '#6b5a3a');
      ln([-30, -8], [38, -12], 2.6, '#7a5a30'); ell(-4, -26, 5, 4, '#555'); pg([[44, -22], [58, -25], [58, -20], [44, -17]], '#eadfc5');
      var pa = RM ? .3 : t * 14; ctx.strokeStyle = 'rgba(80,60,40,.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-38, -26 - Math.sin(pa) * 12); ctx.lineTo(-38, -26 + Math.sin(pa) * 12); ctx.stroke();
    } else if (kind === 'petri') {
      pg([[-26, -22], [26, -22], [26, -17], [-26, -17]], '#8a6a3a'); ln([-22, -17], [-22, 0], 3, '#6a4a2a'); ln([22, -17], [22, 0], 3, '#6a4a2a');
      ell(0, -26, 17, 6.5, 'rgba(232,242,244,.95)'); ctx.strokeStyle = '#8fa8b0'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -26, 17, 6.5, 0, 0, 7); ctx.stroke(); ell(-4, -26, 6, 2.6, '#7fae4a'); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(-4, -26, 10, 4, 0, 0, 7); ctx.stroke();
      ln([30, -22], [34, -50], 2.4, '#555'); ell(34, -54, 3.5, 6, '#444', .3);
    } else if (kind === 'lander') {
      ln([-10, -22], [-27, -1], 3, '#b8b8c0'); ln([10, -22], [27, -1], 3, '#b8b8c0'); ln([-5, -22], [-12, -1], 2.4, '#9a9aa6'); ell(-27, 0, 6, 2, '#999'); ell(27, 0, 6, 2, '#999');
      rr(ctx, -15, -32, 30, 11, 3); ctx.fillStyle = '#d9b04a'; ctx.fill(); pg([[-11, -32], [11, -32], [8, -50], [-8, -50]], '#c8ccd8'); ell(0, -42, 3.2, 4.4, '#222'); ln([0, -50], [0, -60], 1.4, '#ddd'); ell(12, -55, 5, 2.6, '#eee', -.3);
      ln([38, 0], [38, -38], 2, '#ccc'); pg([[38, -38], [58, -36], [58, -26], [38, -28]], '#b22234'); pg([[38, -38], [47, -37.5], [47, -32], [38, -32.5]], '#3c3b6e');
    }
    ctx.restore();
  }
  var COATS = ['#8a3b3b', '#3b6a8a', '#6a8a3b', '#7a4a8a', '#8a6a3b', '#3b8a7a'];
  var SKINS = ['#f1c9a0', '#c98f60', '#8a5a3a', '#e0b48c', '#6b4228'];

  /* ---------- hall (the capsule) ---------- */
  function circle(cx, cy, r, z, n) { var a = []; for (var k = 0; k < n; k++) a.push(P(cx + Math.cos(k * 6.2832 / n) * r, cy + Math.sin(k * 6.2832 / n) * r, z)); return a; }
  function hallFloor() {
    for (var x = 0; x < HALL.w; x++) for (var y = 0; y < HALL.h; y++) poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], (x + y) % 2 ? '#1c2540' : '#222c4b', 'rgba(120,200,255,.07)');
    /* back walls with era portal frames */
    box(0, 0, 0, HALL.w, .4, 3.4, '#27325a'); box(0, 0, 0, .4, HALL.h, 3.4, '#222c52');
    for (var i = 0; i < ERAS.length; i++) { var look = LOOK[ERAS[i].id], g = look.glow, x0 = .9 + i * 1.5, a = P(x0, .42, 1.1), b = P(x0 + 1.0, .42, 1.1), c = P(x0 + 1.0, .42, 2.8), d = P(x0, .42, 2.8); poly([a, b, c, d], 'hsla(' + g + ',.28)', 'hsla(' + g + ',.9)'); var m = P(x0 + .5, .42, 1.95); glow(m[0], m[1], 30 * sc, g, .5); ctx.fillStyle = '#fff'; ctx.font = '700 ' + Math.round(9 * sc) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(yl(YEAR[ERAS[i].id]), m[0], m[1]); }
    for (var j = 0; j < 5; j++) { var wy = P(.42, 1.6 + j * 2, 1.9), s = 14 * sc; ctx.fillStyle = 'rgba(160,210,255,.25)'; ctx.fillRect(wy[0] - s * .5, wy[1] - s, s, s * 1.6); }
  }
  function capsuleBack() {
    var C = HALL, ring = circle(C.cx, C.cy, C.R + .35, .02, 40); poly(ring, '#313c63', 'rgba(143,234,255,.6)');
    poly(circle(C.cx, C.cy, C.R - .1, .06, 40), '#1a2340', 'rgba(143,234,255,.85)'); poly(circle(C.cx, C.cy, C.R * .62, .08, 32), '#233058', 'rgba(143,234,255,.5)');
    var pulse = RM ? .5 : (Math.sin(t * 2) + 1) / 2; var cc = P(C.cx, C.cy, .1); glow(cc[0], cc[1], C.R * U * SC * 1.6, '190,100%,60%', .12 + .1 * pulse);
    for (var k = 0; k < 12; k++) { var a = k * Math.PI / 6 + (RM ? 0 : t * .3), q = P(C.cx + Math.cos(a) * C.R * .8, C.cy + Math.sin(a) * C.R * .8, .12); ctx.fillStyle = 'rgba(160,240,255,' + (.4 + .5 * Math.abs(Math.sin(t * 2 + k))) + ')'; ctx.fillRect(q[0] - 3, q[1] - 2, 6, 4); }
    /* curved back wall: a strip of panels over the back arc */
    var n = 14; for (var i = 0; i < n; i++) {
      var a0 = Math.PI * (1.0 + i / n * 1.0) - Math.PI * .25 + .02, a1 = Math.PI * (1.0 + (i + 1) / n * 1.0) - Math.PI * .25, R = C.R, Hh = 3.6;
      var p0 = [C.cx + Math.cos(a0) * R, C.cy + Math.sin(a0) * R], p1 = [C.cx + Math.cos(a1) * R, C.cy + Math.sin(a1) * R], am = (a0 + a1) / 2, lit = .55 + .45 * Math.cos(am - Math.PI * 1.25);
      poly([P(p0[0], p0[1], 0), P(p1[0], p1[1], 0), P(p1[0], p1[1], Hh), P(p0[0], p0[1], Hh)], shade('#46568a', .6 + lit * .55), 'rgba(0,0,0,.25)');
      if (i % 2 === 0) { var w0 = P(p0[0], p0[1], 1.2), w1 = P(p1[0], p1[1], 1.2), w2 = P(p1[0], p1[1], 2.9), w3 = P(p0[0], p0[1], 2.9); poly([w0, w1, w2, w3], 'rgba(255,220,150,' + (.5 + .25 * Math.sin(t * 1.5 + i)) + ')', 'rgba(255,240,200,.6)'); }
    }
    var top = circle(C.cx, C.cy, C.R, 3.6, 40).filter(function (p, i) { return i >= 20 && i <= 40 || i < 1; }); ctx.strokeStyle = 'rgba(143,234,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); circle(C.cx, C.cy, C.R, 3.6, 40).forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke();
    var sg = P(C.cx, C.cy - C.R, 4.4); label('TIME MACHINE', sg[0], sg[1], 22 * SC / 1.6 + 4, '#bff3ff');
    /* time crystal */
    var cr = P(C.cx, C.cy, 1.6 + (RM ? 0 : Math.sin(t * 1.4) * .12)), s = 22 * SC; glow(cr[0], cr[1], s * 2.6, '190,100%,65%', .5);
    ctx.fillStyle = '#9fe9ff'; ctx.beginPath(); ctx.moveTo(cr[0], cr[1] - s * 1.5); ctx.lineTo(cr[0] + s * .7, cr[1]); ctx.lineTo(cr[0], cr[1] + s * 1.5); ctx.lineTo(cr[0] - s * .7, cr[1]); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.moveTo(cr[0], cr[1] - s * 1.5); ctx.lineTo(cr[0] + s * .7, cr[1]); ctx.lineTo(cr[0], cr[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(160,240,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cr[0], cr[1], s * 1.5, s * .55, RM ? .3 : t * .8, 0, 7); ctx.stroke();
  }
  function consoleBox() {
    var C = HALL, x = C.cx - 2.4, y = C.cy - 1.6; box(x, y, 0, 1.5, .9, .95, '#39466f', 'rgba(0,0,0,.3)');
    var a = P(x + .08, y + .9, .95), b = P(x + 1.42, y + .9, .95), c = P(x + 1.42, y + .9, 1.9), d = P(x + .08, y + .9, 1.9);
    poly([a, b, c, d], '#07101f', cur >= 0 || dest >= 0 ? 'hsla(' + LOOK[ERAS[Math.max(dest, cur)].id].glow + ',.95)' : 'rgba(143,234,255,.8)');
    var m = P(x + .75, y + .9, 1.45); ctx.fillStyle = '#9fefff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + Math.round(8.5 * SC) + 'px system-ui'; ctx.fillText(dest >= 0 ? ERAS[dest].n.slice(0, 16) : 'SELECT ERA', m[0], m[1] - 5 * SC); ctx.fillStyle = '#ffd27a'; ctx.font = '700 ' + Math.round(9 * SC) + 'px ui-monospace,monospace'; ctx.fillText(dest >= 0 ? yl(YEAR[ERAS[dest].id]) : '----', m[0], m[1] + 6 * SC);
    for (var k = 0; k < 5; k++) { var q = P(x + .2 + k * .27, y + .5, .96); ctx.fillStyle = (k + Math.floor(RM ? 0 : t * 2)) % 3 === 0 ? '#ff6b6b' : '#6bff9b'; ctx.beginPath(); ctx.arc(q[0], q[1], 3 * SC, 0, 7); ctx.fill(); }
  }
  function capsuleFront() {
    var C = HALL; [[Math.PI * .25 - .03], [Math.PI * 1.25 + .03]].forEach(function (a) { var x = C.cx + Math.cos(a[0]) * (C.R + .05), y = C.cy + Math.sin(a[0]) * (C.R + .05); cyl(x, y, 0, .28, 3.6, '#8e9ab8'); var o = P(x, y, 3.9); glow(o[0], o[1], 26 * SC, '190,100%,65%', .8); ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.arc(o[0], o[1], 5 * SC, 0, 7); ctx.fill(); });
  }

  /* ---------- era scenes ---------- */
  var GROUND = { dinosaurs: ['#6f9a52', '#668f4a'], electric: ['#8a7a62', '#7e6f58'], ancient: ['#d9bf80', '#cfb274'], classical: ['#a9c69a', '#9ebd8f'], islamic: ['#d8b978', '#cdae6c'], renaissance: ['#8fbb72', '#85b068'], '1666': ['#78ad62', '#6ea159'], industrial: ['#7d8189', '#73777f'], space: ['#a9aebe', '#9ea3b5'], digital: ['#1d2a48', '#192540'] };
  var SKY = { dinosaurs: ['#f2a65a', '#fbe3b0'], electric: ['#1b2a5a', '#e8a05a'], ancient: ['#f6c177', '#fbe3b0'], classical: ['#8ec5ff', '#e6f3ff'], islamic: ['#1b2a5a', '#e8b66a'], renaissance: ['#a8c8f0', '#f6e4c8'], '1666': ['#2a3b6a', '#e8b88a'], industrial: ['#6b6f78', '#c9a77a'], space: ['#05081a', '#1b2a5a'], digital: ['#050714', '#0b2a3a'] };
  function build(i) {
    var e = ERAS[i], id = e.id, S = { i: i, id: id, w: 16, h: 16, ents: [], decor: [], solid: [{ x: 5, y: 5, w: 6.2, h: 6.2 }], portal: { x: 1.6, y: 14.4 } };
    var seed = 9100 + i * 77; function r() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    var spots = [[3.2, 8.4], [8, 13.2], [13.2, 8.2], [8, 2.4], [5.4, 13.8]], OZ = { trex: 3.1, tric: 2.2, brach: 5.0, ptero: 4.5, cycad: 2.6, bulb: 2.4, phone: 2.4, flyer: 2.2, petri: 2.0, lander: 3.2 };
    (ITEMS[id] || []).forEach(function (h, k) { var sp = spots[k % spots.length]; S.ents.push({ kind: 'art', x: sp[0], y: sp[1], n: k + 1, title: h[0], when: h[1], who: h[2], how: h[3], sp: h[4] || '', oz: OZ[h[4]] || 1.35 }); });
    var th = THINK[id] || [], ns = [[3, 3], [13.2, 3], [13.4, 12.2], [3, 5.9], [12.6, 5.4]];
    th.forEach(function (p, k) { if (k >= 5) return; var sp = ns[k], f = FACE[p[0]] || [(i + k) % 6, 'short', 1, 0], dr = SUITS[p[0]] === undefined ? ERA_DRESS[id] : (SUITS[p[0]] === 'none' ? null : SUITS[p[0]]); S.ents.push({ kind: 'npc', x: sp[0], y: sp[1], name: p[0], dates: p[1], text: p[2], how: p[3] || '', dress: dr, look: { skin: f[0], hair: BALD[dr] ? 'none' : f[1], hairColor: f[2], hat: ERA_HAT[id] || 'none', outfit: 'jacket', color: (i + k * 3) % 8, badge: 'none', beard: f[3] || 0 } }); });
    for (var d = 0; d < 26; d++) { var x = 1 + r() * 14, y = 1 + r() * 14; if (x > 4.4 && x < 11.8 && y > 4.4 && y < 11.8) continue; if (S.ents.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 1.4; }) || Math.hypot(x - S.portal.x, y - S.portal.y) < 1.6) continue; S.decor.push({ x: x, y: y, k: Math.floor(r() * 3) }); }
    return S;
  }
  function drawDecor(d, id) {
    var g = GROUND[id];
    if (id === 'digital') { var p = wP(d.x, d.y, 0); ctx.fillStyle = 'rgba(0,255,220,.7)'; ctx.fillRect(p[0] - 2, p[1] - 14 * SC, 4, 14 * SC); glow(p[0], p[1] - 14 * SC, 12 * SC, '170,100%,60%', .8); return; }
    if (id === 'space') { var q = wP(d.x, d.y, 0); ctx.fillStyle = 'rgba(70,80,110,.55)'; ctx.beginPath(); ctx.ellipse(q[0], q[1], 14 * SC * (.6 + d.k * .25), 7 * SC * (.6 + d.k * .25), 0, 0, 7); ctx.fill(); return; }
    if (id === 'industrial' || id === 'electric') { box(d.x, d.y, 0, .5, .5, .5 + d.k * .3, id === 'electric' ? '#7a6248' : '#6a5a4a'); return; }
    if (id === 'dinosaurs') { var fp = wP(d.x, d.y, 0); if (d.k === 2) { box(d.x, d.y, 0, .5, .45, .35, '#8a8070'); return; } ctx.strokeStyle = d.k ? '#2f7a3a' : '#3f9a4a'; ctx.lineWidth = 2.6 * SC / 1.6; ctx.lineCap = 'round'; for (var fk = 0; fk < 7; fk++) { var fa = -Math.PI * (.1 + .8 * fk / 6); ctx.beginPath(); ctx.moveTo(fp[0], fp[1]); ctx.quadraticCurveTo(fp[0] + Math.cos(fa) * 12 * SC, fp[1] + Math.sin(fa) * 22 * SC, fp[0] + Math.cos(fa) * 20 * SC, fp[1] + Math.sin(fa) * 14 * SC + 6 * SC); ctx.stroke(); } return; }
    if (d.k === 0) tree(d.x, d.y, 0, .5, id === 'islamic' || id === 'ancient' ? '#4f8f3d' : '#3f8a46', '#6b4a2b'); else if (d.k === 1) box(d.x, d.y, 0, .45, .45, .35, '#9a9a8a'); else { var pp = wP(d.x, d.y, 0); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pp[0] - 5, pp[1]); ctx.lineTo(pp[0] - 6, pp[1] - 8); ctx.moveTo(pp[0], pp[1]); ctx.lineTo(pp[0], pp[1] - 10); ctx.moveTo(pp[0] + 5, pp[1]); ctx.lineTo(pp[0] + 6, pp[1] - 8); ctx.stroke(); }
  }
  function drawScene() {
    var S = scene, id = S.id, g = GROUND[id], sk = SKY[id];
    var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, sk[0]); bg.addColorStop(1, sk[1]); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (id === 'space' || id === 'digital' || id === 'islamic' || id === '1666' || id === 'electric') for (var s = 0; s < 70; s++) { ctx.fillStyle = 'rgba(255,255,255,' + (.3 + .5 * Math.abs(Math.sin(t + s))) + ')'; ctx.fillRect((s * 97) % W, (s * 53) % (H * .45), 2, 2); }
    setOrigin(0, 0);
    for (var x = 0; x < S.w; x++) for (var y = 0; y < S.h; y++) poly([P(x, y, 0), P(x + 1, y, 0), P(x + 1, y + 1, 0), P(x, y + 1, 0)], (x + y) % 2 ? g[0] : g[1], id === 'digital' ? 'rgba(0,255,220,.18)' : 'rgba(0,0,0,.05)');
    /* raised rim so the scene reads as a diorama */
    poly([P(0, S.h, 0), P(S.w, S.h, 0), P(S.w, S.h, -.7), P(0, S.h, -.7)], shade(g[1], .7)); poly([P(S.w, 0, 0), P(S.w, S.h, 0), P(S.w, S.h, -.7), P(S.w, 0, -.7)], shade(g[1], .5));
    /* the era diorama set piece */
    var items = [];
    items.push({ d: 5 + 5, f: function () { setOrigin(5, 5); DIORAMA[id](); } });
    S.decor.forEach(function (d) { items.push({ d: d.x + d.y, f: function () { drawDecor(d, id); } }); });
    S.ents.forEach(function (e) { items.push({ d: e.x + e.y, f: function () { drawEnt(e); } }); });
    items.push({ d: P0.x + P0.y, f: function () { figure(P0.x, P0.y, { look: playerLook(true), dress: playerDress(), walking: Math.hypot(P0.vx, P0.vy) > .1, walk: P0.walk, face: P0.face }); } });
    items.sort(function (a, b) { return a.d - b.d; }); items.forEach(function (it) { setOrigin(0, 0); it.f(); });
    /* return portal */
    var pp = wP(S.portal.x, S.portal.y, 0), pr = (RM ? 1 : 1 + Math.sin(t * 3) * .08); glow(pp[0], pp[1], 60 * SC, '190,100%,60%', .55); ctx.strokeStyle = 'rgba(160,240,255,.95)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(pp[0], pp[1], 26 * SC * pr, 13 * SC * pr, 0, 0, 7); ctx.stroke(); label('Capsule', pp[0], pp[1] + 24 * SC, 14 * SC / 1.4, '#bff3ff');
  }
  function drawEnt(e) {
    var p = wP(e.x, e.y, 0), isNear = near === e, pul = RM ? .5 : (Math.sin(t * 3 + e.x) + 1) / 2;
    if (e.kind === 'art') {
      if (e.sp) sprite(e.sp, p, SC * (e.sp === 'brach' ? .62 : e.sp === 'trex' || e.sp === 'tric' ? .72 : .85)); else cyl(e.x, e.y, 0, .32, .55, '#cdd3e0');
      var o = wP(e.x, e.y, e.oz + (RM ? 0 : Math.sin(t * 2 + e.x) * .08)); glow(o[0], o[1], (28 + pul * 8) * SC, '48,100%,65%', isNear ? .95 : .6);
      ctx.fillStyle = isNear ? '#fff' : '#ffe08a'; ctx.beginPath(); ctx.arc(o[0], o[1], 11 * SC, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1005'; ctx.font = '800 ' + Math.round(12 * SC) + 'px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.n, o[0], o[1] + 1);
      if (isNear) label(e.title, o[0], o[1] - 22 * SC, 15 * SC / 1.4, '#fff6b0');
    } else {
      var f = figure(e.x, e.y, { look: e.look, dress: e.dress, walking: false, walk: 0, face: (P0.x - P0.y) >= (e.x - e.y) ? 1 : -1 }), ty = f[1] - 70 * SC * .88;
      if (isNear) label(e.name, f[0], ty, 15 * SC / 1.4, '#fff6b0'); else { ctx.fillStyle = 'rgba(143,234,255,' + (.5 + pul * .4) + ')'; ctx.beginPath(); ctx.arc(f[0], ty, 4 * SC, 0, 7); ctx.fill(); }
    }
  }
  function label(s, x, y, size, col) { ctx.font = '700 ' + Math.max(11, Math.round(size)) + 'px system-ui,Segoe UI,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(5,8,25,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y); }

  /* ---------- warp ---------- */
  /* T15a: the explorer is drawn into the vortex. Anticipation (a crouch and a lean back), then a stretched spiral pull with
     slow-in, the white-out, and on arrival a pop out of the centre with a squash on landing and a small overshoot. */
  function suck(f, cx, cy) {
    var X = window.LLLX; if (!X || !X.drawAvatar) return; var av = X.getAvatar(), base = Math.min(W, H) / 170, x = cx, y = cy + 120, sx = 1, sy = 1, rot = 0, al = 1, sc = base;
    if (RM) { if (f > .5) { ctx.save(); ctx.globalAlpha = Math.min(1, (f - .5) * 4); X.drawAvatar(ctx, x, y, sc, av, 0, 1); ctx.restore(); } return; }
    if (f < .14) { var k = Math.sin(f / .14 * Math.PI / 2); sy = 1 - .16 * k; sx = 1 + .1 * k; rot = -.12 * k; }
    else if (f < .46) { var u = (f - .14) / .32, e = u * u * (3 - 2 * u), ang = e * 7.5, rad = 120 * (1 - e); x = cx + Math.sin(ang) * rad; y = cy + Math.cos(ang) * rad * .9 + 30 * (1 - e); sc = base * (1 - .85 * e); rot = ang * .6; sy = 1 + .55 * Math.sin(u * Math.PI); sx = 1 - .3 * Math.sin(u * Math.PI); al = 1 - Math.max(0, (u - .8) / .2); }
    else if (f < .58) return;
    else { var v = (f - .58) / .42; if (v < .45) { var w = v / .45, o = 1 - Math.pow(1 - w, 3); sc = base * (.15 + .85 * o); y = cy + 120 * o - 40 * Math.sin(w * Math.PI); sy = 1 + .25 * (1 - w); sx = 1 - .12 * (1 - w); al = Math.min(1, w * 3); }
      else { var z = (v - .45) / .55; sy = 1 - .18 * Math.sin(Math.min(1, z * 2.2) * Math.PI) * (1 - z) + .04 * Math.sin(z * 9) * (1 - z); sx = 2 - sy; } }
    ctx.save(); ctx.globalAlpha = al; var sh = Math.max(.2, 1 - (cy + 120 - y) / 160);
    ctx.fillStyle = 'rgba(0,0,10,' + (.35 * sh * al).toFixed(3) + ')'; ctx.beginPath(); ctx.ellipse(x, cy + 122, 26 * sc / base * sh * sx, 6 * sh, 0, 0, 7); ctx.fill();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy); X.drawAvatar(ctx, 0, 0, sc, av, 0, 1); ctx.restore();
  }
  function drawWarp() {
    var f = warp.f, k = f < .5 ? f * 2 : (1 - f) * 2, cxp = W / 2, cyp = H / 2, look = LOOK[ERAS[warp.to].id];
    var g = ctx.createRadialGradient(cxp, cyp, 10, cxp, cyp, Math.max(W, H) * .8); g.addColorStop(0, 'hsl(' + look.glow + ')'); g.addColorStop(.35, '#10224a'); g.addColorStop(1, '#02030a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round'; for (var s = 0; s < 90; s++) { var a = s * 2.399, r0 = 40 + ((s * 37 + f * 900) % 260) * (.4 + k), r1 = r0 + 40 + k * 260; ctx.strokeStyle = 'hsla(' + look.glow.split(',')[0] + ',90%,' + (60 + (s % 3) * 12) + '%,' + (.25 + .5 * k) + ')'; ctx.lineWidth = 1.5 + (s % 3); ctx.beginPath(); ctx.moveTo(cxp + Math.cos(a) * r0, cyp + Math.sin(a) * r0 * .7); ctx.lineTo(cxp + Math.cos(a) * r1, cyp + Math.sin(a) * r1 * .7); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cxp, cyp, 90 + k * 40, 0, 7); ctx.stroke(); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.lineTo(cxp + Math.cos(f * 40) * 80, cyp + Math.sin(f * 40) * 80); ctx.moveTo(cxp, cyp); ctx.lineTo(cxp + Math.cos(f * 6) * 55, cyp + Math.sin(f * 6) * 55); ctx.stroke();
    suck(f, cxp, cyp);
    var from = warp.from, to = YEAR[ERAS[warp.to].id], y = Math.round(from + (to - from) * Math.min(1, f * 1.1));
    label(yl(y), cxp, cyp + 150, 46, '#fff6b0'); label(f > .55 ? 'Arriving: ' + ERAS[warp.to].n : 'Temporal warp engaged', cxp, cyp + 205, 22, '#bff3ff');
    if (f > .42 && f < .58) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - Math.abs(f - .5) / .08) * .9 + ')'; ctx.fillRect(0, 0, W, H); }
  }

  /* ---------- logic ---------- */
  function setHud(t2) { if (hud.textContent !== t2) hud.textContent = t2; }
  function clampMove(nx, ny) {
    var w = mode === 'hall' ? HALL.w : scene.w, h = mode === 'hall' ? HALL.h : scene.h; nx = Math.max(.7, Math.min(w - .7, nx)); ny = Math.max(mode === 'hall' ? 1.3 : .7, Math.min(h - .7, ny));
    if (mode === 'hall') { var dx = nx - HALL.cx, dy = ny - HALL.cy, d = Math.hypot(dx, dy); /* back half of the capsule wall is solid; the front stays open */ if (d > HALL.R - .35 && d < HALL.R + .6 && (dx + dy) < -.6) { return null; } if (nx > HALL.cx - 2.9 && nx < HALL.cx - .7 && ny > HALL.cy - 1.9 && ny < HALL.cy - .5) return null; }
    else scene.solid.forEach(function (s) { if (nx > s.x - .3 && nx < s.x + s.w + .3 && ny > s.y - .3 && ny < s.y + s.h + .3) nx = NaN; });
    return isNaN(nx) ? null : [nx, ny];
  }
  var inside = function () { return Math.hypot(P0.x - HALL.cx, P0.y - HALL.cy) < HALL.R - .5; };
  function update(dt) {
    var ix = 0, iy = 0;
    if (keys.ArrowUp || keys.w) { ix -= 1; iy -= 1; } if (keys.ArrowDown || keys.s) { ix += 1; iy += 1; } if (keys.ArrowLeft || keys.a) { ix -= 1; iy += 1; } if (keys.ArrowRight || keys.d) { ix += 1; iy -= 1; }
    if (ix || iy) target = null;
    if (!ix && !iy && target) { var dx = target.x - P0.x, dy = target.y - P0.y, d = Math.hypot(dx, dy); if (d < .15) { var cb = target.done; target = null; if (cb) cb(); } else { ix = dx / d; iy = dy / d; } }
    var m = Math.hypot(ix, iy); P0.vx = m ? ix / m * 3.4 : 0; P0.vy = m ? iy / m * 3.4 : 0;
    if (m) { var np = clampMove(P0.x + P0.vx * dt, P0.y + P0.vy * dt) || clampMove(P0.x + P0.vx * dt, P0.y) || clampMove(P0.x, P0.y + P0.vy * dt); if (np) { P0.x = np[0]; P0.y = np[1]; } P0.walk += dt; if (ix - iy !== 0) P0.face = (ix - iy) > 0 ? 1 : -1; }
    cam.x += (P0.x - cam.x) * Math.min(1, dt * 5); cam.y += (P0.y - cam.y) * Math.min(1, dt * 5);
    /* nearest interactable */
    if (shown && (mode !== 'era' || Math.hypot(shown.x - P0.x, shown.y - P0.y) > 2.8)) shown = null;
    near = null; var best = 1.6;
    if (mode === 'era') { scene.ents.forEach(function (e) { var d = Math.hypot(e.x - P0.x, e.y - P0.y); if (d < best) { best = d; near = e; } }); if (Math.hypot(scene.portal.x - P0.x, scene.portal.y - P0.y) < 1) { returnToCapsule(); return; } }
    if (mode === 'hall') { var ins = inside(); bGo.disabled = !(ins && dest >= 0); bEnter.hidden = ins; setHud(ins ? (dest >= 0 ? 'Inside the capsule. Destination: ' + ERAS[dest].n + '. Press Activate Time Machine.' : 'Inside the capsule. Choose a destination on the Temporal Console below.') : 'Walk into the glowing capsule (arrow keys, WASD, or tap the floor).'); }
    else setHud(near ? (near.kind === 'art' ? 'Press E or tap to read: ' + near.title : 'Press E or tap to talk to ' + near.name) : 'Roaming ' + ERAS[cur].n + '. Walk to a plaque or a person; the ring returns you to the capsule.');
  }
  var shown = null;
  function plaqueHTML(e) {
    return e.kind === 'art' ? '<h4>' + esc(e.n + '. ' + e.title) + '</h4><dl class="tc-plq"><dt>When</dt><dd>' + esc(e.when) + '</dd><dt>Who</dt><dd>' + esc(e.who) + '</dd><dt>How it changed the modern world</dt><dd>' + esc(e.how) + '</dd></dl>'
      : '<h4>' + esc(e.name) + '</h4><dl class="tc-plq"><dt>When</dt><dd>' + esc(e.dates) + '</dd><dt>Who</dt><dd>' + esc(e.name) + '</dd><dt>What they did</dt><dd>' + esc(e.text) + '</dd>' + (e.how ? '<dt>How it changed the modern world</dt><dd>' + esc(e.how) + '</dd>' : '') + '</dl>';
  }
  function openCard(e) {
    var c = document.getElementById('tc-card'); if (!c) return;
    c.innerHTML = plaqueHTML(e); shown = e;
  }
  function briefing(i) {
    var e = ERAS[i]; info.innerHTML = '<div class="tc-brief"><span class="tc-yrs">' + esc(e.y) + '</span><h3>' + esc(e.n) + '</h3><div class="tc-card" id="tc-card" role="status"><p class="tc-hint">Walk up to a numbered plaque or a person and press E (or tap them) to read more.</p></div><h4>What happened</h4><ul>' + e.did.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul><h4>Key inventors and thinkers</h4><ul class="tc-people">' + (THINK[e.id] || []).map(function (p) { return '<li><b>' + esc(p[0]) + '</b> <small>' + esc(p[1]) + '</small><span>' + esc(p[2]) + '</span>' + (p[3] ? '<span class="tc-impact"><em>Impact:</em> ' + esc(p[3]) + '</span>' : '') + '</li>'; }).join('') + '</ul><h4>Inventions, discoveries and landmarks</h4><ul class="tc-people tc-items">' + (ITEMS[e.id] || []).map(function (h, k) { return '<li><b>' + (k + 1) + '. ' + esc(h[0]) + '</b> <small>' + esc(h[1]) + '</small><span><em>Who:</em> ' + esc(h[2]) + '</span><span class="tc-impact"><em>Impact:</em> ' + esc(h[3]) + '</span></li>'; }).join('') + '</ul><h4>How it changed the modern world</h4><p>' + esc(e.mod) + '</p>' + (e.lab ? '<p><a class="tc-link" href="#te-gravity">Open the apple-drop gravity experiment ↓</a></p>' : '') + '<div class="tc-nav"><button type="button" data-d="-1">← Earlier era</button><button type="button" data-d="1">Later era →</button><a href="chronicle-corridor.html">Chronicle Corridor</a></div></div>';
  }
  function wrapText(str, maxW) { var words = String(str).split(' '), lines = [], line = ''; words.forEach(function (w) { var tt = line ? line + ' ' + w : w; if (ctx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }); if (line) lines.push(line); return lines; }
  function drawPlaque() {
    var e = shown, title = e.kind === 'art' ? e.n + '. ' + e.title : e.name, when = e.kind === 'art' ? e.when : e.dates, how = e.kind === 'art' ? e.how : (e.how || e.text);
    var pad = 12, bw = narrow ? W - 24 : Math.min(W - 24, 700), fs = narrow ? 15 : 14; ctx.font = '600 ' + fs + 'px system-ui,Segoe UI,sans-serif';
    var l1 = wrapText('When: ' + when, bw - pad * 2), l2 = wrapText('Impact: ' + how, bw - pad * 2), m1 = narrow ? 3 : 2, m2 = narrow ? 5 : 3;
    if (l1.length > m1) { l1 = l1.slice(0, m1); l1[m1 - 1] = l1[m1 - 1].replace(/\s*\S*$/, '') + '…'; } if (l2.length > m2) { l2 = l2.slice(0, m2); l2[m2 - 1] = l2[m2 - 1].replace(/\s*\S*$/, '') + '…'; }
    var lh = fs + 5, bh = pad * 2 + 24 + (l1.length + l2.length) * lh, x = (W - bw) / 2, y = H - bh - 12;
    rr(ctx, x, y, bw, bh, 12); ctx.fillStyle = 'rgba(6,10,31,.93)'; ctx.fill(); ctx.strokeStyle = '#8feaff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '700 ' + (fs + 3) + 'px system-ui,Segoe UI,sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.fillText(title, x + pad, y + pad + 8);
    ctx.font = '600 ' + fs + 'px system-ui,Segoe UI,sans-serif'; var yy = y + pad + 30; ctx.fillStyle = '#bff3ff'; l1.forEach(function (ln) { ctx.fillText(ln, x + pad, yy); yy += lh; }); ctx.fillStyle = '#e8eef8'; l2.forEach(function (ln) { ctx.fillText(ln, x + pad, yy); yy += lh; });
  }
  function interact() { if (mode === 'era' && near) openCard(near); else if (mode === 'hall' && inside() && !bGo.disabled) activate(); }
  function select(i) {
    dest = i; [].forEach.call(rail.children, function (b, k) { b.setAttribute('aria-checked', k === i ? 'true' : 'false'); }); destEl.textContent = 'Destination: ' + ERAS[i].n + ' · ' + ERAS[i].y;
    if (mode === 'era') bGo.disabled = false;
  }
  function activate(quick) {
    if (dest < 0) return; var from = mode === 'hall' ? 2026 : YEAR[ERAS[cur].id], to = dest;
    if (RM || quick) { arrive(to); return; }
    mode = 'warp'; warp = { f: 0, from: from, to: to, t0: performance.now(), swapped: false }; bGo.disabled = true; setHud('Temporal warp engaged…');
  }
  function arrive(i) { shown = null; cur = i; scene = build(i); mode = 'era'; P0.x = 3.4; P0.y = 12; P0.vx = P0.vy = 0; cam.x = P0.x; cam.y = P0.y; target = null; bBack.hidden = false; bEnter.hidden = true; bGo.disabled = false; bGo.textContent = 'Activate Time Machine'; briefing(i); if (history.replaceState) history.replaceState(null, '', '#capsule-' + ERAS[i].id); }
  function returnToCapsule() { mode = 'hall'; P0.x = HALL.cx; P0.y = HALL.cy + 1.6; cam.x = P0.x; cam.y = P0.y; target = null; cur = -1; bBack.hidden = true; if (history.replaceState) history.replaceState(null, '', location.pathname); info.innerHTML = '<p class="tc-hint">Back in the capsule. Pick another era on the console and press Activate.</p>'; }

  /* ---------- input ---------- */
  var norm = function (k) { return k.length === 1 ? k.toLowerCase() : k; };
  cv.addEventListener('keydown', function (ev) { var k = norm(ev.key); if ('ArrowUpArrowDownArrowLeftArrowRightwasd'.indexOf(k) >= 0 && (k.length > 1 || 'wasd'.indexOf(k) >= 0)) { keys[k] = true; ev.preventDefault(); } else if (k === 'e' || k === 'Enter' || k === ' ') { interact(); ev.preventDefault(); } });
  cv.addEventListener('keyup', function (ev) { keys[norm(ev.key)] = false; }); cv.addEventListener('blur', function () { keys = {}; });
  cv.addEventListener('pointerdown', function (ev) {
    if (mode === 'warp') return; var r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W, py = (ev.clientY - r.top) / r.height * H, w = toWorld(px, py);
    cv.focus({ preventScroll: true });
    if (mode === 'era') { var hit = null, bd = 1.3; scene.ents.forEach(function (e) { var d = Math.hypot(e.x - w.x, e.y - w.y); if (d < bd) { bd = d; hit = e; } }); if (hit) { target = { x: hit.x, y: hit.y + .9, done: function () { near = hit; openCard(hit); } }; return; } }
    target = { x: Math.max(.8, Math.min((mode === 'hall' ? HALL.w : scene.w) - .8, w.x)), y: Math.max(1.4, Math.min((mode === 'hall' ? HALL.h : scene.h) - .8, w.y)) };
  });
  rail.addEventListener('click', function (ev) { var b = ev.target.closest('[data-i]'); if (b) select(+b.dataset.i); });
  bEnter.addEventListener('click', function () { cv.focus({ preventScroll: true }); target = { x: HALL.cx, y: HALL.cy + 1.2 }; });
  bGo.addEventListener('click', function () { activate(); cv.focus({ preventScroll: true }); });
  bBack.addEventListener('click', function () { if (mode === 'era') returnToCapsule(); });
  info.addEventListener('click', function (ev) { var n = ev.target.closest('[data-d]'); if (!n || mode !== 'era') return; select((cur + (+n.dataset.d) + ERAS.length) % ERAS.length); activate(); });

  /* ---------- loop ---------- */
  var last = 0, visible = true;
  function frame(now) {
    requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t = now / 1000;
    if (!visible || document.hidden) return;
    var k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
    if (mode === 'warp') { warp.f = Math.min(1, (now - warp.t0) / 2400); if (warp.f >= .5 && !warp.swapped) { warp.swapped = true; arrive(warp.to); mode = 'warp'; } drawWarp(); if (warp.f >= 1) { mode = 'era'; warp = null; } return; }
    update(dt);
    if (mode === 'hall') {
      var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a1f'); g.addColorStop(1, '#16224a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      setOrigin(0, 0); hallFloor(); capsuleBack(); consoleBox();
      figure(P0.x, P0.y, { look: playerLook(false), dress: null, walking: Math.hypot(P0.vx, P0.vy) > .1, walk: P0.walk, face: P0.face }); setOrigin(0, 0); capsuleFront();
    } else { drawScene(); if (shown) drawPlaque(); }
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(sec);
  var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(size, 120); });
  size();
  var m = /^#capsule-(.+)$/.exec(location.hash); if (m) ERAS.forEach(function (e, i) { if (e.id === m[1]) { dest = i; select(i); arrive(i); } });
  if (RM) { requestAnimationFrame(function (n) { frame(n); }); }
  requestAnimationFrame(frame);
  window.LLL_TIME_CAPSULE = { inspect: function (k) { if (!scene || !scene.ents[k]) return null; near = scene.ents[k]; openCard(near); return plaqueHTML(near); }, ents: function () { return scene ? scene.ents.map(function (e) { return { kind: e.kind, name: e.name || e.title, x: e.x, y: e.y }; }) : []; }, go: function (i) { select(i); arrive(i); }, count: ERAS.length, mode: function () { return mode; }, state: function () { return { mode: mode, dest: dest, cur: cur, x: P0.x, y: P0.y }; }, setPos: function (x, y) { P0.x = x; P0.y = y; } };
})();
