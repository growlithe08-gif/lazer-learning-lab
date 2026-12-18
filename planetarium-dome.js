/* T8dg: overhead night-sky planetarium dome. One full-sky canvas (stereographic, looking up: north up, east to the left) that replaces the old side-scrolling constellation bar.
   Pan = drag / arrow keys, zoom = wheel / pinch / + and - (15 to 180 degrees across the dome). Toggles: Northern or Southern hemisphere observer, four seasonal evening skies, grid, labels.
   Compact A-Z constellation index drawer (no horizontal scroll bar). All 88 figures come from constellation-sky-data.js (J2000 star positions typed from standard catalogue values; faint stars of nine small
   southern figures are provisional). The Milky Way band and the faint field stars are decorative and drawn procedurally, they are not a star catalogue.
   Needs LLL_CONST, LLL_CONST_SKY, LLL_CONST_NAMES. A click opens the case card via LLL_SCOPE_OPEN (constellation-scope.js). */
(function () {
  'use strict';
  var RAD = Math.PI / 180, TAU = Math.PI * 2;
  var C = window.LLL_CONST, K = window.LLL_CONST_SKY, N = window.LLL_CONST_NAMES;
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var REDUCED = false; try { REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }

  /* seasons: local sidereal time (hours) at about 9 pm on the 15th of the middle month of each season (Sun RA + 9 h) */
  var SEASONS = [
    { id: 'jan', lst: 4.7, n: ['Winter', 'Summer'], m: 'Dec to Feb' },
    { id: 'apr', lst: 10.5, n: ['Spring', 'Autumn'], m: 'Mar to May' },
    { id: 'jul', lst: 16.6, n: ['Summer', 'Winter'], m: 'Jun to Aug' },
    { id: 'oct', lst: 22.4, n: ['Autumn', 'Spring'], m: 'Sep to Nov' }
  ];
  var LAT = { N: 40, S: -35 };

  /* ---- sky maths ---- */
  function sph(ra, dec) { var a = ra * 15 * RAD, d = dec * RAD; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; }
  function unsph(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [((Math.atan2(v[1], v[0]) / RAD / 15) + 24) % 24, Math.asin(v[2] / l) / RAD]; }
  function ang(a, b) { var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return Math.acos(Math.max(-1, Math.min(1, d))) / RAD; }
  function galToEq(l, b) {   /* galactic (deg) to equatorial (hours, deg), J2000 */
    var ra0 = 192.85948 * RAD, d0 = 27.12825 * RAD, ln = 122.93192 * RAD; l *= RAD; b *= RAD;
    var sd = Math.sin(b) * Math.sin(d0) + Math.cos(b) * Math.cos(d0) * Math.cos(ln - l);
    var y = Math.cos(b) * Math.sin(ln - l), x = Math.sin(b) * Math.cos(d0) - Math.cos(b) * Math.sin(d0) * Math.cos(ln - l);
    return [(((ra0 + Math.atan2(y, x)) / RAD / 15) % 24 + 24) % 24, Math.asin(sd) / RAD];
  }
  function horizonPt(az, lat, lst) {   /* altitude 0, azimuth from north through east */
    var A = az * RAD, p = lat * RAD, d = Math.asin(Math.cos(p) * Math.cos(A)), H = Math.atan2(-Math.sin(A), -Math.sin(p) * Math.cos(A));
    return [(((lst * 15 * RAD - H) / RAD / 15) % 24 + 24) % 24, d / RAD];
  }
  function altOf(ra, dec, lat, lst) { var p = lat * RAD, d = dec * RAD, H = (lst - ra) * 15 * RAD; return Math.asin(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(H)) / RAD; }

  /* ---- figures: centre, angular size, centroid ---- */
  var figs = []; (C || []).forEach(function (c) {
    var k = K && K[c.a]; if (!k) return;
    var vs = k.s.map(function (s) { return sph(s[0], s[1]); }), m = [0, 0, 0]; vs.forEach(function (v) { m[0] += v[0]; m[1] += v[1]; m[2] += v[2]; });
    var cen = unsph(m), cv = sph(cen[0], cen[1]), span = 0; vs.forEach(function (v) { span = Math.max(span, ang(v, cv)); });
    figs.push({ c: c, a: c.a, k: k, ra: cen[0], dec: cen[1], span: Math.max(span * 2, 6), nm: N && N[c.a] });
  });
  var byA = {}; figs.forEach(function (f) { byA[f.a] = f; });

  /* decorative sky: pseudo-random field stars and a Milky Way band along the galactic plane */
  var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var field = []; for (var i = 0; i < 1900; i++) field.push([rnd() * 24, Math.asin(rnd() * 2 - 1) / RAD, rnd()]);
  var band = []; for (i = 0; i < 6500; i++) {
    var l = rnd() * 360, g = (rnd() + rnd() + rnd() - 1.5) * 9, core = Math.cos(l * RAD / 2); var e = galToEq(l, g);
    band.push([e[0], e[1], .035 + .09 * (core * core) * Math.exp(-Math.abs(g) / 6), l < 60 || l > 300 ? 1 : 0]);
  }
  var HAZE = [['255,228,176'], ['176,196,255']].map(function (c) { var h = document.createElement('canvas'); h.width = h.height = 32; var g = h.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(' + c[0] + ',1)'); r.addColorStop(.45, 'rgba(' + c[0] + ',.35)'); r.addColorStop(1, 'rgba(' + c[0] + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return h; });
  var ecl = []; for (i = 0; i <= 120; i++) { var lam = i * 3 * RAD, eps = 23.44 * RAD; ecl.push([((Math.atan2(Math.sin(lam) * Math.cos(eps), Math.cos(lam)) / RAD / 15) + 24) % 24, Math.asin(Math.sin(lam) * Math.sin(eps)) / RAD]); }

  function mount(host) {
    if (!host || !figs.length) return;
    var st = { hemi: 'N', season: 0, grid: true, labels: true, sel: '', hov: '' };
    var view = { ra: 0, dec: 40, fov: 180 }, obs = { lat: 40, lst: 4.7 };
    host.innerHTML =
      '<div class="pd-tools" role="group" aria-label="Sky controls"><input id="pd-q" type="search" placeholder="Find a constellation or code" aria-label="Find a constellation" autocomplete="off">' +
      '<span class="pd-seg" role="group" aria-label="Hemisphere"><button type="button" data-hemi="N" aria-pressed="true">Northern sky</button><button type="button" data-hemi="S" aria-pressed="false">Southern sky</button></span>' +
      '<span class="pd-seg" id="pd-seasons" role="group" aria-label="Seasonal evening sky"></span>' +
      '<button type="button" class="pd-idxbtn" id="pd-idxbtn" aria-expanded="false" aria-controls="pd-drawer">☰ A–Z index</button></div>' +
      '<div class="pd-stage" id="pd-stage"><canvas id="pd-cv" tabindex="0" role="application" aria-label="Overhead planetarium dome with all 88 constellations. Drag to pan, scroll or pinch to zoom, arrow keys pan, plus and minus zoom, Enter opens the selected constellation."></canvas>' +
      '<div class="pd-ctl" role="group" aria-label="Dome view"><button type="button" data-z="in" aria-label="Zoom in">＋</button><button type="button" data-z="out" aria-label="Zoom out">－</button><button type="button" data-z="reset" aria-label="Reset to the overhead sky">⌂</button>' +
      '<button type="button" data-tog="grid" aria-pressed="true" aria-label="Toggle coordinate grid">Grid</button><button type="button" data-tog="labels" aria-pressed="true" aria-label="Toggle constellation names">Names</button></div>' +
      '<div class="pd-chip" id="pd-chip" hidden></div>' +
      '<aside class="pd-drawer" id="pd-drawer" aria-label="Constellation index, A to Z" hidden><div class="pd-dh"><strong>All 88 constellations</strong><button type="button" id="pd-dx" aria-label="Close index">✕</button></div><div class="pd-dl" id="pd-dl"></div></aside></div>' +
      '<p class="pd-read" id="pd-read" aria-live="polite"></p>';
    var $ = function (id) { return host.querySelector('#' + id); };
    var cv = $('pd-cv'), cx = cv.getContext('2d'), stage = $('pd-stage'), chip = $('pd-chip'), drawer = $('pd-drawer'), dl = $('pd-dl'), q = $('pd-q');
    var S = 600, R = 280, DPR = 1, frame = [];

    /* ---- UI ---- */
    function seasonBtns() { $('pd-seasons').innerHTML = SEASONS.map(function (s, i) { return '<button type="button" data-season="' + i + '" aria-pressed="' + (i === st.season) + '" title="' + s.m + ', about 9 pm local">' + s.n[st.hemi === 'N' ? 0 : 1] + '</button>'; }).join(''); }
    function letters() {
      var sorted = figs.slice().sort(function (a, b) { return a.c.n.localeCompare(b.c.n, 'en'); }), cur = '', out = '', t = q.value.trim().toLowerCase();
      sorted.forEach(function (f) {
        if (t && f.c.n.toLowerCase().indexOf(t) < 0 && f.a.toLowerCase() !== t && (f.nm ? f.nm.en.toLowerCase().indexOf(t) < 0 : true)) return;
        var L = f.c.n.charAt(0).toUpperCase(); if (L !== cur) { cur = L; out += '<h4>' + L + '</h4>'; }
        out += '<button type="button" data-a="' + f.a + '"' + (f.a === st.sel ? ' aria-current="true"' : '') + '><span>' + esc(f.c.n) + '</span><small>' + f.a + '</small></button>';
      });
      dl.innerHTML = out || '<p class="pd-none">No match. Try a name such as Orion or a code such as Ori.</p>';
    }
    function setDrawer(open) { drawer.hidden = !open; $('pd-idxbtn').setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { letters(); var cur = dl.querySelector('[aria-current]'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' }); } }
    function showChip() {
      var f = byA[st.sel]; if (!f) { chip.hidden = true; return; }
      var alt = altOf(f.ra, f.dec, obs.lat, obs.lst);
      chip.innerHTML = '<button type="button" class="pd-cx" data-chip="close" aria-label="Dismiss">✕</button><strong>' + esc(f.c.n) + '</strong> <small>' + f.a + (f.nm ? ' · ' + esc(f.nm.en) : '') + '</small>' +
        '<span>' + (alt > 0 ? 'Above the horizon now (' + Math.round(alt) + '° up at the chosen time)' : 'Below the horizon at the chosen time') + '. Alpha star: ' + esc(f.c.star) + '.</span>' +
        '<span class="pd-row"><button type="button" data-chip="open">Open dossier →</button><button type="button" data-chip="zoom">Zoom to figure</button></span>';
      chip.hidden = false;
    }
    function read() {
      var up = 0; figs.forEach(function (f) { if (altOf(f.ra, f.dec, obs.lat, obs.lst) > 0) up++; });
      var s = SEASONS[st.season];
      $('pd-read').textContent = (st.hemi === 'N' ? 'Northern Hemisphere observer (latitude +40°)' : 'Southern Hemisphere observer (latitude −35°)') + ', ' + s.n[st.hemi === 'N' ? 0 : 1] + ' evening sky (' + s.m + ', about 9 pm local). ' + up + ' of 88 constellation centres are above the horizon. Dome centre RA ' + view.ra.toFixed(1) + ' h, Dec ' + (view.dec >= 0 ? '+' : '−') + Math.abs(Math.round(view.dec)) + '°, field ' + Math.round(view.fov) + '° across.';
    }

    /* ---- projection (stereographic, looking up: north up, east left) ---- */
    function proj(ra, dec) {
      var a = (ra - view.ra) * 15 * RAD, d = dec * RAD, d0 = view.dec * RAD;
      var cosc = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a); if (cosc < -0.97) return null;
      var k = 2 / (1 + cosc), f = R / (2 * Math.tan(view.fov * RAD / 4));
      return [S / 2 - k * Math.cos(d) * Math.sin(a) * f, S / 2 - k * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a)) * f];
    }
    var inDome = function (p, pad) { return p && Math.hypot(p[0] - S / 2, p[1] - S / 2) <= R + (pad || 0); };

    function resize() {
      var w = Math.max(240, Math.floor(stage.clientWidth)); DPR = Math.min(2, window.devicePixelRatio || 1);
      S = w; R = S / 2 - 6; cv.width = Math.round(S * DPR); cv.height = Math.round(S * DPR); cv.style.height = S + 'px'; redraw();
    }

    function draw() {
      cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, S, S);
      cx.save(); cx.beginPath(); cx.arc(S / 2, S / 2, R, 0, TAU); cx.clip();
      var bg = cx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, R); bg.addColorStop(0, '#040816'); bg.addColorStop(.7, '#07102a'); bg.addColorStop(1, '#14264f'); cx.fillStyle = bg; cx.fillRect(0, 0, S, S);
      /* Milky Way band */
      cx.globalCompositeOperation = 'lighter';
      var bs = Math.max(5, Math.min(34, R / view.fov * 9)), ga = Math.min(1.6, Math.max(.35, 22 / bs));
      for (var i = 0; i < band.length; i++) { var b = band[i], p = proj(b[0], b[1]); if (!p || !inDome(p, 20)) continue; cx.globalAlpha = Math.min(.5, b[2] * .8 * ga); cx.drawImage(b[3] ? HAZE[0] : HAZE[1], p[0] - bs / 2, p[1] - bs / 2, bs, bs); }
      cx.globalAlpha = 1;
      cx.globalCompositeOperation = 'source-over';
      for (i = 0; i < field.length; i++) { var s = field[i], q2 = proj(s[0], s[1]); if (!q2 || !inDome(q2, 2)) continue; cx.fillStyle = 'rgba(255,255,255,' + (.18 + s[2] * .55) + ')'; var z = s[2] > .93 ? 1.9 : s[2] > .7 ? 1.3 : 1; cx.fillRect(q2[0], q2[1], z, z); }
      /* grid, equator, ecliptic */
      if (st.grid) {
        cx.lineWidth = 1; cx.strokeStyle = 'rgba(224,179,106,.13)';
        for (var h = 0; h < 24; h += 2) { cx.beginPath(); var on = false; for (var dd = -88; dd <= 88; dd += 4) { var g = proj(h, dd); if (!g) { on = false; continue; } if (!on) { cx.moveTo(g[0], g[1]); on = true; } else cx.lineTo(g[0], g[1]); } cx.stroke(); }
        for (var dc = -60; dc <= 60; dc += 30) { cx.beginPath(); on = false; for (var hh = 0; hh <= 24.01; hh += .25) { var g2 = proj(hh % 24, dc); if (!g2) { on = false; continue; } if (!on) { cx.moveTo(g2[0], g2[1]); on = true; } else cx.lineTo(g2[0], g2[1]); } cx.stroke(); }
        cx.strokeStyle = 'rgba(224,179,106,.4)'; cx.setLineDash([6, 5]); cx.beginPath(); on = false; for (hh = 0; hh <= 24.01; hh += .2) { var g3 = proj(hh % 24, 0); if (!g3) { on = false; continue; } if (!on) { cx.moveTo(g3[0], g3[1]); on = true; } else cx.lineTo(g3[0], g3[1]); } cx.stroke();
        cx.strokeStyle = 'rgba(255,210,120,.28)'; cx.beginPath(); on = false; ecl.forEach(function (e2) { var g4 = proj(e2[0], e2[1]); if (!g4) { on = false; return; } if (!on) { cx.moveTo(g4[0], g4[1]); on = true; } else cx.lineTo(g4[0], g4[1]); }); cx.stroke(); cx.setLineDash([]);
      }
      /* horizon: ground shade, glow ring, compass */
      var hz = [], ok = true; for (i = 0; i < 120; i++) { var hp = horizonPt(i * 3, obs.lat, obs.lst), pp = proj(hp[0], hp[1]); if (!pp) { ok = false; break; } hz.push(pp); }
      if (ok) {
        cx.beginPath(); cx.arc(S / 2, S / 2, R + 2, 0, TAU); hz.forEach(function (p3, j) { j ? cx.lineTo(p3[0], p3[1]) : cx.moveTo(p3[0], p3[1]); }); cx.closePath();
        cx.fillStyle = 'rgba(2,4,12,.62)'; cx.fill('evenodd');
        cx.beginPath(); hz.forEach(function (p3, j) { j ? cx.lineTo(p3[0], p3[1]) : cx.moveTo(p3[0], p3[1]); }); cx.closePath();
        cx.strokeStyle = 'rgba(255,200,120,.65)'; cx.lineWidth = 1.6; cx.shadowColor = 'rgba(255,170,80,.7)'; cx.shadowBlur = 10; cx.stroke(); cx.shadowBlur = 0;
      }
      /* figures */
      frame = []; var occ = [], fs = Math.max(10, Math.min(13, S / 46));
      figs.forEach(function (f) {
        var pts = f.k.s.map(function (s5) { return proj(s5[0], s5[1]); }), vis = pts.filter(function (p) { return inDome(p, 40); }).length;
        var cen = proj(f.ra, f.dec); if (!vis && !inDome(cen, 40)) return;
        var alt = altOf(f.ra, f.dec, obs.lat, obs.lst), dim = alt > -3 ? 1 : .42, sel = f.a === st.sel, hov = f.a === st.hov;
        frame.push({ f: f, pts: pts, cen: cen });
        cx.lineCap = 'round'; cx.lineJoin = 'round';
        if (sel || hov) { cx.strokeStyle = 'rgba(255,230,160,' + (.35 * dim) + ')'; cx.lineWidth = 6; cx.beginPath(); f.k.e.forEach(function (e3) { var a2 = pts[e3[0]], b2 = pts[e3[1]]; if (a2 && b2) { cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); } }); cx.stroke(); }
        cx.strokeStyle = sel ? 'rgba(255,240,190,' + dim + ')' : 'rgba(233,196,120,' + (.62 * dim) + ')'; cx.lineWidth = sel ? 2.2 : 1.3; cx.beginPath();
        f.k.e.forEach(function (e3) { var a2 = pts[e3[0]], b2 = pts[e3[1]]; if (a2 && b2) { cx.moveTo(a2[0], a2[1]); cx.lineTo(b2[0], b2[1]); } }); cx.stroke();
        f.k.n.forEach(function (nm, j) { var p4 = pts[j]; if (!p4) return; var proper = !/^(Alpha|Beta|Gamma|Delta|Epsilon|Zeta|Eta|Theta|Iota|Kappa|Lambda|Mu|Nu|Xi|Omicron|Pi|Rho|Sigma|Tau|Upsilon|Phi|Chi|Psi|Omega|\d)/.test(nm), r = proper ? 2.7 : 1.7;
          cx.fillStyle = 'rgba(255,248,225,' + dim + ')'; cx.shadowColor = 'rgba(255,240,200,.9)'; cx.shadowBlur = proper ? 7 : 3; cx.beginPath(); cx.arc(p4[0], p4[1], r, 0, TAU); cx.fill(); cx.shadowBlur = 0; });
      });
      if (st.labels) {
        cx.textAlign = 'center'; cx.textBaseline = 'middle';
        var order = frame.slice().sort(function (a, b) { return (b.f.a === st.sel) - (a.f.a === st.sel) || (b.f.a === st.hov) - (a.f.a === st.hov) || b.f.k.s.length - a.f.k.s.length; });
        order.forEach(function (o) {
          var pts = o.pts.filter(function (p) { return p; }); if (!pts.length) return;
          var mx = 0, my = 0; pts.forEach(function (p) { mx += p[0]; my += p[1]; }); mx /= pts.length; my /= pts.length; if (!inDome([mx, my], -14)) return;
          var big = o.f.a === st.sel || o.f.a === st.hov; cx.font = (big ? '700 ' : '600 ') + fs + 'px system-ui,sans-serif'; var name = o.f.c.n, w = cx.measureText(name).width + 6, h = fs + 4, x0 = mx - w / 2, y0 = my - h / 2 - 12;
          if (!big) for (var j = 0; j < occ.length; j++) { var r2 = occ[j]; if (x0 < r2[0] + r2[2] && x0 + w > r2[0] && y0 < r2[1] + r2[3] && y0 + h > r2[1]) return; }
          occ.push([x0, y0, w, h]); cx.fillStyle = big ? '#fff3c4' : 'rgba(244,227,160,.82)'; cx.shadowColor = '#000'; cx.shadowBlur = 4; cx.fillText(name, mx, my - 12); cx.shadowBlur = 0;
        });
      }
      cx.restore();
      /* rim + compass */
      cx.strokeStyle = '#d4af37'; cx.lineWidth = 3; cx.beginPath(); cx.arc(S / 2, S / 2, R, 0, TAU); cx.stroke();
      cx.strokeStyle = 'rgba(255,240,190,.3)'; cx.lineWidth = 1; cx.beginPath(); cx.arc(S / 2, S / 2, R - 4, 0, TAU); cx.stroke();
      if (ok) { cx.font = '700 ' + Math.max(11, fs) + 'px system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(function (c4) { var hp2 = horizonPt(c4[1], obs.lat, obs.lst), p5 = proj(hp2[0], hp2[1]); if (!p5) return; var dx = p5[0] - S / 2, dy = p5[1] - S / 2, dist = Math.hypot(dx, dy); if (dist > R - 12 || dist < 20) return; var u = [dx / dist, dy / dist]; cx.fillStyle = '#ffd89a'; cx.shadowColor = '#000'; cx.shadowBlur = 5; cx.fillText(c4[0], p5[0] + u[0] * 11, p5[1] + u[1] * 11); cx.shadowBlur = 0; }); }
      /* zenith mark when it is in view */
      var zp = proj(obs.lst, obs.lat); if (inDome(zp, -6)) { cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(zp[0] - 6, zp[1]); cx.lineTo(zp[0] + 6, zp[1]); cx.moveTo(zp[0], zp[1] - 6); cx.lineTo(zp[0], zp[1] + 6); cx.stroke(); }
      read();
    }
    var raf = 0; function redraw() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }
    function clamp() { view.dec = Math.max(-90, Math.min(90, view.dec)); view.ra = ((view.ra % 24) + 24) % 24; view.fov = Math.max(15, Math.min(180, view.fov)); }

    /* ---- camera moves ---- */
    var tw = 0;
    function fly(ra, dec, fov) {
      cancelAnimationFrame(tw); ra = ((ra % 24) + 24) % 24;
      if (REDUCED) { view.ra = ra; view.dec = dec; view.fov = fov; clamp(); redraw(); return; }
      var r0 = view.ra, d0 = view.dec, f0 = view.fov, dr = ((ra - r0 + 36) % 24) - 12, t0 = performance.now(), T = 650;
      (function step(t) { var k = Math.min(1, (t - t0) / T), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; view.ra = r0 + dr * e; view.dec = d0 + (dec - d0) * e; view.fov = f0 + (fov - f0) * e; clamp(); draw(); if (k < 1) tw = requestAnimationFrame(step); })(t0);
    }
    function home() { obs.lat = LAT[st.hemi]; obs.lst = SEASONS[st.season].lst; st.sel = ''; st.hov = ''; chip.hidden = true; fly(obs.lst, obs.lat, 180); }
    function select(a, zoom) { var f = byA[a]; if (!f) return; st.sel = a; showChip(); if (!drawer.hidden) letters(); if (zoom !== false) fly(f.ra, f.dec, Math.max(28, Math.min(90, f.span * 2.6))); else redraw(); }
    function openDossier(a) { if (window.LLL_SCOPE_OPEN) window.LLL_SCOPE_OPEN(a); else location.hash = 'station-telescope'; }

    /* ---- hit testing ---- */
    function segDist(p, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy, t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
    function pick(p, reach) {
      var best = null, bd = reach; frame.forEach(function (o) {
        var d = 1e9; o.f.k.e.forEach(function (e3) { var a2 = o.pts[e3[0]], b2 = o.pts[e3[1]]; if (a2 && b2) d = Math.min(d, segDist(p, a2, b2)); });
        o.pts.forEach(function (s6) { if (s6) d = Math.min(d, Math.hypot(p[0] - s6[0], p[1] - s6[1])); });
        if (o.cen) d = Math.min(d, Math.hypot(p[0] - o.cen[0], p[1] - o.cen[1]) * .9);
        if (d < bd) { bd = d; best = o.f; }
      }); return best;
    }
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S / r.width, (e.clientY - r.top) * S / r.height]; }

    /* ---- pointer: drag pan, pinch zoom, tap select ---- */
    var ptrs = {}, drag = null, pinch = 0;
    /* T14: pan by screen pixels, and let a flick coast to rest (friction .92 per frame; off under reduced motion) */
    var coast = 0;
    function panBy(dx, dy) { var f = R / (2 * Math.tan(view.fov * RAD / 4)), deg = 1 / (f * RAD); view.ra += dx * deg / 15 / Math.max(.25, Math.cos(view.dec * RAD)); view.dec += dy * deg; clamp(); }
    function glide(vx, vy) { cancelAnimationFrame(coast); if (REDUCED || Math.abs(vx) + Math.abs(vy) < 1.2) return; (function step() { vx *= .92; vy *= .92; panBy(vx, vy); draw(); if (Math.abs(vx) + Math.abs(vy) > .15) coast = requestAnimationFrame(step); })(); }
    cv.addEventListener('pointerdown', function (e) { cancelAnimationFrame(coast); var p = pt(e); ptrs[e.pointerId] = p; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cancelAnimationFrame(tw); var ids = Object.keys(ptrs); if (ids.length === 1) drag = { x: p[0], y: p[1], moved: 0 }; else if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag = null; } });
    cv.addEventListener('pointermove', function (e) {
      var p = pt(e); if (ptrs[e.pointerId]) ptrs[e.pointerId] = p; var ids = Object.keys(ptrs);
      if (ids.length === 2 && pinch) { var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 4) { view.fov *= pinch / d; pinch = d; clamp(); redraw(); } return; }
      if (drag) { var dx = p[0] - drag.x, dy = p[1] - drag.y; drag.x = p[0]; drag.y = p[1]; drag.moved += Math.abs(dx) + Math.abs(dy);
        drag.vx = (drag.vx || 0) * .6 + dx * .4; drag.vy = (drag.vy || 0) * .6 + dy * .4; drag.t = performance.now(); panBy(dx, dy); redraw(); }
      else if (e.pointerType === 'mouse') { var h = pick(p, 16), a2 = h ? h.a : ''; if (a2 !== st.hov) { st.hov = a2; cv.style.cursor = a2 ? 'pointer' : 'grab'; redraw(); } }
    });
    function up(e) { var p = ptrs[e.pointerId]; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = 0; var d = drag; if (!Object.keys(ptrs).length) drag = null; if (d && d.moved > 7 && !Object.keys(ptrs).length && performance.now() - (d.t || 0) < 80) glide(d.vx || 0, d.vy || 0); if (!d || d.moved > 7 || !p) return; var h = pick(p, e.pointerType === 'mouse' ? 18 : 28); if (h) select(h.a, false); else { st.sel = ''; chip.hidden = true; redraw(); } }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; pinch = 0; });
    cv.addEventListener('pointerleave', function () { if (st.hov) { st.hov = ''; redraw(); } });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); cancelAnimationFrame(tw); view.fov *= Math.exp(e.deltaY * .0013); clamp(); redraw(); }, { passive: false });
    cv.addEventListener('keydown', function (e) {
      var k = e.key, step = view.fov / 14, used = true, c = Math.max(.25, Math.cos(view.dec * RAD));
      if (k === 'ArrowLeft') view.ra += step / 15 / c; else if (k === 'ArrowRight') view.ra -= step / 15 / c; else if (k === 'ArrowUp') view.dec += step; else if (k === 'ArrowDown') view.dec -= step;
      else if (k === '+' || k === '=') view.fov *= .85; else if (k === '-' || k === '_') view.fov /= .85; else if (k === 'Home') { home(); }
      else if (k === 'Enter' || k === ' ') { var best = st.sel && byA[st.sel] ? byA[st.sel] : pick([S / 2, S / 2], 80); if (best) { if (st.sel === best.a) openDossier(best.a); else select(best.a, false); } }
      else if (k === 'Escape') { st.sel = ''; chip.hidden = true; } else used = false;
      if (used) { e.preventDefault(); cancelAnimationFrame(tw); clamp(); redraw(); }
    });

    /* ---- toolbar, controls, chip, index ---- */
    host.querySelector('.pd-tools').addEventListener('click', function (e) {
      var h = e.target.closest('[data-hemi]'), s = e.target.closest('[data-season]');
      if (h) { st.hemi = h.dataset.hemi; [].forEach.call(host.querySelectorAll('[data-hemi]'), function (b) { b.setAttribute('aria-pressed', b === h ? 'true' : 'false'); }); seasonBtns(); home(); }
      else if (s) { st.season = +s.dataset.season; seasonBtns(); home(); }
      else if (e.target.closest('#pd-idxbtn')) setDrawer(drawer.hidden);
    });
    host.querySelector('.pd-ctl').addEventListener('click', function (e) {
      var z = e.target.closest('[data-z]'), t = e.target.closest('[data-tog]'); cancelAnimationFrame(tw);
      if (z) { if (z.dataset.z === 'reset') home(); else { view.fov *= z.dataset.z === 'in' ? .8 : 1.25; clamp(); redraw(); } }
      else if (t) { st[t.dataset.tog] = !st[t.dataset.tog]; t.setAttribute('aria-pressed', st[t.dataset.tog] ? 'true' : 'false'); redraw(); }
    });
    chip.addEventListener('click', function (e) { var b = e.target.closest('[data-chip]'); if (!b) return; var f = byA[st.sel]; if (b.dataset.chip === 'close') { st.sel = ''; chip.hidden = true; redraw(); } else if (f && b.dataset.chip === 'open') openDossier(f.a); else if (f && b.dataset.chip === 'zoom') fly(f.ra, f.dec, Math.max(28, Math.min(90, f.span * 2.6))); });
    dl.addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; select(b.dataset.a, true); if (window.matchMedia && window.matchMedia('(max-width:700px)').matches) setDrawer(false); });
    $('pd-dx').addEventListener('click', function () { setDrawer(false); $('pd-idxbtn').focus(); });
    drawer.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setDrawer(false); $('pd-idxbtn').focus(); } });
    q.addEventListener('input', function () { if (drawer.hidden) setDrawer(true); else letters(); });
    q.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; var t = q.value.trim().toLowerCase(); if (!t) return; var f = figs.filter(function (x) { return x.a.toLowerCase() === t || x.c.n.toLowerCase() === t; })[0] || figs.filter(function (x) { return x.c.n.toLowerCase().indexOf(t) === 0; })[0] || figs.filter(function (x) { return x.c.n.toLowerCase().indexOf(t) >= 0; })[0]; if (f) { select(f.a, true); cv.focus({ preventScroll: true }); } });

    seasonBtns(); letters(); view.ra = obs.lst; view.dec = obs.lat; view.fov = 180;
    try { new ResizeObserver(resize).observe(stage); } catch (x) { window.addEventListener('resize', resize); }
    resize();
    window.LLL_DOME_STATE = { view: view, obs: obs, st: st, figs: figs };
  }
  window.LLL_DOME = { mount: mount, count: figs.length };
})();
