/* Zoo soundscape (T37). Every sound is made on the spot with Web Audio, there are no recordings: a murmuring crowd, water, wind, birdsong and
   simple animal calls by body plan. They are impressions, not recordings of the real animals. Nothing plays before the visitor's first key press or tap,
   the switch turns everything off, and the choice is remembered. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  var ctx = null, out, bus = {}, on = true, seen = true, groups = [], info = {}, timer = null, NB = null, btn = null;
  try { on = localStorage.getItem('lll_zoo_sound') !== 'off'; } catch (e) {}
  var r = Math.random, rr = function (a, b) { return a + (b - a) * r(); };
  function noiseBuf() { if (NB) return NB; NB = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); var d = NB.getChannelData(0), l = 0; for (var i = 0; i < d.length; i++) { l = l * .97 + (r() * 2 - 1) * .03; d[i] = l * 9; } return NB; }
  function white() { var b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; }
  function loop(buf, type, f, q, gain) { var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out); s.start(0, r()); g.max = gain; return { g: g, f: fl }; }
  function env(g, t, a, peak, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  /* one voiced sound: pitch follows a list of [time, Hz], through a mouth-like filter */
  function voice(t, type, f, a, d, peak, o) {
    o = o || {}; var s = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.type = type; s.frequency.setValueAtTime(f[0][1], t); f.slice(1).forEach(function (q) { s.frequency.exponentialRampToValueAtTime(Math.max(20, q[1]), t + q[0]); });
    fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.f0 || 2400, t); if (o.f1) fl.frequency.exponentialRampToValueAtTime(o.f1, t + a + d); fl.Q.value = o.q || .8; env(g, t, a, peak, d);
    if (o.vib) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + a + d + .1); }
    s.connect(fl); fl.connect(g); if (p) { p.pan.value = o.pan || 0; g.connect(p); p.connect(out); } else g.connect(out); s.start(t); s.stop(t + a + d + .1);
  }
  function hiss(t, f, q, a, d, peak, pan) { var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bus.white; s.loop = true; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q; env(g, t, a, peak, d); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, r() * .5); s.stop(t + a + d + .1); }
  var CALL = {
    cat: function (t, v, p) { voice(t, 'sawtooth', [[0, 70], [.35, 118], [1.3, 58]], .25, 1.1, .3 * v, { f0: 420, f1: 240, q: 3, vib: [24, 14], pan: p }); hiss(t, 320, 1.2, .25, 1.0, .16 * v); },
    canid: function (t, v, p, w) { if (w) voice(t, 'triangle', [[0, 260], [.6, 470], [1.6, 440], [2.4, 300]], .4, 2.0, .17 * v, { f0: 1500, vib: [5, 6], pan: p }); else for (var i = 0; i < 2; i++) voice(t + i * .3, 'sawtooth', [[0, 330], [.05, 460], [.14, 210]], .012, .14, .2 * v, { f0: 1700, q: 2, pan: p }); },
    pachy: function (t, v, p) { voice(t, 'sawtooth', [[0, 320], [.25, 620], [.8, 540], [1.1, 300]], .1, 1.0, .15 * v, { f0: 2600, f1: 900, q: 2, vib: [31, 45], pan: p }); },
    bear: function (t, v, p) { voice(t, 'sawtooth', [[0, 86], [.3, 104], [1, 66]], .15, .85, .24 * v, { f0: 480, f1: 260, q: 2, vib: [18, 9], pan: p }); },
    hoof: function (t, v, p) { voice(t, 'sawtooth', [[0, 170], [.2, 205], [.75, 150]], .09, .7, .13 * v, { f0: 720, q: 3, vib: [9, 7], pan: p }); },
    primate: function (t, v, p) { for (var i = 0; i < 5; i++) voice(t + i * .24, 'triangle', [[0, 280 + i * 45], [.09, 520 + i * 60], [.2, 330 + i * 40]], .03, .17, (.1 + i * .02) * v, { f0: 1800, pan: p }); },
    seal: function (t, v, p) { for (var i = 0; i < 3; i++) voice(t + i * .34, 'sawtooth', [[0, 240], [.08, 300], [.22, 210]], .02, .2, .15 * v, { f0: 1000, q: 4, vib: [42, 24], pan: p }); },
    penguin: function (t, v, p) { for (var i = 0; i < 6; i++) voice(t + i * .13, 'square', [[0, 420], [.08, 360]], .01, .08, .05 * v, { f0: 1400, q: 5, pan: p }); },
    bird: function (t, v, p) { var f = rr(2200, 4200), n = 2 + (r() * 5 | 0); for (var i = 0; i < n; i++) voice(t + i * rr(.09, .17), 'sine', [[0, f], [.04, f * rr(1.1, 1.5)], [.09, f * rr(.75, 1)]], .008, .08, .06 * v, { f0: 9000, pan: p }); },
    raptor: function (t, v, p) { voice(t, 'sawtooth', [[0, 2100], [.15, 2700], [.75, 1500]], .03, .7, .05 * v, { f0: 3800, q: 2, pan: p }); },
    frog: function (t, v, p) { for (var i = 0; i < 3; i++) voice(t + i * .28, 'square', [[0, 210], [.12, 260]], .02, .13, .06 * v, { f0: 900, q: 5, vib: [55, 40], pan: p }); },
    bug: function (t, v, p) { for (var i = 0; i < 5; i++) hiss(t + i * .11, 5200, 18, .01, .06, .06 * v, p); },
    whale: function (t, v, p) { voice(t, 'sine', [[0, 180], [1.1, 420], [2.4, 150]], .6, 2.0, .17 * v, { f0: 900, vib: [4, 8], pan: p }); },
    croc: function (t, v, p) { voice(t, 'sawtooth', [[0, 48], [.6, 60], [1.3, 40]], .3, 1.1, .3 * v, { f0: 220, q: 2, vib: [15, 6], pan: p }); },
    dino: function (t, v, p) { voice(t, 'sawtooth', [[0, 58], [.5, 96], [1.8, 44]], .3, 1.6, .3 * v, { f0: 520, f1: 200, q: 3, vib: [13, 9], pan: p }); }
  };
  CALL.wader = CALL.ratite = CALL.bird; CALL.octo = CALL.fish = CALL.shark = null; CALL.bat = function (t, v, p) { for (var i = 0; i < 6; i++) voice(t + i * .07, 'sine', [[0, 5200], [.03, 3400]], .004, .03, .035 * v, { f0: 9000, pan: p }); };
  function call(q, v) { var a = q[4], f = CALL[a]; if (!f) return; if (a === 'cat' && !/tiger|lion|leopard|jaguar|panther/i.test(q[1])) { voice(ctx.currentTime + .05, 'triangle', [[0, 480], [.18, 760], [.55, 420]], .08, .45, .08 * v, { f0: 2000 }); return; } f(ctx.currentTime + .05, v, rr(-.6, .6), /wolf|coyote|dingo|jackal/i.test(q[1])); }
  /* a murmur of people: short vowel-like syllables on many voices, too soft and mixed to make out words */
  function syllable() { var t = ctx.currentTime + r() * .3, f = rr(105, 260), n = 2 + (r() * 5 | 0), p = rr(-.8, .8); for (var i = 0; i < n; i++) voice(t + i * rr(.15, .23), 'sawtooth', [[0, f * rr(.9, 1.1)], [.12, f * rr(.85, 1.15)]], .03, .1, .016, { ft: 'bandpass', f0: rr(420, 1500), q: 4, pan: p }); }
  function start() {
    if (ctx || !on) return; ctx = new AC(); out = ctx.createGain(); out.gain.value = 0; var comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination); bus.white = white();
    bus.crowd = loop(noiseBuf(), 'bandpass', 520, .8, .05); bus.water = loop(bus.white, 'bandpass', 1500, .5, .035); bus.fall = loop(noiseBuf(), 'lowpass', 900, .3, .05); bus.wind = loop(noiseBuf(), 'lowpass', 260, .4, .09);
    var n = 0; timer = setInterval(function () { if (ctx.state !== 'running' || !on || !seen || document.hidden) return; n++; var t = ctx.currentTime, set = function (b, v) { b.g.gain.setTargetAtTime(b.g.max * v, t, 1.2); };
      set(bus.crowd, info.plaza ? 1 : .35); set(bus.water, info.water ? 1 : .04); set(bus.fall, info.water ? 1 : .05); set(bus.wind, .5 + .5 * Math.sin(t * .13)); bus.crowd.f.frequency.setTargetAtTime(430 + 220 * r(), t, .5);
      if (r() < (info.plaza ? .75 : .3)) syllable(); if (r() < .16) CALL.bird(t, .7, rr(-.9, .9));
      if (n % 9 === 0 && groups.length) { var g = groups[Math.min(groups.length - 1, r() * r() * groups.length | 0)], q = g[r() * g.length | 0]; if (q) call(q, groups.indexOf(g) === 0 ? 1 : .5); } }, 480);
    fade();
  }
  function fade() { if (ctx) out.gain.setTargetAtTime(on && seen && !document.hidden ? .8 : 0, ctx.currentTime, .25); if (btn) { btn.textContent = on ? '🔊 Zoo sounds: on' : '🔇 Zoo sounds: off'; btn.setAttribute('aria-pressed', String(on)); } }
  document.addEventListener('visibilitychange', fade);
  window.LLL_ZOO_SOUND = {
    near: function (g, i) { groups = g; info = i || {}; },
    call: function (row) { if (ctx && on) call(row, 1); },
    /* a single call without the soundscape, for a profile; false for animals that make no call here */
    hush: function () { if (out) { out.gain.cancelScheduledValues(0); out.gain.value = 0; } },
    voiced: function (row) { return !!CALL[row[4]]; },
    solo: function (row) { if (!CALL[row[4]]) return false; if (!ctx) { ctx = new AC(); out = ctx.createGain(); var comp = ctx.createDynamicsCompressor(); out.connect(comp); comp.connect(ctx.destination); bus.white = white(); } if (ctx.state === 'suspended') ctx.resume(); out.gain.cancelScheduledValues(0); out.gain.value = 0.9; call(row, 1); return true; },
    playing: function () { return !!(ctx && ctx.state === 'running' && on); },
    mount: function (stage, box) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'zw-sound'; box.appendChild(btn); fade();
      btn.addEventListener('click', function () { on = !on; try { localStorage.setItem('lll_zoo_sound', on ? 'on' : 'off'); } catch (e) {} if (on) start(); if (ctx && ctx.state === 'suspended') ctx.resume(); fade(); });
      ['pointerdown', 'keydown'].forEach(function (n) { stage.addEventListener(n, function () { start(); }, { once: true }); });
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; fade(); }, { threshold: .15 }).observe(stage);
    }
  };
})();
