/* T8cj: shared layered, shaded interior helpers (wood-panelled walls, tiled floor, pendant lamps with light cones, round tables and stools with side faces and cast shadows)
   so the Michelin Walk and Chef's Tasting Counter match the Floating Island / Changi Jewel finish. Uses LLL_ISO.shade and LLL_ISO.shadow from lll-iso.js. */
(function () {
  'use strict';
  var I = window.LLL_ISO || { shade: function (h) { return h; }, shadow: function () {} };
  function lin(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function wall(c, x, y, w, h, col) {
    c.fillStyle = lin(c, 0, y, 0, y + h, [[0, I.shade(col, .1)], [1, I.shade(col, -.45)]]); c.fillRect(x, y, w, h);
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 1; for (var px = x + 28; px < x + w; px += 28) { c.beginPath(); c.moveTo(px, y); c.lineTo(px, y + h); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.06)'; for (var qx = x + 29; qx < x + w; qx += 28) { c.beginPath(); c.moveTo(qx, y); c.lineTo(qx, y + h); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x, y + h - 6, w, 2); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + h - 4, w, 4);
  }
  function floor(c, x, y, w, h, a, b) {
    c.fillStyle = lin(c, 0, y, 0, y + h, [[0, I.shade(a, -.3)], [1, I.shade(a, -.05)]]); c.fillRect(x, y, w, h);
    var rows = 5; for (var r = 0; r < rows; r++) { var ry = y + (r / rows) * h, rh = h / rows, k = 18 + r * 9;
      for (var cx = x - (r % 2) * k / 2; cx < x + w; cx += k) { c.fillStyle = ((Math.floor(cx / k) + r) % 2) ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.08)'; c.fillRect(cx, ry, k, rh); } }
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; for (var r2 = 1; r2 < rows; r2++) { c.beginPath(); c.moveTo(x, y + (r2 / rows) * h); c.lineTo(x + w, y + (r2 / rows) * h); c.stroke(); }
  }
  function pendant(c, x, y, len, glow) {
    var g = c.createRadialGradient(x, y + len + 8, 2, x, y + len + 8, 78); g.addColorStop(0, 'rgba(255,214,120,' + (glow == null ? .38 : glow) + ')'); g.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - 10, y + len); c.lineTo(x - 70, y + len + 108); c.lineTo(x + 70, y + len + 108); c.lineTo(x + 10, y + len); c.closePath(); c.fill();
    c.strokeStyle = '#0c0708'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + len); c.stroke();
    c.fillStyle = '#6b4a14'; c.beginPath(); c.moveTo(x - 14, y + len + 12); c.quadraticCurveTo(x - 12, y + len, x, y + len - 2); c.quadraticCurveTo(x + 12, y + len, x + 14, y + len + 12); c.closePath(); c.fill();
    c.fillStyle = '#D4AF37'; c.beginPath(); c.moveTo(x - 13, y + len + 11); c.quadraticCurveTo(x - 10, y + len + 1, x - 1, y + len - 1); c.lineTo(x - 2, y + len + 11); c.closePath(); c.fill();
    c.fillStyle = '#fff2c4'; c.beginPath(); c.ellipse(x, y + len + 12, 9, 3, 0, 0, 7); c.fill();
  }
  function counter(c, x, y, w, h) { /* long counter: lit top, front face with panels */
    I.shadow(c, x + w / 2, y + h + 8, w / 2, 9, .45);
    c.fillStyle = lin(c, 0, y, 0, y + h, [[0, '#4a3220'], [1, '#2a1a10']]); c.fillRect(x, y + 10, w, h - 10);
    c.fillStyle = 'rgba(0,0,0,.28)'; for (var px = x + 12; px < x + w - 10; px += 56) c.fillRect(px, y + 16, 44, h - 24);
    c.fillStyle = 'rgba(255,255,255,.06)'; for (var qx = x + 12; qx < x + w - 10; qx += 56) c.fillRect(qx, y + 16, 44, 2);
    c.fillStyle = '#9a6a3c'; c.fillRect(x - 3, y, w + 6, 10); c.fillStyle = '#c99358'; c.fillRect(x - 3, y, w + 6, 3); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(x - 3, y + 8, w + 6, 2);
  }
  function stool(c, x, y, col) {
    I.shadow(c, x + 4, y + 26, 20, 6, .5);
    c.fillStyle = '#1b1114'; c.fillRect(x - 2, y + 4, 4, 22); c.fillStyle = '#d9d2c0'; c.beginPath(); c.ellipse(x, y + 26, 13, 4, 0, 0, 7); c.fill();
    c.fillStyle = I.shade(col, -.45); c.beginPath(); c.ellipse(x, y + 7, 18, 7, 0, 0, 7); c.fill(); c.fillRect(x - 18, y + 1, 36, 6); c.beginPath(); c.ellipse(x, y + 1, 18, 7, 0, 0, 7); c.fillStyle = col; c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(x - 5, y - 1, 9, 3, 0, 0, 7); c.fill();
  }
  function plate(c, x, y, lit) {
    I.shadow(c, x + 3, y + 4, 16, 4, .45);
    c.fillStyle = '#b9c4cc'; c.beginPath(); c.ellipse(x, y + 2, 15, 5.2, 0, 0, 7); c.fill();
    c.fillStyle = lit ? '#f3d27a' : '#f4f8fa'; c.beginPath(); c.ellipse(x, y, 15, 5.2, 0, 0, 7); c.fill();
    c.fillStyle = '#e1e9ee'; c.beginPath(); c.ellipse(x, y, 9.5, 3.2, 0, 0, 7); c.fill();
    c.fillStyle = '#8a1c2b'; c.beginPath(); c.arc(x - 2, y - 1, 2.2, 0, 7); c.fill(); c.fillStyle = '#3f8f4f'; c.fillRect(x + 1, y - 2, 4, 1.4);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(x - 6, y - 1.5, 3, .9, 0, 0, 7); c.fill();
  }
  function table(c, x, y, on) { /* round bistro table with lit top, side face, pedestal, base and two plates */
    I.shadow(c, x + 5, y + 22, 26, 7, .5);
    c.fillStyle = '#1b1114'; c.beginPath(); c.ellipse(x, y + 20, 14, 4, 0, 0, 7); c.fill();
    c.fillStyle = lin(c, x - 3, y, x + 3, y, [[0, '#6b4a2c'], [1, '#2c1d12']]); c.fillRect(x - 3, y + 4, 6, 16);
    var top = on ? '#D4AF37' : '#f2e6c4'; c.fillStyle = I.shade(top, -.4); c.beginPath(); c.ellipse(x, y + 5, 23, 8.5, 0, 0, 7); c.fill(); c.fillRect(x - 23, y, 46, 5);
    c.fillStyle = I.shade(top, -.4); c.beginPath(); c.ellipse(x, y + 5, 23, 8.5, 0, 0, Math.PI); c.fill();
    c.fillStyle = top; c.beginPath(); c.ellipse(x, y, 23, 8.5, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y, 17, 6, 0, 0, 7); c.stroke();
    plate(c, x - 8, y - 1, on); plate(c, x + 9, y, on);
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - 12, y - 4, 6, 1.6, -.2, 0, 7); c.fill();
  }
  window.LLL_ROOM = { wall: wall, floor: floor, pendant: pendant, counter: counter, stool: stool, plate: plate, table: table, lin: lin };
})();
