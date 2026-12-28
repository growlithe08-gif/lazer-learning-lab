/* Plain sums for the two particle halls (Particle Zoo, Detectors): quark sets, tracks in a magnet, Cherenkov light, what stops where. Used by the pages and by room3d-particles.js. */
(function () {
  'use strict';
  var Q = { u: 2, d: -1, s: -1, c: 2, b: -1 };   // charge in thirds
  var BAR = { u: 'ū', d: 'd̄', s: 's̄', c: 'c̄', b: 'b̄' }, NAME = { u: 'up', d: 'down', s: 'strange', c: 'charm', b: 'bottom' };
  var key = function (L) { return L.slice().sort().join(''); };
  /* names for the lightest particle(s) with this content; capital letters are antiquarks */
  var KNOWN = { duu: ['p', 'Proton', 'Δ⁺ has the same quarks, but more energy.'], ddu: ['n', 'Neutron', 'Δ⁰ has the same quarks, but more energy.'], uuu: ['Δ⁺⁺', 'Delta', ''], ddd: ['Δ⁻', 'Delta', ''], dsu: ['Λ⁰', 'Lambda', 'Σ⁰ has the same quarks.'], suu: ['Σ⁺', 'Sigma', ''], dds: ['Σ⁻', 'Sigma', ''], ssu: ['Ξ⁰', 'Xi', ''], dss: ['Ξ⁻', 'Xi', ''], sss: ['Ω⁻', 'Omega', ''], cdu: ['Λc⁺', 'Charmed Lambda', ''], bdu: ['Λb⁰', 'Bottom Lambda', ''], ccu: ['Ξcc⁺⁺', 'Doubly charmed Xi', ''], css: ['Ωc⁰', 'Charmed Omega', ''], bss: ['Ωb⁻', 'Bottom Omega', ''],
    Du: ['π⁺', 'Pion', ''], Ud: ['π⁻', 'Pion', ''], Uu: ['π⁰', 'Pion', 'A π⁰ is a mixture of uū and dd̄.'], Dd: ['π⁰', 'Pion', 'A π⁰ is a mixture of uū and dd̄.'], Su: ['K⁺', 'Kaon', ''], Us: ['K⁻', 'Kaon', ''], Sd: ['K⁰', 'Kaon', ''], Ds: ['K̄⁰', 'Kaon', ''], Ss: ['φ', 'Phi', ''], Cc: ['J/ψ', 'J/psi', 'The ηc has the same quarks and is a little lighter.'], Bb: ['Υ', 'Upsilon', 'The ηb has the same quarks and is a little lighter.'], Dc: ['D⁺', 'D meson', ''], Cd: ['D⁻', 'D meson', ''], Uc: ['D⁰', 'D meson', ''], Cu: ['D̄⁰', 'D meson', ''], Sc: ['Ds⁺', 'Strange D meson', ''], Cs: ['Ds⁻', 'Strange D meson', ''], Bu: ['B⁺', 'B meson', ''], Ub: ['B⁻', 'B meson', ''], Bd: ['B⁰', 'B meson', ''], Db: ['B̄⁰', 'B meson', ''], Bs: ['Bs⁰', 'Strange B meson', ''], Sb: ['B̄s⁰', 'Strange B meson', ''], Bc: ['Bc⁺', 'Charmed B meson', ''], Cb: ['Bc⁻', 'Charmed B meson', ''], ccCC: ['X(6900)', 'Tetraquark', ''], ccUD: ['Tcc⁺', 'Tetraquark', ''], Ccduu: ['Pc⁺', 'Pentaquark', ''] };
  var third = function (n) { var s = n < 0 ? '−' : n > 0 ? '+' : ''; n = Math.abs(n); return n % 3 ? s + n + '/3' : s + n / 3; };
  window.LLL_PARTSUM = { Q: Q, BAR: BAR, NAME: NAME, third: third,
    /* L: letters, small for quarks, capital for antiquarks */
    compose: function (L) {
      var n = 0, a = 0, ch = 0, st = 0; L.forEach(function (q) { var l = q.toLowerCase(), s = q === l ? 1 : -1; if (s > 0) n++; else a++; ch += s * Q[l]; if (l === 's') st -= s; }); var neutral = L.length > 1 && (n - a) % 3 === 0, t = !L.length ? 'none' : L.length === 1 ? 'alone' : !neutral ? 'coloured' : n === 1 && a === 1 ? 'meson' : n === 3 && !a ? 'baryon' : a === 3 && !n ? 'antibaryon' : n === 2 && a === 2 ? 'tetraquark' : n + a === 5 ? 'pentaquark' : 'other', k = KNOWN[key(L)], sw = L.map(function (q) { return q === q.toLowerCase() ? q.toUpperCase() : q.toLowerCase(); }), w = !k && KNOWN[key(sw)];
      return { n: n, a: a, charge: ch, baryon: n - a, strange: st, neutral: neutral, type: t, known: neutral && k ? k : null, anti: neutral && w ? w : null };
    },
    /* radius in metres of a track with momentum p (GeV/c), charge q (in e) in a field B (tesla) */
    radius: function (p, q, B) { return p / (0.299792458 * Math.abs(q) * B); },
    /* how far the track leaves the straight line over L metres (sagitta) */
    sagitta: function (r, L) { return L >= 2 * r ? r : r - Math.sqrt(r * r - L * L / 4); },
    M: { e: 0.00051099895, mu: 0.1056583755, pi: 0.13957039, K: 0.493677, p: 0.93827208943 },
    beta: function (p, m) { return p / Math.sqrt(p * p + m * m); },
    /* Cherenkov angle in degrees, or 0 below the threshold */
    cone: function (beta, n) { var c = 1 / (n * beta); return c >= 1 ? 0 : Math.acos(c) * 180 / Math.PI; },
    /* layers of a collider detector: 0 tracker, 1 electromagnetic calorimeter, 2 hadron calorimeter, 3 magnet, 4 muon chambers, 5 outside. stop = where it ends; track = leaves a track in the tracker */
    LAY: { photon: { track: 0, stop: 1, q: 0 }, electron: { track: 1, stop: 1, q: -1 }, muon: { track: 1, stop: 5, q: -1 }, pion: { track: 1, stop: 2, q: 1 }, proton: { track: 1, stop: 2, q: 1 }, neutron: { track: 0, stop: 2, q: 0 }, neutrino: { track: 0, stop: 5, q: 0, ghost: 1 } }
  };
})();
