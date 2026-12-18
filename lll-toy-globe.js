/* T24: a toy-diorama globe for the Wing 05 (World & Cultures) rooms.
   Canvas orthographic projection of the same Natural Earth outlines the Astral globe uses (world-data.js, loaded on demand),
   painted as matte clay on a navy plinth with a gold meridian ring, a drifting cloud ring and a gold pinpoint for every
   country with a code. Clicking a pin opens that country's research log. Drag to spin; arrow keys also turn it. */
(function () {
  'use strict';
  if (window.LLL_TOY_GLOBE) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches, D = Math.PI / 180;
  function loadShapes(cb) {
    if (typeof WORLD_SHAPES !== 'undefined') return cb(WORLD_SHAPES);
    var s = document.createElement('script'); s.src = 'world-data.js';
    s.onload = function () { cb(typeof WORLD_SHAPES !== 'undefined' ? WORLD_SHAPES : null); };
    s.onerror = function () { cb(null); };
    document.head.appendChild(s);
  }
  function mount(host) {
    var wrap = document.createElement('div'); wrap.className = 'tg-wrap';
    var cv = document.createElement('canvas'); cv.className = 'tg-canvas'; cv.tabIndex = 0;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Toy globe of the world with a pin for every country. Drag or use the arrow keys to turn it; select a pin to open that country.');
    var tip = document.createElement('p'); tip.className = 'tg-tip'; tip.setAttribute('aria-live', 'polite'); tip.textContent = 'Drag to spin · tap a gold pin to open a country';
    wrap.appendChild(cv); wrap.appendChild(tip); host.appendChild(wrap);
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, lon0 = -20, lat0 = 18, shapes = null, pins = [], hover = null, t0 = performance.now();
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(); }
    function proj(lon, lat, R, cx, cy) {
      var l = (lon - lon0) * D, p = lat * D, p0 = lat0 * D, cp = Math.cos(p);
      var x = cp * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l), z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
      return [cx + x * R, cy - y * R, z];
    }
    function centroid(rings) {
      var big = null, ba = -1;
      rings.forEach(function (r) { var a = 0, mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9; for (var i = 0; i < r.length; i += 2) { mnx = Math.min(mnx, r[i]); mxx = Math.max(mxx, r[i]); mny = Math.min(mny, r[i + 1]); mxy = Math.max(mxy, r[i + 1]); } a = (mxx - mnx) * (mxy - mny); if (a > ba && mxx - mnx < 180) { ba = a; big = [(mnx + mxx) / 2, (mny + mxy) / 2]; } });
      return big;
    }
    function draw() {
      if (!W) return;
      var now = performance.now(), R = Math.min(W, H) * .36, cx = W / 2, cy = H * .45;
      ctx.clearRect(0, 0, W, H);
      /* plinth */
      var py = cy + R * 1.08, pr = R * 1.05;
      ctx.fillStyle = '#121a30'; ctx.beginPath(); ctx.ellipse(cx, py + 10, pr, pr * .22, 0, 0, Math.PI); ctx.lineTo(cx - pr, py); ctx.ellipse(cx, py, pr, pr * .22, 0, Math.PI, 0, true); ctx.fill();
      var tg = ctx.createRadialGradient(cx, py, 0, cx, py, pr); tg.addColorStop(0, '#22305a'); tg.addColorStop(1, '#0f1730');
      ctx.fillStyle = tg; ctx.beginPath(); ctx.ellipse(cx, py, pr, pr * .22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = 2; ctx.stroke();
      /* stand */
      ctx.fillStyle = '#b8924f'; ctx.fillRect(cx - 3, cy + R * .9, 6, py - cy - R * .9);
      /* shadow */
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(cx, py, R * .6, R * .1, 0, 0, Math.PI * 2); ctx.fill();
      /* ocean */
      var o = ctx.createRadialGradient(cx - R * .4, cy - R * .45, R * .05, cx, cy, R);
      o.addColorStop(0, '#7fbcd8'); o.addColorStop(.55, '#3d80ab'); o.addColorStop(1, '#1f4a70');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = o; ctx.fill(); ctx.clip();
      if (shapes) {
        ctx.beginPath();
        shapes.forEach(function (s) { s[2].forEach(function (ring) {
          var any = false, j; for (j = 0; j < ring.length; j += 2) if (proj(ring[j], ring[j + 1], R, cx, cy)[2] > -.15) { any = true; break; }
          if (!any) return;
          for (j = 0; j < ring.length; j += 2) { var q = proj(ring[j], ring[j + 1], R, cx, cy); if (q[2] < 0) { var k = R / Math.hypot(q[0] - cx, q[1] - cy || 1e-6); q[0] = cx + (q[0] - cx) * k; q[1] = cy + (q[1] - cy) * k; } j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
          ctx.closePath(); }); });
        ctx.save(); ctx.translate(1.5, 2.5); ctx.fillStyle = 'rgba(12,28,44,.45)'; ctx.fill('evenodd'); ctx.restore();
        var lg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); lg.addColorStop(0, '#d6d1a2'); lg.addColorStop(.45, '#a6bb7e'); lg.addColorStop(1, '#6f915f');
        ctx.fillStyle = lg; ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(70,64,44,.5)'; ctx.lineWidth = .6; ctx.stroke();
      }
      /* clay shading: warm key upper left, navy shade lower right */
      var sh = ctx.createRadialGradient(cx - R * .45, cy - R * .5, R * .1, cx, cy, R * 1.05);
      sh.addColorStop(0, 'rgba(255,240,210,.22)'); sh.addColorStop(.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(8,12,30,.55)');
      ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();
      /* gold meridian ring */
      ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.1, R * 1.1, -.4, Math.PI * .62, Math.PI * 2.38); ctx.stroke();
      ctx.strokeStyle = 'rgba(216,180,106,.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R + 1, 0, 7); ctx.stroke();
      /* pins */
      var drawn = [];
      pins.forEach(function (p) {
        var q = proj(p.lon, p.lat, R, cx, cy); if (q[2] < .12) return;
        var hgt = 7 + q[2] * 5, hx = q[0], hy = q[1] - hgt, on = hover === p;
        ctx.strokeStyle = 'rgba(40,30,16,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, on ? 4.5 : 2.6, 0, 7); ctx.fillStyle = on ? '#fff1c4' : '#d8b46a'; ctx.fill(); ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = .8; ctx.stroke();
        drawn.push({ p: p, x: hx, y: hy });
      });
      draw.hits = drawn;
      /* cloud ring */
      var ct = RM ? 0 : (now - t0) / 9000;
      for (var i = 0; i < 14; i++) {
        var a = ct + i / 14 * Math.PI * 2, x = cx + Math.cos(a) * R * 1.28, y = cy + Math.sin(a) * R * .3 - R * .1, front = Math.sin(a) > 0;
        if (!front) continue;
        ctx.fillStyle = 'rgba(255,250,240,.92)';
        for (var k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + (k - 1) * R * .045, y - (k === 1 ? R * .02 : 0), R * (k === 1 ? .045 : .034), 0, 7); ctx.fill(); }
      }
      if (hover) {
        ctx.font = '600 13px system-ui,sans-serif'; var tw = ctx.measureText(hover.n).width, hq = drawn.filter(function (d) { return d.p === hover; })[0];
        if (hq) { ctx.fillStyle = 'rgba(8,13,30,.88)'; ctx.fillRect(hq.x + 8, hq.y - 22, tw + 12, 20); ctx.fillStyle = '#f3e2b8'; ctx.fillText(hover.n, hq.x + 14, hq.y - 8); }
      }
    }
    function loop() { if (!document.hidden && !drag && !RM) { lon0 += .06; draw(); } requestAnimationFrame(loop); }
    var drag = null;
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, l: lon0, a: lat0, moved: false }; });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (drag) { var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true; lon0 = drag.l - dx * .4; lat0 = Math.max(-60, Math.min(60, drag.a + dy * .3)); draw(); return; }
      var best = null, bd = 12; (draw.hits || []).forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y); if (d < bd) { bd = d; best = h.p; } });
      if (best !== hover) { hover = best; cv.style.cursor = best ? 'pointer' : 'grab'; draw(); }
    });
    cv.addEventListener('pointerup', function () { if (drag && !drag.moved && hover && hover.c) location.href = 'research-log.html?c=' + encodeURIComponent(hover.c); drag = null; });
    cv.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') lon0 -= 10; else if (e.key === 'ArrowRight') lon0 += 10; else if (e.key === 'ArrowUp') lat0 = Math.min(60, lat0 + 8); else if (e.key === 'ArrowDown') lat0 = Math.max(-60, lat0 - 8); else return;
      e.preventDefault(); draw();
    });
    addEventListener('resize', size);
    loadShapes(function (S) {
      shapes = S;
      if (S) S.forEach(function (s) { if (!s[0]) return; var c = centroid(s[2]); if (c) pins.push({ c: s[0], n: s[1], lon: c[0], lat: c[1] }); });
      tip.textContent = pins.length ? 'Drag to spin · ' + pins.length + ' gold pins, one per country outline · tap a pin to open its research log' : 'Drag to spin';
      draw();
    });
    size(); requestAnimationFrame(loop);
  }
  window.LLL_TOY_GLOBE = mount;
})();
