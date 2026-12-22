/* T8df: Expanded athlete profile blocks. When an athlete card opens, each sport section gets four expandable blocks:
   Season-by-season / career milestones, Trophy cabinet, Venue / circuit highlights, Head-to-head.
   Everything is assembled from what the card already holds (and, for Formula 1, from the F1DB data on the page).
   Where the site holds nothing, the block says which source lacks it instead of inventing a number. */
(function () {
  'use strict';
  if (!window.LLL_CHAMPIONS_LEDGER) { var sc = document.createElement('script'); sc.src = 'sports-champions-ledger-data.js'; sc.async = false; document.head.appendChild(sc); }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var NS = '<p class="sport-dim">The site’s datasets hold nothing for this block.</p>';
  function chunks(sec, re) {
    var out = [], kids = Array.prototype.slice.call(sec.children), i = 0;
    while (i < kids.length) {
      var k = kids[i];
      if (/^H[34]$/.test(k.tagName) && re.test(k.textContent) && !k.closest('.ath-expanded')) {
        var wrap = document.createElement('div'); wrap.appendChild(k.cloneNode(true)); i++;
        while (i < kids.length && !/^H[34]$/.test(kids[i].tagName) && !kids[i].classList.contains('ath-expanded')) { wrap.appendChild(kids[i].cloneNode(true)); i++; }
        out.push(wrap.innerHTML);
      } else i++;
    }
    return out.join('');
  }
  function f1data(name) { try { return (typeof F1_DRIVERS !== 'undefined' && F1_DRIVERS && F1_DRIVERS.drivers[name]) || null; } catch (e) { return null; } }
  function det(title, html) { return '<details class="ath-exp"><summary>' + esc(title) + '</summary><div class="ath-exp-body">' + (html || NS) + '</div></details>'; }
  function f1Milestones(d) {
    var rows = d.teams.map(function (t) { return '<tr><td>' + t[1] + (t[2] !== t[1] ? '–' + t[2] : '') + '</td><td>' + esc(t[0]) + '</td></tr>'; }).join('');
    return '<p><strong>First race:</strong> ' + esc(d.first || 'not in the F1DB dataset') + ' · <strong>Latest race:</strong> ' + esc(d.last || 'not in the F1DB dataset') + '</p><div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Years</th><th>Team</th></tr></thead><tbody>' + rows + '</tbody></table></div><p>' + d.starts + ' starts · ' + d.wins + ' wins · ' + d.podiums + ' podiums · ' + d.poles + ' poles · ' + d.fl + ' fastest laps</p>';
  }
  function f1Trophy(d) {
    var t = d.titles.length ? '<p><strong>World Championships (' + d.titles.length + '):</strong> ' + d.titles.join(', ') + '</p>' : '<p>No World Championship titles.</p>';
    return t + '<ul class="ath-honours"><li>🏆 ' + d.wins + ' Grand Prix wins</li><li>🥇 ' + d.poles + ' pole positions</li><li>⏱️ ' + d.fl + ' fastest laps</li>' + (d.sprintWins ? '<li>⚡ ' + d.sprintWins + ' sprint wins</li>' : '') + '</ul>';
  }
  function f1Venues(d) {
    var by = {}; d.pods.forEach(function (p) { var o = by[p[1]] = by[p[1]] || { w: 0, p: 0 }; o.p++; if (p[2] === 1) o.w++; });
    var rows = Object.keys(by).sort(function (a, b) { return by[b].w - by[a].w || by[b].p - by[a].p; }).slice(0, 8);
    if (!rows.length) return '<p class="sport-dim">No podium finishes on record.</p>';
    return '<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Grand Prix</th><th>Wins</th><th>Podiums</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + esc(r) + '</td><td>' + by[r].w + '</td><td>' + by[r].p + '</td></tr>'; }).join('') + '</tbody></table></div><p class="sport-dim">Top eight Grand Prix by wins, from the F1DB podium list.</p>';
  }
  function f1H2H(name) {
    var all = F1_DRIVERS.drivers, names = Object.keys(all).filter(function (n) { return n !== name && (all[n].wins >= 10 || all[n].titles.length); }).sort();
    return '<label>Compare with <select class="ath-h2h-sel" data-name="' + esc(name) + '"><option value="">Choose a driver…</option>' + names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</select></label><div class="ath-h2h-out" aria-live="polite"></div>';
  }
  function h2hTable(a, b) {
    var A = f1data(a), B = f1data(b); if (!A || !B) return NS;
    var keys = [['World titles', function (d) { return d.titles.length; }], ['Race starts', function (d) { return d.starts; }], ['Wins', function (d) { return d.wins; }], ['Podiums', function (d) { return d.podiums; }], ['Pole positions', function (d) { return d.poles; }], ['Fastest laps', function (d) { return d.fl; }], ['Career points', function (d) { return d.pts; }]];
    return '<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th></th><th>' + esc(a) + '</th><th>' + esc(b) + '</th></tr></thead><tbody>' + keys.map(function (k) { var x = k[1](A), y = k[1](B); return '<tr><td>' + k[0] + '</td><td' + (x > y ? ' class="ath-lead"' : '') + '>' + x + '</td><td' + (y > x ? ' class="ath-lead"' : '') + '>' + y + '</td></tr>'; }).join('') + '</tbody></table></div><p class="sport-dim">From the F1DB career totals on this page; higher figure highlighted.</p>';
  }
  /* T8dg: uniform "Championship record" block, computed from the Champions Ledger (sports-champions-ledger-data.js). */
  function norm(x) { return String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s*\(.*?\)/g, '').toLowerCase().trim(); }
  function ledgerRecord(name) {
    var D = window.LLL_CHAMPIONS_LEDGER, n = norm(name); if (!D || !n) return '';
    var out = [];
    Object.keys(D.pages).forEach(function (pg) {
      D.pages[pg].tables.forEach(function (t) {
        var w = [], r = [], isSlam = t.id === 'tennis';
        t.rows.forEach(function (row) {
          if (isSlam) { for (var j = 1; j < 5; j++) if (norm(row[j]).split(' / ').indexOf(n) > -1 || norm(row[j]) === n) w.push(row[0] + ' ' + t.cols[j]); return; }
          if (norm(row[1]) === n) w.push(row[0]); else if (norm(row[2]).replace(/ \(\d+ pts\)$/, '') === n) r.push(row[0]);
        });
        if (w.length || r.length) out.push('<li><strong>' + esc(t.title) + ':</strong> ' + w.length + ' title' + (w.length === 1 ? '' : 's') + (w.length ? ' (' + esc(w.slice(0, 12).join(', ')) + (w.length > 12 ? ' …' : '') + ')' : '') + (r.length ? ' · ' + r.length + ' runner-up finish' + (r.length === 1 ? '' : 'es') : '') + '</li>');
      });
    });
    return out.length ? '<ul class="ath-honours">' + out.join('') + '</ul><p class="sport-dim">Counted from the page Champions Ledger; runner-up counts only where that ledger has sourced them.</p>' : '<p class="sport-dim">No championship title or runner-up finish for this name in the Champions Ledgers.</p>';
  }
  /* T8dh: uniform Home venue / circuit link and Current season vs all-time block on every athlete card */
  function f1Season(name, d) {
    var Y = (typeof F1_DRIVER_YEARS !== 'undefined' && F1_DRIVER_YEARS) || {}, yr = 2026, pos = null, pts = 0, w = 0, p = 0, teams = [];
    Object.keys(Y).forEach(function (t) { (Y[t][name] || []).forEach(function (x) { if (x[0] === yr) { pts += x[2]; w += x[3]; p += x[4]; if (x[1]) pos = x[1]; teams.push(t); } }); });
    if (!teams.length) return '<p class="sport-dim">' + esc(name) + ' has no ' + yr + ' Formula 1 entry in the Databank. All-time figures are in the table above.</p>';
    var rows = [['Wins', w, d.wins], ['Podiums', p, d.pods.length], ['Championship', pos ? 'P' + pos : 'Not classified', d.titles.length + (d.titles.length === 1 ? ' title' : ' titles')], ['Points scored', pts, (d && d.pts != null ? (Math.round(d.pts * 100) / 100).toLocaleString('en-GB') : 0)]];
    return '<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th></th><th>' + yr + ' season</th><th>All-time</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="sport-dim">' + yr + ' totals include sprint points; teams: ' + esc(teams.filter(function (t, i) { return teams.indexOf(t) === i; }).join(', ')) + '. Source: F1DB via the lab Databank, through round 23.</p>';
  }
  function homeVenue(d, sec) {
    if (d) {
      var by = {}; d.pods.forEach(function (q) { var o = by[q[1]] = by[q[1]] || { w: 0, p: 0 }; o.p++; if (q[2] === 1) o.w++; });
      var top = Object.keys(by).sort(function (a, b) { return by[b].w - by[a].w || by[b].p - by[a].p; })[0];
      return top ? '<p><b>Best Grand Prix:</b> ' + esc(top) + ' (' + by[top].w + ' wins, ' + by[top].p + ' podiums). <a href="f1.html#circuits">Open the Formula 1 circuit results</a> · <a href="venues-atlas.html">Venues Atlas</a></p>' : NS;
    }
    return '<p>Home grounds, arenas and tracks for every club and franchise are in the <a href="venues-atlas.html">Venues Atlas</a>; the venue lines in this profile are listed above.</p>';
  }
  function enhance(root) {
    var title = root.querySelector('#ath-title'), name = title ? title.firstChild && title.firstChild.textContent.trim() : '';
    root.querySelectorAll('.ath-section').forEach(function (sec) {
      if (sec.querySelector('.ath-expanded')) return;
      var sport = sec.getAttribute('data-ath-sport') || '', d = sport === 'f1' ? f1data(name) : null;
      var mile, troph, ven, h2h;
      if (d) { mile = f1Milestones(d); troph = f1Trophy(d); ven = f1Venues(d); h2h = f1H2H(name); }
      else {
        mile = chunks(sec, /team|season|result|grid|career|medal|match|club|appearance|event|stage|record|number/i);
        troph = chunks(sec, /honou?r|title|trophy|award|champion|medal|prize/i);
        ven = chunks(sec, /circuit|venue|stadium|track|course|ground|arena/i);
        h2h = '<p class="sport-dim">Head-to-head records are kept for Formula 1 only. Team head-to-heads are in the <a href="sports.html">Sports comparison lab</a>.</p>';
      }
      var box = document.createElement('div'); box.className = 'ath-expanded';
      box.innerHTML = '<h4 class="ath-h">Expanded profile</h4>' + det('Season-by-season and career milestones', mile) + det('Trophy cabinet', troph) + det('Championship record (Champions Ledger)', ledgerRecord(name)) + det('Venue and circuit highlights', ven) + det('Home venue / circuit', homeVenue(d, sec)) + det('Current season vs all-time', d ? f1Season(name, d) : '<p class="sport-dim">A current-season split is kept for Formula 1 drivers only. Season-by-season lines are in the milestones section above.</p>') + det('Head-to-head', h2h) +
        '<p class="sport-dim"><a href="people.html#q/' + encodeURIComponent(name || '') + '">Find ' + esc(name || 'this person') + ' in the People index →</a></p>';
      sec.appendChild(box);
    });
  }
  document.addEventListener('change', function (e) {
    var s = e.target.closest && e.target.closest('.ath-h2h-sel'); if (!s) return;
    var out = s.parentNode.parentNode.querySelector('.ath-h2h-out'); out.innerHTML = s.value ? h2hTable(s.dataset.name, s.value) : '';
  });
  var busy = false;
  new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { busy = false; var r = document.getElementById('ath-results'); if (r && !r.querySelector('.ath-expanded')) enhance(r.closest('.ath-card') || r.parentNode || document); }, 60); }).observe(document.body, { childList: true, subtree: true });
})();
