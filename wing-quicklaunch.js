/* Quick-launch cards: the main hands-on tools of each wing, shown at the top of the wing page. */
(function () {
  'use strict';
  var Q = {
    1: [['🌌', 'Milky Way', 'Explore our galaxy', 'milky-way.html'] ],
    2: [['⏳', 'Time Machine', 'Step into eras and historic scenes', 'time-machine.html'], ['🏛', 'Architecture & World Wonders', 'Skyline Silhouette game', 'architecture.html']],
    3: [['🎭', 'Musicals', 'Twenty landmark shows and a screening room', 'musicals.html'], ['🎼', 'Soundtracks & Scores', 'Composers, instruments and leitmotifs', 'soundtracks.html'], ['🖼', 'Gallery', '18 artworks and sculptures', 'gallery.html']],
    4: [['⚛', 'Periodic Table', 'All 118 elements', 'periodic-table.html'], ['🫀', 'Anatomy', 'One body system at a time', 'anatomy.html']],
    5: [['🗺', 'World Map', 'Hover or click a country', 'map.html'], ['🔤', 'Languages & Writing Systems', 'Nine scripts and a matching game', 'languages.html'], ['✈', 'Departures', 'Boarding pass, quick flight or cockpit', 'departures.html']],
    6: [['🏁', 'Formula 1', 'Circuits, drive, teams and standings', 'f1.html'], ['🏅', 'Olympics', 'Medal table by country', 'olympics.html'], ['⚽', 'FIFA World Cup', 'Every final and national team', 'fifa-world-cup.html']],
    7: [['🎂', 'On Your Birthday', 'Find verified twins and dated events', 'birthday.html'], ['🧑‍🎨', 'Makers of the Moment', 'Influential people, remembered on anniversaries', 'makers.html']],
    8: [['🐉', 'Myth & Legend', 'Eight traditions compared', 'mythology.html'], ['📚', 'Library', '138 books and reading rooms', 'library.html']],
    9: [['⭐', 'Michelin Guide', 'Restaurants, chefs and star rankings', 'michelin.html']]
  };
  var n = Number(new URLSearchParams(location.search).get('wing')) || 1, items = Q[n]; if (!items) return;
  var anchor = document.getElementById('wing-intro'); if (!anchor) return;
  var st = document.createElement('style'); st.textContent = '.wq{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 4px;padding:0;list-style:none}.wq a{display:flex;gap:10px;align-items:center;min-width:210px;padding:10px 14px;border:1px solid rgba(212,175,55,.5);border-radius:12px;background:#141A2E;color:#e8ecf5;text-decoration:none}.wq a:hover,.wq a:focus-visible{border-color:#D4AF37;background:#1b2340;outline:none}.wq a:focus-visible{box-shadow:0 0 0 3px #45e8d6}.wq b{display:block;color:#D4AF37}.wq small{color:#c3cade}.wq i{font-style:normal;font-size:1.5rem}';
  document.head.appendChild(st);
  var ul = document.createElement('ul'); ul.className = 'wq'; ul.setAttribute('aria-label', 'Quick launch for this wing');
  ul.innerHTML = items.map(function (x) { return '<li><a href="' + x[3] + '"><i aria-hidden="true">' + x[0] + '</i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></a></li>'; }).join('');
  anchor.insertAdjacentElement('afterend', ul);
})();
