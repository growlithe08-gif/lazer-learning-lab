/* Syllabus search: every result is a direct link to its room; topic matches jump to the heading on that page (by id, or by a text-fragment highlight). */
(function () {
  'use strict';
  var input = document.getElementById('directory-search'), box = input && input.closest('.dir-search'); if (!input || !box) return;
  var IDX = window.LLL_SYLLABUS_INDEX || { pages: [], extra: [] };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var wingOf = {}, nameOf = {};
  [].slice.call(document.querySelectorAll('.dir-wing')).forEach(function (g) {
    var h = g.querySelector('h2'), n = h && h.querySelector('span'), wing = h ? ((n ? n.textContent.trim() + ' · ' : '') + h.textContent.replace(n ? n.textContent : '', '').trim()) : '';
    [].slice.call(g.querySelectorAll('.dir-link[href]')).forEach(function (l) { var b = l.getAttribute('href').split('#')[0].split('?')[0]; if (!wingOf[b]) { wingOf[b] = wing; nameOf[b] = (l.firstChild && l.firstChild.textContent || l.textContent).replace(/\s*Open ↗\s*$/, '').replace(/\s+/g, ' ').trim(); } });
  });
  var out = document.createElement('section'); out.id = 'dir-results'; out.className = 'dir-results'; out.setAttribute('aria-label', 'Search results'); out.hidden = true;
  box.appendChild(out);
  var frag = function (t) { return '#:~:text=' + encodeURIComponent(t.slice(0, 60)); };
  function run() {
    var q = input.value.trim(); if (q.length < 2) { out.hidden = true; out.innerHTML = ''; return; }
    var res = window.LLL_SYLLABUS_FIND ? window.LLL_SYLLABUS_FIND(q, wingOf) : [];
    var n = res.length; res = res.slice(0, 16); out.hidden = false;
    out.innerHTML = n ? '<h2>' + n + ' direct link' + (n === 1 ? '' : 's') + (n > 16 ? ' \u00b7 top 16 shown' : '') + '</h2><ul>' + res.map(function (r) { return '<li><a href="' + esc(r.href) + '"><strong>' + esc(r.title) + '</strong><small>' + esc((r.wing ? r.wing + ' \u00b7 ' : '') + r.why) + '</small><span aria-hidden="true">\u2192</span></a></li>'; }).join('') + '</ul><p class="dir-fine">Topic links open the room at that heading, highlighted where your browser supports it. The list below narrows to matching rooms as you type.</p>' : '<h2>No match yet</h2><p class="dir-fine">Try a shorter word, a room name or a country.</p>';
    /* T8cn: bring the search bar to the top of the screen so the floating results are always in view */
    var r0 = box.getBoundingClientRect(); if (r0.top > window.innerHeight * 0.4 || r0.top < 60) window.scrollTo({ top: window.scrollY + r0.top - 70, behavior: 'instant' });
  }
  input.addEventListener('input', run); input.addEventListener('keydown', function (e) { if (e.key === 'Escape') { out.hidden = true; } else if (e.key === 'Enter') { var a = out.querySelector('a'); if (a) { e.preventDefault(); location.href = a.getAttribute('href'); } } }); document.addEventListener('click', function (e) { if (!box.contains(e.target)) out.hidden = true; }); input.addEventListener('focus', function () { if (input.value.trim().length > 1) run(); }); run();
  window.LLL_SYLLABUS_SEARCH = { run: run };
})();
