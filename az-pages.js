/* Page logic for animals-az.html (letter pages: "Animals that start with G") and animal.html (one profile). T8dl. */
(function () {
  'use strict';
  var U = window.LLL_AZ_UI, A = window.LLL_AZ; if (!U || !A) return;
  var esc = U.esc, rows = A.rows, cats = A.cats;
  var AB2 = { LC: 'Least Concern', NT: 'Near Threatened', VU: 'Vulnerable', EN: 'Endangered', CR: 'Critically Endangered', EX: 'Extinct', EW: 'Extinct in the Wild', DD: 'Data Deficient' };
  var LET = Object.keys(U.letters).sort();

  /* ---------- letter / index page ---------- */
  var root = document.getElementById('az-index');
  if (root) {
    var st = { L: (location.hash || '').replace(/^#/, '').toLowerCase().replace(/^letter-/, '') || 'a', q: '', cat: '', cls: '', home: '', iu: '', shown: 120 }, F = null, wait = [];
    /* Latin names, classes and homes come in one small file at the first search or filter; the 26 letter files stay unloaded */
    function need(cb) { if (F) return cb(); wait.push(cb); if (wait.length > 1) return; var s = document.createElement('script'); s.src = 'az-find-data.js'; s.onload = function () { F = window.LLL_AZ_FIND; $('az-cls').innerHTML = '<option value="">All classes</option>' + F.classes.map(function (c, i) { return '<option value="' + i + '">' + esc(c) + '</option>'; }).join(''); $('az-home').innerHTML = '<option value="">Anywhere</option>' + F.homes.map(function (c, i) { return '<option value="' + i + '">' + esc(c) + '</option>'; }).join(''); $('az-cls').value = st.cls; $('az-home').value = st.home; wait.splice(0).forEach(function (f) { f(); }); }; s.onerror = function () { wait = []; }; document.head.appendChild(s); }
    var fold = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    if (st.L !== 'all' && !U.letters[st.L]) st.L = 'a';
    var tabs = LET.map(function (L) { return '<button type="button" class="az-tab" data-l="' + L + '">' + L.toUpperCase() + '<small>' + U.letters[L].length + '</small></button>'; }).join('');
    var catKeys = Object.keys(cats).filter(function (k) { return rows.some(function (r) { return r[2] === k; }); }).sort(function (a, b) { return cats[a].l < cats[b].l ? -1 : 1; });
    root.innerHTML = '<div class="az-tabs" role="group" aria-label="Choose a letter"><button type="button" class="az-tab" data-l="all">All<small>' + rows.length + '</small></button>' + tabs + '</div>' +
      '<div class="az-bar"><label>Search<input id="az-q" type="search" placeholder="Name or Latin name" autocomplete="off"></label><label>Class<select id="az-cls"><option value="">All classes</option></select></label><label>Home<select id="az-home"><option value="">Anywhere</option></select></label><label>Red List<select id="az-iu"><option value="">Any status</option>' + Object.keys(AB2).map(function (k) { return '<option value="' + k + '">' + AB2[k] + '</option>'; }).join('') + '</select></label><label>Group<select id="az-cat"><option value="">All groups</option>' + catKeys.map(function (k) { return '<option value="' + k + '">' + esc(cats[k].l) + '</option>'; }).join('') + '</select></label></div>' +
      '<h2 id="az-title" tabindex="-1"></h2><p id="az-count" class="az-muted" aria-live="polite"></p><div id="az-grid" class="az-grid"></div><p><button type="button" id="az-more" class="btn">Show more</button></p>';
    var $ = function (id) { return document.getElementById(id); };
    function list() {
      var q = fold(st.q.trim());
      return rows.filter(function (r) { return (st.L === 'all' || r[1].charAt(0).toLowerCase() === st.L) && (!st.cat || r[2] === st.cat) && (!st.iu || r[5] === st.iu) && (st.cls === '' || F && F.by[r[0]][1] === +st.cls) && (st.home === '' || F && F.by[r[0]][2] >> +st.home & 1) && (!q || fold(r[1]).indexOf(q) >= 0 || fold(r[8] || '').indexOf(q) >= 0 || F && (fold(F.by[r[0]][0]).indexOf(q) >= 0 || fold(F.by[r[0]][3]).indexOf(q) >= 0)); });
    }
    function draw() {
      var l = list(), n = l.length, lat = st.q.trim().length > 2;
      $('az-title').textContent = st.L === 'all' ? 'All animals' : 'Animals that start with ' + st.L.toUpperCase();
      $('az-count').textContent = n + ' ' + (n === 1 ? 'animal' : 'animals') + (st.q || st.cat || st.cls !== '' || st.home !== '' || st.iu ? ' match' : '') + ' · ' + (st.L === 'all' ? rows.length : U.letters[st.L].length) + ' in ' + (st.L === 'all' ? 'the index' : 'this letter');
      $('az-grid').innerHTML = l.slice(0, st.shown).map(function (r) {
        var s = r[5] ? '<span class="az-st az-st-' + (U.STC[AB2[r[5]]] || 'ne') + '">' + AB2[r[5]] + '</span>' : '';
        return '<a class="az-cardlink" href="animal.html?a=' + encodeURIComponent(r[0]) + '"><b>' + esc(r[1]) + '</b><span>' + (lat && F ? '<i>' + esc(F.by[r[0]][0].split('; ')[0]) + '</i>' : esc((cats[r[2]] || {}).l || '')) + '</span>' + s + '</a>';
      }).join('') || '<p class="az-muted">No animal fits. Try All letters or fewer filters.</p>';
      $('az-more').hidden = n <= st.shown;
      [].forEach.call(root.querySelectorAll('.az-tab'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-l') === st.L ? 'true' : 'false'); });
      document.title = (st.L === 'all' ? 'All animals' : 'Animals that start with ' + st.L.toUpperCase()) + ' — Lazer Learning Lab';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.az-tab') : null;
      if (b) { st.L = b.getAttribute('data-l'); st.shown = 120; history.replaceState(null, '', '#' + st.L); draw(); }
    });
    $('az-q').addEventListener('input', function () { st.q = this.value; st.shown = 120; if (st.q && st.L !== 'all') st.L = 'all'; draw(); if (!F && st.q) need(draw); });
    [['az-cls', 'cls'], ['az-home', 'home']].forEach(function (q) { var o = $(q[0]); ['pointerdown', 'focus'].forEach(function (e) { o.addEventListener(e, function () { need(function () { }); }); }); o.addEventListener('change', function () { st[q[1]] = this.value; st.shown = 120; need(draw); }); });
    $('az-iu').addEventListener('change', function () { st.iu = this.value; st.shown = 120; draw(); });
    $('az-cat').addEventListener('change', function () { st.cat = this.value; st.shown = 120; draw(); });
    $('az-more').addEventListener('click', function () { st.shown += 240; draw(); });
    window.addEventListener('hashchange', function () { var L = location.hash.replace(/^#/, '').toLowerCase(); if (L === 'all' || U.letters[L]) { st.L = L; st.shown = 120; draw(); } });
    draw();
    window.LLL_AZ_PAGE = { state: st, draw: draw, need: need, go: function (L) { st.L = L; st.shown = 120; history.replaceState(null, '', '#' + L); draw(); } };
  }

  /* ---------- profile page ---------- */
  var prof = document.getElementById('az-profile');
  if (prof) {
    var m = /[?&]a=([^&]+)/.exec(location.search), slug = m ? decodeURIComponent(m[1]) : 'snow-leopard';
    function show(r) {
      if (!r) { prof.innerHTML = '<p class="az-muted">That animal is not in the index. <a href="animals-az.html">Browse the A–Z</a>.</p>'; return; }
      prof.innerHTML = U.profile(r); if (window.LLL_SPECIMEN) window.LLL_SPECIMEN(r); else window.LLL_AZ_NOW = r;
      document.title = r.n + ' — Animal profile — Lazer Learning Lab';
      var d = document.querySelector('meta[name=description]'); if (d) d.setAttribute('content', r.n + ': ' + r.lb + '. Diet, activity, lifespan, weight, conservation status and range, with a world map. Part of the Lazer Learning Lab animal A–Z.');
      // previous / next in the letter
      var L = r.n.charAt(0).toLowerCase(), list = U.letters[L] || [], i = -1; list.forEach(function (x, k) { if (x[0] === r.s) i = k; });
      var nav = '<nav class="az-pn" aria-label="More animals">' + (i > 0 ? '<a href="animal.html?a=' + encodeURIComponent(list[i - 1][0]) + '">← ' + esc(list[i - 1][1]) + '</a>' : '<span></span>') + '<a href="animals-az.html#' + L + '">All ' + L.toUpperCase() + ' animals</a>' + (i >= 0 && i < list.length - 1 ? '<a href="animal.html?a=' + encodeURIComponent(list[i + 1][0]) + '">' + esc(list[i + 1][1]) + ' →</a>' : '<span></span>') + '</nav>';
      var same = rows.filter(function (x) { return x[2] === r.k && x[0] !== r.s; });
      var start = 0; same.forEach(function (x, k) { if (x[1] > r.n && !start) start = k; });
      var rel = same.slice(start, start + 8).concat(same.slice(0, Math.max(0, 8 - (same.length - start)))).slice(0, 8);
      nav += '<section class="az-rel"><h3>More ' + esc(r.lb.toLowerCase()) + ' animals</h3><div class="az-grid">' + rel.map(function (x) { return '<a class="az-cardlink" href="animal.html?a=' + encodeURIComponent(x[0]) + '"><b>' + esc(x[1]) + '</b><span>' + esc((cats[x[2]] || {}).l || '') + '</span></a>'; }).join('') + '</div></section>';
      prof.insertAdjacentHTML('beforeend', nav);
    }
    window.LLL_AZ_SHOW = show; U.find(slug, show);
  }
})();
