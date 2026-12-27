/* Sums for First into Orbit and Orbital Mechanics. Kilometres, seconds. Two bodies only: no air, no lumps in the Earth. */
(function (root) {
  'use strict'; var MU = 398600.4418, RE = 6371, sqrt = Math.sqrt, PI = Math.PI, BODY = { earth: { n: 'the Earth', mu: MU, R: RE }, sun: { n: 'the Sun', mu: 1.32712440018e11, R: 695700 } };
  function circ(r, m) { return sqrt((m || MU) / r); } function esc(r, m) { return sqrt(2 * (m || MU) / r); } function period(a, m) { return 2 * PI * sqrt(a * a * a / (m || MU)); } function vis(r, a, m) { return sqrt((m || MU) * (2 / r - 1 / a)); }
  /* a shot fired level from distance r at speed v: shape, and how far round it comes down */
  function shot(r, v, m) { m = m || MU; var E = v * v / 2 - m / r, h = r * v, e, q = v * v * r / m; e = Math.abs(q - 1); var a = Math.abs(E) < 1e-9 ? Infinity : -m / (2 * E), p = h * h / m, o = { e: e, a: a, p: p, q: q, open: q >= 2 }; if (q < 1) { o.low = a * (1 - e); o.high = r; } else { o.low = r; o.high = o.open ? Infinity : a * (1 + e); } if (o.low < RE && m === MU) { var c = (p / RE - 1) / e; o.hit = PI - Math.acos(Math.max(-1, Math.min(1, c))); o.km = o.hit * RE; } if (!o.open) o.T = period(a, m); return o; }
  function at(o, t) { return o.q < 1 ? o.p / (1 - o.e * Math.cos(t)) : o.p / (1 + o.e * Math.cos(t)); } /* t: angle from the gun */
  function hohmann(r1, r2, m) { m = m || MU; var a = (r1 + r2) / 2, d1 = Math.abs(vis(r1, a, m) - circ(r1, m)), d2 = Math.abs(circ(r2, m) - vis(r2, a, m)); return { d: [d1, d2], dv: d1 + d2, t: period(a, m) / 2, a: a, v1: circ(r1, m), v2: circ(r2, m), vp: vis(r1, a, m), va: vis(r2, a, m) }; }
  function bi(r1, r2, rb, m) { m = m || MU; var a1 = (r1 + rb) / 2, a2 = (r2 + rb) / 2, d1 = vis(r1, a1, m) - circ(r1, m), d2 = vis(rb, a2, m) - vis(rb, a1, m), d3 = vis(r2, a2, m) - circ(r2, m); return { d: [Math.abs(d1), Math.abs(d2), Math.abs(d3)], dv: Math.abs(d1) + Math.abs(d2) + Math.abs(d3), t: (period(a1, m) + period(a2, m)) / 2, a1: a1, a2: a2 }; }
  function kepler(M, e) { var E = M, i; for (i = 0; i < 12; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }
  /* after a push dv along the path at place (x, y) with speed (vx, vy) */
  function state(x, y, vx, vy, m) { m = m || MU; var r = Math.hypot(x, y), v2 = vx * vx + vy * vy, rv = x * vx + y * vy, ex = ((v2 - m / r) * x - rv * vx) / m, ey = ((v2 - m / r) * y - rv * vy) / m, e = Math.hypot(ex, ey), a = 1 / (2 / r - v2 / m); return { a: a, e: e, w: Math.atan2(ey, ex), h: x * vy - y * vx, r: r }; }
  function rocket(ve, m0, mf) { return ve * Math.log(m0 / mf); }
  root.LLL_ORB = { MU: MU, RE: RE, BODY: BODY, circ: circ, esc: esc, period: period, vis: vis, shot: shot, at: at, hohmann: hohmann, bi: bi, kepler: kepler, state: state, rocket: rocket };
})(typeof window !== 'undefined' ? window : globalThis);
