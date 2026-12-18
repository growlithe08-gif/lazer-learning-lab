/* T24: The Milky Way as a luminous toy-diorama galaxy on a gold-rimmed plinth.
   Golden core and bar, four schematic arms of blue-white stars, dark dust lanes on the inner edge of each arm,
   pink star-forming nebulae, bright star clusters and clickable gold arm markers.
   Star positions are generated for illustration; they are not a map of real stars. */
(function () {
  'use strict';
  var cv = document.getElementById('gx'); if (!cv) return;
  var cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rot = .4, tilt = .9, zoom = 1, spin = !RM, labels = true, nebulae = true, focus = null, off = { x: 0, y: 0 };
  function rnd(seed) { var s = seed; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }
  var R = rnd(42), TAU = Math.PI * 2;
  var arms = [
    { n: 'Perseus Arm', a: 0 }, { n: 'Scutum–Centaurus Arm', a: Math.PI / 2 },
    { n: 'Sagittarius Arm', a: Math.PI }, { n: 'Norma–Outer Arm', a: 3 * Math.PI / 2 }
  ];
  function armAngle(a, r) { return a + Math.log(1 + r * 5) * 2.4; }
  function gauss() { return (R() + R() + R() - 1.5) / 1.5; }

  /* sprites: soft glow discs rendered once */
  function glow(size, stops) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
  }
  var SPR = {
    blue: glow(32, [[0, 'rgba(235,244,255,1)'], [.25, 'rgba(160,200,255,.55)'], [1, 'rgba(80,120,255,0)']]),
    gold: glow(32, [[0, 'rgba(255,248,225,1)'], [.25, 'rgba(255,205,120,.6)'], [1, 'rgba(255,160,60,0)']]),
    pink: glow(64, [[0, 'rgba(255,150,190,.55)'], [.4, 'rgba(230,90,150,.22)'], [1, 'rgba(160,40,120,0)']]),
    teal: glow(64, [[0, 'rgba(140,230,255,.35)'], [.5, 'rgba(70,150,230,.12)'], [1, 'rgba(40,80,200,0)']]),
    core: glow(256, [[0, 'rgba(255,250,230,1)'], [.08, 'rgba(255,226,160,.95)'], [.3, 'rgba(255,180,90,.42)'], [.65, 'rgba(200,120,60,.1)'], [1, 'rgba(120,60,30,0)']])
  };

  var stars = [], dust = [], neb = [], clusters = [];
  for (var i = 0; i < 7600; i++) {
    var arm = arms[i % 4], r = .1 + Math.pow(R(), .75) * .92, th = armAngle(arm.a, r) + gauss() * (.32 / (r + .3));
    var warm = R() < (r < .3 ? .55 : .1);
    stars.push({ x: Math.cos(th) * r, y: Math.sin(th) * r, z: gauss() * .022 * (1 - r * .5), s: .5 + R() * 1.3, w: warm, a: .3 + R() * .6, big: R() < .045 });
    if (i % 4 === 0 && r > .2) {
      var tdust = armAngle(arm.a, r) - .14 / (r + .25) + gauss() * .07;
      dust.push({ x: Math.cos(tdust) * r, y: Math.sin(tdust) * r, z: 0, s: 2 + R() * 4 });
    }
  }
  /* inter-arm haze */
  for (i = 0; i < 2600; i++) {
    var rr = Math.pow(R(), .6) * 1.0, tt = R() * TAU;
    stars.push({ x: Math.cos(tt) * rr, y: Math.sin(tt) * rr, z: gauss() * .03, s: .5 + R() * .7, w: R() < .3, a: .12 + R() * .25 });
  }
  /* bulge and bar (drawn schematically) */
  for (i = 0; i < 2200; i++) {
    var br = Math.pow(R(), 2) * .22, bt = R() * TAU, bar = i % 2 === 0;
    var bx = bar ? gauss() * .2 : Math.cos(bt) * br, by = bar ? gauss() * .055 : Math.sin(bt) * br * .8;
    var ba = .47;
    stars.push({ x: bx * Math.cos(ba) - by * Math.sin(ba), y: bx * Math.sin(ba) + by * Math.cos(ba), z: gauss() * .06 * (1 - br * 3), s: .6 + R() * 1.2, w: true, a: .45 + R() * .5 });
  }
  for (i = 0; i < 46; i++) {
    var na = arms[i % 4], nr = .3 + R() * .62, nth = armAngle(na.a, nr) + gauss() * .08;
    neb.push({ x: Math.cos(nth) * nr, y: Math.sin(nth) * nr, s: 18 + R() * 30, k: R() < .7 ? 'pink' : 'teal', a: .45 + R() * .4 });
  }
  for (i = 0; i < 22; i++) {
    var ca = arms[i % 4], cr = .28 + R() * .62, cth = armAngle(ca.a, cr) + gauss() * .1, n = 8 + Math.floor(R() * 10), pts = [];
    for (var k = 0; k < n; k++) pts.push([gauss() * .012, gauss() * .012]);
    clusters.push({ x: Math.cos(cth) * cr, y: Math.sin(cth) * cr, p: pts });
  }
  var bg = Array.from({ length: 260 }, function () { return { x: R(), y: R(), s: R() * 1.3, a: .2 + R() * .6 }; });

  var SUN = { x: .52 * Math.cos(2.1), y: .52 * Math.sin(2.1) };
  var ARM_TXT = 'One of the sweeping lanes of young stars, gas and dust. Astronomers are still refining how many major arms there are and where they lie.';
  var marks = [
    { k: 'gc', n: 'Galactic centre · Sagittarius A*', t: 'The bright bulge at the middle. A supermassive black hole about four million times the Sun’s mass sits here.', x: 0, y: 0 },
    { k: 'sun', n: 'You are here · the Sun', t: 'About 26,000 light-years from the centre, in a small spur of stars between two larger arms. Every star you see at night is nearby, inside this one galaxy.', x: SUN.x, y: SUN.y },
    { k: 'bar', n: 'The central bar', t: 'The Milky Way is a barred spiral: a long bar of mostly older, yellower stars crosses the centre. Its exact length and angle are still being measured.', x: .17 * Math.cos(.47), y: .17 * Math.sin(.47) }
  ].concat(arms.map(function (a, i) { var r = .74, th = armAngle(a.a, r); return { k: 'a' + i, n: a.n, t: ARM_TXT, x: Math.cos(th) * r, y: Math.sin(th) * r }; }));

  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function proj(x, y, z) {
    var c = Math.cos(rot), s = Math.sin(rot), rx = x * c - y * s, ry = x * s + y * c, sc = Math.min(W, H * 1.35) * .38 * zoom, ty = Math.sin(tilt), tc = Math.cos(tilt);
    return { px: W / 2 + rx * sc + off.x, py: H / 2 + ry * sc * ty - z * sc * tc + off.y, k: sc };
  }

  function plinth() {
    var g = proj(0, 0, 0), rx = g.k * 1.16, ry = rx * Math.sin(tilt), depth = Math.max(4, g.k * .09 * Math.cos(tilt));
    cx.save();
    cx.translate(g.px, g.py);
    /* side of the plinth */
    cx.fillStyle = '#121a30';
    cx.beginPath(); cx.ellipse(0, depth, rx, ry, 0, 0, Math.PI); cx.lineTo(-rx, 0); cx.ellipse(0, 0, rx, ry, 0, Math.PI, 0, true); cx.closePath(); cx.fill();
    var sg = cx.createLinearGradient(-rx, 0, rx, 0); sg.addColorStop(0, 'rgba(216,180,106,.0)'); sg.addColorStop(.5, 'rgba(216,180,106,.22)'); sg.addColorStop(1, 'rgba(216,180,106,0)');
    cx.fillStyle = sg; cx.fill();
    /* top of the plinth */
    var tg = cx.createRadialGradient(0, 0, 0, 0, 0, rx); tg.addColorStop(0, '#1d2747'); tg.addColorStop(1, '#0c1226');
    cx.fillStyle = tg; cx.beginPath(); cx.ellipse(0, 0, rx, ry, 0, 0, TAU); cx.fill();
    cx.strokeStyle = '#d8b46a'; cx.lineWidth = 2; cx.globalAlpha = .9; cx.stroke();
    cx.globalAlpha = .35; cx.lineWidth = 1; cx.beginPath(); cx.ellipse(0, depth, rx, ry, 0, 0, Math.PI); cx.stroke();
    cx.restore(); cx.globalAlpha = 1;
  }

  function draw() {
    cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    var bgr = cx.createLinearGradient(0, 0, 0, H); bgr.addColorStop(0, '#03050d'); bgr.addColorStop(1, '#0a1022');
    cx.fillStyle = bgr; cx.fillRect(0, 0, W, H);
    cx.fillStyle = '#fff';
    bg.forEach(function (b) { cx.globalAlpha = b.a * .5; cx.fillRect(b.x * W, b.y * H, b.s, b.s); });
    cx.globalAlpha = 1;
    plinth();
    var g = proj(0, 0, 0), zk = .6 + zoom * .5, sy = Math.sin(tilt);
    cx.globalCompositeOperation = 'lighter';
    /* disc haze */
    cx.globalAlpha = .55; var hr = g.k * 1.05;
    cx.save(); cx.translate(g.px, g.py); cx.scale(1, sy);
    var hz = cx.createRadialGradient(0, 0, 0, 0, 0, hr); hz.addColorStop(0, 'rgba(255,210,140,.5)'); hz.addColorStop(.25, 'rgba(150,160,255,.16)'); hz.addColorStop(1, 'rgba(20,30,80,0)');
    cx.fillStyle = hz; cx.beginPath(); cx.arc(0, 0, hr, 0, TAU); cx.fill(); cx.restore();
    if (nebulae) neb.forEach(function (n) {
      var p = proj(n.x, n.y, 0), s = n.s * zk * (g.k / 260);
      cx.globalAlpha = n.a; cx.drawImage(SPR[n.k], p.px - s, p.py - s * sy, s * 2, s * 2 * sy);
    });
    for (var i = 0; i < stars.length; i++) {
      var st = stars[i], p = proj(st.x, st.y, st.z), z = st.s * zk;
      cx.globalAlpha = st.a;
      if (st.big) { cx.drawImage(st.w ? SPR.gold : SPR.blue, p.px - z * 2.4, p.py - z * 2.4, z * 4.8, z * 4.8); }
      else { cx.fillStyle = st.w ? '#ffdca0' : '#bcd4ff'; cx.fillRect(p.px, p.py, z, z); }
    }
    clusters.forEach(function (c) {
      c.p.forEach(function (q) { var p = proj(c.x + q[0], c.y + q[1], 0), z = 1.6 * zk; cx.globalAlpha = .9; cx.drawImage(SPR.blue, p.px - z * 2, p.py - z * 2, z * 4, z * 4); });
    });
    var cs = g.k * .55; cx.globalAlpha = .95;
    cx.drawImage(SPR.core, g.px - cs, g.py - cs * Math.max(.45, sy), cs * 2, cs * 2 * Math.max(.45, sy));
    /* dust lanes absorb light */
    cx.globalCompositeOperation = 'source-over';
    cx.fillStyle = '#1a0f0a';
    dust.forEach(function (d) { var p = proj(d.x, d.y, 0), z = d.s * zk * (g.k / 300); cx.globalAlpha = .1; cx.beginPath(); cx.ellipse(p.px, p.py, z * .8, z * .8 * sy, 0, 0, TAU); cx.fill(); });
    cx.globalAlpha = 1;
    /* markers: gold pins standing on the disc */
    var t = Date.now();
    marks.forEach(function (m) {
      var p = proj(m.x, m.y, 0), x = p.px, y = p.py, sun = m.k === 'sun', on = focus === m, h = sun ? 26 : 18;
      cx.strokeStyle = 'rgba(216,180,106,.85)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, y - h); cx.stroke();
      cx.beginPath(); cx.arc(x, y - h, sun ? 6 : 4.5, 0, TAU); cx.fillStyle = sun ? '#ffd24a' : on ? '#ffe9b0' : '#d8b46a'; cx.fill();
      cx.strokeStyle = '#0b1226'; cx.lineWidth = 1.2; cx.stroke();
      if (sun || on) { cx.strokeStyle = '#ffd24a'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y - h, 12 + (RM ? 0 : Math.sin(t / 300) * 2), 0, TAU); cx.stroke(); }
      if (labels) {
        cx.font = '600 12px system-ui,sans-serif'; var tw = cx.measureText(m.n).width;
        cx.fillStyle = 'rgba(8,13,30,.78)'; cx.fillRect(x + 9, y - h - 19, tw + 10, 18);
        cx.fillStyle = sun ? '#ffe9a0' : '#f1e3bf'; cx.fillText(m.n, x + 14, y - h - 6);
      }
      m._x = x; m._y = y - h;
    });
  }
  var last = 0;
  function tick(ts) { if (spin) rot += .0008; if (!document.hidden && ts - last > 30) { last = ts; draw(); } requestAnimationFrame(tick); }
  function show(m) { focus = m; document.getElementById('ph').textContent = m.n; document.getElementById('pt').textContent = m.t; }
  var drag = null;
  cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, r: rot, t: tilt, moved: false }; });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; rot = drag.r + dx * .006; tilt = Math.max(.25, Math.min(1.45, drag.t + dy * .005)); if (RM) draw(); });
  cv.addEventListener('pointerup', function (e) {
    if (drag && !drag.moved) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 30;
      marks.forEach(function (m) { var d = Math.hypot(m._x - x, m._y - y); if (d < bd) { bd = d; best = m; } });
      if (best) show(best);
    }
    drag = null;
  });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); zoom = Math.max(.6, Math.min(4, zoom * (e.deltaY < 0 ? 1.1 : .9))); }, { passive: false });
  cv.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === '+' || k === '=') zoom = Math.min(4, zoom * 1.15); else if (k === '-') zoom = Math.max(.6, zoom / 1.15);
    else if (k === 'ArrowLeft') rot -= .1; else if (k === 'ArrowRight') rot += .1;
    else if (k === 'ArrowUp') tilt = Math.min(1.45, tilt + .08); else if (k === 'ArrowDown') tilt = Math.max(.25, tilt - .08);
    else if (k === 'Enter' || k === ' ') { var idx = focus ? (marks.indexOf(focus) + 1) % marks.length : 0; show(marks[idx]); }
    else return;
    e.preventDefault();
  });
  function bind(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener('click', fn); return b; }
  bind('zin', function () { zoom = Math.min(4, zoom * 1.2); });
  bind('zout', function () { zoom = Math.max(.6, zoom / 1.2); if (zoom <= 1.05) { off.x = 0; off.y = 0; } });
  var sb = bind('spin', function () { spin = !spin; sb.setAttribute('aria-pressed', String(spin)); });
  if (sb) sb.setAttribute('aria-pressed', String(spin));
  var lb = bind('lab', function () { labels = !labels; lb.setAttribute('aria-pressed', String(labels)); });
  var nb = bind('neb', function () { nebulae = !nebulae; nb.setAttribute('aria-pressed', String(nebulae)); });
  bind('sun', function () { show(marks[1]); zoom = 2.2; off.x = 0; off.y = 0; var p = proj(SUN.x, SUN.y, 0); off.x = W / 2 - p.px; off.y = H / 2 - p.py; });
  addEventListener('resize', size); size(); draw(); requestAnimationFrame(tick);
})();
