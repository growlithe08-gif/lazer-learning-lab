/* T8cd: the wing building as a hero, and isometric stages for the thinner rooms.
   - wing-experiences.html?wing=N: draws that wing's building, the same roof colour, walls, door, windows and glyph as the Floating Island map (island.js), large above the room list.
   - rooms listed in STAGES get a Mini-City style isometric stage: a tiled plinth in the wing's colours with small room-themed sprites. */
(function () {
  'use strict';
  var P = { 1: ['#7fc6f5', '#1a3547', '☀', 'Cosmos & Astronomy'], 2: ['#86d4ea', '#1e3b43', '⚛', 'Matter, Physics & Chemistry'], 3: ['#7fd6dc', '#213e40', '❦', 'Wildlife, Fossils & Natural History'], 4: ['#96ecb9', '#1e432d', '⌘', 'Discovery, Computing & Innovation'], 5: ['#b9d690', '#333d24', '◎', 'World & Cultures: 195 Nations'], 6: ['#ffd48a', '#4b3816', '★', 'Sports & Champions'], 7: ['#d5c2f0', '#2e2041', '❋', 'People & Legacies'], 8: ['#ebb6c8', '#40212c', '▤', 'Library, Language & Connections'], 9: ['#f3c98a', '#46351b', '✧', 'At the Table'], 10: ['#6fa8e8', '#1d2f44', '◍', 'Earth, Oceans & Climate'], 11: ['#8fe3c8', '#204036', '✚', 'Human Body, Mind & Medicine'], 12: ['#a2e6a8', '#214024', '⛭', 'Engineering, Aviation & Megastructures'], 13: ['#d3d58f', '#3c3d24', '⌛', 'Time Machine & Chronicles'], 14: ['#eeb0a6', '#43231e', '◇', 'Visual Arts & World Museum of Antiquities'], 15: ['#ecb2d2', '#412032', '✪', 'Screen, Awards & Prizes'], 16: ['#9fc48c', '#2e3928', '⚔', 'Conquerors, Empires & Military History'], 17: ['#ecd57f', '#443c1d', '◆', 'Global Brands & Industry'], 18: ['#f6df9a', '#473c1a', '✈', 'Destinations & Journeys'], 19: ['#ffc674', '#4b3516', '⚑', 'Motorsport, Cycling & Endurance'], 20: ['#e2a6be', '#3e232e', '♪', 'Music, Theatre & Performing Arts'], 21: ['#c4d9a6', '#323b26', '⚖', 'Laws, Treaties & World Order'] };
  var wing = parseInt(document.documentElement.getAttribute('data-lab-wing'), 10); var mm = /[?&]wing=(\d+)/.exec(location.search); if (mm && /wing-experiences/.test(location.pathname)) wing = +mm[1];
  var page = (location.pathname.split('/').pop() || 'index.html');
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function mix(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function building(w) {
    var p = P[w], c = p[0], s = p[1], wall = mix(s, .22), side = mix(s, -.25), roofTop = mix(c, .3);
    return '<svg class="lll-wing-building" viewBox="0 0 120 100" role="img" aria-label="Wing ' + w + ' building as shown on the Floating Island map"><ellipse cx="62" cy="90" rx="52" ry="7" fill="rgba(0,0,0,.4)"/>' +
      '<rect x="16" y="38" width="68" height="48" fill="' + wall + '"/><path d="M84 38 L104 28 L104 76 L84 86Z" fill="' + side + '"/>' +
      '<rect x="16" y="38" width="68" height="14" fill="' + c + '" opacity=".22"/><path d="M10 38 L24 18 L104 18 L92 38Z" fill="' + c + '"/><path d="M10 38 L92 38 L92 44 L10 44Z" fill="' + roofTop + '" opacity=".55"/>' +
      '<rect x="24" y="56" width="14" height="13" fill="rgba(255,236,170,.75)"/><rect x="62" y="56" width="14" height="13" fill="rgba(255,236,170,.75)"/><rect x="44" y="62" width="16" height="24" fill="#0B1021"/><rect x="44" y="62" width="16" height="4" fill="' + c + '"/>' +
      '<text x="54" y="13" text-anchor="middle" font-size="18" fill="' + c + '" font-family="Georgia,serif">' + esc(p[2]) + '</text></svg>';
  }
  function heroBuilding() {
    /* T9a: retired. The house-shaped building covered the wing sphere and its symbol. */
    return;
    if (!/wing-experiences/.test(location.pathname) || !P[wing]) return;
    var hero = document.querySelector('.wing-hero-content') || document.querySelector('.wing-hero'); if (!hero || document.querySelector('.lll-wing-stage')) return;
    var f = document.createElement('figure'); f.className = 'lll-wing-stage';
    f.innerHTML = building(wing) + '<figcaption>Wing ' + String(wing).padStart(2, '0') + ' · ' + esc(P[wing][3]) + '<small>The same building you see on the Floating Island map.</small></figcaption>';
    hero.insertBefore(f, hero.firstChild);
  }
  /* rooms that get an isometric stage: file -> [icons on the plinth] */
  var STAGES = { 'makers.html': ['🕯', '✒', '🏛'], 'quotes.html': ['“', '✒', '📜'], 'languages.html': ['文', 'A', 'ع'], 'time-machine.html': ['⌛', '⚙', '🏺'], 'economic-ideas.html': ['⚖', '💰', '📈'], 'wonders.html': ['🏛', '🗿', '⛰'], 'hangar.html': ['✈', '🛡', '⚓'], 'animal-atlas.html': ['🦁', '🦜', '🐢'], 'update-guide.html': ['🛠', '📝', '✅'], 'glossary.html': ['📖', '⚽', '🏁'], 'people.html': ['👤', '🏅', '🕯'], 'oscars-ledger.html': ['🏆', '🎬', '⭐'], 'michelin-world.html': ['⭐', '🍽', '🌍'], 'architecture.html': ['🏛', '🌉', '🗼'], 'nobel-science-history.html': ['🧪', '🏅', '📖'], 'global-breadth.html': ['🌍', '🧭', '🗺'], 'discovery-crossroads.html': ['🧭', '🚢', '🔭'] };
  function stage(icons, w) {
    var p = P[w] || P[3], c = p[0], s = p[1], top = mix(c, .3), L = mix(s, .22), R = mix(s, -.25), x0 = [60, 150, 240];
    var tiles = '', i;
    for (i = 0; i < 3; i++) { var cx = x0[i] + 20, cy = 78; tiles += '<g><path d="M' + cx + ' ' + (cy - 20) + ' L' + (cx + 44) + ' ' + cy + ' L' + cx + ' ' + (cy + 20) + ' L' + (cx - 44) + ' ' + cy + 'Z" fill="' + top + '"/><path d="M' + (cx - 44) + ' ' + cy + ' L' + cx + ' ' + (cy + 20) + ' L' + cx + ' ' + (cy + 36) + ' L' + (cx - 44) + ' ' + (cy + 16) + 'Z" fill="' + L + '"/><path d="M' + (cx + 44) + ' ' + cy + ' L' + cx + ' ' + (cy + 20) + ' L' + cx + ' ' + (cy + 36) + ' L' + (cx + 44) + ' ' + (cy + 16) + 'Z" fill="' + R + '"/>' +
      '<rect x="' + (cx - 14) + '" y="' + (cy - 48) + '" width="28" height="28" rx="6" fill="' + c + '" opacity=".22"/><text x="' + cx + '" y="' + (cy - 26) + '" text-anchor="middle" font-size="24" fill="#fff6d0" font-family="system-ui,Georgia,serif">' + esc(icons[i] || '') + '</text></g>'; }
    return '<svg class="lll-iso-stage" viewBox="0 0 320 128" role="img" aria-label="Isometric stage for this room">' + tiles + '</svg>';
  }
  function roomStage() {
    var icons = STAGES[page] || (/^awards/.test(page) ? ['🏆','🎬','⭐'] : null); if (!icons) return; if (document.querySelector('.lll-iso-stage-wrap')) return;
    var w = wing || 3, host = document.querySelector('main h1'); if (!host) return;
    var wrap = document.createElement('div'); wrap.className = 'lll-iso-stage-wrap'; wrap.innerHTML = stage(icons, w);
    host.insertAdjacentElement('afterend', wrap);
  }
  function go() { heroBuilding(); roomStage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  setTimeout(go, 800);   /* pages that draw their hero after load */
})();
