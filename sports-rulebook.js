/* 23 Dec 2026: "Rulebook" dossier on each Wing 06 championship room: format, rule eras, scoring, offences, penalties and disqualification.
   Data per room in rules/<page>.js, fetched only when the visitor scrolls near the section (never inlined). */
(function () {
  'use strict';
  var page = (document.documentElement.getAttribute('data-lab-page') || location.pathname.split('/').pop() || '').toLowerCase();
  var ROOMS = 'fifa-world-cup premier-league la-liga serie-a bundesliga ligue-1 efl motogp boxing-championship ufc tennis cricket nba nfl mlb nhl tour-de-france chess olympics wrestling field-hockey champions-league europa-league conference-league copa-libertadores afc-champions-league caf-champions-league euro copa-america afcon asian-cup wnba euroleague giro-d-italia vuelta'.split(' ');
  if (ROOMS.indexOf(page.replace('.html', '')) < 0 || document.getElementById('rulebook')) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  /* bodies are plain text; the only markup allowed back is a link to another room of the Lab */
  var body = function (s) { return esc(s).replace(/&lt;a href=&quot;([a-z0-9-]+\.html)&quot;&gt;([^&]+)&lt;\/a&gt;/g, '<a href="$1">$2</a>'); };
  var sec = document.createElement('section'); sec.id = 'rulebook'; sec.className = 'sport-ledger rb-section'; sec.setAttribute('aria-labelledby', 'rulebook-h');
  sec.innerHTML = '<h2 id="rulebook-h">Rulebook: format, eras, offences &amp; penalties</h2><p class="sport-note rb-wait">Opening the rulebook…</p>';
  var anchor = document.getElementById('regulations'), led = document.getElementById('champions-ledger') || document.getElementById('record-ledger');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
  else if (led && led.parentNode) led.parentNode.insertBefore(sec, led);
  else (document.querySelector('main .lllx-wrap') || document.querySelector('main') || document.body).appendChild(sec);
  var started = false;
  function render() {
    var R = (window.LLL_RULEBOOK || {})[page];
    if (!R) { sec.querySelector('.rb-wait').textContent = 'The rulebook could not be loaded. Reload the page to try again.'; return; }
    var n = 0, h = '<p class="sport-note">' + esc(R.name) + '. Read from English Wikipedia on ' + esc(R.read) + ': ' + R.src.map(function (t) { return '<a href="https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')) + '" target="_blank" rel="noopener noreferrer">' + esc(t) + '</a>'; }).join(', ') + '.</p>' +
      '<label class="champ-find rb-find"><span class="sr-only">Search the rulebook</span><input type="search" placeholder="Search the rulebook" autocomplete="off"></label><div class="rb-groups">';
    R.sec.forEach(function (g, gi) {
      h += '<div class="rb-group"><h3>' + esc(g.h) + '</h3>' + g.i.map(function (it) { n++; return '<details class="reg-item rb-item"' + (gi === 0 ? ' open' : '') + '><summary><b>' + esc(it[0]) + '</b></summary><p>' + body(it[1]) + '</p></details>'; }).join('') + '</div>';
    });
    sec.innerHTML = sec.querySelector('h2').outerHTML + h + '</div><p class="champ-count rb-count" aria-live="polite"></p>';
    var inp = sec.querySelector('input'), items = [].slice.call(sec.querySelectorAll('.rb-item')), cnt = sec.querySelector('.rb-count');
    inp.addEventListener('input', function () {
      var q = inp.value.trim().toLowerCase(), k = 0;
      items.forEach(function (d) { var hit = !q || d.textContent.toLowerCase().indexOf(q) > -1; d.hidden = !hit; if (hit) { k++; if (q) d.open = true; } });
      [].forEach.call(sec.querySelectorAll('.rb-group'), function (g) { g.hidden = !g.querySelector('.rb-item:not([hidden])'); });
      cnt.textContent = q ? k + ' of ' + n + ' rules match' : '';
    });
  }
  function load() {
    if (started) return; started = true;
    var s = document.createElement('script'); s.src = 'rules/' + page.replace('.html', '.js'); s.async = true;
    s.onload = render; s.onerror = render; document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); } }, { rootMargin: '900px 0px' }); io.observe(sec); }
  else load();
  /* sections inside a closed fold never intersect, so fetch the small file once the page is idle; a deep link to #rulebook fetches it at once */
  if (/rulebook/.test(location.hash)) load();
  else if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 4000 }); else setTimeout(load, 2500);
})();
