/* World Bazaar & Candlelit Memorial Garden. Garden candles come from the In Memoriam 2026 exhibition data; bazaar stalls from the Duty-Free keepsake notes. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X.Roam) return;
  var P = window.LLL_MEMORIAM_2026 || [], K = window.LLL_KEEPSAKES || {}, CN = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [];
  var codes = Object.keys(K).slice(0, 8);
  function cname(c) { var f = CN.filter(function (x) { return x.code === c; })[0]; return f ? f.name : c.toUpperCase(); }
  var W = 1960, H = 720, GX = 1000, COLS = 9;
  var sec = S.mount('station-garden', S.head('🕯', 'World Bazaar & Candlelit Memorial Garden', 'Stroll the bazaar, then walk into the garden and light a candle for each person in the In Memoriam 2026 exhibition. Press E at a stall or a candle. Arrow keys or WASD, or tap to walk.') +
    '<div class="st-bar"><strong id="gd-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="gd-bar" style="width:0"></i></span></div><div class="st-stage" id="gd-stage"><canvas id="gd-cv" aria-label="A bazaar with ' + codes.length + ' stalls leading to a garden of ' + P.length + ' candles"></canvas></div><div class="st-out" id="gd-out" aria-live="polite">Bazaar to the left, garden to the right.</div><p class="st-note">Candle details are the exhibition’s own text. Stall notes are short general summaries.</p>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  function paint() { var c = S.list('garden', 'lit').length, b = S.list('bazaar', 'stalls').length; $('gd-count').textContent = c + ' / ' + P.length + ' candles lit · ' + b + ' / ' + codes.length + ' stalls visited'; $('gd-bar').style.width = ((c + b) / (P.length + codes.length) * 100) + '%'; }
  paint();
  function spos(i) { return { x: 150 + (i % 4) * 200, y: 200 + Math.floor(i / 4) * 250 }; }
  var spots = codes.map(function (c, i) { var q = spos(i); return { id: 'st' + i, x: q.x, y: q.y + 110, r: 56, label: cname(c) + ' stall', use: function () {
    var it = K[c]; $('gd-out').innerHTML = '<strong>' + S.esc(cname(c)) + ' stall</strong><br>' + it.map(function (k) { return k[0] + ' <strong>' + S.esc(k[1]) + '</strong>: ' + S.esc(k[2]); }).join('<br>') + '<br><a href="countries.html#' + c + '">Open the ' + S.esc(cname(c)) + ' case file</a>';
    if (S.add('bazaar', 'stalls', c)) { paint(); S.award('bazaar-first', '🧺', 'Bazaar browser', 'World Bazaar', 'Visited a first stall.'); if (S.list('bazaar', 'stalls').length >= codes.length) S.award('bazaar-all', '🏮', 'Whole bazaar', 'All ' + codes.length + ' stalls visited'); } } }; });
  function cpos(i) { return { x: GX + 90 + (i % COLS) * 100, y: 120 + Math.floor(i / COLS) * 96 }; }
  P.forEach(function (p, i) { var q = cpos(i); spots.push({ id: 'c' + i, x: q.x, y: q.y + 74, r: 38, label: 'Light a candle for ' + p.name, use: function () {
    $('gd-out').innerHTML = '🕯 <strong>' + S.esc(p.name) + '</strong> · ' + S.esc(p.role || '') + '<br>Born ' + S.esc(p.born || 'Not in the garden file') + ' · Died ' + S.esc(p.date || 'Not in the garden file') + '<br>' + S.esc(p.summary || '') + (p.legacy ? '<br><em>' + S.esc(p.legacy) + '</em>' : '') + (p.source ? '<br><a href="' + S.esc(p.source) + '" rel="noopener">Source</a>' : '');
    if (S.add('garden', 'lit', p.name)) { paint(); S.award('garden-first', '🕯', 'First candle', 'Memorial Garden', 'Lit a candle.'); var n = S.list('garden', 'lit').length; if (n >= 10) S.award('garden-10', '🌙', 'Ten candles', 'Memorial Garden'); if (n >= P.length) S.award('garden-all', '✨', 'Garden aglow', 'All ' + P.length + ' candles lit'); } } }); });
  function glow(c, x, y, r, col) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function back(c, cam, t) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1222'); g.addColorStop(1, '#101a2c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* bazaar: warm tiled square */
    c.fillStyle = '#3a2a1c'; c.fillRect(30, 90, GX - 90, H - 120);
    c.strokeStyle = 'rgba(216,180,106,.08)'; c.lineWidth = 1; for (var tx = 30; tx < GX - 60; tx += 40) { c.beginPath(); c.moveTo(tx, 90); c.lineTo(tx, H - 30); c.stroke(); } for (var ty = 90; ty < H - 30; ty += 40) { c.beginPath(); c.moveTo(30, ty); c.lineTo(GX - 60, ty); c.stroke(); }
    /* string lights across the bazaar */
    for (var row = 0; row < 2; row++) { var yy = 150 + row * 250; c.strokeStyle = 'rgba(216,180,106,.35)'; c.beginPath(); c.moveTo(40, yy); c.quadraticCurveTo(GX / 2, yy + 26, GX - 70, yy); c.stroke(); for (var k = 0; k < 14; k++) { var lx = 60 + k * 64, ly = yy + Math.sin(k / 13 * Math.PI) * 13; glow(c, lx, ly, 16, 'rgba(255,205,120,.55)'); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(lx, ly, 2.5, 0, 7); c.fill(); } }
    codes.forEach(function (cd, i) { var q = spos(i), x = q.x, y = q.y, AW = [['#9c3b2e','#c2584a'],['#b07a26','#d29a3e'],['#2f6b5a','#468a76'],['#7a4a2a','#a06a40'],['#2c4f7a','#40699b'],['#8a5a2a','#b47a3a'],['#3a6a3a','#558a50'],['#a8482e','#cc6a46']][i % 8];
      glow(c, x, y + 70, 110, 'rgba(255,190,110,.20)');
      c.fillStyle = AW[0]; c.fillRect(x - 60, y, 120, 34); c.fillStyle = AW[1]; for (var k = 0; k < 6; k++) c.fillRect(x - 60 + k * 20, y + 34, 10, 14);
      c.fillStyle = '#5a3f26'; c.fillRect(x - 58, y + 48, 116, 46); c.fillStyle = '#7a5634'; c.fillRect(x - 58, y + 48, 116, 8);
      c.fillStyle = '#f5e3b8'; c.font = '600 12px system-ui'; c.textAlign = 'center'; c.fillText(cname(cd).slice(0, 16), x, y - 8); });
    /* hedge and gate between bazaar and garden */
    c.fillStyle = '#16301f'; c.fillRect(GX - 60, 90, 26, 230); c.fillRect(GX - 60, 440, 26, H - 470);
    c.fillStyle = '#d8b46a'; c.fillRect(GX - 66, 314, 38, 8); c.fillRect(GX - 66, 434, 38, 8);
    /* garden lawn, paths and moon */
    c.fillStyle = '#10261c'; c.fillRect(GX - 34, 70, W - GX + 4, H - 100);
    glow(c, W - 140, 40, 160, 'rgba(200,215,255,.10)'); c.fillStyle = '#e8ecf6'; c.beginPath(); c.arc(W - 140, 40, 18, 0, 7); c.fill();
    c.fillStyle = 'rgba(216,200,160,.10)'; for (var r = 0; r < Math.ceil(P.length / COLS); r++) c.fillRect(GX, 120 + r * 96 + 58, COLS * 100 + 40, 34);
    for (var lp = 0; lp < 5; lp++) { var px = GX + 40 + lp * 230, py = H - 46; glow(c, px, py - 34, 70, 'rgba(255,214,140,.25)'); c.fillStyle = '#2b2b2b'; c.fillRect(px - 2, py - 34, 4, 34); c.fillStyle = '#ffe1a0'; c.beginPath(); c.arc(px, py - 36, 5, 0, 7); c.fill(); }
    var lit = S.list('garden', 'lit');
    P.forEach(function (p, i) { var q = cpos(i), on = lit.indexOf(p.name) >= 0;
      if (on) { var f = 1 + Math.sin(t * 6 + i) * .1; glow(c, q.x, q.y + 12, 46 * f, 'rgba(255,200,100,.45)'); }
      c.fillStyle = '#5b6170'; c.fillRect(q.x - 12, q.y + 46, 24, 8);
      c.fillStyle = '#e4ddca'; c.fillRect(q.x - 6, q.y + 20, 12, 28);
      if (on) { var f2 = 1 + Math.sin(t * 6 + i) * .12; c.fillStyle = '#ffb02e'; c.beginPath(); c.ellipse(q.x, q.y + 12, 5, 10 * f2, 0, 0, 7); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(q.x, q.y + 14, 2, 4 * f2, 0, 0, 7); c.fill(); }
      else { c.strokeStyle = '#2b2b2b'; c.beginPath(); c.moveTo(q.x, q.y + 20); c.lineTo(q.x, q.y + 14); c.stroke(); }
      c.fillStyle = on ? '#e9c77a' : '#a9b6cb'; c.font = '600 11px system-ui'; c.textAlign = 'center'; c.fillText(p.name.split(' ').slice(-1)[0].slice(0, 13), q.x, q.y + 70); });
  }
  var solids = [];
  codes.forEach(function (c, i) { var q = spos(i); solids.push({ x: q.x - 60, y: q.y + 40, w: 120, h: 54 }); });
  P.forEach(function (p, i) { var q = cpos(i); solids.push({ x: q.x - 12, y: q.y + 36, w: 24, h: 18 }); });
  solids.push({ x: GX - 60, y: 90, w: 26, h: 230 }, { x: GX - 60, y: 440, w: 26, h: H - 470 });
  /* R2: the moonlit 3D garden is built by room3d-garden.js on these same coordinates; without WebGL the 2D garden above is used */
  function room3d() { var R3 = window.LLL_ROOM3D; if (!R3 || !R3.garden) return {}; return { mood: R3.gardenMood, camPitch: .36, camDist: 8.2, start: { x: 450, y: 400 }, scene3d: function (k) { return R3.garden(k, { people: P, codes: codes, COLS: COLS, spos: spos, cpos: cpos, cname: cname, goods: function (c) { return K[c] || []; }, lit: function () { return S.list('garden', 'lit'); } }); } }; }
  window.LLL_GARDEN_ROAM = X.Roam.create(Object.assign({ canvas: $('gd-cv'), host: $('gd-stage'), world: { w: W, h: H }, start: { x: 480, y: 360 }, bounds: function (x, y) { return x > 44 && x < W - 40 && y > 110 && y < H - 40; }, solids: solids, npcs: [], spots: spots, drawBack: back, zoom: 1.1 }, room3d()));
})();
