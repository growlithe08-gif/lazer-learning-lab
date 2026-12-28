/* Sums for the two rooms about bending light: Snell's law (negative indices too), critical and Brewster angle, how much is reflected, prisms, slabs. Angles in degrees. Used by refraction-room.js, metamaterials-room.js and room3d-refraction.js. */
(function () {
  'use strict'; var R = Math.PI / 180, sin = Math.sin, cos = Math.cos, O = window.LLL_OPTICS;
  /* angle behind the boundary, or null when all light is reflected. A negative index gives a negative angle: the ray stays on its own side of the normal */
  var snell = function (a, n1, n2) { var s = n1 * sin(a * R) / n2; return Math.abs(s) > 1 ? null : Math.asin(s) / R; };
  var critical = function (n1, n2) { return n1 > n2 ? Math.asin(n2 / n1) / R : null; }, brewster = function (n1, n2) { return Math.atan(n2 / n1) / R; };
  /* reflected share for light swinging across (s) and along (p) the plane, and the mean */
  var reflect = function (a, n1, n2) { var b = snell(a, n1, n2); if (b === null) return { s: 1, p: 1, m: 1 }; var c1 = cos(a * R), c2 = cos(b * R), s = (n1 * c1 - n2 * c2) / (n1 * c1 + n2 * c2), p = (n1 * c2 - n2 * c1) / (n1 * c2 + n2 * c1); return { s: s * s, p: p * p, m: (s * s + p * p) / 2 }; };
  /* a prism with top angle A in air, light arriving at angle a: total turn, or null when it is trapped */
  var prism = function (a, n, A) { var b = snell(a, 1, n), c = A - b, d = snell(c, n, 1); return d === null ? null : { in1: b, in2: c, out: d, turn: a + d - A }; };
  /* smallest turn of a prism */
  var least = function (n, A) { var s = n * sin(A / 2 * R); return s > 1 ? null : { turn: 2 * Math.asin(s) / R - A, a: Math.asin(s) / R }; };
  /* index of a medium at a wavelength in nanometres, drawn straight between the stored ones; null outside the measured range */
  var at = function (id, nm) { var m = O.M[id], w = O.WL, l = nm / 1000, i; if (!m) return null; for (i = 0; i < w.length - 1; i++) if (l >= w[i] - 1e-6 && l <= w[i + 1] + 1e-6) { var a = m.n[i], b = m.n[i + 1]; if (a == null || b == null) return a != null && Math.abs(l - w[i]) < 1e-6 ? a : b != null && Math.abs(l - w[i + 1]) < 1e-6 ? b : null; return a + (b - a) * (l - w[i]) / (w[i + 1] - w[i]); } return null; };
  var RAY = [[440, '#6a5cff'], [486.1327, '#3aa0ff'], [532, '#3fe07a'], [589.3, '#ffd83a'], [632.8, '#ff8a3a'], [656.2725, '#ff5a3a'], [700, '#d83030']];
  /* sideways shift of a ray in a slab of thickness d */
  var shift = function (a, n, d) { var b = snell(a, 1, n); return b === null ? null : d * Math.tan(b * R); };
  window.LLL_OPTSUM = { snell: snell, critical: critical, brewster: brewster, reflect: reflect, prism: prism, least: least, at: at, D: function (id) { return O && O.M[id].n[3]; }, RAY: RAY, shift: shift, R: R };
})();
