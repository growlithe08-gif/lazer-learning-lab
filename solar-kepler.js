/* Where the planets are on a given day. Planets: JPL "Keplerian elements for approximate positions", Table 1, valid 1800 to 2050
   (a, e, I, L, longitude of perihelion, longitude of node, then the change in each per century). Small bodies: JPL Small-Body Database
   elements at one epoch, carried forward as a plain two-body orbit. Good for a toy orrery; not for pointing a telescope. */
(function (root) {
  'use strict';
  var D = Math.PI / 180, P = {
    mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
    venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
    earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
    mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
    jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
    saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
    uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
    neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664]
  },
  /* epoch (Julian date), a, e, i, node, argument of perihelion, mean anomaly */
  S = {
    ceres: [2461200.5, 2.766, 0.0797, 10.59, 80.25, 73.29, 274.42], vesta: [2461200.5, 2.361, 0.0902, 7.14, 103.70, 151.47, 81.19], pluto: [2457588.5, 39.59, 0.2518, 17.15, 110.29, 113.71, 38.68], haumea: [2461200.5, 43.06, 0.1944, 28.21, 121.79, 240.69, 223.21],
    makemake: [2461200.5, 45.57, 0.1589, 29.03, 79.29, 297.09, 169.94], eris: [2461200.5, 67.93, 0.4382, 43.93, 36.00, 150.79, 211.77], sedna: [2461200.5, 543.7, 0.8599, 11.93, 144.51, 311.10, 358.60], halley: [2439875.5, 17.93, 0.9679, 162.19, 59.10, 112.24, 274.38], cg: [2457305.5, 3.462, 0.6409, 7.04, 50.14, 12.80, 8.86],
    bennu: [2455562.5, 1.126, 0.2037, 6.03, 2.06, 66.22, 101.70], ryugu: [2461200.5, 1.191, 0.1911, 5.87, 251.29, 211.61, 62.34], itokawa: [2461200.5, 1.324, 0.2802, 1.62, 69.07, 162.84, 170.65], arrokoth: [2461200.5, 44.05, 0.0356, 2.45, 159.04, 188.85, 310.98], achilles: [2461200.5, 5.216, 0.1481, 10.32, 316.53, 134.31, 93.31]
  };
  function jd(date) { return date.getTime() / 86400000 + 2440587.5; }
  function date(j) { return new Date((j - 2440587.5) * 86400000); }
  /* Kepler's equation M = E - e sin E, by Newton's method */
  function E(M, e) { M = ((M + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; var x = e > 0.8 ? Math.PI * (M < 0 ? -1 : 1) : M + e * Math.sin(M), i, d; for (i = 0; i < 60; i++) { d = (x - e * Math.sin(x) - M) / (1 - e * Math.cos(x)); x -= d; if (Math.abs(d) < 1e-11) break; } return x; }
  function elements(id, j) {
    var p = P[id], T = (j - 2451545) / 36525, s = S[id];
    if (p) { var v = p.slice(0, 6).map(function (q, i) { return q + p[i + 6] * T; }); return { a: v[0], e: v[1], i: v[2], node: v[5], w: v[4] - v[5], M: v[3] - v[4] }; }
    return s ? { a: s[1], e: s[2], i: s[3], node: s[4], w: s[5], M: s[6] + 0.9856076686 / Math.pow(s[1], 1.5) * (j - s[0]) } : null;
  }
  /* a point on the orbit at eccentric anomaly x: heliocentric ecliptic x, y, z in AU */
  function point(o, x) {
    var u = o.a * (Math.cos(x) - o.e), v = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(x), cw = Math.cos(o.w * D), sw = Math.sin(o.w * D), cn = Math.cos(o.node * D), sn = Math.sin(o.node * D), ci = Math.cos(o.i * D), si = Math.sin(o.i * D);
    var X = (cw * cn - sw * sn * ci) * u + (-sw * cn - cw * sn * ci) * v, Y = (cw * sn + sw * cn * ci) * u + (-sw * sn + cw * cn * ci) * v, Z = sw * si * u + cw * si * v; return { x: X, y: Y, z: Z, r: Math.sqrt(X * X + Y * Y + Z * Z) };
  }
  function at(id, j) { var o = elements(id, j); if (!o) return null; var p = point(o, E(o.M * D, o.e)); p.v = 29.7847 * Math.sqrt(2 / p.r - 1 / o.a); p.lon = Math.atan2(p.y, p.x); return p; }
  function loop(id, j, n) { var o = elements(id, j), out = []; for (var i = 0; i < n; i++) out.push(point(o, i / n * 2 * Math.PI)); return out; }
  var api = { at: at, loop: loop, point: point, elements: elements, E: E, jd: jd, date: date, planets: Object.keys(P), small: Object.keys(S), AU: 149.5978707 };
  root.LLL_KEPLER = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
