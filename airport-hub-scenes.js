/* Hub scenes for the Global Airport Terminals room: each major hub gets its own palette, floor inlay, roof band, signature landmark in the middle of the concourse,
   six clickable gates, a departures board and E-key plaques. Landmarks are small isometric nods to well-known features, not architectural drawings.
   Gate letters and numbers are illustrative; the board shows well-known routes, not live schedules (airport-hubs-data.js). */
(function () {
  'use strict';
  var TAU = Math.PI * 2, CX = 900, CY = 560;
  function mix(a, b, k) { var p = function (h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }, x = p(a), y = p(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * k); }).join(',') + ')'; }
  function ell(g, x, y, rx, ry, fill, stroke, lw) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
  function glow(g, x, y, r, col, a) { var q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, col.replace('A', a)); q.addColorStop(1, col.replace('A', 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function shadow(g, x, y, rx, ry, a) { if (window.LLL_ISO) window.LLL_ISO.shadow(g, x, y, rx, ry, a); }
  function cyl(g, x, y, rx, ry, h, c1, c2) {   // vertical cylinder standing on (x,y)
    var q = g.createLinearGradient(x - rx, 0, x + rx, 0); q.addColorStop(0, mix(c1, '#000000', .35)); q.addColorStop(.45, c1); q.addColorStop(1, mix(c1, '#000000', .5));
    g.fillStyle = q; g.beginPath(); g.moveTo(x - rx, y); g.lineTo(x - rx, y - h); g.ellipse(x, y - h, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, Math.PI); g.fill();
    ell(g, x, y - h, rx, ry, c2 || mix(c1, '#ffffff', .35));
  }
  function bx(g, x, y, w, h, d, c, r) { if (window.LLL_ISO) window.LLL_ISO.box(g, x, y, w, h, d, c, r || mix(c, '#ffffff', .25)); else { g.fillStyle = c; g.fillRect(x, y - d, w, h + d); } }
  function txt(g, s, x, y, size, col, w) { g.fillStyle = col; g.font = (w || 700) + ' ' + size + 'px system-ui'; g.textAlign = 'center'; g.fillText(s, x, y); }
  function tree(g, x, y, r, t, col) { shadow(g, x, y + 4, r, r * .35, .3); g.fillStyle = '#5a3d22'; g.fillRect(x - 3, y - r * .6, 6, r * .7); var sw = Math.sin(t * 1.2 + x) * 1.5; ell(g, x + sw, y - r, r, r * .8, col || '#2f8a57'); ell(g, x - r * .3 + sw, y - r * 1.2, r * .6, r * .45, mix(col || '#2f8a57', '#ffffff', .22)); }
  function lamp(g, x, y, col, t) { g.fillStyle = '#2a3354'; g.fillRect(x - 2, y - 46, 4, 46); ell(g, x, y - 48, 7, 4, col || '#ffe9a8'); glow(g, x, y - 48, 40, 'rgba(255,230,160,A)', .35); }

  /* ---------- floors (drawn onto the baked floor canvas; origin is the top of the floor) ---------- */
  var FLOOR = {
    wave: function (g, W, H, a) { g.strokeStyle = a; g.globalAlpha = .22; g.lineWidth = 3; for (var k = 0; k < 9; k++) { g.beginPath(); for (var x = 0; x <= W; x += 20) g.lineTo(x, 80 + k * 70 + Math.sin(x / 150 + k) * 18); g.stroke(); } g.globalAlpha = 1; },
    wing: function (g, W, H) { g.fillStyle = 'rgba(200,40,50,.22)'; g.fillRect(0, 330, W, 54); g.fillStyle = 'rgba(255,255,255,.08)'; for (var x = 0; x < W; x += 120) g.fillRect(x, 330, 60, 54); },
    parquet: function (g, W, H) { for (var y = 0; y < H; y += 26) for (var x = (y / 26 % 2) * 30; x < W; x += 60) { g.fillStyle = ((x / 60 + y / 26) % 2) ? 'rgba(160,100,50,.16)' : 'rgba(90,50,25,.14)'; g.fillRect(x, y, 58, 24); } },
    star: function (g, W, H, a) { g.save(); g.translate(CX, 384); g.scale(1, .5); g.strokeStyle = a; g.globalAlpha = .4; g.lineWidth = 3; for (var r = 120; r < 420; r += 60) { g.beginPath(); for (var i = 0; i <= 16; i++) { var an = i / 16 * TAU, rr = i % 2 ? r * .62 : r; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.stroke(); } g.restore(); g.globalAlpha = 1; },
    check: function (g, W, H) { for (var y = 0; y < H; y += 60) for (var x = 0; x < W; x += 120) { g.fillStyle = ((x / 120 + y / 60) % 2) ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(x + 60, y); g.lineTo(x + 120, y + 30); g.lineTo(x + 60, y + 60); g.lineTo(x, y + 30); g.fill(); } },
    granite: function (g, W, H) { g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for (var x = 0; x < W; x += 150) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (var y = 0; y < H; y += 150) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } },
    sand: function (g, W, H) { for (var y = 0; y < H; y += 48) for (var x = (y / 48 % 2) * 70; x < W; x += 140) { g.fillStyle = 'rgba(230,200,150,' + (.05 + ((x + y) % 7) * .008) + ')'; g.fillRect(x, y, 136, 44); } },
    plank: function (g, W, H) { for (var y = 0; y < H; y += 22) { g.fillStyle = (y / 22 % 2) ? 'rgba(180,120,70,.14)' : 'rgba(120,70,40,.14)'; g.fillRect(0, y, W, 20); } g.fillStyle = 'rgba(255,255,255,.04)'; for (var x = 0; x < W; x += 260) g.fillRect(x, 0, 3, H); },
    moon: function (g, W, H, a) { g.save(); g.translate(CX, 384); g.scale(1, .5); g.strokeStyle = a; g.globalAlpha = .3; g.lineWidth = 2; for (var r = 80; r < 700; r += 70) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } g.restore(); g.globalAlpha = 1; },
    tulip: function (g, W, H) { for (var i = 0; i < 90; i++) { var x = (i * 197) % W, y = (i * 83) % H; g.fillStyle = ['rgba(240,70,110,.16)', 'rgba(250,200,60,.16)', 'rgba(255,255,255,.1)'][i % 3]; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } },
    blue: function (g, W, H) { for (var k = 0; k < 14; k++) { g.strokeStyle = 'rgba(120,200,255,.12)'; g.lineWidth = 2; g.beginPath(); for (var x = 0; x <= W; x += 16) g.lineTo(x, 30 + k * 50 + Math.sin(x / 60 + k * 1.3) * 7); g.stroke(); } },
    gold: function (g, W, H) { g.strokeStyle = 'rgba(255,215,120,.16)'; g.lineWidth = 2; for (var i = 0; i < 30; i++) { g.beginPath(); g.moveTo((i * 211) % W, 0); g.bezierCurveTo((i * 97) % W, H * .3, (i * 151) % W, H * .6, (i * 73) % W, H); g.stroke(); } },
    tile: function (g, W, H) { for (var y = 0; y < H; y += 40) for (var x = 0; x < W; x += 40) { g.fillStyle = ((x + y) / 40 % 2) ? 'rgba(220,60,60,.10)' : 'rgba(255,220,150,.07)'; g.fillRect(x, y, 38, 38); } },
    alpine: function (g, W, H) { for (var y = 0; y < H; y += 56) for (var x = (y / 56 % 2) * 56; x < W; x += 112) { g.fillStyle = 'rgba(90,150,230,.13)'; g.beginPath(); g.moveTo(x + 28, y); g.lineTo(x + 56, y + 28); g.lineTo(x + 28, y + 56); g.lineTo(x, y + 28); g.fill(); } }
  };
  /* ---------- roof band (drawn between the apron and the floor) ---------- */
  var ROOF = {
    wave: function (g, W, t, a) { g.fillStyle = 'rgba(190,225,255,.16)'; g.beginPath(); g.moveTo(0, 204); for (var x = 0; x <= W; x += 20) g.lineTo(x, 190 + Math.sin(x / 120) * 10); g.lineTo(W, 204); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (var x2 = 0; x2 < W; x2 += 90) { g.beginPath(); g.moveTo(x2, 204); g.lineTo(x2 + 45, 188 + Math.sin(x2 / 120) * 10); g.stroke(); } },
    arch: function (g, W, t, a) { g.strokeStyle = a; g.lineWidth = 5; for (var x = 0; x < W; x += 180) { g.beginPath(); g.arc(x + 90, 206, 90, Math.PI, 0); g.stroke(); } },
    sails: function (g, W, t, a) { for (var x = 0; x < W; x += 140) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x, 206); g.quadraticCurveTo(x + 20, 176, x + 70, 180); g.quadraticCurveTo(x + 60, 196, x + 70, 206); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 70, 206); g.quadraticCurveTo(x + 100, 182, x + 140, 190); g.lineTo(x + 140, 206); g.fill(); } },
    tiles: function (g, W, t, a) { g.fillStyle = 'rgba(60,70,90,.8)'; g.fillRect(0, 190, W, 16); for (var x = 0; x < W; x += 18) { g.fillStyle = (x / 18 % 2) ? '#3b4a62' : '#2c394d'; g.beginPath(); g.arc(x + 9, 192, 9, 0, Math.PI); g.fill(); } g.fillStyle = a; g.fillRect(0, 204, W, 3); },
    lattice: function (g, W, t, a) { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; for (var x = -30; x < W; x += 40) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x + 40, 206); g.moveTo(x + 40, 190); g.lineTo(x, 206); g.stroke(); } g.fillStyle = 'rgba(170,210,255,.12)'; g.fillRect(0, 190, W, 16); },
    ribs: function (g, W, t, a) { g.fillStyle = 'rgba(30,40,70,.7)'; g.fillRect(0, 190, W, 16); g.strokeStyle = a; g.lineWidth = 3; for (var x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 206); g.lineTo(x + 30, 190); g.lineTo(x + 60, 206); g.stroke(); } },
    dome: function (g, W, t, a) { for (var x = 150; x < W; x += 300) { g.fillStyle = 'rgba(70,120,200,.55)'; g.beginPath(); g.arc(x, 206, 70, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,215,120,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, 206, 70, Math.PI, 0); g.stroke(); g.fillStyle = 'rgba(255,215,120,.9)'; g.fillRect(x - 1, 126, 2, 12); } },
    glass: function (g, W, t, a) { var q = g.createLinearGradient(0, 188, 0, 206); q.addColorStop(0, 'rgba(180,220,255,.28)'); q.addColorStop(1, 'rgba(180,220,255,.05)'); g.fillStyle = q; g.fillRect(0, 188, W, 18); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for (var x = 0; x < W; x += 100) { g.beginPath(); g.moveTo(x, 188); g.lineTo(x, 206); g.stroke(); } }
  };
  /* ---------- landmarks: footprint about 190 x 110, base centre (CX, CY) ---------- */
  var L = {
    LHR: function (g, t) {   // Terminal 5: one long glass hall under a shallow wave roof on tree-like steel struts; the control tower stands behind
      shadow(g, CX, CY + 46, 215, 44, .42);
      var tx = CX - 236; g.fillStyle = "#c9d2e2"; g.fillRect(tx - 5, CY - 150, 10, 190); g.fillStyle = "#9aa6bd"; g.fillRect(tx + 1, CY - 150, 3, 190);
      ell(g, tx, CY - 156, 24, 8, '#dfe6f2'); g.fillStyle = 'rgba(120,190,235,.9)'; g.fillRect(tx - 21, CY - 172, 42, 13); ell(g, tx, CY - 174, 24, 7, '#eef2f8'); g.fillStyle = '#eef2f8'; g.fillRect(tx - 1, CY - 194, 2, 20); glow(g, tx, CY - 194, 12, 'rgba(255,90,70,A)', .3 + .4 * RM_PULSE(t));
      var x0 = CX - 190, x1 = CX + 190, top = CY - 44, bot = CY + 34;
      function ry(x) { var k = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))); return top - 30 * Math.sin(Math.PI * k) - 3 * Math.sin(k * TAU * 3); }
      var q = g.createLinearGradient(0, top - 30, 0, bot); q.addColorStop(0, 'rgba(160,205,240,.6)'); q.addColorStop(1, 'rgba(30,55,95,.85)');
      g.fillStyle = q; g.beginPath(); g.moveTo(x0, bot); for (var x = x0; x <= x1; x += 6) g.lineTo(x, ry(x) + 8); g.lineTo(x1, bot); g.fill();
      g.fillStyle = 'rgba(255,214,140,.22)'; g.fillRect(x0, CY - 4, x1 - x0, 3); g.fillRect(x0, CY + 16, x1 - x0, 3);
      g.strokeStyle = 'rgba(230,240,255,.35)'; g.lineWidth = 1; for (var m = x0 + 12; m < x1; m += 14) { g.beginPath(); g.moveTo(m, ry(m) + 10); g.lineTo(m, bot); g.stroke(); }
      g.fillStyle = '#eef2f8'; g.beginPath(); g.moveTo(x0 - 20, ry(x0) + 10); for (var a = x0 - 20; a <= x1 + 20; a += 6) g.lineTo(a, ry(a) - 2); for (var b = x1 + 20; b >= x0 - 20; b -= 6) g.lineTo(b, ry(b) + 9); g.fill();
      g.strokeStyle = 'rgba(80,95,125,.55)'; g.lineWidth = 1.5; g.beginPath(); for (var c = x0 - 20; c <= x1 + 20; c += 6) g.lineTo(c, ry(c) + 9); g.stroke();
      for (var s = 0; s < 7; s++) { var sx = x0 + 24 + s * 55.3, sy = ry(sx) + 9; g.strokeStyle = '#d4dceb'; g.lineWidth = 4; g.beginPath(); g.moveTo(sx, bot + 10); g.lineTo(sx, CY + 2); g.lineTo(sx - 16, sy); g.moveTo(sx, CY + 2); g.lineTo(sx + 16, ry(sx + 16) + 9); g.stroke(); }
      g.fillStyle = 'rgba(15,22,40,.75)'; g.fillRect(CX - 40, bot - 2, 80, 22); txt(g, 'TERMINAL 5', CX, bot + 14, 11, '#ffd34a', 800); },
    JFK: function (g, t) {   // TWA Flight Center: a thin white concrete shell with two upswept wings over a sloping window wall
      shadow(g, CX, CY + 44, 200, 40, .42);
      var gl = g.createLinearGradient(0, CY - 60, 0, CY + 32); gl.addColorStop(0, 'rgba(90,130,125,.9)'); gl.addColorStop(1, 'rgba(20,40,45,.95)');
      g.fillStyle = gl; g.beginPath(); g.moveTo(CX - 152, CY + 32); g.lineTo(CX - 138, CY - 46); g.quadraticCurveTo(CX - 60, CY - 26, CX, CY - 10); g.quadraticCurveTo(CX + 60, CY - 26, CX + 138, CY - 46); g.lineTo(CX + 152, CY + 32); g.fill();
      g.strokeStyle = 'rgba(200,230,225,.35)'; g.lineWidth = 1; for (var k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(CX + k * 22, CY + 32); g.lineTo(CX + k * 20 + (k < 0 ? 8 : -8), CY - 30 + Math.abs(k) * -2); g.stroke(); }
      g.fillStyle = 'rgba(255,214,140,.25)'; g.fillRect(CX - 140, CY + 6, 280, 3);
      var sh = g.createLinearGradient(0, CY - 84, 0, CY + 34); sh.addColorStop(0, '#fbfbfc'); sh.addColorStop(1, '#cfd3da');
      g.fillStyle = sh; g.beginPath(); g.moveTo(CX - 178, CY + 34); g.quadraticCurveTo(CX - 176, CY - 40, CX - 156, CY - 84); g.quadraticCurveTo(CX - 70, CY - 52, CX, CY - 32);
      g.quadraticCurveTo(CX + 70, CY - 52, CX + 156, CY - 84); g.quadraticCurveTo(CX + 176, CY - 40, CX + 178, CY + 34); g.lineTo(CX + 160, CY + 34); g.quadraticCurveTo(CX + 152, CY - 28, CX + 138, CY - 50);
      g.quadraticCurveTo(CX + 60, CY - 30, CX, CY - 8); g.quadraticCurveTo(CX - 60, CY - 30, CX - 138, CY - 50); g.quadraticCurveTo(CX - 152, CY - 28, CX - 160, CY + 34); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(60,70,90,.35)'; g.lineWidth = 1.5; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(CX - 150, CY - 80); g.quadraticCurveTo(CX - 70, CY - 50, CX, CY - 30); g.quadraticCurveTo(CX + 70, CY - 50, CX + 150, CY - 80); g.stroke();
      g.fillStyle = '#b3192a'; g.beginPath(); g.moveTo(CX - 20, CY + 34); g.lineTo(CX + 20, CY + 34); g.lineTo(CX + 30, CY + 110); g.lineTo(CX - 30, CY + 110); g.fill();
      g.fillStyle = 'rgba(255,255,255,.18)'; for (var r = 0; r < 6; r++) g.fillRect(CX - 22 - r * 1.4, CY + 44 + r * 12, 44 + r * 2.8, 2);
      g.fillStyle = 'rgba(15,22,40,.8)'; g.fillRect(CX - 52, CY + 112, 104, 18); txt(g, 'FLIGHT CENTER', CX, CY + 125, 10, '#fff', 800); },
    HND: function (g, t) {   // Edo-style wooden bridge over a koi pond, with a row of Edo shopfronts behind (Terminal 3 market street)
      shadow(g, CX, CY + 52, 205, 46, .35);
      for (var h = 0; h < 4; h++) { var hx = CX - 210 + h * 140; g.fillStyle = '#3a2a1e'; g.fillRect(hx, CY - 76, 112, 56); g.fillStyle = '#20262e'; g.beginPath(); g.moveTo(hx - 10, CY - 74); g.lineTo(hx + 56, CY - 98); g.lineTo(hx + 122, CY - 74); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; for (var tl = 0; tl < 6; tl++) { g.beginPath(); g.moveTo(hx - 6 + tl * 22, CY - 75); g.lineTo(hx + 56, CY - 97); g.stroke(); }
        g.fillStyle = ['#23365e', '#7a2420', '#23365e', '#3a4a2a'][h]; for (var n = 0; n < 4; n++) g.fillRect(hx + 18 + n * 19, CY - 66, 16, 26); g.fillStyle = 'rgba(255,225,160,.35)'; g.fillRect(hx + 8, CY - 38, 96, 16);
        glow(g, hx + 8, CY - 54, 22, 'rgba(255,170,90,A)', .45); ell(g, hx + 8, CY - 54, 6, 8, '#e0452f'); }
      ell(g, CX, CY + 40, 200, 54, '#123f52', 'rgba(255,255,255,.18)'); ell(g, CX, CY + 40, 182, 46, '#195f78');
      for (var w = 0; w < 4; w++) { g.strokeStyle = 'rgba(180,230,255,.14)'; g.lineWidth = 1.5; g.beginPath(); for (var x = -160; x <= 160; x += 12) g.lineTo(CX + x, CY + 24 + w * 10 + Math.sin(x / 22 + w + t) * 2); g.stroke(); }
      for (var k = 0; k < 6; k++) { var ph = (t * .12 + k / 6) % 1, kx = CX - 150 + ph * 300, kyy = CY + 36 + Math.sin(ph * 10 + k) * 16, dir = Math.cos(ph * 10 + k); var col = ['#f2703a', '#ffffff', '#f2b73a', '#e84a4a', '#fff4e0', '#f2703a'][k]; ell(g, kx, kyy, 10, 4, col); ell(g, kx - 10, kyy + dir, 4, 3, col); if (k % 2) ell(g, kx + 2, kyy - 1, 4, 2, '#e04a2a'); }
      function by(x) { return CY + 40 - Math.sin((x - (CX - 130)) / 260 * Math.PI) * 70; }
      g.strokeStyle = '#6e4a2a'; g.lineWidth = 16; g.beginPath(); for (var a = CX - 130; a <= CX + 130; a += 6) g.lineTo(a, by(a) + 6); g.stroke();
      g.strokeStyle = '#c4945c'; g.lineWidth = 8; g.beginPath(); for (var b = CX - 130; b <= CX + 130; b += 6) g.lineTo(b, by(b)); g.stroke();
      for (var p = 0; p < 9; p++) { var px = CX - 120 + p * 30, py = by(px); g.fillStyle = '#8a5a32'; g.fillRect(px - 2.5, py - 22, 5, 22); if (p % 4 === 0) { ell(g, px, py - 25, 5, 5, '#8c7a48'); g.fillStyle = '#8c7a48'; g.beginPath(); g.moveTo(px - 2, py - 29); g.lineTo(px, py - 36); g.lineTo(px + 2, py - 29); g.fill(); } }
      g.strokeStyle = '#a8784a'; g.lineWidth = 3; g.beginPath(); for (var c = CX - 120; c <= CX + 120; c += 6) g.lineTo(c, by(c) - 18); g.stroke();
      tree(g, CX - 186, CY + 18, 20, t, '#f2a0b8'); tree(g, CX + 190, CY + 20, 20, t, '#f6b3c4'); },
    DXB: function (g, t) {   // gold palm columns around a fountain
      shadow(g, CX, CY + 50, 190, 44, .35); ell(g, CX, CY + 44, 150, 38, '#d8b86a', 'rgba(255,255,255,.3)'); ell(g, CX, CY + 44, 120, 30, '#2a7aa0');
      for (var k = 0; k < 5; k++) { var ph = (t * .6 + k * .2) % 1; g.strokeStyle = 'rgba(200,235,255,' + (.8 - ph * .5) + ')'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX, CY + 40); g.quadraticCurveTo(CX + (k - 2) * 24, CY - 50 - ph * 10, CX + (k - 2) * 48, CY + 40); g.stroke(); }
      [-130, -60, 60, 130].forEach(function (dx) { var x = CX + dx; cyl(g, x, CY + 30, 10, 4, 120, '#caa24a'); for (var l = 0; l < 7; l++) { var an = l / 7 * TAU + Math.sin(t + x) * .05; g.strokeStyle = '#e6c36a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, CY - 90); g.quadraticCurveTo(x + Math.cos(an) * 34, CY - 112, x + Math.cos(an) * 52, CY - 74 + Math.sin(an) * 14); g.stroke(); } }); },
    CDG: function (g, t) {   // ring building with crossing tubes
      shadow(g, CX, CY + 52, 190, 44, .4); cyl(g, CX, CY + 40, 130, 44, 54, '#9aa1ae', '#2a3354'); ell(g, CX, CY - 14, 84, 26, '#1b2036');
      g.strokeStyle = 'rgba(230,240,255,.8)'; g.lineWidth = 8; for (var k = 0; k < 4; k++) { var a = k / 4 * TAU + Math.PI / 4; g.beginPath(); g.moveTo(CX - Math.cos(a) * 84, CY - 14 - Math.sin(a) * 26); g.lineTo(CX + Math.cos(a) * 84, CY - 14 + Math.sin(a) * 26); g.stroke(); }
      for (var w = 0; w < 18; w++) { var an = w / 18 * TAU; g.fillStyle = 'rgba(255,230,160,.5)'; g.fillRect(CX + Math.cos(an) * 122 - 3, CY + 12 + Math.sin(an) * 40 - 10, 6, 14); } },
    FRA: function (g, t) {   // steel arches over a glass hall with a clock
      shadow(g, CX, CY + 44, 190, 38, .38); bx(g, CX - 160, CY + 6, 320, 56, 16, '#7e8da8', '#a9bad6');
      g.fillStyle = 'rgba(170,215,255,.35)'; g.fillRect(CX - 148, CY - 40, 296, 48); g.strokeStyle = '#e4ecfa'; g.lineWidth = 5; for (var k = 0; k < 5; k++) { g.beginPath(); g.moveTo(CX - 148 + k * 74, CY + 8); g.quadraticCurveTo(CX - 111 + k * 74, CY - 66, CX - 74 + k * 74, CY + 8); g.stroke(); }
      ell(g, CX, CY - 10, 15, 15, '#f4f6fa', '#1b2036', 3); var an = t * .2; g.strokeStyle = '#1b2036'; g.lineWidth = 2; g.beginPath(); g.moveTo(CX, CY - 10); g.lineTo(CX + Math.cos(an) * 10, CY - 10 + Math.sin(an) * 10); g.moveTo(CX, CY - 10); g.lineTo(CX + 5, CY - 18); g.stroke(); },
    SYD: function (g, t) {   // shell sails
      shadow(g, CX, CY + 48, 190, 38, .38); bx(g, CX - 150, CY + 20, 300, 38, 14, '#c9b79a', '#e3d3b6');
      [[-110, 1.0], [-30, 1.25], [60, 1.1], [130, .8]].forEach(function (s, i) { var x = CX + s[0], h = 100 * s[1]; g.fillStyle = i % 2 ? '#f4f1ea' : '#fbfaf6'; g.beginPath(); g.moveTo(x - 38, CY + 22); g.quadraticCurveTo(x - 30, CY + 22 - h, x + 24, CY + 22 - h * .86); g.quadraticCurveTo(x + 36, CY + 22 - h * .3, x + 40, CY + 22); g.fill(); g.strokeStyle = 'rgba(120,110,95,.4)'; g.lineWidth = 1.5; for (var r = 1; r < 5; r++) { g.beginPath(); g.moveTo(x - 38 + r * 4, CY + 22); g.quadraticCurveTo(x - 20, CY + 22 - h * (r / 5), x + 22 - r * 2, CY + 22 - h * .8 * (r / 5)); g.stroke(); } }); },
    ICN: function (g, t) {   // hanok pavilion with lanterns
      shadow(g, CX, CY + 52, 170, 38, .38); bx(g, CX - 110, CY + 14, 220, 44, 20, '#8a5a34', '#b07a4a');
      g.fillStyle = '#2e3a52'; g.beginPath(); g.moveTo(CX - 150, CY - 6); g.quadraticCurveTo(CX - 120, CY + 4, CX - 90, CY - 36); g.lineTo(CX + 90, CY - 36); g.quadraticCurveTo(CX + 120, CY + 4, CX + 150, CY - 6); g.lineTo(CX + 130, CY - 18); g.quadraticCurveTo(CX + 100, CY - 4, CX + 70, CY - 54); g.lineTo(CX - 70, CY - 54); g.quadraticCurveTo(CX - 100, CY - 4, CX - 130, CY - 18); g.fill();
      for (var k = 0; k < 6; k++) { g.fillStyle = '#c23a30'; g.fillRect(CX - 90 + k * 36, CY + 18, 5, 34); } for (var l = 0; l < 4; l++) { var lx = CX - 100 + l * 66, sw = Math.sin(t * 1.5 + l) * 2; g.fillStyle = '#e0452f'; ell(g, lx + sw, CY + 6, 8, 11); glow(g, lx + sw, CY + 6, 26, 'rgba(255,170,90,A)', .4); } },
    LAX: function (g, t) {   // flying-saucer theme building on arched legs
      shadow(g, CX, CY + 50, 160, 36, .4); [[-1, 1], [1, 1]].forEach(function (s) { g.strokeStyle = '#e8ecf5'; g.lineWidth = 12; g.beginPath(); g.moveTo(CX + s[0] * 90, CY + 56); g.quadraticCurveTo(CX + s[0] * 16, CY - 10, CX + s[0] * 6, CY - 46); g.stroke(); g.strokeStyle = '#a9b4cc'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX + s[0] * 96, CY + 54); g.quadraticCurveTo(CX + s[0] * 22, CY - 8, CX + s[0] * 12, CY - 44); g.stroke(); });
      ell(g, CX, CY - 52, 92, 20, '#f3f6fb', '#9aa6bf'); ell(g, CX, CY - 60, 56, 13, '#aee4ff', 'rgba(255,255,255,.7)'); g.fillStyle = '#e8ecf5'; g.fillRect(CX - 2, CY - 100, 4, 40); var p = RM_PULSE(t); glow(g, CX, CY - 102, 30, 'rgba(255,90,70,A)', .35 + .4 * p); ell(g, CX, CY - 102, 4, 4, '#ff6a5a'); },
    AMS: function (g, t) {   // tulip beds and a small windmill
      shadow(g, CX, CY + 50, 190, 40, .35); ell(g, CX, CY + 44, 190, 46, '#1f5a3a'); ['#f0466e', '#f7c63a', '#ffffff', '#c45bd8', '#ff8a3a'].forEach(function (c, ci) { for (var i = 0; i < 24; i++) { var x = CX - 170 + ((i * 53 + ci * 17) % 340), y = CY + 20 + ((i * 29 + ci * 41) % 52); g.fillStyle = '#2f8a50'; g.fillRect(x - 1, y, 2, 7); g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 2, 4, 6, 0, 0, TAU); g.fill(); } });
      cyl(g, CX, CY + 20, 28, 8, 74, '#d8c7a4'); g.fillStyle = '#b3402e'; g.beginPath(); g.moveTo(CX - 30, CY - 54); g.lineTo(CX, CY - 92); g.lineTo(CX + 30, CY - 54); g.fill(); var a = t * .8; g.strokeStyle = '#f4f1ea'; g.lineWidth = 6; for (var b = 0; b < 4; b++) { var an = a + b * Math.PI / 2; g.beginPath(); g.moveTo(CX, CY - 56); g.lineTo(CX + Math.cos(an) * 58, CY - 56 + Math.sin(an) * 58); g.stroke(); } },
    HKG: function (g, t) {   // junk sails and a glass skyline wall
      shadow(g, CX, CY + 50, 190, 40, .38); ell(g, CX, CY + 44, 190, 46, '#0f4660', 'rgba(255,255,255,.2)'); for (var w = 0; w < 7; w++) { g.strokeStyle = 'rgba(140,210,255,.18)'; g.lineWidth = 2; g.beginPath(); for (var x = -170; x <= 170; x += 14) g.lineTo(CX + x, CY + 44 + w * 8 - 24 + Math.sin(x / 26 + w + t) * 3); g.stroke(); }
      var bs = [[-150, 70], [-110, 100], [-70, 60], [-30, 120], [10, 84], [50, 110], [90, 66], [130, 90]]; bs.forEach(function (b, i) { var x = CX + b[0]; g.fillStyle = 'rgba(30,60,100,.9)'; g.fillRect(x - 14, CY - 20 - b[1], 28, b[1] + 30); g.fillStyle = 'rgba(255,230,160,.7)'; for (var r = 0; r < b[1] / 14; r++) if ((r + i) % 2) g.fillRect(x - 8, CY - 12 - b[1] + r * 14, 6, 6); });
      var jx = CX - 60 + Math.sin(t * .3) * 40; g.fillStyle = '#6a2a18'; g.fillRect(jx - 26, CY + 38, 52, 10); g.fillStyle = '#c4332a'; g.beginPath(); g.moveTo(jx, CY + 38); g.lineTo(jx - 4, CY - 6); g.lineTo(jx + 26, CY + 30); g.fill(); },
    DOH: function (g, t) {   // Lamp Bear: a giant yellow teddy bear seated under an oversized desk lamp, in the terminal's central hall
      shadow(g, CX, CY + 58, 160, 36, .45); cyl(g, CX, CY + 58, 120, 28, 10, '#c9ccd4', '#e6e8ee');
      g.strokeStyle = '#2b2f3a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(CX + 100, CY + 40); g.lineTo(CX + 112, CY - 70); g.lineTo(CX + 18, CY - 132); g.stroke(); g.lineCap = 'butt';
      ell(g, CX + 100, CY + 44, 30, 9, '#2b2f3a'); ell(g, CX + 112, CY - 70, 7, 7, '#454b5a');
      var Y = '#f2c52a', Yd = '#d9a81c', Yl = '#f8da5a';
      ell(g, CX - 38, CY + 46, 24, 15, Yd); ell(g, CX + 38, CY + 46, 24, 15, Yd); ell(g, CX - 40, CY + 47, 12, 8, '#e8c060'); ell(g, CX + 40, CY + 47, 12, 8, '#e8c060');
      ell(g, CX, CY + 8, 56, 52, Y); ell(g, CX - 10, CY - 4, 30, 30, Yl); ell(g, CX, CY + 18, 26, 22, '#f6d870');
      ell(g, CX - 50, CY + 6, 15, 26, Yd); ell(g, CX + 50, CY + 6, 15, 26, Yd);
      ell(g, CX, CY - 44, 40, 36, Y); ell(g, CX - 10, CY - 52, 18, 14, Yl); ell(g, CX, CY - 32, 15, 11, '#f0e2b0'); ell(g, CX, CY - 36, 5, 3.5, '#2a1d0a');
      ell(g, CX - 14, CY - 48, 4.5, 5, '#2a1d0a'); ell(g, CX + 14, CY - 48, 4.5, 5, '#2a1d0a');
      glow(g, CX, CY - 52, 70, 'rgba(255,235,170,A)', .35);
      var sq = g.createLinearGradient(CX - 50, 0, CX + 50, 0); sq.addColorStop(0, '#1d212b'); sq.addColorStop(.4, '#4a5062'); sq.addColorStop(1, '#171a22');
      g.fillStyle = sq; g.beginPath(); g.moveTo(CX - 50, CY - 62); g.quadraticCurveTo(CX - 40, CY - 118, CX - 4, CY - 130); g.lineTo(CX + 22, CY - 132); g.quadraticCurveTo(CX + 44, CY - 116, CX + 50, CY - 62); g.fill();
      ell(g, CX, CY - 62, 50, 11, '#fff3c8'); ell(g, CX, CY - 64, 44, 8, 'rgba(255,250,225,.9)'); ell(g, CX + 9, CY - 132, 14, 5, '#2b2f3a'); },
    IST: function (g, t) {   // central dome on tulip columns
      shadow(g, CX, CY + 52, 190, 38, .4); g.fillStyle = '#2d5fa8'; g.beginPath(); g.arc(CX, CY - 4, 92, Math.PI, 0); g.fill(); g.strokeStyle = '#e8c66a'; g.lineWidth = 4; for (var k = 0; k < 7; k++) { g.beginPath(); g.ellipse(CX, CY - 4, 92 - k * 13, 92, 0, Math.PI, 0); g.stroke(); } g.fillStyle = '#e8c66a'; g.fillRect(CX - 1.5, CY - 124, 3, 30);
      for (var c = 0; c < 5; c++) { var x = CX - 130 + c * 65; cyl(g, x, CY + 52, 9, 4, 54, '#f0ece2'); g.fillStyle = '#e04a5a'; g.beginPath(); g.moveTo(x - 20, CY - 6); g.quadraticCurveTo(x, CY + 26, x + 20, CY - 6); g.lineTo(x + 12, CY - 22); g.lineTo(x, CY - 8); g.lineTo(x - 12, CY - 22); g.fill(); } },
    MUC: function (g, t) {   // Alpine skyline behind the forum's glass canopy, with a blue-and-white maypole and chestnut trees
      shadow(g, CX, CY + 50, 210, 40, .36);
      var rng = [[-230, -40, '#5d6f93'], [-140, -86, '#6c7fa3'], [-70, -60, '#5d6f93'], [10, -112, '#7487ab'], [90, -74, '#6c7fa3'], [170, -98, '#7487ab'], [240, -50, '#5d6f93']];
      g.fillStyle = '#4b5a7a'; g.beginPath(); g.moveTo(CX - 270, CY - 6); rng.forEach(function (m) { g.lineTo(CX + m[0], CY - 6 + m[1]); g.lineTo(CX + m[0] + 38, CY - 6 + m[1] * .45); }); g.lineTo(CX + 270, CY - 6); g.fill();
      rng.forEach(function (m) { var px = CX + m[0], py = CY - 6 + m[1], s = -m[1] * .32; g.fillStyle = m[2]; g.beginPath(); g.moveTo(px - 70, CY - 6); g.lineTo(px, py); g.lineTo(px + 70, CY - 6); g.fill(); g.fillStyle = '#f4f7fc'; g.beginPath(); g.moveTo(px - s * .9, py + s); g.lineTo(px, py); g.lineTo(px + s, py + s * 1.1); g.lineTo(px + s * .3, py + s * .8); g.lineTo(px - s * .2, py + s * 1.15); g.fill(); g.fillStyle = 'rgba(30,40,70,.28)'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 70, CY - 6); g.lineTo(px + 18, CY - 6); g.fill(); });
      g.strokeStyle = 'rgba(220,235,255,.55)'; g.lineWidth = 2; g.fillStyle = 'rgba(190,220,250,.16)'; g.beginPath(); g.moveTo(CX - 200, CY + 4); g.quadraticCurveTo(CX, CY - 64, CX + 200, CY + 4); g.lineTo(CX + 200, CY + 12); g.quadraticCurveTo(CX, CY - 52, CX - 200, CY + 12); g.closePath(); g.fill(); g.stroke();
      for (var p = -4; p <= 4; p++) { var px2 = CX + p * 44; g.strokeStyle = 'rgba(220,230,245,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px2, CY + 40); g.lineTo(px2, CY + 8 - (1 - (p * p) / 16) * 52); g.stroke(); }
      for (var bnc = 0; bnc < 3; bnc++) { var bx2 = CX - 120 + bnc * 90; g.fillStyle = '#8a5a32'; g.fillRect(bx2 - 24, CY + 40, 48, 5); g.fillRect(bx2 - 24, CY + 50, 48, 3); g.fillRect(bx2 - 22, CY + 45, 3, 10); g.fillRect(bx2 + 19, CY + 45, 3, 10); }
      tree(g, CX - 168, CY + 40, 24, t, '#3f7f3a'); tree(g, CX + 172, CY + 42, 24, t, '#3f7f3a');
      var mx = CX + 30, mb = CY + 66, mt = CY - 128; g.fillStyle = '#ffffff'; g.fillRect(mx - 5, mt, 10, mb - mt);
      g.save(); g.beginPath(); g.rect(mx - 5, mt, 10, mb - mt); g.clip(); g.fillStyle = '#2f6fd0'; for (var sy = mt - 20; sy < mb; sy += 18) { g.beginPath(); g.moveTo(mx - 5, sy); g.lineTo(mx + 5, sy - 8); g.lineTo(mx + 5, sy); g.lineTo(mx - 5, sy + 8); g.fill(); } g.restore();
      for (var gs = 0; gs < 4; gs++) { var gy = mt + 24 + gs * 26, sd = gs % 2 ? 1 : -1; g.fillStyle = '#e9eef6'; g.fillRect(mx + (sd > 0 ? 5 : -27), gy, 22, 3); g.fillStyle = ['#c0392b', '#2f6fd0', '#e0b03a', '#3f7f3a'][gs]; g.fillRect(mx + (sd > 0 ? 12 : -22), gy + 3, 12, 12); }
      ell(g, mx, mt + 4, 14, 5, '#2f7a3a'); g.fillStyle = '#ffffff'; g.fillRect(mx - 1, mt - 26, 2, 26); g.fillStyle = '#2f6fd0'; g.fillRect(mx + 1, mt - 26, 16, 6); g.fillStyle = '#ffffff'; g.fillRect(mx + 1, mt - 20, 16, 6); },
    ZRH: function (g, t) { g.fillStyle = '#4a5160'; g.fillRect(800, 470, 200, 12); g.fillStyle = '#eef1f7'; g.beginPath(); g.roundRect(820, 420, 160, 56, 16); g.fill(); g.fillStyle = '#22304f'; g.fillRect(834, 432, 132, 22); g.fillStyle = '#c8202c'; g.fillRect(820, 458, 160, 6); },
    SFO: function (g, t) { g.strokeStyle = '#dfe6f0'; g.lineWidth = 8; g.beginPath(); for (var i = 0; i <= 60; i++) { var u = Math.abs(i / 30 - 1), y = 452 - (u < .42 ? 46 * Math.cos(u / .42 * Math.PI / 2) : 30 * Math.sin((u - .42) / .58 * Math.PI * .75)); g[i ? 'lineTo' : 'moveTo'](780 + i * 4, y); } g.stroke(); g.fillStyle = '#b8c2d2'; [850, 950].forEach(function (x) { g.fillRect(x - 4, 452, 8, 40); }); },
    SIN: null
  };
  function RM_PULSE(t) { return (Math.sin(t * 2) + 1) / 2; }
  var SPEC = {
    SIN: { term: 'T3', gates: ['C', 'D'], accent: '#3ec28f', acc2: '#10382d', floor: 'wave', roof: 'glass', mark: '', fact: '' },
    LHR: { term: 'T5', gates: ['A', 'B'], accent: '#3a7bd5', acc2: '#122648', floor: 'wave', roof: 'wave', mark: 'Wave-roof pavilion', fact: 'Terminal 5 opened in March 2008 under a wave-shaped roof of glass and steel.' },
    JFK: { term: 'T5', gates: ['A', 'B'], accent: '#d4283a', acc2: '#3c1119', floor: 'wing', roof: 'arch', mark: 'Winged flight centre', fact: 'The TWA Flight Center, designed by Eero Saarinen, opened in 1962. It reopened in 2019 as part of the TWA Hotel.' },
    HND: { term: 'T3', gates: ['E', 'F'], accent: '#e0526f', acc2: '#3a1624', floor: 'plank', roof: 'tiles', mark: 'Arched bridge over a koi pond', fact: 'The international terminal has an Edo-themed marketplace with a replica of the Nihonbashi bridge.' },
    DXB: { term: 'T3', gates: ['A', 'B'], accent: '#d7a936', acc2: '#3a2c0c', floor: 'gold', roof: 'glass', mark: 'Gold palm columns and fountain', fact: 'The date palm is a national symbol of the United Arab Emirates, which is why palms appear in Gulf airport design.' },
    CDG: { term: 'T1', gates: ['A', 'B'], accent: '#6a8bd8', acc2: '#1b2646', floor: 'check', roof: 'arch', mark: 'Ring building with crossing tubes', fact: 'Terminal 1 opened in 1974 as a round concrete building, nicknamed the Camembert, with tubes crossing its open centre.' },
    FRA: { term: 'T1', gates: ['A', 'B'], accent: '#e0a722', acc2: '#332809', floor: 'granite', roof: 'lattice', mark: 'Steel arches over the glass hall', fact: 'Frankfurt Airport has its own long-distance railway station.' },
    SYD: { term: 'T1', gates: ['A', 'B'], accent: '#2fb0c8', acc2: '#0e3138', floor: 'sand', roof: 'sails', mark: 'Shell sails', fact: 'Sydney Airport is named for Sir Charles Kingsford Smith and has been in use since 1920.' },
    ICN: { term: 'T1', gates: ['A', 'B'], accent: '#d55a4a', acc2: '#3a1814', floor: 'plank', roof: 'tiles', mark: 'Hanok pavilion and lanterns', fact: 'Incheon opened in March 2001 on reclaimed land between Yeongjong and Yongyu islands.' },
    LAX: { term: 'T4', gates: ['A', 'B'], accent: '#f0883a', acc2: '#3a2208', floor: 'moon', roof: 'ribs', mark: 'Theme Building on arched legs', fact: 'The Theme Building, in the space-age Googie style, opened in 1961 and is an icon of the airport.' },
    AMS: { term: 'Plaza', gates: ['B', 'D'], accent: '#e8643a', acc2: '#3a1a0e', floor: 'tulip', roof: 'glass', mark: 'Tulip beds and a windmill', fact: 'Schiphol sits on the bed of the former Haarlemmermeer lake, about three metres below sea level.' },
    HKG: { term: 'T1', gates: ['A', 'B'], accent: '#e0453f', acc2: '#3a1412', floor: 'blue', roof: 'wave', mark: 'Skyline wall and junk sail', fact: 'Hong Kong International Airport at Chek Lap Kok opened in 1998 on reclaimed land.' },
    DOH: { term: 'Main', gates: ['A', 'B'], accent: '#a23a62', acc2: '#2c1020', floor: 'star', roof: 'glass', mark: 'Lamp Bear', fact: 'Lamp Bear by the artist Urs Fischer, a giant yellow teddy bear beneath a lamp, stands in Hamad International Airport, which opened in 2014.' },
    IST: { term: 'Main', gates: ['A', 'B'], accent: '#d2412f', acc2: '#3a140e', floor: 'tile', roof: 'dome', mark: 'Dome on tulip columns', fact: 'Istanbul Airport opened in 2018 and took over all passenger flights from Atatürk Airport in April 2019.' },
    MUC: { term: 'T2', gates: ['G', 'H'], accent: '#3a86e0', acc2: '#10284a', floor: 'alpine', roof: 'lattice', mark: 'Alpine skyline and striped pole', fact: 'Munich Airport opened in May 1992, replacing the older airport at Riem.' },
    ZRH: { term: 'Airside', gates: ['A', 'B'], accent: '#c8202c', acc2: '#3a0f12', floor: 'alpine', roof: 'glass', mark: 'A Skymetro car in its tunnel', fact: 'The Skymetro is a train without wheels: it floats on a cushion of air and is pulled by a cable.' },
    SFO: { term: 'Intl', gates: ['A', 'G'], accent: '#2f86b8', acc2: '#0e2c3e', floor: 'blue', roof: 'wave', mark: 'The wing roof in small', fact: 'The International Terminal opened in December 2000.' }
  };
  var ordN = function (n) { return n; };
  window.LLL_HUBSCENE = {
    has: function (iata) { return !!SPEC[iata]; },
    get: function (hub) {
      var S = SPEC[hub.iata]; if (!S) return null; var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, land = L[hub.iata];
      var gates = []; for (var i = 0; i < 6; i++) gates.push(S.gates[i % 2] + (i * 2 + 1 + (hub.iata.charCodeAt(0) % 3)));
      var routes = hub.routes || [];
      var scene = {
        accent: S.accent, accent2: S.acc2, roof: S.roof, mark: S.mark, fact: S.fact, term: S.term, gates: gates, hasLandmark: !!land,
        solid: land ? { x: 800, y: 500, w: 200, h: 110 } : null,
        gate: function (i) { return gates[i]; },
        dest: function (i) { return routes.length ? routes[i % routes.length] : ''; },
        floor: function (g, W, H) { var f = FLOOR[S.floor]; if (f) f(g, W, H, S.accent); },
        back: function (g, t) {
          var W = 1800, r = ROOF[S.roof]; if (r) r(g, W, t, S.accent);
          terminalShell(g, W, t, S.accent);
          g.save(); g.globalCompositeOperation = 'lighter'; for (var s = 0; s < 5; s++) { var x = 160 + s * 360; var q = g.createLinearGradient(x, 200, x + 80, 520); q.addColorStop(0, 'rgba(255,240,200,.07)'); q.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, 204); g.lineTo(x + 70, 204); g.lineTo(x + 170, 560); g.lineTo(x + 40, 560); g.fill(); } g.restore();
        },
        items: function (t) {
          var out = [];
          if (land) out.push({ y: CY + 60, draw: function (g, tt) { land(g, RM ? .3 : tt); } });
          out.push({ y: 262, draw: function (g, tt) { board(g, 330, 258, hub, scene, RM ? 0 : tt); } });
          out.push({ y: 690, draw: function (g) { plaque(g, 1500, 668, hub, S); } });
          return out;
        }
      };
      return scene;
    }
  };
  /* T8df terminal shell: steel roof trusses with bevelled chords, a glazed tarmac apron with parked-aircraft silhouettes, gate-lounge seating banks and warm pendant light pools */
  function terminalShell(g, W, t, accent) {
    g.save();
    var tr = g.createLinearGradient(0, 0, 0, 200); tr.addColorStop(0, 'rgba(8,12,30,.55)'); tr.addColorStop(1, 'rgba(8,12,30,0)'); g.fillStyle = tr; g.fillRect(0, 0, W, 200);
    for (var x = -40; x < W + 80; x += 150) {
      g.strokeStyle = 'rgba(20,28,56,.85)'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 75, 62); g.lineTo(x + 150, 0); g.stroke();
      g.strokeStyle = 'rgba(190,205,235,.42)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 75, 60); g.lineTo(x + 150, -2); g.stroke();
      g.strokeStyle = 'rgba(190,205,235,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 37, 31); g.lineTo(x + 112, 31); g.moveTo(x + 75, 62); g.lineTo(x + 75, 0); g.stroke();
    }
    g.fillStyle = 'rgba(14,20,44,.9)'; g.fillRect(0, 60, W, 7); g.fillStyle = 'rgba(200,215,245,.35)'; g.fillRect(0, 60, W, 1.5);
    // glazed wall onto the tarmac apron
    var ap = g.createLinearGradient(0, 250, 0, 330); ap.addColorStop(0, 'rgba(70,86,120,.35)'); ap.addColorStop(1, 'rgba(36,44,70,.55)'); g.fillStyle = ap; g.fillRect(0, 250, W, 80);
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 1; for (var m = 0; m < W; m += 90) { g.beginPath(); g.moveTo(m, 250); g.lineTo(m, 330); g.stroke(); }
    g.strokeStyle = 'rgba(255,214,90,.5)'; g.setLineDash([22, 16]); g.lineWidth = 2; g.beginPath(); g.moveTo(0, 306); g.lineTo(W, 306); g.stroke(); g.setLineDash([]);
    [[260, '#e8eef8'], [820, accent || '#9ab'], [1380, '#e8eef8']].forEach(function (a) {
      var x = a[0], y = 292; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x + 70, y + 12, 95, 7, 0, 0, TAU); g.fill();
      g.fillStyle = a[1]; g.beginPath(); g.ellipse(x + 70, y - 2, 88, 11, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x + 62, y - 7, 70, 3.5, 0, 0, TAU); g.fill();
      g.fillStyle = a[1]; g.beginPath(); g.moveTo(x + 135, y - 4); g.lineTo(x + 162, y - 36); g.lineTo(x + 170, y - 36); g.lineTo(x + 156, y - 2); g.fill();
      g.fillStyle = 'rgba(14,20,44,.5)'; g.beginPath(); g.moveTo(x + 50, y + 2); g.lineTo(x + 90, y + 2); g.lineTo(x + 40, y + 24); g.lineTo(x + 20, y + 20); g.fill();
    });
    // gate lounges: seating banks with lit gate numbers
    for (var i = 0; i < 6; i++) {
      var gx = 120 + i * 300, gy = 372; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(gx + 60, gy + 14, 74, 7, 0, 0, TAU); g.fill();
      for (var k = 0; k < 4; k++) { g.fillStyle = '#2a3560'; g.fillRect(gx + k * 30, gy - 12, 26, 14); g.fillStyle = 'rgba(180,200,255,.4)'; g.fillRect(gx + k * 30, gy - 12, 26, 2); g.fillStyle = '#161d3c'; g.fillRect(gx + k * 30 + 2, gy + 2, 3, 8); g.fillRect(gx + k * 30 + 21, gy + 2, 3, 8); }
      g.fillStyle = '#0d1226'; g.fillRect(gx + 40, gy - 46, 40, 20); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.strokeRect(gx + 40, gy - 46, 40, 20);
      g.fillStyle = '#ffd24a'; g.font = '800 12px system-ui'; g.textAlign = 'center'; g.fillText('GATE ' + (i + 1), gx + 60, gy - 32);
    }
    // warm concourse light pools
    g.globalCompositeOperation = 'lighter';
    for (var j = 0; j < 8; j++) { var lx = 110 + j * 225, q = g.createRadialGradient(lx, 430, 4, lx, 430, 150); q.addColorStop(0, 'rgba(255,200,120,.16)'); q.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = q; g.fillRect(lx - 150, 280, 300, 300); g.fillStyle = 'rgba(255,230,170,.9)'; g.fillRect(lx - 14, 66, 28, 4); }
    g.restore();
  }
  function board(g, x, y, hub, sc, t) {   // departures board on two posts: well-known routes with the gate that serves each (illustrative)
    shadow(g, x, y + 4, 90, 14, .35); g.fillStyle = '#2a3354'; g.fillRect(x - 70, y - 40, 6, 44); g.fillRect(x + 64, y - 40, 6, 44);
    g.fillStyle = '#0d1226'; g.fillRect(x - 86, y - 132, 172, 96); g.strokeStyle = '#3a4678'; g.lineWidth = 3; g.strokeRect(x - 86, y - 132, 172, 96);
    g.fillStyle = sc.accent; g.fillRect(x - 86, y - 132, 172, 18); txt(g, 'DEPARTURES · ' + hub.iata, x, y - 119, 11, '#fff', 800);
    var hot = Math.floor(t * .6) % 6; g.textAlign = 'left';
    for (var i = 0; i < 5; i++) { var yy = y - 100 + i * 14, d = sc.dest(i); g.fillStyle = i === hot % 5 ? '#ffd24a' : '#f0b84a'; g.globalAlpha = i === hot % 5 ? 1 : .8; g.font = '700 10px ui-monospace,monospace'; g.fillText((d || '').toUpperCase().slice(0, 14), x - 78, yy + 8); g.textAlign = 'right'; g.fillText(sc.gate(i), x + 78, yy + 8); g.textAlign = 'left'; }
    g.globalAlpha = 1; txt(g, 'SAMPLE ROUTES', x, y - 40, 8, 'rgba(255,255,255,.45)'); }
  function plaque(g, x, y, hub, S) {
    shadow(g, x, y + 4, 40, 8, .35); g.fillStyle = '#5a3d22'; g.fillRect(x - 24, y - 22, 4, 26); g.fillRect(x + 20, y - 22, 4, 26);
    g.fillStyle = '#c9a24a'; g.fillRect(x - 38, y - 56, 76, 38); g.fillStyle = '#7a5a1c'; g.fillRect(x - 35, y - 53, 70, 32); txt(g, hub.iata, x, y - 36, 14, '#ffe9a8', 800); txt(g, 'PRESS E', x, y - 25, 8, 'rgba(255,255,255,.7)'); }
})();
