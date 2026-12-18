/* Airport sprites: flat-shaded isometric "Mini City" terminals, drawn on canvas, one per airport in AIRPORTS.
   The named landmark airports get a nod to their real silhouette (stylised, not architectural drawings);
   every other airport gets a procedural terminal (archetype + palette seeded from its country code). */
(function () {
  'use strict';
  var W = 240, H = 170, OX = 120, OY = 112; /* sprite canvas and iso origin */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hsl(h, s, l) { return 'hsl(' + ((h % 360 + 360) % 360) + ',' + s + '%,' + l + '%)'; }
  /* iso projection: world (x,y,z) -> screen */
  function P(x, y, z) { return [OX + (x - y) * 0.87, OY + (x + y) * 0.5 - z]; }
  function poly(c, pts, fill, stroke) {
    c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath();
    c.fillStyle = fill; c.fill();
    /* T9c: every face gets a little light at the top and ambient occlusion at the foot, so the blocks read as solid */
    var y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; });
    if (y1 - y0 > 3) { var g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1; c.stroke(); }
  }
  /* extruded box centred at (x,y) on the ground, size w (x) d (y) h (z), base lift z0 */
  function block(c, x, y, w, d, h, pal, z0) {
    z0 = z0 || 0; var x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, z1 = z0 + h;
    poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], pal.l, pal.edge);   /* front-left face */
    poly(c, [P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1)], pal.r, pal.edge);   /* front-right face */
    poly(c, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], pal.t, pal.edge);   /* top */
    return { x0: x0, x1: x1, y0: y0, y1: y1, z1: z1 };
  }
  /* window band on the two visible faces */
  function windows(c, x, y, w, d, z0, h, col, rows) {
    var x1 = x + w / 2, y1 = y + d / 2, x0 = x - w / 2; c.fillStyle = col;
    for (var r = 0; r < rows; r++) {
      var za = z0 + h * (r + .25) / rows, zb = z0 + h * (r + .7) / rows;
      poly(c, [P(x0 + 3, y1, za), P(x1 - 3, y1, za), P(x1 - 3, y1, zb), P(x0 + 3, y1, zb)], col);
      poly(c, [P(x1, y1 - 3, za), P(x1, y - d / 2 + 3, za), P(x1, y - d / 2 + 3, zb), P(x1, y1 - 3, zb)], col);
    }
  }
  /* prism roof: ridge along x, rises to height rh */
  function ridge(c, x, y, w, d, z0, rh, pal) {
    var x0 = x - w / 2, x1 = x + w / 2, y0 = y - d / 2, y1 = y + d / 2, ym = y;
    poly(c, [P(x1, y1, z0), P(x1, y0, z0), P(x1, ym, z0 + rh)], pal.r, pal.edge);
    poly(c, [P(x0, y1, z0), P(x1, y1, z0), P(x1, ym, z0 + rh), P(x0, ym, z0 + rh)], pal.l, pal.edge);
    poly(c, [P(x0, ym, z0 + rh), P(x1, ym, z0 + rh), P(x1, y0, z0), P(x0, y0, z0)], pal.t, pal.edge);
  }
  /* barrel vault: stepped half-cylinder along x */
  function vault(c, x, y, w, d, z0, rh, pal) {
    var steps = 7, x0 = x - w / 2, x1 = x + w / 2, i;
    for (i = 0; i < steps; i++) {
      var a0 = Math.PI * i / steps, a1 = Math.PI * (i + 1) / steps;
      var ya = y + Math.cos(a0) * d / 2, yb = y + Math.cos(a1) * d / 2, za = z0 + Math.sin(a0) * rh, zb = z0 + Math.sin(a1) * rh;
      poly(c, [P(x0, ya, za), P(x1, ya, za), P(x1, yb, zb), P(x0, yb, zb)], i < steps / 2 ? pal.t : pal.l, pal.edge);
    }
    var end = []; for (i = 0; i <= steps; i++) { var a = Math.PI * i / steps; end.push(P(x1, y + Math.cos(a) * d / 2, z0 + Math.sin(a) * rh)); }
    poly(c, end, pal.r, pal.edge);
  }
  function cyl(c, x, y, r, z0, h, pal) {
    var a = P(x, y, z0), b = P(x, y, z0 + h), rx = r * 0.87 * 1.15, ry = r * 0.6;
    c.fillStyle = pal.l; c.beginPath(); c.ellipse(a[0], a[1], rx, ry, 0, 0, Math.PI); c.lineTo(b[0] - rx, b[1]); c.ellipse(b[0], b[1], rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.fillStyle = pal.r; c.beginPath(); c.moveTo(a[0], a[1] + ry); c.ellipse(a[0], a[1], rx, ry, 0, Math.PI / 2, Math.PI * 0.05, true); c.lineTo(b[0] + rx, b[1]); c.ellipse(b[0], b[1], rx, ry, 0, 0, Math.PI / 2); c.closePath(); c.fill();
    c.fillStyle = pal.t; c.beginPath(); c.ellipse(b[0], b[1], rx, ry, 0, 0, 7); c.fill(); c.strokeStyle = pal.edge; c.lineWidth = 1; c.stroke();
  }
  function tower(c, x, y, h, pal, glass) {
    block(c, x, y, 7, 7, h, pal);
    var top = block(c, x, y, 20, 20, 12, { l: glass, r: pal.r, t: pal.t, edge: pal.edge }, h);
    block(c, x, y, 24, 24, 3, pal, h + 12);
    var s = P(x, y, h + 15); c.strokeStyle = pal.edge; c.lineWidth = 1.5; c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(s[0], s[1] - 14); c.stroke();
    c.fillStyle = '#ff5a4d'; c.beginPath(); c.arc(s[0], s[1] - 14, 2, 0, 7); c.fill();
  }
  function plane(c, x, y, z, col) { /* flat little airliner heading down-right */
    var a = P(x, y, z), s = 1; c.save(); c.translate(a[0], a[1]); c.rotate(.46);
    c.fillStyle = col || '#f4f7ff'; c.beginPath(); c.ellipse(0, 0, 15 * s, 3.2 * s, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(11,16,33,.25)'; c.beginPath(); c.ellipse(1, 1.4, 14 * s, 1.6 * s, 0, 0, 7); c.fill();
    c.fillStyle = col || '#f4f7ff'; c.beginPath(); c.moveTo(-2, 0); c.lineTo(-9, -11); c.lineTo(-5, -11); c.lineTo(3, 0); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-2, 0); c.lineTo(-9, 11); c.lineTo(-5, 11); c.lineTo(3, 0); c.closePath(); c.fill();
    c.fillStyle = '#D4AF37'; c.beginPath(); c.moveTo(-13, 0); c.lineTo(-17, -6); c.lineTo(-14, -6); c.lineTo(-10, 0); c.closePath(); c.fill();
    c.restore();
  }
  function tree(c, x, y, k) {
    var a = P(x, y, 0); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(a[0] + 2, a[1] + 1, 5, 2.4, 0, 0, 7); c.fill();
    c.fillStyle = '#7a5a3a'; c.fillRect(a[0] - 1, a[1] - 5, 2, 5);
    c.fillStyle = k ? '#2e8b57' : '#49c786'; c.beginPath(); c.arc(a[0], a[1] - 9, 5.5, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(a[0] - 1.5, a[1] - 11, 2, 0, 7); c.fill();
  }
  function ground(c, g) {
    /* base slab: a thin iso diamond with a visible side thickness */
    var s = 96, T = 7, A = P(-s, -s, 0), B = P(s, -s, 0), C = P(s, s, 0), D = P(-s, s, 0);
    poly(c, [D, C, [C[0], C[1] + T], [D[0], D[1] + T]], g.sideL);
    poly(c, [C, B, [B[0], B[1] + T], [C[0], C[1] + T]], g.sideR);
    poly(c, [A, B, C, D], g.top);
    /* apron + runway */
    poly(c, [P(-90, 30, 0), P(90, 30, 0), P(90, 88, 0), P(-90, 88, 0)], g.apron);
    poly(c, [P(-90, 62, 0), P(90, 62, 0), P(90, 80, 0), P(-90, 80, 0)], g.runway);
    c.strokeStyle = 'rgba(242,201,76,.8)'; c.lineWidth = 1; [-60,-20,20,60].forEach(function(x){var a=P(x,32,0),b=P(x,58,0);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();});
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2; c.setLineDash([6, 5]); var r1 = P(-84, 71, 0), r2 = P(84, 71, 0); c.beginPath(); c.moveTo(r1[0], r1[1]); c.lineTo(r2[0], r2[1]); c.stroke(); c.setLineDash([]);
  }
  function palette(h, sat, lum) {
    return { t: hsl(h, sat, lum + 14), l: hsl(h, sat, lum), r: hsl(h, sat, lum - 14), edge: hsl(h, sat, Math.max(8, lum - 32)) };
  }

  /* ---------- archetypes: each draws the terminal in the back half (y < 25) ---------- */
  var ARCH = {
    vault: function (c, k) { var p = k.body, gl = k.glass; block(c, 0, -10, 150, 40, 20, p); windows(c, 0, -10, 150, 40, 0, 20, gl, 1); vault(c, 0, -10, 150, 40, 20, 24, { t: gl, l: k.glass2, r: k.glass2, edge: p.edge }); tower(c, 82, -48, 40, p, gl); },
    concourse: function (c, k) { var p = k.body, gl = k.glass; block(c, 0, -22, 140, 34, 24, p); windows(c, 0, -22, 140, 34, 0, 24, gl, 2); block(c, -50, 8, 16, 44, 12, k.alt); block(c, 0, 8, 16, 44, 12, k.alt); block(c, 50, 8, 16, 44, 12, k.alt); tower(c, 66, -52, 52, p, gl); },
    drum: function (c, k) { var p = k.body, gl = k.glass; cyl(c, -20, -16, 44, 0, 26, p); cyl(c, -20, -16, 22, 26, 3, k.alt); block(c, 52, -8, 54, 26, 14, p); windows(c, 52, -8, 54, 26, 0, 14, gl, 1); tower(c, 72, -50, 46, p, gl); },
    wave: function (c, k) { var p = k.body, gl = k.glass; block(c, 0, -14, 150, 44, 16, p); windows(c, 0, -14, 150, 44, 0, 16, gl, 1);[-50, 0, 50].forEach(function (x, i) { ridge(c, x, -14, 52, 48, 16 + i * 2, 12 + (i % 2) * 7, { t: k.roof, l: k.alt, r: k.alt, edge: p.edge }); }); tower(c, 84, -52, 46, p, gl); },
    wings: function (c, k) { var p = k.body, gl = k.glass; block(c, 0, -12, 56, 40, 18, p); windows(c, 0, -12, 56, 40, 0, 18, gl, 1);
      var a = [[-70, -2, 6], [70, -2, 6]]; a.forEach(function (w, i) { var s = i ? 1 : -1; poly(c, [P(s * 26, 8, 18), P(s * 94, 8, 34), P(s * 94, -32, 34), P(s * 26, -32, 18)], k.roof, p.edge); poly(c, [P(s * 26, 8, 18), P(s * 94, 8, 34), P(s * 94, 8, 28), P(s * 26, 8, 12)], k.alt, p.edge); });
      block(c, 0, 20, 100, 12, 10, k.alt); tower(c, -70, -50, 48, p, gl); },
    sawtooth: function (c, k) { var p = k.body, gl = k.glass; block(c, 0, -14, 150, 44, 16, p); windows(c, 0, -14, 150, 44, 0, 16, gl, 1);
      for (var i = 0; i < 5; i++) { var x = -60 + i * 30; poly(c, [P(x - 15, 8, 16), P(x + 15, 8, 16), P(x + 15, 8, 30), P(x - 15, 8, 16)], k.alt, p.edge); poly(c, [P(x - 15, 8, 16), P(x + 15, 8, 16), P(x + 15, -36, 16), P(x - 15, -36, 16)], k.roof); poly(c, [P(x - 15, 8, 16), P(x - 15, -36, 16), P(x - 15, -36, 30), P(x - 15, 8, 30)], k.glass2, p.edge); }
      tower(c, 84, -52, 44, p, gl); },
    pier: function (c, k) { var p = k.body, gl = k.glass; block(c, -10, -34, 110, 26, 18, p); windows(c, -10, -34, 110, 26, 0, 18, gl, 1); block(c, 0, -2, 14, 44, 10, k.alt); block(c, -40, -2, 14, 44, 10, k.alt); block(c, 40, -2, 14, 44, 10, k.alt); tower(c, 60, -52, 40, p, gl); },
    /* Changi + Jewel: glass torus dome with a rain vortex in the middle, terminal blocks behind */
    jewel: function (c, k) {
      var p = k.body, gl = k.glass;
      /* terminal blocks behind, with a glazed Skytrain bridge running to the Jewel */
      block(c, 56, -34, 80, 36, 20, p); windows(c, 56, -34, 80, 36, 0, 20, gl, 2); block(c, -70, -30, 50, 28, 14, p); windows(c, -70, -30, 50, 28, 0, 14, gl, 1);
      tower(c, 96, -62, 50, p, gl);
      var o = P(-14, -2, 0), rx = 58, ry = 34, i, a;
      /* plaza, contact shadow and stone paving */
      c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(o[0] + 7, o[1] + 8, rx + 12, ry + 9, 0, 0, 7); c.fill();
      c.fillStyle = '#b9c4cc'; c.beginPath(); c.ellipse(o[0], o[1] + 3, rx + 9, ry + 6, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(60,80,90,.35)'; c.lineWidth = .6; for (i = 0; i < 26; i++) { a = i / 26 * 6.2832; c.beginPath(); c.moveTo(o[0] + Math.cos(a) * (rx + 2), o[1] + 3 + Math.sin(a) * (ry + 1)); c.lineTo(o[0] + Math.cos(a) * (rx + 9), o[1] + 3 + Math.sin(a) * (ry + 6)); c.stroke(); }
      /* Skytrain bridge: elevated glass link from the terminal to the torus */
      var b0 = P(26, -6, 17), b1 = P(-4, -2, 17);
      c.strokeStyle = '#41506e'; c.lineWidth = 5; c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(b1[0], b1[1]); c.stroke();
      c.strokeStyle = 'rgba(200,235,250,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(b0[0], b0[1] - 3); c.lineTo(b1[0], b1[1] - 3); c.stroke();
      c.fillStyle = '#2f3b58'; [[.15], [.55], [.9]].forEach(function (t) { var x = b0[0] + (b1[0] - b0[0]) * t[0], y = b0[1] + (b1[1] - b0[1]) * t[0]; c.fillRect(x - 1.5, y + 2, 3, 22 - t[0] * 6); });
      /* torus body: a thick glass-and-steel ring seen in perspective (outer wall, then the open centre) */
      var wall = c.createLinearGradient(o[0] - rx, 0, o[0] + rx, 0); wall.addColorStop(0, '#6f8fa3'); wall.addColorStop(.5, '#d8eef7'); wall.addColorStop(1, '#5d7d92');
      c.fillStyle = wall; c.beginPath(); c.ellipse(o[0], o[1] - 14, rx, ry + 3, 0, 0, Math.PI); c.lineTo(o[0] - rx, o[1] - 14); c.lineTo(o[0] - rx, o[1] - 2); c.ellipse(o[0], o[1] - 2, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
      /* forest valley: terraced garden inside the ring */
      var tcols = [['#1e5a3a', '#2c7a4e'], ['#2a7f50', '#3a9a63'], ['#3a9a63', '#57b97d'], ['#57b97d', '#8fe0ad']];
      tcols.forEach(function (tc, r) { var sc = .78 - r * .15, cy = o[1] - 6 - r * 4;
        c.fillStyle = tc[0]; c.beginPath(); c.ellipse(o[0], cy + 3, rx * sc, ry * sc, 0, 0, 7); c.fill();
        c.fillStyle = tc[1]; c.beginPath(); c.ellipse(o[0], cy, rx * sc, ry * sc, 0, 0, 7); c.fill();
        for (var j = 0; j < 14 - r * 3; j++) { var aa = (j + r * .5) / (14 - r * 3) * 6.2832, tx = o[0] + Math.cos(aa) * rx * sc * .85, ty = cy + Math.sin(aa) * ry * sc * .85;
          c.fillStyle = j % 3 ? '#9be8b8' : '#2a8f58'; c.beginPath(); c.arc(tx, ty - 2, 2.2 - r * .2, 0, 7); c.fill(); } });
      /* rain vortex: a tall funnel of falling water with mist and splash */
      var vx = o[0], vy = o[1] - 10;
      var gw = c.createLinearGradient(0, vy - 50, 0, vy + 4); gw.addColorStop(0, '#ffffff'); gw.addColorStop(.55, '#d7f1ff'); gw.addColorStop(1, '#79cdf5');
      c.fillStyle = gw; c.beginPath(); c.moveTo(vx - 7, vy - 50); c.lineTo(vx + 7, vy - 50); c.quadraticCurveTo(vx + 11, vy - 20, vx + 12, vy + 2); c.lineTo(vx - 12, vy + 2); c.quadraticCurveTo(vx - 11, vy - 20, vx - 7, vy - 50); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .7; for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(vx + i * 2.4, vy - 48); c.lineTo(vx + i * 3.6, vy + 1); c.stroke(); }
      var mg = c.createRadialGradient(vx, vy + 2, 2, vx, vy + 2, 22); mg.addColorStop(0, 'rgba(255,255,255,.85)'); mg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = mg; c.beginPath(); c.ellipse(vx, vy + 2, 22, 9, 0, 0, 7); c.fill();
      /* glass gridshell dome and roof ring */
      var g = c.createRadialGradient(o[0] - 18, o[1] - 52, 4, o[0], o[1] - 24, rx * 1.1); g.addColorStop(0, 'rgba(240,252,255,.55)'); g.addColorStop(1, 'rgba(110,190,220,.16)');
      c.fillStyle = g; c.beginPath(); c.ellipse(o[0], o[1] - 14, rx, ry + 32, 0, Math.PI, 0); c.lineTo(o[0] + rx, o[1] - 4); c.ellipse(o[0], o[1] - 4, rx, ry, 0, 0, Math.PI); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = .8;
      for (i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(o[0] + i * rx / 4.2, o[1] - 6 + ry * Math.sqrt(Math.max(0, 1 - Math.pow(i / 4.2, 2))) * .9); c.quadraticCurveTo(o[0] + i * rx / 7, o[1] - ry - 30, o[0], o[1] - ry - 36); c.stroke(); }
      [.35, .62, .85].forEach(function (f) { c.beginPath(); c.ellipse(o[0], o[1] - 8 - (1 - f) * 24, rx * f, ry * f * .9 + 2, 0, Math.PI, 0); c.stroke(); });
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(o[0], o[1] - 14, rx, ry + 32, 0, Math.PI, 0); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(o[0] - 26, o[1] - 40, 10, 3.5, -.5, 0, 7); c.fill();   /* specular */
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(vx, vy - 52, 3, 0, 7); c.fill();
    }
  };
  /* named landmark airports: archetype + palette hue */
  var NAMED = {
    sg: { a: 'jewel', hue: 175, name: 'Singapore Changi · Jewel Rain Vortex' },
    gb: { a: 'wave', hue: 215, name: 'London Heathrow · wave-roof terminal' },
    us: { a: 'wings', hue: 8, name: 'New York JFK · winged terminal' },
    jp: { a: 'concourse', hue: 345, name: 'Tokyo Haneda · tower and piers' },
    ae: { a: 'vault', hue: 42, name: 'Dubai DXB · glass vault concourse' },
    au: { a: 'sawtooth', hue: 195, name: 'Sydney · sawtooth roofline' },
    fr: { a: 'drum', hue: 28, name: 'Paris CDG · round terminal' },
    de: { a: 'pier', hue: 150, name: 'Frankfurt · long glass pier' }
  };
  var KEYS = ['vault', 'concourse', 'drum', 'wave', 'wings', 'sawtooth', 'pier'];
  function spec(code) {
    var n = NAMED[code], h = hash(code), hue = n ? n.hue : (h % 360), arch = n ? n.a : KEYS[(h >>> 4) % KEYS.length];
    return { code: code, arch: arch, hue: hue, named: !!n, label: n ? n.name : '', seed: h };
  }
  function draw(c, code, opt) {
    opt = opt || {}; var sp = spec(code), h = sp.hue;
    var k = { body: palette(h, 28, 70), alt: palette(h + 20, 36, 56), roof: hsl(h + 10, 34, 80), glass: '#4a8ec2', glass2: '#6fb2dc' };
    var g = { top: '#3f9a63', sideL: '#2b6f48', sideR: '#1f5538', apron: '#8e97ad', runway: '#4b5266' };
    var bgCol = opt.bg;
    c.clearRect(0, 0, W, H);
    if (bgCol) { c.fillStyle = bgCol; c.fillRect(0, 0, W, H); }
    c.save(); c.translate(W / 2, 102); c.scale(0.62, 0.62); c.translate(-OX, -OY);
    ground(c, g);
    ARCH[sp.arch](c, k);
    /* trees on the lawn, from the seed so they stay put */
    var s = sp.seed; for (var i = 0; i < 5; i++) { s = (Math.imul(s, 1103515245) + 12345) >>> 0; tree(c, -88 + (s % 70), 8 + ((s >>> 8) % 18), i % 2); }
    plane(c, -50 + (sp.seed % 40), 60 + (sp.seed % 3), 8, '#f4f7ff');
    if (sp.seed % 2) plane(c, 40, 36, 2, '#e1e8ff');
    c.restore();
    return sp;
  }
  /* T14: studio key/bounce/specular on the painted terminal, contact shadow under the plinth */
  function studio(c) { if (window.LLL_STUDIO) window.LLL_STUDIO.canvasSprite(c, W, H, { cy: .95, rx: .44, ry: .06, key: .26, bounce: .24 }); }
  /* render to an offscreen canvas and cache the data URL */
  var cache = {};
  function url(code, scale) {
    scale = scale || 1; var key = code + '@' + scale; if (cache[key]) return cache[key];
    var cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale; var c = cv.getContext('2d'); c.scale(scale, scale); draw(c, code); studio(c);
    try { return (cache[key] = cv.toDataURL('image/png')); } catch (e) { return ''; }
  }
  function canvas(code, scale) {
    scale = scale || 1; var cv = document.createElement('canvas'); cv.width = W * scale; cv.height = H * scale; cv.className = 'apt-sprite';
    var c = cv.getContext('2d'); c.scale(scale, scale); var sp = draw(c, code); studio(c); cv.setAttribute('role', 'img');
    var ap = (typeof AIRPORTS !== 'undefined' && AIRPORTS[code]) || {}; cv.setAttribute('aria-label', 'Isometric sprite of ' + (ap.name || code) + (sp.label ? ' (' + sp.label + ')' : ''));
    return cv;
  }
  window.LLL_AIRPORT_SPRITE = { draw: draw, canvas: canvas, url: url, spec: spec, named: NAMED, size: [W, H] };
})();
