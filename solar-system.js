/* The Solar System room: live orrery and Planetary Gravity / Weight & Jump Lab. Orbital elements and surface gravities are standard published values (rounded). */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NYS = '<a class="lll-nys" href="policy.html#editorial-standard">Not in the planet file</a>';
  // name, a (AU), period (yr), g (m/s2), colour, radius px, note
  var PL = [
    ['Mercury', .387, .2408, 3.70, '#b7b1a8', 4, 'Smallest planet; no real atmosphere.'], ['Venus', .723, .6152, 8.87, '#e3c06a', 7, 'Dense carbon-dioxide atmosphere; spins backwards.'],
    ['Earth', 1, 1, 9.81, '#4f9dde', 7.5, 'Our home; one large Moon.'], ['Mars', 1.524, 1.881, 3.71, '#c9603c', 5.5, 'Cold desert with the largest volcano known.'],
    ['Jupiter', 5.203, 11.86, 24.79, '#d9a77a', 15, 'Largest planet; the Great Red Spot is a storm.'], ['Saturn', 9.537, 29.45, 10.44, '#e6d49a', 13, 'Famous for its broad ring system.'],
    ['Uranus', 19.19, 84.01, 8.87, '#8fd8dc', 9.5, 'Ice giant that rolls on its side.'], ['Neptune', 30.07, 164.8, 11.15, '#4b6fe0', 9.5, 'Farthest planet; supersonic winds.']];
  var DW = [['Ceres', 2.77, 4.60, 0.27, '#a9a39a', 3.5, 'Largest object in the asteroid belt.'], ['Pluto', 39.48, 247.9, 0.62, '#d2b79a', 3.8, 'Dwarf planet in the Kuiper belt.'],
    ['Haumea', 43.1, 283.8, 0.40, '#cfd6e6', 3.5, 'Fast-spinning, elongated dwarf planet.'], ['Makemake', 45.8, 305, 0.50, '#c9876b', 3.5, 'Bright Kuiper belt dwarf planet.'], ['Eris', 67.7, 559, 0.82, '#e6e6ef', 3.8, 'Massive dwarf planet in the scattered disc.']];
  var MOONS = [['Moon', 'Earth', 1.62], ['Io', 'Jupiter', 1.80], ['Europa', 'Jupiter', 1.31], ['Ganymede', 'Jupiter', 1.43], ['Callisto', 'Jupiter', 1.24], ['Titan', 'Saturn', 1.35], ['Triton', 'Neptune', .78]];
  var EST = { Haumea: 1, Makemake: 1 };
  var ALL = PL.concat(DW), sel = 2, simDay = 0, speed = 30, last = 0, running = !RM;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('ss-cv'), c = cv.getContext('2d'), W = cv.width, H = cv.height, CX = W / 2, CY = H / 2;
  function R(a) { return 105 * Math.log10(1 + 4 * a); }
  function shade(hex, k) { return window.LLL_ISO ? LLL_ISO.shade(hex, k) : hex; }
  function ball(x, y, r, col, o) { if (window.LLL_ISO) LLL_ISO.orb(c, x, y, r, col, o); else { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  var stars = []; for (var i = 0; i < 120; i++) stars.push([(i * 197) % W, (i * 89) % H, (i % 3) * .5 + .5]);
  function pos(b, day) { var a = 2 * Math.PI * (day / 365.25) / b[2] - Math.PI / 2, r = R(b[1]); return [CX + r * 1.7 * Math.cos(a), CY + r * .9 * Math.sin(a)]; }
  function draw() {
    c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; stars.forEach(function (s) { c.globalAlpha = .5; c.fillRect(s[0], s[1], s[2], s[2]); }); c.globalAlpha = 1;
    ALL.forEach(function (b, i) { c.strokeStyle = i === sel ? 'rgba(212,175,55,.8)' : 'rgba(150,170,230,' + (i >= PL.length ? .12 : .22) + ')'; c.lineWidth = i === sel ? 1.6 : 1; c.beginPath(); c.ellipse(CX, CY, R(b[1]) * 1.7, R(b[1]) * .9, 0, 0, 7); c.stroke(); });
    ball(CX, CY, 17, '#f4c542'); c.fillStyle = 'rgba(244,197,66,.15)'; c.beginPath(); c.arc(CX, CY, 28, 0, 7); c.fill();
    var pts = ALL.map(function (b) { return pos(b, simDay); });
    ALL.map(function (b, i) { return i; }).sort(function (a, b) { return pts[a][1] - pts[b][1]; }).forEach(function (i) {
      var b = ALL[i], p = pts[i];
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(p[0] + 2, p[1] + b[5] * .9, b[5], b[5] * .35, 0, 0, 7); c.fill();
      ball(p[0], p[1], b[5], b[4], b[0] === 'Saturn' ? { ring: '#cdb87a', bands: 1 } : (b[0] === 'Jupiter' ? { bands: 1 } : (b[0] === 'Earth' ? { land: '#4c9a5b' } : null)));
      if (i === sel) { c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.beginPath(); c.arc(p[0], p[1], b[5] + 6, 0, 7); c.stroke(); }
      c.fillStyle = i === sel ? '#D4AF37' : '#c9d0e6'; c.font = '600 11px system-ui'; c.textAlign = 'center'; if (i < PL.length || i === sel) c.fillText(b[0], p[0], p[1] - b[5] - 8);
    });
    $('ss-date').textContent = 'Simulated time: ' + (simDay / 365.25).toFixed(2) + ' years since the start';
  }
  function info() {
    var b = ALL[sel], dwarf = sel >= PL.length, moons = MOONS.filter(function (m) { return m[1] === b[0]; }).map(function (m) { return m[0]; });
    $('ss-info').innerHTML = '<h3>' + b[0] + (dwarf ? ' <small>(dwarf planet)</small>' : '') + '</h3><p>' + b[6] + '</p><dl><dt>Distance from Sun</dt><dd>' + b[1] + ' AU (mean)</dd><dt>Year length</dt><dd>' + (b[2] < 1 ? (b[2] * 365.25).toFixed(0) + ' Earth days' : b[2] + ' Earth years') + '</dd><dt>Surface gravity</dt><dd>' + (b[3] == null ? NYS : (EST[b[0]] ? '≈ ' : '') + b[3] + ' m/s² (' + (EST[b[0]] ? '≈ ' : '') + (b[3] / 9.80665).toFixed(3) + ' g)' + (EST[b[0]] ? ' <small>estimate</small>' : '')) + '</dd>' + (moons.length ? '<dt>Major moons here</dt><dd>' + moons.join(', ') + '</dd>' : '') + '</dl>';
    [].forEach.call(document.querySelectorAll('#ss-chips button'), function (x, i) { x.setAttribute('aria-pressed', i === sel); });
  }
  function pick(i) { sel = i; info(); lab(); draw(); }
  var chips = $('ss-chips'); ALL.forEach(function (b, i) { var x = document.createElement('button'); x.type = 'button'; x.textContent = b[0]; x.onclick = function () { pick(i); }; chips.appendChild(x); });
  cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height, best = -1, bd = 1e9; ALL.forEach(function (b, i) { var p = pos(b, simDay), d = Math.hypot(p[0] - mx, p[1] - my); if (d < bd) { bd = d; best = i; } }); if (bd < 30) pick(best); });
  $('ss-speed').oninput = function () { speed = Math.pow(10, +this.value / 20); $('ss-speed-out').textContent = speed < 365 ? speed.toFixed(speed < 10 ? 1 : 0) + ' days per second' : (speed / 365.25).toFixed(1) + ' years per second'; };
  $('ss-play').onclick = function () { running = !running; this.textContent = running ? '⏸ Pause' : '▶ Play'; this.setAttribute('aria-pressed', running); };
  $('ss-play').textContent = running ? '⏸ Pause' : '▶ Play';
  function loop(t) { if (running) { var dt = last ? Math.min(.1, (t - last) / 1000) : 0; simDay += speed * dt; draw(); } last = t; requestAnimationFrame(loop); }
  // Gravity lab
  function lab() {
    var kg = Math.max(1, +$('gl-kg').value || 40), jump = Math.max(1, +$('gl-jump').value || 40), g0 = 9.80665, rows = [], bodies = PL.concat(DW.filter(function (d) { return d[3] != null; }).map(function (d) { return d; }));
    var list = bodies.map(function (b) { return [b[0], b[3], DW.indexOf(b) >= 0 ? 'dwarf planet' : 'planet']; }).concat(MOONS.map(function (m) { return [m[0], m[2], 'moon of ' + m[1]]; }));
    var max = Math.max.apply(null, list.map(function (b) { return b[1]; }));
    var haz = DW.filter(function (d) { return d[3] == null; }).map(function (d) { return '<tr><td>' + d[0] + '</td><td>dwarf planet</td><td colspan="3">' + NYS + '</td></tr>'; }).join('');
    $('gl-body').innerHTML = list.map(function (b) { var wt = kg * b[1] / g0, jh = jump * g0 / b[1]; return '<tr' + (b[0] === ALL[sel][0] ? ' style="background:rgba(212,175,55,.12)"' : '') + '><td>' + b[0] + '</td><td>' + b[2] + '</td><td>' + (EST[b[0]] ? '≈ ' + b[1].toFixed(2) : b[1]) + '</td><td>' + wt.toFixed(1) + ' kg-force<div class="bar" style="width:' + Math.round(100 * b[1] / max) + '%"></div></td><td>' + (jh >= 100 ? (jh / 100).toFixed(1) + ' m' : jh.toFixed(0) + ' cm') + '</td></tr>'; }).join('') + haz;
  }
  if (!$('gl-est')) $('gl-body').closest('table').insertAdjacentHTML('afterend', '<p id="gl-est" class="ss-note"><small>Haumea (≈ 0.40 m/s², ≈ 0.041 g) and Makemake (≈ 0.50 m/s², ≈ 0.051 g) are approximate: their masses and sizes are known less precisely than the planets’, published estimates differ, and Haumea’s elongated shape means gravity varies from place to place on its surface.</small></p>');
  ['gl-kg', 'gl-jump'].forEach(function (id) { $(id).oninput = lab; });
  info(); lab(); draw(); $('ss-speed').oninput(); requestAnimationFrame(loop);
})();
