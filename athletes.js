/* =========================================================
   Athlete cards (Sports page)
   Click a person's name (F1 driver, MotoGP rider, WRC driver, Tour de France winner,
   chess champion or Olympic medallist) to open a card about them.
   - Formula 1 drivers get a full card from f1-drivers.js (F1DB), loaded the first time a card opens.
   - Everyone else gets a card built from what the site's own data records about them.
   A person who appears in more than one sport (John Surtees: F1 and 500cc) gets every section.
   Live results follow the weekly cutoff: as they stood at 11:59 PM ET each Sunday.
   ========================================================= */
let F1_DRIVERS = null;
function F1_DRIVERS_LOAD(obj) { F1_DRIVERS = obj; }

const ATH_SPORTS = {
  f1: { label: 'Formula 1', icon: '🏁', color: '#ff4f5e' },
  moto: { label: 'Motorcycle racing', icon: '🏍️', color: '#ffc94a' },
  wrc: { label: 'World Rally', icon: '🚙', color: '#45e8d6' },
  tdf: { label: 'Tour de France', icon: '🚴', color: '#ffd93d' },
  chess: { label: 'Chess', icon: '♟️', color: '#b9a7ff' },
  oly: { label: 'Olympic Games', icon: '🏅', color: '#ffb347' },
  nba: { label: 'NBA', icon: '🏀', color: '#ff8a3d' },
  mlb: { label: 'MLB', icon: '⚾', color: '#4aa8ff' },
  nfl: { label: 'NFL', icon: '🏈', color: '#3ecf8e' },
  pl: { label: 'Premier League', icon: '⚽', color: '#b9a7ff' },
  laliga: { label: 'La Liga', icon: '⚽', color: '#ffa94d' },
  bundesliga: { label: 'Bundesliga', icon: '⚽', color: '#ff6b6b' },
  worldcup: { label: 'FIFA World Cup', icon: '🏆', color: '#ffd166' },
  cricket: { label: 'Cricket', icon: '🏏', color: '#4cc9a4' },
  seriea: { label: 'Serie A', icon: '⚽', color: '#4dabf7' },
  ligue1: { label: 'Ligue 1', icon: '⚽', color: '#69db7c' },
  nhl: { label: 'NHL', icon: '🏒', color: '#74c0fc' },
  wbc: { label: 'World Baseball Classic', icon: '⚾', color: '#4aa8ff' },
  boxing: { label: 'World Boxing (WBC)', icon: '🥊', color: '#ff6b6b' },
  tennis: { label: 'Tennis', icon: '🎾', color: '#c6e23a' }
};

function athEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function athPortraitFile(sport,name){
 const slug=String(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 return sport+'-'+slug+'.jpg';   // saved straight into the site folder, like the circuit photos
}
function athPlClub(name){
 if(typeof PL_CLUBS==='undefined')return null;
 const bio=typeof PLAYER_BIOS!=='undefined'&&PLAYER_BIOS.pl[name];
 const c=(bio&&PL_CLUBS.find(x=>x.name===bio.team))||PL_CLUBS.find(x=>(x.players||[]).includes(name));
 return c?{id:c.id,name:c.name}:null;
}
function athPortraitPath(sport,name){
 let path=athPortraitFile(sport,name);
 if(sport==='pl'){const club=athPlClub(name);if(club)path=club.id+'-'+path.replace(/^pl-/,'');}   // same file as the club's player card
 return path;
}
function athPortrait(sport,name,otherSports){
 const path=athPortraitPath(sport,name);
 const filename=path.split('/').pop();
 // Reuse a driver's team-card photograph on the full profile when a separate
 // athlete portrait has not been supplied. Neither image is copied or fetched remotely.
 const team=sport==='f1'&&typeof F1_TEAMS!=='undefined'
   ? F1_TEAMS.find(t=>t.drivers&&(t.drivers.includes(name)||(name==='Carlos Sainz Jr.'&&t.drivers.includes('Carlos Sainz')))):null;
 const index=team?team.drivers.indexOf(name==='Carlos Sainz Jr.'?'Carlos Sainz':name):-1;
 const teamPath=team&&index>=0?team.id+'-driver-'+(index+1)+'.jpg':'';
 // MotoGP riders and chess players: one photo only. An older file name (motogp-<name>-portrait.jpg / chess-<name>-portrait.jpg) still works.
 const oldPortrait=(sport==='moto'||sport==='chess')?(sport==='moto'?'motogp':'chess')+'-'+name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-portrait.jpg':'';
 // Someone in two sports (John Surtees: F1 and motorcycles) has one portrait, saved under either sport's name.
 const others=(otherSports||[]).filter(x=>x&&x!==sport).map(x=>athPortraitPath(x,name));
 const alts=[teamPath||oldPortrait].concat(others).filter((x,i,arr)=>x&&x!==path&&arr.indexOf(x)===i);
 const fail="var a=(this.dataset.alts||'').split('|').filter(Boolean);if(a.length){this.dataset.alts=a.slice(1).join('|');this.src=a[0];}else{this.hidden=true;this.nextElementSibling.hidden=false}";
 return `<div class="ath-portrait"><img src="${athEsc(path)}" data-alts="${athEsc(alts.join('|'))}" alt="Portrait of ${athEsc(name)}" loading="lazy" onerror="${fail}"><span hidden class="ath-portrait-placeholder">📷 Portrait coming soon</span></div>`;
}
function athThumb(sport,name){const ini=String(name).split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();return `<img class="ath-thumb" src="${athEsc(athPortraitPath(sport,name))}" alt="${athEsc(name)}" data-initials="${athEsc(ini)}" loading="lazy" onerror="this.remove()">`;}
function athFlag(code) { return code ? `<img src="flags/${athEsc(code)}.png" alt="" loading="lazy" onerror="this.style.display='none'">` : ''; }

/* A clickable name chip. Looks like the other chips; opens the card instead of the country page. */
function athLink(sport, name, code, extra, noc) {
  if (!name) return '';
  return `<button type="button" class="ally-chip ath-link" data-ath="${sport}" data-ath-name="${athEsc(name)}"${noc ? ` data-ath-noc="${athEsc(noc)}"` : ''} title="Open ${athEsc(name)}'s card">${athFlag(code)}<span>${athEsc(name)}${extra ? `<em>${athEsc(extra)}</em>` : ''}</span></button>`;
}

function athLoadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s);
  });
}
function athLoadF1() {
  const poles = typeof F1_POLES !== 'undefined' ? Promise.resolve() : athLoadScript('f1-poles.js').catch(() => {});
  return Promise.all([F1_DRIVERS ? Promise.resolve() : athLoadScript('f1-drivers.js'), poles]);
}
function athLoadF1Teams() { return typeof F1_TEAM_HISTORY !== 'undefined' ? Promise.resolve().then(()=>window.F1_DRIVER_YEARS||athLoadScript('f1-driver-years.js')) : athLoadScript('f1-team-history.js').then(()=>athLoadScript('f1-driver-years.js')); }
function athLoadAllOlympics() {
  if (typeof OLY_EDITIONS === 'undefined' || typeof loadOlyEdition !== 'function') return Promise.resolve();
  return Promise.all(OLY_EDITIONS.filter(e => e.file).map(e => new Promise(ok => loadOlyEdition(e.id, ok, ok))));
}

function athDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
function athAge(dob, until) {
  const a = new Date(dob + 'T00:00:00Z'), b = until ? new Date(until + 'T00:00:00Z') : new Date();
  let y = b.getUTCFullYear() - a.getUTCFullYear();
  if (b.getUTCMonth() < a.getUTCMonth() || (b.getUTCMonth() === a.getUTCMonth() && b.getUTCDate() < a.getUTCDate())) y--;
  return y;
}
function athYears(list) {   // [2008, 2014, 2015] -> "2008, 2014–2015"
  const out = []; let s = null, p = null;
  list.slice().sort((a, b) => a - b).forEach(y => { if (s === null) { s = p = y; } else if (y === p + 1) { p = y; } else { out.push(s === p ? `${s}` : `${s}–${p}`); s = p = y; } });
  if (s !== null) out.push(s === p ? `${s}` : `${s}–${p}`);
  return out.join(', ');
}
function athStat(label, value) { return value === '' || value == null ? '' : `<div class="ath-stat"><strong>${athEsc(value)}</strong><span>${athEsc(label)}</span></div>`; }

/* ---------- Formula 1 ---------- */
/* Car numbers through the years (F1DB race entries), with the reason for each number where it is known (f1-number-reasons.js). */
function athF1Numbers(name, d) {
  if (!d.nums || !d.nums.length) return '';
  const R = (typeof F1_NUMBER_REASONS !== 'undefined' && (F1_NUMBER_REASONS[name] || (name === 'Carlos Sainz' ? F1_NUMBER_REASONS['Carlos Sainz Jr.'] : null))) || null;
  const why = n => { if (!R) return ''; const hit = (R.numbers || []).find(x => String(x.num) === String(n).split(' / ')[0]); return hit ? hit.why : ''; };
  const general = y => y < 1974 ? 'Numbers were handed out race by race by each organiser.' : y < 1996 ? 'Teams kept fixed numbers, swapped only when a champion took #1.' : y < 2014 ? 'Numbers followed the previous year\'s constructors\' order, with #1 for the champion.' : '';
  const rows = d.nums.slice().reverse().map(h => {
    const yrs = h[0] === h[1] ? h[0] : `${h[0]}–${h[1]}`;
    return `<tr><td>${yrs}</td><td><strong>#${athEsc(h[2])}</strong></td><td>${athEsc(h[3])}</td><td>${athEsc(why(h[2]) || general(h[0]))}</td></tr>`;
  }).join('');
  // Compact list in race order, e.g. #2 (2007, 2010) · #22 (2008) · #1 (2009) … · #44 (2014–2026)
  const order = [], byNum = {};
  d.nums.forEach(h => { if (!byNum[h[2]]) { byNum[h[2]] = []; order.push(h[2]); } byNum[h[2]].push(h[0] === h[1] ? String(h[0]) : `${h[0]}–${h[1]}`); });
  const chips = order.map(n => `<span class="ally-chip plain"><span><strong>#${athEsc(n)}</strong><em>${athEsc(byNum[n].join(', '))}</em></span></span>`).join('');
  const cur = d.nums[d.nums.length - 1], nowRacing = cur[1] === F1_DRIVERS.through[0];
  const curWhy = why(cur[2]);
  return `<h4 class="ath-h">Car numbers</h4>
    <div class="ally-chips">${chips}</div>
    ${nowRacing && curWhy ? `<p class="ath-num-why"><strong>Why #${athEsc(cur[2])} now:</strong> ${athEsc(curWhy)}</p>` : ''}
    ${R && R.summary ? `<p class="sport-note">${athEsc(R.summary)}</p>` : ''}
    <div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Seasons</th><th>Number</th><th>Team</th><th>Why this number</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="ath-src">Since 2014 drivers pick a permanent number from 2 to 99 for their whole career; the reigning world champion may switch to #1, but does not have to (Hamilton kept #44 after his titles).</p>`;
}

function athF1Section(name) {
  const d = F1_DRIVERS && F1_DRIVERS.drivers[name];   // 'Carlos Sainz' alone is the rally champion father; the F1 driver is 'Carlos Sainz Jr.'
  if (!d) return null;
  const through = F1_DRIVERS.through;
  const alive = !d.dod;
  const age = d.dob ? athAge(d.dob, d.dod) : null;
  const wins = d.pods.filter(p => p[2] === 1);
  // Pole positions (f1-poles.js): [year, Grand Prix, circuit id, team]; each links to that circuit's card
  const poles = (typeof F1_POLES !== 'undefined' && F1_POLES[name]) || [];
  const circuitLink = (y, gp, cid) => cid ? `<a class="f1-race-link" href="sports.html?circuit=${encodeURIComponent(cid)}#f1" title="Open the circuit · ${y}">${athEsc(gp)}</a>` : athEsc(gp);
  const poleTable = list => list.length ? `<div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Season</th><th>Grand Prix</th><th>Start</th><th>Team</th></tr></thead><tbody>${
    list.slice().reverse().map(p => `<tr><td>${p[0]}</td><td>${circuitLink(p[0], p[1], p[2])}</td><td>⏱️ Pole</td><td>${athEsc(p[3])}</td></tr>`).join('')}</tbody></table></div>` : '<p class="sport-dim">None.</p>';
  const podTable = list => list.length ? `<div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Season</th><th>Grand Prix</th><th>Finish</th><th>Team</th></tr></thead><tbody>${
    list.slice().reverse().map(p => `<tr><td>${p[0]}</td><td>${window.F1_RESULT_LINKS?window.F1_RESULT_LINKS.eventLink(p[0],p[1]):athEsc(p[1])}</td><td>${['', '🥇 1st', '🥈 2nd', '🥉 3rd'][p[2]]}</td><td>${athEsc(p[3])}</td></tr>`).join('')}</tbody></table></div>` : '<p class="sport-dim">None.</p>';
  const facts = [
    ['Born', d.dob ? `${athDate(d.dob)}${d.born ? `<br><span>${athEsc(d.born)}</span>` : ''}` : athEsc(d.born || '')],
    d.dod ? ['Died', `${athDate(d.dod)}<br><span>aged ${age}</span>`] : ['Age', age !== null ? `${age}` : ''],
    [d.nums && d.nums[d.nums.length - 1][1] !== F1_DRIVERS.through[0] ? 'Last car number' : 'Car number', d.num ? `#${athEsc(d.num)}${d.perm && d.perm !== d.num && d.nums && d.nums[d.nums.length - 1][1] === F1_DRIVERS.through[0] ? `<br><span>own number #${athEsc(d.perm)}</span>` : ''}` : ''],
    ['First race', athEsc(d.first || '')],
    ['Latest race', athEsc(d.last || '')],
    ['World champion', d.titles.length ? athYears(d.titles) : 'No titles'],
    !d.wins && d.best ? ['Best finish', `${d.best}${['th', 'st', 'nd', 'rd'][d.best] || 'th'}`] : null
  ].filter(f => f && f[1]);
  return {
    sport: 'f1',
    head: { tile: d.num ? `#${athEsc(d.num)}` : '🏁', tileLabel: d.num ? (d.nums && d.nums[d.nums.length - 1][1] === F1_DRIVERS.through[0] ? 'Driver number' : 'Last car number') : '', name, sub: d.full !== name ? d.full : '', code: d.nat, nation: d.natName, more: d.id ? `<a class="ath-more" href="f1.html#db/d/${athEsc(d.id)}">Season by season, circuits and teammates in the F1 Databank →</a>` : '' },
    facts,
    count: d.titles.length ? [d.titles.length, d.titles.length === 1 ? 'World title' : 'World titles'] : [d.wins, d.wins === 1 ? 'Race win' : 'Race wins'],
    html: `
      <div class="ath-stats">
        ${athStat('World titles', d.titles.length || '0')}${athStat('Race starts', d.starts)}${athStat('Wins', d.wins)}${athStat('Podiums', d.podiums)}
        ${athStat('Pole positions', d.poles)}${athStat('Fastest laps', d.fl)}${athStat('All-time points', d.pts)}${d.sprintWins ? athStat('Sprint wins', d.sprintWins) : ''}
      </div>
      <h4 class="ath-h">Teams (${d.teams.length})</h4>
      <div class="ally-chips">${d.teams.map(t => `<button type="button" class="ally-chip ath-team-chip" data-ath-team="${athEsc(t[0])}" data-from="${t[1]}" data-to="${t[2]}" data-driver="${athEsc(name)}" title="Open the ${athEsc(t[0])} team profile"><span>${athEsc(t[0])}<em>${t[1] === t[2] ? t[1] : `${t[1]}–${t[2]}`}</em></span></button>`).join('')}</div>
      ${athF1Numbers(name, d)}
      ${d.podiums || poles.length ? `<h4 class="ath-h">Results</h4>
      <div class="ath-tabs" role="tablist">
        <button type="button" class="week-tab${wins.length ? ' active' : ''}" data-ath-tab="w"${wins.length ? '' : ' disabled'}>Wins (${wins.length})</button>
        <button type="button" class="week-tab${!wins.length && d.pods.length ? ' active' : ''}" data-ath-tab="p"${d.pods.length ? '' : ' disabled'}>All podiums (${d.pods.length})</button>
        <button type="button" class="week-tab${!d.pods.length ? ' active' : ''}" data-ath-tab="q"${poles.length ? '' : ' disabled'}>Pole positions (${poles.length})</button>
      </div>
      <div data-ath-pane="w"${wins.length ? '' : ' hidden'}>${podTable(wins)}</div>
      <div data-ath-pane="p"${!wins.length && d.pods.length ? '' : ' hidden'}>${podTable(d.pods)}</div>
      <div data-ath-pane="q"${!d.pods.length ? '' : ' hidden'}>${poleTable(poles)}</div>` : ''}
      ${window.F1_RESULT_LINKS?window.F1_RESULT_LINKS.driverCircuits(name,d):''}
      <p class="ath-src">Source: F1DB (CC BY 4.0), through ${through[0]} round ${through[1]} (${athEsc(through[2])}), as it stood at 11:59 PM ET that Sunday.</p>`
  };
}

/* Reserve-only F1 profiles: show existing site roster facts, not invented Grand Prix statistics. */
function athF1ReserveSection(name) {
  if (typeof F1_TEAMS === 'undefined') return null;
  const teams=F1_TEAMS.filter(t=>(t.reserve||[]).includes(name));
  if(!teams.length)return null;
  const links=teams.map(t=>`<li><a href="sports.html?team=${encodeURIComponent(t.id)}#f1">${athEsc(t.name)} team dossier</a></li>`).join('');
  return {sport:'f1',head:{tile:'🏁',name,sub:'Reserve driver · 2026 team roster'},
    facts:[['Role','Reserve driver (2026 site roster)'],['Team',athEsc(teams.map(t=>t.name).join(' / '))],['Results','Not yet recorded in the personal race-history dataset']],
    count:null,html:`<h4 class="ath-h">2026 team association</h4><ul>${links}</ul><p class="sport-note">This personal entry comes from the Lab’s 2026 team roster. A full biography, Grand Prix record and independent reserve-role source check remain pending; zero wins or starts must not be inferred from absent data.</p>`};
}

/* Verified 2026 Tour general-classification finishers. Historical wins remain in TDF_WINNERS. */
const TDF_2026_TOP10 = [
  {rank:1,name:'Tadej Pogačar',country:'si',team:'UAE Team Emirates XRG',gap:'73h 56m 26s (winning time)'},
  {rank:2,name:'Remco Evenepoel',country:'be',team:'Red Bull–BORA–hansgrohe',gap:'+6m 26s'},
  {rank:3,name:'Isaac del Toro',country:'mx',team:'UAE Team Emirates XRG',gap:'+9m 42s'},
  {rank:4,name:'Paul Seixas',country:'fr',team:'Decathlon CMA CGM Team',gap:'+11m 56s'},
  {rank:5,name:'Lenny Martinez',country:'fr',team:'Bahrain Victorious',gap:'+13m 02s'},
  {rank:6,name:'Mattias Skjelmose',country:'dk',team:'Lidl–Trek',gap:'+14m 59s'},
  {rank:7,name:'Juan Ayuso',country:'es',team:'Lidl–Trek',gap:'+17m 48s'},
  {rank:8,name:'Richard Carapaz',country:'ec',team:'EF Education–EasyPost',gap:'+20m 00s'},
  {rank:9,name:'Tom Pidcock',country:'gb',team:'Pinarello–Q36.5 Pro Cycling Team',gap:'+29m 28s'},
  {rank:10,name:'Jordan Jegat',country:'fr',team:'TotalEnergies',gap:'+33m 21s'}
];
const TDF_2026_SOURCE = 'https://www.letour.fr/en/rankings';
/* ---------- Sports recorded on the site itself ---------- */
function athPlayerSection(name) {
  if (typeof PLAYER_BIOS === 'undefined') return null;
  for (const lg of ['nba', 'mlb', 'nfl', 'pl']) {
    const b = PLAYER_BIOS[lg] && PLAYER_BIOS[lg][name];
    if (!b) continue;
    const verified = window.LLL_VERIFIED_ROSTERS?.player(lg,name) || null;
    const born = verified?.born || b.born || null;
    const age = born && born.length > 4 ? athAge(born) : null;
    const teamToday = verified?.team || b.team || '';
    const roleToday = verified?.role || b.pos || '';
    const jerseyToday = verified?.number && verified.number !== '—' ? verified.number : (b.number || null);
    const facts = [
      ['Born', born ? `${athDate(born)}${b.birthplace ? `<br><span>${athEsc(b.birthplace)}</span>` : ''}` : athEsc(b.birthplace || '')],
      ['Age', age !== null ? String(age) : ''],
      ['Nationality', athEsc(b.nationality || '')],
      ['Position', athEsc(roleToday)],
      ['Team', athEsc(teamToday) + (verified ? `<br><span>Official roster snapshot: ${athEsc(verified.asOf)} · ${athEsc(verified.group)}</span>` : (b.joined ? `<br><span>Archive: since ${athEsc(b.joined)}</span>` : ''))],
      ...(verified && b.team && verified.team !== b.team ? [['Team in older biography',athEsc(b.team)+' (historical snapshot; not verified as current)']] : []),
      ['Shirt number', jerseyToday ? '#' + athEsc(jerseyToday) : ''],
      ['Height', athEsc(b.height || '')],
      [lg === 'pl' ? 'Youth club' : 'College', athEsc(b.college || '')]
    ].filter(f => f[1]);
    const hon = b.honours || [];
    return {
      sport: lg, career: b.career || '', honours: hon,
      head: { tile: jerseyToday ? '#' + athEsc(jerseyToday) : ATH_SPORTS[lg].icon, tileLabel: jerseyToday ? 'Shirt number' : '', name, sub: [roleToday, teamToday].filter(Boolean).join(' · '), nation: b.nationality || '' },
      facts,
      count: hon.length ? [hon.length, hon.length === 1 ? 'Major honour' : 'Major honours'] : null,
      html: `${(b.previous && b.previous.length) ? `<h4 class="ath-h">Teams documented in earlier biography</h4><div class="ally-chips">${b.previous.concat([b.team + ' (archive)']).map(t => `<span class="ally-chip plain"><span>${athEsc(t)}</span></span>`).join('')}${verified && verified.team !== b.team ? `<span class="ally-chip plain"><span>${athEsc(verified.team)} (verified ${athEsc(verified.asOf)} roster)</span></span>` : ''}</div>` : ''}
        ${hon.length ? `<h4 class="ath-h">Honours</h4><ul class="ath-honours">${hon.map(h => `<li>🏆 ${athEsc(h)}</li>`).join('')}</ul>` : ''}
        <p class="ath-src">The earlier biography was checked October 2026.${verified ? ` Current membership, role, number and available birth date were checked against the <a href="${athEsc(verified.source)}" target="_blank" rel="noopener noreferrer">official ${athEsc(verified.team)} roster</a> on ${athEsc(verified.asOf)}.` : ''} Earlier teams and honours retain their archive scope.</p>`
    };
  }
  // Dated official roster evidence supports a basic clickable dossier for players
  // without an earlier individually researched biography; never invent career stats.
  if (window.LLL_VERIFIED_ROSTERS) for (const lg of ['nba','mlb','nfl']) {
    const p=window.LLL_VERIFIED_ROSTERS.player(lg,name);
    if(!p)continue;
    return { sport:lg,career:`${name} appears in the ${p.team} ${p.asOf} official roster snapshot. This is not a complete career biography.`,
      head:{tile:p.number&&p.number!=='—'?'#'+athEsc(p.number):ATH_SPORTS[lg].icon,
            tileLabel:p.number&&p.number!=='—'?'Roster number':'Roster entry',name,sub:p.role+' · '+p.team},
      facts:[['Born',p.born?athDate(p.born):'Not yet indexed'],...(p.born?[['Age',String(athAge(p.born))]]:[]),['Team',athEsc(p.team)],['Position / role',athEsc(p.role)],['Roster status',athEsc(p.group)],
             ['Number',p.number!=='—'?'#'+athEsc(p.number):'Not listed'],['Snapshot date',athEsc(p.asOf)]],
      html:`<p class="ath-src">Official team roster, checked ${athEsc(p.asOf)}: <a href="${athEsc(p.source)}" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a>. Full career stats and personal awards remain to be independently documented; this profile is not an inferred biography.</p>`};
  }
  // La Liga (own league room): shown only when the card is opened from the La Liga tab, so no Premier League or other-sport data mixes in
  if (window.LLL_EURO && window.LLL_EURO.data[window.LLL_ATH_SPORT]) { const lg = window.LLL_ATH_SPORT, LB = window.LLL_EURO.data[lg].label, h = window.LLL_EURO.find(lg, name);
    if (h && h.role === 'manager') return { sport: lg, career: `${name} is listed as ${h.club}'s manager for the ${h.season} ${LB} season. A fuller profile, with career and honours, is still to come.`,
      head: { tile: '🧭', tileLabel: 'Manager', name, sub: 'Manager · ' + h.club }, facts: [['Role', 'Manager'], ['Club', athEsc(h.club)], ['Season', athEsc(h.season)]],
      html: `<p class="ath-src">${h.note ? athEsc(h.note) + '. ' : ''}Source: <a href="${athEsc(h.source)}" target="_blank" rel="noopener noreferrer">${athEsc(h.msrcName||'Source')}, checked ${athEsc(h.asOf)} ↗</a>. Manager lists are dated snapshots.</p>` };
    if (h) return { sport: lg, career: `${name} is in ${h.club}'s ${h.season} ${LB} squad. The squad list the Lab holds gives club and position only, so birth date, career and honours are not shown here.`,
      head: { tile: '⚽', name, sub: h.club + ' · ' + h.pos }, facts: [['Club', athEsc(h.club)], ['Position', athEsc(h.pos)], ['Squad number', 'Not in the squad list'], ['Born', 'Not in the squad list'], ['Season', athEsc(h.season)]],
      html: `<p class="ath-src">Squad list: <a href="${athEsc(h.source)}" target="_blank" rel="noopener noreferrer">${athEsc(h.ssrcName||'Source')}, ${athEsc(h.asOf)} ↗</a>. This is a squad entry, not a full biography.</p>` }; }
  // Premier League manager: a card from the league's manager line-up, kept separate from player cards
  if (typeof PL_MANAGERS !== 'undefined' && PL_MANAGERS[name]) { const m = PL_MANAGERS[name];
    return { sport: 'pl', career: `${name} is listed as ${m.club}'s manager for the 2026–27 Premier League season. A fuller profile, with career and honours, is still to come.`,
      head: { tile: '🧭', tileLabel: 'Manager', name, sub: 'Manager · ' + m.club }, facts: [['Role', 'Manager'], ['Club', athEsc(m.club)], ['Season', '2026–27']],
      html: `<p class="ath-src">${athEsc(m.note)}. Squad and manager lists are dated snapshots.</p>` }; }
  // A Premier League squad player we have no full profile for yet: still a card, with the club and photo space
  const club = athPlClub(name);
  if (club) return { sport: 'pl', career: `${name} is in ${club.name}'s squad for the 2026–27 Premier League season. A fuller profile, with birth date, career and honours, is still to come.`,
    head: { tile: '⚽', name, sub: club.name + ' · 2026–27 squad' }, facts: [['Club', athEsc(club.name)], ['Season', '2026–27'], ...((typeof PL_SQUAD_NUMBERS!=='undefined'&&PL_SQUAD_NUMBERS[club.id]&&PL_SQUAD_NUMBERS[club.id][name])?[['Squad number','#'+athEsc(PL_SQUAD_NUMBERS[club.id][name])]]:[])],
    html: `<p class="sport-dim">A full profile for ${athEsc(name)} is still to come. The portrait appears here and on the club card once the photo has been added.</p>` };
  return null;
}
/* Motorcycle racing numbers: official/first-hand explanations where documented. */
function athMotoNumberDetails(name) {
  const all = typeof MOTOGP_NUMBER_REASONS !== 'undefined' ? MOTOGP_NUMBER_REASONS : {};
  const entry = all[name];
  if (!entry) return `<details class="ath-moto-numbers"><summary>Motorcycle race numbers &amp; their origins</summary><p class="ath-src">A trustworthy season-by-season number history and explanation has not yet been indexed for ${athEsc(name)}. Historically assigned numbers are not presented as personal choices.</p></details>`;
  const items=(entry.numbers||[]).map(n=>`<tr><td><strong>#${athEsc(n.number)}</strong></td><td>${athEsc(n.period)}</td><td>${athEsc(n.context)}</td><td>${athEsc(n.reason)} <a href="${athEsc(n.source)}" target="_blank" rel="noopener noreferrer">Read the Full Primary Archive →</a></td></tr>`).join('');
  return `<details class="ath-moto-numbers" open><summary>Motorcycle race numbers &amp; their origins</summary><p>${athEsc(entry.summary||'')}</p><div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Number</th><th>When worn</th><th>How assigned</th><th>Meaning / evidence</th></tr></thead><tbody>${items}</tbody></table></div><p class="ath-src">The periods shown are researched number histories, not a complete entry-by-entry list of every historical motorcycle race. The champion’s #1 is optional, and an empty reason is never replaced with speculation.</p></details>`;
}
/* Championship awards (Finals MVP, Super Bowl MVP, Golden Boot...) and head coaches, from the site's own tables.
   Only offered for the room the card was opened from, so a name never picks up another sport's record. */
const ATH_AWARD_COMPS = { nba: ['nba'], mlb: ['mlb'], nfl: ['nfl'], worldcup: ['wc-men', 'wc-women'], cricket: ['t20', 'ipl'], nhl: ['nhl'], wbc: ['wbc'] };
const ATH_COMP_LABEL = { 'wc-men': "Men's World Cup", 'wc-women': "Women's World Cup", nba: 'NBA Finals', mlb: 'MLB postseason', nfl: 'Super Bowl', t20: 'T20 World Cup', ipl: 'IPL', nhl: 'Stanley Cup playoffs', wbc: 'World Baseball Classic' };
function athAwardSection(sport, name) {
  const comps = ATH_AWARD_COMPS[sport]; if (!comps || typeof BRACKET_AWARDS === 'undefined') return null;
  const rows = [], seen = new Set();
  comps.forEach(c => { const A = BRACKET_AWARDS[c]; if (!A) return;
    Object.keys(A.years || {}).sort().forEach(y => Object.keys(A.years[y]).forEach(id => { if (id === 'fair') return; const w = A.years[y][id], list = Array.isArray(w[0]) ? w : [w];
      list.forEach(x => { if (x[0] !== name) return; const lab = (A.list.find(l => l.id === id) || {}).label || id.toUpperCase(); const k = c + y + lab; seen.add(c + y + (id === 'fmvp' ? 'fmvp' : lab));
        rows.push([y, ATH_COMP_LABEL[c] || c, lab, x[1] || '', x[2] || '']); }); })); });
  if (sport === 'nba' && typeof NBA_CHAMPIONS !== 'undefined') NBA_CHAMPIONS.filter(r => r.mvp === name && !rows.some(x => String(x[0]) === String(r.year) && /Finals MVP/i.test(x[2]))).forEach(r => rows.push([String(r.year), 'NBA Finals', 'Finals MVP', r.champion, '']));
  if (!rows.length) return null;
  rows.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  return { sport, career: `${name} appears in the site's ${(ATH_SPORTS[sport] || {}).label || sport} award records; the Lab holds no separate career file for this athlete.`,
    head: { tile: (ATH_SPORTS[sport] || {}).icon || '🏅', name, sub: `${rows.length} award ${rows.length === 1 ? 'entry' : 'entries'} on record` },
    facts: [['Awards on record', String(rows.length)], ['First', athEsc(rows[0][0] + ' · ' + rows[0][2])], ['Latest', athEsc(rows[rows.length - 1][0] + ' · ' + rows[rows.length - 1][2])]],
    html: `<div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Year</th><th>Event</th><th>Award</th><th>Team / country</th><th>Note</th></tr></thead><tbody>${rows.map(r => '<tr>' + r.map(c => `<td>${athEsc(c)}</td>`).join('') + '</tr>').join('')}</tbody></table></div><p class="ath-src">From the site's championship tables. The championship tables list results only, so birth date, career statistics and other honours are not shown.</p>` };
}
function athPLScorerSection(name) {
  if (typeof PL_SEASONS === 'undefined') return null;
  const rows = PL_SEASONS.filter(r => String(r.topScorer || '').split(', ').includes(name)); if (!rows.length) return null;
  return { sport: 'pl', career: `${name} is a Premier League top scorer in ${rows.length} season${rows.length === 1 ? '' : 's'} in the Lab's Premier League table; the Lab holds no separate player file.`,
    head: { tile: '👟', name, sub: 'Premier League top scorer' }, facts: [['Top-scorer seasons', String(rows.length)], ['First', athEsc(rows[0].season)], ['Latest', athEsc(rows[rows.length - 1].season)]],
    html: `<div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Season</th><th>Champion</th></tr></thead><tbody>${rows.map(r => `<tr><td>${athEsc(r.season)}</td><td>${athEsc(r.champion)}</td></tr>`).join('')}</tbody></table></div><p class="ath-src">Top scorers as listed in the site's Premier League seasons table (shared awards are listed for each player). That table lists names only, so goal counts, birth dates and career details are not shown.</p>` };
}
function athCoachSection(sport, name) {
  const CL = typeof CHAMPION_LINEUPS !== 'undefined' && CHAMPION_LINEUPS[sport];
  if (CL && CL.coach === name && !(window.LLL_VERIFIED_ROSTERS?.data?.[sport] && Object.values(window.LLL_VERIFIED_ROSTERS.data[sport]).some(t => t.coach === name)))
    return { sport, career: `${name} is listed as head coach of the ${CL.team} (${CL.season}); the roster snapshot lists names and roles only.`,
      head: { tile: '🧭', tileLabel: 'Head coach', name, sub: 'Head coach · ' + CL.team }, facts: [['Role', 'Head coach'], ['Team', athEsc(CL.team)], ['Season', athEsc(CL.season)]],
      html: '<p class="ath-src">From the site\'s reigning-champion line-up record. Coach lists are dated snapshots.</p>' };
  const V = window.LLL_VERIFIED_ROSTERS && window.LLL_VERIFIED_ROSTERS.data && window.LLL_VERIFIED_ROSTERS.data[sport]; if (!V) return null;
  const teams = Object.keys(V).filter(t => V[t].coach === name); if (!teams.length) return null;
  const s = V[teams[0]];
  return { sport, career: `${name} is listed as head coach of the ${teams.join(' and ')} in the ${s.asOf} roster snapshot, which lists names and roles only.`,
    head: { tile: '🧭', tileLabel: 'Head coach', name, sub: 'Head coach · ' + teams[0] }, facts: [['Role', 'Head coach'], ['Team', athEsc(teams.join(', '))], ['Season', athEsc(s.season || '')], ['Snapshot date', athEsc(s.asOf || '')]],
    html: `<p class="ath-src">Team roster page: <a href="${athEsc(s.source)}" target="_blank" rel="noopener noreferrer">view source ↗</a>. Coach lists are dated snapshots.</p>` };
}
/* MotoGP team-season history (2002-2025 entry lists with results + 2026 grid). Returns html or ''. */
/* Career totals counted from the same 2002-2025 season entries the grid table shows. */
function athMotoTotals(name) {
  const S = window.LLL_MOTOGP_SEASONS; if (!S) return null;
  const t = { seasons: 0, wins: 0, pod: 0, pts: 0, starts: 0, first: '', last: '', best: 0, bestYears: [] };
  Object.keys(S.years).sort().forEach(y => { const es = S.years[y].entries.filter(e => e.rider === name && e.res); if (!es.length) return;
    t.seasons++; if (!t.first) t.first = y; t.last = y; const r = es[0].res;
    t.wins += +r.wins || 0; t.pod += +r.pod || 0; t.pts += +r.pts || 0; t.starts += +r.starts || 0;
    if (r.pos && (!t.best || r.pos < t.best)) { t.best = r.pos; t.bestYears = [y]; } else if (r.pos && r.pos === t.best) t.bestYears.push(y); });
  return t.seasons ? t : null;
}
function athMotoTotalsHtml(name) {
  const t = athMotoTotals(name); if (!t) return '';
  const span = t.first === t.last ? t.first : t.first + '–' + t.last;
  const W = (window.LLL_MOTOGP_WIKI_CAREERS || {})[name];
  const wiki = W ? `<p class="sport-dim">Whole Grand Prix career${W.scope === 'premier' ? ' in the premier class (500cc and MotoGP)' : ' across all classes'}, per the rider's Wikipedia infobox read 19 December 2026 (${athEsc(W.years)}): ${W.starts} starts, ${W.wins} wins, ${W.pod} podiums, ${W.pts} points. <a href="${athEsc(W.url)}" target="_blank" rel="noopener noreferrer">Source ↗</a></p>` : '';
  return wiki + `<div class="ath-stats">${athStat('Premier seasons', t.seasons)}${athStat('Wins', t.wins)}${athStat('Podiums', t.pod)}${athStat('Points', t.pts)}</div><p class="sport-dim">Premier-class totals ${span}, added up by the Lab from the season table below (${t.seasons} season${t.seasons === 1 ? '' : 's'}${t.best ? ', best championship finish P' + t.best + ' in ' + t.bestYears.join(', ') : ''}).</p>`;
}
function athMotoGrid(name) {
  const S = window.LLL_MOTOGP_SEASONS, rows = [];
  if (S) Object.keys(S.years).sort().forEach(y => S.years[y].entries.filter(e => e.rider === name).forEach(e => rows.push([y, e.team, e.make, '#' + e.no, e.rounds, e.res ? e.res.wins : '—', e.res ? e.res.pod : '—', e.res ? (e.res.pos ? 'P' + e.res.pos + ' · ' : '') + e.res.pts : '—'])));
  (window.LLL_MOTOGP_TEAMS_2026 || []).forEach(t => t.riders.filter(r => r.name === name).forEach(r => rows.push(['2026', t.name, t.manufacturer, '#' + r.number, 'Season in progress', '', '', ''])));
  if (!rows.length) return '';
  return `<h4 class="ath-h">Premier-class team seasons</h4><div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Season</th><th>Team</th><th>Bike</th><th>Number</th><th>Rounds</th><th>Wins</th><th>Podiums</th><th>Season pos · pts</th></tr></thead><tbody>${rows.map(r => '<tr>' + r.map(c => `<td>${athEsc(c)}</td>`).join('') + '</tr>').join('')}</tbody></table></div><p class="ath-src">Premier-class seasons 2002–2025 and the 2026 grid. Wins, podiums, championship position and points are counted by the Lab from the Riders’ standings tables of the Wikipedia season articles, read 15 December 2026; points are season totals, not split by team. The table starts with the 2002 MotoGP season; 500cc results from earlier years are outside it.</p>`;
}
function athSiteSections(name, noc) {
  const out = [];
  if (typeof window.LLL_TENNIS !== 'undefined' && window.LLL_TENNIS.players) {
    const tp = window.LLL_TENNIS.players.find(p => p[0] === name);
    if (tp) {
      const tot = tp[3] + tp[4] + tp[5] + tp[6];
      const cc = typeof COUNTRIES !== 'undefined' ? (COUNTRIES.find(c => c.name === tp[2]) || {}).code || '' : '';
      out.push({ sport: 'tennis', code: cc, count: [tot, tot === 1 ? 'Grand Slam singles title' : 'Grand Slam singles titles'],
        head: { tile: '🎾', tileLabel: tp[1] + "’s singles", name, nation: tp[2], code: cc, sub: 'Tennis · ' + tp[1] + "’s singles · " + tp[2],
          facts: [['Nationality', athEsc(tp[2])], ['Tour', athEsc(tp[1])]] },
        html: '<div class="ath-stats">' + athStat('Australian Open', tp[3]) + athStat('French Open', tp[4]) + athStat('Wimbledon', tp[5]) + athStat('US Open', tp[6]) + '</div><p class="sport-dim">Grand Slam singles titles through the ' + athEsc(window.LLL_TENNIS.asOf) + '. Ranking weeks, match records and birth details are outside the Grand Slam title table.</p>' });
    }
  }
  const player = athPlayerSection(name); if (player) out.push(player);
  { const cs = window.LLL_ATH_SPORT && athCoachSection(window.LLL_ATH_SPORT, name); if (cs && !out.some(x => x.sport === cs.sport)) out.push(cs);
    const ps = window.LLL_ATH_SPORT === 'pl' && !out.some(x => x.sport === 'pl') && athPLScorerSection(name); if (ps) out.push(ps);
    const as = window.LLL_ATH_SPORT && athAwardSection(window.LLL_ATH_SPORT, name); if (as) { const ex = out.find(x => x.sport === as.sport); if (ex) ex.html = (ex.html || '') + '<h4 class="ath-h">Championship awards</h4>' + as.html; else out.push(as); } }
  if (typeof MOTOGP_CHAMPIONS !== 'undefined') {
    const t = MOTOGP_CHAMPIONS.filter(r => r.rider === name);
    if (t.length) {
      const ex = window.ATH_DUAL && window.ATH_DUAL[name] && window.ATH_DUAL[name].moto;
      const premier = `<p><strong>Premier-class world champion (${t.length}):</strong> ${t.map(r => `${r.year} (${athEsc(r.bike)})`).join(', ')}</p>`;
      const classTable = ex ? `<div class="ath-stats">${athStat('World titles, all classes', ex.total)}${athStat('Premier-class titles', t.length)}${athStat('Other classes', ex.total - t.length)}</div>
        <div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Class</th><th>Titles</th><th>Seasons</th></tr></thead><tbody>${ex.classes.map(c => `<tr><td>${athEsc(c[0])}</td><td>${c[1].length}</td><td>${athYears(c[1])}</td></tr>`).join('')}</tbody></table></div>
        <p class="ath-src">The site's own list records the premier class (${t.length} titles, with the bike). The other classes are from published sources, checked October 2026: ${athEsc(window.ATH_DUAL[name].source)}</p>` : '';
      out.push({ sport: 'moto', code: t[0].country, count: [ex ? ex.total : t.length, (ex ? ex.total : t.length) === 1 ? 'World title' : 'World titles'], html: (ex ? premier + classTable : premier) + athMotoNumberDetails(name) });
    }
  }
  if (!out.some(x => x.sport === 'moto') && typeof MOTOGP_NUMBER_REASONS !== 'undefined' && MOTOGP_NUMBER_REASONS[name]) {
    out.push({sport:'moto', code:'', count:null, html:(athMotoTotalsHtml(name) || '<p>Racing-number research is available below. This rider has no premier-class season in the 2002–2025 entry lists the Lab holds.</p>')+athMotoNumberDetails(name)});
  }
  { const grid = athMotoGrid(name);
    if (grid) { const ex = out.find(x => x.sport === 'moto'); const tot = athMotoTotalsHtml(name); if (ex) ex.html += (ex.html.indexOf('Premier-class totals') < 0 ? tot : '') + grid; else out.push({ sport: 'moto', code: '', count: null, html: (tot || '<p>Premier-class rider on the 2026 grid below; no completed premier-class season yet in the Lab’s 2002–2025 entry lists.</p>') + grid }); } }
  if (typeof WRC_CHAMPIONS !== 'undefined') {
    const t = WRC_CHAMPIONS.filter(r => r.driver === name);
    if (t.length) out.push({ sport: 'wrc', code: t[0].country, count: [t.length, t.length === 1 ? 'World title' : 'World titles'], html: `<p><strong>World Rally champion (${t.length}):</strong> ${athYears(t.map(r => r.year))}</p>` });
  }
  if (typeof TDF_WINNERS !== 'undefined') {
    const t = TDF_WINNERS.filter(r => r.rider === name);
    if (t.length) out.push({ sport: 'tdf', code: t[0].country, count: [t.length, t.length === 1 ? 'Tour win' : 'Tour wins'], html: `<p><strong>Tour de France wins (${t.length}):</strong> ${athYears(t.map(r => r.year))}</p><div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Year</th><th>Result</th><th>Details</th></tr></thead><tbody>${t.map(r=>`<tr><td>${r.year}</td><td>Overall winner</td><td>${athEsc(r.note||'Official general classification winner')}</td></tr>`).join('')}</tbody></table></div>${
      t.filter(r => r.note).map(r => `<p class="sport-dim">${r.year}: ${athEsc(r.note)}</p>`).join('')}` });
  }
  const gc2026 = TDF_2026_TOP10.find(r => r.name === name);
  if (gc2026) {
    const existingTour = out.find(section => section.sport === 'tdf');
    const gcHtml = `<h4 class="ath-h">2026 Tour de France — final general classification</h4><div class="ath-stats">${athStat('Overall position', '#' + gc2026.rank)}${athStat('Final time / gap', gc2026.gap)}</div><p><strong>Team:</strong> ${athEsc(gc2026.team)}</p><p class="ath-src">Official final general classification: <a href="${TDF_2026_SOURCE}" target="_blank" rel="noopener noreferrer">Tour de France 2026 rankings</a>. This is a single-edition result, not an all-time career statistic.</p>`;
    if (existingTour) existingTour.html += gcHtml;
    else out.push({sport:'tdf',code:gc2026.country,count:[gc2026.rank,'2026 overall position'],html:gcHtml});
  }
  if (typeof CHESS_MATCHES !== 'undefined') {
    const played = CHESS_MATCHES.filter(r => !r.upcoming);
    const won = played.filter(r => r.champion === name), lost = played.filter(r => r.runnerUp === name);
    const next = CHESS_MATCHES.find(r => r.upcoming && (r.defender === name || r.challenger === name));
    const bio = typeof CHESS_PLAYERS !== 'undefined' ? CHESS_PLAYERS[name] : null;
    if (won.length || lost.length || next || bio) {
      const result = (r, w) => r.score === '—' ? (w ? 'Won (opponent forfeited)' : 'Forfeited') : (/^(\d+½?)–\1$/.test(r.score) ? (w ? 'Drawn, kept title' : 'Drawn') : (w ? 'Won' : 'Lost'));
      const row = (r, w) => `<tr><td>${athEsc(r.year)}${r.title ? `<br><span class="sport-dim">${athEsc(r.title)}</span>` : ''}</td><td><span class="ath-result ${w ? 'win' : 'loss'}">${result(r, w)}</span></td><td>${athEsc(w ? r.runnerUp : r.champion)}</td><td>${athEsc(r.score || 'knockout')}</td><td>${athEsc(r.place)}</td></tr>`;
      const all = won.map(r => [r, true]).concat(lost.map(r => [r, false])).sort((a, b) => String(a[0].year).localeCompare(String(b[0].year)));
      const age = bio && bio.born ? athAge(bio.born, bio.died || null) : null;
      const reignYears = won.map(r => parseInt(r.year, 10));
      const facts = bio ? [
        ['Born', bio.born ? `${athDate(bio.born)}${bio.bornIn ? `<br><span>${athEsc(bio.bornIn)}</span>` : ''}` : ''],
        bio.died ? ['Died', `${athDate(bio.died)}<br><span>${athEsc(bio.diedIn)}${age !== null ? `, aged ${age}` : ''}</span>`] : ['Age', age !== null ? `${age}` : ''],
        ['Played for', athEsc(bio.fed)],
        ['Title', athEsc(bio.title || 'Before FIDE titles began (1950)')],
        ['World champion', bio.num ? `${bio.num}${['th', 'st', 'nd', 'rd'][bio.num % 10 > 3 || [11, 12, 13].includes(bio.num) ? 0 : bio.num % 10]} official champion${reignYears.length ? `<br><span>title matches won: ${athYears(reignYears)}</span>` : ''}` : (won.length ? `FIDE champion<br><span>${athYears(reignYears)} (during the split)</span>` : 'Never held the title')],
        ['Peak FIDE rating', athEsc(bio.peak || (bio.died && bio.died < '1971' ? 'Before FIDE ratings (1971)' : ''))]
      ].filter(f => f[1]) : [];
      const sub = bio && bio.full && bio.full !== name ? bio.full : '';
      const html = `
        <div class="ath-stats">${athStat('Matches won or kept', won.length)}${athStat('Matches lost', lost.length)}${athStat('Championship matches', won.length + lost.length)}${bio && bio.peak ? athStat('Peak rating', bio.peak.split(' ')[0]) : ''}</div>
        ${next ? `<p class="ath-next"><strong>Next:</strong> ${next.defender === name ? `defends the title against ${athEsc(next.challenger)}` : `challenges ${athEsc(next.defender)} for the title`} in ${athEsc(next.place)}, ${athEsc(typeof SPORTS_META2 !== 'undefined' && SPORTS_META2.chessNext ? SPORTS_META2.chessNext.dates : next.year)}. <a href="https://worldchampionship.fide.com/about" target="_blank" rel="noopener noreferrer">Official match information</a>; result pending.</p>` : ''}
        ${all.length ? `<h4 class="ath-h">World Championship matches</h4>
        <div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Year</th><th>Result</th><th>Opponent</th><th>Score</th><th>Where</th></tr></thead><tbody>${all.map(a => row(a[0], a[1])).join('')}</tbody></table></div>` : ''}
        <p class="ath-src">Match results: Wikipedia's List of World Chess Championships. Personal details: the player's Wikipedia page (checked October 2026).</p>`;
      out.push({ sport: 'chess', code: (bio && bio.code) || (won[0] || {}).code,
        head: bio ? { tile: bio.num ? `#${bio.num}` : '♟️', tileLabel: bio.num ? 'World champion' : '', name, sub, code: bio.code, nation: bio.code ? '' : bio.fed.replace(/ \(.*$/, '').split(',')[0] } : null,
        facts, count: won.length ? [won.length, won.length === 1 ? 'Title match won' : 'Title matches won'] : lost.length ? [lost.length, lost.length === 1 ? 'Title match played' : 'Title matches played'] : next ? [String(next.year), 'First title match'] : null,
        html });
    }
  }
  if (typeof OLY_STORE !== 'undefined' && typeof OLY_EDITIONS !== 'undefined') {
    const ORDER = { G: 0, S: 1, B: 2 }, ICON = { G: '🥇', S: '🥈', B: '🥉' };
    const medals = [];
    OLY_EDITIONS.forEach(ed => {
      const data = OLY_STORE[ed.id]; if (!data) return;
      data.rows.forEach(r => { if (r[0] === name && (!noc || r[1] === noc)) medals.push({ ed, noc: r[1], ev: data.events[r[2]], m: r[3] }); });
    });
    if (medals.length) {
      const count = k => medals.filter(m => m.m === k).length;
      const nocs = Array.from(new Set(medals.map(m => m.noc)));
      const code = (typeof OLY_NOC !== 'undefined' && OLY_NOC[nocs[0]]) ? OLY_NOC[nocs[0]][1] : '';
      out.push({ sport: 'oly', code, count: [medals.length, medals.length === 1 ? 'Olympic medal' : 'Olympic medals'], html: `
        <div class="ath-stats">${athStat('Gold', count('G'))}${athStat('Silver', count('S'))}${athStat('Bronze', count('B'))}${athStat('Games', new Set(medals.map(m => m.ed.id)).size)}</div>
        <p class="sport-dim">Representing ${nocs.map(n => athEsc(typeof OLY_NOC !== 'undefined' && OLY_NOC[n] ? OLY_NOC[n][0] : n)).join(', ')}. Medals are matched by the athlete's name${noc ? ' and team' : ''} as the Olympic records spell it.</p>
        <div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Games</th><th>Medal</th><th>Sport</th><th>Event</th></tr></thead><tbody>${
          medals.sort((a, b) => a.ed.year - b.ed.year || ORDER[a.m] - ORDER[b.m]).map(m => `<tr><td>${athEsc(m.ed.id)}</td><td>${ICON[m.m]}</td><td>${athEsc(m.ev[0])}</td><td>${athEsc(m.ev[1])}</td></tr>`).join('')}</tbody></table></div>` });
    }
  }
  return out;
}

/* ---------- The card ---------- */
let athModal = null, athLastFocus = null;
function athEnsureModal() {
  if (athModal) return athModal;
  athModal = document.createElement('div');
  athModal.className = 'pt-modal ath-modal'; athModal.hidden = true;
  athModal.innerHTML = `<div class="pt-backdrop" data-ath-close></div>
    <div class="pt-card ath-card" role="dialog" aria-modal="true" aria-labelledby="ath-title" tabindex="-1">
      <button type="button" class="pt-close" data-ath-close aria-label="Close">×</button>
      <div class="ath-body"></div>
    </div>`;
  document.body.appendChild(athModal);
  athModal.addEventListener('click', e => {
    if (e.target.closest('[data-ath-close]')) { athClose(); return; }
    const tm = e.target.closest('[data-ath-team]');
    if (tm) {
      // the team a driver races for now links straight to that team's profile on the Sports page
      const cur = typeof F1_DRIVERS !== 'undefined' && F1_DRIVERS.through && +tm.dataset.to >= F1_DRIVERS.through[0];
      const T = cur && typeof F1_TEAMS !== 'undefined' ? F1_TEAMS.find(x => athTeamNorm(x.name) === athTeamNorm(tm.dataset.athTeam) || athTeamNorm(x.name).includes(athTeamNorm(tm.dataset.athTeam)) || athTeamNorm(tm.dataset.athTeam).includes(athTeamNorm(x.name))) : null;
      const tile = T ? document.querySelector('[data-f1-team="' + T.id + '"]') : null;
      if (tile) { athClose(); tile.click(); return; }
      const driverName=tm.dataset.driver||'';
      openF1Team(tm.dataset.athTeam, +tm.dataset.from, +tm.dataset.to, driverName).then(()=>{
        const body=athModal?.querySelector('.ath-body');
        if(driverName&&body&&!body.querySelector('[data-ath-back]')){
          const b=document.createElement('button');b.type='button';b.className='btn ath-back';b.dataset.athBack=driverName;b.textContent='← Back to '+driverName;
          body.prepend(b);
        }
      }).catch(()=>{}); return;
    }
    const back = e.target.closest('[data-ath-back]');
    if (back) { openAthlete('f1', back.dataset.athBack, ''); return; }
    const flt = e.target.closest('[data-ath-filter],[data-ath-jump]');
    if (flt) {
      const which = flt.dataset.athFilter || flt.dataset.athJump;
      const body = flt.closest('.ath-body');
      body.querySelectorAll('[data-ath-filter]').forEach(b => b.classList.toggle('active', b.dataset.athFilter === which));
      body.querySelectorAll('[data-ath-sport]').forEach(el => { el.hidden = which !== 'all' && el.dataset.athSport !== which; });
      if (flt.dataset.athJump) { const first = body.querySelector('.ath-sport-panel[data-ath-sport="' + which + '"]'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    const tab = e.target.closest('[data-ath-tab]');
    if (tab && !tab.disabled) {
      const box = tab.closest('.ath-section');
      box.querySelectorAll('[data-ath-tab]').forEach(b => b.classList.toggle('active', b === tab));
      box.querySelectorAll('[data-ath-pane]').forEach(p => { p.hidden = p.dataset.athPane !== tab.dataset.athTab; });
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && athModal && !athModal.hidden) athClose(); });
  return athModal;
}
function athClose() { athModal.hidden = true; document.body.classList.remove('pt-modal-open'); if (athLastFocus) athLastFocus.focus(); }

async function openAthlete(sport, name, noc) {
  window.LLL_ATH_SPORT = sport;
  // Two different people: Carlos Sainz (rally world champion, the father) and Carlos Sainz Jr. (the F1 driver, McLaren, Ferrari, Williams…).
  if (sport === 'f1' && name === 'Carlos Sainz') name = 'Carlos Sainz Jr.';
  const modal = athEnsureModal(), body = modal.querySelector('.ath-body'), card = modal.querySelector('.ath-card');
  athLastFocus = document.activeElement;
  card.style.setProperty('--cat', (ATH_SPORTS[sport] || ATH_SPORTS.f1).color);
  body.innerHTML = `<p class="sport-dim">Loading ${athEsc(name)}…</p>`;
  modal.hidden = false; document.body.classList.add('pt-modal-open'); card.focus();
  // Load what this card might need: F1 data for anyone who might be a driver, every Olympic Games for medallists.
  try { await athLoadF1(); } catch (e) { /* card still works without it */ }
  if (sport === 'tennis' && !window.LLL_TENNIS) { try { await athLoadScript('tennis-data.js'); } catch (e) {} }
  if (sport === 'oly') { body.innerHTML = `<p class="sport-dim">Looking through every Olympic Games for ${athEsc(name)}…</p>`; await athLoadAllOlympics(); }
  const sections = [];
  const f1 = athF1Section(name) || athF1ReserveSection(name); if (f1) sections.push(f1);
  athSiteSections(name, sport === 'oly' ? noc : null).forEach(s => sections.push(s));
  { const wcs = window.LLL_WC_PROFILE && window.LLL_WC_PROFILE.section(name); if (wcs) sections.push(wcs); }
  // Verified 2026 championship MVPs: additional sections do not overwrite the legacy personal record.
  const championshipProfile=window.LLL_SPORTS_RECENT_PROFILES?.find(sport,name);
  if(championshipProfile) sections.push(championshipProfile);
  // World Boxing Championship (WBC): own data file, loaded only when a boxer card is opened.
  if(sport==='boxing'&&!window.LLL_BOXING_PROFILES){try{await athLoadScript('boxing-data.js');await athLoadScript('wbc-history-data.js');await athLoadScript('wbc-history-profiles.js')}catch(e){}}
  const boxingProfile=window.LLL_BOXING_PROFILES?.find(sport,name);
  if(boxingProfile) sections.push(boxingProfile);
  // Clicked sport first.
  sections.sort((a, b) => (b.sport === sport) - (a.sport === sport));
  if (!sections.length) { body.innerHTML = `<h3 id="ath-title">${athEsc(name)}</h3><p class="sport-dim">No details recorded for this person yet.</p>`; return; }
  const lead = sections[0];
  const bio = sections.find(s => s.head);   // the section with personal details (F1 or chess) leads the card
  const head = (bio && bio.head) || { tile: (ATH_SPORTS[lead.sport] || {}).icon || '👤', name, code: lead.code };
  const code = head.code || (sections.find(s => s.code) || {}).code;
  const c = code && typeof countryByCode === 'function' ? countryByCode(code) : null;
  const nation = head.nation || (c ? c.name : '');
  let facts = (bio && bio.facts) || [];
  // Champions of other sports: personal details from athlete-bios.js
  if (!facts.length && typeof ATHLETE_BIOS !== 'undefined') {
    const b = sections.map(s => ATHLETE_BIOS[s.sport] && ATHLETE_BIOS[s.sport][name]).find(Boolean);
    if (b) {
      const day = d => d && d.length > 4 ? athDate(d) : (d || '');
      const age = b.born && b.born.length > 4 ? athAge(b.born, b.died) : null;
      facts = [
        ['Born', b.born ? `${day(b.born)}${b.birthplace ? `<br><span>${athEsc(b.birthplace)}</span>` : ''}` : athEsc(b.birthplace || '')],
        b.died ? ['Died', `${day(b.died)}${b.deathplace ? `<br><span>${athEsc(b.deathplace)}</span>` : ''}${age !== null ? `<br><span>aged ${age}</span>` : ''}`] : ['Age', age !== null ? String(age) : ''],
        ['Nationality', athEsc(b.nationality || '')],
        b.team ? ['Team', athEsc(Array.isArray(b.team) ? b.team.join(', ') : b.team)] : null
      ].filter(f => f && f[1]);
    }
  }
  let count = (bio && bio.count) || lead.count;
  const multi = sections.length > 1;
  // Someone with world titles in two sports: show the combined total, and the cards below split it by sport.
  const titleSections = sections.filter(x => x.count && /World titles?/i.test(x.count[1]));
  if (multi && titleSections.length) {
    const total = titleSections.reduce((n, x) => n + Number(x.count[0]), 0);
    count = [total, titleSections.length > 1 ? `World titles in ${titleSections.length} sports` : `World ${total === 1 ? 'title' : 'titles'} · ${(ATH_SPORTS[titleSections[0].sport] || {}).label || ''}`];
  }
  const sportTags = sections.map(s => ATH_SPORTS[s.sport]).filter(Boolean);
  card.style.setProperty('--cat', (ATH_SPORTS[(bio || lead).sport] || ATH_SPORTS.f1).color);
  // People in more than one sport: one card per sport, then a filter so each sport can be read on its own.
  const sportMeta = x => ATH_SPORTS[x.sport] || { label: x.sport, icon: '🏅', color: '#9aa4b2' };
  const overview = multi ? `<div class="ath-dual" aria-label="Sports ${athEsc(name)} competed in">
      <p class="ath-dual-kicker">⚡ ${sections.length} sports on one card</p>
      <div class="ath-dual-grid">${sections.map(x => `<button type="button" class="ath-dual-card" style="--c:${sportMeta(x).color}" data-ath-jump="${athEsc(x.sport)}" title="Show only ${athEsc(sportMeta(x).label)}">
        <span class="ath-dual-icon">${sportMeta(x).icon}</span><strong>${athEsc(sportMeta(x).label)}</strong>
        ${x.count ? `<span class="ath-dual-count"><b>${athEsc(x.count[0])}</b> ${athEsc(x.count[1])}</span>` : ''}</button>`).join('')}</div>
      <div class="ath-sport-filter" role="group" aria-label="Show results for">
        <button type="button" class="week-tab active" data-ath-filter="all">Both sports</button>
        ${sections.map(x => `<button type="button" class="week-tab" data-ath-filter="${athEsc(x.sport)}">${sportMeta(x).icon} ${athEsc(sportMeta(x).label)}</button>`).join('')}
      </div></div>` : '';
  body.innerHTML = `
    <div class="ath-head">
      ${athPortrait(sport,name,sections.map(x=>x.sport))}
      <div class="ath-tile"><span class="ath-tile-big">${head.tile}</span>${head.tileLabel ? `<small>${athEsc(head.tileLabel)}</small>` : ''}</div>
      <div class="ath-title">
        <h3 id="ath-title" class="ath-name">${athEsc(name)} ${sportTags.map(t => `<span class="ally-short ath-tag">${t.icon} ${athEsc(t.label)}</span>`).join('')}</h3>
        ${head.sub ? `<p class="ath-sub">${athEsc(head.sub)}</p>` : ''}
        ${nation ? `<p class="ath-nation">${athFlag(code)} ${c ? `<a href="countries.html#${athEsc(code)}">${athEsc(nation)}</a>` : athEsc(nation)}</p>` : ''}
        ${head.more ? `<p class="ath-more-wrap">${head.more}</p>` : ''}
      </div>
      ${count ? `<div class="ally-count ath-count"><strong>${athEsc(count[0])}</strong><span>${athEsc(count[1])}</span></div>` : ''}
    </div>
    <nav class="sport-profile-index" aria-label="Athlete profile sections"><a href="#ath-career">Career history</a><a href="#ath-facts">Personal details</a><a href="#ath-results">Results and honours</a></nav>
    ${overview}
    <div id="ath-career">${window.SPORTS_FIELD_NOTES.athleteNarrative(name,sections)}</div>
    <div id="ath-facts">${window.SPORTS_FIELD_NOTES.section('Personal details',facts.length ? `<dl class="ally-facts ath-facts">${facts.map(f => `<div><dt>${athEsc(f[0])}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>`
      : `<p class="ath-missing">Birth date and other personal details aren't in the site's ${athEsc((ATH_SPORTS[lead.sport] || {}).label || '')} data yet.</p>`,'03 / PERSONAL RECORD')}</div>
    <div id="ath-results">${sections.map(s => `<section class="ath-section${multi ? ' ath-sport-panel' : ''}" data-ath-sport="${athEsc(s.sport)}"${multi ? ` style="--c:${athEsc(sportMeta(s).color)}"` : ''}>${multi ? `<h4 class="ath-sport">${sportMeta(s).icon} ${athEsc(sportMeta(s).label)}</h4>` : ''}${s.html}</section>`).join('')}</div>`;
}

document.addEventListener('click', e => {
  const tm = e.target.closest('[data-ath-team]');
  if (tm && !tm.closest('.ath-modal')) { e.preventDefault(); openF1Team(tm.dataset.athTeam, +tm.dataset.from, +tm.dataset.to, ''); return; }
  const b = e.target.closest('[data-ath]');
  if (!b) return;
  e.preventDefault();
  openAthlete(b.dataset.ath, b.dataset.athName, b.dataset.athNoc || '');
});


/* ---------- Formula 1 team profile (from a driver card) ----------
   One profile per team identity: Renault 2002–2011 and Renault 2016–2020 are separate, as are Force India, Racing Point
   and Aston Martin. Shows the livery photo slot and FORMER drivers only (people still on the grid are left out),
   with where each went next, or that they left Formula 1. Hand-written reasons go in f1-leave-reasons.js. */
function athTeamNorm(t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function athFindTeam(name, from, to) {
  const H = F1_TEAM_HISTORY.teams, n = athTeamNorm(name), hits = [];
  Object.keys(H).forEach(k => {
    const line = H[k], ids = (line.former || []).concat([line.current]);
    ids.forEach((I, i) => {
      if (athTeamNorm(I.name) !== n) return;
      const end = I.to == null ? 9999 : I.to;
      if (from <= end && to >= I.from) hits.push({ line: k, I, ids, i });
    });
  });
  return hits[0] || null;
}
async function openF1Team(name, from, to, backTo) {
  const modal = athEnsureModal(), body = modal.querySelector('.ath-body'), card = modal.querySelector('.ath-card');
  card.style.setProperty('--cat', ATH_SPORTS.f1.color);
  body.innerHTML = `<p class="sport-dim">Loading ${athEsc(name)}…</p>`;
  try { await athLoadF1(); await athLoadF1Teams(); if (typeof F1_LEAVE_REASONS === 'undefined') await athLoadScript('f1-leave-reasons.js'); } catch (e) { /* page still shows what loaded */ }
  const hit = typeof F1_TEAM_HISTORY !== 'undefined' ? athFindTeam(name, from, to) : null;
  const backBtn = backTo ? `<button type="button" class="btn ath-back" data-ath-back="${athEsc(backTo)}">← Back to ${athEsc(backTo)}</button>` : '';
  if (!hit) { body.innerHTML = `${backBtn}<h3 id="ath-title">${athEsc(name)}</h3><p class="sport-dim">This team's full history isn't on the site yet. Team profiles cover the teams in today's family tree (for example Renault, Force India, Racing Point, Aston Martin, Toleman, Benetton).</p>`; return; }
  const { I, ids, i, line } = hit, through = F1_TEAM_HISTORY.through[0], D = F1_DRIVERS.drivers;
  const reasons = (typeof F1_LEAVE_REASONS !== 'undefined' && F1_LEAVE_REASONS) || {};
  const firstYr = Math.min(...[I.from || 9999].concat((I.seasons || []).map(r => r[0]), (I.drivers || []).map(r => r[1]))), fromY = firstYr === 9999 ? I.from : firstYr;
  const years = I.to == null ? `${fromY}–present` : fromY === I.to ? `${fromY}` : `${fromY}–${I.to}`;
  const nameN = athTeamNorm(I.name), hiY = I.to == null ? 9999 : I.to, PL = (typeof F1_POLES !== 'undefined' && F1_POLES) || {};
  const polesOf = (drv, a, b) => (PL[drv] || []).filter(p => athTeamNorm(p[3]) === nameN && p[0] >= a && p[0] <= b).length;
  const teamPoles = Object.keys(PL).reduce((t, k) => t + polesOf(k, fromY, hiY), 0);
  const allPts = Math.round((I.seasons || []).reduce((t, r) => t + (r[2] || 0), 0) * 10) / 10;
  const lineage = ids.map((x, k) => k === i ? `<strong>${athEsc(x.name)}</strong>` : athEsc(x.name)).join(' → ');
  const seasons = new Set((I.seasons || []).map(r => r[0])).size;
  const wins = I.drivers.reduce((n, r) => n + (r[4] || 0), 0), pods = I.drivers.reduce((n, r) => n + (r[5] || 0), 0);
  // former drivers only: for a team still racing, leave out anyone whose last season is the current one
  const past = I.drivers.filter(r => I.to != null || r[2] < through).sort((a, b) => a[1] - b[1] || a[2] - b[2]);
  const nextOf = r => {
    const d = D[r[0]]; if (!d) return '';
    const later = d.teams.filter(t => t[1] > r[2] || (t[1] === r[2] && athTeamNorm(t[0]) !== athTeamNorm(I.name)));
    const nxt = later.sort((a, b) => a[1] - b[1])[0];
    if (nxt) return `Moved to ${athEsc(nxt[0])} (${nxt[1]})`;
    return d.last && d.last <= through && String(d.last) !== String(through) ? `Left Formula 1 after ${athEsc(r[2])}` : (d.last == null ? '' : `Left Formula 1 after ${athEsc(r[2])}`);
  };
  const curRows = I.to == null ? I.drivers.filter(r => r[2] >= through) : [];
  const curBlock = curRows.length ? `<h4 class="ath-h">Current drivers (${curRows.length})</h4><div class="ath-cur">${curRows.map(r => `<div class="ath-cur-card">${athThumb('f1', r[0])}<div>${athLink('f1', r[0], (D[r[0]] || {}).nat)}<small>${r[3]} starts · ${r[4]} wins · ${polesOf(r[0], r[1], r[2])} poles</small></div></div>`).join('')}</div>` : '';
  const file = `f1-livery-${String(I.id)}-${I.from}.jpg`;
  const liveryFile = I.to == null ? `${I.id}-base-livery.jpg` : file;
  const museumLink = '<p class="ath-src"><a href="f1.html?team='+encodeURIComponent(line)+'">Open constructor museum and circuit collection ↗</a></p>';
  body.innerHTML = `${backBtn}${museumLink}
    <div class="ath-head"><div class="ath-tile">🏁</div><div><h3 id="ath-title">${athEsc(I.name)}</h3><p class="sport-dim">${years} · Formula 1 constructor${I.to == null ? '' : ' (name no longer used)'}</p></div></div>
    <p class="ath-src">Family tree: ${lineage}</p>
    <div class="ath-stats">${athStat('Seasons', seasons)}${athStat('Drivers', I.drivers.length)}${athStat('Race wins', wins)}${athStat('Podiums', pods)}${athStat('Pole positions', teamPoles)}${athStat('All-time points', allPts.toLocaleString('en-GB'))}${athStat("Constructors' titles", (I.titles || []).length)}</div>
    <figure class="fn-fig fn-slot livery"><img src="${athEsc(liveryFile)}" alt="${athEsc(I.name)} livery" loading="lazy" onerror="this.closest('figure').classList.add('empty');this.remove()"><span class="fn-fig-empty">📷 Livery photo coming soon</span><figcaption>${athEsc(I.name)} livery</figcaption></figure>
    ${curBlock}<h4 class="ath-h">Former drivers (${past.length})</h4>
    <div class="sport-table-wrap"><table class="sport-table ath-table"><thead><tr><th>Driver</th><th>Seasons</th><th>Starts</th><th>Wins</th><th>Poles</th><th>What came next</th></tr></thead><tbody>
    ${past.map(r => { const why = reasons[`${r[0]}|${I.name}`]; return `<tr><td><span class="ath-has-thumb">${athThumb('f1', r[0])}<span>${athLink('f1', r[0], (D[r[0]] || {}).nat)}</span></span></td><td>${r[1] === r[2] ? r[1] : r[1] + '–' + r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${polesOf(r[0], r[1], r[2])}</td><td>${nextOf(r)}${why ? `<br><em>${athEsc(why)}</em>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6">No former drivers yet.</td></tr>'}
    </tbody></table></div>
    <p class="ath-src">Drivers and seasons: F1DB (CC BY 4.0), through round ${F1_TEAM_HISTORY.through[1]} of ${through}. "What came next" is worked out from each driver's career; written reasons appear under it where they have been checked.</p>`;
}
window.openF1Team = openF1Team;

/* Deep link from the People Registry: ?ath=<sport>&name=<name> opens that personal card once the page's data has loaded. */
window.addEventListener('load', function () { try { var u = new URLSearchParams(location.search), a = u.get('ath'), n = u.get('name'); if (a && n) setTimeout(function () { openAthlete(a, n, ''); }, 250); } catch (e) { } });
