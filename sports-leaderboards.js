/* Progress 61 — FIFA World Cup-style championship histories and team profiles.
   Historical champions (not claimed to be full regular-season standings).
   NFL position maps are positional EXAMPLES, not current or historical starting players.
*/
(function () {
  'use strict';
  if (typeof PL_TITLE_SEASONS === 'undefined' || typeof NFL_SUPER_BOWL_SEASONS === 'undefined') return;
  const esc = v => String(v === undefined || v === null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const seasonLabel = year => year + '/' + String((year+1)%100).padStart(2,'0');
  const nflYears = NFL_SUPER_BOWL_SEASONS, plYears = PL_TITLE_SEASONS;
  const nflByCode = Object.fromEntries(NFL_FRANCHISES.map(t=>[t.id,t]));
  const aliases = {LV:'Raiders (Oakland / Los Angeles / Las Vegas)',IND:'Colts (Baltimore / Indianapolis)',LAR:'Rams (Cleveland / Los Angeles / St. Louis)',WAS:'Washington franchise (historical team names changed)',LAC:'Chargers (San Diego / Los Angeles)',ARI:'Cardinals (Chicago / St. Louis / Arizona)',TEN:'Titans / Oilers'};
  const plId = {'Arsenal':'arsenal','Aston Villa':'aston-villa','Blackburn Rovers':null,'Chelsea':'chelsea','Leicester City':null,'Liverpool':'liverpool','Manchester City':'manchester-city','Manchester United':'manchester-united'};
  const positions = {
    QB:['Quarterback','Directs the offense, receives the snap and passes or hands the ball off.'],
    RB:['Running back','Carries the ball, blocks and catches short passes.'],
    WR:['Wide receiver','Runs passing routes and catches the football.'],
    TE:['Tight end','Lines up near the line or as a receiver; blocks and catches passes.'],
    LT:['Left tackle','Protects the quarterback and blocks on runs.'],
    LG:['Left guard','Inside offensive lineman, protecting the passer and opening running lanes.'],
    C:['Center','Snaps the ball to begin each offensive play and blocks up front.'],
    RG:['Right guard','Inside offensive lineman, protecting the passer and opening running lanes.'],
    RT:['Right tackle','Blocks pass rushers and run defenders on the right side.'],
    DE:['Defensive end','Attacks from the edge of the defensive line.'],
    DT:['Defensive tackle','Defends the interior and attempts to disrupt runs or the passer.'],
    MLB:['Middle linebacker','Organizes the defense and defends runs and short passes.'],
    OLB:['Outside linebacker','Defends the outside run and pass; responsibilities vary by scheme.'],
    CB:['Cornerback','Covers receivers and contests forward passes.'],
    FS:['Free safety','Defends deeper pass coverage and provides help across the field.'],
    SS:['Strong safety','Helps against both running plays and passing routes.'],
    GK:['Goalkeeper','Protects the goal and is allowed to use hands inside the penalty area.'],
    RBPL:['Right-back','Defends the right side and may support attacks.'],
    LB:['Left-back','Defends the left side and may support attacks.'],
    CBPL:['Centre-back','Protects the center of defense and marks forwards.'],
    CM:['Central midfielder','Links defense and attack through passing and movement.'],
    DM:['Defensive midfielder','Protects the back line and helps win the ball.'],
    AM:['Attacking midfielder','Creates chances between midfield and attack.'],
    RW:['Right winger','Attacks from the right, crossing or moving infield.'],
    LW:['Left winger','Attacks from the left, crossing or moving infield.'],
    ST:['Striker','Leads the attacking line and aims to score.']
  };
  function teamTotals(data, end, nameOf) {
    const tally = new Map();
    data.filter(r=>r.season<=end).forEach(r=>tally.set(r.champion,(tally.get(r.champion)||0)+1));
    return [...tally.entries()].map(([id,titles])=>({id,titles,name:nameOf(id)})).sort((a,b)=>b.titles-a.titles||a.name.localeCompare(b.name));
  }
  function badgeTitle(n){return n===1?'title':'titles';}
  function nCount(count){return count+' '+badgeTitle(count);}
  function nlSeason(data,sel) {return data.find(r=>r.season===sel);}
  function positionButton(code,abbr=code) {return `<button type="button" class="league-pos" data-position="${esc(code)}" title="What does ${esc(abbr)} do?">${esc(abbr)}</button>`;}
  function positionMap(title,rows,subtitle){return `<section class="league-pos-card"><h4>${esc(title)}</h4><p class="sport-note">${esc(subtitle)}</p><div class="league-position-field" aria-label="${esc(title)} positions">${rows.map(row=>`<div class="league-position-row">${row.map(([code,label])=>positionButton(code,label)).join('')}</div>`).join('')}</div><p class="league-position-explain" aria-live="polite">Select a position to read what it does.</p></section>`;}
  function nflFormation() {
    // 11 personnel: 1 back, 1 tight end and 3 receivers; position-only example.
    const offense = [[['WR','WR'],['WR','WR'],['TE','TE'],['WR','WR']], [['LT','LT'],['LG','LG'],['C','C'],['RG','RG'],['RT','RT']], [['QB','QB'],['RB','RB']]];
    const defense = [[['CB','CB'],['FS','FS'],['SS','SS'],['CB','CB']], [['OLB','OLB'],['MLB','MLB'],['OLB','OLB']], [['DE','DE'],['DT','DT'],['DT','DT'],['DE','DE']]];
    return `<div class="league-position-grid">${positionMap('Offense · 11-personnel example',offense,'3 WR, 1 TE, 1 RB, 1 QB and 5 offensive linemen; not a verified team starting lineup.')}${positionMap('Defense · 4–3 example',defense,'4 linemen, 3 linebackers, 2 cornerbacks and 2 safeties; clubs can deploy other schemes.')}</div>`;
  }
  function plPositionGuide(){
    // 4-3-3: 1 keeper, 4 backs, 3 midfielders and 3 forwards.
    const rows = [[['ST','ST']], [['LW','LW'],['RW','RW']], [['CM','CM'],['AM','AM'],['DM','DM']], [['LB','LB'],['CBPL','CB'],['CBPL','CB'],['RBPL','RB']], [['GK','GK']]];
    return positionMap('4–3–3 · position guide', rows, 'An example of standard positions only, not a claim about this club’s actual XI or tactics. A source-confirmed formation and starting XI will replace this when available.');
  }
  window.plPositionGuide=plPositionGuide;
  function showPosition(root,target){
    const btn=target.closest('[data-position]');if(!btn||!root.contains(btn))return false;
    const detail=positions[btn.dataset.position];if(!detail)return false;
    const nearest=btn.closest('.league-pos-card');if(!nearest)return false;
    nearest.querySelector('.league-position-explain').textContent=detail[0]+' — '+detail[1];
    nearest.querySelectorAll('[data-position]').forEach(el=>el.setAttribute('aria-pressed', String(el===btn)));
    return true;
  }
  function historicRows(data,year,fmt,nameOf,codeOf){
    const scores=new Map();const records=[];
    data.filter(r=>r.season<=year).forEach(row=>{
      const prior=scores.get(row.champion)||0;scores.set(row.champion,prior+1);
      records.push({season:row.season,champ:row.champion,total:prior+1});
    });
    return `<div class="sport-table-wrap"><table class="sport-table league-history-table"><thead><tr><th>Season</th><th>Champion</th><th>Club's title number</th></tr></thead><tbody>${records.reverse().map(row=>`<tr><td>${fmt(row.season)}</td><td><button type="button" class="league-team-link" data-history-club="${esc(codeOf(row.champ))}">${esc(nameOf(row.champ))}</button></td><td>${row.total}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function historyBlock(kind,selectedYear) {
    const pl=kind==='pl',data=pl?plYears:nflYears;
    const latest=pl?2025:2025;
    const nameOf=pl?id=>id:id=>(nflByCode[id]||{name:id}).name;
    const codeOf=pl?id=>(plId[id]||'historic-'+id.toLowerCase().replace(/[^a-z0-9]+/g,'-')):id=>id;
    const fmt=pl?seasonLabel:y=>`${y} (Super Bowl in ${y+1})`;
    const totals=teamTotals(data,selectedYear,nameOf);
    const selected=nlSeason(data,selectedYear);
    const headline=pl?'Premier League title leaderboard':'Super Bowl titles · franchise leaderboard';
    const note=pl?'Premier League era only, beginning with 1992/93. This is NOT the full points league table; a full historic-season table will require verified match results. No 2026/27 champion has been awarded.':'Super Bowl era only, beginning with the 1966 NFL season. This is NOT the regular-season wins/losses standings; older NFL and AFL titles are not included. Former franchise locations count toward the same team.';
    return `<section class="league-history" data-league-history="${kind}">
      <h3 class="ally-sub">${headline}</h3><p class="sport-note">${note}</p>
      <div class="league-year-bar"><label for="${kind}-history-year"><strong>History through season</strong></label>
      <select id="${kind}-history-year" data-league-year="${kind}" aria-label="Select last season displayed">${data.slice().reverse().map(r=>`<option value="${r.season}" ${selectedYear===r.season?'selected':''}>${fmt(r.season)}</option>`).join('')}</select></div>
      <p class="league-year-champion"><strong>${pl?seasonLabel(selectedYear):`NFL season ${selectedYear}`} champion:</strong> <button type="button" class="league-team-link" data-history-club="${esc(codeOf(selected.champion))}">${esc(nameOf(selected.champion))}</button></p>
      <h4>Title standings as of this season</h4>
      <div class="sport-table-wrap"><table class="sport-table league-rank-table"><thead><tr><th>Rank</th><th>Team</th><th>Titles</th><th>Winning seasons</th></tr></thead><tbody>${totals.map((x,i)=>`<tr><td>${i+1}</td><td><button type="button" class="league-team-link" data-history-club="${esc(codeOf(x.id))}">${esc(x.name)}</button></td><td>${x.titles}</td><td>${data.filter(d=>d.champion===x.id&&d.season<=selectedYear).map(r=>pl?seasonLabel(r.season):r.season).join(', ')}</td></tr>`).join('')}</tbody></table></div>
      <h4>Every championship, newest first</h4>${historicRows(data,selectedYear,fmt,nameOf,codeOf)}
      <p class="fossil-note">Source: ${pl?'<a href="https://www.premierleague.com/en/premier-league-explained" target="_blank" rel="noopener noreferrer">Premier League champions archive</a>':'<a href="https://www.profootballhof.com/nfl-champions" target="_blank" rel="noopener noreferrer">Pro Football Hall of Fame championship archive</a>'}. This historical ranking includes all title-winning franchises, even those not currently in the league.</p>
    </section>`;
  }
  function setHistory(root,kind,year){
    const shell=root.querySelector('[data-league-history="'+kind+'"]');
    if(!shell)return;
    const outer=document.createElement('div');outer.innerHTML=historyBlock(kind,year);
    shell.replaceWith(outer.firstElementChild);
  }
  function attachHistory(root,kind,clickFn){
    root.addEventListener('change',e=>{const input=e.target.closest('[data-league-year]');if(!input||input.dataset.leagueYear!==kind)return;setHistory(root,kind,+input.value);});
    root.addEventListener('click',e=>{
      if(showPosition(root,e.target))return;
      const b=e.target.closest('[data-history-club]');
      if(b && root.contains(b))clickFn(b.dataset.historyClub);
    });
  }
  function openPL(root,id){
    const club=root.querySelector('[data-club="'+id+'"]');
    if (club) {club.click();return;}
    const detail=root.querySelector('#pl-detail');
    if (detail) {detail.innerHTML='<article class="pl-team-card"><h3>Historic title winner</h3><p>This club is a past Premier League champion but is not among the club profiles currently listed for the 2026/27 season. No current players or formation have been attributed to its historical title season.</p></article>';detail.scrollIntoView({behavior:'smooth',block:'nearest'});}
  }
  window.mountPremierLeagueHistory=function(root,slot){
    if(!slot)return;slot.innerHTML=historyBlock('pl',2025);
    attachHistory(root,'pl',id=>openPL(root,id));
  };
  function openNFL(root,id){
    const team=nflByCode[id];const detail=root.querySelector('#nfl-team-detail');
    if(!team||!detail)return;
    const teamYears=nflYears.filter(r=>r.champion===id).map(r=>r.season);
    const history=teamYears.length?teamYears.join(', '):'No Super Bowl wins as of the 2025 season';
    detail.innerHTML=window.SPORTS_FIELD_NOTES.nflTeam(team,teamYears,aliases[id]||'',nflFormation());
    detail.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function openPlayoffBracket(){
    const tab=document.querySelector('#sports-tabs [data-id="brackets"]');
    if (tab){tab.click();const nfl=document.querySelector('#sport-body [data-comp="nfl"]');if(nfl)nfl.click();}
  }
  window.renderNFLHistory=function(root){
    const groups=[...new Set(NFL_FRANCHISES.map(t=>t.division))];
    root.innerHTML=historyBlock('nfl',2025)+`<section class="league-teams"><h3 class="ally-sub">NFL — all 32 current teams</h3><p class="sport-note">Like the F1 team grid, every active team opens a chapter-based franchise history with championships, identity, photography slots, and position guides. Choose a team to explore it. Historic wins are listed by franchise, not by location.</p>
    ${groups.map(div=>`<h4>${esc(div)}</h4><div class="league-team-grid">${NFL_FRANCHISES.filter(t=>t.division===div).map(t=>`<button type="button" class="league-franchise" data-nfl-club="${t.id}"><span class="league-franchise-logo"><img src="nfl-${t.id.toLowerCase()}-logo.jpg" alt="${esc(t.name)} logo" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><small hidden>📷 Logo coming soon</small></span><strong>${esc(t.name)}</strong><small>${nCount(nflYears.filter(r=>r.champion===t.id).length)}</small></button>`).join('')}</div>`).join('')}
    <div id="nfl-team-detail" aria-live="polite"></div></section><p><button type="button" class="week-tab" data-nfl-brackets>🏆 View complete 2015–2025 NFL playoff brackets</button></p>`;
    attachHistory(root,'nfl',id=>openNFL(root,id));
    root.addEventListener('click',e=>{
      if(e.target.closest('[data-nfl-brackets]')) {openPlayoffBracket();return;}
      if(e.target.closest('[data-nfl-close]')) {const d=root.querySelector('#nfl-team-detail');if(d)d.innerHTML='';return;}
      const b=e.target.closest('[data-nfl-club]');if(b)openNFL(root,b.dataset.nflClub);
    });
  };
})();
