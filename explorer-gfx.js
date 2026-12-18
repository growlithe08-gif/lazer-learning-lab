/* Overhead / 2.5D silhouettes: airliner, apron furniture, F1 car, Jewel glass torus. Nose points UP (-y) at angle 0.
   Proportions follow real aircraft and cars: a twin-engine airliner has a long tapered fuselage, wings swept back about 25 degrees with one engine under
   each wing, a small tailplane, and a fin; a four-engine airliner has two engines under each wing; an F1 car is long and narrow with a wide front wing,
   a pointed nose, sidepods, a halo over the cockpit, and a wide rear wing behind big rear tyres. */
(function () {
  'use strict';
  var G = {};
  function poly(c, pts) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); }
  /* L = fuselage length in px. engines: 2 or 4. Wingspan about 0.95 L for a twin (A320/737 class) and 0.9 L for a quad (747 class is about 0.86). */
  G.airliner = function (c, x, y, L, ang, o) {
    o = o || {}; var engines = o.engines || 2, body = o.body || '#f4f6fb', accent = o.accent || '#45e8d6', shade = 'rgba(11,16,33,.22)', t = o.t || 0;
    var s = L / 100; c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s, s);
    // soft shadow
    c.save(); c.translate(7, 9); c.globalAlpha = .28; c.fillStyle = '#000'; G._shape(c, engines); c.restore();
    // wings (swept back), drawn first so the fuselage sits on top
    var sp = engines === 4 ? 46 : 48, root = 26, tipY = engines === 4 ? 40 : 36;
    c.fillStyle = '#dfe4f0'; c.strokeStyle = 'rgba(11,16,33,.35)'; c.lineWidth = .7;
    [-1, 1].forEach(function (k) {
      poly(c, [[k * 5, -root + 36], [k * sp, tipY - 2], [k * sp, tipY + 5], [k * 5, 40 + 4]]); c.fill(); c.stroke();
      poly(c, [[k * sp, tipY - 2], [k * (sp + 1.5), tipY - 7], [k * (sp + 1.5), tipY + 2], [k * sp, tipY + 5]]); c.fillStyle = accent; c.fill(); c.fillStyle = '#dfe4f0';   // winglet
      var ens = engines === 4 ? [[k * 17, 22], [k * 31, 31]] : [[k * 19, 26]];
      ens.forEach(function (e) { c.fillStyle = '#c3cadb'; c.beginPath(); c.ellipse(e[0], e[1], 4.1, 8.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#7d879f'; c.beginPath(); c.ellipse(e[0], e[1] - 6.6, 3.1, 1.4, 0, 0, 7); c.fill(); c.fillStyle = '#dfe4f0'; });
    });
    // tailplane (horizontal stabilizers)
    c.fillStyle = '#dfe4f0'; [-1, 1].forEach(function (k) { poly(c, [[k * 3, 80], [k * 22, 93], [k * 22, 97], [k * 3, 92]]); c.fill(); c.stroke(); });
    // fuselage with nose and tail taper
    c.fillStyle = body; c.beginPath();
    c.moveTo(0, -50); c.bezierCurveTo(4.6, -49, 6.2, -38, 6.4, -28); c.lineTo(6.4, 58); c.bezierCurveTo(6.2, 72, 3.2, 86, 1.2, 98); c.lineTo(-1.2, 98); c.bezierCurveTo(-3.2, 86, -6.2, 72, -6.4, 58); c.lineTo(-6.4, -28); c.bezierCurveTo(-6.2, -38, -4.6, -49, 0, -50); c.closePath(); c.fill(); c.stroke();
    // livery stripe along the cabin
    c.fillStyle = accent; c.fillRect(-6.4, -5, 12.8, 3); c.globalAlpha = .9; c.fillRect(-1.1, 60, 2.2, 36); c.globalAlpha = 1;
    // cockpit windscreen and cabin windows
    c.fillStyle = '#26324f'; poly(c, [[-3.6, -42], [3.6, -42], [4.4, -37], [-4.4, -37]]); c.fill();
    c.fillStyle = 'rgba(38,50,79,.7)'; for (var i = 0; i < 24; i++) { var yy = -30 + i * 3; c.fillRect(-5.8, yy, .9, 1.3); c.fillRect(4.9, yy, .9, 1.3); }
    // vertical fin seen from above: a thin ridge along the tail
    c.strokeStyle = 'rgba(11,16,33,.45)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 74); c.lineTo(0, 97); c.stroke();
    // anti-collision beacon
    if (Math.sin(t * 5) > .2) { c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(0, 8, 1.6, 0, 7); c.fill(); }
    c.fillStyle = '#ff5a5a'; c.beginPath(); c.arc(-sp, tipY, 1.4, 0, 7); c.fill(); c.fillStyle = '#5aff9a'; c.beginPath(); c.arc(sp, tipY, 1.4, 0, 7); c.fill();   // port red, starboard green
    c.restore();
  };
  G._shape = function (c, engines) { var sp = engines === 4 ? 46 : 48; c.beginPath(); c.moveTo(0, -50); c.lineTo(6, -20); c.lineTo(sp, 36); c.lineTo(6, 44); c.lineTo(22, 96); c.lineTo(-22, 96); c.lineTo(-6, 44); c.lineTo(-sp, 36); c.lineTo(-6, -20); c.closePath(); c.fill(); };
  /* Telescopic jet bridge from (x,y) to (x2,y2), with the rotunda at the terminal end and the cab at the aircraft door. */
  G.jetBridge = function (c, x, y, x2, y2) {
    var a = Math.atan2(y2 - y, x2 - x), d = Math.hypot(x2 - x, y2 - y); c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#8a93ab'; c.fillRect(0, -5, d, 10); c.fillStyle = '#a9b2c8'; c.fillRect(d * .45, -4, d * .55, 8);
    c.fillStyle = '#6f7893'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = '#d4af37'; c.fillRect(d - 7, -6.5, 8, 13); c.restore();
  };
  /* Runway threshold: piano-key bars, designation number, centreline dashes. Drawn pointing up. w = runway width. */
  G.runway = function (c, x, y, w, len, num) {
    c.save(); c.translate(x, y); c.fillStyle = '#2b3042'; c.fillRect(-w / 2, 0, w, len);
    c.fillStyle = '#e9edf7'; var n = 8, bw = w * .045, gap = (w * .8 - n * bw) / (n - 1);
    for (var i = 0; i < n; i++) { var bx = -w * .4 + i * (bw + gap); c.fillRect(bx, 8, bw, 22); }
    c.font = '700 ' + Math.round(w * .2) + 'px system-ui'; c.textAlign = 'center'; c.fillText(num || '09', 0, 60);
    c.fillStyle = '#e9edf7'; for (var k = 0; k < Math.floor((len - 80) / 24); k++) c.fillRect(-1.5, 76 + k * 24, 3, 12);
    c.restore();
  };
  /* Jewel Changi's glass torus roof seen from above: outer ring, diagrid, and the oculus that lets the Rain Vortex fall through. */
  G.jewelTorus = function (c, cx, cy, rx, ry, t) {
    c.save(); c.translate(cx, cy);
    c.fillStyle = 'rgba(150,215,235,.16)'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.ellipse(0, 0, rx * .34, ry * .34, 0, 0, 7, true); c.fill('evenodd');
    c.strokeStyle = 'rgba(205,240,255,.55)'; c.lineWidth = 1; for (var k = 0; k < 36; k++) { var a = k / 36 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a) * rx * .34, Math.sin(a) * ry * .34); c.lineTo(Math.cos(a + .17) * rx, Math.sin(a + .17) * ry); c.stroke(); c.beginPath(); c.moveTo(Math.cos(a) * rx * .34, Math.sin(a) * ry * .34); c.lineTo(Math.cos(a - .17) * rx, Math.sin(a - .17) * ry); c.stroke(); }
    c.lineWidth = 2.4; c.strokeStyle = 'rgba(225,246,255,.8)'; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(0, 0, rx * .34, ry * .34, 0, 0, 7); c.stroke();
    var g = c.createRadialGradient(0, -ry * .05, 0, 0, 0, rx * .3); g.addColorStop(0, 'rgba(230,248,255,.85)'); g.addColorStop(1, 'rgba(120,190,225,.3)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx * .3, ry * .3, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.4; for (var i = 0; i < 9; i++) { var p = ((t || 0) * .6 + i / 9) % 1, rr = (1 - p) * rx * .28; c.beginPath(); c.ellipse(0, 0, rr, rr * ry / rx, 0, 0, 7); c.stroke(); }
    c.restore();
  };
  /* F1 car, nose up. Overall about 5.6 m long x 2 m wide: here 74 x 40 units at scale 1. */
  G.f1car = function (c, x, y, s, ang, o) {
    o = o || {}; var livery = o.livery || (o.danger ? '#fb9176' : '#f8c949'), side = o.side || (o.danger ? '#d76c54' : '#d8404e');
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.scale(s || 1, s || 1);
    c.save(); c.translate(3, 5); c.globalAlpha = .3; c.fillStyle = '#000'; c.fillRect(-20, -34, 40, 72); c.restore();
    c.fillStyle = '#0b121b';   // tyres: front narrower, rear wider
    [-1, 1].forEach(function (k) { c.fillRect(k * 17 - (k > 0 ? 0 : 7), -22, 7, 15); c.fillRect(k * 17 - (k > 0 ? -1 : 9), 12, 8, 19); });
    c.fillStyle = '#9aa3b5'; [-1, 1].forEach(function (k) { c.fillRect(k * 12 - (k > 0 ? 0 : 6), -17, 6, 3); });   // suspension arms
    // front wing: wide main plane with endplates
    c.fillStyle = '#17283a'; c.fillRect(-21, -37, 42, 4.5); c.fillStyle = livery; c.fillRect(-21, -41, 3, 9); c.fillRect(18, -41, 3, 9);
    // nose: long and narrow, widening to the monocoque
    c.fillStyle = livery; poly(c, [[0, -35], [2.6, -30], [4, -14], [7, 0], [7.4, 18], [-7.4, 18], [-7, 0], [-4, -14], [-2.6, -30]]); c.fill();
    // sidepods
    c.fillStyle = side; [-1, 1].forEach(function (k) { poly(c, [[k * 7.5, -3], [k * 15, 2], [k * 15.5, 20], [k * 9, 22], [k * 7.5, 14]]); c.fill(); });
    // engine cover and airbox
    c.fillStyle = livery; poly(c, [[-5, 14], [5, 14], [3.6, 38], [-3.6, 38]]); c.fill(); c.fillStyle = '#10151f'; c.beginPath(); c.ellipse(0, 13, 3, 2.4, 0, 0, 7); c.fill();
    // cockpit opening and halo
    c.fillStyle = '#0c111b'; c.beginPath(); c.ellipse(0, 5, 3.6, 6.8, 0, 0, 7); c.fill(); c.fillStyle = '#e7c9a5'; c.beginPath(); c.arc(0, 6, 2.4, 0, 7); c.fill();
    c.strokeStyle = '#d9dde8'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-4.6, 10); c.lineTo(-4.6, -1); c.quadraticCurveTo(0, -7.5, 4.6, -1); c.lineTo(4.6, 10); c.stroke(); c.beginPath(); c.moveTo(0, -4.4); c.lineTo(0, -8); c.stroke();
    // rear wing: wide plane with endplates and DRS gap line
    c.fillStyle = '#17283a'; c.fillRect(-19, 37, 38, 6); c.fillStyle = livery; c.fillRect(-19, 35, 2.4, 11); c.fillRect(16.6, 35, 2.4, 11); c.strokeStyle = '#2d445f'; c.lineWidth = .8; c.beginPath(); c.moveTo(-17, 40); c.lineTo(17, 40); c.stroke();
    c.restore();
  };
  window.LLLGFX = G;
})();
