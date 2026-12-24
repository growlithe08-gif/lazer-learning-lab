/* Scale of the Universe Gravity Walk: walk a path from the subatomic to the observable universe; weigh yourself on other worlds. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X.Roam) return;
  var STOPS = [
    ['Quark', 'No measured size. Treated as a point particle; experiments limit it to under about 10⁻¹⁸ m.', -18],
    ['Proton', 'About 1.7 femtometres across (1.7 × 10⁻¹⁵ m).', -14.77],
    ['Hydrogen atom', 'About 10⁻¹⁰ m (roughly 0.1 nanometre).', -10],
    ['DNA double helix', 'About 2 nanometres wide.', -8.7],
    ['Red blood cell', 'About 7 to 8 micrometres across.', -5.12],
    ['A person', 'About 1.7 metres tall for an adult; people vary.', 0.23],
    ['Mount Everest', '8,849 metres above sea level (2020 Nepal and China survey).', 3.95],
    ['Earth', 'About 12,742 km across on average.', 7.1],
    ['The Sun', 'About 1.39 million km across.', 9.14],
    ['The Solar System', 'Neptune orbits about 30 AU from the Sun, so the planets span roughly 60 AU across.', 12.96],
    ['Proxima Centauri', 'The nearest star to the Sun, about 4.24 light-years away.', 16.6],
    ['The Milky Way', 'Roughly 100,000 light-years across.', 20.98],
    ['Virgo Cluster', 'A galaxy cluster about 54 million light-years away.', 23.7],
    ['Observable universe', 'About 93 billion light-years across.', 26.94]];
  var G = [['Mercury', 3.70], ['Venus', 8.87], ['Earth', 9.81], ['The Moon', 1.62], ['Mars', 3.71], ['Jupiter', 24.79], ['Saturn', 10.44], ['Uranus', 8.87], ['Neptune', 11.15], ['Pluto', 0.62], ['The Sun (surface)', 274]];
  var sec = S.mount('station-scale', S.head('🌌', 'Scale of the Universe Gravity Walk', 'Walk the path (arrows or WASD, or tap). Press E at each marker. Gas-giant gravity is at the 1-bar level.') +
    '<div class="st-bar"><strong id="sg-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="sg-bar" style="width:0"></i></span></div><div class="st-stage" id="sg-stage"><canvas id="sg-cv" aria-label="A path with 14 markers from the quark to the observable universe"></canvas></div><div class="st-out" id="sg-out" aria-live="polite">Walk to the first marker, the quark.</div><div id="sg-cmp" aria-live="polite"></div>' +
    '<h3>Weigh yourself on other worlds</h3><div class="st-bar"><label>Mass in kg <input id="sg-m" type="number" min="1" max="500" value="60" style="width:6em"></label><label>World <select id="sg-w"></select></label></div><p class="st-out" id="sg-r" aria-live="polite"></p><p class="st-note">Weight = mass × surface gravity. Mass stays the same everywhere; weight changes. Gravity values are standard published figures in m/s².</p>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  $('sg-w').innerHTML = G.map(function (g, i) { return '<option value="' + i + '">' + g[0] + '</option>'; }).join(''); $('sg-w').value = 2;
  function wt() { var m = Math.max(1, +$('sg-m').value || 0), g = G[+$('sg-w').value]; $('sg-r').textContent = 'A ' + m + ' kg person weighs about ' + (m * g[1]).toFixed(0) + ' newtons on ' + g[0] + ' (gravity ' + g[1] + ' m/s²), compared with ' + (m * 9.81).toFixed(0) + ' N on Earth.'; if (g[0] !== 'Earth') { S.add('gravity', 'worlds', g[0]); if (S.list('gravity', 'worlds').length >= 5) S.award('gravity-worlds', '⚖️', 'Cosmic scales', 'Weighed on 5 worlds'); } }
  $('sg-m').addEventListener('input', wt); $('sg-w').addEventListener('change', wt); wt();
  function paint() { var n = S.list('gravity', 'stops').length; $('sg-count').textContent = n + ' / ' + STOPS.length + ' markers'; $('sg-bar').style.width = (n / STOPS.length * 100) + '%'; }
  paint();
  var W = 2000, H = 360, SP = 135;
  function sx(i) { return 120 + i * SP; }
  var spots = STOPS.map(function (s, i) { return { id: 's' + i, x: sx(i), y: 190, r: 62, label: s[0], use: function () { var n = S.add('gravity', 'stops', s[0]); $('sg-out').innerHTML = '<strong>' + S.esc(s[0]) + '</strong> · size about 10<sup>' + s[2].toFixed(1) + '</sup> m<br>' + S.esc(s[1]); if (window.LLL_SCALE_ART) $('sg-cmp').innerHTML = window.LLL_SCALE_ART.compare(s[0], Math.pow(10, s[2])); if (n) { paint(); S.award('gravity-first', '🚶', 'First step', 'Scale of the Universe', 'Visited a marker.'); if (S.list('gravity', 'stops').length >= STOPS.length) S.award('gravity-walk', '🌌', 'Atoms to galaxies', 'Scale of the Universe Gravity Walk', 'Visited all 14 markers.'); } } }; });
  var IM = {};
  function art(n) { if (!window.LLL_SCALE_ART) return null; if (IM[n] === undefined) { var u = window.LLL_SCALE_ART.url && window.LLL_SCALE_ART.url(n), sv = u ? '' : window.LLL_SCALE_ART.svg(n, 120); if (!u && !sv) { IM[n] = null; return null; } var im = new Image(); im.onload = function () { if (typeof paint === 'function') paint(); }; im.src = u || 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); IM[n] = im; } return IM[n]; }
  function back(c) {
    c.fillStyle = '#05070f'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff44'; for (var i = 0; i < 160; i++) c.fillRect((i * 211) % W, (i * 73) % H, 2, 2);
    c.fillStyle = '#1b2440'; c.fillRect(40, 168, W - 80, 56); c.strokeStyle = '#D4AF3766'; c.setLineDash([10, 10]); c.beginPath(); c.moveTo(40, 196); c.lineTo(W - 40, 196); c.stroke(); c.setLineDash([]);
    STOPS.forEach(function (s, i) { var x = sx(i), r = 6 + (s[2] + 18) / 45 * 26, im = art(s[0]); if (im && im.complete && im.naturalWidth) { var k = 88 / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; c.drawImage(im, x - w / 2, 154 - h, w, h); } else { c.fillStyle = '#D4AF37'; c.beginPath(); c.arc(x, 110, r, 0, 7); c.fill(); } c.fillStyle = '#eaf4f8'; c.font = '600 13px system-ui'; c.textAlign = 'center'; c.fillText(s[0], x, 262); c.fillStyle = '#7f93b0'; c.font = '12px system-ui'; c.fillText('10^' + Math.round(s[2]) + ' m', x, 280); });
  }
  var R3 = window.LLL_ROOM3D, room3d = R3 && R3.scalewalk ? { mood: R3.scaleMood, camPitch: .16, camDist: 6.4, scene3d: function (k) { return R3.scalewalk(k, { stops: STOPS, sx: sx, seen: function () { return S.list('gravity', 'stops'); } }); } } : {};   /* R2: room3d-time.js */
  window.LLL_SCALE_ROAM = X.Roam.create(Object.assign({ canvas: $('sg-cv'), host: $('sg-stage'), world: { w: W, h: H }, start: { x: 60, y: 200 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 172 && y < 222; }, solids: [], npcs: [], spots: spots, drawBack: back, zoom: 1.2 }, room3d));
})();
