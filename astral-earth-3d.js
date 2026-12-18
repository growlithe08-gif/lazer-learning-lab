/* T25 · Astral Earth in 3D: five toy-diorama scenes (Earth's interior, the atmosphere column, tilt and seasons,
   the Moon's phases and an orbit sandbox), drawn with three.js r128 on one shared canvas that moves to whichever tab is
   open. The 2D drawings in astral-earth.js stay as the fallback when WebGL is missing.
   Sources for the figures are listed on the page under each mode (see SRC below). Computed values use Kepler's laws
   and standard spherical-astronomy formulas; they are labelled as computed. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ea-int')) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var RE = 6371, MU = 398600.4418, TILT = 23.44, SYN = 29.530589;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- data ---------- */
  var SRC = {
    prem: 'Depth, density and pressure: Preliminary Reference Earth Model (Dziewonski &amp; Anderson, 1981). Temperatures are model estimates from the Wikipedia articles on each layer; they are less certain than the seismic figures.',
    atm: 'Temperatures and pressures to 86 km: U.S. Standard Atmosphere (1976). Gas mix: dry air by volume. Layer heights are typical; they change with latitude and season.',
    sea: 'Axial tilt 23.44°. Solar declination and day length are computed (simple formula, ignoring refraction and the Sun\u2019s disc), so real sunrise tables differ by a few minutes.',
    moon: 'Synodic month 29.53 days; sidereal month 27.32 days. Tides: the Sun\u2019s tide-raising pull is about 46% of the Moon\u2019s. Libration limits: about 7.9° in longitude and 6.7° in latitude.',
    orb: 'Period and speeds are computed from Kepler\u2019s third law and the vis-viva equation with \u03bc = 398,600 km\u00b3/s\u00b2. Distances in the scene are compressed so that low orbits and the Moon fit together.'
  };
  /* depth in km from the surface; radius = RE - depth */
  var LAYERS = [
    { id: 'crust', name: 'Crust', top: 0, bot: 35, col: '#8a6a4a', vis: .09,
      dens: '2.7 (continents) to 3.0 (ocean floor)', press: '0 to about 1', temp: 'about 15 at the surface to roughly 500\u20131,000 at the base',
      comp: 'Silicate rock: granite-like continents, basalt ocean floor. Most common elements: oxygen, silicon, aluminium, iron.',
      seis: 'P and S waves both pass. P waves travel at roughly 6\u20137 km/s.', note: 'Thickness 5\u201310 km under oceans, about 30\u201370 km under continents (35 km shown as a typical value).' },
    { id: 'asth', name: 'Asthenosphere', top: 80, bot: 200, col: '#c0603a', vis: .1,
      dens: 'about 3.3\u20133.4', press: 'about 2.5 to 6.5', temp: 'about 1,300 (close to melting)',
      comp: 'Peridotite rock (olivine, pyroxene) with a tiny fraction of melt, which makes it soft enough to flow.',
      seis: 'Seismic waves slow down here (the low-velocity zone), especially S waves.', note: 'The weak layer the tectonic plates slide over. It sits inside the upper mantle.' },
    { id: 'upper', name: 'Upper mantle', top: 35, bot: 660, col: '#b5523a', vis: 0,
      dens: 'about 3.4 to 4.0', press: 'about 1 to 24', temp: 'about 500\u2013900 near the top to about 1,600 at 660 km',
      comp: 'Peridotite: olivine, pyroxene and garnet. Olivine changes to denser crystal forms at 410 and 660 km.',
      seis: 'P waves about 8\u201310 km/s, S waves about 4.5\u20135.5 km/s; both pass.', note: 'Includes the rigid lithospheric mantle, the asthenosphere and the transition zone (410\u2013660 km).' },
    { id: 'lower', name: 'Lower mantle', top: 660, bot: 2891, col: '#8f3d2c', vis: 0,
      dens: 'about 4.4 to 5.6', press: 'about 24 to 136', temp: 'about 1,700 near the top to about 3,700 above the core (roughly 1,960\u20134,000 K)',
      comp: 'Bridgmanite (a magnesium iron silicate) and ferropericlase, squeezed into dense crystal forms.',
      seis: 'P waves up to about 13.7 km/s, S waves up to about 7.3 km/s; both pass.', note: 'Solid rock that still creeps over millions of years (mantle convection).' },
    { id: 'outer', name: 'Outer core', top: 2891, bot: 5150, col: '#e07a3c', vis: 0,
      dens: 'about 9.9 to 12.2', press: 'about 136 to 329', temp: 'about 4,000 near the mantle to about 5,200 near the inner core (roughly 4,300\u20135,500 K)',
      comp: 'Liquid iron and nickel with some lighter elements (sulfur, oxygen, silicon are candidates).',
      seis: 'S waves cannot cross a liquid, so they stop here: the S-wave shadow begins about 104\u00b0 from a quake. P waves slow to about 8 km/s and bend, leaving a P-wave shadow zone at about 104\u2013140\u00b0.', note: 'Its swirling liquid metal generates Earth\u2019s magnetic field.' },
    { id: 'inner', name: 'Inner core', top: 5150, bot: 6371, col: '#f4c542', vis: 0,
      dens: 'about 12.8 to 13.1', press: 'about 329 to 364', temp: 'about 5,100\u20135,400 (roughly 5,400\u20135,700 K, Alf\u00e8 and others 2002); a 2013 experiment on iron points nearer 6,200 K, so estimates vary',
      comp: 'Solid iron\u2013nickel alloy. It stays solid despite the heat because the pressure is so high.',
      seis: 'P waves speed up again (about 11 km/s). Very weak S waves converted from P waves have been detected crossing it.', note: 'Radius about 1,220 km, a little smaller than the Moon (1,737 km).' }
  ];
  var ATMO = [
    { id: 'tropo', name: 'Troposphere', lo: 0, hi: 12, col: '#5aa6e6', t: '+15 at sea level to about \u221256.5 at the top', p: '1,013 hPa to about 200 hPa', gas: 'Holds about 75\u201380% of the atmosphere\u2019s mass and almost all its water vapour.', ph: 'Weather, clouds, rain and snow. Airliners cruise near its top (about 10\u201312 km).', note: 'About 8 km thick over the poles and up to about 18 km over the equator.' },
    { id: 'strato', name: 'Stratosphere', lo: 12, hi: 50, col: '#3d78c2', t: 'about \u221256.5 rising to about \u22122.5 at 47\u201351 km', p: 'about 200 hPa to about 1 hPa', gas: 'Very dry. Contains the ozone layer (about 15\u201335 km).', ph: 'Ozone absorbs ultraviolet sunlight, which warms this layer from below upwards. Weather balloons burst at about 30\u201340 km.', note: 'Temperature rises with height here, so the air is stable and calm.' },
    { id: 'meso', name: 'Mesosphere', lo: 50, hi: 85, col: '#2b528f', t: 'about \u22122.5 falling to about \u221286 (the coldest air on Earth)', p: 'about 1 hPa to about 0.004 hPa', gas: 'Same nitrogen\u2013oxygen mix, but very thin.', ph: 'Most meteors burn up here. Noctilucent clouds glow at about 76\u201385 km.', note: 'Too high for balloons and too low for satellites, so it is the least explored layer.' },
    { id: 'thermo', name: 'Thermosphere', lo: 85, hi: 600, col: '#213f75', t: 'rises from about \u221286 to roughly 500\u20132,000, depending on solar activity', p: 'below 0.004 hPa', gas: 'Atomic oxygen becomes common; gases start to separate by weight.', ph: 'Auroras (about 90\u2013300 km) and the International Space Station (about 400 km).', note: 'Very hot but so thin that it would not feel hot: there are too few molecules to carry the heat.' },
    { id: 'exo', name: 'Exosphere', lo: 600, hi: 10000, col: '#16284f', t: 'not meaningful (molecules rarely collide)', p: 'practically zero', gas: 'Mostly hydrogen and helium atoms, some escaping to space.', ph: 'Many satellites orbit here. It fades gradually into space.', note: 'Its lower edge is between about 500 and 1,000 km; 600 km is used here.' }
  ];
  var STD = [[0, 15, 1013.25], [11, -56.5, 226.32], [20, -56.5, 54.75], [32, -44.5, 8.68], [47, -2.5, 1.109], [51, -2.5, 0.669], [71, -58.5, 0.0396], [84.85, -86.28, 0.00373]];

  /* ---------- shell: one renderer, five scenes ---------- */
  function webgl() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function load(src) { return new Promise(function (ok, no) { if (src.indexOf('three.min') > 0 && window.THREE) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }

  var panels = ['interior', 'atmosphere', 'seasons', 'moon', 'orbits'].map(function (id) { return $(id); });
  var oldCv = ['ea-int', 'ea-atm', 'ea-sea', 'ea-moon-cv', 'ea-orb'].map(function (id) { return $(id); });

  /* data blocks go in whether or not WebGL works */
  function dl(rows) { return '<dl class="ea3-dl">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl>'; }
  function srcLine(k) { return '<p class="ea3-src">' + SRC[k] + '</p>'; }

  /* Earth's interior info */
  var lsel = 5;
  function intInfo() {
    var L = LAYERS[lsel];
    $('ea-int-info').innerHTML = '<h3>' + L.name + '</h3>' + dl([
      ['Depth', L.top.toLocaleString() + ' to ' + L.bot.toLocaleString() + ' km below the surface'],
      ['Temperature', L.temp + ' \u00b0C'], ['Pressure', L.press + ' GPa'], ['Density', L.dens + ' g/cm\u00b3'],
      ['Made of', L.comp], ['Seismic waves', L.seis]]) + '<p>' + L.note + '</p>' + srcLine('prem');
    [].forEach.call($('ea-int-chips').querySelectorAll('[data-i]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.i === lsel)); });
    if (S.interior) S.interior.pick(lsel);
  }
  $('ea-int-chips').innerHTML = '';
  LAYERS.slice().reverse().forEach(function (L) { var i = LAYERS.indexOf(L), b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.textContent = L.name; b.onclick = function () { lsel = i; intInfo(); }; $('ea-int-chips').appendChild(b); });
  var wavesBtn = document.createElement('button'); wavesBtn.type = 'button'; wavesBtn.className = 'ea3-toggle'; wavesBtn.textContent = 'Show seismic waves'; wavesBtn.setAttribute('aria-pressed', 'false');
  wavesBtn.onclick = function () { var on = wavesBtn.getAttribute('aria-pressed') !== 'true'; wavesBtn.setAttribute('aria-pressed', String(on)); wavesBtn.textContent = on ? 'Hide seismic waves' : 'Show seismic waves'; if (S.interior) S.interior.waves(on); wavesNote.hidden = !on; };
  $('ea-int-chips').appendChild(wavesBtn);
  var wavesNote = document.createElement('p'); wavesNote.className = 'ea3-src'; wavesNote.hidden = true;
  wavesNote.innerHTML = '<b style="color:#f4c542">Gold</b> = P waves (squeeze waves, pass through solids and liquids). <b style="color:#6fe0d0">Teal</b> = S waves (shake waves, solids only). Paths are drawn straight for clarity; real rays curve as speed changes with depth. No direct waves arrive in the shadow zones.';
  $('ea-int-chips').insertAdjacentElement('afterend', wavesNote);

  /* Atmosphere info + temperature curve */
  var asel = 0;
  function tempSvg() {
    var W = 320, H = 220, x = function (t) { return 30 + (t + 100) / 130 * (W - 40); }, y = function (km) { return H - 24 - km / 90 * (H - 40); };
    var pts = STD.map(function (r) { return x(r[1]).toFixed(1) + ',' + y(r[0]).toFixed(1); }).join(' ');
    var bands = ATMO.slice(0, 3).map(function (A) { return '<rect x="30" y="' + y(Math.min(90, A.hi)) + '" width="' + (W - 40) + '" height="' + (y(A.lo) - y(Math.min(90, A.hi))) + '" fill="' + A.col + '" opacity=".25"/>'; }).join('');
    var ticks = [-80, -40, 0].map(function (t) { return '<text x="' + x(t) + '" y="' + (H - 8) + '" fill="#9aa6c8" font-size="10" text-anchor="middle">' + t + '\u00b0C</text>'; }).join('') + [0, 30, 60, 90].map(function (k) { return '<text x="24" y="' + (y(k) + 3) + '" fill="#9aa6c8" font-size="10" text-anchor="end">' + k + '</text>'; }).join('');
    return '<figure class="ea3-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Air temperature against height from 0 to 86 kilometres">' + bands + ticks +
      '<rect x="30" y="' + y(35) + '" width="' + (W - 40) + '" height="' + (y(15) - y(35)) + '" fill="none" stroke="#7bd88f" stroke-dasharray="3 3"/><text x="' + (W - 12) + '" y="' + (y(25) + 3) + '" fill="#7bd88f" font-size="10" text-anchor="end">ozone layer</text>' +
      '<polyline points="' + pts + '" fill="none" stroke="#d8b46a" stroke-width="2.5" stroke-linejoin="round"/></svg><figcaption>Temperature (gold) against height in km, U.S. Standard Atmosphere.</figcaption></figure>';
  }
  function atmInfo() {
    var A = ATMO[asel];
    $('ea-atm-info').innerHTML = '<div class="ea3-chips" role="group" aria-label="Choose a layer">' + ATMO.map(function (B, i) { return '<button type="button" data-a="' + i + '" aria-pressed="' + (i === asel) + '">' + B.name + '</button>'; }).join('') + '</div>' +
      '<div class="ea3-split"><div><h3>' + A.name + '</h3>' + dl([['Height', A.lo + ' to ' + (A.hi >= 10000 ? 'about 10,000' : A.hi) + ' km'], ['Temperature', A.t + ' \u00b0C'], ['Pressure', A.p], ['Air', A.gas], ['What happens here', A.ph]]) + '<p>' + A.note + '</p></div>' + tempSvg() + '</div>' +
      '<h3 class="ea3-h">What the air is made of</h3>' + dl([['Nitrogen (N\u2082)', '78.08%'], ['Oxygen (O\u2082)', '20.95%'], ['Argon (Ar)', '0.93%'], ['Carbon dioxide (CO\u2082)', 'about 0.04% (about 420 parts per million and rising)'], ['Water vapour', '0 to about 4%, almost all in the troposphere']]) +
      '<h3 class="ea3-h">Height markers</h3>' + dl([['Mount Everest', '8.85 km'], ['Airliner cruise', 'about 10\u201312 km'], ['Ozone layer', 'about 15\u201335 km'], ['Weather balloons burst', 'about 30\u201340 km'], ['K\u00e1rm\u00e1n line', '100 km, the usual boundary of space'], ['Auroras', 'about 90\u2013300 km'], ['International Space Station', 'about 400 km']]) + srcLine('atm');
    $('ea-atm-info').querySelectorAll('[data-a]').forEach(function (b) { b.onclick = function () { asel = +b.dataset.a; atmInfo(); }; });
    if (S.atmosphere) S.atmosphere.pick(asel);
  }

  /* Seasons: extra table */
  function decl(n) { return -TILT * Math.cos(2 * Math.PI * (n + 10) / 365); }
  function dayLen(lat, dec) { var x = -Math.tan(lat * Math.PI / 180) * Math.tan(dec * Math.PI / 180); return x >= 1 ? 0 : x <= -1 ? 24 : 2 * Math.acos(x) * 180 / Math.PI / 15; }
  function hm(h) { if (h <= 0) return '0 h (polar night)'; if (h >= 24) return '24 h (midnight sun)'; var H = Math.floor(h), M = Math.round((h - H) * 60); if (M === 60) { H++; M = 0; } return H + ' h ' + M + ' min'; }
  var seaExtra = document.createElement('div'); seaExtra.className = 'ea3-extra'; $('ea-sea-out').parentNode.insertAdjacentElement('afterend', seaExtra);
  function seaInfo() {
    var n = +$('ea-day').value, dec = decl(n);
    var lats = [[90, 'North Pole'], [66.56, 'Arctic Circle'], [60, '60\u00b0 N'], [51.5, 'London (51.5\u00b0 N)'], [23.44, 'Tropic of Cancer'], [1.35, 'Singapore (1.35\u00b0 N)'], [0, 'Equator'], [-33.9, 'Sydney (33.9\u00b0 S)'], [-66.56, 'Antarctic Circle'], [-90, 'South Pole']];
    var zone = Math.abs(dec) < .2 ? 'Near an equinox: no polar day or night anywhere.' : 'Midnight sun north of ' + (90 - Math.abs(dec)).toFixed(1) + '\u00b0' + (dec > 0 ? 'N' : 'S') + '; polar night beyond ' + (90 - Math.abs(dec)).toFixed(1) + '\u00b0' + (dec > 0 ? 'S' : 'N') + '.';
    seaExtra.innerHTML = '<h3 class="ea3-h">Day length on this date</h3><table class="ea3-tbl"><thead><tr><th scope="col">Place</th><th scope="col">Latitude</th><th scope="col">Daylight</th></tr></thead><tbody>' +
      lats.map(function (l) { return '<tr><th scope="row">' + l[1] + '</th><td>' + Math.abs(l[0]) + '\u00b0' + (l[0] > 0 ? 'N' : l[0] < 0 ? 'S' : '') + '</td><td>' + hm(dayLen(l[0], dec)) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p><b>Polar zones today:</b> ' + zone + '</p>' +
      dl([['March equinox', 'about 20 March'], ['June solstice', 'about 20\u201321 June: Sun overhead at 23.44\u00b0 N'], ['September equinox', 'about 22\u201323 September'], ['December solstice', 'about 21\u201322 December: Sun overhead at 23.44\u00b0 S'], ['Why seasons happen', 'The tilt, not the distance: Earth is closest to the Sun in early January, during the northern winter.']]) + srcLine('sea');
    if (S.seasons) S.seasons.set(n, +$('ea-lat').value);
  }
  $('ea-day').addEventListener('input', seaInfo); $('ea-lat').addEventListener('input', seaInfo);

  /* Moon */
  var moonExtra = document.createElement('div'); moonExtra.className = 'ea3-extra'; $('ea-moon-out').parentNode.insertAdjacentElement('afterend', moonExtra);
  var PH = [['New Moon', 0], ['Waxing crescent', 3.69], ['First quarter', 7.38], ['Waxing gibbous', 11.07], ['Full Moon', 14.77], ['Waning gibbous', 18.46], ['Last quarter', 22.15], ['Waning crescent', 25.84]];
  function moonInfo() {
    var d = +$('ea-moon').value, ph = 2 * Math.PI * d / SYN, lit = (1 - Math.cos(ph)) / 2;
    var tide = Math.sqrt(1 + .46 * .46 + 2 * .46 * Math.cos(2 * ph)) / 1.46;
    var tname = tide > .85 ? 'Spring tides: the Sun and Moon pull in line, so high tides are highest and low tides lowest.' : tide < .5 ? 'Neap tides: the Sun and Moon pull at right angles, so the tidal range is smallest.' : 'Between spring and neap tides.';
    var lon = 7.9 * Math.sin(2 * Math.PI * d / 27.55), lat = 6.7 * Math.sin(2 * Math.PI * d / 27.21);
    moonExtra.innerHTML = '<div class="ea3-phases" role="group" aria-label="Jump to a phase">' + PH.map(function (p) { var l = (1 - Math.cos(2 * Math.PI * p[1] / SYN)) / 2; return '<button type="button" data-d="' + p[1] + '"><span>' + p[0] + '</span><small>' + Math.round(l * 100) + '% lit</small></button>'; }).join('') + '</div>' +
      '<div class="ea3-split"><div>' + dl([['Illumination', Math.round(lit * 100) + '%'], ['Synodic month (phase to phase)', '29.53 days'], ['Sidereal month (one orbit against the stars)', '27.32 days'], ['Tidal range now', Math.round(tide * 100) + '% of the spring-tide maximum (illustrative)'], ['Tides', tname]]) + '</div><div>' +
      dl([['Libration in longitude (illustrative)', (lon >= 0 ? '+' : '') + lon.toFixed(1) + '\u00b0 of \u00b17.9\u00b0'], ['Libration in latitude (illustrative)', (lat >= 0 ? '+' : '') + lat.toFixed(1) + '\u00b0 of \u00b16.7\u00b0'], ['Why it happens', 'The Moon always turns the same face to us, but its tilted, slightly oval orbit lets us peek round the edges.'], ['Result', 'Over time about 59% of the Moon\u2019s surface can be seen from Earth.']]) + '</div></div>' + srcLine('moon');
    moonExtra.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { $('ea-moon').value = b.dataset.d; $('ea-moon').dispatchEvent(new Event('input')); }; });
    if (S.moon) S.moon.set(d, tide, lon, lat);
  }
  $('ea-moon').addEventListener('input', moonInfo);

  /* Orbits: eccentricity + inclination controls */
  var orbBox = document.createElement('div'); orbBox.className = 'ea3-extra';
  orbBox.innerHTML = '<div class="ea3-sliders"><label for="ea-ecc">Eccentricity <output id="ea-ecc-out">0.00</output></label><input id="ea-ecc" type="range" min="0" max="0.9" step="0.01" value="0">' +
    '<label for="ea-inc">Inclination <output id="ea-inc-out">51.6\u00b0</output></label><input id="ea-inc" type="range" min="0" max="180" step="0.1" value="51.6"></div><div id="ea-orb-data"></div>';
  $('ea-alt-out').insertAdjacentElement('afterend', orbBox);
  var INC = { 400: 51.6, 540: 28.5, 20200: 55, 35786: 0, 384400: 5.1 }, ECC = { 384400: 0.0549 };
  $('ea-alt-chips').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var a = +b.dataset.alt; $('ea-inc').value = INC[a] != null ? INC[a] : 0; $('ea-ecc').value = ECC[a] || 0; orbInfo(); });
  function fmtT(s) { return s < 7200 ? (s / 60).toFixed(1) + ' min' : s < 172800 ? (s / 3600).toFixed(2) + ' h' : (s / 86400).toFixed(2) + ' days'; }
  function orbInfo() {
    var hp = Math.round(Math.pow(10, +$('ea-alt').value)), e = +$('ea-ecc').value, inc = +$('ea-inc').value;
    $('ea-ecc-out').textContent = e.toFixed(2); $('ea-inc-out').textContent = inc.toFixed(1) + '\u00b0';
    var rp = RE + hp, a = rp / (1 - e), ra = a * (1 + e), T = 2 * Math.PI * Math.sqrt(a * a * a / MU);
    var vp = Math.sqrt(MU * (2 / rp - 1 / a)), va = Math.sqrt(MU * (2 / ra - 1 / a)), kind = inc < 1 ? 'equatorial' : inc > 179 ? 'equatorial, backwards (retrograde)' : Math.abs(inc - 90) < 3 ? 'polar' : inc > 90 ? 'retrograde (against Earth\u2019s spin)' : 'prograde (with Earth\u2019s spin)';
    $('ea-orb-data').innerHTML = dl([['Semi-major axis', Math.round(a).toLocaleString() + ' km (from Earth\u2019s centre)'], ['Perigee (closest)', Math.round(hp).toLocaleString() + ' km above the surface'], ['Apogee (farthest)', Math.round(ra - RE).toLocaleString() + ' km above the surface'], ['Orbital period', fmtT(T)], ['Speed at perigee', vp.toFixed(2) + ' km/s'], ['Speed at apogee', va.toFixed(2) + ' km/s'], ['Inclination', inc.toFixed(1) + '\u00b0, ' + kind]]) +
      '<h3 class="ea3-h">Earth\u2019s own orbit round the Sun</h3>' + dl([['Perihelion (closest)', 'about 147.1 million km, in early January'], ['Aphelion (farthest)', 'about 152.1 million km, in early July'], ['Eccentricity', 'about 0.0167 (nearly a circle)'], ['Average speed', 'about 29.8 km/s'], ['Sidereal year', '365.256 days']]) + srcLine('orb');
    if (S.orbits) S.orbits.set(hp, e, inc, T);
  }
  ['ea-alt', 'ea-ecc', 'ea-inc'].forEach(function (id) { $(id).addEventListener('input', orbInfo); });

  var S = {};
  intInfo(); atmInfo(); seaInfo(); moonInfo(); orbInfo();
  if (!webgl()) return;

  load('vendor/three-0.128.0/three.min.js').then(function () { return load('vendor/three-0.128.0/OrbitControls.js'); }).then(start).catch(function () { /* keep the 2D drawings */ });

  function start() {
    var T3 = window.THREE; if (!T3 || !T3.OrbitControls) return;
    var R = new T3.WebGLRenderer({ antialias: true, alpha: false });
    R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFSoftShadowMap;
    R.outputEncoding = T3.sRGBEncoding;
    var cv = R.domElement; cv.className = 'ea3-canvas'; cv.setAttribute('role', 'img'); cv.tabIndex = 0;
    var cam = new T3.PerspectiveCamera(40, 1.6, .05, 400), ctl = new T3.OrbitControls(cam, cv);
    ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false;
    var hint = document.createElement('p'); hint.className = 'ea3-hint'; hint.textContent = 'Drag to turn the diorama, scroll or pinch to zoom.';
    var cur = -1, active = null;
    var mat = function (c, o) { return new T3.MeshStandardMaterial(Object.assign({ color: c, roughness: .78, metalness: .05, flatShading: false }, o || {})); };

    function baseScene(bg) {
      var sc = new T3.Scene(); sc.background = new T3.Color(bg || '#0b1021');
      sc.add(new T3.HemisphereLight('#cfe0ff', '#2a1d10', .55));
      var key = new T3.DirectionalLight('#fff1d6', .95); key.position.set(6, 10, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = key.shadow.camera.bottom = -8; key.shadow.camera.right = key.shadow.camera.top = 8; sc.add(key);
      /* toy plinth: navy drum with a gold rim */
      var pl = new T3.Mesh(new T3.CylinderGeometry(4.6, 4.9, .5, 64), mat('#18223a')); pl.position.y = -.25; pl.receiveShadow = true; sc.add(pl);
      var rim = new T3.Mesh(new T3.TorusGeometry(4.62, .05, 8, 96), mat('#d8b46a', { metalness: .6, roughness: .35 })); rim.rotation.x = Math.PI / 2; rim.position.y = .01; sc.add(rim);
      var stars = new T3.BufferGeometry(), sp = []; for (var i = 0; i < 600; i++) { var v = new T3.Vector3().randomDirection ? new T3.Vector3().randomDirection() : new T3.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(); v.multiplyScalar(60 + Math.random() * 40); sp.push(v.x, v.y, v.z); }
      stars.setAttribute('position', new T3.Float32BufferAttribute(sp, 3)); sc.add(new T3.Points(stars, new T3.PointsMaterial({ color: '#dfe8ff', size: .25, sizeAttenuation: true })));
      return sc;
    }
    function label(text, col) {
      var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 96;
      g.font = '600 40px system-ui, sans-serif'; var w = Math.min(500, g.measureText(text).width + 36);
      g.fillStyle = 'rgba(11,16,33,.82)'; g.beginPath(); if (g.roundRect) g.roundRect(256 - w / 2, 14, w, 64, 18); else g.rect(256 - w / 2, 14, w, 64); g.fill();
      g.strokeStyle = col || '#d8b46a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#f6ead0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 47);
      var t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding;
      var s = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(2.2, .41, 1); s.renderOrder = 10; return s;
    }

    /* 1 · interior cutaway */
    function buildInterior() {
      var sc = baseScene(), g = new T3.Group(); g.position.y = 2.75; sc.add(g);
      var Rv = 2.5, rad = function (km) { return km / RE * Rv; }, meshes = [];
      /* visual radii: thin outer layers are drawn thicker so they can be seen */
      var edges = [{ L: 0, ro: Rv, ri: Rv - .12 }, { L: 1, ro: Rv - .2, ri: Rv - .34 }, { L: 2, ro: Rv - .12, ri: rad(RE - 660) }, { L: 3, ro: rad(RE - 660), ri: rad(RE - 2891) }, { L: 4, ro: rad(RE - 2891), ri: rad(RE - 5150) }, { L: 5, ro: rad(RE - 5150), ri: 0 }];
      edges.forEach(function (E) {
        var L = LAYERS[E.L], m = mat(L.col, E.L === 1 ? { side: T3.DoubleSide, emissive: '#000000', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 } : { side: T3.DoubleSide, emissive: '#000000' }), grp = new T3.Group();
        if (E.L !== 1) { var sh = new T3.Mesh(new T3.SphereGeometry(E.ro, 64, 40, 0, Math.PI * 1.5), m); sh.castShadow = true; grp.add(sh); }
        var ring = new T3.RingGeometry(E.ri, E.ro, 64, 1, Math.PI / 2, Math.PI);
        var f1 = new T3.Mesh(ring, m), f2 = new T3.Mesh(ring, m); f2.rotation.y = -Math.PI / 2; grp.add(f1, f2);
        grp.userData = { L: E.L, m: m }; g.add(grp); meshes[E.L] = grp;
      });
      /* thin blue ocean shell and green land patches on the outer surface */
      var ocean = new T3.Mesh(new T3.SphereGeometry(Rv + .012, 64, 40, 0, Math.PI * 1.5), mat('#2f6fb0', { roughness: .4 })); g.add(ocean);
      [[.4, .6, .5], [2.2, .2, .45], [3.6, -.3, .55], [1.2, -.7, .35]].forEach(function (p) {
        var land = new T3.Mesh(new T3.SphereGeometry(p[2], 16, 12), mat('#5f9a52')); land.scale.set(1, 1, .18);
        var v = new T3.Vector3(-Math.cos(p[0]) * Math.cos(p[1]), Math.sin(p[1]), Math.sin(p[0]) * Math.cos(p[1])).multiplyScalar(Rv - .02); land.position.copy(v); land.lookAt(0, 0, 0); g.add(land);
      });
      var lab = label('', '#d8b46a'); g.add(lab);
      /* seismic rays in the cut plane z = 0 (x < 0 side), from a quake at the top */
      var rays = new T3.Group(); rays.visible = false; g.add(rays);
      var rc = rad(RE - 2891);
      for (var d = 15; d <= 180; d += 12) {
        var a = d * Math.PI / 180, end = new T3.Vector3(-Rv * Math.sin(a), Rv * Math.cos(a), .02), st = new T3.Vector3(0, Rv, .02);
        var minD = Rv * Math.cos(a / 2), hitsCore = minD < rc;
        if (d < 104 || d > 140) rays.add(new T3.Line(new T3.BufferGeometry().setFromPoints([st, end]), new T3.LineBasicMaterial({ color: '#f4c542' })));
        if (!hitsCore && d < 104) { var e2 = end.clone(); e2.z = .05; var s2 = st.clone(); s2.z = .05; s2.x -= .03; rays.add(new T3.Line(new T3.BufferGeometry().setFromPoints([s2, e2]), new T3.LineBasicMaterial({ color: '#6fe0d0' }))); }
      }
      var quake = new T3.Mesh(new T3.SphereGeometry(.09, 16, 12), new T3.MeshBasicMaterial({ color: '#ff5a4a' })); quake.position.set(0, Rv + .02, 0); rays.add(quake);
      var shadow = new T3.Mesh(new T3.RingGeometry(Rv + .04, Rv + .14, 48, 1, Math.PI / 2 + 104 * Math.PI / 180, 36 * Math.PI / 180), new T3.MeshBasicMaterial({ color: '#ff8a6a', side: T3.DoubleSide, transparent: true, opacity: .8 }));
      shadow.position.z = .03; rays.add(shadow);
      var t0 = 0;
      return { sc: sc, cam: [-6.4, 5.4, -7.2], tgt: [0, 2.6, 0], label: 'Cutaway model of Earth with a quarter removed, showing the crust, mantle, outer core and inner core',
        pick: function (i) {
          meshes.forEach(function (M, k) { if (!M) return; M.userData.m.emissive.set(k === i ? '#5a3a10' : '#000000'); M.userData.m.emissiveIntensity = k === i ? .9 : 0; });
          var E = edges.filter(function (x) { return x.L === i; })[0], r = (E.ro + E.ri) / 2;
          sc.remove(lab); g.remove(lab); lab = label(LAYERS[i].name); lab.position.set(-r * .7, r * .7 + .2, 0); g.add(lab); t0 = performance.now();
        },
        waves: function (on) { rays.visible = on; },
        tick: function (t) { if (!RM) g.rotation.y = Math.sin(t / 5000) * .25; lab.material.opacity = Math.min(1, (t - t0) / 250); }
      };
    }

    /* 2 · atmosphere column */
    function buildAtmos() {
      var sc = baseScene('#070b18'), col = new T3.Group(); sc.add(col);
      var H = 7.2, y = function (km) { return Math.log10(1 + km) / Math.log10(10001) * H; }, slabs = [];
      /* curved ground slice with mountains */
      var ground = new T3.Mesh(new T3.BoxGeometry(5.2, .3, 3.2), mat('#3f7a3f')); ground.position.y = .15; ground.receiveShadow = true; col.add(ground);
      var sea = new T3.Mesh(new T3.BoxGeometry(2, .31, 3.2), mat('#2f6fb0', { roughness: .35 })); sea.position.set(-1.6, .155, 0); col.add(sea);
      [[1.2, .8, .9], [1.9, .55, .6], [.6, .45, .5]].forEach(function (m) { var c = new T3.Mesh(new T3.ConeGeometry(m[2], m[1] + y(8.85) * (m[0] === 1.2 ? 1 : .6), 7), mat('#7a6a5a', { flatShading: true })); c.position.set(m[0], .3 + (m[1] + y(8.85) * (m[0] === 1.2 ? 1 : .6)) / 2, -.4); c.castShadow = true; col.add(c); var cap = new T3.Mesh(new T3.ConeGeometry(m[2] * .35, .25, 7), mat('#f4f6fb', { flatShading: true })); cap.position.set(m[0], c.position.y + (c.geometry.parameters.height / 2) - .1, -.4); col.add(cap); });
      ATMO.forEach(function (A, i) {
        var h = y(A.hi) - y(A.lo), m = mat(A.col, { transparent: true, opacity: .32, roughness: .3, depthWrite: false, side: T3.DoubleSide });
        var s = new T3.Mesh(new T3.BoxGeometry(4.8, h, 2.8), m); s.position.y = .3 + y(A.lo) + h / 2; col.add(s); slabs.push(s);
        var edge = new T3.LineSegments(new T3.EdgesGeometry(s.geometry), new T3.LineBasicMaterial({ color: '#9fc3ff', transparent: true, opacity: .25 })); edge.position.copy(s.position); col.add(edge);
      });
      /* ozone band, Karman line, markers */
      var oz = new T3.Mesh(new T3.BoxGeometry(4.82, y(35) - y(15), 2.82), new T3.MeshBasicMaterial({ color: '#7bd88f', transparent: true, opacity: .18, depthWrite: false })); oz.position.y = .3 + (y(15) + y(35)) / 2; col.add(oz);
      var km = new T3.Mesh(new T3.BoxGeometry(5.4, .03, 3.4), new T3.MeshBasicMaterial({ color: '#d8b46a', transparent: true, opacity: .35, depthWrite: false })); km.position.y = .3 + y(100); col.add(km);
      var lk = label('K\u00e1rm\u00e1n line \u00b7 100 km'); lk.position.set(3.4, .3 + y(100), 0); col.add(lk);
      var lo = label('Ozone layer \u00b7 15\u201335 km', '#7bd88f'); lo.position.set(3.4, .3 + y(25), 0); col.add(lo);
      var le = label('Everest \u00b7 8.85 km', '#cfd8e8'); le.position.set(3.2, .3 + y(8.85), 0); col.add(le);
      var li = label('ISS \u00b7 about 400 km', '#9fe8ff'); li.position.set(3.4, .3 + y(400), 0); col.add(li);
      /* clouds */
      for (var c = 0; c < 7; c++) { var cl = new T3.Group(); for (var k = 0; k < 4; k++) { var p = new T3.Mesh(new T3.SphereGeometry(.18 + Math.random() * .12, 12, 10), mat('#ffffff', { roughness: 1 })); p.position.set(k * .2 - .3, Math.random() * .08, Math.random() * .1); cl.add(p); } cl.position.set(-2 + Math.random() * 4, .3 + y(2 + Math.random() * 6), -1 + Math.random() * 2); col.add(cl); }
      /* airliner */
      var plane = new T3.Group(); var fus = new T3.Mesh(new T3.CylinderGeometry(.05, .05, .6, 10), mat('#e8ecf4')); fus.rotation.z = Math.PI / 2; plane.add(fus); var wing = new T3.Mesh(new T3.BoxGeometry(.16, .015, .6), mat('#cfd5e6')); plane.add(wing); plane.position.set(0, .3 + y(11), .8); col.add(plane);
      /* balloon */
      var bal = new T3.Mesh(new T3.SphereGeometry(.16, 16, 12), mat('#f2f2f2', { roughness: .3 })); bal.position.set(-1.2, .3 + y(33), .6); col.add(bal);
      /* meteors */
      var met = new T3.Group(); for (var q = 0; q < 4; q++) { var l = new T3.Mesh(new T3.CylinderGeometry(.012, .03, .5, 6), new T3.MeshBasicMaterial({ color: '#ffd27a' })); l.rotation.z = .9; l.position.set(-1.5 + q * .9, .3 + y(70 + q * 4), -.6 + q * .3); met.add(l); } col.add(met);
      /* aurora ribbon */
      var au = new T3.Mesh(new T3.PlaneGeometry(4.4, y(300) - y(90), 24, 1), new T3.MeshBasicMaterial({ color: '#6fe08f', transparent: true, opacity: .28, side: T3.DoubleSide, depthWrite: false })); au.position.set(0, .3 + (y(90) + y(300)) / 2, -1.2); col.add(au);
      /* ISS */
      var iss = new T3.Group(); var core = new T3.Mesh(new T3.BoxGeometry(.3, .08, .08), mat('#dfe3ea', { metalness: .4 })); iss.add(core); [-1, 1].forEach(function (s) { var pan = new T3.Mesh(new T3.BoxGeometry(.04, .02, .5), mat('#2b4f9e', { metalness: .3 })); pan.position.x = s * .22; iss.add(pan); }); iss.position.set(.6, .3 + y(400), .4); col.add(iss);
      return { sc: sc, cam: [7.5, 5.2, 9.5], tgt: [0, 3.6, 0], label: 'Column of air above a slice of Earth with five layers stacked by height, from troposphere to exosphere',
        pick: function (i) { slabs.forEach(function (s, k) { s.material.opacity = k === i ? .62 : .22; s.material.emissive.set(k === i ? '#203a6a' : '#000000'); }); },
        tick: function (t) { if (RM) return; plane.position.x = ((t / 6000) % 1) * 4.4 - 2.2; met.children.forEach(function (m, k) { m.position.y = .3 + y(85) - (((t / 1400) + k * .25) % 1) * (y(85) - y(60)); }); au.material.opacity = .2 + .1 * Math.sin(t / 700); iss.rotation.y = t / 3000; bal.position.y = .3 + y(33) + Math.sin(t / 900) * .05; }
      };
    }

    /* 3 · tilt and seasons orrery */
    function buildSeasons() {
      var sc = baseScene('#060914'); sc.children.forEach(function (o) { if (o.isDirectionalLight) o.intensity = .15; if (o.isHemisphereLight) o.intensity = .25; });
      var sun = new T3.Mesh(new T3.SphereGeometry(.7, 32, 24), new T3.MeshBasicMaterial({ color: '#ffd45a' })); sun.position.y = 1.6; sc.add(sun);
      var glow = new T3.Mesh(new T3.SphereGeometry(.95, 32, 24), new T3.MeshBasicMaterial({ color: '#ffb84a', transparent: true, opacity: .25 })); glow.position.copy(sun.position); sc.add(glow);
      var light = new T3.PointLight('#fff4dc', 2.2, 0, 1.2); light.position.copy(sun.position); sc.add(light);
      var OR = 3.4, track = new T3.Mesh(new T3.TorusGeometry(OR, .025, 6, 128), mat('#d8b46a', { metalness: .6, roughness: .3 })); track.rotation.x = Math.PI / 2; track.position.y = 1.6; sc.add(track);
      [[172, 'June solstice'], [355, 'December solstice'], [80, 'March equinox'], [266, 'September equinox']].forEach(function (m) { var a = Math.PI + 2 * Math.PI * (m[0] - 172) / 365, l = label(m[1]); l.scale.set(2, .38, 1); l.position.set(Math.cos(a) * (OR + .2), 2.45, Math.sin(a) * (OR + .2)); sc.add(l); var dot = new T3.Mesh(new T3.SphereGeometry(.06, 10, 8), new T3.MeshBasicMaterial({ color: '#d8b46a' })); dot.position.set(Math.cos(a) * OR, 1.6, Math.sin(a) * OR); sc.add(dot); });
      var earth = new T3.Group(), tilt = new T3.Group(); tilt.rotation.z = -TILT * Math.PI / 180; earth.add(tilt); sc.add(earth);
      var ball = new T3.Mesh(new T3.SphereGeometry(.55, 48, 32), mat('#2f6fb0', { roughness: .55 })); tilt.add(ball);
      [[.6, .3, .16], [2.4, -.2, .15], [4, .5, .17], [5.2, -.6, .11]].forEach(function (p) { var land = new T3.Mesh(new T3.SphereGeometry(p[2], 12, 10), mat('#5f9a52')); land.scale.set(1, 1, .2); land.position.set(Math.cos(p[0]) * Math.cos(p[1]), Math.sin(p[1]), Math.sin(p[0]) * Math.cos(p[1])).multiplyScalar(.545); land.lookAt(0, 0, 0); ball.add(land); });
      var axis = new T3.Mesh(new T3.CylinderGeometry(.015, .015, 1.7, 6), new T3.MeshBasicMaterial({ color: '#ffffff' })); tilt.add(axis);
      var ring = function (latDeg, col, w) { var r = .555 * Math.cos(latDeg * Math.PI / 180), t = new T3.Mesh(new T3.TorusGeometry(r, w || .008, 6, 64), new T3.MeshBasicMaterial({ color: col })); t.rotation.x = Math.PI / 2; t.position.y = .555 * Math.sin(latDeg * Math.PI / 180); tilt.add(t); return t; };
      ring(0, '#ffffff'); ring(23.44, '#7bd88f'); ring(-23.44, '#7bd88f'); ring(66.56, '#9fd8ff'); ring(-66.56, '#9fd8ff');
      var mine = ring(45, '#d8b46a', .016);
      var spin = 0;
      return { sc: sc, cam: [0, 5.6, 6.6], tgt: [0, 1.4, 0], label: 'Toy orrery: the Sun in the middle and the tilted Earth on its yearly track, lit on the side facing the Sun',
        set: function (n, lat) { var a = Math.PI + 2 * Math.PI * (n - 172) / 365; earth.position.set(Math.cos(a) * OR, 1.6, Math.sin(a) * OR); sc.remove(mine); tilt.remove(mine); mine = ring(lat, '#d8b46a', .016); },
        tick: function (t, dt) { if (!RM) { spin += dt / 1000; ball.rotation.y = spin; glow.scale.setScalar(1 + .04 * Math.sin(t / 500)); } }
      };
    }

    /* 4 · Moon phases, tides and libration */
    function buildMoon() {
      var sc = baseScene('#060914'); sc.children.forEach(function (o) { if (o.isDirectionalLight) { o.position.set(-12, 3, 0); o.intensity = 1.3; } if (o.isHemisphereLight) o.intensity = .18; });
      var sunTag = label('\u2190 sunlight from this side', '#ffd27a'); sunTag.position.set(-4.4, 3.6, 0); sunTag.scale.set(2.6, .48, 1); sc.add(sunTag);
      for (var k = -2; k <= 2; k++) { var beam = new T3.Mesh(new T3.CylinderGeometry(.01, .01, 2.4, 4), new T3.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .4 })); beam.rotation.z = Math.PI / 2; beam.position.set(-4.4, 2 + k * .35, k * .5); sc.add(beam); }
      var earth = new T3.Mesh(new T3.SphereGeometry(.75, 48, 32), mat('#2f6fb0', { roughness: .5 })); earth.position.y = 1.9; sc.add(earth);
      [[.6, .3, .2], [2.4, -.2, .18], [4, .5, .21]].forEach(function (p) { var land = new T3.Mesh(new T3.SphereGeometry(p[2], 12, 10), mat('#5f9a52')); land.scale.set(1, 1, .2); land.position.set(Math.cos(p[0]) * Math.cos(p[1]), Math.sin(p[1]), Math.sin(p[0]) * Math.cos(p[1])).multiplyScalar(.745); land.lookAt(0, 0, 0); earth.add(land); });
      var water = new T3.Mesh(new T3.SphereGeometry(.82, 48, 32), new T3.MeshStandardMaterial({ color: '#7fc4ff', transparent: true, opacity: .28, roughness: .2 })); water.position.copy(earth.position); sc.add(water);
      var MR = 3.2, orbit = new T3.Mesh(new T3.TorusGeometry(MR, .02, 6, 128), mat('#9aa6c8')); orbit.rotation.x = Math.PI / 2; orbit.position.y = 1.9; sc.add(orbit);
      var moon = new T3.Group(), mball = new T3.Mesh(new T3.SphereGeometry(.38, 40, 28), mat('#d9d4c4', { roughness: .95 })); mball.castShadow = true; moon.add(mball);
      /* dark maria on the near side (+x faces Earth after lookAt) */
      [[.2, .15, .12], [-.1, .05, .1], [.05, -.15, .09], [.18, -.05, .07]].forEach(function (m) { var s = new T3.Mesh(new T3.SphereGeometry(m[2], 12, 10), mat('#8d887c', { roughness: 1 })); s.scale.set(1, 1, .35); var v = new T3.Vector3(m[0], m[1], .36).normalize().multiplyScalar(.35); s.position.copy(v); s.lookAt(v.clone().multiplyScalar(2)); mball.add(s); });
      sc.add(moon);
      PH.forEach(function (p) { var a = Math.PI - 2 * Math.PI * p[1] / SYN, d = new T3.Mesh(new T3.SphereGeometry(.05, 10, 8), new T3.MeshBasicMaterial({ color: '#d8b46a' })); d.position.set(Math.cos(a) * MR, 1.9, Math.sin(a) * MR); sc.add(d); var l = label(p[0]); l.scale.set(1.5, .28, 1); l.position.set(Math.cos(a) * (MR + .9), 2.25, Math.sin(a) * (MR + .9)); sc.add(l); });
      var st = { d: 7.4, tide: .5, lon: 0, lat: 0 };
      function place() {
        var a = Math.PI - 2 * Math.PI * st.d / SYN, p = new T3.Vector3(Math.cos(a) * MR, 1.9, Math.sin(a) * MR); moon.position.copy(p);
        moon.lookAt(earth.position); mball.rotation.set(st.lat * Math.PI / 180, st.lon * Math.PI / 180, 0);
        water.scale.set(1 + .14 * st.tide, 1 - .05 * st.tide, 1 - .05 * st.tide); water.lookAt(p); water.rotateY(Math.PI / 2);
      }
      return { sc: sc, cam: [0, 7.2, 7.4], tgt: [0, 1.6, 0], label: 'Toy model of the Moon circling Earth with sunlight from the left; the stretched blue shell shows the tidal bulge',
        set: function (d, tide, lon, lat) { st = { d: d, tide: tide, lon: lon, lat: lat }; place(); },
        tick: function (t) { if (!RM) earth.rotation.y = t / 4000; }
      };
    }

    /* 5 · orbit sandbox */
    function buildOrbits() {
      var sc = baseScene('#060914'), Y = 1.9;
      var earth = new T3.Mesh(new T3.SphereGeometry(.6, 48, 32), mat('#2f6fb0', { roughness: .5 })); earth.position.y = Y; earth.castShadow = true; sc.add(earth);
      [[.6, .3, .17], [2.4, -.2, .15], [4, .5, .17]].forEach(function (p) { var land = new T3.Mesh(new T3.SphereGeometry(p[2], 12, 10), mat('#5f9a52')); land.scale.set(1, 1, .2); land.position.set(Math.cos(p[0]) * Math.cos(p[1]), Math.sin(p[1]), Math.sin(p[0]) * Math.cos(p[1])).multiplyScalar(.595); land.lookAt(0, 0, 0); earth.add(land); });
      var eq = new T3.Mesh(new T3.RingGeometry(.7, 4.3, 64), new T3.MeshBasicMaterial({ color: '#9fc3ff', transparent: true, opacity: .07, side: T3.DoubleSide, depthWrite: false })); eq.rotation.x = -Math.PI / 2; eq.position.y = Y; sc.add(eq);
      var plane = new T3.Group(); plane.position.y = Y; sc.add(plane);
      var path = null, sat = new T3.Group(), body = new T3.Mesh(new T3.BoxGeometry(.16, .1, .1), mat('#e8ecf4', { metalness: .4 })); sat.add(body);
      [-1, 1].forEach(function (s) { var p = new T3.Mesh(new T3.BoxGeometry(.24, .01, .12), mat('#2b4f9e', { metalness: .3 })); p.position.x = s * .21; sat.add(p); }); plane.add(sat);
      var pe = label('Perigee'), ap = label('Apogee'); pe.scale.set(1.2, .23, 1); ap.scale.set(1.2, .23, 1); plane.add(pe, ap);
      var o = { hp: 400, e: 0, i: 51.6, T: 5550 }, M = 0;
      function disp(r) { return .62 + 3.5 * Math.sqrt(Math.max(0, Math.log10(r / RE) / Math.log10(384400 * 1.1 / RE))); }
      function pos(nu) { var a = (RE + o.hp) / (1 - o.e), r = a * (1 - o.e * o.e) / (1 + o.e * Math.cos(nu)), d = disp(r); return new T3.Vector3(Math.cos(nu) * d, 0, -Math.sin(nu) * d); }
      function rebuild() {
        if (path) plane.remove(path);
        var pts = []; for (var k = 0; k <= 256; k++) pts.push(pos(k / 256 * Math.PI * 2));
        pts.pop(); path = new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts, true), 256, .028, 6, true), new T3.MeshStandardMaterial({ color: '#d8b46a', metalness: .5, roughness: .35, emissive: '#3a2a08' })); plane.add(path);
        plane.rotation.set(0, 0, 0); plane.rotateX(o.i * Math.PI / 180);
        var p0 = pos(0), p1 = pos(Math.PI); pe.position.set(p0.x, .3, p0.z); ap.position.set(p1.x, .3, p1.z); ap.visible = o.e > .02;
      }
      return { sc: sc, cam: [0, 5.6, 8.4], tgt: [0, 1.7, 0], label: 'Earth with a satellite on an orbit you can stretch and tilt; distances are compressed',
        set: function (hp, e, i, T) { o = { hp: hp, e: e, i: i, T: T }; rebuild(); },
        tick: function (t, dt) {
          if (!RM) M += dt / 1000 * (2 * Math.PI / 6) * Math.max(.25, Math.min(3, 5400 / o.T));
          var E = M; for (var k = 0; k < 8; k++) E = E - (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
          var nu = 2 * Math.atan2(Math.sqrt(1 + o.e) * Math.sin(E / 2), Math.sqrt(1 - o.e) * Math.cos(E / 2));
          sat.position.copy(pos(nu)); sat.lookAt(0, 0, 0); if (!RM) earth.rotation.y = t / 5000;
        }
      };
    }

    var builders = [buildInterior, buildAtmos, buildSeasons, buildMoon, buildOrbits];
    function size() {
      var host = cv.parentNode; if (!host) return; var w = Math.max(260, host.clientWidth - 2), h = Math.round(Math.max(300, Math.min(520, w * .56)));
      R.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
      if (active) { var f = Math.max(1, 1.55 / cam.aspect); cam.position.set(active.tgt[0] + (active.cam[0] - active.tgt[0]) * f, active.tgt[1] + (active.cam[1] - active.tgt[1]) * f, active.tgt[2] + (active.cam[2] - active.tgt[2]) * f); ctl.target.set.apply(ctl.target, active.tgt); ctl.update(); }
    }
    function mount(i) {
      if (i === cur) return; cur = i;
      if (!S[['interior', 'atmosphere', 'seasons', 'moon', 'orbits'][i]]) S[['interior', 'atmosphere', 'seasons', 'moon', 'orbits'][i]] = builders[i]();
      active = S[['interior', 'atmosphere', 'seasons', 'moon', 'orbits'][i]];
      var old = oldCv[i];
      if (i === 3) { old.classList.add('ea3-inset'); old.insertAdjacentElement('beforebegin', cv); }   /* the Moon keeps the 2D "seen from Earth" view beside the 3D model */
      else { old.hidden = true; old.insertAdjacentElement('beforebegin', cv); }
      cv.insertAdjacentElement('afterend', hint);
      cv.setAttribute('aria-label', active.label);
      cam.position.set.apply(cam.position, active.cam); ctl.target.set.apply(ctl.target, active.tgt); ctl.update();
      size();
      shot();
      if (i === 0) intInfo(); if (i === 1) atmInfo(); if (i === 2) seaInfo(); if (i === 3) moonInfo(); if (i === 4) orbInfo();
    }
    /* T25 director: each mode opens on a short camera sweep. The camera starts wider and turned about 40 degrees off its rest position,
       then glides along an arc to the framing the mode was built for. A drag on the model ends the sweep at once.
       With reduced motion the camera does not move: the new shot only fades in. */
    var sweep = null, RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    function shot() {
      if (cv.animate) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
      if (RM && RM.matches) { sweep = null; return; }
      var tg = ctl.target.clone(), end = cam.position.clone().sub(tg), sph = new T3.Spherical().setFromVector3(end);
      sweep = { t0: performance.now(), d: 1500, tg: tg, r: sph.radius, th: sph.theta, ph: sph.phi };
    }
    function sweepStep(t) {
      if (!sweep) return; var k = Math.min(1, (t - sweep.t0) / sweep.d), e = 1 - Math.pow(1 - k, 3);
      var s = new T3.Spherical(sweep.r * (1.55 - .55 * e), Math.max(.15, Math.min(Math.PI - .15, sweep.ph - .28 * (1 - e))), sweep.th - .7 * (1 - e));
      cam.position.copy(sweep.tg).add(new T3.Vector3().setFromSpherical(s)); cam.lookAt(sweep.tg);
      if (k >= 1) sweep = null;
    }
    ctl.addEventListener('start', function () { sweep = null; });
    function visibleIndex() { for (var k = 0; k < panels.length; k++) if (panels[k] && !panels[k].hidden) return k; return 0; }
    document.querySelectorAll('.cr-tabs button').forEach(function (b) { b.addEventListener('click', function () { setTimeout(function () { mount(visibleIndex()); }, 0); }); });
    window.addEventListener('resize', size);
    mount(visibleIndex());
    var last = performance.now(), onScreen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; }).observe(document.querySelector('.cr') || document.body);
    (function loop(t) {
      var dt = Math.min(64, t - last); last = t;
      if (onScreen && !document.hidden && active) { sweepStep(t); ctl.update(); if (active.tick) active.tick(t, dt); R.render(active.sc, cam); }
      requestAnimationFrame(loop);
    })(last);
    document.documentElement.classList.add('ea3-on');
  }
})();
