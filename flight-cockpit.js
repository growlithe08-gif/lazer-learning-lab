/* Stylised 2.5D cockpit flight mode for the LLL Airways overlay.
   Stage 1 takeoff (throttle + centerline), stage 2 great-circle cruise HUD with in-flight trivia, stage 3 glideslope landing.
   Distances, bearings and the route come from the real airport coordinates; the flight model itself is a simplified game, not a simulator. */
(function () {
  'use strict';
  var A, T, root, cv, cx, raf = 0, keys = { left: 0, right: 0, up: 0, down: 0, space: 0 }, S = null, W = 960, H = 540, bound = false;
  var css = document.createElement('style');
  css.textContent = '.ck{width:min(100%,980px);display:flex;flex-direction:column;gap:8px;align-items:center}.ck canvas{width:min(100%,calc(42vh * 16 / 9));height:auto!important;aspect-ratio:16/9;border-radius:8px;border:1px solid #ffffff33;background:#05070f}' +
    '.ck-msg{font:600 .95rem system-ui,sans-serif;color:#eaf4f8;min-height:1.4em;text-align:center}.ck-ctl{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.ck-ctl .fly-btn{touch-action:none;user-select:none}' +
    '.ck-trv{width:100%;background:#0b1021;border:1px solid #D4AF3788;border-radius:8px;padding:8px 12px;color:#eaf4f8;font:.9rem system-ui,sans-serif}.ck-trv .fly-btn{margin:3px}.ck-trv[hidden]{display:none}';
  document.head.appendChild(css);
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ovHidden = function () { var o = root && root.closest('.fly'); return !o || o.hidden; };
  var rm = function () { return A.reduceMotion(); };
  function msg(t) { var m = root.querySelector('.ck-msg'); if (m) m.textContent = t; A.status(t); }

  /* ---------- shared drawing ---------- */
  function sky(c) {
    var s = T.sky || A.skyFor(12), g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, s.sky[0]); g.addColorStop(.6, s.sky[1]); g.addColorStop(1, s.sky[2]); c.fillStyle = g; c.fillRect(0, 0, W, 260);
    c.fillStyle = s.id === 'night' ? '#0b1a16' : '#2f6b3a'; c.fillRect(0, 210, W, H - 210);
  }
  function runway(c, x, scroll, hy, far) {   // x: lateral offset -1..1 ; scroll 0..1 for dashes
    var vx = W / 2, bottom = H - 96, wBot = 430;
    function cxAt(s) { return vx - x * 300 * s; }
    function hw(s) { return 6 + (wBot - 6) * s; }
    function yAt(s) { return hy + (bottom - hy) * s; }
    c.fillStyle = '#2b2f3a'; c.beginPath(); c.moveTo(cxAt(0) - 6, yAt(0)); c.lineTo(cxAt(0) + 6, yAt(0)); c.lineTo(cxAt(1) + hw(1), yAt(1)); c.lineTo(cxAt(1) - hw(1), yAt(1)); c.closePath(); c.fill();
    c.strokeStyle = '#e9eef5'; c.lineWidth = 3; [-1, 1].forEach(function (sd) { c.beginPath(); c.moveTo(cxAt(0) + sd * 6, yAt(0)); c.lineTo(cxAt(1) + sd * hw(1), yAt(1)); c.stroke(); });
    for (var i = 0; i < 14; i++) { var p = ((i + scroll) % 14) / 14, s0 = Math.pow(p, 2.1), s1 = Math.pow(Math.min(1, p + .035), 2.1); c.fillStyle = '#f4f1d6'; c.beginPath(); c.moveTo(cxAt(s0) - 2 - 8 * s0, yAt(s0)); c.lineTo(cxAt(s0) + 2 + 8 * s0, yAt(s0)); c.lineTo(cxAt(s1) + 2 + 8 * s1, yAt(s1)); c.lineTo(cxAt(s1) - 2 - 8 * s1, yAt(s1)); c.closePath(); c.fill(); }
    if (far) { c.fillStyle = '#ffffff'; for (var k = 0; k < 8; k++) { var s = Math.pow((k + scroll % 1) / 8, 2.1); c.fillRect(cxAt(s) - hw(s) + 2, yAt(s) - 2, 4 + 4 * s, 4 + 4 * s); c.fillRect(cxAt(s) + hw(s) - 6, yAt(s) - 2, 4 + 4 * s, 4 + 4 * s); } }
  }
  function frame(c) {   // glare shield and dash
    c.fillStyle = '#0a0e1a'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, H - 96); c.lineTo(260, H - 120); c.lineTo(W - 260, H - 120); c.lineTo(W, H - 96); c.lineTo(W, H); c.fill();
    c.fillStyle = '#141a2e'; c.fillRect(0, H - 76, W, 76); c.strokeStyle = '#D4AF37'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, H - 76); c.lineTo(W, H - 76); c.stroke();
    c.fillStyle = '#05070f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(70, 0); c.lineTo(20, H - 96); c.lineTo(0, H - 96); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 70, 0); c.lineTo(W - 20, H - 96); c.lineTo(W, H - 96); c.fill();
  }
  function txt(c, t, x, y, col, size, al) { c.fillStyle = col || '#7dffb2'; c.font = '600 ' + (size || 16) + 'px ui-monospace,Menlo,monospace'; c.textAlign = al || 'left'; c.fillText(t, x, y); }
  function bar(c, x, y, w, h, v, label, col) { c.fillStyle = '#05070f'; c.fillRect(x, y, w, h); c.fillStyle = col || '#D4AF37'; c.fillRect(x, y, w * clamp(v, 0, 1), h); c.strokeStyle = '#ffffff55'; c.strokeRect(x, y, w, h); txt(c, label, x, y - 4, '#b9d0ca', 12); }

  /* ---------- stage 1: takeoff ---------- */
  function initTakeoff() { S = { stage: 'takeoff', v: 0, thr: 0, x: 0, t: 0, sum: 0, exc: 0, ph: Math.random() * 6, scroll: 0, done: false, fade: 0 }; msg('Takeoff: hold Space or ↑ for throttle, steer with ← → (or A / D) to stay on the centerline. Rotate at 260 km/h.'); controls('takeoff'); }
  function tickTakeoff(dt) {
    var s = S; s.t += dt;
    if (keys.space) s.thr = 1; else s.thr = clamp(s.thr + (keys.up - keys.down) * .9 * dt, 0, 1);
    s.v += (s.thr * 34 - s.v * .03) * dt; if (s.thr === 0) s.v = Math.max(0, s.v - 6 * dt);
    var wind = .28 * Math.sin(.7 * s.t + s.ph) + .12 * Math.sin(2.1 * s.t), steer = keys.right - keys.left, eff = .35 + s.v / 260;
    s.x += (wind * .55 * eff + steer * .95 * eff) * dt; s.sum += Math.abs(s.x) * dt;
    if (Math.abs(s.x) > 1) { s.x = Math.sign(s.x) * .92; s.v *= .72; s.exc++; msg('Off the edge! Back to the centerline.'); }
    s.scroll += s.v / 40 * dt * 3;
    if (s.v >= 260 && !s.done) {
      s.done = true; var avg = s.sum / s.t, stars = (avg < .15 && !s.exc) ? 3 : (avg < .3 ? 2 : 1); S.stars = stars;
      msg('Rotate! Airborne. Centerline score ' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '.'); A.current.cockpitLog = { takeoff: stars };
      setTimeout(function () { if (!ovHidden() && S && S.stage === 'takeoff') initCruise(); }, rm() ? 800 : 1800);
    }
  }
  function drawTakeoff(c) {
    var s = S; sky(c); runway(c, s.x, s.scroll, 212, true); frame(c);
    txt(c, 'AIRSPEED', 60, H - 52, '#b9d0ca', 12); txt(c, Math.round(s.v) + ' km/h', 60, H - 28, '#7dffb2', 22);
    bar(c, 250, H - 50, 200, 14, s.thr, 'THROTTLE', '#ff9a52');
    c.fillStyle = '#05070f'; c.fillRect(500, H - 50, 220, 14); c.fillStyle = '#ffffff22'; c.fillRect(500 + 110 - 24, H - 50, 48, 14); c.fillStyle = Math.abs(s.x) < .25 ? '#7dffb2' : '#ff6b6b'; c.fillRect(500 + 110 + s.x * 100 - 3, H - 54, 6, 22); txt(c, 'CENTERLINE', 500, H - 56, '#b9d0ca', 12);
    bar(c, 760, H - 50, 150, 14, s.v / 260, 'ROTATE AT 260', '#45e8d6');
    if (s.v >= 240 && !s.done) txt(c, 'ROTATE', W / 2, 120, '#ffd36b', 30, 'center');
  }

  /* ---------- stage 2: great-circle cruise ---------- */
  function bearing(a, b) { var p1 = a[0] * A.DEG, p2 = b[0] * A.DEG, dl = (b[1] - a[1]) * A.DEG; var y = Math.sin(dl) * Math.cos(p2), x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl); return (Math.atan2(y, x) / A.DEG + 360) % 360; }
  function initCruise() {
    var qs = A.buildTrivia(T), a = A.toVec(T.from.lat, T.from.lon), b = A.toVec(T.to.lat, T.to.lon), pts = [];
    for (var i = 0; i <= 60; i++) pts.push(A.toLatLon(A.slerp(a, b, i / 60)));
    S = { stage: 'cruise', t: 0, dur: rm() ? 8 : 26, a: a, b: b, pts: pts, qs: qs, qi: 0, score: 0, locked: false, answered: 0, done: false, scroll: 0 };
    controls('cruise'); msg('Cruise: you are on the great-circle route to ' + T.to.city + '. Answer the in-flight trivia while the miles tick by.'); trivia();
  }
  function trivia() {
    var tv = root.querySelector('.ck-trv'), q = S.qs[S.qi]; tv.hidden = false;
    if (!q) { tv.innerHTML = 'In-flight trivia: ' + S.score + ' of ' + S.qs.length + ' correct.'; if (S.qs.length && S.score === S.qs.length && window.LLLX && T.c) LLLX.addTrophy({ id: 'trivia-' + T.c.code, kind: 'trivia', icon: '🧠', title: 'Trivia ace: ' + T.c.name, sub: 'Perfect in-flight trivia', country: T.c.code }); return; }
    tv.innerHTML = '<strong>Question ' + (S.qi + 1) + ' of ' + S.qs.length + '</strong> ' + A.esc(q.q) + '<br>' + q.o.map(function (o, i) { return '<button type="button" class="fly-btn" data-ck-ans="' + i + '">' + A.esc(o) + '</button>'; }).join('') + '<span class="ck-fb" role="status" aria-live="polite"></span>';
  }
  function answer(i) {
    if (S.locked) return; var q = S.qs[S.qi]; S.locked = true; var ok = q.o[i] === q.a; if (ok) S.score++;
    root.querySelector('.ck-fb').textContent = (ok ? ' ✅ Correct. ' : ' ❌ Not quite. ') + q.why; setTimeout(function () { if (!S || S.stage !== 'cruise') return; S.qi++; S.locked = false; trivia(); }, 1600);
  }
  function tickCruise(dt) {
    var s = S; s.t += dt; s.scroll += dt * 2; var p = clamp(s.t / s.dur, 0, 1);
    if (p >= 1 && !s.done) { s.done = true; msg('Top of descent. Press Start approach when you are ready.'); controls('cruise-done'); }
  }
  function drawCruise(c) {
    var s = S, p = clamp(s.t / s.dur, 0, 1), alt = p < .15 ? 11000 * p / .15 : (p > .85 ? 11000 - 8000 * (p - .85) / .15 : 11000), spd = p < .15 ? 400 + 450 * p / .15 : (p > .85 ? 850 - 250 * (p - .85) / .15 : 850);
    var idx = Math.min(59, Math.floor(p * 60)), here = s.pts[idx], hdg = bearing(here, [T.to.lat, T.to.lon]), pitch = p < .15 ? .22 : (p > .85 ? -.12 : 0);
    sky(c); var hy = 230 + pitch * 200; c.fillStyle = '#ffffff22'; for (var i = 0; i < 5; i++) { var cy = 80 + i * 36, off = (s.scroll * (30 + i * 12)) % (W + 200); c.beginPath(); c.ellipse(W - off, cy, 90 + i * 12, 10, 0, 0, 7); c.fill(); }
    c.save(); c.strokeStyle = '#7dffb2'; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 160, hy); c.lineTo(W / 2 + 160, hy); c.stroke(); c.restore();
    txt(c, '▲', W / 2, 330, '#7dffb2', 20, 'center'); frame(c);
    txt(c, 'ALT ' + Math.round(alt).toLocaleString('en') + ' m', 30, 70, '#7dffb2', 20); txt(c, 'SPD ' + Math.round(spd) + ' km/h', 30, 100, '#7dffb2', 20); txt(c, 'HDG ' + String(Math.round(hdg)).padStart(3, '0') + '°', 30, 130, '#7dffb2', 20);
    txt(c, (p > .85 ? 'DESCENDING' : p < .15 ? 'CLIMBING' : 'CRUISE'), 30, 160, '#ffd36b', 16);
    txt(c, A.hm(T.mins * (1 - p)) + ' to go · ' + Math.round(T.km * (1 - p)).toLocaleString('en') + ' km', 30, H - 28, '#7dffb2', 18);
    // route map
    var mx = W - 290, my = 30, mw = 260, mh = 130; c.fillStyle = '#05070fdd'; c.fillRect(mx, my, mw, mh); c.strokeStyle = '#D4AF37'; c.strokeRect(mx, my, mw, mh); c.strokeStyle = '#ffffff18'; for (var g = 1; g < 6; g++) { c.beginPath(); c.moveTo(mx + g * mw / 6, my); c.lineTo(mx + g * mw / 6, my + mh); c.stroke(); } for (g = 1; g < 3; g++) { c.beginPath(); c.moveTo(mx, my + g * mh / 3); c.lineTo(mx + mw, my + g * mh / 3); c.stroke(); }
    function mp(pt) { return [mx + (pt[1] + 180) / 360 * mw, my + (90 - pt[0]) / 180 * mh]; }
    c.strokeStyle = '#ffffff66'; c.setLineDash([4, 4]); c.beginPath(); s.pts.forEach(function (pt, k) { var m = mp(pt), pr = k ? s.pts[k - 1] : pt; if (!k || Math.abs(pt[1] - pr[1]) > 180) c.moveTo(m[0], m[1]); else c.lineTo(m[0], m[1]); }); c.stroke(); c.setLineDash([]);
    var h2 = mp(here); [[T.from.lat, T.from.lon, T.from.iata], [T.to.lat, T.to.lon, T.to.iata]].forEach(function (q) { var m = mp([q[0], q[1]]); c.fillStyle = '#ff9a52'; c.beginPath(); c.arc(m[0], m[1], 4, 0, 7); c.fill(); txt(c, q[2], m[0] + 6, m[1] - 6, '#eaf4f8', 11); });
    c.fillStyle = '#7dffb2'; c.beginPath(); c.arc(h2[0], h2[1], 5, 0, 7); c.fill(); txt(c, Math.round(p * 100) + '%', mx + mw - 6, my + mh - 6, '#b9d0ca', 12, 'right');
  }

  /* ---------- stage 3: glideslope landing ---------- */
  var GS = 11.9, SPEED = 227, D0 = 5000;
  function initApproach() {
    root.querySelector('.ck-trv').hidden = true;
    S = { stage: 'approach', d: D0, h: D0 * Math.tan(3 * A.DEG), vs: -GS, p: 0, x: (Math.random() - .5) * .8, t: 0, ph: Math.random() * 6, scroll: 0, over: false };
    controls('approach'); msg('Approach: stay on the glideslope. ↑ reduces sink (hold it to flare near the ground), ↓ increases sink, ← → keep you on the centerline. Aim for a sink rate under 3 m/s.');
  }
  function tickApproach(dt) {
    var s = S; if (s.over) return; s.t += dt;
    var inp = keys.up - keys.down; s.p = inp ? clamp(s.p + inp * 1.2 * dt, -1, 1) : s.p - Math.sign(s.p) * Math.min(Math.abs(s.p), .6 * dt);
    var cmd = -GS + 12 * s.p; s.vs += (cmd - s.vs) * Math.min(1, 2.2 * dt); s.h += s.vs * dt; s.d -= SPEED * dt; s.scroll += SPEED / 30 * dt;
    var wind = .22 * Math.sin(.8 * s.t + s.ph) + .1 * Math.sin(2.3 * s.t); s.x += (wind * .5 + (keys.right - keys.left) * .7) * dt;
    if (s.h <= 0 || s.d < -1500) { s.over = true; touchdown(); }
  }
  function touchdown() {
    var s = S, sink = Math.max(0, -s.vs), tdz = -s.d, onRw = Math.abs(s.x) <= 1, smooth = sink <= 3 && Math.abs(s.x) <= .3 && tdz >= 0 && tdz <= 1800 && s.h <= 1;
    var text = (smooth ? 'Smooth landing! ' : (tdz < 0 ? 'Landed short of the runway. ' : (tdz > 1800 ? 'Floated long. ' : (sink > 3 ? 'Firm landing. ' : (onRw ? 'Off the centerline. ' : 'Off the runway. '))))) + 'Sink ' + sink.toFixed(1) + ' m/s, ' + Math.abs(s.x).toFixed(2) + ' off the centerline, touchdown ' + Math.round(tdz) + ' m past the threshold.';
    S.result = { smooth: smooth, text: text }; A.current.cockpit = (A.current.cockpitLog && A.current.cockpitLog.takeoff ? 'takeoff ' + A.current.cockpitLog.takeoff + '/3 stars; ' : '') + text;
    if (smooth && window.LLLX) { if (!LLLX.hasTrophy('ace-pilot-' + (T.c ? T.c.code : T.to.iata))) LLLX.addTrophy({ id: 'ace-pilot-' + (T.c ? T.c.code : T.to.iata), kind: 'pilot', icon: '🧑‍✈️', title: 'Ace Pilot: ' + T.to.name, sub: 'Smooth landing at ' + T.to.iata, country: T.c ? T.c.code : '' }); if (!LLLX.hasTrophy('ace-pilot')) LLLX.addTrophy({ id: 'ace-pilot', kind: 'pilot', icon: '🎖', title: 'Ace Pilot', sub: 'First smooth cockpit landing' }); text += ' Ace Pilot badge added to your Study Room shelf.'; }
    msg(text); controls('landed');
  }
  function drawApproach(c) {
    var s = S, tgt = Math.max(0, s.d) * Math.tan(3 * A.DEG), dev = clamp((s.h - tgt) / 60, -1, 1), hy = 220 + clamp((s.h - tgt) * .6, -60, 60), rel = clamp(1 - Math.max(0, s.d) / D0, 0, 1);
    sky(c); runway(c, s.x * (1 - rel * .2), s.scroll, hy, true); frame(c);
    txt(c, 'ALT ' + Math.max(0, s.h).toFixed(0) + ' m', 30, 60, '#7dffb2', 20); txt(c, 'SINK ' + (-s.vs).toFixed(1) + ' m/s', 30, 90, (-s.vs) <= 3 ? '#7dffb2' : '#ffd36b', 20); txt(c, 'DIST ' + Math.max(0, Math.round(s.d)) + ' m', 30, 120, '#7dffb2', 20);
    // ILS needles
    var gx = W - 110, gy = 130; c.strokeStyle = '#ffffff55'; c.strokeRect(gx - 60, gy - 60, 120, 120); c.beginPath(); c.moveTo(gx, gy - 60); c.lineTo(gx, gy + 60); c.moveTo(gx - 60, gy); c.lineTo(gx + 60, gy); c.stroke();
    c.strokeStyle = '#ff6bd6'; c.lineWidth = 3; c.beginPath(); c.moveTo(gx - 60, gy - dev * 50); c.lineTo(gx + 60, gy - dev * 50); c.stroke(); c.beginPath(); c.moveTo(gx + clamp(s.x, -1, 1) * 50, gy - 60); c.lineTo(gx + clamp(s.x, -1, 1) * 50, gy + 60); c.stroke(); c.lineWidth = 1;
    txt(c, 'GLIDESLOPE / LOCALIZER', gx, gy + 80, '#b9d0ca', 11, 'center');
    if (s.h < 20 && !s.over) txt(c, 'FLARE: hold ↑', W / 2, 110, '#ffd36b', 30, 'center');
    if (s.over) txt(c, S.result.smooth ? 'SMOOTH' : 'TOUCHDOWN', W / 2, 110, S.result.smooth ? '#7dffb2' : '#ff9a52', 34, 'center');
  }

  /* ---------- controls and loop ---------- */
  function controls(mode) {
    var ctl = root.querySelector('.ck-ctl'), btn = function (k, l, aria) { return '<button type="button" class="fly-btn" data-ck-key="' + k + '" aria-label="' + aria + '">' + l + '</button>'; };
    var steer = btn('left', '◀', 'Steer left') + btn('right', '▶', 'Steer right');
    if (mode === 'takeoff') ctl.innerHTML = steer + btn('up', 'Throttle +', 'Increase throttle') + btn('down', 'Throttle −', 'Decrease throttle') + btn('space', 'Full throttle', 'Full throttle') + '<button type="button" class="fly-btn" data-ck-act="skip-takeoff">Skip takeoff ⏭</button>';
    else if (mode === 'cruise') ctl.innerHTML = '<button type="button" class="fly-btn" data-ck-act="to-approach">Skip to approach ⏭</button>';
    else if (mode === 'cruise-done') ctl.innerHTML = '<button type="button" class="fly-btn primary" data-ck-act="to-approach">Start approach ✈</button>';
    else if (mode === 'approach') ctl.innerHTML = steer + btn('up', 'Flare / pitch up', 'Pitch up, reduce sink') + btn('down', 'Pitch down', 'Pitch down, increase sink') + '<button type="button" class="fly-btn" data-ck-act="skip-land">Skip landing ⏭</button>';
    else if (mode === 'landed') ctl.innerHTML = (S.result.smooth ? '' : '<button type="button" class="fly-btn" data-ck-act="retry">↻ Go around and retry</button>') + '<button type="button" class="fly-btn primary" data-ck-act="finish">Taxi to the terminal ➜</button>';
  }
  function keyName(e) { var k = e.code; return k === 'ArrowLeft' || k === 'KeyA' ? 'left' : k === 'ArrowRight' || k === 'KeyD' ? 'right' : k === 'ArrowUp' || k === 'KeyW' ? 'up' : k === 'ArrowDown' || k === 'KeyS' ? 'down' : k === 'Space' ? 'space' : ''; }
  function onKey(down) { return function (e) { if (ovHidden() || !S) return; var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; var k = keyName(e); if (!k) return; e.preventDefault(); keys[k] = down ? 1 : 0; }; }
  var kd = onKey(true), ku = onKey(false);
  function bindOnce() { if (bound) return; bound = true; document.addEventListener('keydown', kd); document.addEventListener('keyup', ku); }
  function unbind() { if (!bound) return; bound = false; document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); keys = { left: 0, right: 0, up: 0, down: 0, space: 0 }; }
  var last = 0;
  function loop(now) {
    if (ovHidden() || !S || !root.isConnected) { unbind(); raf = 0; return; }
    var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (S.stage === 'takeoff') { if (!S.done) tickTakeoff(dt); drawTakeoff(cx); } else if (S.stage === 'cruise') { tickCruise(dt); drawCruise(cx); } else if (S.stage === 'approach') { tickApproach(dt); drawApproach(cx); }
    raf = requestAnimationFrame(loop);
  }
  function onClick(e) {
    var a = e.target.closest('[data-ck-act]'), n = e.target.closest('[data-ck-ans]'); if (n) return answer(+n.dataset.ckAns);
    if (!a) return; var k = a.dataset.ckAct;
    if (k === 'skip-takeoff') { A.current.cockpitLog = { takeoff: 0 }; initCruise(); } else if (k === 'to-approach') initApproach(); else if (k === 'retry') initApproach();
    else if (k === 'skip-land') { A.current.cockpit = 'landing skipped'; finishFlight(); } else if (k === 'finish') finishFlight();
  }
  function finishFlight() { unbind(); cancelAnimationFrame(raf); raf = 0; S = null; A.land(); }
  function pointer(e) { var b = e.target.closest('[data-ck-key]'); if (!b) return; var down = e.type === 'pointerdown'; keys[b.dataset.ckKey] = down ? 1 : 0; if (down && b.setPointerCapture) try { b.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
  function start(api) {
    A = api; T = A.current.trip; A.clearTimers(); cancelAnimationFrame(raf);
    root = A.scene('cockpit'); root.innerHTML = '<div class="ck"><canvas width="' + W + '" height="' + H + '" aria-label="Cockpit view" role="img"></canvas><div class="ck-msg" role="status"></div><div class="ck-ctl" role="group" aria-label="Flight controls"></div><div class="ck-trv" hidden></div></div>';
    cv = root.querySelector('canvas'); cx = cv.getContext('2d'); root.onclick = onClick; root.onpointerdown = pointer; root.onpointerup = pointer; root.onpointercancel = pointer;
    A.showScene('cockpit'); bindOnce(); initTakeoff(); last = performance.now(); raf = requestAnimationFrame(loop);
    cv.tabIndex = -1; cv.focus();
  }
  window.LLLCockpit = { start: start, key: function (k, v) { keys[k] = v ? 1 : 0; }, state: function () { return S; }, skipTo: function (st) { if (st === 'approach') initApproach(); } };
})();
