/* T8co: Makers & Moments Hall of Remembrance: five isometric emblems with links to the neighbouring rooms. */
(function () {
  'use strict';
  var ctl = document.querySelector('.archive-controls'); if (!ctl || !window.LLL_SPR) return;
  var E = [['candle', 'Remembrance', 'In Memoriam 2026', 'in-memoriam.html'], ['quill', 'Lives recorded', 'Archived weeks', 'makers-and-moments-2026.html'], ['hourglass', 'Dates of passing', 'On This Day', 'birthday.html'], ['laurel', 'Laurels', 'Nobel Prize Hall', 'nobel-science-history.html'], ['star', 'Birthdays', 'Famous birthdays', 'moments.html']];
  var sec = document.createElement('section'); sec.className = 'emb-hall emb-makers'; sec.setAttribute('aria-labelledby', 'me-h');
  sec.innerHTML = '<span class="emb-kick">THE HALL OF REMEMBRANCE</span><h2 id="me-h">Five Emblems of the Memorial Garden</h2><p>A candle for remembrance, a quill for lives recorded, an hourglass for the dates that mark them, a laurel for achievement and a star for birthdays. Each opens a neighbouring room.</p><div class="emb-row">' + E.map(function (e) { return '<a class="emb-item" href="' + e[3] + '">' + LLL_SPR.svg(e[0], e[1] + ' emblem', '#3a2018') + '<b>' + e[1] + '</b><small>' + e[2] + '</small></a>'; }).join('') + '</div>';
  ctl.parentNode.insertBefore(sec, ctl);
})();
