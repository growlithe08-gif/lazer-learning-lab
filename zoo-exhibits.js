/* T8cz: Field Guide Zoo exhibits. Each species gets its own exhibit: a small habitat scene for its biome room, with the animals roaming in the way the real species lives
   (herds graze and drift, pairs stay close, solitary cats and bears stroll and rest, sloths and bats hang, fish school, dolphins and whales swim and surface, birds hop between perches or soar,
   reptiles bask and dart, frogs hop). Group sizes and behaviours are the editor's broad rules from the species' name and body plan, not field counts.
   Uses the sprite engine exported by zoo-500.js (window.LLL_ZOO_ENGINE). Only exhibits on screen are animated; reduced-motion shows one still frame. */
(function () {
  'use strict';
  const W = 360, H = 220, FLOOR0 = .46, FLOOR1 = .93;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = seed => { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  /* ---------- who lives with whom ---------- */
  const SOLO = /tiger|leopard|jaguar|ocelot|panther|lynx|caracal|wildcat|fishing cat|sand cat|pallas|clouded|serval|bear\b|panda|wolverine|rhinoceros|tapir|sloth|koala|anteater|aye-aye|platypus|snake|cobra|python|anaconda|crocodile|alligator|gharial|komodo|monitor|saola|babirusa|okapi|moose|solenodon|hedgehog|badger|weasel|\bsable\b|pangolin|fossa|devil|wombat|desman|olm|coelacanth|whale shark|manta|stingray|octopus|eagle|hawk|falcon|kestrel|owl|shoebill|secretarybird|kakapo|kākāpō|tarsier|flying lemur|colugo|mongoose|hippopotamus|manatee|dugong|loris|bobcat|mouse-deer|duiker|hirola|sengi|scorpion|scarab|snail|conch|crab|lobster|chameleon|gecko|anole|skink|whiptail|iguana|salamander|tortoise|terrapin|turtle/i;
  const PAIR = /macaw|parrot|cockatoo|amazon|hornbill|crane|swan|goose|tragopan|monal|peafowl|fireback|toucan|quetzal|trogon|tody|finfoot|jacana|kangaroo|dik|oribi|steenbok|gazelle\b|dhole|fox|jackal|kob|nyala|kudu/i;
  const BIG = [[/lion\b/, 5, 'pride'], [/wild dog|dhole/, 6, 'pack'], [/wolf|wolves/, 5, 'pack'], [/hyena/, 5, 'clan'], [/meerkat/, 7, 'mob'], [/mongoose/, 4, 'mob'], [/otter/, 4, 'family'], [/elephant/, 4, 'family'], [/gorilla/, 4, 'troop'], [/chimp/, 5, 'troop'], [/orangutan/, 1, ''], [/penguin/, 9, 'colony'],
    [/flamingo/, 12, 'flamboyance'], [/pelican/, 6, 'flock'], [/ibis|stork|egret|heron|spoonbill|sandpiper|plover|lapwing/, 5, 'flock'], [/tern|noddy|gull|booby|frigatebird|tropicbird|petrel|shearwater|cormorant|puffin|eider|ptarmigan|partridge|snowcock|chough|swiftlet/, 7, 'colony'], [/vulture|griffon/, 4, 'flock'],
    [/dolphin|porpoise/, 5, 'pod'], [/orca|pilot whale/, 4, 'pod'], [/beluga/, 5, 'pod'], [/humpback|sperm/, 2, 'pod'], [/seal|sea lion|walrus/, 5, 'colony'], [/bat\b|flying fox|pipistrelle/, 7, 'colony'],
    [/baboon|macaque|mandrill|drill|gelada|vervet|colobus|langur|monkey|mona|diana|kipunji/, 6, 'troop'], [/zebra|wildebeest|buffalo|bison|gaur|springbok|saiga|oryx|reindeer|caribou|deer|ibex|goat|sheep|argali|tahr|chamois|goral|takin|bharal|kulan|horse|ass\b|camel|vicu|muskox|eland|hartebeest|blackbuck|roan|sable antelope|reedbuck|rhebok|kob|antelope|gazelle|tamaraw|sitatunga|bongo/, 7, 'herd'],
    [/giraffe/, 4, 'tower'], [/hutia|ground squirrel|marmot|jerboa|lemming|squirrel|hare|hyrax|rock rat|cloud rat/, 4, 'colony'], [/frog|toad/, 3, ''], [/clownfish|anemonefish|wrasse|sweetlips|tuna|cod|salmon|trout|hilsa|catfish|fighting fish|gar|sinarapan/, 9, 'school']];
  const DEFN = { hoof: 5, pachy: 3, cat: 1, canid: 3, bear: 1, primate: 5, small: 3, bird: 3, raptor: 1, wader: 4, ratite: 2, penguin: 8, seal: 4, whale: 4, fish: 8, shark: 2, turtle: 2, croc: 2, snake: 1, lizard: 2, frog: 3, bug: 3, bat: 6, octo: 1 };
  function groupFor(r) {
    const nm = r[1].toLowerCase(), h = hash(r[0]); let n, label = '';
    const big = BIG.find(b => b[0].test(nm));
    if (/sloth|koala|aye-aye/.test(nm)) { n = 1; } else if (big) { n = big[1]; label = big[2]; } else if (SOLO.test(nm) && r[4] !== 'fish') { n = 1; } else if (PAIR.test(nm)) { n = 2; label = 'pair'; } else { n = DEFN[r[4]] || 3; }
    if (n > 1) n += (h % 3) - 1; if (n < 1) n = 1; if (/orca|whale shark|manta|great white|hammerhead/.test(nm) && n > 3) n = 3;
    if (n === 1) label = 'solo'; else if (!label) label = r[4] === 'fish' ? 'school' : r[4] === 'bird' || r[4] === 'wader' ? 'flock' : r[4] === 'primate' ? 'troop' : 'group';
    return { n: n, label: label, text: n === 1 ? 'Lives alone' : label.charAt(0).toUpperCase() + label.slice(1) + ' of ' + n };
  }
  const GROUNDBIRD = /peafowl|fireback|grouse|ptarmigan|partridge|snowcock|monal|tragopan|turkey|capercaillie|rockfowl|bustard|pheasant|rhea|cassowary|ostrich|secretarybird|kakapo|kākāpō|florican|hoopoe|chough/i;
  const HANG = /(^|\s)sloth(?!\s*bear)|\bbat\b(?!-)|flying fox|pipistrelle|fruit bat|koala/i;
  const SEATURTLE = /sea turtle|green sea|hawksbill|leatherback|ridley/i;
  const SWIMMER = a => a === 'fish' || a === 'shark' || a === 'whale' || a === 'octo';
  const SIZE = { pachy: 1.18, hoof: .95, cat: .9, canid: .8, bear: 1, primate: .85, small: .7, bird: .62, raptor: .78, wader: .78, ratite: 1, penguin: .62, fish: .5, shark: 1, whale: 1.1, seal: .85, turtle: .72, croc: 1, snake: 1, lizard: .66, frog: .46, bug: .42, bat: .6, octo: .8 };
  const SIZEN = [[/elephant/, 1.45], [/giraffe/, 1.5], [/rhinoceros|hippopotamus/, 1.3], [/hummingbird/, .34], [/mouse-deer|duiker|hedgehog|shrew|sengi|jerboa|lemming|weasel|rat\b/, .6], [/whale shark|sperm|humpback|orca/, 1.5], [/dolphin|porpoise/, 1.0], [/clownfish|anemonefish|sinarapan|fighting fish/, .34], [/tuna|salmon|hilsa|catfish/, .62], [/komodo|crocodile|alligator|gharial/, 1.15]];
  function sizeOf(r) { let s = SIZE[r[4]] || .8; const n = r[1].toLowerCase(); for (const z of SIZEN) if (z[0].test(n)) { s = z[1]; break; } return s; }
  /* ---------- habitat scenes ---------- */
  const SKY = [['#0f3b2a', '#1d6a45'], ['#f2b35b', '#ffe3a3'], ['#a9d3ee', '#eef8ff'], ['#0b4f78', '#2aa5c8'], ['#274a2c', '#7aa66a'], ['#e8a85a', '#ffe0a6'], ['#6f8aa6', '#cfe0ee'], ['#1d5a55', '#58a79a'], ['#0d0a1f', '#2a1f4a'], ['#c9d98a', '#f3f0b6'], ['#1d3a30', '#5c8570'], ['#7fb2dc', '#f7e9c8'], ['#5aa3c9', '#c8e6ee']];
  const FLOORC = [['#2c5a2a', '#1d3f1c'], ['#c79a4a', '#8d6a2a'], ['#eaf3fb', '#b9d0e2'], ['#d8c58a', '#9c8a55'], ['#4f7a3a', '#35552a'], ['#dcb87a', '#b08a4c'], ['#6e7f72', '#4a5a4e'], ['#2f7d73', '#1c5650'], ['#32284f', '#1b1530'], ['#a9b862', '#7b8a3e'], ['#3e5a45', '#2b4031'], ['#c8a35c', '#9a7a3a'], ['#4d95a8', '#2f6e82']];
  function scene(c, bi, seed, t, water) {
    const R = rngOf(seed), sk = SKY[bi] || SKY[0], fl = FLOORC[bi] || FLOORC[0], hz = H * FLOOR0;
    let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, sk[0]); g.addColorStop(1, sk[1]); c.fillStyle = g; c.fillRect(0, 0, W, hz + 2);
    const tree = (x, y, s, col) => { c.fillStyle = col; c.fillRect(x - 3 * s, y - 40 * s, 6 * s, 40 * s); c.beginPath(); c.ellipse(x, y - 46 * s, 22 * s, 17 * s, 0, 0, 6.3); c.fill(); };
    const pine = (x, y, s, col) => { c.fillStyle = col; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - (20 - k * 5) * s, y - k * 14 * s); c.lineTo(x, y - (24 + k * 14) * s); c.lineTo(x + (20 - k * 5) * s, y - k * 14 * s); c.fill(); } };
    const mount = (col, amp, off) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W; x += 24) c.lineTo(x, hz - amp * (.4 + .6 * Math.abs(Math.sin(x * .031 + off + R() * .8)))); c.lineTo(W, hz); c.fill(); };
    if (bi === 0) { mount('rgba(20,70,40,.6)', 40, 1); for (let i = 0; i < 6; i++) tree(30 + i * 62 + R() * 20, hz + 6, 1.5 + R(), '#173a24'); c.strokeStyle = 'rgba(120,200,120,.5)'; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = R() * W; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 14, hz * .5, x + Math.sin(t + i) * 6, hz * .7); c.stroke(); } }
    else if (bi === 1) { c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(W * .78, hz * .4, 20, 0, 6.3); c.fill(); mount('rgba(190,120,60,.5)', 22, 2); for (let i = 0; i < 3; i++) { const x = 60 + i * 120 + R() * 30, y = hz + 4; c.fillStyle = '#4a3a20'; c.fillRect(x - 2, y - 30, 4, 30); c.fillStyle = '#5c7a2a'; c.beginPath(); c.ellipse(x, y - 32, 30, 8, 0, 0, 6.3); c.fill(); } }
    else if (bi === 2) { mount('rgba(255,255,255,.75)', 30, 3); mount('rgba(190,215,235,.9)', 18, 5); for (let i = 0; i < 20; i++) { c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(R() * W, R() * hz * .6, 2, 2); } }
    else if (bi === 3) { /* open water: handled by the water pass */ }
    else if (bi === 4 || bi === 10) { mount('rgba(30,60,40,.55)', 34, 4); for (let i = 0; i < 8; i++) (bi === 10 ? pine : tree)(22 + i * 46 + R() * 16, hz + 8, 1.1 + R() * .8, bi === 10 ? '#143125' : '#2d5530'); }
    else if (bi === 5) { c.fillStyle = '#fff6c0'; c.beginPath(); c.arc(W * .2, hz * .38, 17, 0, 6.3); c.fill(); mount('rgba(205,150,80,.7)', 26, 6); for (let i = 0; i < 3; i++) { const x = 40 + R() * 280; c.fillStyle = '#3f7a3c'; c.fillRect(x, hz - 24, 6, 28); c.fillRect(x - 6, hz - 16, 6, 3); c.fillRect(x - 6, hz - 20, 3, 8); c.fillRect(x + 6, hz - 14, 6, 3); c.fillRect(x + 9, hz - 20, 3, 8); } }
    else if (bi === 6) { mount('rgba(120,140,165,.9)', 62, 7); mount('rgba(255,255,255,.55)', 40, 7.3); for (let i = 0; i < 5; i++) pine(20 + i * 80 + R() * 30, hz + 8, 1 + R() * .5, '#27423a'); }
    else if (bi === 7) { mount('rgba(40,120,100,.5)', 20, 8); for (let i = 0; i < 9; i++) { const x = R() * W; c.strokeStyle = '#2a4f30'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, hz + 6); c.lineTo(x - 6, hz - 20); c.moveTo(x, hz + 6); c.lineTo(x + 7, hz - 22); c.stroke(); } }
    else if (bi === 8) { c.fillStyle = '#05030f'; for (let i = 0; i < 12; i++) { const x = i * 31 + R() * 10, l = 20 + R() * 40; c.beginPath(); c.moveTo(x - 9, 0); c.lineTo(x, l); c.lineTo(x + 9, 0); c.fill(); } for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(120,255,200,' + (.3 + .3 * Math.sin(t * 2 + i)) + ')'; c.beginPath(); c.arc(R() * W, hz - 4 - R() * 20, 2.2, 0, 6.3); c.fill(); } }
    else if (bi === 9) { mount('rgba(150,170,80,.6)', 18, 9); mount('rgba(120,150,60,.5)', 12, 9.7); }
    else if (bi === 11) { mount('rgba(120,140,90,.5)', 24, 10); for (let i = 0; i < 4; i++) { const x = 40 + i * 90 + R() * 20; c.fillStyle = '#5b4a2e'; c.fillRect(x - 2, hz - 22, 4, 26); c.fillStyle = '#7d8f5a'; c.beginPath(); c.ellipse(x, hz - 26, 18, 10, 0, 0, 6.3); c.fill(); } }
    else { mount('rgba(70,130,100,.5)', 22, 11); for (let i = 0; i < 8; i++) { const x = R() * W; c.strokeStyle = '#3c6b3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, hz + 4); c.lineTo(x + 3, hz - 18 - R() * 8); c.stroke(); } }
    /* ground */
    g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, fl[0]); g.addColorStop(1, fl[1]); c.fillStyle = g; c.fillRect(0, hz, W, H - hz);
    if (bi === 7 || bi === 12 || water === 'pool') { c.fillStyle = 'rgba(70,160,200,.55)'; c.beginPath(); c.ellipse(W * .5, H * .72, W * .38, H * .17, 0, 0, 6.3); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(W * .5 + Math.sin(t * .8 + k) * 12, H * .72, W * (.1 + k * .09), H * (.03 + k * .03), 0, 0, 6.3); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 26; i++) { c.fillRect(R() * W, hz + 4 + R() * (H - hz - 6), 2 + R() * 4, 1.2); }
    if (bi === 1 || bi === 9) { c.strokeStyle = bi === 1 ? '#e6c46a' : '#c4d36c'; c.lineWidth = 1.4; for (let i = 0; i < 34; i++) { const x = R() * W, y = hz + 10 + R() * (H - hz - 14), sw = Math.sin(t * 1.4 + i) * 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y - 7); c.stroke(); } }
    if (bi === 2) { c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(60 + i * 120 + R() * 30, H * (.58 + R() * .25), 26, 7, 0, 0, 6.3); c.fill(); } }
    if (bi === 5) { c.fillStyle = 'rgba(120,90,60,.6)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(30 + R() * 300, H * (.6 + R() * .3), 12 + R() * 10, 5, 0, 0, 6.3); c.fill(); } }
  }
  function aquarium(c, seed, t, bi) {
    const R = rngOf(seed); let g = c.createLinearGradient(0, 0, 0, H); const deep = bi === 3 ? ['#2aa5c8', '#0a3f66'] : ['#3f93b0', '#0e3d5c']; g.addColorStop(0, deep[0]); g.addColorStop(1, deep[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 5; i++) { const x = 30 + i * 70 + Math.sin(t * .4 + i) * 10; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 40, 0); c.lineTo(x + 10, H); c.lineTo(x - 30, H); c.fill(); }
    c.fillStyle = '#d4c28a'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * .88); for (let x = 0; x <= W; x += 20) c.lineTo(x, H * (.86 + .03 * Math.sin(x * .05 + seed))); c.lineTo(W, H); c.fill();
    const cols = ['#e8607a', '#f2a04a', '#9a6ad8', '#4fc4a0']; for (let i = 0; i < 9; i++) { const x = R() * W, h = 14 + R() * 26; c.strokeStyle = cols[i % 4]; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H * .9); c.quadraticCurveTo(x + Math.sin(t + i) * 4, H * .9 - h * .5, x + 3, H * .9 - h); c.stroke(); c.beginPath(); c.moveTo(x, H * .9 - h * .4); c.lineTo(x - 8, H * .9 - h * .8); c.stroke(); }
    for (let i = 0; i < 8; i++) { const bx = (R() * W + t * 6 * (.4 + R())) % W, by = H - ((t * 22 * (.3 + R()) + R() * H) % H); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath(); c.arc(bx, by, 1.5 + R() * 2, 0, 6.3); c.stroke(); }
  }
  function frontRail(c, water, bi) {
    if (water) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(0, 0, W, H); return; }
    c.fillStyle = 'rgba(40,28,16,.85)'; c.fillRect(0, H - 14, W, 3); c.fillRect(0, H - 6, W, 3); c.fillStyle = 'rgba(60,42,24,.9)'; for (let x = 12; x < W; x += 52) c.fillRect(x, H - 20, 5, 20);
  }
  /* ---------- the roaming sim ---------- */
  function create(cv, r, bi) {
    const E = window.LLL_ZOO_ENGINE; if (!E) return null;
    const G = groupFor(r), seed = hash(r[0]), R = rngOf(seed ^ 0x9e3779b9), nm = r[1], a = r[4];
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); const pal = E.palFor(r), draw = function () { const f = E.DRAW[a] || E.DRAW.small; return f.apply(this, arguments); }; /* T23: looked up each frame, so the Blender clay stills (lll-creature3d.js) take over as soon as they load */
    const swim = SWIMMER(a) || (a === 'turtle' && SEATURTLE.test(nm)), hang = HANG.test(nm), ground = !swim && !hang, air = (a === 'bird' || a === 'raptor' || a === 'bat') && !GROUNDBIRD.test(nm) && !hang,
      seal = a === 'seal', wade = a === 'wader', slow = a === 'snake' || a === 'croc' || a === 'turtle', hop = a === 'frog', polarBird = a === 'penguin', size = sizeOf(r);
    const water = swim ? 'tank' : (bi === 7 || bi === 12 || seal || wade || polarBird || a === 'croc' || /otter|hippo|manatee|beaver|desman|platypus|duck|goose|swan/i.test(nm)) ? 'pool' : '';
    const perches = []; for (let i = 0; i < 4; i++) perches.push([.1 + R() * .8, .12 + R() * .3]);
    const ag = []; const cx = .35 + R() * .3, cy = .4 + R() * .25;
    for (let i = 0; i < G.n; i++) {
      const sp0 = G.n > 4 ? .8 : G.n > 1 ? .5 : .3, o = { u: Math.min(.95, Math.max(.05, cx + (R() - .5) * sp0)), v: Math.min(.95, Math.max(.1, cy + (R() - .5) * sp0 * .8)), tu: 0, tv: 0, dir: R() < .5 ? 1 : -1, pause: R() * 2, ph: R() * 6.3, t: R() * 10, sp: (.045 + R() * .03) * (slow ? .35 : a === 'cat' ? .9 : hop ? 1.6 : 1) * (a === 'ratite' ? 1.5 : 1), mode: 'walk', fl: 0, per: 0, k: i };
      o.tu = o.u; o.tv = o.v; if (air) { o.mode = 'perch'; o.per = i % perches.length; o.u = perches[o.per][0]; o.v = perches[o.per][1]; o.pause = R() * 3; } ag.push(o);
    }
    let lead = ag[0];
    function pickTarget(o) {
      if (G.n > 1 && o !== lead && !swim) { o.tu = lead.u + (R() - .5) * .5; o.tv = lead.v + (R() - .5) * .3; } else { o.tu = .08 + R() * .84; o.tv = .12 + R() * .8; }
      if (swim) { o.tu = .06 + R() * .88; o.tv = .1 + R() * .78; }
      if (G.n > 1 && swim && o !== lead) { o.tu = lead.u + (R() - .5) * .22; o.tv = lead.v + (R() - .5) * .22; }
      o.tu = Math.min(.96, Math.max(.04, o.tu)); o.tv = Math.min(.95, Math.max(.08, o.tv));
    }
    function step(o, dt, tt) {
      o.t += dt * (o.moving ? 1 : .2);
      if (hang) { o.dir = o.k % 2 ? 1 : -1; o.u = .15 + (o.k + .5) / G.n * .7; o.v = .08; return; }
      if (air) {
        if (o.mode === 'perch') { o.pause -= dt; o.moving = false; if (o.pause <= 0) { o.mode = 'fly'; o.fl = 0; const np = (o.per + 1 + Math.floor(R() * 3)) % perches.length; o.from = [o.u, o.v]; o.to = perches[np]; o.nper = np; o.dir = o.to[0] >= o.u ? 1 : -1; if (a === 'raptor' && R() < .6) o.soar = 1; else o.soar = 0; } return; }
        o.fl += dt * (a === 'raptor' ? .22 : .5); o.moving = true; const f = Math.min(1, o.fl);
        if (o.soar) { const ang = o.ph + tt * .7; o.u = .5 + Math.cos(ang) * .36; o.v = .06 + Math.abs(Math.sin(ang)) * .12; o.dir = Math.sin(ang) > 0 ? -1 : 1; o.arc = 6; if (o.fl > 1.4) { o.mode = 'fly'; o.soar = 0; o.fl = 0; o.from = [o.u, o.v]; o.to = perches[o.per]; } if (o.fl > 3.2) { o.soar = 0; } return; }
        o.u = o.from[0] + (o.to[0] - o.from[0]) * f; o.v = o.from[1] + (o.to[1] - o.from[1]) * f - Math.sin(f * Math.PI) * .14; o.arc = 0; if (f >= 1) { o.mode = 'perch'; o.per = o.nper; o.pause = 1.5 + R() * 4; o.moving = false; } return;
      }
      if (o.pause > 0) { o.pause -= dt; o.moving = false; if (o.pause <= 0) pickTarget(o); return; }
      const du = o.tu - o.u, dv = o.tv - o.v, d = Math.hypot(du, dv * 1.4);
      if (d < .02) { o.pause = swim ? R() * .5 : (slow ? 2 + R() * 5 : a === 'cat' ? 3 + R() * 6 : a === 'primate' || a === 'bear' ? 1.5 + R() * 3 : .6 + R() * 3); o.moving = false; if (G.n > 1 && o === lead && !swim) o.pause *= .6; return; }
      const sp = o.sp * (swim ? 1.8 : 1) * dt * (hop ? (Math.sin(tt * 7 + o.ph) > 0 ? 1.6 : .1) : 1); o.u += du / d * sp; o.v += dv / d * sp; o.moving = true; if (Math.abs(du) > .004) o.dir = du > 0 ? 1 : -1;
    }
    function frame(tt, dt) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      if (swim && bi !== 3) aquarium(c, seed, tt, bi); else if (swim) aquarium(c, seed, tt, bi); else scene(c, bi, seed, tt, water);
      if (hang) { c.strokeStyle = bi === 8 ? '#2a2038' : '#4a3520'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, H * .17); c.quadraticCurveTo(W * .5, H * .12, W, H * .17); c.stroke(); c.strokeStyle = bi === 8 ? '#3a2d52' : '#6b4a2a'; c.lineWidth = 2; c.stroke(); }
      if (air) { c.strokeStyle = '#5a3f24'; c.lineWidth = 4; c.lineCap = 'round'; perches.forEach((p, i) => { const x = 14 + p[0] * (W - 28), y = H * (FLOOR0 * .35 + p[1] * .8); c.beginPath(); c.moveTo(x - 26, y + 3); c.lineTo(x + 26, y - 1); c.stroke(); }); }
      ag.forEach(o => step(o, dt, tt));
      if (!air && !hang && ag.length > 1) { const mind = swim ? .08 : .13 * Math.min(1.3, size + .2); for (let i = 0; i < ag.length; i++) for (let j = i + 1; j < ag.length; j++) { const p = ag[i], q = ag[j], du = p.u - q.u, dv = (p.v - q.v) * 1.7, d = Math.hypot(du, dv); if (d < mind) { const k = d > 1e-4 ? (mind - d) / 2 : .01, ux = d > 1e-4 ? du / d : 1, uy = d > 1e-4 ? dv / d : 0; p.u = Math.min(.96, Math.max(.04, p.u + ux * k)); q.u = Math.min(.96, Math.max(.04, q.u - ux * k)); p.v = Math.min(.95, Math.max(.08, p.v + uy * k / 1.7)); q.v = Math.min(.95, Math.max(.08, q.v - uy * k / 1.7)); } } }
      const order = ag.slice().sort((p, q) => p.v - q.v);
      order.forEach(o => {
        let x, y, s;
        if (swim) { x = 22 + o.u * (W - 44); y = 24 + o.v * (H * .62); s = size * (.8 + o.v * .35); y += Math.sin(tt * 1.6 + o.ph) * 3; }
        else if (hang) { x = 22 + o.u * (W - 44); y = H * .2; s = size * (/sloth|koala/i.test(nm) ? 1.7 : 1.15); }
        else if (air) { x = 14 + o.u * (W - 28); y = H * (FLOOR0 * .35 + o.v * .8); if (o.mode === 'fly') y += Math.sin(tt * 9 + o.ph) * 1.5; s = size * 1.05; }
        else { x = 18 + o.u * (W - 36); y = H * FLOOR0 + 8 + o.v * H * (FLOOR1 - FLOOR0 - .06); s = size * (.66 + .55 * o.v); }
        c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s * (hang ? -1 : 1)); c.lineJoin = 'round';
        if (swim) c.translate(0, 26); if (hang) c.translate(0, 4);
        const bob = o.moving && !swim ? Math.sin(o.t * 6) * 1.2 : 0, tm = (E.RM ? 0 : o.t * (o.moving || swim || air ? 1.4 : .25));
        c.globalAlpha = 1; if (swim) c.rotate(Math.sin(tt * 1.6 + o.ph) * .06);
        draw(c, r, pal, tm, bob); c.restore();
        if (!swim && !air && !hang && o.v > .7) { /* shadow already under feet in sprites; nothing extra */ }
      });
      frontRail(c, swim, bi);
    }
    return { frame: frame, group: G };
  }
  window.LLL_ZOO_EXHIBIT = { create: create, groupFor: groupFor, sizeOf: sizeOf, W: W, H: H };
})();
