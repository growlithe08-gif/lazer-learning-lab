/* T21 campus walk: the 21-wing university campus as a walkable toy diorama.
   Every solid thing on screen is a Blender clay render: the campus (assets/t21/campus/campus-*.webp), the Atrium hall
   layer for depth sorting, the Explorer, the Wing Directors and Room Curators (assets/t21/cast) and the clouds.
   The page paints only light and air on top: a twilight sky dome, twinkling stars, a horizon glow and lamp glows.
   LLLCampusWalk.mount(stage, { view: 'walk' | 'map' })
   - walk: arrow keys or W A S D to walk, E or Enter to talk or go in, tap a spot or a person to walk there.
   - map: a higher camera; tap any place to read about it and go there.
   Masters speak through the NPC dialogue box (npc-dialogue.js). */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = 'assets/t21/campus/';
  var WN = ["", "Cosmos & Astronomy", "Matter, Physics & Chemistry", "Wildlife, Fossils & Natural History", "Discovery, Computing & Innovation", "World & Cultures: 195 Nations", "Sports & Champions", "People & Legacies", "Library, Language & Connections", "At the Table", "Earth, Oceans & Climate", "Human Body, Mind & Medicine", "Engineering, Aviation & Megastructures", "Time Machine & Chronicles", "Visual Arts & World Museum of Antiquities", "Screen, Awards & Prizes", "Conquerors, Empires & Military History", "Global Brands & Industry", "Destinations & Journeys", "Motorsport, Cycling & Endurance", "Music, Theatre & Performing Arts", "Laws, Treaties & World Order"];
  var SIGNS = {
    birthday: ['Birthday Time Capsule', 'birthday.html'], languages: ['World Scripts', 'languages.html'], myth: ['Myth & Legend', 'mythology.html'],
    musicals: ['Notable Musicals', 'musicals.html'], aviation: ['Aircraft & Airlines', 'aircraft-airlines.html'], companies: ['Iconic Global Companies', 'global-companies.html'],
    military: ['Military Vehicles & Forces', 'military-vehicles.html'], efl: ['English Football League', 'efl.html'], scores: ['Soundtracks & Scores', 'soundtracks.html'],
    board: ['Curator Quest board', 'immersive-questboard.html#curator']
  };
  function img(src) { var i = new Image(); i.decoding = 'async'; i.src = src; return i; }
  function json(u, cb) { var x = new XMLHttpRequest(); x.open('GET', u); x.onload = function () { try { cb(JSON.parse(x.responseText)); } catch (e) { cb(null); } }; x.onerror = function () { cb(null); }; x.send(); }
  function need(src, test, cb) { if (test()) return cb(); var s = document.createElement('script'); s.src = src; s.onload = cb; s.onerror = cb; document.head.appendChild(s); }
  function talk(kind, ref) {
    need('museum-cast-data.js', function () { return window.LLL_CAST && window.LLL_CAST.rooms; }, function () {
      need('npc-dialogue.js', function () { return window.LLL_NPC_TALK; }, function () { if (window.LLL_NPC_TALK) window.LLL_NPC_TALK(kind, ref); });
    });
  }
  function askBeam() { var f = document.querySelector('.lab-assist-fab'); if (f) f.click(); }

  function mount(stage, opt) {
    opt = opt || {}; var view = opt.view || 'walk';
    json(BASE + 'campus-' + view + '.json', function (J) { if (!J) { stage.classList.add('cw-fail'); return; } need('museum-cast-data.js', function () { return window.LLL_CAST && window.LLL_CAST.rooms; }, function () { run(stage, J, view, opt); }); });
  }

  function run(stage, J, view, opt) {
    var P = J.P, W = J.w, H = J.h, C = window.LLL_CAST || { wings: [], rooms: [] };
    function proj(x, y, z) { z = z || 0; var u = P[0][0] * x + P[0][1] * y + P[0][2] * z + P[0][3], v = P[1][0] * x + P[1][1] * y + P[1][2] * z + P[1][3], w = P[2][0] * x + P[2][1] * y + P[2][2] * z + P[2][3]; return [u / w, v / w]; }
    /* ground plane z = 0: H3 = columns 0, 1, 3 of P; invert for taps */
    var Hm = [[P[0][0], P[0][1], P[0][3]], [P[1][0], P[1][1], P[1][3]], [P[2][0], P[2][1], P[2][3]]];
    var Hi = inv3(Hm);
    function unproj(px, py) { var x = Hi[0][0] * px + Hi[0][1] * py + Hi[0][2], y = Hi[1][0] * px + Hi[1][1] * py + Hi[1][2], w = Hi[2][0] * px + Hi[2][1] * py + Hi[2][2]; return [x / w, y / w]; }
    function hpx(x, y, hgt) { var a = proj(x, y, 0), b = proj(x, y, hgt); return a[1] - b[1]; }

    var cv = document.createElement('canvas'); cv.className = 'cw-canvas'; cv.tabIndex = 0;
    cv.setAttribute('role', 'application');
    cv.setAttribute('aria-label', view === 'map' ? 'Campus map at night. Tab to the list of places below, or tap a building on the map.' : 'University campus at night. Use the arrow keys or W A S D to walk, E or Enter to talk or go in, or tap where you want to walk. A list of every place follows below.');
    stage.appendChild(cv);
    var hud = document.createElement('p'); hud.className = 'cw-hud'; hud.setAttribute('aria-live', 'polite'); stage.appendChild(hud);
    var ctx = cv.getContext('2d');
    var A = { ground: img(BASE + 'campus-' + view + '.webp'), atrium: J.atrium ? img(BASE + 'atrium-' + view + '.webp') : null, exp: img(BASE + 'explorer.webp'), clouds: [0, 1, 2].map(function (i) { return img(BASE + 'cloud' + i + '.webp'); }), beam: img('assets/t16/cast/beam.webp') };

    /* ---------- the people on campus ---------- */
    var npcs = [];
    function addNpc(o) { o.sheet = img(o.src); o.r = .32; o.seed = (o.x * 977 + o.y * 131) | 0; o.hx = o.x; o.hy = o.y; o.st = 'idle'; o.dir = 1; o.lean = 0; o.lv = 0; o.vx = 0; o.cool = 0; o.next = 0; npcs.push(o); }
    C.wings.forEach(function (w) {
      var d = J.doors[w.n]; if (!d) return;
      var vx = J.walk.cx - d[0], vy = J.walk.cy - d[1], L = Math.hypot(vx, vy) || 1;
      addNpc({ kind: 'wing', ref: w.n, name: w.name, role: 'Wing Director · ' + WN[w.n], x: d[0] + vx / L * .55 + vy / L * .42, y: d[1] + vy / L * .55 - vx / L * .42, src: 'assets/t21/cast/wing-' + w.n + '.webp', frames: 5 });
    });
    function room(f) { return C.rooms.filter(function (r) { return r.f === f; })[0]; }
    var doc = room('index.html'), keep = room('study-room.html'), dep = room('departures.html');
    if (doc) addNpc({ kind: 'room', ref: doc, name: doc.name, role: 'Atrium Docent', x: -1.25, y: -1.45, src: 'assets/t21/cast/index.webp', frames: 5 });
    addNpc({ kind: 'beam', name: 'Beam', role: 'Your guide', x: 1.3, y: -2.35, src: 'assets/t16/cast/beam.webp', frames: 2, beam: 1 });
    if (keep) addNpc({ kind: 'room', ref: keep, name: keep.name, role: 'Study Room', x: J.cottage[0] + .95, y: J.cottage[1] + .55, src: 'assets/t21/cast/study-room.webp', frames: 5 });
    if (dep) addNpc({ kind: 'room', ref: dep, name: dep.name, role: 'Departures', x: J.gate[0] - 1.05, y: J.gate[1] + .45, src: 'assets/t21/cast/departures.webp', frames: 5 });

    /* ---------- places ---------- */
    var places = [];
    C.wings.forEach(function (w) { var d = J.doors[w.n]; if (d) places.push({ k: 'door', n: 'Wing ' + ('0' + w.n).slice(-2) + ' · ' + WN[w.n], x: d[0], y: d[1], href: 'wing-experiences.html?wing=' + w.n, r: .55 }); });
    places.push({ k: 'door', n: 'The Grand Atrium', x: 0, y: -.85, href: 'index.html', r: .6 });
    places.push({ k: 'door', n: 'Your Study Room', x: J.cottage[0] + .25, y: J.cottage[1] - .75, href: 'study-room.html', r: .6 });
    places.push({ k: 'door', n: 'Departures', x: J.gate[0], y: J.gate[1] - .25, href: 'departures.html', r: .7 });
    var DN = (window.LLL_CAMPUS && window.LLL_CAMPUS.districts) || [];
    Object.keys(J.districts || {}).forEach(function (k) { var d = J.districts[k], m = DN.filter(function (x) { return String(x.n) === String(k); })[0];
      places.push({ k: 'sign', n: 'District ' + ['I', 'II', 'III', 'IV', 'V'][k - 1] + (m ? ' · ' + m.name : ''), x: d[0], y: d[1] - .3, href: 'index.html#district-' + k, r: .5 }); });
    Object.keys(J.signs).forEach(function (k) { var s = J.signs[k], m = SIGNS[k]; if (m) places.push({ k: 'sign', n: m[0], x: s[0], y: s[1] - .3, href: m[1], r: .45 }); });

    /* ---------- the Explorer ---------- */
    var start = view === 'map' ? null : { x: 0, y: -6.6 };
    var me = start ? { x: start.x, y: start.y, face: 2, f: 0, ft: 0, moving: false, tx: null, ty: null, then: null } : null;
    var FACE = ['down', 'right', 'up', 'left'];
    var EH = view === 'map' ? .9 : .82;     /* explorer height in world units: a toy figure among toy buildings */

    function free(x, y, who) {
      var wk = J.walk, e = ((x - wk.cx) / wk.rx) * ((x - wk.cx) / wk.rx) + ((y - wk.cy) / wk.ry) * ((y - wk.cy) / wk.ry);
      var av = wk.avenue, ok = e <= 1 || (x >= av[0] && x <= av[2] && y >= av[1] && y <= av[3]);
      if (!ok) return false;
      for (var i = 0; i < J.obst.length; i++) {
        var o = J.obst[i];
        if (o[0] === 'box') { if (x > o[1] - .18 && x < o[3] + .18 && y > o[2] - .18 && y < o[4] + .18) return false; }
        else if (Math.hypot(x - o[0], y - o[1]) < o[2] + .18) return false;
      }
      for (var k = 0; k < npcs.length; k++) if (npcs[k] !== who && Math.hypot(x - npcs[k].x, y - npcs[k].y) < npcs[k].r + .2) return false;
      return true;
    }
    function moveBy(dx, dy) {
      if (free(me.x + dx, me.y + dy)) { me.x += dx; me.y += dy; return true; }
      if (dx && free(me.x + dx, me.y)) { me.x += dx; return true; }   /* slide along the wall */
      if (dy && free(me.x, me.y + dy)) { me.y += dy; return true; }
      return false;
    }

    /* ---------- view: scale and camera pan ---------- */
    var dpr = 1, cw = 0, ch = 0, s = 1, camX = 0, camY = 0;
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1); cw = stage.clientWidth; ch = stage.clientHeight;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      s = Math.max(cw / W, ch / (H * .94));
      if (view === 'map') s = Math.max(cw / W, ch / H);
    }
    function camTarget() {
      if (!me) return [(W * s - cw) / 2, (H * s - ch) / 2];
      var p = proj(me.x, me.y, 0); return [p[0] * s - cw / 2, p[1] * s - ch * .62];
    }
    function clampCam() { camX = Math.max(0, Math.min(W * s - cw, camX)); camY = Math.max(0, Math.min(H * s - ch, camY)); }

    /* ---------- sky dome ---------- */
    var stars = [], horizonY = proj(0, 400, 0)[1];
    (function () { var r = 12345; function q() { r = (r * 1103515245 + 12345) >>> 0; return r / 4294967296; } for (var i = 0; i < 170; i++) stars.push([q(), q() * .62, .4 + q() * 1.3, q() * 6.28, .4 + q() * .6]); })();
    var clouds = []; for (var i = 0; i < 6; i++) clouds.push({ i: i % 3, x: i / 6, y: .08 + (i * 37 % 23) / 100, sp: .0000035 + (i % 3) * .0000016, sc: .55 + (i % 3) * .2, a: .5 + (i % 2) * .2 });
    function sky(t) {
      var gy = (horizonY * s - camY);       /* horizon on screen */
      var g = ctx.createLinearGradient(0, 0, 0, Math.max(40, gy + 40));
      g.addColorStop(0, '#050b1a'); g.addColorStop(.45, '#0c1a38'); g.addColorStop(.8, '#1a2f52'); g.addColorStop(1, '#3a4a5e');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      var hg = ctx.createRadialGradient(cw * .5, gy + 10, 10, cw * .5, gy + 10, Math.max(cw, 600) * .7);   /* warm gold glow below the horizon line */
      hg.addColorStop(0, 'rgba(216,180,106,.38)'); hg.addColorStop(.5, 'rgba(216,150,90,.12)'); hg.addColorStop(1, 'rgba(216,150,90,0)');
      ctx.fillStyle = hg; ctx.fillRect(0, 0, cw, ch);
      var par = .25;
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i], sx = ((st[0] * (cw + 300) - camX * par * .4) % (cw + 300) + cw + 300) % (cw + 300) - 150, sy = st[1] * Math.max(gy, 120) - camY * par * .2;
        if (sy > gy - 8) continue;
        var tw = RM ? st[4] : st[4] * (.55 + .45 * Math.sin(t * .0016 * st[2] + st[3]));
        ctx.globalAlpha = tw; ctx.fillStyle = st[2] > 1.4 ? '#ffe9bf' : '#dfe8ff'; ctx.fillRect(sx, sy, st[2], st[2]);
      }
      ctx.globalAlpha = 1;
      var mx = cw * .82 - camX * .05, my = Math.max(36, gy * .22);      /* the moon */
      var mg = ctx.createRadialGradient(mx, my, 2, mx, my, 60); mg.addColorStop(0, 'rgba(255,246,222,.95)'); mg.addColorStop(.22, 'rgba(255,240,205,.9)'); mg.addColorStop(.26, 'rgba(255,236,200,.2)'); mg.addColorStop(1, 'rgba(255,236,200,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 60, 0, 6.29); ctx.fill();
      clouds.forEach(function (c) {
        var im = A.clouds[c.i]; if (!im.complete || !im.naturalWidth) return;
        var w = im.naturalWidth * c.sc * Math.max(.6, s * 1.4), h = im.naturalHeight * c.sc * Math.max(.6, s * 1.4);
        var x = (((c.x + (RM ? 0 : t * c.sp)) % 1.2) - .1) * (cw + w) - w / 2 - camX * .12, y = c.y * Math.max(gy, 160) - camY * .1;
        ctx.globalAlpha = c.a; ctx.drawImage(im, x, y, w, h);
      });
      ctx.globalAlpha = 1;
    }

    /* ---------- drawing ---------- */
    var near = null, hover = null, t0 = performance.now();
    function sprite(o, t) {
      var im = o.sheet; if (!im.complete || !im.naturalWidth) return;
      var fw = im.naturalWidth / o.frames, fh = im.naturalHeight, f = 0;
      if (!o.beam && !RM) { var bl = (t + o.seed * 37) % 4200; if (bl < 130) f = 1; }
      /* T25: Beam used to swap between two frames every 520 ms, and the frames sit 6 px apart, so he hopped. He now keeps one frame and hovers on a smooth sine. */
      var bob = (o.beam && !RM) ? Math.sin(t * .0026 + o.seed) * .035 : 0;
      if (o.wave && t < o.wave) f = o.beam ? 0 : 2;
      var walking = o.st === 'patrol' || (o.st === 'yield' && o.tx != null);
      if (walking && !o.beam) f = 3 + (Math.floor((t + o.seed) / 200) % 2);
      var hpix = hpx(o.x, o.y, view === 'map' ? .95 : .82) * s, wpix = hpix * fw / fh * (o.beam ? 1 : 1);
      var p = proj(o.x, o.y, 0), sx = p[0] * s - camX, sy = p[1] * s - camY;
      var br = RM ? 1 : 1 + Math.sin(t * .0018 + o.seed) * .012;
      if (walking && !RM) br = 1 + Math.sin((t + o.seed) / 64) * .03;               /* squash and stretch in the step */
      if (o.st === 'talk' && !RM) br = 1 + Math.sin(t * .006) * .015;                /* a calm nod while talking */
      ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(sx, sy, wpix * .32, wpix * .1, 0, 0, 6.29); ctx.fill();
      ctx.save(); ctx.translate(sx, sy - bob * hpix); ctx.rotate(o.lean); ctx.scale(o.dir < 0 && !o.beam ? -1 : 1, 1);
      ctx.drawImage(im, f * fw, 0, fw, fh, -wpix / 2 * (2 - br), -hpix * br, wpix * (2 - br), hpix * br);
      ctx.restore();
      o._box = [sx - wpix / 2, sy - hpix, wpix, hpix];
      if (o === near || o === hover) label(sx, sy - hpix - 8, o.name, o.role);
    }
    function explorer(t) {
      var im = A.exp; if (!im.complete || !im.naturalWidth) return;
      var fw = im.naturalWidth / 3, fh = im.naturalHeight / 4;
      var hpix = hpx(me.x, me.y, EH) * s, wpix = hpix * fw / fh, p = proj(me.x, me.y, 0), sx = p[0] * s - camX, sy = p[1] * s - camY;
      var bob = me.moving && !RM ? Math.abs(Math.sin(me.ft / 90)) * 2 : 0, sq = me.moving && !RM ? 1 + Math.sin(me.ft / 45) * .025 : 1;
      ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.beginPath(); ctx.ellipse(sx, sy, wpix * .3, wpix * .1, 0, 0, 6.29); ctx.fill();
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(me.lean || 0);
      ctx.drawImage(im, me.f * fw, me.face * fh, fw, fh, -wpix * (2 - sq) / 2, -hpix * sq - bob, wpix * (2 - sq), hpix * sq);
      ctx.restore();
    }
    function label(x, y, a, b) {
      ctx.font = '600 13px system-ui, sans-serif'; var w1 = ctx.measureText(a).width; ctx.font = '500 11px system-ui, sans-serif'; var w2 = b ? ctx.measureText(b).width : 0;
      var w = Math.max(w1, w2) + 18, h = b ? 38 : 24; x = Math.max(w / 2 + 4, Math.min(cw - w / 2 - 4, x)); y = Math.max(h + 4, y);
      ctx.fillStyle = 'rgba(8,14,30,.88)'; rr(x - w / 2, y - h, w, h, 9); ctx.fill(); ctx.strokeStyle = 'rgba(216,180,106,.75)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#f6f1e6'; ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(a, x, y - h + 16);
      if (b) { ctx.fillStyle = '#d8b46a'; ctx.font = '500 11px system-ui, sans-serif'; ctx.fillText(b, x, y - h + 31); }
      ctx.textAlign = 'left';
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function glows(t) {
      ctx.globalCompositeOperation = 'lighter';
      J.lamps.forEach(function (l, i) {
        var p = proj(l[0], l[1], l[2]), x = p[0] * s - camX, y = p[1] * s - camY, R = Math.max(14, hpx(l[0], l[1], 1) * s * .55);
        var fl = RM ? 1 : .9 + .1 * Math.sin(t * .003 + i * 1.7);
        var g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,214,140,' + (.55 * fl) + ')'); g.addColorStop(.35, 'rgba(255,190,100,' + (.18 * fl) + ')'); g.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    function placeMarks() {
      places.forEach(function (pl) {
        var p = proj(pl.x, pl.y, 0), x = p[0] * s - camX, y = p[1] * s - camY;
        pl._pt = [x, y];
        if (pl.k === 'door' && view !== 'map' && pl !== near && pl !== hover) { ctx.fillStyle = 'rgba(216,180,106,.85)'; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.fill(); }
        if (pl === near || pl === hover || view === 'map') {
          if (view === 'map' && pl !== near && pl !== hover) { ctx.fillStyle = pl.k === 'door' ? 'rgba(216,180,106,.95)' : 'rgba(246,241,230,.8)'; ctx.beginPath(); ctx.arc(x, y, pl.k === 'door' ? 5 : 3.5, 0, 6.29); ctx.fill(); return; }
          label(x, y - 10, pl.n, view === 'map' ? 'Tap to visit' : (pl.k === 'door' ? 'Press E or tap to go in' : 'Press E or tap to open'));
        }
      });
    }
    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sky(t);
      var g = A.ground; if (g.complete && g.naturalWidth) ctx.drawImage(g, -camX, -camY, W * s, H * s);
      glows(t);
      var list = npcs.slice(); if (me) list.push(me);
      list.sort(function (a, b) { return b.y - a.y; });
      var atriumDrawn = !A.atrium;
      list.forEach(function (o) {
        if (!atriumDrawn && o.y < J.atriumSplitY) { atrium(); atriumDrawn = true; }
        if (o === me) explorer(t); else sprite(o, t);
      });
      if (!atriumDrawn) atrium();
      placeMarks();
      if (me && near && near.name) { var p = proj(near.x, near.y, 0); }
    }
    function atrium() { var a = A.atrium, b = J.atrium; if (a && a.complete && a.naturalWidth) ctx.drawImage(a, b[0] * s - camX, b[1] * s - camY, b[2] * s, b[3] * s); }

    /* ---------- input ---------- */
    var keys = {};
    cv.dataset.walk = '1';   /* T34: lll-universal.js routes the keyboard here while the campus is on screen; no click needed */
    cv.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].indexOf(k) >= 0) { keys[k] = 1; if (me) { me.tx = null; me.then = null; } e.preventDefault(); kick(); }
      if ((k === 'e' || k === 'enter' || k === ' ') && near) { e.preventDefault(); use(near); }
    });
    cv.addEventListener('keyup', function (e) { delete keys[e.key.toLowerCase()]; });
    cv.addEventListener('blur', function () { keys = {}; });
    function hit(cx, cy) {
      for (var i = npcs.length - 1; i >= 0; i--) { var b = npcs[i]._box; if (b && cx >= b[0] - 6 && cx <= b[0] + b[2] + 6 && cy >= b[1] - 6 && cy <= b[1] + b[3] + 4) return npcs[i]; }
      var best = null, bd = 30; places.forEach(function (pl) { if (!pl._pt) return; var d = Math.hypot(cx - pl._pt[0], cy - pl._pt[1]); if (d < bd) { bd = d; best = pl; } });
      return best;
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var q = pos(e), h = hit(q[0], q[1]); if (h !== hover) { hover = h; cv.style.cursor = h ? 'pointer' : (me ? 'crosshair' : 'default'); kick(); } });
    cv.addEventListener('click', function (e) {
      cv.focus({ preventScroll: true });
      var q = pos(e), h = hit(q[0], q[1]);
      if (!me) { if (h && (h === hover || e.pointerType === 'mouse')) use(h); else if (h) { hover = h; hud.textContent = (h.n || h.name) + '. Tap again to ' + (h.kind ? 'talk' : 'go there') + '.'; kick(); } return; }
      if (h) { var tx = h.x, ty = h.y + (h.kind ? -.55 : -.1); go(tx, ty, h); return; }
      var w = unproj((q[0] + camX) / s, (q[1] + camY) / s); go(w[0], w[1], null);
    });
    function go(x, y, then) { me.tx = x; me.ty = y; me.then = then; me.stuck = 0; kick(); }
    function use(o) {
      if (!o) return;
      if (o.kind === 'beam') { o.wave = performance.now() + 900; return askBeam(); }
      if (o.kind) { o.wave = performance.now() + 1100; talking = o; return talk(o.kind, o.ref); }
      if (o.href) location.href = o.href;
    }
    window.LLLCampusTP = function (i) { var pl = places[i]; if (!pl) return; if (!me) return use(pl); me.x = pl.x; me.y = pl.y - .5; if (!free(me.x, me.y)) me.y -= .5; me.tx = null; kick(); cv.focus({ preventScroll: true }); };

    /* ---------- State Tree for each master on campus (after Unreal's State Trees) ----------
       Idle: stand at home, breathe and blink. Greet: when the Explorer comes within reach, turn and wave, then a
       cool-down. Patrol: now and then stroll a few steps round home, never into a wall, a lamp or another person.
       Talk: while their conversation is open, face the Explorer and nod. Yield: step aside when the Explorer walks
       straight at them, and after a talk; then walk back home. Secondary motion (after Control Rig springs): a
       damped spring leans each figure into its motion and lets it settle past upright when it stops.
       Reduced motion: nobody walks; the states still decide who faces whom. */
    var talking = null;
    document.addEventListener('lll-npc-talk', function (e) { if (!(e.detail || {}).open) talking = null; });
    function rand(o) { o.seed = (o.seed * 1103515245 + 12345) >>> 0; return (o.seed % 10000) / 10000; }
    function okFor(o, x, y) { return free(x, y, o) && (!me || Math.hypot(x - me.x, y - me.y) > .55); }
    function stepTo(o, sp, dt) {
      var vx = o.tx - o.x, vy = o.ty - o.y, L = Math.hypot(vx, vy), d = sp * dt / 1000;
      if (L < .03) { o.tx = null; o.vx = 0; return true; }
      var nx = o.x + vx / L * Math.min(d, L), ny = o.y + vy / L * Math.min(d, L);
      if (!okFor(o, nx, ny)) { o.tx = null; o.vx = 0; return true; }
      o.vx = (nx - o.x) / (dt / 1000); o.x = nx; o.y = ny; if (Math.abs(vx) > .01) o.dir = vx < 0 ? -1 : 1; return false;
    }
    function brain(o, dt, now) {
      var dme = me ? Math.hypot(o.x - me.x, o.y - me.y) : 1e9;
      if (talking === o) { o.st = 'talk'; o.tx = null; o.vx = 0; if (me) o.dir = me.x < o.x ? -1 : 1; }
      else if (o.st === 'talk') { o.st = 'yield'; o.cool = now + 9000; o.tx = o.hx; o.ty = o.hy; }
      else if (o.st === 'yield') { if (o.tx == null || RM) { o.st = 'idle'; o.next = now + 3000 + rand(o) * 5000; if (RM) { o.x = o.hx; o.y = o.hy; } } else stepTo(o, .5, dt); }
      else if (me && me.moving && dme < .75 && !RM) {                       /* yield the path */
        var hx = me.tx != null ? me.tx - me.x : (me.face === 1 ? 1 : me.face === 3 ? -1 : 0), hy = me.tx != null ? me.ty - me.y : (me.face === 2 ? 1 : me.face === 0 ? -1 : 0), L = Math.hypot(hx, hy) || 1;
        var px = -hy / L, py = hx / L, sgn = ((o.x - me.x) * px + (o.y - me.y) * py) >= 0 ? 1 : -1;
        var ax = o.x + px * sgn * .4, ay = o.y + py * sgn * .4;
        if (free(ax, ay, o)) { o.st = 'yield'; o.tx = ax; o.ty = ay; o.cool = now + 6000; }
      }
      else if (me && dme < 1.6 && now > o.cool && o.st !== 'greet') { o.st = 'greet'; o.until = now + 1300; o.wave = now + 1100; o.dir = me.x < o.x ? -1 : 1; o.cool = now + 12000; o.tx = null; }
      else if (o.st === 'greet') { if (now > o.until) { o.st = 'idle'; o.next = now + 2500 + rand(o) * 4000; } }
      else if (o.st === 'idle') {
        if (!o.next) o.next = now + 2000 + rand(o) * 9000;
        if (Math.hypot(o.x - o.hx, o.y - o.hy) > .08 && dme > 1.3 && !RM) { o.st = 'yield'; o.tx = o.hx; o.ty = o.hy; }
        else if (now > o.next && dme > 1.2 && !RM) {
          var a = rand(o) * 6.283, r = .18 + rand(o) * .22, x = o.hx + Math.cos(a) * r, y = o.hy + Math.sin(a) * r;
          if (okFor(o, x, y)) { o.st = 'patrol'; o.tx = x; o.ty = y; } else o.next = now + 1500;
        }
      }
      else if (o.st === 'patrol') { if (dme < .9 || stepTo(o, .42, dt)) { o.st = 'idle'; o.tx = null; o.next = now + 4000 + rand(o) * 8000; } }
      /* the lean spring: target follows sideways speed; stiffness 60, damping 9 */
      if (!RM) { var tgt = Math.max(-.09, Math.min(.09, o.vx * .12)); o.lv += ((tgt - o.lean) * 60 - o.lv * 9) * dt / 1000; o.lean += o.lv * dt / 1000; } else o.lean = 0;
      if (o.st !== 'patrol' && o.st !== 'yield') o.vx *= .8;
    }

    /* ---------- loop ---------- */
    var raf = 0, last = 0, vis = true, sayN = null;
    function step(dt, t) {
      if (me) {
        var sp = 2.3 * dt / 1000, dx = 0, dy = 0;
        if (keys.arrowup || keys.w) dy += 1; if (keys.arrowdown || keys.s) dy -= 1; if (keys.arrowleft || keys.a) dx -= 1; if (keys.arrowright || keys.d) dx += 1;
        if (!dx && !dy && me.tx != null) {
          var vx = me.tx - me.x, vy = me.ty - me.y, L = Math.hypot(vx, vy);
          if (L < .12 || me.stuck > 30) { var th = me.then; me.tx = null; me.then = null; if (th) { var dd = Math.hypot(th.x - me.x, th.y - me.y); if (dd < 1.2) use(th); } }
          else { dx = vx / L; dy = vy / L; }
        }
        me.moving = !!(dx || dy);
        if (me.moving) {
          var L2 = Math.hypot(dx, dy); dx /= L2; dy /= L2;
          if (!moveBy(dx * sp, dy * sp)) me.stuck = (me.stuck || 0) + 1; else me.stuck = 0;
          me.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
          me.ft += dt; me.f = 1 + (Math.floor(me.ft / 170) % 2);
        } else { me.f = 0; }
        /* what is near */
        var nb = null, nd = 1e9;
        npcs.forEach(function (o) { var d = Math.hypot(o.x - me.x, o.y - me.y); if (d < .95 && d < nd) { nd = d; nb = o; } });
        places.forEach(function (pl) { var d = Math.hypot(pl.x - me.x, pl.y - me.y); if (d < pl.r + .35 && d < nd) { nd = d; nb = pl; } });
        if (nb !== near) { near = nb; if (near && near !== sayN) { sayN = near; hud.textContent = near.kind ? 'Near ' + near.name + ', ' + near.role + '. Press E to talk.' : 'Near ' + near.n + '. Press E to go in.'; if (near.kind && !RM) near.wave = performance.now() + 1100; } if (!near) hud.textContent = ''; }
      }
      var now = performance.now(); npcs.forEach(function (o) { brain(o, dt, now); });
      if (me) { if (!RM) { var tg = me.moving ? (me.face === 1 ? .05 : me.face === 3 ? -.05 : 0) : 0; me.lv = (me.lv || 0) + ((tg - (me.lean || 0)) * 60 - (me.lv || 0) * 9) * dt / 1000; me.lean = (me.lean || 0) + me.lv * dt / 1000; } else me.lean = 0; }
      var ct = camTarget(), k = RM ? 1 : Math.min(1, dt / 160);
      camX += (ct[0] - camX) * k; camY += (ct[1] - camY) * k; clampCam();
    }
    function frame(t) {
      var dt = Math.min(64, t - (last || t)); last = t;
      step(dt, t); draw(t - t0);
      var busy = me && (me.moving || me.tx != null || Object.keys(keys).length);
      raf = vis && !document.hidden && (!RM || busy) ? requestAnimationFrame(frame) : 0;
      if (RM && !busy) raf = 0;
    }
    function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    size(); var ct0 = camTarget(); camX = ct0[0]; camY = ct0[1]; clampCam();
    new ResizeObserver(function () { size(); clampCam(); kick(); }).observe(stage);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis) kick(); }).observe(stage);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });
    [A.ground, A.atrium, A.exp, A.beam].concat(A.clouds).concat(npcs.map(function (o) { return o.sheet; })).forEach(function (i) { if (i) i.addEventListener('load', kick); });
    kick();
    stage.__campus = { places: places, npcs: npcs, me: me, proj: proj, free: free, use: use };
    if (opt.onready) opt.onready(stage.__campus);
  }
  function inv3(m) {
    var a = m[0][0], b = m[0][1], c = m[0][2], d = m[1][0], e = m[1][1], f = m[1][2], g = m[2][0], h = m[2][1], i = m[2][2];
    var A = e * i - f * h, B = -(d * i - f * g), Cc = d * h - e * g, det = a * A + b * B + c * Cc;
    return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [Cc / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
  }
  window.LLLCampusWalk = { mount: mount };
})();
