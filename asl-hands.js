/* asl-hands.js — T20. Self-contained SVG diagrams of the 26 handshapes of the
   American manual alphabet (ASL fingerspelling), drawn by the Lab. No image files.
   Shapes follow the chart described in Wikipedia, "American manual alphabet"
   (Gallaudet chart; Valli & Lucas, Linguistics of American Sign Language, 2000).
   As in most charts, G, H, P and Q are drawn turned so the fingers can be seen;
   J and Z show their movement as a gold path. A right hand, palm toward you. */
(function () {
  'use strict';
  var SKIN = '#e6c39b', LINE = '#6b4a2e', CREASE = 'rgba(107,74,46,.5)', GOLD = '#d8b46a';
  var F = { // finger columns: centre x, width, extended length
    i: [33.5, 10.5, 36], m: [44.5, 10.5, 40], r: [55.5, 10.5, 37], p: [66, 9.5, 29]
  };
  var BASE = 64;
  function rr(x, y, w, h, extra, rx) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || Math.min(w, h) / 2) + '" fill="' + SKIN + '" stroke="' + LINE + '" stroke-width="1.6"' + (extra || '') + '/>';
  }
  function crease(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + CREASE + '" stroke-width="1.2" stroke-linecap="round"/>'; }
  function up(k, ang) {
    var c = F[k][0], w = F[k][1], L = F[k][2], x = c - w / 2, t = BASE - L;
    return '<g transform="rotate(' + (ang || 0) + ' ' + c + ' ' + (BASE + 4) + ')">' + rr(x, t, w, L + 8) +
      crease(x + 2.5, t + L * 0.36, x + w - 2.5, t + L * 0.36) + crease(x + 2.5, t + L * 0.68, x + w - 2.5, t + L * 0.68) + '</g>';
  }
  function fold(k) { var c = F[k][0], w = F[k][1]; return rr(c - w / 2, 55, w, 17) + crease(c - w / 2 + 2.5, 63.5, c + w / 2 - 2.5, 63.5); }
  function bent(k) { var c = F[k][0], w = F[k][1]; return rr(c - w / 2, 50, w, 26) + crease(c - w / 2 + 2.5, 60, c + w / 2 - 2.5, 60); }
  function hook(k) {
    var c = F[k][0], w = F[k][1];
    return rr(c - w / 2, 42, w, 28) + '<g transform="rotate(62 ' + c + ' 46)">' + rr(c - w / 2, 32, w, 16) + '</g>';
  }
  var palm = function () { return rr(27, 58, 46, 46, '', 11); };
  var wrist = function () { return '<rect x="33" y="98" width="34" height="32" fill="' + SKIN + '" stroke="' + LINE + '" stroke-width="1.6"/>'; };
  var TH = {
    side: function () { return '<g transform="rotate(-4 25 94)">' + rr(19.5, 58, 11, 38) + '</g>'; },
    across: function () { return rr(25, 69, 40, 11) + crease(55, 71, 55, 78); },
    palm: function () { return rr(31, 78, 30, 10); },
    out: function () { return '<g transform="rotate(-58 30 92)">' + rr(24.5, 56, 11, 40) + '</g>'; },
    up: function () { return '<g transform="rotate(16 32 94)">' + rr(30, 50, 10, 46) + '</g>'; },
    par: function () { return '<g transform="rotate(-8 26 94)">' + rr(20, 44, 10, 52) + '</g>'; },
    under: function () { return rr(28, 80, 30, 10); },
    tipT: function () { return rr(34.5, 50, 10, 16); },
    tipN: function () { return rr(29, 78, 22, 10) + rr(44.5, 66, 10, 18); },
    tipM: function () { return rr(29, 78, 33, 10) + rr(55.5, 66, 10, 18); },
    ringD: function () { return '<circle cx="56" cy="72" r="11" fill="none" stroke="' + LINE + '" stroke-width="10.6"/><circle cx="56" cy="72" r="11" fill="none" stroke="' + SKIN + '" stroke-width="7.4"/>'; },
    ringF: function () { return '<circle cx="31" cy="56" r="8.5" fill="none" stroke="' + LINE + '" stroke-width="10.6"/><circle cx="31" cy="56" r="8.5" fill="none" stroke="' + SKIN + '" stroke-width="7.4"/>'; }
  };
  function motion(d, tip) {
    return '<path d="' + d + '" fill="none" stroke="' + GOLD + '" stroke-width="2.6" stroke-dasharray="5 4" stroke-linecap="round"/>' +
      '<polygon points="' + tip + '" fill="' + GOLD + '"/>';
  }
  /* each letter: fingers {i,m,r,p} -> 'up' | 'fold' | 'bent' | 'hook' | number (up at that angle), thumb, turn (degrees), extra */
  var L = {
    A: { f: 'ffff', t: 'side', d: 'Fist, thumb resting against the side of the index finger.' },
    B: { f: 'uuuu', t: 'palm', d: 'Four fingers straight up and together, thumb folded across the palm.' },
    C: { special: 'C', d: 'Fingers and thumb curve together into the shape of a C.' },
    D: { f: 'uxxx', t: 'ringD', d: 'Index finger up; the other fingers curve round to touch the thumb.' },
    E: { f: 'bbbb', t: 'under', d: 'Fingertips bent down to rest on the thumb, which is tucked across the palm.' },
    F: { f: 'xuuu', fa: [0, -6, 2, 10], t: 'ringF', d: 'Index finger and thumb touch in a circle; the other three fingers stand up.' },
    G: { f: 'ufff', t: 'par', turn: -90, d: 'Index finger and thumb point sideways, parallel, the other fingers closed.' },
    H: { f: 'uuff', fa: [-2, 2], t: 'across', turn: -90, d: 'Index and middle fingers held together, pointing sideways.' },
    I: { f: 'fffu', t: 'across', d: 'Little finger up, the other fingers closed under the thumb.' },
    J: { f: 'fffu', t: 'across', mo: 'J', d: 'The I handshape; the little finger traces a J as the wrist twists.' },
    K: { f: 'uuff', fa: [-8, 18], t: 'up', d: 'Index up, middle finger angled out, thumb touching the middle finger between them.' },
    L: { f: 'ufff', t: 'out', d: 'Index finger up and thumb out to the side, making an L.' },
    M: { f: 'ffff', t: 'tipM', d: 'Thumb tucked under the index, middle and ring fingers.' },
    N: { f: 'ffff', t: 'tipN', d: 'Thumb tucked under the index and middle fingers.' },
    O: { special: 'O', d: 'All fingertips curve round to meet the thumb, making an O.' },
    P: { f: 'uuff', fa: [-8, 18], t: 'up', turn: 160, d: 'The K handshape turned so the fingers point down.' },
    Q: { f: 'ufff', t: 'par', turn: 180, d: 'The G handshape turned so index finger and thumb point down.' },
    R: { f: 'uuff', cross: true, t: 'across', d: 'Index and middle fingers crossed.' },
    S: { f: 'ffff', t: 'across', d: 'Fist with the thumb across the front of the fingers.' },
    T: { f: 'ffff', t: 'tipT', d: 'Fist with the thumb tip pushed up between the index and middle fingers.' },
    U: { f: 'uuff', fa: [-2, 2], t: 'across', d: 'Index and middle fingers straight up and together.' },
    V: { f: 'uuff', fa: [-12, 12], t: 'across', d: 'Index and middle fingers up and spread apart.' },
    W: { f: 'uuuf', fa: [-16, 0, 16], t: 'across', d: 'Index, middle and ring fingers up and spread.' },
    X: { f: 'hfff', t: 'across', d: 'Index finger raised and bent into a hook, the others closed.' },
    Y: { f: 'fffu', fa: [0, 0, 0, 24], t: 'out', d: 'Thumb and little finger stretched out, the middle three closed.' },
    Z: { f: 'ufff', t: 'across', mo: 'Z', d: 'Index finger up; it traces a Z in the air.' }
  };
  var KEYS = ['i', 'm', 'r', 'p'];
  function body(s) {
    var back = '', front = '', st = s.f;
    KEYS.forEach(function (k, n) {
      var c = st[n], ang = s.fa ? (s.fa[n] || 0) : 0;
      if (c === 'u') { if (!(s.cross && n < 2)) back += up(k, ang); }
      else if (c === 'f') front += fold(k);
      else if (c === 'b') front += bent(k);
      else if (c === 'h') front += hook(k);
    });
    if (s.cross) back += up('m', -14) + up('i', 12);
    var out = back + palm() + wrist() + front + TH[s.t]();
    if (s.mo === 'J') out += motion('M82 22 L82 52 Q82 70 66 70', '68,64 59,70 68,76');
    if (s.mo === 'Z') out += motion('M22 10 L46 10 L22 26 L46 26', '44,21 52,26 44,31');
    return out;
  }
  function special(k) {
    var o = wrist();
    if (k === 'C') return o + '<path d="M68 30 C 40 18, 18 40, 24 66 C 28 88, 52 100, 70 92" fill="none" stroke="' + LINE + '" stroke-width="17" stroke-linecap="round"/><path d="M68 30 C 40 18, 18 40, 24 66 C 28 88, 52 100, 70 92" fill="none" stroke="' + SKIN + '" stroke-width="13.6" stroke-linecap="round"/>' + crease(30, 44, 38, 50) + crease(26, 64, 36, 66);
    if (k === 'O') return o + '<ellipse cx="50" cy="64" rx="21" ry="24" fill="none" stroke="' + LINE + '" stroke-width="17"/><ellipse cx="50" cy="64" rx="21" ry="24" fill="none" stroke="' + SKIN + '" stroke-width="13.6"/>' + crease(66, 52, 72, 48) + crease(66, 74, 72, 78) + crease(29, 64, 34, 64);
    return o;
  }
  function svg(letter, opts) {
    var k = String(letter || '').toUpperCase(), s = L[k];
    if (!s) return '';
    opts = opts || {};
    var inner = s.special ? special(s.special) : body(s);
    if (s.turn) inner = '<g transform="rotate(' + s.turn + ' 50 70)">' + inner + '</g>';
    var title = opts.title === false ? '' : '<title>ASL ' + k + ': ' + s.d + '</title>';
    return '<svg class="asl-hand" viewBox="-6 -6 112 140" role="img" aria-label="ASL handshape for ' + k + '" xmlns="http://www.w3.org/2000/svg">' + title + inner + '</svg>';
  }
  window.LLLASL = { svg: svg, letters: Object.keys(L), describe: function (k) { var s = L[String(k).toUpperCase()]; return s ? s.d : ''; } };
})();
