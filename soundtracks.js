(function () {
  'use strict';
  var X = window.LLLX, esc = X.esc, root = document.getElementById('snd-root');
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim(); };
  var CN = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [], by = {}; CN.forEach(function (c) { by[c.code] = c; });
  var AW = typeof AWARD_WINNERS !== 'undefined' ? AWARD_WINNERS : { oscars: [], grammys: [] };
  function names(cell) { return String(cell || '').split(/,|;| and | & |featuring /i).map(function (x) { return norm(x.replace(/^(adaptation score|music and lyrics?|music|lyrics?|original score|score)( by)?\s*/i, '')); }); }
  function credits(rows, match) { var m = match.map(norm); return rows.filter(function (r) { return names(r[2]).some(function (n) { return m.indexOf(n) >= 0; }); }); }
  var cat = function (set, id) { return (AW[set] || []).filter(function (c) { return c.id === id; })[0]; };
  var OSC = [['original-score', 'Oscar, Original Score'], ['song-score-or-adaptation-score', 'Oscar, Adaptation / Song Score'], ['original-song', 'Oscar, Original Song']];
  var GR = [['g-best-score-soundtrack-for-visual-media', 'Grammy, Score Soundtrack for Visual Media'], ['g-best-instrumental-composition', 'Grammy, Instrumental Composition'], ['g-best-contemporary-classical-composition', 'Grammy, Contemporary Classical Composition'], ['g-best-musical-theater-album', 'Grammy, Musical Theater Album'], ['g-best-orchestral-performance', 'Grammy, Orchestral Performance'], ['g-best-classical-album-until-2011', 'Grammy, Classical Album']];
  var yt = function (q) { return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q); }, sp = function (q) { return 'https://open.spotify.com/search/' + encodeURIComponent(q); };
  var ext = 'target="_blank" rel="noopener noreferrer"';
  function musicalsFor(c) {
    var D = window.LLL_MUSICAL_DOSSIER || {}, TM = window.LLL_MUSICAL_TEAMS || {}, M = window.LLL_MUSICALS || [], out = [];
    var ids = Object.keys(TM).length ? Object.keys(TM) : Object.keys(D);
    ids.forEach(function (id) { var t = TM[id] ? [TM[id].music, TM[id].lyrics] : (D[id].team || []); if (norm((t[0] || '') + ' ' + (t[1] || '')).indexOf(norm(c.match[0])) >= 0) { var m = M.filter(function (x) { return x.id === id; })[0]; if (m) out.push(m.title); } });
    return out;
  }
  function trophy(id, icon, t, sub) { if (!X.hasTrophy(id)) X.addTrophy({ id: id, kind: 'listening', icon: icon, title: t, sub: sub }); }
  function seen(id) { var s = X.load(); s.rooms = s.rooms || {}; var r = s.rooms.listening = s.rooms.listening || {}; r.c = r.c || []; if (r.c.indexOf(id) < 0) { r.c.push(id); X.save(); } trophy('listen-first', '🎧', 'First listen', 'Listening Room'); if (r.c.length >= window.LLL_COMPOSERS.length) trophy('listen-all', '🎼', 'Full programme', 'All composer cards opened'); }
  function card(c) {
    var os = [], gr = [];
    OSC.forEach(function (o) { var k = cat('oscars', o[0]); if (k) credits(k.rows, c.match).forEach(function (r) { os.push(r[0] + ' · ' + o[1] + ' · ' + r[3]); }); });
    GR.forEach(function (o) { var k = cat('grammys', o[0]); if (k) credits(k.rows, c.match).forEach(function (r) { gr.push(r[0] + ' · ' + o[1] + ' · ' + r[3]); }); });
    var mu = musicalsFor(c), co = by[c.cn];
    var list = function (a, none) { return a.length ? '<details><summary>' + a.length + ' in our records</summary><ul>' + a.sort().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>' : '<p>' + none + '</p>'; };
    return '<details class="lllx-card snd-card" data-id="' + c.id + '"><summary><strong>' + esc(c.n) + '</strong>' + (co ? ' · ' + co.flag : '') + '</summary><p>' + esc(c.what) + (co ? ' <a href="countries.html#' + c.cn + '">' + esc(co.name) + '</a>' : '') + '</p>' +
      '<h4>Oscars (wins)</h4>' + list(os, 'No Oscar win in our records.') + '<h4>Grammys (wins, selected categories)</h4>' + list(gr, 'No win in the Grammy categories we checked. Other Grammy categories are not covered here.') +
      '<h4>Musicals</h4><p>' + (mu.length ? mu.map(function (t) { return '<a href="musicals.html">' + esc(t) + '</a>'; }).join(' · ') : 'None among the musicals in our Musicals wing.') + '</p>' +
      '<p class="snd-links"><a class="st-btn" ' + ext + ' href="' + yt(c.n + ' official') + '">▶ Search YouTube</a> <a class="st-btn" ' + ext + ' href="' + sp(c.n) + '">♫ Search Spotify</a></p></details>';
  }
  function quiz() {
    var k = cat('oscars', 'original-score'), rows = k ? k.rows.filter(function (r) { return r[0] >= 1960 && r[3]; }) : [];
    return { rows: rows };
  }
  var Q = quiz(), qn = 0, qs = 0, cur = null, lock = false;
  function shuffle(a) { return a.slice().sort(function () { return Math.random() - .5; }); }
  function ask() {
    var q = root.querySelector('#snd-q'), o = root.querySelector('#snd-o'), m = root.querySelector('#snd-m');
    if (qn >= 5) { m.textContent = 'You scored ' + qs + ' / 5.' + (qs >= 4 ? ' Trophy added.' : ''); trophy('listen-quiz', '🎯', 'Name that score', 'Listening Room'); if (qs >= 4) trophy('listen-ace', '🏅', 'Golden ear', qs + ' / 5'); q.textContent = ''; o.innerHTML = ''; return; }
    lock = false; cur = Q.rows[Math.floor(Math.random() * Q.rows.length)];
    var pool = Q.rows.map(function (r) { return r[2]; }).filter(function (x, i, a) { return a.indexOf(x) === i && x !== cur[2]; });
    q.textContent = 'Round ' + (qn + 1) + ' of 5. Who won the Oscar for Best Original Score at the ' + cur[0] + ' ceremony, for “' + cur[3] + '”?'; m.textContent = '';
    o.innerHTML = shuffle(shuffle(pool).slice(0, 3).concat([cur[2]])).map(function (x) { return '<button type="button" class="st-btn" data-a="' + esc(x) + '">' + esc(x) + '</button>'; }).join('');
  }
  root.innerHTML = '<p class="st-note" id="snd-disc">We host no audio. Every listening link opens a third-party site (YouTube, Spotify or IMSLP) in a new tab; availability and rights vary by region.</p>' +
    '<h2>Composer cards</h2><div class="snd-grid">' + window.LLL_COMPOSERS.map(card).join('') + '</div>' +
    '<h2>Instrument family guide</h2><div class="snd-grid">' + window.LLL_INSTRUMENTS.map(function (i) { return '<div class="lllx-card"><strong>' + esc(i.n) + '</strong><br><small>' + esc(i.list) + '</small><p>' + esc(i.how) + '</p><p>' + esc(i.role) + '</p></div>'; }).join('') + '</div>' +
    '<h2>Leitmotif: a theme with a job</h2><div class="lllx-card"><p>' + esc(window.LLL_LEITMOTIF.def) + '</p><ul>' + window.LLL_LEITMOTIF.examples.map(function (e) { return '<li><strong>' + esc(e.t) + '</strong>: ' + esc(e.d) + ' <a ' + ext + ' href="' + yt(e.q) + '">Search YouTube</a></li>'; }).join('') + '</ul></div>' +
    '<h2>Public-domain classics (IMSLP)</h2><div class="lllx-card"><p>The International Music Score Library Project hosts scores of many public-domain works. Copyright terms differ by country, so check IMSLP’s notes.</p><p>' + window.LLL_PD_CLASSICS.map(function (p) { return '<a class="st-btn" ' + ext + ' href="https://imslp.org/index.php?search=' + encodeURIComponent(p[1]) + '">' + esc(p[0]) + '</a>'; }).join(' ') + '</p></div>' +
    '<h2>Name that score</h2><div class="lllx-card"><p id="snd-q"></p><div class="st-bar" id="snd-o"></div><p id="snd-m" role="status"></p><button type="button" class="st-btn" id="snd-go">Start a 5-round quiz</button></div>';
  root.addEventListener('toggle', function (e) { if (e.target.classList.contains('snd-card') && e.target.open) seen(e.target.dataset.id); }, true);
  root.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'snd-go') { qn = 0; qs = 0; ask(); } else if (b.dataset.a && !lock) { lock = true; var ok = b.dataset.a === cur[2]; if (ok) qs++; qn++; root.querySelector('#snd-m').textContent = ok ? '✅ Correct' : '❌ It was ' + cur[2]; setTimeout(ask, 1200); } });
})();
