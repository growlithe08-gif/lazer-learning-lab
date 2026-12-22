/* Cross-Wing Curator Quests: connect a country, an F1 circuit, a Nobel laureate and a film award (or a flight and a keepsake).
   Questions are checked against site data by qa/check-quests.py. Progress and trophies are saved on this device only. */
(function () {
  'use strict';
  var X = window.LLLX, host = document.getElementById('curator-quests'); if (!X || !host) return;
  var esc = X.esc;
  var regionOf = function (code) { var c = (typeof COUNTRIES !== 'undefined' ? COUNTRIES : []).filter(function (k) { return k.code === code; })[0]; return c ? (c.region || (c.regions || [])[0] || '') : ''; };
  var otherRegions = function (r) { var s = {}; (typeof COUNTRIES !== 'undefined' ? COUNTRIES : []).forEach(function (c) { var x = c.region || (c.regions || [])[0]; if (x && x !== r) s[x] = 1; }); return Object.keys(s).slice(2, 5); };
  function regionStep(code, name) { return { wing: 'World & Cultures', link: ['countries.html', 'Open the country case files'], q: 'In our case files, which region is ' + name + ' filed under?', a: function () { return regionOf(code); }, o: function () { var r = regionOf(code); return [r].concat(otherRegions(r)); } }; }
  var QUESTS = [
    { id: 'japan', title: 'Rising Sun Route', icon: '🗾', blurb: 'Country → F1 circuit → Nobel laureate → film award.', steps: [
      regionStep('jp', 'Japan'),
      { wing: 'Sports & Champions', link: ['f1.html#vh-f1', 'Open the Circuit Drive'], q: 'Which of these Formula 1 circuits is in Japan?', a: 'Suzuka Circuit', o: ['Suzuka Circuit', 'Autodromo Nazionale Monza', 'Silverstone Circuit', 'Circuit de Spa-Francorchamps'] },
      { wing: 'Awards', link: ['awards.html', 'Open Awards, then Nobel'], q: 'Which Japanese writer won the Nobel Prize in Literature in 1968?', a: 'Yasunari Kawabata', o: ['Yasunari Kawabata', 'Pablo Neruda', 'Samuel Beckett', 'Harold Pinter'] },
      { wing: 'Screen, Awards & Prizes', link: ['awards.html', 'Open Awards, then Oscars'], q: 'Which Japanese film is listed as the International Feature (Foreign Language) Oscar winner under 2009?', a: 'Departures', o: ['Departures', 'The Counterfeiters', 'The Secret in Their Eyes', 'Tsotsi'] }
    ] },
    { id: 'austria', title: 'Alpine Route', icon: '🏔️', blurb: 'Country → F1 circuit → Nobel laureate → film award.', steps: [
      regionStep('at', 'Austria'),
      { wing: 'Sports & Champions', link: ['f1.html#vh-f1', 'Open the Circuit Drive'], q: 'Which of these Formula 1 circuits is in Austria?', a: 'Red Bull Ring', o: ['Red Bull Ring', 'Suzuka Circuit', 'Autódromo José Carlos Pace', 'Albert Park Circuit'] },
      { wing: 'Awards', link: ['awards.html', 'Open Awards, then Nobel'], q: 'Which Austrian writer won the Nobel Prize in Literature in 2004?', a: 'Elfriede Jelinek', o: ['Elfriede Jelinek', 'Orhan Pamuk', 'J. M. Coetzee', 'Harold Pinter'] },
      { wing: 'Screen, Awards & Prizes', link: ['awards.html', 'Open Awards, then Oscars'], q: 'Which Austrian film is listed as the International Feature (Foreign Language) Oscar winner under 2008?', a: 'The Counterfeiters', o: ['The Counterfeiters', 'Departures', 'The Lives of Others', 'Tsotsi'] }
    ] },
    { id: 'singapore', title: 'Lion City Route', icon: '🦁', blurb: 'Country → F1 circuit → flight to Changi → Duty-Free keepsake.', steps: [
      regionStep('sg', 'Singapore'),
      { wing: 'Sports & Champions', link: ['f1.html#vh-f1', 'Open the Circuit Drive'], q: 'Which of these Formula 1 circuits is in Singapore?', a: 'Marina Bay Street Circuit', o: ['Marina Bay Street Circuit', 'Albert Park Circuit', 'Baku City Circuit', 'Yas Marina Circuit'] },
      { wing: 'World & Cultures', link: ['departures.html?to=sg', 'Fly to Singapore'], action: 'Land at Singapore Changi (SIN) so its chop is stamped in your Passport.', check: function () { return !!X.chops().sg; } },
      { wing: 'World & Cultures', link: ['airport-terminal.html?code=sg', 'Roam Changi and Jewel'], action: 'Visit the Duty-Free Gift Shop at Changi and collect a free Singapore keepsake.', check: function () { return X.hasTrophy('keep-sg-0') || X.hasTrophy('keep-sg-1') || X.hasTrophy('keep-sg-flag'); } }
    ] }
  ];
  var shuffle = function (a, seed) { var r = a.slice(), h = seed; for (var i = r.length - 1; i > 0; i--) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; var j = h % (i + 1); var t = r[i]; r[i] = r[j]; r[j] = t; } return r; };
  function prog(id) { var q = X.load().quests; return q[id] || { step: 0, done: false }; }
  function setProg(id, p) { X.load().quests[id] = p; X.save(); }
  var msg = '';
  function render() {
    host.innerHTML = QUESTS.map(function (q) {
      var p = prog(q.id), n = q.steps.length;
      return '<article class="lllx-card" aria-labelledby="cq-' + q.id + '"><h2 id="cq-' + q.id + '">' + q.icon + ' ' + esc(q.title) + (p.done ? ' · ✅ Complete' : '') + '</h2><p>' + esc(q.blurb) + ' <span class="lllx-note">' + Math.min(p.step, n) + ' of ' + n + ' steps done.</span></p><ol class="lllx-steps">' +
        q.steps.map(function (s, i) {
          var done = p.done || i < p.step, cur = !p.done && i === p.step, lock = !done && !cur;
          var h = '<li class="' + (done ? 'done' : lock ? 'lock' : '') + '"><strong>' + (done ? '✓ ' : '') + 'Step ' + (i + 1) + ' · ' + esc(s.wing) + '</strong>';
          if (done) h += '<br><span class="lllx-note">' + esc(s.q || s.action) + '</span>';
          else if (cur) {
            h += '<br>' + esc(s.q || s.action) + '<br><a href="' + esc(s.link[0]) + '" class="lllx-btn">' + esc(s.link[1]) + ' →</a>';
            if (s.q) { var a = typeof s.a === 'function' ? s.a() : s.a, o = shuffle(typeof s.o === 'function' ? s.o() : s.o, X.hash(q.id + i)); h += '<div class="lllx-opts" role="group" aria-label="Answers">' + o.map(function (x) { return '<button type="button" class="lllx-chip" data-q="' + q.id + '" data-i="' + i + '" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>'; }
            else h += ' <button type="button" class="lllx-btn gold" data-check="' + q.id + '" data-i="' + i + '">Check my progress</button>';
          } else h += '<br><span class="lllx-note">Locked until the step above is done.</span>';
          return h + '</li>';
        }).join('') + '</ol></article>';
    }).join('') + '<p class="lllx-msg" id="cq-msg" role="status" aria-live="polite">' + esc(msg) + '</p>';
  }
  function advance(q, i) {
    var p = prog(q.id); p.step = i + 1;
    if (p.step >= q.steps.length) { p.done = true; X.addTrophy({ id: 'quest-' + q.id, kind: 'quest', icon: q.icon, title: 'Curator: ' + q.title, sub: 'Cross-Wing Curator Quest', note: 'You connected facts across ' + q.steps.length + ' steps in several wings.' }); msg = '🏆 Quest complete! “' + q.title + '” is on your Study Room shelf.'; } else msg = '✅ Step ' + (i + 1) + ' done.';
    setProg(q.id, p); render();
    var m = document.getElementById('cq-msg'); if (m) m.focus && m.setAttribute('tabindex', '-1');
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'), c = e.target.closest('[data-check]');
    if (b) { var q = QUESTS.filter(function (x) { return x.id === b.dataset.q; })[0], i = +b.dataset.i, s = q.steps[i], a = typeof s.a === 'function' ? s.a() : s.a;
      if (b.dataset.v === a) advance(q, i); else { msg = 'Not quite. Open the linked room, look again, and try another answer.'; var m = document.getElementById('cq-msg'); if (m) m.textContent = msg; } }
    else if (c) { var q2 = QUESTS.filter(function (x) { return x.id === c.dataset.check; })[0], i2 = +c.dataset.i; if (q2.steps[i2].check()) advance(q2, i2); else { msg = 'Not yet. Follow the link, finish the activity, then check again.'; document.getElementById('cq-msg').textContent = msg; } }
  });
  render(); document.addEventListener('lllx:change', function () { /* keep text in sync when other tabs change state */ });
  window.LLL_QUESTS = QUESTS;
})();
