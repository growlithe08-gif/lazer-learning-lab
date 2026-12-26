/* Sums for Pulsars, Magnetars and Neutron Stars: strength of the magnet, age and power from the spin (P in seconds, D = slow-down in seconds per second), and the squeeze of a ball of matter. SI units. */
(function (root) {
  'use strict'; var G = 6.6743e-11, c = 299792458, SUN = 1.98841e30, YR = 31557600;
  root.LLL_PULSUM = {
    field: function (P, D) { return 3.2e19 * Math.sqrt(P * D) / 1e4; },              /* tesla, at the surface, the usual simple formula */
    age: function (P, D) { return P / (2 * D) / YR; },                              /* years */
    power: function (P, D) { return 4 * Math.PI * Math.PI * 1e38 * D / (P * P * P); }, /* watts, for the usual moment of inertia */
    slow: function (B, P) { return Math.pow(B * 1e4 / 3.2e19, 2) / P; },
    ball: function (M, R) { var m = M * SUN, rs = 2 * G * m / (c * c), rho = m / (4 / 3 * Math.PI * R * R * R), k = rs / R; return { rho: rho, g: k < 1 ? G * m / (R * R) / Math.sqrt(1 - k) : null, esc: k < 1 ? Math.sqrt(k) : null, rs: rs, hole: k >= 1, tooHeavy: M > 2.9 && R < 1e5, spin: 2 * Math.PI * R }; }, G: G, c: c, SUN: SUN
  };
})(typeof window !== 'undefined' ? window : globalThis);
