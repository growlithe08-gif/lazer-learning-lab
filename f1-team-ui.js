/* F1 team card, extra chapter: every driver who raced for the team (each opens their profile), every win, podium and
   pole (each opens that circuit's card), the points so far this season, and every constructors' title.
   Data: f1-team-history.js (F1DB, CC BY 4.0), loaded when a team card is first opened.
   Earlier names of a team (Toro Rosso, Force India, Renault...) are shown separately and never added to today's totals. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const circ = (gp, cid, y) => cid ? `<a class="f1-race-link" href="sports.html?circuit=${encodeURIComponent(cid)}#f1" title="Open the circuit · ${y}">${esc(gp)}</a>` : esc(gp);
  const yrs = list => {   // 2014, 2015, 2016 -> 2014–2016
    const out = []; let a = null, b = null;
    list.forEach(y => { if (a === null) { a = b = y; } else if (y === b + 1) { b = y; } else { out.push(a === b ? a : `${a}–${b}`); a = b = y; } });
    if (a !== null) out.push(a === b ? a : `${a}–${b}`);
    return out.join(', ');
  };
  const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
  const stat = (v, l) => `<div class="ath-stat"><strong>${v}</strong><span>${l}</span></div>`;

  function resultsTable(rows, kind, athLink) {
    if (!rows.length) return '<p class="sport-dim">None yet.</p>';
    return `<div class="sport-table-wrap f1-th-table"><table class="sport-table mini"><thead><tr><th>Season</th><th>Grand Prix</th><th>Driver</th><th>${kind === 'q' ? 'Start' : 'Finish'}</th></tr></thead><tbody>${
      rows.slice().reverse().map(r => `<tr><td>${r[0]}</td><td>${circ(r[1], r[2], r[0])}</td><td>${athLink('f1', r[3], '')}</td><td>${kind === 'q' ? '⏱️ Pole' : ['', '🥇 1st', '🥈 2nd', '🥉 3rd'][r[4]]}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function identityHTML(I, athLink, through, isCurrent, key) {
    const wins = I.pods.filter(p => p[4] === 1);
    const now = I.seasons.find(s => s[0] === through[0]);
    const range = I.to ? `${I.from || I.seasons[0] && I.seasons[0][0]}–${I.to}` : `since ${I.from || (I.drivers.length ? Math.min(...I.drivers.map(d => d[1])) : '')}`;
    return `
      <div class="ath-stats">
        ${stat(I.titles.length, I.titles.length === 1 ? "Constructors' title" : "Constructors' titles")}
        ${isCurrent && now ? stat(`${now[2]}`, `Points in ${through[0]} · ${ord(now[1])} so far`) : ''}
        ${stat(wins.length, 'Wins')}${stat(I.pods.length, 'Podiums (both cars)')}${stat(I.poles.length, 'Pole positions')}${stat(I.drivers.length, 'Drivers')}
      </div>
      ${I.titles.length ? `<p class="f1-th-titles"><strong>Constructors' champions:</strong> ${yrs(I.titles)}</p>` : `<p class="sport-dim">No constructors' title as ${esc(I.name)} (${range}).</p>`}
      ${(() => {
        const yr = d => ((window.F1_DRIVER_YEARS && window.F1_DRIVER_YEARS[I.id] && window.F1_DRIVER_YEARS[I.id][d[0]]) || []).filter(r => (!I.from || r[0] >= I.from) && (!I.to || r[0] <= I.to));
        const ptsFor = d => { const r = yr(d); return r.length ? r.reduce((n, x) => n + x[2], 0) : d[7]; };
        const yearRows = d => {
          const rows = yr(d);
          if (!rows.length) return '<span class="sport-dim">Not in the F1DB file</span>';
          return `<details class="f1-th-years"><summary>${rows.length} season${rows.length > 1 ? 's' : ''}</summary><table class="sport-table mini"><thead><tr><th>Year</th><th>Championship position</th><th>Points</th><th>Wins</th><th>Podiums</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1] ? ord(r[1]) + (r[1] === 1 ? ' 🏆' : '') : '—'}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</tbody></table></details>`;
        };
        const row = d => `<tr><td>${athLink('f1', d[0], '')}</td><td>${d[1] === d[2] ? d[1] : `${d[1]}–${d[2]}`}</td><td>${d[3]}</td><td>${d[4]}</td><td>${d[5]}</td><td>${d[6]}</td><td>${ptsFor(d)}</td><td>${yearRows(d)}</td></tr>`;
        const tbl = list => `<div class="sport-table-wrap f1-th-table"><table class="sport-table mini"><thead><tr><th>Driver</th><th>Years</th><th>Starts</th><th>Wins</th><th>Podiums</th><th>Poles</th><th>Points for this team</th><th>Year by year</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>`;
        const cur = isCurrent ? I.drivers.filter(d => d[2] >= through[0]) : [];
        const former = I.drivers.filter(d => !cur.includes(d)).slice().sort((x, y) => y[4] - x[4] || y[5] - x[5] || y[7] - x[7]);
        return `<h5 class="f1-th-h">Former drivers (${former.length}) · wins, podiums and points earned with ${esc(I.name)}</h5>` +
          (former.length ? tbl(former) : '<p class="sport-dim">No former drivers on file.</p>') +
          '<p class="sport-dim">Points include sprint-race points and are what the driver scored for this team only; open a driver for career totals. Fastest laps by team are not tracked in this archive, so they appear on each driver\'s own profile instead.</p>';
      })()}
      <h5 class="f1-th-h">Results</h5>
      <div class="ath-tabs" role="tablist">
        <button type="button" class="week-tab active" data-th-tab="${key}-w">Wins (${wins.length})</button>
        <button type="button" class="week-tab" data-th-tab="${key}-p">Podiums (${I.pods.length})</button>
        <button type="button" class="week-tab" data-th-tab="${key}-q">Poles (${I.poles.length})</button>
        <button type="button" class="week-tab" data-th-tab="${key}-s">Season by season (${I.seasons.length})</button>
      </div>
      <div data-th-pane="${key}-w">${resultsTable(wins, 'w', athLink)}</div>
      <div data-th-pane="${key}-p" hidden>${resultsTable(I.pods, 'p', athLink)}</div>
      <div data-th-pane="${key}-q" hidden>${resultsTable(I.poles, 'q', athLink)}</div>
      <div data-th-pane="${key}-s" hidden>${I.seasons.length ? `<div class="sport-table-wrap f1-th-table"><table class="sport-table mini"><thead><tr><th>Season</th><th>Constructors' position</th><th>Points</th></tr></thead><tbody>${
        I.seasons.slice().reverse().map(s => `<tr${s[3] ? ' class="f1-th-champ"' : ''}><td>${s[0]}${s[0] === through[0] ? ' <span class="sport-dim">(in progress)</span>' : ''}</td><td>${s[3] ? '🏆 Champions' : ord(s[1])}</td><td>${s[2]}</td></tr>`).join('')}</tbody></table></div>` : '<p class="sport-dim">The constructors\' championship began in 1958.</p>'}</div>`;
  }

  function html(teamId, athLink) {
    if (typeof F1_TEAM_HISTORY === 'undefined' || !F1_TEAM_HISTORY.teams[teamId]) return '';
    const H = F1_TEAM_HISTORY, T = H.teams[teamId], th = H.through;
    const cur = T.current;
    return `<section class="sport-profile-section f1-team-history" id="f1-team-history-${esc(teamId)}">
      <div class="sport-profile-eyebrow">Team record · every race</div>
      <h4>${esc(cur.name)}: drivers, wins, podiums, poles and titles</h4>
      <p class="sport-note">Every Grand Prix the team has started${cur.from ? ` under the ${esc(cur.name)} name (since ${cur.from})` : ''}, through ${th[0]} round ${th[1]} (${esc(th[2])}). Click a driver to open their profile, or a Grand Prix to open that circuit.</p>
      ${identityHTML(cur, athLink, th, true, teamId + '-now')}
      ${T.former.length ? `<details class="f1-th-former"><summary>Earlier names of this team (${T.former.length}), counted separately</summary>
        <p class="sport-note">The same factory raced under these names before. Their results are shown here for history and are <strong>not</strong> added to the totals above.</p>
        ${T.former.map((F, i) => `<div class="f1-th-identity"><h5 class="f1-th-h">${esc(F.name)} · ${F.from}–${F.to}</h5>${identityHTML(F, athLink, th, false, teamId + '-f' + i)}</div>`).join('')}
      </details>` : ''}
      <p class="ath-src">Source: F1DB (CC BY 4.0). Podiums count both cars. The constructors' championship began in 1958.</p>
    </section>`;
  }
  // tabs inside the team record
  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-th-tab]'); if (!tab) return;
    const key = tab.dataset.thTab, group = key.replace(/-[wpqs]$/, '');
    const box = tab.closest('.ath-tabs').parentElement;
    box.querySelectorAll(`[data-th-tab^="${group}-"]`).forEach(b => b.classList.toggle('active', b === tab));
    box.querySelectorAll(`[data-th-pane^="${group}-"]`).forEach(p => { if (p.dataset.thPane.replace(/-[wpqs]$/, '') === group) p.hidden = p.dataset.thPane !== key; });
  });
  window.F1_TEAM_UI = { html };
})();
