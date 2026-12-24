/* T33-P2 Psychology & Cognitive Illusions Lab (Wing 11). Each illusion is drawn on a canvas; "Show the truth" overlays
   guide lines so the visitor can check what is really there. Facts: psychology-lab-data.js (LLL_PSY), from English Wikipedia. */
(function () {
  'use strict';
  var D = window.LLL_PSY; if (!D) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var INK = '#1b2540', GOLD = '#b8862b', RED = '#c0392b';
  function line(g, x1, y1, x2, y2, w, c) { g.strokeStyle = c || INK; g.lineWidth = w || 3; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
  function circ(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); }
  function guide(g, x, y1, y2) { g.save(); g.setLineDash([6, 6]); line(g, x, y1, x, y2, 2, RED); g.restore(); }
  /* every draw(g, W, H, truth, v) — v is the slider value 0..1 where a slider exists */
  var DRAW = {
    mullerlyer: function (g, W, H, t, v) {
      var L = 300, L2 = 220 + v * 160, cx = W / 2, y1 = H * .33, y2 = H * .7, a = 36;
      line(g, cx - L / 2, y1, cx + L / 2, y1, 4); [[cx - L / 2, 1], [cx + L / 2, -1]].forEach(function (p) { line(g, p[0], y1, p[0] + a * p[1], y1 - a * .8, 4); line(g, p[0], y1, p[0] + a * p[1], y1 + a * .8, 4); });
      line(g, cx - L2 / 2, y2, cx + L2 / 2, y2, 4); [[cx - L2 / 2, -1], [cx + L2 / 2, 1]].forEach(function (p) { line(g, p[0], y2, p[0] + a * p[1], y2 - a * .8, 4); line(g, p[0], y2, p[0] + a * p[1], y2 + a * .8, 4); });
      if (t) { guide(g, cx - L / 2, y1 - 50, y2 + 50); guide(g, cx + L / 2, y1 - 50, y2 + 50); }
      return 'Top shaft: ' + L + ' px. Bottom shaft: ' + Math.round(L2) + ' px.';
    },
    ebbinghaus: function (g, W, H, t, v) {
      var r = 26 + v * 16, A = [W * .28, H / 2], B = [W * .72, H / 2], i;
      circ(g, A[0], A[1], 30, GOLD); for (i = 0; i < 6; i++) circ(g, A[0] + Math.cos(i * Math.PI / 3) * 95, A[1] + Math.sin(i * Math.PI / 3) * 95, 46, '#7f8aa3');
      circ(g, B[0], B[1], r, GOLD); for (i = 0; i < 8; i++) circ(g, B[0] + Math.cos(i * Math.PI / 4) * 52, B[1] + Math.sin(i * Math.PI / 4) * 52, 11, '#7f8aa3');
      if (t) { g.save(); g.setLineDash([5, 5]); g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.arc(A[0], A[1], 30, 0, 7); g.stroke(); g.beginPath(); g.arc(B[0], B[1], 30, 0, 7); g.stroke(); g.restore(); }
      return 'Left orange circle radius: 30 px. Right: ' + Math.round(r) + ' px.';
    },
    ponzo: function (g, W, H, t, v) {
      line(g, W * .3, H * .95, W * .47, H * .05, 4); line(g, W * .7, H * .95, W * .53, H * .05, 4);
      for (var k = 0; k < 9; k++) { var y = H * .9 - k * H * .1; line(g, W * .2, y, W * .8, y, 1, '#c9c1b0'); }
      var L = 120, L2 = 90 + v * 60;
      g.fillStyle = GOLD; g.fillRect(W / 2 - L / 2, H * .28, L, 10); g.fillRect(W / 2 - L2 / 2, H * .74, L2, 10);
      if (t) { guide(g, W / 2 - L / 2, H * .2, H * .85); guide(g, W / 2 + L / 2, H * .2, H * .85); }
      return 'Upper bar: ' + L + ' px. Lower bar: ' + Math.round(L2) + ' px.';
    },
    cafewall: function (g, W, H, t) {
      var s = 46, rows = Math.floor(H / s), off = [0, .25, .5, .25];
      for (var r = 0; r < rows; r++) for (var c = -1; c < W / s + 1; c++) { g.fillStyle = c % 2 ? '#111' : '#fff'; g.fillRect((c + off[r % 4]) * s, r * s, s, s); }
      g.fillStyle = '#8a8a8a'; for (r = 1; r < rows; r++) g.fillRect(0, r * s - 1.5, W, 3);
      if (t) for (r = 1; r < rows; r++) line(g, 0, r * s, W, r * s, 2, RED);
      return 'Every grey mortar line is perfectly horizontal.';
    },
    hermann: function (g, W, H, t) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; var s = 62, gap = 12;
      for (var y = gap; y < H; y += s + gap) for (var x = gap; x < W; x += s + gap) g.fillRect(x, y, s, s);
      if (t) { g.fillStyle = 'rgba(192,57,43,.9)'; for (y = gap + s; y < H; y += s + gap) for (x = gap + s; x < W; x += s + gap) { g.beginPath(); g.arc(x + gap / 2, y + gap / 2, 3, 0, 7); g.fill(); } }
      return 'The crossings are pure white: the grey smudges come from your eyes, not the picture.';
    },
    checker: function (g, W, H, t) {
      /* Adelson's layout: A is a dark square in full light, B a light square in the cylinder's shadow.
         Light squares are 200, dark 120, and the shadow multiplies by 0.6, so B is exactly 120 like A. */
      var s = 52, ox = W / 2 - 2.5 * s, oy = H / 2 - 2.5 * s, cx = 4.5, cy = 2.4, A, B;
      g.fillStyle = '#f2ede2'; g.fillRect(0, 0, W, H);
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        var light = (r + c) % 2 === 0, d = Math.hypot(c + .5 - cx, r + .5 - cy - .5);
        var m = 0.6 + 0.4 * Math.min(1, Math.max(0, (d - 1.25) / 1.3));
        var val = Math.round((light ? 200 : 120) * m), x = ox + c * s, y = oy + r * s;
        g.fillStyle = 'rgb(' + val + ',' + val + ',' + val + ')'; g.fillRect(x, y, s, s);
        if (r === 0 && c === 1) A = [x, y, val]; if (r === 3 && c === 3) B = [x, y, val];
      }
      var px = ox + cx * s, py = oy + cy * s;
      g.fillStyle = '#3f8a46'; g.fillRect(px - s * .55, py - s * 1.3, s * 1.1, s * 1.3);
      g.beginPath(); g.ellipse(px, py, s * .55, s * .2, 0, 0, 7); g.fill();
      g.fillStyle = '#5fb164'; g.beginPath(); g.ellipse(px, py - s * 1.3, s * .55, s * .2, 0, 0, 7); g.fill();
      g.font = '800 30px system-ui'; g.fillStyle = '#fff'; g.fillText('A', A[0] + 16, A[1] + 37); g.fillText('B', B[0] + 16, B[1] + 37);
      if (t) {
        var v = 'rgb(' + A[2] + ',' + A[2] + ',' + A[2] + ')';
        g.fillStyle = v; g.fillRect(A[0] + s / 2 - 7, A[1] + s, 14, B[1] + s / 2 - A[1] - s); g.fillRect(A[0] + s / 2 - 7, B[1] + s / 2 - 7, B[0] - A[0], 14);
        g.strokeStyle = RED; g.lineWidth = 3; g.strokeRect(A[0] + 1.5, A[1] + 1.5, s - 3, s - 3); g.strokeRect(B[0] + 1.5, B[1] + 1.5, s - 3, s - 3);
      }
      return 'Square A and square B are painted the same grey: rgb(' + A[2] + ', ' + A[2] + ', ' + A[2] + ')' + (A[2] === B[2] ? '.' : ' and rgb(' + B[2] + ').');
    },
    kanizsa: function (g, W, H, t) {
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2 + 10, R = 120, P = [0, 1, 2].map(function (i) { var a = -Math.PI / 2 + i * 2 * Math.PI / 3; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
      P.forEach(function (p) { g.fillStyle = '#111'; g.beginPath(); g.arc(p[0], p[1], 38, 0, 7); g.fill(); });
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.closePath(); g.fill();
      if (t) { g.save(); g.setLineDash([6, 6]); g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.moveTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.closePath(); g.stroke(); g.restore(); }
      return 'No triangle is drawn: only three black discs with wedges cut out.';
    },
    poggendorff: function (g, W, H, t) {
      var x1 = W * .42, x2 = W * .58, k = .55;
      line(g, W * .1, H * .85, x1, H * .85 - (x1 - W * .1) * k, 3, INK);
      var yR = H * .85 - (x2 - W * .1) * k; line(g, x2, yR, W * .9, H * .85 - (W * .9 - W * .1) * k, 3, INK);
      g.fillStyle = '#7f8aa3'; g.fillRect(x1, H * .05, x2 - x1, H * .9);
      if (t) { g.save(); g.setLineDash([6, 6]); line(g, W * .1, H * .85, W * .9, H * .85 - (W * .8) * k, 2, RED); g.restore(); }
      return 'The two black segments belong to one straight line.';
    },
    jastrow: function (g, W, H, t) {
      function seg(cx, cy, fill) { g.beginPath(); g.arc(cx, cy, 170, Math.PI * 1.25, Math.PI * 1.75); g.arc(cx, cy, 100, Math.PI * 1.75, Math.PI * 1.25, true); g.closePath(); g.fillStyle = fill; g.fill(); }
      seg(W / 2, H * .62 + 40, '#c0573a'); seg(W / 2, H * .62 + 120, '#3f6fb0');
      if (t) { g.save(); g.setLineDash([5, 5]); g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, H * .62 + 40, 170, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); g.beginPath(); g.arc(W / 2, H * .62 + 120, 170, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); g.restore(); }
      return 'Both curved shapes are identical in size.';
    },
    zollner: function (g, W, H, t) {
      for (var i = 0; i < 6; i++) {
        var x = W * .12 + i * W * .15; line(g, x, H * .06, x, H * .94, 4, INK);
        for (var y = H * .1; y < H * .92; y += 22) { var d = i % 2 ? 1 : -1; line(g, x - 14, y - 9 * d, x + 14, y + 9 * d, 2, INK); }
      }
      if (t) for (i = 0; i < 6; i++) line(g, W * .12 + i * W * .15, H * .06, W * .12 + i * W * .15, H * .94, 2, RED);
      return 'All six long lines are parallel.';
    },
    /* Ames room (24 Dec 2026): the peephole view, then the true trapezoidal floor plan and the two people side by side.
       The drawing is self-consistent: the left corner is 1.9 times as far from the peephole as the right one, so the left person looks 1.9 times smaller. */
    amesroom: function (g, W, H, t) {
      function person(x, foot, h, c) {
        var u = h / 10; g.fillStyle = c;
        g.beginPath(); g.arc(x, foot - h + u * 1.1, u * 1.1, 0, 7); g.fill();
        g.fillRect(x - u * 1.3, foot - h + u * 2.4, u * 2.6, u * 4);
        g.fillRect(x - u * 1.1, foot - h + u * 6.3, u * .9, u * 3.7); g.fillRect(x + u * .2, foot - h + u * 6.3, u * .9, u * 3.7);
      }
      g.lineJoin = 'round';
      if (!t) {
        var L = 130, R = 510, T = 80, B = 300;
        g.fillStyle = '#dcd3bf'; g.fillRect(L, T, R - L, B - T);
        g.fillStyle = '#cfc4ab'; g.beginPath(); g.moveTo(0, 0); g.lineTo(L, T); g.lineTo(L, B); g.lineTo(0, H); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(W, 0); g.lineTo(R, T); g.lineTo(R, B); g.lineTo(W, H); g.closePath(); g.fill();
        for (var i = 0; i < 8; i++) for (var j = 0; j < 4; j++) {
          var y0 = B + (H - B) * j / 4, y1 = B + (H - B) * (j + 1) / 4;
          function xa(k, y) { var f = (y - B) / (H - B); return L - L * f + (R + (W - R) * f - (L - L * f)) * k / 8; }
          g.fillStyle = (i + j) % 2 ? '#2a2f45' : '#efe7d6'; g.beginPath();
          g.moveTo(xa(i, y0), y0); g.lineTo(xa(i + 1, y0), y0); g.lineTo(xa(i + 1, y1), y1); g.lineTo(xa(i, y1), y1); g.closePath(); g.fill();
        }
        [[L + 70, T + 40], [R - 150, T + 40]].forEach(function (w) { g.fillStyle = '#8fb3d9'; g.fillRect(w[0], w[1], 80, 70); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(w[0], w[1], 80, 70); line(g, w[0] + 40, w[1], w[0] + 40, w[1] + 70, 2); });
        g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(L, T, R - L, B - T);
        person(L + 40, B, 100, '#b8862f'); person(R - 52, B, 190, '#3f6fb0');
        return '';
      }
      g.fillStyle = INK; g.font = '600 15px system-ui, sans-serif'; g.textAlign = 'center';
      var A = [40, 59], Bq = [290, 250], P = [170, 398];
      g.fillStyle = '#e4dcc8'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(Bq[0], Bq[1]); g.lineTo(290, 380); g.lineTo(40, 380); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
      g.save(); g.setLineDash([6, 6]); line(g, P[0], P[1], A[0], A[1], 2, RED); line(g, P[0], P[1], Bq[0], Bq[1], 2, RED);
      var k = (P[1] - Bq[1]) / (P[1] - A[1]), ax = P[0] + (A[0] - P[0]) * k; line(g, ax, Bq[1], Bq[0], Bq[1], 2, '#3f6fb0'); g.restore();
      circ(g, A[0] + 16, A[1] + 22, 10, '#b8862f'); circ(g, Bq[0] - 16, Bq[1] - 2, 10, '#3f6fb0'); circ(g, P[0], P[1], 7, INK);
      g.fillStyle = INK; g.fillText('peephole', P[0] + 52, P[1] + 5); g.fillText('true floor plan', 165, 30);
      g.fillStyle = '#3f6fb0'; g.font = '13px system-ui, sans-serif'; g.fillText('where the eye thinks the wall is', 165, Bq[1] - 12);
      line(g, 340, 30, 340, 400, 1, '#b9ae95');
      var foot = 330, h = 150; person(430, foot, h, '#b8862f'); person(545, foot, h, '#3f6fb0');
      g.save(); g.setLineDash([6, 6]); line(g, 380, foot - h, 600, foot - h, 2, RED); line(g, 380, foot, 600, foot, 2, RED); g.restore();
      g.fillStyle = INK; g.font = '600 15px system-ui, sans-serif'; g.fillText('the same two people, side by side', 490, 372);
      return 'The room is not a box. Its back wall slants away, so in this drawing the left corner is about 1.9 times as far from the peephole as the right one, and the two people are exactly the same height.';
    }
  };
  var host = document.getElementById('psy-illusions');
  if (host) {
    host.innerHTML = D.illusions.map(function (it) {
      return '<article class="rm-card psy-card" id="il-' + it.id + '"><h3>' + esc(it.name) + '</h3><p class="meta">' + esc(it.credit) + '</p>' +
        '<canvas class="rm-canvas" width="640" height="420" role="img" aria-label="' + esc(it.alt) + '"></canvas>' +
        '<p><b>Look:</b> ' + esc(it.ask) + '</p>' +
        (it.slider ? '<label class="psy-slider">Adjust until they look equal<input class="rm-range" type="range" min="0" max="100" value="' + Math.round(it.start * 100) + '"></label>' : '') +
        '<p class="psy-read rm-out" aria-live="polite"></p><div class="rm-links"><button class="rm-btn" type="button" aria-pressed="false">Show the truth</button></div>' +
        '<p>' + esc(it.why) + '</p><p class="meta">Source: <a href="' + esc(it.src) + '" target="_blank" rel="noopener noreferrer">Wikipedia: ' + esc(it.srcName) + '</a></p></article>';
    }).join('');
    D.illusions.forEach(function (it) {
      var card = document.getElementById('il-' + it.id), cv = card.querySelector('canvas'), g = cv.getContext('2d'), btn = card.querySelector('button'), rg = card.querySelector('input'), out = card.querySelector('.psy-read'), truth = false;
      function paint() {
        g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#f4efe4'; g.fillRect(0, 0, cv.width, cv.height);
        var msg = DRAW[it.id](g, cv.width, cv.height, truth, rg ? rg.value / 100 : it.start || 0);
        out.textContent = truth ? msg : (rg ? 'Move the slider, then press “Show the truth”.' : '');
      }
      btn.addEventListener('click', function () { truth = !truth; btn.setAttribute('aria-pressed', String(truth)); btn.textContent = truth ? 'Hide the guides' : 'Show the truth'; paint(); });
      if (rg) rg.addEventListener('input', paint);
      paint();
    });
  }
  /* Stroop test: name the INK colour; congruent vs incongruent reaction times */
  var st = document.getElementById('psy-stroop');
  if (st) {
    var C = [['RED', '#b8321f'], ['BLUE', '#2c5ea8'], ['GREEN', '#2a7d40'], ['YELLOW', '#8a6500']];
    var word = st.querySelector('.stroop-word'), info = st.querySelector('.stroop-info'), go = st.querySelector('.stroop-go'), btns = st.querySelector('.stroop-btns');
    btns.innerHTML = C.map(function (c, i) { return '<button type="button" class="rm-btn" data-i="' + i + '" disabled><span style="display:inline-block;width:.8em;height:.8em;border-radius:50%;background:' + c[1] + ';margin-right:.4em"></span>' + c[0].charAt(0) + c[0].slice(1).toLowerCase() + '</button>'; }).join('');
    var trials = [], k = 0, t0 = 0, res = { c: [], i: [] }, err = 0;
    function next() {
      if (k >= trials.length) { done(); return; }
      var tr = trials[k]; word.textContent = tr.w < 0 ? 'XXXX' : C[tr.w][0]; word.style.color = C[tr.ink][1]; t0 = performance.now();
    }
    function avg(a) { return a.length ? Math.round(a.reduce(function (s, x) { return s + x; }, 0) / a.length) : 0; }
    function done() {
      word.textContent = 'Done'; word.style.color = '#1b2540';
      [].forEach.call(btns.children, function (b) { b.disabled = true; });
      var a = avg(res.c), b = avg(res.i);
      info.textContent = 'Neutral XXXX strings: ' + a + ' ms on average. Clashing colour words: ' + b + ' ms. ' + (b > a ? 'You were ' + (b - a) + ' ms slower on the clashing words. Psychologists call that delay between neutral and clashing items the Stroop effect.' : 'No delay this time; try again and go as fast as you can.') + (err ? ' Wrong taps: ' + err + '.' : '');
      go.disabled = false; go.textContent = 'Try again';
    }
    go.addEventListener('click', function () {
      trials = []; for (var i = 0; i < 16; i++) { var ink = Math.floor(Math.random() * 4); trials.push(i % 2 ? { w: -1, ink: ink } : { w: (ink + 1 + Math.floor(Math.random() * 3)) % 4, ink: ink }); }
      trials.sort(function () { return Math.random() - .5; }); k = 0; res = { c: [], i: [] }; err = 0; go.disabled = true; info.textContent = 'Tap the colour of the INK, not the word.';
      [].forEach.call(btns.children, function (b) { b.disabled = false; }); next();
    });
    btns.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-i]'); if (!b || b.disabled || k >= trials.length) return;
      var tr = trials[k]; if (+b.getAttribute('data-i') !== tr.ink) { err++; return; }
      (tr.w < 0 ? res.c : res.i).push(performance.now() - t0); k++; next();
    });
  }
  var at = document.getElementById('psy-attention');
  if (at) at.innerHTML = D.attention.map(function (a) { return '<article class="rm-card"><h3>' + esc(a.name) + '</h3><p>' + esc(a.text) + '</p><p class="meta">Source: <a href="' + esc(a.src) + '" target="_blank" rel="noopener noreferrer">Wikipedia: ' + esc(a.srcName) + '</a></p></article>'; }).join('');
})();
