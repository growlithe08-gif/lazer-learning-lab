/* Sums for Telescopes in Space: sharpness of a mirror, and the pattern a point of light makes through a real aperture (a Fourier transform of its shape). */
(function (root) {
  'use strict';
  var N = 256, A = 64, cache = {}, SEC = 206264.806;
  function fft(re, im, inv) { var n = re.length, i, j = 0, k, t; for (i = 1; i < n; i++) { var b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (var L = 2; L <= n; L <<= 1) { var a = 2 * Math.PI / L * (inv ? -1 : 1), wr = Math.cos(a), wi = Math.sin(a); for (i = 0; i < n; i += L) { var cr = 1, ci = 0; for (k = 0; k < L / 2; k++) { var u = i + k, v = u + L / 2, xr = re[v] * cr - im[v] * ci, xi = re[v] * ci + im[v] * cr; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } }
  function inHex(x, y, r) { x = Math.abs(x); y = Math.abs(y); return y <= r * 0.8660254 && x * 0.8660254 + y * 0.5 <= r * 0.8660254; }
  /* is the point (x, y), in units where the mirror is 2 wide, open to light? */
  var SH = {
    plain: function (x, y) { return x * x + y * y <= 1; },
    hubble: function (x, y) { var r = Math.hypot(x, y); return r <= 1 && r >= 0.33 && Math.abs(x) > 0.022 && Math.abs(y) > 0.022; },
    webb: function (x, y) { var s = 3.32, X = x * s, Y = y * s, ok = false; for (var q = -2; q <= 2 && !ok; q++) for (var r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2 && (q || r) && inHex(X - 1.143 * q, Y - 1.32 * (r + q / 2), 0.73)) { ok = true; break; } if (!ok) return false; if (Y > 0 && Math.abs(X) < 0.07) return false; var d = Math.abs(Math.cos(0.5236) * Math.abs(X) * 0 + (Math.abs(X) * 0.866 + Y * 0.5) * 0 + (Math.abs(X) - Math.abs(Y) * 0.577)); return !(Y < 0 && d < 0.08); }
  };
  function psf(shape) { if (cache[shape]) return cache[shape]; var re = [], im = [], y, x, S = 5, f = SH[shape], sum = 0; for (y = 0; y < N; y++) { re.push(new Float64Array(N)); im.push(new Float64Array(N)); } for (y = 0; y < A; y++) for (x = 0; x < A; x++) { var c = 0; for (var i = 0; i < S; i++) for (var j = 0; j < S; j++) if (f((x + (i + 0.5) / S) / A * 2 - 1, 1 - (y + (j + 0.5) / S) / A * 2)) c++; c /= S * S; re[y][x] = c; sum += c; } for (y = 0; y < A; y++) fft(re[y], im[y]); var o = new Float64Array(N * N), cr = new Float64Array(N), ci = new Float64Array(N); for (x = 0; x < N; x++) { for (y = 0; y < N; y++) { cr[y] = re[y][x]; ci[y] = im[y][x]; } fft(cr, ci); for (y = 0; y < N; y++) o[((y + N / 2) % N) * N + (x + N / 2) % N] = (cr[y] * cr[y] + ci[y] * ci[y]) / (sum * sum); } return (cache[shape] = o); }
  root.LLL_SCOPESUM = { N: N, per: N / A, /* pixels for one wavelength / diameter */ psf: psf, theta: function (lam, D) { return 1.22 * lam / D * SEC; }, unit: function (lam, D) { return lam / D * SEC; }, open: function (s) { return SH[s]; } };
})(typeof window !== 'undefined' ? window : globalThis);
