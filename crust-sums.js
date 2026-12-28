/* Sums for Elements in Earth's Crust and for Goldschmidt's Classification and Ore Deposits. Table: crust-tables-data.js (LLL_CRUSTTAB). No page code. */
(function () {
  'use strict'; if (!window.LLL_CRUSTTAB && typeof require === 'function') require('./crust-tables-data.js');
  var T = window.LLL_CRUSTTAB, I = {}, m = {}; if (!T) return; T.cols.forEach(function (c, i) { I[c] = i; }); T.rows.forEach(function (r) { m[r[0]] = r; });
  var BIG = ['O', 'Si', 'Al', 'Fe', 'Ca', 'Na', 'Mg', 'K', 'Ti'], ppm = function (s, w) { return m[s] ? m[s][I[w]] : null; }, mass = function (s) { return m[s][I.mass]; };
  window.LLL_CRUSTSUM = {
    BIG: BIG, el: m, ppm: ppm, mass: mass, name: function (s) { return m[s][2]; }, cls: function (s) { return m[s][3]; }, all: T.rows.map(function (r) { return r[0]; }),
    /* shares of the nine big ones in per cent: how = 'm' by mass (of the whole rock), 'a' by atoms, 'v' by room taken, counting every ion as a ball with Shannon's radius */
    share: function (w, how) { var v = BIG.map(function (s) { return how === 'm' ? ppm(s, w) / 1e4 : ppm(s, w) / mass(s) * (how === 'v' ? Math.pow(T.ion[s], 3) : 1); }), t = how === 'm' ? 100 : v.reduce(function (a, b) { return a + b; }, 0); return v.map(function (x) { return x / t * 100; }); },
    /* each silicon has 4 corners; a corner shared by two tetrahedra counts half */
    oxy: function (shared) { return 4 - shared / 2; },
    /* what is left in mantle and crust after the core formed, against meteorites, counted beside aluminium, which stays in rock */
    left: function (s) { var a = ppm(s, 'bse'), c = ppm(s, 'ch'); return a && c ? (a / c) / (ppm('Al', 'bse') / ppm('Al', 'ch')) : null; },
    /* share of an element in the core, when metal takes D times as much of it as rock does and the core is the part f of the whole mass */
    core: function (D, f) { return D * f / (D * f + 1 - f); },
    rock: function (grams, p) { return grams / p; }, /* tonnes of rock for so many grams at p parts per million */
    /* sinking speed of a grain in water, m/s: d in metres, density in kg/m3 (Ferguson and Church, 2004, for natural grains) */
    fall: function (d, rho) { var R = (rho - 1000) / 1000, g = 9.81; return R * g * d * d / (18 * 1.0e-6 + Math.sqrt(0.75 * R * g * d * d * d)); }
  };
})();
