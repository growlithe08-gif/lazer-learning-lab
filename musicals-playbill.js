/* The Lab's theatre for one musical: lobby and box office, auditorium with seat views and an orchestra pit, and a revolving stage with three
   sets (room3d-theatre.js). Without WebGL it is the flat foyer. Playbills earn Study Room trophies (lll_explorer_v1).
   The three sets are about staging only; the plot (with its spoiler switch) and the song order stay on the show's own page. */
(function () {
  'use strict';
  var X = window.LLLX; if (!X) return;
  var esc = X.esc, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1000, H = 560, roam = null, wrap = null;
  function ids() { return window.LLL_MUSICAL_CURATED || []; }
  function owned() { return ids().filter(function (id) { return X.hasTrophy('playbill-' + id); }).length; }
  function award(m) {
    X.addTrophy({ id: 'playbill-' + m.id, kind: 'playbill', icon: '🎭', title: m.title + ' playbill', sub: 'Red Carpet Screening Room · ' + m.year, note: 'Collected in the Musicals wing.' });
    if (owned() === ids().length && !X.hasTrophy('playbill-all')) X.addTrophy({ id: 'playbill-all', kind: 'playbill', icon: '🌟', title: 'Full house', sub: 'All ' + ids().length + ' landmark playbills', note: 'Every curated musical visited.' });
  }
  function close() { if (roam && roam.stop) roam.stop(); roam = null; if (wrap) wrap.remove(); wrap = null; document.body.classList.remove('mu-open'); }
  function open(m, dz, aw) {
    close(); dz = dz || {}; aw = aw || [];
    var team = dz.team || [], cast = dz.cast || [], TT = (window.LLL_MUSICAL_TEAMS || {})[m.id];
    var R3 = window.LLL_ROOM3D, is3 = !!(R3 && R3.theatre && window.LLL3D && window.LLL3D.supported());
    wrap = document.createElement('div'); wrap.className = 'lllx-modal mu-pb'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', m.title + ' Red Carpet Screening Room');
    wrap.innerHTML = '<div class="mu-pb-box"><div class="mu-pb-head"><strong>🎭 ' + esc(m.title) + ' · Red Carpet Screening Room</strong><span class="mu-pb-count"></span><button type="button" class="mu-pb-x" aria-label="Close">✕</button></div>' +
      '<div class="lllx-stage" id="mu-stage"><canvas id="mu-canvas" aria-label="Red carpet foyer. Walk with arrow keys or tap, press E to use."></canvas></div>' +
      (is3 ? '<div class="mu-pb-sets" role="group" aria-label="Turn the stage to a set">' + R3.theatreSlots.map(function (s, i) { return '<button type="button" data-set="' + i + '" aria-pressed="' + (i === 0) + '"><small>Set ' + (i + 1) + '</small>' + s + '</button>'; }).join('') + '</div><div class="mu-pb-seats" role="group" aria-label="See the stage from a seat"><span>View from:</span>' + R3.theatreSeats.map(function (s) { return '<button type="button" data-seat="' + s.id + '">' + s.n + '</button>'; }).join('') + '<button type="button" data-seat="" hidden>Back to walking</button></div>' : '') +
      '<p class="mu-pb-help">' + (is3 ? 'You are in the lobby. Collect a playbill at the box office, climb the stairs to the stalls, and take either stage door to go backstage. Walk with the arrows or WASD, or tap.' : 'Walk the carpet (arrows / WASD, or tap). Press E near the usher, the poster wall and the playbill stand.') + '</p><div class="mu-pb-out" aria-live="polite"></div></div>';
    document.body.appendChild(wrap); document.body.classList.add('mu-open');
    var out = wrap.querySelector('.mu-pb-out'), cnt = wrap.querySelector('.mu-pb-count');
    function refresh() { cnt.textContent = owned() + ' / ' + ids().length + ' playbills'; }
    refresh();
    wrap.querySelector('.mu-pb-x').addEventListener('click', close);
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !(roam && roam.dialogue.isOpen())) close(); });
    var seed = X.hash(m.id) % 360;
    function drawBack(c) {
      var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0f1f'); g.addColorStop(1, '#0b1021'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'hsl(' + seed + ',45%,22%)'; c.fillRect(0, 0, W, 190);
      c.fillStyle = '#0b1021'; c.fillRect(0, 186, W, 6);
      for (var i = 0; i < 9; i++) { c.fillStyle = '#d4af37'; c.fillRect(40 + i * 112, 30, 72, 100); c.fillStyle = 'hsl(' + ((seed + i * 40) % 360) + ',40%,18%)'; c.fillRect(44 + i * 112, 34, 64, 92); }
      c.fillStyle = '#d4af37'; c.font = '700 26px Georgia,serif'; c.textAlign = 'center'; c.fillText(m.title.toUpperCase(), W / 2, 168);
      c.fillStyle = '#7b1022'; c.fillRect(330, 192, 340, H - 192);
      c.fillStyle = '#d4af37'; c.fillRect(326, 192, 4, H - 192); c.fillRect(670, 192, 4, H - 192);
      for (var k = 0; k < 7; k++) { c.fillStyle = '#d4af37'; c.beginPath(); c.arc(300, 240 + k * 46, 5, 0, 7); c.arc(700, 240 + k * 46, 5, 0, 7); c.fill(); c.fillStyle = '#eaf4f8'; c.fillRect(298, 246 + k * 46, 4, 26); c.fillRect(698, 246 + k * 46, 4, 26); }
      c.fillStyle = '#141A2E'; c.fillRect(0, 192, 296, H - 192); c.fillRect(704, 192, 296, H - 192);
      c.fillStyle = '#d4af37'; c.fillRect(830, 250, 130, 110); c.fillStyle = '#0b1021'; c.fillRect(836, 256, 118, 98); c.fillStyle = '#d4af37'; c.font = '600 12px system-ui'; c.fillText('PLAYBILLS', 895, 285); c.fillText(m.year + '', 895, 305);
      c.fillStyle = '#fff'; c.fillRect(850, 316, 80, 28);
    }
    var tree = { start: 'a', nodes: {
      a: { text: 'Welcome to ' + m.title + '! First seen ' + m.year + '. ' + (m.composers ? 'Music by ' + m.composers + '. ' : '') + 'What would you like to know?', choices: [{ t: 'Who made it?', next: 'team' }, { t: 'Who starred?', next: 'cast' }, { t: 'Any awards?', next: 'aw' }, { t: 'Goodbye', end: true }] },
      team: { text: TT ? ['Music: ' + TT.music, 'Lyrics: ' + TT.lyrics, TT.book && 'Book: ' + TT.book, TT.director && 'Original director: ' + TT.director, TT.choreographer && 'Choreography: ' + TT.choreographer, TT.premiere && 'Premiere: ' + TT.premiere].filter(Boolean).join('. ') + '.' : (team.length ? 'Composer: ' + team[0] + '. Lyricist: ' + team[1] + '. Book: ' + team[2] + '. Original director: ' + team[3] + '.' : 'Music by ' + (m.composers || 'the writers named on the poster') + '.'), choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] },
      cast: { text: cast.length ? cast.map(function (n) { return n[0] + ' as ' + n[1]; }).join('; ') + '.' : 'No original cast highlights are filed for this title.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] },
      aw: { text: aw.length ? 'Our records list ' + aw.length + ' Tony or Olivier win' + (aw.length > 1 ? 's' : '') + ' for this title. Nominations are not listed here.' : 'No Tony or Olivier win for this title is in our records. Nominations are not listed here.', choices: [{ t: 'Open the Awards wing', href: 'awards.html' }, { t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] } } };
    var look = { skin: 2, hair: 'short', hairColor: 0, hat: 'none', outfit: 'jacket', color: 4, badge: 'none' }, px = function (x) { return 500 + x * 40; }, pz = function (z) { return 280 + z * 40; };
    function stub() {   // the box office prints a dated playbill for this visit
      var had = X.hasTrophy('playbill-' + m.id), day = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), row = 'ABCDEFGH'[X.hash(m.id + day) % 8], seat = 1 + X.hash(day + m.id) % 16; award(m); refresh();
      out.innerHTML = '<div class="mu-stub"><span>Lazer Learning Lab · Playbill</span><strong>' + esc(m.title) + '</strong><em>' + esc(day) + ' · Stalls ' + row + seat + '</em><small>' + esc(m.composers ? 'Music by ' + m.composers + ' · ' : '') + 'First seen ' + esc(m.year) + '. A keepsake for this visit, not a real ticket.</small></div>' + (had ? 'You already hold this playbill.' : 'Playbill collected.') + ' It is on your <a href="study-room.html">Study Room shelf</a>.';
    }
    function notes() { out.innerHTML = '<strong>Screening-room notes.</strong> First seen ' + esc(m.year) + '.' + (m.composers ? ' Music by ' + esc(m.composers) + '.' : '') + (m.songs && m.songs.length ? ' <strong>Songs to know:</strong> ' + m.songs.map(esc).join(', ') + '.' : '') + ' The story, with a switch for the ending, is on the show’s own page.'; }
    /* only what is said about staging is shown here; anything that gives the plot away stays behind the page's spoiler switch */
    function staging(s) { return String(s || '').split(/(?<=[.!?])\s+(?=[A-Z\u2018\u201c'])/).slice(1).filter(function (x) { return /\b(stag|set\b|sets\b|costum|light|lit\b|choreograph|danc|curtain|platform|project|puppet|scener|backdrop|prop|spotlight|revolv|gown|dress|boots|cloak|jacket|skirt|colou?r|glitter|smoke|fog|orchestra|chorus|ensemble|company|melod|harmon|rhythm|tap\b|music)/i.test(x) && !/\b(ends the (story|show)|finale|dies|death|dead|killed)\b/i.test(x); }).join(' '); }
    function turn(n) { R3.theatreTurn(n); [].forEach.call(wrap.querySelectorAll('[data-set]'), function (b) { b.setAttribute('aria-pressed', String(+b.dataset.set === n)); }); var s = staging((m.scenes || [])[n]); out.innerHTML = '<strong>Set ' + (n + 1) + ' · ' + R3.theatreSlots[n] + '.</strong> ' + (s ? esc(s) : 'The turntable brings round a stage picture for this scene. What happens in it is told on the show’s own page.') + ' <small>The set is a generic model, not the production’s design.</small>'; }
    function seat(id) { var s = R3.theatreSeats.filter(function (q) { return q.id === id; })[0], bk = wrap.querySelector('[data-seat=""]'); if (!s) { roam.shot(null); if (bk) bk.hidden = true; out.innerHTML = ''; var c = wrap.querySelector('#mu-canvas'); c.focus({ preventScroll: true }); return; } roam.shot(s.eye, [0, 2.1, -6.5]); if (bk) bk.hidden = false; out.innerHTML = '<strong>' + s.n + '.</strong> This is the view of the stage from here. Walk, or press Back to walking, to stand up.'; }
    var npcs = is3 ? [{ id: 'usher', name: 'Usher', role: 'Front of house', x: px(3.9), y: pz(21.2), look: look, tree: tree }] : [{ id: 'usher', name: 'Usher', role: 'Front of house', x: 500, y: 300, look: look, tree: tree }];
    var spots = is3 ? [
      { id: 'booth', x: px(-7.4), y: pz(24.0), r: 62, label: 'Collect your playbill', use: stub },
      { id: 'stand', x: px(8.6), y: pz(23.7), r: 60, label: 'Take a playbill', use: stub },
      { id: 'screen', x: px(9.8), y: pz(18.6), r: 62, label: 'Read the screening-room notes', use: notes },
      { id: 'pit', x: px(0), y: pz(1.7), r: 48, label: 'Look into the orchestra pit', use: function () { roam.shot([0, 2.5, 2.2], [0, -0.7, -1.9]); wrap.querySelector('[data-seat=""]').hidden = false; out.innerHTML = '<strong>The orchestra pit.</strong> The players sit below the stage so that the audience can see over them, and the conductor can see both the players and the singers.'; } },
      { id: 'desk', x: px(6.9), y: pz(-13.4), r: 60, label: 'Turn the stage to the next set', use: function () { turn((+wrap.querySelector('[data-set][aria-pressed=true]').dataset.set + 1) % 3); } },
      { id: 'rail', x: px(-7.6), y: pz(-9.6), r: 56, label: 'Look at the fly ropes', use: function () { out.innerHTML = '<strong>The fly ropes.</strong> Backcloths hang from bars above the stage. A line and a counterweight for each bar let one person lift a heavy cloth out of sight.'; } },
      { id: 'exit', x: px(0), y: pz(26.7), r: 48, label: 'Leave the theatre', use: close }
    ].concat([0, 1, 2].map(function (n) { return { id: 'poster' + n, x: px(-10.6), y: pz([16.6, 20.0, 23.4][n]), r: 44, label: 'Poster: set ' + (n + 1), use: function () { turn(n); } }; }), R3.theatreSeats.map(function (s) { return { id: 'seat-' + s.id, x: px(s.x), y: pz(s.z - (s.id === 'circle' ? 0 : 0.35)), r: 34, label: 'View from: ' + s.n, use: function () { seat(s.id); } }; })) : [
      { id: 'stand', x: 895, y: 380, r: 70, label: 'Take a playbill', use: stub },
      { id: 'screen', x: 130, y: 330, r: 80, label: 'Watch the screening-room notes', use: notes },
      { id: 'exit', x: 500, y: 520, r: 60, label: 'Leave the foyer', use: close }
    ];
    if (is3) wrap.addEventListener('click', function (e) { var a = e.target.closest('[data-set]'), b = e.target.closest('[data-seat]'); if (a) turn(+a.dataset.set); if (b) seat(b.dataset.seat); });
    var room3d = is3 ? { mood: R3.theatreMood, camPitch: .16, minPitch: -.25, camDist: 6.8, start: { x: 500, y: pz(21.4) }, bounds3: R3.theatreBounds, block3: R3.theatreBlock, groundY: R3.theatreGround, solids3: R3.theatreSolids(), camBox: function (x, z) { return z < -4.4 ? [-8.6, 8.6, -16.8, -4.9] : z < 14.2 ? [-10.4, 10.4, null, Math.abs(x) < 1.6 && z > 9 ? null : 13.6] : [-11.4, 11.4, Math.abs(x) < 1.5 ? null : 14.7, 27.0]; }, onShotEnd: function () { var k = wrap && wrap.querySelector('[data-seat=""]'); if (k) k.hidden = true; }, scene3d: function (k) { return R3.theatre(k, { m: m, seed: X.hash(m.id), player: function () { return roam && roam.player; } }); } } : {};   /* room3d-theatre.js */
    roam = X.Roam.create(Object.assign({ only3d: is3, canvas: wrap.querySelector('#mu-canvas'), host: wrap.querySelector('#mu-stage'), world: { w: W, h: H }, start: { x: 500, y: 480 }, bounds: function (x, y) { return x > 340 && x < 660 && y > 215 && y < H - 20 || (x > 20 && x < W - 20 && y > 330 && y < H - 20); }, solids: [], npcs: npcs, spots: spots, drawBack: drawBack }, room3d));
    wrap.querySelector('.mu-pb-x').focus();
  }
  window.LLLPlaybill = { open: open, close: close, get roam() { return roam; } };
})();
