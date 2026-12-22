(function () {
  'use strict';
  var X = window.LLLX, S = window.LLL_SCRIPTS || [], T = window.LLL_SCRIPT_TYPES || {}, G = window.LLL_GREETINGS || [], esc = X.esc;
  var CN = typeof COUNTRIES !== 'undefined' ? COUNTRIES : [], byCode = {}; CN.forEach(function (c) { byCode[c.code] = c; });
  var root = document.getElementById('lang-root'), sel = S[0].id;
  function trophy(id, icon, t, sub) { if (!X.hasTrophy(id)) X.addTrophy({ id: id, kind: 'language', icon: icon, title: t, sub: sub }); }
  function seen() { var s = X.load(); s.rooms = s.rooms || {}; var r = s.rooms.languages = s.rooms.languages || {}; r.seen = r.seen || []; return { r: r, s: s }; }
  function detail(id) {
    var d = S.filter(function (x) { return x.id === id; })[0], dir = d.dir === 'rtl' ? ' dir="rtl"' : '';
    var cs = d.cn.filter(function (c) { return byCode[c]; });
    var o = seen(); if (o.r.seen.indexOf(id) < 0) { o.r.seen.push(id); X.save(); }
    if (o.r.seen.length >= S.length) trophy('lang-all', '🔤', 'Polyglot of scripts', 'All ' + S.length + ' writing systems viewed'); else trophy('lang-first', '🔤', 'First script', 'Languages & Writing Systems Lab');
    return '<h3>' + esc(d.n) + ' <small>· ' + esc(d.type) + '</small></h3><p>' + esc(d.how) + '</p><div class="lg-samples"><div><small>Greeting (' + esc(d.lang) + ')</small><p class="lg-big"' + dir + '>' + esc(d.hello) + '</p><small>' + esc(d.say) + '</small></div>' + (d.name ? '<div><small>“Lazer Learning Lab”</small><p class="lg-big"' + dir + '>' + esc(d.name) + '</p><small>' + esc(d.note) + '</small></div>' : '<div><small>Languages in our greetings atlas written in ' + esc(d.n.split(' (')[0]) + '</small><p>' + (G.filter(function (g) { return g[1] === d.id; }).map(function (g) { return esc(g[0]); }).join(', ') || 'Only ' + esc(d.lang) + ' in this lab') + '</p></div>') + '</div>' +
      '<p><strong>Atlas countries using it</strong> (selected, not a complete list' + (d.more ? '; Latin is used almost worldwide' : '') + '): ' + (cs.length ? cs.map(function (c) { return '<a href="countries.html#' + c + '">' + byCode[c].flag + ' ' + esc(byCode[c].name) + '</a>'; }).join(' · ') : 'Not in the language file') + '</p>';
  }
  function gtable(q) {
    q = (q || '').toLowerCase(); var nm = {}; S.forEach(function (d) { nm[d.id] = d; });
    var rows = G.filter(function (g) { var d = nm[g[1]]; return !q || (g[0] + ' ' + (d ? d.n : '') + ' ' + g[2]).toLowerCase().indexOf(q) >= 0; });
    return rows.length ? '<table><thead><tr><th scope="col">Language</th><th scope="col">Script</th><th scope="col">Greeting</th><th scope="col">Say it</th></tr></thead><tbody>' + rows.map(function (g) { var d = nm[g[1]] || {}; return '<tr><td>' + esc(g[0]) + '</td><td><button type="button" class="lg-sl" data-id="' + esc(g[1]) + '">' + esc((d.n || g[1]).split(' (')[0]) + '</button></td><td class="lg-gw"' + (d.dir === 'rtl' ? ' dir="rtl"' : '') + '>' + esc(g[2]) + '</td><td>' + esc(g[3]) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p>No language matches. Try another name.</p>';
  }
  function render() {
    var sn = seen().r.seen;
    root.innerHTML = '<div class="st-bar" role="tablist" aria-label="Writing systems">' + S.map(function (d) { return '<button type="button" class="st-btn' + (d.id === sel ? ' on' : '') + '" data-id="' + d.id + '" role="tab" aria-selected="' + (d.id === sel) + '">' + (sn.indexOf(d.id) >= 0 ? '✓ ' : '') + esc(d.n.split(' (')[0]) + '</button>'; }).join('') + '</div><div class="lllx-card" id="lg-detail" aria-live="polite">' + detail(sel) + '</div>' +
      '<h2>How the kinds of writing system differ</h2><div class="lg-types">' + Object.keys(T).map(function (k) { return '<div class="lllx-card"><strong>' + k + '</strong><br>' + esc(T[k].split(': ')[1]) + '<br><small>' + S.filter(function (d) { return d.type === k; }).map(function (d) { return esc(d.n.split(' (')[0]); }).join(', ') + '</small></div>'; }).join('') + '</div>' +
      '<h2>Greetings atlas</h2><div class="lllx-card"><p>' + G.length + ' languages across ' + S.length + ' writing systems. These are common everyday greetings; spelling, formality and regional use vary, and most languages have several.</p><label for="lg-gs">Find a language or script</label> <input id="lg-gs" type="search" placeholder="e.g. Swahili, Cyrillic, Thai" autocomplete="off"><div class="lg-greet" id="lg-gt">' + gtable('') + '</div></div>' +
      '<h2>Match the script</h2><div class="lllx-card"><p id="lg-q"></p><div class="st-bar" id="lg-o"></div><p id="lg-m" role="status"></p><button type="button" class="st-btn" id="lg-go">Start a 5-round game</button></div>';
  }
  var rounds = 0, score = 0, cur = null, lock = false;
  function shuffle(a) { return a.slice().sort(function () { return Math.random() - .5; }); }
  function ask() {
    if (rounds >= 5) { var m = 'You got ' + score + ' / 5.'; trophy('lang-game', '🎯', 'Script spotter', 'Match the script'); if (score >= 4) { trophy('lang-ace', '🏅', 'Script ace', score + ' / 5'); m += ' Trophy added.'; } root.querySelector('#lg-m').textContent = m; root.querySelector('#lg-o').innerHTML = ''; root.querySelector('#lg-q').textContent = ''; return; }
    lock = false; cur = S[Math.floor(Math.random() * S.length)];
    var opts = shuffle(S.filter(function (x) { return x.id !== cur.id; })).slice(0, 3).concat([cur]);
    root.querySelector('#lg-q').innerHTML = 'Round ' + (rounds + 1) + ' of 5. Which writing system is this? <span class="lg-big"' + (cur.dir === 'rtl' ? ' dir="rtl"' : '') + '>' + esc(cur.hello) + '</span>';
    root.querySelector('#lg-o').innerHTML = shuffle(opts).map(function (o) { return '<button type="button" class="st-btn" data-a="' + o.id + '">' + esc(o.n.split(' (')[0]) + '</button>'; }).join(''); root.querySelector('#lg-m').textContent = '';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) { sel = b.dataset.id; render(); var t = root.querySelector('.st-bar [data-id="' + sel + '"]'); if (t) t.focus(); if (b.classList.contains('lg-sl')) root.querySelector('#lg-detail').scrollIntoView({ block: 'nearest' }); }
    else if (b.id === 'lg-go') { rounds = 0; score = 0; ask(); }
    else if (b.dataset.a && !lock) { lock = true; var ok = b.dataset.a === cur.id; if (ok) score++; rounds++; root.querySelector('#lg-m').textContent = ok ? '✅ Correct' : '❌ It was ' + cur.n; setTimeout(ask, 1100); }
  });
  root.addEventListener('input', function (e) { if (e.target.id === 'lg-gs') root.querySelector('#lg-gt').innerHTML = gtable(e.target.value); });
  render();
})();
