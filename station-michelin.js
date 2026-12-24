/* Michelin Chef's Tasting Counter: pick a country, read its technique note (only where we can state it), and "taste" the starred venues in our 33-restaurant curated list. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X.Roam) return;
  var R = window.MICHELIN_RESTAURANTS || [], CH = window.MICHELIN_CHEFS || [];
  var TECH = { France: 'Classical French cooking is built on “mother sauces”. Auguste Escoffier’s Le Guide culinaire (1903) set out the basic sauces; the usual list of five is béchamel, velouté, espagnole, tomato and hollandaise. (Source: Wikipedia, Mother sauce.)', Spain: 'Ferran Adrià developed spherification, which encloses liquids in a thin gel shell; its best-known use was “liquid olives”. (Source: Encyclopaedia Britannica, spherification.)', Denmark: 'The New Nordic Food Manifesto asks cooks to reflect the seasons and to use produce suited to Nordic climates, landscapes and waters. (Source: Nordic Council of Ministers.)' };
  var countries = {}; R.forEach(function (r) { (countries[r.country] = countries[r.country] || []).push(r); });
  var names = Object.keys(countries).sort();
  var chef = function (id) { var c = CH.filter(function (x) { return x.id === id; })[0]; return c ? c.name : 'Not in the curated list'; };
  var W = 900, H = 340;
  var sec = S.mount('station-michelin', S.head('🍽', 'Chef’s Tasting Counter', 'Take a seat at the counter. Choose a country to read its technique note, then taste its starred venues. Our list is a curated sample of ' + R.length + ' restaurants, not the whole guide.') +
    '<div class="st-bar"><strong id="mc-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="mc-bar" style="width:0"></i></span></div><div class="st-stage" id="mc-stage" style="aspect-ratio:900/340"><canvas id="mc-cv" aria-label="A tasting counter with a chef"></canvas></div><div class="st-bar"><label>Country <select id="mc-c"></select></label></div><div class="st-out" id="mc-t"></div><div class="st-grid" id="mc-list" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))"></div><p class="st-note">Star counts and dates are those in the Lab’s checked record (see the Michelin room for the guide edition and date). Technique notes appear only where we can state them plainly.</p>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  $('mc-c').innerHTML = names.map(function (n) { return '<option>' + S.esc(n) + '</option>'; }).join('');
  function tasted() { return S.list('chef', 'tasted'); }
  function paint() { var t = tasted().length; $('mc-count').textContent = t + ' / ' + R.length + ' venues tasted'; $('mc-bar').style.width = (t / R.length * 100) + '%'; }
  function stars(n) { return n ? new Array(n + 1).join('★') : 'No star'; }
  function show() {
    var n = $('mc-c').value, list = (countries[n] || []).slice().sort(function (a, b) { return b.stars - a.stars; }), done = tasted();
    $('mc-t').innerHTML = '<strong>Technique note:</strong> ' + S.esc(TECH[n] || 'Not in the curated list.');
    $('mc-list').innerHTML = list.map(function (r) { var d = done.indexOf(r.id) >= 0; return '<div class="st-chip' + (d ? ' seen' : '') + '" style="cursor:default"><strong>' + S.esc(r.name) + '</strong><br>' + S.esc(r.city) + ' · ' + stars(r.stars) + '<br><small>Chef: ' + S.esc(chef(r.chef)) + (r.opened ? ' · opened ' + S.esc(r.opened) : '') + '</small><br><small>' + S.esc(r.history || '') + '</small><br><button type="button" class="st-btn" data-id="' + S.esc(r.id) + '" style="margin-top:.4rem">' + (d ? '✓ Tasted' : 'Taste') + '</button></div>'; }).join('');
  }
  function taste(id) {
    var r = R.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (S.add('chef', 'tasted', id)) { S.award('chef-first', '🍽', 'First course', 'Chef’s Tasting Counter', 'Tasted a first venue.'); var t = tasted(); if (t.length >= 5) S.award('chef-5', '🥂', 'Five-venue flight', '5 venues tasted'); if (r.stars === 3) S.award('chef-3star', '⭐', 'Three-star table', r.name, 'Tasted a three-star venue.');
      var cs = {}; t.forEach(function (i) { var q = R.filter(function (x) { return x.id === i; })[0]; if (q) cs[q.country] = 1; }); if (Object.keys(cs).length >= 5) S.award('chef-world', '🌍', 'Around the table', '5 countries tasted'); }
    paint(); show();
  }
  $('mc-c').addEventListener('change', show); $('mc-list').addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) taste(b.dataset.id); });
  paint(); show();
  var tree = { start: 'a', nodes: { a: { text: 'Welcome to the counter. I will point you to a country; you taste the venues.', choices: [{ t: 'Surprise me', run: function () { var r = R[Math.floor(Math.random() * R.length)]; $('mc-c').value = r.country; show(); taste(r.id); $('mc-t').innerHTML += '<br>🍽 Chef’s pick: <strong>' + S.esc(r.name) + '</strong> in ' + S.esc(r.city) + '.'; }, end: true }, { t: 'What are the stars?', next: 's' }, { t: 'Goodbye', end: true }] }, s: { text: 'Michelin gives one, two or three stars to restaurants. Three is the top award. Our counter lists the stars recorded in the Lab’s checked data.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } };
  function back(c) {
    var R = window.LLL_ROOM, I = window.LLL_ISO; if (!R || !I) { c.fillStyle = '#1a0f12'; c.fillRect(0, 0, W, H); return; }
    R.wall(c, 0, 0, W, 150, '#4a2d22');
    /* shelves of bottles and copper pans on the back wall */
    c.fillStyle = '#2a170f'; c.fillRect(0, 96, W, 5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, 96, W, 1);
    for (var b = 0; b < 26; b++) { var bx = 14 + b * 34, bc = ['#2e5d3a', '#6b2a2a', '#7a5b1e', '#274b6e'][b % 4]; c.fillStyle = R.lin(c, bx, 66, bx + 12, 66, [[0, I.shade(bc, .2)], [1, I.shade(bc, -.4)]]); c.fillRect(bx, 74, 12, 22); c.fillRect(bx + 4, 64, 4, 11); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(bx + 2, 78, 2, 12); }
    [160, 400, 640].forEach(function (px) { I.shadow(c, px + 4, 142, 26, 4, .3); c.fillStyle = '#9a4a1e'; c.beginPath(); c.arc(px, 122, 18, 0, 7); c.fill(); c.fillStyle = '#d98a45'; c.beginPath(); c.arc(px - 3, 119, 14, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(px - 8, 113, 4, 0, 7); c.fill(); });
    for (var i2 = 0; i2 < 7; i2++) R.pendant(c, 80 + i2 * 125, 0, 34, .3);
    /* kitchen pass with steel shelf and hanging tools */
    c.fillStyle = R.lin(c, 0, 140, 0, 190, [[0, '#7c8790'], [1, '#434b52']]); c.fillRect(0, 142, W, 46); c.fillStyle = '#c9d2d8'; c.fillRect(0, 140, W, 4); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 186, W, 4);
    for (var h = 0; h < 18; h++) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(20 + h * 50, 150, 2, 32); }
    R.counter(c, 0, 186, W, 40);
    R.floor(c, 0, 226, W, H - 226, '#2b1b1e', '#1a0f12');
    for (var s2 = 0; s2 < 6; s2++) { var sx = 110 + s2 * 140; R.stool(c, sx, 262, '#7b1022'); R.plate(c, sx, 200, false); }
    var T = Date.now() / 1000;
    /* table settings: cutlery, folded napkin, wine glass and a candle at every seat */
    for (var s3 = 0; s3 < 6; s3++) {
      var tx = 110 + s3 * 140;
      c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(tx + 4, 211, 34, 6, 0, 0, 7); c.fill();
      c.fillStyle = '#e9edf2'; c.fillRect(tx - 36, 193, 3, 15); c.fillRect(tx + 33, 193, 3, 15); c.fillStyle = '#9aa4ad'; c.fillRect(tx - 33, 193, 1, 15); c.fillRect(tx + 36, 193, 1, 15);
      c.fillStyle = '#f7f2ea'; c.beginPath(); c.moveTo(tx - 52, 208); c.lineTo(tx - 40, 192); c.lineTo(tx - 40, 208); c.closePath(); c.fill(); c.fillStyle = '#d9d2c3'; c.beginPath(); c.moveTo(tx - 52, 208); c.lineTo(tx - 40, 200); c.lineTo(tx - 40, 208); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(tx + 48, 190, 6, 2.4, 0, 0, 7); c.moveTo(tx + 48, 192); c.lineTo(tx + 48, 204); c.moveTo(tx + 42, 205); c.lineTo(tx + 54, 205); c.stroke(); c.fillStyle = 'rgba(140,30,50,.65)'; c.beginPath(); c.ellipse(tx + 48, 191, 5, 1.6, 0, 0, Math.PI); c.fill();
      var cf = .7 + .3 * Math.sin(T * 7 + s3 * 2); c.fillStyle = '#f2e7c9'; c.fillRect(tx + 62, 198, 5, 10); var fg = c.createRadialGradient(tx + 64.5, 195, 0, tx + 64.5, 195, 22); fg.addColorStop(0, 'rgba(255,210,120,' + (.55 * cf) + ')'); fg.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = fg; c.beginPath(); c.arc(tx + 64.5, 195, 22, 0, 7); c.fill(); c.fillStyle = '#ffd37a'; c.beginPath(); c.ellipse(tx + 64.5, 195, 1.6, 3 * cf, 0, 0, 7); c.fill();
    }
    /* chef station: four burners with flickering flames, a steaming stockpot and a heat lamp */
    for (var bn = 0; bn < 4; bn++) {
      var bx2 = 70 + bn * 215; c.fillStyle = '#20262b'; c.fillRect(bx2 - 30, 168, 60, 14); c.fillStyle = '#4b555c'; c.fillRect(bx2 - 30, 166, 60, 3);
      for (var fl = 0; fl < 5; fl++) { var fh = 6 + 4 * Math.sin(T * 9 + fl * 1.7 + bn); c.fillStyle = 'rgba(80,160,255,.9)'; c.beginPath(); c.moveTo(bx2 - 14 + fl * 7 - 2, 166); c.quadraticCurveTo(bx2 - 14 + fl * 7, 166 - fh - 4, bx2 - 14 + fl * 7 + 2, 166); c.fill(); c.fillStyle = 'rgba(255,190,80,.85)'; c.beginPath(); c.moveTo(bx2 - 14 + fl * 7 - 1.2, 166); c.quadraticCurveTo(bx2 - 14 + fl * 7, 166 - fh, bx2 - 14 + fl * 7 + 1.2, 166); c.fill(); }
      if (bn % 2 === 0) { var pg = c.createLinearGradient(bx2 - 22, 0, bx2 + 22, 0); pg.addColorStop(0, '#6b727a'); pg.addColorStop(.35, '#d6dce2'); pg.addColorStop(1, '#4a5057'); c.fillStyle = pg; c.fillRect(bx2 - 22, 142, 44, 24); c.fillStyle = '#2f343a'; c.fillRect(bx2 - 24, 140, 48, 4); for (var sm = 0; sm < 3; sm++) { var ph = (T * .5 + sm * .33 + bn * .2) % 1; c.globalAlpha = .5 * (1 - ph); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx2 + Math.sin(ph * 6 + sm) * 5, 136 - ph * 30, 4 + ph * 6, 0, 7); c.fill(); } c.globalAlpha = 1; }
    }
    [140, 520, 760].forEach(function (lx) { c.fillStyle = '#7a5a2a'; c.fillRect(lx - 1, 100, 2, 30); var hg = c.createRadialGradient(lx, 150, 0, lx, 150, 70); hg.addColorStop(0, 'rgba(255,170,70,.28)'); hg.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = hg; c.beginPath(); c.ellipse(lx, 160, 70, 40, 0, 0, 7); c.fill(); c.fillStyle = '#d98a45'; c.beginPath(); c.ellipse(lx, 130, 16, 5, 0, 0, 7); c.fill(); c.fillStyle = '#ffe6b0'; c.fillRect(lx - 10, 133, 20, 2); });
    /* warm dining-room light: amber pools under each pendant and a soft vignette */
    for (var pj = 0; pj < 7; pj++) { var px2 = 80 + pj * 125, wg = c.createRadialGradient(px2, 36, 0, px2, 150, 130); wg.addColorStop(0, 'rgba(255,196,110,.22)'); wg.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = wg; c.beginPath(); c.moveTo(px2 - 10, 34); c.lineTo(px2 + 10, 34); c.lineTo(px2 + 120, 230); c.lineTo(px2 - 120, 230); c.closePath(); c.fill(); }
    var vg = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,3,6,.42)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  }
  /* R2: the open kitchen is built by room3d-michelin.js on the same coordinates */
  var R3 = window.LLL_ROOM3D, room3d = R3 && R3.chef ? { mood: R3.chefMood, camPitch: .24, camDist: 6.6, camBox: [null, null, -2, null], solids3: R3.chefSolids(), bounds3: R3.chefBounds, groundY: function (x, y) { return y < 205 ? .36 : 0; }, scene3d: R3.chef } : {};
  X.Roam.create(Object.assign({ canvas: $('mc-cv'), host: $('mc-stage'), world: { w: W, h: H }, start: { x: 120, y: 300 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 235 && y < 325; }, solids: [], npcs: [{ id: 'chef', name: 'Chef', role: 'Tasting Counter', x: 450, y: 175, look: { skin: 2, hair: 'none', hairColor: 0, hat: 'cap', outfit: 'labcoat', color: 0, badge: 'star' }, tree: tree }], spots: [], drawBack: back }, room3d));
})();
