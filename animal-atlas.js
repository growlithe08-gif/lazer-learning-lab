/* Animal A-Z Atlas (Wing 05): 500 species by letter, scientific class and IUCN conservation status. */
(function () {
  'use strict';
  var A = window.LLL_ATLAS, root = document.getElementById('az-root'); if (!A || !root) return;
  var R = A.rows, IU = A.iucn, CL = A.classes, BI = A.biomes;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ORDER = ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE'];
  var st = { q: '', cls: '', iucn: '', biome: '', letter: '' };
  var clsCount = {}, iuCount = {}, letCount = {};
  R.forEach(function (r) { clsCount[r[3]] = (clsCount[r[3]] || 0) + 1; var k = r[4] || 'NYS'; iuCount[k] = (iuCount[k] || 0) + 1; var L = letter(r[1]); letCount[L] = (letCount[L] || 0) + 1; });
  function letter(n) { var c = n.replace(/[^A-Za-zÀ-ÿ]/g, '').charAt(0).toUpperCase(); try { c = c.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { } return c || '#'; }
  var badge = function (c) { return c ? '<span class="az-iu az-' + c + '" title="' + esc(IU[c] || c) + '">' + c + '</span>' : '<span class="az-iu az-nys" title="Conservation status no IUCN citation found">?</span>'; };
  var iuName = function (c) { return c ? (IU[c] || c) : 'No IUCN citation found'; };
  var clsKeys = Object.keys(clsCount).sort(function (a, b) { return clsCount[b] - clsCount[a]; });
  var iuKeys = ORDER.filter(function (k) { return iuCount[k]; }).concat(iuCount.NYS ? ['NYS'] : []);
  root.innerHTML = '<div class="az-lead"><p>' + R.length + ' animals across ' + clsKeys.length + ' scientific classes. Tap a class or a conservation status to filter, jump to a letter, or open any animal for its dossier.</p></div>' +
    '<h2>By scientific class</h2><div class="az-chips" id="az-cls"></div><h2>By conservation status</h2><div class="az-chips" id="az-iu"></div>' +
    '<h2>Find an animal</h2><div class="az-bar"><label>Search<input type="search" id="az-q" placeholder="Name or scientific name"></label><label>Biome<select id="az-b"><option value="">All biomes</option>' + BI.map(function (b, i) { return '<option value="' + i + '">' + esc(b[1] + ' ' + b[0]) + '</option>'; }).join('') + '</select></label><button type="button" class="az-btn" id="az-clear">Clear filters</button></div>' +
    '<nav class="az-letters" id="az-let" aria-label="Jump to a letter"></nav><p id="az-sum" role="status" aria-live="polite"></p><div id="az-list"></div>' +
    '<p class="az-fine">Class is assigned by the Lab from each scientific name. Conservation status uses IUCN Red List categories entered from the editor\'s knowledge and not re-read live on 3 December 2026; a ? means No IUCN citation found. Check any animal on the official IUCN Red List through its dossier link.</p>';
  var $ = function (i) { return document.getElementById(i); };
  function chips() {
    $('az-cls').innerHTML = '<button type="button" class="az-chip' + (st.cls ? '' : ' on') + '" data-cls="">All <b>' + R.length + '</b></button>' + clsKeys.map(function (k) { return '<button type="button" class="az-chip' + (st.cls === k ? ' on' : '') + '" data-cls="' + esc(k) + '">' + esc(CL[k] || k) + ' <i>' + esc(k) + '</i> <b>' + clsCount[k] + '</b></button>'; }).join('');
    $('az-iu').innerHTML = '<button type="button" class="az-chip' + (st.iucn ? '' : ' on') + '" data-iu="">All <b>' + R.length + '</b></button>' + iuKeys.map(function (k) { return '<button type="button" class="az-chip' + (st.iucn === k ? ' on' : '') + '" data-iu="' + k + '">' + (k === 'NYS' ? '? No IUCN citation found' : k + ' ' + esc(IU[k] || k)) + ' <b>' + iuCount[k] + '</b></button>'; }).join('');
  }
  function list() {
    var q = st.q.trim().toLowerCase(), sel = R.map(function (r, i) { return i; }).filter(function (i) { var r = R[i];
      return (!st.cls || r[3] === st.cls) && (!st.iucn || (st.iucn === 'NYS' ? !r[4] : r[4] === st.iucn)) && (st.biome === '' || r[5] === +st.biome) && (!q || (r[1] + ' ' + r[2]).toLowerCase().indexOf(q) >= 0) && (!st.letter || letter(r[1]) === st.letter); });
    sel.sort(function (a, b) { return R[a][1].localeCompare(R[b][1]); });
    var lc = {}; R.forEach(function (r, i) { var ok = (!st.cls || r[3] === st.cls) && (!st.iucn || (st.iucn === 'NYS' ? !r[4] : r[4] === st.iucn)) && (st.biome === '' || r[5] === +st.biome) && (!q || (r[1] + ' ' + r[2]).toLowerCase().indexOf(q) >= 0); if (ok) lc[letter(r[1])] = (lc[letter(r[1])] || 0) + 1; });
    $('az-let').innerHTML = '<button type="button" class="az-l' + (st.letter ? '' : ' on') + '" data-l="">All</button>' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (c) { return '<button type="button" class="az-l' + (st.letter === c ? ' on' : '') + '"' + (lc[c] ? '' : ' disabled') + ' data-l="' + c + '">' + c + (lc[c] ? '<small>' + lc[c] + '</small>' : '') + '</button>'; }).join('');
    $('az-sum').textContent = sel.length + ' of ' + R.length + ' animals shown.';
    var h = '', cur = '';
    sel.forEach(function (i) { var r = R[i], L = letter(r[1]); if (L !== cur) { if (cur) h += '</ul></section>'; cur = L; h += '<section class="az-sec" id="az-sec-' + L + '"><h3>Animals that start with ' + L + ' <small>' + sel.filter(function (j) { return letter(R[j][1]) === L; }).length + '</small></h3><ul class="az-ul">'; }
      h += '<li><button type="button" class="az-row" data-i="' + i + '"><span class="az-nm">' + esc(r[1]) + '<em>' + esc(r[2]) + '</em></span><span class="az-cl">' + esc(CL[r[3]] || r[3]) + '</span>' + badge(r[4]) + '</button></li>'; });
    if (cur) h += '</ul></section>'; $('az-list').innerHTML = h || '<p>No animal matches. Clear a filter to see more.</p>';
  }
  root.addEventListener('click', function (e) {
    var c = e.target.closest('[data-cls]'), u = e.target.closest('[data-iu]'), l = e.target.closest('[data-l]'), r = e.target.closest('.az-row');
    if (c) { st.cls = c.dataset.cls; chips(); list(); } else if (u) { st.iucn = u.dataset.iu; chips(); list(); } else if (l && !l.disabled) { st.letter = l.dataset.l; list(); if (st.letter) { var s = document.getElementById('az-sec-' + st.letter); if (s) s.scrollIntoView({ block: 'start' }); } } else if (r) open(+r.dataset.i);
  });
  $('az-q').addEventListener('input', function () { st.q = this.value; list(); }); $('az-b').addEventListener('change', function () { st.biome = this.value; list(); });
  $('az-clear').addEventListener('click', function () { st = { q: '', cls: '', iucn: '', biome: '', letter: '' }; $('az-q').value = ''; $('az-b').value = ''; chips(); list(); });
  var dlg = document.createElement('div'); dlg.className = 'az-modal'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Animal dossier'); document.body.appendChild(dlg); var last = null;
  function open(i) {
    var r = R[i], b = BI[r[5]] || ['', '']; last = document.activeElement;
    dlg.innerHTML = '<div class="az-box"><button type="button" class="az-x" aria-label="Close">✕</button><h2>' + esc(r[1]) + '</h2><p class="az-sci"><em>' + esc(r[2]) + '</em></p><dl class="az-facts"><div><dt>Scientific class</dt><dd>' + esc(r[3]) + ' (' + esc(CL[r[3]] || r[3]) + ')</dd></div><div><dt>Conservation status</dt><dd>' + badge(r[4]) + ' ' + esc(iuName(r[4])) + (r[8] === 2 ? '<small class="az-sm"> · ' + esc(r[9] || 'IUCN Red List') + ', checked 16 December 2026</small>' : r[8] ? '<small class="az-sm"> · entered from the editor\'s knowledge</small>' : '') + '</dd></div><div><dt>Biome</dt><dd>' + esc(b[1] + ' ' + b[0]) + '</dd></div><div><dt>Diet</dt><dd>' + esc(r[7] || 'No IUCN citation found') + '</dd></div></dl><p>' + esc(r[6]) + '</p><p class="az-links"><a href="animals.html#station-zoo">Meet it in the Field Guide Zoo</a> · <a target="_blank" rel="noopener noreferrer" href="https://www.iucnredlist.org/search?query=' + encodeURIComponent(r[2]) + '&searchType=species">Check the IUCN Red List (research background)</a></p></div>';
    dlg.hidden = false; document.documentElement.classList.add('az-lock'); dlg.querySelector('.az-x').focus();
  }
  function close() { dlg.hidden = true; document.documentElement.classList.remove('az-lock'); if (last && last.focus) last.focus(); }
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.az-x')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) close(); });
  chips(); list();
})();
