/* People Registry (Wing 00): one page per person across every personal profile on the site. Every result is a link. */
(function () {
  'use strict';
  var R = window.LLL_PEOPLE, root = document.getElementById('pp-root'); if (!R || !root) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fold = function (s) { try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { } return s.toLowerCase(); };
  var KIND = { f1: ['Formula 1 driver', 'pp-f1'], ath: ['Athlete Hall', 'pp-ath'], chef: ['Chef', 'pp-chef'], mc: ['MasterChef judge', 'pp-chef'], nobel: ['Nobel laureate', 'pp-nobel'], mem: ['In Memoriam 2026', 'pp-mem'], nhl: ['NHL record holder', 'pp-ath'], oscar: ['Oscar nominee', 'pp-osc'], elem: ['Element discoverer', 'pp-nobel'] };
  var GROUP = [['', 'Everyone'], ['rich', 'Full profiles'], ['f1', 'Formula 1'], ['ath', 'Athletes'], ['chef', 'Chefs'], ['nobel', 'Nobel laureates'], ['oscar', 'Oscar nominees'], ['mem', 'In Memoriam'], ['nhl', 'NHL record holders'], ['elem', 'Element discoverers'], ['multi', 'More than one role']];
  var ROOM = { moto: 'motogp.html', wrc: 'world-rally.html', tdf: 'tour-de-france.html', nba: 'nba.html', mlb: 'mlb.html', nfl: 'nfl.html', nhl: 'nhl.html', pl: 'premier-league.html', boxing: 'boxing-championship.html', f1: 'f1.html' };
  var NOBEL_PAGE = function (t) { return /Peace/.test(t) ? 'nobel-peace-history.html' : 'nobel-science-history.html'; };
  var kinds = function (r) { var s = {}; r[2].forEach(function (x) { s[x[0]] = 1; }); if (s.f1) delete s.ath; return Object.keys(s); };
  var IDX = R.map(function (r) { return fold(r[1]); }), FIG = [];
  /* stage names, birth names and nicknames join the search the first time the box is used */
  function aliases(done) { if (aliases.on) return; aliases.on = 1; var s = document.createElement('script'); s.src = 'registry/names/figures.js'; s.onload = function () { var N = window.LLL_LEGAL_NAMES, X = window.LLL_RIX.figures, names = X.rows.a.split('\n'), at = {}; R.forEach(function (r, i) { at[fold(r[1])] = i; }); names.forEach(function (n, i) { var x = (X.x['a' + i] || []).join(' ').replace(/\|/g, ' '), k = fold(n); if (at[k] != null) IDX[at[k]] += ' ' + fold(x); else FIG.push([k + ' ' + fold(x), n, N[n] || {}]); }); done(); }; s.onerror = function () { aliases.on = 0; }; document.head.appendChild(s); }
  var BY = {}; R.forEach(function (r, i) { BY[r[0]] = i; });
  /* Rich profiles (people-rich-index.js + 64 lazy shards people-rich-NN.js, adapted from English Wikipedia) */
  var RX = window.LLL_PEOPLE_RICH_IDX || {}, RN = window.LLL_PEOPLE_RICH_N || 64, NRICH = Object.keys(RX).length;
  function shard(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h % RN; }
  var st = { q: '', g: '', letter: '', shown: 48 };
  var $ = function (i) { return document.getElementById(i); };
  root.innerHTML = '<p class="pp-lead">' + R.length.toLocaleString() + ' people in one registry' + (NRICH ? ', ' + NRICH.toLocaleString() + ' of them with a full profile adapted from their English Wikipedia article' : '') + '. Drivers, athletes, chefs, Nobel laureates, Oscar nominees and the 2026 In Memoriam list are merged here so that each person has a single page that links to every profile they have on the site. Search a name; every result opens that person.</p>' +
    '<div id="pp-view"></div><div id="pp-list-wrap"><div class="pp-bar"><label>Search<input type="search" id="pp-q" placeholder="Name, e.g. Hamilton, Dylan, Ramsay"></label><div class="pp-chips" id="pp-g" role="group" aria-label="Role"></div></div><div class="pp-az" id="pp-az" aria-label="Jump to letter"></div><p id="pp-sum" role="status" aria-live="polite"></p><div class="pp-grid" id="pp-grid"></div><p class="pp-more"><button type="button" class="pp-btn" id="pp-m">Show more</button></p></div>' +
    '<p class="pp-fine">People are merged by exact name, and only where the same person is verified. Two different people with the same name (for example a racing driver and a film editor) stay on separate pages, each marked with its role. Sources: F1DB (CC BY 4.0), the Lab\'s Athlete Hall, Michelin chef and MasterChef lists, Nobel laureate records, the In Memoriam 2026 list and the Academy Awards dataset (DLu/oscar_data, BSD 2-Clause).</p>';
  $('pp-g').innerHTML = GROUP.map(function (g) { return '<button type="button" class="pp-chip" data-g="' + g[0] + '" aria-pressed="' + (g[0] === '') + '">' + g[1] + '</button>'; }).join('');
  $('pp-az').innerHTML = '<button type="button" class="pp-az-b" data-l="" aria-pressed="true">All</button>' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (l) { return '<button type="button" class="pp-az-b" data-l="' + l + '" aria-pressed="false">' + l + '</button>'; }).join('');
  function match() {
    var q = fold(st.q.trim()), toks = q ? q.split(/\s+/) : [], out = [];
    for (var i = 0; i < R.length; i++) {
      var r = R[i], k = kinds(r);
      if (st.g === 'rich') { if (!(r[0] in RX)) continue; } else if (st.g === 'multi') { if (k.length < 2) continue; } else if (st.g && k.indexOf(st.g) < 0 && !(st.g === 'ath' && r[2].some(function (x) { return x[0] === 'ath'; }))) continue;
      if (st.letter && fold(r[1]).charAt(0).toUpperCase() !== st.letter) continue;
      var ok = true; for (var t = 0; t < toks.length; t++) if (IDX[i].indexOf(toks[t]) < 0) { ok = false; break; } if (ok) out.push(i);
    }
    if (q) out.sort(function (a, b) { return (IDX[a].indexOf(q) === 0 ? 0 : 1) - (IDX[b].indexOf(q) === 0 ? 0 : 1) || kinds(R[b]).length - kinds(R[a]).length; });
    return out;
  }
  function badges(r) { return kinds(r).map(function (k) { return '<span class="pp-b ' + KIND[k][1] + '">' + KIND[k][0] + '</span>'; }).join(''); }
  function draw() {
    var m = match(); $('pp-sum').textContent = m.length.toLocaleString() + ' ' + (m.length === 1 ? 'person' : 'people') + (m.length > st.shown ? ', showing the first ' + st.shown : '') + '.';
    $('pp-grid').innerHTML = m.slice(0, st.shown).map(function (i) { var r = R[i]; return '<a class="pp-card" href="#p/' + esc(r[0]) + '" data-s="' + esc(r[0]) + '"><strong>' + esc(r[1]) + '</strong>' + (RX[r[0]] ? '<em class="pp-desc">' + esc(RX[r[0]]) + '</em>' : '') + '<span class="pp-bs">' + badges(r) + '</span><small>' + esc(r[2][0][2]) + '</small></a>'; }).join('') || '<p class="pp-none">No one matches. Try a shorter name.</p>';
    var fq = fold(st.q.trim()), fg = fq.length > 1 && !st.g && !st.letter ? FIG.filter(function (f) { return fq.split(/\s+/).every(function (w) { return (' ' + f[0]).indexOf(' ' + w) >= 0; }); }).slice(0, 12) : [];
    if (fg.length) { $('pp-grid').insertAdjacentHTML('afterbegin', fg.map(function (f) { var o = f[2]; return '<a class="pp-card pp-fig" href="https://en.wikipedia.org/wiki/' + esc(encodeURIComponent(f[1].replace(/ /g, '_'))) + '" target="_blank" rel="noopener noreferrer"><strong>' + esc(f[1]) + '</strong>' + (o.l ? '<span class="pp-leg">Birth / legal name: ' + esc(o.l) + '</span>' : '') + (o.o ? '<em class="pp-desc">' + esc(o.o) + '</em>' : '') + '<span class="pp-bs"><span class="pp-b">Named in the Lab</span></span></a>'; }).join('')); $('pp-sum').textContent = (m.length + fg.length).toLocaleString() + (m.length + fg.length === 1 ? ' person.' : ' people.'); }
    $('pp-m').style.display = m.length > st.shown ? '' : 'none';
  }
  var t; $('pp-q').addEventListener('focus', function () { aliases(draw); }); $('pp-q').placeholder = 'Known, stage or birth name, e.g. Bruno Mars';
  $('pp-q').addEventListener('input', function () { aliases(draw); clearTimeout(t); var v = this.value; t = setTimeout(function () { st.q = v; st.shown = 48; draw(); }, 120); });
  $('pp-g').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; st.g = b.dataset.g; st.shown = 48; [].forEach.call($('pp-g').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
  $('pp-az').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (!b) return; st.letter = b.dataset.l; st.shown = 48; [].forEach.call($('pp-az').children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); draw(); });
  $('pp-m').addEventListener('click', function () { st.shown += 96; draw(); });
  /* ---- person page ---- */
  var oscLoaded = null;
  function withOsc(cb) {
    if (window.LLL_OSCARS) return cb(); if (oscLoaded) { oscLoaded.push(cb); return; } oscLoaded = [cb];
    var s = document.createElement('script'); s.src = 'oscars-ledger-data.js'; s.onload = s.onerror = function () { var q = oscLoaded; oscLoaded = null; q.forEach(function (f) { f(); }); }; document.head.appendChild(s);
  }
  var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var longDate = function (s) { var m = String(s || '').match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/); if (!m) return esc(s); return (m[3] ? +m[3] + ' ' : '') + (m[2] ? MN[+m[2] - 1] + ' ' : '') + m[1]; };
  /* Born and died, from people-dates.js; nothing is guessed, so anyone without a verified date shows Not in the People dates file */
  function dates(slug) {
    var d = (window.LLL_PEOPLE_DATES || {})[slug] || {};
    if (!d.b && !d.d) return '';
    return '<dl class="pp-dates">' + (d.b ? '<div><dt>Born</dt><dd>' + longDate(d.b) + '</dd></div>' : '') + (d.d ? '<div><dt>Died</dt><dd>' + longDate(d.d) + '</dd></div>' : '') + '</dl>' + (d.q ? '<p class="pp-dsrc">Dates from <a href="https://www.wikidata.org/wiki/' + esc(d.q) + '" target="_blank" rel="noopener noreferrer">Wikidata ' + esc(d.q) + ' ↗</a>, read 15 December 2026.</p>' : '');
  }
  function photo(file, alt, cap) {
    var has = !window.lllImageExists || window.lllImageExists(file);
    return '<figure class="myr-fig"><div class="frame">' + (has ? '<img src="' + esc(file) + '" alt="' + esc(alt) + '" loading="lazy" onerror="this.onerror=null;this.parentNode.innerHTML=\'<div class=ph></div>\'">' : '<div class="ph"></div>') + '</div>' + (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>';
  }
  function block(b, name) {
    if (b[0] === 'r') return '<dl class="myr-rows">' + b[1].map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (b[0] === 'p') return '<p>' + esc(b[1]) + '</p>';
    if (b[0] === 'i') return '<div class="myr-item"><h4>' + esc(b[1]) + '</h4><p>' + esc(b[2]) + '</p></div>';
    if (b[0] === 'f') return photo(b[2], name, b[1]);
    return '';
  }
  var richLoading = {};
  function withRich(slug, cb) {
    var have = (window.LLL_PEOPLE_RICH || {})[slug]; if (have) return cb(have);
    var n = shard(slug), f = 'people-rich-' + (n < 10 ? '0' : '') + n + '.js';
    var done = function () { cb((window.LLL_PEOPLE_RICH || {})[slug] || null); };
    if (richLoading[f]) { richLoading[f].push(done); return; }
    richLoading[f] = [done];
    var s = document.createElement('script'); s.src = f;
    s.onload = s.onerror = function () { var q = richLoading[f]; delete richLoading[f]; q.forEach(function (g) { g(); }); };
    document.head.appendChild(s);
  }
  function richHtml(P, name) {
    var secs = P.sec || [];
    var toc = secs.length > 2 ? '<nav class="myr-toc" aria-label="Profile sections">' + secs.map(function (s, i) { return '<button type="button" data-go="ppr-s' + i + '">' + esc(s[0]) + '</button>'; }).join('') + '</nav>' : '';
    return toc + secs.map(function (s, i) { return '<section class="myr-sec" id="ppr-s' + i + '" style="--i:' + i + '"><h3>' + esc(s[0]) + '</h3>' + s[1].map(function (b) { return block(b, name); }).join('') + '</section>'; }).join('') +
      '<p class="myr-cite">Adapted from the English Wikipedia article <a href="' + esc(P.src) + '" target="_blank" rel="noopener noreferrer">' + esc(P.title) + '</a> (CC BY-SA 4.0)' + (P.mod ? ', revision of ' + esc(P.mod) : '') + ', read 23 December 2026. Personal-life, legal and controversy sections are not reproduced.</p>';
  }
  function person(slug) {
    var i = BY[slug]; if (i == null) { $('pp-view').innerHTML = ''; $('pp-list-wrap').hidden = false; return; }
    var r = R[i], h = '<p class="pp-back"><a class="pp-btn" href="#" data-back="1">← All people</a></p><article class="pp-person"><h2 tabindex="-1">' + esc(r[1]) + '</h2>' + (RX[r[0]] ? '<p class="pp-desc pp-desc-l">' + esc(RX[r[0]]) + '</p>' : '') + '<p class="pp-bs">' + badges(r) + '</p>' + dates(r[0]) + (r[0] in RX ? '<div class="pp-rich myr-body" data-rich="' + esc(r[0]) + '" aria-live="polite"><p class="pp-rich-wait">Opening the full profile…</p></div><h3 class="pp-onlab">On the Lab</h3>' : '');
    r[2].forEach(function (x) {
      var k = x[0], link = '', what = KIND[k][0];
      if (k === 'f1') link = '<a class="pp-btn pp-go" href="f1.html#db/d/' + encodeURIComponent(x[1]) + '">Full F1 career profile</a> <span>Season table, career firsts, all-time record places, teammate head-to-heads, every Grand Prix.</span>';
      else if (k === 'ath') { var a = x[1].split('|'), room = ROOM[a[0]] || 'sports.html'; link = '<a class="pp-btn pp-go" href="' + room + (a[0] === 'boxing' ? '' : '?ath=' + encodeURIComponent(a[0]) + '&name=' + encodeURIComponent(a[1])) + '">Open personal card</a> <span>Opens the full-screen profile card in its sport room.</span>'; }
      else if (k === 'chef') link = '<a class="pp-btn pp-go" href="michelin.html?chef=' + encodeURIComponent(x[1]) + '">Open in the Michelin room</a> <span>Wing 09 · At the Table.</span><div class="pp-chef-d" data-chef="' + esc(x[1]) + '">Loading chef dossier…</div>';
      else if (k === 'mc') link = '<a class="pp-btn pp-go" href="michelin.html">Open the Michelin room</a> <span>MasterChef judges sit with the chefs.</span>';
      else if (k === 'nobel') link = '<a class="pp-btn pp-go" href="' + NOBEL_PAGE(x[2]) + '">Open the Nobel hall</a> <span>Prize category and year are listed in the summary.</span>';
      else if (k === 'nhl') link = '<a class="pp-btn pp-go" href="nhl.html#nhl-records">Open the NHL room</a> <span>Career records and the Stanley Cup ledger.</span>';
      else if (k === 'mem') link = '<a class="pp-btn pp-go" href="in-memoriam.html">Open In Memoriam 2026</a>';
      else if (k === 'elem') link = x[1].split(',').map(function (sym) { return '<a class="pp-btn pp-go" href="periodic-table.html#' + encodeURIComponent(sym) + '">Open ' + esc(sym) + ' in the Periodic Table</a>'; }).join(' ');
      else if (k === 'oscar') link = '<a class="pp-btn pp-go" href="oscars-ledger.html#q=' + encodeURIComponent(r[1]) + '">Open in the Academy Awards ledger</a><div class="pp-osc-t" data-osc="' + esc(r[1]) + '">Loading nominations…</div>';
      h += '<section class="pp-sec ' + KIND[k][1] + '"><h3>' + what + '</h3><p>' + esc(x[2]) + '</p><p class="pp-act">' + link + '</p></section>';
    });
    $('pp-view').innerHTML = h + '</article>'; $('pp-list-wrap').hidden = true; var hh = $('pp-view').querySelector('h2'); if (hh) hh.focus(); window.scrollTo(0, 0);
    var rb = $('pp-view').querySelector('[data-rich]');
    if (rb) withRich(slug, function (P) {
      if (!rb.isConnected) return;
      if (!P) { rb.remove(); var ol = $('pp-view').querySelector('.pp-onlab'); if (ol) ol.remove(); return; }
      rb.innerHTML = richHtml(P, r[1]);
      if (P.sec && P.sec[0] && P.sec[0][1].some(function (b) { return b[0] === 'r' && b[1].some(function (x) { return x[0] === 'Born'; }); })) { var pd = $('pp-view').querySelector('.pp-dates'); if (pd) pd.remove(); var ps = $('pp-view').querySelector('.pp-dsrc'); if (ps) ps.remove(); }
    });
    var cd = $('pp-view').querySelector('[data-chef]'); if (cd && window.LLL_CHEF_DOSSIER) window.LLL_CHEF_DOSSIER(cd);
    var o = $('pp-view').querySelector('[data-osc]');
    if (o) withOsc(function () {
      var D = window.LLL_OSCARS, nm = fold(o.dataset.osc), rows = D ? D.rows.filter(function (x) { return fold(x[5]).indexOf(nm) >= 0; }) : [];
      rows.sort(function (a, b) { return a[0] - b[0]; });
      o.innerHTML = rows.length ? '<table class="pp-t"><thead><tr><th>Ceremony</th><th>Category</th><th>Film</th><th>Result</th></tr></thead><tbody>' + rows.map(function (x) { return '<tr class="' + (x[6] ? 'pp-win' : '') + '"><td data-l="Ceremony"><a href="oscars-ledger.html#c=' + x[0] + '">' + x[0] + ' · ' + esc(D.ceremonies[x[0]]) + '</a></td><td data-l="Category">' + esc(D.cats[x[1]].toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); })) + '</td><td data-l="Film"><a href="oscars-ledger.html#q=' + encodeURIComponent(x[4]) + '">' + esc(x[4] || '') + '</a></td><td data-l="Result">' + (x[6] ? '<b>Winner</b>' : 'Nominee') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p>No Oscar nominations are filed under this name in the ledger.</p>';
    });
  }
  function route() { var m = /^#p\/(.+)$/.exec(location.hash), qm = /^#q\/(.+)$/.exec(location.hash); if (qm) { st.q = decodeURIComponent(qm[1]); $('pp-q').value = st.q; st.shown = 48; draw(); $('pp-view').innerHTML = ''; $('pp-list-wrap').hidden = false; } else if (m) person(decodeURIComponent(m[1])); else { $('pp-view').innerHTML = ''; $('pp-list-wrap').hidden = false; } }
  root.addEventListener('click', function (e) { var g = e.target.closest('[data-go]'); if (g) { var t = document.getElementById(g.getAttribute('data-go')); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; } if (e.target.closest('[data-back]')) { e.preventDefault(); history.pushState(null, '', location.pathname); route(); } });
  window.addEventListener('hashchange', route); draw(); route();
})();
