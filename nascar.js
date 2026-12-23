/* NASCAR Championship room (Wing 19). Small data (eras, formats, rules, tracks, cars) comes with the page in
   nascar-data.js; the champion and race-winner ledgers (nascar-ledgers.js) load only when one of the two ledger
   sections comes near the screen, or when a tab in them is pressed. Blank fields are left out, never labelled. */
(function () {
  'use strict';
  var D = window.LLL_NASCAR; if (!D) return;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paras = function (xs) { return (xs || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); };
  var SER = [['cup', 'Cup Series'], ['oreilly', "O'Reilly Auto Parts Series"], ['truck', 'Truck Series']];
  var RACES = [['daytona', 'Daytona 500'], ['c600', 'Coca-Cola 600'], ['s500', 'Southern 500'], ['b400', 'Brickyard 400']];

  /* ---- firsts strip ---- */
  $('nc-firsts').innerHTML = D.hist.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');

  /* ---- series cards: names timeline + leaders (counted from the ledgers by prep_nascar.py) ---- */
  $('nc-cards').innerHTML = SER.map(function (s) {
    var k = s[0], names = D.names[k], sm = D.summary[k];
    var lead = function (xs, n) { return xs.slice(0, n).map(function (p) { return '<li><span>' + esc(p[0]) + '</span><b>' + p[1] + '</b></li>'; }).join(''); };
    return '<article class="nc-card nc-' + k + '"><h3>' + esc(s[1]) + '</h3>' +
      '<p class="nc-fine">' + D.counts[k] + ' seasons in the ledger, ' + names[0][0].slice(0, 4) + ' to 2026</p>' +
      '<dl class="nc-ends"><div><dt>First champion</dt><dd>' + esc(sm.first[1]) + ' <small>' + sm.first[0] + '</small></dd></div>' +
      '<div><dt>2026 champion</dt><dd>' + esc(sm.last[1]) + ' <small>' + esc([sm.last[2], sm.last[3]].filter(Boolean).join(', ')) + '</small></dd></div></dl>' +
      '<ol class="nc-names">' + names.map(function (n) { return '<li><time>' + esc(n[0]) + '</time> ' + esc(n[1]) + '</li>'; }).join('') + '</ol>' +
      '<div class="nc-two"><div><h4>Most titles: drivers</h4><ol class="nc-lb">' + lead(sm.drivers, 4) + '</ol></div>' +
      '<div><h4>Most titles: makes</h4><ol class="nc-lb">' + lead(sm.makes, 4) + '</ol></div></div>' +
      '<details class="nc-quote"><summary>What the articles say about the names</summary>' + paras(D.names_src[k]) + '</details></article>';
  }).join('');

  /* ---- lazy ledgers ---- */
  var L = null, waiting = [];
  function need(fn) {
    if (L) return fn();
    waiting.push(fn);
    if (waiting.length > 1) return;
    var s = document.createElement('script'); s.src = 'nascar-ledgers.js';
    s.onload = function () { L = window.LLL_NASCAR_LEDGERS || {}; var q = waiting; waiting = []; q.forEach(function (f) { f(); }); };
    s.onerror = function () { waiting = []; ['nc-ledger', 'nc-race'].forEach(function (id) { $(id).innerHTML = '<p class="nc-wait">The ledgers could not load. Reload the page to try again.</p>'; }); };
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); need(function () { champ(); race(); }); } }, { rootMargin: '700px 0px' });
    io.observe($('nc-champ')); io.observe($('nc-crown'));
  } else need(function () { champ(); race(); });

  function tabs(el, list, cur, attr) {
    el.innerHTML = list.map(function (t) { var on = t[0] === cur; return '<button type="button" role="tab" ' + attr + '="' + t[0] + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + esc(t[1]) + '</button>'; }).join('');
  }
  function arrows(el, attr, go) {
    el.addEventListener('click', function (e) { var b = e.target.closest('[' + attr + ']'); if (b) go(b.getAttribute(attr)); });
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var bs = [].slice.call(el.querySelectorAll('[' + attr + ']')), i = bs.indexOf(document.activeElement); if (i < 0) return;
      var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; go(n.getAttribute(attr)); el.querySelector('[' + attr + '="' + n.getAttribute(attr) + '"]').focus(); e.preventDefault();
    });
  }
  function wrap(label, head, body) {
    return '<div class="rm-tablewrap nc-tw" tabindex="0" role="region" aria-label="' + esc(label) + ', scrolls sideways"><table><thead><tr>' +
      head.map(function (h) { return '<th scope="col">' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }
  var cell = function (v, c) { return '<td' + (c ? ' class="' + c + '"' : '') + '>' + (v == null ? '' : esc(v)) + '</td>'; };

  /* ---- champions ---- */
  var curS = 'cup', q = '';
  tabs($('nc-stabs'), SER, curS, 'data-s');
  arrows($('nc-stabs'), 'data-s', function (k) { curS = k; tabs($('nc-stabs'), SER, curS, 'data-s'); need(champ); });
  var qt; $('nc-q').addEventListener('input', function () { clearTimeout(qt); var v = this.value; qt = setTimeout(function () { q = v.trim().toLowerCase(); need(champ); }, 120); });
  function champ() {
    var rows = L[curS] || [], name = SER.filter(function (s) { return s[0] === curS; })[0][1];
    var hit = function (e) { return !q || [e.d, e.own, e.team, e.mk, String(e.y)].join(' ').toLowerCase().indexOf(q) >= 0; };
    var shown = rows.filter(hit), fmt = null, body = '', cols = curS === 'oreilly' ? 12 : 11;
    shown.forEach(function (e) {
      if (!q && e.fmt && e.fmt !== fmt) { fmt = e.fmt; body += '<tr class="nc-band"><td colspan="' + cols + '">' + esc(e.fmt) + '</td></tr>'; }
      body += '<tr><th scope="row">' + e.y + '</th><td class="nc-d">' + esc(e.d) + '</td>' + cell(e.own, 'nc-w') + (curS === 'oreilly' ? cell(e.team, 'nc-w') : '') + cell(e.no) + cell(e.mk, 'nc-w') +
        cell(e.st) + cell(e.w) + cell(e.t10) + cell(e.p) + cell(e.pts) + cell(e.gap) + '</tr>';
    });
    var head = ['Season', 'Champion', curS === 'cup' ? 'Owner (team)' : 'Owner'].concat(curS === 'oreilly' ? ['Team'] : []).concat(['No.', 'Make', 'Starts', 'Wins', 'Top 10s', 'Poles', 'Points', 'Margin']);
    $('nc-ledger').innerHTML = shown.length ? wrap(name + ' champions', head, body) : '<p class="nc-wait">No season matches that search.</p>';
    $('nc-qn').textContent = q ? shown.length + ' of ' + rows.length + ' seasons match.' : rows.length + ' seasons, ' + rows[0].y + ' to ' + rows[rows.length - 1].y + '.';
    var c = {}; shown.forEach(function (e) { c[e.d] = (c[e.d] || 0) + 1; });
    var top = Object.keys(c).sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b); }).filter(function (k) { return c[k] > 1; }).slice(0, 8), max = top.length ? c[top[0]] : 1;
    $('nc-lead').innerHTML = top.length ? '<h3 class="nc-h3">Most titles' + (q ? ' in this search' : '') + '</h3><div class="nc-bars">' + top.map(function (k, i) {
      return '<div class="nc-bar" style="--w:' + (c[k] / max).toFixed(3) + ';--i:' + i + '"><span class="nc-bn">' + esc(k) + '</span><span class="nc-bt"><i></i></span><b>' + c[k] + '</b></div>';
    }).join('') + '</div>' : '';
    var bars = $('nc-lead').querySelector('.nc-bars'); if (bars) requestAnimationFrame(function () { bars.classList.add('go'); });
  }

  /* ---- crown jewels ---- */
  var curR = 'daytona';
  tabs($('nc-rtabs'), RACES, curR, 'data-r');
  arrows($('nc-rtabs'), 'data-r', function (k) { curR = k; tabs($('nc-rtabs'), RACES, curR, 'data-r'); need(race); });
  var count = function (rows, f) { var c = {}; rows.forEach(function (e) { if (e[f]) c[e[f]] = (c[e[f]] || 0) + 1; }); return Object.keys(c).sort(function (a, b) { return c[b] - c[a] || a.localeCompare(b); }).filter(function (k) { return c[k] > 1; }).slice(0, 6).map(function (k) { return [k, c[k]]; }); };
  function race() {
    var info = D.races[curR], rows = L[curR] || [];
    var body = rows.slice().reverse().map(function (e) {
      return '<tr><th scope="row">' + e.y + '</th>' + cell(e.date) + '<td class="nc-d">' + esc(e.d) + '</td>' + cell(e.no) + cell(e.team, 'nc-w') + cell(e.mk) + cell(e.laps) +
        '<td>' + (e.mi != null ? esc(e.mi) + (e.dist ? ' <span class="nc-tag">' + (e.dist === 'shorter' ? 'shortened' : 'extended') + '</span>' : '') : '') + '</td>' + cell(e.time) + cell(e.mph) + '</tr>';
    }).join('');
    var lb = function (h, xs) { return xs.length ? '<div><h4>' + h + '</h4><ol class="nc-lb">' + xs.map(function (p) { return '<li><span>' + esc(p[0]) + '</span><b>' + p[1] + '</b></li>'; }).join('') + '</ol></div>' : ''; };
    var p = $('nc-race');
    p.setAttribute('aria-labelledby', ''); p.classList.remove('in'); void p.offsetWidth;
    p.innerHTML = '<div class="nc-rlede"><div>' + paras(info.txt) + '<p class="nc-fine">' + esc(info.where) + ' · ' + rows.length + ' editions, ' + rows[0].y + ' to ' + rows[rows.length - 1].y + '</p></div>' +
      '<div class="nc-three">' + lb('Most wins: drivers', count(rows, 'd')) + lb('Teams', count(rows, 'team')) + lb('Makes', count(rows, 'mk')) + '</div></div>' +
      wrap(info.n + ' winners', ['Year', 'Date', 'Winner', 'No.', 'Team', 'Make', 'Laps', 'Miles', 'Race time', 'Avg mph'], body) +
      '<p class="nc-fine">Newest first. "Shortened" and "extended" mark editions whose distance differs from the scheduled race distance. A race time is shown only where the article gives one that agrees with the distance and average speed.</p>';
    if (!RM) p.classList.add('in');
  }

  /* ---- formats ---- */
  $('nc-eras').innerHTML = D.formats.map(function (f) { return '<li class="nc-era"><span class="nc-yrs">' + esc(f.yrs) + '</span><h3>' + esc(f.k) + '</h3>' + paras(f.txt) + '</li>'; }).join('');
  var seed = D.formats[D.formats.length - 1].seed;
  if (seed) {
    var lo = 1990, hi = seed[0][1];
    $('nc-seed').innerHTML = '<h3 class="nc-h3">2026 Chase: points each seed starts with</h3><div class="nc-seedbars">' + seed.map(function (s, i) {
      return '<div class="nc-sb" style="--h:' + ((s[1] - lo) / (hi - lo)).toFixed(3) + ';--i:' + i + '"><b>' + s[1].toLocaleString('en') + '</b><i></i><span>' + s[0] + '</span></div>';
    }).join('') + '</div><p class="nc-fine">Seed 1 is the regular-season champion. Bars start at 1,990 points so the steps between seeds can be seen.</p>';
    if ('IntersectionObserver' in window && !RM) { var so = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { $('nc-seed').classList.add('go'); so.disconnect(); } }, { threshold: .35 }); so.observe($('nc-seed')); } else $('nc-seed').classList.add('go');
  }
  $('nc-lower').innerHTML = '<h3 class="nc-h3">The O\'Reilly and Truck Series formats</h3>' + paras(D.lower);

  /* ---- rules ---- */
  $('nc-rules').innerHTML = D.rules.map(function (r) { return '<article class="nc-rule"><h3>' + esc(r.k) + (r.since ? ' <small>since ' + esc(r.since) + '</small>' : '') + '</h3>' + paras(r.txt) + '</article>'; }).join('');

  /* ---- tracks ---- */
  var T = D.tracks;
  $('nc-arche').innerHTML = D.arche.map(function (a) {
    return '<article class="nc-ar"><h3>' + esc(a.k) + '</h3>' + paras(a.txt) + (a.eg.length ? '<p class="nc-eg">On the calendar: ' + esc(a.eg.join(', ')) + '</p>' : '') + '</article>';
  }).join('');
  var byLen = T.slice().sort(function (a, b) { return a.mi - b.mi; }), sh = byLen[0], lg = byLen[byLen.length - 1];
  $('nc-trk-note').textContent = T.length + ' tracks on the national-series calendar, with laps from ' + sh.mi.toFixed(3) + ' miles at ' + sh.n + ' to ' + lg.mi.toFixed(2) + ' miles at ' + lg.n + '. Layout is how the article describes each track.';
  var KF = [['all', 'All'], ['oval', 'Ovals'], ['road', 'Road courses'], ['street', 'Street and airfield']], curK = 'all';
  function trk() {
    $('nc-tf').innerHTML = KF.map(function (k) { return '<button type="button" data-k="' + k[0] + '" aria-pressed="' + (k[0] === curK) + '">' + k[1] + '</button>'; }).join('');
    var rows = T.filter(function (t) { return curK === 'all' || t.kind === curK; });
    var ser = function (t) { return [t.cup && 'Cup', t.oreilly && "O'Reilly", t.truck && 'Truck'].filter(Boolean).join(', '); };
    $('nc-tracks').innerHTML = wrap('National-series tracks', ['Track', 'Lap (miles)', 'Layout', 'Banking or direction', 'Location', 'Series', 'Seating'], rows.map(function (t) {
      return '<tr><th scope="row" class="nc-w">' + esc(t.n) + '</th>' + cell(t.mi.toFixed(3)) + cell(t.shape, 'nc-w') + cell(t.bank, 'nc-w') + cell(t.loc, 'nc-w') + cell(ser(t)) + cell(t.seats) + '</tr>';
    }).join(''));
  }
  $('nc-tf').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) { curK = b.getAttribute('data-k'); trk(); } });
  trk();

  /* ---- car generations ---- */
  $('nc-gens').innerHTML = D.gens.map(function (g, i) { return '<li class="nc-gen" style="--i:' + i + '"><span class="nc-yrs">' + esc(g.yrs) + '</span><h3>' + esc(g.n) + '</h3>' + paras(g.txt) + '</li>'; }).join('');

  /* ---- exploded view ---- */
  var ex = $('nc-ex'), caps = ex.getAttribute('data-stages').split('|'), names = [].map.call(ex.querySelectorAll('.nc-st'), function (b) { return b.textContent.replace(/^\d+ · /, ''); });
  function stage(n) {
    [].forEach.call(ex.querySelectorAll('.nc-exi'), function (im) { im.classList.toggle('on', +im.getAttribute('data-st') === n); });
    [].forEach.call(ex.querySelectorAll('.nc-st'), function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-st') === n ? 'true' : 'false'); });
    $('nc-exr').value = n; $('nc-exr').setAttribute('aria-valuetext', 'Step ' + (n + 1) + ' of 5: ' + names[n]); $('nc-excap').textContent = caps[n];
  }
  $('nc-exr').addEventListener('input', function () { stage(+this.value); });
  ex.querySelector('.nc-stbtns').addEventListener('click', function (e) { var b = e.target.closest('[data-st]'); if (b) stage(+b.getAttribute('data-st')); });
  stage(0);
  var warm = function () { [].forEach.call(ex.querySelectorAll('.nc-exi'), function (im) { im.loading = 'eager'; }); };   // all five ready before the first step
  if ('IntersectionObserver' in window) { var eo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { warm(); eo.disconnect(); } }, { rootMargin: '600px 0px' }); eo.observe(ex); } else warm();

  /* ---- sources ---- */
  $('nc-src').innerHTML = D.sources.map(function (s) {
    return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.t) + '</a>, English Wikipedia, revision ' + esc(s.rev) + ' (last edited ' + esc(s.mod) + '), read 23 December 2026. CC BY-SA 4.0.</li>';
  }).join('');
})();
