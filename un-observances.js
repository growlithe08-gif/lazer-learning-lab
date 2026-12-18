/* un-observances.js — T20. Searchable directory of every UN international day, week and
   moveable observance in un-observances-data.js, filterable by theme and month.
   Mounts on #un-obs-app (Alliances, Accessibility Lab). Each fixed date links to the
   366-day On This Day calendar (birthday.html#otd-M-D). */
(function () {
  'use strict';
  var U = window.LLL_UN_OBS, host = document.getElementById('un-obs-app'); if (!U || !host) return;
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var TN = U.themeNames || {}, TH = U.themes || {}, NOART = U.noArticle || [], UNL = U.unlisted || [];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* one flat list: kind d(ay) / w(eek) / m(oveable) */
  var ALL = [];
  U.days.forEach(function (x) { ALL.push({ k: 'd', m: x[0], d: x[1], n: x[2], a: x[3] }); });
  U.weeks.forEach(function (x) { ALL.push({ k: 'w', m: x[0], d: x[1], m2: x[2], d2: x[3], n: x[4], a: x[5] }); });
  U.moveable.forEach(function (x) { ALL.push({ k: 'v', when: x[0], n: x[1], a: x[2] }); });
  ALL.forEach(function (o) { o.t = TH[o.n] || 'x'; });
  var start = (host.getAttribute('data-theme') || '').replace(/[^arhepx]/g, '');
  var chips = '<button type="button" class="un-chip" data-t="" aria-pressed="' + (!start) + '">All themes <small>' + ALL.length + '</small></button>' +
    Object.keys(TN).map(function (k) { var c = ALL.filter(function (o) { return o.t.indexOf(k) > -1; }).length; return '<button type="button" class="un-chip un-t-' + k + '" data-t="' + k + '" aria-pressed="' + (start === k) + '">' + esc(TN[k]) + ' <small>' + c + '</small></button>'; }).join('');
  host.innerHTML = '<div class="un-chips" role="group" aria-label="Filter by theme">' + chips + '</div>' +
    '<div class="un-bar"><label>Search <input type="search" id="un-q" placeholder="e.g. water, sign language, peace"></label><label>Month <select id="un-m"><option value="0">All months</option>' + MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + '</option>'; }).join('') + '</select></label>' +
    '<label>Show <select id="un-k"><option value="">Days, weeks and moveable days</option><option value="d">International days</option><option value="w">International weeks</option><option value="v">Moveable days</option></select></label>' +
    '<button type="button" class="un-today" id="un-today">Today</button><p id="un-n" role="status" aria-live="polite"></p></div><div id="un-list"></div>';
  var q = host.querySelector('#un-q'), m = host.querySelector('#un-m'), kk = host.querySelector('#un-k'), n = host.querySelector('#un-n'), out = host.querySelector('#un-list'), theme = start;
  function tags(o) { return '<span class="un-tags">' + o.t.split('').map(function (c) { return '<i class="un-t-' + c + '">' + esc(TN[c] || '') + '</i>'; }).join('') + '</span>'; }
  function note(o) {
    if (UNL.indexOf(o.n) > -1) return ' <em class="un-note">Not on the UN’s own list: kept as an agency or partner observance.</em>';
    if (NOART.indexOf(o.n) > -1) return ' <em class="un-note">On Wikipedia’s list of UN observances; not separately confirmed on un.org.</em>';
    return '';
  }
  function otd(mo, d, label) { return '<a class="un-day" href="birthday.html#otd-' + mo + '-' + d + '" title="Open ' + d + ' ' + MON[mo - 1] + ' in On This Day">' + label + '</a>'; }
  function row(o) {
    var when;
    if (o.k === 'd') when = otd(o.m, o.d, o.d + ' ' + MON[o.m - 1].slice(0, 3));
    else if (o.k === 'w') when = otd(o.m, o.d, o.d + (o.m2 === o.m ? '' : ' ' + MON[o.m - 1].slice(0, 3)) + '–' + o.d2 + ' ' + MON[o.m2 - 1].slice(0, 3));
    else when = '<b>' + esc(o.when) + '</b>';
    return '<li class="un-' + o.k + '">' + when + '<span><strong>' + esc(o.n) + '</strong>' + (o.k === 'w' ? ' (week)' : '') + ' ' + esc(o.a) + note(o) + tags(o) + '</span></li>';
  }
  function draw() {
    var t = q.value.trim().toLowerCase(), mo = +m.value, kind = kk.value, cnt = 0, html = '';
    var list = ALL.filter(function (o) {
      return (!theme || o.t.indexOf(theme) > -1) && (!kind || o.k === kind) && (!t || (o.n + ' ' + o.a + ' ' + o.t.split('').map(function (c) { return TN[c]; }).join(' ')).toLowerCase().indexOf(t) > -1);
    });
    for (var i = 1; i <= 12; i++) {
      if (mo && mo !== i) continue;
      var r = list.filter(function (o) { return o.k !== 'v' && o.m === i; }).sort(function (a, b) { return a.d - b.d; });
      if (!r.length) continue; cnt += r.length;
      html += '<section class="un-mon"><h3>' + MON[i - 1] + ' <small>' + r.length + '</small></h3><ul>' + r.map(row).join('') + '</ul></section>';
    }
    var mv = mo ? [] : list.filter(function (o) { return o.k === 'v'; });
    if (mv.length) { cnt += mv.length; html += '<section class="un-mon"><h3>Moveable days <small>' + mv.length + '</small></h3><ul>' + mv.map(row).join('') + '</ul></section>'; }
    n.textContent = cnt + (cnt === 1 ? ' observance' : ' observances') + ' shown' + (theme ? ' in ' + TN[theme] : '') + '.';
    out.innerHTML = html || '<p>No match. Try a shorter word or another theme.</p>';
  }
  host.querySelector('.un-chips').addEventListener('click', function (e) {
    var b = e.target.closest('.un-chip'); if (!b) return; theme = b.getAttribute('data-t');
    host.querySelectorAll('.un-chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw();
  });
  host.querySelector('#un-today').addEventListener('click', function () { var d = new Date(); m.value = d.getMonth() + 1; q.value = ''; draw(); var el = out.querySelector('a[href="birthday.html#otd-' + (d.getMonth() + 1) + '-' + d.getDate() + '"]'); if (el) el.focus(); });
  q.addEventListener('input', draw); m.addEventListener('change', draw); kk.addEventListener('change', draw); draw();
  var nd = U.days.length, nw = U.weeks.length, nv = U.moveable.length;
  host.insertAdjacentHTML('beforeend', '<p class="un-src">' + nd + ' international days, ' + nw + ' weeks and ' + nv + ' moveable days. Fixed dates are checked against Wikipedia, “List of United Nations observances” (read 15 December 2026), which follows the <a href="' + U.source + '" target="_blank" rel="noopener noreferrer">official UN list ↗</a>. The six themes are the Lab’s own grouping, not UN categories; a day can sit in more than one. Select a date to open it in the 366-day On This Day calendar. UN Years and Decades are not listed here.</p>');
})();
