/* Study Room: a small roamable room plus a trophy and souvenir shelf fed by every Explorer Game Mode activity. */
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
  /* the room */
  var W = 1000, H = 560;
  var shelf = { x: 130, y: 120, w: 260, h: 110 }, desk = { x: 620, y: 150, w: 240, h: 70 }, globe = { x: 520, y: 400 };
  var cv = $('sr-canvas'), roam;
  function drawBack(c) {
    c.fillStyle = '#0B1021'; c.fillRect(0, 0, W, H); c.fillStyle = '#1b2341'; c.fillRect(0, 0, W, 250);
    for (var i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect((i * 97) % W, (i * 53) % 120, 2, 2); }
    c.fillStyle = '#3a2c1b'; c.fillRect(0, 250, W, H - 250); for (var x = 0; x < W; x += 70) { c.fillStyle = (x / 70) % 2 ? '#43331f' : '#3a2c1b'; c.fillRect(x, 250, 70, H - 250); }
    c.fillStyle = '#243049'; c.fillRect(780, 40, 150, 110); c.fillStyle = '#0a1230'; c.fillRect(788, 48, 134, 94); c.fillStyle = '#fff'; [[800, 70], [850, 110], [900, 60], [820, 120]].forEach(function (p) { c.fillRect(p[0], p[1], 2, 2); });
  }

  /* Simulated study hall scholars: ambient, scripted avatars (not real visitors). Everything is driven by the frame clock, so no timers are left running. */
  var TIPS = ['Explain it aloud in your own words.', 'Stand up and stretch every 25 minutes.', 'Quiz yourself before you re-read.', 'Write one question for every page you read.', 'Space your reviews over several days.', 'Phone away, notes open.', 'Teach it to someone else, even a plant.', 'Start with the hardest topic while you are fresh.'];
  var LOOKS = [{ skin: 3, hair: 'long', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 3, badge: 'none' }, { skin: 1, hair: 'short', hairColor: 3, hat: 'beanie', outfit: 'hoodie', color: 1, badge: 'none' }, { skin: 4, hair: 'curly', hairColor: 0, hat: 'none', outfit: 'tee', color: 6, badge: 'goggles' }, { skin: 0, hair: 'bun', hairColor: 2, hat: 'none', outfit: 'jacket', color: 4, badge: 'compass' }, { skin: 2, hair: 'short', hairColor: 4, hat: 'cap', outfit: 'jacket', color: 5, badge: 'none' }, { skin: 5, hair: 'long', hairColor: 1, hat: 'beret', outfit: 'tee', color: 0, badge: 'scarf' }, { skin: 2, hair: 'none', hairColor: 1, hat: 'explorer', outfit: 'labcoat', color: 2, badge: 'backpack' }];
  var desks = [{ x: 70, y: 330, w: 130 }, { x: 250, y: 330, w: 130 }, { x: 640, y: 300, w: 130 }, { x: 820, y: 440, w: 130 }];
  var SC = [
    { d: 0, act: 'read', look: 0 }, { d: 1, act: 'notes', look: 1 }, { d: 2, act: 'flip', look: 2 }, { d: 3, act: 'read', look: 3 },
    { act: 'browse', a: 150, b: 300, y: 252, look: 4 }, { act: 'browse', a: 230, b: 370, y: 262, look: 5, ph: 2 }, { act: 'browse', a: 180, b: 340, y: 247, look: 6, ph: 4 }];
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
    out.push({ y: shelf.y + shelf.h, draw: function (c) { if (window.LLL_ISO) LLL_ISO.box(c, shelf.x, shelf.y, shelf.w, shelf.h, 16, '#6a4e28', '#8a6a3c'); else { c.fillStyle = '#5a4322'; c.fillRect(shelf.x, shelf.y, shelf.w, shelf.h); } c.fillStyle = '#2a1f12'; c.fillRect(shelf.x + 6, shelf.y + 6, shelf.w - 12, 44); c.fillRect(shelf.x + 6, shelf.y + 58, shelf.w - 12, 44); c.font = '22px serif'; c.textAlign = 'center'; all.slice(0, 12).forEach(function (t, i) { c.fillText(t.icon || '🎁', shelf.x + 26 + (i % 6) * 40, shelf.y + (i < 6 ? 38 : 90)); }); c.fillStyle = '#D4AF37'; c.font = '700 11px system-ui'; c.fillText('TROPHY SHELF', shelf.x + shelf.w / 2, shelf.y - 6); } });
    out.push({ y: desk.y + desk.h, draw: function (c) { if (window.LLL_ISO) LLL_ISO.box(c, desk.x, desk.y + 10, desk.w, desk.h - 10, 16, '#7a5733', '#a37a4a'); else { c.fillStyle = '#6b4a2a'; c.fillRect(desk.x, desk.y, desk.w, desk.h); } c.fillStyle = '#f2e6c4'; c.fillRect(desk.x + 20, desk.y + 12, 60, 40); c.fillStyle = '#45e8d6'; c.fillRect(desk.x + 120, desk.y + 6, 90, 38); c.fillStyle = '#D4AF37'; c.font = '700 11px system-ui'; c.textAlign = 'center'; c.fillText('DESK', desk.x + desk.w / 2, desk.y - 6); } });
    out.push({ y: globe.y, draw: function (c) { if (window.LLL_ISO) LLL_ISO.shadow(c, globe.x, globe.y + 4, 30, 9, .4); c.fillStyle = '#5a4322'; c.fillRect(globe.x - 4, globe.y - 18, 8, 22); c.fillStyle = '#1d4f7a'; c.beginPath(); c.arc(globe.x, globe.y - 40, 26, 0, 7); c.fill(); c.strokeStyle = '#3d6b4f'; c.lineWidth = 6; c.beginPath(); c.arc(globe.x - 6, globe.y - 44, 14, 3, 5.5); c.stroke(); } });
    return out;
  }
  /* R2: the attic study is built by room3d-study.js on the same coordinates; without WebGL the 2D room is used */
  var R3 = window.LLL_ROOM3D, room3d = R3 && R3.study ? { mood: R3.studyMood, camPitch: .24, camDist: 7.6, camBox: [null, null, -1.1, null], solids3: R3.studySolids, scene3d: function (k) { return R3.study(k, { desks: desks, SC: SC, looks: LOOKS, tips: TIPS, globe: globe, trophies: X.trophies }); } } : {};
  roam = X.Roam.create(Object.assign({ canvas: cv, host: $('sr-stage'), world: { w: W, h: H }, start: { x: 500, y: 470 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 270 && y < H - 20; },
    solids: [{ x: globe.x - 20, y: globe.y - 14, w: 40, h: 18 }].concat(desks.map(function (d) { return { x: d.x, y: d.y, w: d.w, h: 36 }; })), npcs: [{ id: 'keeper', name: 'Curio', role: 'Keeper', x: 800, y: 330, look: { skin: 1, hair: 'curly', hairColor: 2, hat: 'none', outfit: 'hoodie', color: 2, badge: 'scarf' }, face: -1, tree: function () { var n = X.trophies().length; return { start: 'a', nodes: { a: { text: n ? 'Look at that shelf: ' + n + ' item' + (n === 1 ? '' : 's') + '. Each keepsake came from a real airport shop on your travels.' : 'The shelf is waiting. A flight and a Duty-Free stop will fill it fast.', choices: [{ t: 'Plan a flight', href: 'departures.html' }, { t: 'See Curator Quests', href: 'immersive-questboard.html#curator' }, { t: 'Goodbye', end: true }] } } }; } }],
    spots: [{ id: 'shelf', x: shelf.x + shelf.w / 2, y: shelf.y + shelf.h + 40, r: 70, label: 'Look at the trophy shelf', use: function () { $('sr-shelf-card').scrollIntoView({ behavior: 'smooth', block: 'start' }); var f = $('sr-shelf-card').querySelector('.lllx-slot:not(.empty)'); if (f) f.focus({ preventScroll: true }); } },
      { id: 'globe', x: globe.x, y: globe.y + 20, r: 60, label: 'Spin the globe (Departures)', use: function () { location.href = 'departures.html'; } }],
    drawBack: drawBack, items: items }, room3d));
})();
