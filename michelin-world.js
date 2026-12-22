/* MICHELIN Guide World Atlas (Wing 09): every starred, Bib Gourmand and Selected restaurant in the guide snapshot. */
(function () {
  'use strict';
  var M = window.LLL_MICH, root = document.getElementById('mw-root'); if (!M || !root) return;
  var R = M.rows.slice(), C = M.countries, CU = M.cuisines, loadedSel = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var AWN = { 3: '3 Stars', 2: '2 Stars', 1: '1 Star', 4: 'Bib Gourmand', 5: 'Selected' }, AWS = { 3: '★★★', 2: '★★', 1: '★', 4: 'Bib', 5: 'Sel.' };
  var st = { q: '', country: '', award: { 3: 1, 2: 1, 1: 1, 4: 1, 5: 0 }, cuisine: '', price: '', green: 0, shown: 50, sort: 'award' };
  var fold = function (s) { try { s = s.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { } return s.toLowerCase(); };
  var counts = M.meta.counts;
  root.innerHTML = '<p class="mw-lead">' + M.meta.total.toLocaleString() + ' restaurants in the guide snapshot of 2 December 2026: ' + counts[3] + ' three-star, ' + counts[2] + ' two-star, ' + counts[1].toLocaleString() + ' one-star, ' + counts[4].toLocaleString() + ' Bib Gourmand and ' + counts[5].toLocaleString() + ' Selected, across ' + C.length + ' countries and regions.</p>' +
    '<div class="mw-cards" id="mw-cards"></div>' +
    '<h2>Find a restaurant</h2><div class="mw-bar"><label>Search<input type="search" id="mw-q" placeholder="Name, city or cuisine, e.g. Noma, Kyoto, sushi"></label><label>Country<select id="mw-c"><option value="">All countries</option></select></label><label>Cuisine<select id="mw-u"><option value="">All cuisines</option></select></label><label>Price<select id="mw-p"><option value="">Any price</option><option>$</option><option>$$</option><option>$$$</option><option>$$$$</option></select></label><label class="mw-chk"><input type="checkbox" id="mw-g"> Green Star only</label><button type="button" class="mw-btn" id="mw-clear">Reset</button></div>' +
    '<div class="mw-chips" id="mw-aw" role="group" aria-label="Award"></div><p id="mw-sum" role="status" aria-live="polite"></p><div id="mw-t"></div>' +
    '<h2>Stars by country</h2><div id="mw-co"></div>' +
    '<p class="mw-fine">Source: the MICHELIN Guide restaurant list compiled by the michelin-my-maps project (MIT licence), snapshot of 2 December 2026, which may lag the official guide. Only facts are shown; each restaurant links to its page on the MICHELIN Guide for the inspectors\' description. Cuisine and price follow the guide. A blank price or cuisine reads Not in the guide listing.</p>';
  var $ = function (i) { return document.getElementById(i); };
  var cc = {}; R.forEach(function (r) { cc[r[2]] = (cc[r[2]] || 0) + 1; });
  var cOrder = C.map(function (n, i) { return i; }).sort(function (a, b) { return C[a].localeCompare(C[b]); });
  $('mw-c').innerHTML += cOrder.map(function (i) { return '<option value="' + i + '">' + esc(C[i]) + '</option>'; }).join('');
  var cuo = CU.map(function (n, i) { return i; }).sort(function (a, b) { return CU[a].localeCompare(CU[b]); });
  $('mw-u').innerHTML += cuo.map(function (i) { return '<option value="' + i + '">' + esc(CU[i]) + '</option>'; }).join('');
  function cards() {
    $('mw-cards').innerHTML = [3, 2, 1, 4, 5].map(function (a) { return '<button type="button" class="mw-card mw-a' + a + '" data-a="' + a + '"><b>' + (+counts[a]).toLocaleString() + '</b><span>' + AWN[a] + '</span></button>'; }).join('');
    $('mw-aw').innerHTML = [3, 2, 1, 4, 5].map(function (a) { return '<button type="button" class="mw-chip' + (st.award[a] ? ' on' : '') + '" data-aw="' + a + '" aria-pressed="' + (st.award[a] ? 'true' : 'false') + '">' + AWN[a] + '</button>'; }).join('');
  }
  function ensureSel(cb) {
    if (loadedSel) return cb(); if (ensureSel.q) { ensureSel.q.push(cb); return; } ensureSel.q = [cb]; $('mw-sum').textContent = 'Loading the Selected restaurants…';
    var s = document.createElement('script'); s.src = 'michelin-world-selected.js'; s.onload = function () { R = R.concat(window.LLL_MICH_SEL || []); loadedSel = true; var q = ensureSel.q; ensureSel.q = null; q.forEach(function (f) { f(); }); }; s.onerror = function () { $('mw-sum').textContent = 'The Selected list could not be loaded.'; }; document.head.appendChild(s);
  }
  function filt() {
    var q = fold(st.q.trim()), toks = q ? q.split(/\s+/) : [];
    return R.filter(function (r) {
      if (!st.award[r[3]]) return false; if (st.country !== '' && r[2] !== +st.country) return false; if (st.price && r[5] !== st.price) return false; if (st.green && !r[4]) return false;
      if (st.cuisine !== '' && r[6].indexOf(+st.cuisine) < 0) return false;
      if (toks.length) { var h = fold(r[0] + ' ' + r[1] + ' ' + C[r[2]] + ' ' + r[6].map(function (i) { return CU[i]; }).join(' ')); for (var i = 0; i < toks.length; i++) if (h.indexOf(toks[i]) < 0) return false; }
      return true;
    });
  }
  function draw() {
    if (st.award[5] && !loadedSel) return ensureSel(draw);
    var rows = filt(); rows.sort(function (a, b) { return a[3] - b[3] || C[a[2]].localeCompare(C[b[2]]) || a[0].localeCompare(b[0]); });
    $('mw-sum').textContent = rows.length.toLocaleString() + ' restaurant' + (rows.length === 1 ? '' : 's') + ' match.';
    var h = '<div class="mw-tw"><table class="mw-tb"><thead><tr><th>Restaurant</th><th>Award</th><th>City</th><th>Country</th><th>Cuisine</th><th>Price</th></tr></thead><tbody>';
    rows.slice(0, st.shown).forEach(function (r) { var i = R.indexOf(r); h += '<tr><td><button type="button" class="mw-l" data-i="' + i + '">' + esc(r[0]) + '</button>' + (r[4] ? ' <span class="mw-gs" title="Green Star">🌿</span>' : '') + '</td><td><span class="mw-aw mw-a' + r[3] + '">' + AWS[r[3]] + '</span> <small>' + AWN[r[3]] + '</small></td><td>' + esc(r[1] || '–') + '</td><td>' + esc(C[r[2]]) + '</td><td>' + esc(r[6].map(function (c) { return CU[c]; }).join(', ') || 'Not in the guide listing') + '</td><td>' + esc(r[5] || '–') + '</td></tr>'; });
    h += '</tbody></table></div>' + (rows.length > st.shown ? '<p><button type="button" class="mw-btn" id="mw-more">Show 50 more (' + (rows.length - st.shown).toLocaleString() + ' left)</button></p>' : '');
    $('mw-t').innerHTML = h;
  }
  function byCountry() {
    var m = {}; M.rows.forEach(function (r) { var o = m[r[2]] || (m[r[2]] = [0, 0, 0, 0]); if (r[3] <= 4) o[r[3] === 4 ? 3 : r[3] - 1]++; });
    var ks = Object.keys(m).sort(function (a, b) { return m[b][0] * 1000 + m[b][1] * 40 + m[b][2] - (m[a][0] * 1000 + m[a][1] * 40 + m[a][2]) || C[a].localeCompare(C[b]); });
    $('mw-co').innerHTML = '<div class="mw-tw"><table class="mw-tb"><thead><tr><th>Country / region</th><th class="n">3★</th><th class="n">2★</th><th class="n">1★</th><th class="n">Bib</th></tr></thead><tbody>' + ks.map(function (k) { return '<tr><td><button type="button" class="mw-l" data-co="' + k + '">' + esc(C[k]) + '</button></td><td class="n">' + m[k][0] + '</td><td class="n">' + m[k][1] + '</td><td class="n">' + m[k][2] + '</td><td class="n">' + m[k][3] + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  var dlg = document.createElement('div'); dlg.className = 'mw-modal'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Restaurant dossier'); document.body.appendChild(dlg); var last = null;
  function open(i) {
    var r = R[i]; last = document.activeElement;
    dlg.innerHTML = '<div class="mw-box"><button type="button" class="mw-x" aria-label="Close">✕</button><h2>' + esc(r[0]) + '</h2><p class="mw-sub"><span class="mw-aw mw-a' + r[3] + '">' + AWS[r[3]] + '</span> ' + AWN[r[3]] + (r[4] ? ' · 🌿 Green Star' : '') + '</p><dl class="mw-facts"><div><dt>City</dt><dd>' + esc(r[1] || 'Not in the guide listing') + '</dd></div><div><dt>Country / region</dt><dd>' + esc(C[r[2]]) + '</dd></div><div><dt>Cuisine</dt><dd>' + esc(r[6].map(function (c) { return CU[c]; }).join(', ') || 'Not in the guide listing') + '</dd></div><div><dt>Price</dt><dd>' + esc(r[5] || 'Not in the guide listing') + '</dd></div></dl><p class="mw-links">' + (r[9] ? '<a target="_blank" rel="noopener noreferrer" href="https://guide.michelin.com/en/' + esc(r[9]) + '">Read the inspectors\' notes on the MICHELIN Guide</a>' : '') + (r[7] != null ? ' · <a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps?q=' + r[7] + ',' + r[8] + '">View on Google Maps</a>' : '') + '</p></div>';
    dlg.hidden = false; document.documentElement.classList.add('mw-lock'); dlg.querySelector('.mw-x').focus();
  }
  function close() { dlg.hidden = true; document.documentElement.classList.remove('mw-lock'); if (last && last.focus) last.focus(); }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.mw-x')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) close(); });
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'), w = e.target.closest('[data-aw]'), l = e.target.closest('.mw-l[data-i]'), co = e.target.closest('[data-co]');
    if (a) { st.award = { 3: 0, 2: 0, 1: 0, 4: 0, 5: 0 }; st.award[a.dataset.a] = 1; st.shown = 50; cards(); draw(); $('mw-q').scrollIntoView({ block: 'center' }); }
    else if (w) { st.award[w.dataset.aw] = st.award[w.dataset.aw] ? 0 : 1; st.shown = 50; cards(); draw(); }
    else if (l) open(+l.dataset.i);
    else if (co) { st.country = co.dataset.co; $('mw-c').value = st.country; st.shown = 50; draw(); $('mw-q').scrollIntoView({ block: 'center' }); }
    else if (e.target.id === 'mw-more') { st.shown += 50; draw(); }
  });
  $('mw-q').addEventListener('input', function () { st.q = this.value; st.shown = 50; draw(); });
  $('mw-c').addEventListener('change', function () { st.country = this.value; st.shown = 50; draw(); });
  $('mw-u').addEventListener('change', function () { st.cuisine = this.value; st.shown = 50; draw(); });
  $('mw-p').addEventListener('change', function () { st.price = this.value; st.shown = 50; draw(); });
  $('mw-g').addEventListener('change', function () { st.green = this.checked ? 1 : 0; st.shown = 50; draw(); });
  $('mw-clear').addEventListener('click', function () { st = { q: '', country: '', award: { 3: 1, 2: 1, 1: 1, 4: 1, 5: 0 }, cuisine: '', price: '', green: 0, shown: 50 }; $('mw-q').value = ''; $('mw-c').value = ''; $('mw-u').value = ''; $('mw-p').value = ''; $('mw-g').checked = false; cards(); draw(); });
  cards(); draw(); byCountry();
})();
