/* Sums for the two rooms about heat: warming, mixing, Debye and Einstein curves, heating at constant pressure, state of water and carbon dioxide at any temperature and pressure. Uses heat-tables-data.js.
   Used by heat-room.js, phase-room.js and room3d-heat.js. */
(function () {
  'use strict'; var H = window.LLL_HEAT, exp = Math.exp, R = 8.314462618;
  /* share of 3R: Debye 1912 and Einstein 1907, t = temperature / characteristic temperature */
  var debye = function (t) { if (t <= 0) return 0; var X = Math.min(1 / t, 40), n = 200, s = 0, i, f = function (x) { if (x < 1e-6) return x * x; var e = exp(x); return x * x * x * x * e / ((e - 1) * (e - 1)); }; for (i = 0; i <= n; i++) s += f(X * i / n) * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2); return 3 * t * t * t * s * X / n / 3; };
  var einstein = function (t) { if (t <= 0.015) return 0; var x = 1 / t, e = exp(x); return x * x * e / ((e - 1) * (e - 1)); };
  var THETA = { lead: 105, gold: 170, silver: 215, copper: 343, tungsten: 400, aluminium: 428, iron: 470, beryllium: 1440, diamond: 2230 };
  /* temperature after heat Q (joules) goes into an amount (kg or mol) that starts at T0 Celsius; stops at the first melting or boiling point */
  var warm = function (id, Q, by, amount, T0) { var s = H.sub[id], C = (by === 'mol' ? s.Cm : s.c) * amount, d = Q / C, T = T0 + d, lim = s.s === 's' ? s.Tm : s.s === 'l' ? s.Tb : null; return lim != null && T > lim ? { T: lim, d: lim - T0, stop: s.s === 's' ? 'melt' : 'boil', left: Q - C * (lim - T0) } : { T: T, d: d, stop: '', left: 0 }; };
  var mix = function (m1, c1, T1, m2, c2, T2) { return (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2); };
  var between = function (A, x, ix, iy, log) { var i, n = A.length; if (x <= A[0][ix]) return A[0][iy]; for (i = 1; i < n; i++) if (x <= A[i][ix]) { var a = A[i - 1], b = A[i], u = (x - a[ix]) / (b[ix] - a[ix] || 1); return log ? exp(Math.log(a[iy]) + (Math.log(b[iy]) - Math.log(a[iy])) * u) : a[iy] + (b[iy] - a[iy]) * u; } return A[n - 1][iy]; };
  /* boiling temperature at a pressure, pressure of boiling at a temperature: straight in 1/T against ln p */
  var inv = function (A) { return A.map(function (q) { return [1 / q[0], Math.log(q[1])]; }); }, tab = {}, sat = function (f) { return tab[f] || (tab[f] = { sat: inv(H[f].sat), sub: inv(H[f].sub.slice(1)) }); };
  var tOf = function (f, p, k) { return 1 / between(sat(f)[k || 'sat'], Math.log(p), 1, 0); }, pOf = function (f, T, k) { var A = sat(f)[k || 'sat'].slice().reverse(); return exp(between(A, 1 / T, 0, 1)); };
  var state = function (f, T, p) { var F = H[f]; if (T >= F.Tc && p >= F.pc) return 'c'; var m = between(F.melt, p, 1, 0); if (T < F.Tt) { if (p < F.pt) return p < pOf(f, T, 'sub') ? 'g' : 's'; return T < m ? 's' : 'l'; } if (p < F.pt) return 'g'; if (T < m) return 's'; if (T >= F.Tc) return 'g'; return p > pOf(f, T) ? 'l' : 'g'; };
  /* along a line of heating at constant pressure: h in kJ/kg */
  var along = function (f, i, h) { var L = H[f].iso[i].L, j; for (j = 1; j < L.length; j++) if (h <= L[j][0]) { var a = L[j - 1], b = L[j], u = (h - a[0]) / (b[0] - a[0] || 1); return { T: a[1] + (b[1] - a[1]) * u, s: a[1] === b[1] ? a[2] + b[2] : b[2], u: a[1] === b[1] ? u : null }; } var z = L[L.length - 1]; return { T: z[1], s: z[2], u: null }; };
  /* share that freezes at once when a liquid d degrees below its freezing point is disturbed */
  var flash = function (c, d, L) { return Math.min(1, c * d / L); };
  /* air pressure at a height in metres, standard atmosphere up to 11 km */
  var air = function (h) { return 101325 * Math.pow(1 - 0.0065 * h / 288.15, 5.25588); };
  window.LLL_HEATSUM = { R: R, debye: debye, einstein: einstein, THETA: THETA, warm: warm, mix: mix, between: between, tOf: tOf, pOf: pOf, state: state, along: along, flash: flash, air: air };
})();
