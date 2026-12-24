/* Floating Island hub: 21 wings, residents with branching tips and lore, Departures pier, Study Room cottage. */
(function () {
  'use strict';
  var X = window.LLLX, G = window.LLLGFX, WX = window.LLL_WING_EXPERIENCES || [];
  var W = 1700, H = 1300, C = { x: 850, y: 650 }, RX = 700, RY = 520, BW = 210, BH = 140;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wings = WX.map(function (w, i) {
    var t = (-90 + i * 40) * Math.PI / 180, x = Math.round(C.x + 520 * Math.cos(t)), y = Math.round(C.y + 380 * Math.sin(t));
    return { n: i + 1, w: w, x: x, y: y, rect: { x: x - BW / 2, y: y - BH / 2, w: BW, h: BH }, door: { x: x, y: y + BH / 2 }, front: { x: x, y: y + BH / 2 + 38 } };
  });
  var LOOKS = [
    { skin: 1, hair: 'short', hairColor: 4, hat: 'none', outfit: 'labcoat', color: 0, badge: 'none' }, { skin: 3, hair: 'bun', hairColor: 0, hat: 'none', outfit: 'jacket', color: 2, badge: 'compass' },
    { skin: 0, hair: 'long', hairColor: 5, hat: 'beret', outfit: 'tee', color: 1, badge: 'none' }, { skin: 4, hair: 'curly', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 4, badge: 'goggles' },
    { skin: 2, hair: 'short', hairColor: 1, hat: 'explorer', outfit: 'jacket', color: 5, badge: 'backpack' }, { skin: 1, hair: 'short', hairColor: 3, hat: 'cap', outfit: 'hoodie', color: 6, badge: 'none' },
    { skin: 5, hair: 'long', hairColor: 0, hat: 'none', outfit: 'jacket', color: 3, badge: 'star' }, { skin: 2, hair: 'bun', hairColor: 4, hat: 'none', outfit: 'tee', color: 7, badge: 'scarf' },
    { skin: 3, hair: 'short', hairColor: 1, hat: 'beanie', outfit: 'hoodie', color: 2, badge: 'none' }
  ];
  var ROLES = ['Observatory keeper', 'Chronicle guide', 'Gallery host', 'Lab assistant', 'Atlas cartographer', 'Stadium steward', 'Archive keeper', 'Librarian', 'Table host'];
  var NAMES = ['Nova', 'Chrono', 'Muse', 'Quark', 'Atlas', 'Pace', 'Echo', 'Folio', 'Sage'];
  function wingTree(w, name) {
    var rooms = w.w.rooms, tip = rooms[(w.n * 2) % rooms.length], lore = rooms[(w.n * 3 + 1) % rooms.length];
    var nodes = {
      start: { text: 'Welcome to ' + w.w.name + '. ' + w.w.subtitle, choices: [{ t: 'What can I do here?', next: 'rooms' }, { t: 'Give me a tip', next: 'tip' }, { t: 'Tell me about this wing', next: 'lore' }, { t: 'Open the wing', href: 'wing-experiences.html?wing=' + w.n }, { t: 'Goodbye', end: true }] },
      rooms: { text: 'Three rooms to try first:', choices: rooms.slice(0, 3).map(function (r) { return { t: r[0], href: r[1] }; }).concat([{ t: 'Back', next: 'start' }]) },
      tip: { text: 'Tip: ' + tip[0] + '. ' + tip[2], choices: [{ t: 'Take me there', href: tip[1] }, { t: 'Another question', next: 'start' }, { t: 'Goodbye', end: true }] },
      lore: { text: w.w.kicker + '. This wing has ' + rooms.length + ' rooms in all. Try “' + lore[0] + '”: ' + lore[2], choices: [{ t: 'Go there', href: lore[1] }, { t: 'Another question', next: 'start' }, { t: 'Goodbye', end: true }] }
    };
    return { start: 'start', nodes: nodes };
  }
  var npcs = wings.map(function (w, i) { return { id: 'w' + w.n, name: NAMES[i], role: ROLES[i] + ' · Wing ' + w.n, x: w.x + 130, y: w.front.y + 6, look: LOOKS[i], face: -1, tree: wingTree(w) }; });
  var plaza = { x: C.x, y: C.y }, pier = { x: 1500, y: 740 }, cottage = { x: 215, y: 735 };
  npcs.push({ id: 'beam', name: 'Beam', role: 'Guide', x: plaza.x + 70, y: plaza.y + 40, look: { skin: 5, hair: 'none', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 0, badge: 'goggles' }, tree: { start: 'a', nodes: {
    a: { text: 'Hi, I am Beam. I only guide you around this site, so I will never make up facts. Where to?', choices: [{ t: 'Curator Quests', href: 'immersive-questboard.html#curator' }, { t: 'How do I play?', next: 'how' }, { t: 'Open the Visitor Manual', href: 'manual.html' }, { t: 'Goodbye', end: true }] },
    how: { text: 'Walk with the arrow keys or W A S D, or tap. Doors open all 21 wings. Fly from the east pier, collect a free Duty-Free keepsake at the airport, and your Study Room shelf fills up.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } } });
  npcs.push({ id: 'pilot', name: 'Captain Wren', role: 'Departures', x: pier.x - 70, y: pier.y + 70, look: { skin: 2, hair: 'short', hairColor: 0, hat: 'cap', outfit: 'jacket', color: 6, badge: 'star' }, face: 1, tree: { start: 'a', nodes: {
    a: { text: 'Pick a country, get your boarding pass, answer the in-flight trivia, then roam the airport you land at. Every landing earns a one-of-a-kind chop in your Passport.', choices: [{ t: 'Go to Departures', href: 'departures.html' }, { t: 'Fly straight to Singapore Changi', href: 'departures.html?to=sg' }, { t: 'Goodbye', end: true }] } } } });
  npcs.push({ id: 'keeper', name: 'Curio', role: 'Study Room keeper', x: cottage.x + 90, y: cottage.y + 70, look: { skin: 1, hair: 'curly', hairColor: 2, hat: 'none', outfit: 'hoodie', color: 2, badge: 'scarf' }, tree: function () {
    var n = X.trophies().length; return { start: 'a', nodes: { a: { text: n ? 'Your shelf holds ' + n + ' keepsake' + (n === 1 ? '' : 's') + ' and trophies so far. Come on in.' : 'Your shelf is empty so far. Fly somewhere and visit a Duty-Free shop, or finish a Curator Quest, and it fills up.', choices: [{ t: 'Enter the Study Room', href: 'study-room.html' }, { t: 'Goodbye', end: true }] } } }; } });
  var solids = wings.map(function (w) { return w.rect; }).concat([{ x: 785, y: 922, w: 130, h: 36 }, { x: cottage.x - 60, y: cottage.y - 50, w: 120, h: 80 }, { x: pier.x - 60, y: pier.y - 50, w: 120, h: 80 }, { x: plaza.x - 26, y: plaza.y - 22, w: 52, h: 36 }]);
  var spots = wings.map(function (w) { return { id: 'door' + w.n, x: w.door.x, y: w.door.y + 20, r: 52, stand: 34, label: 'Enter ' + w.w.name, use: function () { location.href = 'wing-experiences.html?wing=' + w.n; } }; });
  spots.push({ id: 'cottage', x: cottage.x, y: cottage.y + 40, r: 56, label: 'Enter your Study Room', use: function () { location.href = 'study-room.html'; } });
  spots.push({ id: 'airport', x: pier.x + 130, y: pier.y + 70, r: 56, label: 'Walk Global Airport Terminals', use: function () { location.href = 'airport-terminal.html?code=sg'; } });
  spots.push({ id: 'pier', x: pier.x, y: pier.y + 40, r: 56, label: 'Go to Departures', use: function () { location.href = 'departures.html'; } });
  spots.push({ id: 'birthday', x: plaza.x + 90, y: plaza.y + 40, r: 50, label: 'Open the Birthday Time Capsule', use: function () { location.href = 'birthday.html'; } });
  spots.push({ id: 'languages', x: plaza.x - 180, y: plaza.y + 40, r: 46, label: 'Open World Scripts', use: function () { location.href = 'languages.html'; } });
  spots.push({ id: 'myth', x: plaza.x + 180, y: plaza.y + 40, r: 46, label: 'Open Myth & Legend', use: function () { location.href = 'mythology.html'; } });
  spots.push({ id: 'musicals', x: plaza.x + 90, y: plaza.y + 110, r: 46, label: 'Open Notable Musicals', use: function () { location.href = 'musicals.html'; } });
  spots.push({ id: 'aviation', x: plaza.x - 180, y: plaza.y + 110, r: 46, label: 'Open Aircraft & Airlines', use: function () { location.href = 'aircraft-airlines.html'; } });
  spots.push({ id: 'companies', x: plaza.x, y: plaza.y + 150, r: 46, label: 'Open Iconic Global Companies', use: function () { location.href = 'global-companies.html'; } });
  spots.push({ id: 'military', x: plaza.x + 180, y: plaza.y + 110, r: 46, label: 'Open Military Vehicles & Forces', use: function () { location.href = 'military-vehicles.html'; } });
  spots.push({ id: 'efl', x: plaza.x - 90, y: plaza.y + 110, r: 46, label: 'Open English Football League', use: function () { location.href = 'efl.html'; } });
  spots.push({ id: 'scores', x: plaza.x, y: plaza.y + 110, r: 46, label: 'Open Soundtracks & Scores', use: function () { location.href = 'soundtracks.html'; } });
  spots.push({ id: 'board', x: plaza.x - 90, y: plaza.y + 40, r: 50, label: 'Read the Curator Quest board', use: function () { location.href = 'immersive-questboard.html#curator'; } });

  /* deterministic scenery: grass tufts, trees and streetlights kept clear of buildings, plazas and paths */
  var DECOR = { tufts: [], trees: [], lamps: [] };
  (function () {
    var seed = 20261201; function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - (ax + u * dx), py - (ay + u * dy)); }
    var lines = wings.map(function (w) { return [plaza.x, plaza.y, w.front.x, w.front.y]; }).concat([[plaza.x, plaza.y, pier.x, pier.y + 60], [plaza.x, plaza.y, cottage.x, cottage.y + 50]]);
    var blocks = wings.map(function (w) { return w.rect; }).concat([{ x: 770, y: 905, w: 160, h: 70 }, { x: cottage.x - 60, y: cottage.y - 50, w: 120, h: 80 }, { x: pier.x - 60, y: pier.y - 50, w: 120, h: 80 }, { x: pier.x + 80, y: pier.y + 10, w: 100, h: 110 }]);
    function clear(x, y, m, pm, pr) {
      if (((x - C.x) / (RX - 70)) * ((x - C.x) / (RX - 70)) + ((y - C.y) / (RY - 60)) * ((y - C.y) / (RY - 60)) >= 1) return false;
      if (Math.hypot(x - plaza.x, (y - plaza.y) * (pr > 200 ? .72 : 1)) < (pr || 150)) return false;
      for (var i = 0; i < blocks.length; i++) { var b = blocks[i]; if (x > b.x - m && x < b.x + b.w + m && y > b.y - m - 40 && y < b.y + b.h + m + 40) return false; }
      for (var j = 0; j < lines.length; j++) if (segDist(x, y, lines[j][0], lines[j][1], lines[j][2], lines[j][3]) < pm) return false;
      return true;
    }
    var tries = 0;
    while (DECOR.tufts.length < 260 && tries++ < 4000) { var x = C.x + (rnd() * 2 - 1) * RX, y = C.y + (rnd() * 2 - 1) * RY; if (clear(x, y, 6, 22)) DECOR.tufts.push([Math.round(x), Math.round(y), 0, rnd() < .45 ? 1 : (rnd() < .3 ? 2 : 0)]); }
    tries = 0; while (DECOR.trees.length < 34 && tries++ < 6000) { var tx = C.x + (rnd() * 2 - 1) * RX, ty = C.y + (rnd() * 2 - 1) * RY; if (clear(tx, ty, 34, 44, 250) && DECOR.trees.every(function (o) { return Math.hypot(o.x - tx, o.y - ty) > 62; })) DECOR.trees.push({ x: Math.round(tx), y: Math.round(ty), r: 22 + Math.round(rnd() * 12), pal: rnd() < .3 ? ['#8a5a1f', '#c98a2e', '#f0b94a'] : (rnd() < .35 ? ['#2b6b5a', '#3a9a7d', '#6ad1ad'] : null) }); }
    lines.forEach(function (l, i) { var len = Math.hypot(l[2] - l[0], l[3] - l[1]), nx = -(l[3] - l[1]) / len, ny = (l[2] - l[0]) / len; [.42, .7].forEach(function (u, k) { var side = (k + i) % 2 ? 1 : -1; DECOR.lamps.push({ x: Math.round(l[0] + (l[2] - l[0]) * u + nx * 34 * side), y: Math.round(l[1] + (l[3] - l[1]) * u + ny * 34 * side) }); }); });
    for (var pa = 0; pa < 8; pa++) DECOR.lamps.push({ x: Math.round(plaza.x + Math.cos(pa * Math.PI / 4 + .39) * 122), y: Math.round(plaza.y + Math.sin(pa * Math.PI / 4 + .39) * 122) });
  })();
  var stars = []; for (var i = 0; i < 160; i++) stars.push({ x: (i * 197) % W, y: (i * 389) % H, r: (i % 3) * .5 + .6, p: i * .7 });
  var CLOUDS = [[100, 1150, 150], [900, 1250, 190], [1500, 1180, 160]];
  var clouds = [[200, 1180, 160], [1400, 1230, 200], [820, 1270, 140], [100, 100, 110], [1560, 90, 130]];
  function inside(x, y) { var dx = (x - C.x) / (RX - 24), dy = (y - C.y) / (RY - 20); return dx * dx + dy * dy < 1; }
  function drawBack(c, cam, t, vw, vh) {
    var g = c.createLinearGradient(0, cam.y, 0, cam.y + vh); g.addColorStop(0, '#05081a'); g.addColorStop(1, '#16224a'); c.fillStyle = g; c.fillRect(cam.x - 2, cam.y - 2, vw + 4, vh + 4);
    stars.forEach(function (s) { c.globalAlpha = .45 + .45 * Math.sin(t * 1.4 + s.p) * (RM ? 0 : 1) + (RM ? .2 : 0); c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
    clouds.forEach(function (k) { c.fillStyle = 'rgba(160,190,255,.10)'; var ox = RM ? 0 : Math.sin(t * .2 + k[0]) * 14; c.beginPath(); c.ellipse(k[0] + ox, k[1], k[2], 24, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(k[0] + ox + 40, k[1] - 14, k[2] * .6, 20, 0, 0, 7); c.fill(); });
    /* T14: low horizon haze so the island floats in air rather than on a flat sky */
    var hz = c.createLinearGradient(0, cam.y + vh * .55, 0, cam.y + vh); hz.addColorStop(0, 'rgba(143,189,243,0)'); hz.addColorStop(1, 'rgba(143,189,243,.12)'); c.fillStyle = hz; c.fillRect(cam.x - 2, cam.y + vh * .55, vw + 4, vh * .45 + 2);
    var bob = RM ? 0 : Math.sin(t * .8) * 3; c.save(); c.translate(0, bob);
    // rock underside: layered strata, stalactites, soil lip and three waterfalls
    var under = function () { c.beginPath(); c.ellipse(C.x, C.y + 30, RX, RY, 0, 0, Math.PI); c.lineTo(C.x - RX + 120, C.y + RY + 80); c.quadraticCurveTo(C.x - 300, C.y + RY + 260, C.x - 60, C.y + RY + 330); c.quadraticCurveTo(C.x + 200, C.y + RY + 240, C.x + RX - 140, C.y + RY + 70); c.closePath(); };
    var rg = c.createLinearGradient(0, C.y, 0, C.y + RY + 330); rg.addColorStop(0, '#5b4630'); rg.addColorStop(1, '#161008'); c.fillStyle = rg; under(); c.fill();
    c.save(); under(); c.clip();
    var bands = ['#7a6044', '#5a4632', '#8a7152', '#463525', '#6b5438', '#3a2b1d', '#54402b'];
    for (var bi = 0; bi < 9; bi++) {
      var by = C.y + RY * .55 + bi * 44, wob = 14 + bi * 3;
      c.fillStyle = bands[bi % bands.length]; c.globalAlpha = .62; c.beginPath(); c.moveTo(C.x - RX - 20, by);
      for (var sx = -RX - 20; sx <= RX + 20; sx += 70) c.lineTo(C.x + sx, by + Math.sin(sx * .021 + bi * 1.7) * wob);
      c.lineTo(C.x + RX + 20, by + 30 + bi * 4); c.lineTo(C.x - RX - 20, by + 30 + bi * 4); c.closePath(); c.fill();
      c.globalAlpha = .28; c.fillStyle = '#e6d3a8'; c.beginPath(); c.moveTo(C.x - RX - 20, by);
      for (var sx2 = -RX - 20; sx2 <= RX + 20; sx2 += 70) c.lineTo(C.x + sx2, by + Math.sin(sx2 * .021 + bi * 1.7) * wob);
      c.lineTo(C.x + RX + 20, by + 3); c.lineTo(C.x - RX - 20, by + 3); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    // vertical cracks and ore flecks
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2; [[-480, 20, 90], [-300, 40, 120], [-90, 30, 100], [140, 50, 130], [330, 20, 110], [520, 30, 80]].forEach(function (k) { c.beginPath(); c.moveTo(C.x + k[0], C.y + RY * .7 + k[1]); c.lineTo(C.x + k[0] + 14, C.y + RY * .7 + k[1] + k[2] * .5); c.lineTo(C.x + k[0] - 6, C.y + RY * .7 + k[1] + k[2]); c.stroke(); });
    c.fillStyle = '#9fe0ff'; [[-410, 120], [-130, 190], [210, 160], [420, 100], [-250, 260], [60, 290]].forEach(function (k, i) { c.globalAlpha = .55 + (RM ? 0 : .3 * Math.sin(t * 2 + i)); c.beginPath(); c.moveTo(C.x + k[0], C.y + RY * .62 + k[1] - 7); c.lineTo(C.x + k[0] + 5, C.y + RY * .62 + k[1]); c.lineTo(C.x + k[0], C.y + RY * .62 + k[1] + 7); c.lineTo(C.x + k[0] - 5, C.y + RY * .62 + k[1]); c.closePath(); c.fill(); });
    c.globalAlpha = 1;
    // stalactites
    c.fillStyle = '#2a1f14'; for (var st = -5; st <= 5; st++) { var sxp = C.x + st * 105 + (st % 2) * 20, sy = C.y + RY + 70 - Math.abs(st) * 26; c.beginPath(); c.moveTo(sxp - 24, sy); c.lineTo(sxp + 24, sy); c.lineTo(sxp + 4 * (st % 3), sy + 70 + (st % 3) * 28 - Math.abs(st) * 6); c.closePath(); c.fill(); }
    c.restore();
    // waterfalls from the rim (animated streaks, mist at the foot)
    [[-.42, 190], [.18, 260], [.52, 170]].forEach(function (wf, wi) {
      var wx = C.x + RX * Math.cos(Math.PI * (.5 + wf[0] * .5)) * .98, wy = C.y + 30 + RY * Math.sin(Math.PI * (.5 + wf[0] * .5)) - 8, len = wf[1];
      var wg2 = c.createLinearGradient(0, wy, 0, wy + len); wg2.addColorStop(0, 'rgba(190,235,255,.95)'); wg2.addColorStop(1, 'rgba(120,190,240,0)');
      c.fillStyle = wg2; c.beginPath(); c.moveTo(wx - 15, wy); c.lineTo(wx + 15, wy); c.lineTo(wx + 9, wy + len); c.lineTo(wx - 9, wy + len); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; for (var sk = 0; sk < 4; sk++) { var off = RM ? sk * 20 : ((t * 90 + sk * 47 + wi * 31) % len); c.globalAlpha = 1 - off / len; c.beginPath(); c.moveTo(wx - 9 + sk * 6, wy + off); c.lineTo(wx - 9 + sk * 6, wy + off + 22); c.stroke(); }
      c.globalAlpha = .35; c.fillStyle = '#d8f1ff'; c.beginPath(); c.ellipse(wx, wy + len, 42, 14, 0, 0, 7); c.fill(); c.globalAlpha = 1;
    });
    // directional light on the cliff: lit west flank, shaded east flank, hanging moss and root drips
    var lg = c.createLinearGradient(C.x - RX, 0, C.x + RX, 0); lg.addColorStop(0, 'rgba(255,225,170,.26)'); lg.addColorStop(.45, 'rgba(255,225,170,0)'); lg.addColorStop(.6, 'rgba(0,0,10,.05)'); lg.addColorStop(1, 'rgba(0,0,12,.46)');
    c.save(); under(); c.clip(); c.fillStyle = lg; c.fillRect(C.x - RX - 40, C.y, RX * 2 + 80, RY + 340);
    c.strokeStyle = 'rgba(255,236,190,.35)'; c.lineWidth = 2; for (var hb = 0; hb < 6; hb++) { c.beginPath(); c.moveTo(C.x - RX + 20 + hb * 14, C.y + RY * .55 + hb * 44); c.lineTo(C.x - RX * .45, C.y + RY * .62 + hb * 44 + Math.sin(hb) * 8); c.stroke(); }
    c.restore();
    c.fillStyle = '#2f7a4a'; for (var mv = -9; mv <= 9; mv++) { var mx = C.x + mv * 68 + (mv % 2) * 12, my = C.y + 30 + Math.sqrt(Math.max(0, 1 - Math.pow(mv * 68 / RX, 2))) * RY - 6, ml = 20 + ((mv * 7) & 15) * 2; c.beginPath(); c.moveTo(mx - 9, my); c.quadraticCurveTo(mx - 4, my + ml * .6, mx - 1 + Math.sin(t + mv) * (RM ? 0 : 2), my + ml); c.quadraticCurveTo(mx + 5, my + ml * .6, mx + 9, my); c.closePath(); c.fill(); }
    // satellite rock islets with glowing light-bridges
    var isl = [[-1010, -120, 150, 48], [1010, 150, 140, 44], [60, -700, 120, 38]];
    isl.forEach(function (k, ii) {
      var ix = C.x + k[0] * .62, iy = C.y + k[1] * .62 + (RM ? 0 : Math.sin(t * .9 + ii * 2) * 4), rx2 = k[2] * .8, ry2 = k[3] * .8;
      var ux = Math.sign(ix - C.x), vx = C.x + ux * (RX - 6), vy = C.y + Math.max(-RY * .6, Math.min(RY * .6, (iy - C.y) * .8));
      if (ii === 2) { vx = C.x; vy = C.y - RY + 8; }
      // glowing bridge deck
      var ex = ii === 2 ? ix : ix - ux * rx2 * .8, ey = ii === 2 ? iy + ry2 * .9 : iy, mxp = (vx + ex) / 2, myp = Math.min(vy, ey) - 26;
      c.save(); c.lineCap = 'round'; var gl = .5 + (RM ? .3 : .3 * Math.sin(t * 2 + ii));
      c.strokeStyle = 'rgba(120,230,255,' + (.18 + gl * .25) + ')'; c.lineWidth = 22; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(mxp, myp, ex, ey); c.stroke();
      c.strokeStyle = '#cfefff'; c.lineWidth = 9; c.beginPath(); c.moveTo(vx, vy); c.quadraticCurveTo(mxp, myp, ex, ey); c.stroke();
      c.strokeStyle = 'rgba(40,120,170,.55)'; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(vx, vy + 2); c.quadraticCurveTo(mxp, myp + 2, ex, ey + 2); c.stroke(); c.restore();
      // islet rock and grass
      var ig = c.createLinearGradient(0, iy, 0, iy + ry2 * 3); ig.addColorStop(0, '#6b543a'); ig.addColorStop(1, '#1a120a'); c.fillStyle = ig; c.beginPath(); c.ellipse(ix, iy + 6, rx2, ry2, 0, 0, Math.PI); c.lineTo(ix + rx2 * .3, iy + ry2 * 2.6); c.lineTo(ix - rx2 * .2, iy + ry2 * 3.2); c.lineTo(ix - rx2, iy + 6); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,225,170,.22)'; c.beginPath(); c.ellipse(ix - rx2 * .4, iy + 12, rx2 * .5, ry2 * .6, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#3d8f5c'; c.beginPath(); c.ellipse(ix, iy, rx2, ry2, 0, 0, 7); c.fill(); c.fillStyle = '#58b07a'; c.beginPath(); c.ellipse(ix - 6, iy - 4, rx2 * .8, ry2 * .7, 0, 0, 7); c.fill();
      c.fillStyle = '#6b4a2b'; c.fillRect(ix - 2, iy - 24, 4, 24); c.fillStyle = ['#7fd58c', '#9be07a', '#6fd0a8'][ii]; c.beginPath(); c.arc(ix, iy - 30, 15, 0, 7); c.arc(ix - 10, iy - 22, 11, 0, 7); c.arc(ix + 10, iy - 22, 11, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(ix - 5, iy - 34, 7, 0, 7); c.fill();
    });
    // pond with ripples and a lily pad
    c.fillStyle = '#c9b48a'; c.beginPath(); c.ellipse(850, 940, 84, 36, 0, 0, 7); c.fill();
    var pg = c.createRadialGradient(840, 932, 6, 850, 940, 76); pg.addColorStop(0, '#9fe6ff'); pg.addColorStop(.6, '#3e9ad0'); pg.addColorStop(1, '#1d5f96'); c.fillStyle = pg; c.beginPath(); c.ellipse(850, 940, 74, 29, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.5; for (var rp = 0; rp < 3; rp++) { var ph3 = RM ? rp * .3 : ((t * .35 + rp * .33) % 1); c.globalAlpha = .8 * (1 - ph3); c.beginPath(); c.ellipse(850 + (rp - 1) * 18, 940 + (rp % 2) * 4, 8 + ph3 * 36, 3 + ph3 * 13, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
    c.fillStyle = '#3fa05e'; c.beginPath(); c.ellipse(878, 946, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = '#ffd1e8'; c.beginPath(); c.arc(878, 944, 2.4, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(826, 931, 18, 3, -.2, 0, 7); c.fill();
    // soil lip and grass top
    c.fillStyle = '#6b4f33'; c.beginPath(); c.ellipse(C.x, C.y + 8, RX + 4, RY + 6, 0, 0, 7); c.fill();
    c.fillStyle = '#8a6a44'; c.beginPath(); c.ellipse(C.x, C.y + 3, RX + 2, RY + 2, 0, 0, 7); c.fill();
    c.fillStyle = '#1f5a3c'; c.beginPath(); c.ellipse(C.x, C.y, RX, RY, 0, 0, 7); c.fill();
    var gg = c.createRadialGradient(C.x, C.y - 60, 60, C.x, C.y, RX); gg.addColorStop(0, '#3d8f5c'); gg.addColorStop(1, '#1b4f36'); c.fillStyle = gg; c.beginPath(); c.ellipse(C.x, C.y, RX - 14, RY - 12, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(122,214,150,.55)'; c.lineWidth = 3; c.beginPath(); c.ellipse(C.x, C.y - 1, RX - 8, RY - 7, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
    // grass tufts and wildflowers (deterministic)
    DECOR.tufts.forEach(function (k) { c.strokeStyle = k[3] ? '#58b07a' : '#2c7a4f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(k[0] - 3, k[1]); c.lineTo(k[0] - 4, k[1] - 7); c.moveTo(k[0], k[1]); c.lineTo(k[0], k[1] - 9); c.moveTo(k[0] + 3, k[1]); c.lineTo(k[0] + 5, k[1] - 6); c.stroke(); if (k[3] === 2) { c.fillStyle = ['#ffd166', '#ff9fb2', '#b8a1ff'][k[0] % 3]; c.beginPath(); c.arc(k[0], k[1] - 10, 2.4, 0, 7); c.fill(); } });
    // paths
    c.strokeStyle = '#c9b48a'; c.lineWidth = 34; c.lineCap = 'round'; wings.forEach(function (w) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(w.front.x, w.front.y); c.stroke(); });
    [[pier.x, pier.y + 60], [cottage.x, cottage.y + 50]].forEach(function (p) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(p[0], p[1]); c.stroke(); });
    c.strokeStyle = '#e0cfa3'; c.lineWidth = 28; wings.forEach(function (w) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(w.front.x, w.front.y); c.stroke(); });
    [[pier.x, pier.y + 60], [cottage.x, cottage.y + 50]].forEach(function (p) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(p[0], p[1]); c.stroke(); });
    c.save(); c.setLineDash([7, 9]); c.strokeStyle = 'rgba(120,96,58,.45)'; c.lineWidth = 22; wings.forEach(function (w) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(w.front.x, w.front.y); c.stroke(); }); c.lineWidth = 8; wings.forEach(function (w) { c.beginPath(); c.moveTo(plaza.x, plaza.y); c.lineTo(w.front.x, w.front.y); c.stroke(); }); c.restore();
    // cobbled plaza: tiled rings, a gold inlay and a compass rose
    c.fillStyle = '#d8c79c'; c.beginPath(); c.arc(plaza.x, plaza.y, 110, 0, 7); c.fill();
    c.strokeStyle = 'rgba(110,86,50,.38)'; c.lineWidth = 1.5; for (var pr = 38; pr <= 104; pr += 13) { c.beginPath(); c.arc(plaza.x, plaza.y, pr, 0, 7); c.stroke(); var seg = Math.round(pr / 5); for (var pa = 0; pa < seg; pa++) { var an = (pa + (pr % 2) * .5) / seg * 6.2832; c.beginPath(); c.moveTo(plaza.x + Math.cos(an) * (pr - 13), plaza.y + Math.sin(an) * (pr - 13)); c.lineTo(plaza.x + Math.cos(an) * pr, plaza.y + Math.sin(an) * pr); c.stroke(); } }
    c.strokeStyle = '#D4AF37'; c.lineWidth = 4; c.beginPath(); c.arc(plaza.x, plaza.y, 110, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(plaza.x, plaza.y, 98, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(212,175,55,.7)'; c.lineWidth = 3; for (var ca = 0; ca < 8; ca++) { var cr = ca % 2 ? 60 : 92, cx2 = Math.cos(ca * Math.PI / 4), cy2 = Math.sin(ca * Math.PI / 4); c.beginPath(); c.moveTo(plaza.x + cx2 * 44, plaza.y + cy2 * 44); c.lineTo(plaza.x + cx2 * cr, plaza.y + cy2 * cr); c.stroke(); }
    c.restore();
  }
  function drawFront(c, cam, t) {
    // a four-engine airliner crosses the sky above the island (its shadow falls on the grass)
    var ft = RM ? .5 : (t * .035) % 1, fx = -200 + ft * (W + 400), fy = 120 + ft * 160;
    c.save(); c.globalAlpha = .22; c.translate(40, 70); G.airliner(c, fx, fy, 140, Math.PI / 2 + .3, { engines: 4, body: '#000', accent: '#000' }); c.restore();
    G.airliner(c, fx, fy, 140, Math.PI / 2 + .3, { engines: 4, accent: '#ff4fa0', t: t });
    // drifting cloud shadows over the grass and soft puffy cloud banks in front of the cliffs
    CLOUDS.forEach(function (k, i) { var dx = RM ? 0 : ((t * (8 + i * 3) + k[0]) % (W + 600)) - 300; c.save(); c.globalAlpha = .13; c.fillStyle = '#05142a'; c.beginPath(); c.ellipse(dx, k[1] * .45 + 330, k[2] * .8, k[2] * .22, 0, 0, 7); c.fill(); c.restore(); });
    CLOUDS.forEach(function (k, i) { var dx = RM ? k[0] : ((t * (10 + i * 4) + k[0]) % (W + 700)) - 350, dy = k[1] + (RM ? 0 : Math.sin(t * .3 + i) * 6), r = k[2] * .5; c.save(); c.globalAlpha = .55; var puffs = [[0, 0, 1], [r * .9, -r * .25, .8], [-r * .9, -r * .15, .75], [r * 1.7, r * .05, .6], [-r * 1.7, r * .1, .55]]; puffs.forEach(function (q) { var g = c.createRadialGradient(dx + q[0] - 8, dy + q[1] - 10, 2, dx + q[0], dy + q[1], r * q[2]); g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'rgba(170,196,240,.15)'); c.fillStyle = g; c.beginPath(); c.arc(dx + q[0], dy + q[1], r * q[2], 0, 7); c.fill(); }); c.restore(); });
  }

  function shade(h, f) { var m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return h; var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function k(v) { return Math.round(f <= 1 ? v * f : v + (255 - v) * (f - 1)); } return 'rgb(' + k(r) + ',' + k(g) + ',' + k(b) + ')'; }
  var ROOFS = ['dome', 'clock', 'marquee', 'lab', 'globe', 'stadium', 'statue', 'library', 'diner'];
  function topper(c, x, y, w, col, kind, t) {
    var cx = x + w / 2 + 14, yt = y - 34, pulse = RM ? .8 : .55 + .45 * Math.sin(t * 3);
    function glow(px, py, r, col2) { var g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col2); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); }
    if (kind === 'dome') {
      c.fillStyle = shade(col, .6); c.beginPath(); c.ellipse(cx, yt, 62, 14, 0, 0, 7); c.fill();
      var g = c.createRadialGradient(cx - 18, yt - 40, 6, cx, yt - 18, 66); g.addColorStop(0, '#f4fdff'); g.addColorStop(.45, shade(col, 1.3)); g.addColorStop(1, shade(col, .55));
      c.fillStyle = g; c.beginPath(); c.moveTo(cx - 56, yt); c.bezierCurveTo(cx - 56, yt - 74, cx + 56, yt - 74, cx + 56, yt); c.closePath(); c.fill();
      c.fillStyle = '#0b1530'; c.beginPath(); c.moveTo(cx - 8, yt - 52); c.lineTo(cx + 8, yt - 52); c.lineTo(cx + 12, yt - 6); c.lineTo(cx - 12, yt - 6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.4; [-30, 30].forEach(function (d) { c.beginPath(); c.moveTo(cx, yt - 55); c.quadraticCurveTo(cx + d * 1.4, yt - 30, cx + d * 1.8, yt - 3); c.stroke(); });
      c.fillStyle = '#e9f3ff'; c.fillRect(cx - 1.5, yt - 70, 3, 14); glow(cx, yt - 72, 9, 'rgba(255,120,120,' + pulse + ')'); c.fillStyle = '#ff7a7a'; c.beginPath(); c.arc(cx, yt - 72, 3, 0, 7); c.fill();
    } else if (kind === 'clock') {
      c.fillStyle = shade(col, .95); c.fillRect(cx - 26, yt - 92, 52, 92); c.fillStyle = shade(col, .55); c.beginPath(); c.moveTo(cx + 26, yt - 92); c.lineTo(cx + 38, yt - 100); c.lineTo(cx + 38, yt - 8); c.lineTo(cx + 26, yt); c.closePath(); c.fill();
      c.fillStyle = shade(col, .5); c.beginPath(); c.moveTo(cx - 32, yt - 92); c.lineTo(cx, yt - 138); c.lineTo(cx + 32, yt - 92); c.closePath(); c.fill(); c.fillStyle = shade(col, .8); c.beginPath(); c.moveTo(cx, yt - 138); c.lineTo(cx + 32, yt - 92); c.lineTo(cx + 40, yt - 98); c.closePath(); c.fill();
      c.fillStyle = '#fff6dd'; c.strokeStyle = '#3b2a12'; c.lineWidth = 3; c.beginPath(); c.arc(cx, yt - 64, 17, 0, 7); c.fill(); c.stroke();
      var a = RM ? 1 : t * .4; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, yt - 64); c.lineTo(cx + Math.sin(a) * 11, yt - 64 - Math.cos(a) * 11); c.moveTo(cx, yt - 64); c.lineTo(cx + Math.sin(a / 12) * 7, yt - 64 - Math.cos(a / 12) * 7); c.stroke();
      c.fillStyle = '#ffd166'; c.fillRect(cx - 1.5, yt - 150, 3, 14); glow(cx, yt - 150, 9, 'rgba(255,209,102,' + pulse + ')');
    } else if (kind === 'marquee') {
      c.fillStyle = '#2b1740'; c.fillRect(cx - 62, yt - 62, 124, 40); c.strokeStyle = shade(col, 1.2); c.lineWidth = 3; c.strokeRect(cx - 62, yt - 62, 124, 40);
      c.font = '700 26px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = '#ffe6f3'; c.fillText('SHOW', cx, yt - 33);
      for (var bi = 0; bi < 12; bi++) { var on = RM ? bi % 2 : (Math.floor(t * 3) + bi) % 2; c.fillStyle = on ? '#ffd166' : '#8a6b2c'; c.beginPath(); c.arc(cx - 56 + bi * 10.2, yt - 62, 2.4, 0, 7); c.arc(cx - 56 + bi * 10.2, yt - 22, 2.4, 0, 7); c.fill(); }
      c.fillStyle = '#ffd1ea'; c.font = '700 20px system-ui'; c.fillText('★', cx - 76, yt - 40); c.fillText('★', cx + 76, yt - 40);
      c.fillStyle = shade(col, .6); c.fillRect(cx - 50, yt - 22, 6, 22); c.fillRect(cx + 44, yt - 22, 6, 22);
    } else if (kind === 'lab') {
      c.fillStyle = '#dff7ea'; c.fillRect(cx - 30, yt - 70, 8, 70); c.fillStyle = shade('#6fd6a0', .6); c.fillRect(cx - 22, yt - 70, 3, 70);
      glow(cx - 26, yt - 76, 13, 'rgba(255,100,100,' + pulse + ')'); c.fillStyle = '#ff7a7a'; c.beginPath(); c.arc(cx - 26, yt - 76, 4, 0, 7); c.fill();
      c.fillStyle = 'rgba(190,255,225,.75)'; c.strokeStyle = '#eafff5'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + 22, yt - 4); c.lineTo(cx + 38, yt - 40); c.lineTo(cx + 62, yt - 40); c.lineTo(cx + 78, yt - 4); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(80,230,160,.9)'; c.beginPath(); c.moveTo(cx + 28, yt - 6); c.lineTo(cx + 40, yt - 26); c.lineTo(cx + 60, yt - 26); c.lineTo(cx + 72, yt - 6); c.closePath(); c.fill();
      for (var q = 0; q < 3; q++) { var ph = RM ? q * .3 : ((t * .5 + q * .33) % 1); c.globalAlpha = 1 - ph; c.fillStyle = '#e9fff4'; c.beginPath(); c.arc(cx + 50 + Math.sin(ph * 6 + q) * 4, yt - 44 - ph * 34, 3 + ph * 4, 0, 7); c.fill(); } c.globalAlpha = 1;
    } else if (kind === 'globe') {
      c.fillStyle = '#6a5b3e'; c.fillRect(cx - 7, yt - 18, 14, 18); c.fillStyle = shade(col, 1.2); c.fillRect(cx - 18, yt - 5, 36, 5);
      var gg = c.createRadialGradient(cx - 12, yt - 62, 4, cx, yt - 48, 36); gg.addColorStop(0, '#9fd8ff'); gg.addColorStop(.6, '#3f9be0'); gg.addColorStop(1, '#16457a'); c.fillStyle = gg; c.beginPath(); c.arc(cx, yt - 48, 32, 0, 7); c.fill();
      c.fillStyle = '#58b868'; c.beginPath(); c.moveTo(cx - 20, yt - 62); c.quadraticCurveTo(cx - 6, yt - 72, cx + 2, yt - 56); c.quadraticCurveTo(cx - 6, yt - 46, cx - 16, yt - 50); c.closePath(); c.fill(); c.beginPath(); c.moveTo(cx + 8, yt - 44); c.quadraticCurveTo(cx + 24, yt - 50, cx + 22, yt - 34); c.quadraticCurveTo(cx + 12, yt - 30, cx + 8, yt - 44); c.fill();
      c.strokeStyle = 'rgba(255,230,160,.85)'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, yt - 48, 44, 11, -.3 + (RM ? 0 : Math.sin(t * .6) * .08), 0, 7); c.stroke();
    } else if (kind === 'stadium') {
      c.fillStyle = '#e9e1b0'; c.beginPath(); c.ellipse(cx, yt + 4, 74, 18, 0, 0, 7); c.fill(); c.fillStyle = '#4fb36b'; c.beginPath(); c.ellipse(cx, yt + 4, 52, 11, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx, yt + 4, 8, 3, 0, 0, 7); c.moveTo(cx, yt - 6); c.lineTo(cx, yt + 14); c.stroke();
      [[-70, 0], [70, 0], [-30, -14], [30, -14]].forEach(function (p) { c.strokeStyle = '#e8edf9'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cx + p[0], yt + p[1] + 4); c.lineTo(cx + p[0], yt + p[1] - 46); c.stroke(); glow(cx + p[0], yt + p[1] - 50, 14, 'rgba(255,240,170,' + (.6 + pulse * .3) + ')'); c.fillStyle = '#fff6c0'; c.fillRect(cx + p[0] - 6, yt + p[1] - 54, 12, 5); });
    } else if (kind === 'statue') {
      c.fillStyle = shade(col, .8); c.fillRect(cx - 18, yt - 22, 36, 22); c.fillStyle = shade(col, 1.25); c.fillRect(cx - 22, yt - 26, 44, 5);
      c.fillStyle = '#e9e0ff'; c.beginPath(); c.moveTo(cx - 12, yt - 26); c.lineTo(cx - 7, yt - 62); c.lineTo(cx + 7, yt - 62); c.lineTo(cx + 12, yt - 26); c.closePath(); c.fill(); c.fillStyle = '#f5e7ff'; c.beginPath(); c.arc(cx, yt - 70, 8, 0, 7); c.fill();
      c.strokeStyle = '#e9e0ff'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx + 6, yt - 58); c.lineTo(cx + 22, yt - 84); c.stroke(); glow(cx + 24, yt - 88, 12, 'rgba(255,220,120,' + pulse + ')'); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(cx + 24, yt - 88, 4, 0, 7); c.fill();
    } else if (kind === 'library') {
      c.fillStyle = shade(col, 1.1); c.beginPath(); c.moveTo(cx - 70, yt); c.lineTo(cx, yt - 52); c.lineTo(cx + 70, yt); c.closePath(); c.fill(); c.fillStyle = shade(col, .6); c.beginPath(); c.moveTo(cx, yt - 52); c.lineTo(cx + 70, yt); c.lineTo(cx + 14, yt); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.globalAlpha = .6; for (var cl = 0; cl < 5; cl++) c.fillRect(cx - 52 + cl * 26, yt - 6, 6, 6); c.globalAlpha = 1;
      c.fillStyle = '#0b1530'; c.beginPath(); c.arc(cx, yt - 22, 8, 0, 7); c.fill(); glow(cx, yt - 22, 14, 'rgba(255,230,150,' + (.4 + pulse * .3) + ')');
      c.fillStyle = '#fff'; c.fillRect(cx - 1, yt - 74, 2, 24); c.fillStyle = col; c.beginPath(); c.moveTo(cx + 1, yt - 74); c.lineTo(cx + 18 + (RM ? 0 : Math.sin(t * 3) * 3), yt - 69); c.lineTo(cx + 1, yt - 64); c.fill();
    } else if (kind === 'diner') {
      c.fillStyle = '#8a4b3a'; c.fillRect(cx + 34, yt - 40, 14, 40); c.fillStyle = '#a65f4c'; c.fillRect(cx + 32, yt - 44, 18, 5);
      for (var sp = 0; sp < 3; sp++) { var ph2 = RM ? sp * .3 : ((t * .45 + sp * .33) % 1); c.globalAlpha = .7 * (1 - ph2); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx + 41 + Math.sin(ph2 * 5 + sp) * 5, yt - 50 - ph2 * 34, 5 + ph2 * 6, 0, 7); c.fill(); } c.globalAlpha = 1;
      for (var z = 0; z < 8; z++) { c.fillStyle = z % 2 ? '#fff' : '#ff6b6b'; c.fillRect(x + 4 + z * (w - 8) / 8, y + 6, (w - 8) / 8, 18); c.beginPath(); c.arc(x + 4 + z * (w - 8) / 8 + (w - 8) / 16, y + 24, (w - 8) / 16, 0, Math.PI); c.fill(); }
      c.fillStyle = '#ffe9a8'; c.font = '700 13px Georgia,serif'; c.textAlign = 'center'; c.fillText('OPEN', cx - 30, yt - 8);
    }
  }
  function bldg(c, x, y, w, h, col, glyph, label, kind, t) {
    if (window.LLL_STUDIO) window.LLL_STUDIO.contact(c, x + w / 2 + 6, y + h + 6, w * .62, 14, .4); /* T14 contact shadow */
    c.fillStyle = 'rgba(0,0,0,.27)'; c.beginPath(); c.moveTo(x + w + 14, y - 34); c.lineTo(x + w + 78, y - 8); c.lineTo(x + w + 70, y + h + 22); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    if (window.LLL_ISO) { window.LLL_ISO.box(c, x, y, w, h, 16, '#27304d', col); c.fillStyle = col; c.globalAlpha = .4; c.fillRect(x, y, w, h); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x, y + h - 6, w, 6); }
    else { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + w / 2, y + h + 4, w / 2 + 10, 12, 0, 0, 7); c.fill();
    c.fillStyle = '#27304d'; c.fillRect(x, y, w, h); c.fillStyle = col; c.globalAlpha = .4; c.fillRect(x, y, w, h); c.globalAlpha = 1; }
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 14, y - 34); c.lineTo(x + w + 14, y - 34); c.lineTo(x + w + 10, y); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y, w, 7);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x + w / 2 - 24, y + h, 48, 4); c.fillStyle = '#0B1021'; c.fillRect(x + w / 2 - 17, y + h - 52, 34, 52); c.fillStyle = col; c.fillRect(x + w / 2 - 17, y + h - 56, 34, 4);
    // roof tiles, ridge highlight and chimney
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (var rt = 1; rt < 4; rt++) { c.beginPath(); c.moveTo(x - 10 + rt * 3, y - rt * 8.5); c.lineTo(x + w + 10 + rt * 1, y - rt * 8.5); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(x + 12, y - 34, w, 2.5);
    c.fillStyle = '#3a2f3a'; c.fillRect(x + w - 40, y - 52, 14, 20); c.fillStyle = '#54475a'; c.fillRect(x + w - 42, y - 54, 18, 4);
    // framed windows with mullions and a warm glow, and a stone plinth
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 2, y + h - 8, w + 4, 8); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(x - 2, y + h - 8, w + 4, 2);
    [[x + 22, y + 24], [x + w - 54, y + 24]].forEach(function (p) { c.fillStyle = '#12172b'; c.fillRect(p[0] - 3, p[1] - 3, 38, 32); var wgl = c.createLinearGradient(0, p[1], 0, p[1] + 26); wgl.addColorStop(0, '#fff6c9'); wgl.addColorStop(1, '#f2c66b'); c.globalAlpha = .88; c.fillStyle = wgl; c.fillRect(p[0], p[1], 32, 26); c.globalAlpha = 1; c.fillStyle = '#12172b'; c.fillRect(p[0] + 15, p[1], 2, 26); c.fillRect(p[0], p[1] + 12, 32, 2); c.fillStyle = col; c.fillRect(p[0] - 4, p[1] + 28, 40, 3); });
    // door arch with steps and lantern
    c.fillStyle = '#12172b'; c.beginPath(); c.arc(x + w / 2, y + h - 52, 21, Math.PI, 0); c.lineTo(x + w / 2 + 21, y + h - 52); c.lineTo(x + w / 2 - 21, y + h - 52); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + w / 2 - 26, y + h - 4, 52, 4); c.fillRect(x + w / 2 - 30, y + h - 1, 60, 3);
    c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(x + w / 2 + 28, y + h - 36, 3, 0, 7); c.fill(); c.beginPath(); c.arc(x + w / 2 - 28, y + h - 36, 3, 0, 7); c.fill();
    // east face (second plane), bevel highlights and a coping line
    c.fillStyle = shade(col, .55); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + 14, y - 34); c.lineTo(x + w + 14, y + h - 34); c.lineTo(x + w, y + h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.25)'; for (var wr = 0; wr < 3; wr++) { c.beginPath(); c.moveTo(x + w + 2, y + 22 + wr * 38 - 2); c.lineTo(x + w + 12, y + 22 + wr * 38 - 30 + 18); c.lineTo(x + w + 12, y + 22 + wr * 38 - 12 + 18); c.lineTo(x + w + 2, y + 22 + wr * 38 + 14); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y); c.lineTo(x - 10, y); c.moveTo(x - 10, y); c.lineTo(x + 14, y - 34); c.lineTo(x + w + 14, y - 34); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + w, y + h); c.lineTo(x + w, y); c.lineTo(x + w + 14, y - 34); c.stroke();
    c.fillStyle = shade(col, 1.25); c.globalAlpha = .55; c.beginPath(); c.moveTo(x + 6, y - 28); c.lineTo(x + 18, y - 31); c.lineTo(x + w + 6, y - 31); c.lineTo(x + w - 4, y - 24); c.closePath(); c.fill(); c.globalAlpha = 1;
    if (kind) topper(c, x, y, w, col, kind, t || 0);
    c.font = '700 20px Georgia,serif'; c.textAlign = 'center'; c.fillStyle = col; c.fillText(glyph, x + w / 2, y - (kind ? 0 : 12) - (kind ? 0 : 0) + (kind ? 24 : 0));
    c.font = '700 12px system-ui,sans-serif'; var tw = c.measureText(label).width + 14; c.fillStyle = 'rgba(11,16,33,.88)'; c.fillRect(x + w / 2 - tw / 2, y + h + 12, tw, 18); c.fillStyle = '#eaf0ff'; c.fillText(label, x + w / 2, y + h + 25);
  }
  function items(t) {
    var out = [];
    wings.forEach(function (w) { out.push({ y: w.rect.y + w.rect.h, draw: function (c) { bldg(c, w.rect.x, w.rect.y, w.rect.w, w.rect.h, w.w.color, w.w.symbol || w.w.mark, w.n + ' · ' + w.w.name, ROOFS[w.n - 1], t); } }); });
    out.push({ y: cottage.y + 30, draw: function (c) { bldg(c, cottage.x - 60, cottage.y - 50, 120, 80, '#D4AF37', '✎', 'Study Room'); } });
    out.push({ y: pier.y + 30, draw: function (c) { bldg(c, pier.x - 60, pier.y - 50, 120, 80, '#45e8d6', '✈', 'Departures'); c.fillStyle = '#6b5a3a'; c.fillRect(pier.x - 30, pier.y + 34, 60, 40); } });
    out.push({ y: pier.y + 71, draw: function (c) { var x = pier.x + 130, y = pier.y + 70; c.fillStyle = '#5a4322'; c.fillRect(x - 40, y + 8, 80, 36); c.fillStyle = '#f2e6c4'; c.fillRect(x - 35, y + 13, 70, 26); c.fillStyle = '#0B1021'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.fillText('✈ AIRPORT', x, y + 25); c.fillText('CHANGI + JEWEL', x, y + 35); } });
    out.push({ y: plaza.y + 10, draw: function (c) { c.fillStyle = '#8fb8d8'; c.beginPath(); c.ellipse(plaza.x, plaza.y, 40, 20, 0, 0, 7); c.fill(); c.fillStyle = '#cfe8ff'; var h = RM ? 0 : Math.sin(t * 3) * 3; c.fillRect(plaza.x - 3, plaza.y - 30 + h, 6, 30); c.fillStyle = '#D4AF37'; c.beginPath(); c.arc(plaza.x, plaza.y - 34 + h, 7, 0, 7); c.fill(); } });
    out.push({ y: plaza.y + 41, draw: function (c) { c.fillStyle = '#5a4322'; c.fillRect(plaza.x - 118, plaza.y + 8, 56, 34); c.fillStyle = '#f2e6c4'; c.fillRect(plaza.x - 113, plaza.y + 13, 46, 18); c.fillStyle = '#0B1021'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.fillText('QUESTS', plaza.x - 90, plaza.y + 25); } });
    [['SCRIPTS', -180, 40], ['MYTH', 180, 40], ['SCORES', 0, 110], ['MUSICALS', 90, 110], ['EFL', -90, 110], ['AIR', -180, 110], ['DEFENCE', 180, 110]].forEach(function (b) { out.push({ y: plaza.y + b[2] + 1, draw: function (c) { var x = plaza.x + b[1], y = plaza.y + b[2]; c.fillStyle = '#5a4322'; c.fillRect(x - 28, y + 8, 56, 34); c.fillStyle = '#f2e6c4'; c.fillRect(x - 23, y + 13, 46, 18); c.fillStyle = '#0B1021'; c.font = '700 9px system-ui'; c.textAlign = 'center'; c.fillText(b[0], x, y + 25); } }); });
    DECOR.trees.forEach(function (tr) { out.push({ y: tr.y, draw: function (c) { if (window.LLL_ISO) window.LLL_ISO.tree(c, tr.x, tr.y, tr.r, RM ? 0 : t, tr.pal); } }); });
    DECOR.lamps.forEach(function (lp) { out.push({ y: lp.y, draw: function (c) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(lp.x + 5, lp.y + 2, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = '#2a2f45'; c.fillRect(lp.x - 2, lp.y - 40, 4, 40); c.fillRect(lp.x - 5, lp.y - 3, 10, 3); c.fillStyle = '#3d4466'; c.fillRect(lp.x - 6, lp.y - 46, 12, 7); var gl = c.createRadialGradient(lp.x, lp.y - 38, 1, lp.x, lp.y - 38, 38); gl.addColorStop(0, 'rgba(255,226,140,.55)'); gl.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = gl; c.beginPath(); c.arc(lp.x, lp.y - 38, 38, 0, 7); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(lp.x, lp.y - 38, 3.4, 0, 7); c.fill(); } }); });
    out.push({ y: pier.y + 150, draw: function (c, tt) { G.airliner(c, pier.x - 10, pier.y + 170, 100, -0.35, { engines: 2, accent: '#45e8d6', t: tt }); } });
    return out;
  }
  /* T10: the 3D island (lll3d.js), built from Blender models. The 2D drawing above stays as the fallback. */
  function groundY(x, y) { var r = Math.sqrt(Math.pow((x - C.x) / RX, 2) + Math.pow((y - C.y) / RY, 2)); return 0.25 * (1 - Math.pow(Math.min(1, r), 4)); }
  async function scene3d(k) {
    var T = k.THREE, sc = k.scene, toV = k.toV;
    var land = await k.kit('island'), pav = await k.kit('pavilions'), props = await k.kit('props');
    k.backdrop('sky');
    // a beach ball on the plaza path: walk into it or click it to kick it
    if (k.ball) k.ball(plaza.x + 70, plaza.y + 170, { color: '#f7f4ec', band: '#db4545', band2: '#4fd1f0' });
    var put = function (o, x, y, rot, s, lift) { var v = toV(x, y); o.position.set(v.x, v.y + (lift || 0), v.z); if (rot) o.rotation.y = rot; if (s) o.scale.setScalar(s); sc.add(o); return o; };
    put(land.get('island_turf'), C.x, C.y, 0, 0, -groundY(C.x, C.y) * 0); sc.children[sc.children.length - 1].position.y = 0;
    var rock = land.get('island_rock'); rock.position.copy(toV(C.x, C.y)); rock.position.y = 0; sc.add(rock);
    ['islet1', 'islet2', 'islet3'].forEach(function (n, i) { var o = land.get(n); sc.add(o); k.tickers.push(function (t) { o.position.y = RM ? 0 : Math.sin(t * .6 + i * 2) * .25 - .4; }); });
    // ribbon paths that follow the turf's gentle dome
    var pathM = k.toon('path', '#dcc79e'), edgeM = k.toon('stoneDark', '#b8a684');
    function ribbon(ax, ay, bx, by, wpx, mat, lift) {
      var n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 30)), pos = [], idx = [], len = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / len, ny = (bx - ax) / len;
      for (var i = 0; i <= n; i++) { var u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u; [-1, 1].forEach(function (sd) { var px = x + nx * wpx / 2 * sd, py = y + ny * wpx / 2 * sd, v = toV(px, py); pos.push(v.x, v.y + (lift || .03), v.z); }); if (i) { var a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      var m = new T.Mesh(g, mat); m.receiveShadow = true; m.material.side = T.DoubleSide; sc.add(m); return m;
    }
    wings.forEach(function (w) { ribbon(plaza.x, plaza.y, w.front.x, w.front.y, 66, edgeM, .025); ribbon(plaza.x, plaza.y, w.front.x, w.front.y, 54, pathM, .04); });
    [[pier.x - 40, pier.y + 60], [cottage.x + 30, cottage.y + 50]].forEach(function (e) { ribbon(plaza.x, plaza.y, e[0], e[1], 66, edgeM, .025); ribbon(plaza.x, plaza.y, e[0], e[1], 54, pathM, .04); });
    // plaza: a paved disc with a gold inlay ring and the fountain
    var pv = toV(plaza.x, plaza.y);
    var disc = new T.Mesh(new T.CylinderGeometry(4.1, 4.2, .12, 64), k.toon('stone', '#e3d9c6')); disc.position.set(pv.x, pv.y + .02, pv.z); disc.receiveShadow = true; sc.add(disc);
    var inlay = new T.Mesh(new T.TorusGeometry(3.3, .06, 8, 80), k.toon('gold', '#d4af37')); inlay.rotation.x = -Math.PI / 2; inlay.position.set(pv.x, pv.y + .09, pv.z); sc.add(inlay);
    var ftn = put(props.get('fountain'), plaza.x, plaza.y, 0, 1.0, .06);
    var jet = new T.Mesh(new T.CylinderGeometry(.05, .12, 1.1, 12, 1, true), new T.MeshBasicMaterial({ color: '#cfeaff', transparent: true, opacity: .7 })); jet.position.set(pv.x, pv.y + 2.0, pv.z); sc.add(jet);
    k.tickers.push(function (t) { jet.scale.y = RM ? 1 : 1 + Math.sin(t * 5) * .12; });
    // the nine wing pavilions, each in its wing colour, with a floating name plate
    wings.forEach(function (w, i) {
      var col = w.w.color || k.WING_COLORS[i];
      var o = pav.get('wing' + w.n, { accent: col }); put(o, w.x, w.y, 0, .98, 0); k.occluders.push(o);
      var tag = k.label(('0' + w.n).slice(-2) + ' · ' + w.w.name, { size: 34, scale: .0095 }); var v = toV(w.x, w.y); tag.position.set(v.x, 5.9, v.z); sc.add(tag); k.signs.push(tag);
      var pool = new T.PointLight(col, 6, 7, 2); pool.position.set(v.x, 1.4, v.z + 2.6); sc.add(pool);
    });
    k.occluders.push(put(props.get('cottage'), cottage.x, cottage.y, 0, 1.15, 0));
    var ct = k.label('Study Room', { size: 30 }); var cv3 = toV(cottage.x, cottage.y); ct.position.set(cv3.x, 3.4, cv3.z); sc.add(ct);
    put(props.get('pier'), pier.x, pier.y + 10, 0, 1.2, .05);
    var dp = k.label('Departures', { size: 30 }); var pv3 = toV(pier.x, pier.y); dp.position.set(pv3.x, 2.6, pv3.z); sc.add(dp);
    var plane = put(props.get('plane'), pier.x + 40, pier.y + 190, Math.PI * .85, 1.1, .1);
    var tb = put(props.get('board'), pier.x + 130, pier.y + 62, 0, .9, 0);
    put(props.get('board'), plaza.x - 90, plaza.y + 22, 0, .85, .08);
    spots.forEach(function (sp) { if (/^door|cottage|pier|airport/.test(sp.id)) return; put(props.get('plinth'), sp.x, sp.y - 22, 0, .55, .06); });
    DECOR.trees.forEach(function (tr, i) { put(props.get(i % 3 === 2 ? 'pine' : 'tree'), tr.x, tr.y, i * 1.7, Math.min(1.25, (tr.r || 30) / 34), 0); });
    DECOR.lamps.forEach(function (lp, i) { var dp = Math.hypot(lp.x - plaza.x, lp.y - plaza.y); if (dp < 200 ? i % 2 : i % 2 === 0) return; put(props.get('lamp'), lp.x, lp.y, 0, .85, 0); });
    DECOR.tufts.forEach(function (tf, i) { if (i % 4) return; put(props.get(i % 8 ? 'bush' : 'flowers'), tf[0], tf[1], i, .7 + (i % 3) * .15, 0); });
    [-2.35, -.8].forEach(function (a) { put(props.get('bench'), plaza.x + Math.cos(a) * 118, plaza.y + Math.sin(a) * 96, -a - Math.PI / 2, .9, .06); });
    var fl = new T.PointLight('#ffd58a', 14, 12, 2); fl.position.set(pv.x, 2.4, pv.z); sc.add(fl);
    // waterfalls off the rim, with streaks that scroll downwards
    var sc2 = document.createElement('canvas'); sc2.width = 32; sc2.height = 128; var g2 = sc2.getContext('2d'); var gr = g2.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(210,240,255,.95)'); gr.addColorStop(1, 'rgba(120,190,240,.35)'); g2.fillStyle = gr; g2.fillRect(0, 0, 32, 128);
    g2.fillStyle = 'rgba(255,255,255,.75)'; for (var s2 = 0; s2 < 9; s2++) g2.fillRect((s2 * 7) % 30, (s2 * 37) % 128, 2, 22);
    var wt = new T.CanvasTexture(sc2); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(2, 3);
    [[-.42, 7], [.18, 9], [.52, 6]].forEach(function (wf) {
      var ang = Math.PI * (.5 + wf[0] * .5), x = C.x + RX * Math.cos(ang) * .99, y = C.y + RY * Math.sin(ang) * .99, v = toV(x, y);
      var fall = new T.Mesh(new T.PlaneGeometry(.9, wf[1]), new T.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, side: T.DoubleSide }));
      fall.position.set(v.x, -wf[1] / 2 - .1, v.z + .05); fall.rotation.y = -Math.atan2(v.x, v.z) + Math.PI; sc.add(fall);
      var mist = new T.Mesh(new T.SphereGeometry(1.1, 16, 8), new T.MeshBasicMaterial({ color: '#d8f1ff', transparent: true, opacity: .35, depthWrite: false })); mist.scale.set(1.4, .5, 1.4); mist.position.set(v.x, -wf[1] - .1, v.z); sc.add(mist);
    });
    k.tickers.push(function (t) { if (!RM) wt.offset.y = -t * .8; });
    // drifting clouds below and around the island
    [[-30, -6, 10, 2.2], [28, -8, -6, 2.6], [-8, -10, 24, 3], [34, 4, 18, 1.8], [-36, 6, -20, 2], [6, -12, -26, 2.8]].forEach(function (c, i) {
      var o = props.get('cloud'); o.position.set(c[0], c[1], c[2]); o.scale.setScalar(c[3]); sc.add(o);
      k.tickers.push(function (t) { if (!RM) o.position.x = c[0] + Math.sin(t * .05 + i) * 4; });
    });
    k.tickers.push(function (t) { if (!RM) { plane.position.y = toV(pier.x, pier.y).y + .1 + Math.sin(t * 1.3) * .02; } });
  }
  var cv = document.getElementById('isl-canvas');
  /* T19: the explorer walks around props, not through them: benches, the fountain basin, trees and lamps are solid */
  [-2.35, -.8].forEach(function (a) { var bx = plaza.x + Math.cos(a) * 118, by = plaza.y + Math.sin(a) * 96; solids.push({ x: bx - 30, y: by - 14, w: 60, h: 28 }); });
  solids.push({ x: plaza.x - 44, y: plaza.y - 34, w: 88, h: 60 });
  if (typeof DECOR !== 'undefined') {
    (DECOR.trees || []).forEach(function (tr) { var r = Math.min(18, (tr.r || 30) * .45); solids.push({ x: tr.x - r, y: tr.y - r * .7, w: r * 2, h: r * 1.4 }); });
    (DECOR.lamps || []).forEach(function (lp, i) { var dp = Math.hypot(lp.x - plaza.x, lp.y - plaza.y); if (dp < 200 ? i % 2 : i % 2 === 0) return; solids.push({ x: lp.x - 5, y: lp.y - 4, w: 10, h: 8 }); });
  }
  var roam = X.Roam.create({ weather: true, zoom: .8, canvas: cv, host: document.getElementById('isl-stage'), world: { w: W, h: H }, start: { x: plaza.x, y: plaza.y + 120 }, bounds: inside, solids: solids, npcs: npcs, spots: spots, drawBack: drawBack, drawFront: drawFront, items: items, scene3d: scene3d, groundY: groundY, camDist: 10, camPitch: .5, mood: { sky: '#0a1230', horizon: '#3a3f6e', fog: '#1d2550', fogNear: 45, fogFar: 130, key: '#ffd9a0', keyI: 2.6, fill: '#a9c2ff', fillI: 1.0 } });
  var tp = document.getElementById('isl-tp'), list = document.getElementById('isl-list'), places = [];
  wings.forEach(function (w) { places.push({ n: 'Wing ' + w.n + ' · ' + w.w.name, x: w.front.x, y: w.front.y + 10, href: 'wing-experiences.html?wing=' + w.n }); });
  places.push({ n: 'Iconic Global Companies sign', x: plaza.x, y: plaza.y + 190, href: 'global-companies.html' }, { n: 'Aircraft & Airlines sign', x: plaza.x - 180, y: plaza.y + 150, href: 'aircraft-airlines.html' }, { n: 'Military Vehicles sign', x: plaza.x + 180, y: plaza.y + 150, href: 'military-vehicles.html' }, { n: 'English Football League sign', x: plaza.x - 90, y: plaza.y + 150, href: 'efl.html' }, { n: 'Global Airport Terminals sign', x: pier.x + 130, y: pier.y + 70 + 40, href: 'airport-terminal.html?code=sg' }, { n: 'Departures pier', x: pier.x, y: pier.y + 80, href: 'departures.html' }, { n: 'Study Room cottage', x: cottage.x, y: cottage.y + 70, href: 'study-room.html' }, { n: 'World Scripts sign', x: plaza.x - 180, y: plaza.y + 70, href: 'languages.html' }, { n: 'Myth & Legend sign', x: plaza.x + 180, y: plaza.y + 70, href: 'mythology.html' }, { n: 'Soundtracks & Scores sign', x: plaza.x, y: plaza.y + 140, href: 'soundtracks.html' }, { n: 'Notable Musicals sign', x: plaza.x + 90, y: plaza.y + 140, href: 'musicals.html' }, { n: 'Curator Quest board', x: plaza.x - 90, y: plaza.y + 70, href: 'immersive-questboard.html#curator' });
  places.forEach(function (p, i) { tp.insertAdjacentHTML('beforeend', '<option value="' + i + '">' + X.esc(p.n) + '</option>'); list.insertAdjacentHTML('beforeend', '<li><a href="' + X.esc(p.href) + '">' + X.esc(p.n) + '</a></li>'); });
  tp.addEventListener('change', function () { var p = places[+tp.value]; if (p) { roam.teleport(p.x, p.y); roam.say('Jumped to ' + p.n); cv.focus(); } tp.value = ''; });
  window.LLL_ISLAND = roam;
})();
