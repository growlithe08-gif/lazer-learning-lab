/* T8cn: The Museum Cast. Beam (Local Guide), 9 Wing Directors and one Room Curator per room, each in a themed outfit.
   - a small Room Curator chip on every room page opens a welcome card (room lore, Wing Director, Beam)
   - the Grand Atrium shows "Meet the Curators"; curators.html lists everybody.
   Sprites are drawn in code (SVG). Characters are fictional. */
(function () {
  'use strict';
  if (window.__LLL_CAST__) return; window.__LLL_CAST__ = 1;
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (/^(404)\.html$/.test(file)) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SKIN = ['#f1c9a5', '#d9a273', '#b9774a', '#8a5434', '#5e3a22', '#f6d7b9'];
  var HAIR = ['#2b1d12', '#5a3a22', '#8a6d3b', '#c9c9c9', '#111', '#a0522d', '#d4a64a'];
  function hsh(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  /* ---------- props (drawn near the right hand at 46,60) ---------- */
  var PROP = {
    astrolabe: '<circle cx="50" cy="56" r="9" fill="#c89b4a" stroke="#7a5a1c" stroke-width="2"/><circle cx="50" cy="56" r="5" fill="none" stroke="#7a5a1c"/><path d="M50 47v18M41 56h18" stroke="#7a5a1c"/>',
    telescope: '<rect x="42" y="50" width="22" height="6" rx="3" fill="#c89b4a" stroke="#7a5a1c" transform="rotate(-25 46 56)"/><rect x="58" y="42" width="8" height="8" rx="2" fill="#8a6a2a" transform="rotate(-25 46 56)"/>',
    hourglass: '<path d="M44 46h12l-5 8 5 8H44l5-8z" fill="#f3e2b3" stroke="#7a5a1c" stroke-width="2"/><rect x="43" y="44" width="14" height="3" fill="#7a5a1c"/><rect x="43" y="62" width="14" height="3" fill="#7a5a1c"/>',
    baton: '<path d="M47 60L63 38" stroke="#f4f2eb" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="60" r="2.5" fill="#d4af37"/>',
    compass: '<circle cx="50" cy="58" r="8" fill="#f3e2b3" stroke="#7a5a1c" stroke-width="2"/><path d="M50 52l3 6-3 6-3-6z" fill="#c0392b"/>',
    stopwatch: '<circle cx="50" cy="58" r="8" fill="#fff" stroke="#333" stroke-width="2"/><path d="M50 58V53M50 58l4 2" stroke="#c0392b" stroke-width="2"/><rect x="48" y="47" width="4" height="3" fill="#333"/>',
    quill: '<path d="M46 62C52 52 58 44 66 38C64 48 58 56 48 64z" fill="#f4f2eb" stroke="#8a6d3b" stroke-width="1.5"/><path d="M46 62l-3 5" stroke="#333" stroke-width="2"/>',
    ladle: '<path d="M46 64L60 44" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/><ellipse cx="62" cy="41" rx="5" ry="4" fill="#bbb" stroke="#555" transform="rotate(-35 62 41)"/>',
    wrench: '<path d="M46 64L60 46" stroke="#8a8f98" stroke-width="4" stroke-linecap="round"/><circle cx="61" cy="44" r="5" fill="none" stroke="#8a8f98" stroke-width="3"/>',
    book: '<rect x="43" y="50" width="16" height="12" rx="1.5" fill="#7a2a2a" stroke="#d4af37"/><path d="M51 50v12" stroke="#d4af37"/>',
    binoculars: '<rect x="43" y="52" width="6" height="10" rx="2" fill="#333"/><rect x="51" y="52" width="6" height="10" rx="2" fill="#333"/><rect x="48" y="55" width="4" height="3" fill="#555"/>',
    trophy: '<path d="M44 46h12v7a6 6 0 01-12 0z" fill="#e0b13a" stroke="#7a5a1c" stroke-width="1.5"/><rect x="48" y="58" width="4" height="5" fill="#e0b13a"/><rect x="45" y="63" width="10" height="3" fill="#7a5a1c"/>',
    brush: '<path d="M46 64L58 46" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/><path d="M57 47l5-6" stroke="#e6c27a" stroke-width="5" stroke-linecap="round"/>',
    tablet: '<rect x="43" y="49" width="13" height="17" rx="2" fill="#222" stroke="#6ad" stroke-width="1.5"/><path d="M46 54h7M46 58h5M46 62h7" stroke="#6ad"/>',
    whistle: '<rect x="44" y="52" width="12" height="9" rx="2" fill="#f1c40f" stroke="#333"/><circle cx="47" cy="56" r="2" fill="#333"/><path d="M56 54h5" stroke="#888" stroke-width="2"/>',
    torch: '<path d="M48 66L52 50" stroke="#8a5a2b" stroke-width="4"/><path d="M52 50c-5-4-2-9 1-12 1 4 6 5 4 9-1 2-3 3-5 3z" fill="#f39c12"/>',
    blueprint: '<rect x="42" y="50" width="18" height="14" fill="#2a6aa8" stroke="#9cf" stroke-width="1.5"/><path d="M45 54h12M45 58h8M45 61h12" stroke="#cfe8ff"/>',
    globe: '<circle cx="50" cy="56" r="8" fill="#3a7ab8" stroke="#1a3a58" stroke-width="2"/><path d="M42 56h16M50 48v16" stroke="#9fd4a0"/>',
    knight: '<path d="M44 66h12l-1-6c3-2 4-6 1-9l-3-4-2 3-6 3 1 3 3-1-3 7z" fill="#222" stroke="#d4af37" stroke-width="1.2"/>',
    tastevin: '<ellipse cx="50" cy="56" rx="8" ry="3.5" fill="#bbb" stroke="#555"/><ellipse cx="50" cy="55" rx="6" ry="2" fill="#7a1230"/>',
    gloves: '<circle cx="47" cy="57" r="6" fill="#c0392b" stroke="#222" stroke-width="1.5"/><circle cx="57" cy="55" r="6" fill="#c0392b" stroke="#222" stroke-width="1.5"/>',
    racket: '<ellipse cx="55" cy="48" rx="7" ry="9" fill="none" stroke="#333" stroke-width="2"/><path d="M55 48v0M49 48h12M55 40v16" stroke="#9c9"/><path d="M52 57L46 66" stroke="#333" stroke-width="3"/>',
    bat: '<path d="M46 66L62 42" stroke="#d9b36a" stroke-width="5" stroke-linecap="round"/>',
    flask: '<path d="M47 48h6v6l5 10H42l5-10z" fill="#7fd6c8" stroke="#2a6a60" stroke-width="1.5"/><rect x="46" y="46" width="8" height="3" fill="#2a6a60"/>',
    scroll: '<rect x="43" y="49" width="14" height="16" rx="2" fill="#f3e2b3" stroke="#8a6d3b"/><path d="M46 54h8M46 58h8M46 62h5" stroke="#8a6d3b"/>',
    medal: '<path d="M46 48l4 8 4-8" fill="none" stroke="#2a6aa8" stroke-width="3"/><circle cx="50" cy="60" r="5" fill="#e0b13a" stroke="#7a5a1c"/>',
    pointer: '<path d="M46 66L64 44" stroke="#d4af37" stroke-width="2.5"/><circle cx="64" cy="44" r="2.5" fill="#c0392b"/>',
    flag: '<path d="M48 66V44" stroke="#444" stroke-width="2"/><path d="M48 44h12l-3 5 3 5H48z" fill="#f4f2eb" stroke="#222"/><path d="M52 44v10M56 44v10" stroke="#222"/>',
    map: '<rect x="42" y="50" width="18" height="13" fill="#f3e2b3" stroke="#8a6d3b"/><path d="M46 54l4 3 4-3 3 3" stroke="#c0392b" fill="none"/>'
  };
  /* ---------- hats (head centre 32,24, r 12) ---------- */
  var HAT = {
    toque: function (c) { return '<path d="M20 20c-6-2-6-12 2-12 2-6 12-6 14-1 8-1 10 9 4 13z" fill="#fff" stroke="#bbb"/><rect x="21" y="19" width="22" height="5" rx="1" fill="#fff" stroke="#bbb"/>'; },
    beret: function (c) { return '<ellipse cx="30" cy="13" rx="14" ry="6" fill="' + c + '" stroke="#000" stroke-opacity=".3"/><circle cx="31" cy="7" r="1.8" fill="' + c + '"/>'; },
    cap: function (c) { return '<path d="M20 20c0-9 24-9 24 0z" fill="' + c + '"/><path d="M20 20h28l-2 3H22z" fill="' + c + '" stroke="#000" stroke-opacity=".3"/>'; },
    'cap-astro': function (c) { return '<path d="M20 19c0-12 24-12 24 0z" fill="' + c + '"/><path d="M32 6l1.6 3.4 3.7.4-2.8 2.5.8 3.6L32 14l-3.3 1.9.8-3.6-2.8-2.5 3.7-.4z" fill="#ffd27a"/>'; },
    pilot: function (c) { return '<path d="M19 22c-2-12 26-14 26 0z" fill="#6b4a2b"/><circle cx="26" cy="16" r="4" fill="#9cd" stroke="#333" stroke-width="1.5"/><circle cx="38" cy="16" r="4" fill="#9cd" stroke="#333" stroke-width="1.5"/><path d="M30 16h4" stroke="#333" stroke-width="1.5"/>'; },
    safari: function (c) { return '<ellipse cx="32" cy="17" rx="19" ry="4.5" fill="#c9b27a" stroke="#6b5a2a"/><path d="M22 17c0-10 20-10 20 0z" fill="#c9b27a" stroke="#6b5a2a"/><rect x="22" y="15" width="20" height="3" fill="#7a5a2a"/>'; },
    pith: function (c) { return '<path d="M19 19c0-13 26-13 26 0z" fill="#e9dcb0" stroke="#8a7a4a"/><rect x="19" y="18" width="26" height="3" rx="1" fill="#e9dcb0" stroke="#8a7a4a"/>'; },
    hardhat: function (c) { return '<path d="M20 20c0-14 24-14 24 0z" fill="' + c + '" stroke="#000" stroke-opacity=".3"/><rect x="18" y="19" width="28" height="3" rx="1.5" fill="' + c + '"/><rect x="30" y="8" width="4" height="6" fill="#fff" opacity=".5"/>'; },
    tophat: function (c) { return '<rect x="21" y="2" width="22" height="16" rx="1" fill="' + c + '"/><rect x="15" y="16" width="34" height="4" rx="2" fill="' + c + '"/><rect x="21" y="12" width="22" height="3" fill="#d4af37"/>'; },
    headset: function (c) { return '<path d="M19 24c-2-14 28-14 26 0" fill="none" stroke="#222" stroke-width="3"/><rect x="16" y="22" width="5" height="9" rx="2" fill="#222"/><rect x="43" y="22" width="5" height="9" rx="2" fill="#222"/><path d="M19 31c2 4 8 5 12 4" stroke="#222" fill="none" stroke-width="1.5"/>'; },
    mortar: function (c) { return '<path d="M32 4l20 8-20 8-20-8z" fill="#222"/><path d="M22 16v6c6 4 14 4 20 0v-6" fill="#222"/><path d="M52 12v10" stroke="#d4af37" stroke-width="2"/>'; },
    laurel: function (c) { return '<path d="M19 22c-3-8 0-14 6-15M45 22c3-8 0-14-6-15" fill="none" stroke="#4e8a3a" stroke-width="3"/><path d="M20 15l3 2M22 10l3 2M44 15l-3 2M42 10l-3 2" stroke="#6ab04c" stroke-width="3"/>'; },
    visor: function (c) { return '<path d="M20 19c0-6 24-6 24 0z" fill="' + c + '" stroke="#999"/><path d="M20 19h30l-1 3H22z" fill="#2e7d32"/>'; },
    glasses: function (c) { return '<circle cx="27" cy="25" r="4.5" fill="none" stroke="#6b4a2b" stroke-width="1.6"/><circle cx="37" cy="25" r="4.5" fill="none" stroke="#6b4a2b" stroke-width="1.6"/><path d="M31.5 25h1" stroke="#6b4a2b" stroke-width="1.6"/>'; },
    goggles: function (c) { return '<path d="M20 20c-2-9 24-9 24 0" fill="#6b4a2b"/><circle cx="26" cy="19" r="4.5" fill="#bfe7ff" stroke="#333" stroke-width="2"/><circle cx="38" cy="19" r="4.5" fill="#bfe7ff" stroke="#333" stroke-width="2"/><path d="M30.5 19h3" stroke="#333" stroke-width="2"/>'; },
    none: function () { return ''; }
  };
  /* ---------- sprite ---------- */
  /* Beam keeps the exact look of the lab guide robot */
  function beamSvg(px) { return '<svg class="cast-sprite cast-beam" viewBox="0 0 64 64" width="' + px + '" height="' + px + '" role="img" aria-label="Beam, the lab guide robot" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="61" rx="18" ry="3" fill="#000" opacity=".3"/><line x1="32" y1="14" x2="32" y2="7" stroke="#45e8d6" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="5.5" r="3.4" fill="#ff4fa0"/><circle cx="8.5" cy="31" r="3.6" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.6"/><circle cx="55.5" cy="31" r="3.6" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.6"/><rect x="10" y="14" width="44" height="34" rx="14" fill="#1b2740" stroke="#45e8d6" stroke-width="2.2"/><rect x="15" y="20" width="34" height="21" rx="10" fill="#0e1420"/><ellipse cx="25" cy="30.5" rx="3.8" ry="4.6" fill="#45e8d6"/><ellipse cx="39" cy="30.5" rx="3.8" ry="4.6" fill="#45e8d6"/><circle cx="26.2" cy="28.8" r="1.2" fill="#fff"/><circle cx="40.2" cy="28.8" r="1.2" fill="#fff"/><circle cx="19" cy="38" r="2.6" fill="#ff4fa0" opacity=".55"/><circle cx="45" cy="38" r="2.6" fill="#ff4fa0" opacity=".55"/><path d="M27.5 44.2 Q32 47.8 36.5 44.2" fill="none" stroke="#45e8d6" stroke-width="2" stroke-linecap="round"/><rect x="19" y="50" width="26" height="10" rx="5" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.8"/><circle cx="32" cy="55" r="2" fill="#45e8d6"/></svg>'; }

  /* ---------- universal character design (T8dj): masters are drawn by the same LLLX.drawAvatar as the city walk, island and Time Machine ---------- */
  var HAT_MAP = { cap: 'cap', 'cap-astro': 'cap', visor: 'cap', goggles: 'cap', pilot: 'cap', headset: 'cap', hardhat: 'cap', toque: 'cap', safari: 'explorer', pith: 'explorer', beret: 'beret', mortar: 'beanie' };
  var UNI = {};
  function hex(c) { c = String(c || '#1f3a5f').replace('#', ''); if (c.length === 3) c = c.replace(/(.)/g, '$1$1'); return [parseInt(c.slice(0, 2), 16) || 0, parseInt(c.slice(2, 4), 16) || 0, parseInt(c.slice(4, 6), 16) || 0]; }
  function castLook(sp) {
    var h = hsh(sp.name || sp.f || 'x'), X = window.LLLX, co = hex(sp.coat), best = 0, bd = 1e9;
    X.COLORS.forEach(function (p, i) { [p[0], p[1]].forEach(function (c) { var q = hex(c), d = Math.pow(q[0] - co[0], 2) + Math.pow(q[1] - co[1], 2) + Math.pow(q[2] - co[2], 2); if (d < bd) { bd = d; best = i; } }); });
    var white = (sp.coat === '#f4f2eb' || sp.coat === '#eef2f7'), hat = HAT_MAP[sp.hat] || 'none';
    return { skin: h % 6, hair: ['short', 'long', 'bun', 'curly', 'short', 'long'][(h >> 4) % 6], hairColor: (h >> 8) % 5, hat: hat, outfit: white ? 'labcoat' : ['jacket', 'jacket', 'hoodie', 'tee'][(h >> 11) % 4], color: best, badge: 'none' };
  }
  function uniSprite(sp, px, opt) {
    var X = window.LLLX; if (!X || !X.drawAvatar || !sp || !(sp.name || sp.f)) return '';
    var key = (sp.name || sp.f) + '|' + (sp.coat || '') + '|' + (sp.hat || ''), url = UNI[key];
    if (!url) {
      try { var cv = document.createElement('canvas'); cv.width = 140; cv.height = 200; var c = cv.getContext('2d'); X.drawAvatar(c, 62, 188, 2.6, castLook(sp), 0, 1); url = UNI[key] = cv.toDataURL('image/png'); } catch (e) { return ''; }
    }
    return '<svg class="cast-sprite cast-uni" viewBox="0 0 70 100" width="' + px + '" height="' + Math.round(px * 100 / 70) + '" role="img" aria-label="' + esc(opt.alt || sp.name || 'Museum character') + '" xmlns="http://www.w3.org/2000/svg"><image href="' + url + '" x="0" y="0" width="70" height="100"/><g transform="translate(-4 -2)">' + (PROP[sp.prop] || '') + '</g></svg>';
  }
  /* T16: Blender-rendered clay sprites (assets/t16/cast), first frame of each sheet */
  function blendSprite(sp, px, opt) {
    var slug = opt.beam ? 'beam' : (sp && sp.n ? 'wing-' + sp.n : (sp && sp.f ? String(sp.f).replace(/\.html$/, '') : ''));
    if (!slug) return '';
    /* T21: the Blender clay sprite sheet (idle, blink, wave, walkA, walkB); its first frame is the standing pose. Beam keeps the T16 sheet. */
    if (opt.beam) return '<span class="cast-sprite cast-blend" role="img" aria-label="' + esc(opt.alt || 'Beam') + '" style="display:inline-block;vertical-align:bottom;width:' + px + 'px;height:' + Math.round(px * 1.42) + 'px;background:url(assets/t16/cast/beam.webp) 0 100%/200% auto no-repeat"></span>';
    return '<span class="cast-sprite cast-blend" role="img" aria-label="' + esc(opt.alt || (sp && sp.name) || 'Museum character') + '" style="display:inline-block;vertical-align:bottom;width:' + px + 'px;height:' + Math.round(px * 201 / 117) + 'px;background:url(assets/t21/cast/' + slug + '.webp) 0 0/500% 100% no-repeat"></span>';
  }
  function portrait(sp, px, alt) { /* T21: the profile portrait is rendered from the same Blender clay model as the walking sprite */
    var slug = sp && sp.n ? 'wing-' + sp.n : String(sp.f || '').replace(/\.html$/, '');
    return '<img class="cast-portrait" src="assets/t21/portrait/' + slug + '.webp" alt="' + esc(alt) + '" width="' + px + '" height="' + Math.round(px * 461 / 258) + '" decoding="async">';
  }
  function talk(kind, ref) { /* T21: meeting a master opens the NPC dialogue box */
    if (window.LLL_NPC_TALK) return window.LLL_NPC_TALK(kind, ref);
    var s = document.createElement('script'); s.src = 'npc-dialogue.js'; s.onload = function () { if (window.LLL_NPC_TALK) window.LLL_NPC_TALK(kind, ref); else card(kind, ref); }; s.onerror = function () { card(kind, ref); }; document.head.appendChild(s);
  }
  window.LLL_TALK = talk;
  function sprite(sp, px, opt) {
    opt = opt || {}; if (!opt.noBlend) { var bl = blendSprite(sp, px, opt); if (bl) return bl; }
    if (opt.beam) return beamSvg(px); var uni = uniSprite(sp, px, opt); if (uni) return uni;
    var k = (sp.name || sp.f || 'x'), h = hsh(k), skin = SKIN[h % SKIN.length], hair = HAIR[(h >> 3) % HAIR.length], coat = sp.coat || '#1f3a5f', trim = sp.trim || '#d4af37', hat = sp.hat || 'none';
    var hatSvg = (HAT[hat] || HAT.none)(coat === '#f4f2eb' ? '#c0392b' : coat);
    var longHair = (h >> 6) % 3 === 0;
    var beam = opt.beam;
    var s = '<svg class="cast-sprite" viewBox="0 0 70 100" width="' + px + '" height="' + Math.round(px * 100 / 70) + '" role="img" aria-label="' + esc(opt.alt || sp.name || 'Museum character') + '" xmlns="http://www.w3.org/2000/svg">';
    s += '<ellipse cx="34" cy="94" rx="22" ry="6.5" fill="#000" opacity=".28"/>';                                   /* isometric floor shadow */
    s += '<path d="M24 92V72h8v20zM36 92V72h8v20z" fill="#2a2f3a"/><rect x="22" y="90" width="12" height="4" rx="2" fill="#15151c"/><rect x="34" y="90" width="12" height="4" rx="2" fill="#15151c"/>';
    s += '<path d="M20 74c-2-14 0-24 6-28h16c6 4 8 14 6 28z" fill="' + coat + '" stroke="#000" stroke-opacity=".25"/>';
    s += '<path d="M28 46l6 10 6-10" fill="' + trim + '" opacity=".95"/><path d="M34 56v18" stroke="' + trim + '" stroke-width="1.6"/><circle cx="34" cy="62" r="1.3" fill="' + trim + '"/><circle cx="34" cy="68" r="1.3" fill="' + trim + '"/>';
    s += '<rect x="18" y="72" width="32" height="3" fill="' + trim + '" opacity=".6"/>';
    s += '<path d="M20 50c-4 8-4 14-2 18" stroke="' + coat + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="18" cy="69" r="3.4" fill="' + skin + '"/>';
    s += '<path d="M48 50c3 4 4 8 4 11" stroke="' + coat + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="51" cy="62" r="3.4" fill="' + skin + '"/>';
    s += '<g transform="translate(2 0)">' + (PROP[sp.prop] || '') + '</g>';
    s += '<rect x="30" y="38" width="8" height="8" fill="' + skin + '"/>';
    s += (longHair ? '<path d="M20 28c-2-14 26-16 28 0v14c-3 2-5 1-6-3V26H26v13c-1 4-4 5-6 3z" fill="' + hair + '"/>' : '<path d="M20 26c0-12 28-12 28 0v-2c-6-6-22-6-28 2z" fill="' + hair + '"/>');
    s += '<circle cx="34" cy="28" r="12" fill="' + skin + '"/>';
    s += (longHair ? '<path d="M22 24c4-9 20-9 24 0c-6-3-18-3-24 0z" fill="' + hair + '"/>' : '<path d="M22 24c3-9 21-9 24 0c-5-3-19-3-24 0z" fill="' + hair + '"/>');
    s += '<circle cx="29.5" cy="29" r="1.5" fill="#222"/><circle cx="38.5" cy="29" r="1.5" fill="#222"/><path d="M30 34c2 2 6 2 8 0" stroke="#7a3a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    if (beam) s += '<rect x="21" y="25" width="26" height="7" rx="3.5" fill="#7fffe0" opacity=".9"/><path d="M34 6v14" stroke="#7fffe0" stroke-width="2" opacity=".8"/><circle cx="34" cy="5" r="3" fill="#bffff0"/>';
    s += '<g transform="translate(2 4)">' + hatSvg + '</g>';
    s += '</svg>';
    return window.LLL_STUDIO ? window.LLL_STUDIO.svg(s, { cy: .955, rx: .3, ry: .035 }) : s;
  }
  window.LLL_CAST_SPRITE = sprite;
  /* ---------- data + card ---------- */
  function ready(cb) {
    function cvs() { if (window.LLL_CURATOR_CV) return cb(); var u = document.createElement('script'); u.src = 'curator-cvs-data.js'; u.onload = cb; u.onerror = cb; document.head.appendChild(u); }
    function lv() { if (window.LLL_CURATOR_LIVES) return cvs(); var t = document.createElement('script'); t.src = 'curators-data.js'; t.onload = cvs; t.onerror = cvs; document.head.appendChild(t); }
    function core() { if (window.LLL_CAST) return lv(); var s = document.createElement('script'); s.src = 'museum-cast-data.js'; s.onload = lv; document.head.appendChild(s); }
    if (window.LLLX) return core(); var x = document.createElement('script'); x.src = 'explorer-core.js'; x.onload = core; x.onerror = core; document.head.appendChild(x);
  }
  function css() {
    if (document.getElementById('cast-css')) return; var l = document.createElement('link'); l.id = 'cast-css'; l.rel = 'stylesheet'; l.href = 'museum-cast.css'; document.head.appendChild(l);
  }
  var wingRoom = function (n) { return 'wing-experiences.html?wing=' + n; };
  function lookup(file) { var C = window.LLL_CAST, f = file.toLowerCase(); for (var i = 0; i < C.rooms.length; i++) if (C.rooms[i].f === f) return C.rooms[i]; return null; }
  function cvKey(kind, ref) { if (kind === 'beam') return 'beam'; if (kind === 'wing') return 'w' + ref; var i = window.LLL_CAST.rooms.indexOf(ref); return i < 0 ? '' : 'r' + i; }
  function cvText(key) { var V = (window.LLL_CURATOR_CV || {})[key]; if (!V) return ''; return [V.country, V.home, V.cred.join(' '), V.ach.join(' '), V.why, V.uniform, V.keep, V.career.map(function (c) { return c.text; }).join(' ')].join(' '); }
  function lives(k, key) {
    var L = (window.LLL_CURATOR_LIVES || {})[k], V = (window.LLL_CURATOR_CV || {})[key]; if (!L && !V) return '';
    if (!V) return '<div class="cast-life"><h3>Life before joining the Lab</h3><p>' + esc(L.life) + '</p><dl><dt>Uniform</dt><dd>' + esc(L.uniform) + '</dd><dt>Field keepsake</dt><dd>' + esc(L.keepsake) + '</dd></dl><p class="cast-fict">Fictional character.</p></div>';
    var uni = V.uniform || (L && L.uniform) || '', keep = V.keep || (L && L.keepsake) || '';
    return '<div class="cast-life cast-cv"><h3>Life before joining the Lab</h3><p class="cv-origin"><span class="cv-flag" role="img" aria-label="Flag of ' + esc(V.country) + '">' + V.flag + '</span> <b>Home:</b> ' + esc(V.home) + ', ' + esc(V.country) + '</p>' + (L ? '<p>' + esc(L.life) + '</p>' : '') +
      '<h4>Career before the Lab</h4><ul class="cv-list">' + V.career.map(function (c) { return '<li><b>' + esc(c.years) + '</b> ' + esc(c.text) + '</li>'; }).join('') + '</ul>' +
      '<h4>Credentials</h4><ul class="cv-list">' + V.cred.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      '<h4>Key achievements</h4><ul class="cv-list">' + V.ach.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' +
      '<h4>Why the Lab accepted them</h4><p>' + esc(V.why) + '</p><dl><dt>Signature uniform</dt><dd>' + esc(uni) + '</dd>' + (keep ? '<dt>Field keepsake</dt><dd>' + esc(keep) + '</dd>' : '') + '</dl><p class="cast-fict">Fictional character.</p></div>';
  }
  var dlg, last;
  function card(kind, ref) {
    css(); var C = window.LLL_CAST, who, sub, body = '', links = '', sp, opt = {};
    if (kind === 'beam') { who = C.beam; sp = { name: 'Beam', coat: '#1f3a5f', trim: '#7fffe0', hat: 'none', prop: 'map' }; opt.beam = 1; sub = 'Beam · ' + who.role; body = '<p class="cast-line">“' + esc(who.line) + '”</p><p class="cast-fit">Outfit: ' + esc(who.outfit) + '.</p>' + lives('beam', 'beam'); links = '<button type="button" data-beam>Ask Beam a question</button><a href="wings.html">All 21 wings</a>'; }
    else if (kind === 'wing') { who = C.wings[ref - 1]; sp = who; sub = 'Wing ' + ('0' + who.n).slice(-2) + ' · ' + who.wing + ' · ' + who.role; body = '<p class="cast-line">“' + esc(who.line) + '”</p><p class="cast-fit">Outfit: ' + esc(who.outfit) + '.</p>' + lives(who.n, 'w' + who.n); links = '<a href="' + wingRoom(who.n) + '">Enter ' + esc(who.wing) + '</a><a href="curators.html?wing=' + who.n + '">Rooms in this wing</a>' + (function () { var D = (C.districts || []).filter(function (d) { return d.wings.indexOf(who.n) >= 0; })[0]; return D ? '<button type="button" data-dean="' + D.n + '">Meet the District Dean, ' + esc(D.dean.name) + '</button>' : ''; })(); }
    else if (kind === 'dean') { var DD = C.districts[ref - 1]; who = DD.dean; sp = who; sub = 'District ' + ['I', 'II', 'III', 'IV', 'V'][ref - 1] + ' · ' + DD.name + ' · District Dean'; body = '<p class="cast-line">“' + esc(who.line) + '”</p><p class="cast-fit">Outfit: ' + esc(who.outfit) + '.</p><h4>Motto</h4><p>' + esc(DD.tagline) + '</p><h4>Wings in this district</h4><ul class="cv-list">' + DD.wings.map(function (n) { return '<li><a href="wing-experiences.html?wing=' + n + '">Wing ' + ('0' + n).slice(-2) + ' · ' + esc(C.wings[n - 1].wing) + '</a></li>'; }).join('') + '</ul><h4>Suggested trail: ' + esc(DD.trail[0]) + '</h4><ul class="cv-list">' + DD.trail[1].map(function (f) { var r = C.rooms.filter(function (x) { return x.f === f; })[0]; return r ? '<li><a href="' + f + '">' + esc(r.t) + '</a> <small>Wing ' + ('0' + r.w).slice(-2) + '</small></li>' : ''; }).join('') + '</ul><p class="cast-fict">Fictional character.</p>'; links = '<a href="city-isometric.html?district=' + ref + '">See the district on the map</a><button type="button" data-beam-card>Meet Beam</button>'; }
    else { who = ref; sp = who; var W = who.w ? C.wings[who.w - 1] : null; sub = (W ? 'Wing ' + ('0' + W.n).slice(-2) + ' · ' + W.wing : 'Grand Atrium') + ' · ' + who.role; body = '<p class="cast-line">“Welcome to ' + esc(who.t) + '. I am ' + esc(who.name) + ', the ' + esc(who.role) + ' here. ' + esc(who.d ? 'Here is what you will find: ' + who.d : 'Look around, every corner has something to read or play.') + '”</p><p class="cast-fit">Outfit: ' + esc(who.outfit) + '.</p>' + lives('', cvKey('room', who)); links = '<a href="' + esc(who.f) + '">Visit ' + esc(who.t) + '</a>' + (W ? '<button type="button" data-wing="' + W.n + '">Meet the Wing Director, ' + esc(W.name) + '</button>' : '') + '<button type="button" data-beam-card>Meet Beam</button>'; var sibs = C.rooms.filter(function (x) { return x.w === who.w && x.f !== who.f; }).slice(0, 4); if (sibs.length) body += '<div class="cast-next"><b>I suggest next, in the same wing:</b> ' + sibs.map(function (x) { return '<a href="' + esc(x.f) + '">' + esc(x.t) + '</a>'; }).join(' · ') + '</div>'; }
    if (!dlg) { dlg = document.createElement('div'); dlg.className = 'cast-modal'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'cast-title'); document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) { var t = e.target; if (t === dlg || t.closest('[data-x]')) return close(); var w = t.closest('[data-wing]'); if (w) return card('wing', +w.getAttribute('data-wing')); var dn = t.closest('[data-dean]'); if (dn) return card('dean', +dn.getAttribute('data-dean')); if (t.closest('[data-beam-card]')) return card('beam'); if (t.closest('[data-beam]')) { close(); var b = document.querySelector('.lab-assist-fab'); if (b) b.click(); } });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) close(); }); }
    dlg.innerHTML = '<div class="cast-card"><button type="button" class="cast-x" data-x aria-label="Close">×</button><div class="cast-art">' + (opt.beam ? sprite(sp, 150, Object.assign({ alt: 'Beam, ' + (who.role || '') }, opt)) : portrait(sp, 170, who.name + ', ' + (who.role || ''))) + '</div><div class="cast-txt"><span class="cast-kick">' + esc(sub) + '</span><h2 id="cast-title">' + esc(who.name) + '</h2>' + body + '<div class="cast-links">' + links + '</div></div></div>';
    dlg.hidden = false; last = document.activeElement; var x = dlg.querySelector('[data-x]'); if (x) x.focus({ preventScroll: true });
  }
  var v3 = null;
  function close() { if (v3) { v3.destroy(); v3 = null; } if (dlg) dlg.hidden = true; if (last && last.focus) last.focus({ preventScroll: true }); }
  window.LLL_CAST_OPEN = function (kind, ref) { ready(function () { card(kind, ref); }); };
  /* ---------- per-room chip ---------- */
  function chip() {
    if (document.querySelector('.cast-chip') || /masters\.html$/.test(file)) return;
    ready(function () {
      var C = window.LLL_CAST, r = lookup(file) || lookup('index.html'); if (!r) return; css();
      var wn = r.w, qw = +(new URLSearchParams(location.search).get('wing')) || 0; if (/^wing-experiences\.html$/.test(file) && qw >= 1 && qw <= 21) wn = qw;
      var W = wn ? C.wings[wn - 1] : null;
      function mk(kind, who, cls, label, role) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'cast-chip ' + cls; b.setAttribute('aria-label', 'Meet ' + who.name + ', ' + label + ' of ' + (kind === 'wing' ? who.wing : r.t));
        b.innerHTML = sprite(who, 44, { alt: '' }) + '<span class="cast-chip-t"><b>' + esc(who.name) + '</b><small>' + esc(role) + '</small></span>';
        b.addEventListener('click', function () { hideHi(); if (kind === 'wing') talk('wing', who.n); else talk('room', r); }); document.body.appendChild(b); return b;
      }
      var rc = mk('room', r, 'cast-chip-room', 'Room Curator', 'Room Curator');
      if (W) mk('wing', W, 'cast-chip-wing', 'Wing Director', 'Wing Director · ' + W.wing);
      greet(r, W, rc);
    });
  }
  /* the Room Curator speaks first, once per room per visit, so the masters are in use rather than hidden behind a button */
  var hi;
  function hideHi() { if (hi) { hi.remove(); hi = null; } }
  function greet(r, W, anchor) {
    var k = 'lll_cast_hi_wing_' + (W && W.n != null ? W.n : file), seen = false; /* T12: greet once per wing per visit, not on every page */ try { seen = sessionStorage.getItem(k) === '1'; } catch (e) {}
    if (seen || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && false)) return;
    /* T33-P2 council: no automatic greeting on phones; the curator chip and the wing hook panel already introduce the room */
    if (window.matchMedia && window.matchMedia('(max-width: 600px)').matches) return;
    if (document.querySelector('.night-hero')) return;   /* T37: nothing floats over the Atrium's headline and buttons */
    setTimeout(function () {
      if (document.querySelector('.cast-modal:not([hidden])')) return;
      try { sessionStorage.setItem(k, '1'); } catch (e) {}
      hi = document.createElement('div'); hi.className = 'cast-hi'; hi.setAttribute('role', 'status');
      hi.innerHTML = '<button type="button" class="cast-hi-x" aria-label="Dismiss greeting">×</button><p><b>' + esc(r.name) + '</b> · Room Curator<br>Welcome to ' + esc(r.t) + '.</p><div class="cast-hi-a"><button type="button" data-more>Meet me</button>' + (W ? '<button type="button" data-w>Ask the Wing Director</button>' : '') + '<button type="button" data-b>Ask Beam</button></div>';
      hi.addEventListener('click', function (e) { var t = e.target; if (t.closest('.cast-hi-x')) return hideHi(); if (t.closest('[data-more]')) { hideHi(); return talk('room', r); } if (t.closest('[data-w]')) { hideHi(); return talk('wing', W.n); } if (t.closest('[data-b]')) { hideHi(); var f = document.querySelector('.lab-assist-fab'); if (f) f.click(); } });
      document.body.appendChild(hi); setTimeout(hideHi, 8300);
      /* T11: the greeting is a short hello by the guide's portrait; the room's description is one tap away in Meet me. */
      /* T9a: the greeting steps aside as soon as the visitor starts reading. */
      var sy = window.scrollY; window.addEventListener('scroll', function off() { if (Math.abs(window.scrollY - sy) > 120) { hideHi(); window.removeEventListener('scroll', off); } }, { passive: true });
    }, 1800);
  }
  /* ---------- Atrium showcase ---------- */
  function showcase() {
    if (file !== 'index.html' && file !== '') return;
    ready(function () {
      css(); var C = window.LLL_CAST; if (document.getElementById('meet-curators')) return;
      var sec = document.createElement('section'); sec.id = 'meet-curators'; sec.className = 'cast-show'; sec.setAttribute('aria-labelledby', 'meet-curators-h');
      var tiles = '<button type="button" class="cast-tile" data-k="beam"><span class="cast-t-art">' + sprite({ name: 'Beam', coat: '#1f3a5f', trim: '#7fffe0', prop: 'map' }, 84, { beam: 1, alt: '' }) + '</span><b>Beam</b><small>Chief Guide · Grand Atrium</small></button>';
      C.wings.forEach(function (w) { tiles += '<button type="button" class="cast-tile" data-k="wing" data-n="' + w.n + '"><span class="cast-t-art">' + sprite(w, 84, { alt: '' }) + '</span><b>' + esc(w.name) + '</b><small>Wing ' + ('0' + w.n).slice(-2) + ' · ' + esc(w.role) + '</small></button>'; });
      sec.innerHTML = '<div class="cast-wrap"><span class="cast-kick">THE MUSEUM CAST</span><h2 id="meet-curators-h">Meet the Curators</h2><p>Beam welcomes you in the Atrium. Each of all 21 wings has a Wing Director, and every room has its own Room Curator in outfits that match the exhibit. Tap anyone to hear their welcome.</p><div class="cast-grid">' + tiles + '</div><p><a class="cast-all" href="curators.html">Meet all ' + C.rooms.length + ' Room Curators →</a></p></div>';
      sec.addEventListener('click', function (e) { var t = e.target.closest('.cast-tile'); if (!t) return; if (t.dataset.k === 'beam') card('beam'); else card('wing', +t.dataset.n); });
      var anchor = document.querySelector('footer.lll-site-footer') || document.body.lastElementChild; anchor.parentNode.insertBefore(sec, document.querySelector('footer.lll-site-footer'));
    });
  }
  /* ---------- curators.html roster ---------- */
  function roster() {
    var host = document.getElementById('cast-roster'); if (!host) return;
    ready(function () {
      css(); var C = window.LLL_CAST, q = '', wf = +(new URLSearchParams(location.search).get('wing')) || 0;
      host.innerHTML = '<div class="cast-bar"><label for="cast-q">Find a curator</label><input id="cast-q" type="search" placeholder="Try Zoo Ranger, Kenya, Race Engineer, chef…" autocomplete="off"><div class="cast-chips" role="group" aria-label="Filter by wing"></div></div><div class="cast-count" aria-live="polite"></div><div class="cast-grid cast-grid-all"></div>';
      var chips = host.querySelector('.cast-chips'), grid = host.querySelector('.cast-grid-all'), cnt = host.querySelector('.cast-count');
      var opts = [[0, 'All']].concat(C.wings.map(function (w) { return [w.n, 'W' + ('0' + w.n).slice(-2) + ' ' + w.wing]; }));
      chips.innerHTML = opts.map(function (o) { return '<button type="button" data-w="' + o[0] + '"' + (o[0] === wf ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(o[1]) + '</button>'; }).join('');
      function draw() {
        var items = [{ k: 'beam', name: 'Beam', role: 'Chief Guide · Grand Atrium', w: -1, sp: { name: 'Beam', coat: '#1f3a5f', trim: '#7fffe0', prop: 'map' } }];
        C.wings.forEach(function (w) { items.push({ k: 'wing', n: w.n, name: w.name, role: 'Wing Director · ' + w.role, w: w.n, sp: w }); });
        C.rooms.forEach(function (r) { items.push({ k: 'room', r: r, name: r.name, role: r.role + ' · ' + r.t, w: r.w, sp: r }); });
        var ql = q.toLowerCase(); items = items.filter(function (i) { return (!wf || i.w === wf || (i.k === 'beam' && !wf)) && (!ql || (i.name + ' ' + i.role + ' ' + cvText(i.k === 'beam' ? 'beam' : i.k === 'wing' ? 'w' + i.n : cvKey('room', i.r))).toLowerCase().indexOf(ql) >= 0); });
        var flagLine = function (i) { var V = (window.LLL_CURATOR_CV || {})[i.k === 'beam' ? 'beam' : i.k === 'wing' ? 'w' + i.n : cvKey('room', i.r)]; return V ? '<small class="cv-tag"><span aria-hidden="true">' + V.flag + '</span> ' + esc(V.country) + '</small>' : ''; };
        var tile = function (i) { return '<button type="button" class="cast-tile" data-i="' + items.indexOf(i) + '"><span class="cast-t-art">' + sprite(i.sp, 72, { beam: i.k === 'beam', alt: '' }) + '</span><b>' + esc(i.name) + '</b><small>' + esc(i.role) + '</small>' + flagLine(i) + '</button>'; };
        var groups = [[-1, 'Beam, Chief Guide'], [0, 'Grand Atrium']].concat(C.wings.map(function (w) { return [w.n, 'Wing ' + ('0' + w.n).slice(-2) + ' · ' + w.wing]; })), html = '';
        groups.forEach(function (g) {
          var its = items.filter(function (i) { return i.w === g[0]; }); if (!its.length) return;
          var head = its.filter(function (i) { return i.k !== 'room'; }), rooms = its.filter(function (i) { return i.k === 'room'; });
          html += '<section class="cast-group"><h3>' + esc(g[1]) + ' <small>' + rooms.length + ' room curator' + (rooms.length === 1 ? '' : 's') + '</small></h3>';
          head.forEach(function (i) { var L = (window.LLL_CURATOR_LIVES || {})[i.k === 'beam' ? 'beam' : i.n]; html += '<article class="cast-feature">' + tile(i) + (L ? '<div>' + lives(i.k === 'beam' ? 'beam' : i.n, i.k === 'beam' ? 'beam' : 'w' + i.n) + '</div>' : '') + '</article>'; });
          if (rooms.length) html += '<div class="cast-grid">' + rooms.map(tile).join('') + '</div>';
          html += '</section>';
        });
        grid.className = 'cast-all'; grid.innerHTML = html;
        cnt.textContent = items.length + ' curators'; grid.__items = items;
      }
      host.querySelector('#cast-q').addEventListener('input', function (e) { q = e.target.value; draw(); });
      chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; wf = +b.dataset.w; [].forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); }); draw(); });
      grid.addEventListener('click', function (e) { var t = e.target.closest('.cast-tile'); if (!t) return; var i = grid.__items[+t.dataset.i]; if (i.k === 'beam') card('beam'); else if (i.k === 'wing') card('wing', i.n); else card('room', i.r); });
      draw();
    });
  }
  function exhibit() {
    var f = location.pathname.split('/').pop() || 'index.html';
    if (f === 'index.html' || document.getElementById('lx-css')) return;  /* T24: Wing 05 freeze lifted */
    var l = document.createElement('link'); l.id = 'lx-css'; l.rel = 'stylesheet'; l.href = 'lll-exhibit.css'; document.head.appendChild(l);
    var s = document.createElement('script'); s.src = 'lll-exhibit.js'; s.defer = true; document.head.appendChild(s);
  }
  function go() { chip(); showcase(); roster(); exhibit(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
