/* Historic Penalty Shootout Case Log: three iconic tournament finals decided on penalties.
   Only the official outcome of each kick is recorded (scored, saved or missed). No shot-by-shot telemetry.
   Kick order and outcomes cross-checked against UEFA and FIFA match reports and press match reports; anything unconfirmed says "Not yet sourced". */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var S = 'scored', V = 'saved', M = 'missed';
  var CASES = [
    { id: 'wc2022', title: '2022 FIFA World Cup Final', date: '18 December 2022', venue: 'Lusail Stadium, Lusail, Qatar', teams: ['Argentina', 'France'], code: ['ar', 'fr'],
      after: '3–3 after extra time', result: 'Argentina win 4–2 on penalties', first: 'France', firstNote: '',
      kicks: [['France', 'Kylian Mbappé', S], ['Argentina', 'Lionel Messi', S], ['France', 'Kingsley Coman', V, 'Saved by Emiliano Martínez'], ['Argentina', 'Paulo Dybala', S], ['France', 'Aurélien Tchouaméni', M, 'Wide of the post'], ['Argentina', 'Leandro Paredes', S], ['France', 'Randal Kolo Muani', S], ['Argentina', 'Gonzalo Montiel', S, 'The winning kick']],
      archive: 'https://www.fifa.com/en/tournaments/mens/worldcup/qatar2022', src: 'FIFA tournament archive' },
    { id: 'wc2006', title: '2006 FIFA World Cup Final', date: '9 July 2006', venue: 'Olympiastadion, Berlin, Germany', teams: ['Italy', 'France'], code: ['it', 'fr'],
      after: '1–1 after extra time', result: 'Italy win 5–3 on penalties', first: 'Italy', firstNote: 'Italy took five kicks and France four: Fabio Grosso’s fifth kick ended the shootout, which is why Italy shot first.',
      kicks: [['Italy', 'Andrea Pirlo', S], ['France', 'Sylvain Wiltord', S], ['Italy', 'Marco Materazzi', S], ['France', 'David Trezeguet', M, 'Hit the crossbar'], ['Italy', 'Daniele De Rossi', S], ['France', 'Eric Abidal', S], ['Italy', 'Alessandro Del Piero', S], ['France', 'Willy Sagnol', S], ['Italy', 'Fabio Grosso', S, 'The winning kick']],
      archive: 'https://www.fifa.com/news/grosso-strikes-gold-for-italy-2861579', src: 'FIFA report' },
    { id: 'euro2020', title: 'UEFA Euro 2020 Final', date: '11 July 2021', venue: 'Wembley Stadium, London, England', teams: ['Italy', 'England'], code: ['it', 'gb'],
      after: '1–1 after extra time', result: 'Italy win 3–2 on penalties', first: 'Italy', firstNote: '',
      kicks: [['Italy', 'Domenico Berardi', S], ['England', 'Harry Kane', S], ['Italy', 'Andrea Belotti', V, 'Saved by Jordan Pickford'], ['England', 'Harry Maguire', S], ['Italy', 'Leonardo Bonucci', S], ['England', 'Marcus Rashford', M, 'Hit the post'], ['Italy', 'Federico Bernardeschi', S], ['England', 'Jadon Sancho', V, 'Saved by Gianluigi Donnarumma'], ['Italy', 'Jorginho', V, 'Saved by Jordan Pickford'], ['England', 'Bukayo Saka', V, 'Saved by Gianluigi Donnarumma, who won the shootout']],
      archive: 'https://www.uefa.com/uefaeuro/history/news/026b-12bba5b7b7a1-5519282c3d1a-1000--spot-on-italy-win-euro-2020/', src: 'UEFA match report' }
  ];
  var ICON = { scored: '✓ Scored', saved: '🧤 Saved', missed: '✗ Missed' };
  function caseHTML(c) {
    var tally = {}; c.teams.forEach(function (t) { tally[t] = 0; }); var run = [];
    var rows = c.kicks.map(function (k, i) { if (k[2] === S) tally[k[0]]++; run.push(c.teams.map(function (t) { return tally[t]; }));
      return '<tr class="pen-' + k[2] + '"><td>' + (i + 1) + '</td><td>' + esc(k[0]) + '</td><td>' + esc(k[1]) + '</td><td><span class="pen-res ' + k[2] + '">' + ICON[k[2]] + '</span></td><td>' + esc(k[3] || '') + '</td><td class="pen-sc">' + tally[c.teams[0]] + '–' + tally[c.teams[1]] + '</td></tr>'; }).join('');
    return '<article class="pen-case" id="pen-' + c.id + '"><h4>' + esc(c.title) + '</h4>' +
      '<p class="pen-meta"><span>' + esc(c.date) + '</span><span>' + esc(c.venue) + '</span><span>' + esc(c.teams[0]) + ' ' + esc(c.after) + ' ' + esc(c.teams[1]) + '</span><strong>' + esc(c.result) + '</strong></p>' +
      '<p class="pen-first">' + esc(c.first) + ' shot first. ' + esc(c.firstNote) + ' The scoreline column shows the shootout score after each kick (' + esc(c.teams[0]) + '–' + esc(c.teams[1]) + ').</p>' +
      '<div class="sport-table-wrap"><table class="sport-table pen-table"><thead><tr><th>Kick</th><th>Team</th><th>Taker</th><th>Outcome</th><th>Note</th><th>Score</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p><a class="btn" href="' + esc(c.archive) + '" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a> <small class="pen-src">' + esc(c.src) + '</small></p></article>';
  }
  function html() {
    return '<section class="pen-log" id="penalty-log"><h3 class="ally-sub">Historic Penalty Shootout Case Log</h3>' +
      '<p class="sport-note">Three tournament finals that went all the way to a shootout: the two most recent World Cup finals decided on penalties, and the Euro 2020 final. Each log lists every kick in order with the official outcome only. It does not carry shot-by-shot statistics. Shootouts in earlier tournament rounds: <span class="pen-nys">Not yet sourced</span>.</p>' +
      CASES.map(caseHTML).join('') + '</section>';
  }
  var css = document.createElement('style'); css.textContent =
    '.pen-log{margin-top:28px}.pen-case{margin:18px 0;padding:18px 20px;border:1px solid rgba(212,175,55,.35);border-radius:14px;background:rgba(20,26,46,.7)}' +
    '.pen-case h4{margin:0 0 8px;font-size:1.15rem}.pen-meta{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0 0 8px;font-size:.92rem}.pen-meta strong{color:#D4AF37}' +
    '.pen-first{margin:0 0 10px;font-size:.9rem;opacity:.9}.pen-res{font-weight:700}.pen-res.scored{color:#2fbfb0}.pen-res.saved{color:#e6b84d}.pen-res.missed{color:#e07a8b}' +
    '.pen-sc{font-variant-numeric:tabular-nums;white-space:nowrap}.pen-src{opacity:.8;margin-left:8px}' +
    '.pen-nys{display:inline-block;padding:0 9px;border-radius:999px;background:rgba(212,175,55,.14);border:1px solid rgba(212,175,55,.5);color:#D4AF37;font-size:.8rem;font-weight:700}';
  document.head.appendChild(css);
  function attach() {
    var panel = document.getElementById('sports-panel'); if (!panel || panel.querySelector('.pen-log')) return;
    if (!/Men[’']s World Cup, every final/.test(panel.textContent)) return;
    panel.insertAdjacentHTML('beforeend', html());
  }
  function start() { var panel = document.getElementById('sports-panel'); if (!panel) return; new MutationObserver(attach).observe(panel, { childList: true }); attach(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.LLL_PENALTY_LOG = CASES;
})();
