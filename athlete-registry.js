/* Wing 06 · Athlete Registry (athlete-registry.html), 23 Dec 2026.
   registry/index.js lists the sports; each sport is split into one file per first letter (registry/<sport>/<letter>.js),
   fetched only when a visitor opens that sport and letter. Built by scripts/build_registry.py. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var fmt = function (n) { return Number(n).toLocaleString('en-GB'); };
  var REG = window.LLL_REG = window.LLL_REG || {}, IDX, sport, letter, rows = [], filtered = [], shown = 0, PAGE = 100, loading = {};
  var ROOM = { boxing: ['boxing-championship.html', 'World Boxing Championship'], mma: ['ufc.html', 'UFC Championship Room'], f1: ['f1.html', 'Formula One'], motogp: ['motogp.html', 'MotoGP'], nba: ['nba.html', 'NBA'], nfl: ['nfl.html', 'NFL'], mlb: ['mlb.html', 'MLB'], nhl: ['nhl.html', 'NHL'], cricket: ['cricket.html', 'Cricket'], 'tennis-atp': ['tennis.html', 'Tennis'], 'tennis-wta': ['tennis.html', 'Tennis'], cycling: ['tour-de-france.html', 'Tour de France'], 'olympic-medal': ['olympics.html', 'Olympics'] };
  function script(src, key) {
    if (key && REG[key]) return Promise.resolve();
    if (loading[src]) return loading[src];
    return (loading[src] = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok;
      s.onerror = function () { delete loading[src]; bad(new Error(src)); }; document.head.appendChild(s);
    }));
  }
  function date(d) { if (!d) return ''; var p = d.split('-'); if (p.length < 3) return p[0]; return (+p[2]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1] + ' ' + p[0]; }
  function chips() {
    $('#at-sports').innerHTML = IDX.sports.map(function (s) { return '<button type="button" class="ar-chip" data-s="' + esc(s.id) + '" aria-pressed="false">' + esc(s.name) + ' <small>' + fmt(s.count) + '</small></button>'; }).join('');
    $('#at-sports').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) pickSport(b.getAttribute('data-s')); });
    $('#at-letters').addEventListener('click', function (e) { var b = e.target.closest('[data-l]'); if (b) pickLetter(b.getAttribute('data-l')); });
  }
  function pickSport(id) {
    sport = IDX.sports.filter(function (s) { return s.id === id; })[0]; if (!sport) return;
    [].forEach.call(document.querySelectorAll('#at-sports [data-s]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === id)); });
    var ls = Object.keys(sport.letters);
    $('#at-letters').innerHTML = ls.map(function (l) { return '<button type="button" class="ar-chip" data-l="' + l + '" aria-pressed="false">' + (l === '0' ? '#' : l.toUpperCase()) + '</button>'; }).join('');
    var room = ROOM[sport.id];
    $('#at-about').innerHTML = '<b>' + esc(sport.name) + '</b>: ' + fmt(sport.count) + ' people' + (sport.women ? ' (' + fmt(sport.women) + ' women, ' + fmt(sport.men) + ' men)' : '') + '. Source: <a href="' + esc(sport.url) + '" target="_blank" rel="noopener noreferrer">' + esc(sport.src) + '</a>.' +
      (sport.unlabelled ? ' ' + fmt(sport.unlabelled) + ' more have no English name on Wikidata and are counted but not listed.' : '') + (room ? ' Championships for this sport are in the <a href="' + room[0] + '">' + esc(room[1]) + '</a> room.' : '');
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    pickLetter(ls.indexOf('a') >= 0 ? 'a' : ls[0]);
  }
  function pickLetter(l) {
    letter = l;
    [].forEach.call(document.querySelectorAll('#at-letters [data-l]'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === l)); });
    var key = sport.id + '/' + l; $('#at-count').textContent = 'Loading…';
    script('registry/' + sport.id + '/' + l + '.js', key).then(function () { rows = REG[key] || []; filter(); })
      .catch(function () { $('#at-count').textContent = 'This letter did not load. Reload the page to try again.'; });
  }
  function filter() {
    var q = ($('#at-q').value || '').trim().toLowerCase(), sx = $('#at-sex').value;
    filtered = rows.filter(function (r) { return (!sx || r[4] === sx) && (!q || r[1].toLowerCase().indexOf(q) >= 0 || (r[5] || '').toLowerCase().indexOf(q) >= 0); });
    shown = 0; $('#at-body').innerHTML = ''; more();
  }
  function more() {
    var room = ROOM[sport.id];
    $('#at-body').insertAdjacentHTML('beforeend', filtered.slice(shown, shown + PAGE).map(function (r) {
      var note = r[7] ? (room && (sport.id === 'boxing' || sport.id === 'mma') ? '<a href="' + room[0] + '">' + esc(r[7]) + '</a>' : esc(r[7])) : '';
      var link = [r[6] ? '<a href="https://en.wikipedia.org/wiki/' + esc(encodeURIComponent(r[6]).replace(/%2F/g, '/')) + '" target="_blank" rel="noopener noreferrer">Wikipedia</a>' : '',
        /^Q\d+$/.test(r[0]) ? '<a href="https://www.wikidata.org/wiki/' + r[0] + '" target="_blank" rel="noopener noreferrer">Wikidata</a>' : '', r[8] ? '<a href="people.html#p/' + esc(r[8]) + '">People registry</a>' : ''].filter(Boolean).join(' · ');
      return '<tr><td><b>' + esc(r[1]) + '</b></td><td class="num">' + esc(date(r[2])) + '</td><td class="num">' + esc(date(r[3])) + '</td><td>' + esc(r[5]) + '</td><td>' + note + '</td><td>' + link + '</td></tr>';
    }).join(''));
    shown = Math.min(filtered.length, shown + PAGE);
    $('#at-count').textContent = fmt(filtered.length) + ' under ' + (letter === '0' ? '#' : letter.toUpperCase()) + (filtered.length > shown ? ', showing ' + fmt(shown) : '');
    $('#at-more').hidden = shown >= filtered.length;
  }
  function table() {
    $('#at-ledger').innerHTML = IDX.sports.map(function (s) { return '<tr><td>' + esc(s.name) + '</td><td class="num">' + fmt(s.count) + '</td><td class="num">' + fmt(s.unlabelled) + '</td><td><a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.src) + '</a></td></tr>'; }).join('') +
      '<tr><td><b>All sports</b></td><td class="num"><b>' + fmt(IDX.total) + '</b></td><td></td><td>Read ' + esc(IDX.read) + '</td></tr>';
  }
  function start() {
    script('registry/index.js').then(function () {
      IDX = window.LLL_REG_INDEX;
      $('#at-facts').innerHTML = [['People in the registry', IDX.total], ['Lists (12 sports and the Olympics)', IDX.sports.length], ['Read', IDX.read]].map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + (typeof f[1] === 'number' ? fmt(f[1]) : esc(f[1])) + '</dd></div>'; }).join('');
      chips(); table();
      $('#at-q').addEventListener('input', filter); $('#at-sex').addEventListener('change', filter); $('#at-more').addEventListener('click', more);
      var h = (location.hash || '').slice(1); pickSport(IDX.sports.some(function (s) { return s.id === h; }) ? h : IDX.sports[0].id);
    }).catch(function () { $('#at-count').textContent = 'The registry index did not load. Reload the page to try again.'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
