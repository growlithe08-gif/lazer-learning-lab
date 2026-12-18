/* Championship-specific head-to-heads from the existing Lazer Learning Lab datasets.
 * No fabricated stats. Historical names are kept; not a live results feed.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id); const clean=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const refs={
 f1:typeof F1_TEAMS!=='undefined'&&typeof F1_TEAM_HISTORY!=='undefined',
 moto:Array.isArray(window.LLL_MOTOGP_TEAMS_2026)&&window.LLL_MOTOGP_TEAMS_2026.length>0,
 football:typeof PL_SEASONS!=='undefined',
 basketball:typeof NBA_CHAMPIONS!=='undefined',
 baseball:typeof MLB_WORLD_SERIES!=='undefined',
 nfl:typeof SUPER_BOWLS!=='undefined'
};
const definitions={
 f1:{label:'Formula 1 constructors (F1 only)',title:'Historical constructor team summaries',scope:'2026 team list · dated constructor records'},
 moto:{label:'MotoGP racing teams',title:'2026 MotoGP race team comparison',scope:'2026 riders and manufacturers; manufacturer titles are not race-team titles'},
 football:{label:'Premier League clubs',title:'Premier League champions and runners-up',scope:'Season winners and points from title-winning campaigns only'},
 basketball:{label:'NBA franchises',title:'NBA championship winners',scope:'Championship winner histories by franchise identity'},
 baseball:{label:'MLB clubs',title:'World Series championship winners',scope:'World Series records by archived franchise identity'},
 nfl:{label:'NFL teams',title:'Super Bowl results',scope:'Team names as recorded in each historical final'}
};
function uniq(values){return [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b));}
function rows(sport){
 // Include every present-day team; do not exclude teams simply because they lack titles.
 if(sport==='f1')return F1_TEAMS.map(t=>({id:t.id,name:t.name}));
 if(sport==='moto')return window.LLL_MOTOGP_TEAMS_2026.map(t=>({id:t.id,name:t.name}));
 if(sport==='football'){
  const current=typeof PL_CLUBS!=='undefined'?PL_CLUBS.map(c=>c.name):[];
  return uniq(current.concat(PL_SEASONS.flatMap(r=>[r.champion,r.runnerUp]))).map(n=>({id:n,name:n}));
 }
 if(sport==='basketball'||sport==='baseball'){
  const code=sport==='basketball'?'nba':'mlb';
  const all=window.SPORTS_FRANCHISES?.[code]||[];
  const hist=sport==='basketball'?NBA_CHAMPIONS:MLB_WORLD_SERIES;
  return uniq(all.map(t=>t.name).concat(hist.map(r=>r.franchise||r.champion))).map(n=>({id:n,name:n}));
 }
 const current=typeof NFL_FRANCHISES!=='undefined'?NFL_FRANCHISES.map(t=>t.name):[];
 return uniq(current.concat(SUPER_BOWLS.flatMap(r=>[r.winner,r.loser]))).map(n=>({id:n,name:n}));
}
function archiveNames(sport,team){
 const code={football:'pl',basketball:'nba',baseball:'mlb',nfl:'nfl'}[sport];
 const source=typeof PLAYER_BIOS!=='undefined'&&code?PLAYER_BIOS[code]||{}:{};
 return Object.entries(source).filter(([name,b])=>b&&b.team===team).map(([name])=>name);
}
function athleteLinkSport(sport){return ({football:'pl',basketball:'nba',baseball:'mlb',nfl:'nfl'})[sport]||sport}
function f1Years(){return [...new Set(F1_TEAMS.flatMap(t=>(F1_TEAM_HISTORY.teams[t.id]?.current?.seasons||[]).map(r=>r[0])))].filter(Number.isInteger).sort((a,b)=>b-a)}
function yearChosen(){return Number($('compare-season').value)||2026}
function seasonStanding(id,year){const rows=F1_TEAM_HISTORY.teams[id]?.current?.seasons||[];
 const same=rows.filter(r=>r[0]===year);return same.length===1?same[0]:null;}
function f1Drivers(id){return F1_TEAM_HISTORY.teams[id]?.current?.drivers||[]}

const textList=a=>a.length? a.slice(-9).join(' · '):'No title years indexed';
function dossier(sport,id){
  if(sport==='f1')return `f1.html?team=${encodeURIComponent(id)}`;
  if(sport==='football'){
    const c=typeof PL_CLUBS!=='undefined'&&PL_CLUBS.find(x=>x.name===id);
    return c?`premier-league.html?team=${encodeURIComponent(c.id)}`:'premier-league.html';
  }
  if(sport==='basketball'||sport==='baseball'){
    const code=sport==='basketball'?'nba':'mlb';
    const records=window.SPORTS_FRANCHISES&&window.SPORTS_FRANCHISES[code]||[];
    const mapped=window.SPORTS_FRANCHISES&&window.SPORTS_FRANCHISES.resolve(code,id);
    if(records.find(t=>t.name===mapped))return `sports.html?sport=${code}&team=${encodeURIComponent(mapped)}`;
    return `wing-experiences.html?wing=6#${code}`;
  }
  const club=typeof NFL_FRANCHISES!=='undefined'&&NFL_FRANCHISES.find(t=>t.name===id);
  return club?`nfl.html?team=${encodeURIComponent(club.id)}`:'nfl.html';
}
function stats(sport,id){
 if(sport==='moto'){const t=window.LLL_MOTOGP_TEAMS_2026.find(x=>x.id===id)||{id,name:id,riders:[],manufacturer:'Not indexed',asOf:'Not indexed'};
  const titles=typeof MOTOGP_CHAMPIONS!=='undefined'?MOTOGP_CHAMPIONS.filter(x=>x.bike===t.manufacturer):[];
  return {id,name:t.name,secondary:'MotoGP · 2026 race-team snapshot',intro:'Motorcycle brand: '+t.manufacturer,metrics:[['Current named riders · '+t.asOf,t.riders.length],['Motorcycle brand',t.manufacturer],['Premier-class champions riding this motorcycle brand (not race-team titles)',titles.length],['Verified race-team championship wins',null],['Verified race-team Grand Prix wins',null],['Verified years this race-team name competed',null]],years:[],history:[],active:t.riders.map(x=>x.name),former:[],link:'motogp.html?team='+encodeURIComponent(t.id),scope:'No historical race-team results are inferred from motorcycle manufacturer successes; not indexed remains blank.'};}
 if(sport==='f1'){
  const team=F1_TEAMS.find(t=>t.id===id), h=F1_TEAM_HISTORY.teams[id]?.current||{};
  const years=h.titles||[],season=seasonStanding(id,yearChosen());
  const active=(team?.drivers||[]),former=f1Drivers(id).filter(r=>!active.includes(r[0])).map(r=>r[0]);
  const driverPoints=f1Drivers(id).reduce((n,r)=>n+(Number.isFinite(Number(r[7]))?Number(r[7]):0),0);
  return {id,name:team?.name||id,secondary:'Constructor · archived historical identity',intro:`${team?.principal||'Principal not indexed'} · ${team?.titleSponsor||'No title partner listed'}`,
   metrics:[['Historic wins (team summary)',team?.wins],['Historic podiums (team summary)',team?.podiums],["Constructors’ titles, indexed",years.length],
    [`${yearChosen()} constructors’ championship points`,season?.[2]], [`${yearChosen()} constructors’ championship place`,season?.[1]],
    ['Sum of archived driver points for constructor identity',driverPoints]],
   years,history:(h.seasons||[]).filter(r=>r[0]>=2000).map(s=>[s[0],`Position ${s[1]??'—'} · ${s[2]??'—'} points`]),
   active,former,link:dossier(sport,id),scope:(team?.statsStatus||'Dated team summary')+' · Driver career-point sums differ from official constructor totals.'};
 }
 if(sport==='football'){
  const won=PL_SEASONS.filter(r=>r.champion===id),runners=PL_SEASONS.filter(r=>r.runnerUp===id),years=won.map(r=>r.season);
  return {id,name:id,secondary:'Premier League · indexed seasons',metrics:[...TEAMID(id),['Premier League titles (indexed)',won.length],['Runner-up seasons (indexed)',runners.length],['Points across title-winning seasons',won.length?won.reduce((n,r)=>n+(Number(r.points)||0),0):null],['Players in dated 2026/27 squad',PL_CLUBS.find(c=>c.name===id)?.players?.length??null],['Individually researched player dossiers',archiveNames(sport,id).length],['Season goals scored',null],['Star player (club attribution)',null]],years,history:[...won.map(r=>[r.season,`Champions · ${r.points??'—'} points`]),...runners.map(r=>[r.season,'Runner-up'])].sort((a,b)=>String(a[0]).localeCompare(String(b[0]))),link:dossier(sport,id),scope:'League top-scorer data is not necessarily attributable to the champions; no player is guessed'};
 }
 if(sport==='basketball'){
  const won=NBA_CHAMPIONS.filter(r=>(r.franchise||r.champion)===id),years=won.map(r=>r.year);
  return {id,name:id,secondary:'NBA · historical franchise',metrics:[...TEAMID(id),['NBA championships (indexed)',won.length],['First indexed title year',years[0]],['Latest indexed title year',years.at(-1)],['Indexed Finals MVP names',new Set(won.map(r=>r.mvp).filter(Boolean)).size],['Individually researched player dossiers',archiveNames(sport,id).length],['Points per game',null],['Star player (current season)',null]],years,history:won.map(r=>[r.year,`Champions as ${r.champion}${r.mvp?' · Finals MVP: '+r.mvp:''}`]),link:dossier(sport,id),scope:'NBA titles follow the archive franchise field; historical runner-up identities require separate reconciliation'};
 }
 if(sport==='baseball'){
  const won=MLB_WORLD_SERIES.filter(r=>(r.franchise||r.champion)===id),years=won.map(r=>r.year);
  return {id,name:id,secondary:'MLB · historical World Series franchise',metrics:[...TEAMID(id),['World Series titles (indexed)',won.length],['First indexed title year',years[0]],['Latest indexed title year',years.at(-1)],['Individually researched player dossiers',archiveNames(sport,id).length],['Home runs, season',null],['Team batting average',null]],years,history:won.map(r=>[r.year,`Champions as ${r.champion} · Beat ${r.runnerUp||'—'} · ${r.score||'Score not listed'}`]),link:dossier(sport,id),scope:'Historic identities mapped using the existing MLB_FRANCHISE archive'};
 }
 const won=SUPER_BOWLS.filter(r=>r.winner===id),lost=SUPER_BOWLS.filter(r=>r.loser===id),years=won.map(r=>r.season);
 return {id,name:id,secondary:'NFL · team name in the archived Super Bowls',metrics:[...TEAMID(id),['Super Bowl wins (recorded name)',won.length],['Super Bowl runner-up finishes (recorded name)',lost.length],['Super Bowl appearances (recorded name)',won.length+lost.length],['Individually researched player dossiers',archiveNames(sport,id).length],['Season total points',null],['Team star player (season)',null]],years,history:[...won.map(r=>[r.season,`Won Super Bowl ${r.sb} · ${r.score}`]),...lost.map(r=>[r.season,`Super Bowl ${r.sb} runner-up · ${r.score}`])].sort((a,b)=>a[0]-b[0]),link:dossier(sport,id),scope:'Names before relocations are not merged; each historical team identity is reported separately'};
}
const constructorCountries={mclaren:'United Kingdom',ferrari:'Italy',mercedes:'Germany','red-bull':'Austria',williams:'United Kingdom','aston-martin':'United Kingdom',alpine:'France',haas:'United States','racing-bulls':'Italy',audi:'Germany',cadillac:'United States'};
function enrichedStats(sport,id){
 const r=stats(sport,id);let country=null,span=null,years=null;
 if(sport==='f1'){
  country=constructorCountries[id]||null;
  const seasons=(F1_TEAM_HISTORY.teams[id]?.current?.seasons||[]).map(x=>x[0]).filter(y=>Number.isInteger(y));
  if(seasons.length){years=new Set(seasons).size;span=Math.min(...seasons)+'–'+Math.max(...seasons);}
 }else if(sport==='moto'){
  const t=window.LLL_MOTOGP_TEAMS_2026.find(x=>x.id===id);
  const motorcycle=t?.manufacturer||null;
  r.metrics.unshift(['Manufacturer (not team nationality)',motorcycle]);
 }else if(sport==='football')country='England (Premier League competition)';
 else if(sport==='basketball'||sport==='baseball')country=/Toronto/.test(id)?'Canada':'United States';
 else if(sport==='nfl')country='United States';
 if(sport!=='moto')r.metrics.unshift(['Team or competition country',country]);
 if(sport==='f1')r.metrics.splice(1,0,['First–latest indexed constructor season',span],['Seasons represented in this constructor identity',years]);
 if(['basketball','baseball','nfl'].includes(sport)){
  const code=sport==='basketball'?'nba':sport==='baseball'?'mlb':'nfl';const snap=window.LLL_VERIFIED_ROSTERS?.get(code,id);
  r.metrics.splice(1,0,['Official roster-page snapshot date',snap?.asOf||null],['Players in captured roster page',snap?snap.groups.reduce((n,g)=>n+g.players.length,0):null]);
  // Absent league tenure is intentional: championship-final archives do not record every season entered.
 }
 return r;
}
function TEAMID(id){const f=(window.LLL_TEAM_FACTS||{})[id];return f?[['Home city',f[0]],['Country / region',f[1]],['Home venue',f[2]],['Founded',f[3]]]:[['Home city','Name not mapped to a current club'],['Home venue','Name not mapped to a current club']]}
function cell(v){return v===null||v===undefined||v===''?'<span class="missing">Not indexed</span>':clean(v)}
function card(x,sport,side){
 let members='';
 if(sport==='f1'||sport==='moto'){
  const riderSport=sport==='moto'?'moto':'f1';
  members='<h4>'+ (sport==='moto'?'2026 riders':'2026 drivers') + '</h4><div class="links">'+
    ((x.active||[]).map(n=>'<a href="sports.html?athlete='+encodeURIComponent(n)+'&sport='+riderSport+'">'+clean(n)+' ↗</a>').join('')||'Not indexed')+'</div>';
  if(sport==='f1')members+='<h4>Former drivers · sample of archived history</h4><div class="links">'+
    ((x.former||[]).slice(0,8).map(n=>'<a href="sports.html?athlete='+encodeURIComponent(n)+'&sport=f1">'+clean(n)+' ↗</a>').join('')||'Not indexed')+'</div>';
 }
 if(sport==='football'&&typeof PL_CLUBS!=='undefined'){
  const club=PL_CLUBS.find(c=>c.name===x.name),names=club?.players||[];
  members+='<h4>Players in the dated 2026/27 squad</h4><div class="links">'+
   (names.slice(0,12).map(n=>'<a href="premier-league.html?athlete='+encodeURIComponent(n)+'&noc='+encodeURIComponent(club.id)+'">'+clean(n)+' ↗</a>').join('')||'No players indexed')+'</div>';
 }
 if(!['f1','moto'].includes(sport)){
  const people=archiveNames(sport,x.name);
  if(people.length)members+='<h4>Researched athlete dossiers · dated Master records</h4><div class="links">'+
   people.map(n=>'<a href="sports.html?sport='+athleteLinkSport(sport)+'&athlete='+encodeURIComponent(n)+'">'+clean(n)+' ↗</a>').join('')+'</div>';
 }
 const yearLabel=sport==='moto'?'Team titles not verified':x.years.length+' indexed title year'+(x.years.length===1?'':'s');
 return '<article class="team-card"><small>'+clean(side)+' · '+clean(x.secondary)+'</small><h3>'+clean(x.name)+'</h3><p class="stamp">'+clean(yearLabel)+'</p>'+
  (x.intro?'<p>'+clean(x.intro)+'</p>':'')+'<p>'+clean(x.scope)+'</p>'+members+
  '<p><a href="'+clean(x.link)+'">Browse '+(x.link.includes('team=')?'full team dossier':'related Sports archive')+' ↗</a></p></article>';
}
function renderHistory(a,b,sport){const rank=new Map(); for(const x of [a,b]){rank.set(x.id,x)};const total=[...new Set(a.history.map(r=>String(r[0])).concat(b.history.map(r=>String(r[0]))))].sort((x,y)=>x.localeCompare(y,undefined,{numeric:true}));
 const aMap=new Map(a.history.map(r=>[String(r[0]),r[1]])),bMap=new Map(b.history.map(r=>[String(r[0]),r[1]]));
 $('compare-history').innerHTML=`<h3>${clean(definitions[sport].title)}</h3><p>${clean(definitions[sport].scope)} · Indexed title seasons: ${a.years.length} vs ${b.years.length}</p>${total.length?`<table><thead><tr><th>Season</th><th>${clean(a.name)}</th><th>${clean(b.name)}</th></tr></thead><tbody>${total.map(y=>`<tr><td>${clean(y)}</td><td>${aMap.has(y)?cell(aMap.get(y)):'—'}</td><td>${bMap.has(y)?cell(bMap.get(y)):'—'}</td></tr>`).join('')}</tbody></table>`:'<p>No title or final records are indexed for these selected names.</p>'}`;
}
function renderDriverEvidence(sport,a,b){
 const room=$('compare-driver-evidence');room.hidden=sport!=='f1';if(sport!=='f1')return;
 $('compare-driver-tables').innerHTML=[a,b].map(x=>{
  const records=f1Drivers(x.id).slice().sort((l,r)=>(Number(r[7])||0)-(Number(l[7])||0));
  return `<section class="driver-evidence"><h3>${clean(x.name)}</h3><p>${records.length} historical drivers recorded · credited points are from their full constructor tenure.</p><div class="driver-scroll" tabindex="0"><table><thead><tr><th>Driver</th><th>Years</th><th>Points</th><th>Wins</th><th>Podiums</th></tr></thead><tbody>${records.map(d=>`<tr><td><a href="f1.html?athlete=${encodeURIComponent(d[0])}">${clean(d[0])}</a></td><td>${clean(d[1])}–${clean(d[2])}</td><td>${cell(d[7])}</td><td>${cell(d[4])}</td><td>${cell(d[5])}</td></tr>`).join('')}</tbody></table></div></section>`;
 }).join('');
}
function refresh(){const sport=$('compare-sport').value, ra=$('compare-a').value,rb=$('compare-b').value;
 if(!refs[sport]){$('compare-feedback').textContent='This archive is currently unavailable.';return}
 const a=enrichedStats(sport,ra),b=enrichedStats(sport,rb);
 $('compare-feedback').textContent=a.id===b.id?'You selected the same team twice; choose two different teams for a head-to-head comparison.':`Comparing ${a.name} and ${b.name}. ${definitions[sport].scope}.`;
 $('compare-summary').innerHTML=card(a,sport,'Team A')+card(b,sport,'Team B');
 $('compare-metrics').innerHTML=`<div class="metric-head"><span>${clean(a.name)}</span><span>Recorded statistic</span><span>${clean(b.name)}</span></div>`+a.metrics.map((m,i)=>`<div class="metric"><span>${cell(m[1])}</span><span>${clean(m[0])}</span><span>${cell(b.metrics[i]?.[1])}</span></div>`).join('');
 renderHistory(a,b,sport); renderDriverEvidence(sport,a,b);
}
function choose(sport){if(!refs[sport]){$('compare-sport').value='f1';sport='f1'}$('compare-season-choice').hidden=sport!=='f1';const opts=rows(sport);const entries=opts.map(o=>`<option value="${clean(o.id)}">${clean(o.name)}</option>`).join('');for(const id of ['compare-a','compare-b'])$(id).innerHTML=entries;
 const defaults={moto:['ducati-lenovo-team','aprilia-racing'],f1:['mclaren','ferrari'],football:['Arsenal','Manchester United'],basketball:['Boston Celtics','Los Angeles Lakers'],baseball:['New York Yankees','Los Angeles Dodgers'],nfl:['Kansas City Chiefs','New England Patriots']};const [one,two]=defaults[sport]||[];
 $('compare-a').value=opts.some(o=>o.id===one)?one:opts[0]?.id;
 $('compare-b').value=opts.some(o=>o.id===two)?two:opts[1]?.id;
 refresh();
}
$('compare-season').innerHTML=f1Years().map(y=>`<option value="${y}">${y}</option>`).join('');
$('compare-season').value='2026';
$('compare-season').addEventListener('change',refresh);
$('compare-sport').addEventListener('change',()=>choose($('compare-sport').value));
for(const id of ['compare-a','compare-b'])$(id).addEventListener('change',refresh);
const query=new URLSearchParams(location.search);const preferred=query.get('sport');if(definitions[preferred])$('compare-sport').value=preferred;
choose($('compare-sport').value);window.LLL_SPORTS_COMPARISON_READY=true;
})();
