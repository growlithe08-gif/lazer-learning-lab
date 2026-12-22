/* boxing-championship.html · "World champions of every belt" (23 Dec 2026). Data: boxing-world-titles-data.js
   (scripts/build_boxing_titles.py), fetched when the visitor scrolls near the section. */
(function () {
  'use strict';
  var sec = document.getElementById('bx-belts'); if (!sec) return;
  var $ = function (s) { return sec.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NAME = { Ring: 'The Ring' }, D, list = [], shown = 0, PAGE = 100;
  function yr(d) { return d ? d.slice(0, 4) : ''; }
  function draw() {
    var q = $('#bb-q').value.trim().toLowerCase(), b = $('#bb-body').value, w = $('#bb-w').value, sx = $('#bb-sex').value;
    list = D.rows.filter(function (r) { return (!b || r[7].indexOf(b) >= 0) && (!w || r[8].indexOf(w) >= 0) && (!sx || r[5] === sx) && (!q || (r[0] + ' ' + r[6]).toLowerCase().indexOf(q) >= 0); });
    shown = 0; $('#bb-rows').innerHTML = ''; more();
  }
  function more() {
    $('#bb-rows').insertAdjacentHTML('beforeend', list.slice(shown, shown + PAGE).map(function (r) {
      return '<tr><td><a href="https://en.wikipedia.org/wiki/' + esc(encodeURIComponent(r[1].replace(/ /g, '_'))) + '" target="_blank" rel="noopener noreferrer">' + esc(r[0]) + '</a></td><td>' + esc(r[6]) + '</td><td>' + esc(yr(r[3]) + (r[4] ? '–' + yr(r[4]) : '')) + '</td><td>' +
        r[7].map(function (x) { return '<span class="bb-belt">' + esc(NAME[x] || x) + '</span>'; }).join(' ') + '</td><td>' + esc(r[8].join(', ')) + '</td></tr>';
    }).join(''));
    shown = Math.min(list.length, shown + PAGE);
    $('#bb-count').textContent = list.length.toLocaleString('en-GB') + ' world champion' + (list.length === 1 ? '' : 's') + (list.length > shown ? ', showing ' + shown.toLocaleString('en-GB') : '');
    $('#bb-more').hidden = shown >= list.length;
  }
  function render() {
    D = window.LLL_BOX_TITLES; if (!D) { $('#bb-count').textContent = 'The champions list did not load. Reload the page to try again.'; return; }
    $('#bb-body').innerHTML = '<option value="">Any belt</option>' + ['WBA', 'WBC', 'IBF', 'WBO', 'Ring'].map(function (b) { return '<option value="' + b + '">' + (NAME[b] || b) + ' (' + (D.count[b] || 0) + ')</option>'; }).join('');
    $('#bb-w').innerHTML = '<option value="">Any weight</option>' + D.weights.map(function (w) { return '<option>' + esc(w) + '</option>'; }).join('');
    ['#bb-q', '#bb-body', '#bb-w', '#bb-sex'].forEach(function (s) { $(s).addEventListener(s === '#bb-q' ? 'input' : 'change', draw); });
    $('#bb-more').addEventListener('click', more); draw();
  }
  var go = false;
  function load() { if (go) return; go = true; var s = document.createElement('script'); s.src = 'boxing-world-titles-data.js'; s.async = true; s.onload = render; s.onerror = render; document.head.appendChild(s); }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '800px 0px' }); io.observe(sec); }
  else load();
})();
