/* Explorer Game Mode core: one saved state (localStorage), the avatar, passport chops and trophies.
   Everything stays on this device. Key: lll_explorer_v1. */
(function () {
  'use strict';
  var KEY = 'lll_explorer_v1';
  var DEFAULT = { avatar: { skin: 2, hair: 'short', hairColor: 1, hat: 'none', outfit: 'jacket', color: 0, badge: 'compass' }, trophies: {}, chops: {}, quests: {}, rooms: {} };
  var mem = null;
  function load() {
    if (mem) return mem;
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    mem = JSON.parse(JSON.stringify(DEFAULT));
    if (s && typeof s === 'object') ['avatar', 'trophies', 'chops', 'quests', 'rooms'].forEach(function (k) { if (s[k] && typeof s[k] === 'object') Object.assign(mem[k], s[k]); });
    return mem;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage off: state lives for this page only */ } document.dispatchEvent(new CustomEvent('lllx:change')); }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- avatar ---------- */
  var SKINS = ['#fbd9bd', '#f1c19b', '#d99b6c', '#b97a50', '#8d5a3a', '#5e3a24'];
  var HAIRC = ['#2a1b12', '#5b3a22', '#a8672d', '#e0b85c', '#d9d9e0', '#ff4fa0', '#45e8d6', '#7a5cff'];
  var COLORS = [['#45e8d6', '#0f6b66'], ['#ff4fa0', '#8a1f57'], ['#D4AF37', '#7a6317'], ['#7a5cff', '#3b2a99'], ['#6fd16f', '#256b25'], ['#ff8a4a', '#8a3d12'], ['#4a9eff', '#1f4f99'], ['#e8ecf7', '#7b86a6']];
  var OPTIONS = {
    hair: [['short', 'Short'], ['long', 'Long'], ['bun', 'Bun'], ['curly', 'Curly'], ['none', 'None']],
    hat: [['none', 'No hat'], ['cap', 'Cap'], ['explorer', 'Explorer hat'], ['beanie', 'Beanie'], ['beret', 'Beret']],
    outfit: [['jacket', 'Field jacket'], ['tee', 'T-shirt'], ['labcoat', 'Lab coat'], ['hoodie', 'Hoodie']],
    badge: [['none', 'None'], ['compass', 'Compass badge'], ['star', 'Gold star'], ['goggles', 'Goggles'], ['scarf', 'Scarf'], ['backpack', 'Backpack']]
  };
  function getAvatar() { return Object.assign({}, DEFAULT.avatar, load().avatar); }
  function setAvatar(p) { load(); Object.assign(mem.avatar, p); save(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  /* Draws the explorer with feet at (x, y). s = scale (1 = about 46px tall). step = walking phase, dir = -1 left / 1 right. */
  /* T9c: shaded like a vinyl toy. Every part gets a gradient lit from the upper left (whichever way the explorer faces), soft contact shadows, eye highlights and a hair sheen. Same silhouette, same API. */
  function mix(hx, t) { var n = parseInt(hx.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, m = t > 0 ? 255 : 0, a = Math.abs(t); return 'rgb(' + Math.round(r + (m - r) * a) + ',' + Math.round(g + (m - g) * a) + ',' + Math.round(b + (m - b) * a) + ')'; }
  var DIR = 1;
  function lin(c, col, x0, y0, x1, y1, L) { if (DIR < 0 && x0 !== x1) { var t = x0; x0 = x1; x1 = t; } var g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, mix(col, .32 * L)); g.addColorStop(.45, col); g.addColorStop(1, mix(col, -.38)); return g; }
  function rad(c, col, cx, cy, r, lx) { var g = c.createRadialGradient(cx + lx * r * .38, cy - r * .42, r * .08, cx, cy, r * 1.08); g.addColorStop(0, mix(col, .38)); g.addColorStop(.55, col); g.addColorStop(1, mix(col, -.35)); return g; }
  var LIFE_RMv = null; function LIFE_RM() { if (LIFE_RMv === null) LIFE_RMv = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); return LIFE_RMv; }
  /* ---------- T23: the avatar as Blender clay (qa/blender/t23/avatar.py) ----------
     One sheet per outfit, hair style, hat and badge (3 frames: idle, step A, step B). Row 0 is the clay render with the
     changeable colours in white, row 1 says which pixels take the skin/hair (red), outfit (green) or outfit-dark (blue)
     colour, so every avatar choice still works. Built once per look and frame, then drawn like any sprite. Until the
     sheets load (or where canvas pixels cannot be read), the vector figure below is drawn instead. */
  var AVS = { fw: 208, fh: 354, top: 43, foot: 351, cx: 92.5 }, AVIMG = {}, AVBAD = false, AVC = {}, AVN = 0, AVK = 52.5 / (351 - 43);
  function avImg(n) { var im = AVIMG[n]; if (im) return im; im = AVIMG[n] = new Image(); im.onload = function () { if (avAll()) document.dispatchEvent(new CustomEvent('lllx:sprites')); }; im.onerror = function () { AVBAD = true; }; im.src = 'assets/t23/avatar/' + n + '.webp'; return im; }
  function avAll() { for (var k in AVIMG) if (!AVIMG[k].complete || !AVIMG[k].naturalWidth) return false; return true; }
  function avLayers(av) { var L = ['body-' + (OPTIONS.outfit.some(function (o) { return o[0] === av.outfit; }) ? av.outfit : 'jacket')];
    if (av.hair && av.hair !== 'none') L.push('hair-' + av.hair); if (av.hat && av.hat !== 'none') L.push('hat-' + av.hat); if (av.badge && av.badge !== 'none') L.push('badge-' + av.badge); return L; }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function avFrame(av, f) {
    if (AVBAD) return null; var L = avLayers(av), key = L.join('+') + '|' + av.skin + '|' + av.hairColor + '|' + av.color + '|' + f, hit = AVC[key];
    if (hit !== undefined) return hit;
    for (var i = 0; i < L.length; i++) { var im = avImg(L[i]); if (!im.complete || !im.naturalWidth) return null; }
    var W = AVS.fw, H = AVS.fh, out = document.createElement('canvas'); out.width = W; out.height = H; var oc = out.getContext('2d');
    var sk = rgb(SKINS[av.skin % SKINS.length]), hc = rgb(HAIRC[av.hairColor % HAIRC.length]), pal = COLORS[av.color % COLORS.length], mn = rgb(pal[0]), dk = rgb(pal[1]);
    var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H * 2; var tc = tmp.getContext('2d');
    try {
      L.forEach(function (n) {
        tc.clearRect(0, 0, W, H * 2); tc.drawImage(AVIMG[n], f * W, 0, W, H * 2, 0, 0, W, H * 2);
        var d = tc.getImageData(0, 0, W, H * 2), p = d.data, N = W * H * 4, red = n.indexOf('hair-') === 0 ? hc : sk;
        for (var j = 0; j < N; j += 4) { if (!p[j + 3]) continue; var col = p[N + j] > 127 ? red : p[N + j + 1] > 127 ? mn : p[N + j + 2] > 127 ? dk : null;
          if (col) { p[j] = Math.min(255, p[j] * col[0] / 222); p[j + 1] = Math.min(255, p[j + 1] * col[1] / 222); p[j + 2] = Math.min(255, p[j + 2] * col[2] / 222); } }
        tc.putImageData(d, 0, 0); oc.drawImage(tmp, 0, 0, W, H, 0, 0, W, H);
      });
    } catch (e) { AVBAD = true; return null; }
    if (++AVN > 120) { AVC = {}; AVN = 1; }
    return (AVC[key] = out);
  }
  function avSprite(c, av, step, bob) {
    var f = !step ? 0 : (Math.sin(step) > .35 ? 1 : Math.sin(step) < -.35 ? 2 : 0), im = avFrame(av, f); if (!im) return false;
    var k = AVK; c.drawImage(im, -AVS.cx * k, -AVS.foot * k - bob, AVS.fw * k, AVS.fh * k); return true;
  }
  function drawAvatar(c, x, y, s, av, step, dir, look) {
    av = Object.assign({}, DEFAULT.avatar, av || {}); step = step || 0; dir = dir || 1; s = s || 1;
    var skin = SKINS[av.skin % SKINS.length], hc = HAIRC[av.hairColor % HAIRC.length], pal = COLORS[av.color % COLORS.length];
    var bob = Math.abs(Math.sin(step)) * 2.2 * s, swing = Math.sin(step) * 5 * s, lx = -dir, L = 1; DIR = dir;
    /* T19 Illusion of Life: squash and stretch on each step, slow idle breathing, a contact shadow that shrinks as the body lifts */
    var RMo = LIFE_RM(), lift = step ? Math.abs(Math.sin(step)) : 0, br = RMo || step ? 0 : Math.sin(Date.now() / 820 + x * .013), sy = RMo ? 1 : (step ? 1 + (Math.abs(Math.cos(step)) * .05 - .025) : 1 + br * .016), sx = 1 / Math.sqrt(sy);
    c.save(); c.translate(x, y);
    var shw = 14 * (1 - .22 * lift);
    var sh = c.createRadialGradient(0, 1, 1, 0, 1, shw); sh.addColorStop(0, 'rgba(0,0,0,' + (.42 - .12 * lift).toFixed(2) + ')'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    c.save(); c.scale(s, s); c.fillStyle = sh; c.beginPath(); c.ellipse(0, 1, shw, 4.8 * (1 - .15 * lift), 0, 0, 7); c.fill(); c.restore();
    c.scale(dir * s * sx, s * sy);
    if (avSprite(c, av, step, Math.abs(Math.sin(step)) * 2.2)) { c.restore(); return; }  /* T23: Blender clay figure */
    if (av.badge === 'backpack') { c.fillStyle = lin(c, pal[1], -17, 0, -7, 0, L); rr(c, -17, -34 - bob / s, 10, 18, 4); c.fill(); }
    var trouser = '#2c3a58';
    c.fillStyle = lin(c, trouser, -7 + swing / s, 0, -1 + swing / s, 0, L); rr(c, -7 + swing / s, -14, 6, 14, 3); c.fill();
    c.fillStyle = lin(c, trouser, 1 - swing / s, 0, 7 - swing / s, 0, L); rr(c, 1 - swing / s, -14, 6, 14, 3); c.fill();
    c.fillStyle = '#10151f'; rr(c, -8 + swing / s, -3, 8, 4, 2); c.fill(); rr(c, 0 - swing / s, -3, 8, 4, 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, -7 + swing / s, -3, 4, 1.4, .7); c.fill(); rr(c, 1 - swing / s, -3, 4, 1.4, .7); c.fill();
    var by = -bob / s, top = av.outfit === 'labcoat' ? '#f2f5fb' : pal[0];
    c.fillStyle = lin(c, top, -11, -35 + by, 11, -11 + by, L); rr(c, -11, -35 + by, 22, 24, 7); c.fill();
    c.strokeStyle = mix(pal[1], -.1); c.lineWidth = 1.3; c.stroke();
    c.fillStyle = "rgba(255,255,255,.18)"; rr(c, DIR < 0 ? 2 : -9, -33 + by, 7, 18, 4); c.fill();
    if (av.outfit === 'jacket') { c.strokeStyle = pal[1]; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, -35 + by); c.lineTo(0, -11 + by); c.stroke(); c.fillStyle = lin(c, pal[1], 0, -18 + by, 0, -15 + by, L); c.fillRect(-11, -18 + by, 22, 3); c.fillStyle = mix(pal[1], .3); c.beginPath(); c.arc(-3, -27 + by, .9, 0, 7); c.arc(-3, -22 + by, .9, 0, 7); c.fill(); }
    if (av.outfit === 'labcoat') { c.fillStyle = lin(c, pal[0], -4, 0, 4, 0, L); rr(c, -4, -33 + by, 8, 20, 3); c.fill(); c.strokeStyle = '#c9d0dc'; c.lineWidth = .8; c.beginPath(); c.moveTo(-5, -33 + by); c.lineTo(-8, -26 + by); c.moveTo(5, -33 + by); c.lineTo(8, -26 + by); c.stroke(); }
    if (av.outfit === 'hoodie') { c.fillStyle = rad(c, pal[1], 0, -35 + by, 8, lx); c.beginPath(); c.arc(0, -35 + by, 8, 0, Math.PI); c.fill(); c.fillStyle = mix(pal[1], -.15); c.fillRect(-5, -22 + by, 10, 5); c.strokeStyle = '#f2f5fb'; c.lineWidth = .8; c.beginPath(); c.moveTo(-2, -31 + by); c.lineTo(-2.4, -26 + by); c.moveTo(2, -31 + by); c.lineTo(2.4, -26 + by); c.stroke(); }
    if (av.outfit === 'tee') { c.fillStyle = mix(top, -.2); c.beginPath(); c.ellipse(0, -34.5 + by, 4.5, 2, 0, 0, Math.PI); c.fill(); }
    var sleeve = av.outfit === 'tee' ? skin : top;
    c.fillStyle = lin(c, sleeve, -14 - swing / 3, 0, -9 - swing / 3, 0, L); rr(c, -14 - swing / 3, -33 + by, 5, 14, 3); c.fill();
    c.fillStyle = lin(c, sleeve, 9 + swing / 3, 0, 14 + swing / 3, 0, L); rr(c, 9 + swing / 3, -33 + by, 5, 14, 3); c.fill();
    c.fillStyle = rad(c, skin, -11.5 - swing / 3, -19.5 + by, 2.8, lx); c.beginPath(); c.arc(-11.5 - swing / 3, -19.5 + by, 2.6, 0, 7); c.fill();
    c.fillStyle = rad(c, skin, 11.5 + swing / 3, -19.5 + by, 2.8, lx); c.beginPath(); c.arc(11.5 + swing / 3, -19.5 + by, 2.6, 0, 7); c.fill();
    if (av.badge === 'scarf') { c.fillStyle = lin(c, '#ff4fa0', 0, -39 + by, 0, -34 + by, L); rr(c, -9, -39 + by, 18, 5, 2.5); c.fill(); c.fillStyle = '#d93a86'; c.fillRect(2, -36 + by, 4, 11); }
    if (av.badge === 'compass') { c.fillStyle = rad(c, '#D4AF37', 5, -28 + by, 3.4, lx); c.beginPath(); c.arc(5, -28 + by, 3.4, 0, 7); c.fill(); c.strokeStyle = '#0B1021'; c.lineWidth = 1; c.beginPath(); c.moveTo(5, -30.5 + by); c.lineTo(5, -25.5 + by); c.stroke(); }
    if (av.badge === 'star') { c.fillStyle = rad(c, '#D4AF37', 5, -27 + by, 4, lx); c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 1.8 : 4, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(5 + r * Math.cos(a), -27 + by + r * Math.sin(a)); } c.closePath(); c.fill(); }
    var hy = -47 + by;
    if (av.hair === 'long') { c.fillStyle = lin(c, hc, -11.5, hy, 11.5, hy + 20, L); rr(c, -11.5, hy - 2, 23, 26, 9); c.fill(); }
    if (av.hair === 'bun') { c.fillStyle = rad(c, hc, 0, hy - 11, 5, lx); c.beginPath(); c.arc(0, hy - 11, 5, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, hy + 15, 7, 2.4, 0, 0, 7); c.fill();
    c.fillStyle = rad(c, skin, 0, hy + 5, 10.5, lx); c.beginPath(); c.arc(0, hy + 5, 10.5, 0, 7); c.fill();
    c.fillStyle = mix(skin, -.12); c.beginPath(); c.ellipse(-9.6, hy + 6, 2, 2.8, 0, 0, 7); c.fill();
    if (av.hair !== 'none') {
      c.fillStyle = rad(c, hc, 0, hy + 1, 11, lx); c.beginPath(); c.arc(0, hy + 3, 10.8, Math.PI, 0); c.fill();
      if (av.hair === 'curly') { for (var k = -2; k <= 2; k++) { c.fillStyle = rad(c, hc, k * 4.4, hy - 4 + Math.abs(k), 4, lx); c.beginPath(); c.arc(k * 4.4, hy - 4 + Math.abs(k), 4, 0, 7); c.fill(); } }
      if (av.hair === 'short' || av.hair === 'bun') { c.fillStyle = hc; c.fillRect(-10.8, hy + 3, 21.6, 3); }
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, hy + 3, 8, Math.PI * 1.12, Math.PI * 1.42); c.stroke();
    }
    c.fillStyle = 'rgba(255,120,120,.28)'; c.beginPath(); c.ellipse(6.6, hy + 9.4, 2.2, 1.3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-5.4, hy + 9.4, 2, 1.2, 0, 0, 7); c.fill();
    c.fillStyle = '#10151f'; c.beginPath(); c.ellipse(4, hy + 6, 1.55, 1.9, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-2.5, hy + 6, 1.55, 1.9, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(4.5, hy + 5.3, .6, 0, 7); c.fill(); c.beginPath(); c.arc(-2, hy + 5.3, .6, 0, 7); c.fill();
    c.fillStyle = mix(skin, -.18); c.beginPath(); c.ellipse(1.6, hy + 8, 1, .7, 0, 0, 7); c.fill();
    c.strokeStyle = '#3a1f1a'; c.lineWidth = 1.1; c.beginPath(); c.arc(1, hy + 9.5, 2.6, 0.25, Math.PI - 0.25); c.stroke();
    if (av.badge === 'goggles') { c.strokeStyle = '#10151f'; c.lineWidth = 1.2; [[-3, hy - 3], [4, hy - 3]].forEach(function (q) { c.fillStyle = rad(c, '#45e8d6', q[0], q[1], 3.6, lx); c.beginPath(); c.arc(q[0], q[1], 3.6, 0, 7); c.fill(); c.stroke(); }); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-4.2, hy - 4.2, .9, 0, 7); c.arc(2.8, hy - 4.2, .9, 0, 7); c.fill(); }
    if (av.hat === 'cap') { c.fillStyle = rad(c, pal[0], 0, hy + 1, 11, lx); c.beginPath(); c.arc(0, hy + 2, 11, Math.PI, 0); c.fill(); c.fillStyle = lin(c, pal[1], 0, hy + 1, 0, hy + 4.5, L); rr(c, 0, hy + 1, 15, 3.5, 1.6); c.fill(); c.fillStyle = mix(pal[0], .4); c.beginPath(); c.arc(0, hy - 9, 1.2, 0, 7); c.fill(); }
    if (av.hat === 'explorer') { c.fillStyle = lin(c, '#c9a56a', 0, hy - 3, 0, hy + 5, L); c.beginPath(); c.ellipse(0, hy + 1, 17, 4.5, 0, 0, 7); c.fill(); c.fillStyle = rad(c, '#c9a56a', 0, hy - 2, 9.5, lx); c.beginPath(); c.arc(0, hy, 9.5, Math.PI, 0); c.fill(); c.fillStyle = pal[1]; c.fillRect(-9.5, hy - 2, 19, 2.6); }
    if (av.hat === 'beanie') { c.fillStyle = rad(c, pal[0], 0, hy, 11, lx); c.beginPath(); c.arc(0, hy + 2, 11, Math.PI, 0); c.fill(); c.fillStyle = lin(c, pal[1], 0, hy, 0, hy + 4, L); c.fillRect(-11, hy, 22, 4); c.fillStyle = rad(c, '#ffffff', 0, hy - 9, 2.6, lx); c.beginPath(); c.arc(0, hy - 9, 2.6, 0, 7); c.fill(); }
    if (av.hat === 'beret') { c.fillStyle = rad(c, pal[1], -1, hy - 3, 12.5, lx); c.beginPath(); c.ellipse(-1, hy - 3, 12.5, 5.5, -0.15, 0, 7); c.fill(); c.fillStyle = pal[0]; c.fillRect(-1, hy - 10, 2, 3); }
    c.restore();
  }

  /* ---------- trophies ---------- */
  function addTrophy(t) { load(); if (mem.trophies[t.id]) return false; mem.trophies[t.id] = Object.assign({ ts: new Date().toISOString().slice(0, 10) }, t); save(); return true; }
  function hasTrophy(id) { return !!load().trophies[id]; }
  function trophies() { var t = load().trophies; return Object.keys(t).map(function (k) { return t[k]; }); }

  /* ---------- passport chops: a unique SVG per country ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var EMBLEMS = {
    orchid: '<g fill="currentColor"><ellipse cx="0" cy="-13" rx="6" ry="11"/><ellipse cx="-12" cy="-4" rx="6" ry="10" transform="rotate(-65 -12 -4)"/><ellipse cx="12" cy="-4" rx="6" ry="10" transform="rotate(65 12 -4)"/><ellipse cx="-7" cy="9" rx="5" ry="9" transform="rotate(-25 -7 9)"/><ellipse cx="7" cy="9" rx="5" ry="9" transform="rotate(25 7 9)"/></g><circle r="3" fill="#fff"/>',
    torii: '<g fill="currentColor"><path d="M-22-14Q0-8 22-14L22-9Q0-3-22-9Z"/><rect x="-16" y="-6" width="32" height="4"/><rect x="-12" y="-9" width="4" height="26"/><rect x="8" y="-9" width="4" height="26"/></g>',
    tower: '<g fill="currentColor"><path d="M0-24L5 -2 11 18H5L3 9H-3L-5 18H-11L-5-2Z"/><rect x="-7" y="-2" width="14" height="2.6"/></g>',
    pyramid: '<g fill="currentColor"><path d="M-22 16L-4-18 14 16Z"/><path d="M6 16L18-4 28 16Z" opacity=".7"/></g>',
    star: '<path fill="currentColor" d="M0-22L6-7 22-7 9 3 14 19 0 9-14 19-9 3-22-7-6-7Z"/>',
    wave: '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M-22-6Q-14-16-6-6T10-6 22-6"/><path d="M-22 6Q-14-4-6 6T10 6 22 6"/><path d="M-22 18Q-14 8-6 18T10 18 22 18"/></g>',
    mountain: '<g fill="currentColor"><path d="M-24 16L-8-14 2 2 10-8 24 16Z"/></g><circle cx="12" cy="-16" r="4" fill="currentColor"/>',
    sun: '<g fill="currentColor"><circle r="9"/></g><g stroke="currentColor" stroke-width="3" stroke-linecap="round">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { return '<line x1="0" y1="-14" x2="0" y2="-21" transform="rotate(' + a + ')"/>'; }).join('') + '</g>',
    palm: '<g fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M0 18Q2 2 0-8"/><path d="M0-8Q-12-18-22-8"/><path d="M0-8Q12-18 22-8"/><path d="M0-8Q-8-22-14-20"/><path d="M0-8Q8-22 14-20"/></g>',
    leaf: '<path fill="currentColor" d="M-18 14Q-22-18 18-18 22 16-18 14Z"/><path d="M-18 14L10-10" stroke="#fff" stroke-width="2" fill="none"/>',
    anchor: '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><circle cy="-16" r="4"/><path d="M0-12V16M-8-4H8M-18 6Q-14 18 0 18T18 6"/></g>',
    crescent: '<path fill="currentColor" d="M8-20A20 20 0 1 0 8 20 15 15 0 1 1 8-20Z"/>'
  };
  var EMB_ORDER = ['star', 'wave', 'mountain', 'sun', 'palm', 'leaf', 'anchor', 'crescent', 'tower', 'pyramid'];
  /* curated emblems where the motif is well known and neutral; every other country gets a generic motif from its code */
  var EMB_FOR = { sg: 'orchid', jp: 'torii', fr: 'tower', eg: 'pyramid', is: 'mountain', ch: 'mountain', np: 'mountain', fj: 'palm', ae: 'sun', tr: 'crescent', gr: 'anchor', ca: 'leaf', nz: 'leaf' };
  var SHAPES = ['circle', 'oct', 'rect', 'hex', 'oval', 'shield'];
  function shapePath(kind) {
    switch (kind) {
      case 'oct': return '<polygon points="60,6 140,6 194,60 194,140 140,194 60,194 6,140 6,60" fill="none" stroke="currentColor" stroke-width="5"/><polygon points="64,20 136,20 180,64 180,136 136,180 64,180 20,136 20,64" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      case 'rect': return '<rect x="8" y="22" width="184" height="156" rx="16" fill="none" stroke="currentColor" stroke-width="5"/><rect x="18" y="32" width="164" height="136" rx="10" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      case 'hex': return '<polygon points="100,6 186,52 186,148 100,194 14,148 14,52" fill="none" stroke="currentColor" stroke-width="5"/><polygon points="100,20 174,60 174,140 100,180 26,140 26,60" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      case 'oval': return '<ellipse cx="100" cy="100" rx="94" ry="74" fill="none" stroke="currentColor" stroke-width="5"/><ellipse cx="100" cy="100" rx="82" ry="62" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      case 'shield': return '<path d="M100 6 L186 28 L186 104 Q186 160 100 196 Q14 160 14 104 L14 28 Z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M100 20 L172 38 L172 102 Q172 150 100 180 Q28 150 28 102 L28 38 Z" fill="none" stroke="currentColor" stroke-width="1.6"/>';
      default: return '<circle cx="100" cy="100" r="94" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="100" cy="100" r="82" fill="none" stroke="currentColor" stroke-width="1.6"/>';
    }
  }
  var INKS = ['#c0392b', '#1f5fa8', '#2e7d4f', '#7a3b8f', '#b8651b', '#0f7a7a'];
  function chopSVG(code, name, iata, dateStr, uid) {
    var h = hash(code), shape = SHAPES[h % SHAPES.length], ink = INKS[(h >>> 4) % INKS.length];
    var emb = EMBLEMS[EMB_FOR[code] || EMB_ORDER[(h >>> 8) % EMB_ORDER.length]];
    var id = 'ch' + (uid || code), nm = String(name || code).toUpperCase(); if (nm.length > 20) nm = nm.slice(0, 19) + '…';
    return '<svg class="lllx-chop" viewBox="0 0 200 200" role="img" aria-label="Passport chop: ' + esc(name) + ', ' + esc(iata) + ', ' + esc(dateStr) + '" style="color:' + ink + '">' +
      '<defs><path id="' + id + '" d="M34 100 A66 66 0 0 1 166 100"/><path id="' + id + 'b" d="M26 104 A74 74 0 0 0 174 104"/></defs>' + shapePath(shape) +
      '<text font-family="IBM Plex Mono, monospace" font-size="13" font-weight="700" letter-spacing="2.4" fill="currentColor"><textPath href="#' + id + '" startOffset="50%" text-anchor="middle">' + esc(nm) + '</textPath></text>' +
      '<g transform="translate(100 88) scale(.95)">' + emb + '</g>' +
      '<text x="100" y="134" text-anchor="middle" font-family="Space Grotesk, sans-serif" font-size="30" font-weight="700" fill="currentColor">' + esc(iata) + '</text>' +
      '<text x="100" y="152" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="currentColor">' + esc(String(dateStr).toUpperCase()) + '</text>' +
      '<text x="100" y="167" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8" letter-spacing="2" fill="currentColor" opacity=".8">ARRIVED · LLL AIRWAYS</text></svg>';
  }
  function addChop(code, name, iata, dateStr) { load(); var c = mem.chops[code]; if (c) { c.visits = (c.visits || 1) + 1; save(); return false; } mem.chops[code] = { name: name, iata: iata, date: dateStr, visits: 1 }; save(); return true; }

  window.LLLX = { KEY: KEY, load: load, save: save, esc: esc, SKINS: SKINS, HAIRC: HAIRC, COLORS: COLORS, OPTIONS: OPTIONS, getAvatar: getAvatar, setAvatar: setAvatar, drawAvatar: drawAvatar,
    addTrophy: addTrophy, hasTrophy: hasTrophy, trophies: trophies, chopSVG: chopSVG, addChop: addChop, chops: function () { return load().chops; }, quests: function () { return load().quests; }, hash: hash };
})();
