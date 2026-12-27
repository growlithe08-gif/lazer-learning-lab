/* Time Machine guides: branching era dialogue from LLL_TIMELINE rows [year, title, description, place]. Regions are matched from the place text; anything else is filed under World. */
(function () {
  'use strict';
  var S = window.LLLS, X = window.LLLX; if (!S || !X.Roam || !window.LLL_TIMELINE) return;
  var T = window.LLL_TIMELINE;
  var REG = [['Africa', /Africa|Egypt|Carthage|Cairo|Alexandria|Rashid|Rosetta/], ['Americas', /United States|America|California|Caribbean|Mexico|Washington|New York|New Jersey|Michigan|Detroit|Alabama|Newfoundland|Canada|, US\b/], ['Middle East', /Mesopotamia|Uruk|Babylon|Kadesh|Syria|Jerusalem|Baghdad|Arabian|Middle East|Abbasid/], ['Asia', /China|Mongol|India|Japan|Ming|Luoyang|South Asia|Calicut/], ['Europe', /Europe|England|Greece|Rome|Roman|Paris|Switzerland|Italy|Florence|London|Constantinople|Berlin|Athens|Venice|Seville|Scotland|Russia|Soviet|Normandy|France|German|Mainz|Geneva|Belgium|United Kingdom|Cambridge|Gloucestershire|Dudley|Channel/]];
  function region(p) { for (var i = 0; i < REG.length; i++) if (REG[i][1].test(p || '')) return REG[i][0]; return 'World'; }
  var names = ['Europe', 'Asia', 'Africa', 'Americas', 'Middle East', 'World'], by = {}; names.forEach(function (n) { by[n] = []; });
  T.forEach(function (r) { by[region(r[3])].push(r); }); names.forEach(function (n) { by[n].sort(function (a, b) { return a[0] - b[0]; }); });
  var LOOK = { Europe: { skin: 1, hair: 'short', hairColor: 2, hat: 'none', outfit: 'jacket', color: 4, badge: 'compass' }, Asia: { skin: 3, hair: 'bun', hairColor: 0, hat: 'none', outfit: 'tee', color: 1, badge: 'star' }, Africa: { skin: 5, hair: 'curly', hairColor: 0, hat: 'none', outfit: 'hoodie', color: 2, badge: 'scarf' }, Americas: { skin: 2, hair: 'long', hairColor: 1, hat: 'cap', outfit: 'jacket', color: 6, badge: 'goggles' }, 'Middle East': { skin: 3, hair: 'short', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 3, badge: 'compass' }, World: { skin: 4, hair: 'none', hairColor: 0, hat: 'none', outfit: 'labcoat', color: 0, badge: 'goggles' } };
  function yr(y) { return y < 0 ? (-y) + ' BCE' : String(y); }
  var ERAS = [['Ancient', function (y) { return y < 500; }], ['Medieval', function (y) { return y >= 500 && y < 1500; }], ['Modern', function (y) { return y >= 1500; }]];
  function treeFor(nm) {
    var rows = by[nm], nodes = {}, key = function (r) { return r[0] + ' ' + r[1]; };
    nodes.a = { text: 'I am the ' + nm + ' guide. ' + (nm === 'World' ? 'I keep the entries that belong to no single region.' : 'I keep the ' + nm + ' entries of our timeline.') + ' We hold ' + rows.length + '. Which era shall we visit?', choices: [] };
    ERAS.forEach(function (e, ei) {
      var list = rows.filter(function (r) { return e[1](r[0]); }), pages = Math.max(1, Math.ceil(list.length / 5));
      if (!list.length) { nodes['e' + ei] = { text: 'Our timeline has no ' + e[0].toLowerCase() + ' entry filed under ' + nm + '.', choices: [{ t: 'Back', next: 'a' }, { t: 'Goodbye', end: true }] }; }
      else for (var p = 0; p < pages; p++) {
        var slice = list.slice(p * 5, p * 5 + 5), id = 'e' + ei + '_' + p, ch = slice.map(function (r) { return { t: yr(r[0]) + ': ' + r[1], next: 'v' + ei + '_' + p + '_' + slice.indexOf(r), run: (function (rr) { return function () { var added = S.add('timenpc', 'events', key(rr)); S.add('timenpc', 'guides', nm); var n = S.list('timenpc', 'events').length; S.award('tm-first', '⏳', 'First stop in time', 'Time Machine guides'); if (n >= 10) S.award('tm-10', '🕰', 'Ten moments', '10 timeline entries visited'); if (S.list('timenpc', 'guides').length >= names.length) S.award('tm-guides', '🧭', 'Met every guide', 'All six Time Machine guides'); }; })(r) }; });
        if (p + 1 < pages) ch.push({ t: 'Later entries…', next: 'e' + ei + '_' + (p + 1) }); ch.push({ t: 'Back', next: 'a' }); ch.push({ t: 'Goodbye', end: true });
        nodes[id] = { text: e[0] + ' era, ' + nm + (pages > 1 ? ' (page ' + (p + 1) + ' of ' + pages + ')' : '') + '. Pick an entry.', choices: ch };
        slice.forEach(function (r, i) { nodes['v' + ei + '_' + p + '_' + i] = { text: yr(r[0]) + ' · ' + r[1] + '. ' + r[2] + ' (' + (r[3] || 'Not in the timeline') + ')', choices: [{ t: 'Back to the list', next: id }, { t: 'Another era', next: 'a' }, { t: 'Goodbye', end: true }] }; });
        if (p === 0) nodes['e' + ei] = nodes[id];
      }
      nodes.a.choices.push({ t: e[0] + ' era', next: 'e' + ei + (list.length ? '_0' : '') });
    });
    nodes.a.choices.push({ t: 'Goodbye', end: true });
    return { start: 'a', nodes: nodes };
  }
  var W = 1500, H = 400;
  var sec = S.mount('station-timenpc', S.head('⏳', 'Time Machine Guides', 'Six guides keep our timeline by region (' + T.length + ' entries in all). Walk up, press E, and choose an era with the number keys or a click. Entries are the timeline’s own text.') +
    '<div class="st-bar"><strong id="tn-count"></strong><span class="st-meter" style="flex:1;min-width:120px"><i id="tn-bar" style="width:0"></i></span></div><div class="st-stage" id="tn-stage"><canvas id="tn-cv" aria-label="A hall of six era guides"></canvas></div><p class="st-out" id="tn-say" role="status" aria-live="polite">Two year clocks stand in the hall. Press E at one to turn it to the next year.</p><p class="st-note">Regions are assigned from each entry’s place text. Where an entry names no single region it is filed under World.</p>');
  var $ = function (i) { return sec.querySelector('#' + i); };
  function paint() { var n = S.list('timenpc', 'guides').length; $('tn-count').textContent = n + ' / 6 guides met · ' + S.list('timenpc', 'events').length + ' entries visited'; $('tn-bar').style.width = (n / 6 * 100) + '%'; }
  paint(); document.addEventListener('lllx:change', paint);
  var npcs = names.map(function (nm, i) { return { id: 'g' + i, name: nm + ' guide', role: by[nm].length + ' entries', x: 130 + i * 250, y: 220, look: LOOK[nm], tree: treeFor(nm) }; });
  function back(c) {
    var g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#0B1021'); g.addColorStop(.5, '#1d1840'); g.addColorStop(1, '#0B1021'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#D4AF3755'; c.lineWidth = 3; for (var r = 40; r < 160; r += 30) { c.beginPath(); c.arc(W / 2, 130, r, 0, 7); c.stroke(); }
    c.fillStyle = '#141A2E'; c.fillRect(0, 280, W, 120); c.fillStyle = '#D4AF37'; c.fillRect(0, 276, W, 4);
    names.forEach(function (n, i) { c.fillStyle = '#D4AF37'; c.font = '600 14px system-ui'; c.textAlign = 'center'; c.fillText(n, 130 + i * 250, 80); c.fillStyle = '#1b2440'; c.fillRect(130 + i * 250 - 40, 90, 80, 100); c.strokeStyle = '#D4AF37'; c.strokeRect(130 + i * 250 - 40, 90, 80, 100); });
  }
  var R3 = window.LLL_ROOM3D, room3d = R3 && R3.timehall ? { mood: R3.timehallMood, camPitch: .22, camDist: 7.8, camBox: [null, null, -.9, null], scene3d: function (k) { return R3.timehall(k, { names: names }); } } : {};   /* R2: room3d-time.js */
  window.LLL_TIME_ROAM = X.Roam.create(Object.assign({ canvas: $('tn-cv'), host: $('tn-stage'), world: { w: W, h: H }, start: { x: 700, y: 340 }, bounds: function (x, y) { return x > 30 && x < W - 30 && y > 220 && y < 380; }, solids: [], npcs: npcs, spots: [[254, 0, 'Turn the first year'], [1256, 1, 'Turn the second year']].map(function (q) { return { id: 'year' + q[1], x: q[0], y: 244, r: 46, label: q[2], use: function () { var A = window.LLL_ANCHOR; if (!A) return; var y = A.next(q[1]); $('tn-say').textContent = (q[1] ? 'Second' : 'First') + ' year: ' + y + '. The entries stand below, in The Same Year.'; } }; }), drawBack: back, zoom: 1.1 }, room3d));
})();
