/* Observatory Telescope: the 88 official IAU constellations (locked list) + Orion's Belt star-hop. Notes are only written where we can state them plainly; the rest say Not yet sourced. */
(function () {
  'use strict';
  var S = window.LLLS; if (!S) return;
  var C = 'Andromeda And|Antlia Ant|Apus Aps|Aquarius Aqr|Aquila Aql|Ara Ara|Aries Ari|Auriga Aur|Boötes Boo|Caelum Cae|Camelopardalis Cam|Cancer Cnc|Canes Venatici CVn|Canis Major CMa|Canis Minor CMi|Capricornus Cap|Carina Car|Cassiopeia Cas|Centaurus Cen|Cepheus Cep|Cetus Cet|Chamaeleon Cha|Circinus Cir|Columba Col|Coma Berenices Com|Corona Australis CrA|Corona Borealis CrB|Corvus Crv|Crater Crt|Crux Cru|Cygnus Cyg|Delphinus Del|Dorado Dor|Draco Dra|Equuleus Equ|Eridanus Eri|Fornax For|Gemini Gem|Grus Gru|Hercules Her|Horologium Hor|Hydra Hya|Hydrus Hyi|Indus Ind|Lacerta Lac|Leo Leo|Leo Minor LMi|Lepus Lep|Libra Lib|Lupus Lup|Lynx Lyn|Lyra Lyr|Mensa Men|Microscopium Mic|Monoceros Mon|Musca Mus|Norma Nor|Octans Oct|Ophiuchus Oph|Orion Ori|Pavo Pav|Pegasus Peg|Perseus Per|Phoenix Phe|Pictor Pic|Pisces Psc|Piscis Austrinus PsA|Puppis Pup|Pyxis Pyx|Reticulum Ret|Sagitta Sge|Sagittarius Sgr|Scorpius Sco|Sculptor Scl|Scutum Sct|Serpens Ser|Sextans Sex|Taurus Tau|Telescopium Tel|Triangulum Tri|Triangulum Australe TrA|Tucana Tuc|Ursa Major UMa|Ursa Minor UMi|Vela Vel|Virgo Vir|Volans Vol|Vulpecula Vul'.split('|').map(function (s) { var p = s.split(' '), a = p.pop(); return { n: p.join(' '), a: a }; });
  if (C.length !== 88) { console.error('constellation list is not 88'); return; }
  var NOTE = { Orion: 'Contains Betelgeuse (a red supergiant marking a shoulder) and Rigel (a blue supergiant marking a foot). Its Belt is three stars in a row: Alnitak, Alnilam and Mintaka.', 'Ursa Minor': 'Polaris, the current North Star, sits at the end of the Little Dipper’s handle.', 'Ursa Major': 'Holds the Big Dipper asterism; its star Dubhe is one of the “pointers” toward Polaris.', Cassiopeia: 'Its brightest stars form a W or M shape that circles the north celestial pole.', Crux: 'The Southern Cross, the smallest of the 88 constellations; its brightest star is Acrux.', Scorpius: 'Its brightest star Antares is a red supergiant.', Leo: 'Its brightest star is Regulus, near the end of the Sickle.', Taurus: 'Home of the orange giant Aldebaran and the Pleiades star cluster.', Cygnus: 'Its brightest star Deneb is the tail of the Northern Cross.', Lyra: 'Its brightest star is Vega, among the brightest stars in the northern sky.', 'Canis Major': 'Contains Sirius, the brightest star in the night sky.', Gemini: 'The twin stars Castor and Pollux mark the heads of the twins.', Auriga: 'Its brightest star is Capella.', 'Boötes': 'Its brightest star is Arcturus, an orange giant.', Aquila: 'Its brightest star is Altair.', Centaurus: 'Contains Alpha Centauri, the nearest star system to the Sun.', Andromeda: 'Contains the Andromeda Galaxy (M31), the nearest large galaxy to the Milky Way.', Pegasus: 'Its Great Square asterism is a guide to Andromeda.' };
  window.LLL_SCOPE = { list: C, notes: NOTE };
  var H = '<div class="st-bar"><strong id="sc-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="sc-bar" style="width:0"></i></span></div><div class="st-grid" id="sc-grid" role="list"></div><div class="st-out" id="sc-out" aria-live="polite">Pick a constellation to point the telescope at it.</div>' +
    '<h3>Star-hop from Orion’s Belt</h3><p class="st-lede" id="sc-hop-t"></p><div class="st-stage" style="aspect-ratio:16/9"><canvas id="sc-cv" aria-label="Star chart around Orion. Click the star the instructions name."></canvas></div><p class="st-out" id="sc-hop-o" aria-live="polite"></p><div class="st-bar"><button type="button" class="st-btn" id="sc-hop-r">Restart the hop</button></div>';
  var sec = S.mount('station-telescope', S.head('🔭', 'Observatory Telescope', 'Locked to the 88 official IAU constellations. Notes appear only where we can state them plainly; otherwise the card says <em>Not yet sourced</em>.') + H);
  var $ = function (i) { return sec.querySelector('#' + i); };
  function seen() { return S.list('telescope', 'seen'); }
  function paint() {
    var sn = seen(); $('sc-count').textContent = sn.length + ' / 88 observed'; $('sc-bar').style.width = (sn.length / 88 * 100) + '%';
    $('sc-grid').innerHTML = C.map(function (c, i) { return '<button type="button" role="listitem" class="st-chip' + (sn.indexOf(c.a) >= 0 ? ' seen' : '') + '" data-i="' + i + '">' + (sn.indexOf(c.a) >= 0 ? '✓ ' : '') + S.esc(c.n) + ' <small>' + c.a + '</small></button>'; }).join('');
  }
  $('sc-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-i]'); if (!b) return; var c = C[+b.dataset.i];
    S.add('telescope', 'seen', c.a); var n = seen().length;
    $('sc-out').innerHTML = '<strong>' + S.esc(c.n) + '</strong> (' + c.a + '), one of the 88 official IAU constellations.<br>' + S.esc(NOTE[c.n] || 'Note: Not yet sourced.');
    S.award('scope-first', '🔭', 'First light', 'Observatory Telescope', 'Observed a first constellation.'); if (n >= 25) S.award('scope-25', '🌌', 'Sky surveyor', '25 constellations observed'); if (n >= 88) S.award('scope-all', '🌠', 'All 88', 'Every IAU constellation observed');
    paint(); var f = $('sc-grid').querySelector('[data-i="' + b.dataset.i + '"]'); if (f) f.focus();
  });
  paint();
  /* Star-hop */
  var ST = { Mintaka: [5.533, -0.30], Alnilam: [5.603, -1.20], Alnitak: [5.679, -1.94], Betelgeuse: [5.919, 7.41], Bellatrix: [5.419, 6.35], Rigel: [5.242, -8.20], Saiph: [5.796, -9.67], Sirius: [6.752, -16.72], Aldebaran: [4.599, 16.51] };
  var STEPS = [
    { t: 'Step 1: find Orion’s Belt, the line of three stars. Click Alnilam, the middle one.', a: 'Alnilam', ok: 'Right. Alnitak, Alnilam and Mintaka make the Belt.' },
    { t: 'Step 2: follow the line of the Belt down and to the left. Click the brightest star you reach, Sirius.', a: 'Sirius', ok: 'Sirius, in Canis Major, is the brightest star in the night sky.' },
    { t: 'Step 3: go back and follow the Belt up and to the right. Click Aldebaran.', a: 'Aldebaran', ok: 'Aldebaran is an orange giant in Taurus.' },
    { t: 'Step 4: click the red supergiant that marks Orion’s shoulder.', a: 'Betelgeuse', ok: 'Betelgeuse is a red supergiant.' },
    { t: 'Step 5: click the blue supergiant that marks Orion’s foot.', a: 'Rigel', ok: 'Rigel is a blue supergiant. Hop complete.' }];
  var cv = $('sc-cv'), cx = cv.getContext('2d'), step = 0, W = 960, Hh = 540, wrong = '';
  cv.width = W; cv.height = Hh;
  function xy(n) { var s = ST[n]; return [W * (7.3 - s[0]) / 3.0, Hh * (20 - s[1]) / 40]; }
  function draw() {
    cx.fillStyle = '#05070f'; cx.fillRect(0, 0, W, Hh); cx.fillStyle = '#ffffff55'; for (var i = 0; i < 90; i++) cx.fillRect((i * 193) % W, (i * 97) % Hh, 2, 2);
    cx.strokeStyle = '#D4AF3744'; cx.setLineDash([6, 6]); var a = xy('Mintaka'), b = xy('Alnitak'); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.setLineDash([]);
    Object.keys(ST).forEach(function (n) { var p = xy(n), big = /Sirius|Rigel|Betelgeuse|Aldebaran/.test(n); cx.fillStyle = n === 'Betelgeuse' || n === 'Aldebaran' ? '#ffb27a' : n === 'Rigel' ? '#a8c8ff' : '#fff'; cx.beginPath(); cx.arc(p[0], p[1], big ? 9 : 6, 0, 7); cx.fill(); if (step >= STEPS.length || ST && /Belt/.test('')) { } });
    cx.fillStyle = '#b9d0ca'; cx.font = '16px system-ui'; cx.textAlign = 'center'; Object.keys(ST).forEach(function (n) { var rev = STEPS.slice(0, step).some(function (s) { return s.a === n; }) || ['Mintaka', 'Alnitak'].indexOf(n) >= 0 && step > 0; if (rev) { var p = xy(n); cx.fillText(n, p[0], p[1] - 16); } });
    cx.fillStyle = '#7f93b0'; cx.fillText('N ↑   E ←   (approximate positions from catalogue coordinates)', W / 2, Hh - 12);
  }
  function show() { $('sc-hop-t').textContent = step < STEPS.length ? STEPS[step].t : 'Star-hop complete. Trophy added to your Study Room.'; draw(); }
  cv.addEventListener('click', function (e) {
    if (step >= STEPS.length) return; var r = cv.getBoundingClientRect(), mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * Hh / r.height, best = null, bd = 1e9;
    Object.keys(ST).forEach(function (n) { var p = xy(n), d = Math.hypot(p[0] - mx, p[1] - my); if (d < bd) { bd = d; best = n; } });
    if (bd > 40) { $('sc-hop-o').textContent = 'Nothing there. Try again.'; return; }
    if (best === STEPS[step].a) { $('sc-hop-o').textContent = STEPS[step].ok; step++; if (step >= STEPS.length) S.award('scope-hop', '⭐', 'Star-hopper', 'Orion’s Belt to Sirius and Aldebaran', 'Completed the Orion star-hop.'); show(); }
    else $('sc-hop-o').textContent = best + ' is not the star we are after. Re-read the step and try again.';
  });
  $('sc-hop-r').addEventListener('click', function () { step = 0; $('sc-hop-o').textContent = ''; show(); });
  show();
})();
