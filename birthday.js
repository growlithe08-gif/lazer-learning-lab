(function () {
  'use strict';
  var X = window.LLLX, B = window.LLL_BIRTHDAYS || { people: [], events: [] }, esc = X.esc;
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'], DIM = [31,29,31,30,31,30,31,31,30,31,30,31];
  function $(i) { return document.getElementById(i); }
  var sm = $('bd-m'), sd = $('bd-d');
  sm.innerHTML = MON.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + '</option>'; }).join('');
  function days(m, keep) { sd.innerHTML = ''; for (var i = 1; i <= DIM[m - 1]; i++) sd.insertAdjacentHTML('beforeend', '<option>' + i + '</option>'); if (keep && keep <= DIM[m - 1]) sd.value = keep; }
  function setDate(m, d) { sm.value = m; days(m, d); render(); }
  function by(room) { return function (p) { return p.w === room; }; }
  function personCard(p, i) {
    return '<li class="bd-p"><div><strong>' + esc(p.n) + '</strong> <span class="bd-y">b. ' + p.y + '</span><br><small>' + esc(p.r) + ' · ' + esc(p.w) + '</small></div><button type="button" class="lllx-btn" data-i="' + i + '">Figure card</button></li>';
  }
  var shown = [];
  function render() {
    var m = +sm.value, d = +sd.value;
    var ps = B.people.filter(function (p) { return p.m === m && p.d === d; }), es = B.events.filter(function (e) { return e.m === m && e.d === d; });
    shown = ps;
    $('bd-sum').textContent = MON[m - 1] + ' ' + d + ': ' + ps.length + (ps.length === 1 ? ' twin' : ' twins') + ', ' + es.length + (es.length === 1 ? ' dated event' : ' dated events') + ' in our records.';
    var groups = {}; ps.forEach(function (p, i) { var g = p.w.split(' · ')[0]; (groups[g] = groups[g] || []).push([p, i]); });
    var html = Object.keys(groups).map(function (g) { return '<h3>' + esc(g) + '</h3><ul class="bd-list">' + groups[g].map(function (x) { return personCard(x[0], x[1]); }).join('') + '</ul>'; }).join('');
    ['Nobel laureates', 'Innovators'].forEach(function () { });
    $('bd-twins').innerHTML = (html || '<p>No verified birth is filed for this date in the People Registry.</p>') + '<p class="lllx-note">Nobel laureates: our prize records list years, not birth dates, so none are matched here.</p>';
    $('bd-events').innerHTML = (es.length ? '<ul class="bd-list">' + es.map(function (e) { return '<li class="bd-p"><div><strong>' + e.y + '</strong> · ' + esc(e.t) + '<br><small>' + esc(e.r) + ' · <a href="' + esc(e.h) + '">' + esc(e.w) + '</a></small></div></li>'; }).join('') + '</ul>' : '<p>Historical events: none filed for this date in the On This Day list.</p>') +
      '<p><strong>Fossil discoveries:</strong> our fossil room gives years, not exact dates, so none are matched to a day.</p><p><strong>Element milestones:</strong> our periodic table gives discovery years, not exact dates, so none are matched to a day.</p>';
    if (ps.length && !X.hasTrophy('birthday-twin')) X.addTrophy({ id: 'birthday-twin', kind: 'discovery', icon: '🎂', title: 'Birthday twin', sub: 'On Your Birthday', note: 'Found a verified twin for a date.' });
  }
  $('bd-cov').textContent = 'Our records hold ' + B.people.length + ' verified birth dates (champions in Formula 1, MotoGP, rally, Tour de France and four leagues, plus Makers & Moments and In Memoriam 2026) and ' + B.events.length + ' dated events. That is a small slice of history, so many dates will show only a few entries. The On This Day calendar above adds broad coverage of all 366 days, compiled from general knowledge and not individually source-checked; each date links to Wikipedia for checking.';
  sm.addEventListener('change', function () { days(+sm.value, +sd.value); render(); }); sd.addEventListener('change', render);
  $('bd-today').addEventListener('click', function () { var n = new Date(); setDate(n.getMonth() + 1, n.getDate()); });
  $('bd-twins').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return; var p = shown[+b.dataset.i], c = $('bd-card');
    c.innerHTML = '<div class="bd-box"><button type="button" class="bd-x" aria-label="Close">✕</button><h3>' + esc(p.n) + '</h3><dl><dt>Born</dt><dd>' + p.d + ' ' + MON[p.m - 1] + ' ' + p.y + '</dd><dt>Birthplace</dt><dd>' + esc(p.x || 'Not given in the source list') + '</dd><dt>Known for</dt><dd>' + esc(p.r || 'Not given in the source list') + '</dd><dt>Filed in</dt><dd>' + esc(p.w) + '</dd></dl><p><a class="lllx-btn gold" href="' + esc(p.h) + '">Open the ' + esc(p.w.split(' · ')[0]) + ' room</a></p></div>';
    c.hidden = false; c.querySelector('.bd-x').focus();
  });
  $('bd-card').addEventListener('click', function (e) { if (e.target.classList.contains('bd-x') || e.target.id === 'bd-card') $('bd-card').hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('bd-card').hidden = true; });
  var q = /[?&]d=(\d{1,2})-(\d{1,2})/.exec(location.search), n = new Date();
  setDate(q ? +q[1] : n.getMonth() + 1, q ? +q[2] : n.getDate());
})();
