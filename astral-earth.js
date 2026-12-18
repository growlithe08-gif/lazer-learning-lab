/* Astral Earth room: Earth interior, atmosphere layers, axial tilt and seasons with day/night terminator, Moon phases, and an orbit explorer. Planet constants are standard published values; orbital figures are computed from Kepler's third law. */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (id) { return document.getElementById(id); };
  var RE = 6371, MU = 398600.4418, TILT = 23.44;
  function ctx(id) { var cv = $(id); return [cv.getContext('2d'), cv.width, cv.height]; }
  // tabs
  var tabs = [].slice.call(document.querySelectorAll('.cr-tabs button')), panels = [].slice.call(document.querySelectorAll('.cr-panel'));
  function show(i, push) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); }); panels.forEach(function (p, k) { p.hidden = k !== i; }); if (push) try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) {} }  /* T24: no hash on first paint, so the page opens at the top */
  tabs.forEach(function (t, i) { t.onclick = function () { show(i, 1); }; });
  var h = location.hash.slice(1), hi = panels.findIndex(function (p) { return p.id === h; }); show(hi < 0 ? 0 : hi);
  // 1 interior
  var LAY = [['Inner core', 0, 1220, 'Solid, mostly iron and nickel.', '#f4c542'], ['Outer core', 1220, 3480, 'Liquid iron and nickel; its motion powers the magnetic field.', '#e07a3c'], ['Mantle', 3480, 6340, 'Hot, slowly flowing rock; about 2,900 km thick.', '#a0452f'], ['Crust', 6340, 6371, 'Thin rock skin, roughly 5 to 70 km thick.', '#5b7f4a']];
  var lsel = 0;
  function interior() {
    var a = ctx('ea-int'), c = a[0], W = a[1], H = a[2], cx = W / 2, cy = H - 86, S = (H - 120) / RE;
    c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H);
    var Y = .22, sh = window.LLL_ISO ? LLL_ISO.shade : function (h) { return h; };
    if (window.LLL_ISO) LLL_ISO.shadow(c, cx, cy + 12, LAY[3][2] * S + 20, 14, .5);
    /* dome: the solid outer shell (mantle with its thin crust), lit from the upper left; the inner layers are only visible on the cut plane */
    var RO = LAY[3][2] * S; c.fillStyle = sh(LAY[2][4], -.3); c.beginPath(); c.arc(cx, cy, RO, Math.PI, 0); c.ellipse(cx, cy, RO, RO * Y, 0, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(cx + RO * .45, cy - RO * .9); c.arc(cx, cy, RO, -1.1, 0); c.ellipse(cx, cy, RO, RO * Y, 0, 0, Math.PI * .55); c.lineTo(cx + RO * .3, cy); c.closePath(); c.fill();
    c.strokeStyle = LAY[3][4]; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, RO, Math.PI, 0); c.stroke(); c.strokeStyle = '#0B1021'; c.lineWidth = 1.5; c.beginPath(); c.arc(cx, cy, RO + 2, Math.PI, 0); c.stroke();
    /* cut face: concentric ellipses on the flat plane, so the layers read in isometric view */
    for (var j = LAY.length - 1; j >= 0; j--) { var M = LAY[j], r2 = M[2] * S, b2 = j === lsel ? M[4] : sh(M[4], -.25); c.fillStyle = b2; c.beginPath(); c.ellipse(cx, cy, r2, r2 * Y, 0, 0, 7); c.fill(); c.strokeStyle = sh(M[4], -.6); c.lineWidth = 1.5; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(cx - LAY[3][2] * S * .3, cy - LAY[3][2] * S * .55, LAY[3][2] * S * .28, LAY[3][2] * S * .12, -.5, 0, 7); c.fill();
    c.fillStyle = '#e8ecf8'; c.font = '600 13px system-ui'; c.textAlign = 'center'; c.fillText('Earth radius: about ' + RE.toLocaleString() + ' km. Half shown.', cx, 20);
    $('ea-int-info').innerHTML = '<h3>' + LAY[lsel][0] + '</h3><dl><dt>Depth range</dt><dd>' + (RE - LAY[lsel][2]).toLocaleString() + ' to ' + (RE - LAY[lsel][1]).toLocaleString() + ' km below the surface</dd></dl><p>' + LAY[lsel][3] + '</p>';
    [].forEach.call($('ea-int-chips').children, function (b, k) { b.setAttribute('aria-pressed', k === lsel); });
  }
  LAY.forEach(function (L, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = L[0]; b.onclick = function () { lsel = i; interior(); }; $('ea-int-chips').appendChild(b); });
  // 2 atmosphere
  var ATM = [['Troposphere', 0, 12, '#4f9dde', 'Where weather happens; holds most of the air.'], ['Stratosphere', 12, 50, '#3a6fb4', 'Contains the ozone layer; airliners cruise near its base.'], ['Mesosphere', 50, 85, '#2a4a8a', 'Most meteors burn up here.'], ['Thermosphere', 85, 600, '#1e2f66', 'Auroras and the International Space Station.'], ['Exosphere', 600, 1000, '#141a3a', 'Fades gradually into space.']];
  function atmos() {
    var a = ctx('ea-atm'), c = a[0], W = a[1], H = a[2]; c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H);
    function y(km) { var k = Math.log10(1 + km) / Math.log10(1001); return H - 30 - k * (H - 60); }
    ATM.forEach(function (L) { c.fillStyle = L[3]; c.fillRect(120, y(L[2]), W - 240, y(L[1]) - y(L[2])); c.fillStyle = '#fff'; c.font = '700 13px system-ui'; c.textAlign = 'left'; c.fillText(L[0] + '  (' + L[1] + ' to ' + (L[2] >= 1000 ? '~600+' : L[2]) + ' km)', 140, (y(L[1]) + y(L[2])) / 2 + 4); });
    [[100, 'Kármán line, 100 km (the usual edge of space)'], [8.85, 'Mount Everest, 8.85 km'], [400, 'ISS, about 400 km']].forEach(function (m) { c.strokeStyle = '#D4AF37'; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(100, y(m[0])); c.lineTo(W - 100, y(m[0])); c.stroke(); c.setLineDash([]); c.fillStyle = '#D4AF37'; c.font = '600 12px system-ui'; c.textAlign = 'right'; c.fillText(m[1], W - 104, y(m[0]) - 4); });
    c.fillStyle = '#9aa6c8'; c.font = '12px system-ui'; c.textAlign = 'left'; c.fillText('Height scale is logarithmic. Layer limits are rounded and vary with latitude and season.', 20, H - 8);
    $('ea-atm-info').innerHTML = ATM.map(function (L) { return '<p><strong>' + L[0] + '.</strong> ' + L[4] + '</p>'; }).join('');
  }
  // 3 seasons
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DIM = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function dateOf(n) { var m = 0; while (n > DIM[m]) { n -= DIM[m]; m++; } return n + ' ' + MON[m]; }
  function seasons() {
    var n = +$('ea-day').value, lat = +$('ea-lat').value, dec = -TILT * Math.cos(2 * Math.PI * (n + 10) / 365);
    var a = ctx('ea-sea'), c = a[0], W = a[1], H = a[2], cx = W / 2 + 40, cy = H / 2, R = 120; c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#f4c542'; c.beginPath(); c.arc(70, cy, 46, 0, 7); c.fill(); c.strokeStyle = 'rgba(244,197,66,.45)'; c.lineWidth = 3; for (var k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(130, cy + k * 36); c.lineTo(cx - R - 14, cy + k * 36 * .8); c.stroke(); }
    c.fillStyle = '#16356b'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.fillStyle = '#4f9dde'; c.fillRect(cx - R, cy - R, R, 2 * R); c.fillStyle = 'rgba(8,12,40,.3)'; c.fillRect(cx - R, cy - R, R * .2, 2 * R);
    var ang = -dec * Math.PI / 180; c.translate(cx, cy); c.rotate(ang);
    [[0, '#fff', 'Equator'], [TILT, '#7bd88f', 'Tropic of Cancer'], [-TILT, '#7bd88f', 'Tropic of Capricorn'], [66.56, '#9fd8ff', 'Arctic Circle'], [-66.56, '#9fd8ff', 'Antarctic Circle'], [lat, '#D4AF37', 'Your latitude']].forEach(function (L) { var yy = -R * Math.sin(L[0] * Math.PI / 180); c.strokeStyle = L[1]; c.lineWidth = L[2] === 'Your latitude' ? 3 : 1.2; c.globalAlpha = .9; c.beginPath(); c.moveTo(-R, yy); c.lineTo(R, yy); c.stroke(); });
    c.restore();
    c.save(); c.translate(cx, cy); c.rotate(-dec * Math.PI / 180); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -R - 26); c.lineTo(0, R + 26); c.stroke(); c.fillStyle = '#fff'; c.font = '700 13px system-ui'; c.textAlign = 'center'; c.fillText('N', 0, -R - 32); c.restore();
    c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy - R - 6); c.lineTo(cx, cy + R + 6); c.stroke();
    c.fillStyle = '#e8ecf8'; c.font = '600 12px system-ui'; c.textAlign = 'center'; c.fillText('day side', cx - R / 2, cy + R + 22); c.fillText('night side', cx + R / 2, cy + R + 22); c.fillText('Terminator (edge-on)', cx, 18);
    var x = -Math.tan(lat * Math.PI / 180) * Math.tan(dec * Math.PI / 180), hrs = x >= 1 ? 0 : x <= -1 ? 24 : 2 * Math.acos(x) * 180 / Math.PI / 15;
    var sea = dec > 15 ? 'Northern summer, southern winter' : dec < -15 ? 'Southern summer, northern winter' : (Math.abs(dec) < 2 ? 'Near an equinox: day and night are nearly equal everywhere' : 'Between solstice and equinox');
    $('ea-sea-out').innerHTML = '<h3>' + dateOf(n) + '</h3><dl><dt>Sun overhead at latitude</dt><dd>' + dec.toFixed(1) + '°</dd><dt>Season</dt><dd>' + sea + '</dd><dt>Day length at ' + lat + '°</dt><dd>' + (hrs === 24 ? '24 h (midnight sun)' : hrs === 0 ? '0 h (polar night)' : Math.floor(hrs) + ' h ' + Math.round((hrs % 1) * 60) + ' min') + '</dd></dl><p class="note">Axial tilt: ' + TILT + '°. Day length ignores refraction and the Sun\'s width.</p>';
  }
  $('ea-day').oninput = seasons; $('ea-lat').oninput = function () { $('ea-lat-out').textContent = this.value + '°'; seasons(); };
  // 4 moon
  var SYN = 29.53;
  function moon() {
    var d = +$('ea-moon').value, ph = 2 * Math.PI * d / SYN, lit = (1 - Math.cos(ph)) / 2;
    var a = ctx('ea-moon-cv'), c = a[0], W = a[1], H = a[2], cx = W / 2, cy = H / 2, r = 100; c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#2a3150'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
    var waxing = d < SYN / 2, k = Math.cos(ph);   // terminator ellipse half-width
    c.fillStyle = '#e9e4d2'; c.beginPath();
    c.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, !waxing ? true : false);
    c.ellipse(cx, cy, Math.abs(k) * r, r, 0, Math.PI / 2, -Math.PI / 2, (waxing ? k < 0 : k > 0) ? false : true); c.fill();
    c.fillStyle = 'rgba(8,12,40,.18)'; [[-30, -20, 14], [25, 30, 10], [10, -40, 8]].forEach(function (k) { c.beginPath(); c.arc(cx + k[0], cy + k[1], k[2], 0, 7); c.fill(); });
    var name = d < 1 || d > SYN - 1 ? 'New Moon' : d < 6.4 ? 'Waxing crescent' : d < 8.4 ? 'First quarter' : d < 13.9 ? 'Waxing gibbous' : d < 15.9 ? 'Full Moon' : d < 21.4 ? 'Waning gibbous' : d < 23.4 ? 'Last quarter' : 'Waning crescent';
    var ec = (d < 1 || d > SYN - 1) ? 'Solar eclipses can happen at New Moon, but only when the Moon is near the plane of Earth\'s orbit.' : (d > 14 && d < 16) ? 'Lunar eclipses can happen at Full Moon, but only when the Moon is near the plane of Earth\'s orbit, so most months have none.' : 'No eclipse is possible at this phase.';
    $('ea-moon-out').innerHTML = '<h3>' + name + '</h3><dl><dt>Day of the lunar month</dt><dd>' + d.toFixed(1) + ' of ' + SYN + '</dd><dt>Lit fraction</dt><dd>' + Math.round(lit * 100) + '%</dd></dl><p>' + ec + '</p><p class="note">One cycle of phases takes about 29.5 days (the synodic month).</p>';
  }
  $('ea-moon').oninput = moon;
  // 5 orbits
  var REF = [['ISS', 400], ['Hubble Space Telescope', 540], ['GPS satellites', 20200], ['Geostationary orbit', 35786], ['The Moon', 384400]];
  var oang = 0, olast = 0;
  function orbitNums(alt) { var a = RE + alt, T = 2 * Math.PI * Math.sqrt(a * a * a / MU), v = Math.sqrt(MU / a); return { T: T, v: v }; }
  function fmtT(s) { return s < 7200 ? (s / 60).toFixed(1) + ' min' : s < 172800 ? (s / 3600).toFixed(2) + ' h' : (s / 86400).toFixed(1) + ' days'; }
  function orbit() {
    var alt = Math.round(Math.pow(10, +$('ea-alt').value)), n = orbitNums(alt);
    $('ea-alt-out').innerHTML = '<h3>Altitude ' + alt.toLocaleString() + ' km</h3><dl><dt>Orbital speed</dt><dd>' + n.v.toFixed(2) + ' km/s</dd><dt>Time for one orbit</dt><dd>' + fmtT(n.T) + '</dd></dl><p class="note">Computed from Kepler\'s third law for a circular orbit around Earth (μ = 398,600 km³/s²).</p>';
    $('ea-alt-chips').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.alt === alt); });
  }
  function odraw(t) {
    var a = ctx('ea-orb'), c = a[0], W = a[1], H = a[2], cx = W / 2, cy = H / 2, alt = Math.round(Math.pow(10, +$('ea-alt').value)), n = orbitNums(alt);
    c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H);
    var maxA = RE + 400000, rr = function (alt) { return 26 + 150 * Math.log10(1 + alt / 100) / Math.log10(1 + 400000 / 100); };
    c.strokeStyle = 'rgba(150,170,230,.25)'; REF.forEach(function (r) { c.beginPath(); c.ellipse(cx, cy, 26 + rr(r[1]), (26 + rr(r[1])) * .56, 0, 0, 7); c.stroke(); });
    if (window.LLL_ISO) { LLL_ISO.shadow(c, cx + 6, cy + 30, 30, 8, .4); LLL_ISO.orb(c, cx, cy, 24, '#4f9dde', { land: '#4c9a5b' }); } else { c.fillStyle = '#4f9dde'; c.beginPath(); c.arc(cx, cy, 24, 0, 7); c.fill(); }
    var R2 = 26 + rr(alt); c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.beginPath(); c.ellipse(cx, cy, R2, R2 * .56, 0, 0, 7); c.stroke(); c.lineWidth = 1;
    if (!RM) oang += (t - olast) / 1000 * (2 * Math.PI / 6) * Math.max(.15, Math.min(4, 5400 / n.T)); olast = t;
    var sx = cx + R2 * Math.cos(oang), sy = cy + R2 * .56 * Math.sin(oang);
    if (window.LLL_ISO) LLL_ISO.sat(c, sx, sy, 1); else { c.fillStyle = '#cfd5e6'; c.fillRect(sx - 8, sy - 6, 16, 9); }
    c.fillStyle = '#9aa6c8'; c.font = '12px system-ui'; c.textAlign = 'left'; c.fillText('Orbit spacing is logarithmic; satellite speed on screen is only a visual hint.', 12, H - 10);
    requestAnimationFrame(odraw);
  }
  REF.forEach(function (r) { var b = document.createElement('button'); b.type = 'button'; b.dataset.alt = r[1]; b.textContent = r[0]; b.onclick = function () { $('ea-alt').value = Math.log10(r[1]); orbit(); }; $('ea-alt-chips').appendChild(b); });
  $('ea-alt').oninput = orbit;
  interior(); atmos(); seasons(); moon(); orbit(); requestAnimationFrame(odraw);
})();
