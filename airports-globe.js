/* T9a: the Airports Atlas as a 3D globe, built to the standard of the Astral spinning globe.
   Orthographic projection on canvas (no download needed): a lit ocean sphere with an atmosphere rim, Natural Earth land
   (world-data.js, the same outlines the Astral globe uses), a 15° graticule, and the real day/night terminator for the
   current time. Airports are pins coloured by continent; nearby pins cluster so it stays fast.
   Drag to spin (with gentle inertia), scroll, pinch or +/− to zoom, continent chips fly the globe there, and clicking a pin
   opens its airport card (LLL_CAT.open), exactly as the flat map did. It turns slowly on its own until you touch it, and
   holds still for reduced-motion settings, in a background tab and when scrolled out of view. Data: airports-atlas-data.js. */
(function () {
  'use strict';
  var host = document.getElementById('cat-map'), D = window.LLL_AIRPORT_ATLAS;
  var SHAPES = typeof WORLD_SHAPES !== 'undefined' ? WORLD_SHAPES : null;
  if (!host || !D) return;
  var RAD = Math.PI / 180, DEG = 180 / Math.PI;
  var COL = { 'Africa': '#f1b978', 'Asia': '#ff9b8a', 'Europe': '#79dcf7', 'North America': '#96ecb9', 'South America': '#d0baff', 'Oceania': '#ffd48a', 'Antarctica': '#e8f1ff' };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CONTS = ['All'].concat(Object.keys(COL).filter(function (c) { return c !== 'Antarctica' || D.some(function (a) { return a.cat === 'Antarctica'; }); })), cont = 'All';
  host.innerHTML = '<div class="am-bar" role="group" aria-label="Show continent">' + CONTS.map(function (c) { return '<button type="button" class="am-chip' + (c === 'All' ? ' on' : '') + '" data-c="' + c + '" aria-pressed="' + (c === 'All') + '">' + c + '</button>'; }).join('') +
    '<span class="am-zoom"><button type="button" data-z="1.5" aria-label="Zoom in">+</button><button type="button" data-z="0.67" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Reset the globe">⟲</button></span></div>' +
    '<div class="ag-stage"><canvas class="am-canvas ag-canvas" role="img" aria-label="Globe of airports. Drag to turn it; the list below holds the same airports as text."></canvas><div class="ag-tip" hidden></div></div>' +
    '<p class="am-note" id="am-note" role="status" aria-live="polite"></p><p class="am-note">Land from Natural Earth. Night shading shows where it is dark right now. Pins cluster as you zoom out; the full list below holds the same airports.</p>';
  var stage = host.querySelector('.ag-stage'), cv = host.querySelector('canvas'), ctx = cv.getContext('2d'), tip = host.querySelector('.ag-tip'), note = host.querySelector('#am-note');
  var W = 0, H = 0, dpr = 1, R = 0, zoom = 1, lam = -20, phi = 22, vel = 0, hot = [], light = document.createElement('canvas'), lctx = light.getContext('2d');
  var idleUntil = 0, visible = true, raf = 0, dirty = true, tween = null;

  /* the sun right now: subsolar point from the date (declination) and UTC time (hour angle) */
  function sun() {
    var d = new Date(), start = Date.UTC(d.getUTCFullYear(), 0, 0), n = (d - start) / 864e5;
    var dec = -23.44 * Math.cos(2 * Math.PI / 365 * (n + 10));
    var lon = -((d.getUTCHours() + d.getUTCMinutes() / 60) - 12) * 15;
    return { lat: dec * RAD, lon: lon * RAD };
  }
  var SUN = sun(); setInterval(function () { SUN = sun(); dirty = true; }, 60000);

  function size() {
    var w = host.clientWidth || 320; dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = w; H = Math.round(Math.max(300, Math.min(600, w * 0.62)));
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = true;
  }
  function baseR() { return Math.min(W, H) * 0.43; }
  /* orthographic projection; points on the far side are pulled to the rim so land shapes close cleanly */
  function proj(lon, lat) {
    var l = (lon - lam) * RAD, p = lat * RAD, p0 = phi * RAD, cp = Math.cos(p);
    var cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
    var x = cp * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l);
    if (cosc < 0) { var m = Math.hypot(x, y) || 1; x /= m; y /= m; }
    return [W / 2 + x * R, H / 2 - y * R, cosc];
  }

  /* lighting layer at low resolution: night side, limb darkening and a soft highlight, all computed per pixel */
  function paintLight() {
    var s = Math.max(80, Math.min(220, Math.round(R * 2 / 3))), img, d, i = 0, p0 = phi * RAD, sp0 = Math.sin(p0), cp0 = Math.cos(p0), sl = Math.sin(SUN.lat), cl = Math.cos(SUN.lat);
    light.width = light.height = s; img = lctx.createImageData(s, s); d = img.data;
    for (var py = 0; py < s; py++) for (var px = 0; px < s; px++, i += 4) {
      var x = (px + .5) / s * 2 - 1, y = 1 - (py + .5) / s * 2, rho = Math.hypot(x, y);
      if (rho > 1) { d[i + 3] = 0; continue; }
      var c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
      var lat = rho ? Math.asin(cc * sp0 + y * sc * cp0 / rho) : p0;
      var lon = lam * RAD + (rho ? Math.atan2(x * sc, rho * cp0 * cc - y * sp0 * sc) : 0);
      var dot = Math.sin(lat) * sl + Math.cos(lat) * cl * Math.cos(lon - SUN.lon);
      var night = Math.min(1, Math.max(0, (0.08 - dot) / 0.26));
      var limb = Math.pow(1 - cc, 1.6);
      var a = night * 0.62 + limb * 0.34;
      d[i] = 4; d[i + 1] = 7; d[i + 2] = 18; d[i + 3] = Math.round(Math.min(0.9, a) * 255);
    }
    lctx.putImageData(img, 0, 0);
  }

  function draw() {
    R = baseR() * zoom; ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H / 2;
    /* atmosphere: a soft, offset rim of light, brighter towards the upper left */
    var g = ctx.createRadialGradient(cx, cy, R * .98, cx, cy, R * 1.12);
    g.addColorStop(0, 'rgba(216,180,106,.38)'); g.addColorStop(1, 'rgba(216,180,106,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.14, 0, 7); ctx.fill();
    /* ocean, lit from the upper left */
    var o = ctx.createRadialGradient(cx - R * .38, cy - R * .42, R * .05, cx, cy, R);
    o.addColorStop(0, '#5a9cc4'); o.addColorStop(.55, '#33729e'); o.addColorStop(1, '#1d4468');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = o; ctx.fill(); ctx.clip();
    /* graticule */
    ctx.strokeStyle = 'rgba(190,215,255,.09)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var lo = -180; lo < 180; lo += 15) { var on = false; for (var la = -85; la <= 85; la += 5) { var q = proj(lo, la); if (q[2] > 0) { on ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); on = true; } else on = false; } }
    for (var la2 = -75; la2 <= 75; la2 += 15) { var on2 = false; for (var lo2 = -180; lo2 <= 180; lo2 += 4) { var q2 = proj(lo2, la2); if (q2[2] > 0) { on2 ? ctx.lineTo(q2[0], q2[1]) : ctx.moveTo(q2[0], q2[1]); on2 = true; } else on2 = false; } }
    ctx.stroke();
    /* land */
    if (SHAPES) {
      ctx.beginPath();
      for (var k = 0; k < SHAPES.length; k++) { var rings = SHAPES[k][2]; for (var r = 0; r < rings.length; r++) { var ring = rings[r], any = false, j;
        for (j = 0; j < ring.length; j += 2) if (proj(ring[j], ring[j + 1])[2] > -0.2) { any = true; break; }
        if (!any) continue;
        for (j = 0; j < ring.length; j += 2) { var p = proj(ring[j], ring[j + 1]); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
        ctx.closePath(); } }
      /* T24 toy diorama: clay continents with a soft drop shadow and a lit bevel */
      ctx.save(); ctx.translate(1.5, 2.5); ctx.fillStyle = 'rgba(12,28,44,.5)'; ctx.fill('evenodd'); ctx.restore();
      var lg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); lg.addColorStop(0, '#c9c79a'); lg.addColorStop(.45, '#9fb57a'); lg.addColorStop(1, '#6f8f5e');
      ctx.fillStyle = lg; ctx.fill('evenodd'); ctx.save(); ctx.translate(-.8, -.8); ctx.strokeStyle = 'rgba(255,248,226,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); ctx.strokeStyle = 'rgba(70,64,44,.45)'; ctx.lineWidth = .6; ctx.stroke();
    }
    /* night and limb */
    if (dirty || !light.width) paintLight();
    ctx.imageSmoothingEnabled = true; ctx.drawImage(light, cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    /* a fine rim line closes the sphere */
    ctx.strokeStyle = 'rgba(216,180,106,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R + 1, 0, 7); ctx.stroke();
    pins(); dirty = false;
  }

  function pins() {
    var cell = 26, grid = {}, n = 0; hot = [];
    for (var i = 0; i < D.length; i++) { var a = D[i]; if (cont !== 'All' && a.cat !== cont) continue; n++;
      var q = proj(a.lon, a.lat); if (q[2] <= 0.04 || q[0] < -10 || q[0] > W + 10 || q[1] < -10 || q[1] > H + 10) continue;
      var key = Math.floor(q[0] / cell) + ',' + Math.floor(q[1] / cell), g = grid[key] || (grid[key] = { n: 0, x: 0, y: 0, a: a, lon: 0, lat: 0, z: 0 });
      g.n++; g.x += q[0]; g.y += q[1]; g.lon += a.lon; g.lat += a.lat; g.z = Math.max(g.z, q[2]); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    Object.keys(grid).forEach(function (k) { var g = grid[k], x = g.x / g.n, y = g.y / g.n, fade = Math.min(1, g.z * 3);
      ctx.globalAlpha = fade;
      if (g.n === 1) {
        ctx.beginPath(); ctx.arc(x, y + 1, 4.6, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 4.2, 0, 7); ctx.fillStyle = COL[g.a.cat] || '#fff'; ctx.fill(); ctx.strokeStyle = '#0b1021'; ctx.lineWidth = 1.3; ctx.stroke();
        if (zoom >= 2.2) { ctx.font = '600 11px Inter,system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,12,24,.85)'; ctx.strokeText(g.a.iata, x, y - 12); ctx.fillStyle = '#f5ecd2'; ctx.fillText(g.a.iata, x, y - 12); }
        hot.push({ x: x, y: y, r: 9, a: g.a });
      } else {
        var r = Math.min(19, 8 + Math.log2(g.n) * 3);
        ctx.beginPath(); ctx.arc(x, y + 1.5, r, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = 'rgba(244,217,150,.94)'; ctx.fill(); ctx.strokeStyle = '#0b1021'; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.font = '700 11px Inter,system-ui,sans-serif'; ctx.fillStyle = '#10182e'; ctx.fillText(g.n, x, y + .5);
        hot.push({ x: x, y: y, r: r + 2, lon: g.lon / g.n, lat: g.lat / g.n, n: g.n });
      }
    });
    ctx.globalAlpha = 1;
    note.textContent = n + ' airports' + (cont === 'All' ? '' : ' in ' + cont) + ' · ' + hot.length + ' pins facing you';
  }

  /* motion: slow idle turn, drag inertia, eased flights to a continent */
  var last = 0;
  function frame(t) {
    raf = 0; var dt = last ? Math.min(50, t - last) : 16; last = t; var moving = false;
    if (tween) { var k = Math.min(1, (t - tween.t0) / tween.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      lam = tween.l0 + tween.dl * e; phi = tween.p0 + (tween.p1 - tween.p0) * e; zoom = tween.z0 + (tween.z1 - tween.z0) * e; dirty = true; moving = true; if (k >= 1) tween = null; }
    else if (!drag && Math.abs(vel) > 0.002) { lam -= vel * dt; vel *= Math.pow(0.92, dt / 16); dirty = true; moving = true; }
    else if (!drag && !reduce && t > idleUntil) { lam -= 0.004 * dt; dirty = true; moving = true; }
    if (lam > 180) lam -= 360; if (lam < -180) lam += 360;
    if (dirty) draw();
    if (moving || drag) schedule();
  }
  function schedule() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  function touch(ms) { idleUntil = performance.now() + (ms || 7000); }
  function flyTo(lon, lat, z) {
    var dl = ((lon - lam + 540) % 360) - 180; touch(9000);
    if (reduce) { lam = lon; phi = lat; zoom = z; dirty = true; draw(); return; }
    tween = { t0: performance.now(), d: 900, l0: lam, dl: dl, p0: phi, p1: Math.max(-60, Math.min(70, lat)), z0: zoom, z1: z }; vel = 0; schedule();
  }

  var drag = null, moved = 0, pts = {};
  cv.addEventListener('pointerdown', function (e) { pts[e.pointerId] = { x: e.clientX, y: e.clientY }; tween = null; vel = 0; touch();
    drag = { x: e.clientX, y: e.clientY, l: lam, p: phi, t: performance.now(), lx: e.clientX, pinch: null }; moved = 0; cv.classList.add('ag-grab'); try { cv.setPointerCapture(e.pointerId); } catch (x) { } });
  cv.addEventListener('pointermove', function (e) {
    var r = cv.getBoundingClientRect();
    if (!drag) { hover(e.clientX - r.left, e.clientY - r.top); return; }
    pts[e.pointerId] = { x: e.clientX, y: e.clientY }; var ids = Object.keys(pts);
    if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]], dd = Math.hypot(a.x - b.x, a.y - b.y); if (!drag.pinch) drag.pinch = { d: dd, z: zoom }; zoom = Math.max(.8, Math.min(7, drag.pinch.z * dd / drag.pinch.d)); dirty = true; schedule(); return; }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    var k = DEG / R * 0.9; lam = drag.l - dx * k; phi = Math.max(-80, Math.min(80, drag.p + dy * k));
    var now = performance.now(); if (now > drag.t) { vel = (e.clientX - drag.lx) * k / (now - drag.t); } drag.t = now; drag.lx = e.clientX;
    dirty = true; schedule(); tip.hidden = true;
  });
  function end(e) { delete pts[e.pointerId]; if (!drag) return; var was = drag; drag = null; cv.classList.remove('ag-grab'); touch(); schedule();
    if (moved > 5 || was.pinch) return; vel = 0;
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 1e9;
    hot.forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y); if (d < h.r + 4 && d < bd) { bd = d; best = h; } });
    if (!best) return;
    if (best.a) { if (window.LLL_CAT && LLL_CAT.open) LLL_CAT.open('airports', best.a.id, cv); }
    else flyTo(best.lon, best.lat, Math.min(7, zoom * 1.9));
  }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', function () { if (!drag) tip.hidden = true; });
  function hover(x, y) {
    var best = null, bd = 1e9; hot.forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y); if (d < h.r + 3 && d < bd) { bd = d; best = h; } });
    cv.style.cursor = best ? 'pointer' : 'grab';
    if (!best) { tip.hidden = true; return; }
    tip.textContent = best.a ? best.a.iata + ' · ' + best.a.name + ', ' + best.a.country : best.n + ' airports here · click to zoom in';
    tip.hidden = false; tip.style.left = Math.min(W - 10, Math.max(10, x)) + 'px'; tip.style.top = (y - 14) + 'px';
  }
  cv.addEventListener('wheel', function (e) { e.preventDefault(); touch(); tween = null; zoom = Math.max(.8, Math.min(7, zoom * (e.deltaY < 0 ? 1.15 : 0.87))); dirty = true; schedule(); }, { passive: false });
  cv.tabIndex = 0;
  cv.addEventListener('keydown', function (e) { var s = 10 / zoom, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
    if (m) { e.preventDefault(); touch(); lam += m[0]; phi = Math.max(-80, Math.min(80, phi + m[1])); dirty = true; draw(); }
    else if (e.key === '+' || e.key === '=') { zoom = Math.min(7, zoom * 1.25); dirty = true; draw(); } else if (e.key === '-') { zoom = Math.max(.8, zoom / 1.25); dirty = true; draw(); } });

  host.addEventListener('click', function (e) {
    var c = e.target.closest('[data-c]');
    if (c) { cont = c.dataset.c; [].forEach.call(host.querySelectorAll('.am-chip'), function (b) { var on = b === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      var f = document.getElementById('cat-f'); if (f) { f.value = cont === 'All' ? '' : cont; f.dispatchEvent(new Event('change')); }
      if (cont === 'All') flyTo(-20, 22, 1); else { var L = D.filter(function (a) { return a.cat === cont; }), lo = 0, la = 0, sx = 0, sy = 0;
        L.forEach(function (a) { sx += Math.cos(a.lon * RAD); sy += Math.sin(a.lon * RAD); la += a.lat; }); lo = Math.atan2(sy, sx) * DEG; flyTo(lo, la / (L.length || 1), cont === 'Antarctica' ? 1.4 : 1.7); }
      dirty = true; draw(); return; }
    var z = e.target.closest('[data-z]'); if (z) { var k = +z.dataset.z; touch(); if (!k) flyTo(-20, 22, 1); else { zoom = Math.max(.8, Math.min(7, zoom * k)); dirty = true; draw(); } }
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) schedule(); }).observe(cv);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { last = 0; schedule(); } });
  window.addEventListener('resize', function () { size(); draw(); });
  window.LLL_AIRPORT_GLOBE = { flyTo: flyTo, state: function () { return { lam: lam, phi: phi, zoom: zoom, pins: hot.length }; } };
  size(); draw(); schedule();
})();
