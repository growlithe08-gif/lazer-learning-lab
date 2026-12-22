/* T19 · Conditions & Diseases Encyclopedia + educational Symptom Explorer (Wing 04).
   Data: conditions-data.js (Wikipedia infoboxes, read 15 December 2026). Not medical advice. */
(function () {
  'use strict';
  var D = window.LLL_CONDITIONS; if (!D) return;
  var root = document.getElementById('cond-app'); if (!root) return;
  var SYS = {}, SYM = {}, NS = 'Not in the source';
  D.sys.forEach(function (s) { SYS[s[0]] = { n: s[1], a: s[2] }; });
  D.sym.forEach(function (s) { SYM[s[0]] = s[1]; });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var state = { q: '', sys: 'all', letter: 'all' };
  var letters = {}; D.c.forEach(function (c) { letters[c.n.charAt(0).toUpperCase()] = 1; });
  var counts = {}; D.c.forEach(function (c) { c.sys.forEach(function (s) { counts[s] = (counts[s] || 0) + 1; }); });
  var symCounts = {}; D.c.forEach(function (c) { c.sym.forEach(function (s) { symCounts[s] = (symCounts[s] || 0) + 1; }); });

  root.innerHTML =
    '<section class="cond-block" aria-labelledby="cond-ency-title"><h2 id="cond-ency-title">Encyclopedia · ' + D.c.length + ' conditions</h2>' +
    '<div class="cond-tools"><label class="cond-search"><span>Search by name</span><input type="search" id="cond-q" placeholder="Try asthma, leukemia or measles" autocomplete="off"></label>' +
    '<label class="cond-sel"><span>Body system or group</span><select id="cond-sys"><option value="all">All groups</option>' +
    D.sys.filter(function (s) { return counts[s[0]]; }).map(function (s) { return '<option value="' + s[0] + '">' + esc(s[1]) + ' (' + counts[s[0]] + ')</option>'; }).join('') + '</select></label></div>' +
    '<div class="cond-az" role="group" aria-label="Filter by first letter"><button type="button" data-l="all" aria-pressed="true">All</button>' +
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="false"' + (letters[l] ? '' : ' disabled') + '>' + l + '</button>'; }).join('') + '</div>' +
    '<p class="cond-count" id="cond-count" aria-live="polite"></p><div class="cond-list" id="cond-list"></div></section>' +
    '<section class="cond-block cond-explorer" id="symptom-explorer" aria-labelledby="cond-sx-title"><h2 id="cond-sx-title">Symptom Explorer</h2>' +
    '<div class="cond-disclaimer" role="note"><strong>This is not medical advice.</strong> The explorer is a learning tool that compares words in encyclopedia entries. It cannot tell you what is wrong, and many conditions share the same signs. If you feel unwell, tell a parent, carer or teacher and see a licensed doctor, nurse or pharmacist. In an emergency, call your local emergency number.</div>' +
    '<p>Tick the signs you want to learn about. The explorer lists up to five entries whose sourced symptom lists mention the most of them.</p>' +
    '<div class="cond-syms" id="cond-syms">' + D.sym.filter(function (s) { return symCounts[s[0]] && s[0] !== 'pain'; }).map(function (s) { return '<label><input type="checkbox" value="' + s[0] + '"> ' + esc(s[1]) + '</label>'; }).join('') + '</div>' +
    '<div class="cond-sx-acts"><button type="button" class="cond-btn" id="cond-sx-go">Show matching entries</button><button type="button" class="cond-btn ghost" id="cond-sx-clear">Clear</button></div>' +
    '<div id="cond-sx-out" aria-live="polite"></div></section>';

  var $ = function (id) { return document.getElementById(id); };
  function field(c, k) { return c.f[k] || ''; }
  function sec(title, body) { return '<div class="cond-sec"><h4>' + title + '</h4><p>' + (body ? esc(cap(body)) : '<span class="cond-ns">' + NS + '</span>') + '</p></div>'; }
  function card(c, open) {
    var groups = c.sys.map(function (s) { return SYS[s] ? SYS[s].n : s; });
    var anat = c.sys.map(function (s) { return SYS[s] && SYS[s].a; }).filter(Boolean)[0];
    var ov = [];
    if (c.f.synonyms) ov.push('Also called: ' + c.f.synonyms + '.');
    if (c.f.specialty) ov.push('Doctors who treat it: ' + c.f.specialty + '.');
    if (c.f.types) ov.push('Types: ' + c.f.types + '.');
    if (c.f.onset) ov.push('Usual onset: ' + c.f.onset + '.');
    if (c.f.duration) ov.push('Duration: ' + c.f.duration + '.');
    var dx = [field(c, 'diagnosis') && 'Diagnosis: ' + field(c, 'diagnosis'), field(c, 'treatment') && 'Treatment: ' + field(c, 'treatment'), field(c, 'medication') && 'Medicines: ' + field(c, 'medication')].filter(Boolean).join('. ');
    var cr = [field(c, 'causes') && 'Causes: ' + field(c, 'causes'), field(c, 'risks') && 'Risk factors: ' + field(c, 'risks')].filter(Boolean).join('. ');
    var out = [field(c, 'prognosis') && 'Outlook: ' + field(c, 'prognosis'), field(c, 'frequency') && 'How common: ' + field(c, 'frequency'), field(c, 'deaths') && 'Deaths: ' + field(c, 'deaths')].filter(Boolean).join('. ');
    return '<details class="cond-card" id="c-' + c.id + '"' + (open ? ' open' : '') + '><summary><span class="cond-name">' + esc(c.n) + '</span><span class="cond-tags">' + groups.map(function (g) { return '<span>' + esc(g) + '</span>'; }).join('') + '</span></summary>' +
      '<div class="cond-body">' + sec('Overview', ov.join(' ')) + sec('Symptoms', field(c, 'symptoms')) + sec('Causes and risk factors', cr) + sec('Prevention', field(c, 'prevention')) + sec('Diagnosis and treatment', dx) + (out ? sec('Outlook and numbers', out) : '') +
      '<p class="cond-links">' + (anat ? '<a href="anatomy.html#' + anat + '">See the ' + esc(SYS[c.sys.filter(function (s) { return SYS[s] && SYS[s].a; })[0]].n.toLowerCase()) + ' in 3D Anatomy →</a>' : '<a href="anatomy.html">Explore 3D Anatomy →</a>') +
      '<a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(c.w) + '" rel="noopener noreferrer" target="_blank">Source: Wikipedia, “' + esc(c.n) + '” (read 15 December 2026) ↗</a></p></div></details>';
  }
  function render() {
    var q = state.q.toLowerCase();
    var list = D.c.filter(function (c) {
      if (state.sys !== 'all' && c.sys.indexOf(state.sys) < 0) return false;
      if (state.letter !== 'all' && c.n.charAt(0).toUpperCase() !== state.letter) return false;
      if (q && (c.n + ' ' + (c.f.synonyms || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    $('cond-count').textContent = list.length + (list.length === 1 ? ' condition' : ' conditions') + ' shown';
    $('cond-list').innerHTML = list.length ? list.map(function (c) { return card(c, list.length === 1); }).join('') : '<p>No condition matches. Try another name or group.</p>';
  }
  $('cond-q').addEventListener('input', function (e) { state.q = e.target.value.trim(); render(); });
  $('cond-sys').addEventListener('change', function (e) { state.sys = e.target.value; render(); });
  root.querySelector('.cond-az').addEventListener('click', function (e) {
    var b = e.target.closest('[data-l]'); if (!b || b.disabled) return; state.letter = b.dataset.l;
    root.querySelectorAll('.cond-az [data-l]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); render();
  });
  $('cond-sx-clear').addEventListener('click', function () { root.querySelectorAll('#cond-syms input').forEach(function (i) { i.checked = false; }); $('cond-sx-out').innerHTML = ''; });
  $('cond-sx-go').addEventListener('click', function () {
    var pick = [].map.call(root.querySelectorAll('#cond-syms input:checked'), function (i) { return i.value; });
    if (!pick.length) { $('cond-sx-out').innerHTML = '<p>Tick at least one sign first.</p>'; return; }
    var scored = D.c.map(function (c) { var hit = pick.filter(function (p) { return c.sym.indexOf(p) >= 0; }); return { c: c, hit: hit, score: hit.length - 0.01 * (c.sym.length - hit.length) }; })
      .filter(function (x) { return x.hit.length; }).sort(function (a, b) { return b.score - a.score || a.c.n.localeCompare(b.c.n); }).slice(0, 5);
    $('cond-sx-out').innerHTML = scored.length ? '<p class="cond-sx-note">Entries whose sourced symptoms mention the most of your ticks. This is a word match, not a diagnosis.</p><ol class="cond-sx-list">' + scored.map(function (x) {
      return '<li><a href="#c-' + x.c.id + '" data-open="' + x.c.id + '">' + esc(x.c.n) + '</a> <small>matches ' + x.hit.length + ' of ' + pick.length + ': ' + x.hit.map(function (h) { return esc(SYM[h]); }).join(', ') + '</small></li>';
    }).join('') + '</ol><p class="cond-sx-note">Still worried? Talk to a licensed doctor, nurse or pharmacist.</p>' : '<p>No entry lists those signs together. That says nothing about your health; see a doctor if you are unwell.</p>';
  });
  $('symptom-explorer').addEventListener('click', function (e) {
    var a = e.target.closest('[data-open]'); if (!a) return; e.preventDefault();
    state.q = ''; state.sys = 'all'; state.letter = 'all'; $('cond-q').value = ''; $('cond-sys').value = 'all';
    root.querySelectorAll('.cond-az [data-l]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.l === 'all' ? 'true' : 'false'); });
    render(); var el = document.getElementById('c-' + a.dataset.open); if (el) { el.open = true; el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); el.querySelector('summary').focus(); }
  });
  var h = location.hash.replace('#c-', ''); render();
  if (h && document.getElementById('c-' + h)) { var el = document.getElementById('c-' + h); el.open = true; setTimeout(function () { el.scrollIntoView(); }, 50); }
})();
