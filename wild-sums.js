/* Sums for the Conservation Pavilion and for How Animals Move. No page code. */
(function () {
  'use strict';
  var G = 9.81, E = {
    /* ---- conservation ---- */
    /* share of the species that stay when only the part a of a habitat is left: S = c A^z */
    area: function (a, z) { return Math.pow(a, z); },
    /* share of the inherited variety that is left after t generations with N breeding animals */
    variety: function (N, t) { return Math.pow(1 - 1 / (2 * N), t); },
    /* catch, mark, let go, catch again: M marked, C caught later, R of them marked (Chapman's form) */
    chapman: function (M, C, R) { return (M + 1) * (C + 1) / (R + 1) - 1; }, chapmanSD: function (M, C, R) { return Math.sqrt((M + 1) * (C + 1) * (M - R) * (C - R) / ((R + 1) * (R + 1) * (R + 2))); },
    /* herd that grows by r a year up to the room K */
    herd: function (n0, r, K, t) { return K / (1 + (K / n0 - 1) * Math.exp(-r * t)); },
    /* ---- movement ---- */
    froude: function (v, L, g) { return v * v / ((g || G) * L); }, speedAt: function (Fr, L, g) { return Math.sqrt(Fr * (g || G) * L); },
    /* length of one stride by Alexander's rule for many animals: SL/L = 2.3 Fr^0.3 */
    stride: function (v, L, g) { return 2.3 * L * Math.pow(E.froude(v, L, g), 0.3); },
    /* speed from tracks (Alexander 1976): v = 0.25 g^0.5 SL^1.67 L^-1.17 */
    track: function (SL, L) { return 0.25 * Math.sqrt(G) * Math.pow(SL, 1.67) * Math.pow(L, -1.17); },
    load: function (m, S) { return m * G / S; }, aspect: function (b, S) { return b * b / S; },
    /* slowest steady flight: lift = weight with lift number CL in air of density rho */
    slow: function (m, S, CL, rho) { return Math.sqrt(2 * m * G / ((rho || 1.2) * S * (CL || 1.5))); },
    /* free pendulum: half a swing, seconds */
    swing: function (L, g) { return Math.PI * Math.sqrt(L / (g || G)); },
    /* foot patterns: when each foot lands (share of a stride) and how long it stays down. Feet: left hind, left fore, right hind, right fore */
    GAITS: { walk: { t: [0, 0.25, 0.5, 0.75], d: 0.63 }, trot: { t: [0, 0.5, 0.5, 0], d: 0.42 }, pace: { t: [0, 0, 0.5, 0.5], d: 0.42 }, bound: { t: [0, 0.5, 0.04, 0.54], d: 0.3 }, gallop: { t: [0, 0.42, 0.13, 0.57], d: 0.24 }, hop: { t: [0, 0, 0, 0], d: 0.3 } },
    down: function (gait, foot, u) { var q = E.GAITS[gait], p = ((u - q.t[foot]) % 1 + 1) % 1; return p < q.d; }
  };
  window.LLL_WILDSUM = E;
})();
