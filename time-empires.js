/* T8dj: Empires & Conquerors Territorial Explorer (Time Machine, Wing 02). A world map that shades each empire's peak extent, a Two-Empire Overlap
   Comparison Toggle, and a dossier for each of 21 empires. Outlines are schematic (see empires-data.js); the base map is the museum's simplified
   Natural Earth country outline set (world-data.js). Tone is descriptive and neutral: it records what empires did without endorsing them. */
(function () {
  'use strict';
  var DATA = window.LLL_EMPIRES;
  var anchor = document.getElementById('time-eras') || document.getElementById('time-capsule');
  if (!DATA || typeof WORLD_SHAPES === 'undefined' || !anchor || document.getElementById('empires-explorer')) return;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = DATA.list, LAND = DATA.landKm2, byId = {}; L.forEach(function (e) { byId[e.id] = e; });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var COL_A = '#ffb347', COL_B = '#45e8d6', COL_X = '#ff4fa0';

  /* ---------- geometry ---------- */
  function mk(rings, flat) { var p = new Path2D(); rings.forEach(function (r) { if (flat) { for (var i = 0; i < r.length; i += 2) i ? p.lineTo(r[i], r[i + 1]) : p.moveTo(r[i], r[i + 1]); } else r.forEach(function (q, i) { i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }); p.closePath(); }); return p; }
  /* rings that cross the antimeridian are unwrapped so they do not draw a stripe across the map; copies at +/-360 keep the seam closed */
  function unwrap(r) { var o = [], sh = 0, prev = r[0]; for (var i = 0; i < r.length; i += 2) { var d = r[i] - prev; if (d > 180) sh -= 360; else if (d < -180) sh += 360; prev = r[i]; o.push(r[i] + sh, r[i + 1]); } return o; }
  var landPath = new Path2D(); WORLD_SHAPES.forEach(function (s) { s[2].forEach(function (r) { var u = unwrap(r); [-360, 0, 360].forEach(function (k) { var sh = k ? u.map(function (v, i) { return i % 2 ? v : v + k; }) : u; landPath.addPath(mk([sh], true)); }); }); });
  L.forEach(function (e) {
    e.path = mk(e.poly, false); var lo = 1e9, hi = -1e9, la = 1e9, ha = -1e9, big = null, ba = -1;
    e.poly.forEach(function (r) { var a = 0; r.forEach(function (q, i) { lo = Math.min(lo, q[0]); hi = Math.max(hi, q[0]); la = Math.min(la, q[1]); ha = Math.max(ha, q[1]); var n = r[(i + 1) % r.length]; a += q[0] * n[1] - n[0] * q[1]; }); a = Math.abs(a) / 2; if (a > ba) { ba = a; big = r; } });
    e.bb = [lo, la, hi, ha]; var bl = 1e9, bh = -1e9, bm = 1e9, bx = -1e9; big.forEach(function (q) { bl = Math.min(bl, q[0]); bh = Math.max(bh, q[0]); bm = Math.min(bm, q[1]); bx = Math.max(bx, q[1]); }); e.lab = [(bl + bh) / 2, (bm + bx) / 2];
    e.mid = Array.isArray(e.area) ? (e.area[0] + e.area[1]) / 2 : e.area;
  });
  var fa = function (n) { return n < 1 ? n.toFixed(2) : (Math.round(n * 10) / 10).toFixed(1); };
  var areaTxt = function (a) { return Array.isArray(a) ? fa(a[0]) + '–' + fa(a[1]) : fa(a); };
  var pctTxt = function (a) { var f = function (n) { var p = n / LAND * 100; return p < 1 ? p.toFixed(2) : p.toFixed(1); }; return Array.isArray(a) ? f(a[0]) + '–' + f(a[1]) : f(a); };
  var yr = function (y) { return y < 0 ? Math.abs(y) + ' BCE' : String(y); };

  /* overlap estimate on a 0.5-degree raster, area-weighted by latitude, land only */
  var off = document.createElement('canvas'); off.width = 720; off.height = 360; var octx = off.getContext('2d', { willReadFrequently: true });
  function mask(e) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, 720, 360); octx.setTransform(2, 0, 0, -2, 360, 180); octx.save(); octx.clip(landPath); octx.fillStyle = '#000'; octx.fill(e.path); octx.restore(); return octx.getImageData(0, 0, 720, 360).data; }
  function overlap(a, b) {
    var ma = mask(a), mb = mask(b), A = 0, B = 0, X = 0;
    for (var y = 0; y < 360; y++) { var w = Math.cos((90 - (y + .5) / 2) * Math.PI / 180); for (var x = 0; x < 720; x++) { var i = (y * 720 + x) * 4 + 3, ia = ma[i] > 0, ib = mb[i] > 0; if (ia) A += w; if (ib) B += w; if (ia && ib) X += w; } }
    return { fa: A ? X / A : 0, fb: B ? X / B : 0 };
  }
  function share(f) { if (f <= 0) return 'none'; if (f < .02) return 'under 2%'; var p = Math.max(5, Math.round(f * 100 / 5) * 5); return 'about ' + p + '%'; }

  /* ---------- DOM ---------- */
  var sec = document.createElement('section'); sec.className = 'em'; sec.id = 'empires-explorer'; sec.setAttribute('aria-labelledby', 'em-h');
  var sorted = L.slice().sort(function (a, b) { return b.mid - a.mid; }), maxA = sorted[0].mid;
  sec.innerHTML = '<span class="em-kick">EMPIRES &amp; CONQUERORS · WING 02</span><h2 id="em-h">Empires &amp; Conquerors Territorial Explorer</h2>' +
    '<p class="em-lede">Twenty-one empires at their greatest territorial extent, from the Achaemenid Persians to the empires of the twentieth century. Choose one empire to shade its peak on the world map, or switch to <b>Compare two</b> to see where two empires overlapped. Each dossier records the rulers, dates, area, aims, estimated human cost and rise and fall. The museum records what these states did; it does not endorse conquest. See the <a href="policy.html">content policy</a>.</p>' +
    '<div class="em-bar" role="radiogroup" aria-label="Map mode"><button type="button" role="radio" aria-checked="true" data-mode="one" id="em-m1">One empire</button><button type="button" role="radio" aria-checked="false" data-mode="two" id="em-m2">Compare two (overlap)</button></div>' +
    '<div class="em-pick"><label for="em-a"><span class="em-dot" style="background:' + COL_A + '"></span><span id="em-alab">Empire</span></label><select id="em-a" aria-label="Empire A"></select><span id="em-bwrap" hidden><label for="em-b"><span class="em-dot" style="background:' + COL_B + '"></span>Compare with</label><select id="em-b" aria-label="Empire B"></select><button type="button" id="em-swap" aria-label="Swap A and B">⇄ Swap</button></span></div>' +
    '<div class="em-chips" id="em-chips" role="group" aria-label="Choose an empire (earliest peak first)"></div>' +
    '<div class="em-mapwrap"><canvas id="em-canvas" role="img" aria-label="World map of empire territory. The dossiers below give the same information as text."></canvas><div class="em-tools"><button type="button" id="em-fit">Fit to empire</button><button type="button" id="em-world">World view</button></div></div>' +
    '<p class="em-note" id="em-note" role="status" aria-live="polite"></p><div class="em-legend" id="em-legend"></div>' +
    '<div class="em-over" id="em-over" role="status" aria-live="polite" hidden></div><div class="em-dosrow" id="em-dos"></div>' +
    '<h3 class="em-h3">Peak area compared</h3><p class="em-small">Tap a bar to open that empire. Area is in million km²; percentages are of Earth’s land excluding Antarctica (' + LAND + ' million km²).</p><ol class="em-bars" id="em-bars"></ol>' +
    '<details class="em-src"><summary>Sources, method and limits</summary><p>Areas and peak years follow Wikipedia’s “List of largest empires”, which draws on Taagepera and other estimates; figures for ancient and nomadic empires are rough, and for some (Maurya, Imperial Japan) the source gives a range. Casualty figures are shown as scholarly ranges only where documented; where there is no reliable figure the dossier says “Not yet sourced”. Map outlines are <b>schematic</b> drawings of each empire at its peak, clipped to present-day coastlines; they are not surveyed borders, and “shared territory” percentages are estimates from those outlines only.</p><ul>' + DATA.sources.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(s[0]) + '</a></li>'; }).join('') + '</ul></details>';
  anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  var $ = function (id) { return document.getElementById(id); };
  var selA = $('em-a'), selB = $('em-b'), chips = $('em-chips'), cv = $('em-canvas'), ctx = cv.getContext('2d'), note = $('em-note'), over = $('em-over'), dos = $('em-dos'), bars = $('em-bars'), legend = $('em-legend');
  var opts = L.map(function (e) { return '<option value="' + e.id + '">' + esc(e.name) + ' (peak ' + esc(yr(e.peakY)) + ')</option>'; }).join(''); selA.innerHTML = opts; selB.innerHTML = opts;
  chips.innerHTML = L.map(function (e) { return '<button type="button" data-id="' + e.id + '" aria-pressed="false" style="--c:' + e.color + '"><i></i>' + esc(e.short) + '<small>' + esc(yr(e.peakY)) + '</small></button>'; }).join('');
  bars.innerHTML = sorted.map(function (e) { return '<li><button type="button" data-id="' + e.id + '" aria-pressed="false" style="--c:' + e.color + '"><span class="em-bn">' + esc(e.short) + '</span><span class="em-bt"><span class="em-bf" style="width:' + Math.max(1.5, e.mid / maxA * 100).toFixed(1) + '%"></span></span><span class="em-bv">' + areaTxt(e.area) + '</span></button></li>'; }).join('');

  /* ---------- state and drawing ---------- */
  var mode = 'one', A = 'mongol', B = 'roman', W = 600, H = 340, dpr = 1, view = { cx: 10, cy: 20, s: 1 }, anim = null;
  function size() { var w = cv.parentNode.clientWidth || 600; dpr = Math.min(window.devicePixelRatio || 1, 2); W = w; H = Math.round(Math.max(280, Math.min(560, w * .62))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; }
  function fitTo(es) { var lo = 1e9, la = 1e9, hi = -1e9, ha = -1e9; es.forEach(function (e) { lo = Math.min(lo, e.bb[0]); la = Math.min(la, e.bb[1]); hi = Math.max(hi, e.bb[2]); ha = Math.max(ha, e.bb[3]); }); var dl = Math.max(8, hi - lo), da = Math.max(6, ha - la), s = Math.min(W / (dl * 1.18), H / (da * 1.25)); s = Math.max(W / 360, Math.min(s, W / 14)); return { cx: (lo + hi) / 2, cy: (la + ha) / 2, s: s }; }
  function worldView() { var s = Math.min(W / 360, H / 150); return { cx: 5, cy: 12, s: Math.max(s, 0.1) }; }
  function current() { return mode === 'two' ? [byId[A], byId[B]] : [byId[A]]; }
  function goTo(v) { if (RM) { view = v; draw(); return; } var from = { cx: view.cx, cy: view.cy, s: view.s }, t0 = performance.now(); anim = { id: t0 }; var me = anim; (function step(now) { if (anim !== me) return; var f = Math.min(1, (now - t0) / 450), k = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; view = { cx: from.cx + (v.cx - from.cx) * k, cy: from.cy + (v.cy - from.cy) * k, s: Math.exp(Math.log(from.s) + (Math.log(v.s) - Math.log(from.s)) * k) }; draw(); if (f < 1) requestAnimationFrame(step); })(t0); }
  function tx() { ctx.setTransform(dpr * view.s, 0, 0, -dpr * view.s, dpr * (W / 2 - view.cx * view.s), dpr * (H / 2 + view.cy * view.s)); }
  function px(lon, lat) { return [W / 2 + (lon - view.cx) * view.s, H / 2 - (lat - view.cy) * view.s]; }
  function label(t, lon, lat, col) { var p = px(lon, lat); if (p[0] < -40 || p[0] > W + 40 || p[1] < -20 || p[1] > H + 20) return; ctx.font = '700 ' + (W < 480 ? 11 : 13) + 'px system-ui,Segoe UI,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,10,28,.9)'; ctx.strokeText(t, p[0], p[1]); ctx.fillStyle = col; ctx.fillText(t, p[0], p[1]); }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1630'); g.addColorStop(1, '#0d2342'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    tx(); var u = 1 / view.s;
    ctx.strokeStyle = 'rgba(140,190,255,.13)'; ctx.lineWidth = u; ctx.beginPath(); for (var lo = -180; lo <= 180; lo += 30) { ctx.moveTo(lo, -90); ctx.lineTo(lo, 90); } for (var la = -60; la <= 80; la += 30) { ctx.moveTo(-180, la); ctx.lineTo(180, la); } ctx.stroke();
    ctx.fillStyle = '#1e3252'; ctx.fill(landPath); ctx.strokeStyle = '#3b5a8c'; ctx.lineWidth = .8 * u; ctx.stroke(landPath);
    var es = current(), a = es[0], b = es[1];
    function shade(e, col, alpha) { ctx.save(); ctx.clip(landPath); ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.fill(e.path); ctx.restore(); }
    function edge(e, col) { ctx.save(); ctx.setLineDash([5 * u, 3.5 * u]); ctx.lineWidth = 1.6 * u; ctx.strokeStyle = col; ctx.globalAlpha = .75; ctx.stroke(e.path); ctx.restore(); }
    if (mode === 'one') { shade(a, a.color, .72); edge(a, '#ffffff'); }
    else { shade(a, COL_A, .58); shade(b, COL_B, .58); ctx.save(); ctx.clip(landPath); ctx.clip(a.path); ctx.globalAlpha = .92; ctx.fillStyle = COL_X; ctx.fill(b.path); ctx.restore(); edge(a, COL_A); edge(b, COL_B); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    label(a.short, a.lab[0], a.lab[1], mode === 'one' ? '#fff' : COL_A); if (b) label(b.short, b.lab[0], b.lab[1], COL_B);
  }
  function saySel() { var es = current(); cv.setAttribute('aria-label', mode === 'two' ? 'World map comparing the peak extent of the ' + es[0].name + ' (' + yr(es[0].peakY) + ') with the ' + es[1].name + ' (' + yr(es[1].peakY) + '). Shared territory is shaded pink. The dossiers below give the same information as text.' : 'World map with the peak extent of the ' + es[0].name + ' (' + yr(es[0].peakY) + ') shaded. The dossier below gives the same information as text.'); }

  /* ---------- panels ---------- */
  function dossier(e, tag) {
    var li = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    return '<article class="em-d" style="--c:' + (tag || e.color) + '" id="em-dos-' + e.id + '" aria-label="Dossier: ' + esc(e.name) + '"><h3>' + esc(e.name) + '</h3><p class="em-span">' + esc(e.span) + '</p><dl>' +
      '<dt>Rulers</dt><dd>' + li(e.rulers) + '</dd><dt>Time span</dt><dd>' + esc(e.span) + '</dd><dt>Peak year</dt><dd>' + esc(e.peak) + '</dd>' +
      '<dt>Peak area</dt><dd><b>' + areaTxt(e.area) + ' million km²</b> · about ' + pctTxt(e.area) + '% of Earth’s land (excluding Antarctica)</dd>' +
      '<dt>Strategic goal</dt><dd>' + esc(e.goal) + '</dd><dt>Estimated casualties / death toll</dt><dd>' + esc(e.deaths) + '</dd>' +
      '<dt>Modern countries spanned</dt><dd>' + esc(e.countries.join(', ')) + '. <small>Wholly or partly within the peak extent; approximate.</small></dd>' +
      '<dt>Rise</dt><dd>' + esc(e.rise) + '</dd><dt>Fall</dt><dd>' + esc(e.fall) + '</dd></dl></article>';
  }
  function render() {
    var es = current(), a = es[0], b = es[1];
    selA.value = A; selB.value = B; $('em-bwrap').hidden = mode !== 'two'; $('em-alab').textContent = mode === 'two' ? 'Empire A' : 'Empire';
    [].forEach.call($('em-m1').parentNode.children, function (x) { x.setAttribute('aria-checked', String(x.dataset.mode === mode)); });
    [].forEach.call(chips.children, function (x) { x.setAttribute('aria-pressed', String(x.dataset.id === A || (mode === 'two' && x.dataset.id === B))); x.classList.toggle('b', mode === 'two' && x.dataset.id === B); });
    [].forEach.call(bars.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', String(x.dataset.id === A || (mode === 'two' && x.dataset.id === B))); });
    dos.className = 'em-dosrow' + (mode === 'two' ? ' two' : ''); dos.innerHTML = mode === 'two' ? dossier(a, COL_A) + dossier(b, COL_B) : dossier(a);
    legend.innerHTML = mode === 'two' ? '<span><i style="background:' + COL_A + '"></i>' + esc(a.name) + '</span><span><i style="background:' + COL_B + '"></i>' + esc(b.name) + '</span><span><i style="background:' + COL_X + '"></i>Shared territory (schematic)</span>' : '<span><i style="background:' + a.color + '"></i>' + esc(a.name) + ' at its peak (' + esc(a.peak) + ')</span>';
    note.textContent = (mode === 'two' ? 'Tap the map to set Empire B. ' : 'Tap the map to choose the empire under your finger. ') + 'Outlines are schematic, not surveyed borders.';
    if (mode === 'two') {
      var o = a.id === b.id ? { fa: 1, fb: 1 } : overlap(a, b), sh = a.countries.filter(function (c) { return b.countries.indexOf(c) >= 0; });
      var gap = Math.min(a.s1, b.s1) - Math.max(a.s0, b.s0), when = gap > 0 ? 'The two states existed side by side for about ' + gap + ' years.' : gap === 0 ? 'The earlier state ended the year the later one began.' : 'They did not exist at the same time: ' + Math.abs(gap) + ' years separate the end of the earlier from the start of the later.';
      var txt = a.id === b.id ? 'Pick two different empires to compare.' : 'On these outlines, <b>' + share(o.fa) + '</b> of the ' + esc(a.short) + ' extent lies inside the ' + esc(b.short) + ' extent, and <b>' + share(o.fb) + '</b> of the ' + esc(b.short) + ' extent lies inside the ' + esc(a.short) + ' extent. Peak areas: ' + areaTxt(a.area) + ' and ' + areaTxt(b.area) + ' million km² (' + (a.mid >= b.mid ? esc(a.short) + ' about ' + (a.mid / b.mid).toFixed(1) + ' times as large' : esc(b.short) + ' about ' + (b.mid / a.mid).toFixed(1) + ' times as large') + '). ' + esc(when) + (sh.length ? ' Modern countries in both lists: ' + esc(sh.join(', ')) + '.' : ' No modern country appears in both lists.') + ' <small>Estimates from schematic outlines only.</small>';
      over.innerHTML = '<h3>Two-Empire Overlap</h3><p>' + txt + '</p>'; over.hidden = false;
    } else over.hidden = true;
    saySel(); draw();
  }
  function setMode(m) { mode = m; render(); goTo(fitTo(current())); }
  function pick(id, which) { if (which === 'B') B = id; else A = id; render(); goTo(fitTo(current())); }

  /* ---------- events ---------- */
  sec.querySelector('.em-bar').addEventListener('click', function (ev) { var b = ev.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
  selA.addEventListener('change', function () { pick(selA.value, 'A'); }); selB.addEventListener('change', function () { pick(selB.value, 'B'); });
  $('em-swap').addEventListener('click', function () { var t = A; A = B; B = t; render(); goTo(fitTo(current())); });
  chips.addEventListener('click', function (ev) { var b = ev.target.closest('[data-id]'); if (b) pick(b.dataset.id, mode === 'two' && ev.shiftKey ? 'B' : 'A'); });
  bars.addEventListener('click', function (ev) { var b = ev.target.closest('[data-id]'); if (b) { pick(b.dataset.id, 'A'); sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); } });
  $('em-fit').addEventListener('click', function () { goTo(fitTo(current())); }); $('em-world').addEventListener('click', function () { goTo(worldView()); });
  cv.addEventListener('click', function (ev) { var r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W * dpr, y = (ev.clientY - r.top) / r.height * H * dpr; tx(); var hit = null; L.forEach(function (e) { if (ctx.isPointInPath(landPath, x, y) && ctx.isPointInPath(e.path, x, y) && (!hit || e.mid < hit.mid)) hit = e; }); draw(); if (!hit) return; if (mode === 'two') { B = hit.id; render(); } else { A = hit.id; render(); } });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { size(); view = fitTo(current()); draw(); }, 120); });
  size(); render(); view = fitTo(current()); draw();
  var m = /^#empire-(\w+)$/.exec(location.hash); if (m && byId[m[1]]) { A = m[1]; render(); view = fitTo(current()); draw(); setTimeout(function () { var t = document.querySelector('[data-rt="empires"]'); if (t) t.click(); sec.scrollIntoView(); }, 450); }
  var mc = /^#empires-compare-(\w+)-(\w+)$/.exec(location.hash); if (mc && byId[mc[1]] && byId[mc[2]]) setTimeout(function () { A = mc[1]; B = mc[2]; setMode('two'); var t = document.querySelector('[data-rt="empires"]'); if (t) t.click(); sec.scrollIntoView(); }, 500);
  if (location.hash === '#empires-explorer') setTimeout(function () { var t = document.querySelector('[data-rt="empires"]'); if (t) t.click(); sec.scrollIntoView(); }, 450);
  window.LLL_EMPIRES_UI = { select: function (id) { pick(id, 'A'); }, compare: function (a, b) { A = a; B = b; setMode('two'); }, mode: function () { return mode; }, count: L.length, state: function () { return { mode: mode, a: A, b: B }; } };
})();
