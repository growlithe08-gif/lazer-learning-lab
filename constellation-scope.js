/* Controllable telescope + searchable 88 constellations for the Observatory Telescope station. Needs LLLS, LLL_CONST, LLL_SCOPE. */
(function () {
  'use strict';
  var S = window.LLLS, D = window.LLL_CONST, T = window.LLL_SCOPE; if (!S || !D || !T) return;
  var sec = document.getElementById('station-telescope'); if (!sec) return;
  var esc = S.esc, RAD = Math.PI / 180;
  /* move the station up so visitors never have to hunt for it, and add a jump link */
  var stage = document.getElementById('stage'); if (stage && stage.parentNode) stage.parentNode.insertBefore(sec, stage.nextSibling);
  var nav = document.querySelector('header nav'); if (nav && !nav.querySelector('[href="#station-telescope"]')) nav.insertAdjacentHTML('afterbegin', '<a href="#station-telescope">🔭 Telescope &amp; 88 constellations</a>');

  var UI = '<h3>Eyepiece</h3><p class="st-lede">Drag the sky, use the arrow keys (＋ / − to zoom), or jump to a target, then click a constellation marker to open its case card.</p>' +
    '<div class="st-bar cs-targets" id="cs-targets"></div>' +
    '<div class="cs-eye"><canvas id="cs-cv" width="640" height="640" tabindex="0" role="application" aria-label="Telescope eyepiece. Arrow keys pan, plus and minus zoom, Enter opens the nearest constellation."></canvas></div>' +
    '<p class="st-out" id="cs-read" aria-live="polite"></p>' +
    '<p class="cs-fine">Markers show the approximate centre of each constellation. The faint background stars are decorative, not a star catalogue.</p>' +
    '<h3>All 88 constellations</h3><div class="st-bar cs-filters"><input type="search" id="cs-q" placeholder="Search name or 3-letter code" aria-label="Search constellations"><select id="cs-h" aria-label="Hemisphere"><option value="">Any hemisphere</option><option>Northern</option><option>Equatorial</option><option>Southern</option></select><select id="cs-s" aria-label="Season"><option value="">Any season</option><option>Spring</option><option>Summer</option><option>Autumn</option><option>Winter</option><option>Circumpolar</option></select><strong id="cs-n"></strong></div>' +
    '<p class="cs-fine">Hemisphere is set by each figure’s centre (north of +25°, south of −25°, otherwise equatorial). Season is when it sits highest at about 9 pm for northern observers; polar figures are Circumpolar. These are simple rules on approximate centres.</p>';
  var grid = sec.querySelector('#sc-grid'), lede = sec.querySelector('.st-lede');
  lede.insertAdjacentHTML('afterend', UI);

  var $ = function (i) { return sec.querySelector('#' + i); };
  var byA = {}; D.forEach(function (c) { byA[c.a] = c; });
  var cv = $('cs-cv'), cx = cv.getContext('2d'), W = 640, R = 300;
  var view = { ra: 5.6, dec: 5, fov: 70 }, drag = null, marks = [];
  /* decorative stars: fixed pseudo-random points */
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var stars = []; for (var i = 0; i < 1800; i++) { stars.push([rnd() * 24, Math.asin(rnd() * 2 - 1) / RAD, rnd()]); }
  function proj(ra, dec) {
    var a = (ra - view.ra) * 15 * RAD, d = dec * RAD, d0 = view.dec * RAD;
    var cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a); if (cosc < -0.95) return null;
    var k = 2 / (1 + cosc), sc = (R / Math.tan(view.fov * RAD / 2)) / 2 * 1; // stereographic, east to the left
    var x = -k * Math.cos(d) * Math.sin(a), y = k * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a));
    var f = R / (2 * Math.tan(view.fov * RAD / 4));
    return [W / 2 + x * f, W / 2 - y * f];
  }
  function draw() {
    cx.clearRect(0, 0, W, W); cx.save(); cx.beginPath(); cx.arc(W / 2, W / 2, R, 0, 7); cx.clip();
    cx.fillStyle = '#05070f'; cx.fillRect(0, 0, W, W);
    cx.strokeStyle = '#D4AF3722'; cx.lineWidth = 1;
    for (var h = 0; h < 24; h += 2) { cx.beginPath(); var on = false; for (var dd = -90; dd <= 90; dd += 3) { var p = proj(h, dd); if (!p) { on = false; continue; } if (!on) { cx.moveTo(p[0], p[1]); on = true; } else cx.lineTo(p[0], p[1]); } cx.stroke(); }
    for (var dc = -80; dc <= 80; dc += 20) { cx.beginPath(); on = false; for (var hh = 0; hh <= 24.01; hh += 0.25) { var q = proj(hh % 24, dc); if (!q) { on = false; continue; } if (!on) { cx.moveTo(q[0], q[1]); on = true; } else cx.lineTo(q[0], q[1]); } cx.stroke(); }
    stars.forEach(function (s) { var p = proj(s[0], s[1]); if (!p) return; cx.fillStyle = 'rgba(255,255,255,' + (0.25 + s[2] * 0.5) + ')'; cx.fillRect(p[0], p[1], 1 + (s[2] > .9), 1 + (s[2] > .9)); });
    marks = [];
    var seen = S.list('telescope', 'seen');
    D.forEach(function (c) {
      var p = proj(c.ra, c.dec); if (!p) return; var dx = p[0] - W / 2, dy = p[1] - W / 2; if (Math.hypot(dx, dy) > R - 6) return;
      marks.push({ c: c, x: p[0], y: p[1] }); var done = seen.indexOf(c.a) >= 0;
      cx.strokeStyle = done ? '#2fbfb0' : '#D4AF37'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(p[0], p[1], 7, 0, 7); cx.stroke();
      if (window.LLL_CONST_SPRITE) { var sz = Math.max(34, Math.min(150, 4600 / view.fov)); window.LLL_CONST_SPRITE.draw(cx, c.a, p[0], p[1] + 2, sz, done ? .5 : .75); }
      cx.fillStyle = done ? '#9be8df' : '#f4e3a0'; cx.font = '600 13px system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillText(c.n, p[0], p[1] - 12);
    });
    cx.restore(); cx.strokeStyle = '#D4AF37'; cx.lineWidth = 4; cx.beginPath(); cx.arc(W / 2, W / 2, R, 0, 7); cx.stroke();
    cx.strokeStyle = '#D4AF3766'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(W / 2 - 12, W / 2); cx.lineTo(W / 2 + 12, W / 2); cx.moveTo(W / 2, W / 2 - 12); cx.lineTo(W / 2, W / 2 + 12); cx.stroke();
    $('cs-read').textContent = 'Aimed at RA ' + view.ra.toFixed(1) + ' h, Dec ' + (view.dec >= 0 ? '+' : '') + Math.round(view.dec) + '°, field of view ' + Math.round(view.fov) + '°. ' + marks.length + ' constellation marker' + (marks.length === 1 ? '' : 's') + ' in view.';
  }
  var raf = 0; function redraw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
  function clampDec() { view.dec = Math.max(-90, Math.min(90, view.dec)); view.ra = ((view.ra % 24) + 24) % 24; view.fov = Math.max(20, Math.min(120, view.fov)); }
  function aim(a) { var c = byA[a]; if (!c) return; view.ra = c.ra; view.dec = c.dec; view.fov = Math.max(view.fov, 60); clampDec(); S.add('telescope', 'aimed', a); redraw(); }
  var TG = ['Ursa Minor', 'Ursa Major', 'Cassiopeia', 'Orion', 'Leo', 'Cygnus', 'Scorpius', 'Crux'];
  $('cs-targets').innerHTML = TG.map(function (n) { var c = D.filter(function (x) { return x.n === n; })[0]; return '<button type="button" class="st-btn" data-aim="' + c.a + '">' + esc(n) + '</button>'; }).join('');
  $('cs-targets').addEventListener('click', function (e) { var b = e.target.closest('[data-aim]'); if (b) { aim(b.dataset.aim); cv.focus({ preventScroll: true }); } });
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height]; }
  cv.addEventListener('pointerdown', function (e) { var p = pt(e); drag = { x: p[0], y: p[1], moved: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return; var p = pt(e), dx = p[0] - drag.x, dy = p[1] - drag.y; drag.x = p[0]; drag.y = p[1]; drag.moved += Math.abs(dx) + Math.abs(dy);
    var deg = view.fov / (2 * R) * 2; view.ra += dx * deg / 15 / Math.max(0.25, Math.cos(view.dec * RAD)); view.dec += dy * deg; clampDec(); redraw();
  });
  cv.addEventListener('pointerup', function (e) { var d = drag; drag = null; if (!d || d.moved > 6) return; var p = pt(e), best = null, bd = 1e9; marks.forEach(function (m) { var k = Math.hypot(m.x - p[0], m.y - p[1]); if (k < bd) { bd = k; best = m; } }); if (best && bd < 34) openCard(best.c, true); });
  cv.addEventListener('pointercancel', function () { drag = null; });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); view.fov += e.deltaY > 0 ? 6 : -6; clampDec(); redraw(); }, { passive: false });
  cv.addEventListener('keydown', function (e) {
    var st = view.fov / 14, k = e.key, used = true;
    if (k === 'ArrowLeft') view.ra += st / 15 / Math.max(.25, Math.cos(view.dec * RAD)); else if (k === 'ArrowRight') view.ra -= st / 15 / Math.max(.25, Math.cos(view.dec * RAD)); else if (k === 'ArrowUp') view.dec += st; else if (k === 'ArrowDown') view.dec -= st;
    else if (k === '+' || k === '=') view.fov -= 8; else if (k === '-') view.fov += 8;
    else if (k === 'Enter' || k === ' ') { var best = null, bd = 1e9; marks.forEach(function (m) { var d = Math.hypot(m.x - W / 2, m.y - W / 2); if (d < bd) { bd = d; best = m; } }); if (best) openCard(best.c, true); }
    else used = false;
    if (used) { e.preventDefault(); clampDec(); redraw(); }
  });

  /* case card: a profile layer (full screen, scroll restored on close) */
  var card = document.createElement('div'); card.id = 'cs-case'; card.hidden = true; sec.appendChild(card);
  var cur = null;
  /* T8cn: full dossier rows from constellation-dossier-data.js (area, size rank, quadrant, family, asterism, deep-sky objects, zodiac status) */
  var DS = window.LLL_CONST_DOSSIER;
  function mythHref(c) { var r = DS && DS.rows[c.a]; return r && r.myth ? 'mythology.html#' + r.myth : 'mythology.html'; }
  function dossierRows(c) {
    var r = DS && DS.rows[c.a]; if (!r) return '';
    return '<dt>Area</dt><dd>' + r.area.toLocaleString('en-GB', { maximumFractionDigits: 1 }) + ' sq. deg. <small>(size rank ' + r.rank + ' of 88)</small></dd>' +
      '<dt>Quadrant</dt><dd>' + r.quad + ' <small>(' + esc(DS.quad[r.quad]) + ')</small></dd><dt>Celestial family</dt><dd>' + esc(r.family) + '</dd>' +
      '<dt>Bayer alpha star</dt><dd>' + esc(r.alpha || 'Not in the IAU table') + '</dd><dt>Asterism</dt><dd>' + esc(r.ast) + '</dd><dt>Notable deep-sky objects</dt><dd>' + (r.messier ? '<b>Messier:</b> ' + esc(r.messier) + '. ' : '') + '<b>Other:</b> ' + esc(r.dso || 'Not in the IAU table') + '</dd><dt>Zodiac status</dt><dd>' + esc(r.zod) + '</dd>';
  }
  /* T8dg: the dossier headline fields: English name, Latin name and genitive, pronunciation, IAU abbreviation, bright stars (origin and deep-sky rows follow below) */
  function nameRows(c) {
    var N = window.LLL_CONST_NAMES && window.LLL_CONST_NAMES[c.a], K = window.LLL_CONST_SKY && window.LLL_CONST_SKY[c.a]; if (!N) return '<dt>IAU abbreviation</dt><dd>' + c.a + '</dd>';
    var named = K ? K.n.filter(function (x) { return !/^(Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Omicron|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega|\d)/.test(x); }) : [];
    return '<dt>English name</dt><dd>' + esc(N.en) + '</dd><dt>Latin name &amp; genitive</dt><dd>' + esc(N.latin) + ' <small>(genitive: ' + esc(N.gen) + ')</small></dd>' +
      '<dt>Pronunciation</dt><dd>' + esc(N.pron) + '</dd><dt>IAU abbreviation</dt><dd>' + c.a + '</dd>' +
      '<dt>Bright stars</dt><dd>' + esc(c.star) + (named.length ? '; also ' + esc(named.filter(function (x) { return c.star.indexOf(x) < 0; }).slice(0, 6).join(', ')) : '') + '</dd>';
  }
  function openCard(c, fromScope) {
    c = byA[c.a] || c;   /* the chip list holds short records; the case card needs the full catalogue record (RA, Dec, hemisphere, season, myth) */
    cur = c; var n = S.add('telescope', 'seen', c.a), count = S.list('telescope', 'seen').length;
    var note = T.notes[c.n];
    card.innerHTML = '<span class="eyebrow">CONSTELLATION CASE CARD</span><h3>' + esc(c.n) + ' <small>' + c.a + '</small></h3>' + (window.LLL_CONST_SPRITE ? '<figure class="cs-fig">' + window.LLL_CONST_SPRITE.svg(c.a, 160) + '<figcaption>' + (window.LLL_CONST_SPRITE.exact && window.LLL_CONST_SPRITE.exact(c.a) ? 'True-to-sky star pattern: J2000 positions of the principal stars in true proportion, east to the left. Faint stars are left out. Positions are the Lab editor\'s catalogue values, not yet cross-checked against an external star catalogue.' + (/^(Equ|Vul|Aps|Ant|Cae|Lac|Men|Tel|For)$/.test(c.a) ? ' This faint constellation uses fainter stars whose positions are provisional (about 0.1 h and 1 degree).' : '') : window.LLL_CONST_SPRITE.curated(c.a) ? 'Simplified star pattern of the traditional figure (approximate, not a star chart).' : 'Stylised star pattern: a geometric sprite, not the traditional figure. The real star positions are not plotted here.') + '</figcaption></figure>' : '') +
      '<dl class="cs-dl">' + nameRows(c) + '<dt>Hemisphere</dt><dd>' + c.hemi + ' <small>(by centre of figure)</small></dd><dt>Best season</dt><dd>' + c.season + (c.season === 'Circumpolar' ? ' <small>(near a celestial pole)</small>' : ' <small>(evening, northern observers)</small>') + '</dd>' +
      '<dt>Brightest (alpha) star</dt><dd>' + esc(c.star) + '</dd>' + dossierRows(c) + '<dt>Approximate centre</dt><dd>RA ' + c.ra.toFixed(1) + ' h, Dec ' + (c.dec >= 0 ? '+' : '') + c.dec + '°</dd><dt>Origin</dt><dd>' + esc(c.origin) + '</dd></dl>' +
      '<h4>Mythological origin</h4><p>' + esc(c.myth) + ' <a href="' + mythHref(c) + '">Open this story in the Mythology room →</a></p>' + (DS && DS.rows[c.a] && DS.rows[c.a].mythNote ? '<p class="cs-fine">Mythology link: ' + esc(DS.rows[c.a].mythNote) + '</p>' : '') +
      '<h4>Astronomical notes</h4><p>' + esc(note || 'No astronomical note in the IAU table for this constellation.') + '</p>' +
      '<p class="cs-fine">Constellation count, three-letter codes and names follow the IAU list. Centre coordinates are approximate. </p>' +
      '<div class="st-bar"><button type="button" class="st-btn" data-cs-aim="' + c.a + '">Aim the telescope here</button></div>';
    card.hidden = false; if (card.scrollIntoView) card.scrollIntoView();
    S.award('scope-first', '🔭', 'First light', 'Observatory Telescope', 'Observed a first constellation.');
    if (fromScope) S.award('scope-eyepiece', '🧭', 'Eyepiece observer', 'Observatory Telescope', 'Opened a constellation case card from the controllable eyepiece.');
    if (count >= 25) S.award('scope-25', '🌌', 'Sky surveyor', '25 constellations observed'); if (count >= 88) S.award('scope-all', '🌠', 'All 88', 'Every IAU constellation observed');
    redraw(); paintCount();
  }
  window.LLL_SCOPE_OPEN = function (a) { if (byA[a]) openCard(byA[a], false); };
  card.addEventListener('click', function (e) { var b = e.target.closest('[data-cs-aim]'); if (b) { if (window.LLLProfile) window.LLLProfile.close(); aim(b.dataset.csAim); cv.scrollIntoView({ block: 'center' }); } });
  if (!window.LLLProfile) card.addEventListener('keydown', function (e) { if (e.key === 'Escape') card.hidden = true; });
  /* chips: open the card too (the original handler still records the sighting) */
  function spriteChips() { if (!window.LLL_CONST_SPRITE) return; grid.querySelectorAll('[data-i]').forEach(function (b) { if (b.querySelector('.cs-sprite')) return; var c = T.list[+b.dataset.i]; if (c) b.insertAdjacentHTML('afterbegin', window.LLL_CONST_SPRITE.svg(c.a, 56)); }); }
  spriteChips(); try { new MutationObserver(spriteChips).observe(grid, { childList: true }); } catch (x) {}
  grid.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) openCard(T.list[+b.dataset.i], false); }, true);

  /* search + filters */
  var q = $('cs-q'), fh = $('cs-h'), fs = $('cs-s'), busy = false;
  function paintCount() { var v = grid.querySelectorAll('[data-i]:not([hidden])').length; $('cs-n').textContent = v + ' of 88 shown'; }
  function apply() {
    busy = true; var t = q.value.trim().lllFold();
    grid.querySelectorAll('[data-i]').forEach(function (b) { var c = byA[T.list[+b.dataset.i].a]; var ok = (!t || c.n.lllFold().indexOf(t) >= 0 || c.a.lllFold() === t || c.a.lllFold().indexOf(t) === 0) && (!fh.value || c.hemi === fh.value) && (!fs.value || c.season === fs.value); b.hidden = !ok; });
    busy = false; paintCount();
  }
  [q, fh, fs].forEach(function (el) { el.addEventListener('input', apply); el.addEventListener('change', apply); });
  q.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var f = grid.querySelector('[data-i]:not([hidden])'); if (f) { aim(T.list[+f.dataset.i].a); cv.scrollIntoView({ block: 'center' }); } });
  new MutationObserver(function () { if (!busy) apply(); }).observe(grid, { childList: true });
  apply(); draw();
})();
