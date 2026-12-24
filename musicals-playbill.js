/* Red Carpet Screening Room: a roamable foyer for one musical. Playbills earn Study Room trophies (lll_explorer_v1). */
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
    wrap = document.createElement('div'); wrap.className = 'lllx-modal mu-pb'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', m.title + ' Red Carpet Screening Room');
    wrap.innerHTML = '<div class="mu-pb-box"><div class="mu-pb-head"><strong>🎭 ' + esc(m.title) + ' · Red Carpet Screening Room</strong><span class="mu-pb-count"></span><button type="button" class="mu-pb-x" aria-label="Close">✕</button></div>' +
      '<div class="lllx-stage" id="mu-stage"><canvas id="mu-canvas" aria-label="Red carpet foyer. Walk with arrow keys or tap, press E to use."></canvas></div>' +
      '<p class="mu-pb-help">Walk the carpet (arrows / WASD, or tap). Press E near the usher, the poster wall and the playbill stand.</p><div class="mu-pb-out" aria-live="polite"></div></div>';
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
    var npcs = [{ id: 'usher', name: 'Usher', role: 'Front of house', x: 500, y: 300, look: { skin: 2, hair: 'short', hairColor: 0, hat: 'none', outfit: 'jacket', color: 4, badge: 'none' }, tree: tree }];
    var spots = [
      { id: 'stand', x: 895, y: 380, r: 70, label: 'Take a playbill', use: function () { var had = X.hasTrophy('playbill-' + m.id); award(m); refresh(); out.innerHTML = had ? 'You already hold the <strong>' + esc(m.title) + '</strong> playbill. See it on your <a href="study-room.html">Study Room shelf</a>.' : '🎭 <strong>Playbill collected:</strong> ' + esc(m.title) + '. It is on your <a href="study-room.html">Study Room shelf</a>.'; } },
      { id: 'screen', x: 130, y: 330, r: 80, label: 'Watch the screening-room notes', use: function () { out.innerHTML = '<strong>Synopsis.</strong> ' + esc(m.synopsis || '') + (m.songs && m.songs.length ? '<br><strong>Songs to know:</strong> ' + m.songs.map(esc).join(', ') + '.' : ''); } },
      { id: 'exit', x: 500, y: 520, r: 60, label: 'Leave the foyer', use: close }
    ];
    var R3 = window.LLL_ROOM3D, room3d = R3 && R3.theatre ? { mood: R3.theatreMood, camPitch: .2, camDist: 7.6, solids3: R3.theatreSolids(), scene3d: function (k) { return R3.theatre(k, { m: m, seed: X.hash(m.id) }); } } : {};   /* R2: room3d-theatre.js */
    roam = X.Roam.create(Object.assign({ canvas: wrap.querySelector('#mu-canvas'), host: wrap.querySelector('#mu-stage'), world: { w: W, h: H }, start: { x: 500, y: 480 }, bounds: function (x, y) { return x > 340 && x < 660 && y > 215 && y < H - 20 || (x > 20 && x < W - 20 && y > 330 && y < H - 20); }, solids: [], npcs: npcs, spots: spots, drawBack: drawBack }, room3d));
    wrap.querySelector('.mu-pb-x').focus();
  }
  window.LLLPlaybill = { open: open, close: close, get roam() { return roam; } };
})();
