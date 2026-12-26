/* Sums for Planetary Rings: a patch of ring with small moons in it, resonance places and the Roche limit.
   The patch follows Hill's equations: x points away from the planet, y along the orbit, z up; time in units of one orbit / 2 pi. A weak drag towards circular orbits
   stands in for the gentle collisions between ring pieces. The patch starts full. Pieces that share a moon's own path would stay there for ever in this sum, so each has a small chance per step of being moved elsewhere,
   as collisions would do. Lengths in kilometres. */
(function (root) {
  'use strict';
  /* o: hw, hl = half width and half length of the patch; n pieces; moons [{x, m (Hill radius in km), y, zi (height of its own up and down path)}]; drag */
  function patch(o) {
    var n = o.n, x = new Float32Array(n), y = new Float32Array(n), z = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), vz = new Float32Array(n), seed = 12345, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, t = 0, M = o.moons, i;
    function born(i, out) { var k = 0, own = function (v) { return M.some(function (q) { return Math.abs(v - q.x) < 2.6 * q.m; }); }; do x[i] = (rnd() * 2 - 1) * o.hw; while (out && own(x[i]) && ++k < 40); y[i] = (rnd() * 2 - 1) * o.hl; z[i] = 0; vx[i] = 0; vy[i] = -1.5 * x[i]; vz[i] = 0; } for (i = 0; i < n; i++) born(i);
    function step(dt) {
      t += dt; for (var j = 0; j < M.length; j++) { M[j].y += -1.5 * M[j].x * dt; if (M[j].y > o.hl) M[j].y -= 2 * o.hl; if (M[j].y < -o.hl) M[j].y += 2 * o.hl; M[j].z = (M[j].zi || 0) * Math.sin(t); }
      for (var i = 0; i < n; i++) { var X = x[i], ax = 2 * vy[i] + 3 * X, ay = -2 * vx[i], az = -z[i]; for (j = 0; j < M.length; j++) { var q = M[j], dx = X - q.x, dy = y[i] - q.y, dz = z[i] - q.z; if (dy > o.hl) dy -= 2 * o.hl; else if (dy < -o.hl) dy += 2 * o.hl; var r2 = dx * dx + dy * dy + dz * dz, soft = q.m * q.m * 0.09, h = q.m; if (r2 > h * h * 900) continue; r2 += soft; var f = 3 * h * h * h / (r2 * Math.sqrt(r2)); ax -= f * dx; ay -= f * dy; az -= f * dz; }
        var d = o.drag; ax -= d * vx[i]; ay -= d * (vy[i] + 1.5 * X); az -= d * vz[i]; vx[i] += ax * dt; vy[i] += ay * dt; vz[i] += az * dt; x[i] += vx[i] * dt; y[i] += vy[i] * dt; z[i] += vz[i] * dt; if (y[i] > o.hl) y[i] -= 2 * o.hl; else if (y[i] < -o.hl) y[i] += 2 * o.hl; if (Math.abs(x[i]) > o.hw * 1.12) born(i, true); else for (j = 0; j < M.length; j++) if (Math.abs(x[i] - M[j].x) < 2.2 * M[j].m && rnd() < dt * 0.02) { born(i, true); break; } }
    }
    /* clear lane round x0: from the moon outwards to the first 2 km that hold at least half of the average count */
    function gap(x0) { var w = 1, B = Math.ceil(2 * o.hw / w), c = new Float32Array(B), avg = n / (2 * o.hw), i; for (i = 0; i < n; i++) { var b = Math.floor((x[i] + o.hw) / w); if (b >= 0 && b < B) c[b]++; } var k = Math.floor((x0 + o.hw) / w), lo = k, hi = k; while (lo > 1 && c[lo] + c[lo - 1] < avg) lo--; while (hi < B - 2 && c[hi] + c[hi + 1] < avg) hi++; return (hi - lo) * w; }
    return { x: x, y: y, z: z, n: n, moons: M, step: step, gap: gap, time: function () { return t; }, o: o };
  }
  /* Hill radius (km) of a small moon: a in km, mass ratio to the planet */
  function hill(a, mu) { return a * Math.cbrt(mu / 3); }
  /* a ring piece that goes round p times while the moon goes round q times */
  function res(a, p, q) { return a * Math.pow(q / p, 2 / 3); }
  /* fluid Roche limit in planet radii */
  function roche(rp, rm) { return 2.44 * Math.cbrt(rp / rm); }
  root.LLL_RINGSUM = { patch: patch, hill: hill, res: res, roche: roche };
})(typeof window !== 'undefined' ? window : globalThis);
