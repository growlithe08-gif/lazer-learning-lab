/* Sums for Gravitational Waves: the sweep of two bodies that spiral together (first-order chirp), its strength, and a two-arm interferometer. SI units. */
(function (root) {
  'use strict';
  var G = 6.6743e-11, c = 299792458, SUN = 1.98841e30, TS = G * SUN / (c * c * c), MPC = 3.0857e22;
  function chirpMass(a, b) { return Math.pow(a * b, 0.6) / Math.pow(a + b, 0.2); }
  /* frequency of the wave tau seconds before the end, for a chirp mass in Suns as seen here (stretched by the growth of space) */
  function freq(tau, mc) { return Math.pow(5 / (256 * tau), 0.375) * Math.pow(mc * TS, -0.625) / Math.PI; }
  function timeLeft(f, mc) { return 5 / 256 * Math.pow(mc * TS, -5 / 3) * Math.pow(Math.PI * f, -8 / 3); }
  /* the last steady orbit, where the simple sum stops being any good */
  function fLast(M) { return 1 / (Math.pow(6, 1.5) * Math.PI * M * TS); }
  /* ring of the new black hole (simple fit for spin 0.68) */
  function fRing(M) { return 0.085 / (M * TS); }
  /* strength for the best direction */
  function strain(f, mc, mpc) { return 4 * Math.pow(mc * TS, 5 / 3) * Math.pow(Math.PI * f, 2 / 3) * c / (mpc * MPC); }
  /* a whole signal from frequency f0 on: samples of [t, h, f]; o = { a, b, z, d } */
  function signal(o, f0, n) { var z = 1 + (o.z || 0), mc = chirpMass(o.a, o.b) * z, M = (o.a + o.b) * z, f1 = fLast(M), nb = o.b < 3, fe = nb ? f1 : fRing(M), T = timeLeft(f0, mc), t1 = timeLeft(f1, mc), P = [], ph = 0, i, dur = T - t1, tail = nb ? 0 : 6 / fe, tot = dur + tail, hs = 0, last = 0; for (i = 0; i <= n; i++) { var t = i / n * tot, f, h, tau = T - t; if (t <= dur) { f = freq(tau, mc); h = strain(f, mc, o.d); hs = h; } else { var u = (t - dur) * fe; f = f1 + (fe - f1) * Math.min(1, u); h = hs * 1.6 * Math.min(1, 0.625 + u) * Math.exp(-Math.max(0, u - 0.6) * 1.3); } if (i) ph += 2 * Math.PI * f * (t - last); last = t; P.push([t, h * Math.cos(ph), f, h]); } return { pts: P, T: tot, merge: dur, mc: mc, f1: f1, fe: fe, peak: hs, turns: ph / (4 * Math.PI) }; }
  root.LLL_WAVESUM = { chirpMass: chirpMass, freq: freq, timeLeft: timeLeft, fLast: fLast, fRing: fRing, strain: strain, signal: signal, SUN: SUN, LAMBDA: 1064e-9 };
})(typeof window !== 'undefined' ? window : globalThis);
