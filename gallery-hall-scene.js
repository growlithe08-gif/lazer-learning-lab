/* Museum hall scene for the Exhibition Wing: herringbone floor, vaulted skylights, gilded frames, velvet stanchions and glass pedestals.
   Each work is shown as a bespoke stylised miniature from hall-miniatures.js (generic genre stand-ins remain only as a fallback); these are NOT copies of the real works. The real photograph appears in the exhibit card. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function hue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
  function kind(it) {
    var g = (it[3] + ' ' + it[0]).toLowerCase();
    if (/sculpt|statue|bust|relief|bronze|marble/.test(g)) return 'sculpture';
    if (/ukiyo|woodblock|print|wave|sea\b|ocean|boat/.test(g)) return 'sea';
    if (/portrait|girl|lady|mother|self-|woman|man\b/.test(g)) return 'portrait';
    if (/still life|bowl|fruit|flower|sunflower|vase/.test(g)) return 'still';
    if (/surreal|cubis|abstract|expression|modern|pop art|dada|fauv|futur|memory/.test(g)) return 'abstract';
    if (/landscape|impression|night|starry|field|haystack|lilies|garden|mountain|river/.test(g)) return 'land';
    return 'scene';
  }
  var cache = {};
  function replica(it, i) {
    if (cache[i]) return cache[i];
    var mini = window.LLL_MINI && window.LLL_MINI.canvas(i); if (mini) return (cache[i] = mini);
    var k = kind(it), h = hue(it[0] + it[1]), cv = document.createElement('canvas'); cv.width = 140; cv.height = 188; var c = cv.getContext('2d'); c.scale(2, 2);
    var w = 70, ht = 94, g = c.createLinearGradient(0, 0, 0, ht), night = /night|starry|moon/i.test(it[0]);
    g.addColorStop(0, night ? 'hsl(' + ((h + 200) % 360) + ',55%,16%)' : 'hsl(' + h + ',42%,36%)'); g.addColorStop(1, night ? 'hsl(' + ((h + 220) % 360) + ',50%,28%)' : 'hsl(' + ((h + 28) % 360) + ',46%,22%)');
    c.fillStyle = g; c.fillRect(0, 0, w, ht);
    var light = 'hsl(' + ((h + 40) % 360) + ',60%,70%)', mid = 'hsl(' + ((h + 90) % 360) + ',45%,46%)', dark = 'hsl(' + ((h + 10) % 360) + ',40%,14%)';
    if (k === 'portrait') {
      c.fillStyle = mid; c.beginPath(); c.moveTo(0, ht); c.quadraticCurveTo(w * .5, ht * .52, w, ht); c.fill();
      c.fillStyle = dark; c.beginPath(); c.ellipse(w / 2, 36, 15, 19, 0, 0, 7); c.fill();
      c.fillStyle = 'hsl(30,50%,72%)'; c.beginPath(); c.ellipse(w / 2, 38, 11, 15, 0, 0, 7); c.fill();
      c.fillStyle = light; c.globalAlpha = .35; c.beginPath(); c.arc(w * .2, ht * .78, 18, 0, 7); c.fill(); c.globalAlpha = 1;
    } else if (k === 'land') {
      c.fillStyle = night ? '#f6e27a' : light; c.beginPath(); c.arc(w * .75, 20, night ? 7 : 9, 0, 7); c.fill();
      if (night) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.2; for (var s = 0; s < 4; s++) { c.beginPath(); c.arc(18 + s * 12, 18 + (s % 2) * 8, 5 + s, 0, 5); c.stroke(); } }
      c.fillStyle = mid; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(25, 40, 45, 58); c.quadraticCurveTo(60, 48, w, 56); c.lineTo(w, ht); c.lineTo(0, ht); c.fill();
      c.fillStyle = dark; c.beginPath(); c.moveTo(0, 74); c.quadraticCurveTo(30, 62, w, 76); c.lineTo(w, ht); c.lineTo(0, ht); c.fill();
    } else if (k === 'sea') {
      c.fillStyle = 'hsl(' + ((h + 180) % 360) + ',30%,80%)'; c.fillRect(0, 0, w, 40);
      for (var r = 0; r < 5; r++) { c.fillStyle = 'hsl(' + ((h + 200) % 360) + ',55%,' + (22 + r * 9) + '%)'; c.beginPath(); c.moveTo(0, 46 + r * 10); for (var x = 0; x <= w; x += 7) c.lineTo(x, 46 + r * 10 + Math.sin(x * .25 + r) * 5); c.lineTo(w, ht); c.lineTo(0, ht); c.fill(); }
    } else if (k === 'still') {
      c.fillStyle = dark; c.fillRect(0, 62, w, 32); c.fillStyle = light; c.beginPath(); c.ellipse(w / 2, 62, 24, 8, 0, 0, 7); c.fill();
      ['#c8452d', '#e0a53a', '#6c9a3c'].forEach(function (f, q) { c.fillStyle = f; c.beginPath(); c.arc(w / 2 - 12 + q * 12, 54 - (q % 2) * 4, 8, 0, 7); c.fill(); });
    } else if (k === 'abstract') {
      c.fillStyle = light; c.beginPath(); c.arc(24, 30, 14, 0, 7); c.fill(); c.fillStyle = mid; c.fillRect(34, 40, 28, 34); c.fillStyle = dark; c.beginPath(); c.moveTo(6, 88); c.lineTo(30, 56); c.lineTo(52, 88); c.fill();
      c.strokeStyle = light; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(20, 60, 50, 0, w, 50); c.stroke();
    } else {
      c.fillStyle = dark; c.beginPath(); c.moveTo(6, ht); c.lineTo(6, 34); c.quadraticCurveTo(w / 2, -6, w - 6, 34); c.lineTo(w - 6, ht); c.fill();
      c.fillStyle = light; c.globalAlpha = .4; c.fillRect(6, 62, w - 12, 6); c.globalAlpha = 1;
      for (var f = 0; f < 5; f++) { c.fillStyle = 'hsl(' + ((h + f * 55) % 360) + ',50%,52%)'; c.beginPath(); c.arc(14 + f * 11, 54, 4, 0, 7); c.fill(); c.fillRect(11 + f * 11, 58, 6, 20); }
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, w, 3); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 0, 3, ht);
    return (cache[i] = cv);
  }
  var tiles = {};
  function floorTile() {
    if (tiles.f) return tiles.f; var cv = document.createElement('canvas'); cv.width = 96; cv.height = 96; var c = cv.getContext('2d'), cols = ['#6d4a2c', '#7d5733', '#5f3f25', '#86603a'];
    c.fillStyle = '#5f3f25'; c.fillRect(0, 0, 96, 96);
    for (var y = 0; y < 96; y += 24) for (var x = 0; x < 96; x += 24) { var d = ((x + y) / 24) % 2; c.save(); c.translate(x + 12, y + 12); c.rotate(d ? Math.PI / 4 : -Math.PI / 4); c.fillStyle = cols[(x / 24 + y / 12) % 4 | 0]; c.fillRect(-16, -5, 32, 10); c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(-16, -5, 32, 10); c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(-16, -5, 32, 3); c.restore(); }
    return (tiles.f = cv);
  }
  function make(opt) {
    var items = opt.items, sx = opt.sx, W = opt.W, H = opt.H, seen = opt.seen, kinds = items.map(kind);
    function back(c, cam, t, vw, vh) {
      var x0 = Math.floor(cam.x - 60), x1 = Math.ceil(cam.x + vw + 60);
      var wg = c.createLinearGradient(0, 0, 0, 170); wg.addColorStop(0, '#1b1626'); wg.addColorStop(1, '#2d2336'); c.fillStyle = wg; c.fillRect(x0, 0, x1 - x0, 170);
      c.fillStyle = 'rgba(212,175,55,.05)'; for (var s = Math.floor(x0 / 24) * 24; s < x1; s += 24) c.fillRect(s, 30, 10, 112);
      // vaulted ceiling with skylights (aligned with the light shafts)
      var cg = c.createLinearGradient(0, 0, 0, 32); cg.addColorStop(0, '#0d0a14'); cg.addColorStop(1, '#241b2e'); c.fillStyle = cg; c.fillRect(x0, 0, x1 - x0, 32);
      for (var a = Math.floor((x0 - 160) / 300); a * 300 + 160 < x1; a++) { var ax = 160 + a * 300;
        c.fillStyle = '#3a2d46'; c.beginPath(); c.moveTo(ax - 120, 32); c.quadraticCurveTo(ax - 112, 2, ax, 0); c.quadraticCurveTo(ax + 112, 2, ax + 120, 32); c.fill();
        c.fillStyle = 'rgba(255,244,214,.85)'; c.fillRect(ax - 8, 0, 90, 8); c.fillStyle = 'rgba(70,52,30,.9)'; c.fillRect(ax + 18, 0, 3, 8); c.fillRect(ax + 50, 0, 3, 8); }
      c.fillStyle = '#D4AF37'; c.fillRect(x0, 30, x1 - x0, 3); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x0, 33, x1 - x0, 6);
      // wainscot
      c.fillStyle = '#2a1c14'; c.fillRect(x0, 142, x1 - x0, 28); c.fillStyle = '#3a281c'; for (var p = Math.floor(x0 / 60) * 60; p < x1; p += 60) c.fillRect(p + 4, 147, 52, 18); c.fillStyle = '#D4AF37'; c.fillRect(x0, 141, x1 - x0, 2);
      // marble skirting + herringbone floor
      var mg = c.createLinearGradient(0, 170, 0, 190); mg.addColorStop(0, '#e9e4da'); mg.addColorStop(1, '#bdb6a8'); c.fillStyle = mg; c.fillRect(x0, 170, x1 - x0, 20);
      c.save(); c.beginPath(); c.rect(x0, 190, x1 - x0, H - 190); c.clip(); c.fillStyle = c.createPattern(floorTile(), 'repeat'); c.fillRect(x0, 190, x1 - x0, H - 190); c.restore();
      var fg = c.createLinearGradient(0, 190, 0, H); fg.addColorStop(0, 'rgba(0,0,0,.35)'); fg.addColorStop(.5, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = fg; c.fillRect(x0, 190, x1 - x0, H - 190);
      // carpet runner
      c.fillStyle = '#7b1022'; c.fillRect(Math.max(40, x0), 232, Math.min(W - 40, x1) - Math.max(40, x0), 28); c.fillStyle = '#D4AF37'; c.fillRect(Math.max(40, x0), 232, Math.min(W - 40, x1) - Math.max(40, x0), 2); c.fillRect(Math.max(40, x0), 258, Math.min(W - 40, x1) - Math.max(40, x0), 2);
      // exhibits
      var i0 = Math.max(0, Math.floor((x0 - 120) / 120)), i1 = Math.min(items.length - 1, Math.ceil((x1 - 120) / 120));
      for (var i = i0; i <= i1; i++) {
        var it = items[i], x = sx(i), on = seen().indexOf(it[0]) >= 0, k = kinds[i];
        // spotlight cone from the ceiling
        var cone = c.createLinearGradient(x, 32, x, 190); cone.addColorStop(0, 'rgba(255,240,200,.32)'); cone.addColorStop(1, 'rgba(255,240,200,.02)');
        c.fillStyle = cone; c.beginPath(); c.moveTo(x - 6, 32); c.lineTo(x + 6, 32); c.lineTo(x + 52, 190); c.lineTo(x - 52, 190); c.closePath(); c.fill();
        c.fillStyle = '#d9c68a'; c.fillRect(x - 8, 30, 16, 5);
        if (k === 'sculpture') {
          shadow(c, x, 197, 40, 8, .4);
          if (window.LLL_ISO) LLL_ISO.box(c, x - 32, 152, 64, 42, 10, '#d8d2c6', '#f1ece0'); else { c.fillStyle = '#d8d2c6'; c.fillRect(x - 32, 150, 64, 44); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x - 32, 150, 64, 5); }
          var mm = window.LLL_MINI && window.LLL_MINI.canvas(i);
          if (mm) c.drawImage(mm, x - 28, 56, 56, 94); else {
          c.fillStyle = '#0f1a24'; c.globalAlpha = .55; c.fillRect(x - 28, 56, 56, 94); c.globalAlpha = 1;
          c.fillStyle = '#8a6a3c'; c.beginPath(); c.arc(x - 4, 82, 9, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 20, 138); c.quadraticCurveTo(x - 24, 98, x - 4, 96); c.quadraticCurveTo(x + 18, 98, x + 16, 138); c.fill(); c.fillStyle = '#b08a52'; c.fillRect(x - 12, 100, 6, 30); }
          c.strokeStyle = 'rgba(190,230,255,.8)'; c.lineWidth = 2; c.strokeRect(x - 28, 56, 56, 94);
          var gl = c.createLinearGradient(x - 28, 56, x + 10, 150); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(x - 28, 56, 56, 94);
          c.fillStyle = '#D4AF37'; c.fillRect(x - 32, 148, 64, 3);
        } else {
          shadow(c, x + 4, 146, 44, 6, .35);
          if (window.LLL_ISO) LLL_ISO.box(c, x - 40, 40, 80, 100, 7, '#D4AF37', '#f0d878'); else { c.fillStyle = '#D4AF37'; c.fillRect(x - 40, 36, 80, 104); } c.fillStyle = '#8a6c1c'; c.fillRect(x - 38, 42, 76, 96);
          c.drawImage(replica(it, i), x - 35, 41, 70, 94);
          var rg = c.createLinearGradient(x - 35, 41, x + 20, 135); rg.addColorStop(0, 'rgba(255,255,255,.14)'); rg.addColorStop(.35, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(x - 35, 41, 70, 94);
        }
        if (on) { c.strokeStyle = '#45e8d6'; c.lineWidth = 2; c.strokeRect(x - 42, 34, 84, 108); }
        c.fillStyle = '#c9a640'; c.fillRect(x - 28, 160, 56, 14); c.fillStyle = '#1b1208'; c.font = '700 8px system-ui,sans-serif'; c.textAlign = 'center'; var nm = it[0].length > 15 ? it[0].slice(0, 14) + '…' : it[0]; c.fillText(nm, x, 170);
        c.fillStyle = on ? '#0a6b60' : '#3a2d1a'; c.font = '600 11px system-ui'; c.fillText(it[1].length > 20 ? it[1].slice(0, 19) + '…' : it[1], x, 184);
      }
      // velvet stanchions with rope
      var p0 = Math.max(0, Math.floor((x0 - 60) / 120)), p1 = Math.min(items.length, Math.ceil((x1 - 60) / 120));
      for (var q = p0; q <= p1; q++) {
        var px = sx(q) - 60, sag = 7, nx = px + 120;
        if (q < items.length) { c.strokeStyle = '#8f1428'; c.lineWidth = 3; c.beginPath(); c.moveTo(px, 203); c.quadraticCurveTo(px + 60, 203 + sag * 2, nx, 203); c.stroke(); }
        shadow(c, px + 3, 218, 9, 3, .35); c.fillStyle = '#D4AF37'; c.fillRect(px - 2, 200, 4, 18); c.beginPath(); c.arc(px, 199, 4, 0, 7); c.fill(); c.fillRect(px - 6, 217, 12, 3);
      }
    }
    function shadow(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); var g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }
    return { back: back, kinds: kinds };
  }
  window.LLL_HALL_SCENE = { make: make, kind: kind, replica: replica };
})();
