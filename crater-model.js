/* Sums for Impact Craters on Earth. Size of the first bowl: the scaling law used by Collins, Melosh and Marcus (2005), written out as equation 1 in Johnson and
   others (2016). Final size: 1.25 times the bowl for a simple crater, and equation 2 of the same paper (Schenk and McKinnon) for a complex one.
   SI units inside; diameters in metres. The changeover sizes grow as gravity falls. */
(function (root) {
  'use strict';
  /* o: L diameter of the impactor (m), ri its density, rt density of the ground, v speed (m/s), a angle from the horizontal (degrees), g gravity, dc changeover size on Earth (m) */
  function crater(o) {
    var g = o.g || 9.81, dc = (o.dc || 3200) * 9.81 / g, tr = 1.161 * Math.cbrt(o.ri / o.rt) * Math.pow(o.L, 0.78) * Math.pow(o.v, 0.44) * Math.pow(g, -0.22) * Math.cbrt(Math.sin(o.a * Math.PI / 180)), simple = tr * 1.25, fin = simple < dc ? simple : Math.max(simple, 1.17 * Math.pow(tr, 1.13) / Math.pow(dc, 0.13)), m = Math.PI / 6 * Math.pow(o.L, 3) * o.ri, E = 0.5 * m * o.v * o.v;
    var ring = 25000 * 9.81 / g; return { transient: tr, final: fin, depth: tr / (2 * Math.SQRT2), dc: dc, ringAt: ring, type: simple < dc ? 'simple' : fin < ring ? 'complex' : 'ring', mass: m, E: E, Mt: E / 4.184e15 };
  }
  var S = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  /* shapes for the cutaway, in units of the final radius (r = 1 at the rim). They follow the usual cross-sections; heights are stretched and drawn, not computed. */
  var K = { simple: { tr: 0.86, dt: 0.62, rim: 0.12 }, complex: { tr: 0.62, dt: 0.5, rim: 0.05 }, ring: { tr: 0.56, dt: 0.52, rim: 0.035 } };
  function ejecta(r, h) { return r >= 1 ? h * Math.pow(r, -3.4) : 0; }
  function finalTop(t, r) {
    if (t === 'simple') return r < 1 ? -0.36 + 0.36 * r * r + K.simple.rim * Math.pow(r, 7) : ejecta(r, K.simple.rim);
    if (t === 'complex') { var f = -0.17 + 0.2 * Math.exp(-Math.pow(r / 0.17, 2)); if (r > 0.72) { var u = (r - 0.72) / 0.28; f = -0.17 + (0.17 + K.complex.rim) * (Math.floor(u * 3) + S(0.35, 1, u * 3 % 1)) / 3; } return r < 1 ? f : ejecta(r, K.complex.rim); }
    var q = -0.14 + 0.03 * Math.exp(-Math.pow(r / 0.12, 2)) + 0.155 * Math.exp(-Math.pow((r - 0.42) / 0.07, 2)); if (r > 0.74) { var w = (r - 0.74) / 0.26; q = -0.14 + (0.14 + K.ring.rim) * (Math.floor(w * 3) + S(0.35, 1, w * 3 % 1)) / 3; } return r < 1 ? q : ejecta(r, K.ring.rim);
  }
  /* true floor under the broken rock and melt */
  function finalFloor(t, r) { if (t === 'simple') return r < 0.93 ? Math.min(finalTop(t, r), -0.58 * (1 - Math.pow(r / 0.93, 2))) : finalTop(t, r); var x = finalTop(t, r); return r < 0.74 ? x - (t === 'complex' ? 0.075 : 0.1) * S(0.14, 0.3, r) * (1 - S(0.6, 0.74, r)) * (t === 'ring' ? 1 - 0.75 * Math.exp(-Math.pow((r - 0.42) / 0.1, 2)) : 1) : x; }
  function bowl(t, r, k) { var q = K[t], R = q.tr * Math.sqrt(k), d = q.dt * k; return r < R ? -d * (1 - r * r / R / R) : (q.rim * 1.6 + 0.05) * k * Math.pow(r / Math.max(0.01, R), -4); }
  /* u from 0 to 1: contact to 0.1, digging to 0.45, falling back and rising to 1 */
  function top(t, r, u) { if (u <= 0.1) return bowl(t, r, 0.02 * u / 0.1); if (u <= 0.45) return bowl(t, r, 0.02 + 0.98 * Math.pow(S(0.1, 0.45, u), 0.8)); var w = S(0.45, t === 'simple' ? 0.72 : 0.9, u), a = bowl(t, r, 1), b = finalTop(t, r), y = a + (b - a) * w; if (t !== 'simple') { var o = Math.sin(Math.PI * S(0.55, 0.95, u)) * (t === 'ring' ? 0.42 : 0.22); y += o * Math.exp(-Math.pow(r / (t === 'ring' ? 0.24 : 0.2), 2)); } return y; }
  function floor(t, r, u) { if (u <= 0.45) return top(t, r, u); var w = S(0.45, 0.8, u), a = top(t, r, u), g = finalTop(t, r) - finalFloor(t, r); return a - g * w; }
  /* a layer that lay at depth d before: pushed down and out by the bowl, turned up at the rim, lifted in the middle later */
  function layer(t, r, u, d) { var f = floor(t, r, u), k = u < 0.45 ? Math.pow(S(0.08, 0.45, u), 0.8) : 1, q = K[t], R = q.tr, lift = 0, w = S(0.5, 0.9, u); lift += k * q.rim * 0.8 * Math.exp(-Math.pow((r - (u < 0.45 ? R * Math.sqrt(k) : R + (1 - R) * w)) / 0.13, 2)) * Math.exp(-d * 2.4); lift -= k * (1 - (t === 'simple' ? 0.25 : 1) * w) * 0.16 * Math.exp(-Math.pow(r / R, 4)) * Math.exp(-Math.max(0, d - q.dt) * 3); if (t === 'complex') lift += w * 0.3 * Math.exp(-Math.pow(r / 0.2, 2)) * Math.exp(-d * 0.5); if (t === 'ring') lift += w * (0.24 * Math.exp(-Math.pow(r / 0.36, 4)) + 0.05 * Math.exp(-Math.pow((r - 0.42) / 0.09, 2))) * Math.exp(-d * 0.4); if (t !== 'simple') lift -= w * 0.09 * S(0.5, 0.75, r) * (1 - S(0.95, 1.03, r)) * Math.exp(-d); return Math.min(f, -d + lift); }
  root.LLL_CRATERSUM = { crater: crater, top: top, floor: floor, layer: layer, finalTop: finalTop, S: S };
})(typeof window !== 'undefined' ? window : globalThis);
