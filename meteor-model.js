/* Sums for the Meteor Showers room: the date of a solar longitude, the height of a radiant, the rate you might see, moonlight, and the path of each stream
   round the Sun. Uses solar-kepler.js and sky-model.js. Shower figures come from meteor-data.js (IMO working list for 2027). Angles in degrees.
   Rate: IMO's definition turned round, HR = ZHR x sin(height) x r^(limit - 6.5). Moonlight: Krisciunas and Schaefer (1991), with the eye's limit from the sky's brightness. */
(function (root) {
  'use strict';
  var K = root.LLL_KEPLER, M = root.LLL_SKY, D = Math.PI / 180, sin = Math.sin, cos = Math.cos, EPS = 23.4393 * D, GM = 29.7847, VE = 11.2;
  function mod(a) { return ((a % 360) + 360) % 360; }
  function sunLon(j) { return mod(K.at('earth', j).lon / D + 180); }
  /* the day in one year when the Sun reaches a longitude */
  function when(year, lon) { var j = K.jd(new Date(Date.UTC(year, 0, 1))), l0 = sunLon(j), x = j + mod(lon - l0) / 0.98565, i; for (i = 0; i < 6; i++) { var d = mod(lon - sunLon(x) + 180) - 180; x += d / 0.98565; } return x; }
  function moon(j) { var m = M.moon(j), s = M.sun(j), c = sin(m[1] * D) * sin(s[1] * D) + cos(m[1] * D) * cos(s[1] * D) * cos((m[0] - s[0]) * D), el = Math.acos(Math.max(-1, Math.min(1, c))) / D, l = mod(m[0] - s[0]); return { ra: m[0], dec: m[1], lit: (1 - cos(el * D)) / 2, el: el, wax: l < 180 }; }
  var nl = function (v) { return 34.08 * Math.exp(20.7233 - 0.92104 * v); }, mpsas = function (b) { return (20.7233 - Math.log(b / 34.08)) / 0.92104; }, eye = function (v) { return 7.93 - 5 * Math.log10(Math.pow(10, 4.316 - v / 5) + 1); }, sky = function (lim) { return 5 * (4.316 - Math.log10(Math.pow(10, (7.93 - lim) / 5) - 1)); };
  /* faintest star left when the Moon is up: base = the limit without it, el = elongation from the Sun, alt = height of the Moon; looking 60 degrees from it and 45 degrees up */
  function moonlit(base, el, alt) { if (alt <= 0) return base; var a = 180 - el, I = Math.pow(10, -0.4 * (3.84 + 0.026 * a + 4e-9 * Math.pow(a, 4))), f = Math.pow(10, 5.36) * (1.06 + 0.25) + Math.pow(10, 6.15 - 1.5), X = function (z) { return 1 / Math.sqrt(1 - 0.96 * Math.pow(sin(z * D), 2)); }, k = 0.17; var B = f * I * Math.pow(10, -0.4 * k * X(90 - alt)) * (1 - Math.pow(10, -0.4 * k * X(45))); return eye(mpsas(nl(sky(base)) + B)); }
  function rate(s, h, lim) { return h <= 0 ? 0 : s.zhr * sin(h * D) * Math.pow(s.r, lim - 6.5); }
  /* a night at one place: local mean solar time, hours from 18 to 30 (6 the next morning); j0 = the peak */
  function night(s, lat, j0, base, useMoon) { var day = Math.floor(j0 - 0.5) + 0.5, best = null, out = []; for (var h = 16; h <= 32.01; h += 0.25) { var j = day + (j0 - day < 0.5 ? -1 : 0) + h / 24, t = M.lst(j), a = M.altaz(s.ra, s.dec, lat, t), q = M.sun(j), sa = M.altaz(q[0], q[1], lat, t)[0], m = moon(j), ma = M.altaz(m.ra, m.dec, lat, t)[0], lim = useMoon === false ? base : moonlit(base, m.el, ma), dark = sa < -12, n = dark ? rate(s, a[0], lim) : 0, o = { h: h, j: j, lst: t, alt: a[0], az: a[1], sun: sa, moonAlt: ma, moon: m, lim: lim, n: n, dark: dark }; out.push(o); if (dark && (!best || n > best.n)) best = o; } return { hours: out, best: best }; }
  /* the path of a stream: it goes through the Earth's place on the peak day, comes from the radiant, and has the speed that the parent's distance a gives there */
  function stream(s, a, year) {
    var j = when(year || 2027, s.lon), e = K.at('earth', j), e2 = K.at('earth', j + 0.5), e1 = K.at('earth', j - 0.5), v = [(e2.x - e1.x), (e2.y - e1.y), (e2.z - e1.z)].map(function (q) { return q * K.AU * 1e6 / 86400; });
    var r = s.ra * D, d = s.dec * D, qx = cos(d) * cos(r), qy = cos(d) * sin(r), qz = sin(d), u = [-qx, -(qy * cos(EPS) + qz * sin(EPS)), -(-qy * sin(EPS) + qz * cos(EPS))];
    var vh = GM * Math.sqrt(2 / e.r - 1 / a), b = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], g = -b + Math.sqrt(b * b - vv + vh * vh), V = v.map(function (q, i) { return (q + g * u[i]) / GM; }), R = [e.x, e.y, e.z];
    var h = [R[1] * V[2] - R[2] * V[1], R[2] * V[0] - R[0] * V[2], R[0] * V[1] - R[1] * V[0]], hh = Math.hypot(h[0], h[1], h[2]), ev = [V[1] * h[2] - V[2] * h[1] - R[0] / e.r, V[2] * h[0] - V[0] * h[2] - R[1] / e.r, V[0] * h[1] - V[1] * h[0] - R[2] / e.r], ec = Math.hypot(ev[0], ev[1], ev[2]), node = mod(Math.atan2(h[0], -h[1]) / D), nx = cos(node * D), ny = sin(node * D), i = Math.acos(h[2] / hh) / D, w = Math.acos(Math.max(-1, Math.min(1, (nx * ev[0] + ny * ev[1]) / ec))) / D;
    return { a: a, e: ec, i: i, node: node, w: ev[2] < 0 ? 360 - w : w, q: a * (1 - ec), vg: g, vinf: Math.sqrt(g * g + VE * VE), at: e, jd: j };
  }
  function loop(o, n) { var out = []; for (var i = 0; i <= n; i++) out.push(K.point(o, i / n * 2 * Math.PI)); return out; }
  root.LLL_METEOR = { sunLon: sunLon, when: when, moon: moon, moonlit: moonlit, rate: rate, night: night, stream: stream, loop: loop, mod: mod };
})(typeof window !== 'undefined' ? window : globalThis);
