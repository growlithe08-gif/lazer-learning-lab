/* Study Room: the walkable reading room plus the progress shelf fed by every Explorer Game Mode activity. Stations: study-stations.js. Scene: room3d-study.js. */
(function () {
  'use strict';
  var X = window.LLLX, esc = X.esc, $ = function (i) { return document.getElementById(i); };
  var MILES = [[1, 'First stamp', '🎫'], [5, 'Five countries', '🧭'], [10, 'Ten countries', '🗺️'], [25, 'Twenty-five countries', '🌍'], [50, 'Fifty countries', '🏅'], [100, 'One hundred countries', '🏆'], [195, 'Every country', '👑']];
  function stampCount() { try { var s = JSON.parse(localStorage.getItem(typeof PASSPORT_KEY !== 'undefined' ? PASSPORT_KEY : 'lll_passport_stamps') || '[]'); return Array.isArray(s) ? s.length : 0; } catch (e) { return 0; } }
  function slot(t, empty) { return empty ? '<div class="lllx-slot empty" aria-label="Empty spot"><span class="ico">·</span><small>Empty</small></div>' : '<button type="button" class="lllx-slot" data-id="' + esc(t.id) + '" aria-label="' + esc(t.title) + '"><span class="ico">' + esc(t.icon || '🎁') + '</span><b>' + esc(t.title) + '</b><small>' + esc(t.sub || '') + '</small></button>'; }
  function render() {
    var all = X.trophies(), keep = all.filter(function (t) { return t.kind === 'keepsake'; }), qs = all.filter(function (t) { return t.kind !== 'keepsake'; }), n = stampCount();
    $('sr-count').textContent = all.length + ' item' + (all.length === 1 ? '' : 's') + ' on the shelf · ' + n + ' passport stamp' + (n === 1 ? '' : 's') + '.';
    $('sr-keep').innerHTML = keep.length ? keep.map(function (t) { return slot(t); }).join('') : '<p class="lllx-note" style="grid-column:1/-1;padding:18px 8px">Nothing here yet. Fly to a country and visit its Duty-Free Gift Shop.</p>';
    $('sr-quest').innerHTML = qs.length ? qs.map(function (t) { return slot(t); }).join('') : '<p class="lllx-note" style="grid-column:1/-1;padding:18px 8px">Nothing here yet. Finish a Curator Quest or ace the in-flight trivia.</p>';
    $('sr-mile').innerHTML = MILES.map(function (m) { var got = n >= m[0]; return got ? slot({ id: 'mile-' + m[0], icon: m[2], title: m[1], sub: 'Passport milestone', note: 'You have ' + n + ' passport stamp' + (n === 1 ? '' : 's') + '.' }) : '<div class="lllx-slot empty" aria-label="' + esc(m[1]) + ', not reached yet"><span class="ico">' + m[2] + '</span><b>' + esc(m[1]) + '</b><small>Not yet</small></div>'; }).join('');
    renderExam();
    shelfItems = {}; all.forEach(function (t) { shelfItems[t.id] = t; }); MILES.forEach(function (m) { shelfItems['mile-' + m[0]] = { title: m[1], note: 'Passport milestone: ' + m[0] + ' or more countries stamped. You have ' + n + '.' }; });
  }
  function renderExam() {
    var el = $('sr-exam'); if (!el || !window.LLL_EXAM) return; var E = window.LLL_EXAM, g = E.get(), k = E.rank(g.best), nx = E.RANKS[k + 1], tried = g.attempts > 0;
    el.innerHTML = '<div class="lllx-slot" style="cursor:default"><span class="ico">' + (tried ? E.RANKS[k][2] : '🔭') + '</span><small>' + esc(tried ? E.RANKS[k][1] : 'Not yet ranked') + '</small></div>' +
      '<div class="lllx-slot" style="cursor:default"><span class="ico">⭐</span><small>Best score ' + g.best + ' of ' + E.MAX + '</small></div>' +
      '<div class="lllx-slot" style="cursor:default"><span class="ico">🔥</span><small>Best streak ' + g.bestStreak + '</small></div>';
    var n = $('sr-exam-note'); if (n) n.textContent = tried ? (g.attempts + (g.attempts === 1 ? ' attempt' : ' attempts') + '. ' + (nx ? 'Score ' + nx[0] + ' or more to reach ' + nx[1] + '.' : 'Highest rank reached.')) : 'Take the 50-question Scholar’s Exam to earn your first Scholar Rank.';
  }
  var shelfItems = {};
  $('sr-shelf-card').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'); if (!b) return; var t = shelfItems[b.dataset.id]; if (!t) return;
    $('sr-detail').innerHTML = '<strong>' + esc(t.title) + '</strong>' + (t.ts ? ' · collected ' + esc(t.ts) : '') + '<br>' + esc(t.note || t.sub || '');
  });
  render(); document.addEventListener('lllx:change', render);
  /* Discovery trails: how many stops of each trail have been stamped in the Discovery Passport */
  function renderTrails() {
    var el = $('sr-trails'), v = {}; if (!el) return; try { v = JSON.parse(localStorage.getItem('lll:discovery-passport:v1') || '{}') || {}; } catch (e) { }
    var T = (window.LLL_DISCOVERY_TRAILS || []).map(function (t) { return [t, t.stops.filter(function (s, i) { return v[t.id + ':' + i] === true; }).length]; }).filter(function (q) { return q[1]; }).sort(function (a, b) { return b[1] / b[0].stops.length - a[1] / a[0].stops.length; });
    el.innerHTML = T.length ? T.map(function (q) { var full = q[1] === q[0].stops.length; return '<a class="lllx-slot sr-trail" href="discovery-trails.html"><span class="ico">' + (full ? '🏅' : '🧭') + '</span><b>' + esc(q[0].name) + '</b><small>' + (full ? 'Trail completed' : q[1] + ' of ' + q[0].stops.length + ' rooms stamped') + '</small></a>'; }).join('') : '<p class="lllx-note" style="grid-column:1/-1;padding:18px 8px">Nothing here yet. Follow a <a href="discovery-trails.html">discovery trail</a> and stamp the rooms you finish.</p>';
  }
  renderTrails(); document.addEventListener('lllx:change', renderTrails);

  /* the room */
  var S3 = (window.LLL_ROOM3D || {}).STUDY, W = S3 ? S3.W : 1200, H = S3 ? S3.H : 760, carrels = S3 ? S3.carrels : [], px = function (x) { return x * 40 + W / 2; }, py = function (z) { return z * 40 + H / 2; };
  var cv = $('sr-canvas'), roam, ST = function (n) { return function () { if (window.LLL_STUDY) window.LLL_STUDY[n](); }; };
  function drawBack(c) {
    c.fillStyle = '#5c3a1f'; c.fillRect(0, 0, W, H); for (var y = 0; y < H; y += 22) { c.fillStyle = (y / 22) % 2 ? '#623d21' : '#6b4426'; c.fillRect(0, y, W, 21); } c.fillStyle = '#3d4a44'; c.fillRect(0, 0, W, 40);
    [180, 352, 848, 1020].forEach(function (x) { var g = c.createLinearGradient(0, 0, 0, 38); g.addColorStop(0, '#24406e'); g.addColorStop(1, '#f0a070'); c.fillStyle = g; c.fillRect(x - 44, 2, 88, 36); }); c.fillStyle = '#4a2e1c'; c.fillRect(0, 40, 26, H); c.fillRect(W - 26, 40, 26, H); c.fillStyle = '#1c3f33'; c.fillRect(W / 2 - 70, 116, 140, 544); c.strokeStyle = '#c9a45a'; c.lineWidth = 3; c.strokeRect(W / 2 - 62, 124, 124, 528);
  }

  /* Simulated study hall scholars: ambient, scripted avatars (not real visitors). Everything is driven by the frame clock, so no timers are left running. */
  var TIPS = ['Explain it aloud in your own words.', 'Stand up and stretch every 25 minutes.', 'Quiz yourself before you re-read.', 'Write one question for every page you read.', 'Space your reviews over several days.', 'Phone away, notes open.', 'Teach it to someone else, even a plant.', 'Start with the hardest topic while you are fresh.'];
  var LOOKS = [{ skin: 3, hair: 'long', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 3, badge: 'none' }, { skin: 1, hair: 'short', hairColor: 3, hat: 'beanie', outfit: 'hoodie', color: 1, badge: 'none' }, { skin: 4, hair: 'curly', hairColor: 0, hat: 'none', outfit: 'tee', color: 6, badge: 'goggles' }, { skin: 0, hair: 'bun', hairColor: 2, hat: 'none', outfit: 'jacket', color: 4, badge: 'compass' }, { skin: 2, hair: 'short', hairColor: 4, hat: 'cap', outfit: 'jacket', color: 5, badge: 'none' }, { skin: 5, hair: 'long', hairColor: 1, hat: 'beret', outfit: 'tee', color: 0, badge: 'scarf' }, { skin: 2, hair: 'none', hairColor: 1, hat: 'explorer', outfit: 'labcoat', color: 2, badge: 'backpack' }];
  var desks = [0, 3, 4, 11].map(function (i) { var c = carrels[i] || { x: -9, z: i - 4 }; return { x: px(c.x) - 65, y: py(c.z) - 20, w: 130 }; });
  var SC = [
    { d: 0, act: 'read', look: 0 }, { d: 1, act: 'notes', look: 1 }, { d: 2, act: 'flip', look: 2 }, { d: 3, act: 'read', look: 3 },
    { act: 'browse', a: 70, b: 210, y: 92, look: 4 }, { act: 'browse', a: 830, b: 1130, y: 104, look: 5, ph: 2 }];
  SC.forEach(function (s) { if (s.d != null && carrels.length) carrels[[0, 3, 4, 11][s.d]].who = LOOKS[s.look]; });
  var RMOT = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function bubble(c, x, y, text) {
    c.font = '600 12px system-ui,sans-serif'; var w = Math.min(230, c.measureText(text).width + 16), h = 24, px = x; x = Math.max(w / 2 + 6, Math.min(W - w / 2 - 6, x));
    c.fillStyle = 'rgba(244,236,208,.96)'; c.strokeStyle = '#D4AF37'; c.lineWidth = 1.5; c.beginPath(); c.rect(x - w / 2, y - h, w, h); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(px - 5, y); c.lineTo(px + 5, y); c.lineTo(px, y + 7); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#1a1405'; c.textAlign = 'center'; c.fillText(text, x, y - 8, w - 10);
  }
  function scholarItems(t) {
    var out = [], bt = t * 1000, ms = RMOT ? 0 : bt;
    desks.forEach(function (d, k) { out.push({ y: d.y + 36, draw: function (c) {
      if (window.LLL_ISO) LLL_ISO.box(c, d.x, d.y + 14, d.w, 22, 12, '#7a5733', '#a37a4a'); else { c.fillStyle = '#4a3320'; c.fillRect(d.x, d.y + 22, d.w, 14); c.fillStyle = '#7a5733'; c.fillRect(d.x, d.y, d.w, 24); }
      var sc = SC.filter(function (q) { return q.d === k; })[0]; if (!sc) return;
      var bx = d.x + d.w / 2 - 22;
      c.fillStyle = '#f2e6c4'; c.fillRect(bx, d.y + 6, 44, 14); c.fillStyle = '#c9b98a'; c.fillRect(bx + 21, d.y + 6, 2, 14);
      if (sc.act === 'notes') { c.fillStyle = '#fffbe9'; c.fillRect(bx + 52, d.y + 8, 22, 14); c.strokeStyle = '#243049'; c.lineWidth = 1.4; var px = bx + 56 + ((ms / 260) % 12); c.beginPath(); c.moveTo(bx + 56, d.y + 15); c.lineTo(px, d.y + 15 + Math.sin(ms / 90)); c.stroke(); c.fillStyle = '#D4AF37'; c.fillRect(px, d.y + 11, 2, 7); }
      else { var ph = (ms / 1000 + k * 3) % (sc.act === 'flip' ? 4 : 9); if (ph < 0.8) { var f = Math.sin(ph / 0.8 * Math.PI); c.fillStyle = '#fff6d6'; c.beginPath(); c.moveTo(bx + 22, d.y + 6); c.lineTo(bx + 22 + 22 * Math.cos(ph / 0.8 * Math.PI), d.y + 6 - 5 * f); c.lineTo(bx + 22 + 22 * Math.cos(ph / 0.8 * Math.PI), d.y + 18 - 5 * f); c.lineTo(bx + 22, d.y + 20); c.closePath(); c.fill(); } }
    } }); });
    SC.forEach(function (sc, i) {
      var look = LOOKS[sc.look], x, yy, step = 0, dir = 1;
      if (sc.act === 'browse') { var ph = (ms / 5200 + (sc.ph || 0)) * 1; var u = 0.5 - 0.5 * Math.cos(ph), du = Math.sin(ph); x = sc.a + (sc.b - sc.a) * u; yy = sc.y; dir = du >= 0 ? 1 : -1; step = Math.abs(du) > 0.35 ? ms / 130 : 0; }
      else { var d = desks[sc.d]; x = d.x + d.w / 2; yy = d.y + 14; dir = 1; }
      out.push({ y: sc.act === 'browse' ? yy : desks[sc.d].y + 10, draw: function (c) {
        window.LLLX.drawAvatar(c, x, yy, 1, look, step, dir);
        var cyc = 26000, off = (i * 3700) % cyc, k = (bt - off) % cyc; if (k < 0) k += cyc;
        if (k < 5500) bubble(c, x, yy - 64, TIPS[(Math.floor((bt - off) / cyc) + i * 3 + 80) % TIPS.length]);
      } });
    });
    return out;
  }
  function items(t) {
    var all = X.trophies(), out = scholarItems(t);
    var bx = function (x, y, w, h, t, c1, c2) { out.push({ y: y + h, draw: function (c) { if (window.LLL_ISO) LLL_ISO.box(c, x, y, w, h, 14, c1, c2); else { c.fillStyle = c2; c.fillRect(x, y, w, h); } c.fillStyle = '#e8cf85'; c.font = '700 11px system-ui'; c.textAlign = 'center'; c.fillText(t, x + w / 2, y - 6); } }); };
    carrels.forEach(function (q, i) { if ([0, 3, 4, 11].indexOf(i) < 0) bx(px(q.x) - 40, py(q.z) - 18, 80, 38, q.use === 'recall' ? 'FLASHCARDS' : q.use === 'compare' ? 'COMPARE TWO' : String(q.n), '#7a5733', '#a37a4a'); }); bx(W / 2 - 68, py(5.1) - 18, 136, 36, 'CHECK-IN', '#6a4528', '#9a6c3c'); bx(W / 2 - 136, 14, 272, 46, 'PROGRESS SHELF', '#5a3a22', '#8a5f36');
    out.push({ y: 60.5, draw: function (c) { c.font = '20px serif'; c.textAlign = 'center'; all.slice(0, 7).forEach(function (t, i) { c.fillText(t.icon || '🎁', W / 2 - 112 + i * 37, 46); }); } }); out.push({ y: py(-2.2) + 4, draw: function (c) { c.fillStyle = '#1d4f7a'; c.beginPath(); c.arc(W / 2, py(-2.2) - 22, 20, 0, 7); c.fill(); c.fillStyle = '#5a4322'; c.fillRect(W / 2 - 3, py(-2.2) - 4, 6, 12); } });
    return out;
  }
  /* room3d-study.js builds the reading room on the same coordinates; without WebGL the 2D room above is used */
  var R3 = window.LLL_ROOM3D, Q = window.LLL_QUIET, panel = Q && Q.panel($('sr-build'), { canvas: 'sr-canvas', piece: 'a carrel', stages: [
    ['Blueprint', 'Blueprint: the room, the carrels and the shelving drawn as measured outlines.'], ['Clay', 'Clay: rounded wooden edges, side screens and drawer fronts in one plain material.'], ['Materials', 'Materials: oak, brass, dark shelving, leather blotters and frosted glass.'], ['Fine detail', 'Fine detail: lamp chains, open notebooks, pen trays, bookends and the wall clock.'], ['Lamplight', 'Lamplight: a warm pool on every desk and evening colour in the windows.']] });
  var room3d = R3 && R3.study && S3 ? { mood: R3.studyMood, camPitch: .3, camDist: 6.2, maxDist: 11, camBox: [-14.2, 14.2, -8.7, null], solids3: R3.studySolids, scene3d: function (k) { return R3.study(k, { tips: TIPS, trophies: X.trophies, browse: [{ look: LOOKS[4], a: -13.6, b: -10.2 }, { look: LOOKS[5], a: 6.0, b: 13.4 }], ready: function (api) { panel.ready(api); } }); } } : {};
  var spot = function (id, x, z, r, label, use) { return { id: id, x: px(x), y: py(z), r: r, label: label, use: use }; }, C5 = carrels[5] || { x: -5.2, z: -.4 }, C6 = carrels[6] || { x: 5.2, z: -.4 };
  roam = X.Roam.create(Object.assign({ canvas: cv, host: $('sr-stage'), world: { w: W, h: H }, start: { x: px(-1.6), y: py(7.7) }, bounds: function (x, y) { return x > 44 && x < W - 44 && y > 48 && y < H - 22; },
    solids: S3 ? S3.solids : [], npcs: [{ id: 'keeper', name: 'Curio', role: 'Keeper of the reading room', x: px(0), y: py(3.9), look: { skin: 1, hair: 'curly', hairColor: 2, hat: 'none', outfit: 'hoodie', color: 2, badge: 'scarf' }, face: 1, tree: function () { var n = X.trophies().length; return { start: 'a', nodes: { a: { text: 'Welcome in. Check in here if you want a timed session, or take any carrel. ' + (n ? 'Your shelf holds ' + n + ' item' + (n === 1 ? '' : 's') + '.' : 'Your shelf is still empty.'), choices: [{ t: 'Check in', run: ST('check'), end: true }, { t: 'Deal me some flashcards', run: ST('recall'), end: true }, { t: 'Compare two entries', run: ST('compare'), end: true }, { t: 'I am ready for an exam', href: 'exam.html' }, { t: 'Goodbye', end: true }] } } }; } }],
    spots: [spot('checkin', 0, 6.3, 58, 'Check in at the desk', ST('check')), spot('recall', C5.x + 0.2, C5.z + 1.75, 52, 'Flashcards at carrel ' + (C5.n || 6), ST('recall')), spot('compare', C6.x + 0.2, C6.z + 1.75, 52, 'Compare two entries at carrel ' + (C6.n || 7), ST('compare')),
      spot('shelf', 0, -7.3, 70, 'Look at your progress shelf', function () { Q.go($('sr-shelf-card')); var f = $('sr-shelf-card').querySelector('button.lllx-slot'); if (f) f.focus({ preventScroll: true }); }), spot('globe', 0, -1.2, 50, 'Spin the globe (Departures)', function () { location.href = 'departures.html'; })],
    drawBack: drawBack, items: items }, room3d));
})();
