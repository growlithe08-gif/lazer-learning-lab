/* T8cm: Field Guide Zoo. 500 species in nine biomes (data: zoo-500-data.js). Every sprite is drawn in code on an isometric habitat tile, faces right,
   and is a simplified illustration of the species' body plan with a palette chosen from its name, not a scientific plate.
   Press E (or Enter) on a hovered or focused card, or click it, for the full-screen specimen modal. Anything without a named source says Not in the Field Guide. */
(function () {
  'use strict';
  var Z = window.LLL_ZOO500, root = document.getElementById('zoo500');
  if (!Z || !root) return;
  var NYS = '<a href="policy.html#editorial-standard">Not in the Field Guide</a>';
  function dietNote(id) { /* T23: name where each diet line comes from */
    var P = window.LLL_ZOO_PROFILE || {};
    if (P.dietSrc && P.dietSrc[id]) return ' <small class="z5-dsrc">Source: <a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(P.dietSrc[id].replace(/ /g, '_')) + '" target="_blank" rel="noopener noreferrer">Wikipedia, “' + esc(P.dietSrc[id]) + '”</a> (read ' + ((P.dietRead && P.dietRead[id]) || '16 December 2026') + ')</small>';
    if (typeof DGEN !== 'undefined' && DGEN[id]) return ' <small class="z5-dsrc">General summary by the Lab’s editors; not individually sourced</small>';
    return '';
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OUT = 'rgba(10,12,30,.78)'; /* T12: a crisper ink line, closer to the toon outline of the 3D rooms */
  var TILE = [['#2f8a4a', '#1f5f35'], ['#d3a751', '#9a7430'], ['#cfe7f5', '#8fb4cc'], ['#2aa5b4', '#16707f'], ['#5e8f4a', '#3f6532'], ['#dcc088', '#a88a54'], ['#8da39a', '#5f746c'], ['#3c9a86', '#25685b'], ['#4b3f72', '#2d2547']].concat(window.LLL_ZOO500_TILES || []);
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
  function hsl(h, s, l) { return 'hsl(' + Math.round(h) + ',' + Math.round(s) + '%,' + Math.round(l) + '%)'; }
  /* palette: [base, light, dark, accent] */
  var PAL = {
    hoof: [[28, 40], [35, 28], [20, 45], [40, 18]], cat: [[32, 60], [38, 40], [25, 55]], canid: [[25, 35], [30, 20], [20, 50], [35, 12]], bear: [[22, 40], [28, 28], [20, 12]], pachy: [[25, 6], [30, 14], [20, 20]], primate: [[24, 40], [30, 20], [18, 55]], small: [[26, 35], [32, 22], [20, 45]],
    bird: [[8, 60], [200, 50], [45, 70], [120, 40], [28, 40], [280, 35]], raptor: [[28, 40], [30, 20], [34, 12]], wader: [[340, 45], [210, 10], [0, 0]], ratite: [[28, 25], [30, 10], [24, 40]], penguin: [[220, 20]],
    fish: [[205, 50], [30, 70], [160, 40], [50, 70]], shark: [[210, 14]], whale: [[215, 18]], seal: [[28, 12], [30, 5]], turtle: [[90, 30], [40, 40]], croc: [[100, 30], [90, 20]], snake: [[40, 50], [100, 40], [20, 40]], lizard: [[100, 45], [60, 40], [30, 35]], frog: [[110, 55], [50, 60], [190, 55]], bug: [[24, 40], [220, 30], [300, 20]], bat: [[22, 30], [26, 20]], octo: [[350, 50]]
  };
  var SPECIAL = (window.LLL_ZOO500_MARKS || []).concat([[/zebra/i, ['#f4f4f0', '#222', 'stripes']], [/tiger/i, ['#e08a2c', '#2a1608', 'stripes']], [/giraffe/i, ['#d9a54a', '#6e3f14', 'spots']], [/leopard|cheetah|jaguar|ocelot|panther|clouded|fishing cat|serval/i, ['#d9a85a', '#2a1a0c', 'spots']], [/giant panda/i, ['#f5f5f2', '#1c1c1c', 'panda']], [/polar bear|arctic fox|beluga|snowy|ptarmigan/i, ['#f3f6fa', '#9bb0c4', '']], [/flamingo/i, ['#f08aa6', '#f9c5d3', '']], [/macaw/i, ['#d62f2f', '#2f6fd0', '']], [/scarlet ibis/i, ['#e5393d', '#f7a0a0', '']], [/toucan/i, ['#1d1d22', '#f0902c', '']], [/peafowl|peacock/i, ['#1f7fb0', '#2fa36b', '']], [/orca/i, ['#17181c', '#f2f2f2', 'orca']], [/clownfish|anemonefish/i, ['#f07a1c', '#fafafa', 'bands']], [/poison/i, ['#e8c21c', '#1a1a1a', 'spots']], [/penguin/i, ['#1c1f2a', '#f4f4f4', '']], [/puffin/i, ['#1c1f2a', '#f08a2c', '']], [/red panda/i, ['#c0521c', '#f0e0c8', '']], [/quetzal|hummingbird|sunbird/i, ['#2fa36b', '#cf2f4f', '']], [/lion\b/i, ['#d8a65a', '#6b4018', '']], [/okapi/i, ['#5a3a22', '#f0f0f0', 'stripes']], [/leopard snake|boa|python|anaconda/i, ['#7a8a3c', '#2c3418', 'spots']], [/clownfish/i, ['#f07a1c', '#fafafa', 'bands']], [/bald eagle/i, ['#4a2f1a', '#f4f4f4', '']], [/golden eagle|harpy/i, ['#6b4a2a', '#c8a050', '']], [/flying fox|fruit bat/i, ['#4a3426', '#c8903c', '']], [/hyena/i, ['#b49a6a', '#3a2a18', 'spots']], [/dalmatian pelican|white stork|swan|white tern|egret|heron/i, ['#f4f4f0', '#f0a030', '']], [/scarab/i, ['#1d2a3a', '#2f7f9f', '']], [/aye-aye/i, ['#4a3a30', '#c8b8a0', '']]]);
  SPECIAL.push([/koala/i, ['#9a9ea3', '#4a4e54', '']]);
  function palFor(r) {
    var nm = r[1], a = r[4], i;
    for (i = 0; i < SPECIAL.length; i++) if (SPECIAL[i][0].test(nm)) return { base: SPECIAL[i][1][0], dark: SPECIAL[i][1][1], pat: SPECIAL[i][1][2], light: SPECIAL[i][1][0] };
    var h = hash(r[0]), set = PAL[a] || PAL.small, p = set[h % set.length], hue = p[0] + ((h >> 5) % 12) - 6, sat = p[1] === undefined ? 40 : p[1];
    if (a === 'whale' || a === 'shark') return { base: hsl(210, 14, 50), dark: hsl(215, 22, 25), light: hsl(205, 12, 80), pat: '' };
    if (a === 'penguin') return { base: '#1c1f2a', dark: '#0d1018', light: '#f4f4f4', pat: '' };
    if (a === 'seal') return { base: hsl(hue, 10, 55), dark: hsl(hue, 14, 28), light: hsl(hue, 8, 78), pat: (h % 3 === 0) ? 'spots' : '' };
    var light = a === 'wader' ? 52 : 52;
    return { base: hsl(hue, sat, light), dark: hsl(hue, Math.min(60, sat + 10), 26), light: hsl(hue, Math.max(10, sat - 15), 76), pat: '' };
  }
  /* ---------- drawing helpers (origin at the feet, y up is negative) ---------- */
  function ell(c, x, y, rx, ry, f, rot) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, 6.2832); c.fillStyle = f; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.25; c.stroke(); }
  function blob(c, x, y, rx, ry, col, hi, rot) {
    var g = c.createRadialGradient(x - rx * .3, y - ry * .5, 1, x, y, Math.max(rx, ry) * 1.1); g.addColorStop(0, hi); g.addColorStop(.55, col); g.addColorStop(1, col); ell(c, x, y, rx, ry, g, rot);
    /* T12 form shading: a soft shadow on the underside and a small sheen on top, clipped to the body, so each shape reads as round */
    var ax = Math.abs(rx), ay = Math.abs(ry); if (ax < 3 || ay < 3) return;
    c.save(); c.beginPath(); c.ellipse(x, y, ax, ay, rot || 0, 0, 6.2832); c.clip();
    c.fillStyle = 'rgba(12,10,40,.24)'; c.beginPath(); c.ellipse(x + ax * .06, y + ay * .78, ax * 1.08, ay * .62, rot || 0, 0, 6.2832); c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(x - ax * .22, y - ay * .52, ax * .42, ay * .2, (rot || 0) - .2, 0, 6.2832); c.fill();
    c.restore(); c.beginPath(); c.ellipse(x, y, ax, ay, rot || 0, 0, 6.2832); c.strokeStyle = OUT; c.lineWidth = 1.25; c.stroke();
  }
  function limb(c, x1, y1, x2, y2, w, col) { c.strokeStyle = OUT; c.lineWidth = w + 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function poly(c, pts, f) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.1; c.lineJoin = 'round'; c.stroke(); }
  function eye(c, x, y, r) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(x + r * .25, y, r * .6, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.arc(x + r * .45, y - r * .3, Math.max(.35, r * .22), 0, 6.3); c.fill(); }
  function marks(c, pal, x, y, rx, ry, n, seed) {
    if (!pal.pat) return; c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.clip();
    c.fillStyle = pal.dark; c.strokeStyle = pal.dark;
    if (pal.pat === 'stripes') { c.lineWidth = 2; for (var i = -rx; i < rx; i += rx / 3.2) { c.beginPath(); c.moveTo(x + i, y - ry); c.quadraticCurveTo(x + i + 3, y, x + i - 1, y + ry); c.stroke(); } }
    else if (pal.pat === 'spots') { for (var j = 0; j < n; j++) { var h = hash(seed + j); c.beginPath(); c.arc(x + ((h % 100) / 100 - .5) * 2 * rx * .9, y + (((h >> 7) % 100) / 100 - .5) * 2 * ry * .9, 1.6 + (h % 3) * .5, 0, 6.3); c.fill(); } }
    else if (pal.pat === 'panda') { c.beginPath(); c.ellipse(x - rx * .55, y, rx * .28, ry * 1.2, 0, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(x + rx * .6, y, rx * .28, ry * 1.2, 0, 0, 6.3); c.fill(); }
    else if (pal.pat === 'orca') { c.fillStyle = '#f2f2f2'; c.beginPath(); c.ellipse(x - rx * .1, y + ry * .75, rx * .6, ry * .4, 0, 0, 6.3); c.fill(); }
    else if (pal.pat === 'bands') { c.fillStyle = pal.dark; for (var k = -1; k <= 1; k++) c.fillRect(x + k * rx * .55 - 2, y - ry, 4, ry * 2); }
    c.restore();
  }
  var RX = {
    elephant: /elephant/i, rhino: /rhinoceros/i, hippo: /hippo/i, tapir: /tapir/i, giraffe: /giraffe|okapi/i, horned: /antelope|ibex|oryx|goat|sheep|tahr|goral|mouflon|argali|bharal|takin|gazelle|buffalo|bison|gaur|anoa|tamaraw|wildebeest|kudu|eland|bongo|nyala|sitatunga|lechwe|kob|hartebeest|springbok|blackbuck|chamois|tur|saiga|muskox|addax|dik|duiker|rhebok|reedbuck|hirola|dibatag|gerenuk|beira|roan|sable|derby|pronghorn|babirusa/i, antlers: /deer|moose|reindeer|maral|pudú|elk/i, camel: /camel|vicu/i, pig: /boar|warthog|hog|pig|peccary|babirusa/i, equid: /zebra|horse|wild ass|kulan|przewalski|ass\b/i, long: /anteater|pangolin|aardvark/i, fox: /fox|fennec|jackal/i, tailed: /lemur|monkey|macaque|langur|colobus|tamarin|capuchin|howler|baboon|mandrill|drill|gibbon/i, ape: /gorilla|chimpanzee|bonobo|orangutan|gibbon/i
  };
  /* ---------- body plans ---------- */
  var DRAW = {};
  function quadLegs(c, pal, xs, y0, len, w) { xs.forEach(function (x, i) { limb(c, x, y0, x + (i % 2 ? -1 : 1), y0 + len, w, i % 2 ? pal.dark : pal.base); }); }
  DRAW.hoof = function (c, r, pal, t, bob) {
    var n = r[1], el = RX.elephant.test(n), rh = RX.rhino.test(n), hp = RX.hippo.test(n), tp = RX.tapir.test(n), gi = RX.giraffe.test(n), eq = RX.equid.test(n), pg = RX.pig.test(n), cm = RX.camel.test(n);
    var bw = el ? 24 : hp ? 24 : rh ? 22 : gi ? 15 : 18, bh = el ? 15 : hp ? 11 : rh ? 12 : gi ? 9 : 9, leg = el ? 14 : hp ? 6 : gi ? 28 : pg ? 6 : 15, by = -leg - bh + 2 + bob;
    quadLegs(c, pal, [-bw * .6, -bw * .3, bw * .35, bw * .62], -leg, leg, el || hp ? 7 : 3.4);
    blob(c, 0, by, bw, bh, pal.base, pal.light); marks(c, pal, 0, by, bw, bh, 14, hash(r[0]));
    var hx = bw * .95, hy = by - (gi ? 40 : el ? 2 : pg ? -2 : 14), nk = gi ? 44 : el ? 10 : 18;
    if (!el && !hp && !pg && !rh) limb(c, bw * .6, by - bh * .5, hx, hy + 2, gi ? 6 : cm ? 6 : 5.5, pal.base);
    if (el) { blob(c, bw * .9, by - 5, 9, 10, pal.base, pal.light); blob(c, bw * 1.15, by - 5, 6, 7, pal.light, pal.light); blob(c, bw * .74, by - 3, 7, 10.5, pal.base, pal.light, .12); c.strokeStyle = 'rgba(12,10,40,.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(bw * .74, by - 3, 4, 7, .12, 1.2, 4.6); c.stroke(); eye(c, bw * 1.02, by - 8, 1.4); limb(c, bw * 1.35, by - 2, bw * 1.4, by + 20, 4, pal.base); limb(c, bw * 1.3, by + 3, bw * 1.6, by + 6, 1.5, '#f3ead0'); }
    else if (hp) { blob(c, bw * .98, by - 1, 12, 9, pal.base, pal.light); blob(c, bw * 1.28, by + 2, 7, 6.5, pal.light, pal.light); ell(c, bw * .82, by - 10, 2.2, 2.6, pal.dark); eye(c, bw * .98, by - 6, 1.6); ell(c, bw * 1.42, by - 1, 1, .8, '#111'); }
    else { var hr = hp ? 9 : rh ? 8 : gi ? 5 : 6.5; blob(c, hx + (hp ? 3 : 0), hy + (hp ? by - hy + 2 : 0), hr, hr * .62, pal.base, pal.light); eye(c, hx + hr * .2, hy - 1, 1.5); if (tp) limb(c, hx + hr * .6, hy + 1, hx + hr * 1.5, hy + 5, 3.4, pal.base); if (rh) poly(c, [[hx + 6, hy - 2], [hx + 9, hy - 14], [hx + 11, hy - 1]], '#e8dec0'); }
    if (RX.horned.test(n) && !rh && !gi) { c.strokeStyle = '#e8dcb8'; c.lineWidth = 2; c.beginPath(); c.moveTo(hx - 2, hy - 4); c.quadraticCurveTo(hx - 8, hy - 18, hx - 1, hy - 20); c.stroke(); }
    if (RX.antlers.test(n)) { c.strokeStyle = '#a88a60'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx - 1, hy - 5); c.lineTo(hx - 4, hy - 17); c.moveTo(hx - 3, hy - 11); c.lineTo(hx + 4, hy - 16); c.moveTo(hx - 1, hy - 5); c.lineTo(hx + 4, hy - 13); c.stroke(); }
    if (gi) { c.strokeStyle = '#6e3f14'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(hx - 1, hy - 5); c.lineTo(hx - 1, hy - 10); c.moveTo(hx + 2, hy - 5); c.lineTo(hx + 2, hy - 10); c.stroke(); }
    if (cm) { blob(c, bw * .1, by - bh - 6, 7, 6, pal.base, pal.light); }
    limb(c, -bw, by - 2, -bw - 8, by + 8 + Math.sin(t * 3) * 2, 2, pal.dark);
  };
  DRAW.pachy = DRAW.hoof;
  DRAW.cat = function (c, r, pal, t, bob) {
    var by = -17 + bob; quadLegs(c, pal, [-15, -9, 9, 15], -9, 9, 3.6);
    limb(c, -20, by, -34, by + 4 + Math.sin(t * 3) * 3, 3.6, pal.base); limb(c, -34, by + 4 + Math.sin(t * 3) * 3, -38, by - 10, 3.2, pal.dark);
    blob(c, 0, by, 22, 9, pal.base, pal.light); marks(c, pal, 0, by, 22, 9, 14, hash(r[0]));
    blob(c, 24, by - 6, 8, 7, pal.base, pal.light); poly(c, [[20, by - 12], [22, by - 19], [26, by - 12]], pal.dark); poly(c, [[26, by - 12], [29, by - 18], [30, by - 11]], pal.dark); eye(c, 28, by - 8, 1.6); ell(c, 31, by - 4, 2, 1.4, '#2a1a1a');
    if (/lion\b/i.test(r[1]) && !/asiatic|mountain/i.test(r[1])) { c.fillStyle = '#6b4018'; c.beginPath(); c.arc(21, by - 5, 10, 0, 6.3); c.fill(); blob(c, 24, by - 6, 7, 6.5, pal.base, pal.light); eye(c, 27, by - 8, 1.5); }
  };
  DRAW.canid = function (c, r, pal, t, bob) {
    var by = -17 + bob; quadLegs(c, pal, [-14, -8, 9, 14], -9, 10, 3);
    limb(c, -19, by - 2, -32, by + 2 + Math.sin(t * 3) * 3, 5, pal.dark);
    blob(c, 0, by, 20, 8, pal.base, pal.light); marks(c, pal, 0, by, 20, 8, 12, hash(r[0]));
    blob(c, 21, by - 6, 7, 6, pal.base, pal.light); poly(c, [[26, by - 6], [37, by - 3], [26, by - 1]], pal.light); poly(c, [[17, by - 10], [19, by - 20], [23, by - 11]], pal.base); poly(c, [[22, by - 11], [26, by - 19], [28, by - 10]], pal.dark); eye(c, 24, by - 8, 1.4); ell(c, 37, by - 3, 1.5, 1.2, '#111');
  };
  DRAW.bear = function (c, r, pal, t, bob) {
    var by = -20 + bob; quadLegs(c, pal, [-14, -8, 9, 14], -10, 10, 6);
    blob(c, 0, by, 22, 13, pal.base, pal.light); marks(c, pal, 0, by, 22, 13, 8, hash(r[0]));
    blob(c, 24, by - 6, 9, 8, pal.base, pal.light); ell(c, 21, by - 14, 3, 3, pal.dark); ell(c, 28, by - 14, 3, 3, pal.dark); blob(c, 31, by - 3, 4, 3, pal.light, pal.light); ell(c, 33, by - 4, 1.3, 1, '#111'); eye(c, 26, by - 8, 1.4);
  };
  DRAW.primate = function (c, r, pal, t, bob) {
    var ape = RX.ape.test(r[1]), big = /gorilla|orangutan|mandrill|drill|baboon/i.test(r[1]), s = big ? 1.1 : .9, by = -22 * s + bob;
    if (!ape) { c.strokeStyle = OUT; c.lineWidth = 4.2; c.beginPath(); c.moveTo(-12, by + 4); c.quadraticCurveTo(-34, by + 8, -30, by - 18 + Math.sin(t * 3) * 3); c.stroke(); c.strokeStyle = pal.dark; c.lineWidth = 2.6; c.stroke(); }
    limb(c, -7, -8, -9, 0, 4.6, pal.dark); limb(c, 7, -8, 9, 0, 4.6, pal.dark);
    blob(c, 0, by, 13 * s, 14 * s, pal.base, pal.light, .15); ell(c, 2, by + 3, 7 * s, 8 * s, pal.light);
    limb(c, 8, by - 4, 18, by + 8, 4.2, pal.base); limb(c, -8, by - 4, -16, by + 8, 4.2, pal.base);
    blob(c, 9, by - 17 * s, 8 * s, 7.5 * s, pal.base, pal.light); ell(c, 12, by - 15 * s, 5, 4.2, pal.light); eye(c, 11, by - 19 * s, 1.5); ell(c, 15, by - 15 * s, 1, .8, '#222');
    if (/mandrill|drill/i.test(r[1])) ell(c, 14, by - 15 * s, 2.2, 3.4, '#2f6fd0');
  };
  DRAW.small = function (c, r, pal, t, bob) {
    var n = r[1], sl = /sloth/i.test(n), by = -11 + bob; quadLegs(c, pal, [-8, -3, 5, 9], -5, 5, 2.6);
    limb(c, -12, by, -22, by + 2 + Math.sin(t * 3) * 2, /beaver/i.test(n) ? 6 : /porcupine|hedgehog/i.test(n) ? 1 : 2.4, pal.dark);
    blob(c, 0, by, 13, 8, pal.base, pal.light); marks(c, pal, 0, by, 13, 8, 8, hash(r[0]));
    if (/porcupine|hedgehog|desman/i.test(n)) { c.strokeStyle = pal.dark; c.lineWidth = 1.2; for (var i = -10; i < 9; i += 3) { c.beginPath(); c.moveTo(i, by - 6); c.lineTo(i - 3, by - 14 - (i % 2) * 2); c.stroke(); } }
    blob(c, 14, by - 3, 6, 5, pal.base, pal.light); ell(c, 12, by - 8, 2, 2.4, pal.dark); ell(c, 16, by - 8, 2, 2.4, pal.dark); eye(c, 16, by - 4, 1.3); ell(c, 20, by - 2, 1.2, 1, '#111');
    if (/kangaroo|wombat|devil/i.test(n)) ell(c, -6, by - 4, 3, 3, pal.light);
    if (/koala/i.test(n)) { blob(c, 10, by - 9, 5.4, 5.4, pal.base, pal.light); ell(c, 10.6, by - 9, 2.8, 3, '#efe9e2'); blob(c, 14, by - 3, 7, 6, pal.base, pal.light); ell(c, 19.5, by - 2, 2.6, 3.2, '#2b2724'); eye(c, 15.5, by - 5, 1.2); }
  };
  DRAW.bird = function (c, r, pal, t, bob, kind) {
    if (/bald eagle/i.test(r[1])) pal = { base: '#4a3220', dark: '#2e1d10', light: '#7a5a3e', pat: '', head: '#f6f4ee', tail: '#f6f4ee' }; /* T12: white head and tail, dark body */
    var n = r[1], leg = kind === 'wader' ? 24 : kind === 'ratite' ? 26 : kind === 'penguin' ? 3 : 8, bs = kind === 'ratite' ? 1.5 : kind === 'wader' ? 1.1 : /hummingbird|sunbird|finch|chaffinch|bullfinch|warbler|wren|tody|thrush|robin|starling|white-eye/i.test(n) ? .65 : /macaw|hornbill|toucan|peafowl|pelican|swan|goose|crane/i.test(n) ? 1.15 : .9;
    var by = -leg - 9 * bs + bob, f = function (v) { return v * bs; };
    if (kind === 'penguin') {
      blob(c, 0, -17 + bob, 11, 17, pal.base, pal.base); ell(c, 2, -15 + bob, 7, 13, '#f6f6f6'); ell(c, 5, -32 + bob, 5.5, 5.5, pal.base); poly(c, [[9, -31 + bob], [16, -29 + bob], [9, -28 + bob]], '#f09a2c'); eye(c, 7, -33 + bob, 1.2); ell(c, -9, -16 + bob, 3, 11, pal.dark, .3); return;
    }
    limb(c, -3, by + 8, -3, 0, 1.8, '#c88a3a'); limb(c, 4, by + 8, 5, 0, 1.8, '#c88a3a');
    poly(c, [[-f(10), by - 1], [-f(26), by - 3 + Math.sin(t * 3) * 2], [-f(10), by + 5]], pal.tail || pal.dark);
    blob(c, 0, by, f(12), f(8), pal.base, pal.light, -.2); ell(c, -f(2), by - 1, f(7), f(4), pal.dark, -.25);
    var neck = kind === 'wader' ? 20 : kind === 'ratite' ? 24 : kind === 'raptor' ? 4 : 5, hx = f(11) + (kind === 'wader' ? 2 : 0), hy = by - neck - 3;
    if (neck > 8) { limb(c, f(8), by - 3, hx, hy, kind === 'ratite' ? 4 : 2.6, pal.base); }
    blob(c, hx, hy, f(5.5), f(5), pal.head || pal.base, pal.head || pal.light); eye(c, hx + 1.5, hy - 1, 1.3);
    var bl = kind === 'wader' ? 14 : /toucan|hornbill|pelican|shoebill/i.test(n) ? 12 : kind === 'raptor' ? 5 : 5;
    if (kind === 'raptor') poly(c, [[hx + 4, hy - 1], [hx + 4 + bl, hy + 1], [hx + 4, hy + 3]], '#e0a83a'); else poly(c, [[hx + 4, hy - 1], [hx + 4 + bl, hy + 1], [hx + 4, hy + 2]], /toucan|puffin|hornbill/i.test(n) ? '#f0902c' : '#e0a83a');
    if (/macaw|parrot|cockatoo|peafowl|peacock|quetzal|hoopoe|crane|hornbill/i.test(n)) { c.strokeStyle = pal.dark; c.lineWidth = 1.5; for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(hx - 2, hy - 4); c.lineTo(hx - 5 - i * 2, hy - 10 - i); c.stroke(); } }
    if (/peafowl|peacock/i.test(n)) { for (var j = -3; j <= 3; j++) { ell(c, -f(14), by - 6 + j * 5, 5, 3, '#2fa36b'); ell(c, -f(14), by - 6 + j * 5, 1.6, 1.6, '#1f7fb0'); } }
  };
  DRAW.raptor = function (c, r, pal, t, bob) { DRAW.bird(c, r, pal, t, bob, 'raptor'); };
  DRAW.wader = function (c, r, pal, t, bob) { DRAW.bird(c, r, pal, t, bob, 'wader'); };
  DRAW.ratite = function (c, r, pal, t, bob) { DRAW.bird(c, r, pal, t, bob, 'ratite'); };
  DRAW.penguin = function (c, r, pal, t, bob) { DRAW.bird(c, r, pal, t, bob, 'penguin'); };
  DRAW.fish = function (c, r, pal, t, bob) {
    var y = -26 + bob * 2, sw = Math.sin(t * 4) * 3;
    poly(c, [[-14, y], [-30, y - 11 + sw], [-30, y + 11 + sw]], pal.dark); poly(c, [[-4, y - 9], [4, y - 19], [10, y - 8]], pal.dark); poly(c, [[2, y + 7], [8, y + 14], [12, y + 6]], pal.dark);
    blob(c, 0, y, 20, 10, pal.base, pal.light); marks(c, pal, 0, y, 20, 10, 8, hash(r[0])); eye(c, 13, y - 2, 2); c.strokeStyle = OUT; c.beginPath(); c.arc(8, y, 8, -.9, .9); c.stroke();
  };
  DRAW.shark = function (c, r, pal, t, bob) {
    var y = -28 + bob * 2, sw = Math.sin(t * 3) * 3;
    poly(c, [[-18, y], [-36, y - 14 + sw], [-30, y + 1], [-36, y + 13 + sw]], pal.dark); poly(c, [[-3, y - 9], [4, y - 24], [12, y - 8]], pal.dark); poly(c, [[2, y + 6], [-6, y + 16], [12, y + 8]], pal.dark);
    blob(c, 0, y, 26, 10, pal.base, pal.light); ell(c, 3, y + 5, 20, 4, pal.light); eye(c, 19, y - 3, 1.5); poly(c, [[24, y + 2], [32, y + 3], [26, y + 6]], pal.light);
    if (/whale shark/i.test(r[1])) { c.fillStyle = '#e8f0f8'; for (var i = 0; i < 14; i++) { var h = hash('ws' + i); c.beginPath(); c.arc(-14 + (h % 36), y - 6 + ((h >> 6) % 10), 1, 0, 6.3); c.fill(); } }
    if (/manta/i.test(r[1])) { poly(c, [[-22, y], [0, y - 20], [22, y], [0, y + 12]], pal.base); }
  };
  DRAW.whale = function (c, r, pal, t, bob) {
    var y = -26 + bob * 2, sw = Math.sin(t * 2.5) * 3, dol = /dolphin|porpoise/i.test(r[1]), s = dol ? .85 : 1.25;
    c.save(); c.translate(0, y); c.scale(s, s);
    poly(c, [[-22, 0], [-38, -10 + sw], [-30, 0], [-38, 10 + sw]], pal.dark);
    blob(c, 0, 0, 25, 11, pal.base, pal.light); ell(c, 3, 5, 20, 5, pal.light); marks(c, pal, 0, 0, 25, 11, 0, 1);
    if (dol) { poly(c, [[24, -2], [36, 1], [24, 3]], pal.base); poly(c, [[-2, -10], [4, -21], [10, -9]], pal.dark); } else { poly(c, [[0, 8], [-8, 20], [10, 10]], pal.dark); }
    eye(c, 18, -2, 1.5); c.restore();
  };
  DRAW.seal = function (c, r, pal, t, bob) {
    var y = -11 + bob, wal = /walrus/i.test(r[1]);
    poly(c, [[-22, y + 3], [-34, y - 4], [-32, y + 8]], pal.dark); blob(c, -2, y, 24, 11, pal.base, pal.light, -.05); marks(c, pal, -2, y, 24, 11, 10, hash(r[0]));
    blob(c, 20, y - 10, 7, 6, pal.base, pal.light); eye(c, 23, y - 12, 1.5); ell(c, 27, y - 9, 1.4, 1, '#111'); poly(c, [[8, y + 4], [2, y + 14], [14, y + 10]], pal.dark);
    if (wal) { limb(c, 25, y - 7, 25, y + 3, 1.8, '#f3ead0'); limb(c, 22, y - 7, 22, y + 3, 1.8, '#f3ead0'); }
  };
  DRAW.turtle = function (c, r, pal, t, bob) {
    var sea = /sea turtle|leatherback|hawksbill|ridley/i.test(r[1]), terr = /tortoise|terrapin|softshell/i.test(r[1]), y = (sea ? -20 : -10) + bob;
    if (sea) { poly(c, [[2, y + 4], [-8, y + 22], [14, y + 10]], pal.dark); poly(c, [[-14, y + 2], [-26, y + 10], [-10, y + 8]], pal.dark); } else { limb(c, -10, y + 4, -11, 0, 5, pal.dark); limb(c, 10, y + 4, 11, 0, 5, pal.dark); }
    blob(c, 0, y, 20, sea ? 10 : 12, pal.base, pal.light); c.strokeStyle = pal.dark; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, y - 1, 12, 6, 0, 0, 6.3); c.moveTo(-12, y - 1); c.lineTo(12, y - 1); c.moveTo(0, y - 7); c.lineTo(0, y + 5); c.stroke();
    blob(c, 22, y - 2, 6, 4.5, pal.light, pal.light); eye(c, 24, y - 4, 1.3);
  };
  DRAW.croc = function (c, r, pal, t, bob) {
    var y = -7 + bob * .5; limb(c, -8, y + 2, -10, 0, 4, pal.dark); limb(c, 10, y + 2, 12, 0, 4, pal.dark);
    c.strokeStyle = OUT; c.lineWidth = 8.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, y); c.quadraticCurveTo(-34, y - 5 + Math.sin(t * 2) * 3, -44, y + 4); c.stroke(); c.strokeStyle = pal.base; c.lineWidth = 6.5; c.stroke();
    blob(c, 0, y, 24, 6.5, pal.base, pal.light); marks(c, pal, 0, y, 24, 6.5, 0, 1); var g = /gharial/i.test(r[1]);
    poly(c, [[20, y - 5], [g ? 46 : 38, y - 3], [g ? 46 : 38, y + 3], [20, y + 5]], pal.base); eye(c, 22, y - 6, 1.6); c.fillStyle = '#fff'; for (var i = 0; i < 5; i++) { c.fillRect(24 + i * 3, y + 2, 1, 2); }
  };
  DRAW.snake = function (c, r, pal, t, bob) {
    var cobra = /cobra/i.test(r[1]), seg = 26, h = hash(r[0]); c.lineCap = 'round';
    var path = function () { c.beginPath(); for (var i = 0; i <= seg; i++) { var u = i / seg, x = -30 + u * 52, y = -6 + Math.sin(u * 9 + t * 2) * 5 * (1 - u * .4); if (cobra && u > .8) { y = -6 - (u - .8) * 130; x = 22; } i ? c.lineTo(x, y) : c.moveTo(x, y); } };
    path(); c.strokeStyle = OUT; c.lineWidth = 8; c.stroke(); path(); c.strokeStyle = pal.base; c.lineWidth = 6; c.stroke();
    path(); c.strokeStyle = pal.dark; c.lineWidth = 1.6; c.setLineDash([2, 5]); c.stroke(); c.setLineDash([]);
    var hx = cobra ? 22 : 22, hy = cobra ? -32 : -6 + Math.sin(9 + t * 2) * 3; blob(c, hx + 2, hy, 6, 4, pal.base, pal.light); eye(c, hx + 4, hy - 1, 1.2); if (cobra) poly(c, [[hx - 8, hy + 4], [hx + 12, hy + 4], [hx + 2, hy + 18]], pal.dark);
  };
  DRAW.lizard = function (c, r, pal, t, bob) {
    var y = -8 + bob * .5, big = /komodo|monitor|iguana/i.test(r[1]), s = big ? 1.15 : .9; c.save(); c.scale(s, s);
    limb(c, -9, y + 1, -13, 0, 3, pal.dark); limb(c, -3, y + 1, -2, 0, 3, pal.dark); limb(c, 9, y + 1, 12, 0, 3, pal.dark);
    c.strokeStyle = OUT; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, y); c.quadraticCurveTo(-30, y - 6 + Math.sin(t * 3) * 3, -42, y + 3); c.stroke(); c.strokeStyle = pal.base; c.lineWidth = 4; c.stroke();
    blob(c, 0, y, 17, 6, pal.base, pal.light); marks(c, pal, 0, y, 17, 6, 8, hash(r[0])); blob(c, 19, y - 3, 7, 4.5, pal.base, pal.light); eye(c, 21, y - 5, 1.3);
    if (/iguana|crest|sailfin|dragon/i.test(r[1])) { c.strokeStyle = pal.dark; c.lineWidth = 1.4; for (var i = -12; i < 14; i += 3) { c.beginPath(); c.moveTo(i, y - 5); c.lineTo(i, y - 10); c.stroke(); } }
    c.restore();
  };
  DRAW.frog = function (c, r, pal, t, bob) {
    var y = -10 + bob * .6, sal = /salamander|olm|newt/i.test(r[1]);
    if (sal) { c.strokeStyle = OUT; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-26, y); c.quadraticCurveTo(0, y - 6 + Math.sin(t * 2) * 2, 22, y); c.stroke(); c.strokeStyle = pal.base; c.lineWidth = 6; c.stroke(); marks(c, pal, 0, y - 2, 22, 5, 8, hash(r[0])); blob(c, 24, y, 6, 4.5, pal.base, pal.light); eye(c, 26, y - 2, 1.2); return; }
    limb(c, -8, y + 2, -14, 0, 5, pal.dark); limb(c, 6, y + 2, 12, 0, 5, pal.dark);
    blob(c, 0, y, 14, 9, pal.base, pal.light); marks(c, pal, 0, y, 14, 9, 8, hash(r[0])); blob(c, 11, y - 7, 6, 5, pal.base, pal.light); eye(c, 10, y - 11, 2.4); eye(c, 15, y - 10, 2.2);
  };
  DRAW.bug = function (c, r, pal, t, bob) {
    var y = -9 + bob * .4, crab = /crab|lobster/i.test(r[1]), sc = /scorpion/i.test(r[1]), sn = /snail|conch/i.test(r[1]);
    if (sn) { blob(c, 0, y, 14, 7, pal.light, pal.light); blob(c, -2, y - 9, 11, 11, pal.base, pal.light); c.strokeStyle = pal.dark; c.beginPath(); c.arc(-2, y - 9, 6, 0, 5); c.stroke(); limb(c, 12, y - 2, 16, y - 12, 1.4, pal.dark); return; }
    for (var i = -2; i <= 2; i++) { limb(c, i * 5, y + 2, i * 7 + (i < 0 ? -5 : 5), 0, 1.4, pal.dark); }
    blob(c, 0, y, crab ? 16 : 13, crab ? 8 : 7, pal.base, pal.light); marks(c, pal, 0, y, 13, 7, 4, hash(r[0]));
    if (crab) { blob(c, 18, y - 4, 5, 4, pal.base, pal.light); blob(c, -18, y - 4, 5, 4, pal.base, pal.light); }
    if (sc) { c.strokeStyle = pal.base; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, y); c.quadraticCurveTo(-28, y - 8, -20, y - 22); c.stroke(); poly(c, [[-22, y - 22], [-16, y - 26], [-18, y - 19]], pal.dark); blob(c, 14, y - 2, 5, 3.4, pal.base, pal.light); }
    else if (!crab) { blob(c, 12, y - 1, 4, 4, pal.dark, pal.base); limb(c, 14, y - 4, 20, y - 11, 1, pal.dark); }
  };
  DRAW.bat = function (c, r, pal, t, bob) {
    var y = -28 + bob * 2, fl = Math.sin(t * 6) * 6;
    poly(c, [[-2, y], [-30, y - 14 + fl], [-22, y + 4], [-10, y + 10]], pal.dark); poly(c, [[2, y], [20, y - 14 + fl], [18, y + 4], [8, y + 10]], pal.dark);
    blob(c, 0, y + 2, 7, 9, pal.base, pal.light); blob(c, 2, y - 8, 5, 4.5, pal.base, pal.light); poly(c, [[-1, y - 11], [0, y - 17], [3, y - 11]], pal.dark); poly(c, [[3, y - 11], [6, y - 17], [7, y - 10]], pal.dark); eye(c, 4, y - 8, 1.1);
  };
  DRAW.octo = function (c, r, pal, t, bob) { blob(c, 0, -26 + bob, 12, 12, pal.base, pal.light); for (var i = -3; i <= 3; i++) limb(c, i * 3, -17, i * 5 + Math.sin(t * 3 + i) * 3, -4, 2.4, pal.base); eye(c, 5, -26 + bob, 2); };
  /* T12 contact shadow: each grounded body plan stands on a soft shadow sized to it. Swimmers and fliers get none;
     a caller can switch it off for an animal that hangs or swims by setting c.lllNoShadow. */
  var SHW = { hoof: 24, pachy: 30, cat: 24, canid: 22, bear: 25, primate: 15, small: 14, bird: 11, seal: 26, turtle: 22, croc: 30, snake: 27, lizard: 22, frog: 14, bug: 14 };
  Object.keys(SHW).forEach(function (k) {
    var f = DRAW[k]; if (!f) return;
    DRAW[k] = function (c, r, pal, t, bob, kind) {
      var sea = k === 'turtle' && /sea turtle|leatherback|hawksbill|ridley/i.test(r[1]);
      if (!c.lllNoShadow && !sea) { var w = SHW[k] * (/elephant|hippo|rhino/i.test(r[1]) ? 1.15 : 1) * (kind === 'ratite' ? 1.4 : kind === 'raptor' ? 1.1 : 1); c.save(); var g = c.createRadialGradient(2, 0, 1, 2, 0, w); g.addColorStop(0, 'rgba(6,8,20,.34)'); g.addColorStop(1, 'rgba(6,8,20,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(2, 0.5, w, w * .26, 0, 0, 6.2832); c.fill(); c.restore(); }
      return f(c, r, pal, t, bob, kind);
    };
  });
  /* ---------- scene ---------- */
  function tile(c, w, h, bi) {
    var tc = TILE[bi] || TILE[0], cx = w / 2, cy = h * .72, rx = w * .42, ry = h * .2, th = h * .09;
    c.fillStyle = tc[1]; c.beginPath(); c.moveTo(cx - rx, cy); c.lineTo(cx, cy + ry); c.lineTo(cx + rx, cy); c.lineTo(cx + rx, cy + th); c.lineTo(cx, cy + ry + th); c.lineTo(cx - rx, cy + th); c.closePath(); c.fill();
    var g = c.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry); g.addColorStop(0, tc[0]); g.addColorStop(1, tc[1]);
    c.fillStyle = g; c.beginPath(); c.moveTo(cx - rx, cy); c.lineTo(cx, cy - ry); c.lineTo(cx + rx, cy); c.lineTo(cx, cy + ry); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1; c.stroke();
    return [cx, cy + 2];
  }
  function sprite(cv, r, t, big) {
    var c = cv.getContext('2d'), w = cv.width, h = cv.height; c.clearRect(0, 0, w, h);
    var bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, 'rgba(255,255,255,.04)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    var p = tile(c, w, h, r[3]), pal = palFor(r), sc = Math.min(w / 110, h / 78) * (big ? 1.05 : 1), bob = RM ? 0 : Math.sin(t * 2.2) * 1.2;
    c.save(); c.translate(p[0], p[1]); c.scale(sc, sc); c.lineJoin = 'round';
    (DRAW[r[4]] || DRAW.small)(c, r, pal, RM ? 0 : t, bob); c.restore();
  }
  /* ---------- UI ---------- */
  var rows = Z.rows, nb = Z.biomes.length, state = { view: 'map', biome: -1, q: '', iucn: '', cls: '', shown: 12 }, modalIdx = -1, hov = -1, raf = 0;
  var IU = (Z.iucn.NE = 'Not evaluated', Z.iucn), PR = window.LLL_ZOO_PROFILE || { diet: {}, weird: {}, status: {}, statusSrc: {}, arch: {} }, AT = window.LLL_ATLAS, EX = window.LLL_ZOO_EXHIBIT, CLS = {}, CLN = AT ? AT.classes : {};
  if (AT) AT.rows.forEach(function (a) { CLS[a[0]] = a[3]; });
  var DGEN = {};
  rows.forEach(function (r) { var id = r[0]; if (PR.arch[id]) r[4] = PR.arch[id]; if (!r[7] && PR.diet[id]) { r[7] = PR.diet[id]; DGEN[id] = !(PR.dietSrc && PR.dietSrc[id]); } if (!r[6] && PR.status[id] && PR.statusSrc && PR.statusSrc[id]) r[6] = PR.status[id]; });
  window.LLL_ZOO_ENGINE = { DRAW: DRAW, palFor: palFor, RM: RM, hash: hash };
  var ROOMTXT = ['Warm, wet and layered: animals live from the forest floor to the canopy.', 'Open grass under a huge sky, where herds move and predators wait.', 'Ice, snow and cold sea: thick coats, blubber and long seasons of dark.', 'A reef and deep-ocean aquarium: every animal here swims.', 'Four seasons of leaf and snow, and animals that bulk up or hide for winter.', 'Sand, rock and scrub: animals here save water and shelter from the heat.', 'Mountain slopes and misty cloud forest: thin air, steep ground and cold nights.', 'Shallow water, roots and reeds where land and river meet.', 'A dim cavern: bats hang from the ceiling and the animals here come out at night.', 'Wide, windy grassland: burrowers, runners and birds of open ground.', 'Cold conifer forest, deep snow and short summers.', 'Dry hills of olive, thyme and stone, with hot summers and mild, wet winters.', 'Rivers, lakes and floodplains: animals that swim, wade or fish.'];
  function badge(code) { return code ? '<span class="z5-iu z5-' + code + '" title="' + esc(IU[code]) + '">' + code + '</span>' : '<span class="z5-iu z5-nys" title="IUCN status not in the Field Guide">?</span>'; }
  var clsOpts = Object.keys(CLN).map(function (k) { return '<option value="' + k + '">' + esc(CLN[k]) + '</option>'; }).join('');
  root.innerHTML = '<div class="z5-head"><span class="eyebrow">Wing 05 · Field Guide Zoo</span><h2>500 species, thirteen biome rooms</h2><p>Step into the zoo: each biome is a room, and every species has its own exhibit where it roams the way its real counterpart lives (herds drift, cats rest, sloths and bats hang, fish school). Pick a room from the map, then click an exhibit (or hover it and press <kbd>E</kbd>) for the species profile: photograph, scientific name, class, conservation status, biome and diet. The <strong>A–Z Atlas</strong> tab lists every species alphabetically. Each species profile shows a simplified 3D clay model rendered in Blender, and the biome exhibits use illustrated field-guide views; both follow each group’s broad body plan, not scientific plates; group sizes are broad rules of thumb, not field counts. IUCN categories are shown only where Wikidata or the species’ Wikipedia article cites the IUCN Red List (the rest read "Not in the Field Guide"), and diets are broad group-level statements.</p></div>' +
    '<div class="z5-bar"><div class="z5-tabs" role="group" aria-label="Zoo rooms"></div><label class="z5-find">Find<input type="search" placeholder="Name or scientific name" aria-label="Find a species"></label><label class="z5-find">IUCN<select class="z5-sel-iucn" aria-label="Filter by IUCN status"><option value="">Any</option><option value="CR">Critically Endangered</option><option value="EN">Endangered</option><option value="VU">Vulnerable</option><option value="NT">Near Threatened</option><option value="LC">Least Concern</option><option value="DD">Data Deficient</option><option value="?">Not in the Field Guide</option></select></label><label class="z5-find">Class<select class="z5-sel-cls" aria-label="Filter by scientific class"><option value="">Any</option>' + clsOpts + '</select></label><p class="z5-count" aria-live="polite"></p></div><div class="z5-room"></div><div class="z5-grid"></div><button type="button" class="btn z5-more" hidden>Show more exhibits</button>';
  var tabs = root.querySelector('.z5-tabs'), grid = root.querySelector('.z5-grid'), roomEl = root.querySelector('.z5-room'), cnt = root.querySelector('.z5-count'), more = root.querySelector('.z5-more'), inp = root.querySelector('input'), sel = root.querySelector('.z5-sel-iucn'), selc = root.querySelector('.z5-sel-cls');
  tabs.innerHTML = '<button type="button" class="z5-tab" data-v="map" aria-pressed="true">🗺️ Zoo map</button>' + Z.biomes.map(function (b, i) { return '<button type="button" class="z5-tab" data-b="' + i + '" aria-pressed="false">' + b[1] + ' ' + esc(b[0]) + ' <small>' + rows.filter(function (r) { return r[3] === i; }).length + '</small></button>'; }).join('') + '<button type="button" class="z5-tab" data-v="az" aria-pressed="false">🔤 A–Z Atlas <small>' + rows.length + '</small></button>';
  function active() { return state.q || state.iucn || state.cls; }
  function filtered() {
    var q = state.q.toLowerCase(), f = rows.map(function (r, i) { return i; }).filter(function (i) { var r = rows[i]; return (state.view === 'az' || state.biome < 0 || r[3] === state.biome) && (!q || (r[1] + ' ' + r[2]).toLowerCase().indexOf(q) >= 0) && (!state.iucn || (state.iucn === '?' ? !r[6] : r[6] === state.iucn)) && (!state.cls || CLS[r[0]] === state.cls); });
    if (state.view === 'az') f.sort(function (a, b) { return rows[a][1].toLowerCase().localeCompare(rows[b][1].toLowerCase()); });
    return f;
  }
  /* live exhibits: only the ones on screen are animated */
  var live = [], io = null, loopId = 0, last = 0, acc = 0, sim = 0;
  function stopEx() { cancelAnimationFrame(loopId); loopId = 0; if (io) { io.disconnect(); io = null; } live = []; }
  function tick(ts) {
    loopId = requestAnimationFrame(tick); var dt = Math.min(.1, (ts - last) / 1000 || 0); last = ts; if (document.hidden || RM || !M.hidden) return; acc += dt; if (acc < .033) return; var d = acc; acc = 0; sim += d;
    for (var k = 0; k < live.length; k++) if (live[k].vis) live[k].ex.frame(sim + live[k].t0, d);
  }
  function startEx(cards) {
    cards.forEach(function (b) { var r = rows[+b.dataset.i], ex = EX && EX.create(b.querySelector('canvas'), r, r[3]); if (!ex) return; var L = { cv: b.querySelector('canvas'), ex: ex, vis: !('IntersectionObserver' in window), t0: (hash(r[0]) % 50) / 5 }; ex.frame(L.t0 + .5, .016); live.push(L); b.__L = L; });
    if ('IntersectionObserver' in window) { io = new IntersectionObserver(function (es) { es.forEach(function (e) { var L = e.target.__L; if (L) L.vis = e.isIntersecting; }); }, { rootMargin: '80px' }); cards.forEach(function (b) { if (b.__L) io.observe(b); }); }
    if (!RM && live.length) { last = performance.now(); loopId = requestAnimationFrame(tick); }
  }
  function exhibitHtml(i) { var r = rows[i], g = EX ? EX.groupFor(r) : { text: '' }; return '<button type="button" class="z5-card z5-ex" data-i="' + i + '" aria-label="' + esc(r[1]) + ', ' + esc(r[2]) + '. ' + esc(g.text) + '. Press E or Enter for the species profile."><canvas aria-hidden="true"></canvas><strong>' + esc(r[1]) + '</strong><em>' + esc(r[2]) + '</em><span class="z5-grp">' + esc(g.text) + '</span>' + badge(r[6]) + '</button>'; }
  function drawMap() {
    cnt.textContent = rows.length + ' species in ' + nb + ' rooms'; roomEl.innerHTML = ''; more.hidden = true; grid.className = 'z5-grid z5-map';
    var SKc = ['#1d6a45', '#e0a548', '#9cc8e4', '#1c93b8', '#5c8f50', '#d9a15a', '#6f8aa6', '#3c9a86', '#2a1f4a', '#a9b862', '#3e5a45', '#b9a05a', '#4d95a8'];
    grid.innerHTML = Z.biomes.map(function (b, i) { var n = rows.filter(function (r) { return r[3] === i; }).length; return '<button type="button" class="z5-door" data-b="' + i + '" style="--d:' + SKc[i % SKc.length] + '" aria-label="Enter room ' + (i + 1) + ', ' + esc(b[0]) + ', ' + n + ' exhibits"><span class="z5-door-n">Room ' + (i + 1) + '</span><span class="z5-door-e" aria-hidden="true">' + b[1] + '</span><strong>' + esc(b[0]) + '</strong><small>' + n + ' exhibits</small><span class="z5-door-t">' + esc(ROOMTXT[i] || '') + '</span></button>'; }).join('');
  }
  function drawRoom(f) {
    grid.className = 'z5-grid z5-rooms'; var b = state.biome, part = f.slice(0, state.shown);
    cnt.textContent = f.length + ' of ' + rows.length + ' species';
    roomEl.innerHTML = b >= 0 ? '<div class="z5-roomhead" style="--d:' + ['#1d6a45', '#e0a548', '#9cc8e4', '#1c93b8', '#5c8f50', '#d9a15a', '#6f8aa6', '#3c9a86', '#2a1f4a', '#a9b862', '#3e5a45', '#b9a05a', '#4d95a8'][b % 13] + '"><span class="z5-door-n">Room ' + (b + 1) + ' of ' + nb + '</span><h3>' + Z.biomes[b][1] + ' ' + esc(Z.biomes[b][0]) + '</h3><p>' + esc(ROOMTXT[b] || '') + ' ' + f.length + ' exhibits' + (active() ? ' match your filters' : '') + '. <button type="button" class="z5-link" data-v="map">← Back to the zoo map</button></p></div>' : '<div class="z5-roomhead"><h3>Search results across every room</h3><p>' + f.length + ' exhibits match. <button type="button" class="z5-link" data-clear="1">Clear filters</button></p></div>';
    grid.innerHTML = part.map(exhibitHtml).join('') || '<p>No species match.</p>';
    if (b >= 0 && !active() && part.length >= f.length) { var nx = (b + 1) % nb, pv = (b + nb - 1) % nb; grid.insertAdjacentHTML('beforeend', '<div class="z5-doors"><button type="button" class="btn z5-link-btn" data-b="' + pv + '">← ' + Z.biomes[pv][1] + ' Room ' + (pv + 1) + '</button><button type="button" class="btn z5-link-btn" data-b="' + nx + '">Next: ' + Z.biomes[nx][1] + ' Room ' + (nx + 1) + ' →</button></div>'); }
    more.hidden = f.length <= state.shown; startEx([].slice.call(grid.querySelectorAll('.z5-card')));
  }
  function drawAZ(f) {
    grid.className = 'z5-grid z5-azwrap'; more.hidden = true; roomEl.innerHTML = '<div class="z5-roomhead z5-az-head"><h3>🔤 Animal A–Z Atlas</h3><p>Every species in the zoo, alphabetically, with its scientific class and conservation status. Click a row for the full profile. <button type="button" class="z5-link" data-v="map">← Back to the zoo map</button></p></div>';
    cnt.textContent = f.length + ' of ' + rows.length + ' species'; var letters = {}, h = '', cur = '';
    f.forEach(function (i) { var r = rows[i], L = r[1].charAt(0).toUpperCase(); if (L !== cur) { cur = L; letters[L] = 1; h += '<tr class="z5-az-letter" id="z5-az-' + (L.charCodeAt(0)) + '"><th colspan="6">' + esc(L) + '</th></tr>'; } h += '<tr class="z5-az-row" data-i="' + i + '" tabindex="0"><td><strong>' + esc(r[1]) + '</strong><em class="z5-az-sci">' + esc(r[2]) + '</em></td><td class="z5-hm"><em>' + esc(r[2]) + '</em></td><td>' + esc(CLN[CLS[r[0]]] || '') + '</td><td>' + badge(r[6]) + ' <span class="z5-hm2">' + (r[6] ? esc(IU[r[6]]) : 'Not in the Field Guide') + '</span></td><td class="z5-hm">' + esc(Z.biomes[r[3]][1] + ' ' + Z.biomes[r[3]][0]) + '</td><td class="z5-hm">' + esc(r[7]) + '</td></tr>'; });
    grid.innerHTML = '<nav class="z5-az-nav" aria-label="Jump to letter">' + Object.keys(letters).map(function (L) { return '<a href="#z5-az-' + L.charCodeAt(0) + '">' + esc(L) + '</a>'; }).join('') + '</nav><div class="z5-az-scroll"><table class="z5-az-t"><thead><tr><th>Species</th><th class="z5-hm">Scientific name</th><th>Class</th><th>Conservation</th><th class="z5-hm">Biome</th><th class="z5-hm">Diet (broad group)</th></tr></thead><tbody>' + h + '</tbody></table></div>';
  }
  function draw() {
    stopEx(); var f = filtered();
    Array.prototype.forEach.call(tabs.querySelectorAll('.z5-tab'), function (b) { var on = b.dataset.v ? (b.dataset.v === state.view && (state.view === 'az' || (state.view === 'map' && state.biome < 0))) : (state.view === 'room' && +b.dataset.b === state.biome); b.setAttribute('aria-pressed', String(!!on)); });
    if (state.view === 'az') return drawAZ(f);
    if (state.view === 'map' && !active()) return drawMap();
    if (state.view === 'map') { state.biome = -1; }
    drawRoom(f);
  }
  function go(v, b) { state.view = v; state.biome = b == null ? -1 : b; state.shown = 12; if (v === 'map' && !active()) { state.biome = -1; } draw(); var t = root.getBoundingClientRect().top + (window.scrollY || 0) - 8; if (v !== 'az') window.scrollTo(0, Math.max(0, t)); }
  tabs.addEventListener('click', function (e) { var b = e.target.closest('.z5-tab'); if (!b) return; if (b.dataset.v) go(b.dataset.v); else go('room', +b.dataset.b); });
  root.addEventListener('click', function (e) { var b = e.target.closest('.z5-door, .z5-link-btn'); if (b && b.dataset.b != null) { go('room', +b.dataset.b); return; } var l = e.target.closest('.z5-link'); if (l) { if (l.dataset.v) go(l.dataset.v); if (l.dataset.clear) { state.q = ''; state.iucn = ''; state.cls = ''; inp.value = ''; sel.value = ''; selc.value = ''; go('map'); } } });
  function refilter() { if (state.view === 'map' && active() && state.biome < 0) state.view = 'map'; state.shown = 12; draw(); }
  inp.addEventListener('input', function () { state.q = inp.value; refilter(); });
  sel.addEventListener('change', function () { state.iucn = sel.value; refilter(); });
  selc.addEventListener('change', function () { state.cls = selc.value; refilter(); });
  more.addEventListener('click', function () { state.shown += 12; draw(); });
  grid.addEventListener('click', function (e) { var b = e.target.closest('.z5-card, .z5-az-row'); if (b) openModal(+b.dataset.i); });
  grid.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = e.target.closest('.z5-az-row'); if (b) { e.preventDefault(); openModal(+b.dataset.i); } } });
  grid.addEventListener('pointerover', function (e) { var b = e.target.closest('.z5-card'); hov = b ? +b.dataset.i : -1; });
  grid.addEventListener('pointerleave', function () { hov = -1; });
  /* modal */
  var M = document.createElement('div'); M.className = 'z5-modal'; M.hidden = true; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.setAttribute('aria-labelledby', 'z5-title');
  M.innerHTML = '<div class="z5-panel"><button type="button" class="z5-x" aria-label="Close species profile">×</button><div class="z5-stage"><span class="z5-ph" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false"><rect x="6" y="14" width="52" height="38" rx="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="33" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M22 14l4-6h12l4 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></span><img class="z5-photo" alt="" hidden><canvas width="560" height="380" aria-label="Animated sprite of the animal"></canvas></div><div class="z5-body"></div><div class="z5-nav"><button type="button" class="btn" data-d="-1">← Previous</button><span class="z5-hint">E or Esc to close · ← → to browse</span><button type="button" class="btn" data-d="1">Next →</button></div></div>';
  document.body.appendChild(M);
  var stage = M.querySelector('.z5-stage'), mc = M.querySelector('canvas'), img = M.querySelector('.z5-photo'), body = M.querySelector('.z5-body'), last = null;

  var ORG = [['WWF species directory', 'https://www.worldwildlife.org/species/directory'], ['Re:wild', 'https://www.rewild.org/'], ['Fauna & Flora', 'https://www.fauna-flora.org/'], ['Wildlife Conservation Society', 'https://www.wcs.org/']];
  function factHtml(r) {
    var t = String(r[5] || ''), k = t.indexOf(' Where to look:'), fact = k < 0 ? t : t.slice(0, k), where = k < 0 ? '' : t.slice(k + 15).trim();
    return '<div class="z5-ffact"><span class="z5-flabel">Field fact</span><p class="z5-plaque">' + esc(fact) + '</p></div>' + (where ? '<p class="z5-where"><strong>Where to look:</strong> ' + esc(where.replace(/\.$/, '')) + '.</p>' : '');
  }
  function consHtml(r) {
    var th = r[6] === 'CR' || r[6] === 'EN', a = function (u, n) { return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + esc(n) + ' ↗</a>'; };
    var q = encodeURIComponent(r[2]);
    return '<div class="z5-cons' + (th ? ' z5-cons-hot' : '') + '"><span class="z5-flabel">' + (th ? 'Help this ' + (r[6] === 'CR' ? 'critically endangered' : 'endangered') + ' species' : 'Conservation') + '</span><p>' + a(ORG[0][1], ORG[0][0]) + ' · ' + a('https://www.iucnredlist.org/search?query=' + q + '&searchType=species', 'IUCN Red List entry') + (th ? ' · ' + a(ORG[1][1], ORG[1][0]) + ' · ' + a(ORG[2][1], ORG[2][0]) + ' · ' + a(ORG[3][1], ORG[3][0]) : '') + '</p><small>Outside sites run by conservation charities. The Lab receives no donations or commissions from any link (see the <a href="policy.html#wildlife-links">policy</a>).</small></div>';
  }
  function show(i) {
    var r = rows[i], b = Z.biomes[r[3]], g = EX ? EX.groupFor(r) : { text: '' }, cl = CLN[CLS[r[0]]] || NYS, wf = PR.weird[r[0]]; modalIdx = i; M.dataset.i = i;
    var iu = r[6] ? badge(r[6]) + ' ' + esc(IU[r[6]]) + ' <small>(' + (Z.iucnEd && Z.iucnEd[r[0]] ? esc(Z.iucnEd[r[0]]) + ', read 11 December 2026' : PR.statusSrc && PR.statusSrc[r[0]] ? 'as quoted on the species\' Wikipedia page, checked 7 December 2026' : 'source not recorded') + '; confirm on <a href="https://www.iucnredlist.org/search?query=' + encodeURIComponent(r[2]) + '&searchType=species" target="_blank" rel="noopener noreferrer">iucnredlist.org</a>)</small>' : NYS + ' <small>(check <a href="https://www.iucnredlist.org/search?query=' + encodeURIComponent(r[2]) + '&searchType=species" target="_blank" rel="noopener noreferrer">iucnredlist.org</a>)</small>';
    body.innerHTML = '<span class="z5-eyebrow">' + esc(b[1]) + ' Room ' + (r[3] + 1) + ' · ' + esc(b[0]) + '</span><h3 id="z5-title">' + esc(r[1]) + '</h3><p class="z5-sci"><em>' + esc(r[2]) + '</em></p><dl class="z5-facts z5-facts2"><div><dt>Scientific name</dt><dd><em>' + esc(r[2]) + '</em></dd></div><div><dt>Scientific class</dt><dd>' + (typeof cl === 'string' && cl.indexOf('<') < 0 ? esc(cl) : cl) + '</dd></div><div class="z5-wide"><dt>Conservation status</dt><dd>' + iu + '</dd></div><div><dt>Biome (zoo room)</dt><dd>' + esc(b[1]) + ' ' + esc(b[0]) + '</dd></div><div><dt>Diet (broad group)</dt><dd>' + (/^Not in the /.test(r[7] || '') ? NYS : esc(r[7]) + dietNote(r[0])) + '</dd></div><div class="z5-wide"><dt>In the exhibit</dt><dd>' + esc(g.text) + '. <button type="button" class="z5-link z5-gotoex" data-b="' + r[3] + '">Visit Room ' + (r[3] + 1) + '</button></dd></div></dl>' + (wf ? '<div class="z5-weird"><span class="z5-flabel">Weird &amp; wonderful</span><p>' + esc(wf) + '</p></div>' : '') + factHtml(r) + consHtml(r);
    stage.classList.remove('has-photo'); img.hidden = true; img.onload = function () { img.hidden = false; stage.classList.add('has-photo'); }; img.onerror = function () { img.hidden = true; stage.classList.remove('has-photo'); }; img.src = 'animal-' + r[0] + '.jpg'; img.alt = r[1] + ' (photograph)';
    sprite(mc, r, .6, true);
    /* T15a: a turnable 3D model of the animal on a studio plinth (WebGL only; the drawn sprite stays otherwise) */
    if (window.LLL_C3D && LLL_C3D.available()) {
      if (v3) v3.destroy(); var box = stage.querySelector('.z5-3d');
      if (!box) { box = document.createElement('div'); box.className = 'z5-3d'; box.innerHTML = '<button type="button" class="z5-3dbig" aria-pressed="false">Enlarge model</button>'; stage.appendChild(box);
        box.firstChild.addEventListener('click', function () { var on = stage.classList.toggle('c3d-full'); this.setAttribute('aria-pressed', on ? 'true' : 'false'); this.textContent = on ? 'Show photo' : 'Enlarge model'; }); }
      v3 = null; stage.classList.remove('c3d-on'); clearTimeout(v3t);
      /* a short wait so quick browsing with the arrow keys does not start a model per animal */
      v3t = setTimeout(function () { if (M.hidden || modalIdx !== i) return; v3 = LLL_C3D.viewer(box, { r: r, pal: palFor(r), label: r[1], onready: function () { stage.classList.add('c3d-on'); } }); }, 240);
    }
  }
  var v3 = null, v3t = 0;
  function loop(ts) { if (M.hidden) return; if (modalIdx >= 0) sprite(mc, rows[modalIdx], ts / 1000, true); raf = requestAnimationFrame(loop); }
  function openModal(i) { last = document.activeElement; show(i); M.hidden = false; document.documentElement.classList.add('z5-open'); M.querySelector('.z5-x').focus(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }
  var ctx = null, P = null;
  function askReturn() {
    if (!ctx) return; var c = ctx; ctx = null;
    P = document.createElement('div'); P.className = 'z5-ret'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-modal', 'true'); P.setAttribute('aria-labelledby', 'z5-ret-t');
    P.innerHTML = '<div class="z5-ret-box"><h3 id="z5-ret-t">Where next?</h3><p>You came here from the research log for <strong>' + esc(c.name) + '</strong>.</p><div class="z5-ret-act"><a class="btn z5-ret-go" href="research-log.html?c=' + encodeURIComponent(c.code) + '#wildlife">Return to ' + esc(c.name) + '’s dossier</a><button type="button" class="btn z5-ret-stay">Stay in the Wildlife wing</button></div></div>';
    document.body.appendChild(P); P.querySelector('.z5-ret-go').focus();
    P.addEventListener('click', function (e) { if (e.target === P || e.target.closest('.z5-ret-stay')) closeRet(); });
    P.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeRet(); });
  }
  function closeRet() { if (P) { P.remove(); P = null; } }
  function closeModal() { if (M.hidden) return; if (v3) { v3.destroy(); v3 = null; } stage.classList.remove('c3d-on', 'c3d-full'); M.hidden = true; document.documentElement.classList.remove('z5-open'); cancelAnimationFrame(raf); if (last && last.focus) last.focus(); askReturn(); }
  function step(d) { var f = filtered(), p = f.indexOf(modalIdx); if (p < 0) p = 0; show(f[(p + d + f.length) % f.length]); }
  M.addEventListener('click', function (e) { if (e.target === M || e.target.closest('.z5-x')) closeModal(); var n = e.target.closest('[data-d]'); if (n) step(+n.dataset.d); var gx = e.target.closest('.z5-gotoex'); if (gx) { M.hidden = true; document.documentElement.classList.remove('z5-open'); cancelAnimationFrame(raf); go('room', +gx.dataset.b); } });
  var typing = function (t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  document.addEventListener('keydown', function (e) {
    if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!M.hidden) { if (e.key === 'Escape' || e.key === 'e' || e.key === 'E') { e.preventDefault(); closeModal(); } else if (e.key === 'ArrowRight') { step(1); } else if (e.key === 'ArrowLeft') { step(-1); } return; }
    if (e.key === 'e' || e.key === 'E') { var a = document.activeElement, c = a && a.closest && a.closest('.z5-card'), i = c ? +c.dataset.i : hov; if (i >= 0) { e.preventDefault(); openModal(i); } }
  });
  window.LLL_ZOO500_UI = { open: openModal, close: closeModal, state: function () { return { modal: !M.hidden, idx: modalIdx }; }, rows: rows };
  draw();
  function hashGo() { if (/^#az$/i.test(location.hash)) { state.view = 'az'; state.biome = -1; draw(); } }
  window.addEventListener('hashchange', hashGo); hashGo();
  (function () {
    var q = new URLSearchParams(location.search), sp = (q.get('species') || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); if (!sp) return;
    var i = rows.findIndex(function (r) { return r[0] === sp; }); if (i < 0) return;
    var code = (q.get('from') || '').toLowerCase().replace(/[^a-z]/g, ''), nm = (q.get('country') || '').replace(/[<>"&]/g, '').slice(0, 60);
    if (code && nm) ctx = { code: code, name: nm };
    state.view = 'room'; state.biome = rows[i][3]; state.shown = 400; draw();
    var card = grid.querySelector('.z5-card[data-i="' + i + '"]'); if (card && card.scrollIntoView) card.scrollIntoView({ block: 'center' });
    openModal(i);
  })();
})();
