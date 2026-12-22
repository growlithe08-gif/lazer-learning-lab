/* T8cm: Fossil dig-site. Stratified rock layers (oldest at the bottom), a survey grid of trenches, a field-journal tag on every specimen and a
   click / Enter / E-key specimen modal. Every specimen comes from FOSSILS in data.js; each is placed in the layer named by the first period in its
   `period` text. Layer dates are rounded ICS ages. Anything not on file reads "Not in the fossil file". */
(function () {
  'use strict';
  var root = document.getElementById('fossil-dig');
  if (!root || typeof FOSSILS === 'undefined') return;
  var NYS = '<a href="policy.html#editorial-standard">Not in the fossil file</a>';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LAYERS = [
    { n: 'Quaternary', d: '2.6 million years ago to today', rx: /Pleistocene|Holocene/, c: ['#8a6a43', '#7a5c39'] },
    { n: 'Neogene', d: '23 to 2.6 million years ago', rx: /Pliocene|Miocene/, c: ['#876b42', '#86683f'] },
    { n: 'Paleogene', d: '66 to 23 million years ago', rx: /Paleocene|Eocene|Oligocene/, c: ['#896c49', '#8a6b46'] },
    { n: 'Cretaceous', d: '145 to 66 million years ago', rx: /Cretaceous/, c: ['#85704f', '#826d48'] },
    { n: 'Jurassic', d: '201 to 145 million years ago', rx: /Jurassic/, c: ['#886c55', '#8a6d53'] },
    { n: 'Triassic', d: '252 to 201 million years ago', rx: /Triassic/, c: ['#9a684f', '#8c5d46'] },
    { n: 'Permian', d: '299 to 252 million years ago', rx: /Permian/, c: ['#9a5f4b', '#834e3d'] },
    { n: 'Carboniferous', d: '359 to 299 million years ago', rx: /Carboniferous|Pennsylvanian/, c: ['#5f5f58', '#4e4e48'] },
    { n: 'Devonian', d: '419 to 359 million years ago', rx: /Devonian/, c: ['#6f5a52', '#5c4a43'] },
    { n: 'Silurian and Ordovician', d: '485 to 419 million years ago', rx: /Silurian|Ordovician/, c: ['#58606a', '#48505a'] },
    { n: 'Cambrian and Ediacaran', d: '635 to 485 million years ago', rx: /Cambrian|Ediacaran/, c: ['#4a4f63', '#3d4254'] }
  ];
  function layerOf(p) { var best = -1, pos = 1e9; LAYERS.forEach(function (L, i) { var m = L.rx.exec(p || ''); if (m && m.index < pos) { pos = m.index; best = i; } }); return best; }
  var sorted = FOSSILS.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
  var spec = sorted.map(function (f, i) { return { f: f, tag: 'FS-' + String(i + 1).padStart(3, '0'), L: layerOf(f.period) }; });
  var unplaced = spec.filter(function (s) { return s.L < 0; });
  var GL = { shell: /Invertebrate|Burgess|arthropod|Ediacaran|Trace/i, leaf: /Plant/i, fish: /Fish|Chordate/i, skull: /Human|Mammal|Synapsid/i };
  function glyph(g) {
    var k = 'bone'; for (var x in GL) if (GL[x].test(g)) { k = x; break; }
    var P = { bone: 'M6 20a3 3 0 1 1 3-3l12-12a3 3 0 1 1 4 4l-12 12a3 3 0 1 1-4 4z', shell: 'M4 22c0-9 6-16 12-16s12 7 12 16zM16 6v16M10 9l3 13M22 9l-3 13', fish: 'M3 16c5-8 13-8 18 0-5 8-13 8-18 0zM21 16l8-6v12z', leaf: 'M5 26C5 12 14 5 27 5c0 13-7 22-20 22M5 26l14-14', skull: 'M8 20v-4c0-6 4-10 8-10s8 4 8 10v4l-3 2v4h-3v-3h-4v3h-3v-4zM12 16h3v3h-3zM18 16h3v3h-3z' };
    return '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="' + P[k] + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  var FS = window.LLL_FOSSIL_SPRITE;
  /* T23: every find shows its Blender clay cast (qa/blender/t21/creatures.py, frame 0 = the three-quarter view); the drawn tile stays as the fallback */
  function art(f, px) {
    var B = window.LLL_BLENDER, k = f.id || f.name, m = B && B.fossil && B.fossil[k];
    if (m) return '<span class="fd-bl" role="img" aria-label="' + esc(f.name) + ': Blender clay cast" style="width:' + px + 'px;aspect-ratio:' + m[0] + '/' + m[1] + ';background-image:url(assets/t21/creature/fossil/' + String(k).replace(/[^a-z0-9-]/gi, '_') + '.webp);background-size:' + (m[2] * 100) + '% 100%"></span>';
    return FS ? FS.svg(f, px) : glyph(f.group || '');
  }
  var cols = 'ABCDEFGH';
  root.innerHTML = '<div class="fd-head"><span class="eyebrow">Field Notebook · Active excavation</span><h2>The dig-site</h2><p>You are looking at a cut through the ground, oldest rock at the bottom. Pick up the paleontologist\'s brush: drag across the soil to sweep it away and reveal the fossils buried there, then click a find to add it to your collection and read its field-journal record. Every find can also be opened without brushing, and the full list below stays open to everyone. Each fossil sits in the layer named by the first period in its record, and every find carries a trench reference (a column letter from the survey grid plus its layer number). Layer dates are rounded International Commission on Stratigraphy ages.</p><div class="fd-tools"><button type="button" class="btn fd-all">Uncover every layer</button><button type="button" class="btn fd-reset">Re-cover the site</button><span class="fd-count" aria-live="polite"></span></div></div><div class="fd-site" role="group" aria-label="Excavation cross-section"></div>' + (unplaced.length ? '<p class="fd-note">' + unplaced.length + ' fossil' + (unplaced.length > 1 ? 's' : '') + ' have a period that does not name a standard layer and are listed below the dig instead.</p>' : '');
  var site = root.querySelector('.fd-site'), cnt = root.querySelector('.fd-count');
  var html = '<div class="fd-sky"><span>Surface · field camp</span></div>';
  /* T25: each stratum is a survey grid (8 trenches across, several rows deep); finds are scattered into random cells on every visit and every tile can be dug */
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var r = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[r]; a[r] = t; } return a; }
  LAYERS.forEach(function (L, i) {
    var here = spec.filter(function (s) { return s.L === i; }), R = Math.max(2, Math.ceil(here.length * 1.7 / 8)), cells = [];
    for (var c = 0; c < 8 * R; c++) cells.push(c);
    shuffle(cells);
    html += '<section class="fd-layer fd-covered" data-l="' + i + '" style="--c1:' + L.c[0] + ';--c2:' + L.c[1] + ';--rows:' + R + '" aria-label="' + esc(L.n) + ' layer, ' + here.length + ' specimens"><header><b>Layer ' + (i + 1) + '</b> ' + esc(L.n) + ' <small>' + esc(L.d) + ' · ' + here.length + ' finds</small></header><div class="fd-row fd-grid">' +
      here.map(function (s, k) { var cell = cells[k], col = cell % 8, row = Math.floor(cell / 8), ref = cols[col] + (i + 1) + '-' + (row + 1), jx = Math.round(Math.random() * 30 - 15), jy = Math.round(Math.random() * 24 - 12), rot = Math.round(Math.random() * 40 - 20); s.ref = ref; return '<button type="button" class="fd-spec" data-t="' + s.tag + '" style="grid-column:' + (col + 1) + ';grid-row:' + (row + 1) + ';--jx:' + jx + '%;--jy:' + jy + '%;--rot:' + rot + 'deg" aria-label="' + esc(s.f.name + ', tag ' + s.tag + ', trench ' + ref) + '"><span class="fd-ico">' + art(s.f, 84) + '</span><span class="fd-tag"><i>' + s.tag + '</i> ' + esc(s.f.name.length > 22 ? s.f.name.slice(0, 21) + '…' : s.f.name) + '<u>' + ref + '</u></span></button>'; }).join('') +
      '</div><canvas class="fd-dirt" aria-hidden="true"></canvas><button type="button" class="fd-soil" aria-label="Uncover the whole ' + esc(L.n) + ' layer (keyboard alternative to brushing)">🖌 Uncover layer</button></section>';
  });
  site.innerHTML = html;
  var grid = ''; for (var g = 0; g < 8; g++) grid += '<i>' + cols[g] + '</i>'; site.insertAdjacentHTML('afterbegin', '<div class="fd-cols" aria-hidden="true">' + grid + '</div>');
  /* T8cv: paleontologist's brush, specimen collection */
  var KEY = 'lll-fossil-collection', coll = {}, revealed = {};
  try { (JSON.parse(localStorage.getItem(KEY) || '[]') || []).forEach(function (t) { coll[t] = 1; }); } catch (e) { }
  function saveColl() { try { localStorage.setItem(KEY, JSON.stringify(Object.keys(coll))); } catch (e) { } }
  var total = spec.length - unplaced.length;
  site.insertAdjacentHTML('beforebegin', '<div class="fd-coll" aria-label="Your fossil collection"><div class="fd-coll-head"><b>🧰 Your collection: <span class="fd-coll-n">0</span> of ' + total + '</b><button type="button" class="btn fd-coll-clear">Empty the tray</button></div><div class="fd-coll-list" role="list"></div><p class="fd-toast" role="status" aria-live="polite"></p></div>');
  var collN = root.querySelector('.fd-coll-n'), collList = root.querySelector('.fd-coll-list'), toast = root.querySelector('.fd-toast');
  function renderColl() {
    var have = spec.filter(function (x) { return coll[x.tag]; }); collN.textContent = have.length;
    collList.innerHTML = have.length ? have.map(function (x) { return '<button type="button" role="listitem" class="fd-chip" data-t="' + x.tag + '"><span class="fd-ico">' + art(x.f, 44) + '</span>' + esc(x.f.name) + '</button>'; }).join('') : '<span class="fd-coll-empty">Nothing collected yet. Brush the soil, then click a fossil.</span>';
    tally();
  }
  function say(t) { toast.textContent = t; }
  var layers = [].slice.call(site.querySelectorAll('.fd-layer')).map(function (el) { var cv = el.querySelector('.fd-dirt'); return { el: el, cv: cv, ctx: cv.getContext('2d', { willReadFrequently: true }), pts: [], clear: false, down: false, last: null, moved: 0 }; });
  function paint(Ly) {
    var r = Ly.el.getBoundingClientRect(), w = Math.max(40, Math.round(r.width)), h = Math.max(40, Math.round(r.height)), c = Ly.ctx;
    if (Ly.cv.width !== w || Ly.cv.height !== h) { Ly.cv.width = w; Ly.cv.height = h; }
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); if (Ly.clear) return;
    /* T14 terrain strata: each layer its own soil tone by depth (younger sandy and warm, older grey and dark), banded bedding,
       a lit top edge, a cool toe and a warm key light from the left (DESIGN.md studio lighting) */
    var li = +Ly.el.dataset.l || 0, SOIL = ['#6b4a2b', '#6a4630', '#5e3f2a', '#57402c', '#5b3a2c', '#4f3a2e', '#553328', '#3f3a34', '#4a3a2c', '#3d3633', '#353036'], base = SOIL[li % SOIL.length];
    c.fillStyle = base; c.fillRect(0, 0, w, h); var sd = 11 + li * 7, n = Math.round(w * h / 160);
    for (var k = 0; k < n; k++) { sd = (sd * 16807) % 2147483647; var x = sd % w; sd = (sd * 16807) % 2147483647; var y = sd % h; c.fillStyle = k % 3 ? 'rgba(255,230,190,.07)' : (k % 5 ? 'rgba(0,0,0,.18)' : 'rgba(255,214,150,.12)'); c.fillRect(x, y, 3, 3); }
    for (var bnd = 0, by = 22; by < h; by += 18 + (bnd * 13 + li * 5) % 22, bnd++) { c.fillStyle = bnd % 2 ? 'rgba(0,0,0,.08)' : 'rgba(255,226,170,.05)'; c.beginPath(); c.moveTo(0, by); for (var bx = 0; bx <= w; bx += 40) c.lineTo(bx, by + Math.sin(bx * .011 + bnd + li) * 3); c.lineTo(w, by + 6 + bnd % 3 * 2); c.lineTo(0, by + 6 + bnd % 3 * 2); c.closePath(); c.fill(); }
    var kg = c.createLinearGradient(0, 0, w, 0); kg.addColorStop(0, 'rgba(255,227,176,.1)'); kg.addColorStop(.5, 'rgba(255,227,176,0)'); kg.addColorStop(1, 'rgba(58,90,154,.1)'); c.fillStyle = kg; c.fillRect(0, 0, w, h);
    var tg = c.createLinearGradient(0, 0, 0, 10); tg.addColorStop(0, 'rgba(240,210,154,.45)'); tg.addColorStop(1, 'rgba(240,210,154,0)'); c.fillStyle = tg; c.fillRect(0, 0, w, 10);
    var bg = c.createLinearGradient(0, h - 26, 0, h); bg.addColorStop(0, 'rgba(10,14,30,0)'); bg.addColorStop(1, 'rgba(10,14,30,.35)'); c.fillStyle = bg; c.fillRect(0, h - 26, w, 26);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; Ly.pts.forEach(function (p) { c.beginPath(); c.arc(p[0] * w, p[1] * h, p[2], 0, 7); c.fill(); });
  }
  function dab(Ly, x, y, rad) { Ly.pts.push([x / Ly.cv.width, y / Ly.cv.height, rad]); var c = Ly.ctx; c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y, rad, 0, 7); c.fill(); }
  function reveal(b) { if (b.classList.contains('fd-found')) return; b.classList.add('fd-found'); revealed[b.dataset.t] = 1; tally(); }
  function check(Ly) {
    var cr = Ly.cv.getBoundingClientRect(); if (!cr.width) return; var sx = Ly.cv.width / cr.width, sy = Ly.cv.height / cr.height;
    [].forEach.call(Ly.el.querySelectorAll('.fd-spec'), function (b) {
      if (b.classList.contains('fd-found')) return; var br = b.getBoundingClientRect(), d;
      try { d = Ly.ctx.getImageData(Math.max(0, Math.round((br.left - cr.left) * sx)), Math.max(0, Math.round((br.top - cr.top) * sy)), Math.max(1, Math.round(br.width * sx)), Math.max(1, Math.round(br.height * sy))).data; } catch (e) { return; }
      var clr = 0, n = 0; for (var i = 3; i < d.length; i += 16) { n++; if (d[i] < 40) clr++; }
      if (n && clr / n >= .45) reveal(b);
    });
  }
  function clearLayer(Ly, focus) { Ly.clear = true; paint(Ly); Ly.el.classList.remove('fd-covered'); [].forEach.call(Ly.el.querySelectorAll('.fd-spec'), reveal); if (focus) { var f = Ly.el.querySelector('.fd-spec'); if (f) f.focus({ preventScroll: true }); } tally(); }
  function recover(Ly) { Ly.clear = false; Ly.pts = []; Ly.el.classList.add('fd-covered'); [].forEach.call(Ly.el.querySelectorAll('.fd-spec'), function (b) { b.classList.remove('fd-found'); }); paint(Ly); }
  function onSpec(tag) {
    var s = spec.filter(function (x) { return x.tag === tag; })[0]; if (!s) return;
    if (revealed[tag] && !coll[tag]) { coll[tag] = 1; saveColl(); renderColl(); say(s.f.name + ' added to your collection.'); }
    open(tag);
  }
  layers.forEach(function (Ly) {
    var cv = Ly.cv, rad = function () { return Math.max(14, Math.min(26, cv.getBoundingClientRect().width / 22)); }, pos = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', function (e) { if (Ly.clear) return; Ly.down = true; Ly.moved = 0; var p = pos(e); Ly.last = p; Ly.start = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } dab(Ly, p[0], p[1], rad()); });
    cv.addEventListener('pointermove', function (e) { if (!Ly.down) return; var p = pos(e), l = Ly.last, d = Math.hypot(p[0] - l[0], p[1] - l[1]), st = Math.max(4, rad() / 2); Ly.moved = Math.max(Ly.moved, Math.hypot(e.clientX - Ly.start[0], e.clientY - Ly.start[1])); for (var t = st; t < d; t += st) dab(Ly, l[0] + (p[0] - l[0]) * t / d, l[1] + (p[1] - l[1]) * t / d, rad()); dab(Ly, p[0], p[1], rad()); Ly.last = p; });
    function up(e) {
      if (!Ly.down) return; Ly.down = false; check(Ly);
      if (e.type === 'pointerup' && Ly.moved < 6) { var hit = [].filter.call(Ly.el.querySelectorAll('.fd-spec'), function (b) { var r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })[0]; if (hit) { var hr = hit.getBoundingClientRect(), cr2 = cv.getBoundingClientRect(), kx = cv.width / cr2.width, ky = cv.height / cr2.height, cx = (hr.left + hr.width / 2 - cr2.left) * kx, cy = (hr.top + hr.height / 2 - cr2.top) * ky, rr = Math.max(hr.width, hr.height) * .75 * kx; dab(Ly, cx, cy, rr); dab(Ly, cx - hr.width * .3 * kx, cy, rr * .8); dab(Ly, cx + hr.width * .3 * kx, cy, rr * .8); reveal(hit); onSpec(hit.dataset.t); } else { var g = Ly.el.querySelector('.fd-grid').getBoundingClientRect(), cr3 = cv.getBoundingClientRect(), R3 = +getComputedStyle(Ly.el).getPropertyValue('--rows') || 2, tw = g.width / 8, th = g.height / R3, tc = Math.floor((e.clientX - g.left) / tw), tr = Math.floor((e.clientY - g.top) / th); if (tc >= 0 && tc < 8 && tr >= 0 && tr < R3) { var k3 = cv.width / cr3.width, x0 = g.left - cr3.left + tw * tc, y0 = g.top - cr3.top + th * tr; for (var a3 = .2; a3 < 1; a3 += .3) for (var b3 = .2; b3 < 1; b3 += .3) dab(Ly, (x0 + tw * a3) * k3, (y0 + th * b3) * k3, Math.max(tw, th) * .3 * k3); check(Ly); } } }
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  });
  function paintAll() { layers.forEach(paint); }
  paintAll(); window.addEventListener('resize', paintAll); if (window.ResizeObserver) new ResizeObserver(paintAll).observe(site); if (document.fonts && document.fonts.ready) document.fonts.ready.then(paintAll);
  function tally() { var u = site.querySelectorAll('.fd-spec.fd-found').length, c = spec.filter(function (x) { return coll[x.tag]; }).length; cnt.textContent = u + ' of ' + total + ' specimens uncovered · ' + c + ' collected'; }
  site.addEventListener('click', function (e) {
    var soil = e.target.closest('.fd-soil'); if (soil) { clearLayer(layers[+soil.closest('.fd-layer').dataset.l], true); return; }
    var b = e.target.closest('.fd-spec'); if (b) onSpec(b.dataset.t);
  });
  collList.addEventListener('click', function (e) { var b = e.target.closest('.fd-chip'); if (b) open(b.dataset.t); });
  root.querySelector('.fd-coll-clear').addEventListener('click', function () { coll = {}; saveColl(); renderColl(); say('Collection tray emptied.'); });
  root.querySelector('.fd-all').addEventListener('click', function () { layers.forEach(function (Ly) { clearLayer(Ly, false); }); });
  root.querySelector('.fd-reset').addEventListener('click', function () { revealed = {}; layers.forEach(recover); tally(); });
  /* modal */
  var M = document.createElement('div'); M.className = 'fd-modal'; M.hidden = true; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.setAttribute('aria-labelledby', 'fd-title');
  M.innerHTML = '<div class="fd-panel"><button type="button" class="fd-x" aria-label="Close specimen record">×</button><div class="fd-card"></div><div class="fd-nav"><button type="button" class="btn" data-d="-1">← Previous find</button><span>E or Esc closes · ← → browse the layer</span><button type="button" class="btn" data-d="1">Next find →</button></div></div>';
  document.body.appendChild(M);
  var card = M.querySelector('.fd-card'), cur = null, lastFocus = null;
  function open(tag) {
    var s = spec.filter(function (x) { return x.tag === tag; })[0]; if (!s) return; cur = s; var f = s.f, L = LAYERS[s.L], k = spec.filter(function (x) { return x.L === s.L; }).indexOf(s), ref = s.ref || (cols[k % 8] + (s.L + 1));
    var row = function (a, b) { return '<div><dt>' + a + '</dt><dd>' + (b ? esc(b) : NYS) + '</dd></div>'; };
    var PRF = (window.LLL_ZOO_PROFILE && window.LLL_ZOO_PROFILE.fossilDiet) || {}, dietTxt = PRF[f.id];
    card.innerHTML = '<div class="fd-split"><div class="fd-left"><div class="fd-stage"><span class="fd-ph" aria-hidden="true"><svg viewBox="0 0 64 64" focusable="false"><rect x="6" y="14" width="52" height="38" rx="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="33" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M22 14l4-6h12l4 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></span><img class="fd-photo" alt="" hidden><div class="fd-art fd-corner">' + art(f, 120) + '</div></div></div><div class="fd-right"><div class="fd-tagcard"><b>FIELD JOURNAL · ' + s.tag + '</b><span>Trench ' + ref + ' · Layer ' + (s.L + 1) + ' · ' + esc(L.n) + '</span></div><h3 id="fd-title">' + esc(f.name) + '</h3><p class="fd-sub">' + esc(f.group) + ' · ' + esc(f.period || '') + (f.mya ? ' · ' + esc(f.mya) : '') + '</p><dl class="fd-facts fd-facts2">' + row('Scientific name', f.name) + row('Scientific class', f.group) + row('Conservation status', 'Extinct (known from fossils)') + row('Geological period', (f.period || '') + (f.mya ? ' · ' + f.mya : '')) + '<div class="fd-wide"><dt>Diet (broad group, inferred)</dt><dd>' + (dietTxt && dietTxt !== 'Not in the fossil file' ? esc(dietTxt) : NYS) + '</dd></div>' + row('Found at', f.site) + row('Discovered by', f.discoveredBy) + row('Year found', f.year) + row('Named by', f.namedBy) + '<div class="fd-wide"><dt>Fact</dt><dd>' + (f.fact ? esc(f.fact) : NYS) + '</dd></div></dl><p class="fd-story">' + esc(f.story || f.fact || '') + '</p><p class="fd-links"><a href="#fossil-' + esc(f.id) + '" class="fd-jump">Jump to this fossil\'s card ↓</a></p></div></div>';
    (function () { var st = card.querySelector('.fd-stage'), im = st.querySelector('.fd-photo'); im.onload = function () { im.hidden = false; st.classList.add('has-photo'); }; im.onerror = function () { im.hidden = true; st.classList.remove('has-photo'); }; im.alt = f.name + ' (fossil photograph)'; im.src = f.photo || ('fossil-' + f.id + '.jpg'); })();
    mount3d(f);
    card.insertAdjacentHTML('beforeend', '<p class="fd-status">' + (coll[s.tag] ? '✅ In your collection.' : revealed[s.tag] ? 'Excavated. Click it again to add it to your collection.' : 'Not yet excavated: brush the soil above this find in Layer ' + (s.L + 1) + ' (or press Uncover layer) to add it to your collection.') + '</p>');
    if (M.hidden) { lastFocus = document.activeElement; M.hidden = false; document.documentElement.classList.add('fd-open'); M.querySelector('.fd-x').focus(); }
  }
  /* T15a: a turnable stylised 3D cast of the find on a plinth (WebGL only; the drawn sprite stays otherwise) */
  var v3 = null, v3t = 0;
  function mount3d(f) {
    if (v3) { v3.destroy(); v3 = null; } clearTimeout(v3t);
    if (!window.LLL_C3D || !LLL_C3D.available() || !FS || !FS.kind) return;
    var st = card.querySelector('.fd-stage'); if (!st) return;
    var box = document.createElement('div'); box.className = 'fd-3d'; box.innerHTML = '<button type="button" class="fd-3dbig" aria-pressed="false">Enlarge cast</button>'; st.appendChild(box);
    box.firstChild.addEventListener('click', function () { var on = st.classList.toggle('c3d-full'); this.setAttribute('aria-pressed', on ? 'true' : 'false'); this.textContent = on ? 'Show photo' : 'Enlarge cast'; });
    var r = [f.id || f.name, f.name, '', 0, 'dino']; r.fossil = FS.kind(f);
    v3t = setTimeout(function () { if (M.hidden || !box.isConnected) return; v3 = LLL_C3D.viewer(box, { r: r, pal: { base: '#e3d2ae', dark: '#7c6648', light: '#f2e6cc' }, label: f.name + ' (stylised 3D cast, not a measured reconstruction)', onready: function () { st.classList.add('c3d-on'); } }); }, 240);
  }
  function close() { if (M.hidden) return; if (v3) { v3.destroy(); v3 = null; } clearTimeout(v3t); M.hidden = true; document.documentElement.classList.remove('fd-open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function step(d) { var mates = spec.filter(function (x) { return x.L === cur.L; }), p = mates.indexOf(cur); open(mates[(p + d + mates.length) % mates.length].tag); }
  M.addEventListener('click', function (e) { if (e.target === M || e.target.closest('.fd-x')) close(); var n = e.target.closest('[data-d]'); if (n) step(+n.dataset.d); var j = e.target.closest('.fd-jump'); if (j) close(); });
  var hov = null; site.addEventListener('pointerover', function (e) { var b = e.target.closest('.fd-spec'); hov = b ? b.dataset.t : null; }); site.addEventListener('pointerleave', function () { hov = null; });
  var typing = function (t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  document.addEventListener('keydown', function (e) {
    if (typing(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!M.hidden) { if (e.key === 'Escape' || e.key === 'e' || e.key === 'E') { e.preventDefault(); close(); } else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); return; }
    if (e.key === 'e' || e.key === 'E') { var a = document.activeElement, b = a && a.closest && a.closest('.fd-spec'), t = b ? b.dataset.t : hov; if (t) { e.preventDefault(); open(t); } }
  });
  window.LLL_FOSSIL_DIG = { open: open, close: close, state: function () { return { modal: !M.hidden, tag: cur && cur.tag, total: spec.length, placed: spec.length - unplaced.length }; } };
  renderColl();
})();
