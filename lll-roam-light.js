/* Atmosphere layer for roamable 2.5D rooms: skylight beams, glass and water reflections, caustics, dust, railings, parallax foreground and a vignette.
   explorer-roam.js calls world() inside the camera transform (after the scene) and screen() afterwards. Presets are picked by canvas id. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRESET = { 'hl-cv': 'hall', 'zo-cv': 'aquarium', 'at-canvas': 'airport', 'isl-canvas': 'island' };
  function guess(o) { if (o.light === false) return null; if (o.light) return o.light; var id = o.canvas && o.canvas.id; if (id === 'hl-cv') { var m = document.querySelector('main[data-archive]'); return m && m.getAttribute('data-archive') === 'library' ? 'library' : 'gallery'; } return PRESET[id] || (o.canvas && o.canvas.closest && o.canvas.closest('#isl-stage') ? 'island' : 'studio'); }
  /* helpers (world coordinates) */
  function beam(c, x, y, w, h, lean, rgb, a) {
    var g = c.createLinearGradient(x, y, x + lean, y + h); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.lineTo(x + w + lean + w * .5, y + h); c.lineTo(x + lean - w * .2, y + h); c.closePath(); c.fill();
  }
  function pool(c, x, y, rx, ry, rgb, a) { var g = c.createRadialGradient(x, y, 2, x, y, rx); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.save(); c.translate(0, y); c.scale(1, ry / rx); c.translate(0, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, 7); c.fill(); c.restore(); }
  function shadow(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); var g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }
  function glass(c, x, y, w, h, t, a) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); var s = RM ? 0 : (t * 14) % 160; for (var k = -2; k < w / 160 + 2; k++) { var gx = x + k * 160 + s; var g = c.createLinearGradient(gx, y, gx + 50, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(gx, y + h); c.lineTo(gx + 26, y); c.lineTo(gx + 54, y); c.lineTo(gx + 28, y + h); c.closePath(); c.fill(); } c.restore(); }
  function caustics(c, x, y, w, h, t, rgb, a) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineWidth = 2; for (var r = 0; r < 7; r++) { c.strokeStyle = 'rgba(' + rgb + ',' + (a * (.5 + .5 * Math.sin(r + t))) + ')'; c.beginPath(); var yy = y + 14 + r * (h / 7); for (var px = 0; px <= w; px += 12) { var wy = yy + Math.sin(px * .045 + t * (RM ? 0 : 1.4) + r * 1.7) * 6 + Math.sin(px * .11 - t * (RM ? 0 : .9)) * 2.5; px ? c.lineTo(x + px, wy) : c.moveTo(x, wy); } c.stroke(); } c.restore(); }
  function dust(c, x, y, w, h, t, n, rgb) { if (RM) return; c.fillStyle = 'rgba(' + rgb + ',.55)'; for (var i = 0; i < n; i++) { var px = x + ((i * 97 + t * (6 + i % 5)) % w), py = y + ((i * 53 + Math.sin(t * .6 + i) * 14 + t * 3) % h); c.fillRect(px, py, 1.6, 1.6); } }
  function rail(c, x1, x2, y, post, col) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x1, y + 14, x2 - x1, 4); c.strokeStyle = col || '#D4AF37'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1, y + 9); c.lineTo(x2, y + 9); c.stroke(); c.fillStyle = col || '#D4AF37'; for (var x = x1; x <= x2; x += post) { c.fillRect(x - 2, y - 2, 4, 18); c.beginPath(); c.arc(x, y - 3, 3.5, 0, 7); c.fill(); } }
  function world(c, cam, t, cw, ch, o, W, H) {
    var p = o._light; if (p === undefined) p = o._light = guess(o); if (!p) return;
    c.save(); c.globalCompositeOperation = 'screen';
    if (p === 'gallery' || p === 'library') {
      var warm = p === 'library' ? '255,214,150' : '255,236,196';
      for (var x = 160; x < W; x += 300) { beam(c, x, 0, 70, H * .8, -46, warm, .26 + (RM ? 0 : .04 * Math.sin(t + x))); pool(c, x - 18, H * .62, 90, 26, warm, .18); dust(c, x - 20, 10, 120, H * .7, t, 7, warm); }
    } else if (p === 'aquarium') {
      glass(c, 0, 36, W, 204, t, .07);
      var zones = Math.round(W / 600);
      for (var z = 2; z < zones; z++) { caustics(c, z * 600 + 8, 36, 584, 204, t, z === 2 ? '190,255,250' : '120,200,255', z === 2 ? .22 : .12); beam(c, z * 600 + 120, 36, 60, 200, -30, '170,235,255', .12); beam(c, z * 600 + 400, 36, 46, 200, -24, '170,235,255', .09); }
      beam(c, 160, 0, 60, 240, 40, '255,255,220', .1); beam(c, 760, 0, 60, 240, 40, '255,240,200', .12);
      pool(c, 300, 300, 120, 22, '255,244,210', .08); pool(c, 900, 300, 120, 22, '255,230,190', .08); pool(c, 1500, 300, 120, 22, '170,230,255', .09); pool(c, 2100, 300, 120, 22, '120,170,255', .07);
    } else if (p === 'airport') {
      glass(c, 0, 0, W, 176, t, .06);
      for (var gx = 120; gx < W; gx += 360) { beam(c, gx, 0, 90, H * .85, 60, '210,235,255', .13); pool(c, gx + 70, H * .78, 110, 28, '210,235,255', .1); }
    } else if (p === 'island') {
      var drift = RM ? 0 : (t * 14) % 700;
      for (var k = -1; k < W / 700 + 1; k++) { shadow(c, k * 700 + drift, 260 + (k * 211 % 400), 220, 70, .16); }
      for (var s = 0; s < W; s += 420) { beam(c, s + 60, 0, 120, 520, 140, '255,242,200', .07); }
      dust(c, cam.x, cam.y, cw, ch, t, 14, '255,250,220');
    } else if (p === 'studio') {
      for (var sx = 140; sx < W; sx += 520) { beam(c, sx, 0, 80, H * .7, -40, '255,236,196', .09); pool(c, sx - 10, H * .66, 100, 26, '255,236,196', .1); }
    }
    c.restore();
    /* foreground parallax: rails and posts nearer the viewer than the floor */
    if (p === 'gallery' || p === 'library') { c.save(); c.globalAlpha = .9; var sh = -cam.x * .12; rail(c, cam.x - 40 + (sh % 60), cam.x + cw + 80, H - 24, 60, p === 'library' ? '#8a5a2a' : '#D4AF37'); c.restore(); }
    if (p === 'aquarium') { c.save(); rail(c, cam.x - 20, cam.x + cw + 20, 280, 80, '#c9a640'); c.restore(); }
    if (p === 'airport') { c.save(); rail(c, cam.x - 20, cam.x + cw + 20, H - 28, 70, '#9fb3c8'); c.restore(); }
  }
  function screen(c, vw, vh, t, o) {
    var p = o._light; if (!p) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    var cs = c.canvas.width / vw; c.setTransform(cs, 0, 0, cs, 0, 0);
    var g = c.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * .45, vw / 2, vh / 2, Math.max(vw, vh) * .78);
    g.addColorStop(0, 'rgba(5,8,20,0)'); g.addColorStop(1, p === 'island' ? 'rgba(5,8,20,.28)' : p === 'studio' ? 'rgba(5,8,20,.34)' : 'rgba(5,8,20,.5)');
    c.fillStyle = g; c.fillRect(0, 0, vw, vh);
    /* T14 studio rig: warm key from the upper left, cool bounce from the lower right (DESIGN.md) */
    var kg = c.createRadialGradient(vw * .12, vh * .05, 0, vw * .12, vh * .05, Math.max(vw, vh) * .7); kg.addColorStop(0, 'rgba(255,227,176,' + (p === 'aquarium' ? .06 : .1) + ')'); kg.addColorStop(1, 'rgba(255,227,176,0)'); c.fillStyle = kg; c.fillRect(0, 0, vw, vh);
    var bg = c.createRadialGradient(vw * .92, vh, 0, vw * .92, vh, Math.max(vw, vh) * .6); bg.addColorStop(0, 'rgba(58,90,154,.14)'); bg.addColorStop(1, 'rgba(58,90,154,0)'); c.fillStyle = bg; c.fillRect(0, 0, vw, vh);
    var tg = c.createLinearGradient(0, 0, 0, vh * .22); tg.addColorStop(0, 'rgba(255,240,200,' + (p === 'aquarium' ? .04 : .08) + ')'); tg.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = tg; c.fillRect(0, 0, vw, vh * .22);
  }
  window.LLLLight = { world: world, screen: screen, guess: guess, beam: beam, pool: pool, shadow: shadow, glass: glass, caustics: caustics, dust: dust, rail: rail };
})();
