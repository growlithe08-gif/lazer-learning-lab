/* At the Table — strict topic isolation + duplicate merge for michelin.html.
   One hero, one tab row; each tab shows only its own topic (restaurants, chefs, editions, distinctions, histories, notebook). */
(function () {
  'use strict';
  if (document.documentElement.getAttribute('data-lab-page') !== 'michelin.html') return;
  function $(s, r) { return (r || document).querySelector(s); }
  function run() {
    var main = $('#main-content') || $('main') || document.body;
    var hero = $('.lll-table-entrance'); if (!hero || $('#lll-at-tabs')) return;
    var q = function (s) { return $(s); };

    /* ---- merge: reword + drop duplicate heroes (their content is folded into tabs) ---- */
    var li = hero.querySelectorAll('.lll-table-promises li');
    li.forEach(function (x) { x.textContent = x.textContent.replace('athlete field notes', 'athlete dossiers'); });
    var door = q('.dining-entry'); if (door) door.classList.add('lll-at-gone');
    var edHero = q('.mich-editorial-hero');
    var noteBox = document.createElement('section'); noteBox.id = 'lll-dist-note'; noteBox.className = 'lll-at-note';
    if (edHero) {
      var aside = edHero.querySelector('aside'); if (aside) noteBox.appendChild(aside);
      var mn = edHero.querySelector('#mich-note'); if (mn) noteBox.appendChild(mn);
      edHero.classList.add('lll-at-gone');
    }
    var oldTabs = q('.mich-tabs'); if (oldTabs) oldTabs.classList.add('lll-at-gone');
    var beyond = null; main.querySelectorAll(':scope > section.wrap').forEach(function (s) { if (/Food beyond awards/i.test(s.textContent)) beyond = s; });
    if (beyond) beyond.classList.add('lll-at-gone');

    /* ---- restructure: chef directory out of the restaurant guide; worldwide list into a closed fold ---- */
    var guide = q('#high42-guide');
    var chefDir = q('#h42-chef-directory');
    if (chefDir && guide) guide.parentNode.insertBefore(chefDir, guide.nextSibling);
    var ww = q('#michelin-worldwide');
    var fold = document.createElement('details'); fold.className = 'lll-fold'; fold.id = 'lll-snapshot';
    fold.innerHTML = '<summary>Official-list snapshot · source-linked restaurants by distinction</summary>';
    if (ww && guide) { ww.removeAttribute('hidden'); ww.classList.remove('lll-reveal'); fold.appendChild(ww); guide.parentNode.insertBefore(fold, guide.nextSibling.nextSibling || null); }
    ['mich-chefs', 'mich-restaurants'].forEach(function (id) { var e = document.getElementById(id); if (e) e.removeAttribute('hidden'); });
    /* T9a: the chef ranking moved to the Leaderboards tab */
    var oldRank = document.getElementById('mich-rankings'); if (oldRank) oldRank.classList.add('lll-at-gone');

    function foldOf(sel, id, label) { var n = q(sel); if (!n) return; var d = document.createElement('details'); d.className = 'lll-fold'; d.id = id; d.innerHTML = '<summary>' + label + '</summary>'; n.parentNode.insertBefore(d, n); d.appendChild(n); n.classList.remove('lll-reveal'); }
    foldOf('#chef-directory', 'lll-fold-hall', 'Chef Hall · every chef in the directory');
    foldOf('#mich-chefs', 'lll-fold-career', 'Curated career profiles · open a dossier');
    var dist = q('.mich-guidebook');
    if (dist) dist.parentNode.insertBefore(noteBox, dist);


    /* ---- global scope: honest empty states + coverage-by-country table ---- */
    var grid = q('#h42-grid');
    if (grid) {
      var fix = function () {
        if (grid.querySelector('.h42-restaurant-card') || grid.querySelector('.lll-ns')) return;
        var c = q('#h42-country'), d = q('#h42-distinction');
        var cl = c && c.selectedIndex > 0 ? c.options[c.selectedIndex].text : 'this selection', dl = d && d.selectedIndex > 0 ? d.options[d.selectedIndex].text.replace(/\s*·.*$/, '') : '';
        var p = document.createElement('p'); p.className = 'lll-ns';
        p.innerHTML = 'Our archive has no indexed ' + (dl ? dl + ' ' : '') + 'records for ' + cl + ' yet. That is a gap in what we have collected, not a statement that none exist — check the official Michelin Guide.';
        grid.innerHTML = ''; grid.appendChild(p);
      };
      new MutationObserver(function () { setTimeout(fix, 0); }).observe(grid, { childList: true });
      fix();
    }
    var cs = q('#h42-country'), ed = q('#michelin-edition-desk');
    if (cs && ed && !q('#lll-coverage')) {
      var EDI = { 'Singapore': 'Singapore 2026', 'United Arab Emirates': 'Dubai 2026', 'Hong Kong SAR': 'Hong Kong & Macau 2026', 'Macau SAR': 'Hong Kong & Macau 2026', 'Malaysia': 'Kuala Lumpur & Penang 2026 and 2027' };
      function tally(d, c) { var n = 0; ((d && d.restaurants) || []).forEach(function (r) { if (r.country === c) n++; }); return n; }
      function cell(n, c, t) { var g = (window.MICHELIN_GLOBAL_PASS || []).filter(function (x) { return x.country === c && x.tier === t; })[0]; return n ? '<b>' + n + '</b>' + (g ? ' <small>of ' + g.reported + ' listed' + (n < g.reported ? ' · rest not in the Michelin archive' : '') + '</small>' : ' <small>first listing pages only</small>') : '<span class="lll-ns-tag">Not in the Michelin archive</span>'; }
      var rows = Array.prototype.slice.call(cs.options).slice(1).map(function (o) { var e = EDI[o.text]; return '<tr><td>' + o.text + '</td><td>' + (e ? 'Dated regional edition · ' + e : '<span class="lll-ns-tag">Edition not in the Michelin archive</span>') + '</td><td>' + (e ? 'Edition + worldwide snapshot' : 'Worldwide listing snapshot only') + '</td><td>' + cell(tally(window.MICHELIN_ONE_STAR, o.text), o.text, 'one') + '</td><td>' + cell(tally(window.MICHELIN_BIB_GOURMAND, o.text), o.text, 'bib') + '</td></tr>'; }).join('');
      var f = document.createElement('details'); f.className = 'lll-fold'; f.id = 'lll-coverage';
      f.innerHTML = '<summary>Coverage by country · which destinations have a dated edition</summary><div class="lll-cov"><p>The directory covers ' + (cs.options.length - 1) + ' countries and territories from the Michelin Guide’s worldwide listings. Only some also have a dated regional edition page here; the rest are marked as not in the Michelin archive rather than filled in.</p><table><thead><tr><th>Country / territory</th><th>Regional edition</th><th>What we hold</th><th>One Star indexed</th><th>Bib Gourmand indexed</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      ed.insertBefore(f, ed.firstChild.nextSibling);
    }


    /* ---- one line explaining why the three Michelin totals differ (numbers read live from the page) ---- */
    var tot = document.createElement('section'); tot.id = 'lll-totals'; tot.className = 'lll-at-note';
    tot.innerHTML = '<strong>Why you will see different totals.</strong> Three separate datasets sit behind this room: the <b>directory</b> below (<span data-n="dir">…</span> places) merges the dated regional editions with the worldwide listing snapshots; the <b>official-list snapshot</b> (<span data-n="snap">…</span> records) is the Guide’s mixed-year worldwide lists; the <b>Editions</b> tab (<span data-n="ed">…</span> rows) counts only the five dated regional editions. They overlap, so the numbers are not meant to add up.';
    var firstR = q('#h41-categories'); if (firstR) firstR.parentNode.insertBefore(tot, firstR);
    function fillTotals() {
      function num(sel, re) { var e = q(sel); var m = e && re.exec(e.textContent); return m ? m[1] : null; }
      var v = { dir: num('#high42-guide', /([\d,]+)\s*different indexed/i), snap: num('#michelin-worldwide', /Explore\s+([\d,]+)\s+source-linked/i), ed: num('#michelin-edition-atlas', /([\d,]+)\s*regional edition records/i) };
      Object.keys(v).forEach(function (k) { var el = tot.querySelector('[data-n="' + k + '"]'); if (el) el.textContent = v[k] || 'a separate count of'; });
    }
    fillTotals(); setTimeout(fillTotals, 900); setTimeout(fillTotals, 2500);

    /* ---- panels ---- */
    var P = [
      { k: 'leaderboards', t: 'Leaderboards', els: ['#leaderboards'] },
      { k: 'restaurants', t: 'Restaurants', els: ['#lll-totals', '#h41-categories', '#high42-guide', '#lll-snapshot'] },
      { k: 'directory', t: 'Directory', els: ['#directory'] },
      { k: 'chefs', t: 'Chefs', els: ['#h42-chef-directory', '#lll-fold-hall', '#lll-fold-career', '.h42-legacy-gallery'] },
      { k: 'editions', t: 'Editions', els: ['#editions', '#michelin-edition-desk'] },
      { k: 'distinctions', t: 'Distinctions', els: ['#lll-dist-note', '.mich-guidebook'] },
      { k: 'histories', t: 'Histories', els: ['#mich-restaurants'] },
      { k: 'notebook', t: 'Notebook', els: ['#mich-notebook'] }
    ];
    var missingSel = []; P.forEach(function (p) { p.nodes = p.els.map(function (sel) { var n = q(sel); if (!n) missingSel.push(sel); return n; }).filter(Boolean); p.nodes.forEach(function (n) { n.classList.add('lll-at-panel'); n.setAttribute('data-at-panel', p.k); }); });

    /* ---- tab row ---- */
    var nav = document.createElement('nav'); nav.id = 'lll-at-tabs'; nav.className = 'lll-room-tabs'; nav.setAttribute('aria-label', 'At the Table rooms'); nav.setAttribute('role', 'tablist');
    nav.innerHTML = P.map(function (p) { return '<button type="button" role="tab" data-at="' + p.k + '" aria-selected="false">' + p.t + '</button>'; }).join('') +
      '<a class="lll-room-tabs-more" href="flavour-lab.html">Flavour Lab ↗</a><a class="lll-room-tabs-more" href="culture-culinary.html">Culinary traditions ↗</a>';
    var anchor = q('#lll-room-description') || q('.lll-wayrow') || hero;
    anchor.parentNode.insertBefore(nav, anchor.nextSibling);

    function show(k, push) {
      var profile = q('#mich-profile');
      P.forEach(function (p) { p.nodes.forEach(function (n) { n.classList.toggle('lll-at-off', p.k !== k); }); });
      nav.querySelectorAll('button').forEach(function (b) { var on = b.getAttribute('data-at') === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      if (profile && !profile.hidden && profile.getAttribute('data-at-owner') !== k) profile.hidden = true;
      document.documentElement.setAttribute('data-at-tab', k);
      var map = {}; P.forEach(function (p) { map[p.k] = p.nodes; }); if (window.lllTabsA11y) window.lllTabsA11y(nav, k, map);
      try { if (push) history.replaceState(null, '', location.pathname + '?tab=' + k + location.hash); } catch (e) {}
    }
    nav.addEventListener('click', function (e) { var b = e.target.closest('button[data-at]'); if (b) show(b.getAttribute('data-at'), true); });
    nav.addEventListener('keydown', function (e) { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; var bs = Array.prototype.slice.call(nav.querySelectorAll('button')), i = bs.indexOf(document.activeElement); if (i < 0) return; var n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); e.preventDefault(); });

    /* profile panel belongs to the tab it was opened from */
    var prof = q('#mich-profile');
    if (prof) new MutationObserver(function () { if (!prof.hidden) prof.setAttribute('data-at-owner', document.documentElement.getAttribute('data-at-tab')); }).observe(prof, { attributes: true, attributeFilter: ['hidden'] });

    /* ---- initial tab: ?tab=, then hash target, else restaurants ---- */
    var start = 'restaurants', m = /[?&]tab=(\w+)/.exec(location.search);
    if (m && P.some(function (p) { return p.k === m[1]; })) start = m[1];
    else if (location.hash.length > 1) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) { var pn = t.closest('[data-at-panel]'); if (pn) start = pn.getAttribute('data-at-panel'); }
    }
    function openUp(t) { for (var d = t && t.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true; }
    show(start, false);
    if (window.lllTabsReport) window.lllTabsReport('michelin.html', P.length, missingSel);
    if (location.hash.length > 1) { var ht = document.getElementById(decodeURIComponent(location.hash.slice(1))); openUp(ht); if (ht) setTimeout(function () { ht.scrollIntoView(); }, 200); }
    /* in-page links to a hidden panel's target switch tabs first */
    window.addEventListener('hashchange', function () {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!t) return;
      var pn = t.closest('[data-at-panel]'); if (pn) { show(pn.getAttribute('data-at-panel'), false); openUp(t); t.scrollIntoView(); }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      var t = document.getElementById(a.getAttribute('href').slice(1)); if (!t) return; var pn = t.closest('[data-at-panel]');
      if (pn && pn.classList.contains('lll-at-off')) { e.preventDefault(); show(pn.getAttribute('data-at-panel'), true); openUp(t); t.scrollIntoView({ behavior: 'smooth' }); if (window.lllFocus) window.lllFocus(t); }
    });
    var enter = document.getElementById('dining-enter'); if (enter) enter.addEventListener('click', function () { show('restaurants', true); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 60); }); else setTimeout(run, 60);
})();
