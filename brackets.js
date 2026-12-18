/* ============================================================
   KNOCKOUT BRACKETS — the 🏆 Brackets tab on wing-experiences.html?wing=6.
   Data lives in brackets-data.js. This file works out which match fed
   which (from the winners), then draws the bracket.
   ============================================================ */
(function () {
  'use strict';
  if (typeof BRACKETS === 'undefined') return;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- team names ---------- */
  const NBA_TEAMS = { ATL: ['Atlanta', 'Hawks'], BOS: ['Boston', 'Celtics'], BKN: ['Brooklyn', 'Nets'], CHA: ['Charlotte', 'Hornets'], CHI: ['Chicago', 'Bulls'],
    CLE: ['Cleveland', 'Cavaliers'], DAL: ['Dallas', 'Mavericks'], DEN: ['Denver', 'Nuggets'], DET: ['Detroit', 'Pistons'], GSW: ['Golden State', 'Warriors'],
    HOU: ['Houston', 'Rockets'], IND: ['Indiana', 'Pacers'], LAC: ['LA', 'Clippers'], LAL: ['Los Angeles', 'Lakers'], MEM: ['Memphis', 'Grizzlies'],
    MIA: ['Miami', 'Heat'], MIL: ['Milwaukee', 'Bucks'], MIN: ['Minnesota', 'Timberwolves'], NOP: ['New Orleans', 'Pelicans'], NYK: ['New York', 'Knicks'],
    OKC: ['Oklahoma City', 'Thunder'], ORL: ['Orlando', 'Magic'], PHI: ['Philadelphia', '76ers'], PHX: ['Phoenix', 'Suns'], POR: ['Portland', 'Trail Blazers'],
    SAC: ['Sacramento', 'Kings'], SAS: ['San Antonio', 'Spurs'], TOR: ['Toronto', 'Raptors'], UTA: ['Utah', 'Jazz'], WAS: ['Washington', 'Wizards'] };
  const MLB_TEAMS = { ARI: ['Arizona', 'Diamondbacks'], ATL: ['Atlanta', 'Braves'], BAL: ['Baltimore', 'Orioles'], BOS: ['Boston', 'Red Sox'], CHC: ['Chicago', 'Cubs'],
    CWS: ['Chicago', 'White Sox'], CIN: ['Cincinnati', 'Reds'], CLE: ['Cleveland', 'Guardians'], COL: ['Colorado', 'Rockies'], DET: ['Detroit', 'Tigers'],
    HOU: ['Houston', 'Astros'], KC: ['Kansas City', 'Royals'], LAD: ['Los Angeles', 'Dodgers'], MIA: ['Miami', 'Marlins'], MIL: ['Milwaukee', 'Brewers'],
    MIN: ['Minnesota', 'Twins'], NYM: ['New York', 'Mets'], NYY: ['New York', 'Yankees'], OAK: ['Oakland', 'Athletics'], PHI: ['Philadelphia', 'Phillies'],
    SD: ['San Diego', 'Padres'], SF: ['San Francisco', 'Giants'], SEA: ['Seattle', 'Mariners'], STL: ['St. Louis', 'Cardinals'], TB: ['Tampa Bay', 'Rays'],
    TEX: ['Texas', 'Rangers'], TOR: ['Toronto', 'Blue Jays'], WSH: ['Washington', 'Nationals'] };
  const NFL_TEAMS = { ARI: ['Arizona', 'Cardinals'], ATL: ['Atlanta', 'Falcons'], BAL: ['Baltimore', 'Ravens'], BUF: ['Buffalo', 'Bills'], CAR: ['Carolina', 'Panthers'],
    CHI: ['Chicago', 'Bears'], CIN: ['Cincinnati', 'Bengals'], CLE: ['Cleveland', 'Browns'], DAL: ['Dallas', 'Cowboys'], DEN: ['Denver', 'Broncos'], DET: ['Detroit', 'Lions'],
    GB: ['Green Bay', 'Packers'], HOU: ['Houston', 'Texans'], IND: ['Indianapolis', 'Colts'], JAX: ['Jacksonville', 'Jaguars'], KC: ['Kansas City', 'Chiefs'],
    LAC: ['Los Angeles', 'Chargers'], SD: ['San Diego', 'Chargers'], LAR: ['Los Angeles', 'Rams'], STL: ['St. Louis', 'Rams'], LV: ['Las Vegas', 'Raiders'], OAK: ['Oakland', 'Raiders'],
    MIA: ['Miami', 'Dolphins'], MIN: ['Minnesota', 'Vikings'], NE: ['New England', 'Patriots'], NO: ['New Orleans', 'Saints'], NYG: ['New York', 'Giants'], NYJ: ['New York', 'Jets'],
    PHI: ['Philadelphia', 'Eagles'], PIT: ['Pittsburgh', 'Steelers'], SEA: ['Seattle', 'Seahawks'], SF: ['San Francisco', '49ers'], TB: ['Tampa Bay', 'Buccaneers'],
    TEN: ['Tennessee', 'Titans'], WAS: ['Washington', 'Commanders'] };
  const NHL_TEAMS = { ANA: ['Anaheim', 'Ducks'], ARI: ['Arizona', 'Coyotes'], BOS: ['Boston', 'Bruins'], BUF: ['Buffalo', 'Sabres'], CGY: ['Calgary', 'Flames'], CAR: ['Carolina', 'Hurricanes'],
    CHI: ['Chicago', 'Blackhawks'], COL: ['Colorado', 'Avalanche'], CBJ: ['Columbus', 'Blue Jackets'], DAL: ['Dallas', 'Stars'], DET: ['Detroit', 'Red Wings'], EDM: ['Edmonton', 'Oilers'],
    FLA: ['Florida', 'Panthers'], LAK: ['Los Angeles', 'Kings'], MIN: ['Minnesota', 'Wild'], MTL: ['Montreal', 'Canadiens'], NSH: ['Nashville', 'Predators'], NJD: ['New Jersey', 'Devils'],
    NYI: ['New York', 'Islanders'], NYR: ['New York', 'Rangers'], OTT: ['Ottawa', 'Senators'], PHI: ['Philadelphia', 'Flyers'], PIT: ['Pittsburgh', 'Penguins'], SJS: ['San Jose', 'Sharks'],
    SEA: ['Seattle', 'Kraken'], STL: ['St. Louis', 'Blues'], TBL: ['Tampa Bay', 'Lightning'], TOR: ['Toronto', 'Maple Leafs'], UTA: ['Utah', 'Mammoth'], VAN: ['Vancouver', 'Canucks'],
    VGK: ['Vegas', 'Golden Knights'], WSH: ['Washington', 'Capitals'], WPG: ['Winnipeg', 'Jets'] };
  // IPL: code → [short label, full name]
  const IPL_TEAMS = { RR: ['RR', 'Rajasthan Royals'], CSK: ['CSK', 'Chennai Super Kings'], DD: ['DD', 'Delhi Daredevils'], DC: ['DC', 'Delhi Capitals'],
    DEC: ['DC', 'Deccan Chargers'], KXIP: ['KXIP', 'Kings XI Punjab'], PBKS: ['PBKS', 'Punjab Kings'], RCB: ['RCB', 'Royal Challengers Bangalore'],
    MI: ['MI', 'Mumbai Indians'], KKR: ['KKR', 'Kolkata Knight Riders'], SRH: ['SRH', 'Sunrisers Hyderabad'], RPS: ['RPS', 'Rising Pune Supergiant'],
    GL: ['GL', 'Gujarat Lions'], GT: ['GT', 'Gujarat Titans'], LSG: ['LSG', 'Lucknow Super Giants'] };
  // Teams whose names differ from our country list, or that no longer exist
  const FLAG_ALIAS = { 'England': '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}', 'Wales': '🏴\u{E0067}\u{E0062}\u{E0077}\u{E006C}\u{E0073}\u{E007F}',
    'Scotland': '🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}', 'West Germany': '🇩🇪', 'DR Congo': '🇨🇩', 'Cape Verde': '🇨🇻' };
  const HISTORIC = { 'West Germany': 'Played as West Germany until 1990; counted as Germany today', 'Soviet Union': 'Broke up in 1991',
    'Yugoslavia': 'Broke up in the 1990s (the 1998 team was FR Yugoslavia, later Serbia and Montenegro)', 'Czechoslovakia': 'Split into Czechia and Slovakia in 1993',
    'Dutch East Indies': 'Now Indonesia', 'West Indies': 'A combined team from the Caribbean', 'Chinese Taipei': 'The name Taiwan uses in international sport' };
  function flagFor(name) {
    if (FLAG_ALIAS[name]) return FLAG_ALIAS[name];
    const c = typeof COUNTRIES !== 'undefined' ? COUNTRIES.find(x => x.name === name) : null;
    return c ? c.flag : '';
  }
  function teamInfo(comp, key, year) {
    if (comp === 'nba') { const t = NBA_TEAMS[key]; return t ? { short: t[1], full: t.join(' '), flag: '' } : { short: key, full: key, flag: '' }; }
    if (comp === 'nfl' || comp === 'nhl') {
      const t = (comp === 'nfl' ? NFL_TEAMS : NHL_TEAMS)[key]; if (!t) return { short: key, full: key, flag: '' };
      const nick = comp === 'nfl' && key === 'WAS' ? (year <= 2020 ? 'Redskins' : year <= 2022 ? 'Football Team' : 'Commanders') : t[1];
      return { short: nick, full: t[0] + ' ' + nick, flag: '' };
    }
    if (comp === 'mlb') {
      const t = MLB_TEAMS[key]; if (!t) return { short: key, full: key, flag: '' };
      const nick = key === 'CLE' && year <= 2021 ? 'Indians' : t[1];
      return { short: nick, full: t[0] + ' ' + nick, flag: '' };
    }
    if (comp === 'ipl') {
      const t = IPL_TEAMS[key]; if (!t) return { short: key, full: key, flag: '' };
      const full = key === 'RCB' && year >= 2024 ? 'Royal Challengers Bengaluru' : t[1];
      return { short: t[0], full, flag: '' };
    }
    return { short: key, full: HISTORIC[key] ? key + ' (' + HISTORIC[key] + ')' : key, flag: flagFor(key) };
  }

  /* ---------- parsing ---------- */
  const comps = Object.fromEntries(BRACKET_COMPS.map(c => [c.id, c]));
  function parse(compId, str) {
    const kind = comps[compId].kind, p = str.split('|');
    const m = { a: p[0], b: p[1], raw: str };
    if (kind === 'cricket') { m.sa = p[2] || ''; m.sb = p[3] || ''; m.result = p[4] || ''; m.label = p[5] || ''; m.done = true; }
    else if (kind === 'series') {
      m.series = p[2] || ''; m.note = p[3] || '';
      m.live = m.note === 'live'; m.upcoming = m.note === 'upcoming'; m.done = !m.live && !m.upcoming;
      if (m.live || m.upcoming) m.note = '';
    } else { m.score = p[2] || ''; m.extra = p[3] || ''; m.done = true; }   // football and gridiron
    m.winner = m.done ? m.a : null; m.loser = m.done ? m.b : null;
    return m;
  }
  const slotSet = s => s.split('/');
  const sameSet = (x, y) => x.length === y.length && x.every(v => y.includes(v));

  /* ---------- work out the tree from the winners ---------- */
  function buildTree(compId, ed) {
    const rounds = ed.rounds.map((r, ri) => ({ name: r[0], matches: r[1].map((s, mi) => Object.assign(parse(compId, s), { r: ri, i: mi, kids: [], loserFrom: null })) }));
    const used = new Set();
    for (let r = 1; r < rounds.length; r++) {
      rounds[r].matches.forEach(m => {
        [m.a, m.b].forEach((slot, side) => {
          for (let rr = r - 1; rr >= 0; rr--) {
            const hit = rounds[rr].matches.find(c => !used.has(c) && (c.winner === slot || (!c.winner && sameSet(slotSet(slot), slotSet(c.a).concat(slotSet(c.b))))));
            if (hit) { used.add(hit); m.kids.push({ node: hit, side }); return; }
          }
          // the IPL's Qualifier 2: the loser of Qualifier 1 gets a second chance
          for (let rr = r - 1; rr >= 0; rr--) {
            const hit = rounds[rr].matches.find(c => c.loser === slot);
            if (hit) { m.loserFrom = hit; return; }
          }
        });
        m.kids.sort((x, y) => x.side - y.side);
      });
    }
    return rounds;
  }

  /* ---------- layout ---------- */
  const W = 196, H = 66, GAP_X = 34, ROW = 80, HEAD = 30;
  // Which teams belong on the left half, so each conference/league always sits on the same side
  const LEFT_SIDE = { nba: ['DAL', 'DEN', 'GSW', 'HOU', 'LAC', 'LAL', 'MEM', 'MIN', 'NOP', 'OKC', 'PHX', 'POR', 'SAC', 'SAS', 'UTA'],
    mlb: ['BAL', 'BOS', 'CWS', 'CLE', 'DET', 'HOU', 'KC', 'LAA', 'MIN', 'NYY', 'OAK', 'SEA', 'TB', 'TEX', 'TOR'],
    nfl: ['BAL', 'BUF', 'CIN', 'CLE', 'DEN', 'HOU', 'IND', 'JAX', 'KC', 'LAC', 'SD', 'LV', 'OAK', 'MIA', 'NE', 'NYJ', 'PIT', 'TEN'],
    nhl: ['ANA', 'ARI', 'CGY', 'CHI', 'COL', 'DAL', 'EDM', 'LAK', 'MIN', 'NSH', 'SJS', 'SEA', 'STL', 'UTA', 'VAN', 'VGK', 'WPG'] };
  function layout(rounds, compId) {
    const R = rounds.length, final = rounds[R - 1].matches;
    const left = LEFT_SIDE[compId];
    if (left && final.length === 1 && final[0].kids.length === 2) {
      const k0 = final[0].kids[0].node;
      if (!slotSet(k0.a).concat(slotSet(k0.b)).some(t => left.includes(t))) final[0].kids.reverse();
    }
    const twoSided = R >= 3 && final.length === 1 && final[0].kids.length === 2 && final[0].kids.every(k => k.node.r === R - 2);
    const pos = new Map();
    function place(node, counter) {
      if (!node.kids.length) { const y = counter.n++; pos.set(node, { y }); return y; }
      const ys = node.kids.map(k => place(k.node, counter));
      const y = ys.reduce((s, v) => s + v, 0) / ys.length; pos.set(node, { y }); return y;
    }
    let cols, height;
    if (twoSided) {
      const L = { n: 0 }, Rt = { n: 0 }, f = final[0];
      place(f.kids[0].node, L); place(f.kids[1].node, Rt);
      const hL = L.n, hR = Rt.n, h = Math.max(hL, hR);
      const offL = (h - hL) / 2, offR = (h - hR) / 2;
      const sideOf = new Map();
      (function mark(n, s) { sideOf.set(n, s); n.kids.forEach(k => mark(k.node, s)); })(f.kids[0].node, 'L');
      (function mark(n, s) { sideOf.set(n, s); n.kids.forEach(k => mark(k.node, s)); })(f.kids[1].node, 'R');
      rounds.forEach(rd => rd.matches.forEach(m => {
        if (m === f) { pos.set(m, { y: (h - 1) / 2, col: R - 1, side: 'C' }); return; }
        const s = sideOf.get(m), p = pos.get(m); if (!p) return;
        p.side = s; p.y += s === 'L' ? offL : offR; p.col = s === 'L' ? m.r : 2 * (R - 1) - m.r;
      }));
      cols = 2 * R - 1; height = h;
    } else {
      const c = { n: 0 };
      final.forEach(f => place(f, c));
      rounds.forEach(rd => rd.matches.forEach(m => { if (!pos.has(m)) pos.set(m, { y: c.n++ }); pos.get(m).col = m.r; pos.get(m).side = 'L'; }));
      cols = R; height = c.n;
    }
    return { pos, cols, rows: height, twoSided };
  }

  /* ---------- one match card ---------- */
  function goalsOf(score) {   // '3–3' → ['3','3']; '1–1, 4–2' (replay) → last pair
    const last = score.split(',').pop().trim();
    const g = last.split('–'); return g.length === 2 ? g : ['', ''];
  }
  function footerOf(compId, m) {
    const kind = comps[compId].kind;
    if (kind === 'cricket') return m.result;
    if (kind === 'series') {
      if (m.live) return `<span class="bk-live">Live</span> leads ${esc(m.series)}`;
      if (m.upcoming) return 'Still to be played';
      return m.note ? (m.series === '1–0' ? 'One game: ' : '') + esc(m.note) : '';
    }
    const x = m.extra;
    if (!x) return '';
    if (x === 'aet') return 'After extra time';
    if (x === 'OT') return 'Overtime';
    if (x === 'gg') return 'Golden goal in extra time';
    if (x === 'replay') return 'Won the replay after ' + esc(m.score.split(',')[0].trim());
    if (x === 'wo') return 'Walkover: the opponent did not play';
    if (x.startsWith('p ')) return 'Won ' + esc(x.slice(2)) + ' on penalties';
    return esc(x);
  }
  function rowsOf(compId, m, year) {
    const kind = comps[compId].kind;
    let sa = '', sb = '';
    if (kind === 'cricket') { sa = m.sa; sb = m.sb; }
    else if (kind === 'series') { const s = m.series.split('–'); sa = s[0] || '–'; sb = s[1] || '–'; }
    else if (m.extra === 'wo') { sa = 'w/o'; sb = ''; }
    else { const g = goalsOf(m.score); sa = g[0]; sb = g[1]; if (m.extra && m.extra.startsWith('p ')) { const pk = m.extra.slice(2).split('–'); sa += `<small>(${pk[0]})</small>`; sb += `<small>(${pk[1]})</small>`; } }
    const row = (key, score, win) => {
      const parts = slotSet(key), infos = parts.map(k => teamInfo(compId, k, year));
      const label = parts.length > 1 ? infos.map(i => i.short).join(' / ') : infos[0].short;
      const title = parts.length > 1 ? 'Still to be decided: ' + infos.map(i => i.full).join(' or ') : infos[0].full;
      const flag = parts.length === 1 && infos[0].flag ? `<span class="bk-flag" aria-hidden="true">${infos[0].flag}</span>` : '';
      return `<div class="bk-row${win ? ' win' : ''}${parts.length > 1 ? ' tbd' : ''}" data-team="${esc(parts.length > 1 ? '' : key)}" title="${esc(title)}" tabindex="${parts.length > 1 ? -1 : 0}">
        ${flag}<span class="bk-name">${esc(label)}</span><span class="bk-score">${score}</span></div>`;
    };
    return row(m.a, sa, !!m.winner) + row(m.b, sb, false);
  }
  // The player of the final (man of the match, Finals MVP, Super Bowl MVP...) from the tournament awards
  const STAR_AWARD = { 'wc-men': 'pof', 'wc-women': 'pof', t20: 'pof', ipl: 'pof', nba: 'fmvp', mlb: 'wsmvp', nfl: 'sbmvp' };
  function finalStar(compId, year) {
    const A = typeof BRACKET_AWARDS !== 'undefined' && BRACKET_AWARDS[compId], id = STAR_AWARD[compId];
    if (!A || !id || !A.years[year] || !A.years[year][id]) return '';
    const w = A.years[year][id], list = Array.isArray(w[0]) ? w : [w];
    const label = { pof: 'Player of the match', fmvp: 'Finals MVP', wsmvp: 'World Series MVP', sbmvp: 'Super Bowl MVP' }[id];
    return `★ ${label}: ${list.map(x => esc(x[0])).join(' and ')}`;
  }
  function cardHTML(compId, m, year, style, extraLabel, star) {
    const label = extraLabel || m.label || '';
    let foot = footerOf(compId, m);
    if (star) foot = (foot ? foot + '<br>' : '') + `<span class="bk-star">${star}</span>`;
    return `<div class="bk-match${m.live ? ' is-live' : ''}${m.upcoming ? ' is-upcoming' : ''}" style="${style}" data-teams="${esc([m.a, m.b].join('|'))}">
      ${label ? `<span class="bk-tag">${esc(label)}</span>` : ''}${rowsOf(compId, m, year)}
      ${foot ? `<div class="bk-foot">${foot}</div>` : ''}</div>`;
  }

  /* ---------- the whole bracket ---------- */
  function bracketHTML(compId, ed, rounds) {
    if (!rounds.length) return '';
    const L = layout(rounds, compId), R = rounds.length;
    const colX = c => c * (W + GAP_X), rowY = y => HEAD + y * ROW;
    const third = ed.third ? parse(compId, ed.third) : null;
    const extraRows = third ? 1.6 : 0;
    const width = L.cols * (W + GAP_X) - GAP_X, height = HEAD + (L.rows + extraRows) * ROW;
    let cards = '', lines = '';
    rounds.forEach(rd => rd.matches.forEach(m => {
      const p = L.pos.get(m); if (!p) return;
      const x = colX(p.col), y = rowY(p.y);
      const isFinal = m.r === R - 1 && rd.matches.length === 1;
      cards += cardHTML(compId, m, ed.year, `left:${x}px;top:${y}px;width:${W}px`, isFinal && !m.label ? rd.name : '', isFinal ? finalStar(compId, ed.year) : '');
      m.kids.forEach(k => {
        const c = L.pos.get(k.node); if (!c) return;
        const cy = rowY(c.y) + H / 2, py = y + H / 2;
        const fromRight = c.side !== 'R';
        const x1 = fromRight ? colX(c.col) + W : colX(c.col), x2 = fromRight ? x : x + W, mid = (x1 + x2) / 2;
        lines += `<path d="M${x1} ${cy}H${mid}V${py}H${x2}" data-from="${esc(k.node.raw)}"/>`;
      });
      if (m.loserFrom) {
        const c = L.pos.get(m.loserFrom); if (c) {
          // dashed "second chance" line from the loser's card into Qualifier 2
          const above = c.y > p.y, x1 = colX(c.col) + W * 0.7, y1 = above ? rowY(c.y) : rowY(c.y) + H, py = y + H * (above ? 0.8 : 0.2);
          lines += `<path class="loser" d="M${x1} ${y1}V${py}H${x}"/>`;
        }
      }
    }));
    // column headings
    let heads = '';
    const headAt = (col, name) => { heads += `<div class="bk-colhead" style="left:${colX(col)}px;width:${W}px">${esc(name)}</div>`; };
    rounds.forEach((rd, r) => {
      if (L.twoSided) { headAt(r, rd.name); if (r < R - 1) headAt(2 * (R - 1) - r, rd.name); }
      else headAt(r, rd.name);
    });
    if (third) {
      const finalPos = L.pos.get(rounds[R - 1].matches[0]);
      const x = colX(finalPos.col), y = rowY(L.rows + 0.45);
      cards += cardHTML(compId, third, ed.year, `left:${x}px;top:${y}px;width:${W}px`, 'Third place');
    }
    const sideNames = { nba: ['Western Conference', 'Eastern Conference'], mlb: ['American League', 'National League'], nfl: ['AFC', 'NFC'], nhl: ed.year === 2021 ? null : ['Western Conference', 'Eastern Conference'] }[compId];
    const sideLabels = L.twoSided && sideNames ? `<div class="bk-side" style="left:0">${sideNames[0]}</div><div class="bk-side right" style="right:0">${sideNames[1]}</div>` : '';
    return `<div class="bk-scroll" tabindex="0" aria-label="Bracket. Scroll sideways to see every round."><div class="bk-canvas" style="width:${width}px;height:${height}px">
      ${sideLabels}${heads}<svg class="bk-lines" width="${width}" height="${height}" aria-hidden="true">${lines}</svg>${cards}</div></div>`;
  }

  /* ---------- list view (also what screen readers get) ---------- */
  function listHTML(compId, ed, rounds) {
    const kind = comps[compId].kind;
    const line = m => {
      const A = teamInfo(compId, m.a, ed.year), B = teamInfo(compId, m.b, ed.year);
      const nm = (k, i) => slotSet(k).length > 1 ? slotSet(k).map(x => teamInfo(compId, x, ed.year).full).join(' or ') : (i.flag ? i.flag + ' ' : '') + i.full;
      const foot = footerOf(compId, m).replace(/<[^>]+>/g, '');
      if (kind === 'cricket') return `<li>${m.label ? `<em>${esc(m.label)}:</em> ` : ''}<strong>${esc(nm(m.a, A))}</strong> ${esc(m.sa)} beat ${esc(nm(m.b, B))} ${esc(m.sb)}, ${esc(m.result)}</li>`;
      if (kind === 'series') {
        if (m.upcoming) return `<li>${esc(nm(m.a, A))} v ${esc(nm(m.b, B))}: still to be played</li>`;
        if (m.live) return `<li>${esc(nm(m.a, A))} lead ${esc(nm(m.b, B))} ${esc(m.series)} (still being played)</li>`;
        return `<li><strong>${esc(nm(m.a, A))}</strong> beat ${esc(nm(m.b, B))} ${esc(m.series)}${m.note ? ' (' + esc(m.note) + ')' : ''}</li>`;
      }
      return `<li><strong>${esc(nm(m.a, A))}</strong> ${m.extra === 'wo' ? 'went through against' : esc(m.score.split(',').pop().trim()) + ' v'} ${esc(nm(m.b, B))}${foot ? ' (' + esc(foot) + ')' : ''}</li>`;
    };
    let out = rounds.map(rd => `<h4 class="bk-list-h">${esc(rd.name)}</h4><ul class="bk-list">${rd.matches.map(line).join('')}</ul>`).join('');
    if (ed.third) out += `<h4 class="bk-list-h">Third place</h4><ul class="bk-list">${line(parse(compId, ed.third))}</ul>`;
    return out;
  }

  /* ---------- NBA Finals and World Series, game by game ---------- */
  function gamesHTML(compId, ed) {
    const games = compId === 'nba' || compId === 'nhl' ? ed.finals : compId === 'mlb' ? ed.ws : null;
    if (!games) return '';
    const title = { nba: 'The NBA Finals, game by game', nhl: 'The Stanley Cup Final, game by game', mlb: 'The World Series, game by game' }[compId];
    if (!games.length) return `<h3 class="ally-sub">${title}</h3><p class="sport-note">The ${ed.year} World Series hasn't started yet. Games will appear here once it begins.</p>`;
    const final = parse(compId, ed.rounds[ed.rounds.length - 1][1][0]);
    const tally = { [final.a]: 0, [final.b]: 0 };
    const rows = games.map((g, i) => {
      const [team, ...rest] = g.split(' '); tally[team] = (tally[team] || 0) + 1;
      const other = team === final.a ? final.b : final.a;
      const lead = tally[final.a] === tally[final.b] ? `Tied ${tally[final.a]}–${tally[final.b]}` :
        (tally[final.a] > tally[final.b] ? `${teamInfo(compId, final.a, ed.year).short} lead ${tally[final.a]}–${tally[final.b]}` : `${teamInfo(compId, final.b, ed.year).short} lead ${tally[final.b]}–${tally[final.a]}`);
      const clinch = i === games.length - 1 && final.done;
      return `<tr${clinch ? ' class="bk-clinch"' : ''}><td>Game ${i + 1}</td><td><strong>${esc(teamInfo(compId, team, ed.year).full)}</strong></td><td>${esc(rest.join(' '))}</td><td>${esc(teamInfo(compId, other, ed.year).full)}</td><td>${clinch ? '🏆 ' + esc(teamInfo(compId, final.a, ed.year).short) + ' win ' + tally[final.a] + '–' + tally[final.b] : lead}</td></tr>`;
    }).join('');
    return `<h3 class="ally-sub">${title}</h3><div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Game</th><th>Winner</th><th>Score</th><th>Loser</th><th>Series</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  const query=new URLSearchParams(window.location?.search||'');
  const requestedComp=query.get('comp');
  const requestedYear=Number(query.get('year'));
  const state = { comp: requestedComp && comps[requestedComp] && Array.isArray(BRACKETS[requestedComp]) ? requestedComp : 'wc-men', year: Number.isInteger(requestedYear) && requestedYear>=1800 && requestedYear<=2200 ? requestedYear : null, view: 'bracket', pinned: null };

  /* ---------- tournament awards (Golden Ball, Finals MVP, Orange Cap...) ---------- */
  const AW = typeof BRACKET_AWARDS !== 'undefined' ? BRACKET_AWARDS : {};
  const winnersOf = v => !v ? [] : (Array.isArray(v[0]) ? v : [v]);
  function whoHTML(compId, w, year, compact) {
    const [name, team, stat] = w, kind = comps[compId].kind;
    const isTeam = name === team;   // a team award, like Fair Play
    let teamBit = '';
    if (kind === 'series' || kind === 'gridiron' || compId === 'ipl') { const t = teamInfo(compId, team, year); teamBit = `<span class="aw-team" title="${esc(t.full)}">${esc(compId === 'ipl' ? t.short : t.short)}</span>`; }
    else { const f = flagFor(team); teamBit = isTeam ? '' : `<span class="aw-team">${f ? f + ' ' : ''}${esc(team)}</span>`; }
    const lead = isTeam ? `${flagFor(team) ? flagFor(team) + ' ' : ''}${esc(name)}` : esc(name);
    return compact ? `<span class="aw-who"><strong>${lead}</strong> ${teamBit}${stat ? `<small>${esc(stat)}</small>` : ''}</span>`
      : `<strong class="aw-name">${lead}</strong>${teamBit}${stat ? `<span class="aw-stat">${esc(stat)}</span>` : ''}`;
  }
  // The men's and women's World Cups hand out the same award trophies (Golden Ball, Boot, Glove...), so both share one photo.
  const TROPHY_SHARE = { 'wc-women': 'wc-men' };
  const trophyFile = (compId, id) => `trophy-${TROPHY_SHARE[compId] || compId}-${id}.jpg`;
  function awardCardsHTML(compId, ed) {
    const A = AW[compId]; if (!A) return '';
    const yr = A.years[ed.year] || {};
    const cards = A.list.filter(a => ed.year >= a.since).map(a => {
      const ws = winnersOf(yr[a.id]);
      const file = `${trophyFile(compId, a.id)}`;
      return `<div class="aw-card${ws.length ? '' : ' pending'}">
        <figure class="aw-photo"><img src="${file}" alt="The ${esc(a.label)} trophy" loading="lazy" onerror="this.parentNode.classList.add('missing'); this.remove()"><span class="aw-photo-slot" title="Photo coming soon">📷 Photo coming soon</span></figure>
        <span class="aw-icon" aria-hidden="true">${a.icon}</span><span class="aw-label">${esc(a.label)}</span>
        ${ws.length ? ws.map(w => `<div class="aw-win">${whoHTML(compId, w, ed.year)}</div>`).join('') : `<span class="aw-stat">${ed.live ? 'To be decided' : 'Not recorded yet'}</span>`}
        <span class="aw-what">${esc(a.what)}</span></div>`;
    }).join('');
    if (!cards) return '';
    return `<h3 class="ally-sub">Tournament awards</h3><div class="aw-grid">${cards}</div>`;
  }
  function awardsHistoryHTML(compId) {
    const A = AW[compId]; if (!A) return '<p class="sport-note">No awards listed for this competition yet.</p>';
    const years = BRACKETS[compId].map(e => e.year).slice().reverse();
    const notes = A.list.filter(a => a.note).map(a => `<strong>${esc(a.label)}:</strong> ${esc(a.note)}`).join(' ');
    return `<p class="sport-note">${A.list.map(a => `${a.icon} <strong>${esc(a.label)}</strong>: ${esc(a.what.charAt(0).toLowerCase() + a.what.slice(1))} (since ${a.since})`).join(' · ')}</p>
      ${notes ? `<p class="sport-note">${notes}</p>` : ''}
      <div class="aw-trophies">${A.list.map(a => `<figure class="aw-photo big"><img src="${trophyFile(compId, a.id)}" alt="The ${esc(a.label)} trophy" loading="lazy" onerror="this.parentNode.classList.add('missing'); this.remove()"><span class="aw-photo-slot">📷 Photo coming soon</span><figcaption>${a.icon} ${esc(a.label)}</figcaption></figure>`).join('')}</div>
      <div class="sport-table-wrap"><table class="sport-table aw-table"><thead><tr><th>Year</th>${A.list.map(a => `<th>${a.icon} ${esc(a.label)}</th>`).join('')}</tr></thead>
      <tbody>${years.map(y => `<tr${y === state.year ? ' class="aw-current"' : ''}><td><button type="button" class="aw-year" data-goyear="${y}">${y}</button></td>${A.list.map(a => {
        const ws = winnersOf((A.years[y] || {})[a.id]);
        return `<td>${ws.length ? ws.map(w => whoHTML(compId, w, y, true)).join('') : (y < a.since ? '<span class="aw-none">not awarded yet</span>' : '<span class="aw-none">–</span>')}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  /* ---------- headline ---------- */
  function headline(compId, ed) {
    if (!ed.rounds.length) return '';
    const kind = comps[compId].kind;
    const f = parse(compId, ed.rounds[ed.rounds.length - 1][1][0]);
    if (!f.done) return `<p class="bk-champ"><span class="bk-live">Live</span> ${esc(ed.live || '')}: the ${esc(ed.rounds[ed.rounds.length - 1][0])} hasn't been played yet.</p>`;
    const A = teamInfo(compId, f.a, ed.year), B = teamInfo(compId, f.b, ed.year);
    let how;
    if (kind === 'cricket') how = `${esc(f.sa)} beat ${esc(B.full)} (${esc(f.sb)}), ${esc(f.result)}`;
    else if (kind === 'series') how = `beat ${esc(B.full)} ${esc(f.series)}`;
    else how = `beat ${esc(B.full)} ${esc(goalsOf(f.score).join('–'))}${f.extra ? ' (' + footerOf(compId, f).toLowerCase() + ')' : ''}`;
    const star = finalStar(compId, ed.year);
    return `<p class="bk-champ">🏆 <strong>${A.flag ? A.flag + ' ' : ''}${esc(A.full.replace(/ \(.*\)$/, ''))}</strong> ${how}${ed.host ? `<span class="bk-host">Hosted by ${esc(ed.host)}</span>` : ''}${star ? `<span class="bk-host bk-star">${star}</span>` : ''}</p>`;
  }

  /* ---------- the tab ---------- */
  window.bracketDebug = { buildTree, parse };
  window.renderBrackets = function (root) {
    root.innerHTML = `
      <p class="sport-note">Every knockout match, round by round, with the full score, plus each tournament's awards (Golden Ball, Finals MVP, Super Bowl MVP, Conn Smythe, Orange Cap and more). Hover or tap a team to light up its path through the bracket; tap again to unpin it. The scores are written winner first.</p>
      <div class="week-tabs bk-comps" role="tablist" aria-label="Competition">${BRACKET_COMPS.map(c => `<button type="button" class="week-tab" data-comp="${c.id}">${c.label}</button>`).join('')}</div>
      <div class="bk-years" role="group" aria-label="Year"></div>
      <div class="bk-toolbar"><div class="bk-viewswitch" role="group" aria-label="View"><button type="button" data-view="bracket">Bracket</button><button type="button" data-view="list">List</button><button type="button" data-view="awards">🏅 Awards</button></div><span class="bk-cover"></span></div>
      <div class="bk-body"></div>`;
    const yearsEl = root.querySelector('.bk-years'), body = root.querySelector('.bk-body'), cover = root.querySelector('.bk-cover');
    function draw() {
      const list = BRACKETS[state.comp];
      if (!list.some(e => e.year === state.year)) state.year = list[list.length - 1].year;
      root.querySelectorAll('[data-comp]').forEach(b => b.classList.toggle('active', b.dataset.comp === state.comp));
      root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
      yearsEl.innerHTML = list.slice().reverse().map(e => `<button type="button" class="bk-year${e.year === state.year ? ' active' : ''}${e.live ? ' live' : ''}" data-year="${e.year}">${e.year}${e.live ? ' •' : ''}</button>`).join('');
      cover.textContent = `${list.length} ${list.length === 1 ? 'edition' : 'editions'}, ${list[0].year}–${list[list.length - 1].year}`;
      const ed = list.find(e => e.year === state.year), rounds = buildTree(state.comp, ed);
      if (state.comp === 'premier-league') {
        root.querySelector('.bk-viewswitch').hidden = true;
        body.innerHTML = '<h3 class="ally-sub">Premier League · 2026/27</h3><p class="sport-note">The Premier League awards its title through league standings, not knockout brackets. A league table will be published here once independently verified. No fictitious rounds or results have been created.</p><p><a href="premier-league.html">View all 20 Premier League clubs and their player profiles →</a></p>';
        state.pinned=null; return;
      }
      root.querySelector('.bk-viewswitch').hidden = false;
      if (state.view === 'awards') { body.innerHTML = `<h3 class="ally-sub" style="margin-top:4px">Every ${esc(BRACKET_COMPS.find(c => c.id === state.comp).label.replace(/^\S+\s/, ''))} award, year by year</h3>${awardsHistoryHTML(state.comp)}`; state.pinned = null; return; }
      body.innerHTML = `${headline(state.comp, ed)}${ed.note ? `<p class="sport-note">${esc(ed.note)}</p>` : ''}
        ${ed.source ? `<p class="sport-note"><a href="${esc(ed.source)}" target="_blank" rel="noopener noreferrer">Official results and original match records ↗</a></p>` : ''}
        ${rounds.length ? (state.view === 'bracket' ? bracketHTML(state.comp, ed, rounds) : `<div class="bk-listwrap">${listHTML(state.comp, ed, rounds)}</div>`) : ''}
        ${awardCardsHTML(state.comp, ed)}
        ${gamesHTML(state.comp, ed)}`;
      state.pinned = null;
    }
    // path highlighting
    function light(team) {
      body.querySelectorAll('.bk-match').forEach(el => {
        const on = !!team && el.dataset.teams.split('|').some(s => slotSet(s).includes(team));
        el.classList.toggle('hl', on); el.classList.toggle('dim', !!team && !on);
      });
      body.querySelectorAll('.bk-row').forEach(el => el.classList.toggle('hl-team', !!team && el.dataset.team === team));
    }
    root.addEventListener('click', e => {
      const c = e.target.closest('[data-comp]'), y = e.target.closest('[data-year]'), v = e.target.closest('[data-view]'), row = e.target.closest('.bk-row[data-team]');
      if (c) { state.comp = c.dataset.comp; state.year = null; draw(); }
      else if (y) { state.year = +y.dataset.year; draw(); }
      else if (e.target.closest('[data-goyear]')) { state.year = +e.target.closest('[data-goyear]').dataset.goyear; state.view = 'bracket'; draw(); }
      else if (v) { state.view = v.dataset.view; draw(); }
      else if (row && row.dataset.team) { state.pinned = state.pinned === row.dataset.team ? null : row.dataset.team; light(state.pinned); }
    });
    body.addEventListener('mouseover', e => { const row = e.target.closest('.bk-row[data-team]'); if (row && row.dataset.team && !state.pinned) light(row.dataset.team); });
    body.addEventListener('mouseleave', () => { if (!state.pinned) light(null); });
    body.addEventListener('focusin', e => { const row = e.target.closest('.bk-row[data-team]'); if (row && row.dataset.team && !state.pinned) light(row.dataset.team); });
    body.addEventListener('keydown', e => { const row = e.target.closest('.bk-row[data-team]'); if (row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); row.click(); } });
    draw();
  };
})();
