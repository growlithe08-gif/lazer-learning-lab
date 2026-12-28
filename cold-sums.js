/* Sums for the rooms about conducting heat and about great cold: rods in air, touch, walls, slow atoms, Bose condensation, pumping on helium. Used by conduct-room.js, cold-room.js and room3d-conduct.js. */
(function () {
  'use strict'; var kB = 1.380649e-23, hb = 1.054571817e-34, u = 1.66053906892e-27, PI = Math.PI;
  /* thin rod, one end held at Tb, the rest losing heat to air at Ta: k W/(m K), d diameter, L length in metres, h loss W/(m2 K); steady temperature at x */
  var rod = function (k, x, L, d, Tb, Ta, h) { var m = Math.sqrt(4 * (h || 10) / (k * d)); return Ta + (Tb - Ta) * Math.cosh(m * (L - x)) / Math.cosh(m * L); };
  /* how far along the rod wax melts at Tm */
  var melt = function (k, L, d, Tb, Ta, Tm, h) { if (rod(k, L, L, d, Tb, Ta, h) >= Tm) return L; var a = 0, b = L, i, c; for (i = 0; i < 40; i++) { c = (a + b) / 2; if (rod(k, c, L, d, Tb, Ta, h) > Tm) a = c; else b = c; } return a; };
  var eff = function (k, rho, c) { return Math.sqrt(k * rho * c); }, touch = function (e1, T1, e2, T2) { return (e1 * T1 + e2 * T2) / (e1 + e2); };
  /* layers [[thickness m, k] or [0, 0, R]], with the thin air skins inside and outside */
  var wall = function (L) { var R = 0.13 + 0.04; L.forEach(function (q) { R += q[2] != null ? q[2] : q[0] / q[1]; }); return { R: R, U: 1 / R }; };
  var speed = function (T, m) { return Math.sqrt(3 * kB * T / (m * u)); }, bec = function (n, m) { return 2 * PI * hb * hb / (m * u * kB) * Math.pow(n / 2.612375, 2 / 3); }, wave = function (T, m) { return hb * 2 * PI / Math.sqrt(2 * PI * m * u * kB * T); };
  window.LLL_COLDSUM = { kB: kB, rod: rod, melt: melt, eff: eff, touch: touch, wall: wall, speed: speed, bec: bec, wave: wave };
})();
