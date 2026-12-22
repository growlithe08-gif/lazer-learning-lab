/* T8cc: one search bar on every awards room. Searches recipient, category, work and ceremony across every winner ledger (winners-*.js),
   and every recipient opens a full-screen Personal Profile Card listing their recorded honours. Built only from the ledgers; anything else reads "Not in the ledgers". */
(function () {
  'use strict';
  if (window.LLL_AWARDS_SEARCH) return;
  var NS = 'Not in the ledgers';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nk(n) { return String(n || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  var PERSON = /actor|actress|director|direction|performer|singer|artist|writer|writing|screenplay|composer|songwriter|producer|host|musician|cinematograph|editor|editing|designer|design|choreograph|conduct|author|poet|laureate|player|vocal|rapper|supporting|leading|lead role|presenter|comedian|dj\b|band/i;
  var state = { rows: null, loading: null, byName: null, names: {} };

  function loadScript(src) { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }); }
  function ensureData(progress) {
    if (state.rows) return Promise.resolve();
    if (state.loading) return state.loading;
    state.loading = (async function () {
      if (typeof AWARD_WINNERS === 'undefined') await loadScript('awards-winners.js');
      if (typeof AWARDS === 'undefined') await loadScript('awards-data.js');
      var ids = typeof AWARD_WINNERS_INDEX !== 'undefined' ? Object.keys(AWARD_WINNERS_INDEX) : [];
      var done = 0, pool = ids.slice(), workers = [];
      async function work() { while (pool.length) { var id = pool.shift(); if (!AWARD_WINNERS[id]) await loadScript('winners-' + id + '.js'); done++; if (progress) progress(done, ids.length); } }
      for (var i = 0; i < 6; i++) workers.push(work());
      await Promise.all(workers);
      var nameOf = {}; try { AWARDS.forEach(function (a) { nameOf[a.id] = a.name; }); } catch (e) {}
      var rows = [], by = {};
      Object.keys(AWARD_WINNERS).forEach(function (id) {
        var award = nameOf[id] || id.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        (AWARD_WINNERS[id] || []).forEach(function (cat) {
          (cat.rows || []).forEach(function (r) {
            var rec = String(r[2] || ''); if (!rec) return;
            var cast = r[4] ? String(r[4]).split(/,\s+/).filter(Boolean) : [];
            var row = { id: id, award: award, year: r[0], cat: cat.label || '', sub: r[1] || '', rec: rec, work: r[3] || '', cast: cast, person: PERSON.test(cat.label || '') };
            row.hay = nk([award, id, row.year, row.cat, row.sub, rec, row.work, cast.join(' ')].join(' '));
            rows.push(row);
            [rec].concat(cast).forEach(function (n) { var k = nk(n); if (!k) return; (by[k] = by[k] || []).push(row); if (!state.names[k]) state.names[k] = n; });
          });
        });
      });
      rows.sort(function (a, b) { return (b.year - a.year) || a.award.localeCompare(b.award); });
      state.rows = rows; state.byName = by;
    })();
    return state.loading;
  }

  /* ---------- profile card ---------- */
  var dlg = null, lastFocus = null;
  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog'); dlg.className = 'fig-modal aws-card-modal'; dlg.setAttribute('aria-label', 'Awards recipient profile');
    dlg.addEventListener('click', function (e) { if (e.target.closest('.fig-close')) dlg.close(); });
    dlg.addEventListener('close', function () { if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {} });
    document.body.appendChild(dlg); return dlg;
  }
  function openCard(name, from) {
    var k = nk(name), list = (state.byName && state.byName[k]) || [];
    if (!list.length) {   /* a winner named on a page but absent from the ledgers still opens a card, with honest gaps */
      lastFocus = from || document.activeElement; var d0 = ensureDialog();
      d0.innerHTML = '<div class="fig-card aws-card"><button type="button" class="fig-close" aria-label="Close profile">×</button><p class="aws-kicker">WING 03 · ARTS &amp; ENTERTAINMENT · AWARDS</p><h3>' + esc(name) + '</h3>' +
        '<dl class="aws-facts"><div><dt>Born</dt><dd><a href="policy.html#editorial-standard">' + NS + '</a></dd></div><div><dt>Nationality</dt><dd><a href="policy.html#editorial-standard">' + NS + '</a></dd></div><div><dt>Other recorded honours</dt><dd><a href="policy.html#editorial-standard">' + NS + '</a></dd></div></dl>' +
        '<p class="aws-foot">This name appears as a winner on the page you came from. The Lab’s winner ledgers hold no further entries for it yet. See the <a href="awards-quality.html">provenance &amp; catalogue QA</a>.</p></div>';
      if (!d0.open) d0.showModal(); var c0 = d0.querySelector('.fig-close'); if (c0) c0.focus({ preventScroll: true }); return;
    }
    var display = state.names[k] || name, seen = {}, uniq = list.filter(function (r) { var s = r.id + r.year + r.cat + r.sub + r.rec + r.work; if (seen[s]) return false; seen[s] = 1; return true; });
    var asRecipient = uniq.filter(function (r) { return nk(r.rec) === k; });
    var isPerson = asRecipient.some(function (r) { return r.person; }) || (asRecipient.length === 0);
    var awards = {}; uniq.forEach(function (r) { (awards[r.award] = awards[r.award] || []).push(r); });
    var years = uniq.map(function (r) { return +r.year; }).filter(Boolean), y0 = Math.min.apply(null, years), y1 = Math.max.apply(null, years);
    Object.keys(awards).forEach(function (a) { awards[a].sort(function (x, y) { return x.year - y.year; }); });
    var names = Object.keys(awards).sort(function (a, b) { return awards[b].length - awards[a].length; });
    var body = names.map(function (a) {
      return '<h4>' + esc(a) + ' · ' + awards[a].length + '</h4><div class="aws-tw"><table class="aws-t"><thead><tr><th>Year</th><th>Category</th><th>For</th></tr></thead><tbody>' +
        awards[a].map(function (r) { var role = nk(r.rec) === k ? '' : ' <em>(cast / co-recipient)</em>'; return '<tr><td>' + esc(r.year) + '</td><td>' + esc(r.cat + (r.sub ? ' · ' + r.sub : '')) + role + '</td><td>' + esc(nk(r.rec) === k ? r.work : r.rec) + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }).join('');
    lastFocus = from || document.activeElement; var d = ensureDialog();
    d.innerHTML = '<div class="fig-card aws-card"><button type="button" class="fig-close" aria-label="Close profile">×</button>' +
      '<p class="aws-kicker">WING 03 · ARTS &amp; ENTERTAINMENT · ' + (isPerson ? 'AWARDS RECIPIENT' : 'WINNING WORK') + '</p><h3>' + esc(display) + '</h3>' +
      '<p class="aws-sub">' + uniq.length + (uniq.length === 1 ? ' recorded entry' : ' recorded entries') + ' across ' + names.length + (names.length === 1 ? ' award' : ' awards') + (y0 ? ' · ' + (y0 === y1 ? y0 : y0 + '–' + y1) : '') + '</p>' +
      '<dl class="aws-facts"><div><dt>Born</dt><dd><a href="policy.html#editorial-standard">' + NS + '</a></dd></div><div><dt>Nationality</dt><dd><a href="policy.html#editorial-standard">' + NS + '</a></dd></div></dl>' +
      body + '<p class="aws-foot">Entries come from the Lab’s winner ledgers, which are incomplete for several programmes. See the <a href="awards-quality.html">provenance &amp; catalogue QA</a>.</p></div>';
    if (!d.open) d.showModal(); var c = d.querySelector('.fig-close'); if (c) c.focus({ preventScroll: true });
  }

  /* ---------- the search bar ---------- */
  var PAGE = 40;
  function mount() {
    var host = $('main') || $('#main-content') || document.body; if ($('.aws-bar')) return;
    var sec = document.createElement('section'); sec.className = 'aws-bar'; sec.setAttribute('aria-label', 'Search every award');
    sec.innerHTML = '<label for="aws-q"><b>Search every award</b> <span>by recipient, category, work or ceremony</span></label>' +
      '<input id="aws-q" type="search" placeholder="Try Meryl Streep, Best Director, Parasite, Cannes 1994…" autocomplete="off" aria-controls="aws-out"/>' +
      '<p class="aws-status" id="aws-status" role="status" aria-live="polite">Type two or more letters. The ledgers load on first search.</p><div id="aws-out"></div>';
    var first = host.firstElementChild; if (first && first.matches('a.lll-wing-label')) first = first.nextElementSibling;
    if (first && /hero|head|intro/i.test(first.className + first.tagName) && first.nextSibling) first.after(sec); else host.insertBefore(sec, host.firstChild);
    var q = $('#aws-q'), out = $('#aws-out'), st = $('#aws-status'), shown = PAGE, cur = [], timer = 0;
    function draw() {
      var slice = cur.slice(0, shown);
      out.innerHTML = slice.length ? '<div class="aws-tw"><table class="aws-t"><thead><tr><th>Year</th><th>Award</th><th>Category</th><th>Recipient</th><th>Work</th></tr></thead><tbody>' +
        slice.map(function (r) { return '<tr><td>' + esc(r.year) + '</td><td>' + esc(r.award) + '</td><td>' + esc(r.cat + (r.sub ? ' · ' + r.sub : '')) + '</td><td><a href="#aws-profile" class="aws-name" data-aws-name="' + esc(r.rec) + '" title="Open ' + esc(r.rec) + '’s profile card">' + esc(r.rec) + '</a></td><td>' + esc(r.work) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + (cur.length > shown ? '<p><button type="button" class="aws-more">Show more</button></p>' : '') : '';
      st.textContent = cur.length ? 'Showing ' + Math.min(shown, cur.length) + ' of ' + cur.length.toLocaleString() + ' matches.' : 'No match in the ledgers. They are incomplete for several programmes.';
    }
    function search() {
      var terms = nk(q.value).split(' ').filter(Boolean);
      if (nk(q.value).length < 2) { out.innerHTML = ''; st.textContent = 'Type two or more letters. The ledgers load on first search.'; return; }
      st.textContent = 'Loading the winner ledgers…';
      ensureData(function (d, n) { st.textContent = 'Loading the winner ledgers… ' + d + ' of ' + n; }).then(function () {
        terms = nk(q.value).split(' ').filter(Boolean); if (!terms.length) return;
        cur = state.rows.filter(function (r) { return terms.every(function (t) { return r.hay.indexOf(t) >= 0; }); }); shown = PAGE; draw();
      });
    }
    q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(search, 220); });
    q.addEventListener('focus', function () { ensureData(); }, { once: true });
    out.addEventListener('click', function (e) {
      var m = e.target.closest('.aws-more'); if (m) { shown += PAGE; draw(); return; }
      var b = e.target.closest('[data-aws-name]'); if (b) { e.preventDefault(); } if (b) openCard(b.dataset.awsName, b);
    });
  }
  window.LLL_AWARDS_SEARCH = { open: function (n) { return ensureData().then(function () { openCard(n); }); }, ensure: ensureData };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
