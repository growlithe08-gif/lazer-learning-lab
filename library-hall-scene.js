/* Admont-style Reading Hall scene + illustrated book sprites (spines, standing covers, cover emblems) for the 2.5D library.
   Everything is drawn in code, no emoji. Books are generic bound-volume illustrations: colours and emblems are original designs
   inspired by each title, NOT scans of any real edition. The real cover photo appears in the book card once saved in the site root as library-<title>.jpg. */
(function () {
  'use strict';
  var GOLD = '#d9b24a', GOLD2 = '#8a6a1c', OUT = 'rgba(20,12,6,.7)';
  var LEATHER = ['#7a1f2a', '#1f4a34', '#1f2f5a', '#6a4524', '#4a2a58', '#1f5a5a', '#8a5a2a', '#2f2f38', '#5a1a1a', '#4a5a24'];
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000; return h; }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(v * k))); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function colorOf(title) { return LEATHER[hash(title) % LEATHER.length]; }
  function slug(t) { return String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function emblemOf(t) {
    var s = t.toLowerCase();
    if (/pride/.test(s)) return 'rose'; if (/frankenstein/.test(s)) return 'bolt'; if (/alice/.test(s)) return 'watch'; if (/sherlock|holmes/.test(s) && !/hound/.test(s)) return 'magnifier';
    if (/christmas carol/.test(s)) return 'candle'; if (/time machine/.test(s)) return 'gear'; if (/jane eyre/.test(s)) return 'window'; if (/dracula/.test(s)) return 'bat';
    if (/wizard|oz/.test(s)) return 'castle'; if (/war of the worlds/.test(s)) return 'tripod'; if (/hound/.test(s)) return 'paw'; if (/little women/.test(s)) return 'hearts';
    if (/moby/.test(s)) return 'whale'; if (/dorian/.test(s)) return 'frame'; if (/sense/.test(s)) return 'scales'; if (/mansfield/.test(s)) return 'house';
    var k = ['quill', 'rose', 'house', 'scales', 'candle', 'window'][hash(t) % 6]; return k;
  }
  function pth(c, d, f, s, lw) { var p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = lw || .8; c.lineJoin = 'round'; c.stroke(p); } }
  function el(c, x, y, rx, ry, f, s) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = .8; c.stroke(); } }
  /* emblems are drawn around (0,0) in a ~20 unit box, gold with a dark edge */
  var EM = {
    quill: function (c) { pth(c, 'M-7 9 q-2 -12 8 -18 q6 -3 9 -6 q-1 10 -6 16 q-4 5 -11 8z', GOLD, GOLD2, .8); pth(c, 'M-7 9 l-3 3 M-4 6 l9 -12', 0, GOLD2, .8); },
    rose: function (c) { for (var i = 0; i < 5; i++) { var a = i * 1.2566 - 1.57; el(c, Math.cos(a) * 5, Math.sin(a) * 5, 4.4, 4.4, GOLD, GOLD2); } el(c, 0, 0, 3.2, 3.2, '#f2d27a', GOLD2); pth(c, 'M-2 0 q2 -2 4 0 q-2 2 -4 0', 0, GOLD2, .7); },
    bolt: function (c) { pth(c, 'M3 -11 l-8 12 l5 0 l-3 10 l9 -14 l-5 0z', GOLD, GOLD2, .8); },
    watch: function (c) { el(c, 0, 1, 8, 8, '#f6e9bc', GOLD2); el(c, 0, -9, 2.2, 2.2, 0, GOLD2); pth(c, 'M0 1 v-5 M0 1 l4 2', 0, '#4a3a14', 1); for (var i = 0; i < 12; i++) { var a = i * .5236; pth(c, 'M' + Math.cos(a) * 6.4 + ' ' + (1 + Math.sin(a) * 6.4) + ' l' + Math.cos(a) * .9 + ' ' + Math.sin(a) * .9, 0, GOLD2, .6); } },
    magnifier: function (c) { el(c, -2, -2, 7, 7, 'rgba(255,240,180,.35)', GOLD); el(c, -2, -2, 5.6, 5.6, 0, GOLD2); pth(c, 'M3 3 l8 8', 0, GOLD, 2.6); pth(c, 'M3 3 l8 8', 0, GOLD2, .6); },
    candle: function (c) { pth(c, 'M-3 11 v-14 h6 v14z', '#f2e6c0', GOLD2, .8); pth(c, 'M0 -4 q-4 -4 0 -10 q4 6 0 10z', GOLD, GOLD2, .7); pth(c, 'M-6 11 h12', 0, GOLD, 1.6); },
    gear: function (c) { for (var i = 0; i < 8; i++) { var a = i * .7854; pth(c, 'M' + Math.cos(a) * 8 + ' ' + Math.sin(a) * 8 + ' L' + Math.cos(a) * 11 + ' ' + Math.sin(a) * 11, 0, GOLD, 3); } el(c, 0, 0, 8.5, 8.5, GOLD, GOLD2); el(c, 0, 0, 4.6, 4.6, '#2a1a0a', GOLD2); pth(c, 'M0 0 v-4 M0 0 l3 2', 0, GOLD, 1); },
    window: function (c) { pth(c, 'M-7 11 v-14 q7 -12 14 0 v14z', '#14203a', GOLD, 1); pth(c, 'M0 -9 v20 M-7 3 h14', 0, GOLD, .9); el(c, 3, -3, 2.2, 2.2, '#f6e9bc'); },
    bat: function (c) { pth(c, 'M0 -2 q-3 -5 -6 -4 q-4 -1 -9 4 q3 -1 5 1 q-2 2 -1 5 q3 -3 5 -1 q3 -2 6 2 q3 -4 6 -2 q2 -2 5 1 q1 -3 -1 -5 q2 -2 5 -1 q-5 -5 -9 -4 q-3 -1 -6 4z', GOLD, GOLD2, .8); el(c, 0, 0, 2.2, 3, GOLD, GOLD2); pth(c, 'M-1.4 -3 l-1 -3 M1.4 -3 l1 -3', 0, GOLD2, .8); },
    castle: function (c) { pth(c, 'M-10 11 v-14 h4 v-4 h2 v4 h4 v-9 l2 -3 l2 3 v9 h4 v-4 h2 v4 h4 v14z', GOLD, GOLD2, .8); pth(c, 'M-2 11 v-6 q2 -3 4 0 v6', 0, '#2a1a0a', 1); },
    tripod: function (c) { el(c, 0, -6, 6, 5, GOLD, GOLD2); pth(c, 'M-3 -2 l-8 14 M3 -2 l8 14 M0 -2 v14', 0, GOLD, 1.6); pth(c, 'M-8 -6 q-6 2 -6 8', 0, GOLD, 1); el(c, 2, -7, 1.4, 1.4, '#2a1a0a'); },
    paw: function (c) { el(c, 0, 4, 6, 5, GOLD, GOLD2); el(c, -7, -2, 2.6, 3.4, GOLD, GOLD2); el(c, -2.5, -7, 2.6, 3.4, GOLD, GOLD2); el(c, 2.5, -7, 2.6, 3.4, GOLD, GOLD2); el(c, 7, -2, 2.6, 3.4, GOLD, GOLD2); },
    hearts: function (c) { [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); pth(c, 'M0 4 q-5 -4 -4 -7 q2 -3 4 0 q2 -3 4 0 q1 3 -4 7z', GOLD, GOLD2, .7); c.restore(); }); },
    whale: function (c) { pth(c, 'M-11 4 q0 -10 10 -10 q10 0 12 8 l5 -5 l-1 8 l-5 -1 q-6 6 -14 4 q-6 -1 -7 -4z', GOLD, GOLD2, .8); el(c, -6, -2, 1, 1, '#2a1a0a'); pth(c, 'M-5 -8 q-1 -4 -4 -6 M-5 -8 q2 -4 5 -5', 0, GOLD, .9); },
    frame: function (c) { pth(c, 'M-8 -10 h16 v20 h-16z', '#1a1220', GOLD, 1.8); el(c, 0, -2, 4, 5, '#d8c090', GOLD2); pth(c, 'M-5 9 q5 -8 10 0', 0, GOLD2, 1); },
    scales: function (c) { pth(c, 'M0 -10 v18 M-4 9 h8 M-9 -6 h18', 0, GOLD, 1.4); pth(c, 'M-9 -6 l-4 8 h8z M9 -6 l-4 8 h8z', GOLD, GOLD2, .7); },
    house: function (c) { pth(c, 'M-10 11 v-10 l10 -9 l10 9 v10z', GOLD, GOLD2, .8); pth(c, 'M-12 2 l12 -11 l12 11', 0, GOLD2, 1); pth(c, 'M-2 11 v-6 h4 v6', 0, '#2a1a0a', 1); pth(c, 'M-7 4 h3 v3 h-3z M4 4 h3 v3 h-3z', '#2a1a0a'); }
  };
  /* spine sprite */
  function spine(c, x, y, w, h, title, glow) {
    var base = colorOf(title), g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(base, 1.3)); g.addColorStop(.35, base); g.addColorStop(1, shade(base, .6));
    c.fillStyle = g; c.fillRect(x, y, w, h); c.strokeStyle = OUT; c.lineWidth = .8; c.strokeRect(x, y, w, h);
    c.fillStyle = shade(base, .55); c.fillRect(x, y, w, 2); c.fillRect(x, y + h - 2, w, 2);
    c.fillStyle = GOLD; c.fillRect(x + .6, y + 4, w - 1.2, 1.2); c.fillRect(x + .6, y + h - 6, w - 1.2, 1.2);
    var bands = 1 + (hash(title + 'b') % 2); for (var b = 0; b < bands; b++) c.fillRect(x + .6, y + h * (.32 + b * .26), w - 1.2, 1);
    c.fillStyle = shade(base, 1.55); c.fillRect(x + 1.4, y + h * .42, w - 2.8, h * .2); c.fillStyle = GOLD; c.fillRect(x + 2.2, y + h * .5, w - 4.4, .8);
    if (glow) { c.save(); c.shadowColor = 'rgba(255,225,130,.9)'; c.shadowBlur = 8; c.strokeStyle = GOLD; c.lineWidth = 1.2; c.strokeRect(x - .5, y - .5, w + 1, h + 1); c.restore(); }
  }
  /* front cover: returns a canvas (design 70 x 100 at 3x) */
  var covers = {};
  function wrap(c, text, maxw) { var words = text.split(' '), lines = [], cur = ''; words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxw && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines.slice(0, 4); }
  function cover(title, author) {
    var k = title + '|' + author; if (covers[k]) return covers[k];
    var cv = document.createElement('canvas'); cv.width = 210; cv.height = 300; var c = cv.getContext('2d'); c.scale(3, 3);
    var base = colorOf(title), g = c.createLinearGradient(0, 0, 70, 100); g.addColorStop(0, shade(base, 1.35)); g.addColorStop(1, shade(base, .7));
    c.fillStyle = g; c.fillRect(0, 0, 70, 100);
    for (var i = 0; i < 80; i++) { var a = (i * 7919) % 70, b = (i * 104729) % 100; c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(a, b, 1.2, .8); }
    c.fillStyle = shade(base, .5); c.fillRect(0, 0, 7, 100); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(1, 0, 1.2, 100);
    c.fillStyle = GOLD; [10, 40, 62, 90].forEach(function (y) { c.fillRect(0, y, 7, 2); }); c.strokeStyle = OUT; c.lineWidth = .8; c.strokeRect(.4, .4, 69.2, 99.2);
    c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(12, 6, 52, 88); c.lineWidth = .5; c.strokeRect(14, 8, 48, 84);
    [[14, 8], [62, 8], [14, 92], [62, 92]].forEach(function (p) { el(c, p[0], p[1], 1.8, 1.8, GOLD); });
    c.font = '700 6.2px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = GOLD; var lines = wrap(c, title.toUpperCase(), 44); lines.forEach(function (l, i2) { c.fillText(l, 38, 20 + i2 * 7.4); });
    var ey = 30 + lines.length * 7.4 + 14;
    el(c, 38, ey, 15, 15, 'rgba(0,0,0,.28)', GOLD); c.save(); c.translate(38, ey); c.scale(.82, .82); (EM[emblemOf(title)] || EM.quill)(c); c.restore();
    c.font = '600 4.6px Georgia,serif'; c.fillStyle = '#f2dc9a'; var al = wrap(c, author, 44); al.forEach(function (l, i3) { c.fillText(l, 38, 86 - (al.length - 1 - i3) * 5.4); });
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(7, 0, 63, 2); return (covers[k] = cv);
  }
  function make(opt) {
    var items = opt.items, sx = opt.sx, W = opt.W, H = opt.H, seen = opt.seen;
    var tops = items.map(function (it) { var arr = []; for (var r = 0; r < 4; r++) { var row = []; for (var b = 0; b < 8; b++) { var hh = hash(it[0] + r + b); row.push({ t: it[0].slice(0, 3 + (hh % 4)) + hh, w: 8 + hh % 4, h: 24 + hh % 7, tilt: (hh % 11 === 0) }); } arr.push(row); } return arr; });
    function shadow(c, x, y, rx, ry, a) { c.save(); c.translate(x, y); c.scale(1, ry / rx); var g = c.createRadialGradient(0, 0, 1, 0, 0, rx); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore(); }
    function back(c, cam, t, vw, vh) {
      var x0 = Math.floor(cam.x - 60), x1 = Math.ceil(cam.x + vw + 60);
      var wg = c.createLinearGradient(0, 0, 0, 170); wg.addColorStop(0, '#efe6d2'); wg.addColorStop(1, '#cdbf9d'); c.fillStyle = wg; c.fillRect(x0, 0, x1 - x0, 170);
      /* fresco ceiling band, white and gold arches */
      var cg = c.createLinearGradient(0, 0, 0, 24); cg.addColorStop(0, '#f6efe0'); cg.addColorStop(1, '#d8c690'); c.fillStyle = cg; c.fillRect(x0, 0, x1 - x0, 24);
      for (var a = Math.floor((x0 - 40) / 120); a * 120 + 40 < x1; a++) { var ax = 40 + a * 120; c.fillStyle = '#e9dcb8'; c.beginPath(); c.moveTo(ax - 56, 24); c.quadraticCurveTo(ax - 50, 0, ax, -2); c.quadraticCurveTo(ax + 50, 0, ax + 56, 24); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.5; c.stroke(); c.fillStyle = 'rgba(120,150,190,.35)'; c.beginPath(); c.ellipse(ax, 10, 20, 8, 0, 0, 7); c.fill(); }
      c.fillStyle = GOLD; c.fillRect(x0, 22, x1 - x0, 3); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x0, 25, x1 - x0, 5);
      /* wall pilasters + arched windows */
      for (var p = Math.floor(x0 / 120) * 120; p < x1; p += 120) { c.fillStyle = '#efe6d0'; c.fillRect(p - 3, 25, 6, 141); c.fillStyle = GOLD; c.fillRect(p - 4, 25, 8, 3); c.fillRect(p - 4, 163, 8, 3); }
      /* gallery balcony rail */
      c.fillStyle = '#6a4a28'; c.fillRect(x0, 150, x1 - x0, 5); c.fillStyle = GOLD; c.fillRect(x0, 148, x1 - x0, 2); for (var r = Math.floor(x0 / 10) * 10; r < x1; r += 10) { c.fillStyle = '#e8d8a8'; c.fillRect(r, 155, 3, 10); }
      /* floor: marble check */
      c.fillStyle = '#d8d0bc'; c.fillRect(x0, 166, x1 - x0, H - 166); for (var fx = Math.floor(x0 / 40) * 40; fx < x1; fx += 40) for (var fy = 0; fy < 7; fy++) { if ((fx / 40 + fy) % 2) { c.fillStyle = '#9a8a6a'; c.beginPath(); c.moveTo(fx + fy * 3, 170 + fy * 36); c.lineTo(fx + 40 + fy * 3, 170 + fy * 36); c.lineTo(fx + 40 + (fy + 1) * 3, 206 + fy * 36); c.lineTo(fx + (fy + 1) * 3, 206 + fy * 36); c.fill(); } }
      var fg = c.createLinearGradient(0, 166, 0, H); fg.addColorStop(0, 'rgba(60,40,20,.35)'); fg.addColorStop(.5, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(30,20,10,.45)'); c.fillStyle = fg; c.fillRect(x0, 166, x1 - x0, H - 166);
      c.fillStyle = '#7b1022'; c.fillRect(Math.max(40, x0), 236, Math.min(W - 40, x1) - Math.max(40, x0), 26); c.fillStyle = GOLD; c.fillRect(Math.max(40, x0), 236, Math.min(W - 40, x1) - Math.max(40, x0), 2); c.fillRect(Math.max(40, x0), 260, Math.min(W - 40, x1) - Math.max(40, x0), 2);
      var i0 = Math.max(0, Math.floor((x0 - 120) / 120)), i1 = Math.min(items.length - 1, Math.ceil((x1 - 120) / 120));
      for (var i = i0; i <= i1; i++) {
        var it = items[i], x = sx(i), on = seen().indexOf(it[0]) >= 0;
        /* bookcase */
        c.fillStyle = '#3a2412'; c.beginPath(); c.moveTo(x - 50, 150); c.lineTo(x - 50, 40); c.quadraticCurveTo(x, 8, x + 50, 40); c.lineTo(x + 50, 150); c.fill(); c.strokeStyle = GOLD; c.lineWidth = 1.6; c.stroke();
        c.fillStyle = '#24160a'; c.fillRect(x - 46, 38, 92, 100);
        for (var r2 = 0; r2 < 4; r2++) {
          var by = 38 + r2 * 25, bx = x - 44; c.fillStyle = '#5a3a1c'; c.fillRect(x - 46, by + 24, 92, 3);
          tops[i][r2].forEach(function (b, q) { var h = b.h - 4; if (r2 === 1 && q === 3) { spine(c, bx - .5, by + 24 - h - 2, b.w + 1.5, h + 2, it[0], true); bx += b.w + 1.5; return; } if (b.tilt) { c.save(); c.translate(bx + b.w, by + 24); c.rotate(-.18); spine(c, -b.w, -h, b.w, h, b.t, false); c.restore(); bx += b.w + 5; return; } spine(c, bx, by + 24 - h, b.w, h, b.t, false); bx += b.w; });
        }
        var lg = c.createLinearGradient(x - 50, 38, x + 20, 140); lg.addColorStop(0, 'rgba(255,255,255,.14)'); lg.addColorStop(.4, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fillRect(x - 46, 38, 92, 100);
        /* nameplate */
        c.fillStyle = '#3a2412'; c.fillRect(x - 50, 138, 100, 12); c.fillStyle = GOLD; c.fillRect(x - 42, 140, 84, 9); c.fillStyle = '#8a6a1c'; c.fillRect(x - 42, 148, 84, 1); c.fillStyle = '#1b1208'; c.font = '700 7.4px Georgia,serif'; c.textAlign = 'center'; c.fillText(it[0].length > 21 ? it[0].slice(0, 20) + '…' : it[0], x, 147);
        /* reading table with the standing cover */
        shadow(c, x, 212, 40, 7, .35); if (window.LLL_ISO) LLL_ISO.box(c, x - 36, 190, 72, 8, 9, '#8a5a30', '#b07a44'); else { c.fillStyle = '#6a4424'; c.fillRect(x - 36, 190, 72, 8); c.fillStyle = '#8a5a30'; c.fillRect(x - 36, 188, 72, 4); } c.fillStyle = '#3a2412'; c.fillRect(x - 32, 198, 5, 14); c.fillRect(x + 27, 198, 5, 14);
        c.fillStyle = GOLD; c.fillRect(x - 14, 184, 28, 3); c.fillRect(x - 12, 150, 0, 0);
        c.save(); c.translate(x, 187); c.rotate(-.05); c.drawImage(cover(it[0], it[1]), -14, -36, 28, 40); c.strokeStyle = OUT; c.lineWidth = .8; c.strokeRect(-14, -36, 28, 40); c.restore();
        spine(c, x + 20, 177, 7, 11, it[0] + 'x', false); spine(c, x - 29, 178, 8, 10, it[0] + 'y', false);
        c.fillStyle = '#e8d8a8'; c.fillRect(x + 18, 187, 12, 2);
        if (on) { c.strokeStyle = '#45e8d6'; c.lineWidth = 2; c.strokeRect(x - 50, 36, 100, 114); }
        c.fillStyle = on ? '#0a6b60' : '#3a2d1a'; c.font = '600 10px system-ui'; c.fillText(it[1].length > 22 ? it[1].slice(0, 21) + '…' : it[1], x, 224);
      }
      /* brass lamps */
      for (var l = Math.floor((x0 - 60) / 120); l * 120 + 60 < x1; l++) { var lx = 60 + l * 120 + 120 * 0, lamp = 60 + l * 120; if (lamp < x0 - 20 || lamp > x1 + 20) continue; c.fillStyle = GOLD; c.fillRect(lamp - 1, 30, 2, 8); c.beginPath(); c.arc(lamp, 40, 4, 0, 7); c.fill(); }
    }
    return { back: back };
  }
  window.LLL_LIB_SCENE = { make: make };
  window.LLL_BOOK_ART = { cover: cover, spine: spine, emblemOf: emblemOf, emblems: Object.keys(EM), slug: slug, colorOf: colorOf };
})();
