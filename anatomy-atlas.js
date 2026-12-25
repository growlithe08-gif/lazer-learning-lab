/* T8ch: Atlas of every part — all 11 body systems in one searchable index. Each part opens a card with its region, system and function note. */
(function () {
  'use strict';
  var SYS = [['skeletal','Skeletal','🦴'],['muscular','Muscular','💪'],['nervous','Nervous','🧠'],['circulatory','Cardiovascular','❤️'],['respiratory','Respiratory','🫁'],['digestive','Digestive','🍽️'],['lymphatic','Lymphatic & immune','🛡️'],['endocrine','Endocrine','🧪'],['integumentary','Integumentary (skin)','🖐️'],['urinary','Urinary & renal','💧'],['reproductive','Reproductive','🧬']];
  var label = {}; SYS.forEach(function (s) { label[s[0]] = s[1]; });
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var host = document.getElementById('anat-atlas'); if (!host) return;
  var parts = [], seen = {};
  function add(name, sys, region, text, src) {
    var k = String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); if (!k || seen[k + '|' + sys]) return; seen[k + '|' + sys] = 1;
    parts.push({ n: name, s: sys, r: region || '', t: text || '', src: src });
  }
  function fromData() {
    var lists = {
      BONES: typeof BONES !== 'undefined' ? BONES : [], ORGANS: typeof ORGANS !== 'undefined' ? ORGANS : [],
      MUSCLES: typeof MUSCLES !== 'undefined' ? MUSCLES : [], SKIN_PARTS: typeof SKIN_PARTS !== 'undefined' ? SKIN_PARTS : []
    };
    ['BONES', 'ORGANS', 'MUSCLES', 'SKIN_PARTS'].forEach(function (nm) {
      var arr = lists[nm];   // top-level const arrays of anatomy-data.js, by name: the site's security policy forbids eval
      (arr || []).forEach(function (p) {
        var systems = p.systems || (nm === 'BONES' ? ['skeletal'] : nm === 'MUSCLES' ? ['muscular'] : nm === 'SKIN_PARTS' ? ['integumentary'] : []);
        systems.forEach(function (s) { add(p.name, s, p.region, p.text, 'model'); });
      });
    });
    (window.LLL_ATLAS_EXTRA || []).concat(window.LLL_ATLAS_EXTRA2 || []).forEach(function (r) { add(r[0], r[1], r[2], r[3], 'atlas'); });
  }
  function build(manifest) {
    fromData();
    if (manifest) (manifest.entries || []).forEach(function (e) { if (e.n) (e.s || []).forEach(function (s) { add(e.n, s, e.r, '', '3d'); }); });
    parts.sort(function (a, b) { return a.n.localeCompare(b.n); });
    draw();
  }
  host.innerHTML = '<h2>Atlas of every part · all 11 body systems</h2><p class="sport-note" id="atl-count"></p>' +
    '<div class="week-tabs" id="atl-sys" role="group" aria-label="Filter by body system"></div>' +
    '<input class="search-input" id="atl-q" type="search" placeholder="Search the atlas, e.g. mitral valve, vagus nerve, ovary" autocomplete="off" aria-label="Search every anatomical part">' +
    '<div id="atl-list" class="atl-list"></div>';
  var cur = 'all', q = '';
  var chips = host.querySelector('#atl-sys');
  chips.innerHTML = '<button type="button" class="week-tab active" data-sys="all">All systems</button>' + SYS.map(function (s) { return '<button type="button" class="week-tab" data-sys="' + s[0] + '">' + s[2] + ' ' + s[1] + '</button>'; }).join('');
  chips.addEventListener('click', function (e) { var b = e.target.closest('[data-sys]'); if (!b) return; cur = b.dataset.sys; [].forEach.call(chips.children, function (c) { c.classList.toggle('active', c === b); }); draw(); });
  host.querySelector('#atl-q').addEventListener('input', function (e) { q = e.target.value.toLowerCase().trim(); draw(); });
  function draw() {
    var list = parts.filter(function (p) { return (cur === 'all' || p.s === cur) && (!q || (p.n + ' ' + p.r + ' ' + label[p.s]).toLowerCase().indexOf(q) > -1); });
    var uniq = {}; parts.forEach(function (p) { uniq[p.n.toLowerCase()] = 1; });
    host.querySelector('#atl-count').textContent = Object.keys(uniq).length.toLocaleString() + ' parts across ' + SYS.length + ' systems. Showing ' + list.length + '. Select any part for its region, system and function.';
    var out = host.querySelector('#atl-list'), by = {};
    list.forEach(function (p) { (by[p.s] = by[p.s] || []).push(p); });
    out.innerHTML = list.length ? SYS.filter(function (s) { return by[s[0]]; }).map(function (s) {
      return '<h3>' + s[2] + ' ' + s[1] + ' · ' + by[s[0]].length + '</h3><div class="atl-grid">' + by[s[0]].slice(0, cur === 'all' && !q ? 24 : 400).map(function (p) { return '<button type="button" class="atl-item" data-i="' + parts.indexOf(p) + '">' + esc(p.n) + '</button>'; }).join('') + (cur === 'all' && !q && by[s[0]].length > 24 ? '<span class="atl-more">+' + (by[s[0]].length - 24) + ' more. Choose this system above to see all.</span>' : '') + '</div>';
    }).join('') : '<p class="sport-note">No part matches that search.</p>';
  }
  var modal = null, last = null, y = 0;
  function open(p, from) {
    if (!modal) {
      modal = document.createElement('div'); modal.className = 'pt-modal atl-modal'; modal.hidden = true;
      modal.innerHTML = '<div class="pt-backdrop" data-atl-close></div><div class="pt-card" role="dialog" aria-modal="true" aria-labelledby="atl-title" tabindex="-1"><button type="button" class="pt-close" data-atl-close aria-label="Close">×</button><div class="atl-body"></div></div>';
      document.body.appendChild(modal);
      modal.addEventListener('click', function (e) { if (e.target.closest('[data-atl-close]')) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    }
    last = from; y = window.pageYOffset;
    var note = p.t || (p.src === '3d' ? 'A structure in the 3D model above. Switch to the ' + esc(label[p.s]) + ' view and select it there to see it in place.' : '');
    modal.querySelector('.atl-body').innerHTML = '<h3 id="atl-title">' + esc(p.n) + '</h3><p class="sport-dim">' + esc(label[p.s]) + ' system' + (p.r ? ' · ' + esc(p.r) : '') + '</p>' +
      (window.LLL_ANAT_REPORT_HTML ? window.LLL_ANAT_REPORT_HTML(p.n, label[p.s] + ' system', p.r, note, 'h4') : '<h4 class="ath-h">Anatomical region</h4><p>' + esc(p.r || 'Not in the anatomy file') + '</p>');
    modal.hidden = false; document.body.classList.add('pt-modal-open'); var c = modal.querySelector('.pt-card'); c.focus(); c.scrollTop = 0;
  }
  function close() { modal.hidden = true; document.body.classList.remove('pt-modal-open'); window.scrollTo(0, y); if (last && last.focus) try { last.focus({ preventScroll: true }); } catch (e) {} }
  host.addEventListener('click', function (e) { var b = e.target.closest('.atl-item'); if (b) open(parts[+b.dataset.i], b); });
  fetch('anat3d-manifest.json').then(function (r) { return r.json(); }).then(build).catch(function () { build(null); });
  window.LLL_ATLAS = { parts: parts };
})();
