/* T8co shared isometric sprite library: LLL_SPR.svg(key, label) returns an inline <svg> (a shaded plinth plus a layered object). No image files. Keys: inventions, trophies, Nobel medals, mythology emblems, Makers emblems. */
(function () {
  'use strict'; var n = 0;
  var GOLD = ['#fff6c2', '#e5bf4a', '#8a6410'], SIL = ['#ffffff', '#c3ccd8', '#6a7788'], BRZ = ['#f0b27a', '#b87333', '#5a3414'], WOOD = ['#c89a64', '#8a5a2e', '#4a2c14'], STEEL = ['#dfe6ee', '#8d9aab', '#445064'], GLS = ['#f4fbff', '#bfe3f2', '#6aa8c4'];
  function G(id, c, h) { return '<linearGradient id="' + id + '" x1="' + (h ? 0 : 0) + '" y1="0" x2="' + (h ? 1 : 0) + '" y2="' + (h ? 0 : 1) + '"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>'; }
  function plinth(tone) { var t = tone || '#2a3a66'; return '<defs><linearGradient id="plT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient><radialGradient id="plG" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".35"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs><ellipse cx="80" cy="118" rx="62" ry="10" fill="rgba(0,0,0,.4)"/><path d="M92 112 L158 124 L128 134 L72 122Z" fill="rgba(0,0,0,.22)"/><path d="M30 100 L80 112 L80 126 L30 114Z" fill="#1d2a52"/><path d="M130 100 L80 112 L80 126 L130 114Z" fill="#0a1226"/><path d="M30 100 L80 112 L80 114 L30 102Z" fill="rgba(255,255,255,.14)"/><path d="M80 88 L130 100 L80 112 L30 100Z" fill="' + t + '" stroke="#7a96d8" stroke-width="1"/><path d="M80 88 L130 100 L80 112 L30 100Z" fill="url(#plT)"/><path d="M80 91 L118 100 L80 109 L42 100Z" fill="none" stroke="rgba(255,255,255,.22)"/><path d="M80 88 L130 100" stroke="rgba(255,255,255,.35)" stroke-width="1"/><ellipse cx="80" cy="84" rx="44" ry="26" fill="url(#plG)"/>'; }
  var D = {};
  function metal(c, k) { return 'url(#' + k + ')'; }
  // ---------- inventions
  D.wheel = function (k) { var s = '<circle cx="80" cy="62" r="30" fill="#6b4220"/><circle cx="80" cy="62" r="25" fill="url(#' + k + 'w)"/>'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += '<line x1="80" y1="62" x2="' + (80 + 25 * Math.cos(a)).toFixed(1) + '" y2="' + (62 + 25 * Math.sin(a)).toFixed(1) + '" stroke="#5a3414" stroke-width="3"/>'; } return '<defs>' + G(k + 'w', WOOD) + '</defs>' + s + '<circle cx="80" cy="62" r="7" fill="#3a2410"/><circle cx="80" cy="62" r="3" fill="#c89a64"/>'; };
  D.paper = function (k) { return '<defs>' + G(k, ['#fffdf2', '#efe6c8', '#c4b78a']) + '</defs><path d="M46 78 L84 90 L116 78 L80 66Z" fill="#cfc19a"/><path d="M46 74 L84 86 L116 74 L80 62Z" fill="url(#' + k + ')" stroke="#a89a6a"/><path d="M46 70 L84 82 L116 70 L80 58Z" fill="url(#' + k + ')" stroke="#a89a6a"/><path d="M60 68 q14 -6 28 4 M64 72 q12 -4 24 4" stroke="#2c2c2c" stroke-width="1.4" fill="none"/><rect x="100" y="38" width="5" height="34" rx="2" transform="rotate(25 102 55)" fill="#6b4220"/><path d="M96 70 l8 8 l-3 3z" fill="#222"/>'; };
  D.compass = function (k) { return '<defs>' + G(k, BRZ) + G(k + 'f', ['#fff', '#f0e8d0', '#cbbd98']) + '</defs><ellipse cx="80" cy="66" rx="34" ry="30" fill="url(#' + k + ')" stroke="#4a2c14" stroke-width="2"/><ellipse cx="80" cy="64" rx="28" ry="24" fill="url(#' + k + 'f)"/><path d="M80 44 L86 64 L80 84 L74 64Z" fill="#f4f4f4" stroke="#333"/><path d="M80 44 L86 64 L74 64Z" fill="#d83c3c"/><circle cx="80" cy="64" r="3" fill="#333"/><text x="80" y="42" text-anchor="middle" font-size="8" font-weight="700" fill="#5a3414">N</text>'; };
  D.clock = function (k) { return '<defs>' + G(k, STEEL) + '</defs><rect x="58" y="34" width="44" height="56" rx="4" fill="#8a5a2e" stroke="#4a2c14"/><path d="M54 34 L80 18 L106 34Z" fill="#5a3414"/><circle cx="80" cy="56" r="18" fill="#fff6dd" stroke="#4a2c14" stroke-width="2"/><path d="M80 56 L80 44 M80 56 L90 60" stroke="#222" stroke-width="2.4" stroke-linecap="round"/><circle cx="80" cy="56" r="2" fill="#222"/><rect x="66" y="78" width="6" height="12" fill="url(#' + k + ')"/><rect x="88" y="74" width="6" height="16" fill="url(#' + k + ')"/>'; };
  D.press = function (k) { return '<defs>' + G(k, WOOD) + G(k + 's', STEEL) + '</defs><rect x="52" y="36" width="8" height="56" fill="url(#' + k + ')"/><rect x="100" y="36" width="8" height="56" fill="url(#' + k + ')"/><rect x="48" y="34" width="64" height="9" fill="url(#' + k + ')"/><rect x="77" y="40" width="6" height="30" fill="url(#' + k + 's)"/><rect x="62" y="68" width="36" height="6" fill="#4a2c14"/><path d="M60 82 L100 82 L108 90 L52 90Z" fill="#e8dfc2" stroke="#8a7a4a"/><rect x="62" y="74" width="36" height="6" fill="#222"/><line x1="64" y1="42" x2="96" y2="42" stroke="#c89a64" stroke-width="3" stroke-linecap="round"/>'; };
  D.telescope = function (k) { return '<defs>' + G(k, BRZ) + '</defs><g transform="rotate(-28 80 64)"><rect x="40" y="56" width="80" height="16" rx="3" fill="url(#' + k + ')" stroke="#4a2c14"/><rect x="104" y="53" width="18" height="22" rx="3" fill="#8a5a2e" stroke="#4a2c14"/><ellipse cx="122" cy="64" rx="3" ry="9" fill="#9fd4ee"/><rect x="38" y="59" width="8" height="10" fill="#3a2410"/></g><path d="M80 74 L62 96 M80 74 L98 96 M80 74 L80 98" stroke="#4a2c14" stroke-width="3" stroke-linecap="round"/>'; };
  D.steam = function (k) { return '<defs>' + G(k, STEEL) + G(k + 'b', BRZ) + '</defs><rect x="44" y="58" width="56" height="26" rx="12" fill="url(#' + k + 'b)" stroke="#4a2c14"/><rect x="52" y="38" width="10" height="22" fill="#444"/><circle cx="57" cy="32" r="6" fill="rgba(255,255,255,.7)"/><circle cx="64" cy="24" r="5" fill="rgba(255,255,255,.5)"/><circle cx="112" cy="68" r="20" fill="none" stroke="url(#' + k + ')" stroke-width="6"/><circle cx="112" cy="68" r="4" fill="#333"/><line x1="112" y1="48" x2="112" y2="88" stroke="#8d9aab" stroke-width="2"/><line x1="92" y1="68" x2="132" y2="68" stroke="#8d9aab" stroke-width="2"/><rect x="86" y="62" width="22" height="5" fill="#8d9aab"/>'; };
  D.gin = function (k) { return '<defs>' + G(k, WOOD) + '</defs><path d="M44 72 L84 84 L118 72 L118 52 L80 40 L44 52Z" fill="url(#' + k + ')" stroke="#4a2c14"/><path d="M44 52 L80 64 L118 52 L80 40Z" fill="#c89a64"/><circle cx="68" cy="52" r="8" fill="#e8e0d0"/><circle cx="82" cy="48" r="7" fill="#fff"/><circle cx="94" cy="54" r="6" fill="#f4f0e6"/><line x1="118" y1="66" x2="136" y2="52" stroke="#333" stroke-width="3"/><circle cx="138" cy="50" r="4" fill="#333"/>'; };
  D.telegraph = function (k) { return '<defs>' + G(k, WOOD) + G(k + 'b', BRZ) + '</defs><path d="M44 80 L84 92 L118 80 L80 68Z" fill="url(#' + k + ')" stroke="#4a2c14"/><rect x="58" y="62" width="40" height="7" rx="3" fill="url(#' + k + 'b)" stroke="#4a2c14" transform="rotate(-8 78 66)"/><circle cx="62" cy="58" r="5" fill="#222"/><circle cx="104" cy="70" r="3" fill="#c9a24a"/><path d="M104 70 q20 -20 34 -40" stroke="#222" fill="none" stroke-width="1.6"/><path d="M50 74 q-12 -4 -20 -16" stroke="#222" fill="none" stroke-width="1.6"/>'; };
  D.phone = function (k) { return '<defs>' + G(k, WOOD) + G(k + 'b', BRZ) + '</defs><rect x="56" y="34" width="46" height="54" rx="5" fill="url(#' + k + ')" stroke="#4a2c14"/><circle cx="79" cy="52" r="10" fill="url(#' + k + 'b)" stroke="#4a2c14"/><circle cx="79" cy="52" r="4" fill="#222"/><rect x="66" y="68" width="26" height="10" rx="2" fill="#222"/><path d="M52 50 q-14 0 -14 14 q0 14 14 14" stroke="#222" fill="none" stroke-width="3"/><rect x="40" y="44" width="8" height="12" rx="3" fill="#3a2410"/>'; };
  D.phonograph = function (k) { return '<defs>' + G(k, BRZ) + G(k + 'w', WOOD) + '</defs><rect x="50" y="76" width="60" height="12" rx="3" fill="url(#' + k + 'w)" stroke="#4a2c14"/><rect x="64" y="64" width="34" height="14" rx="6" fill="#c9c0aa" stroke="#4a2c14"/><path d="M98 66 L142 40 Q150 64 142 90 L98 74Z" fill="url(#' + k + ')" stroke="#4a2c14"/><ellipse cx="142" cy="65" rx="6" ry="25" fill="#5a3414"/><line x1="56" y1="70" x2="56" y2="56" stroke="#333" stroke-width="3"/><circle cx="56" cy="54" r="4" fill="#333"/>'; };
  D.bulb = function (k) { return '<defs><radialGradient id="' + k + '"><stop offset="0" stop-color="#fff9c4"/><stop offset=".6" stop-color="#ffe066" stop-opacity=".75"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>' + G(k + 'g', GLS) + G(k + 's', STEEL) + '</defs><circle cx="80" cy="52" r="40" fill="url(#' + k + ')"/><path d="M80 24 C58 24 52 52 66 64 L68 76 L92 76 L94 64 C108 52 102 24 80 24Z" fill="url(#' + k + 'g)" fill-opacity=".7" stroke="#6aa8c4" stroke-width="1.5"/><path d="M72 76 L72 54 q4 -8 8 0 q4 -8 8 0 L88 76" stroke="#ff9a1f" stroke-width="2.4" fill="none"/><rect x="68" y="76" width="24" height="14" rx="2" fill="url(#' + k + 's)" stroke="#445064"/><path d="M68 80 h24 M68 84 h24" stroke="#445064"/>'; };
  D.car = function (k) { return '<defs>' + G(k, ['#2d3a52', '#1c2638', '#0c121e']) + '</defs><path d="M44 80 L50 56 L98 56 L110 80Z" fill="url(#' + k + ')" stroke="#05080e"/><rect x="52" y="44" width="42" height="14" rx="3" fill="#5a3414"/><rect x="66" y="58" width="22" height="12" fill="#8a5a2e"/><circle cx="56" cy="86" r="12" fill="#222" stroke="#c89a64" stroke-width="3"/><circle cx="104" cy="86" r="12" fill="#222" stroke="#c89a64" stroke-width="3"/><circle cx="124" cy="82" r="8" fill="#222" stroke="#c89a64" stroke-width="2"/><line x1="110" y1="80" x2="124" y2="80" stroke="#333" stroke-width="3"/>'; };
  D.motor = function (k) { return '<defs>' + G(k, STEEL) + G(k + 'c', BRZ) + '</defs><rect x="44" y="52" width="72" height="34" rx="14" fill="url(#' + k + ')" stroke="#445064"/><rect x="116" y="64" width="22" height="9" fill="#444"/><path d="M58 52 v34 M72 52 v34 M86 52 v34 M100 52 v34" stroke="url(#' + k + 'c)" stroke-width="4"/><path d="M80 52 L74 40 L88 40Z" fill="#c9a24a"/><path d="M60 40 q20 -18 40 0" stroke="#ffd24a" fill="none" stroke-width="2" stroke-dasharray="3 3"/>'; };
  D.camera = function (k) { return '<defs>' + G(k, ['#444', '#222', '#0a0a0a']) + '</defs><rect x="48" y="44" width="64" height="44" rx="5" fill="url(#' + k + ')" stroke="#000"/><rect x="48" y="44" width="64" height="12" fill="#6b4220"/><circle cx="80" cy="68" r="15" fill="#111" stroke="#c0c8d0" stroke-width="3"/><circle cx="80" cy="68" r="8" fill="#2a6a9a"/><circle cx="76" cy="64" r="3" fill="#fff" opacity=".7"/><rect x="100" y="38" width="8" height="8" fill="#c0c8d0"/>'; };
  D.radio = function (k) { return '<defs>' + G(k, WOOD) + '</defs><rect x="44" y="52" width="60" height="38" rx="4" fill="url(#' + k + ')" stroke="#4a2c14"/><circle cx="62" cy="71" r="10" fill="#f0e8d0" stroke="#4a2c14"/><circle cx="62" cy="71" r="3" fill="#333"/><rect x="78" y="62" width="20" height="18" fill="#222"/><path d="M104 56 L136 18 M136 18 L130 28 M136 18 L142 26" stroke="#c0c8d0" stroke-width="2.4" fill="none"/><path d="M122 40 q8 -4 12 4 M128 32 q12 -4 16 8" stroke="#6bd6ff" stroke-width="2" fill="none"/>'; };
  D.plane = function (k) { return '<defs>' + G(k, ['#f4ecd0', '#d8c88e', '#9a8850']) + '</defs><path d="M34 52 L120 44 L134 54 L48 62Z" fill="url(#' + k + ')" stroke="#6b5a2a"/><path d="M34 78 L120 70 L134 80 L48 88Z" fill="url(#' + k + ')" stroke="#6b5a2a"/><path d="M62 58 L62 84 M104 52 L104 76 M82 56 L82 80" stroke="#4a3a1a" stroke-width="2"/><path d="M118 62 L146 66" stroke="#5a3414" stroke-width="4"/><ellipse cx="148" cy="66" rx="2" ry="14" fill="#8a5a2e"/><path d="M44 66 L22 56 L22 76Z" fill="#d8c88e" stroke="#6b5a2a"/>'; };
  D.tv = function (k) { return '<defs>' + G(k, WOOD) + '<radialGradient id="' + k + 's"><stop offset="0" stop-color="#9fe8ff"/><stop offset="1" stop-color="#1c5a78"/></radialGradient></defs><rect x="46" y="42" width="68" height="48" rx="6" fill="url(#' + k + ')" stroke="#4a2c14"/><rect x="52" y="48" width="42" height="36" rx="8" fill="url(#' + k + 's)" stroke="#111" stroke-width="2"/><circle cx="104" cy="56" r="3" fill="#222"/><circle cx="104" cy="68" r="3" fill="#222"/><path d="M70 42 L58 20 M90 42 L104 20" stroke="#c0c8d0" stroke-width="2"/>'; };
  D.transistor = function (k) { return '<defs>' + G(k, STEEL) + '</defs><path d="M60 58 a20 20 0 0 1 40 0 L100 72 L60 72Z" fill="url(#' + k + ')" stroke="#445064"/><ellipse cx="80" cy="72" rx="22" ry="5" fill="#8d9aab" stroke="#445064"/><path d="M68 76 L68 98 M80 78 L80 100 M92 76 L92 98" stroke="#d4af37" stroke-width="3" stroke-linecap="round"/><path d="M68 50 q12 -8 24 0" stroke="rgba(255,255,255,.7)" fill="none" stroke-width="3"/>'; };
  D.chip = function (k) { var p = ''; for (var i = 0; i < 6; i++) p += '<rect x="' + (52 + i * 11) + '" y="84" width="4" height="10" fill="#c0c8d0"/><rect x="' + (52 + i * 11) + '" y="40" width="4" height="10" fill="#c0c8d0"/>'; return '<defs>' + G(k, ['#444a58', '#252a36', '#0c0f16']) + '</defs>' + p + '<rect x="48" y="48" width="68" height="38" rx="3" fill="url(#' + k + ')" stroke="#000"/><rect x="58" y="56" width="48" height="22" fill="#2a6aa8" opacity=".35"/><path d="M62 60 h14 v6 h-8 M82 60 h22 M62 72 h30 M96 66 v10" stroke="#9fe8ff" stroke-width="1.4" fill="none"/><circle cx="54" cy="54" r="2" fill="#c0c8d0"/>'; };
  D.laser = function (k) { return '<defs>' + G(k, STEEL) + '<linearGradient id="' + k + 'b" x1="0" x2="1"><stop offset="0" stop-color="#ff4fa0"/><stop offset="1" stop-color="#ff4fa0" stop-opacity="0"/></linearGradient></defs><rect x="34" y="52" width="60" height="22" rx="9" fill="url(#' + k + ')" stroke="#445064"/><rect x="26" y="56" width="12" height="14" fill="#445064"/><rect x="40" y="46" width="14" height="6" fill="#d4af37"/><circle cx="94" cy="63" r="5" fill="#ff4fa0"/><rect x="94" y="60" width="60" height="6" fill="url(#' + k + 'b)"/><circle cx="148" cy="63" r="10" fill="#ff4fa0" opacity=".25"/>'; };
  D.web = function (k) { return '<defs><radialGradient id="' + k + '"><stop offset="0" stop-color="#8fd8ff"/><stop offset="1" stop-color="#1d4f8a"/></radialGradient></defs><circle cx="80" cy="60" r="32" fill="url(#' + k + ')" stroke="#0b2a50" stroke-width="2"/><path d="M48 60 h64 M80 28 v64" stroke="rgba(255,255,255,.4)" fill="none"/><ellipse cx="80" cy="60" rx="14" ry="32" fill="none" stroke="rgba(255,255,255,.4)"/><path d="M60 46 L96 42 L104 70 L70 78Z" fill="none" stroke="#ffe066" stroke-width="1.6"/><circle cx="60" cy="46" r="4" fill="#ff4fa0"/><circle cx="96" cy="42" r="4" fill="#45e8d6"/><circle cx="104" cy="70" r="4" fill="#ff4fa0"/><circle cx="70" cy="78" r="4" fill="#45e8d6"/>'; };
  D.cell = function (k) { return '<defs>' + G(k, ['#444a58', '#252a36', '#0c0f16']) + '</defs><rect x="62" y="30" width="30" height="62" rx="5" fill="url(#' + k + ')" stroke="#000" transform="rotate(-8 77 61)"/><rect x="66" y="38" width="22" height="14" fill="#9fe8a8" transform="rotate(-8 77 45)"/><g transform="rotate(-8 77 70)" fill="#8d9aab"><rect x="67" y="58" width="6" height="5"/><rect x="76" y="58" width="6" height="5"/><rect x="85" y="58" width="6" height="5" transform="translate(-3 0)"/><rect x="67" y="67" width="6" height="5"/><rect x="76" y="67" width="6" height="5"/><rect x="67" y="76" width="6" height="5"/><rect x="76" y="76" width="6" height="5"/></g><path d="M80 30 L84 14" stroke="#c0c8d0" stroke-width="3"/>'; };
  D.petri = function (k) { return '<defs>' + G(k, GLS) + '</defs><ellipse cx="80" cy="74" rx="40" ry="14" fill="rgba(255,255,255,.25)" stroke="#6aa8c4"/><ellipse cx="80" cy="68" rx="40" ry="14" fill="url(#' + k + ')" fill-opacity=".6" stroke="#6aa8c4" stroke-width="1.5"/><ellipse cx="80" cy="68" rx="30" ry="9" fill="#e8d28a" opacity=".8"/><ellipse cx="66" cy="66" rx="8" ry="3" fill="#7fc47a"/><ellipse cx="94" cy="70" rx="5" ry="2" fill="#7fc47a"/><circle cx="76" cy="68" r="6" fill="none" stroke="#fff" opacity=".6"/>'; };
  // ---------- trophies
  D.oscar = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><ellipse cx="80" cy="90" rx="22" ry="7" fill="url(#' + k + ')"/><rect x="70" y="78" width="20" height="14" fill="url(#' + k + ')"/><rect x="75" y="40" width="10" height="38" rx="3" fill="url(#' + k + ')"/><circle cx="80" cy="30" r="8" fill="url(#' + k + ')"/><rect x="62" y="48" width="36" height="5" rx="2" fill="url(#' + k + ')"/><rect x="78" y="22" width="4" height="66" fill="#fff" opacity=".25"/><rect x="73" y="52" width="14" height="22" fill="none" stroke="#8a6410" stroke-width="1"/>'; };
  D.grammy = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><ellipse cx="80" cy="86" rx="32" ry="9" fill="url(#' + k + ')" stroke="#8a6410"/><ellipse cx="80" cy="82" rx="20" ry="5" fill="#8a6410"/><rect x="77" y="54" width="6" height="28" fill="url(#' + k + ')"/><path d="M84 54 L128 22 Q142 50 128 78 L84 62Z" fill="url(#' + k + ')" stroke="#8a6410"/><ellipse cx="128" cy="50" rx="7" ry="28" fill="#8a6410"/><path d="M76 50 L62 38" stroke="#8a6410" stroke-width="3"/>'; };
  D.palme = function (k) { var s = '<defs>' + G(k, GOLD, 1) + '</defs><rect x="76" y="62" width="8" height="30" fill="url(#' + k + ')"/><rect x="62" y="88" width="36" height="6" rx="2" fill="#6a4a10"/>'; for (var i = -3; i <= 3; i++) { var a = (-90 + i * 24) * Math.PI / 180; s += '<path d="M80 62 Q' + (80 + 22 * Math.cos(a)).toFixed(1) + ' ' + (62 + 30 * Math.sin(a)).toFixed(1) + ' ' + (80 + 44 * Math.cos(a)).toFixed(1) + ' ' + (62 + 52 * Math.sin(a)).toFixed(1) + '" stroke="url(#' + k + ')" stroke-width="7" stroke-linecap="round" fill="none"/>'; } return s; };
  D.globe = function (k) { return '<defs><radialGradient id="' + k + '" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#e5bf4a"/><stop offset="1" stop-color="#8a6410"/></radialGradient></defs><rect x="68" y="80" width="24" height="10" fill="#8a6410"/><ellipse cx="80" cy="92" rx="26" ry="6" fill="#4a3408"/><circle cx="80" cy="56" r="26" fill="url(#' + k + ')" stroke="#8a6410"/><ellipse cx="80" cy="56" rx="26" ry="9" fill="none" stroke="#8a6410"/><path d="M80 30 v52 M62 40 q18 10 36 0 M62 72 q18 -10 36 0" stroke="#8a6410" fill="none"/><rect x="48" y="50" width="64" height="12" fill="#111" opacity=".85" transform="rotate(-10 80 56)"/>'; };
  D.bafta = function (k) { return '<defs>' + G(k, BRZ, 1) + '</defs><rect x="62" y="86" width="36" height="6" rx="2" fill="#4a2c14"/><path d="M60 40 Q80 24 100 40 Q104 64 80 86 Q56 64 60 40Z" fill="url(#' + k + ')" stroke="#5a3414" stroke-width="1.5"/><path d="M66 48 q8 -6 14 0 M80 48 q8 -6 14 0" stroke="#3a2410" stroke-width="2" fill="none"/><ellipse cx="72" cy="52" rx="5" ry="3" fill="#2a1808"/><ellipse cx="88" cy="52" rx="5" ry="3" fill="#2a1808"/><path d="M72 70 q8 8 16 0" stroke="#3a2410" stroke-width="2.4" fill="none"/>'; };
  D.tony = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><rect x="68" y="80" width="24" height="10" fill="#6a4a10"/><circle cx="80" cy="54" r="30" fill="url(#' + k + ')" stroke="#8a6410" stroke-width="2"/><circle cx="80" cy="54" r="24" fill="none" stroke="#8a6410"/><path d="M62 46 q8 -4 14 0 v10 q-8 6 -14 0z M84 46 q8 -4 14 0 v10 q-8 6 -14 0z" fill="#3a2a08"/><path d="M66 60 q4 5 8 0 M88 62 q4 -5 8 0" stroke="#fff6c2" stroke-width="2" fill="none"/>'; };
  D.emmy = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><rect x="68" y="84" width="24" height="8" fill="#6a4a10"/><rect x="74" y="50" width="12" height="36" rx="4" fill="url(#' + k + ')"/><circle cx="80" cy="44" r="7" fill="url(#' + k + ')"/><path d="M74 56 L52 34 Q60 66 76 80Z M86 56 L108 34 Q100 66 84 80Z" fill="url(#' + k + ')" stroke="#8a6410"/><ellipse cx="80" cy="30" rx="18" ry="7" fill="none" stroke="#fff6c2" stroke-width="2"/><ellipse cx="80" cy="30" rx="7" ry="18" fill="none" stroke="#fff6c2" stroke-width="2"/><circle cx="80" cy="30" r="3" fill="#fff6c2"/>'; };
  D.booker = function (k) { return '<defs>' + G(k, ['#7a2a3a', '#4a1424', '#240a12']) + G(k + 'g', GOLD, 1) + '</defs><path d="M46 80 L82 92 L118 80 L118 62 L82 74 L46 62Z" fill="url(#' + k + ')" stroke="#10040a"/><path d="M46 62 L82 74 L118 62 L82 50Z" fill="#f4ecd8" stroke="#a89a6a"/><path d="M82 50 L82 74" stroke="#a89a6a"/><path d="M50 66 L80 76" stroke="url(#' + k + 'g)" stroke-width="3"/><rect x="96" y="40" width="6" height="30" fill="url(#' + k + 'g)" transform="rotate(14 99 55)"/><path d="M54 70 L80 78 M54 74 L80 82" stroke="#d4af37" stroke-width="1"/>'; };
  D.pritzker = function (k) { return '<defs>' + G(k, BRZ, 1) + '</defs><circle cx="80" cy="56" r="32" fill="url(#' + k + ')" stroke="#5a3414" stroke-width="2"/><circle cx="80" cy="56" r="26" fill="none" stroke="#5a3414"/><path d="M62 74 V50 L80 36 L98 50 V74Z" fill="#5a3414" opacity=".85"/><path d="M68 74 V54 M74 74 V50 M80 74 V46 M86 74 V50 M92 74 V54" stroke="#f0b27a" stroke-width="2"/><rect x="66" y="88" width="28" height="5" fill="#4a2c14"/>'; };
  // ---------- Nobel medals (gold disc with a field motif)
  function medal(k, motif) { return '<defs><radialGradient id="' + k + '" cx=".35" cy=".3"><stop offset="0" stop-color="#fff6c2"/><stop offset=".55" stop-color="#e5bf4a"/><stop offset="1" stop-color="#8a6410"/></radialGradient></defs><rect x="76" y="82" width="8" height="12" fill="#6a4a10"/><ellipse cx="80" cy="94" rx="20" ry="5" fill="#4a3408"/><circle cx="80" cy="54" r="34" fill="#8a6410"/><circle cx="80" cy="54" r="32" fill="url(#' + k + ')"/><circle cx="80" cy="54" r="26" fill="none" stroke="#8a6410" stroke-width="1.4"/><g stroke="#4a3408" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + motif + '</g><path d="M58 38 q20 -14 40 -2" stroke="rgba(255,255,255,.55)" stroke-width="3" fill="none"/>'; }
  D.nphysics = function (k) { return medal(k, '<ellipse cx="80" cy="54" rx="20" ry="8"/><ellipse cx="80" cy="54" rx="20" ry="8" transform="rotate(60 80 54)"/><ellipse cx="80" cy="54" rx="20" ry="8" transform="rotate(-60 80 54)"/><circle cx="80" cy="54" r="3" fill="#4a3408"/>'); };
  D.nchemistry = function (k) { return medal(k, '<path d="M74 36 h12 M76 36 v12 L66 70 q-2 5 4 5 h20 q6 0 4 -5 L84 48 V36"/><path d="M70 64 h20" />'); };
  D.nmedicine = function (k) { return medal(k, '<path d="M80 34 v40"/><path d="M80 40 q-14 4 -14 12 q0 8 14 10 q14 2 14 10"/><path d="M80 40 q14 4 14 12 q0 8 -14 10 q-14 2 -14 10"/><circle cx="80" cy="34" r="3" fill="#4a3408"/>'); };
  D.nliterature = function (k) { return medal(k, '<path d="M60 46 q10 -6 20 2 q10 -8 20 -2 v24 q-10 -6 -20 2 q-10 -8 -20 -2z"/><path d="M80 48 v24"/><path d="M92 30 L76 54"/>'); };
  D.npeace = function (k) { return medal(k, '<path d="M60 58 q10 -22 28 -14 q8 -10 14 -4 q-6 2 -6 8 q4 12 -14 20 q-12 4 -22 -10z" fill="#4a3408" fill-opacity=".25"/><path d="M62 70 q10 -2 18 -10"/><circle cx="92" cy="46" r="1.5" fill="#4a3408"/><path d="M96 40 q8 -2 10 -8"/>'); };
  D.neconomics = function (k) { return medal(k, '<path d="M58 72 H102 M58 72 V38"/><path d="M62 66 L74 54 L84 60 L100 40"/><path d="M92 40 H100 V48"/><circle cx="66" cy="44" r="4"/>'); };
  // ---------- mythology emblems
  D.greek = function (k) { return '<defs>' + G(k, ['#ffffff', '#e8e4d8', '#a8a290']) + '</defs><path d="M44 52 L80 30 L116 52Z" fill="url(#' + k + ')" stroke="#8a8470"/><rect x="46" y="52" width="68" height="6" fill="url(#' + k + ')"/><g fill="url(#' + k + ')" stroke="#8a8470"><rect x="52" y="58" width="8" height="28"/><rect x="68" y="58" width="8" height="28"/><rect x="84" y="58" width="8" height="28"/><rect x="100" y="58" width="8" height="28"/></g><rect x="46" y="86" width="68" height="6" fill="url(#' + k + ')" stroke="#8a8470"/><path d="M70 44 q10 -8 20 0" stroke="#6ec1ff" stroke-width="2" fill="none"/>'; };
  D.roman = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><rect x="78" y="40" width="4" height="52" fill="#6a4a10"/><path d="M80 24 L64 36 L72 38 L60 48 L80 42 L100 48 L88 38 L96 36Z" fill="url(#' + k + ')" stroke="#8a6410"/><rect x="64" y="56" width="32" height="20" fill="#a82a2a" stroke="#4a1010"/><text x="80" y="70" text-anchor="middle" font-size="9" font-weight="700" fill="#f2d675">SPQR</text>'; };
  D.norse = function (k) { return '<defs>' + G(k, STEEL) + G(k + 'w', WOOD) + '</defs><path d="M54 90 L64 66 L96 66 L108 90Z" fill="#6a7788" stroke="#2c3644"/><rect x="77" y="44" width="6" height="42" fill="url(#' + k + 'w)" transform="rotate(-10 80 66)"/><rect x="58" y="30" width="44" height="22" rx="3" fill="url(#' + k + ')" stroke="#2c3644" transform="rotate(-10 80 40)"/><path d="M68 36 l6 8 m0 -8 l-6 8 M86 36 v10" stroke="#2c3644" stroke-width="2"/><path d="M112 40 l10 -16 M118 46 l12 -10" stroke="#9fb8d8" stroke-width="3"/>'; };
  D.egyptian = function (k) { return '<defs>' + G(k, ['#f6df9a', '#d8b45c', '#8a6a24']) + '</defs><path d="M36 92 L80 38 L124 92Z" fill="url(#' + k + ')" stroke="#6a4a10"/><path d="M80 38 L124 92 L100 92Z" fill="rgba(0,0,0,.2)"/><path d="M64 62 q16 -14 32 0 q-16 10 -32 0z" fill="#fff" stroke="#1a3a6a" stroke-width="2"/><circle cx="80" cy="62" r="4.5" fill="#1a3a6a"/><path d="M80 66 v10 q-6 6 -2 10" stroke="#1a3a6a" stroke-width="2" fill="none"/>'; };
  D.hindu = function (k) { var s = '<defs>' + G(k, ['#ffd6e8', '#f27aa8', '#b02a68']) + '</defs>'; for (var i = -2; i <= 2; i++) s += '<path d="M80 86 Q' + (80 + i * 20) + ' 54 ' + (80 + i * 26) + ' ' + (60 - Math.abs(i) * 4) + ' Q' + (80 + i * 10) + ' 66 80 86Z" fill="url(#' + k + ')" stroke="#8a1a4a"/>'; return s + '<ellipse cx="80" cy="88" rx="36" ry="7" fill="#2f8a5a" opacity=".85"/><circle cx="80" cy="62" r="5" fill="#ffd24a"/>'; };
  D.chinese = function (k) { return '<defs>' + G(k, ['#ff7a6a', '#d82f2f', '#7a1010']) + '</defs><path d="M30 86 Q50 40 74 70 Q92 90 106 52 Q114 36 132 40 Q124 52 118 64 Q104 96 80 82 Q60 66 48 96Z" fill="url(#' + k + ')" stroke="#4a0a0a" stroke-width="1.6"/><path d="M132 40 l10 -6 l-2 10z M132 40 l8 6" fill="#ffd24a" stroke="#8a6410"/><circle cx="130" cy="43" r="2" fill="#ffd24a"/><path d="M84 70 l4 -8 M96 62 l4 -8 M62 66 l-4 -8" stroke="#ffd24a" stroke-width="2"/>'; };
  D.japanese = function (k) { return '<defs>' + G(k, ['#ff7a6a', '#d82f2f', '#7a1010']) + '</defs><path d="M36 42 Q80 52 124 42 L128 34 Q80 46 32 34Z" fill="#111"/><rect x="44" y="46" width="72" height="7" fill="url(#' + k + ')"/><rect x="52" y="44" width="9" height="48" fill="url(#' + k + ')"/><rect x="99" y="44" width="9" height="48" fill="url(#' + k + ')"/><path d="M80 40 v6" stroke="#111" stroke-width="3"/>'; };
  D.mesopotamian = function (k) { return '<defs>' + G(k, ['#e6c68a', '#c49a56', '#7a5a26']) + '</defs><path d="M40 92 L48 76 L112 76 L120 92Z" fill="url(#' + k + ')" stroke="#5a4016"/><path d="M52 76 L58 62 L102 62 L108 76Z" fill="url(#' + k + ')" stroke="#5a4016"/><path d="M64 62 L70 48 L90 48 L96 62Z" fill="url(#' + k + ')" stroke="#5a4016"/><rect x="72" y="36" width="16" height="12" fill="#3a78c8" stroke="#143a6a"/><path d="M80 92 L80 76 M80 76 L80 62" stroke="#5a4016" stroke-width="5"/>'; };
  D.celtic = function (k) { return '<defs>' + G(k, ['#9ef0b8', '#3fb36a', '#1a6a38']) + '</defs><g fill="none" stroke="url(#' + k + ')" stroke-width="7" stroke-linecap="round"><path d="M80 44 C54 44 54 80 80 70 C106 80 106 44 80 44Z"/><path d="M80 70 C66 54 90 40 96 62" /></g><circle cx="80" cy="60" r="30" fill="none" stroke="#2f8a5a" stroke-width="3"/><circle cx="80" cy="60" r="3" fill="#d4af37"/>'; };
  D.arthurian = function (k) { return '<defs>' + G(k, STEEL) + '</defs><path d="M40 92 L50 64 Q80 54 110 64 L122 92Z" fill="#7a8696" stroke="#2c3644"/><path d="M60 70 q20 -6 40 0" stroke="#aeb8c6" stroke-width="3" fill="none"/><rect x="77" y="22" width="6" height="52" fill="url(#' + k + ')" stroke="#445064"/><rect x="66" y="26" width="28" height="5" rx="2" fill="#d4af37" stroke="#8a6410"/><circle cx="80" cy="20" r="4" fill="#d4af37"/><path d="M80 24 v48" stroke="#fff" opacity=".5"/>'; };
  D.polynesian = function (k) { return '<defs>' + G(k, WOOD) + '</defs><path d="M30 82 Q80 100 130 76 L124 84 Q80 106 36 90Z" fill="url(#' + k + ')" stroke="#4a2c14"/><path d="M80 82 V34 L112 76Z" fill="#f4ecd0" stroke="#a89a6a"/><path d="M96 92 q16 4 30 -6" stroke="#4fd6c8" stroke-width="3" fill="none"/><path d="M36 100 q14 -6 28 0 t28 0 t28 0" stroke="#4fd6c8" stroke-width="3" fill="none"/><path d="M60 92 L120 98" stroke="#4a2c14" stroke-width="3"/>'; };
  D.seasia = function (k) { return '<defs>' + G(k, ['#ffe18a', '#e0a82e', '#8a5a0a']) + '</defs><path d="M52 92 L56 74 H104 L108 92Z" fill="url(#' + k + ')" stroke="#5a3a08"/><path d="M60 74 L64 58 H96 L100 74Z" fill="url(#' + k + ')" stroke="#5a3a08"/><path d="M68 58 L72 44 H88 L92 58Z" fill="url(#' + k + ')" stroke="#5a3a08"/><path d="M76 44 L80 22 L84 44Z" fill="url(#' + k + ')" stroke="#5a3a08"/><path d="M52 92 q-14 -4 -16 -22 M108 92 q14 -4 16 -22" stroke="#2f8a5a" stroke-width="5" fill="none" stroke-linecap="round"/>'; };
  // ---------- Makers & Moments emblems
  D.candle = function (k) { return '<defs>' + G(k, ['#fff6e6', '#f1dcb0', '#bfa06a']) + '<radialGradient id="' + k + 'f"><stop offset="0" stop-color="#fff3a8"/><stop offset="1" stop-color="#ff9a1f" stop-opacity="0"/></radialGradient></defs><circle cx="80" cy="40" r="26" fill="url(#' + k + 'f)"/><rect x="58" y="52" width="44" height="40" rx="4" fill="#1c2438" stroke="#5a78c0" opacity=".9"/><rect x="72" y="54" width="16" height="34" rx="3" fill="url(#' + k + ')"/><path d="M80 52 q-7 -10 0 -22 q7 12 0 22Z" fill="#ffb02e"/><path d="M80 50 q-3 -6 0 -12 q3 6 0 12Z" fill="#fff3a8"/>'; };
  D.quill = function (k) { return '<defs>' + G(k, ['#ffffff', '#dfe6f0', '#9aa8bc']) + '</defs><path d="M52 90 L112 24 Q132 22 134 28 Q122 62 64 92Z" fill="url(#' + k + ')" stroke="#6a788c"/><path d="M52 90 L100 40" stroke="#6a788c" stroke-width="2"/><path d="M52 90 L48 98" stroke="#222" stroke-width="3"/><rect x="62" y="82" width="34" height="12" rx="3" fill="#1c2a4a" stroke="#5a78c0"/><ellipse cx="79" cy="82" rx="14" ry="3" fill="#0a1226"/>'; };
  D.hourglass = function (k) { return '<defs>' + G(k, GLS) + '</defs><rect x="56" y="28" width="48" height="6" rx="2" fill="#8a5a2e"/><rect x="56" y="88" width="48" height="6" rx="2" fill="#8a5a2e"/><path d="M62 34 L98 34 L84 60 L98 88 L62 88 L76 60Z" fill="url(#' + k + ')" fill-opacity=".5" stroke="#6aa8c4" stroke-width="1.6"/><path d="M68 38 L92 38 L82 54Z" fill="#e8c25a"/><path d="M80 60 V80" stroke="#e8c25a" stroke-width="2"/><path d="M66 88 Q80 70 94 88Z" fill="#e8c25a"/>'; };
  D.laurel = function (k) { var s = '<defs>' + G(k, ['#c8f0a0', '#5fae52', '#2a6a2a']) + '</defs>'; for (var i = 0; i < 7; i++) { var y = 86 - i * 9; s += '<ellipse cx="' + (58 - i * 1.5) + '" cy="' + y + '" rx="11" ry="5" transform="rotate(-30 58 ' + y + ')" fill="url(#' + k + ')" stroke="#1a4a1a"/><ellipse cx="' + (102 + i * 1.5) + '" cy="' + y + '" rx="11" ry="5" transform="rotate(30 102 ' + y + ')" fill="url(#' + k + ')" stroke="#1a4a1a"/>'; } return s + '<circle cx="80" cy="56" r="7" fill="#e5bf4a" stroke="#8a6410"/>'; };
  D.star = function (k) { return '<defs>' + G(k, GOLD, 1) + '</defs><path d="M80 24 L90 50 L118 52 L96 70 L104 96 L80 82 L56 96 L64 70 L42 52 L70 50Z" fill="url(#' + k + ')" stroke="#8a6410" stroke-width="1.6"/><path d="M80 24 L90 50 L80 62Z M118 52 L96 70 L80 62Z" fill="rgba(255,255,255,.3)"/>'; };
  /* ---------- T9c realism pass: a round museum pedestal, a shared light rig (diffuse + specular, light from the upper left) and
     truer-to-life redraws of the objects that read least like the real thing. Still cartoon proportions; the lighting gives the volume. */
  function LG(id, st, x1, y1, x2, y2) { return '<linearGradient id="' + id + '" x1="' + (x1 || 0) + '" y1="' + (y1 || 0) + '" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + st.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>'; }
  function RG(id, st, cx, cy, r) { return '<radialGradient id="' + id + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '">' + st.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</radialGradient>'; }
  /* cylinder shading across x: light falls from the left */
  function CYL(c) { return [[0, c[3]], [.18, c[1]], [.36, c[0]], [.62, c[2]], [1, c[3]]]; }
  var AU = ['#fff7d2', '#efc955', '#a87a1c', '#4e3507'], AG = ['#ffffff', '#cfd6e0', '#7d899a', '#3a4352'], CU = ['#ffd3a8', '#c47b3e', '#7a4319', '#3a1e08'],
    BLK = ['#6b7280', '#2b303a', '#14171d', '#050608'], RED = ['#ff8a72', '#d23a26', '#8a1c10', '#3e0804'], WD = ['#e3b77c', '#a8703a', '#6a4019', '#2e1a08'],
    STN = ['#e8e1d2', '#b9ad96', '#7f7360', '#3f382c'], SND = ['#f6dcae', '#d2a868', '#946a36', '#4a3218'];
  function f2(v) { return Math.round(v * 10) / 10; }
  function pts(a) { return a.map(function (p) { return f2(p[0]) + ',' + f2(p[1]); }).join(' '); }
  /* iso box (flattened, as the old plinth): base centre (cx, cy), half width w, height h, colours [top, left, right] */
  function box(cx, cy, w, h, c, d) {
    d = d || w * .3; var t = cy - h;
    return '<polygon points="' + pts([[cx - w, t], [cx, t + d], [cx, cy + d], [cx - w, cy]]) + '" fill="' + c[1] + '"/>' +
      '<polygon points="' + pts([[cx, t + d], [cx + w, t], [cx + w, cy], [cx, cy + d]]) + '" fill="' + c[2] + '"/>' +
      '<polygon points="' + pts([[cx, t - d], [cx + w, t], [cx, t + d], [cx - w, t]]) + '" fill="' + c[0] + '"/>' +
      '<polyline points="' + pts([[cx - w, t], [cx, t + d], [cx + w, t]]) + '" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".8"/>';
  }
  /* a vertical cylinder from y0 (top) to y1, radius rx, ellipse depth ry */
  function cyl(id, cx, y0, y1, rx, ry, c) {
    return '<defs>' + LG(id, CYL(c), 0, 0, 1, 0) + '</defs><path d="M' + (cx - rx) + ' ' + y0 + 'V' + y1 + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + y1 + 'V' + y0 + 'Z" fill="url(#' + id + ')"/>' +
      '<ellipse cx="' + cx + '" cy="' + y0 + '" rx="' + rx + '" ry="' + ry + '" fill="' + c[1] + '"/><ellipse cx="' + cx + '" cy="' + y0 + '" rx="' + rx + '" ry="' + ry + '" fill="none" stroke="rgba(255,255,255,.45)" stroke-width=".7"/>';
  }
  function leaf(x, y, len, w, ang, fill, stroke) { return '<path d="M0 0Q' + f2(len * .45) + ' ' + f2(-w) + ' ' + f2(len) + ' 0Q' + f2(len * .45) + ' ' + f2(w) + ' 0 0Z" transform="translate(' + f2(x) + ' ' + f2(y) + ') rotate(' + f2(ang) + ')" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width=".5"' : '') + '/>'; }
  function pedestal(k, tone) {
    var t = tone || '#26345e';
    return '<defs>' + LG(k + 'pd', [[0, '#05070d'], [.2, '#1a2444'], [.38, '#33456f'], [.62, '#121a33'], [1, '#04060b']], 0, 0, 1, 0) +
      RG(k + 'pt', [[0, '#ffffff'], [1, '#ffffff']], .5, .5, .5) +
      RG(k + 'ao', [[0, 'rgba(0,0,0,.55)'], [.6, 'rgba(0,0,0,.18)'], [1, 'rgba(0,0,0,0)']], .5, .5, .5) +
      RG(k + 'gl', [[0, 'rgba(255,233,176,.30)'], [1, 'rgba(255,233,176,0)']], .5, .45, .55) +
      LG(k + 'tp', [[0, 'rgba(255,255,255,.22)'], [.55, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.35)']], 0, 0, 1, 1) +
      '<filter id="' + k + 'fs" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3"/></filter></defs>' +
      '<ellipse cx="86" cy="126" rx="62" ry="10" fill="rgba(0,0,0,.5)" filter="url(#' + k + 'fs)"/>' +
      '<path d="M28 100V114A52 13 0 0 0 132 114V100Z" fill="url(#' + k + 'pd)"/>' +
      '<path d="M28 108A52 13 0 0 0 132 108" fill="none" stroke="#c9a24a" stroke-width="1.4" opacity=".85"/>' +
      '<path d="M28 110.5A52 13 0 0 0 132 110.5" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1"/>' +
      '<ellipse cx="80" cy="100" rx="52" ry="13" fill="' + t + '"/><ellipse cx="80" cy="100" rx="52" ry="13" fill="url(#' + k + 'tp)"/>' +
      '<ellipse cx="80" cy="100" rx="52" ry="13" fill="none" stroke="#e7c76c" stroke-width="1.2" opacity=".9"/>' +
      '<ellipse cx="80" cy="100" rx="46" ry="10.6" fill="none" stroke="rgba(255,255,255,.12)"/>' +
      '<ellipse cx="80" cy="90" rx="50" ry="30" fill="url(#' + k + 'gl)"/>' +
      '<ellipse cx="81" cy="99" rx="30" ry="6.5" fill="url(#' + k + 'ao)"/>';
  }
  /* the light rig: height from alpha (shape) plus luminance (painted detail), lit diffusely and with a soft specular highlight */
  function rig(k) {
    return '<filter id="' + k + 'lt" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">' +
      '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .3 .55 .15 0 0" result="lum"/>' +
      '<feComposite in="lum" in2="SourceAlpha" operator="arithmetic" k2=".4" k3=".6" result="h0"/>' +
      '<feGaussianBlur in="h0" stdDeviation="1.4" result="h"/>' +
      '<feSpecularLighting in="h" surfaceScale="3.5" specularConstant=".8" specularExponent="20" lighting-color="#fff3d6" result="sp"><feDistantLight azimuth="235" elevation="40"/></feSpecularLighting>' +
      '<feComposite in="sp" in2="SourceAlpha" operator="in" result="spc"/>' +
      '<feDiffuseLighting in="h" surfaceScale="3.5" diffuseConstant="1.1" lighting-color="#ffffff" result="df"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>' +
      '<feComposite in="SourceGraphic" in2="df" operator="arithmetic" k1="1.2" result="lit"/>' +
      '<feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k2=".72" k3=".28" result="mix"/>' +
      '<feComposite in="spc" in2="mix" operator="arithmetic" k2=".5" k3="1" result="out"/>' +
      '<feComposite in="out" in2="SourceAlpha" operator="in"/></filter>';
  }

  /* ----- awards ----- */
  D.oscar = function (k) {
    var g = k + 'g';
    return '<g transform="translate(80 97) scale(1.32) translate(-80 -97)"><defs>' + LG(g, CYL(AU), 0, 0, 1, 0) + '</defs>' + cyl(k + 'b', 80, 84, 97, 15, 4, BLK) +
      '<path d="M65 84A15 4 0 0 0 95 84" fill="none" stroke="#d9b04a" stroke-width="1.2"/>' + cyl(k + 'r', 80, 79, 83, 13, 3.4, AU) +
      [0, 72, 144, 216, 288].map(function (a) { var r = a * Math.PI / 180; return '<ellipse cx="' + f2(80 + 8 * Math.cos(r)) + '" cy="' + f2(79 + 2 * Math.sin(r)) + '" rx="2" ry=".8" fill="#7a5510"/>'; }).join('') +
      '<path d="M76.4 79L76 70Q75 62 74.2 56L73 44Q73 41 76 40.4L78.6 39.6V37.6H81.4V39.6L84 40.4Q87 41 87 44L85.8 56Q85 62 84 70L83.6 79Z" fill="url(#' + g + ')"/>' +
      '<ellipse cx="80" cy="33.4" rx="4.4" ry="5.2" fill="url(#' + g + ')"/>' +
      '<path d="M74 45.5Q80 51 86 45.5M74 49Q80 44.5 86 49" fill="none" stroke="#6e4c0c" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M80 46V79" stroke="#7a5510" stroke-width="1"/><path d="M77.4 47.5H82.6" stroke="#7a5510" stroke-width="1.2"/><path d="M80 62V78.6" stroke="#5a3d08" stroke-width=".6" opacity=".7"/></g>';
  };
  D.grammy = function (k) {
    return '<defs>' + LG(k + 'h', [[0, '#fff6cf'], [.4, '#efc955'], [1, '#7a5510']], 0, 0, 1, 1) + RG(k + 'm', [[0, '#3a2a08'], [.7, '#7a5510'], [1, '#c99a2a']], .5, .5, .5) + '</defs>' +
      box(78, 96, 22, 10, ['#f3d47a', '#b88a24', '#7a5510']) +
      '<ellipse cx="76" cy="82" rx="15" ry="4.2" fill="#141414"/><ellipse cx="76" cy="81.4" rx="14" ry="3.8" fill="#26282e"/><ellipse cx="76" cy="81.4" rx="9" ry="2.4" fill="none" stroke="#3a3d45" stroke-width=".6"/><ellipse cx="76" cy="81.4" rx="3" ry=".9" fill="#d9b04a"/>' +
      '<path d="M90 82V70Q90 64 94 60" fill="none" stroke="#c99a2a" stroke-width="2.6" stroke-linecap="round"/><path d="M90 82L78 81" stroke="#a87a1c" stroke-width="1.6"/>' +
      '<path d="M93 61L101 26L124 46Z" fill="url(#' + k + 'h)"/>' +
      '<g transform="rotate(41 112.5 36)"><ellipse cx="112.5" cy="36" rx="15.6" ry="6.2" fill="url(#' + k + 'h)" stroke="#8a6410" stroke-width=".8"/><ellipse cx="112.5" cy="36.4" rx="12" ry="4.2" fill="url(#' + k + 'm)"/></g>';
  };
  D.palme = function (k) {
    var s = '<defs>' + LG(k + 'gl', [[0, '#ffffff'], [.5, '#cfe9f6'], [1, '#7fb4cf']], 0, 0, 1, 1) + LG(k + 'lf', [[0, '#fff3b8'], [.5, '#e9bf45'], [1, '#8a6410']], 0, 0, 0, 1) + '</defs>';
    s += '<g opacity=".92">' + box(80, 98, 26, 10, ['url(#' + k + 'gl)', '#9fcbe0', '#6b9db8']) + '</g><path d="M60 86L80 80" stroke="#fff" stroke-width="1" opacity=".7"/>';
    var P0 = [54, 86], P1 = [80, 70], P2 = [110, 64];
    s += '<path d="M' + P0 + 'Q' + P1 + ' ' + P2 + '" fill="none" stroke="#a87a1c" stroke-width="2" stroke-linecap="round"/>';
    for (var i = 1; i <= 13; i++) {
      var t = i / 14, x = (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], y = (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
      var tx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), ty = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), a = Math.atan2(ty, tx) * 180 / Math.PI, L = 19 - t * 10;
      s += leaf(x, y, L, 2.3, a - 38 - 8 * t, 'url(#' + k + 'lf)', '#8a6410') + leaf(x, y, L * .85, 2.1, a + 30 + 6 * t, 'url(#' + k + 'lf)', '#8a6410');
    }
    return s;
  };
  D.globe = function (k) {
    var g = k + 's';
    return '<defs>' + RG(g, [[0, '#fff8d8'], [.35, '#f0c94e'], [.8, '#9a6e16'], [1, '#5a3d08']], .38, .34, .7) + '</defs>' +
      cyl(k + 'c', 80, 70, 96, 9, 2.6, ['#ffffff', '#e4e0d8', '#a7a196', '#5f5a52']) + cyl(k + 'k', 80, 94, 98, 13, 3.4, AU) + cyl(k + 'n', 80, 67, 71, 11, 3, AU) +
      '<g transform="rotate(-16 80 46)"><path d="M54 46A26 7 0 0 1 106 46" fill="none" stroke="#202228" stroke-width="5"/><path d="M54 46A26 7 0 0 1 106 46" fill="none" stroke="#e5bf4a" stroke-width="1.4" stroke-dasharray="2 2.6"/></g>' +
      '<circle cx="80" cy="46" r="19" fill="url(#' + g + ')"/>' +
      '<g fill="none" stroke="#7a5510" stroke-width=".8" opacity=".75"><ellipse cx="80" cy="46" rx="8" ry="19"/><ellipse cx="80" cy="46" rx="15" ry="19"/><path d="M80 27V65M62 40Q80 44 98 40M61 52Q80 56 99 52"/></g>' +
      '<path d="M70 38Q74 34 78 38T86 40Q84 46 78 44T70 38Z" fill="#c4922a" opacity=".6"/>' +
      '<g transform="rotate(-16 80 46)"><path d="M54 46A26 7 0 0 0 106 46" fill="none" stroke="#202228" stroke-width="5"/><path d="M54 46A26 7 0 0 0 106 46" fill="none" stroke="#e5bf4a" stroke-width="1.4" stroke-dasharray="2 2.6"/></g>';
  };
  D.bafta = function (k) {
    var g = k + 'm';
    return '<defs>' + RG(g, [[0, '#fff3c4'], [.45, '#e3b545'], [.85, '#8a6410'], [1, '#4e3507']], .4, .32, .75) + '</defs>' +
      box(80, 98, 14, 12, ['#3b3f48', '#1d2027', '#0c0d11']) + cyl(k + 's', 80, 66, 86, 2.4, .8, AU) +
      '<path d="M64 30Q80 20 96 30Q99 46 91 60Q85 69 80 70Q75 69 69 60Q61 46 64 30Z" fill="url(#' + g + ')"/>' +
      '<path d="M67 37Q72 34 77 37M83 37Q88 34 93 37" fill="none" stroke="#6e4c0c" stroke-width="1.1"/>' +
      '<path d="M68.5 42Q73 39 77.5 42Q73 44.4 68.5 42Z M82.5 42Q87 39 91.5 42Q87 44.4 82.5 42Z" fill="#2a1d05"/>' +
      '<path d="M80 40L78 52.5Q80 54 82 52.5" fill="none" stroke="#7a5510" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<path d="M76 59.5Q80 61.2 84 59.5Q80 58.6 76 59.5Z" fill="#3a2a08"/>';
  };
  D.tony = function (k) {
    var g = k + 'd';
    return '<defs>' + RG(g, [[0, '#ffffff'], [.5, '#c9d0da'], [1, '#5f6b7c']], .38, .32, .75) + '</defs>' +
      box(80, 98, 17, 12, ['#3b3f48', '#1d2027', '#0c0d11']) + '<rect x="77.5" y="70" width="5" height="16" fill="#2b303a"/>' +
      '<circle cx="82.4" cy="49" r="23" fill="#4b5462"/><circle cx="80" cy="48" r="23" fill="url(#' + g + ')"/><circle cx="80" cy="48" r="19.5" fill="none" stroke="#7d899a" stroke-width="1.4"/>' +
      '<circle cx="80" cy="48" r="19.5" fill="none" stroke="#fff" stroke-width=".5" opacity=".6" stroke-dasharray="1.2 2"/>' +
      '<path d="M66 40Q72 34 78 40Q79 50 73 56Q67 52 66 40Z" fill="#eef1f5" stroke="#5f6b7c" stroke-width=".8"/>' +
      '<path d="M69 43h3M74 42.5h3" stroke="#3a4352" stroke-width="1.3" stroke-linecap="round"/><path d="M69 48Q72.5 52 76 47.5" fill="none" stroke="#3a4352" stroke-width="1.2"/>' +
      '<path d="M82 38Q88 32 94 38Q95 48 89 54Q83 50 82 38Z" fill="#dfe4ea" stroke="#5f6b7c" stroke-width=".8"/>' +
      '<path d="M84.5 41.5l3 1M93 41.5l-3 1" stroke="#3a4352" stroke-width="1.3" stroke-linecap="round"/><path d="M85 48.5Q88.5 45 92 48.5" fill="none" stroke="#3a4352" stroke-width="1.2"/>';
  };
  D.emmy = function (k) {
    var g = k + 'g';
    return '<defs>' + LG(g, CYL(AU), 0, 0, 1, 0) + LG(k + 'w', [[0, '#fff3c4'], [.5, '#e3b545'], [1, '#8a6410']], 0, 0, 1, 1) + RG(k + 'b', [[0, '#fff3c4'], [.5, '#d9a93a'], [1, '#5a3d08']], .38, .3, .8) + '</defs>' +
      cyl(k + 'c', 80, 88, 97, 14, 3.6, BLK) + '<path d="M66 88A14 3.6 0 0 1 94 88" fill="none" stroke="#e5bf4a" stroke-width="1"/>' +
      '<circle cx="80" cy="80" r="9" fill="url(#' + k + 'b)"/><path d="M71.4 80Q80 84 88.6 80M72 76Q80 79 88 76" fill="none" stroke="#7a5510" stroke-width=".6"/>' +
      '<path d="M78.5 46Q60 40 54 18Q64 28 70 28Q66 34 74 36Q70 40 79 42Z" fill="url(#' + k + 'w)" stroke="#8a6410" stroke-width=".6"/>' +
      '<path d="M81.5 46Q100 40 106 18Q96 28 90 28Q94 34 86 36Q90 40 81 42Z" fill="url(#' + k + 'w)" stroke="#8a6410" stroke-width=".6"/>' +
      '<path d="M77.6 72Q77 60 78 50L77 44H83L82 50Q83 60 82.4 72Z" fill="url(#' + g + ')"/><ellipse cx="80" cy="40.5" rx="2.6" ry="3.2" fill="url(#' + g + ')"/>' +
      '<path d="M78 44.5L77.6 28M82 44.5L82.4 28" stroke="#c99a2a" stroke-width="1.5" stroke-linecap="round"/>' +
      '<g fill="none" stroke="#e9c35a" stroke-width="1.1"><ellipse cx="80" cy="22" rx="8.5" ry="3"/><ellipse cx="80" cy="22" rx="8.5" ry="3" transform="rotate(60 80 22)"/><ellipse cx="80" cy="22" rx="8.5" ry="3" transform="rotate(120 80 22)"/></g><circle cx="80" cy="22" r="1.8" fill="#fff3c4"/>';
  };
  /* Nobel medals: every Nobel Prize medal carries Alfred Nobel's left-facing profile on the face; here it sits in an open presentation case, with the field's motif engraved small */
  function nobel(k, glyph, caseCol) {
    var g = k + 'f';
    return '<defs>' + RG(g, [[0, '#fff6cf'], [.45, '#ecc552'], [.85, '#a87a1c'], [1, '#6a4a0c']], .36, .3, .8) + LG(k + 'v', [[0, '#1b2a5a'], [1, '#0a1230']], 0, 0, 0, 1) + '</defs>' +
      '<path d="M50 88L54 22H106L110 88Z" fill="' + (caseCol || '#5a1420') + '"/><path d="M55 84L58 27H102L105 84Z" fill="url(#' + k + 'v)"/>' +
      box(80, 100, 32, 9, [caseCol || '#6e1a28', '#4a0f18', '#2e070e']) + '<path d="M52 91L80 99L108 91L80 84Z" fill="url(#' + k + 'v)"/>' +
      '<circle cx="82.2" cy="56.5" r="24" fill="#5a3d08"/><circle cx="80" cy="55" r="24" fill="url(#' + g + ')"/><circle cx="80" cy="55" r="21" fill="none" stroke="#7a5510" stroke-width=".9"/>' +
      '<circle cx="80" cy="55" r="18.6" fill="none" stroke="#7a5510" stroke-width="1.6" stroke-dasharray=".8 1.6" opacity=".55"/>' +
      '<path d="M86.6 40.5Q77 39 73.6 45.5Q72.8 48 73.8 49.4L71.4 53Q71.4 54.6 73.2 54.8L73.4 57.4Q73.2 59 74.8 59.4L74.6 62.4Q76.4 68.4 83.6 68.4L91 67.4Q94 61 94.4 52.4Q94.2 42.6 86.6 40.5Z" fill="#f7d878" stroke="#8a6410" stroke-width=".9"/>' +
      '<path d="M74.8 59.4Q79 61 81 66" fill="none" stroke="#8a6410" stroke-width=".7"/><path d="M75.6 62.6Q80 63 83 68" fill="none" stroke="#8a6410" stroke-width=".5" opacity=".7"/>' +
      '<path d="M74.8 59.4Q74.6 62.4 76.4 66Q80 68.4 83.6 68.4L88 67.8Q86 62 84 58.6Q80 60.2 74.8 59.4Z" fill="#d9ad3e" stroke="#8a6410" stroke-width=".5"/>' +
      '<path d="M77 61.5l1 4M79.4 61l1.2 5.4M82 60.6l1.4 6M84.4 60.4l1.6 5.6" stroke="#8a6410" stroke-width=".55" opacity=".8"/>' +
      '<path d="M86.6 40.5Q94.2 42.6 94.4 52.4Q94 61 91 67.4L88 67.8Q91 60 90 52Q89.4 45 84 41Z" fill="#d9ad3e"/><path d="M87 44q3 4 3 9M89.6 43.6q3 5 2.6 11" fill="none" stroke="#8a6410" stroke-width=".55" opacity=".8"/>' +
      '<ellipse cx="87.4" cy="51.6" rx="1.9" ry="2.8" fill="none" stroke="#8a6410" stroke-width=".8"/><path d="M76.2 47.6h2.2" stroke="#6a4a0c" stroke-width="1" stroke-linecap="round"/><path d="M84 41.2Q90 43 93.4 47.6" fill="none" stroke="#8a6410" stroke-width=".6"/>' +
      '<g transform="translate(65 62) scale(.55)" fill="none" stroke="#6a4a0c" stroke-width="1.6" stroke-linecap="round">' + glyph + '</g>';
  }
  D.nphysics = function (k) { return nobel(k, '<ellipse rx="8" ry="3"/><ellipse rx="8" ry="3" transform="rotate(60)"/><ellipse rx="8" ry="3" transform="rotate(120)"/><circle r="1.4" fill="#6a4a0c"/>'); };
  D.nchemistry = function (k) { return nobel(k, '<path d="M-3-9V-3L-8 7H8L3-3V-9M-4-9H4M-5 2H5"/>'); };
  D.nmedicine = function (k) { return nobel(k, '<path d="M0-10V10M0-7Q5-5 0-2T0 4Q-5 6 0 9"/>'); };
  D.nliterature = function (k) { return nobel(k, '<path d="M-9-6Q-4-8 0-5Q4-8 9-6V7Q4 5 0 8Q-4 5-9 7Z M0-5V8"/>'); };
  D.npeace = function (k) { return nobel(k, '<path d="M-9 1Q-4-5 2-3L8-8L6-1Q4 6-4 5L-9 9Z M2-3L-1 3"/>', '#14365a'); };
  D.neconomics = function (k) { return nobel(k, '<path d="M-8 8V2M-3 8V-2M2 8V-5M7 8V-9M-9 8H9"/>', '#2a2a2a'); };
  D.laurel = function (k) {
    var s = '<defs>' + LG(k + 'l', [[0, '#d8f2a8'], [.5, '#5fae52'], [1, '#1f5a1e']], 0, 0, 1, 1) + '</defs>', L = '', i;
    for (i = 0; i < 14; i++) {
      var th = (100 + i * 11.5) * Math.PI / 180, x = 80 + 28 * Math.cos(th), y = 58 + 30 * Math.sin(th), tg = (100 + i * 11.5) + 90, len = 13 - i * .35;
      L += leaf(x, y, len, 4.6, tg - 38, 'url(#' + k + 'l)', '#1f4a1a') + leaf(x, y, len * .9, 4.3, tg + 38, 'url(#' + k + 'l)', '#1f4a1a');
    }
    s += '<path d="M78 88A28 30 0 0 1 66 32" fill="none" stroke="#5a3d14" stroke-width="1.6"/><g>' + L + '</g>';
    s += '<path d="M82 88A28 30 0 0 0 94 32" fill="none" stroke="#5a3d14" stroke-width="1.6"/><g transform="translate(160 0) scale(-1 1)">' + L + '</g>';
    return s + '<path d="M80 86L70 98M80 86L90 98" stroke="#b3202a" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="74.5" cy="84" rx="5" ry="3.2" fill="#d23a26"/><ellipse cx="85.5" cy="84" rx="5" ry="3.2" fill="#d23a26"/><circle cx="80" cy="85" r="2.6" fill="#8a1c10"/>';
  };
  /* ----- mythology ----- */
  D.norse = function (k) {
    var s = '<defs>' + LG(k + 'st', [[0, '#eef2f7'], [.4, '#9aa6b6'], [1, '#3a4352']], 0, 0, 1, 1) + LG(k + 'hd', CYL(['#a0663a', '#6a4019', '#4a2a10', '#1e1006']), 0, 0, 1, 0) + '</defs>';
    s += '<polygon points="56,74 104,74 112,68 64,68" fill="#e8edf4"/><polygon points="56,74 104,74 104,92 56,92" fill="url(#' + k + 'st)"/><polygon points="104,74 112,68 112,86 104,92" fill="#4a5466"/>';
    s += '<polygon points="56,72 60,70 60,96 56,94" fill="#7d899a"/><polygon points="100,72 104,70 104,96 100,94" fill="#5f6b7c"/>';
    s += '<g fill="none" stroke="#3a4352" stroke-width=".9" opacity=".8"><path d="M66 78Q72 74 76 80T86 80T94 78M66 88Q72 84 76 88T86 88T94 86"/><circle cx="80" cy="83" r="3"/></g>';
    s += '<rect x="81" y="30" width="6" height="40" rx="1.5" fill="url(#' + k + 'hd)"/>';
    for (var i = 0; i < 8; i++) s += '<path d="M81 ' + (34 + i * 4.4) + 'L87 ' + (31 + i * 4.4) + '" stroke="#2e1a08" stroke-width="1"/>';
    return s + '<circle cx="84" cy="28" r="3.6" fill="#9aa6b6" stroke="#3a4352"/><path d="M84 24Q74 14 70 24" fill="none" stroke="#6a4019" stroke-width="1.6"/>';
  };
  D.hindu = function (k) {
    var s = '<defs>' + LG(k + 'p', [[0, '#fff0f6'], [.45, '#f6a8c8'], [1, '#c2346e']], 0, 0, 1, 0) + LG(k + 'f', [[0, '#fde6ef'], [1, '#d9548c']], 0, 0, 1, 0) + RG(k + 'pad', [[0, '#8fd27a'], [.7, '#3f8f3a'], [1, '#1f5a1e']], .45, .4, .7) + '</defs>';
    s += '<path d="M80 86L52 82A30 9 0 1 0 82 77Z" fill="url(#' + k + 'pad)"/><path d="M80 86L56 84M80 86L64 91M80 86L98 91M80 86L106 84" stroke="#2a6a2a" stroke-width=".7" opacity=".7"/>';
    [-64, -32, 0, 32, 64].forEach(function (a) { s += '<path d="M0 0Q-8.5-15 0-30Q8.5-15 0 0Z" transform="translate(80 78) rotate(' + a + ')" fill="url(#' + k + 'p)" stroke="#b02a62" stroke-width=".5"/>'; });
    [-80, -48, 48, 80].forEach(function (a) { s += '<path d="M0 0Q-7-11 0-21Q7-11 0 0Z" transform="translate(80 80) rotate(' + a + ')" fill="url(#' + k + 'f)" stroke="#b02a62" stroke-width=".5"/>'; });
    [-20, 20].forEach(function (a) { s += '<path d="M0 0Q-7-11 0-22Q7-11 0 0Z" transform="translate(80 82) rotate(' + a + ')" fill="url(#' + k + 'f)" stroke="#b02a62" stroke-width=".5"/>'; });
    return s + '<ellipse cx="80" cy="66" rx="5.5" ry="2.6" fill="#f2c94c" stroke="#a87a1c" stroke-width=".6"/>';
  };
  D.chinese = function (k) {
    var s = '<defs>' + LG(k + 'b', [[0, '#ffb36b'], [.4, '#e04a2a'], [1, '#7a1408']], 0, 0, 0, 1) + RG(k + 'pr', [[0, '#ffffff'], [.5, '#ffe7a8'], [1, '#d9a93a']], .38, .32, .7) + '</defs>';
    var body = 'M46 92C38 78 70 80 72 66C74 52 50 54 56 40C60 30 82 30 94 38';
    s += '<circle cx="62" cy="28" r="7" fill="url(#' + k + 'pr)"/>';
    s += '<path d="' + body + '" fill="none" stroke="#5a0c04" stroke-width="11" stroke-linecap="round"/><path d="' + body + '" fill="none" stroke="url(#' + k + 'b)" stroke-width="9" stroke-linecap="round"/>';
    s += '<path d="' + body + '" fill="none" stroke="#f2c94c" stroke-width="2.4" stroke-dasharray="1.4 3.2" opacity=".8" transform="translate(0 2.6)"/>';
    s += '<path d="' + body + '" fill="none" stroke="#2f8a5a" stroke-width="2.2" stroke-dasharray="3 3" transform="translate(-1 -4.6)"/>';
    s += '<path d="M90 33Q98 28 106 32L112 36Q110 40 104 40L100 44Q94 44 90 41Z" fill="url(#' + k + 'b)" stroke="#5a0c04" stroke-width=".8"/>';
    s += '<path d="M93 33Q90 24 84 22M96 32Q96 23 92 18M88 23l-3-1M94 21l-2-2" fill="none" stroke="#e9c35a" stroke-width="1.4" stroke-linecap="round"/>';
    s += '<path d="M110 38Q118 40 122 48M106 41Q110 48 106 54" fill="none" stroke="#f2c94c" stroke-width=".9"/>';
    s += '<circle cx="99" cy="34.6" r="1.6" fill="#fff3c4"/><circle cx="99.3" cy="34.6" r=".8" fill="#1a0a04"/><path d="M104 40.6l1.4 1.6 1.4-1.6 1.4 1.6" fill="none" stroke="#fff" stroke-width=".6"/>';
    s += '<path d="M44 92l-6 2 4-6z" fill="#e04a2a" stroke="#5a0c04" stroke-width=".6"/>';
    return s + '<path d="M50 84l-5-4 7 0M66 76l2-6 4 6M64 50l-6-3 6-3M80 31l2-6 3 6" fill="#2f8a5a" stroke="#1a4a2a" stroke-width=".5"/>';
  };
  D.celtic = function (k) {
    var s = '<defs>' + LG(k + 's', [[0, '#d6dccf'], [.5, '#8d968a'], [1, '#4a5248']], 0, 0, 1, 1) + '</defs>';
    s += '<path d="M64 97L62 40Q64 24 80 22Q95 24 96 40L95 97Z" fill="url(#' + k + 's)"/><path d="M95 97L96 40Q100 46 101 58L101 94Z" fill="#3f463d"/>';
    s += '<path d="M62 40Q64 24 80 22Q95 24 96 40Q100 46 101 58" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>';
    var sp = 'M0 0C6-2 10-8 6-12C3-15-2-12 0-9C1.5-7 4-8 4-10';
    s += '<g transform="translate(79 56)">' + [0, 120, 240].map(function (a) { return '<path d="' + sp + '" transform="rotate(' + a + ')" fill="none" stroke="#2f362e" stroke-width="2.4" stroke-linecap="round"/><path d="' + sp + '" transform="rotate(' + a + ') translate(-.6 -.6)" fill="none" stroke="#c7cec0" stroke-width=".9" stroke-linecap="round"/>'; }).join('') + '<circle r="15" fill="none" stroke="#2f362e" stroke-width="1.4"/></g>';
    return s + '<circle cx="70" cy="82" r="3" fill="#8fae5a" opacity=".7"/><circle cx="73" cy="85" r="2" fill="#a9c46a" opacity=".6"/><circle cx="88" cy="34" r="2.2" fill="#a9c46a" opacity=".5"/>';
  };
  D.seasia = function (k) {
    var c = ['#f2d6a4', '#c49a62', '#8a6a40'], s = box(80, 100, 34, 6, c);
    s += box(80, 94, 26, 6, c) + '<polygon points="74,92 86,92 84,100 76,100" fill="#7a5a34"/>';
    var y = 88, w = 16;
    for (var i = 0; i < 6; i++) { var h = 8 - i * .7; s += '<path d="M' + f2(80 - w) + ' ' + f2(y) + 'Q' + f2(80 - w) + ' ' + f2(y - h) + ' ' + f2(80 - w * .78) + ' ' + f2(y - h) + 'H' + f2(80 + w * .78) + 'Q' + f2(80 + w) + ' ' + f2(y - h) + ' ' + f2(80 + w) + ' ' + f2(y) + 'Z" fill="' + (i % 2 ? '#d8b47a' : '#c9a066') + '" stroke="#6e5434" stroke-width=".6"/><path d="M' + f2(80 + w * .2) + ' ' + f2(y) + 'Q' + f2(80 + w * .9) + ' ' + f2(y - h * .5) + ' ' + f2(80 + w) + ' ' + f2(y) + 'Z" fill="rgba(60,40,15,.35)"/>'; y -= h; w *= .8; }
    s += '<path d="M' + f2(80 - w) + ' ' + f2(y) + 'Q80 ' + f2(y - 18) + ' ' + f2(80 + w) + ' ' + f2(y) + 'Z" fill="#c9a066" stroke="#6e5434" stroke-width=".6"/>';
    return s + '<rect x="76.5" y="70" width="7" height="12" rx="3.5" fill="#3a2a14"/>';
  };
  D.mesopotamian = function (k) {
    var c = ['#f0cc92', '#c39457', '#86602f'];
    var s = box(80, 100, 36, 11, c) + box(80, 89, 26, 9, c) + box(80, 80, 16, 8, c) + box(80, 72, 8, 8, ['#e8d2a8', '#9b6a8a', '#6a4060']);
    s += '<polygon points="76,100.6 84,100.6 82,82 78,82" fill="#a87a44"/>';
    for (var i = 0; i < 9; i++) s += '<path d="M' + f2(76.2 + i * .22) + ' ' + f2(99 - i * 2) + 'H' + f2(83.8 - i * .22) + '" stroke="#6e4c24" stroke-width=".6"/>';
    return s + '<path d="M44 92H116" stroke="rgba(0,0,0,.0)"/>';
  };
  D.egyptian = function (k) {
    var s = '<defs>' + LG(k + 'l', [[0, '#fbe6b4'], [1, '#d6ae6a']], 0, 0, 1, 1) + LG(k + 'r', [[0, '#b0884e'], [1, '#6e5028']], 0, 0, 1, 1) + '</defs>';
    s += '<polygon points="42,93 80,103 80,30" fill="url(#' + k + 'l)"/><polygon points="80,103 118,93 80,30" fill="url(#' + k + 'r)"/>';
    for (var i = 1; i < 7; i++) { var t = i / 7, y = 30 + 73 * t, xl = 80 - 38 * t, yl = 30 + 63 * t, xr = 80 + 38 * t; s += '<path d="M' + f2(xl) + ' ' + f2(yl) + 'L80 ' + f2(y) + 'L' + f2(xr) + ' ' + f2(yl) + '" fill="none" stroke="rgba(90,60,20,.35)" stroke-width=".7"/>'; }
    s += '<polygon points="80,30 74.6,40.4 80,41.8" fill="#fff4c0"/><polygon points="80,30 85.4,40.4 80,41.8" fill="#d9a93a"/>';
    return s + '<g transform="translate(64 72) skewY(14)"><path d="M-8 0Q0-6 8 0Q0 4-8 0Z" fill="#fff8e6" stroke="#1d3a7a" stroke-width="1.2"/><circle r="2.4" fill="#1d3a7a"/><path d="M-1 3.5L-2 9Q-5 10-6 8M3 3L6 8" fill="none" stroke="#1d3a7a" stroke-width="1.2"/><path d="M-9-4Q0-9 9-4" fill="none" stroke="#1d3a7a" stroke-width="1.4"/></g>';
  };
  D.japanese = function (k) {
    var v = CYL(['#ff8a6a', '#e0452a', '#9a2412', '#4a0c04']);
    var s = '<defs>' + LG(k + 'p', v, 0, 0, 1, 0) + LG(k + 'k', [[0, '#3a3d45'], [1, '#0c0d11']], 0, 0, 0, 1) + '</defs>';
    s += '<rect x="58" y="36" width="7" height="60" fill="url(#' + k + 'p)"/><rect x="95" y="36" width="7" height="60" fill="url(#' + k + 'p)"/>';
    s += '<rect x="57" y="90" width="9" height="7" rx="1" fill="#14171d"/><rect x="94" y="90" width="9" height="7" rx="1" fill="#14171d"/>';
    s += '<rect x="52" y="49" width="56" height="5" fill="#c23a22"/><rect x="52" y="53" width="56" height="1.4" fill="#6e160a"/>';
    s += '<rect x="77" y="38" width="6" height="11" fill="#c23a22"/><rect x="76" y="40" width="8" height="6" fill="#14171d" stroke="#e5bf4a" stroke-width=".6"/>';
    s += '<path d="M50 38Q80 42 110 38L111 35Q80 39 49 35Z" fill="#d23a26"/>';
    return s + '<path d="M44 34Q80 40 116 34L118 28Q80 34 42 28Z" fill="url(#' + k + 'k)"/><path d="M42 28Q80 34 118 28" fill="none" stroke="rgba(255,255,255,.4)" stroke-width=".8"/>';
  };
  /* ----- inventions ----- */
  function wheelSp(cx, cy, r, n, rim, spoke) {
    var s = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r * .88 + '" ry="' + r + '" fill="none" stroke="' + rim + '" stroke-width="' + r * .28 + '"/>';
    for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + f2(cx + r * .8 * Math.cos(a)) + '" y2="' + f2(cy + r * .9 * Math.sin(a)) + '" stroke="' + spoke + '" stroke-width="1.2"/>'; }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r * .18 + '" fill="#d9b04a"/>';
  }
  D.car = function (k) {
    var s = '<defs>' + LG(k + 'b', [[0, '#5a6170'], [.35, '#1e222a'], [1, '#050608']], 0, 0, 0, 1) + '</defs>';
    s += '<path d="M58 78H112Q116 78 116 82V84H56Z" fill="#14171d"/>';
    s += '<path d="M62 54H90V78H62Z" fill="url(#' + k + 'b)"/><rect x="58" y="51" width="35" height="3.4" rx="1" fill="#2b303a"/><path d="M60 54.4V78M91 54.4V78" stroke="#14171d" stroke-width="1.6"/>';
    s += '<rect x="66" y="58" width="20" height="10" rx="1" fill="#9fc9dd" opacity=".7"/><path d="M66 58l6 10" stroke="#fff" stroke-width="1" opacity=".5"/>';
    s += '<path d="M90 66H108Q112 66 112 70V78H90Z" fill="url(#' + k + 'b)"/><rect x="110" y="66" width="4" height="12" rx="1" fill="#6b7280"/><path d="M111 68v8M113 68v8" stroke="#2b303a" stroke-width=".6"/>';
    s += '<circle cx="115.5" cy="64" r="2.6" fill="#f2d27a" stroke="#8a6410"/>';
    s += '<path d="M54 84Q60 72 70 76M88 84Q96 70 106 76" fill="none" stroke="#14171d" stroke-width="3"/>';
    s += wheelSp(66, 86, 10, 12, '#14171d', '#e3b77c') + wheelSp(102, 86, 10, 12, '#14171d', '#e3b77c');
    return s + '<path d="M92 62Q96 56 94 50" fill="none" stroke="#14171d" stroke-width="1.6"/><circle cx="94" cy="50" r="2.4" fill="none" stroke="#14171d" stroke-width="1.4"/>';
  };
  D.steam = function (k) {
    var s = '<defs>' + LG(k + 'y', CYL(['#fff2a8', '#f2c230', '#a8800c', '#4a3804']), 0, 0, 0, 1) + LG(k + 'c', CYL(BLK), 0, 0, 1, 0) + '</defs>';
    s += '<circle cx="96" cy="22" r="5" fill="#e8ecf2" opacity=".7"/><circle cx="90" cy="16" r="4" fill="#e8ecf2" opacity=".5"/><circle cx="84" cy="12" r="3" fill="#e8ecf2" opacity=".35"/>';
    s += '<rect x="64" y="56" width="44" height="18" rx="2" fill="url(#' + k + 'y)"/><ellipse cx="108" cy="65" rx="3.4" ry="9" fill="#c99a12"/>';
    s += '<rect x="99" y="28" width="7" height="30" fill="url(#' + k + 'c)"/><path d="M97 28H108L110 24H95Z" fill="#14171d"/>';
    s += '<rect x="54" y="50" width="14" height="30" rx="2" fill="#f2c230" stroke="#8a6a0c"/><rect x="57" y="54" width="8" height="8" fill="#14171d"/>';
    s += '<path d="M68 78L92 70" stroke="#a7b0bd" stroke-width="2.6" stroke-linecap="round"/><rect x="84" y="66" width="12" height="5" rx="1" transform="rotate(-18 90 68)" fill="#7d899a"/>';
    s += wheelSp(96, 82, 14, 12, '#c99a12', '#2b303a') + wheelSp(66, 88, 8, 10, '#c99a12', '#2b303a');
    return s + '<path d="M66 88L96 82" stroke="#5f6b7c" stroke-width="2"/>';
  };
  D.telegraph = function (k) {
    var s = box(80, 100, 30, 6, ['#d9a868', '#8a5a2e', '#5a3818']);
    s += '<rect x="68" y="80" width="5" height="10" fill="#c47b3e"/><rect x="88" y="82" width="5" height="8" fill="#c47b3e"/>';
    s += '<path d="M60 86L104 78" stroke="#e0a868" stroke-width="3.2" stroke-linecap="round"/><path d="M60 86L104 78" stroke="#fff3c4" stroke-width=".8" opacity=".6"/>';
    s += '<circle cx="70.5" cy="84" r="2.6" fill="#7a4319" stroke="#3a1e08"/><ellipse cx="105" cy="75" rx="7" ry="3" fill="#14171d"/><rect x="103.5" y="75" width="3" height="4" fill="#2b303a"/><ellipse cx="105" cy="74" rx="6" ry="2.2" fill="#3b3f48"/>';
    s += '<circle cx="58" cy="92" r="2.2" fill="#c47b3e"/><circle cx="64" cy="95" r="2.2" fill="#c47b3e"/><path d="M58 92Q50 96 44 92" fill="none" stroke="#7a2a1a" stroke-width="1.4"/>';
    return s;
  };
  D.phone = function (k) {
    var s = '<defs>' + LG(k + 'c', CYL(BLK), 0, 0, 1, 0) + '</defs>';
    s += cyl(k + 'b', 82, 88, 96, 13, 3.6, BLK) + '<rect x="79" y="36" width="6" height="53" fill="url(#' + k + 'c)"/>';
    s += '<path d="M76 30H88L91 40H73Z" fill="url(#' + k + 'c)"/><ellipse cx="82" cy="30" rx="6" ry="2.2" fill="#3b3f48"/><ellipse cx="82" cy="30" rx="3" ry="1" fill="#0c0d11"/>';
    s += '<path d="M79 48H68V52" fill="none" stroke="#a7b0bd" stroke-width="1.8"/>';
    s += '<path d="M66 50H70L71 58Q71 70 68 76H64Q62 70 63 58Z" fill="url(#' + k + 'c)"/><ellipse cx="66" cy="76" rx="4.6" ry="2" fill="#2b303a"/>';
    return s + '<path d="M68 76Q66 86 72 88Q60 92 74 94" fill="none" stroke="#3b2a1a" stroke-width="1.2"/>';
  };
  /* finer pass over three that were close: lamp, compass glass, wheel hub */
  var _bulb = D.bulb; D.bulb = function (k) { return _bulb(k) + '<ellipse cx="74" cy="34" rx="3.4" ry="6" fill="#fff" opacity=".55" transform="rotate(-20 74 34)"/>'; };
  window.LLL_SPR = {
    keys: Object.keys(D),
    svg: function (key, label, tone) {
      var f = D[key]; if (!f) return ''; var k = 'sp' + (++n);
      return LIT('<svg class="lll-spr" viewBox="0 0 160 140" role="img" aria-label="' + String(label || key).replace(/"/g, '&quot;') + ' sprite" xmlns="http://www.w3.org/2000/svg"><defs>' + rig(k) + '</defs>' + pedestal(k, tone) + '<g style="filter:drop-shadow(2px 3px 2px rgba(0,0,0,.4))"><g filter="url(#' + k + 'lt)">' + f(k) + '</g></g></svg>', { cy: .95, rx: .36 });
    }
  };
  function LIT(s, o) { return window.LLL_STUDIO ? window.LLL_STUDIO.svg(s, o) : s; }
})();
