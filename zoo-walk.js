/* Walkable Zoo & Deep-Sea Aquarium Tunnel (T8dl).
   One continuous zoo you walk through, enclosure to enclosure, like a real park: an entrance plaza and tram, nine themed zones joined by avenues,
   about 140 habitat enclosures with live animals, and a glass aquarium tunnel through the middle. Every animal in the Field Guide Zoo (500 species)
   plus the Species Log animals that the Field Guide does not list has a plaque on its enclosure.
   Animals are drawn by the Field Guide sprite engine (LLL_ZOO_ENGINE) and behave by body plan (LLL_ZOO_EXHIBIT.groupFor); you are drawn by LLLX.drawAvatar,
   the same avatar as the city walk. Enclosures group species by habitat and body plan: a simplified grouping, not a claim that these animals share a real enclosure. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX, Z = window.LLL_ZOO500, E = window.LLL_ZOO_ENGINE, EX = window.LLL_ZOO_EXHIBIT, U = window.LLL_ZOO500_UI, ISO = window.LLL_ISO;
  if (!S || !X || !X.Roam || !Z || !E || !EX || !U) return;
  var AZ = window.LLL_AZ, AZU = window.LLL_AZ_UI;
  var AZB = [['Dog Lane', '🐕'], ['Cat & Pet Corner', '🐈'], ['Farmyard', '🐄'], ['Prehistoric Valley', '🦖'], ['Insect & Arachnid House', '🐜'], ['Reptile House', '🐍'], ['Freshwater Aquarium Hall', '🐟']];
  var RM = !!E.RM, rows = U.rows, BIO = AZ ? Z.biomes.concat(AZB) : Z.biomes;
  var PW = 350, PH = 225, SH = 100, AV = 124, ZM = 84, COLS = 5;

  /* ---------- deterministic helpers ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var esc = S.esc;

  /* ---------- the animals: 500 Field Guide species + Species Log animals the Field Guide does not list ---------- */
  var EXTRA = { 'Octopus': [3, 'octo', 1], 'Axolotl': [7, 'lizard', 1], 'Mantis Shrimp': [3, 'bug', 1], 'Tardigrade': [8, 'bug', 0], 'Naked Mole Rat': [5, 'small', 0], 'Pangolin': [0, 'small', 0], 'Immortal Jellyfish': [3, 'octo', 1], 'Bowhead Whale': [2, 'whale', 1],
    'Sea Slug (Elysia chlorotica)': [3, 'bug', 1], 'Vampire Squid': [3, 'octo', 1], 'New Caledonian Crow': [4, 'bird', 0], 'Bullet Ant': [0, 'bug', 0], 'Elephant Seal': [2, 'seal', 0], 'Arctic Ground Squirrel': [2, 'small', 0], 'Sloth': [0, 'small', 0], 'Blue Whale': [3, 'whale', 1],
    'Owl': [4, 'raptor', 0], 'Honeybee': [4, 'bug', 0], 'Cuttlefish': [3, 'octo', 1], 'Wood Frog': [4, 'frog', 0], 'Elephant': [1, 'hoof', 0], 'Hummingbird': [0, 'bird', 0], 'Dolphin': [3, 'whale', 1], 'Woodpecker': [4, 'bird', 0], 'Starfish': [3, 'bug', 1], 'Electric Eel': [7, 'fish', 1],
    'Anglerfish': [3, 'fish', 1], 'Basilisk Lizard': [0, 'lizard', 0], 'Mimic Octopus': [3, 'octo', 1], 'Narwhal': [2, 'whale', 1], 'Peacock Spider': [5, 'bug', 0], 'Mudskipper': [7, 'fish', 1], 'Leafcutter Ant': [0, 'bug', 0], 'Greenland Shark': [2, 'shark', 1], 'Glass Frog': [0, 'frog', 0],
    'Okapi': [0, 'hoof', 0], 'Superb Lyrebird': [4, 'bird', 0], 'Pistol Shrimp': [3, 'bug', 1], 'Platypus': [7, 'small', 0], 'Shoebill': [7, 'wader', 0], 'Wombat': [5, 'small', 0], 'Sea Otter': [3, 'seal', 1], 'Arctic Tern': [2, 'bird', 0], 'Hummingbird ': [0, 'bird', 0], 'Owl ': [4, 'raptor', 0] };
  var SP = [], have = {};
  rows.forEach(function (r, i) { SP.push({ r: r, i: i, id: r[0] }); have[r[1].toLowerCase()] = 1; });
  (typeof ANIMALS !== 'undefined' ? ANIMALS : []).forEach(function (a) {
    var nm = a.name, key = nm.toLowerCase().replace(/ \(.*/, ''); if (have[key] || have[nm.toLowerCase()]) return; var ex = EXTRA[nm]; if (!ex) return; have[key] = 1;
    var slug = 'log-' + nm.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    SP.push({ r: [slug, nm.replace(/ \(.*/, ''), '', ex[0], ex[1], a.fact || 'Not in the Species Log', '', 'Not in the Species Log'], i: -1, id: slug, log: a, sw: !!ex[2] });
  });
  /* every A–Z animal gets an enclosure: its own plaque (id 'az-<slug>'), or, where the Field Guide / Species Log already holds that animal, that animal's plaque */
  var AZA = {}, AZST = { own: 0, alias: 0 }, AZALIAS = [];
  if (AZ) {
    var fgBy = {}, byName = {}; SP.forEach(function (x) { byName[x.r[1].toLowerCase()] = x; if (x.i >= 0) fgBy[x.r[0]] = x; });
    AZ.rows.forEach(function (a) {
      var ex = (a[7] && fgBy[a[7]]) || byName[a[1].toLowerCase()];
      if (ex) { AZA[a[0]] = ex; AZST.alias++; if (ex.r[1].toLowerCase() !== a[1].toLowerCase()) AZALIAS.push({ n: a[1], sp: ex }); return; }
      var id = 'az-' + a[0], arch = a[2] === 'dino' ? 'dino' : a[3], sp = { r: [id, a[1], a[8] || '', a[4], arch, '', a[5] || '', 'Not in the Species Log'], i: -1, id: id, az: a[0], sw: !!a[6] };
      SP.push(sp); AZA[a[0]] = sp; byName[a[1].toLowerCase()] = sp; AZST.own++;
    });
  }
  function dinoShape(nm) {
    if (/diplodocus|brachio|apato|argentino|sauropod|titano|camarasaur|brontosaur|dreadnought|giraffatitan|mamenchi|cetiosaur|saltasaur|amargasaur|nigersaur|barosaur|sauroposeid|supersaur|seismosaur|rebbachisaur|dicraeosaur|opisthocoel|jobaria|shunosaur|omeisaur|isanosaur/i.test(nm)) return 'sauro';
    if (/ceratop|styracosaur|pachyrhino|centrosaur|chasmosaur|torosaur|psittacosaur|einiosaur|utahceratops|nasutoceratops/i.test(nm)) return 'cera';
    if (/stegosaur|ankylosaur|nodosaur|kentrosaur|euoplocephal|scelidosaur|polacanth|gastonia|sauropelta|edmontonia|tuojiang|huayang|wuerhosaur|minmi|hylaeosaur|talarurus|saichania|pinacosaur/i.test(nm)) return 'armor';
    if (/hadrosaur|iguanodon|parasaur|maiasaur|edmontosaur|corythosaur|lambeosaur|shantungosaur|saurolophus|brachylophosaur|olorotitan|muttaburra|ouranosaur|hypsilophodon|dryosaur|tenontosaur|camptosaur|gryposaur|kritosaur|charonosaur|amurosaur|tsintaosaur/i.test(nm)) return 'hadro';
    return 'thero';
  }
  /* stylised dinosaurs for the Prehistoric Valley, drawn on the same sprite contract as the other archetypes (feet on y = 0, facing right) */
  E.DRAW.dino = function (c, r, pal, t, bob) {
    var k = dinoShape(r[1]), OUT = '#1c1a24', sw = Math.sin(t * 2) * 3; c.lineCap = 'round'; c.lineJoin = 'round';
    function body(x, y, rx, ry) { c.fillStyle = pal.base; c.strokeStyle = OUT; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = pal.light; c.globalAlpha = .45; c.beginPath(); c.ellipse(x + 1, y + ry * .35, rx * .8, ry * .45, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    function leg(x, y0, w, h) { c.fillStyle = pal.dark; c.strokeStyle = OUT; c.lineWidth = 1.1; c.beginPath(); c.rect(x - w / 2, y0, w, h); c.fill(); c.stroke(); }
    function tail(x, y, tx, ty, w0) { c.fillStyle = pal.base; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y - w0); c.quadraticCurveTo((x + tx) / 2, y - w0 * 1.2 + sw * .5, tx, ty + sw); c.quadraticCurveTo((x + tx) / 2, y + w0 * 1.1, x, y + w0); c.closePath(); c.fill(); c.stroke(); }
    function eye(x, y) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(x + .6, y, 1, 0, 7); c.fill(); }
    function head(x, y, rx, ry) { body(x, y, rx, ry); eye(x + rx * .35, y - ry * .35); }
    if (k === 'sauro') {
      leg(-12, -22, 7, 22 + bob); leg(14, -22, 7, 22); leg(-4, -22, 6, 22); leg(20, -22, 6, 22 + bob); tail(-18, -26, -54, -14, 5);
      c.strokeStyle = OUT; c.lineWidth = 9; c.beginPath(); c.moveTo(16, -30); c.quadraticCurveTo(30, -44, 34 + sw * .3, -66); c.stroke(); c.strokeStyle = pal.base; c.lineWidth = 6.5; c.stroke();
      body(0, -28, 23, 12); head(37 + sw * .3, -68, 6, 3.6);
    } else if (k === 'cera') {
      leg(-12, -14, 6, 14 + bob); leg(14, -14, 6, 14); leg(-4, -14, 6, 14); leg(21, -14, 6, 14 + bob); tail(-20, -20, -40, -10, 4); body(0, -20, 23, 11);
      c.fillStyle = pal.light; c.strokeStyle = OUT; c.lineWidth = 1.2; c.beginPath(); c.ellipse(24, -26, 9, 12, 0, 0, 7); c.fill(); c.stroke(); head(32, -20, 9, 6);
      c.strokeStyle = '#f3ead0'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(34, -25); c.lineTo(40, -37); c.moveTo(29, -25); c.lineTo(31, -37); c.moveTo(40, -18); c.lineTo(46, -20); c.stroke();
    } else if (k === 'armor') {
      leg(-12, -12, 7, 12 + bob); leg(14, -12, 7, 12); leg(-3, -12, 6, 12); leg(22, -12, 6, 12 + bob); tail(-20, -17, -46, -12, 4);
      if (/stegosaur|kentrosaur|tuojiang|huayang|wuerhosaur/i.test(r[1])) { c.fillStyle = pal.light; c.strokeStyle = OUT; c.lineWidth = 1; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 6 - 4, -27 + Math.abs(i)); c.lineTo(i * 6, -40 + Math.abs(i) * 2); c.lineTo(i * 6 + 4, -27 + Math.abs(i)); c.closePath(); c.fill(); c.stroke(); } c.strokeStyle = '#f3ead0'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-44, -12); c.lineTo(-52, -20); c.moveTo(-44, -12); c.lineTo(-54, -10); c.stroke(); }
      else { c.fillStyle = pal.dark; c.beginPath(); c.arc(-46, -12, 6, 0, 7); c.fill(); c.stroke(); }
      body(0, -20, 24, 11); if (!/stegosaur|kentrosaur|tuojiang|huayang|wuerhosaur/i.test(r[1])) { c.fillStyle = pal.dark; for (var j = -3; j <= 3; j++) { c.beginPath(); c.arc(j * 7, -28 + Math.abs(j) * .7, 3, Math.PI, 0); c.fill(); } } head(29, -14, 7, 5);
    } else {   /* theropod and duck-billed dinosaurs stand on two legs */
      var had = k === 'hadro';
      leg(-4, -18, 8, 18 + bob); leg(6, -18, 7, 18 - bob); tail(-18, -28, -52, -22, 6); body(0, -28, 20, 11);
      c.strokeStyle = pal.dark; c.lineWidth = 2.6; c.beginPath(); c.moveTo(14, -26); c.lineTo(20, -20); c.moveTo(11, -24); c.lineTo(16, -18); c.stroke();
      c.strokeStyle = OUT; c.lineWidth = 8; c.beginPath(); c.moveTo(14, -32); c.quadraticCurveTo(20, -36, 24, -42); c.stroke(); c.strokeStyle = pal.base; c.lineWidth = 7; c.stroke();
      head(30, -44, had ? 10 : 13, had ? 4.5 : 7.5); if (!had) { c.fillStyle = '#fff'; for (var q = 0; q < 4; q++) c.fillRect(31 + q * 3.4, -41, 1.5, 3); } else { c.fillStyle = pal.light; c.strokeStyle = OUT; c.lineWidth = 1; c.beginPath(); c.ellipse(39, -43, 5, 3, 0, 0, 7); c.fill(); c.stroke(); }
    }
  };
  var HANG = /sloth|bat\b|flying fox|pipistrelle|fruit bat|koala/i, GROUNDBIRD = /peafowl|fireback|grouse|ptarmigan|partridge|snowcock|monal|tragopan|turkey|capercaillie|rockfowl|bustard|pheasant|rhea|cassowary|ostrich|secretarybird|kakapo|kākāpō|florican|hoopoe|chough|lyrebird|kiwi|emu|crow|woodpecker|hummingbird/i, SEATURTLE = /sea turtle|green sea|hawksbill|leatherback|ridley/i;
  SP.forEach(function (s) {
    var r = s.r, a = r[4], nm = r[1];
    s.swim = !!s.sw || a === 'fish' || a === 'shark' || a === 'whale' || a === 'octo' || (a === 'turtle' && SEATURTLE.test(nm));
    s.hang = !s.swim && HANG.test(nm);
    s.air = !s.swim && !s.hang && (a === 'bird' || a === 'raptor' || a === 'bat') && !GROUNDBIRD.test(nm);
    s.cat = s.swim ? 3 : s.hang ? 2 : s.air ? 1 : 0;   /* 0 land, 1 aviary, 2 cavern, 3 tank */
    s.g = EX.groupFor(r); s.n = Math.max(1, Math.min(5, s.g.n)); if (s.az && !s.swim && s.n > 2) s.n = 2; s.size = EX.sizeOf ? EX.sizeOf(r) : 0.85; if (r[4] === 'dino') s.size = dinoShape(nm) === 'sauro' ? 1.5 : dinoShape(nm) === 'thero' ? 1.05 : .95;
    s.zone = Math.max(0, Math.min(BIO.length - 1, r[3]));
  });
  var SPID = {}; SP.forEach(function (s) { SPID[s.id] = s; });

  /* ---------- zones and enclosures ---------- */
  var ARCHN = { hoof: 'Hoofed Herds', pachy: 'Giants', cat: 'Cats', canid: 'Dogs & Wolves', bear: 'Bears', primate: 'Primates', small: 'Small Mammals', bird: 'Birds', raptor: 'Birds of Prey', wader: 'Wading Birds', ratite: 'Flightless Birds', penguin: 'Penguins', seal: 'Seals & Otters', turtle: 'Turtles', croc: 'Crocodilians', snake: 'Snakes', lizard: 'Lizards', frog: 'Frogs', bug: 'Small Wonders', bat: 'Bats', fish: 'Fish', shark: 'Sharks & Rays', whale: 'Whales & Dolphins', octo: 'Octopus & Squid' };
  var ORDER = [6, 10, 2, 4, 9, 3, 1, 11, 7, 12, 5, 8, 13, 14, 15, 16, 17, 18, 19];   /* zones are packed four slots wide; the rainforest, the entrance plaza and the gardens fill the south */
  var ZBASE = { 13: 'Dog Breeds', 14: 'Cats & Pets', 15: 'Farm Animals', 16: 'Prehistoric', 17: 'Insects & Spiders', 18: 'Reptiles', 19: 'Freshwater Fish' };
  var ZINTRO = ['Warm, wet and layered: animals live from the forest floor to the canopy.', 'Open grass under a huge sky, where herds graze and predators watch.', 'Ice, snow and cold sea at the poles.', 'Walk the glass tunnel and look up at the reef and the deep ocean.', 'Woodland and meadow with four seasons.', 'Sand, rock and scrub where water is scarce.', 'Cold, steep country high above the tree line and in the cloud forest.', 'Mangroves, rivers, marsh and lakes where land meets water.', 'A dim cavern for animals that live by night.', 'Wide, cool grassland where the wind never stops.', 'Cold conifer forest that circles the north.', 'Dry hills, aromatic shrubs and hot, bright summers.', 'Rivers, lakes and the animals that live in fresh water.', 'Dog breeds from A to Z, from working dogs to lap dogs.', 'Cat breeds and the small pets that share our homes.', 'Cattle, goats, sheep, horses and chickens: the animals of the farm.', 'Dinosaurs, flying reptiles and other animals that lived long ago, drawn as stylised figures.', 'Beetles, butterflies, bees, flies, spiders and other small animals with many legs.', 'Snakes and lizards, from the smallest gecko to the longest python.', 'Fish of rivers, lakes and ponds, in glass tanks.'];
  var zones = [], pens = [];
  BIO.forEach(function (b, bi) { zones[bi] = { bi: bi, name: b[0], icon: b[1], sp: [], pens: [] }; });
  SP.forEach(function (s) { zones[s.zone].sp.push(s); });
  zones.forEach(function (z) {
    z.sp.sort(function (a, b) { return a.cat - b.cat || (a.r[4] < b.r[4] ? -1 : a.r[4] > b.r[4] ? 1 : 0) || (a.r[1] < b.r[1] ? -1 : 1); });
    var cur = null, cnt = {};
    function flush() { if (cur && cur.sp.length) { z.pens.push(cur); } cur = null; }
    z.sp.forEach(function (s) {
      var big = s.size >= 1.3, tiny = s.size <= .7;
      if (cur && (cur.cat !== s.cat || cur.sp.length >= (cur.big || big ? 2 : cur.tiny && tiny ? 5 : 4) || cur.agents + s.n > 15)) flush();
      if (!cur) cur = { cat: s.cat, sp: [], agents: 0, big: false, tiny: true, zone: z.bi };
      cur.sp.push(s); cur.agents += s.n; cur.big = cur.big || big; cur.tiny = cur.tiny && tiny;
    });
    flush();
    z.pens.forEach(function (p) {
      var c = {}; p.sp.forEach(function (s) { c[s.r[4]] = (c[s.r[4]] || 0) + 1; }); var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0];
      var base = p.cat === 3 ? (top === 'whale' ? 'Open Ocean' : top === 'octo' ? 'Octopus & Squid' : top === 'shark' ? 'Sharks & Rays' : 'Aquarium') : p.cat === 1 ? 'Aviary' : p.cat === 2 ? 'Cavern' : (ARCHN[top] || 'Wildlife');
      if (z.bi >= 13) base = p.cat === 3 && z.bi === 16 ? 'Prehistoric Seas' : ZBASE[z.bi]; var f = p.sp[0].r[1], l = p.sp[p.sp.length - 1].r[1], rg = p.sp.length > 1 ? f.slice(0, 2) + '–' + l.slice(0, 2) : f.slice(0, 2); base = base + ' ' + rg; cnt[base] = (cnt[base] || 0) + 1; p.label = base + (cnt[base] > 1 ? ' ' + cnt[base] : '');
    });
  });
  /* the zone geometry: zones are 1, 2 or 3 slots wide (a slot is five enclosures), packed four slots to a row */
  var BANDH = PH * 2 + SH, SLOTW = COLS * PW, GRIDW = AV + 4 * (SLOTW + AV);
  zones.forEach(function (z) { z.sl = z.pens.length > 120 ? 3 : z.pens.length > 50 ? 2 : 1; z.cols = COLS * z.sl; z.perband = z.cols * 2; z.bands = Math.max(1, Math.ceil(z.pens.length / z.perband)); z.h = ZM + z.bands * BANDH; z.w = z.cols * PW; });
  var rowsL = [], rcur = [], rused = 0;
  ORDER.forEach(function (bi) { var z = zones[bi]; if (!z || !z.pens.length) return; if (rused + z.sl > 4) { rowsL.push(rcur); rcur = []; rused = 0; } rcur.push(z); rused += z.sl; });
  if (rcur.length) rowsL.push(rcur);
  rowsL.push([zones[0]]);
  var rowH = [], rowY = [], y0 = AV;
  rowsL.forEach(function (rw, ri) { var m = Math.max.apply(null, rw.map(function (z) { return z.h; })); if (ri === rowsL.length - 1) m = Math.max(m, 1000); rowH[ri] = m; rowY[ri] = y0; y0 += m + AV; });
  var GRIDH = y0, WORLD = { w: GRIDW, h: GRIDH };
  var streets = [], spots = [];   /* walkable rectangles; plaque spots */
  function rect(x, y, w, h, kind) { var o = { x: x, y: y, w: w, h: h, kind: kind || 'street' }; streets.push(o); return o; }
  for (var hr = 0; hr <= rowsL.length; hr++) rect(0, hr === 0 ? 0 : rowY[hr - 1] + rowH[hr - 1], GRIDW, AV, 'avenue');
  rowsL.forEach(function (rw, ri) {
    var x = AV; rect(0, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue');
    rw.forEach(function (z) { z.x = x; z.y = rowY[ri]; z.hh = rowH[ri]; z.ri = ri; x += z.w; rect(x, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue'); x += AV; });
    if (x < GRIDW) rect(GRIDW - AV, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue');
  });
  var z0 = zones[0], lastRow = rowsL.length - 1;
  var GARDEN = { x: z0.x + z0.w + AV, y: rowY[lastRow], w: GRIDW - AV - (z0.x + z0.w + AV), h: rowH[lastRow] };
  var PLAZA = { x: GARDEN.x + GARDEN.w / 2 - 850, y: GARDEN.y + GARDEN.h - 860, w: 1700, h: 860 };
  rect(PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h, 'plaza');
  zones.forEach(function (z) {
    if (!z.pens.length) return;
    z.streets = [];
    for (var b = 0; b < z.bands; b++) { var sy = z.y + ZM + b * BANDH + PH; z.streets.push(rect(z.x, sy, z.w, SH, z.bi === 3 ? 'tunnel' : 'street')); }
    z.pens.forEach(function (p, k) {
      var band = Math.floor(k / z.perband), j = k % z.perband, top = j < z.cols, col = top ? j : j - z.cols;
      p.x = z.x + col * PW; p.y = z.y + ZM + band * BANDH + (top ? 0 : PH + SH); p.w = PW; p.h = PH; p.top = top; p.sy = z.y + ZM + band * BANDH + PH; p.idx = pens.length; pens.push(p);
      var ns = p.sp.length;
      p.sp.forEach(function (s, q) {
        s.pen = p; var sx = p.x + (q + .5) * PW / ns, ex = p.top ? p.sy - 3 : p.sy + SH + 3;
        s.sign = { x: sx, y: ex }; s.spot = { id: s.id, x: sx, y: p.top ? p.sy + 30 : p.sy + SH - 30, r: 66, stand: 0, label: 'Read the plaque: ' + s.r[1], hit: { x: sx, y: p.top ? p.sy - 22 : p.sy + SH + 22, hw: 44, hh: 18 }, use: function () { inspect(s); } };
        spots.push(s.spot);
      });
    });
  });
  var ZP = {};   /* the gate of each zone, where its first street meets the avenue */
  zones.forEach(function (z) { ZP[z.bi] = { x: z.x + 60, y: z.streets[0].y + SH / 2 }; });
  function walkable(x, y) {
    for (var i = 0; i < streets.length; i++) { var s = streets[i], mx = 8, my = 8;
      if (s.kind === 'avenue') { mx = 0; my = 0; } else if (s.kind !== 'plaza') { mx = 0; my = 10; }   /* a margin only on the sides that face fences; none where streets meet avenues */
      if (x > s.x + mx && x < s.x + s.w - mx && y > s.y + my && y < s.y + s.h - (my ? Math.max(0, my - 4) : 0)) return true; }
    return false;
  }

  /* ---------- palettes and scenery ---------- */
  var THEME = [   /* ground top/bottom, back wall, accent */
    ['#1f5a34', '#2f8a4a', '#0f3a22', '#6fd28a'], ['#c9953a', '#e8c46e', '#8a5a1e', '#f4d98c'], ['#d9e8f2', '#f6fbff', '#9fbfd3', '#ffffff'], ['#e5cf9a', '#f3e2b6', '#b79c5e', '#2aa5b4'],
    ['#4d8d3e', '#7ab55c', '#2d5a28', '#c8f090'], ['#d8b373', '#efd29a', '#a37a3c', '#f6e2b0'], ['#6c7d78', '#9aa9a1', '#46544f', '#dff0ee'], ['#3d7a5a', '#2f6f78', '#1d4a3a', '#8be0c8'], ['#1d1b3a', '#2e2b58', '#0d0b22', '#9a7cff'], ['#bfae5a', '#dccf7e', '#8a7a30', '#f2e8a0'], ['#2f5a46', '#4a7d62', '#1b3a2c', '#cfe8dc'], ['#a8a65a', '#cfc77a', '#7a7a3a', '#e8e4a8'], ['#3d8a8a', '#2f6f9a', '#1d4a5a', '#a8e6f0'],
    ['#4a9a4a', '#7bc65f', '#2d6a2d', '#d9f2b0'], ['#c9a77a', '#e8cfa2', '#8a6a44', '#fff0d0'], ['#b09050', '#d9bd78', '#7a5a2a', '#f4e0a0'], ['#5a4a38', '#8a6a48', '#2f261c', '#ffb060'], ['#5a9a3a', '#8acb50', '#2f6a22', '#fff070'], ['#c9a15a', '#e6c887', '#8a6a30', '#f4dca0'], ['#2f7a7a', '#3f9a9a', '#1b4a4a', '#a8f0e0']];
  function pine(c, x, y, s, col) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .5, s * .16, 0, 0, 7); c.fill(); c.fillStyle = '#4a3320'; c.fillRect(x - s * .05, y - s * .25, s * .1, s * .26); for (var i = 0; i < 3; i++) { c.fillStyle = col || '#1f5a3a'; c.beginPath(); c.moveTo(x, y - s * (1.15 - i * .05) + i * -s * .0); c.moveTo(x, y - s * (.55 + i * .32)); c.lineTo(x - s * (.42 - i * .08), y - s * (.25 + i * .22)); c.lineTo(x + s * (.42 - i * .08), y - s * (.25 + i * .22)); c.closePath(); c.fill(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - s * .12, y - s * 1.0, s * .08, 0, 7); c.fill(); }
  function rock(c, x, y, s, col) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + 2, y + 2, s * .8, s * .25, 0, 0, 7); c.fill(); var g = c.createLinearGradient(x, y - s, x, y); g.addColorStop(0, '#b9c0c2'); g.addColorStop(1, col || '#6b7377'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * .8, y); c.lineTo(x - s * .55, y - s * .6); c.lineTo(x - s * .1, y - s * .85); c.lineTo(x + s * .5, y - s * .6); c.lineTo(x + s * .85, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1; c.stroke(); }
  function acacia(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 6, y + 2, s * .8, s * .2, 0, 0, 7); c.fill(); c.strokeStyle = '#5a3a1c'; c.lineWidth = Math.max(3, s * .08); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * .1, y - s * .5, x + s * .05, y - s * .85); c.stroke(); c.fillStyle = '#3f7a2c'; c.beginPath(); c.ellipse(x, y - s * .9, s * .85, s * .24, 0, 0, 7); c.fill(); c.fillStyle = '#5fa243'; c.beginPath(); c.ellipse(x - s * .15, y - s * .96, s * .6, s * .14, 0, 0, 7); c.fill(); }
  function cactus(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .35, s * .1, 0, 0, 7); c.fill(); c.fillStyle = '#3f8f4f'; c.strokeStyle = '#25613a'; c.lineWidth = 1; function arm(ax, ay, aw, ah, r) { c.beginPath(); c.moveTo(ax, ay); c.arcTo(ax, ay - ah, ax + aw, ay - ah, r); c.arcTo(ax + aw, ay - ah, ax + aw, ay, r); c.lineTo(ax + aw, ay); c.closePath(); c.fill(); c.stroke(); } arm(x - s * .1, y, s * .2, s * 1.0, s * .1); arm(x - s * .36, y - s * .35, s * .16, s * .42, s * .08); arm(x + s * .2, y - s * .5, s * .16, s * .42, s * .08); c.fillRect(x - s * .36, y - s * .35, s * .46, s * .08); c.fillRect(x + s * .1, y - s * .5, s * .26, s * .08); }
  function fern(c, x, y, s) { c.strokeStyle = '#2f9a4f'; c.lineWidth = 2; c.lineCap = 'round'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + i * s * .22, y - s * .6, x + i * s * .4, y - s * (.5 + (3 - Math.abs(i)) * .12)); c.stroke(); } c.strokeStyle = '#6fd28a'; c.lineWidth = 1; for (var j = -2; j <= 2; j += 2) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + j * s * .2, y - s * .5, x + j * s * .34, y - s * .8); c.stroke(); } }
  function reeds(c, x, y, s) { c.strokeStyle = '#6a9a4a'; c.lineWidth = 2; c.lineCap = 'round'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * 3, y); c.quadraticCurveTo(x + i * 3 + i * 2, y - s * .5, x + i * 4, y - s * (.8 + (i % 2) * .2)); c.stroke(); } c.fillStyle = '#8a5a2a'; [-2, 1, 3].forEach(function (i) { c.fillRect(x + i * 4 - 1.5, y - s * 1.0, 3, 9); }); }
  function shroom(c, x, y, s, col) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 1, s * .5, s * .15, 0, 0, 7); c.fill(); c.fillStyle = '#e8dcc8'; c.fillRect(x - s * .08, y - s * .45, s * .16, s * .45); c.fillStyle = col || '#9a7cff'; c.shadowColor = col || '#9a7cff'; c.shadowBlur = 12; c.beginPath(); c.ellipse(x, y - s * .5, s * .42, s * .26, 0, Math.PI, 0); c.fill(); c.shadowBlur = 0; }
  function crystal(c, x, y, s) { c.fillStyle = '#7fe0ff'; c.shadowColor = '#7fe0ff'; c.shadowBlur = 10; c.beginPath(); c.moveTo(x - s * .2, y); c.lineTo(x - s * .12, y - s * .9); c.lineTo(x + s * .05, y - s * 1.1); c.lineTo(x + s * .2, y - s * .5); c.lineTo(x + s * .24, y); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x - s * .05, y - s * .9, s * .04, s * .7); }
  function ice(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x + 3, y + 2, s * .8, s * .2, 0, 0, 7); c.fill(); var g = c.createLinearGradient(x, y - s, x, y); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#a9d4ec'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * .7, y); c.lineTo(x - s * .5, y - s * .7); c.lineTo(x - s * .1, y - s * 1.0); c.lineTo(x + s * .4, y - s * .6); c.lineTo(x + s * .75, y); c.closePath(); c.fill(); c.strokeStyle = 'rgba(80,140,180,.5)'; c.stroke(); }
  function bush(c, x, y, s, a, b) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .8, s * .2, 0, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(x - s * .3, y - s * .3, s * .42, 0, 7); c.arc(x + s * .25, y - s * .35, s * .46, 0, 7); c.arc(x, y - s * .55, s * .4, 0, 7); c.fill(); c.fillStyle = b; c.beginPath(); c.arc(x - s * .1, y - s * .6, s * .2, 0, 7); c.fill(); }
  function flowers(c, x, y, R, cols) { for (var i = 0; i < 6; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(x + (R() - .5) * 34, y + (R() - .5) * 12, 2.2, 0, 7); c.fill(); } }
  function pond(c, x, y, rx, ry, t, deep) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y + 3, rx + 3, ry + 2, 0, 0, 7); c.fill(); var g = c.createLinearGradient(x, y - ry, x, y + ry); g.addColorStop(0, deep ? '#1a5a78' : '#4fb7cf'); g.addColorStop(1, deep ? '#0d3550' : '#2a8aa8'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.25)'; for (var i = 0; i < 2; i++) { var k = ((t * .3 + i * .5) % 1 + 1) % 1; c.beginPath(); c.ellipse(x - rx * .2, y, rx * .5 * k, ry * .5 * k, 0, 0, 7); c.globalAlpha = 1 - k; c.stroke(); c.globalAlpha = 1; } }

  function hay(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .8, s * .2, 0, 0, 7); c.fill(); c.fillStyle = '#d9b24a'; c.beginPath(); c.ellipse(x, y - s * .4, s * .75, s * .45, 0, 0, 7); c.fill(); c.strokeStyle = '#a8822a'; c.lineWidth = 1; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * s * .25, y - s * .8); c.lineTo(x + i * s * .22, y - s * .05); c.stroke(); } }
  function ball(c, x, y, s, col) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 2, y + 1, s * .5, s * .15, 0, 0, 7); c.fill(); c.fillStyle = col || '#e84a4a'; c.beginPath(); c.arc(x, y - s * .4, s * .4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - s * .12, y - s * .52, s * .1, 0, 7); c.fill(); }
  function leaf(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .6, s * .15, 0, 0, 7); c.fill(); c.fillStyle = '#3f9a3a'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * .7, y - s * .6, x + s * .1, y - s * 1.1); c.quadraticCurveTo(x + s * .8, y - s * .5, x, y); c.fill(); c.strokeStyle = '#8fd47a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * .05, y - s * 1.0); c.stroke(); }
  function cycad(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 3, y + 1, s * .5, s * .14, 0, 0, 7); c.fill(); c.fillStyle = '#5a4026'; c.fillRect(x - s * .07, y - s * .6, s * .14, s * .6); c.strokeStyle = '#2f8a3a'; c.lineWidth = 2.5; c.lineCap = 'round'; for (var i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x, y - s * .6); c.quadraticCurveTo(x + i * s * .22, y - s * 1.05, x + i * s * .4, y - s * (.55 - Math.abs(i) * .05)); c.stroke(); } }
  function volcano(c, x, y, s) { c.fillStyle = '#4a3a30'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s * .22, y - s * .8); c.lineTo(x + s * .22, y - s * .8); c.lineTo(x + s, y); c.closePath(); c.fill(); c.fillStyle = '#ff7a2a'; c.shadowColor = '#ff7a2a'; c.shadowBlur = 14; c.beginPath(); c.ellipse(x, y - s * .8, s * .22, s * .07, 0, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = 'rgba(120,110,110,.35)'; c.beginPath(); c.arc(x + s * .1, y - s * 1.0, s * .16, 0, 7); c.arc(x - s * .05, y - s * 1.2, s * .2, 0, 7); c.fill(); }
  function redshroom(c, x, y, s) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, y + 1, s * .5, s * .14, 0, 0, 7); c.fill(); c.fillStyle = '#efe6d2'; c.fillRect(x - s * .08, y - s * .45, s * .16, s * .45); c.fillStyle = '#d83a3a'; c.beginPath(); c.ellipse(x, y - s * .5, s * .42, s * .28, 0, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - s * .15, y - s * .62, s * .06, 0, 7); c.arc(x + s * .12, y - s * .66, s * .05, 0, 7); c.fill(); }
  /* the static look of one enclosure (ground, back wall, props, side posts), drawn once and cached */
  var cache = {}, cacheOrder = [], DPR = Math.min(2, window.devicePixelRatio || 1);
  function penBg(p) {
    var hit = cache[p.idx]; if (hit) return hit;
    var cv = document.createElement('canvas'); cv.width = PW * DPR; cv.height = PH * DPR; var c = cv.getContext('2d'); c.scale(DPR, DPR);
    var th = THEME[p.zone], R = rng(hash('pen' + p.idx + p.label)), W = PW, H = PH;
    if (p.cat === 3) {   /* a glass-fronted water tank */
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.zone === 3 ? '#0e7fa6' : p.zone === 19 ? '#2a8f7a' : '#1d6b86'); g.addColorStop(.6, p.zone === 3 ? '#0a5276' : p.zone === 19 ? '#1b6b5e' : '#124d66'); g.addColorStop(1, p.zone === 19 ? '#0b3a35' : '#06283f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(214,190,130,.9)'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .86); for (var i = 0; i <= 12; i++) c.lineTo(i * W / 12, H * (.84 + R() * .06)); c.lineTo(W, H); c.closePath(); c.fill();
      for (var k = 0; k < 6; k++) { var rx = 18 + R() * (W - 36), ry = H * (.82 + R() * .1), kind = k % 3; if (kind === 0) { c.fillStyle = ['#ff7a8a', '#ffb347', '#c06cff'][k % 3]; for (var b = -2; b <= 2; b++) { c.beginPath(); c.ellipse(rx + b * 7, ry - 8 - Math.abs(b) * 2, 4, 12 - Math.abs(b) * 2, 0, 0, 7); c.fill(); } } else if (kind === 1) { rock(c, rx, ry, 14, '#3f5560'); } else { c.strokeStyle = '#3fae6a'; c.lineWidth = 3; for (var w = 0; w < 3; w++) { c.beginPath(); c.moveTo(rx + w * 5, ry); c.quadraticCurveTo(rx + w * 5 + 6, ry - 18, rx + w * 5 - 2, ry - 34); c.stroke(); } } }
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, 8);
    } else if (p.cat === 2) {   /* a cavern */
      var gc = c.createLinearGradient(0, 0, 0, H); gc.addColorStop(0, '#0a0818'); gc.addColorStop(.5, '#1b1838'); gc.addColorStop(1, '#2a2552'); c.fillStyle = gc; c.fillRect(0, 0, W, H);
      c.fillStyle = '#12102a'; c.beginPath(); c.moveTo(0, 0); for (var q = 0; q <= 14; q++) c.lineTo(q * W / 14, 22 + R() * 40); c.lineTo(W, 0); c.closePath(); c.fill();
      c.fillStyle = '#0a0818'; for (var s2 = 0; s2 < 9; s2++) { var sx = R() * W, sl = 14 + R() * 34; c.beginPath(); c.moveTo(sx - 6, 0); c.lineTo(sx, sl); c.lineTo(sx + 6, 0); c.fill(); }
      for (var m = 0; m < 6; m++) shroom(c, 16 + R() * (W - 32), H * (.6 + R() * .34), 12 + R() * 8, ['#9a7cff', '#5fe0b4', '#ff7ac8'][m % 3]); for (var cr = 0; cr < 3; cr++) crystal(c, 20 + R() * (W - 40), H * (.7 + R() * .25), 14 + R() * 8);
    } else {   /* open ground in the zone's own habitat */
      var gg = c.createLinearGradient(0, 0, 0, H); gg.addColorStop(0, th[0]); gg.addColorStop(1, th[1]); c.fillStyle = gg; c.fillRect(0, 0, W, H);
      for (var t = 0; t < 70; t++) { c.fillStyle = 'rgba(' + (p.zone === 2 ? '255,255,255' : p.zone === 8 ? '120,100,200' : '0,0,0') + ',' + (.04 + R() * .05) + ')'; c.beginPath(); c.ellipse(R() * W, 30 + R() * (H - 30), 6 + R() * 18, 2 + R() * 6, 0, 0, 7); c.fill(); }
      var bg = c.createLinearGradient(0, 0, 0, 52); bg.addColorStop(0, th[2]); bg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = bg; c.fillRect(0, 0, W, 52);
      /* T13: naturalistic rockwork along the back of the exhibit and, in grazing habitats, a stone-rimmed drinking pool, as in modern immersion exhibits */
      c.fillStyle = 'rgba(20,16,12,.22)'; c.beginPath(); c.moveTo(0, 0); var rwy = []; for (var rw = 0; rw <= 18; rw++) { rwy.push(12 + R() * 18); c.lineTo(rw * W / 18, rwy[rw]); } c.lineTo(W, 0); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,240,210,.16)'; c.lineWidth = 1.5; c.beginPath(); for (var rh = 0; rh <= 18; rh++) c.lineTo(rh * W / 18, rwy[rh] - 1); c.stroke();
      for (var rb = 0; rb < 5; rb++) { var rbx = R() * W, rby = 6 + R() * 10; c.fillStyle = 'rgba(30,24,18,.2)'; c.beginPath(); c.ellipse(rbx, rby, 16 + R() * 14, 7 + R() * 4, 0, 0, 7); c.fill(); }
      if ([1, 4, 9, 10, 11].indexOf(p.zone) >= 0) { var px0 = W * (.62 + R() * .22), py0 = H * .86, pg = c.createRadialGradient(px0, py0, 2, px0, py0, 30); pg.addColorStop(0, '#5fa8c4'); pg.addColorStop(1, '#2d6a86'); c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(px0, py0 + 2, 34, 10, 0, 0, 7); c.fill(); c.fillStyle = pg; c.beginPath(); c.ellipse(px0, py0, 30, 8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(px0 - 12, py0 - 3, 10, 1.5); if (window.LLL_STUDIO) window.LLL_STUDIO.reflect(c, px0 - 26, py0 - 6, 52, 12, 0, .3);
        for (var st = 0; st < 12; st++) { var an = st / 12 * 6.283; c.fillStyle = st % 2 ? '#8a7a62' : '#a8977a'; c.beginPath(); c.ellipse(px0 + Math.cos(an) * 31, py0 + Math.sin(an) * 9, 4, 2.6, 0, 0, 7); c.fill(); } }
      var z = p.zone, dec = [];
      function put(fn, n, y0, y1, w) { for (var i = 0; i < n; i++) dec.push({ y: H * (y0 + R() * (y1 - y0)), x: 14 + R() * (W - 28), fn: fn, w: w || 1 }); }
      if (z === 0) { put(function (cx, x, y) { ISO.tree(cx, x, y, 17 + R() * 6, 0, ['#14502c', '#1f7a41', '#37a860']); }, 5, .05, .34); put(function (cx, x, y) { fern(cx, x, y, 22); }, 7, .3, .98); put(function (cx, x, y) { bush(cx, x, y, 14, '#1f7a41', '#6fd28a'); }, 3, .5, .95); }
      else if (z === 1) { put(function (cx, x, y) { acacia(cx, x, y, 34 + R() * 10); }, 2, .22, .5); put(function (cx, x, y) { rock(cx, x, y, 11, '#8a7a5a'); }, 3, .4, .95); put(function (cx, x, y) { fern(cx, x, y, 14); }, 6, .35, .98); }
      else if (z === 2) { put(function (cx, x, y) { ice(cx, x, y, 20 + R() * 12); }, 3, .15, .5); put(function (cx, x, y) { rock(cx, x, y, 9, '#9ab'); }, 2, .4, .9); }
      else if (z === 3) { put(function (cx, x, y) { rock(cx, x, y, 12, '#7a7466'); }, 3, .3, .9); put(function (cx, x, y) { reeds(cx, x, y, 22); }, 3, .3, .9); put(function (cx, x, y) { ISO.tree(cx, x, y, 14, 0, ['#2a7a4a', '#3fa564', '#7fd58a']); }, 2, .08, .3); }
      else if (z === 4) { put(function (cx, x, y) { ISO.tree(cx, x, y, 18 + R() * 7, 0, ['#2f6b2c', '#4f9a44', '#8ccf68']); }, 3, .06, .34); put(function (cx, x, y) { bush(cx, x, y, 14, '#3f8a3a', '#9ad47a'); }, 3, .4, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#ff7a8a', '#ffd34a', '#fff', '#c08aff']); }, 4, .5, .98); }
      else if (z === 5) { put(function (cx, x, y) { cactus(cx, x, y, 22 + R() * 12); }, 3, .15, .8); put(function (cx, x, y) { rock(cx, x, y, 12, '#8a6a46'); }, 3, .35, .95); }
      else if (z === 6) { put(function (cx, x, y) { pine(cx, x, y, 38 + R() * 14, '#1f5a46'); }, 4, .08, .4); put(function (cx, x, y) { rock(cx, x, y, 14, '#6c7a80'); }, 3, .4, .95); put(function (cx, x, y) { ice(cx, x, y, 11); }, 2, .5, .95); }
      else if (z === 7) { c.save(); pond(c, W * (.3 + R() * .4), H * .62, 70, 20, 0, false); c.restore(); put(function (cx, x, y) { reeds(cx, x, y, 24); }, 6, .25, .95); put(function (cx, x, y) { ISO.tree(cx, x, y, 15, 0, ['#2a6a44', '#3f9a62', '#7fd5a8']); }, 2, .05, .3); }
      else if (z === 9) { put(function (cx, x, y) { fern(cx, x, y, 16); }, 9, .3, .98); put(function (cx, x, y) { rock(cx, x, y, 10, '#8a7a50'); }, 3, .4, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#ffd34a', '#fff', '#ff9a5a']); }, 4, .5, .98); }
      else if (z === 10) { put(function (cx, x, y) { pine(cx, x, y, 40 + R() * 16, '#173f2e'); }, 5, .08, .45); put(function (cx, x, y) { rock(cx, x, y, 11, '#58666a'); }, 2, .5, .95); put(function (cx, x, y) { ice(cx, x, y, 9); }, 2, .6, .95); }
      else if (z === 11) { put(function (cx, x, y) { bush(cx, x, y, 15, '#7a8a3a', '#b5c566'); }, 5, .35, .95); put(function (cx, x, y) { ISO.tree(cx, x, y, 15, 0, ['#5a6a2a', '#7f9540', '#a8bd62']); }, 2, .06, .3); put(function (cx, x, y) { rock(cx, x, y, 12, '#9a8a66'); }, 3, .4, .95); }
      else if (z === 12) { c.save(); pond(c, W * (.3 + R() * .4), H * .62, 80, 22, 0, false); c.restore(); put(function (cx, x, y) { reeds(cx, x, y, 22); }, 6, .25, .95); put(function (cx, x, y) { ISO.tree(cx, x, y, 14, 0, ['#2a6a54', '#3f9a7a', '#7fd5b8']); }, 2, .05, .3); }
      else if (z === 13) { put(function (cx, x, y) { bush(cx, x, y, 14, '#2f8a3a', '#8ad47a'); }, 3, .35, .95); put(function (cx, x, y) { ball(cx, x, y, 12, ['#e84a4a', '#4a8ae8', '#e8c84a'][Math.floor(R() * 3)]); }, 2, .5, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#fff', '#ffd34a', '#ff9ac0']); }, 4, .5, .98); put(function (cx, x, y) { ISO.tree(cx, x, y, 16, 0, ['#2f6b2c', '#4f9a44', '#8ccf68']); }, 2, .06, .3); }
      else if (z === 14) { put(function (cx, x, y) { bush(cx, x, y, 13, '#6a8a4a', '#b5d490'); }, 3, .35, .95); put(function (cx, x, y) { ball(cx, x, y, 11, ['#c06cff', '#ff7a8a', '#45e8d6'][Math.floor(R() * 3)]); }, 3, .5, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#ff9ac0', '#fff', '#c08aff']); }, 4, .5, .98); }
      else if (z === 15) { put(function (cx, x, y) { hay(cx, x, y, 17); }, 3, .35, .9); put(function (cx, x, y) { bush(cx, x, y, 13, '#7a8a3a', '#b5c566'); }, 2, .4, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#ffd34a', '#fff']); }, 3, .5, .98); put(function (cx, x, y) { ISO.tree(cx, x, y, 15, 0, ['#5a6a2a', '#7f9540', '#a8bd62']); }, 1, .06, .26); }
      else if (z === 16) { put(function (cx, x, y) { volcano(cx, x, y, 44 + R() * 14); }, 1, .2, .3); put(function (cx, x, y) { cycad(cx, x, y, 34 + R() * 12); }, 3, .3, .6); put(function (cx, x, y) { fern(cx, x, y, 26); }, 5, .4, .98); put(function (cx, x, y) { rock(cx, x, y, 13, '#4a3f3a'); }, 3, .4, .95); }
      else if (z === 17) { put(function (cx, x, y) { leaf(cx, x, y, 26 + R() * 10); }, 4, .3, .95); put(function (cx, x, y) { flowers(cx, x, y, R, ['#ffd34a', '#ff7a8a', '#fff', '#c08aff']); }, 6, .35, .98); put(function (cx, x, y) { redshroom(cx, x, y, 13); }, 3, .45, .95); put(function (cx, x, y) { bush(cx, x, y, 13, '#3f8a3a', '#9ad47a'); }, 2, .4, .95); }
      else if (z === 18) { put(function (cx, x, y) { rock(cx, x, y, 14, '#8a7a5a'); }, 4, .3, .95); put(function (cx, x, y) { cactus(cx, x, y, 20 + R() * 8); }, 2, .2, .7); put(function (cx, x, y) { fern(cx, x, y, 12); }, 3, .5, .98); }
      else if (z === 19) { c.save(); pond(c, W * (.3 + R() * .4), H * .62, 80, 22, 0, false); c.restore(); put(function (cx, x, y) { reeds(cx, x, y, 22); }, 6, .25, .95); }
      else { put(function (cx, x, y) { shroom(cx, x, y, 14, ['#9a7cff', '#5fe0b4', '#ff7ac8'][Math.floor(R() * 3)]); }, 5, .35, .95); put(function (cx, x, y) { rock(cx, x, y, 12, '#34305a'); }, 3, .3, .95); put(function (cx, x, y) { crystal(cx, x, y, 14); }, 2, .5, .95); }
      dec.sort(function (a, b) { return a.y - b.y; }).forEach(function (d) { d.fn(c, d.x, d.y); });
    }
    /* side posts */
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, 3, H); c.fillRect(W - 3, 0, 3, H);
    cache[p.idx] = cv; cacheOrder.push(p.idx); if (cacheOrder.length > 34) { delete cache[cacheOrder.shift()]; }
    return cv;
  }

  /* ---------- animals in the enclosures ---------- */
  var sims = {}, simAt = {};
  function sim(p) {
    var s = sims[p.idx]; if (s) return s; var R = rng(hash('sim' + p.idx)); var ag = [];
    p.sp.forEach(function (sp, q) {
      var cx = (q + .5) / p.sp.length, slow = sp.r[4] === 'snake' || sp.r[4] === 'croc' || sp.r[4] === 'turtle', hop = sp.r[4] === 'frog';
      for (var i = 0; i < sp.n; i++) { var o = { sp: sp, u: Math.min(.93, Math.max(.07, cx + (R() - .5) * .22)), v: .3 + R() * .5, dir: R() < .5 ? 1 : -1, pause: R() * 2.5, ph: R() * 6.3, t: R() * 10, cx: cx, sp0: (.04 + R() * .03) * (slow ? .35 : sp.r[4] === 'cat' ? .9 : hop ? 1.6 : 1), hop: hop, slow: slow, mode: 'walk', per: i };
        o.tu = o.u; o.tv = o.v; if (sp.air) { o.mode = 'perch'; o.per = (q * 2 + i) % 4; o.u = .12 + o.per * .25; o.v = .12 + R() * .1; } if (sp.hang) { o.u = .1 + (ag.length % 8) * .11; o.v = .09; o.dir = ag.length % 2 ? 1 : -1; } ag.push(o); }
    });
    s = sims[p.idx] = { ag: ag, per: [[.12, .16], [.38, .12], [.62, .17], [.86, .13]], R: R }; return s;
  }
  function step(o, dt, tt, S0) {
    var sp = o.sp, a = sp.r[4], R = S0.R; o.t += dt * (o.moving ? 1 : .2);
    if (sp.hang) return;
    if (sp.air) {
      if (o.mode === 'perch') { o.pause -= dt; o.moving = false; if (o.pause <= 0) { o.mode = 'fly'; o.fl = 0; var np = (o.per + 1 + Math.floor(R() * 3)) % 4; o.from = [o.u, o.v]; o.to = S0.per[np]; o.nper = np; o.dir = o.to[0] >= o.u ? 1 : -1; } return; }
      o.fl += dt * .5; o.moving = true; var f = Math.min(1, o.fl); o.u = o.from[0] + (o.to[0] - o.from[0]) * f; o.v = o.from[1] + (o.to[1] - o.from[1]) * f - Math.sin(f * Math.PI) * .14; if (f >= 1) { o.mode = 'perch'; o.per = o.nper; o.pause = 1.5 + R() * 4; o.moving = false; } return;
    }
    if (o.pause > 0) { o.pause -= dt; o.moving = false; if (o.pause <= 0) { o.tu = Math.min(.94, Math.max(.06, o.cx + (R() - .5) * .6)); o.tv = sp.swim ? .08 + R() * .78 : .12 + R() * .8; } return; }
    var du = o.tu - o.u, dv = o.tv - o.v, d = Math.hypot(du, dv * 1.4);
    if (d < .02) { o.pause = sp.swim ? R() * .5 : o.slow ? 2 + R() * 5 : a === 'cat' ? 3 + R() * 6 : .6 + R() * 3; o.moving = false; return; }
    var spd = o.sp0 * (sp.swim ? 1.8 : 1) * dt * (o.hop ? (Math.sin(tt * 7 + o.ph) > 0 ? 1.6 : .1) : 1); o.u += du / d * spd; o.v += dv / d * spd; o.moving = true; if (Math.abs(du) > .004) o.dir = du > 0 ? 1 : -1;
  }
  function drawPen(c, p, t, dt) {
    var bg = penBg(p); c.drawImage(bg, p.x, p.y, PW, PH);
    var S0 = sim(p), W = PW, H = PH, FL0 = .46, FL1 = .93;
    S0.ag.forEach(function (o) { if (!RM) step(o, dt, t, S0); });
    /* T14: atmospheric depth, the back of the exhibit recedes toward the sky */
    if (p.cat !== 3) { var hz = c.createLinearGradient(0, p.y, 0, p.y + H * FL0); hz.addColorStop(0, p.cat === 2 ? 'rgba(40,52,96,.26)' : 'rgba(190,214,240,.22)'); hz.addColorStop(1, 'rgba(190,214,240,0)'); c.fillStyle = hz; c.fillRect(p.x, p.y, W, H * FL0); }
    if (p.cat === 3 && p.zone) { /* tank light */ c.save(); c.beginPath(); c.rect(p.x, p.y, W, H); c.clip(); c.strokeStyle = 'rgba(190,240,255,.16)'; c.lineWidth = 2; for (var r = 0; r < 5; r++) { c.beginPath(); var yy = p.y + 14 + r * 22 + Math.sin(t * .8 + r) * 3; c.moveTo(p.x, yy); for (var xx = 0; xx <= W; xx += 20) c.lineTo(p.x + xx, yy + Math.sin(t * 1.2 + xx * .03 + r) * 3); c.stroke(); } c.restore(); }
    if (p.cat === 2) { c.save(); c.beginPath(); c.rect(p.x, p.y, W, 40); c.clip(); c.fillStyle = '#0a0818'; c.fillRect(p.x, p.y, W, 12); c.strokeStyle = '#3a3258'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y + 38); c.quadraticCurveTo(p.x + W * .5, p.y + 30, p.x + W, p.y + 38); c.stroke(); c.restore(); }
    if (p.cat === 1) { c.strokeStyle = '#5a3f24'; c.lineWidth = 4; c.lineCap = 'round'; S0.per.forEach(function (q) { var x = p.x + 14 + q[0] * (W - 28), y = p.y + H * (FL0 * .35 + q[1] * .8); c.beginPath(); c.moveTo(x - 26, y + 3); c.lineTo(x + 26, y - 1); c.stroke(); }); }
    var order = S0.ag.slice().sort(function (a, b) { return a.v - b.v; });
    order.forEach(function (o) {
      var sp = o.sp, r = sp.r, size = sp.size, x, y, s;
      if (sp.swim) { x = p.x + 22 + o.u * (W - 44); y = p.y + 24 + o.v * (H * .62); s = size * (.8 + o.v * .35); y += Math.sin(t * 1.6 + o.ph) * 3; }
      else if (sp.hang) { x = p.x + 22 + o.u * (W - 44); y = p.y + H * .2; s = size * (/sloth|koala/i.test(r[1]) ? 1.7 : 1.15); }
      else if (sp.air) { x = p.x + 14 + o.u * (W - 28); y = p.y + H * (FL0 * .35 + o.v * .8); if (o.mode === 'fly') y += Math.sin(t * 9 + o.ph) * 1.5; s = size * 1.05; }
      else { x = p.x + 18 + o.u * (W - 36); y = p.y + H * FL0 + 8 + o.v * H * (FL1 - FL0 - .06); s = size * (.66 + .55 * o.v); }
      s *= 1.32;
      c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s * (sp.hang ? -1 : 1)); c.lineJoin = 'round'; if (sp.swim) c.translate(0, 26); if (sp.hang) c.translate(0, 4);
      /* T19 Illusion of Life: breathing at rest, squash and stretch in the stride (feet stay planted at the origin) */
      if (!RM && !sp.swim && !sp.hang) { var ls = o.moving ? 1 + Math.abs(Math.cos(o.t * 6)) * .045 - .022 : 1 + Math.sin(t * 1.9 + o.ph) * .02; c.scale(1 / Math.sqrt(ls), ls); }
      var bob = o.moving && !sp.swim ? Math.sin(o.t * 6) * 1.2 : 0, tm = RM ? 0 : o.t * (o.moving || sp.swim || sp.air ? 1.4 : .25); if (sp.swim) c.rotate(Math.sin(t * 1.6 + o.ph) * .06);
      c.lllNoShadow = !!(sp.swim || sp.hang || (sp.air && o.mode === 'fly')); try { (E.DRAW[r[4]] || E.DRAW.small)(c, r, E.palFor(r), tm, bob); } catch (e) {} c.lllNoShadow = false;
      c.restore();
    });
    /* T14 studio rig: warm key from the upper left, cool bounce in the far corner */
    c.save(); c.beginPath(); c.rect(p.x, p.y, W, H); c.clip(); var kl = c.createLinearGradient(p.x, p.y, p.x + W, p.y + H); kl.addColorStop(0, 'rgba(255,227,176,.12)'); kl.addColorStop(.45, 'rgba(255,227,176,0)'); kl.addColorStop(.65, 'rgba(58,90,154,0)'); kl.addColorStop(1, 'rgba(58,90,154,.14)'); c.fillStyle = kl; c.fillRect(p.x, p.y, W, H); c.restore();
    /* front fence or glass */
    var fy = p.top ? p.y + H : p.y + H;
    if (p.cat === 3) { var gl = c.createLinearGradient(0, p.y + H - 22, 0, p.y + H); gl.addColorStop(0, 'rgba(200,240,255,0)'); gl.addColorStop(1, 'rgba(200,240,255,.35)'); c.fillStyle = gl; c.fillRect(p.x, p.y + H - 22, W, 22); c.fillStyle = '#c9d8de'; c.fillRect(p.x, p.y + H - 5, W, 5); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(p.x, p.y + H - 5, W, 1.5); }
    else { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(p.x, fy - 3, W, 6); c.strokeStyle = p.cat === 2 ? '#4a4070' : '#7a5a34'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, fy - 9); c.lineTo(p.x + W, fy - 9); c.moveTo(p.x, fy - 3); c.lineTo(p.x + W, fy - 3); c.stroke(); c.fillStyle = p.cat === 2 ? '#2a2548' : '#5a3f24'; for (var k = 0; k <= W; k += 35) c.fillRect(p.x + k - 2, fy - 14, 4, 14); }
    /* back fence on the street side for pens that sit below a street */
    if (!p.top && p.cat !== 3) { c.strokeStyle = p.cat === 2 ? '#4a4070' : '#7a5a34'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, p.y + 5); c.lineTo(p.x + W, p.y + 5); c.stroke(); }
    /* enclosure board */
    var bw = 196, bx = p.x + W / 2 - bw / 2, by = p.top ? p.y + 4 : p.y + H - 26; c.fillStyle = 'rgba(11,16,33,.78)'; c.fillRect(bx, by, bw, 18); c.strokeStyle = 'rgba(212,175,55,.7)'; c.lineWidth = 1; c.strokeRect(bx + .5, by + .5, bw - 1, 17); c.fillStyle = '#ffe9a8'; c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(p.label.toUpperCase(), p.x + W / 2, by + 12.5);
  }

  /* ---------- plaque signs along the street ---------- */
  var IUC = { CR: '#e53935', EN: '#fb8c00', VU: '#fdd835', NT: '#c0ca33', LC: '#43a047', DD: '#9e9e9e', EX: '#222', EW: '#555' };
  function seenSet() { var o = {}; S.list('zoo', 'seen').forEach(function (k) { o[k] = 1; }); return o; }
  var SEEN = seenSet();
  function drawSign(c, s, t) {
    var x = s.sign.x, y = s.sign.y, nm = s.r[1], w = Math.min(86, PW / s.pen.sp.length - 3), up = s.pen.top;
    c.font = '700 10px system-ui,sans-serif'; var lab = nm, lim = w - (IUC[s.r[6]] ? 22 : 12); while (lab.length > 3 && c.measureText(lab).width > lim) lab = lab.slice(0, -1); if (lab !== nm) lab = lab.replace(/\s+$/, '') + '…';
    var seen = SEEN[s.id], goal = guide && guide.id === s.id;
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x - w / 2 + 3, y - 1, w, 26);
    c.fillStyle = '#4a3320'; c.fillRect(x - w / 2 + 6, y - 6, 4, 10); c.fillRect(x + w / 2 - 10, y - 6, 4, 10);
    c.fillStyle = goal ? '#ffe9a8' : seen ? '#d6f0dc' : '#f2ead2'; c.fillRect(x - w / 2, y - 4, w, 26); c.strokeStyle = goal ? '#d4af37' : '#8a6a3a'; c.lineWidth = goal ? 2.5 : 1.5; c.strokeRect(x - w / 2 + .5, y - 3.5, w - 1, 25);
    var ic = IUC[s.r[6]]; if (ic) { c.fillStyle = ic; c.beginPath(); c.arc(x - w / 2 + 9, y + 5, 3.6, 0, 7); c.fill(); }
    c.fillStyle = '#2a1d10'; c.font = '700 10px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(lab, x + (ic ? 4 : 0), y + 8); c.font = '600 8px system-ui,sans-serif'; c.fillStyle = '#6b5532'; c.fillText(seen ? '✓ visited' : 'E · read', x, y + 18);
    if (goal && !RM) { c.fillStyle = '#d4af37'; var by = y - 26 - Math.abs(Math.sin(t * 4)) * 6; c.beginPath(); c.moveTo(x, by + 14); c.lineTo(x - 9, by); c.lineTo(x + 9, by); c.closePath(); c.fill(); }
  }

  /* ---------- the ground, streets and zone landscapes ---------- */
  var grass = (function () { var cv = document.createElement('canvas'); cv.width = cv.height = 96; var c = cv.getContext('2d'), R = rng(7); c.fillStyle = '#2e7d46'; c.fillRect(0, 0, 96, 96); for (var i = 0; i < 160; i++) { c.fillStyle = 'rgba(' + (R() < .5 ? '255,255,255' : '0,0,0') + ',' + (.03 + R() * .04) + ')'; c.fillRect(R() * 96, R() * 96, 1 + R() * 3, 1 + R() * 2); } return cv; })();
  var paving = (function () { var cv = document.createElement('canvas'); cv.width = cv.height = 48; var c = cv.getContext('2d'); c.fillStyle = '#d8c294'; c.fillRect(0, 0, 48, 48); c.strokeStyle = 'rgba(120,90,50,.28)'; c.lineWidth = 1; c.strokeRect(.5, .5, 47, 47); c.beginPath(); c.moveTo(24, 0); c.lineTo(24, 48); c.moveTo(0, 24); c.lineTo(48, 24); c.stroke(); return cv; })();
  var decor = { trees: [], lamps: [], benches: [], bins: [] }, DR = rng(4242);
  function cellOk(x, y) { return !walkable(x, y); }
  zones.forEach(function (z) {
    if (!z.pens.length) return;
    /* landscape: trees fill the part of the zone cell that the pens do not use, and a belt around the zone name board */
    var used = z.bands * BANDH + ZM, free = z.hh - used, th = THEME[z.bi];
    z.ground = th;
    if (free > 120) { var n = Math.round(free * z.w / 14000); for (var i = 0; i < n; i++) { var tx = z.x + 30 + DR() * (z.w - 60), ty = z.y + used + 40 + DR() * (free - 70); decor.trees.push({ x: tx, y: ty, r: 16 + DR() * 12, z: z.bi }); } }
    for (var b = 0; b < z.bands; b++) { var sy = z.streets[b].y;
      for (var lx = z.x + 120; lx < z.x + z.w; lx += 280) { decor.lamps.push({ x: lx, y: sy + 16 }); decor.lamps.push({ x: lx + 140, y: sy + SH - 8 }); }
      for (var bx = z.x + 220; bx < z.x + z.w - 100; bx += 560) decor.benches.push({ x: bx + (b % 2) * 140, y: sy + SH - 20 });
    }
  });
  streets.forEach(function (av) { if (av.kind !== 'avenue' || av.h < av.w) return; for (var ay = av.y; ay < av.y + av.h; ay += 240) decor.trees.push({ x: av.x + ((ay / 240 | 0) % 2 ? 22 : AV - 22), y: ay + 20, r: 12 + DR() * 4, z: -1 }); });
  /* plaza: fountain, kiosks, tram and a gate */
  var FOUNT = { x: PLAZA.x + PLAZA.w / 2, y: PLAZA.y + 330 };
  for (var pa = 0; pa < 10; pa++) decor.lamps.push({ x: Math.round(FOUNT.x + Math.cos(pa * Math.PI / 5 + .3) * 190), y: Math.round(FOUNT.y + Math.sin(pa * Math.PI / 5 + .3) * 120) });
  for (var gx = PLAZA.x + 60; gx < PLAZA.x + PLAZA.w; gx += 220) { decor.trees.push({ x: gx, y: PLAZA.y + PLAZA.h - 40, r: 20, z: -1 }); }
  var LAKES = [{ x: GARDEN.x + 380, y: GARDEN.y + 380, rx: 300, ry: 130 }, { x: GARDEN.x + GARDEN.w - 380, y: GARDEN.y + 330, rx: 280, ry: 120 }];
  (function () { var n = 0, tries = 0; while (n < 70 && tries++ < 4000) { var tx = GARDEN.x + 40 + DR() * (GARDEN.w - 80), ty = GARDEN.y + 60 + DR() * (GARDEN.h - 100); if (walkable(tx, ty) || (tx > PLAZA.x - 30 && tx < PLAZA.x + PLAZA.w + 30 && ty > PLAZA.y - 40) || LAKES.some(function (l) { return Math.pow((tx - l.x) / (l.rx + 30), 2) + Math.pow((ty - l.y) / (l.ry + 30), 2) < 1; })) continue; decor.trees.push({ x: tx, y: ty, r: 16 + DR() * 12, z: -1 }); n++; } })();
  var KIOSKS = [{ x: PLAZA.x + 190, y: PLAZA.y + 250, t: 'TICKETS', c: '#d4af37' }, { x: PLAZA.x + 360, y: PLAZA.y + 250, t: 'MAP', c: '#45e8d6' }, { x: PLAZA.x + PLAZA.w - 360, y: PLAZA.y + 250, t: 'CAFÉ', c: '#ff8a65' }, { x: PLAZA.x + PLAZA.w - 190, y: PLAZA.y + 250, t: 'SHOP', c: '#b39ddb' }];

  function box(c, x, y, w, h, top, side, front) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + w / 2 + 6, y + h + 2, w * .62, 8, 0, 0, 7); c.fill(); c.fillStyle = front; c.fillRect(x, y - h, w, h); c.fillStyle = side; c.fillRect(x + w, y - h + 6, 10, h - 6); c.fillStyle = top; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x + 10, y - h - 8); c.lineTo(x + w + 10, y - h - 8); c.lineTo(x + w, y - h); c.closePath(); c.fill(); }
  function kiosk(c, k, t) { var w = 100, h = 70; box(c, k.x - w / 2, k.y, w, h, shadeC(k.c, .2), shadeC(k.c, -.3), shadeC(k.c, -.12)); c.fillStyle = '#0b1021'; c.fillRect(k.x - w / 2 + 8, k.y - h + 22, w - 16, 28); c.fillStyle = k.c; c.font = '700 13px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText(k.t, k.x, k.y - h + 12); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(k.x - w / 2 + 8, k.y - h + 22, w - 16, 5); c.fillStyle = shadeC(k.c, .35); for (var i = 0; i < 6; i++) { c.fillRect(k.x - w / 2 + i * 17, k.y - h - 2, 9, 6); } }
  function shadeC(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, f = a < 0 ? 0 : 255, p = Math.abs(a); r = Math.round((f - r) * p + r); g = Math.round((f - g) * p + g); b = Math.round((f - b) * p + b); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function lamp(c, l, t, night) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(l.x + 5, l.y + 2, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = '#2a2f45'; c.fillRect(l.x - 2, l.y - 46, 4, 46); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(l.x, l.y - 49, 5, 0, 7); c.fill(); if (night) { var g = c.createRadialGradient(l.x, l.y - 49, 2, l.x, l.y - 49, 70); g.addColorStop(0, 'rgba(255,230,160,.45)'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(l.x - 70, l.y - 120, 140, 140); } }
  function bench(c, b) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x, b.y + 3, 22, 5, 0, 0, 7); c.fill(); c.fillStyle = '#6b4a2a'; c.fillRect(b.x - 20, b.y - 12, 40, 5); c.fillRect(b.x - 20, b.y - 20, 40, 4); c.fillStyle = '#3a2a18'; c.fillRect(b.x - 18, b.y - 8, 3, 8); c.fillRect(b.x + 15, b.y - 8, 3, 8); }

  function drawGround(c, cam, t, cw, ch) {
    var x0 = cam.x, y0 = cam.y, x1 = cam.x + cw, y1 = cam.y + ch;
    c.fillStyle = c.createPattern(grass, 'repeat'); c.fillRect(x0 - 2, y0 - 2, cw + 4, ch + 4);
    LAKES.forEach(function (l) { if (l.x + l.rx < x0 || l.x - l.rx > x1 || l.y + l.ry < y0 || l.y - l.ry > y1) return; pond(c, l.x, l.y, l.rx, l.ry, t, false); });
    /* zone landscape under and around pens */
    zones.forEach(function (z) {
      if (z.x > x1 || z.x + z.w < x0 || z.y > y1 || z.y + z.hh < y0) return;
      var th = z.ground, g = c.createLinearGradient(0, z.y, 0, z.y + z.hh); g.addColorStop(0, th[0]); g.addColorStop(1, th[1]); c.fillStyle = g; c.fillRect(z.x, z.y, z.w, z.hh);
      c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(z.x, z.y, z.w, ZM);
      var gate = z.name.toUpperCase() + ' · ' + z.sp.length + ' ANIMALS'; c.fillStyle = 'rgba(11,16,33,.82)'; var tw = 560, tx = z.x + 24; c.fillRect(tx, z.y + 16, tw, 44); c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.strokeRect(tx + 1, z.y + 17, tw - 2, 42); c.fillStyle = '#ffe9a8'; c.font = '700 20px Georgia,serif'; c.textAlign = 'left'; c.fillText(z.icon + '  ' + gate, tx + 14, z.y + 46); c.font = '600 11px system-ui,sans-serif'; c.fillStyle = '#c9d6e6'; c.fillText(ZINTRO[z.bi].slice(0, 90), tx + 14, z.y + 71 - 0);
    });
    /* streets */
    streets.forEach(function (s) {
      if (s.x > x1 || s.x + s.w < x0 || s.y > y1 || s.y + s.h < y0) return;
      if (s.kind === 'tunnel') { var g = c.createLinearGradient(0, s.y, 0, s.y + s.h); g.addColorStop(0, '#0c5878'); g.addColorStop(1, '#0a4a68'); c.fillStyle = g; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = 'rgba(160,230,255,.12)'; for (var tx = Math.floor(s.x / 60) * 60; tx < s.x + s.w; tx += 60) c.fillRect(tx, s.y, 2, s.h); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(s.x, s.y + 2, s.w, 2); c.fillRect(s.x, s.y + s.h - 4, s.w, 2); return; }
      c.fillStyle = c.createPattern(paving, 'repeat'); c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = s.kind === 'avenue' ? 'rgba(70,45,20,.12)' : 'rgba(0,0,0,.05)'; c.fillRect(s.x, s.y, s.w, s.h);
      c.strokeStyle = 'rgba(90,60,30,.55)'; c.lineWidth = 2; c.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
      if (s.kind === 'plaza') { c.fillStyle = '#e6d2a2'; c.fillRect(s.x + 40, s.y + 40, s.w - 80, s.h - 80); c.strokeStyle = 'rgba(160,120,60,.6)'; c.strokeRect(s.x + 40, s.y + 40, s.w - 80, s.h - 80);
        /* T13: stone courses in rings round the fountain and planted beds along the plaza edge */
        c.save(); c.beginPath(); c.rect(s.x + 40, s.y + 40, s.w - 80, s.h - 80); c.clip(); c.strokeStyle = 'rgba(150,115,60,.28)'; c.lineWidth = 2; for (var rr = 130; rr < 1400; rr += 46) { c.beginPath(); c.ellipse(FOUNT.x, FOUNT.y, rr, rr * .42, 0, 0, 7); c.stroke(); }
        c.strokeStyle = 'rgba(150,115,60,.14)'; for (var ra = 0; ra < 24; ra++) { var aa = ra / 24 * 6.283; c.beginPath(); c.moveTo(FOUNT.x + Math.cos(aa) * 130, FOUNT.y + Math.sin(aa) * 55); c.lineTo(FOUNT.x + Math.cos(aa) * 1400, FOUNT.y + Math.sin(aa) * 590); c.stroke(); } c.restore();
        c.fillStyle = '#3d6b3a'; c.fillRect(s.x + 40, s.y + 40, s.w - 80, 16); c.fillRect(s.x + 40, s.y + 40, 16, s.h - 80); c.fillRect(s.x + s.w - 56, s.y + 40, 16, s.h - 80);
        c.fillStyle = 'rgba(255,255,255,.08)'; for (var fl = s.x + 48; fl < s.x + s.w - 48; fl += 26) { c.beginPath(); c.arc(fl, s.y + 48, 3, 0, 7); c.fill(); } }
    });
    /* zone name boards on the avenue side, tunnel arches */
    var tz = zones[3]; if (tz.x < x1 && tz.x + tz.w > x0 && tz.y < y1 && tz.y + tz.hh > y0) tz.streets.forEach(function (s) { for (var ax = s.x + 140; ax < s.x + s.w; ax += 280) { if (ax < x0 - 40 || ax > x1 + 40) continue; c.strokeStyle = 'rgba(190,240,255,.55)'; c.lineWidth = 4; c.beginPath(); c.moveTo(ax, s.y + s.h + 4); c.bezierCurveTo(ax, s.y - 34, ax + 0, s.y - 34, ax, s.y + s.h + 4); c.stroke(); } });
  }

  /* ---------- the plaza ---------- */
  function drawPlaza(c, t) {
    var P = PLAZA;
    /* gate arch */
    var gx = P.x + P.w / 2, gy = P.y + P.h - 8; c.fillStyle = '#2a2f45'; c.fillRect(gx - 220, gy - 120, 22, 120); c.fillRect(gx + 198, gy - 120, 22, 120); c.fillStyle = '#0b1021'; c.fillRect(gx - 230, gy - 150, 460, 40); c.strokeStyle = '#D4AF37'; c.lineWidth = 3; c.strokeRect(gx - 229, gy - 149, 458, 38); c.fillStyle = '#ffe9a8'; c.font = '700 22px Georgia,serif'; c.textAlign = 'center'; c.fillText('LAZER WILDLIFE ZOO', gx, gy - 123);
    /* fountain */
    pond(c, FOUNT.x, FOUNT.y, 86, 34, t, false); c.fillStyle = '#c9b88c'; c.beginPath(); c.ellipse(FOUNT.x, FOUNT.y, 96, 40, 0, 0, 7); c.lineWidth = 8; c.strokeStyle = '#c9b88c'; c.stroke();
    c.fillStyle = '#d9d2c0'; c.fillRect(FOUNT.x - 8, FOUNT.y - 44, 16, 44); if (!RM) { c.strokeStyle = 'rgba(190,240,255,.8)'; c.lineWidth = 2; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(FOUNT.x, FOUNT.y - 44); c.quadraticCurveTo(FOUNT.x + i * 16, FOUNT.y - 70 - Math.abs(Math.sin(t * 3 + i)) * 8, FOUNT.x + i * 30, FOUNT.y - 8); c.stroke(); } }
    /* tram rails across the plaza */
    c.fillStyle = '#6a5a44'; for (var rx = P.x + 60; rx < P.x + P.w - 60; rx += 22) c.fillRect(rx, P.y + 590, 8, 22); c.fillStyle = '#9aa4ae'; c.fillRect(P.x + 40, P.y + 596, P.w - 80, 3); c.fillRect(P.x + 40, P.y + 606, P.w - 80, 3);
  }
  function drawTram(c, t) { var P = PLAZA, x = P.x + 160 + (RM ? 0 : (Math.sin(t * .25) * .5 + .5) * 40), y = P.y + 620; box(c, x, y, 200, 46, '#f4d98c', '#9a7a30', '#2aa56a'); c.fillStyle = '#bfe9ff'; for (var i = 0; i < 5; i++) c.fillRect(x + 10 + i * 36, y - 40, 28, 18); c.fillStyle = '#fff'; c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('ZOO TRAM', x + 100, y - 6); }

  /* ---------- visitors, aquarium fish and the guide arrow ---------- */
  var LOOKS = []; for (var li = 0; li < 14; li++) LOOKS.push({ skin: li % 6, hair: ['short', 'long', 'bun', 'curly', 'short', 'none', 'long'][li % 7], hairColor: (li * 3) % 8, hat: ['none', 'cap', 'none', 'explorer', 'none', 'beanie', 'none'][li % 7], outfit: ['tee', 'jacket', 'hoodie', 'tee', 'labcoat'][li % 5], color: (li * 5) % 8, badge: 'none' });
  var VR = rng(99), visitors = LOOKS.map(function (look, i) { var s = streets[Math.floor(VR() * streets.length)]; return { look: look, x: s.x + VR() * s.w, y: s.y + s.h * (.3 + VR() * .4), tx: 0, ty: 0, wait: VR() * 4, dir: 1, step: 0, sp: 34 + VR() * 22 }; });
  function pickVisitor(v) { var cand = streets.filter(function (s) { return s.kind !== 'plaza'; }), s = cand[Math.floor(VR() * cand.length)], horiz = s.w > s.h; v.tx = horiz ? Math.min(s.x + s.w - 20, Math.max(s.x + 20, v.x + (VR() - .5) * 900)) : s.x + s.w / 2 + (VR() - .5) * 40; v.ty = horiz ? s.y + s.h * (.35 + VR() * .3) : Math.min(s.y + s.h - 20, Math.max(s.y + 20, v.y + (VR() - .5) * 900)); if (!walkable(v.tx, v.ty)) { v.tx = v.x; v.ty = v.y; } }
  function stepVisitor(v, dt) { if (RM) return; if (v.wait > 0) { v.wait -= dt; v.moving = false; return; } var dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy); if (d < 6) { v.wait = 1 + VR() * 5; pickVisitor(v); v.moving = false; return; } var nx = v.x + dx / d * v.sp * dt, ny = v.y + dy / d * v.sp * dt; if (walkable(nx, ny)) { v.x = nx; v.y = ny; v.moving = true; v.step += dt * 9; if (Math.abs(dx) > 2) v.dir = dx > 0 ? 1 : -1; } else { v.wait = .5; pickVisitor(v); } }
  visitors.forEach(function (v) { if (!walkable(v.x, v.y)) { v.x = PLAZA.x + 200 + VR() * 900; v.y = PLAZA.y + 300; } pickVisitor(v); });
  var FISH = []; for (var fi = 0; fi < 14; fi++) { var FR = rng(500 + fi); FISH.push({ u: FR(), y: FR(), sp: .02 + FR() * .03, s: .6 + FR() * .9, col: ['#ffb347', '#ff7a8a', '#9fe6ff', '#fff2a0'][fi % 4], ph: FR() * 6 }); }
  function drawTunnelFish(c, cam, t, cw, ch) {
    var z = zones[3]; z.streets.forEach(function (s) { if (s.x > cam.x + cw || s.x + s.w < cam.x || s.y > cam.y + ch || s.y + s.h < cam.y) return;
      c.save(); c.beginPath(); c.rect(s.x, s.y, s.w, s.h); c.clip(); c.globalAlpha = .55;
      FISH.forEach(function (f) { var px = s.x + ((f.u + (RM ? 0 : t * f.sp)) % 1) * s.w, py = s.y + 12 + f.y * (s.h - 24) + Math.sin(t * 1.2 + f.ph) * 4; c.fillStyle = f.col; c.beginPath(); c.ellipse(px, py, 11 * f.s, 5 * f.s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(px - 9 * f.s, py); c.lineTo(px - 17 * f.s, py - 5 * f.s); c.lineTo(px - 17 * f.s, py + 5 * f.s); c.closePath(); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(px + 6 * f.s, py - 1, 1.2, 0, 7); c.fill(); });
      c.globalAlpha = 1; c.strokeStyle = 'rgba(190,240,255,.2)'; c.lineWidth = 2; for (var r = 0; r < 3; r++) { c.beginPath(); for (var xx = 0; xx <= s.w; xx += 30) { var yy = s.y + 18 + r * 28 + Math.sin(t * 1.1 + xx * .02 + r * 2) * 4; xx ? c.lineTo(s.x + xx, yy) : c.moveTo(s.x + xx, yy); } c.stroke(); } c.restore(); });
  }

  /* ---------- progress, search and the guide ---------- */
  var guide = null, game = null, uiPlayer = null;
  var sec = S.mount('station-zoo', S.head('🦒', 'Wildlife Zoo & Deep-Sea Aquarium Tunnel', 'Walk the whole zoo like a real park. Stroll from enclosure to enclosure through ' + zones.length + ' zones and ' + pens.length + ' enclosures, through the glass aquarium tunnel, and read the plaque of every animal: <strong>' + SP.length + ' plaques</strong>' + (AZ ? ' covering all ' + AZ.count.toLocaleString('en-US') + ' animals in the A–Z index' : '') + '. Arrow keys or W A S D to walk (or tap), E at a plaque to open the animal’s profile, and the search box to find any animal.') +
    '<div class="zw-tools"><label class="zw-search"><span class="st-sr">Find an animal</span><input type="search" id="zw-q" placeholder="Find any animal, e.g. okapi, beagle, red panda…" autocomplete="off"></label><ul id="zw-res" class="zw-res" hidden></ul><div class="zw-count"><strong id="zw-count"></strong><span class="st-meter" style="flex:1;min-width:100px"><i id="zw-bar" style="width:0"></i></span></div></div>' +
    '<div class="zw-zones" id="zw-zones" role="group" aria-label="Zones and tram stops"></div>' +
    '<div class="st-stage zw-stage"><canvas id="zw-cv" aria-label="A walkable zoo with ' + zones.length + ' zones, ' + pens.length + ' enclosures and a glass aquarium tunnel. Use the arrow keys or W A S D to walk and E at a plaque to open an animal’s profile. The Field Guide below lists every animal as text."></canvas><canvas id="zw-mini" width="180" height="150" aria-hidden="true"></canvas></div>' +
    '<div class="st-out" id="zw-out" role="status" aria-live="polite">Walk up to any enclosure plaque and press E, or search for an animal and follow the gold arrow.</div>' +
    '<p class="st-note">Enclosures group animals by zone, habitat and body plan: a simplified grouping, not a claim that these animals share a real enclosure. Animal shapes and colours are stylised, group sizes are rough, and facts come from the Field Guide below, the Species Log, or the A–Z profile opened by the plaque (each field there is labelled with its source). Where a Field Guide entry has no source, the profile says “Not in the Species Log”. <a href="#zoo500">Skip to the Field Guide list</a>.</p>');
  var host = document.getElementById('zoo500'); if (host && host.parentNode) host.parentNode.insertBefore(sec, host);
  var $ = function (i) { return sec.querySelector('#' + i); };
  function seenCount() { SEEN = seenSet(); return SP.filter(function (s) { return SEEN[s.id]; }).length; }
  function paint() { var n = seenCount(); $('zw-count').textContent = n + ' / ' + SP.length + ' animals visited'; $('zw-bar').style.width = Math.round(n / SP.length * 100) + '%'; }
  paint();
  $('zw-zones').innerHTML = '<span class="zw-zl">Tram to:</span>' + '<button type="button" data-go="plaza">🚪 Entrance</button>' + zones.map(function (z) { return '<button type="button" data-go="' + z.bi + '">' + z.icon + ' ' + esc(z.name.split(/ & |, /)[0]) + '</button>'; }).join('');
  $('zw-zones').addEventListener('click', function (e) { var b = e.target.closest('button[data-go]'); if (!b) return; var g = b.dataset.go; if (g === 'plaza') ride(PLAZA.x + PLAZA.w / 2, PLAZA.y + 520, 'the entrance plaza'); else { var p = ZP[+g]; ride(p.x, p.y, zones[+g].name); } });
  function ride(x, y, name) { if (game) { game.teleport(x, y); if (window.LLL_DIRECTOR) LLL_DIRECTOR.establish(game); } $('zw-out').textContent = 'Tram: arrived at ' + name + '.'; var cv = $('zw-cv'); if (cv) cv.focus({ preventScroll: true }); }
  var q = $('zw-q'), res = $('zw-res');
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function search(v) {
    v = norm(v.trim()); if (v.length < 2) { res.hidden = true; return; }
    var hits = SP.filter(function (s) { return norm(s.r[1]).indexOf(v) >= 0 || norm(s.r[2] || '').indexOf(v) >= 0; }).sort(function (a, b) { return norm(a.r[1]).indexOf(v) - norm(b.r[1]).indexOf(v) || a.r[1].length - b.r[1].length; }).slice(0, 8);
    if (hits.length < 8) AZALIAS.forEach(function (al) { if (hits.length < 8 && norm(al.n).indexOf(v) >= 0 && hits.indexOf(al.sp) < 0) hits.push(al.sp); });
    res.innerHTML = hits.length ? hits.map(function (s) { return '<li><button type="button" data-id="' + esc(s.id) + '">' + esc(s.r[1]) + ' <small>' + esc(zones[s.zone].icon + ' ' + s.pen.label) + '</small></button></li>'; }).join('') : '<li class="zw-none">No animal by that name in the zoo yet.</li>';
    res.hidden = false;
  }
  q.addEventListener('input', function () { search(q.value); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var b = res.querySelector('button'); if (b) b.click(); } if (e.key === 'Escape') { res.hidden = true; } });
  res.addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (!b) return; var s = SPID[b.dataset.id]; res.hidden = true; q.value = s.r[1]; setGuide(s); });
  function setGuide(s) { guide = s; var z = zones[s.zone]; $('zw-out').innerHTML = '<strong>' + esc(s.r[1]) + '</strong> is in <strong>' + esc(z.icon + ' ' + z.name) + '</strong>, enclosure “' + esc(s.pen.label) + '”. Follow the gold arrow, or <button type="button" class="zw-ride" id="zw-ride">ride the tram to that zone</button>.'; var rb = $('zw-ride'); if (rb) rb.addEventListener('click', function () { var p = ZP[s.zone]; ride(p.x, p.y, z.name); }); }
  var zdlg = null;
  function inspect(s) {
    var first = !SEEN[s.id]; S.add('zoo', 'seen', s.id); SEEN[s.id] = 1; paint(); if (guide && guide.id === s.id) guide = null;
    if (first) { S.award('zoo-first', '🦒', 'Zoo visitor', 'Wildlife Zoo', 'Read a first plaque.'); var z = zones[s.zone]; if (z.sp.every(function (x) { return SEEN[x.id]; })) S.award('zoo-z' + z.bi, z.icon, z.name + ' keeper', 'Wildlife Zoo', 'Read every plaque in the ' + z.name + ' zone.'); if (seenCount() >= SP.length) S.award('zoo-all', '🐠', 'Zookeeper and aquarist', 'Wildlife Zoo', 'Read the plaque of every animal in the zoo.'); }
    if (first) [10, 100, 500, 1000, 2000].forEach(function (m) { if (seenCount() === m) S.award('zoo-n' + m, m >= 1000 ? '🏅' : '🦓', m + ' animals visited', 'Wildlife Zoo', 'Read the plaques of ' + m + ' different animals.'); });
    if (s.az && AZU) { setTimeout(function () { AZU.openModal(s.az); }, 40); return; }
    if (s.i >= 0) { setTimeout(function () { U.open(s.i); }, 40); return; }   /* deferred: the Field Guide closes its own profile on the same E keypress that opened it */
    var d = zdlg; if (!d) { d = zdlg = document.createElement('dialog'); d.className = 'fig-modal zoo-modal'; document.body.appendChild(d); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.fig-close')) d.close(); }); d.addEventListener('close', function () { var cv = $('zw-cv'); if (cv) cv.focus({ preventScroll: true }); }); }
    if (d.open) return; var a = s.log || {}, z2 = zones[s.zone];
    d.innerHTML = '<div class="fig-card zoo-card"><button type="button" class="fig-close" aria-label="Close plaque">×</button><p class="zoo-kicker">' + esc(z2.icon + ' ' + z2.name.toUpperCase()) + ' · ' + esc(s.pen.label.toUpperCase()) + ' · SPECIES LOG</p><div class="zoo-head"><span class="zoo-icon" aria-hidden="true">' + esc(a.icon || '') + '</span><h3>' + esc(s.r[1]) + '</h3></div><p>' + esc(a.fact || 'Not in the Species Log') + '</p><p class="zoo-src">From the Lab’s Species Log. Drawn in the zoo as a stylised figure, not to scale. <a href="animals.html">Open the full Species Log</a>.</p></div>';
    d.showModal(); var x = d.querySelector('.fig-close'); if (x) x.focus({ preventScroll: true });
  }

  /* ---------- people to talk to ---------- */
  function zoneNpcTree(z) {
    return { start: 's', nodes: { s: { text: ZINTRO[z.bi] + ' This zone has ' + z.sp.length + ' animals in ' + z.pens.length + ' enclosures.', choices: [{ t: 'Where is the next zone?', next: 'n' }, { t: 'Ride the tram somewhere', next: 'tram' }, { t: 'Thanks', end: true }] },
      n: { text: 'Every zone opens onto the avenues at its two ends. Follow the signs, or press a tram button above the map to jump to any zone.', choices: [{ t: 'Back', next: 's' }, { t: 'Bye', end: true }] },
      tram: { text: 'Where to?', choices: zones.filter(function (q) { return q.bi !== z.bi; }).slice(0, 8).map(function (q) { return { t: q.icon + ' ' + q.name, run: function () { var p = ZP[q.bi]; ride(p.x, p.y, q.name); }, end: true }; }).concat([{ t: 'Stay here', end: true }]) } } };
  }
  var npcs = [{ id: 'keeper', name: 'Mei', role: 'Head zookeeper', x: PLAZA.x + PLAZA.w / 2 + 130, y: PLAZA.y + 470, face: -1, look: { skin: 2, hair: 'bun', hairColor: 1, hat: 'cap', outfit: 'jacket', color: 3, badge: 'star' },
    tree: { start: 's', nodes: { s: { text: 'Welcome to the zoo. It is ' + zones.length + ' zones, about ' + pens.length + ' enclosures and ' + SP.length + ' animals. Use the search box to find any of them, and the tram buttons to jump between zones.', choices: [{ t: 'Where should I start?', next: 'a' }, { t: 'Take me to the aquarium tunnel', run: function () { var p = ZP[3]; ride(p.x, p.y, zones[3].name); }, end: true }, { t: 'Thanks', end: true }] }, a: { text: 'The aquarium tunnel in the middle is the showpiece. For a classic walk, take the savanna and rainforest zones, then end in the nocturnal cavern. Plaques give a profile; “Not in the Species Log” means the Lab has not found a citation for that fact.', choices: [{ t: 'Back', next: 's' }, { t: 'Bye', end: true }] } } } }];
  zones.forEach(function (z) { npcs.push({ id: 'z' + z.bi, name: ['Ravi', 'Amara', 'Ingrid', 'Kai', 'Elena', 'Omar', 'Tashi', 'Lucía', 'Noor', 'Jonas', 'Mina', 'Dario', 'Freya', 'Hugo', 'Sana', 'Tomas', 'Lena', 'Bao', 'Zara', 'Idris'][z.bi % 20], role: z.name.split(/ & |, /)[0] + ' keeper', x: z.x - AV / 2, y: z.streets[0].y + SH / 2 + 26, face: 1, look: { skin: (z.bi * 2) % 6, hair: ['short', 'long', 'bun', 'curly', 'short', 'none', 'long', 'bun', 'short'][z.bi % 9], hairColor: z.bi % 6, hat: ['explorer', 'cap', 'beanie', 'cap', 'none', 'explorer', 'beanie', 'cap', 'none'][z.bi % 9], outfit: ['jacket', 'tee', 'hoodie', 'labcoat', 'jacket', 'tee', 'hoodie', 'jacket', 'labcoat'][z.bi % 9], color: (z.bi * 3) % 8, badge: 'none' }, tree: zoneNpcTree(z) }); });

  /* ---------- the roaming world ---------- */
  var minimap = $('zw-mini'); minimap.height = Math.min(320, Math.round(minimap.width * WORLD.h / WORLD.w)); var mctx = minimap.getContext('2d'), lastT = 0;
  function drawMini(P, t) {
    var w = minimap.width, h = minimap.height, sx = Math.min(w / WORLD.w, h / WORLD.h), sy = sx; mctx.clearRect(0, 0, w, h); mctx.fillStyle = 'rgba(11,16,33,.78)'; mctx.fillRect(0, 0, w, h);
    zones.forEach(function (z) { mctx.fillStyle = z.ground[1]; mctx.globalAlpha = .85; mctx.fillRect(z.x * sx, z.y * sy, z.w * sx, z.hh * sy); }); mctx.globalAlpha = 1;
    streets.forEach(function (s) { mctx.fillStyle = s.kind === 'tunnel' ? '#2aa5b4' : '#d8c294'; mctx.fillRect(s.x * sx, s.y * sy, Math.max(1, s.w * sx), Math.max(1, s.h * sy)); });
    if (guide) { var gx = guide.spot.x * sx, gy = guide.spot.y * sy; mctx.fillStyle = '#d4af37'; mctx.beginPath(); mctx.arc(gx, gy, 3.5 + Math.abs(Math.sin(t * 4)) * 2, 0, 7); mctx.fill(); }
    mctx.fillStyle = '#fff'; mctx.strokeStyle = '#0b1021'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(P.x * sx, P.y * sy, 3.5, 0, 7); mctx.stroke(); mctx.fill();
  }
  function items(t) {
    var cam = game ? game.cam() : { x: 0, y: 0, zoom: 1 }, cv = $('zw-cv'), vw = cv.clientWidth / cam.zoom, vh = cv.clientHeight / cam.zoom, out = [];
    var x0 = cam.x - 120, x1 = cam.x + vw + 120, y0 = cam.y - 160, y1 = cam.y + vh + 160, dt = Math.min(.05, t - lastT || .016); lastT = t;
    decor.trees.forEach(function (tr) { if (tr.x < x0 || tr.x > x1 || tr.y < y0 || tr.y > y1 + 60) return; var pal = tr.z === 6 ? ['#17503c', '#25785a', '#4fb58a'] : tr.z === 1 ? ['#6f8a2c', '#97b040', '#c8d870'] : tr.z === 8 ? ['#2a2a5c', '#3f3f8a', '#6a6ad0'] : tr.z === 2 ? ['#2a5c4a', '#3f8a6f', '#a8e6d0'] : null; out.push({ y: tr.y, draw: function (c) { ISO.tree(c, tr.x, tr.y, tr.r, RM ? 0 : t, pal); } }); });
    var night = true; decor.lamps.forEach(function (l) { if (l.x < x0 || l.x > x1 || l.y < y0 || l.y > y1 + 60) return; out.push({ y: l.y, draw: function (c) { lamp(c, l, t, night); } }); });
    decor.benches.forEach(function (b) { if (b.x < x0 || b.x > x1 || b.y < y0 || b.y > y1) return; out.push({ y: b.y, draw: function (c) { bench(c, b); } }); });
    KIOSKS.forEach(function (k) { if (k.x < x0 - 60 || k.x > x1 + 60 || k.y < y0 || k.y > y1 + 80) return; out.push({ y: k.y, draw: function (c) { kiosk(c, k, t); } }); });
    visitors.forEach(function (v) { stepVisitor(v, dt); if (v.x < x0 || v.x > x1 || v.y < y0 || v.y > y1) return; out.push({ y: v.y, draw: function (c) { X.drawAvatar(c, v.x, v.y, 1, v.look, v.moving ? v.step : 0, v.dir); } }); });
    return out;
  }
  function drawBack(c, cam, t, cw, ch) {
    var dt = Math.min(.05, t - (drawBack.t || t)) || .016; drawBack.t = t;
    drawGround(c, cam, t, cw, ch); drawPlaza(c, t);
    var x0 = cam.x - 20, x1 = cam.x + cw + 20, y0 = cam.y - 20, y1 = cam.y + ch + 20;
    pens.forEach(function (p) { if (p.x > x1 || p.x + PW < x0 || p.y > y1 || p.y + PH < y0) return; drawPen(c, p, t, dt); });
    pens.forEach(function (p) { if (p.x > x1 || p.x + PW < x0 || p.y > y1 + 30 || p.y + PH < y0 - 30) return; p.sp.forEach(function (s) { drawSign(c, s, t); }); });
    drawTram(c, t);
  }
  function drawFront(c, cam, t, cw, ch) {
    drawTunnelFish(c, cam, t, cw, ch);
    /* the cavern is dark: shade the whole zone, then the lamps glow through it */
    var z = zones[8]; if (z.x < cam.x + cw && z.x + z.w > cam.x && z.y < cam.y + ch && z.y + z.hh > cam.y) { c.fillStyle = 'rgba(6,5,24,.42)'; c.fillRect(z.x, z.y, z.w, z.hh); }
    if (guide && game) {   /* off-screen guide arrow at the screen edge */
      var P = game.player, gx = guide.spot.x, gy = guide.spot.y, dx = gx - P.x, dy = gy - P.y, d = Math.hypot(dx, dy);
      var on = gx > cam.x + 30 && gx < cam.x + cw - 30 && gy > cam.y + 20 && gy < cam.y + ch - 20;
      if (!on && d > 1) { var ux = dx / d, uy = dy / d, ex = cam.x + cw / 2 + ux * Math.min(cw / 2 - 36, (ch / 2 - 36) / Math.max(.001, Math.abs(uy)) * Math.abs(ux)), ey = cam.y + ch / 2 + uy * Math.min(ch / 2 - 36, (cw / 2 - 36) / Math.max(.001, Math.abs(ux)) * Math.abs(uy)); ex = Math.max(cam.x + 30, Math.min(cam.x + cw - 30, ex)); ey = Math.max(cam.y + 30, Math.min(cam.y + ch - 30, ey)); c.save(); c.translate(ex, ey); c.rotate(Math.atan2(uy, ux)); c.fillStyle = '#d4af37'; c.strokeStyle = '#0b1021'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, 0); c.lineTo(-10, -12); c.lineTo(-4, 0); c.lineTo(-10, 12); c.closePath(); c.stroke(); c.fill(); c.restore(); c.fillStyle = '#0b1021'; c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; var tx = ex - Math.cos(Math.atan2(uy, ux)) * 0, label = Math.round(d / 40) + ' m'; c.fillStyle = 'rgba(11,16,33,.85)'; c.fillRect(ex - 20, ey + 14, 40, 15); c.fillStyle = '#ffe9a8'; c.fillText(label, ex, ey + 25); }
    }
    drawMini(game ? game.player : { x: 0, y: 0 }, t);
  }

  /* ---------- T24: the 3D zoo ----------
     The generic 3D room squeezed this very large world into one floor texture and lit it with one lamp per grid cell
     (about two thousand), which broke the shader: every animal and the floor rendered as unlit navy and maroon.
     Here the zoo builds its own scene: biome-coloured ground for each zone, paved streets and avenues, clay plinths
     under every enclosure, trees along the avenues, and upright lit diorama cases for the enclosures nearest the
     explorer, each showing that enclosure's full-colour animals live (the same drawing as the 2D zoo). */
  function scene3d(k) {
    var T = k.THREE, sc = k.scene, toV = k.toV, PXu = k.PX;
    k.backdrop('sky');
    var U = function (v) { return v / PXu; };
    /* ground: one slab per zone in its biome colour, then the streets on top */
    zones.forEach(function (z) {
      if (!z.pens.length) return; var th = THEME[z.bi] || THEME[0];
      var m = new T.Mesh(new T.BoxGeometry(U(z.w), .12, U(z.hh)), k.toon('turf', th[1]));
      var v = toV(z.x + z.w / 2, z.y + z.hh / 2); m.position.set(v.x, -.06, v.z); m.receiveShadow = true; sc.add(m);
    });
    var gv = toV(GARDEN.x + GARDEN.w / 2, GARDEN.y + GARDEN.h / 2), gm = new T.Mesh(new T.BoxGeometry(U(GARDEN.w), .12, U(GARDEN.h)), k.toon('turf', '#4f9a4a')); gm.position.set(gv.x, -.06, gv.z); gm.receiveShadow = true; sc.add(gm);
    var under = new T.Mesh(new T.BoxGeometry(U(WORLD.w) + 2, .5, U(WORLD.h) + 2), k.toon('turf', '#5a9a4c')); under.receiveShadow = true; under.position.set(0, -.4, 0); sc.add(under);
    var paveM = k.toon('path', '#dcc79e'), avM = k.toon('stone', '#cdbb94'), tunM = k.toon('stone', '#2f6f88'), plazaM = k.toon('stone', '#e3d9c6');
    streets.forEach(function (st) {
      var m = new T.Mesh(new T.BoxGeometry(U(st.w), .06, U(st.h)), st.kind === 'avenue' ? avM : st.kind === 'tunnel' ? tunM : st.kind === 'plaza' ? plazaM : paveM);
      var v = toV(st.x + st.w / 2, st.y + st.h / 2); m.position.set(v.x, .02, v.z); m.receiveShadow = true; sc.add(m);
    });
    /* enclosure plinths (instanced): a clay slab per pen in its zone's ground colour with a timber fence rail on the street side */
    var plG = new T.BoxGeometry(U(PW) - .12, .32, U(PH) - .12), plM = k.toon('stone', '#ffffff');
    var pl = new T.InstancedMesh(plG, plM, pens.length), railG = new T.BoxGeometry(U(PW) - .1, .32, .1), rail = new T.InstancedMesh(railG, k.toon('wood', '#7a5a34'), pens.length);
    var mtx = new T.Matrix4(), col = new T.Color();
    pens.forEach(function (p, i) {
      var v = toV(p.x + PW / 2, p.y + PH / 2); mtx.makeTranslation(v.x, .16, v.z); pl.setMatrixAt(i, mtx);
      var th = THEME[p.zone] || THEME[0]; pl.setColorAt(i, col.set(p.cat === 3 ? '#2f7f9a' : p.cat === 2 ? '#2e2b58' : th[0]));
      var rv = toV(p.x + PW / 2, p.top ? p.y + PH - 4 : p.y + 4); mtx.makeTranslation(rv.x, .48, rv.z); rail.setMatrixAt(i, mtx);
    });
    pl.receiveShadow = true; sc.add(pl); sc.add(rail);
    /* trees (instanced): layered pines in the cold zones, full round crowns elsewhere, flat-topped acacias on the savanna */
    function crown(kind) {
      var gs = [], put = function (g, x, y, z) { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.translate(x, y, z); gs.push(g); }, rk = function (r0, sd) { return k.fx && !LOWT ? k.fx.rock(r0, sd, 2) : new T.IcosahedronGeometry(r0, 1); };
      if (kind === 'pine') [[.62, .8, 0], [.5, .72, .38], [.36, .62, .76], [.2, .42, 1.12]].forEach(function (q) { put(new T.ConeGeometry(q[0], q[1], 10), 0, .1 + q[2], 0); });
      else if (kind === 'flat') [[.62, 0, .5, 0], [.5, .42, .42, .1], [.48, -.42, .44, -.12], [.4, .05, .62, -.3]].forEach(function (q, i) { var g = rk(q[0], i * 5 + 2); g.scale(1, .42, 1); put(g, q[1], q[2], q[3]); });
      else [[.52, 0, .42, 0], [.38, .34, .3, .14], [.38, -.32, .34, -.1], [.34, .04, .34, .36], [.36, -.04, .74, -.06]].forEach(function (q, i) { put(rk(q[0], i * 7 + 3), q[1], q[2], q[3]); });
      return k.merge(gs);
    }
    var LOWT = !k.fx || k.fx.tier === 'low', tr = decor.trees, sets = { pine: [], flat: [], round: [] }; tr.forEach(function (t0) { sets[t0.z === 2 || t0.z === 6 || t0.z === 10 ? 'pine' : t0.z === 1 || t0.z === 9 ? 'flat' : 'round'].push(t0); });
    k.theme = { frame: 'wood|#7a5a34', frame2: 'iron|#2c3448', pot: 'pot|#c8683f' };
    var quat = new T.Quaternion(), UPV = new T.Vector3(0, 1, 0), trunkG = new T.CylinderGeometry(.07, .12, .8, 9); trunkG.translate(0, .4, 0);
    Object.keys(sets).forEach(function (kind) {
      var L = sets[kind]; if (!L.length) return; var R = rng(77);
      if (kind !== 'flat') {   /* the Lab's own tree and pine, tinted for the biome, in chunks so that trees behind the camera are not drawn */
        var ch = {}; L.forEach(function (t0, i) { var v = toV(t0.x, t0.y), s0 = Math.max(.85, Math.min(1.9, (t0.r || 16) / 14)) * (.85 + R() * .35); (ch[Math.floor(v.x / 30) + ',' + Math.floor(v.z / 30)] = ch[Math.floor(v.x / 30) + ',' + Math.floor(v.z / 30)] || []).push({ x: v.x, z: v.z, ry: R() * 6.28, s: s0 * (kind === 'pine' ? .95 : .82), tint: kind === 'pine' ? (t0.z === 2 ? '#4f9a7f' : '#357a58') : t0.z === 8 ? '#3b8490' : ['#4b9a58', '#5eac5a', '#3f8a56', '#7ab858'][i % 4] }); });
        Object.keys(ch).forEach(function (c) { k.many(kind === 'pine' ? 'pine' : 'tree', ch[c]); }); return;
      }
      var trunks = new T.InstancedMesh(trunkG, k.toon('wood', '#6a4526'), L.length), crowns = new T.InstancedMesh(crown(kind), k.toon('leaf', '#ffffff'), L.length);
      L.forEach(function (t0, i) { var v = toV(t0.x, t0.y), s0 = Math.max(.85, Math.min(1.9, (t0.r || 16) / 14)) * (.85 + R() * .35), py = v.clone(); quat.setFromAxisAngle(UPV, R() * 6.28);
        mtx.compose(py, quat, new T.Vector3(s0, s0 * 1.5, s0)); trunks.setMatrixAt(i, mtx); py.y = s0 * .75; mtx.compose(py, quat, new T.Vector3(s0, s0, s0)); crowns.setMatrixAt(i, mtx); crowns.setColorAt(i, col.set('#8aa53a')); });
      trunks.castShadow = crowns.castShadow = crowns.receiveShadow = true; sc.add(trunks); sc.add(crowns);
    });
    /* street lamps and benches, planned for the streets from the start and now standing in 3D too */
    (function () { var cut = function (L, n, f) { var ch = {}; L.forEach(function (q, i) { var v = toV(q.x, q.y), c = Math.floor(v.x / 40) + ',' + Math.floor(v.z / 40); (ch[c] = ch[c] || []).push(f(v, i)); }); Object.keys(ch).forEach(function (c) { k.many(n, ch[c]); }); };
      cut(decor.lamps, 'lamppost', function (v) { return { x: v.x, z: v.z }; }); cut(decor.benches, 'bench', function (v) { return { x: v.x, z: v.z, ry: Math.PI }; });
      var halos = []; for (var i = 0; i < 8; i++) { var h = k.halo('#ffc878', 2.3, .4); h.visible = false; sc.add(h); halos.push(h); } var at = decor.lamps.map(function (q) { return toV(q.x, q.y); }), nx = -1;
      k.tickers.push(function (t) { if (t < nx) return; nx = t + .4; var P = k.playerPos(); at.slice().sort(function (a, b) { return Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z); }).slice(0, 8).forEach(function (v, i) { halos[i].visible = true; halos[i].position.set(v.x, 2.5, v.z); }); }); })();
    /* warm lamps that travel with the explorer, so the cases in view are always lit */
    var lamps = [new T.PointLight('#ffe2b0', 26, 22, 1.6), new T.PointLight('#ffd7a0', 18, 18, 1.6)]; lamps.forEach(function (L) { sc.add(L); });
    /* ---------- T25: grand entrance gate, ticket booth and plaza ---------- */
    (function gate() {
      var P = PLAZA, gx = P.x + P.w / 2, gy = P.y + 690, v = toV(gx, gy), G = new T.Group(); G.position.set(v.x, 0, v.z);
      var stone = k.toon('stone', '#d9ccb0'), dark = k.toon('roof', '#1a2342'), gold = k.toon('gold', '#d4af37'), wood = k.toon('wood', '#7a5a34');
      function box(w, h, d, m, x, y, z) { var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; G.add(b); return b; }
      /* twin towers with stepped caps */
      [-1, 1].forEach(function (s) {
        box(1.3, 4.6, 1.3, stone, s * 3.2, 2.3, 0); box(1.6, .3, 1.6, gold, s * 3.2, 4.75, 0); box(1.1, .7, 1.1, dark, s * 3.2, 5.25, 0);
        var cap = new T.Mesh(new T.ConeGeometry(.85, 1.1, 4), k.toon('roof', '#2a3a6a')); cap.position.set(s * 3.2, 6.15, 0); cap.rotation.y = Math.PI / 4; cap.castShadow = true; G.add(cap);
        var flag = new T.Mesh(new T.BoxGeometry(.6, .38, .04), k.toon('accent', s < 0 ? '#2aa56a' : '#d8b46a')); flag.position.set(s * 3.2 + .32, 7.1, 0); G.add(flag);
        box(.06, 1.2, .06, gold, s * 3.2, 6.9, 0);
        /* planters with shrubs either side */
        var pl0 = k.std('plant'); pl0.position.set(s * 4.7, 0, .7); pl0.scale.setScalar(1.7); G.add(pl0); var ln0 = k.std('lantern'); ln0.position.set(s * 2.45, 3.1, .3); ln0.scale.setScalar(1.5); G.add(ln0); var fm0 = k.std('flame'); fm0.position.copy(ln0.position); fm0.scale.setScalar(1.5); G.add(fm0); var hl0 = k.halo('#ffb45a', 2.6, .45); hl0.position.set(s * 2.45, 3.4, .4); G.add(hl0);
      });
      /* the arch: a half ring between the towers, with a lintel board carrying the name */
      var arch = new T.Mesh(new T.TorusGeometry(2.6, .32, 8, 24, Math.PI), stone); arch.position.set(0, 4.1, 0); arch.castShadow = true; G.add(arch);
      box(6.4, .9, .5, dark, 0, 4.6, .35);
      var cv = document.createElement('canvas'); cv.width = 1024; cv.height = 128; var c = cv.getContext('2d');
      c.fillStyle = '#0b1021'; c.fillRect(0, 0, 1024, 128); c.strokeStyle = '#d4af37'; c.lineWidth = 8; c.strokeRect(8, 8, 1008, 112);
      c.fillStyle = '#ffe9a8'; c.font = '700 64px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LAZER WILDLIFE ZOO', 512, 68);
      var tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
      var sign = new T.Mesh(new T.PlaneGeometry(6.1, .76), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); sign.position.set(0, 4.6, .61); G.add(sign);
      /* the name board faces south, toward visitors arriving at the gate */
      sc.add(G);
      /* ticket booth with striped awning, window and a gold TICKETS board */
      var bv = toV(P.x + P.w / 2 - 330, P.y + 760), B = new T.Group(); B.position.set(bv.x, 0, bv.z);
      var body = new T.Mesh(new T.BoxGeometry(1.8, 1.7, 1.3), k.toon('stone', '#f1e6cc')); body.position.y = .85; body.castShadow = true; B.add(body);
      var win = new T.Mesh(new T.BoxGeometry(1.1, .6, .05), k.toon('glass', '#9fd8ff')); win.position.set(0, 1.15, -.66); B.add(win);
      for (var i = 0; i < 6; i++) { var st = new T.Mesh(new T.BoxGeometry(.32, .08, .7), k.toon('accent', i % 2 ? '#fff4dc' : '#c0392b')); st.position.set(-.8 + i * .32, 1.82, -.9); st.rotation.x = -.35; B.add(st); }
      var roof = new T.Mesh(new T.ConeGeometry(1.45, .8, 4), k.toon('roof', '#2a3a6a')); roof.position.y = 2.25; roof.rotation.y = Math.PI / 4; roof.castShadow = true; B.add(roof);
      var tl = k.label('TICKETS', { size: 34, color: '#ffe9a8' }); tl.position.set(0, 2.95, 0); B.add(tl); sc.add(B);
      /* turnstiles in front of the arch */
      for (var q = -2; q <= 2; q++) { if (!q) continue; var tv = toV(gx + q * 46, gy + 40), ts = new T.Mesh(new T.CylinderGeometry(.12, .16, .9, 8), k.toon('metal', '#c9cfe0')); ts.position.set(tv.x, .45, tv.z); ts.castShadow = true; sc.add(ts); var bar = new T.Mesh(new T.BoxGeometry(.7, .05, .05), gold); bar.position.set(tv.x, .8, tv.z); sc.add(bar); }
      /* fountain: basin, column and a soft water disc */
      var fv = toV(FOUNT.x, FOUNT.y), fg = new T.Group(); sc.add(fg); k.fountain(k.build(fg), fv.x, fv.z, 1.75, { frame: 'stone|#d9ccb0', frame2: 'stone|#b8a988' });
      /* kiosks around the plaza as little clay huts with their own boards */
      KIOSKS.forEach(function (kk) { var kv = toV(kk.x, kk.y), h = new T.Mesh(new T.BoxGeometry(1.2, 1.1, 1), k.toon('stone', '#efe4cc')); h.position.set(kv.x, .55, kv.z); h.castShadow = true; sc.add(h); var r = new T.Mesh(new T.ConeGeometry(1, .6, 4), k.toon('accent', kk.c)); r.position.set(kv.x, 1.4, kv.z); r.rotation.y = Math.PI / 4; sc.add(r); var lb = k.label(kk.t, { size: 26 }); lb.position.set(kv.x, 2.1, kv.z); sc.add(lb); });
    })();

    /* ---------- T25: open-air enclosures ----------
       The nearest enclosures become real 3D exhibits: a barrier to suit the habitat (timber post-and-rail, a stone
       wall, or glass for water and night houses), habitat props (trees, boulders, a pool, perches) and every animal
       as a clay figure (the same Blender/clay render the Field Guide uses) standing and moving on the ground. */
    var LOWQ = !k.fx || k.fx.tier === 'low', N = LOWQ ? 8 : 12, MAXA = LOWQ ? 5 : 8, CW = U(PW), CD = U(PH), pool = [], FL = .34;
    var BARRIER = { 0: 'timber', 1: 'timber', 2: 'stone', 3: 'glass', 4: 'timber', 5: 'stone', 6: 'stone', 7: 'glass', 8: 'glass', 9: 'timber', 10: 'stone', 11: 'timber', 12: 'glass', 13: 'timber', 14: 'timber', 15: 'timber', 16: 'stone', 17: 'timber', 18: 'stone', 19: 'glass' };
    var TREE = { 0: 'round', 1: 'flat', 2: 'none', 3: 'none', 4: 'round', 5: 'cactus', 6: 'pine', 7: 'round', 8: 'shroom', 9: 'flat', 10: 'pine', 11: 'round', 12: 'round', 13: 'round', 14: 'round', 15: 'round', 16: 'cycad', 17: 'round', 18: 'cactus', 19: 'none' };
    var WATER = { 2: 1, 3: 1, 7: 1, 12: 1, 19: 1 };
    function dispose(g) { g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map && o.material.__own) { o.material.map.dispose(); o.material.dispose(); } }); }
    function mesh(g, geo, m, x, y, z, ry) { var o = new T.Mesh(geo, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
    function buildPen(p) {
      var g = new T.Group(), R = rng(hash('pen3d' + p.idx)), th = THEME[p.zone] || THEME[0], kind = p.cat === 3 ? 'glass' : p.cat === 2 ? 'glass' : (BARRIER[p.zone] || 'timber');
      var hw = CW / 2 - .1, hd = CD / 2 - .1, front = p.top ? hd : -hd;   /* local z of the street-side edge */
      /* habitat ground: a darker inset bed with a soft rim */
      /* R1: water tanks get a caustic bed; deep-sea tanks (by species) go dark and glow */
      var deep = p.cat === 3 && p.sp.some(function (q) { return /angler|lantern|jelly|gulper|viperfish|dragonfish|hatchet|vampire squid|giant squid|colossal squid|firefly squid|siphonophore|comb jelly|cookiecutter|deep|abyss|nautilus/i.test(q.r[1] || ''); });
      mesh(g, new T.BoxGeometry(CW - .5, .06, CD - .5), k.toon(p.cat === 3 ? (deep ? 'abyss' : 'aquabed') : 'turf', p.cat === 3 ? (deep ? '#0d2a44' : '#1d5f78') : p.cat === 2 ? '#262248' : th[0]), 0, FL + .03, 0);
      /* barrier on all four sides; the street side is lower so the animals stay in view */
      var wood = k.toon('wood', '#6d4c2c'), stone = k.toon('stone', '#9a8f80'), glass = k.toon('glass', '#bfe9ff'), cap = k.toon('gold', '#d4af37');
      [[0, -hd, CW, 0], [0, hd, CW, 0], [-hw, 0, CD, 1], [hw, 0, CD, 1]].forEach(function (s) {
        var len = s[2], isFront = !s[3] && Math.sign(s[1]) === Math.sign(front), hgt = isFront ? .55 : 1.1, along = s[3] ? 'z' : 'x';
        if (kind === 'timber') {
          for (var t0 = -len / 2; t0 <= len / 2 + .01; t0 += .8) { var px = along === 'x' ? t0 : s[0], pz = along === 'x' ? s[1] : t0; mesh(g, new T.BoxGeometry(.12, hgt + .1, .12), wood, px, FL + (hgt + .1) / 2, pz); }
          [.35, .75].forEach(function (f) { if (f * 1.1 > hgt) return; mesh(g, along === 'x' ? new T.BoxGeometry(len, .08, .06) : new T.BoxGeometry(.06, .08, len), wood, s[0], FL + f * hgt + .05, s[1]); });
        } else if (kind === 'stone') {
          mesh(g, along === 'x' ? new T.BoxGeometry(len, hgt * .7, .3) : new T.BoxGeometry(.3, hgt * .7, len), stone, s[0], FL + hgt * .35, s[1]);
          mesh(g, along === 'x' ? new T.BoxGeometry(len + .1, .08, .36) : new T.BoxGeometry(.36, .08, len + .1), k.toon('stone', '#c9bfa8'), s[0], FL + hgt * .7 + .04, s[1]);
        } else {
          var gh = isFront ? .9 : 1.5;
          mesh(g, along === 'x' ? new T.BoxGeometry(len, .22, .26) : new T.BoxGeometry(.26, .22, len), stone, s[0], FL + .11, s[1]);
          var pane = mesh(g, along === 'x' ? new T.BoxGeometry(len, gh, .04) : new T.BoxGeometry(.04, gh, len), glass, s[0], FL + .22 + gh / 2, s[1]); pane.castShadow = false;
          mesh(g, along === 'x' ? new T.BoxGeometry(len, .05, .08) : new T.BoxGeometry(.08, .05, len), cap, s[0], FL + .22 + gh, s[1]);
        }
      });
      /* habitat props at the back half, away from the street */
      var back = -Math.sign(front) || -1, tr = TREE[p.zone] || 'round';
      if (p.cat === 3 || WATER[p.zone]) { var pw = mesh(g, new T.CylinderGeometry(CW * .22, CW * .24, .08, 20), k.toon('glass', p.cat === 3 ? '#2f8fb0' : '#4fb7cf'), (R() - .5) * CW * .3, FL + .07, back * CD * .12); pw.scale.z = .6; pw.castShadow = false; }
      if (p.cat === 3) { var vol = mesh(g, new T.BoxGeometry(CW - .6, 1.2, CD - .6), k.toon('glass', deep ? '#123a6a' : '#4fb7e0'), 0, FL + .7, 0); vol.material = vol.material.clone(); vol.material.opacity = deep ? .4 : .22; vol.castShadow = false; }
      if (p.cat === 3 && k.fx && k.fx.tier !== 'low') {
        if (!deep) { var rays = k.fx.godRays(CW - .7, 1.25, CD - .7, '#c4f1ff', 4); rays.position.y = FL + .06; g.add(rays); }   /* volumetric shafts through clear water */
        else {   /* bioluminescence: drifting plankton and larger lure lights, picked up by the bloom pass */
          var pk = k.fx.plankton(CW - .8, 1.1, CD - .8, '#5ff2ff', 160); pk.position.y = FL + .12; g.add(pk);
          var lure = k.fx.plankton(CW - .9, 1.0, CD - .9, '#a7ffcf', 14); lure.position.y = FL + .15; lure.material.uniforms.uColor.value.multiplyScalar(1.8); g.add(lure);
        }
      }
      if (p.cat === 2 && k.fx && k.fx.tier !== 'low') { var ff = k.fx.plankton(CW - .8, 1.3, CD - .8, '#ffd36a', 40); ff.position.y = FL + .2; g.add(ff); }   /* the night house: warm glow-worms and fireflies */
      var leafC = p.cat === 2 ? '#2b7480' : p.zone === 1 || p.zone === 9 ? '#7a9a3a' : '#2f7a46';
      for (var i = 0, n = tr === 'none' ? 0 : 2 + Math.floor(R() * 2); i < n; i++) {
        var x = (-.4 + i * .4 + (R() - .5) * .15) * CW, z = back * CD * (.22 + R() * .12), sz = .8 + R() * .5;
        if (tr === 'cactus') { mesh(g, new T.CylinderGeometry(.12, .14, .9 * sz, 8), k.toon('leaf', '#3f8f4f'), x, FL + .45 * sz, z); mesh(g, new T.CylinderGeometry(.08, .08, .35 * sz, 8), k.toon('leaf', '#3f8f4f'), x + .18, FL + .55 * sz, z); continue; }
        if (tr === 'shroom') { mesh(g, new T.CylinderGeometry(.06, .08, .5 * sz, 6), k.toon('stone', '#e8dcc8'), x, FL + .25 * sz, z); mesh(g, new T.SphereGeometry(.3 * sz, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), k.toon('glow', ['#7ad0ff', '#5fe0b4', '#ffb87a'][i % 3]), x, FL + .5 * sz, z); continue; }
        if (tr === 'round' || tr === 'pine') { var to = k.std(tr === 'pine' ? 'pine' : 'tree', tr === 'pine' ? null : { leaf: 'leaf|' + leafC, leafDark: 'leaf|' + (p.cat === 2 ? '#1f5a66' : '#22603a') }); to.position.set(x, FL, z); to.rotation.y = R() * 6; to.scale.setScalar(.72 * sz); g.add(to); continue; }
        mesh(g, new T.CylinderGeometry(.07, .1, .7 * sz, 6), k.toon('wood', '#5a3a1c'), x, FL + .35 * sz, z);
        if (tr === 'pine') mesh(g, crown('pine').scale(.9 * sz, .9 * sz, .9 * sz), k.toon('leaf', '#2a6e50'), x, FL + .4 * sz, z);
        else if (tr === 'flat') mesh(g, crown('flat').scale(.9 * sz, .9 * sz, .9 * sz), k.toon('leaf', '#8aa53a'), x, FL + .5 * sz, z);
        else if (tr === 'cycad') for (var f = 0; f < 6; f++) { var fr = mesh(g, new T.BoxGeometry(.7 * sz, .04, .14), k.toon('leaf', '#2f8a3a'), x, FL + .75 * sz, z, f * Math.PI / 3); fr.rotation.z = .35; }
        else { mesh(g, crown('round').scale(.95 * sz, .95 * sz, .95 * sz), k.toon('leaf', leafC), x, FL + .62 * sz, z);
          if (k.fx && k.fx.tier !== 'low') { var lc = k.fx.leafCards(1.25 * sz, leafC); lc.position.set(x, FL + 1.02 * sz, z); lc.rotation.y = R() * 3; g.add(lc); } }   /* R1: alpha-masked leaf cards soften the crown's outline */
      }
      for (var b = 0; b < 2 + Math.floor(R() * 2); b++) { var br = .18 + R() * .2, bg = k.fx && k.fx.tier !== 'low' ? k.fx.rock(br, p.idx * 7 + b, 2) : new T.DodecahedronGeometry(br, 0);   /* R1: displaced rock geometry */
        var bo = mesh(g, bg, k.toon('stone', p.zone === 5 || p.zone === 18 ? '#a37a4c' : '#7d7a72'), (R() - .5) * CW * .7, FL + .12, back * CD * (.05 + R() * .3)); if (!(k.fx && k.fx.tier !== 'low')) bo.scale.y = .7; }
      if (p.cat === 1) for (var pp = 0; pp < 2; pp++) { var px0 = (-.25 + pp * .5) * CW; mesh(g, new T.CylinderGeometry(.04, .05, 1.2, 6), k.toon('wood', '#5a3f24'), px0, FL + .6, back * CD * .2); mesh(g, new T.BoxGeometry(.7, .05, .05), k.toon('wood', '#5a3f24'), px0, FL + 1.15, back * CD * .2); }
      /* the enclosure board on the street side */
      var lb = k.label(p.label, { size: 24, scale: .0075 }); lb.position.set(0, FL + 1.3, front); g.add(lb); k.bake(g);
      return g;
    }
    /* R2 animals: every animal is a jointed 3D model (ctx.creature). It turns toward where it walks, its feet follow the ground it
       covers, birds open their wings to fly, fish and whales swim with the whole body, bats and sloths hang from the bough. */
    function makeAnimal(o) {
      var c = k.creature(o.sp.r, E.palFor(o.sp.r)); if (!c) return null;
      var sz = .8 * Math.pow(o.sp.size || .85, 1.15) * (.94 + .12 * (((o.ph || 0) * 7.3) % 1));   /* the longest side of a model is 2.3 units */
      c.obj.scale.setScalar(sz); c.sz = sz; c.o = o; c.yaw = (o.dir || 1) > 0 ? 0 : Math.PI; c.tilt = 0; return c;
    }
    function placeAnimal(c, p, t, dt) {
      var o = c.o, sp = o.sp, depth = p.top ? (.16 + .66 * o.v) : (.84 - .66 * o.v), v = toV(p.x + 26 + o.u * (PW - 52), p.y + depth * PH), y = FL + .06, m = c.obj, first = c.px == null;
      var mode = sp.swim ? 'swim' : sp.hang ? 'hang' : sp.air && o.mode === 'fly' ? 'fly' : 'walk';
      if (sp.swim) y = FL + .2 + .55 * (.5 + .5 * Math.sin((o.ph || 0) + (RM ? 0 : t * .5))); else if (sp.air) { y = FL + 1.19 + (mode === 'fly' ? .5 * Math.sin(Math.min(1, o.fl) * Math.PI) : 0); } else if (sp.hang) y = FL + 1.5;
      if (first) { c.px = v.x; c.py = y; c.pz = v.z; }
      var e = first ? 1 : Math.min(1, dt * 7), nx = c.px + (v.x - c.px) * e, ny = c.py + (y - c.py) * e, nz = c.pz + (v.z - c.pz) * e, dx = nx - c.px, dz = nz - c.pz, d = Math.hypot(dx, dz), sp0 = dt > 0 && !first ? d / dt : 0;
      if (sp0 > .05) { var want = Math.atan2(-dz, dx), q = Math.atan2(Math.sin(want - c.yaw), Math.cos(want - c.yaw)), turn = Math.max(-1, Math.min(1, q)) * Math.min(1, dt * 5); c.yaw += turn; if (dt > 0) c.tilt += ((mode === 'fly' || mode === 'swim' ? turn / dt * .12 : 0) - c.tilt) * Math.min(1, dt * 4); }
      c.px = nx; c.py = ny; c.pz = nz; m.position.set(nx, ny, nz); m.rotation.set(mode === 'hang' ? Math.PI : c.tilt, c.yaw, 0, 'YXZ');
      c.update(RM ? 0 : t, RM ? 0 : dt, { v: RM ? 0 : sp0, mode: mode, scale: c.sz });
    }
    for (var i = 0; i < N; i++) pool.push({ g: null, pen: null, an: [] });
    function assign(it, p) {
      it.pen = p; it.g = buildPen(p); var v = toV(p.x + PW / 2, p.y + PH / 2); it.g.position.set(v.x, 0, v.z); sc.add(it.g);
      var S0 = sim(p); it.an = S0.ag.slice(0, MAXA).map(makeAnimal).filter(Boolean); it.an.forEach(function (c) { sc.add(c.obj); placeAnimal(c, p, 0, 0); });
    }
    function release(it) { if (it.g) { sc.remove(it.g); dispose(it.g); } it.an.forEach(function (c) { sc.remove(c.obj); c.dispose(); }); it.g = null; it.pen = null; it.an = []; }
    var lastPick = -1, lastMini = -1;
    k.tickers.push(function (t, dt) {
      if (!game) return; var P = game.player, pv = toV(P.x, P.y);
      if (t - lastMini > .2) { lastMini = t; try { drawMini(P, t); } catch (e) {} }
      lamps[0].position.set(pv.x - 3, pv.y + 5, pv.z - 2); lamps[1].position.set(pv.x + 4, pv.y + 4, pv.z + 3);
      if (t - lastPick > .5) {
        lastPick = t;
        var near = pens.filter(function (p) { return Math.abs(p.x + PW / 2 - P.x) < 1500 && Math.abs(p.y + PH / 2 - P.y) < 1000; })
          .sort(function (a, b) { return Math.hypot(a.x + PW / 2 - P.x, a.y + PH / 2 - P.y) - Math.hypot(b.x + PW / 2 - P.x, b.y + PH / 2 - P.y); }).slice(0, N);
        pool.forEach(function (it) { if (it.pen && near.indexOf(it.pen) < 0) release(it); });
        var built = 0;
        near.forEach(function (p) { if (built >= 2 || pool.some(function (it) { return it.pen === p; })) return; var it = pool.filter(function (x) { return !x.pen; })[0]; if (!it) return; assign(it, p); built++; });
      }
      pool.forEach(function (it) { if (!it.pen) return; var S0 = sim(it.pen); if (!RM) S0.ag.forEach(function (o) { step(o, Math.min(.05, dt), t, S0); }); it.an.forEach(function (c) { placeAnimal(c, it.pen, t, Math.min(.05, dt)); }); });
    });
  }

  var startP = { x: PLAZA.x + PLAZA.w / 2, y: PLAZA.y + 845 };   /* T25: start just outside the entrance arch, facing it */
  game = X.Roam.create({ only3d: true, weather: true, canvas: $('zw-cv'), world: WORLD, bounds: walkable, solids: [], npcs: npcs, spots: spots, drawBack: drawBack, drawFront: drawFront, items: items, start: startP, speed: 215, zoom: 1.05, light: false, scene3d: scene3d, camDist: 8.5, camPitch: .42, mood: { sky: '#1b3a66', horizon: '#8fb4d8', fog: '#56708f', fogNear: 30, fogFar: 110, key: '#ffe9c4', keyI: 2.6, fill: '#cfe2ff', fillI: 1.25, ground: '#6a5a3a', stars: false } });
  try { if (/[?&]gl=force\b/.test(location.search)) window.LLL_ZOO_QA = { pens: pens, PW: PW, PH: PH, game: function () { return game; } }; } catch (e) {}   /* QA only: lets the browser checks stand at a given enclosure */
  window.LLL_ZOO_WALK = { species: SP.length, az: { rows: AZ ? AZ.count : 0, own: AZST.own, alias: AZST.alias, covered: AZ ? AZ.rows.filter(function (a) { return AZA[a[0]] && AZA[a[0]].pen; }).length : 0 }, azPlaque: function (slug) { return AZA[slug] && AZA[slug].id; },  pens: pens.length, zones: zones.length, world: WORLD, teleport: function (x, y) { game.teleport(x, y); }, zonePoint: function (i) { return ZP[i]; }, find: function (id) { var s = SPID[id]; if (s) setGuide(s); return !!s; }, inspect: function (id) { var s = SPID[id]; if (s) inspect(s); }, spotOf: function (id) { return SPID[id] && SPID[id].spot; }, state: function () { return { seen: seenCount(), total: SP.length, player: { x: game.player.x, y: game.player.y }, guide: guide && guide.id }; }, game: game, walkable: walkable, ids: SP.map(function (s) { return s.id; }) };
})();
