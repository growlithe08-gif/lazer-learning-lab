/* Walkable Zoo & Deep-Sea Aquarium Tunnel (T8dl).
   One continuous zoo you walk through, enclosure to enclosure, like a real park: an entrance plaza and tram, nine themed zones joined by avenues,
   about 140 habitat enclosures with live animals, and a glass aquarium tunnel through the middle. Every animal in the Field Guide Zoo (500 species)
   plus the Species Log animals that the Field Guide does not list has a plaque on its enclosure.
   Animals are drawn by the Field Guide sprite engine (LLL_ZOO_ENGINE) and behave by body plan (LLL_ZOO_EXHIBIT.groupFor); you are drawn by LLLX.drawAvatar,
   the same avatar as the city walk. homeOf() decides who may share a habitat: predators, primates and rough animals live alone. The 3D grounds are built by zoo-scene3d.js. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX, Z = window.LLL_ZOO500, E = window.LLL_ZOO_ENGINE, EX = window.LLL_ZOO_EXHIBIT, U = window.LLL_ZOO500_UI, ISO = window.LLL_ISO;
  if (!S || !X || !X.Roam || !Z || !E || !EX || !U) return;
  var AZ = window.LLL_AZ, AZU = window.LLL_AZ_UI;
  var AZB = [['Dog Lane', '🐕'], ['Cat & Pet Corner', '🐈'], ['Farmyard', '🐄'], ['Prehistoric Valley', '🦖'], ['Insect & Arachnid House', '🐜'], ['Reptile House', '🐍'], ['Freshwater Aquarium Hall', '🐟']];
  var RM = !!E.RM, rows = U.rows, BIO = AZ ? Z.biomes.concat(AZB) : Z.biomes;
  var PH = 520, SH = 200, AV = 190, ZM = 84;   /* T37: habitats two to eight times larger: 13 units deep and 13 to 28 wide, on streets 5 units across */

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
  var HANG = /(^|\s)sloth(?!\s*bear)|\bbat\b(?!-)|flying fox|pipistrelle|fruit bat|koala/i, GROUNDBIRD = /peafowl|fireback|grouse|ptarmigan|partridge|snowcock|monal|tragopan|turkey|capercaillie|rockfowl|bustard|pheasant|rhea|cassowary|ostrich|secretarybird|kakapo|kākāpō|florican|hoopoe|chough|lyrebird|kiwi|emu|crow|woodpecker|hummingbird/i, SEATURTLE = /sea turtle|green sea|hawksbill|leatherback|ridley/i;
  /* T37 who may share a home. Predators, primates and anything likely to hunt or fight its neighbours live alone; only animals that graze, wade, flock or
     swim peacefully together are mixed. kind: how the habitat is built. key: who may share it (none = one species). max: species. n: animals of one species. */
  var BIGCAT = /tiger|\blion\b|leopard|jaguar(?!undi)|cheetah|puma|cougar|panther|liger/i, WILDDOG = /wolf|hyena|dhole|dingo|wild dog|coyote|jackal|aardwolf/i,
    RISKYFISH = /piranha|\bpike\b|barracuda|lionfish|grouper|arowana|snakehead|moray|electric eel|wolffish|payara|\bgar\b|muskellunge|angler|viperfish|gulper|stonefish|tigerfish|bowfin|wels|goonch|arapaima|marlin|sailfish|swordfish|bichir|wolf fish|bass\b|perch\b|oscar\b|cichlid|fighting|betta/i,
    RISKYBIRD = /shrike|kookaburra|hornbill|toucan|cuckoo|crow|raven|magpie|\bjay\b|butcherbird|currawong|roadrunner|gull|skua|pelican|heron|egret|bittern|shoebill|marabou|cassowary|rooster|chicken|peafowl|peacock/i,
    ROUGH = /hippo|rhino|warthog|boar|\bpig\b|hog\b|peccary|elephant|tapir|moose|buffalo|bison|gaur|okapi|babirusa|tamaraw|musk ?ox|kouprey|bull\b/i, MEATDINO = /thero/, FERAL = /cave lion|saber|smilodon|hyaenodon|andrewsarchus|dire|megalania|short-faced|thylac|homother|amphicyon|daeodon|entelodont|terror/i;
  function homeOf(s) {
    var r = s.r, a = r[4], nm = r[1], z = s.zone;
    if (a === 'dino' && !s.swim) return dinoShape(nm) === 'thero' ? { kind: 'moat', w: 1080, n: 2, dino: 1 } : { kind: 'giant', key: 'plant-dino', max: 2, w: 1120, n: 2, dino: 1 };
    if (s.swim) {
      if (a === 'whale') return { kind: 'ocean', w: 1120, n: 3 }; if (a === 'dino') return { kind: 'ocean', w: 1120, n: 1 };
      if (a === 'shark') return /\bray\b|skate|manta/i.test(nm) ? { kind: 'tank', key: 'ray', max: 3, w: 860, n: 2 } : { kind: 'ocean', w: 900, n: 1 };
      if (a === 'turtle') return { kind: 'tank', key: 'seaturtle', max: 3, w: 860, n: 2 }; if (a === 'seal') return { kind: 'pool', w: 860, n: 4 };
      if (a === 'octo') return /jelly|coral|sponge|pyrosome|anemone/i.test(nm) ? { kind: 'tank', key: 'drift', max: 4, w: 660, n: 3 } : { kind: 'house', key: 'case-sea', max: 5, n: 1 };
      if (a === 'fish') return RISKYFISH.test(nm) ? { kind: 'tank', w: 560, n: 2 } : { kind: 'tank', key: 'fish', max: 5, w: 860, n: 3 };
      return { kind: 'house', key: 'case-sea', max: 5, n: 2 };
    }
    if (s.hang) return a === 'bat' ? { kind: 'cavern', key: 'bat', max: 3, w: 660, n: 3 } : { kind: 'bay', w: 560, n: 1 };
    if (a === 'raptor') return { kind: 'aviary', w: 640, n: 2 };
    if (a === 'bird' || a === 'bat') return RISKYBIRD.test(nm) ? { kind: 'aviary', w: 520, n: 2 } : { kind: 'aviary', key: s.air ? 'songbird' : 'groundbird', max: s.air ? 4 : 3, w: 860, n: 2 };
    if (a === 'wader') return RISKYBIRD.test(nm) ? { kind: 'marsh', w: 560, n: 2 } : { kind: 'marsh', key: 'wader', max: 4, w: 980, n: 3 };
    if (a === 'penguin') return { kind: 'pool', key: 'penguin', max: 3, w: 980, n: 4 }; if (a === 'seal') return { kind: 'pool', w: 860, n: 4 }; if (a === 'croc') return { kind: 'pool', w: 860, n: 2, croc: 1 };
    if (a === 'ratite') return /cassowary|kakapo/i.test(nm) ? { kind: 'bay', w: 620, n: 1 } : { kind: 'paddock', key: 'graze', max: 3, w: 1120, n: 2 };
    if (a === 'hoof') return z === 15 ? { kind: 'farm', key: /pig|hog|swine/i.test(nm) ? 'pig' : 'farm', max: 3, w: 980, n: 2 } : ROUGH.test(nm) ? { kind: 'giant', w: 980, n: 2 } : { kind: 'paddock', key: 'graze', max: 3, w: 1120, n: 3 };
    if (a === 'pachy') return FERAL.test(nm) ? { kind: 'moat', w: 1000, n: 2 } : { kind: 'giant', w: 1040, n: 3 };
    if (a === 'cat') return z === 14 ? { kind: 'yard', key: 'housecat', max: 3, w: 620, n: 1 } : BIGCAT.test(nm) ? { kind: 'moat', w: 960, n: /\blion\b/i.test(nm) ? 4 : 2, wet: !/lion|cheetah/i.test(nm) } : { kind: 'bay', w: 620, n: 1 };
    if (a === 'bear') return /red panda/i.test(nm) ? { kind: 'bay', w: 620, n: 2 } : { kind: 'moat', w: 960, n: 1, wet: 1 };
    if (a === 'canid') return z === 13 ? { kind: 'yard', key: 'dog', max: 3, w: 760, n: 1 } : WILDDOG.test(nm) ? { kind: 'moat', w: 900, n: 3 } : { kind: 'bay', w: 620, n: 2 };
    if (a === 'primate') return { kind: 'bay', w: /gorilla|orangutan|chimp|bonobo|gibbon|baboon|mandrill/i.test(nm) ? 900 : 660, n: 4, climb: 1 };
    if (a === 'turtle') return /snapping/i.test(nm) ? { kind: 'marsh', w: 560, n: 1 } : { kind: 'yard', key: 'tortoise', max: 3, w: 660, n: 2 }; if (a === 'lizard' && /komodo|monitor|tegu|rock iguana/i.test(nm)) return { kind: 'bay', w: 620, n: 1 };
    if (a === 'snake' || a === 'lizard' || a === 'frog' || a === 'bug') return { kind: 'house', key: 'case', max: 6, n: a === 'bug' ? 3 : 1 };
    return { kind: 'bay', w: 560, n: 2 };
  }
  SP.forEach(function (s) {
    var r = s.r, a = r[4], nm = r[1];
    s.swim = !!s.sw || a === 'fish' || a === 'shark' || a === 'whale' || a === 'octo' || (a === 'turtle' && SEATURTLE.test(nm));
    s.hang = !s.swim && HANG.test(nm);
    s.air = !s.swim && !s.hang && (a === 'bird' || a === 'raptor' || a === 'bat') && !GROUNDBIRD.test(nm);
    s.zone = Math.max(0, Math.min(BIO.length - 1, r[3])); s.cat = s.swim ? 3 : s.hang ? 2 : s.air ? 1 : 0;   /* 0 land, 1 aviary, 2 cavern, 3 tank */
    s.g = EX.groupFor(r); s.n = Math.max(1, Math.min(5, s.g.n)); if (s.az && !s.swim && s.n > 2) s.n = 2; s.home = homeOf(s); if (s.home.n && s.n > s.home.n) s.n = s.home.n; s.size = EX.sizeOf ? EX.sizeOf(r) : 0.85; if (r[4] === 'dino') s.size = dinoShape(nm) === 'sauro' ? 1.5 : dinoShape(nm) === 'thero' ? 1.05 : .95;
  });
  var SPID = {}; SP.forEach(function (s) { SPID[s.id] = s; });

  /* ---------- zones and enclosures ---------- */
  var ARCHN = { hoof: 'Hoofed Herds', pachy: 'Giants', cat: 'Cats', canid: 'Dogs & Wolves', bear: 'Bears', primate: 'Primates', small: 'Small Mammals', bird: 'Birds', raptor: 'Birds of Prey', wader: 'Wading Birds', ratite: 'Flightless Birds', penguin: 'Penguins', seal: 'Seals & Otters', turtle: 'Turtles', croc: 'Crocodilians', snake: 'Snakes', lizard: 'Lizards', frog: 'Frogs', bug: 'Small Wonders', bat: 'Bats', fish: 'Fish', shark: 'Sharks & Rays', whale: 'Whales & Dolphins', octo: 'Octopus & Squid' };
  var ORDER = [13, 16, 18, 17, 19, 14, 15, 8, 5, 12, 11, 9, 10, 6, 2, 4, 7, 3, 1, 0];   /* north to south: the savanna and the rainforest lie nearest the entrance */
  var ZBASE = { 13: 'Dog Breeds', 14: 'Cats & Pets', 15: 'Farm Animals', 16: 'Prehistoric', 17: 'Insects & Spiders', 18: 'Reptiles', 19: 'Freshwater Fish' };
  var ZINTRO = ['Warm, wet and layered: animals live from the forest floor to the canopy.', 'Open grass under a huge sky, where herds graze and predators watch.', 'Ice, snow and cold sea at the poles.', 'Walk the glass tunnel and look up at the reef and the deep ocean.', 'Woodland and meadow with four seasons.', 'Sand, rock and scrub where water is scarce.', 'Cold, steep country high above the tree line and in the cloud forest.', 'Mangroves, rivers, marsh and lakes where land meets water.', 'A dim cavern for animals that live by night.', 'Wide, cool grassland where the wind never stops.', 'Cold conifer forest that circles the north.', 'Dry hills, aromatic shrubs and hot, bright summers.', 'Rivers, lakes and the animals that live in fresh water.', 'Dog breeds from A to Z, from working dogs to lap dogs.', 'Cat breeds and the small pets that share our homes.', 'Cattle, goats, sheep, horses and chickens: the animals of the farm.', 'Dinosaurs, flying reptiles and other animals that lived long ago, drawn as stylised figures.', 'Beetles, butterflies, bees, flies, spiders and other small animals with many legs.', 'Snakes and lizards, from the smallest gecko to the longest python.', 'Fish of rivers, lakes and ponds, in glass tanks.'];
  var zones = [], pens = [];
  BIO.forEach(function (b, bi) { zones[bi] = { bi: bi, name: b[0], icon: b[1], sp: [], pens: [] }; });
  SP.forEach(function (s) { zones[s.zone].sp.push(s); });
  zones.forEach(function (z) {
    var KO = 'moat giant paddock pool ocean marsh aviary bay farm yard cavern tank house'.split(' ');
    z.sp.sort(function (a, b) { return KO.indexOf(a.home.kind) - KO.indexOf(b.home.kind) || String(a.home.key || '').localeCompare(String(b.home.key || '')) || (a.r[4] < b.r[4] ? -1 : a.r[4] > b.r[4] ? 1 : 0) || (a.r[1] < b.r[1] ? -1 : 1); });
    var cur = null, cnt = {};
    z.sp.forEach(function (s) {
      var h = s.home; if (!(cur && h.key && cur.key === h.key && cur.kind === h.kind && cur.sp.length < h.max)) { cur = { kind: h.kind, key: h.key || '', cat: s.cat, sp: [], home: h, zone: z.bi, w: h.w || 0 }; z.pens.push(cur); }
      cur.sp.push(s); cur.w = Math.max(cur.w, h.w || 0);
    });
    z.pens.forEach(function (p) { if (p.kind === 'house') p.w = 90 + p.sp.length * 152; });
    z.pens.forEach(function (p) {
      var c = {}; p.sp.forEach(function (s) { c[s.r[4]] = (c[s.r[4]] || 0) + 1; }); var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0];
      var base = p.cat === 3 ? (top === 'whale' ? 'Open Ocean' : top === 'octo' ? 'Octopus & Squid' : top === 'shark' ? 'Sharks & Rays' : 'Aquarium') : p.cat === 1 ? 'Aviary' : p.cat === 2 ? 'Cavern' : (ARCHN[top] || 'Wildlife');
      if (z.bi >= 13) base = p.cat === 3 && z.bi === 16 ? 'Prehistoric Seas' : ZBASE[z.bi]; var f = p.sp[0].r[1], l = p.sp[p.sp.length - 1].r[1], rg = p.sp.length > 1 ? f.slice(0, 2) + '–' + l.slice(0, 2) : f.slice(0, 2); base = base + ' ' + rg; cnt[base] = (cnt[base] || 0) + 1; p.label = base + (cnt[base] > 1 ? ' ' + cnt[base] : '');
    });
  });
  /* flagship habitats leave their zones for the signature street just inside the entrance; they keep their zone for plaques and counts */
  var FLAG = ['Bengal Tiger', 'African elephant', 'Lion', 'Giant Panda', 'Western lowland gorilla', 'Emperor Penguin', 'Giraffe', 'Grizzly Bear'], flags = [];
  FLAG.forEach(function (n) { var s = SP.filter(function (q) { return q.r[1].toLowerCase() === n.toLowerCase(); })[0]; if (!s) return; var z = zones[s.zone], p = z.pens.filter(function (q) { return q.sp.indexOf(s) >= 0; })[0]; if (p && z.pens.length > 1) { z.pens.splice(z.pens.indexOf(p), 1); p.flag = 1; p.w = Math.max(p.w, 1000); flags.push(p); } });
  /* the zone geometry: plots of different widths line both sides of each street; a zone is one to four slots wide */
  var BANDH = PH * 2 + SH, SLOTW = 3000, SLOTS = 8, GRIDW = AV + SLOTS * (SLOTW + AV);
  function rowsFor(list, zw) { var R0 = [], cur = null; list.forEach(function (p) { if (!cur || cur.w + p.w > zw) { cur = { w: 0, p: [] }; R0.push(cur); } cur.p.push(p); cur.w += p.w; }); return R0; }
  zones.forEach(function (z) {
    if (!z.pens.length) { z.sl = 1; z.bands = 0; z.w = 0; z.h = 0; return; }
    for (z.sl = 1; z.sl <= SLOTS; z.sl++) { z.w = z.sl * SLOTW + (z.sl - 1) * AV; z.rw = rowsFor(z.pens, z.w); z.bands = Math.ceil(z.rw.length / 2); if (z.bands <= 5) break; } z.sl = Math.min(SLOTS, z.sl); z.h = ZM + z.bands * BANDH;
  });
  var rowsL = [], rcur = [], rused = 0;
  ORDER.forEach(function (bi) { var z = zones[bi]; if (!z || !z.pens.length) return; if (rused + z.sl > SLOTS) { rowsL.push(rcur); rcur = []; rused = 0; } rcur.push(z); rused += z.sl; });
  if (rcur.length) rowsL.push(rcur);
  var rowH = [], rowY = [], y0 = AV;
  rowsL.forEach(function (rw, ri) { rowH[ri] = Math.max.apply(null, rw.map(function (z) { return z.h; })); rowY[ri] = y0; y0 += rowH[ri] + AV; });
  /* the south: the signature street with the flagship habitats, then the arrival plaza with the gate, then the forecourt */
  var SIGY = y0, PLH = 1900, GARDEN = { x: AV, y: SIGY, w: GRIDW - 2 * AV, h: BANDH + PLH + 60 }, CX = GRIDW / 2;
  var PLAZA = { x: CX - 1100, y: SIGY + BANDH, w: 2200, h: PLH }, FOUNT = { x: CX, y: SIGY + BANDH + 470 }, GATEY = SIGY + BANDH + 1330, POND = { rx: 400, ry: 215 };
  var GRIDH = SIGY + GARDEN.h, WORLD = { w: GRIDW, h: GRIDH };
  var streets = [], spots = [], SOLID = [];   /* walkable rectangles; plaque spots; booths, ponds and walls inside them */
  function rect(x, y, w, h, kind) { var o = { x: x, y: y, w: w, h: h, kind: kind || 'street' }; streets.push(o); return o; }
  for (var hr = 0; hr <= rowsL.length; hr++) rect(0, hr === 0 ? 0 : rowY[hr - 1] + rowH[hr - 1], GRIDW, AV, 'avenue');
  rowsL.forEach(function (rw, ri) {
    var x = AV; rect(0, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue');
    rw.forEach(function (z) { z.x = x; z.y = rowY[ri]; z.hh = rowH[ri]; z.ri = ri; x += z.w; rect(x, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue'); x += AV; });
    if (x < GRIDW) rect(GRIDW - AV, rowY[ri] - AV, AV, rowH[ri] + 2 * AV, 'avenue');
  });
  [0, GRIDW - AV].forEach(function (x) { rect(x, SIGY - AV, AV, AV + PH + SH, 'avenue'); });
  var SIG = rect(AV, SIGY + PH, GARDEN.w, SH, 'street'); rect(CX - 130, SIGY + PH, 260, PH + SH + 40, 'main'); rect(CX - 95, SIGY - 10, 190, PH + 20, 'main'); rect(PLAZA.x, PLAZA.y, PLAZA.w, PLAZA.h, 'plaza');
  function place(p, x, y, top, sy) {
    p.x = x; p.y = y; p.h = PH; p.top = top; p.sy = sy; p.idx = pens.length; pens.push(p); var ns = p.sp.length, m = p.kind === 'house' ? 45 : 90;
    p.sp.forEach(function (s, q) { s.pen = p; var sx = p.x + m + (q + .5) * (p.w - 2 * m) / ns, ex = p.top ? p.sy - 6 : p.sy + SH + 6; s.sign = { x: sx, y: ex };
      s.spot = { id: s.id, x: sx, y: p.top ? p.sy + 34 : p.sy + SH - 34, r: 66, stand: 0, label: 'Read the plaque: ' + s.r[1], use: function () { inspect(s); } }; spots.push(s.spot); });
  }
  zones.forEach(function (z) {
    z.streets = []; if (!z.pens.length) return;
    for (var b = 0; b < z.bands; b++) z.streets.push(rect(z.x, z.y + ZM + b * BANDH + PH, z.w, SH, z.bi === 3 ? 'tunnel' : 'street'));
    z.fill = []; z.rw.forEach(function (R0, k) { var b = Math.floor(k / 2), top = k % 2 === 0, x = z.x, y = z.y + ZM + b * BANDH + (top ? 0 : PH + SH), f = Math.min(1.3, z.w / R0.w); R0.p.forEach(function (p) { p.w = Math.floor(p.w * f); place(p, x, y, top, z.streets[b].y); x += p.w; }); if (z.x + z.w - x > 4) z.fill.push({ x: x, y: y, w: z.x + z.w - x, h: PH }); });
    if (z.rw.length % 2) z.fill.push({ x: z.x, y: z.y + ZM + (z.bands - 1) * BANDH + PH + SH, w: z.w, h: PH });
  });
  /* tiger and gorilla face the visitor who comes up from the gate; the rest line the street outward on both sides */
  (function () { var L = [CX - 95, CX - 130], R0 = [CX + 95, CX + 130]; flags.forEach(function (p, i) { var top = i < 4 ? 0 : 1, side = i % 2, w = p.w, x = side ? R0[top] : L[top] - w; if (side) R0[top] += w; else L[top] -= w; place(p, x, SIGY + (top ? PH + SH : 0), !top, SIGY + PH); }); GARDEN.edge = { l: L, r: R0 }; })();
  var ZP = {};   /* the gate of each zone, where its first street meets the avenue */
  zones.forEach(function (z) { if (z.pens.length) ZP[z.bi] = { x: z.x + 60, y: z.streets[z.streets.length - 1].y + SH / 2 }; });
  function walkable(x, y) {
    for (var q = 0; q < SOLID.length; q++) { var o = SOLID[q]; if (o.rx) { if (Math.pow((x - o.x) / o.rx, 2) + Math.pow((y - o.y) / o.ry, 2) < 1) return false; } else if (x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h) return false; }
    for (var i = 0; i < streets.length; i++) { var s = streets[i], mx = 8, my = 8;
      if (s.kind === 'avenue') { mx = 0; my = 0; } else if (s.kind === 'main') { mx = 12; my = 0; } else if (s.kind !== 'plaza') { mx = 0; my = 10; }   /* a margin only on the sides that face fences; none where streets meet avenues */
      if (x >= s.x + mx && x <= s.x + s.w - mx && y >= s.y + my && y <= s.y + s.h - (my ? Math.max(0, my - 4) : 0)) return true; }
    return false;
  }

  var GATEX = CX, KIOSKS = [{ x: CX - 640, y: GATEY - 330, t: 'TICKETS', c: '#d4af37', k: 'tickets', ry: .55 }, { x: CX + 640, y: GATEY - 330, t: 'MAP & GUIDES', c: '#45e8d6', k: 'map', ry: -.55 }, { x: CX - 760, y: PLAZA.y + 420, t: 'SAVANNA CAFÉ', c: '#ff8a65', k: 'cafe', ry: 1.05 }, { x: CX + 760, y: PLAZA.y + 420, t: 'ZOO SHOP', c: '#b5d490', k: 'shop', ry: -1.05 }];
  SOLID.push({ x: FOUNT.x, y: FOUNT.y, rx: POND.rx, ry: POND.ry }, { x: PLAZA.x, y: GATEY - 60, w: PLAZA.w / 2 - 128, h: 130 }, { x: CX + 128, y: GATEY - 60, w: PLAZA.w / 2 - 128, h: 130 });
  KIOSKS.forEach(function (k) { SOLID.push({ x: k.x - 72, y: k.y - 56, w: 144, h: 104 }); });
  [[-1, .3], [1, .3], [-1, .72], [1, .72]].forEach(function (q) { SOLID.push({ x: CX + q[0] * 330, y: PLAZA.y + 760 + (q[1] - .3) * 420, rx: 120, ry: 62, bed: 1 }); });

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
    var cv = document.createElement('canvas'); cv.width = p.w * DPR; cv.height = PH * DPR; var c = cv.getContext('2d'); c.scale(DPR, DPR);
    var th = THEME[p.zone], R = rng(hash('pen' + p.idx + p.label)), W = p.w, H = PH;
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
      for (var i = 0; i < sp.n; i++) { var o = { sp: sp, u: Math.min(.93, Math.max(.07, cx + (R() - .5) * .22)), v: .3 + R() * .5, dir: R() < .5 ? 1 : -1, pause: R() * 2.5, ph: R() * 6.3, t: R() * 10, cx: cx, sp0: (.04 + R() * .03) * 430 / p.w * (slow ? .35 : sp.r[4] === 'cat' ? .9 : hop ? 1.6 : 1), hop: hop, slow: slow, mode: 'walk', per: i };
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
    var bg = penBg(p); c.drawImage(bg, p.x, p.y, p.w, PH);
    var S0 = sim(p), W = p.w, H = PH, FL0 = .46, FL1 = .93;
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
    var x = s.sign.x, y = s.sign.y, nm = s.r[1], w = Math.min(120, s.pen.w / s.pen.sp.length - 3), up = s.pen.top;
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
      for (var lx = z.x + 260; lx < z.x + z.w - 60; lx += 520) decor.lamps.push({ x: lx, y: sy + SH / 2 });   /* lamps, benches and bins stand down the middle, so nothing blocks the view */
      for (var bx = z.x + 390 + (b % 2) * 130; bx < z.x + z.w - 140; bx += 780) { decor.benches.push({ x: bx, y: sy + SH / 2 }); decor.bins.push({ x: bx + 62, y: sy + SH / 2 }); }
    }
  });
  streets.forEach(function (av) { if (av.kind !== 'avenue' || av.h < av.w) return; for (var ay = av.y; ay < av.y + av.h; ay += 300) decor.trees.push({ x: av.x + AV / 2, y: ay + 20, r: 12 + DR() * 4, z: -1 }); });
  /* the entrance: lamps round the pond and along the signature street, trees on the lawns and a palm grove beside the plaza */
  for (var pa = 0; pa < 12; pa++) { var pt = pa * Math.PI / 6 + .26; if (Math.sin(pt) > .7) continue; decor.lamps.push({ x: Math.round(FOUNT.x + Math.cos(pt) * 480), y: Math.round(FOUNT.y + Math.sin(pt) * 285) }); }
  [-1, 1].forEach(function (q) { for (var i = 0; i < 7; i++) { decor.lamps.push({ x: CX + q * (330 + i * 480), y: SIGY + PH + SH / 2 }); if (i < 6) { decor.benches.push({ x: CX + q * (570 + i * 480), y: SIGY + PH + SH / 2 }); decor.bins.push({ x: CX + q * (570 + i * 480) + 62, y: SIGY + PH + SH / 2 }); } } decor.lamps.push({ x: CX + q * 230, y: GATEY + 250 }, { x: CX + q * 230, y: GATEY - 260 }); [.25, .6].forEach(function (f) { decor.benches.push({ x: CX + q * 960, y: PLAZA.y + PLAZA.h * f }); }); });
  for (var gx = 0; gx < 9; gx++) [-1, 1].forEach(function (q) { decor.trees.push({ x: CX + q * (PLAZA.w / 2 + 70 + DR() * 60), y: PLAZA.y + 60 + gx * 205, r: 19, z: -1, palm: gx % 2 }); decor.trees.push({ x: CX + q * (380 + gx * 90), y: GATEY - 190 - DR() * 40 + 300, r: 15 + DR() * 6, z: -1, palm: gx % 3 === 1 }); });
  var LAKES = [{ x: PLAZA.x - 1500, y: PLAZA.y + 900, rx: 520, ry: 260 }, { x: PLAZA.x + PLAZA.w + 1500, y: PLAZA.y + 900, rx: 480, ry: 250 }];
  (function () { var n = 0, tries = 0; while (n < 150 && tries++ < 5000) { var tx = CX + (DR() - .5) * 7600, ty = GARDEN.y + 60 + DR() * (GARDEN.h - 100); if (walkable(tx, ty) || flags.some(function (p) { return tx > p.x - 40 && tx < p.x + p.w + 40 && ty > p.y - 40 && ty < p.y + PH + 40; }) || (tx > PLAZA.x - 60 && tx < PLAZA.x + PLAZA.w + 60 && ty > PLAZA.y - 40) || LAKES.some(function (l) { return Math.pow((tx - l.x) / (l.rx + 50), 2) + Math.pow((ty - l.y) / (l.ry + 50), 2) < 1; })) continue; decor.trees.push({ x: tx, y: ty, r: 16 + DR() * 12, z: -1, palm: n % 5 === 0 }); n++; } })();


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
    var gx = P.x + P.w / 2, gy = GATEY; c.fillStyle = '#2a2f45'; c.fillRect(gx - 220, gy - 120, 22, 120); c.fillRect(gx + 198, gy - 120, 22, 120); c.fillStyle = '#0b1021'; c.fillRect(gx - 230, gy - 150, 460, 40); c.strokeStyle = '#D4AF37'; c.lineWidth = 3; c.strokeRect(gx - 229, gy - 149, 458, 38); c.fillStyle = '#ffe9a8'; c.font = '700 22px Georgia,serif'; c.textAlign = 'center'; c.fillText('LAZER WILDLIFE ZOO', gx, gy - 123);
    /* fountain */
    pond(c, FOUNT.x, FOUNT.y, POND.rx, POND.ry, t, false); c.fillStyle = '#c9b88c'; c.beginPath(); c.ellipse(FOUNT.x, FOUNT.y, 86, 34, 0, 0, 7); c.lineWidth = 8; c.strokeStyle = '#c9b88c'; c.stroke();
    c.fillStyle = '#d9d2c0'; c.fillRect(FOUNT.x - 8, FOUNT.y - 44, 16, 44); if (!RM) { c.strokeStyle = 'rgba(190,240,255,.8)'; c.lineWidth = 2; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(FOUNT.x, FOUNT.y - 44); c.quadraticCurveTo(FOUNT.x + i * 16, FOUNT.y - 70 - Math.abs(Math.sin(t * 3 + i)) * 8, FOUNT.x + i * 30, FOUNT.y - 8); c.stroke(); } }
    /* tram rails across the plaza */
    c.fillStyle = '#6a5a44'; for (var rx = P.x + 60; rx < P.x + P.w - 60; rx += 22) c.fillRect(rx, SIGY - AV + 24, 8, 22); c.fillStyle = '#9aa4ae'; c.fillRect(P.x + 40, SIGY - AV + 30, P.w - 80, 3); c.fillRect(P.x + 40, SIGY - AV + 40, P.w - 80, 3);
  }
  function drawTram(c, t) { var P = PLAZA, x = P.x + 160 + (RM ? 0 : (Math.sin(t * .25) * .5 + .5) * 40), y = SIGY - AV + 54; box(c, x, y, 200, 46, '#f4d98c', '#9a7a30', '#2aa56a'); c.fillStyle = '#bfe9ff'; for (var i = 0; i < 5; i++) c.fillRect(x + 10 + i * 36, y - 40, 28, 18); c.fillStyle = '#fff'; c.font = '700 11px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('ZOO TRAM', x + 100, y - 6); }

  /* ---------- visitors, aquarium fish and the guide arrow ---------- */
  var LOOKS = []; for (var li = 0; li < 14; li++) LOOKS.push({ skin: li % 6, hair: ['short', 'long', 'bun', 'curly', 'short', 'none', 'long'][li % 7], hairColor: (li * 3) % 8, hat: ['none', 'cap', 'none', 'explorer', 'none', 'beanie', 'none'][li % 7], outfit: ['tee', 'jacket', 'hoodie', 'tee', 'labcoat'][li % 5], color: (li * 5) % 8, badge: 'none' });
  var VR = rng(99), visitors = LOOKS.map(function (look, i) { var s = streets[Math.floor(VR() * streets.length)]; return { look: look, x: s.x + VR() * s.w, y: s.y + s.h * (.3 + VR() * .4), tx: 0, ty: 0, wait: VR() * 4, dir: 1, step: 0, sp: 34 + VR() * 22 }; });
  function pickVisitor(v) { var cand = streets.filter(function (s) { return s.kind !== 'plaza'; }), s = cand[Math.floor(VR() * cand.length)], horiz = s.w > s.h; v.tx = horiz ? Math.min(s.x + s.w - 20, Math.max(s.x + 20, v.x + (VR() - .5) * 900)) : s.x + s.w / 2 + (VR() - .5) * 40; v.ty = horiz ? s.y + s.h * (.35 + VR() * .3) : Math.min(s.y + s.h - 20, Math.max(s.y + 20, v.y + (VR() - .5) * 900)); if (!walkable(v.tx, v.ty)) { v.tx = v.x; v.ty = v.y; } }
  function stepVisitor(v, dt) { if (RM) return; if (v.wait > 0) { v.wait -= dt; v.moving = false; return; } var dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy); if (d < 6) { v.wait = 1 + VR() * 5; pickVisitor(v); v.moving = false; return; } var nx = v.x + dx / d * v.sp * dt, ny = v.y + dy / d * v.sp * dt; if (walkable(nx, ny)) { v.x = nx; v.y = ny; v.moving = true; v.step += dt * 9; if (Math.abs(dx) > 2) v.dir = dx > 0 ? 1 : -1; } else { v.wait = .5; pickVisitor(v); } }
  visitors.forEach(function (v) { if (!walkable(v.x, v.y)) { v.x = PLAZA.x + 200 + VR() * 900; v.y = PLAZA.y + 1100; } pickVisitor(v); });
  var FISH = []; for (var fi = 0; fi < 14; fi++) { var FR = rng(500 + fi); FISH.push({ u: FR(), y: FR(), sp: .02 + FR() * .03, s: .6 + FR() * .9, col: ['#ffb347', '#ff7a8a', '#9fe6ff', '#fff2a0'][fi % 4], ph: FR() * 6 }); }
  function drawTunnelFish(c, cam, t, cw, ch) {
    var z = zones[3]; z.streets.forEach(function (s) { if (s.x > cam.x + cw || s.x + s.w < cam.x || s.y > cam.y + ch || s.y + s.h < cam.y) return;
      c.save(); c.beginPath(); c.rect(s.x, s.y, s.w, s.h); c.clip(); c.globalAlpha = .55;
      FISH.forEach(function (f) { var px = s.x + ((f.u + (RM ? 0 : t * f.sp)) % 1) * s.w, py = s.y + 12 + f.y * (s.h - 24) + Math.sin(t * 1.2 + f.ph) * 4; c.fillStyle = f.col; c.beginPath(); c.ellipse(px, py, 11 * f.s, 5 * f.s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(px - 9 * f.s, py); c.lineTo(px - 17 * f.s, py - 5 * f.s); c.lineTo(px - 17 * f.s, py + 5 * f.s); c.closePath(); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(px + 6 * f.s, py - 1, 1.2, 0, 7); c.fill(); });
      c.globalAlpha = 1; c.strokeStyle = 'rgba(190,240,255,.2)'; c.lineWidth = 2; for (var r = 0; r < 3; r++) { c.beginPath(); for (var xx = 0; xx <= s.w; xx += 30) { var yy = s.y + 18 + r * 28 + Math.sin(t * 1.1 + xx * .02 + r * 2) * 4; xx ? c.lineTo(s.x + xx, yy) : c.moveTo(s.x + xx, yy); } c.stroke(); } c.restore(); });
  }

  /* ---------- progress, search and the guide ---------- */
  var guide = null, game = null, uiPlayer = null;
  var sec = S.mount('station-zoo', S.head('🦒', 'Wildlife Zoo & Deep-Sea Aquarium Tunnel', 'Come in through the timber gate, pick up a zoo pass at the ticket booth and follow the boardwalk to the pond. Beyond it lie ' + zones.length + ' zones and ' + pens.length + ' habitats: tigers and bears behind deep moats, grazing herds behind a hidden ditch, seals and penguins behind underwater glass. Read the plaque of every animal: <strong>' + SP.length + ' plaques</strong>' + (AZ ? ' covering all ' + AZ.count.toLocaleString('en-US') + ' animals in the A–Z index' : '') + '. Arrow keys or W A S D to walk (or tap), E at a plaque to open the animal’s profile, and the search box to find any animal.') +
    '<div class="zw-tools"><label class="zw-search"><span class="st-sr">Find an animal</span><input type="search" id="zw-q" placeholder="Find any animal, e.g. okapi, beagle, red panda…" autocomplete="off"></label><ul id="zw-res" class="zw-res" hidden></ul><div class="zw-count"><strong id="zw-count"></strong><span class="st-meter" style="flex:1;min-width:100px"><i id="zw-bar" style="width:0"></i></span></div></div>' +
    '<div class="zw-extra" id="zw-extra"></div><div class="zw-zones" id="zw-zones" role="group" aria-label="Zones and tram stops"></div>' +
    '<div class="st-stage zw-stage"><canvas id="zw-cv" aria-label="A walkable zoo with ' + zones.length + ' zones, ' + pens.length + ' enclosures and a glass aquarium tunnel. Use the arrow keys or W A S D to walk and E at a plaque to open an animal’s profile. The Field Guide below lists every animal as text."></canvas><canvas id="zw-mini" width="180" height="150" aria-hidden="true"></canvas></div>' +
    '<div class="st-out" id="zw-out" role="status" aria-live="polite">Walk up to any enclosure plaque and press E, or search for an animal and follow the gold arrow.</div>' +
    '<p class="st-note"><strong>Toy-style models: animals, habitats and movements are not 1:1 with real life.</strong> Predators, apes and other animals that could hurt a neighbour live alone. Only animals that graze, wade, flock or swim together share a habitat, and that sharing is our simplified plan, not a record of a real zoo. Sounds are made by the browser as impressions, not recordings. Facts come from the Field Guide below, the Species Log, or the A–Z profile opened by the plaque (each field there is labelled with its source). Where a Field Guide entry has no source, the profile says “Not in the Species Log”. <a href="#zoo500">Skip to the Field Guide list</a>.</p>');
  var host = document.getElementById('zoo500'); if (host && host.parentNode) host.parentNode.insertBefore(sec, host);
  var $ = function (i) { return sec.querySelector('#' + i); };
  function seenCount() { SEEN = seenSet(); return SP.filter(function (s) { return SEEN[s.id]; }).length; }
  function paint() { var n = seenCount(); $('zw-count').textContent = n + ' / ' + SP.length + ' animals visited'; $('zw-bar').style.width = Math.round(n / SP.length * 100) + '%'; }
  paint();
  $('zw-zones').innerHTML = '<span class="zw-zl">Tram to:</span>' + '<button type="button" data-go="plaza">🚪 Entrance</button>' + zones.map(function (z) { return '<button type="button" data-go="' + z.bi + '">' + z.icon + ' ' + esc(z.name.split(/ & |, /)[0]) + '</button>'; }).join('');
  $('zw-zones').addEventListener('click', function (e) { var b = e.target.closest('button[data-go]'); if (!b) return; var g = b.dataset.go; if (g === 'plaza') ride(startP.x, startP.y, 'the entrance gate'); else { var p = ZP[+g]; ride(p.x, p.y, zones[+g].name); } });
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
    if (window.LLL_ZOO_SOUND) LLL_ZOO_SOUND.call(s.r);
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
  var npcs = [{ id: 'keeper', name: 'Mei', role: 'Head zookeeper', x: CX + 175, y: GATEY - 150, face: -1, look: { skin: 2, hair: 'bun', hairColor: 1, hat: 'cap', outfit: 'jacket', color: 3, badge: 'star' },
    tree: { start: 's', nodes: { s: { text: 'Welcome to the zoo. It is ' + zones.length + ' zones, about ' + pens.length + ' enclosures and ' + SP.length + ' animals. Use the search box to find any of them, and the tram buttons to jump between zones.', choices: [{ t: 'Where should I start?', next: 'a' }, { t: 'Take me to the aquarium tunnel', run: function () { var p = ZP[3]; ride(p.x, p.y, zones[3].name); }, end: true }, { t: 'Thanks', end: true }] }, a: { text: 'The aquarium tunnel in the middle is the showpiece. For a classic walk, take the savanna and rainforest zones, then end in the nocturnal cavern. Plaques give a profile; “Not in the Species Log” means the Lab has not found a citation for that fact.', choices: [{ t: 'Back', next: 's' }, { t: 'Bye', end: true }] } } } }];
  zones.forEach(function (z) { if (!z.streets.length) return; npcs.push({ id: 'z' + z.bi, name: ['Ravi', 'Amara', 'Ingrid', 'Kai', 'Elena', 'Omar', 'Tashi', 'Lucía', 'Noor', 'Jonas', 'Mina', 'Dario', 'Freya', 'Hugo', 'Sana', 'Tomas', 'Lena', 'Bao', 'Zara', 'Idris'][z.bi % 20], role: z.name.split(/ & |, /)[0] + ' keeper', x: z.x - AV / 2, y: z.streets[0].y + SH / 2 + 26, face: 1, look: { skin: (z.bi * 2) % 6, hair: ['short', 'long', 'bun', 'curly', 'short', 'none', 'long', 'bun', 'short'][z.bi % 9], hairColor: z.bi % 6, hat: ['explorer', 'cap', 'beanie', 'cap', 'none', 'explorer', 'beanie', 'cap', 'none'][z.bi % 9], outfit: ['jacket', 'tee', 'hoodie', 'labcoat', 'jacket', 'tee', 'hoodie', 'jacket', 'labcoat'][z.bi % 9], color: (z.bi * 3) % 8, badge: 'none' }, tree: zoneNpcTree(z) }); });

  /* ---------- the booths on the plaza ---------- */
  function zooPass() { var v = null; try { v = JSON.parse(sessionStorage.getItem('lll_zoo_pass') || 'null'); } catch (e) {} return v; }
  function issuePass() { var v = zooPass(); if (!v) { v = { n: String(1000 + Math.floor(Math.random() * 9000)), d: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }; try { sessionStorage.setItem('lll_zoo_pass', JSON.stringify(v)); } catch (e) {} } paintPass(); return v; }
  function paintPass() { var v = zooPass(), el = sec.querySelector('.zw-pass'); if (!v) return; if (!el) { el = document.createElement('p'); el.className = 'zw-pass'; $('zw-extra').insertBefore(el, $('zw-extra').firstChild); } el.innerHTML = '<span aria-hidden="true">🎟️</span> <strong>Zoo pass ' + esc(v.n) + '</strong> <span>' + esc(v.d) + ' · all habitats · valid until you close this tab</span>'; }
  function goFlag(n) { return function () { var p = flags.filter(function (q) { return q.sp[0].r[1] === n; })[0]; if (p) ride(p.x + p.w / 2, p.top ? p.sy + SH * .7 : p.sy + SH * .3, n + ' habitat'); }; }
  function tramChoices(list) { return list.map(function (q) { return { t: q.icon + ' ' + q.name, run: function () { var p = ZP[q.bi]; ride(p.x, p.y, q.name); }, end: true }; }); }
  var ZL = zones.filter(function (z) { return z.pens.length; }), BOOTH = {
    tickets: function () { var had = zooPass(); return { start: 's', nodes: { s: { text: had ? 'Welcome back. Your pass number is ' + had.n + '. It opens every habitat.' : 'Good evening, and welcome. Entry is free. Shall I print your zoo pass?', choices: [{ t: had ? 'Show me my pass' : 'Yes, please', run: issuePass, next: 'p' }, { t: 'What should I see first?', next: 'f' }, { t: 'Not now', end: true }] }, p: { text: function () { var v = zooPass() || issuePass(); return 'Here you are: pass ' + v.n + ', dated ' + v.d + '. It is pinned above the map. Follow the boardwalk to the pond and keep going for the tigers.'; }, choices: [{ t: 'What should I see first?', next: 'f' }, { t: 'Thank you', end: true }] },
      f: { text: 'Eight favourites live on the first street behind the pond. Where to?', choices: flags.map(function (p) { return { t: p.sp[0].r[1], run: goFlag(p.sp[0].r[1]), end: true }; }).concat([{ t: 'I will walk', end: true }]) } } }; },
    map: function () { return { start: 's', nodes: { s: { text: 'This is the map stand. The zoo has ' + ZL.length + ' zones and a tram to each one. Which part?', choices: [{ t: 'Wild habitats', next: 'a' }, { t: 'More wild habitats', next: 'b' }, { t: 'Pets, farm, dinosaurs and small animals', next: 'c' }, { t: 'Just looking', end: true }] }, a: { text: 'Hop on. The tram leaves now.', choices: tramChoices(ZL.filter(function (z) { return z.bi < 7; })).concat([{ t: 'Back', next: 's' }]) }, b: { text: 'Hop on. The tram leaves now.', choices: tramChoices(ZL.filter(function (z) { return z.bi >= 7 && z.bi < 13; })).concat([{ t: 'Back', next: 's' }]) }, c: { text: 'Hop on. The tram leaves now.', choices: tramChoices(ZL.filter(function (z) { return z.bi >= 13; })).concat([{ t: 'Back', next: 's' }]) } } }; },
    cafe: function () { return { start: 's', nodes: { s: { text: 'Savanna Café. What will it be?', choices: [{ t: 'Hot chocolate', next: 'c' }, { t: 'A melon ice pop', next: 'c' }, { t: 'Can I feed the animals?', next: 'n' }, { t: 'Nothing, thanks', end: true }] }, c: { text: 'Coming up. It is only a pretend one, so it will not spill on the boardwalk.', choices: [{ t: 'Thank you', end: true }] }, n: { text: 'Please do not. Zoo keepers plan each animal’s food, and snacks made for people can make animals ill.', choices: [{ t: 'Good to know', end: true }] } } }; },
    shop: function () { return { start: 's', nodes: { s: { text: 'Hats, plush bears, tiny globes. Nothing here costs anything, it is all make-believe. Would you like to change your own look?', choices: [{ t: 'Open the People page', href: 'people.html' }, { t: 'Which animals have I met?', next: 'm' }, { t: 'Just looking', end: true }] }, m: { text: function () { return 'You have read ' + seenCount() + ' of ' + SP.length + ' plaques. Every tenth, hundredth and thousandth earns a badge.'; }, choices: [{ t: 'Back to the animals', end: true }] } } }; } };
  KIOSKS.forEach(function (q) { spots.push({ id: 'booth-' + q.k, x: q.x + Math.sin(q.ry) * 118, y: q.y + Math.cos(q.ry) * 118, r: 74, stand: 0, label: { tickets: 'Get your zoo pass', map: 'Ask for a map', cafe: 'Order at the café', shop: 'Look in the shop' }[q.k], use: function () { game.dialogue.open({ name: { tickets: 'Ticket booth', map: 'Map and guides', cafe: 'Savanna Café', shop: 'Zoo shop' }[q.k] }, BOOTH[q.k]()); } }); });
  paintPass(); if (window.LLL_ZOO_SOUND) LLL_ZOO_SOUND.mount($('zw-cv').parentNode, $('zw-extra'));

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
    pens.forEach(function (p) { if (p.x > x1 || p.x + p.w < x0 || p.y > y1 || p.y + PH < y0) return; drawPen(c, p, t, dt); });
    pens.forEach(function (p) { if (p.x > x1 || p.x + p.w < x0 || p.y > y1 + 30 || p.y + PH < y0 - 30) return; p.sp.forEach(function (s) { drawSign(c, s, t); }); });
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

  /* ---------- the 3D zoo is built by zoo-scene3d.js from the plan above ---------- */
  function scene3d(k) {
    return window.LLL_ZOO_SCENE(k, { pens: pens, zones: zones, streets: streets, decor: decor, PLAZA: PLAZA, GARDEN: GARDEN, FOUNT: FOUNT, POND: POND, GATEY: GATEY, CX: CX, SIGY: SIGY, PH: PH, SH: SH, AV: AV, ZM: ZM, BANDH: BANDH, WORLD: WORLD, LAKES: LAKES, KIOSKS: KIOSKS, SOLID: SOLID,
      sim: sim, step: step, game: function () { return game; }, drawMini: drawMini, rng: rng, hash: hash, E: E, visitors: visitors, stepVisitor: stepVisitor, walkable: walkable, IUC: IUC });
  }

  var startP = { x: CX, y: PLAZA.y + PLAZA.h - 95 };   /* the forecourt, looking north through the gate */
  game = X.Roam.create({ only3d: true, weather: true, canvas: $('zw-cv'), world: WORLD, bounds: walkable, solids: [], npcs: npcs, spots: spots, drawBack: drawBack, drawFront: drawFront, items: items, start: startP, speed: 215, zoom: 1.05, light: false, scene3d: scene3d, camDist: 9, camPitch: .24, mood: { sky: '#1a2f5c', horizon: '#d9a878', fog: '#8d8494', fogNear: 34, fogFar: 105, key: '#ffdcaa', keyI: 2.35, fill: '#a9bfe8', fillI: 1.05, ground: '#5a5236', stars: false } });
  try { if (/[?&]gl=force\b/.test(location.search)) window.LLL_ZOO_QA = { pens: pens, PH: PH, game: function () { return game; } }; } catch (e) {}   /* QA only: lets the browser checks stand at a given enclosure */
  window.LLL_ZOO_WALK = { species: SP.length, az: { rows: AZ ? AZ.count : 0, own: AZST.own, alias: AZST.alias, covered: AZ ? AZ.rows.filter(function (a) { return AZA[a[0]] && AZA[a[0]].pen; }).length : 0 }, azPlaque: function (slug) { return AZA[slug] && AZA[slug].id; },  pens: pens.length, zones: zones.length, world: WORLD, teleport: function (x, y) { game.teleport(x, y); }, zonePoint: function (i) { return ZP[i]; }, find: function (id) { var s = SPID[id]; if (s) setGuide(s); return !!s; }, inspect: function (id) { var s = SPID[id]; if (s) inspect(s); }, spotOf: function (id) { return SPID[id] && SPID[id].spot; }, state: function () { return { seen: seenCount(), total: SP.length, player: { x: game.player.x, y: game.player.y }, guide: guide && guide.id }; }, game: game, walkable: walkable, ids: SP.map(function (s) { return s.id; }) };
})();
