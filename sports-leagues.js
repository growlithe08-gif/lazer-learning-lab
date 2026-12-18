/* League tabs (NBA, MLB, NFL, Premier League) laid out like the FIFA World Cup tab:
   titles by team, then every champion. Below that: the reigning champion's line-up drawn on a court / diamond /
   field / pitch, the 30 or 32 team profiles (from sports-franchises.js, sports-leaderboards.js, football-clubs.js),
   and every team's home ground with a photo slot (venue-<name>.jpg in the site folder, like circuit-<id>.jpg).
   Data: sports-data.js (NBA_CHAMPIONS), sports-data-2.js (MLB_WORLD_SERIES), sports-leagues-data.js. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const photo = (file, label, cls) => `<figure class="${cls || 'venue-photo'}"><img src="${esc(file)}" alt="${esc(label)}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="sport-image-placeholder">Exhibit photograph in preparation</span></figure>`;

  // Old names of today's NFL franchises, so titles count for the current team
  const NFL_NOW = { 'Oakland Raiders': 'Las Vegas Raiders', 'Los Angeles Raiders': 'Las Vegas Raiders', 'Baltimore Colts': 'Indianapolis Colts',
    'St. Louis Rams': 'Los Angeles Rams', 'Washington Redskins': 'Washington Commanders', 'Washington Football Team': 'Washington Commanders' };

  /* ---------- the four leagues ---------- */
  const LEAGUES = {
    nba: {
      name: 'NBA', trophy: 'NBA title', heading: 'NBA titles by team', key: 'nba',
      intro: () => `NBA champions from the first season in 1947 through ${typeof SPORTS_META !== 'undefined' ? SPORTS_META.nbaThrough : 2026}. Team names are shown as they were at the time, and titles count for today's franchise. Click a team to open its profile.`,
      rows: () => NBA_CHAMPIONS.map(r => ({ season: String(r.year), champ: r.champion, now: r.franchise, runner: r.runnerUp, extra: r.mvp || '' })),
      heads: ['Year', 'Winner', 'Runner-up', 'Finals MVP'],
      legacy: root => window.SPORTS_FRANCHISE_UI && window.SPORTS_FRANCHISE_UI.renderNBA(root),
      open: (root, name) => { const b = root.querySelector(`[data-league-team="${CSS.escape(name)}"]`); if (b) b.click(); return !!b; }
    },
    mlb: {
      name: 'MLB', trophy: 'World Series', heading: 'World Series titles by team', key: 'mlb',
      intro: () => `Every World Series from 1903 through ${typeof SPORTS_META2 !== 'undefined' ? SPORTS_META2.mlbThrough : 2025}. There was no series in 1904 or 1994, and the 2026 Milwaukee Brewers defeated the Tampa Bay Rays 4–1 (MLB.com postseason results, 29 October 2026). Team names are as they were at the time; titles count for today's franchise.`,
      rows: () => MLB_WORLD_SERIES.map(r => ({ season: String(r.year), champ: r.champion, now: r.franchise, runner: r.runnerUp, extra: r.score || '' })),
      heads: ['Year', 'Winner', 'Runner-up', 'Final'],
      legacy: root => window.SPORTS_FRANCHISE_UI && window.SPORTS_FRANCHISE_UI.renderMLB(root),
      open: (root, name) => { const b = root.querySelector(`[data-league-team="${CSS.escape(name)}"]`); if (b) b.click(); return !!b; }
    },
    nfl: {
      name: 'NFL', trophy: 'Super Bowl', heading: 'Super Bowl titles by team', key: 'nfl',
      intro: () => `Every Super Bowl, from Super Bowl I in January 1967 to Super Bowl LX in February 2026. The season shown is the NFL season the game finished. Team names are as they were at the time; titles count for today's franchise.`,
      rows: () => SUPER_BOWLS.map(r => ({ season: `${r.season} · Super Bowl ${r.sb}`, champ: r.winner, now: NFL_NOW[r.winner] || r.winner, runner: r.loser, extra: r.score, mvp: r.mvp })),
      heads: ['Season', 'Winner', 'Runner-up', 'Final', 'MVP'],
      legacy: root => typeof window.renderNFLHistory === 'function' && window.renderNFLHistory(root),
      open: (root, name) => {
        const t = typeof NFL_FRANCHISES !== 'undefined' && NFL_FRANCHISES.find(x => x.name === name);
        const b = t && root.querySelector(`[data-nfl-club="${t.id}"]`); if (b) b.click(); return !!b;
      }
    },
    'premier-league': {
      name: 'Premier League', trophy: 'Premier League title', heading: 'Premier League titles by club', key: 'pl',
      intro: () => `Every Premier League champion since the league began in 1992–93, with the runner-up and the champion's points. Click a club to open its profile (the 20 clubs of the 2026–27 season have full profiles).`,
      rows: () => PL_SEASONS.map(r => ({ season: r.season, champ: r.champion, now: r.champion, runner: r.runnerUp, extra: r.points ? r.points + ' pts' : '', top: r.topScorer })),
      heads: ['Season', 'Champion', 'Runner-up', 'Points', 'Top scorer'],
      legacy: root => typeof renderPremierLeague === 'function' && renderPremierLeague(root),
      open: (root, name) => { const c = typeof PL_CLUBS !== 'undefined' && PL_CLUBS.find(x => x.name === name); const b = c ? root.querySelector(`[data-club="${c.id}"]`) : [...root.querySelectorAll('[data-club]')].find(x => x.textContent.trim().startsWith(name)); if (b) b.click(); return !!b; }
    }
  };

  /* ---------- formations ---------- */
  // Spots are [left %, top %] on the drawing. The attacking end / basket is at the top.
  function spotsNBA(list) {
    const at = { PG: [50, 70], SG: [84, 48], SF: [16, 48], PF: [66, 24], C: [36, 20] };   // basket at the top
    return list.map(p => ({ p, xy: at[p.pos] || [50, 50] }));
  }
  function spotsMLB(list) {
    const at = { C: [50, 90], '1B': [74, 60], '2B': [62, 44], SS: [38, 44], '3B': [26, 60], LF: [17, 22], CF: [50, 11], RF: [83, 22], DH: [88, 88] };
    return list.map(p => ({ p, xy: at[p.pos] || [50, 50] }));
  }
  function spotsNFL(off, def) {
    const out = [];
    const line = { LT: 26, LG: 38, C: 50, RG: 62, RT: 74 };
    let wr = 0; const wrX = [8, 92, 17];
    off.forEach(p => {
      const k = p.pos.toUpperCase();
      let xy = line[k] != null ? [line[k], 58] : k === 'TE' ? [86, 72] : k === 'QB' ? [50, 70] : k === 'RB' ? [50, 82] : k.startsWith('WR') ? [wrX[wr % 3], (wr++ % 3) === 2 ? 70 : 58] : [50, 75];
      out.push({ p, xy, side: 'off' });
    });
    let cb = 0, s = 0, lb = 0, dl = 0; const dlX = [20, 35, 50, 65, 80];
    def.forEach(p => {
      const k = p.pos.toUpperCase();
      let xy;
      if (k.startsWith('CB')) xy = [cb++ ? 92 : 8, 44];
      else if (k === 'NB' || k.startsWith('NICKEL')) xy = [14, 30];
      else if (k === 'FS' || k === 'SS' || k.startsWith('S')) xy = [s++ ? 64 : 36, 17];
      else if (k.includes('LB') && !k.includes('EDGE')) xy = [lb++ ? 60 : 40, 32];
      else xy = [dlX[dl++ % 5], 46];
      out.push({ p, xy, side: 'def' });
    });
    return out;
  }
  function spotsPitch(xi, formation) {
    const rows = String(formation || '4-4-2').split('-').map(Number).filter(Boolean);
    const out = [{ p: xi[0], xy: [50, 90] }];
    let i = 1; const ys = rows.length === 4 ? [74, 57, 38, 17] : rows.length === 3 ? [72, 47, 19] : rows.map((_, k) => 74 - k * (58 / Math.max(1, rows.length - 1)));
    rows.forEach((n, r) => {
      for (let k = 0; k < n && i < xi.length; k++, i++) {
        const x = n === 1 ? 50 : 84 - k * (68 / (n - 1));   // right to left, as line-ups are listed
        out.push({ p: xi[i], xy: [x, ys[r]] });
      }
    });
    return out.filter(o => o.p);
  }
  const marker = (o, cls, sport) => (o.sport = sport, 0) || `<div class="fm-dot ${cls || ''}${o.side ? ' ' + o.side : ''}" style="left:${o.xy[0]}%;top:${o.xy[1]}%"><span class="fm-pos">${esc(String(o.p.pos).split(" ")[0])}</span>${o.p.name ? `<button type="button" class="fm-name" data-ath="${o.sport}" data-ath-name="${esc(o.p.name)}" title="Open ${esc(o.p.name)}'s profile">${esc(o.p.name)}${o.p.number ? ` <em>#${esc(o.p.number)}</em>` : ''}</button>` : '<span class="fm-name">—</span>'}</div>`;
  const surface = { nba: 'court', mlb: 'diamond', nfl: 'field', pl: 'pitch' };
  function surfaceSVG(kind) {
    if (kind === 'court') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="96" rx="1"/><path d="M2 98 H98"/><rect x="34" y="2" width="32" height="38"/><circle cx="50" cy="40" r="12"/><path d="M8 2 V22 A42 42 0 0 0 92 22 V2"/><circle cx="50" cy="7" r="2.2"/><path d="M38 98 A12 12 0 0 1 62 98"/></svg>`;
    if (kind === 'diamond') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 92 L6 40 A64 64 0 0 1 94 40 Z" class="grass"/><path d="M50 88 L72 62 L50 40 L28 62 Z" class="infield"/><circle cx="50" cy="62" r="3"/><rect x="48.5" y="86.5" width="3" height="3"/></svg>`;
    if (kind === 'field') return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="1" y="1" width="98" height="98"/>${[10, 20, 30, 40, 60, 70, 80, 90].map(y => `<path d="M1 ${y} H99" class="yard"/>`).join('')}<path d="M1 51 H99" class="scrimmage"/></svg>`;
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="96"/><path d="M2 50 H98"/><circle cx="50" cy="50" r="10"/><rect x="28" y="2" width="44" height="15"/><rect x="40" y="2" width="20" height="6"/><rect x="28" y="83" width="44" height="15"/><rect x="40" y="92" width="20" height="6"/></svg>`;
  }
  function lineupCard(kind) {
    const L = typeof CHAMPION_LINEUPS !== 'undefined' && CHAMPION_LINEUPS[kind];
    if (!L) return '';
    let dots = '', side = '', head = '';
    const who = n => n ? `<button type="button" class="fm-link" data-ath="${kind}" data-ath-name="${esc(n)}">${esc(n)}</button>` : '—';
    if (kind === 'nba') {
      dots = spotsNBA(L.starters).map(o => marker(o, '', 'nba')).join('');
      side = `<h4>Bench</h4><ul class="fm-list">${(L.bench || []).map(p => `<li><span>${esc(p.pos)}</span> ${who(p.name)}</li>`).join('')}</ul>`;
      head = `Head coach: <strong>${esc(L.coach)}</strong>`;
    } else if (kind === 'mlb') {
      dots = spotsMLB(L.lineup).map(o => marker(o, '', 'mlb')).join('');
      side = `<h4>Starting rotation</h4><ol class="fm-list">${(L.rotation || []).map(p => `<li>${who(p)}</li>`).join('')}</ol>${L.closer ? `<h4>Closer</h4><ul class="fm-list"><li>${who(L.closer)}</li></ul>` : ''}`;
      head = `Manager: <strong>${esc(L.manager)}</strong>`;
    } else if (kind === 'nfl') {
      dots = spotsNFL(L.offense, L.defense).map(o => marker(o, '', 'nfl')).join('');
      side = `<h4>Offense · ${esc(L.offenseFormation)}</h4><ul class="fm-list">${L.offense.map(p => `<li><span>${esc(p.pos)}</span> ${who(p.name)}</li>`).join('')}</ul>
        <h4>Defense · ${esc(L.defenseFormation)}</h4><ul class="fm-list">${L.defense.map(p => `<li><span>${esc(p.pos)}</span> ${who(p.name)}</li>`).join('')}</ul>`;
      head = `Head coach: <strong>${esc(L.coach)}</strong> · offense in red at the bottom, defense in blue at the top`;
    } else {
      dots = spotsPitch(L.xi, L.formation).map(o => marker(o, '', 'pl')).join('');
      side = `<h4>Substitutes</h4><ul class="fm-list">${(L.subs || []).map(p => `<li><span>${esc(p.pos)}</span> ${who(p.name)}${p.number ? ` <em>#${esc(p.number)}</em>` : ''}</li>`).join('')}</ul>`;
      head = `Manager: <strong>${esc(L.manager)}</strong> · formation <strong>${esc(L.formation)}</strong>`;
    }
    return `<section class="fm-card">
      <div class="fm-top"><div><span class="eyebrow">Reigning champions · who's playing</span><h3>${esc(L.team)}</h3><p class="fm-sub">${esc(L.champion || '')}</p><p class="fm-sub">${head}</p></div>
        ${photo(logoFile(kind, L.team), L.team + ' logo', 'fm-logo')}</div>
      <div class="fm-body"><div class="fm-surface ${surface[kind]}">${surfaceSVG(surface[kind])}${dots}</div><div class="fm-side">${side}</div></div>
      <p class="fossil-note">${esc(L.notes || '')} Line-up as of ${esc(L.asOf || 'October 2026')}.</p>
    </section>`;
  }
  // The same file name the team tile below uses, so one photo fills both
  function logoFile(kind, team) {
    if (kind === 'nfl') { const t = typeof NFL_FRANCHISES !== 'undefined' && NFL_FRANCHISES.find(x => x.name === team); if (t) return 'nfl-' + t.id.toLowerCase() + '-logo.jpg'; }
    if (kind === 'pl') { const c = typeof PL_CLUBS !== 'undefined' && PL_CLUBS.find(x => x.name === team); if (c) return c.id + '-logo.jpg'; }
    return kind + '-' + slug(team) + '-logo.jpg';
  }

  /* ---------- home grounds ---------- */
  function venuesBlock(kind, title) {
    const V = typeof LEAGUE_VENUES !== 'undefined' && LEAGUE_VENUES[kind];
    if (!V) return '';
    return `<h3 class="ally-sub">${title} (${V.length})</h3>
      <div class="sport-controls"><input type="text" class="search-input" data-venue-find placeholder="Search a team, ground, or city…"></div>
      <div class="circuit-grid venue-grid">${V.map(v => `
        <article class="circuit-card venue-card" data-venue-text="${esc((v.team + ' ' + v.venue + ' ' + v.city).toLowerCase())}">
          ${photo('venue-' + slug(v.venue) + '.jpg', v.venue)}
          <h4>${esc(v.venue)}</h4>
          <p class="circuit-sub">${esc(v.team)}</p>
          <p class="circuit-place"><span>${esc(v.city)}</span></p>
          <dl>
            ${v.capacity ? `<div><dt>Capacity</dt><dd>${esc(v.capacity)}</dd></div>` : ''}
            ${v.opened ? `<div><dt>Opened</dt><dd>${esc(v.opened)}</dd></div>` : ''}
            ${v.surface ? `<div><dt>Surface</dt><dd>${esc(v.surface)}</dd></div>` : ''}
          </dl>
          ${v.note ? `<p class="sport-dim">${esc(v.note)}</p>` : ''}
        </article>`).join('')}</div>
      <p class="fossil-note">Capacities are the usual figures for the team's games and differ slightly between sources.</p>`;
  }

  /* ---------- one league tab ---------- */
  function render(id, root) {
    const L = LEAGUES[id], rows = L.rows().slice().reverse();
    // historic name -> today's franchise, learned from the champions list (used for runners-up too)
    const nowOf = {};
    rows.forEach(r => { nowOf[r.champ] = r.now; });
    Object.assign(nowOf, NFL_NOW);
    const current = n => nowOf[n] || n;
    // A team chip, styled exactly like the World Cup's country chips: the team logo where the flag would be.
    // It opens the team card instead of a country page.
    const teamChip = (name, extra) => {
      const now = current(name);
      return `<button type="button" class="ally-chip" data-open-team="${esc(now)}" title="Open ${esc(now)}'s team card"><img src="${esc(logoFile(L.key, now))}" alt="" loading="lazy" onerror="this.style.display='none'"><span>${esc(name)}${extra ? `<em>${esc(extra)}</em>` : ''}</span></button>`;
    };
    const tally = {};
    rows.forEach(r => { tally[r.now] = (tally[r.now] || 0) + 1; });
    const chips = Object.keys(tally).sort((x, y) => tally[y] - tally[x] || x.localeCompare(y))
      .map(n => teamChip(n, `${tally[n]} title${tally[n] > 1 ? 's' : ''}`)).join('');
    const finalHead = { nba: 'Every NBA Finals', mlb: 'Every World Series', nfl: 'Every Super Bowl', 'premier-league': 'Every Premier League season' }[id];
    const cell = (r, i) => i === 0 ? esc(r.season)
      : i === 1 ? teamChip(r.champ, r.champ !== r.now ? 'now ' + r.now : '')
      : i === 2 ? teamChip(r.runner, current(r.runner) !== r.runner ? 'now ' + current(r.runner) : '')
      : i === 3 ? esc(r.extra)
      : esc(r.mvp || r.top || '');
    const groundTitle = id === 'nba' ? 'Arenas' : id === 'mlb' ? 'Ballparks' : 'Stadiums';
    root.innerHTML = `
      <p class="sport-note">${L.intro()}</p>
      <h3 class="ally-sub">${esc(L.heading)}</h3><div class="ally-chips">${chips}</div>
      <h3 class="ally-sub">${finalHead}</h3>
      <div class="sport-table-wrap"><table class="sport-table"><thead><tr>${L.heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(r => `<tr>${L.heads.map((_, i) => `<td>${cell(r, i)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>
      ${lineupCard(L.key)}
      <div class="league-legacy"></div>
      ${venuesBlock(L.key, groundTitle)}`;
    const legacy = root.querySelector('.league-legacy');
    L.legacy(legacy);
    // The team profiles stay; their own title rankings are replaced by the leaderboard above
    legacy.querySelectorAll('[data-league-history], .league-title-grid').forEach(el => el.remove());
    if (id === 'nba' || id === 'mlb') {
      const first = legacy.querySelector(':scope > .sport-note'); if (first) first.remove();
      const h = [...legacy.querySelectorAll(':scope > h3')].find(el => /titles by active franchise/i.test(el.textContent));
      if (h) { const kill = []; for (let n = h; n; n = n.nextElementSibling) kill.push(n); kill.forEach(k => k.remove()); }
    }
    if (id === 'premier-league') { const h = legacy.querySelector('#pl-championship-history'); if (h) h.remove(); }
    const vf = root.querySelector('[data-venue-find]');
    if (vf) vf.addEventListener('input', () => { const q = vf.value.trim().toLowerCase(); root.querySelectorAll('[data-venue-text]').forEach(c => { c.hidden = !!q && !c.dataset.venueText.includes(q); }); });
    // a team name anywhere opens that team's profile
    root.addEventListener('click', ev => {
      const b = ev.target.closest('[data-open-team]'); if (!b) return;
      if (!L.open(legacy, b.dataset.openTeam)) {
        b.classList.add('league-chip-nope'); b.title = 'This club has no profile yet (not in the league this season)';
      }
    });
  }

  window.SPORTS_LEAGUE_UI = { render, lineupCard };
})();
