/* T25 The Multi-Sport Simulation Arena (sports-sim.html).
   One canvas, thirteen arcade simulations. Every rule line printed beside a sim is a basic, widely published rule of that
   sport; speeds, odds and opponents are arcade values, not real performance data. Keyboard: arrow keys / WASD, Space = action,
   Shift / B = second action. Touch: the on-screen pad under the canvas. */
(function () {
  'use strict';
  var root = document.getElementById('sim-arena'); if (!root) return;
  var W = 960, H = 540;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var C = { ink: '#f6ecd6', dim: '#b9ae99', gold: '#d8b46a', navy: '#0b1626', navy2: '#13253b', red: '#e2463b', blue: '#2f7fd6', green: '#3f8a3a', grass2: '#4b9a44', white: '#f4f2eb' };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- shared drawing helpers ---------- */
  var FS = 1;
  function txt(g, s, x, y, size, col, align, weight) { g.font = (weight || 700) + ' ' + Math.round((size || 18) * FS) + 'px system-ui,-apple-system,Segoe UI,sans-serif'; g.fillStyle = col || C.ink; g.textAlign = align || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
  function rr(g, x, y, w, h, r, fill, stroke) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } }
  function circ(g, x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
  function person(g, x, y, s, shirt, skin) { // clay-toy figure seen from the side/front
    s = s || 1; circ(g, x, y - 46 * s, 11 * s, skin || '#e8b98a'); rr(g, x - 12 * s, y - 34 * s, 24 * s, 30 * s, 8 * s, shirt || C.red);
    g.fillStyle = '#1c2230'; g.fillRect(x - 10 * s, y - 6 * s, 8 * s, 6 * s); g.fillRect(x + 2 * s, y - 6 * s, 8 * s, 6 * s);
  }
  function meter(g, x, y, w, h, v, lo, hi, label) { // horizontal timing meter with a sweet zone [lo, hi]
    rr(g, x, y, w, h, h / 2, 'rgba(0,0,0,.45)', 'rgba(216,180,106,.6)');
    if (lo != null) { g.fillStyle = 'rgba(63,138,58,.85)'; g.fillRect(x + w * lo, y + 2, w * (hi - lo), h - 4); }
    g.fillStyle = C.gold; g.fillRect(x + w * clamp(v, 0, 1) - 3, y - 4, 6, h + 8);
    if (label) txt(g, label, x, y - 14, 14, C.dim);
  }
  function hud(g, left, right) { rr(g, 12, 10, W - 24, 40, 12, 'rgba(7,19,33,.78)'); txt(g, left, 28, 30, 17); if (right) txt(g, right, W - 28, 30, 17, C.gold, 'right'); }
  function banner(g, a, b) { rr(g, W / 2 - 260, H / 2 - 64, 520, 128, 18, 'rgba(7,19,33,.9)', C.gold); txt(g, a, W / 2, H / 2 - 20, 28, C.ink, 'center', 800); if (b) txt(g, b, W / 2, H / 2 + 24, 16, C.dim, 'center', 600); }
  function sweep(t, speed) { return (Math.sin(t * speed) + 1) / 2; }

  /* ---------- the sims ---------- */
  var SIMS = [];
  function sim(o) { SIMS.push(o); }

  /* 1. Karting / F1 on the 23 GPS-derived circuit outlines */
  var ARC = typeof LLL_ARCADE_2026 === 'undefined' ? [] : LLL_ARCADE_2026;
  var GEO = (window.LLL_CIRCUIT_GEO_HIGH32 || {}).routes || {};
  sim({ id: 'kart', name: 'Karting & F1', icon: '🏎️',
    blurb: 'Drive any of the 23 circuits in the Lab\'s 2026 archive, against one rival, over three laps.',
    rules: ['A race is won by the first car to complete the set number of laps.', 'Cutting the circuit is not allowed: off the track you lose speed here.', 'Outlines: GPS-derived centrelines (bacinger/f1-circuits, MIT); not to one shared scale. Car speeds are arcade values.'],
    keys: 'Up / W to accelerate, Down / S to brake, Left and Right to steer, Space to start or restart.',
    opts: function () { return '<label>Circuit <select data-opt="track">' + ARC.map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.name) + ' · ' + esc(t.country) + '</option>'; }).join('') + '</select></label><label>Car <select data-opt="car"><option value="kart">Kart</option><option value="f1">Formula 1 car</option></select></label>'; },
    init: function (s, o) {
      var id = o.track || (ARC[0] && ARC[0].id), g = GEO[id]; s.meta = ARC.find(function (t) { return t.id === id; }) || {};
      var p = (g && g.points) || [[.2, .5], [.8, .5], [.8, .7], [.2, .7]], minx = 1, maxx = 0, miny = 1, maxy = 0;
      p.forEach(function (q) { minx = Math.min(minx, q[0]); maxx = Math.max(maxx, q[0]); miny = Math.min(miny, q[1]); maxy = Math.max(maxy, q[1]); });
      var sc = Math.min((W - 120) / (maxx - minx || 1), (H - 130) / (maxy - miny || 1)), ox = W / 2 - (minx + maxx) / 2 * sc, oy = 70 + (H - 90) / 2 - (miny + maxy) / 2 * sc;
      s.P = p.map(function (q) { return [q[0] * sc + ox, q[1] * sc + oy]; });
      var f1 = o.car === 'f1'; s.max = f1 ? 330 : 210; s.acc = f1 ? 260 : 170; s.width = 15; s.f1 = f1;
      var a = s.P[0], b = s.P[1]; s.car = { x: a[0], y: a[1], h: Math.atan2(b[1] - a[1], b[0] - a[0]), v: 0, i: 0, lap: 0, pass: 0 };
      s.ai = { d: 0, lap: 0, v: f1 ? 235 : 150 }; s.seg = []; var tot = 0;
      for (var k = 0; k < s.P.length; k++) { var n = s.P[(k + 1) % s.P.length], d = Math.hypot(n[0] - s.P[k][0], n[1] - s.P[k][1]); s.seg.push(d); tot += d; }
      s.len = tot; s.t = 0; s.state = 'ready'; s.laps = 3; s.best = s.best || null; s.lapStart = 0; s.msg = '';
    },
    update: function (s, dt, k) {
      if (s.state !== 'race') return; s.t += dt; var c = s.car;
      if (k.up) c.v += s.acc * dt; else c.v -= 60 * dt; if (k.down) c.v -= 300 * dt;
      var steer = (k.left ? -1 : 0) + (k.right ? 1 : 0); c.h += steer * dt * (2.6 - Math.min(1.4, c.v / 260));
      // nearest centreline point (local search around the last index)
      var best = 1e9, bi = c.i, n = s.P.length;
      for (var j = -12; j <= 12; j++) { var q = s.P[(c.i + j + n) % n], d = (q[0] - c.x) * (q[0] - c.x) + (q[1] - c.y) * (q[1] - c.y); if (d < best) { best = d; bi = (c.i + j + n) % n; } }
      var off = Math.sqrt(best) > s.width; var cap = off ? s.max * .35 : s.max; c.v = clamp(c.v, 0, cap);
      c.x += Math.cos(c.h) * c.v * dt; c.y += Math.sin(c.h) * c.v * dt; c.x = clamp(c.x, 0, W); c.y = clamp(c.y, 0, H);
      if (bi < n * .2 && c.i > n * .8 && c.pass) { c.lap++; c.pass = 0; var lt = s.t - s.lapStart; s.lapStart = s.t; if (!s.best || lt < s.best) s.best = lt; s.msg = 'Lap ' + c.lap + ': ' + lt.toFixed(2) + ' s'; }
      if (bi > n * .45 && bi < n * .6) c.pass = 1; c.i = bi;
      var a = s.ai; a.d += a.v * dt * (0.92 + 0.12 * Math.sin(s.t * .7)); if (a.d >= s.len) { a.d -= s.len; a.lap++; }
      if (c.lap >= s.laps || a.lap >= s.laps) { s.state = 'done'; s.win = c.lap >= s.laps && (a.lap < s.laps || true) && c.lap >= a.lap; }
    },
    aiPos: function (s) { var d = s.ai.d; for (var k = 0; k < s.seg.length; k++) { if (d <= s.seg[k]) { var a = s.P[k], b = s.P[(k + 1) % s.P.length], t = d / s.seg[k]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]; } d -= s.seg[k]; } return [s.P[0][0], s.P[0][1], 0]; },
    draw: function (s, g) {
      g.fillStyle = '#1e3a24'; g.fillRect(0, 0, W, H);
      g.lineJoin = 'round'; g.lineCap = 'round';
      var path = function () { g.beginPath(); s.P.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
      path(); g.strokeStyle = '#c94a3a'; g.lineWidth = s.width * 2 + 6; g.stroke(); path(); g.strokeStyle = '#f4f2eb'; g.lineWidth = s.width * 2 + 2; g.setLineDash([8, 8]); g.stroke(); g.setLineDash([]);
      path(); g.strokeStyle = '#3a3a42'; g.lineWidth = s.width * 2; g.stroke();
      var a = s.P[0], b = s.P[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]); g.save(); g.translate(a[0], a[1]); g.rotate(ang + Math.PI / 2); for (var i = -3; i < 3; i++) { g.fillStyle = i % 2 ? '#111' : '#fff'; g.fillRect(i * 5, -3, 5, 6); } g.restore();
      var car = function (x, y, h, col) { g.save(); g.translate(x, y); g.rotate(h); rr(g, -11, -6, 22, 12, 4, col); g.fillStyle = '#111'; g.fillRect(-9, -9, 6, 3); g.fillRect(-9, 6, 6, 3); g.fillRect(4, -9, 6, 3); g.fillRect(4, 6, 6, 3); circ(g, -1, 0, 3.5, '#f4f2eb'); g.restore(); };
      var ap = this.aiPos(s); car(ap[0], ap[1], ap[2], C.blue); car(s.car.x, s.car.y, s.car.h, C.red);
      hud(g, (s.meta.name || 'Circuit') + ' · Lap ' + Math.min(s.car.lap + 1, s.laps) + ' of ' + s.laps + ' · Rival lap ' + Math.min(s.ai.lap + 1, s.laps), s.t.toFixed(1) + ' s' + (s.best ? ' · best lap ' + s.best.toFixed(2) + ' s' : ''));
      txt(g, Math.round(s.car.v / s.max * (s.f1 ? 330 : 110)) + ' km/h (arcade)', 24, H - 22, 15, C.dim);
      if (s.msg) txt(g, s.msg, W - 24, H - 22, 15, C.gold, 'right');
      if (s.state === 'ready') banner(g, 'Press Space to start', 'You are red; your rival is blue. Three laps.');
      if (s.state === 'done') banner(g, s.win ? 'You win!' : 'Your rival wins', 'Race time ' + s.t.toFixed(2) + ' s. Press Space to race again.');
    },
    press: function (s, key) { if (key === 'a' && s.state !== 'race') { if (s.state === 'done') this.init(s, s.opts); s.state = 'race'; } }
  });

  /* 2. Football penalty shoot-out */
  sim({ id: 'football', name: 'Football', icon: '⚽',
    blurb: 'A five-kick penalty shoot-out. Lock your aim across, then up, then strike.',
    rules: ['A penalty kick is taken from the penalty mark, 11 metres (12 yards) from the goal line.', 'Only the kicker and the goalkeeper take part; the keeper must have part of a foot on the goal line as the ball is kicked.', 'In a shoot-out each team takes five kicks; if level, kicks continue one each until one side scores and the other misses.'],
    keys: 'Space to lock the aim (twice), then watch the shot. Space again for the next kick.',
    init: function (s) { s.kick = 0; s.goals = 0; s.phase = 'x'; s.t = 0; s.ax = .5; s.ay = .5; s.res = ''; s.fly = 0; s.keeper = { x: 0, dir: 0 }; },
    update: function (s, dt) { s.t += dt; if (s.phase === 'x') s.ax = sweep(s.t, 2.4); else if (s.phase === 'y') s.ay = sweep(s.t, 2.9);
      else if (s.phase === 'fly') { s.fly = Math.min(1, s.fly + dt * 1.8); s.keeper.x = lerp(0, s.keeper.dir, Math.min(1, s.fly * 1.4));
        if (s.fly >= 1) { var bx = (s.ax - .5) * 2, saved = Math.abs(bx - s.keeper.x) < .32 && s.ay > .25, miss = s.ax < .03 || s.ax > .97 || s.ay < .04;
          s.res = miss ? 'Wide! Missed the target.' : saved ? 'Saved by the keeper!' : 'GOAL!'; if (!miss && !saved) s.goals++; s.kick++; s.phase = 'res'; } } },
    draw: function (s, g) {
      g.fillStyle = C.green; g.fillRect(0, 0, W, H); for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? C.grass2 : C.green; g.fillRect(0, 200 + i * 45, W, 45); }
      var gx = 230, gy = 110, gw = 500, gh = 170; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(gx, gy, gw, gh);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (var x = gx; x <= gx + gw; x += 20) { g.beginPath(); g.moveTo(x, gy); g.lineTo(x, gy + gh); g.stroke(); } for (var y = gy; y <= gy + gh; y += 20) { g.beginPath(); g.moveTo(gx, y); g.lineTo(gx + gw, y); g.stroke(); }
      g.strokeStyle = C.white; g.lineWidth = 8; g.beginPath(); g.moveTo(gx, gy + gh); g.lineTo(gx, gy); g.lineTo(gx + gw, gy); g.lineTo(gx + gw, gy + gh); g.stroke();
      g.lineWidth = 3; g.beginPath(); g.moveTo(80, gy + gh); g.lineTo(W - 80, gy + gh); g.stroke();
      var kx = W / 2 + s.keeper.x * 200; person(g, kx, gy + gh, 1.6, '#f0c030');
      if (s.phase === 'fly' || s.phase === 'res') { g.save(); g.translate(kx, gy + gh - 40); g.restore(); }
      var tx = gx + s.ax * gw, ty = gy + gh - s.ay * gh, bx = W / 2, by = 470, f = s.phase === 'fly' || s.phase === 'res' ? s.fly : 0;
      circ(g, lerp(bx, tx, f), lerp(by, ty, f) - Math.sin(f * Math.PI) * 40, lerp(14, 8, f), C.white, '#222');
      if (s.phase === 'x' || s.phase === 'y') { g.strokeStyle = C.gold; g.lineWidth = 3; circ(g, tx, s.phase === 'x' ? gy + gh / 2 : ty, 14, null, C.gold, 3); if (s.phase === 'x') { g.beginPath(); g.moveTo(tx, gy); g.lineTo(tx, gy + gh); g.stroke(); } }
      person(g, W / 2 - 40, 520, 1.3, C.red);
      hud(g, 'Penalty ' + Math.min(s.kick + 1, 5) + ' of 5', 'Goals: ' + s.goals);
      if (s.phase === 'res') banner(g, s.res, s.kick >= 5 ? 'Shoot-out over: ' + s.goals + ' of 5 scored. Space to start again.' : 'Space for the next kick.');
      if (s.phase === 'x' && s.kick === 0 && s.t < 3) txt(g, 'Space to lock your aim across the goal', W / 2, 340, 18, C.ink, 'center');
    },
    press: function (s, key) { if (key !== 'a') return;
      if (s.phase === 'x') { s.phase = 'y'; s.t = 0; } else if (s.phase === 'y') { s.phase = 'fly'; s.fly = 0; s.keeper.dir = [-1, 0, 1][Math.floor(Math.random() * 3)] * rnd(.6, 1); }
      else if (s.phase === 'res') { if (s.kick >= 5) this.init(s); else { s.phase = 'x'; s.t = 0; s.fly = 0; s.keeper.x = 0; } } }
  });

  /* 3. Basketball free throws */
  sim({ id: 'basketball', name: 'Basketball', icon: '🏀',
    blurb: 'Ten free throws. Stop the power meter in the green.',
    rules: ['A successful free throw is worth one point.', 'In the NBA the free-throw line is 15 feet (4.57 m) from the backboard.', 'The shooter must not cross the line until the ball touches the ring.'],
    keys: 'Space to stop the power meter and shoot.',
    init: function (s) { s.n = 0; s.made = 0; s.t = 0; s.phase = 'aim'; s.p = 0; s.f = 0; s.zone = .12; },
    update: function (s, dt) { s.t += dt; if (s.phase === 'aim') s.p = sweep(s.t, 3.2); if (s.phase === 'fly') { s.f = Math.min(1, s.f + dt * 1.3); if (s.f >= 1) { s.ok = Math.abs(s.p - .62) < s.zone / 2; if (s.ok) s.made++; s.n++; s.phase = 'res'; } } },
    draw: function (s, g) {
      g.fillStyle = '#c98a4a'; g.fillRect(0, 0, W, H); g.fillStyle = '#b57a3e'; for (var i = 0; i < W; i += 48) g.fillRect(i, 300, 24, 240);
      g.fillStyle = '#1b2a40'; g.fillRect(0, 0, W, 300);
      g.fillStyle = C.white; g.fillRect(770, 90, 12, 110); rr(g, 760, 70, 22, 120, 3, '#f4f2eb', '#888'); g.fillStyle = '#666'; g.fillRect(780, 200, 10, 300);
      g.strokeStyle = C.red; g.lineWidth = 5; g.beginPath(); g.ellipse(720, 160, 34, 8, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; for (var k = 0; k < 6; k++) { g.beginPath(); g.moveTo(690 + k * 12, 164); g.lineTo(700 + k * 8, 200); g.stroke(); }
      person(g, 200, 470, 2, C.blue);
      var sx = 230, sy = 340, ex = 720, ey = 160, f = s.phase === 'aim' ? 0 : s.f, power = s.p, miss = (power - .62);
      if (s.phase !== 'aim') { ex += miss * 420; ey += Math.max(0, -miss) * 140; }
      var bx = lerp(sx, ex, f), by = lerp(sy, ey, f) - Math.sin(f * Math.PI) * 220; circ(g, bx, by, 15, '#e07a2a', '#5a2a10');
      meter(g, 330, 500, 300, 18, s.p, .62 - s.zone / 2, .62 + s.zone / 2, 'Power');
      hud(g, 'Free throw ' + Math.min(s.n + 1, 10) + ' of 10', 'Made: ' + s.made);
      if (s.phase === 'res') banner(g, s.ok ? 'Swish! +1 point' : (s.p < .62 ? 'Short, off the front of the rim' : 'Long, off the back of the rim'), s.n >= 10 ? s.made + ' of 10 made. Space to start again.' : 'Space for the next shot.');
    },
    press: function (s, key) { if (key !== 'a') return; if (s.phase === 'aim') { s.phase = 'fly'; s.f = 0; } else if (s.phase === 'res') { if (s.n >= 10) this.init(s); else { s.phase = 'aim'; s.t = 0; } } }
  });

  /* 4. Boxing (reaction and timing; cartoon, no injury shown) */
  sim({ id: 'boxing', name: 'Boxing', icon: '🥊',
    blurb: 'Three 30-second rounds. Slip the punch your opponent winds up, then counter while they are open.',
    rules: ['Professional bouts are scored round by round, usually on a 10-point system by three judges.', 'Punches must land with the knuckle part of a closed glove, above the belt.', 'This arcade version scores clean counters and slips; it shows no injuries.'],
    keys: 'Left / Right to slip a punch, Space to jab when the opponent is open.',
    init: function (s) { s.round = 1; s.t = 0; s.you = 0; s.cpu = 0; s.phase = 'ready'; s.tele = null; s.next = 1.2; s.open = 0; s.slip = 0; s.flash = ''; s.ft = 0; },
    update: function (s, dt) {
      if (s.phase !== 'fight') return; s.t += dt; s.ft -= dt; s.slip = Math.max(0, s.slip - dt * 3); s.open = Math.max(0, s.open - dt);
      if (!s.tele) { s.next -= dt; if (s.next <= 0) s.tele = { side: Math.random() < .5 ? 'left' : 'right', t: .75 - Math.min(.35, s.round * .1) }; }
      else { s.tele.t -= dt; if (s.tele.t <= 0) { var dodged = s.dodge === (s.tele.side === 'left' ? 'right' : 'left') && s.slip > 0; if (dodged) { s.open = .9; s.flash = 'Slipped! Counter now'; } else { s.cpu++; s.flash = 'Caught by the ' + s.tele.side + ' hook'; } s.ft = 1; s.tele = null; s.next = rnd(.8, 1.6); } }
      if (s.t >= 30) { if (s.round >= 3) s.phase = 'done'; else { s.round++; s.t = 0; s.phase = 'break'; } }
    },
    draw: function (s, g) {
      g.fillStyle = '#16243a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(80, 520); g.lineTo(880, 520); g.lineTo(760, 300); g.lineTo(200, 300); g.closePath(); g.fill();
      g.strokeStyle = C.red; g.lineWidth = 4; [250, 280, 310].forEach(function (y, i) { g.beginPath(); g.moveTo(190 - i * 20, y - 60 + i * 30); g.lineTo(770 + i * 20, y - 60 + i * 30); g.stroke(); });
      var ox = W / 2 + (s.tele ? (s.tele.side === 'left' ? -20 : 20) : 0); person(g, ox, 420, 3, C.blue, '#c98c62');
      var gl = function (x, y, c) { circ(g, x, y, 22, c, '#111', 2); };
      if (s.tele) { gl(ox + (s.tele.side === 'left' ? -90 : 90), 300, C.red); txt(g, '!', ox + (s.tele.side === 'left' ? -90 : 90), 250, 40, C.gold, 'center', 900); } else { gl(ox - 50, 310, C.blue); gl(ox + 50, 310, C.blue); }
      if (s.open > 0) { circ(g, ox, 270, 40, null, C.gold, 4); txt(g, 'OPEN', ox, 220, 18, C.gold, 'center'); }
      var dx = s.dodge === 'left' ? -120 : s.dodge === 'right' ? 120 : 0; gl(W / 2 - 110 + dx * s.slip, 500, C.red); gl(W / 2 + 110 + dx * s.slip, 500, C.red);
      hud(g, 'Round ' + s.round + ' of 3 · ' + Math.max(0, 30 - s.t).toFixed(0) + ' s', 'You ' + s.you + ' · Opponent ' + s.cpu);
      if (s.ft > 0) txt(g, s.flash, W / 2, 80, 20, C.gold, 'center');
      if (s.phase === 'ready') banner(g, 'Press Space to touch gloves', 'Watch for the red glove and the “!”, then slip the other way.');
      if (s.phase === 'break') banner(g, 'End of round ' + (s.round - 1), 'Space to start round ' + s.round + '.');
      if (s.phase === 'done') banner(g, s.you > s.cpu ? 'You win on points' : s.you === s.cpu ? 'A draw' : 'Your opponent wins on points', 'Clean counters ' + s.you + ', punches taken ' + s.cpu + '. Space to box again.');
    },
    press: function (s, key) {
      if (s.phase === 'ready' || s.phase === 'break') { if (key === 'a') s.phase = 'fight'; return; } if (s.phase === 'done') { if (key === 'a') this.init(s); return; }
      if (key === 'left' || key === 'right') { s.dodge = key; s.slip = 1; }
      if (key === 'a') { if (s.open > 0) { s.you++; s.open = 0; s.flash = 'Clean jab! +1'; s.ft = 1; } else { s.flash = 'Blocked: wait for an opening'; s.ft = .8; } }
    }
  });

  /* 5. Cycling sprint */
  sim({ id: 'cycling', name: 'Cycling', icon: '🚴',
    blurb: 'The last kilometre of a road stage. Pedal by alternating keys, sit in the slipstream, then sprint.',
    rules: ['Riding close behind another rider (drafting) cuts the air resistance you face, so you save energy.', 'In a road stage the first rider across the line wins the stage.', 'Here: alternate Left and Right to pedal; Shift (B) tucks in behind the rival to recover energy.'],
    keys: 'Alternate Left and Right to pedal. Hold Shift / B to draft. Space to start.',
    init: function (s) { s.d = 0; s.v = 0; s.e = 1; s.rv = 0; s.rd = 0; s.last = ''; s.phase = 'ready'; s.t = 0; s.cad = 0; },
    update: function (s, dt, k) {
      if (s.phase !== 'race') return; s.t += dt; s.cad = Math.max(0, s.cad - dt * 1.6);
      var draft = k.b && s.rd - s.d > 2 && s.rd - s.d < 14; s.e = clamp(s.e + (draft ? .18 : -.02 - s.cad * .05) * dt, 0, 1);
      var target = 30 + s.cad * 28 * (.4 + s.e * .6) + (draft ? 6 : 0); s.v = lerp(s.v, target, dt * 2); s.d += s.v / 3.6 * dt;
      var rt = s.rd > 800 ? 62 : 46; s.rv = lerp(s.rv, rt, dt); s.rd += s.rv / 3.6 * dt;
      if (s.d >= 1000 || s.rd >= 1000) { s.phase = 'done'; s.win = s.d >= s.rd; }
    },
    draw: function (s, g) {
      g.fillStyle = '#8fbbe0'; g.fillRect(0, 0, W, 260); g.fillStyle = '#5a8a4a'; g.fillRect(0, 230, W, 60); g.fillStyle = '#3a3a42'; g.fillRect(0, 290, W, 170); g.fillStyle = '#5a8a4a'; g.fillRect(0, 460, W, 80);
      var off = (s.d * 6) % 80; g.fillStyle = C.white; for (var x = -off; x < W; x += 80) g.fillRect(x, 372, 40, 6);
      var fx = 300 + (1000 - s.d) * 6; if (fx < W + 20) { for (var y = 290; y < 460; y += 14) { g.fillStyle = ((y / 14) | 0) % 2 ? '#111' : '#fff'; g.fillRect(fx, y, 14, 14); } }
      var bike = function (x, y, col) { g.strokeStyle = '#222'; g.lineWidth = 3; circ(g, x - 26, y, 18, null, '#222', 3); circ(g, x + 26, y, 18, null, '#222', 3); g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x, y - 24); g.lineTo(x + 26, y); g.stroke(); person(g, x - 2, y - 14, 1.1, col); };
      bike(300, 400, C.red); bike(300 + (s.rd - s.d) * 6, 340, C.blue);
      hud(g, Math.max(0, 1000 - s.d).toFixed(0) + ' m to go · ' + s.v.toFixed(0) + ' km/h (arcade)', 'Rival ' + Math.max(0, 1000 - s.rd).toFixed(0) + ' m');
      meter(g, 24, 500, 240, 14, s.e, null, null, 'Energy');
      if (s.phase === 'ready') banner(g, 'Space to start the final kilometre', 'Alternate Left / Right to pedal; hold Shift to draft behind blue.');
      if (s.phase === 'done') banner(g, s.win ? 'Stage win!' : 'Pipped at the line', 'Space to race again.');
    },
    press: function (s, key) { if (key === 'a' && s.phase !== 'race') { if (s.phase === 'done') this.init(s); s.phase = 'race'; } if ((key === 'left' || key === 'right') && key !== s.last && s.phase === 'race') { s.cad = Math.min(1.2, s.cad + .22); s.last = key; } }
  });

  /* 6. Tennis rally */
  sim({ id: 'tennis', name: 'Tennis', icon: '🎾',
    blurb: 'First to three games. Move along the baseline; where the ball meets your racket sets the angle.',
    rules: ['Points in a game go 15, 30, 40, then game; at 40–40 (deuce) a player must win two points in a row.', 'A ball landing on the line is in.', 'Players serve alternate games.'],
    keys: 'Left / Right to move. Space to serve.',
    init: function (s) { s.px = W / 2; s.ox = W / 2; s.b = null; s.pts = [0, 0]; s.games = [0, 0]; s.server = 0; s.phase = 'serve'; s.msg = ''; },
    serve: function (s) { var me = s.server === 0; s.b = { x: me ? s.px : s.ox, y: me ? 460 : 90, vx: rnd(-120, 120), vy: me ? -380 : 380 }; s.phase = 'rally'; },
    point: function (s, w) {
      s.pts[w]++; var a = s.pts[w], b = s.pts[1 - w];
      if (a >= 4 && a - b >= 2) { s.games[w]++; s.pts = [0, 0]; s.server = 1 - s.server; s.msg = (w ? 'Opponent' : 'You') + ' win the game'; } else s.msg = (w ? 'Opponent' : 'You') + ' win the point';
      s.phase = s.games[w] >= 3 ? 'done' : 'serve'; s.b = null;
    },
    score: function (s) { var n = ['0', '15', '30', '40'], a = s.pts[0], b = s.pts[1]; if (a >= 3 && b >= 3) return a === b ? 'Deuce' : (a > b ? 'Advantage you' : 'Advantage opponent'); return n[Math.min(a, 3)] + '–' + n[Math.min(b, 3)]; },
    update: function (s, dt, k) {
      s.px = clamp(s.px + ((k.left ? -1 : 0) + (k.right ? 1 : 0)) * 420 * dt, 200, 760);
      if (s.phase === 'serve' && s.server === 1) { s.t2 = (s.t2 || 0) + dt; if (s.t2 > 1) { s.t2 = 0; this.serve(s); } }
      var b = s.b; if (!b || s.phase !== 'rally') return;
      s.ox = lerp(s.ox, clamp(b.x, 200, 760), dt * (b.vy < 0 ? 3.2 : 1.2));
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.vy > 0 && b.y >= 450 && b.y < 470) { if (Math.abs(b.x - s.px) < 46) { b.vy = -Math.abs(b.vy) * 1.03; b.vx = (b.x - s.px) * 7; } }
      if (b.vy < 0 && b.y <= 100 && b.y > 80) { if (Math.abs(b.x - s.ox) < 40 && Math.random() > .06) { b.vy = Math.abs(b.vy) * 1.02; b.vx = rnd(-260, 260); } }
      if (b.y > 520) this.point(s, 1); else if (b.y < 40) this.point(s, 0);
      else if (b.x < 170 || b.x > 790) this.point(s, b.vy > 0 ? 0 : 1);
    },
    draw: function (s, g) {
      g.fillStyle = '#2d6a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a6aa8'; g.fillRect(180, 60, 600, 440);
      g.strokeStyle = C.white; g.lineWidth = 3; g.strokeRect(180, 60, 600, 440); g.beginPath(); g.moveTo(180, 280); g.lineTo(780, 280); g.stroke(); g.beginPath(); g.moveTo(480, 170); g.lineTo(480, 390); g.stroke(); g.strokeRect(180, 170, 600, 220);
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(170, 276, 620, 8);
      rr(g, s.ox - 34, 78, 68, 12, 6, C.blue); rr(g, s.px - 40, 456, 80, 12, 6, C.red);
      if (s.b) { circ(g, s.b.x, s.b.y + 8, 7, 'rgba(0,0,0,.3)'); circ(g, s.b.x, s.b.y, 8, '#d7f04a'); }
      hud(g, 'Games: you ' + s.games[0] + ' · opponent ' + s.games[1], this.score(s));
      if (s.phase === 'serve') txt(g, (s.msg ? s.msg + '. ' : '') + (s.server === 0 ? 'Your serve: press Space' : 'Opponent to serve…'), W / 2, 524, 16, C.ink, 'center');
      if (s.phase === 'done') banner(g, s.games[0] > s.games[1] ? 'Game, set: you win!' : 'Your opponent wins', s.games[0] + '–' + s.games[1] + ' in games. Space to play again.');
    },
    press: function (s, key) { if (key !== 'a') return; if (s.phase === 'done') return this.init(s); if (s.phase === 'serve' && s.server === 0) this.serve(s); }
  });

  /* 7. American football field goals */
  sim({ id: 'nfl', name: 'NFL', icon: '🏈',
    blurb: 'Five field-goal attempts from different distances. Read the wind, set the angle, then the power.',
    rules: ['A field goal is worth 3 points; the ball must pass between the uprights and over the crossbar.', 'NFL uprights are 18 feet 6 inches (5.64 m) apart; the crossbar is 10 feet (3.05 m) high.', 'Distances here count from the spot of the kick to the goalposts, as broadcasters do.'],
    keys: 'Space to lock the angle, Space again to lock the power.',
    init: function (s) { s.n = 0; s.pts = 0; this.setup(s); },
    setup: function (s) { s.yd = [25, 33, 40, 47, 54][s.n] || 30; s.wind = rnd(-1, 1); s.phase = 'aim'; s.t = 0; s.ang = .5; s.pow = .5; s.f = 0; },
    update: function (s, dt) { s.t += dt; if (s.phase === 'aim') s.ang = sweep(s.t, 2.2); else if (s.phase === 'pow') s.pow = sweep(s.t, 3); else if (s.phase === 'fly') { s.f = Math.min(1, s.f + dt * .9); if (s.f >= 1) { var need = .35 + s.yd / 100; var x = (s.ang - .5) * 2 + s.wind * .35 * (s.yd / 40); s.good = Math.abs(x) < .22 && s.pow >= need && s.pow < need + .4; s.why = s.pow < need ? 'Short of the crossbar' : Math.abs(x) >= .22 ? (x < 0 ? 'Wide left' : 'Wide right') : 'Over-hit, sailed long and wide'; if (s.good) s.pts += 3; s.n++; s.phase = 'res'; } } },
    draw: function (s, g) {
      g.fillStyle = '#20324a'; g.fillRect(0, 0, W, 220); g.fillStyle = '#3f8a3a'; g.fillRect(0, 220, W, 320);
      for (var i = 0; i < 6; i++) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; var y = 230 + i * i * 9; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      var px = W / 2, gw = 120 * (30 / s.yd); g.fillStyle = '#f0c030'; g.fillRect(px - 3, 160, 6, 70); g.fillRect(px - gw / 2, 160, gw, 6); g.fillRect(px - gw / 2 - 3, 60, 6, 106); g.fillRect(px + gw / 2 - 3, 60, 6, 106);
      var x = (s.ang - .5) * 2 + (s.phase === 'fly' || s.phase === 'res' ? s.wind * .35 * (s.yd / 40) * s.f : 0), f = s.phase === 'fly' || s.phase === 'res' ? s.f : 0;
      var bx = lerp(W / 2, W / 2 + x * gw * 1.2, f), by = lerp(500, 120 - (s.pow - .6) * 120, f) - Math.sin(f * Math.PI) * 60;
      g.save(); g.translate(bx, by); g.rotate(f * 12); g.beginPath(); g.ellipse(0, 0, lerp(18, 6, f), lerp(11, 4, f), 0, 0, Math.PI * 2); g.fillStyle = '#7a3a1a'; g.fill(); g.restore();
      if (s.phase === 'aim') { g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 500); g.lineTo(W / 2 + (s.ang - .5) * 2 * gw * 1.2, 120); g.stroke(); }
      meter(g, 330, 506, 300, 16, s.pow, null, null, s.phase === 'pow' ? 'Power (needs about ' + Math.round((.35 + s.yd / 100) * 100) + '%)' : 'Power');
      txt(g, 'Wind ' + (s.wind < 0 ? '← ' : '→ ') + Math.round(Math.abs(s.wind) * 20) + ' km/h (arcade)', W - 24, 506, 15, C.ink, 'right');
      hud(g, 'Attempt ' + Math.min(s.n + 1, 5) + ' of 5 · ' + s.yd + '-yard field goal', 'Points: ' + s.pts);
      if (s.phase === 'res') banner(g, s.good ? 'It\'s good! +3' : 'No good: ' + s.why, s.n >= 5 ? 'Total ' + s.pts + ' points. Space to start again.' : 'Space for the next kick.');
    },
    press: function (s, key) { if (key !== 'a') return; if (s.phase === 'aim') { s.phase = 'pow'; s.t = 0; } else if (s.phase === 'pow') { s.phase = 'fly'; s.f = 0; } else if (s.phase === 'res') { if (s.n >= 5) this.init(s); else this.setup(s); } }
  });

  /* 8. Ice hockey shootout */
  sim({ id: 'nhl', name: 'NHL', icon: '🏒',
    blurb: 'A three-round shootout. Skate in, deke the goalie up or down, and shoot before you run out of ice.',
    rules: ['In an NHL regular-season shootout each team gets three shooters to start; if still tied it goes to sudden death.', 'The shooter must keep the puck moving towards the goal; once shot, no rebound may be played.', 'A goal counts when the whole puck crosses the goal line.'],
    keys: 'Up / Down to move the puck, Space to shoot.',
    init: function (s) { s.n = 0; s.goals = 0; this.setup(s); },
    setup: function (s) { s.x = 120; s.y = H / 2; s.gy = H / 2; s.phase = 'skate'; s.shot = null; s.res = ''; },
    update: function (s, dt, k) {
      if (s.phase === 'skate') { s.x += 150 * dt; s.y = clamp(s.y + ((k.up ? -1 : 0) + (k.down ? 1 : 0)) * 260 * dt, 150, 390); s.gy = lerp(s.gy, s.y, dt * 2.2); if (s.x > 760) this.shoot(s); }
      if (s.phase === 'shot') { var p = s.shot; p.t += dt * 2.5; p.x = lerp(p.x0, 860, Math.min(1, p.t)); p.y = lerp(p.y0, p.ty, Math.min(1, p.t)); if (p.t >= 1) { var saved = Math.abs(p.ty - s.gy) < 34, wide = p.ty < 222 || p.ty > 318; s.res = wide ? 'Wide of the post' : saved ? 'Saved!' : 'GOAL!'; if (!wide && !saved) s.goals++; s.n++; s.phase = 'res'; } }
    },
    shoot: function (s) { var aim = s.y < s.gy ? -1 : 1; s.shot = { x0: s.x, y0: s.y, t: 0, ty: H / 2 + aim * rnd(20, 46) + (s.x < 520 ? rnd(-40, 40) : 0) }; s.phase = 'shot'; },
    draw: function (s, g) {
      g.fillStyle = '#dff0fa'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.beginPath(); g.moveTo(860, 60); g.lineTo(860, 480); g.stroke(); g.strokeStyle = '#2f5aa8'; g.beginPath(); g.moveTo(520, 60); g.lineTo(520, 480); g.stroke();
      g.fillStyle = 'rgba(80,150,220,.35)'; g.beginPath(); g.arc(860, H / 2, 70, Math.PI / 2, Math.PI * 1.5); g.fill();
      g.strokeStyle = '#c0392b'; g.lineWidth = 5; g.strokeRect(860, 222, 40, 96);
      rr(g, 820, s.gy - 34, 34, 68, 10, '#f0c030', '#333');
      person(g, s.x - 24, s.y + 10, 1.1, C.red); circ(g, s.shot ? s.shot.x : s.x + 6, s.shot ? s.shot.y : s.y + 12, 7, '#111');
      hud(g, 'Shooter ' + Math.min(s.n + 1, 3) + ' of 3', 'Goals: ' + s.goals);
      if (s.phase === 'res') banner(g, s.res, s.n >= 3 ? s.goals + ' of 3 scored. Space to start again.' : 'Space for the next shooter.');
    },
    press: function (s, key) { if (key !== 'a') return; if (s.phase === 'skate') this.shoot(s); else if (s.phase === 'res') { if (s.n >= 3) this.init(s); else this.setup(s); } }
  });

  /* 9. Baseball at-bats */
  sim({ id: 'mlb', name: 'MLB', icon: '⚾',
    blurb: 'Bat through one half-inning: three outs. Swing at strikes, lay off balls.',
    rules: ['Three strikes and the batter is out; four balls and the batter walks to first base.', 'A foul ball counts as a strike, except that it cannot be the third strike (unless it is a bunt).', 'Three outs end a half-inning.'],
    keys: 'Space to swing. Do nothing to take the pitch.',
    init: function (s) { s.outs = 0; s.runs = 0; s.bases = [0, 0, 0]; s.b = 0; s.k = 0; s.msg = 'Space to swing'; this.pitch(s); },
    pitch: function (s) { s.p = { t: -rnd(.6, 1.4), v: rnd(.85, 1.25), zone: Math.random() < .62, y: 0 }; s.p.y = s.p.zone ? rnd(-30, 30) : (Math.random() < .5 ? -1 : 1) * rnd(55, 90); s.swung = null; s.phase = 'pitch'; },
    adv: function (s, n) { var runs = 0; for (var k = 0; k < n; k++) { if (s.bases[2]) runs++; s.bases = [k === 0 ? 1 : 0, s.bases[0], s.bases[1]]; } if (n === 4) { runs += 1; s.bases = [0, 0, 0]; } s.runs += runs; },
    walk: function (s) { if (s.bases[0] && s.bases[1] && s.bases[2]) s.runs++; s.bases = [1, s.bases[0] || s.bases[1] ? 1 : s.bases[1], s.bases[0] && s.bases[1] ? 1 : s.bases[2]]; },
    res: function (s, m, outs) { s.msg = m; s.b = 0; s.k = 0; if (outs) s.outs++; s.phase = s.outs >= 3 ? 'done' : 'wait'; s.wt = 1.3; },
    update: function (s, dt) {
      if (s.phase === 'wait') { s.wt -= dt; if (s.wt <= 0) this.pitch(s); return; } if (s.phase !== 'pitch') return;
      var p = s.p; p.t += dt * p.v;
      if (p.t >= 1.15) { if (s.swung == null) { if (p.zone) { s.k++; s.msg = 'Called strike ' + s.k; } else { s.b++; s.msg = 'Ball ' + s.b; } }
        if (s.k >= 3) this.res(s, 'Strike three: out!', 1); else if (s.b >= 4) { this.walk(s); this.res(s, 'Ball four: you walk to first', 0); } else { s.phase = 'wait'; s.wt = .9; } }
    },
    draw: function (s, g) {
      g.fillStyle = '#2b5a2b'; g.fillRect(0, 0, W, H); g.fillStyle = '#b07a4a'; g.beginPath(); g.moveTo(W / 2, 140); g.lineTo(W - 120, 420); g.lineTo(W / 2, 540); g.lineTo(120, 420); g.closePath(); g.fill();
      g.fillStyle = '#c7925e'; circ(g, W / 2, 250, 30, '#c7925e'); person(g, W / 2, 260, 1.2, C.blue);
      g.fillStyle = C.white; g.beginPath(); g.moveTo(W / 2 - 14, 470); g.lineTo(W / 2 + 14, 470); g.lineTo(W / 2 + 14, 480); g.lineTo(W / 2, 490); g.lineTo(W / 2 - 14, 480); g.closePath(); g.fill();
      [[W - 160, 400], [W / 2, 180], [160, 400]].forEach(function (q, i) { rr(g, q[0] - 10, q[1] - 10, 20, 20, 3, s.bases[i] ? C.gold : C.white); });
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.strokeRect(W / 2 - 40, 360, 80, 90);
      if (s.p && s.p.t > 0 && s.phase === 'pitch') { var t = Math.min(1.15, s.p.t); circ(g, W / 2 + s.p.y * t * .8, lerp(270, 420, t), lerp(5, 11, t), C.white, '#c0392b', 1.5); }
      person(g, W / 2 + 70, 500, 1.6, C.red); g.strokeStyle = '#a0703a'; g.lineWidth = 6; g.beginPath(); var sw = s.swung != null && s.phase !== 'pitch' ? 1 : s.swung != null ? Math.min(1, (s.p.t - s.swung) * 6) : 0; g.moveTo(W / 2 + 60, 440); g.lineTo(W / 2 + 60 - Math.cos(sw * 2.4 - .6) * 70, 440 - Math.sin(sw * 2.4 - .6) * 70); g.stroke();
      hud(g, 'Outs ' + s.outs + ' · Balls ' + s.b + ' · Strikes ' + s.k, 'Runs: ' + s.runs); txt(g, s.msg, W / 2, 80, 20, C.gold, 'center');
      if (s.phase === 'done') banner(g, 'Three outs: inning over', s.runs + ' run' + (s.runs === 1 ? '' : 's') + ' scored. Space to bat again.');
    },
    press: function (s, key) {
      if (key !== 'a') return; if (s.phase === 'done') return this.init(s); if (s.phase !== 'pitch' || s.swung != null || s.p.t < 0) return;
      s.swung = s.p.t; var e = Math.abs(s.p.t - 1);
      if (!s.p.zone && Math.random() < .7) { s.k++; s.msg = 'Swing and a miss at a ball: strike ' + s.k; if (s.k >= 3) this.res(s, 'Strike three: out!', 1); else { s.phase = 'wait'; s.wt = .9; } return; }
      if (e > .16) { s.k++; s.msg = 'Swing and a miss: strike ' + s.k; if (s.k >= 3) this.res(s, 'Strike three: out!', 1); else { s.phase = 'wait'; s.wt = .9; } }
      else if (e > .1) { if (s.k < 2) s.k++; s.msg = 'Foul ball' + (s.k < 3 ? ' (strike ' + s.k + ')' : ''); s.phase = 'wait'; s.wt = .9; }
      else { var r = Math.random(), n = e < .025 ? (r < .5 ? 4 : 2) : e < .06 ? (r < .25 ? 0 : 1) : (r < .55 ? 0 : 1);
        if (n === 0) this.res(s, 'Caught on the fly: out', 1); else { this.adv(s, n); this.res(s, ['', 'Single!', 'Double!', 'Triple!', 'HOME RUN!'][n], 0); } }
    }
  });

  /* 10. Field hockey penalty corner */
  sim({ id: 'hockey', name: 'Field Hockey', icon: '🏑',
    blurb: 'Five penalty corners: trap the injected ball, then drag-flick past the keeper.',
    rules: ['At a penalty corner the ball is pushed from the back line and must leave the shooting circle before a shot is taken.', 'Up to five defenders, including the goalkeeper, defend from behind the back line.', 'A goal can only be scored from inside the shooting circle.'],
    keys: 'Space to trap the ball, then Space to lock the aim and shoot.',
    init: function (s) { s.n = 0; s.goals = 0; this.setup(s); },
    setup: function (s) { s.phase = 'inject'; s.t = 0; s.bx = 900; s.by = 470; s.trap = null; s.aim = .5; s.f = 0; s.kx = 0; },
    update: function (s, dt) {
      s.t += dt;
      if (s.phase === 'inject') { s.bx -= 520 * dt; if (s.bx < 380) { s.phase = 'res'; s.res = 'Missed the trap'; s.n++; } }
      else if (s.phase === 'aim') s.aim = sweep(s.t, 2.6);
      else if (s.phase === 'shot') { s.f = Math.min(1, s.f + dt * 2.4); s.kx = lerp(0, s.kd, Math.min(1, s.f * 1.3)); if (s.f >= 1) { var x = (s.aim - .5) * 2, saved = Math.abs(x - s.kx) < .35 * (1.4 - s.trap); s.res = Math.abs(x) > .95 ? 'Wide of the post' : saved ? 'Saved by the keeper' : 'GOAL!'; if (s.res === 'GOAL!') s.goals++; s.n++; s.phase = 'res'; } }
    },
    draw: function (s, g) {
      g.fillStyle = '#2f6fb0'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a7ec0'; for (var i = 0; i < W; i += 60) g.fillRect(i, 0, 30, H);
      g.strokeStyle = C.white; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, 90, 250, 0, Math.PI); g.stroke(); g.beginPath(); g.moveTo(0, 90); g.lineTo(W, 90); g.stroke();
      g.strokeStyle = C.white; g.lineWidth = 6; g.strokeRect(W / 2 - 110, 40, 220, 50);
      var kx = W / 2 + s.kx * 100; rr(g, kx - 26, 70, 52, 50, 14, '#f0c030', '#333');
      person(g, W / 2, 470, 1.6, C.red);
      var f = s.phase === 'shot' || (s.phase === 'res' && s.f > 0) ? s.f : 0, tx = W / 2 + (s.aim - .5) * 2 * 110;
      circ(g, f ? lerp(W / 2, tx, f) : s.phase === 'aim' ? W / 2 + 20 : s.bx, f ? lerp(450, 70, f) : s.phase === 'aim' ? 455 : s.by, 8, C.white, '#333');
      if (s.phase === 'inject') { meter(g, 330, 506, 300, 14, clamp((900 - s.bx) / 520, 0, 1), .78, .92, 'Trap timing'); }
      if (s.phase === 'aim') { g.strokeStyle = C.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, 450); g.lineTo(tx, 70); g.stroke(); }
      hud(g, 'Penalty corner ' + Math.min(s.n + 1, 5) + ' of 5', 'Goals: ' + s.goals);
      if (s.phase === 'res') banner(g, s.res, s.n >= 5 ? s.goals + ' of 5 converted. Space to start again.' : 'Space for the next corner.');
    },
    press: function (s, key) {
      if (key !== 'a') return;
      if (s.phase === 'inject') { var p = (900 - s.bx) / 520; s.trap = clamp(1 - Math.abs(p - .85) * 4, 0, 1); if (s.trap <= 0) { s.phase = 'res'; s.res = 'Mis-trapped: the defenders clear'; s.n++; } else { s.phase = 'aim'; s.t = 0; } }
      else if (s.phase === 'aim') { s.phase = 'shot'; s.f = 0; s.kd = [-1, 0, 1][Math.floor(Math.random() * 3)] * .8; }
      else if (s.phase === 'res') { if (s.n >= 5) this.init(s); else this.setup(s); }
    }
  });

  /* 11. Cricket batting, two overs */
  sim({ id: 'cricket', name: 'Cricket', icon: '🏏',
    blurb: 'Bat out two overs (twelve balls). Pick a shot direction and time it; boundaries score four or six.',
    rules: ['An over is six legal deliveries.', 'A ball that reaches the boundary after touching the ground scores four runs; one that clears it on the full scores six.', 'A batter is out bowled if the ball hits the stumps and dislodges a bail.'],
    keys: 'Left / Right / Up choose the shot (off side, leg side, straight); press it as the ball arrives. Space to defend.',
    init: function (s) { s.ball = 0; s.runs = 0; s.wk = 0; s.msg = 'Watch the bowler'; this.bowl(s); },
    bowl: function (s) { s.d = { t: -rnd(.6, 1.2), v: rnd(.9, 1.25), line: rnd(-1, 1), stump: Math.random() < .35 }; s.shot = null; s.phase = 'ball'; },
    out: function (s, m) { s.wk++; s.msg = m; s.ball++; s.phase = s.wk >= 2 || s.ball >= 12 ? 'done' : 'wait'; s.wt = 1.3; },
    score: function (s, r, m) { s.runs += r; s.msg = m; s.ball++; s.phase = s.ball >= 12 ? 'done' : 'wait'; s.wt = 1.1; },
    update: function (s, dt) {
      if (s.phase === 'wait') { s.wt -= dt; if (s.wt <= 0) this.bowl(s); return; } if (s.phase !== 'ball') return; s.d.t += dt * s.d.v;
      if (s.d.t > 1.15 && !s.shot) { if (s.d.stump) this.out(s, 'Bowled! The bails are off.'); else this.score(s, 0, 'Left alone: dot ball'); }
    },
    draw: function (s, g) {
      g.fillStyle = '#3f8a3a'; g.fillRect(0, 0, W, H); g.fillStyle = '#d8c690'; g.beginPath(); g.moveTo(W / 2 - 40, 120); g.lineTo(W / 2 + 40, 120); g.lineTo(W / 2 + 110, 540); g.lineTo(W / 2 - 110, 540); g.closePath(); g.fill();
      g.strokeStyle = C.white; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 90, 470); g.lineTo(W / 2 + 90, 470); g.stroke();
      for (var k = -1; k <= 1; k++) { g.fillStyle = '#e8d8b0'; g.fillRect(W / 2 + k * 10 - 2, 470, 4, 50); }
      person(g, W / 2, 150, 1, C.blue);
      if (s.phase === 'ball' && s.d.t > 0) { var t = Math.min(1.15, s.d.t), bounce = t < .7 ? lerp(150, 380, t / .7) : lerp(380, 470, (t - .7) / .45); circ(g, W / 2 + s.d.line * 40 * t, bounce - (t > .7 ? Math.sin((t - .7) / .45 * Math.PI) * 30 : 0), lerp(4, 9, t), '#a8202a'); }
      person(g, W / 2 - 40, 530, 1.6, '#f4f2eb'); g.strokeStyle = '#c8a36a'; g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2 - 30, 480); g.lineTo(W / 2 - 10 + (s.shot === 'left' ? -50 : s.shot === 'right' ? 50 : 0), 440); g.stroke();
      hud(g, 'Over ' + Math.floor(s.ball / 6) + '.' + (s.ball % 6) + ' of 2 · Wickets ' + s.wk + ' (two and you are out)', 'Runs: ' + s.runs); txt(g, s.msg, W / 2, 80, 20, C.gold, 'center');
      if (s.phase === 'done') banner(g, s.runs + ' run' + (s.runs === 1 ? '' : 's') + ' for ' + s.wk + ' wicket' + (s.wk === 1 ? '' : 's'), 'From ' + s.ball + ' balls. Space to bat again.');
    },
    press: function (s, key) {
      if (s.phase === 'done') { if (key === 'a') this.init(s); return; } if (s.phase !== 'ball' || s.shot || s.d.t < 0) return;
      if (['left', 'right', 'up', 'a'].indexOf(key) < 0) return; s.shot = key; var e = Math.abs(s.d.t - 1);
      if (key === 'a') { if (e < .25) this.score(s, Math.random() < .3 ? 1 : 0, 'Solid defence'); else if (s.d.stump) this.out(s, 'Bowled through the gate!'); else this.score(s, 0, 'Played and missed'); return; }
      var right = (key === 'left' && s.d.line < -.2) || (key === 'right' && s.d.line > .2) || (key === 'up' && Math.abs(s.d.line) <= .45);
      if (e > .18) { if (s.d.stump) this.out(s, 'Bowled! Too early or too late.'); else this.score(s, 0, 'Missed it: dot ball'); return; }
      if (!right && Math.random() < .45) return this.out(s, 'Edged and caught behind!');
      var r = e < .04 && right ? (Math.random() < .5 ? 6 : 4) : e < .09 ? (Math.random() < .5 ? 4 : 2) : (Math.random() < .5 ? 1 : 2);
      if (r === 6 && Math.random() < .12) return this.out(s, 'Caught on the boundary!');
      this.score(s, r, r === 6 ? 'SIX! Over the rope on the full' : r === 4 ? 'FOUR! Raced to the boundary' : r + ' run' + (r > 1 ? 's' : ''));
    }
  });

  /* 12. Athletics: 100 m and long jump */
  sim({ id: 'athletics', name: 'Olympic Athletics', icon: '🏃',
    blurb: 'Two Olympic events: the 100 metres (tap-alternate to sprint) and the long jump (sprint, hit the board, set the angle).',
    rules: ['A sprinter who leaves the blocks before the gun is disqualified for a false start.', 'In the long jump the take-off foot must not pass the edge of the take-off board; a foul jump is not measured.', 'Long jumps are measured from the board to the nearest mark in the sand.'],
    keys: 'Alternate Left and Right to run. Long jump: Space at the board to take off, Space again to set the angle.',
    opts: function () { return '<label>Event <select data-opt="ev"><option value="100">100 metres</option><option value="lj">Long jump</option></select></label>'; },
    init: function (s, o) { s.ev = (o && o.ev) || '100'; s.d = 0; s.v = 0; s.last = ''; s.t = 0; s.phase = 'set'; s.gun = rnd(1.2, 2.4); s.lanes = [0, 0, 0]; s.lv = [rnd(9.2, 10.1), rnd(9.2, 10.1), rnd(9.2, 10.1)]; s.jump = null; s.res = ''; },
    update: function (s, dt) {
      if (s.phase === 'set') { s.t += dt; if (s.t >= s.gun) { s.phase = 'run'; s.t = 0; } return; }
      if (s.phase !== 'run' && s.phase !== 'air') return; s.t += dt; s.v = Math.max(0, s.v - 3.2 * dt);
      if (s.phase === 'run') s.d += s.v * dt;
      if (s.ev === '100') { for (var i = 0; i < 3; i++) s.lanes[i] = Math.min(100, s.lanes[i] + s.lv[i] * Math.min(1, s.t / 2.5) * dt); if (s.d >= 100) { s.phase = 'done'; var place = 1 + s.lanes.filter(function (x) { return x >= 100; }).length; s.res = 'You ran ' + s.t.toFixed(2) + ' s · place ' + place + ' of 4'; } }
      else { if (s.phase === 'run' && s.d > 42) { s.phase = 'done'; s.res = 'No jump: you ran through the pit'; }
        if (s.phase === 'air') { s.jump.t += dt; if (s.jump.t > .9) { s.phase = 'done'; s.res = s.jump.foul ? 'Foul! Over the board (red flag)' : 'Measured: ' + s.jump.dist.toFixed(2) + ' m'; } } }
    },
    draw: function (s, g) {
      g.fillStyle = '#20324a'; g.fillRect(0, 0, W, 180); g.fillStyle = '#b5523a'; g.fillRect(0, 180, W, 300); g.fillStyle = '#3f8a3a'; g.fillRect(0, 480, W, 60);
      var cam = s.d * 14 - 200;
      if (s.ev === '100') { for (var i = 0; i < 4; i++) { g.strokeStyle = C.white; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 210 + i * 70); g.lineTo(W, 210 + i * 70); g.stroke(); }
        var fx = 100 * 14 - cam; g.fillStyle = C.white; g.fillRect(fx, 180, 6, 300);
        for (var j = 0; j < 3; j++) person(g, 200 + (s.lanes[j] - s.d) * 14, 250 + j * 70, .9, [C.blue, '#f0c030', '#3f8a3a'][j]); person(g, 200, 460, .9, C.red);
        hud(g, '100 metres · ' + s.d.toFixed(1) + ' m', s.t.toFixed(2) + ' s');
      } else { var bx = 40 * 14 - cam; g.fillStyle = C.white; g.fillRect(bx, 300, 14, 120); g.fillStyle = '#e8d08a'; g.fillRect(bx + 14, 280, 1200, 160);
        var jx = s.jump ? bx + 14 + s.jump.dist * 60 * Math.min(1, s.jump.t / .9) : 200, jy = s.jump ? 400 - Math.sin(Math.min(1, s.jump.t / .9) * Math.PI) * 120 * (s.jump.a + .3) : 400;
        person(g, s.jump ? jx : 200, jy, 1.1, C.red); hud(g, 'Long jump · run-up', s.jump ? '' : (40 - s.d).toFixed(1) + ' m to the board');
        if (s.phase === 'angle') meter(g, 330, 506, 300, 14, s.ang, .38, .62, 'Take-off angle'); }
      meter(g, 24, 140, 200, 12, s.v / 11, null, null, 'Speed');
      if (s.phase === 'set') banner(g, 'On your marks… set…', 'Wait for the gun. Tapping now is a false start.');
      if (s.phase === 'done') banner(g, s.res, 'Space to go again.');
    },
    press: function (s, key) {
      if (s.phase === 'done') { if (key === 'a') this.init(s, s.opts); return; }
      if (s.phase === 'set' && (key === 'left' || key === 'right')) { s.phase = 'done'; s.res = 'False start: disqualified'; return; }
      if (s.phase === 'run' && (key === 'left' || key === 'right') && key !== s.last) { s.v = Math.min(11.5, s.v + .95); s.last = key; }
      if (s.ev === 'lj' && key === 'a') {
        if (s.phase === 'run') { s.foul = s.d > 40; s.toff = s.d; s.phase = 'angle'; s.ang = 0; s.at = 0; var self = s; s._iv = setInterval(function () { self.at += .016; self.ang = sweep(self.at, 3); }, 16); }
        else if (s.phase === 'angle') { clearInterval(s._iv); var q = 1 - Math.abs(s.ang - .5) * 2.2, dist = Math.max(1, s.v * .78 * clamp(q, .3, 1) - Math.max(0, 40 - s.toff)); s.jump = { t: 0, dist: dist, foul: s.foul, a: s.ang }; s.phase = 'air'; }
      }
    }
  });
  SIMS.push(window.LLL_CHESS_SIM ? window.LLL_CHESS_SIM : null);
  SIMS = SIMS.filter(Boolean);
  /* Watch and Play: eighteen sports have a hall of their own (sport-lab.js). Most of them take the place of the small game with the same name; without that script the small games stay */
  var LAB = window.LLL_SPORTLAB && window.LLL_SPORTLAB.mount ? window.LLL_SPORTLAB : null, lab = null;
  if (LAB) { var ORD = ['kart', 'football', 'basketball', 'gridiron', 'baseball', 'icehockey', 'tennis', 'cricket', 'hockey', 'rugby', 'volleyball', 'badminton', 'athletics', 'swimming', 'cycling', 'boxing', 'mma', 'prowrestling', 'judo', 'chess'], KEEP = ['boxing', 'cycling', 'nfl', 'nhl', 'mlb'], old = {}; SIMS.forEach(function (x) { old[x.id] = x; });
    /* five small games stay at the end of the list, also where a hall has the same name */
    SIMS = ORD.map(function (i) { return LAB.S[i] ? { id: i, name: LAB.S[i].name, icon: LAB.S[i].icon, lab: true } : old[i]; }).concat(KEEP.map(function (i) { return old[i] && Object.assign({}, old[i], { id: LAB.S[i] ? i + '-game' : i, name: old[i].name + ', small game' }); })).filter(Boolean); }

  /* ---------- shell: tabs, canvas, pad, loop ---------- */
  var q = new URLSearchParams(location.search), cur = null, state = {}, keys = {};
  root.innerHTML = '<div class="ss-tabs" role="tablist" aria-label="Choose a simulation">' + SIMS.map(function (x) { return '<button type="button" role="tab" data-sim="' + x.id + '" aria-selected="false"><span aria-hidden="true">' + x.icon + '</span>' + esc(x.name) + '</button>'; }).join('') + '</div>'
    + '<div class="ss-stage"><div class="ss-play"><div class="ss-opts"></div><div class="ss-canvas-wrap"><canvas width="' + W + '" height="' + H + '" tabindex="0" aria-describedby="ss-keys"></canvas></div>'
    + '<div class="ss-pad" aria-label="Touch controls"><button type="button" data-k="left" aria-label="Left">◀</button><button type="button" data-k="up" aria-label="Up">▲</button><button type="button" data-k="down" aria-label="Down">▼</button><button type="button" data-k="right" aria-label="Right">▶</button><button type="button" data-k="b" class="ss-b" aria-label="Second action (draft)">B</button><button type="button" data-k="a" class="ss-a" aria-label="Action">Go</button></div></div>'
    + '<aside class="ss-card"><h2 class="ss-name"></h2><p class="ss-blurb"></p><h3>Rules this sim follows</h3><ul class="ss-rules"></ul><h3>Controls</h3><p class="ss-keys" id="ss-keys"></p><p class="ss-fine">Arcade simulation: speeds, odds and opponents are game values, not real performance data.</p></aside></div>';
  var cv = root.querySelector('canvas'), g = cv.getContext('2d'), live = root.querySelector('.ss-blurb');
  function pick(id) {
    var x = SIMS.find(function (s) { return s.id === id; }) || SIMS[0]; cur = x; state = { opts: {} };
    root.querySelectorAll('[data-sim]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.sim === x.id)); b.tabIndex = b.dataset.sim === x.id ? 0 : -1; });
    var small = root.querySelector('.ss-stage'), rl = document.getElementById('sl-rules'); small.hidden = !!x.lab; if (rl) rl.hidden = !x.lab;
    if (x.lab) { if (!lab) lab = LAB.mount(document.getElementById('sl-host'), x.id); lab.open(x.id); return; } if (lab) lab.close();
    var o = root.querySelector('.ss-opts'); o.innerHTML = x.opts ? x.opts() : ''; o.hidden = !x.opts;
    o.querySelectorAll('[data-opt]').forEach(function (el) { if (q.get(el.dataset.opt) && x.id === q.get('sim')) el.value = q.get(el.dataset.opt); state.opts[el.dataset.opt] = el.value; el.addEventListener('change', function () { state.opts[el.dataset.opt] = el.value; x.init(state, state.opts); syncUrl(x); cv.focus(); }); });
    root.querySelector('.ss-name').textContent = x.icon + ' ' + x.name; live.textContent = x.blurb;
    root.querySelector('.ss-rules').innerHTML = x.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join(''); root.querySelector('.ss-keys').textContent = x.keys;
    x.init(state, state.opts);
    syncUrl(x);
  }
  function syncUrl(x) { if (!history.replaceState) return; var u = new URL(location.href); u.searchParams.set('sim', x.id); Object.keys(state.opts).forEach(function (k) { u.searchParams.set(k, state.opts[k]); }); history.replaceState(null, '', u); }
  root.querySelector('.ss-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-sim]'); if (b) { for (var k in keys) keys[k] = false; pick(b.dataset.sim); } });
  root.querySelector('.ss-tabs').addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var bs = Array.prototype.slice.call(root.querySelectorAll('[data-sim]')), i = bs.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; }); var n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; n.focus(); n.click(); e.preventDefault(); });
  var MAP = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ' ': 'a', Enter: 'a', Shift: 'b', b: 'b', B: 'b' };
  function inPlay() { return document.activeElement === cv || root.contains(document.activeElement) && !document.activeElement.matches('select,[role=tab]'); }
  document.addEventListener('keydown', function (e) { var k = MAP[e.key]; if (!k || cur.lab || !inPlay()) return; e.preventDefault(); if (!keys[k] && cur.press) cur.press(state, k); keys[k] = true; });
  document.addEventListener('keyup', function (e) { var k = MAP[e.key]; if (k) keys[k] = false; });
  root.querySelectorAll('.ss-pad [data-k]').forEach(function (b) {
    var k = b.dataset.k, on = function (e) { e.preventDefault(); if (!keys[k] && cur.press) cur.press(state, k); keys[k] = true; b.classList.add('is-down'); }, off = function () { keys[k] = false; b.classList.remove('is-down'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    b.addEventListener('click', function (e) { if (e.detail === 0 && cur.press) cur.press(state, k); });
  });
  cv.addEventListener('pointerdown', function (e) { cv.focus(); var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; if (cur.click) cur.click(state, x, y); else if (cur.press) cur.press(state, 'a'); });
  var lastT = 0, visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cv);
  function frame(t) { FS = clamp(.5 / Math.max(.2, cv.clientWidth / W), 1, 1.45); var dt = Math.min(.05, (t - lastT) / 1000 || 0); lastT = t; if (visible && !document.hidden && cur && !cur.lab) { cur.update(state, dt, keys); g.save(); cur.draw(state, g); g.restore(); } requestAnimationFrame(frame); }
  pick(q.get('sim') || SIMS[0].id); requestAnimationFrame(frame);
  window.LLL_SPORTS_SIM = { list: SIMS.map(function (s) { return s.id; }), pick: pick, state: function () { return state; } };
})();
