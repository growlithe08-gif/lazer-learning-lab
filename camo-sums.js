/* Sums for Camouflage, Mimicry and Warning Signals. No page code. */
(function () {
  'use strict';
  var E = {
    /* share of birds that keep away when the part r of all with this look is harmless; a toy curve: a sting counts three times as much as a meal */
    trust: function (r) { var c = 3; return (1 - r) * c / ((1 - r) * c + r); },
    /* Mueller 1879: n victims teach the birds; a1 and a2 animals of two defended kinds. Alone each loses n; with one look they share the loss by numbers */
    share: function (n, a1, a2) { return [a1 * n / (a1 + a2), a2 * n / (a1 + a2)]; },
    /* one generation of peppered moths: p = share of the dark gene (dominant), w = how many light moths survive for each dark one */
    step: function (p, w) { var q = 1 - p, m = 1 - q * q + q * q * w; return (p * p + p * q) / m; }, dark: function (p) { return 1 - (1 - p) * (1 - p); }, gene: function (d) { return 1 - Math.sqrt(1 - d); },
    moths: function (d0, w, years) { var p = E.gene(d0), L = [d0], i; for (i = 0; i < years; i++) { p = E.step(p, w); L.push(E.dark(p)); } return L; },
    /* brightness of a round body under light from above, u = -1 belly .. 1 back; k = how strongly the coat is shaded the other way, 0..1 */
    look: function (u, k) { var light = 0.35 + 0.65 * (u + 1) / 2, coat = 1 - k * (0.65 * (u + 1) / 2) / light; return light * coat; },
    /* how far a shadow reaches for a body of height 1 when the light stands at a degrees */
    shadow: function (a) { var r = Math.min(a, 180 - a) * Math.PI / 180; return Math.min(6, 1 / Math.tan(Math.max(0.05, r))); }
  };
  window.LLL_CAMOSUM = E;
})();
