/* Lazer Learning Lab · Compare mode (countries + same-sport head-to-heads).
 * Mount: <section data-lll-compare="countries|sports|f1|moto|football|basketball|baseball|nfl|wrc|tdf|tennis">.
 *  - A sport room (e.g. data-lll-compare="f1") is LOCKED to that sport: only its own drivers/teams can be compared.
 *  - data-lll-compare="sports" shows a sport picker, but a comparison never crosses sports.
 * Rules: no invented statistics. Anything the archive does not hold shows "Not in the archive"; values can be supplied
 * later through window.LLL_SPORT_EXTRAS (see sports-stat-extras-2026.js). */
(()=>{'use strict';
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=v=>v==null||v===''||!Number.isFinite(Number(v))?null:Number(v);
const fmt=(v,d=0)=>v==null?null:Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
const NS='Not in the archive';
/* The archive's lists are const/let globals of other scripts, which window does not show. Each one the comparison needs is named here, so nothing has to be run from text. */
const GLOBALS={TDF_WINNERS:()=>typeof TDF_WINNERS==='undefined'?undefined:TDF_WINNERS,
 WRC_CHAMPIONS:()=>typeof WRC_CHAMPIONS==='undefined'?undefined:WRC_CHAMPIONS,
 ATHLETE_BIOS:()=>typeof ATHLETE_BIOS==='undefined'?undefined:ATHLETE_BIOS,
 CHESS_PLAYERS:()=>typeof CHESS_PLAYERS==='undefined'?undefined:CHESS_PLAYERS,
 CHESS_ROWS:()=>typeof CHESS_ROWS==='undefined'?undefined:CHESS_ROWS,
 COUNTRIES:()=>typeof COUNTRIES==='undefined'?undefined:COUNTRIES,
 F1_DRIVERS:()=>typeof F1_DRIVERS==='undefined'?undefined:F1_DRIVERS,
 F1_DRIVERS_LOAD:()=>typeof F1_DRIVERS_LOAD==='undefined'?undefined:F1_DRIVERS_LOAD,
 F1_DRIVER_YEARS:()=>typeof F1_DRIVER_YEARS==='undefined'?undefined:F1_DRIVER_YEARS,
 F1_POLES:()=>typeof F1_POLES==='undefined'?undefined:F1_POLES,
 F1_TEAMS:()=>typeof F1_TEAMS==='undefined'?undefined:F1_TEAMS,
 F1_TEAM_HISTORY:()=>typeof F1_TEAM_HISTORY==='undefined'?undefined:F1_TEAM_HISTORY,
 IPL_CHAMPIONS:()=>typeof IPL_CHAMPIONS==='undefined'?undefined:IPL_CHAMPIONS,
 LLL_BOXING:()=>typeof LLL_BOXING==='undefined'?undefined:LLL_BOXING,
 LLL_COUNTRY_COMPARE:()=>typeof LLL_COUNTRY_COMPARE==='undefined'?undefined:LLL_COUNTRY_COMPARE,
 LLL_COUNTRY_FACTS:()=>typeof LLL_COUNTRY_FACTS==='undefined'?undefined:LLL_COUNTRY_FACTS,
 LLL_EURO:()=>typeof LLL_EURO==='undefined'?undefined:LLL_EURO,
 LLL_MOTOGP_TEAMS_2026:()=>typeof LLL_MOTOGP_TEAMS_2026==='undefined'?undefined:LLL_MOTOGP_TEAMS_2026,
 LLL_TEAM_FACTS:()=>typeof LLL_TEAM_FACTS==='undefined'?undefined:LLL_TEAM_FACTS,
 LLL_TENNIS:()=>typeof LLL_TENNIS==='undefined'?undefined:LLL_TENNIS,
 LLL_WBC_HISTORY:()=>typeof LLL_WBC_HISTORY==='undefined'?undefined:LLL_WBC_HISTORY,
 LLL_WBC_PROFILES:()=>typeof LLL_WBC_PROFILES==='undefined'?undefined:LLL_WBC_PROFILES,
 MLB_WORLD_SERIES:()=>typeof MLB_WORLD_SERIES==='undefined'?undefined:MLB_WORLD_SERIES,
 MOTOGP_CHAMPIONS:()=>typeof MOTOGP_CHAMPIONS==='undefined'?undefined:MOTOGP_CHAMPIONS,
 NBA_CHAMPIONS:()=>typeof NBA_CHAMPIONS==='undefined'?undefined:NBA_CHAMPIONS,
 PLAYER_BIOS:()=>typeof PLAYER_BIOS==='undefined'?undefined:PLAYER_BIOS,
 PL_CLUBS:()=>typeof PL_CLUBS==='undefined'?undefined:PL_CLUBS,
 PL_SEASONS:()=>typeof PL_SEASONS==='undefined'?undefined:PL_SEASONS,
 SUPER_BOWLS:()=>typeof SUPER_BOWLS==='undefined'?undefined:SUPER_BOWLS,
 T20_WORLD_CUPS:()=>typeof T20_WORLD_CUPS==='undefined'?undefined:T20_WORLD_CUPS,
 WORLD_CUP_MEN:()=>typeof WORLD_CUP_MEN==='undefined'?undefined:WORLD_CUP_MEN,
 WORLD_CUP_WOMEN:()=>typeof WORLD_CUP_WOMEN==='undefined'?undefined:WORLD_CUP_WOMEN};
const G=n=>{try{return Object.prototype.hasOwnProperty.call(GLOBALS,n)?GLOBALS[n]():window[n]}catch(e){return undefined}};
const have=n=>G(n)!==undefined;
const loading=new Map();
function load(src){if(!loading.has(src))loading.set(src,new Promise(res=>{const s=document.createElement('script');s.src=src;s.onload=()=>res(true);s.onerror=()=>res(false);document.head.appendChild(s)}));return loading.get(src)}
async function need(list){for(const [sym,file] of list){if(!have(sym))await load(file)}}
const pct=(a,b)=>N(a)!=null&&N(b)>0?Math.round(1000*a/b)/10:null;
const M=(g,l,v,o={})=>Object.assign({g,l,v,b:null},o);                      // metric helper
const years=spans=>{const s=new Set();(spans||[]).forEach(t=>{for(let y=t[1];y<=t[2];y++)s.add(y)});return s.size};
const extras=(sport,name)=>((window.LLL_SPORT_EXTRAS||{})[sport]||{})[name]||{};
const ageOn=iso=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(iso||'');if(!m)return null;const t=new Date(),b=new Date(+m[1],+m[2]-1,+m[3]);let a=t.getFullYear()-b.getFullYear();if(t<new Date(t.getFullYear(),b.getMonth(),b.getDate()))a--;return a};
const cm=h=>{const m=/\((\d\.\d+)\s*m\)/.exec(h||'');return m?Math.round(parseFloat(m[1])*100):null};

/* ───────────────────────────── COUNTRIES ───────────────────────────── */
const Countries={
 label:'Countries',
 async ready(){await need([['COUNTRIES','data.js'],['LLL_COUNTRY_FACTS','country-facts-snapshot.js'],['LLL_COUNTRY_COMPARE','country-compare-data-2026.js']])},
 kinds:{countries:{label:'Countries',
  list(){const C=G('COUNTRIES')||[];return C.map(c=>({id:c.code,name:c.name,sub:(c.flag||'')+' '+(c.region||'')}))},
  profile(code){
   const c=(G('COUNTRIES')||[]).find(x=>x.code===code)||{},f=(window.LLL_COUNTRY_FACTS||{})[code]||{},s=(window.LLL_COUNTRY_COMPARE||{rows:{}}).rows[code]||[];
   const area=N(s[1]),pop=N(s[2]),gdp=N(s[3]),popAbs=pop==null?null:pop*1e6,dens=area&&popAbs?popAbs/area:null,gpc=gdp!=null&&popAbs?gdp*1e9/popAbs:null;
   const all=Object.values((window.LLL_COUNTRY_COMPARE||{rows:{}}).rows);
   const rank=(i,v)=>{if(v==null)return null;const arr=all.map(r=>N(r[i])).filter(x=>x!=null);return '#'+(arr.filter(x=>x>v).length+1)+' of '+arr.length};
   return {id:code,name:c.name||code,sub:[c.flag,f.continent||'',c.region||''].filter(Boolean).join(' · '),flag:c.flag,
    link:'research-log.html?c='+encodeURIComponent(code),linkLabel:'Open this country’s Field Notes',
    intro:c.teaser||'',
    metrics:[
     M('Where','Continent',f.continent||null),M('Where','Region',c.region||f.region||null),M('Where','Capital',f.capital&&!/^About/.test(f.capital)?f.capital:(s[0]||null)),
     M('Size','Area (km², land + water)',area,{b:'high',t:area!=null?fmt(area,area<10?1:0):null,r:rank(1,area)}),
     M('Size','Population (millions)',pop,{b:'high',t:pop!=null?fmt(pop,pop<1?3:1):null,r:rank(2,pop)}),
     M('Size','Population density (people per km²)',dens,{t:dens!=null?fmt(dens,dens<10?1:0):null,n:'Higher is not “better”; shown for context.'}),
     M('Economy','GDP, nominal (US$ billions)',gdp,{b:'high',t:gdp!=null?fmt(gdp,gdp<10?1:0):null,r:rank(3,gdp),nt:'No official estimate published'}),
     M('Economy','GDP per person (US$)',gpc,{b:'high',t:gpc!=null?fmt(gpc,0):null,nt:'No official estimate published'}),
     M('Economy','Currency',f.currency||null),M('Economy','Issuing institution',f.issuer||null),M('People','Official or primary languages',f.languages||null),
     M('Catalogue','Field Notes dossier',f.hasDossier===true?'Yes':(f.hasDossier===false?'Not yet':null)),
     M('Catalogue','ISO code',f.iso3||String(code).toUpperCase())
    ],
    scope:'Figures are rounded, approximate c. 2023–2024 estimates held offline for all '+all.length+' catalogue countries; they are not a live feed. For live World Bank values open the Atlas Comparison Lab.'}}}}
};

/* ───────────────────────────── SPORTS ───────────────────────────── */
const SP={};
const naMetrics=(g,labels)=>labels.map(l=>M(g,l,null,{missing:true}));

/* Formula 1 */
const f1Y=(name,teamId)=>{const Y=G('F1_DRIVER_YEARS');if(!Y)return null;let pts=0,w=0,p=0,n=0;Object.keys(Y).forEach(t=>{if(teamId&&t!==teamId)return;const rows=teamId?Object.values(Y[t]):[Y[t][name]];rows.forEach(rs=>(rs||[]).forEach(r=>{if(r[0]===2026){pts+=r[2];w+=r[3];p+=r[4];n++}}))});return n?{pts,w,p}:{pts:0,w:0,p:0,none:true}};
SP.f1={label:'Formula 1',icon:'🏁',scope:'Formula 1 only — drivers or constructors from the F1 archive.',
 async ready(){await need([['F1_TEAMS','f1-teams.js'],['F1_TEAM_HISTORY','f1-team-history.js'],['F1_POLES','f1-poles.js'],['F1_DRIVER_YEARS','f1-driver-years.js']]);
  if(!((G('F1_DRIVERS')||false)||window.__LLL_F1D)){if(!(typeof G('F1_DRIVERS_LOAD'))||(typeof G('F1_DRIVERS_LOAD'))==='undefined')window.F1_DRIVERS_LOAD=o=>{window.__LLL_F1D=o};await load('f1-drivers.js')}},
 drv(){const d=(G('F1_DRIVERS')||false)||window.__LLL_F1D;return d&&d.drivers?d:null},
 kinds:{
  athletes:{label:'Drivers',
   list(){const d=SP.f1.drv();return d?Object.keys(d.drivers).map(n=>{const x=d.drivers[n];return {id:n,name:n,team:((x.teams||[]).slice(-1)[0]||[])[0]||'',sub:(x.natName||'')+' · '+(x.first?x.first.slice(0,4):'')+'–'+(x.last?x.last.slice(0,4):'')}}):[]},
   defaults:['Lando Norris','Max Verstappen'],
   profile(n){const d=SP.f1.drv(),x=d&&d.drivers[n];if(!x)return null;const ex=extras('f1',n),yrs=years(x.teams),t=(x.titles||[]).length;
    return {id:n,name:n,sub:(x.natName||'')+' · '+(x.teams||[]).map(t=>t[0]).filter((v,i,a)=>a.indexOf(v)===i).slice(-3).join(' / '),link:'f1.html?athlete='+encodeURIComponent(n),linkLabel:'Open full driver card',
     intro:'Source: F1DB (CC BY 4.0), through 2026 round '+d.through[1]+' ('+d.through[2]+').',
     metrics:[
      M('Identity','Nationality',x.natName||null),M('Identity','Born',x.dob||null),M('Identity','Birthplace',x.born||null),
      ...(()=>{const y=f1Y(n);const nd=y&&y.none?'Did not race in 2026':null;return [M('2026 season (through the Qatar Grand Prix)','2026 points earned',y?y.pts:null,{b:'high',nt:nd||undefined,missing:!y||y.none}),M('2026 season (through the Qatar Grand Prix)','2026 race wins',y?y.w:null,{b:'high',nt:nd||undefined,missing:!y||y.none}),M('2026 season (through the Qatar Grand Prix)','2026 podiums',y?y.p:null,{b:'high',nt:nd||undefined,missing:!y||y.none})]})(),
      M('All-time career · Championship','World Championships',t,{b:'high'}),M('All-time career · Championship','Title years',(x.titles||[]).join(', ')||'None'),
      M('All-time career · Championship','Seasons in the championship',yrs||null,{b:'high',n:'Distinct calendar years with a team entry.'}),
      M('All-time career · Championship','Teams driven for',new Set((x.teams||[]).map(t=>t[0])).size||null),
      M('All-time career · Championship','First race',x.first||null),M('All-time career · Championship','Latest race',x.last||null),
      M('All-time career · Results','Race starts',x.starts,{b:'high'}),M('All-time career · Results','Wins',x.wins,{b:'high'}),M('All-time career · Results','Podiums',x.podiums,{b:'high'}),
      M('All-time career · Results','Pole positions',x.poles,{b:'high'}),M('All-time career · Results','Fastest laps',x.fl,{b:'high'}),M('All-time career · Results','Sprint wins',x.sprintWins,{b:'high'}),
      M('All-time career · Results','Career points',x.pts,{b:'high',t:fmt(x.pts,1)}),M('All-time career · Results','Best race finish',x.best,{b:'low',t:x.best!=null?'P'+x.best:null}),
      M('All-time career · Rates','Win rate (% of starts)',pct(x.wins,x.starts),{b:'high',t:pct(x.wins,x.starts)!=null?pct(x.wins,x.starts)+'%':null}),
      M('All-time career · Rates','Podium rate (% of starts)',pct(x.podiums,x.starts),{b:'high',t:pct(x.podiums,x.starts)!=null?pct(x.podiums,x.starts)+'%':null}),
      M('All-time career · Rates','Pole rate (% of starts)',pct(x.poles,x.starts),{b:'high',t:pct(x.poles,x.starts)!=null?pct(x.poles,x.starts)+'%':null}),
      M('All-time career · Rates','Points per start',N(x.starts)>0?Math.round(10*x.pts/x.starts)/10:null,{b:'high'}),
      M('Reliability','Did not finish (DNF)',N(ex.dnf),{b:'low',missing:ex.dnf==null}),
      M('Reliability','Disqualifications',N(ex.dsq),{b:'low',missing:ex.dsq==null}),
      M('Reliability','Penalty points / grid penalties',N(ex.penalties),{b:'low',missing:ex.penalties==null})
     ],scope:'DNFs, disqualifications and penalties are not in the F1DB summary used here; they appear once sourced (sports-stat-extras-2026.js).'}}},
  teams:{label:'Constructors',
   list(){return (G('F1_TEAMS')||[]).map(t=>({id:t.id,name:t.name,sub:t.principal||''}))},
   defaults:['mclaren','ferrari'],
   profile(id){const t=(G('F1_TEAMS')||[]).find(x=>x.id===id);if(!t)return null;const h=((G('F1_TEAM_HISTORY')||{}).teams||{})[id]?.current||{};
    const ss=(h.seasons||[]).map(r=>r[0]).filter(Number.isInteger),s26=(h.seasons||[]).find(r=>r[0]===2026);
    const poles=Object.values(G('F1_POLES')||{}).reduce((n,a)=>n+a.filter(r=>r[3]===t.name).length,0);
    const home={mclaren:'United Kingdom',ferrari:'Italy',mercedes:'Germany','red-bull':'Austria',williams:'United Kingdom','aston-martin':'United Kingdom',alpine:'France',haas:'United States','racing-bulls':'Italy',audi:'Germany',cadillac:'United States'}[id]||null;
    return {id,name:t.name,sub:t.principal?('Team principal: '+t.principal):'',link:'f1.html?team='+encodeURIComponent(id),linkLabel:'Open team dossier',
     metrics:[
      M('Identity','Constructor country',home),M('Identity','Team principal',t.principal||null),M('Identity','Title partner',t.titleSponsor||null),
      M('All-time career · Championship','Constructors’ titles',(h.titles||[]).length,{b:'high'}),M('All-time career · Championship','Title years',(h.titles||[]).join(', ')||'None'),
      M('All-time career · Championship','Seasons in the championship',new Set(ss).size||null,{b:'high'}),
      M('All-time career · Championship','First–latest season',ss.length?Math.min(...ss)+'–'+Math.max(...ss):null),
      M('All-time career · Results','Race wins (team summary)',N(t.wins),{b:'high'}),M('All-time career · Results','Podiums (team summary)',N(t.podiums),{b:'high'}),
      M('All-time career · Results','Pole positions (this team name)',poles,{b:'high',n:'Counted from the pole register under this exact team name; predecessor names are not merged.'}),
      M('2026 season (through the Qatar Grand Prix)','2026 constructors’ place',s26?N(s26[1]):null,{b:'low',t:s26&&s26[1]!=null?'P'+s26[1]:null,n:'Red Bull rank ahead of McLaren on 456 points by race wins, FIA Section A, Article A2.1.4(c).'}),M('2026 season (through the Qatar Grand Prix)','2026 points earned',s26?N(s26[2]):null,{b:'high'}),M('2026 season (through the Qatar Grand Prix)','2026 race wins',(()=>{const y=f1Y(null,id);return y&&!y.none?y.w:null})(),{b:'high'}),M('2026 season (through the Qatar Grand Prix)','2026 podiums',(()=>{const y=f1Y(null,id);return y&&!y.none?y.p:null})(),{b:'high'}),
      M('2026 season (through the Qatar Grand Prix)','2026 drivers',(t.drivers||[]).join(' · ')||null)
     ],scope:'Team summaries and predecessor identities are labelled separately in the team dossier.'}}}
 }};

/* MotoGP / motorcycle racing */
SP.moto={label:'MotoGP',icon:'🏍️',scope:'MotoGP / motorcycle Grand Prix only.',
 async ready(){await need([['MOTOGP_CHAMPIONS','sports-data-2.js'],['LLL_MOTOGP_TEAMS_2026','motogp-teams-2026.js']])},
 kinds:{
  athletes:{label:'Riders',
   list(){const ch=G('MOTOGP_CHAMPIONS')||[],names=new Map();ch.forEach(r=>names.set(r.rider,r.country));((window.LLL_MOTOGP_TEAMS_2026)||[]).forEach(t=>(t.riders||[]).forEach(r=>{if(!names.has(r.name))names.set(r.name,null)}));const tm=n=>{const t=((window.LLL_MOTOGP_TEAMS_2026)||[]).find(t=>(t.riders||[]).some(r=>r.name===n));return t?t.name:''};return [...names.keys()].sort((a,b)=>a.localeCompare(b)).map(n=>({id:n,name:n,team:tm(n),sub:names.get(n)?String(names.get(n)).toUpperCase():'2026 rider'}))},
   defaults:['Marc Márquez','Jorge Martín'],
   profile(n){const ch=(G('MOTOGP_CHAMPIONS')||[]).filter(r=>r.rider===n),bio=((G('ATHLETE_BIOS')||{}).moto||{})[n]||{},ex=extras('moto',n);
    const team=((window.LLL_MOTOGP_TEAMS_2026)||[]).find(t=>(t.riders||[]).some(r=>r.name===n));
    return {id:n,name:n,sub:[bio.nationality,team?team.name:''].filter(Boolean).join(' · '),link:'motogp.html?athlete='+encodeURIComponent(n),linkLabel:'Open full rider card',
     metrics:[
      M('Identity','Nationality',bio.nationality||null),M('Identity','Born',bio.born||null),M('Identity','Birthplace',bio.birthplace||null),
      M('Championship','Premier-class world titles',ch.length,{b:'high'}),M('Championship','Title years',ch.map(r=>r.year).join(', ')||'None'),
      M('Championship','Machine(s) in title years',[...new Set(ch.map(r=>r.bike))].join(' · ')||null),
      M('Championship','First title year',ch.length?ch[0].year:null,{b:'low'}),M('Championship','Latest title year',ch.length?ch[ch.length-1].year:null),
      M('2026','2026 team',team?team.name:null),M('2026','2026 motorcycle brand',team?team.manufacturer:null),
      M('Premier-class results','Premier-class wins',N(ex.wins),{b:'high',missing:ex.wins==null}),M('Premier-class results','Premier-class podiums',N(ex.podiums),{b:'high',missing:ex.podiums==null}),
      M('Premier-class results','Premier-class poles',N(ex.poles),{b:'high',missing:ex.poles==null}),M('Premier-class results','Premier-class fastest laps',N(ex.fl),{b:'high',missing:ex.fl==null}),
      M('Reliability','Did not finish (DNF)',N(ex.dnf),{b:'low',missing:ex.dnf==null}),M('Reliability','Crashes',N(ex.crashes),{b:'low',missing:ex.crashes==null})
     ],scope:'Titles come from the premier-class champions list. Premier-class wins, podiums, poles and fastest laps come from the top-ten tables of Wikipedia’s List of 500cc/MotoGP rider records (read 11 December 2026); riders outside a top ten show Not in the archive.'}}},
  teams:{label:'2026 race teams',
   list(){return ((window.LLL_MOTOGP_TEAMS_2026)||[]).map(t=>({id:t.id,name:t.name,sub:t.manufacturer||''}))},
   defaults:['ducati-lenovo-team','aprilia-racing'],
   profile(id){const t=((window.LLL_MOTOGP_TEAMS_2026)||[]).find(x=>x.id===id);if(!t)return null;const ch=(G('MOTOGP_CHAMPIONS')||[]).filter(r=>r.bike===t.manufacturer);
    return {id,name:t.name,sub:'Motorcycle brand: '+(t.manufacturer||'—'),link:'motogp.html?team='+encodeURIComponent(id),linkLabel:'Open team dossier',
     metrics:[M('Identity','Motorcycle brand',t.manufacturer||null),M('2026','Riders in the 2026 line-up',(t.riders||[]).length,{b:null}),M('2026','Riders',(t.riders||[]).map(r=>r.name).join(' · ')||null),
      M('Brand history','Premier-class titles won on this brand',ch.length,{b:'high',n:'Motorcycle-brand titles, not race-team titles.'}),
      M('Brand history','Latest title on this brand',ch.length?ch[ch.length-1].year:null),
      M('Team record','Race-team titles',null,{missing:true}),M('Team record','Grand Prix wins (race team)',null,{missing:true})],
     scope:'Race-team histories are not inferred from the manufacturer’s results.'}}}
 }};

/* Ball-sport leagues: players from PLAYER_BIOS, teams from champions archives */
function league(key,label,icon,bioKey,teamFn,statLabels,dflt){return {label,icon,scope:label+' only — players and teams from this league.',
 async ready(){await need([['PLAYER_BIOS','player-bios.js'],['LLL_TEAM_FACTS','sports-team-facts.js']]);await teamFn.need()},
 kinds:{
  athletes:{label:'Players',
   list(){const b=((G('PLAYER_BIOS')||{})[bioKey])||{};return Object.keys(b).sort((x,y)=>x.localeCompare(y)).map(n=>({id:n,name:n,team:b[n].team||'',sub:(b[n].team||'')+' · '+(b[n].pos||'')}))},
   defaults:dflt.players,
   profile(n){const b=((G('PLAYER_BIOS')||{})[bioKey]||{})[n];if(!b)return null;const ex=extras(key,n);
    const base=[M('Identity','Team',b.team||null),M('Identity','Position',b.pos||null),M('Identity','Number',b.number||null),M('Identity','Nationality',b.nationality||null),
     M('Identity','Born',b.born||null),M('Identity','Age',ageOn(b.born),{b:null}),M('Identity','Birthplace',b.birthplace||null),
     M('Identity','Height (cm)',cm(b.height),{b:null,t:cm(b.height)!=null?String(cm(b.height)):null}),M('Career','Joined current team',b.joined||null),
     M('Career','Previous teams on record',(b.previous||[]).length,{b:null}),M('Career','Honours on record',(b.honours||[]).length,{b:'high'})];
    const stats=statLabels.map(s=>M(s[0],s[1],N(ex[s[2]]),{b:s[3]||'high',missing:ex[s[2]]==null}));
    return {id:n,name:n,sub:(b.team||'')+' · '+(b.pos||''),link:'sports.html?sport='+bioKey+'&athlete='+encodeURIComponent(n),linkLabel:'Open full player profile',metrics:base.concat(stats),
     scope:'Career statistics are shown only where sourced; blank rows are intentional, not zero.'}}},
  teams:{label:'Teams',list:teamFn.list,defaults:dflt.teams,profile:teamFn.profile}
 }}}
const TF=n=>(window.LLL_TEAM_FACTS||{})[n];
const champTeam=(rows,nameF,runF,sportKey,country)=>({need:async()=>{},list:()=>{const s=new Set();rows().forEach(r=>{[nameF(r),runF&&runF(r)].forEach(x=>x&&s.add(x))});return [...s].sort((a,b)=>a.localeCompare(b)).map(n=>({id:n,name:n,sub:country(n)}))},
 profile:id=>{const won=rows().filter(r=>nameF(r)===id),lost=runF?rows().filter(r=>runF(r)===id):[],ys=won.map(r=>r.year||r.season);
  const roster=(G('PLAYER_BIOS')||{})[sportKey==='basketball'?'nba':sportKey==='baseball'?'mlb':sportKey==='nfl'?'nfl':'pl']||{};
  const n=Object.keys(roster).filter(k=>roster[k].team===id).length;
  return {id,name:id,sub:country(id),link:'wing-experiences.html?wing=6',linkLabel:'Open the Championship Pavilion',
   metrics:[M('Identity','Country / competition',(TF(id)||[])[1]||country(id)),M('Identity','Home city',(TF(id)||[])[0]||null,{nt:'Defunct club name; see franchise lineage'}),M('Identity','Home venue',(TF(id)||[])[2]||null,{nt:'Defunct club name; see franchise lineage'}),M('Identity','Founded',(TF(id)||[])[3]||null,{b:'low',nt:'Defunct club name; see franchise lineage',n:(TF(id)||[])[4]||undefined}),M('Titles','Championships (indexed)',won.length,{b:'high'}),M('Titles','Finals / runner-up finishes',lost.length,{b:null}),
    M('Titles','Finals appearances',won.length+lost.length,{b:'high'}),M('Titles','First title year',ys[0]||null,{b:'low',nt:'No title indexed'}),M('Titles','Latest title year',ys.length?ys[ys.length-1]:null,{b:'high',nt:'No title indexed'}),
    M('Titles','Title years',ys.slice(-12).join(', ')||'None indexed'),M('Squad','Researched player dossiers',n,{b:null}),
    M('Season','Goals / points / wins this season',null,{missing:true,nt:'Live season totals are not tracked in this archive'})],
   scope:'Team names are compared as recorded in the archive; relocated and renamed franchises are not silently merged.'}}});
SP.football=league('football','Premier League','⚽','pl',(()=>{
 const rows=()=>(G('PL_SEASONS')??[])||[];
 const t=champTeam(rows,r=>r.champion,r=>r.runnerUp,'football',()=>'England');
 t.need=async()=>{await need([['PL_SEASONS','sports-leagues-data.js']])};
 const base=t.list;t.list=()=>{const cl=(G('PL_CLUBS')??[])||[];const m=new Map(base().map(x=>[x.id,x]));cl.forEach(c=>{if(!m.has(c.name))m.set(c.name,{id:c.name,name:c.name,sub:'England'})});return [...m.values()].sort((a,b)=>a.name.localeCompare(b.name))};
 const bp=t.profile;t.profile=id=>{const p=bp(id);const won=rows().filter(r=>r.champion===id);p.metrics.splice(5,0,M('Titles','Points across title-winning seasons',won.reduce((n,r)=>n+(N(r.points)||0),0)||null,{b:'high',nt:'No title-winning season indexed'}));return p};
 return t})(),
 [['Appearances','Appearances','apps'],['Output','Goals','goals'],['Output','Assists','assists'],['Discipline','Yellow cards','yellow','low'],['Discipline','Red cards','red','low'],['Output','Clean sheets (keepers)','cleanSheets']],
 {players:['Bukayo Saka','Declan Rice'],teams:['Arsenal','Manchester United']});
SP.basketball=league('basketball','NBA','🏀','nba',champTeam(()=>G('NBA_CHAMPIONS')||[],r=>r.franchise||r.champion,r=>r.runnerUp,'basketball',n=>/Toronto/.test(n)?'Canada':'United States'),
 [['Output','Points per game','ppg'],['Output','Rebounds per game','rpg'],['Output','Assists per game','apg'],['Output','Games played','games'],['Discipline','Technical fouls','techs','low']],{players:['Jalen Brunson','Stephen Curry'],teams:['Boston Celtics','Los Angeles Lakers']});
SP.baseball=league('baseball','MLB','⚾','mlb',champTeam(()=>G('MLB_WORLD_SERIES')||[],r=>r.franchise||r.champion,r=>r.runnerUp,'baseball',n=>/Toronto/.test(n)?'Canada':'United States'),
 [['Batting','Batting average','avg'],['Batting','Home runs','hr'],['Batting','RBI','rbi'],['Pitching','Earned run average','era','low'],['Pitching','Strikeouts','so']],{players:['Shohei Ohtani','Aaron Judge'],teams:['New York Yankees','Los Angeles Dodgers']});
SP.nfl=league('nfl','NFL','🏈','nfl',(()=>{const t=champTeam(()=>(G('SUPER_BOWLS')??[])||[],r=>r.winner,r=>r.loser,'nfl',()=>'United States');t.need=async()=>{await need([['SUPER_BOWLS','sports-leagues-data.js']])};return t})(),
 [['Passing','Passing yards','passYds'],['Rushing','Rushing yards','rushYds'],['Receiving','Receiving yards','recYds'],['Output','Touchdowns','td'],['Defence','Sacks','sacks'],['Discipline','Penalties','penalties','low']],{players:['Patrick Mahomes','Josh Allen'],teams:['Kansas City Chiefs','New England Patriots']});

/* ───── Single-championship rooms added 25 Nov 2026: each stays inside its own championship; nothing is invented ───── */
const cnt=(a,f)=>(a||[]).filter(f).length;
const yrs=a=>a.map(r=>r.year).join(', ')||'None indexed';
SP.worldcup={label:'FIFA World Cup',icon:'⚽',scope:'FIFA World Cup only — national teams in the men’s and women’s tournaments held in the site’s archive (names as recorded, so West Germany and Germany are separate). World Cup player dossiers are outside this archive.',
 async ready(){await need([['WORLD_CUP_MEN','sports-data.js']])},
 kinds:{teams:{label:'National teams',
  list(){const st=new Set();[...(G('WORLD_CUP_MEN')||[]),...((G('WORLD_CUP_WOMEN')??[])||[])].forEach(r=>{[r.winner,r.runnerUp].forEach(x=>x&&st.add(x))});return [...st].sort((a,b)=>a.localeCompare(b)).map(n=>({id:n,name:n,sub:'National team'}))},
  defaults:['Brazil','Germany'],
  profile(id){const m=G('WORLD_CUP_MEN')||[],w=(G('WORLD_CUP_WOMEN')??[])||[];
   const mw=m.filter(r=>r.winner===id),ml=m.filter(r=>r.runnerUp===id),ww=w.filter(r=>r.winner===id),wl=w.filter(r=>r.runnerUp===id);
   return {id,name:id,sub:'FIFA World Cup · national team',link:'fifa-world-cup.html',linkLabel:'Open the World Cup room',
    metrics:[M('Men’s tournament','Titles',mw.length,{b:'high'}),M('Men’s tournament','Finals lost',ml.length,{b:null}),M('Men’s tournament','Finals reached',mw.length+ml.length,{b:'high'}),M('Men’s tournament','Title years',yrs(mw)),
     M('Men’s tournament','Latest title year',mw.length?mw[mw.length-1].year:null,{b:'high',nt:'No men’s title indexed'}),M('Men’s tournament','Times host',cnt(m,r=>r.host===id),{b:null}),
     M('Women’s tournament','Titles',ww.length,{b:'high'}),M('Women’s tournament','Finals lost',wl.length,{b:null}),M('Women’s tournament','Title years',yrs(ww)),
     M('Squad','Tournament squad lists',null,{missing:true})],
    scope:'Counts come from the champions and runners-up tables in this archive; squads and match statistics are outside this archive.'}}}}};
SP.cricket={label:'Cricket',icon:'🏏',scope:'Cricket only — Men’s T20 World Cup nations and Indian Premier League franchises from the site’s archive. Cricket player dossiers are outside this archive.',
 async ready(){await need([['T20_WORLD_CUPS','sports-data-2.js']])},
 kinds:{teams:{label:'Teams',
  list(){const t=G('T20_WORLD_CUPS')||[],i=(G('IPL_CHAMPIONS')??[])||[],out=new Map();t.forEach(r=>[r.winner,r.runnerUp].forEach(x=>x&&out.set(x,'T20 World Cup nation')));i.forEach(r=>[r.champion,r.runnerUp].forEach(x=>x&&!out.has(x)&&out.set(x,'IPL franchise')));return [...out].sort((a,b)=>a[0].localeCompare(b[0])).map(([n,s])=>({id:n,name:n,sub:s}))},
  defaults:['India','Chennai Super Kings'],
  profile(id){const t=G('T20_WORLD_CUPS')||[],i=(G('IPL_CHAMPIONS')??[])||[];
   const tw=t.filter(r=>r.winner===id),tl=t.filter(r=>r.runnerUp===id),iw=i.filter(r=>r.champion===id),il=i.filter(r=>r.runnerUp===id);
   return {id,name:id,sub:(tw.length+tl.length)?'T20 World Cup nation':'IPL franchise',link:'cricket.html',linkLabel:'Open the Cricket room',
    metrics:[M('T20 World Cup','Titles',tw.length,{b:'high'}),M('T20 World Cup','Finals lost',tl.length,{b:null}),M('T20 World Cup','Title years',yrs(tw)),
     M('Indian Premier League','Titles',iw.length,{b:'high'}),M('Indian Premier League','Finals lost',il.length,{b:null}),M('Indian Premier League','Title years',yrs(iw)),
     M('Squad','Current squad',null,{missing:true})],
    scope:'Counts come from the T20 World Cup and IPL champions tables in this archive; a name that is not in a table shows zero for it.'}}}}};
SP.chess={label:'Chess',icon:'♟️',scope:'World Chess Championship only — the world champions in the site’s archive. Chess has no team event here.',
 async ready(){await need([['CHESS_PLAYERS','sports-data-2.js']])},
 rows(){return String((G('CHESS_ROWS')??'')||'').split('\n').map(l=>l.split('|')).filter(p=>p.length>7&&p[4])},
 kinds:{athletes:{label:'World champions',
  list(){const P=G('CHESS_PLAYERS')||{};return Object.keys(P).sort((a,b)=>a.localeCompare(b)).map(n=>({id:n,name:n,sub:P[n].fed||''}))},
  defaults:['Garry Kasparov','Magnus Carlsen'],
  profile(n){const p=(G('CHESS_PLAYERS')||{})[n];if(!p)return null;const w=SP.chess.rows().filter(r=>r[4]===n);
   return {id:n,name:n,sub:p.fed||'',link:'chess.html',linkLabel:'Open the Chess room',
    metrics:[M('Identity','Full name',p.full||n),M('Identity','Born',p.born||null),M('Identity','Birthplace',p.bornIn||null),M('Identity','Died',p.died||'Living or not recorded',{}),M('Identity','Federation',p.fed||null),
     M('Championship','Champion number',p.num,{b:null}),M('Championship','Championship matches won',w.length,{b:'high'}),M('Championship','Years',w.map(r=>r[0]).join(', ')||null),
     M('Championship','First title',w.length?w[0][0]:null,{b:'low'}),M('Rating','Peak rating',p.peak?Number(p.peak)||p.peak:null,{b:'high',nt:'Not in the archive'})],
    scope:'Match wins are counted from the world-championship table as recorded; a rematch won by the same player counts once per match.'}}}}};
const EURO=(key,label,tab)=>{const L=()=>((window.LLL_EURO||{}).data||{})[key]||{clubs:[]};
 const grp=(c,re)=>(c.groups||[]).filter(g=>re.test(g.label)).reduce((n,g)=>n+g.players.length,0);
 return {label,icon:'⚽',scope:label+' only — clubs and squad players for the '+(L().season||'current')+' season from the site’s squad archive. Appearances, goals and other statistics are shown only where sourced.',
 async ready(){await need([['LLL_EURO','euro-squads.js']])},
 kinds:{
  athletes:{label:'Players',
   list(){const out=[];(L().clubs||[]).forEach(c=>(c.groups||[]).forEach(g=>g.players.forEach(p=>out.push({id:p[0]+'|'+c.id,name:p[0]+' ('+c.name+')',team:c.name,sub:c.name+' · '+(p[1]||g.label)}))));return out.sort((a,b)=>a.name.localeCompare(b.name))},
   defaults:null,
   profile(id){const [nm,cid]=id.split('|'),c=(L().clubs||[]).find(x=>x.id===cid);if(!c)return null;let pos=null,grpL=null;c.groups.forEach(g=>g.players.forEach(p=>{if(p[0]===nm){pos=p[1];grpL=g.label}}));const ex=extras(key,nm);
    const n=c.groups.reduce((a,g)=>a+g.players.length,0);
    return {id,name:nm+' ('+c.name+')',sub:c.name+' · '+(pos||''),link:'sports.html?tab='+tab,linkLabel:'Open the '+label+' room',
     metrics:[M('Identity','Club',c.name),M('Identity','Position',pos||null),M('Identity','Squad group',grpL||null),M('Identity','Club manager',c.manager||null),M('Squad','Players in the club squad list',n,{b:null}),M('Squad','Season',L().season||null),M('Squad','Squad list as of',L().squadAsOf||null),
      M('Output','Appearances',N(ex.apps),{b:'high',missing:ex.apps==null}),M('Output','Goals',N(ex.goals),{b:'high',missing:ex.goals==null}),M('Output','Assists',N(ex.assists),{b:'high',missing:ex.assists==null}),M('Identity','Nationality',null,{missing:true})],
     scope:'Squad membership and position come from the squad archive; career statistics are blank, not zero, where no source gives them.'}}},
  teams:{label:'Clubs',
   list(){return (L().clubs||[]).map(c=>({id:c.id,name:c.name,sub:'Manager: '+(c.manager||'not in the club file')})).sort((a,b)=>a.name.localeCompare(b.name))},
   defaults:null,
   profile(id){const c=(L().clubs||[]).find(x=>x.id===id);if(!c)return null;const n=c.groups.reduce((a,g)=>a+g.players.length,0);
    return {id,name:c.name,sub:label+' · '+(L().season||''),link:'sports.html?tab='+tab,linkLabel:'Open the '+label+' room',
     metrics:[M('Identity','Manager',c.manager||null),M('Identity','Season',L().season||null),M('Squad','Players listed',n,{b:null}),M('Squad','Goalkeepers',grp(c,/goalkeep/i),{b:null}),M('Squad','Defenders',grp(c,/defend/i),{b:null}),M('Squad','Midfielders',grp(c,/midfield/i),{b:null}),M('Squad','Forwards',grp(c,/forward|attack|striker/i),{b:null}),
      M('Squad','Squad list as of',L().squadAsOf||null),M('Season','Points / position this season',null,{missing:true,nt:'Live table positions are not tracked in this archive'})],
     scope:'Squad numbers are counts of players listed in the squad archive, not registered-squad rules.'}}}}}};
SP.laliga=EURO('laliga','La Liga','la-liga');SP.bundesliga=EURO('bundesliga','Bundesliga','bundesliga');SP.seriea=EURO('seriea','Serie A','seriea');SP.ligue1=EURO('ligue1','Ligue 1','ligue1');

/* Olympic Games: medallists only, own championship only (dataset: olympicAthletes through the 2014 Games) */
const OLY={store:{},agg:null};
SP.olympics={label:'Olympic Games',icon:'🏅',scope:'Olympic Games only — medallists in the site’s Olympic archive (Summer and Winter Games it holds). Names keep the archive’s spelling.',
 async ready(){if(OLY.agg)return;const prev=window.OLY_MEDALLISTS_LOAD;window.OLY_MEDALLISTS_LOAD=o=>{Object.assign(OLY.store,o)};
  for(let i=1;i<=11;i++)await load('olympics-'+i+'.js');window.OLY_MEDALLISTS_LOAD=prev;
  const agg=new Map();for(const [games,g] of Object.entries(OLY.store)){const yr=parseInt(games,10),season=/Winter/.test(games)?'Winter':'Summer';
   for(const r of g.rows||[]){const n=r[0];let a=agg.get(n);if(!a){a={n,noc:new Set(),G:0,S:0,B:0,games:new Set(),sports:new Set(),events:new Set(),years:[]};agg.set(n,a)}
    a.noc.add(r[1]);a[r[3]]++;a.games.add(games);a.years.push(yr);const ev=(g.events||[])[r[2]]||[];if(ev[0])a.sports.add(ev[0]);a.events.add(games+'|'+r[2])}}
  OLY.agg=agg;OLY.last=Math.max(...Object.keys(OLY.store).map(k=>parseInt(k,10)))},
 kinds:{athletes:{label:'Medallists',
  list(){return [...(OLY.agg||new Map()).values()].sort((a,b)=>(b.G*1e6+b.S*1e3+b.B)-(a.G*1e6+a.S*1e3+a.B)||a.n.localeCompare(b.n)).map(a=>({id:a.n,name:a.n,sub:[...a.noc].join('/')+' · '+(a.G+a.S+a.B)+' medals'}))},
  defaults:['Michael Phelps','Larysa Latynina'],
  profile(n){const a=(OLY.agg||new Map()).get(n);if(!a)return null;const ys=a.years.slice().sort((x,y)=>x-y),tot=a.G+a.S+a.B;
   return {id:n,name:n,sub:[...a.noc].join(' / ')+' · '+[...a.sports].slice(0,3).join(', '),link:'olympics.html?athlete='+encodeURIComponent(n),linkLabel:'Open in the Olympic archive',
    metrics:[M('Identity','Country code (NOC)',[...a.noc].join(' / ')),M('Medals','Gold',a.G,{b:'high'}),M('Medals','Silver',a.S,{b:'high'}),M('Medals','Bronze',a.B,{b:'high'}),M('Medals','Total medals',tot,{b:'high'}),
     M('Games','Games with a medal',a.games.size,{b:'high'}),M('Games','First medal Games',ys[0]),M('Games','Latest medal Games',ys[ys.length-1]),M('Games','Medal events',a.events.size,{b:'high'}),M('Games','Sports',[...a.sports].join(', ')||null),
     M('Results','Appearances without a medal',null,{missing:true}),M('Results','Personal bests',null,{missing:true})],
    scope:'Only medals in the site’s archive are counted (Games up to '+OLY.last+'); relay and team medals count once per athlete per event. Games not yet in the archive are not counted.'}}}}};

/* WRC and Tour de France: title-based, own sport only */
function titleSport(label,icon,rowsName,nameKey,extra){return {label,icon,scope:label+' only.',async ready(){await need([[rowsName,'sports-data'+(rowsName==='WRC_CHAMPIONS'?'':'-2')+'.js']])},
 kinds:{athletes:{label:'Champions',list(){return [...new Set((G(rowsName)||[]).map(r=>r[nameKey]).filter(Boolean))].sort().map(n=>({id:n,name:n,sub:''}))},defaults:extra.d,
  profile(n){const r=(G(rowsName)||[]).filter(x=>x[nameKey]===n),ys=r.map(x=>x.year);return {id:n,name:n,sub:String((r[0]||{}).country||'').toUpperCase(),link:'sports.html?sport='+extra.k+'&athlete='+encodeURIComponent(n),linkLabel:'Open full profile',
   metrics:[M('Identity','Country',String((r[0]||{}).country||'').toUpperCase()||null),M('Titles',extra.t,r.length,{b:'high'}),M('Titles','Title years',ys.join(', ')||null),M('Titles','First title',ys[0]||null,{b:'low'}),M('Titles','Latest title',ys[ys.length-1]||null),
    M('Results','Stage / event wins',null,{missing:true}),M('Reliability',extra.dnf,null,{missing:true,b:'low'})],scope:'Only championship titles held in the archive are compared.'}}}}}}
SP.wrc=titleSport('World Rally Championship','🚙','WRC_CHAMPIONS','driver',{d:['Sébastien Loeb','Sébastien Ogier'],k:'wrc',t:'World Rally titles',dnf:'Retirements'});
SP.tdf=titleSport('Tour de France','🚴','TDF_WINNERS','rider',{d:['Tadej Pogačar','Jonas Vingegaard'],k:'tdf',t:'Tour de France wins',dnf:'Abandons'});

/* Tennis: Grand Slam singles titles by player, and the four Grand Slams (tennis only) */
SP.tennis={label:'Tennis',icon:'🎾',scope:'Tennis only: Grand Slam singles titles by player, or the four Grand Slam tournaments. Rankings and match records are outside this archive.',
 async ready(){await need([['LLL_TENNIS','tennis-data.js']])},
 kinds:{
  athletes:{label:'Players',
   list(){const D=G('LLL_TENNIS');return D?D.players.map(p=>({id:p[0],name:p[0],sub:p[1]+' · '+p[2]})).sort((a,b)=>a.name.localeCompare(b.name)):[]},
   defaults:['Novak Djokovic','Rafael Nadal'],
   profile(n){const D=G('LLL_TENNIS'),p=D&&D.players.find(x=>x[0]===n);if(!p)return null;
    return {id:n,name:n,sub:p[1]+' · '+p[2],link:'tennis.html',linkLabel:'Open the tennis room',
     metrics:[M('Identity','Tour',p[1]),M('Identity','Country',p[2]),
      M('Grand Slam singles titles','Australian Open',p[3],{b:'high'}),M('Grand Slam singles titles','French Open',p[4],{b:'high'}),M('Grand Slam singles titles','Wimbledon',p[5],{b:'high'}),M('Grand Slam singles titles','US Open',p[6],{b:'high'}),
      M('Grand Slam singles titles','Total Grand Slam singles titles',p[3]+p[4]+p[5]+p[6],{b:'high'}),
      M('Rankings','Weeks at No. 1',null,{missing:true,b:'high'}),M('Record','Career match record',null,{missing:true})],
     scope:'Grand Slam singles titles through the '+D.asOf+'. Players from different tours can be compared on titles.'}}},
  slams:{label:'Grand Slams',
   list(){const D=G('LLL_TENNIS');return D?D.slams.map(s=>({id:s.id,name:s.name,sub:s.surface+' · '+s.city})):[]},
   defaults:['wim','rg'],
   profile(id){const D=G('LLL_TENNIS'),s=D&&D.slams.find(x=>x.id===id);if(!s)return null;
    return {id:s.id,name:s.name,sub:s.surface+' · '+s.city,link:'tennis.html#slam-'+s.id,linkLabel:'Open this Grand Slam',
     metrics:[M('Tournament','Founded',s.founded,{b:'low'}),M('Tournament','Surface',s.surface),M('Tournament','City',s.city),M('Tournament','Venue',s.venue),
      M('Records','Men’s singles titles leader',s.menLeader),M('Records','Women’s singles titles leader',s.womenLeader),
      M('2026 champions','Men’s singles',s.champ2026[0]),M('2026 champions','Women’s singles',s.champ2026[1])],scope:'The four Grand Slam tournaments.'}}}}};

/* World Boxing Championship (WBC): boxers and divisions, boxing only */
const bxRec=r=>{const m=/^(\d+)-(\d+)(?:-(\d+))?/.exec(r||'');return m?{w:+m[1],l:+m[2],d:m[3]!=null?+m[3]:null}:null};
SP.boxing={label:'World Boxing (WBC)',icon:'🥊',scope:'World Boxing Council (WBC) only — boxers and divisions. Records, reach and stance appear only where sourced.',
 async ready(){await need([['LLL_BOXING','boxing-data.js'],['LLL_WBC_HISTORY','wbc-history-data.js'],['LLL_WBC_PROFILES','wbc-history-profiles.js']])},
 kinds:{
  athletes:{label:'Boxers',
   list(){const B=G('LLL_BOXING')||{boxers:{}};return Object.keys(B.boxers).sort((a,b)=>a.localeCompare(b)).map(n=>{const p=B.boxers[n],d=B.divOf(p.div);return {id:n,name:n,sub:d.name+' · '+(B.roles[p.role]||'')}})},
   defaults:['Naoya Inoue','William Zepeda'],
   profile(n){const B=G('LLL_BOXING')||{boxers:{}},p=B.boxers[n];if(!p)return null;const d=B.divOf(p.div),r=bxRec(p.rec),ex=extras('boxing',n);
    return {id:n,name:n,sub:d.name+' · '+(B.roles[p.role]||''),link:'boxing-championship.html?boxer='+encodeURIComponent(n),linkLabel:'Open full boxer profile',
     metrics:[
      M('Identity','Nationality',p.country||null,{missing:!p.country}),M('Identity','Division',d.name),...(B.reigns&&B.reigns[n]?[M('Titles','WBC reigns',B.reigns[n].length,{b:'high'}),M('Titles','WBC title defences',B.reigns[n].every(x=>x.def!=null)?B.reigns[n].reduce((a,x)=>a+x.def,0):null,{b:'high',missing:!B.reigns[n].every(x=>x.def!=null)}),M('Titles','First WBC year',B.reigns[n][0].start)]:[]),M('Identity','Upper weight limit (lb)',d.lb,{b:null,t:d.lb==null?'Unlimited (over 224)':d.lb+' lb'}),
      M('Identity','Upper weight limit (kg)',d.kg,{b:null,t:d.kg==null?'Unlimited (over 101.6)':d.kg.toFixed(1)+' kg'}),
      M('Championship','WBC status',B.roles[p.role]||null),M('Championship','Status basis',p.since||null),M('Championship','WBC division number (of 18)',d.n,{b:null}),
      M('Record','Wins',r?r.w:null,{b:'high',missing:!r}),M('Record','Losses',r?r.l:null,{b:'low',missing:!r}),M('Record','Knockouts',N(p.kos),{b:'high',missing:p.kos==null}),
      M('Record','Knockout rate (% of wins)',r&&p.kos!=null?pct(p.kos,r.w):null,{b:'high',missing:!(r&&p.kos!=null),t:r&&p.kos!=null?pct(p.kos,r.w)+'%':null}),
      M('Record','Draws',r&&r.d!=null?r.d:null,{b:null,missing:!(r&&r.d!=null)}),
      M('Career','Title defences',N(ex.defences),{b:'high',missing:ex.defences==null}),M('Career','Rounds boxed',N(ex.rounds),{b:'high',missing:ex.rounds==null}),
      M('Physical','Reach (cm)',N(ex.reach),{b:'high',missing:ex.reach==null}),M('Physical','Height (cm)',N(ex.height),{b:null,missing:ex.height==null}),M('Physical','Stance',ex.stance||null,{missing:!ex.stance})
     ],scope:'Only sourced figures are compared; a blank row means the figure is not in the archive, not zero. Boxers in different divisions can be compared, but the divisions are different weights.'}}},
  divisions:{label:'Divisions',
   list(){const B=G('LLL_BOXING')||{divisions:[]};return B.divisions.map(d=>({id:d.key,name:d.name,sub:(d.lb==null?'Unlimited':d.lb+' lb')+' · no. '+d.n}))},
   defaults:['flyweight','heavyweight'],
   profile(id){const B=G('LLL_BOXING')||{divisions:[],boxers:{}},d=B.divisions.find(x=>x.key===id);if(!d)return null;const hold=Object.values(B.boxers).filter(p=>p.div===id);
    return {id,name:d.name,sub:(d.lb==null?'Over 224 lb · unlimited':d.lb+' lb')+' · '+(d.kg==null?'over 101.6 kg':d.kg.toFixed(1)+' kg'),link:'boxing-championship.html#div-'+id,linkLabel:'Open the division',
     metrics:[
      M('Weight','Division number (of 18)',d.n,{b:null}),M('Weight','Upper limit (lb)',d.lb,{b:null,t:d.lb==null?'Unlimited (over 224)':d.lb+' lb'}),M('Weight','Upper limit (kg)',d.kg,{b:null,t:d.kg==null?'Unlimited (over 101.6)':d.kg.toFixed(1)+' kg'}),
      M('Weight','Also known as',d.aka||null),
      M('WBC title','Champion',d.champ||'Vacant'),M('WBC title','Champion’s nation',(B.boxers[d.champ]||{}).country||null,{missing:!(B.boxers[d.champ]||{}).country}),
      M('WBC title','Interim holders',(d.interim||[]).length,{b:null}),M('WBC title','Interim holder(s)',(d.interim||[]).join(' · ')||'None listed'),
      M('WBC title','Champion in recess',(d.recess||[]).join(' · ')||'None listed'),
      M('History','Notable former champions listed',(d.notable||[]).length,{b:null}),M('History','Notable former champions',(d.notable||[]).join(' · ')||null),
      M('Archive','Boxer profiles in the Lab',hold.length,{b:null})
     ],scope:'Division facts are the WBC weight limits and a source-dated champion snapshot; notable former champions are a selection, not a full lineage.'}}}
 }};

/* ───────────────────────────── RENDERING ───────────────────────────── */
const css=n=>'lll-cmp-'+n;
function build(root){
 const mode=root.dataset.lllCompare||'countries';
 const urlSport=({f1:'f1',moto:'moto',motogp:'moto',boxing:'boxing',wbc:'boxing',pl:'football','premier-league':'football',football:'football',nba:'basketball',mlb:'baseball',nfl:'nfl',wrc:'wrc',tdf:'tdf',olympics:'olympics',worldcup:'worldcup',tennis:'tennis',cricket:'cricket',chess:'chess',laliga:'laliga','la-liga':'laliga',bundesliga:'bundesliga',seriea:'seriea',ligue1:'ligue1'})[new URLSearchParams(location.search).get('sport')||''];
 const locked=mode!=='sports'&&mode!=='countries'?mode:(urlSport||null);
 const state={sport:locked||(mode==='sports'?'f1':null),kind:null,a:'',b:''};
 const excl=(root.dataset.lllExclude||'').split(/[ ,]+/);const sportKeys=Object.keys(SP).filter(k=>!excl.includes(k));
 const firstKind=sp=>{const ks=Object.keys(SP[sp].kinds);return root.dataset.lllKind&&ks.includes(root.dataset.lllKind)?root.dataset.lllKind:ks[0]};
 root.classList.add(css('root'));
 root.innerHTML='<div class="'+css('head')+'"><span class="eyebrow">COMPARE MODE</span><h2 id="'+css('title')+'"></h2><p class="'+css('scope')+'"></p></div>'+
  '<div class="'+css('bar')+'"><label class="'+css('sport')+'" hidden>Sport <select aria-label="Sport"></select></label><div class="'+css('kinds')+'" role="tablist" aria-label="What to compare"></div></div>'+
  '<div class="'+css('pick')+'"><label>Side A<input type="text" class="a" list="" autocomplete="off" spellcheck="false" placeholder="Type to search…"></label>'+
  '<button type="button" class="swap" title="Swap A and B" aria-label="Swap A and B">⇄</button>'+
  '<label>Side B<input type="text" class="b" list="" autocomplete="off" spellcheck="false" placeholder="Type to search…"></label>'+
  '<button type="button" class="rand" title="Random pair">🎲 Random</button><button type="button" class="mates" title="Two entries recorded under the same team or club (in historical lists they can be from different eras)" hidden>🤝 Same team</button><button type="button" class="rivals" title="Two entries recorded under different teams or clubs" hidden>⚔️ Different teams</button></div>'+
  '<datalist class="dla"></datalist><datalist class="dlb"></datalist><p class="'+css('status')+'" role="status" aria-live="polite"></p><div class="'+css('out')+'"></div>';
 const $=s=>root.querySelector(s);
 const uid=Math.random().toString(36).slice(2,7);$('.dla').id='dla'+uid;$('.dlb').id='dlb'+uid;$('.a').setAttribute('list','dla'+uid);$('.b').setAttribute('list','dlb'+uid);
 const def=()=>mode==='countries'?Countries:SP[state.sport];
 let list=[],byName=new Map();
 const kindDef=()=>def().kinds[state.kind];
 const find=txt=>{const t=String(txt).trim().lllFold();if(!t)return null;return byName.get(t)||list.find(x=>x.name.lllFold()===t)||list.find(x=>x.name.lllFold().startsWith(t))||null};
 async function refreshKind(){
  const d=def();$('.'+css('out')).innerHTML='<p class="'+css('loading')+'">Loading the archive…</p>';
  try{await load('sports-stat-extras-2026.js')}catch(e){}
  try{await d.ready()}catch(e){}
  list=kindDef().list();byName=new Map(list.map(x=>[x.name.lllFold(),x]));
  const opts=list.slice(0,4000).map(x=>'<option value="'+E(x.name)+'">'+E(x.sub||'')+'</option>').join('');
  $('.dla').innerHTML=opts;$('.dlb').innerHTML=opts;
  const k=kindDef(),df=k.defaults||(mode==='countries'?['jp','kr']:[]);
  const pick=v=>{const x=list.find(i=>i.id===v||i.name===v);return x?x.name:''};
  const first=list[0]||{},other=list.find(x=>x.sub&&first.sub&&x.sub!==first.sub)||list[1]||{};$('.a').value=pick(df[0])||first.name||'';$('.b').value=pick(df[1])||other.name||'';
  const teamed=list.filter(x=>x.team);$('.mates').hidden=$('.rivals').hidden=!(teamed.length>1&&teamed.some(x=>teamed.some(y=>y!==x&&y.team===x.team)));
  paint();
 }
 function head(){
  const d=def();
  $('#'+css('title')).textContent=mode==='countries'?'Compare two countries':(root.dataset.lllKind==='athletes'?'Compare athletes within ':'Compare within ')+d.label;
  $('.'+css('scope')).textContent=mode==='countries'?'Side-by-side facts for any two of the 195 catalogue countries: land area, continent, capital, population, GDP and more.':d.scope+' Different sports are never mixed.';
  const ks=Object.keys(d.kinds);const kb=$('.'+css('kinds'));
  kb.innerHTML=ks.length>1?ks.map(k=>'<button type="button" role="tab" aria-selected="'+(k===state.kind)+'" data-k="'+k+'" class="'+(k===state.kind?'on':'')+'">'+E(d.kinds[k].label)+'</button>').join(''):'';
  kb.hidden=ks.length<2||!!root.dataset.lllKind;
 }
 function paint(){
  const out=$('.'+css('out')),st=$('.'+css('status'));head();
  const A=find($('.a').value),B=find($('.b').value);
  if(!A||!B){st.textContent='Choose two entries from the list to compare.';out.innerHTML='';return}
  const k=kindDef(),pa=k.profile(A.id),pb=k.profile(B.id);
  if(!pa||!pb){st.textContent='That entry has no record in this archive yet.';out.innerHTML='';return}
  st.textContent=A.id===B.id?'Same entry on both sides — pick two different ones for a head-to-head.':'Comparing '+pa.name+' with '+pb.name+'.';
  const card=(p,s)=>'<article class="'+css('card')+'"><small>'+s+'</small><h3>'+(p.flag?E(p.flag)+' ':'')+E(p.name)+'</h3><p class="sub">'+E(p.sub||'')+'</p>'+(p.intro?'<p class="intro">'+E(p.intro)+'</p>':'')+'<a class="go" href="'+E(p.link)+'">'+E(p.linkLabel||'Open profile')+' ↗</a></article>';
  let groups=[],last=null,wa=0,wb=0;
  pa.metrics.forEach((m,i)=>{const n=pb.metrics[i];if(!n)return;if(m.g!==last){groups.push({g:m.g,rows:[]});last=m.g}
   const va=N(m.v),vb=N(n.v);let ca='',cb='';
   if(m.b&&va!=null&&vb!=null&&!m.missing&&!n.missing&&typeof m.v==='number'&&typeof n.v==='number'){
    if(va===vb){ca=cb='tie'}else{const aw=m.b==='high'?va>vb:va<vb;ca=aw?'win':'';cb=aw?'':'win';aw?wa++:wb++}}
   const cell=x=>x.v==null||x.missing?'<span class="'+css('na')+'">'+(x.nt||NS)+'</span>':E(x.t!=null?x.t:x.v);
   const bar=(()=>{if(!m.b||va==null||vb==null||m.missing||n.missing||typeof m.v!=='number')return['',''];const mx=Math.max(Math.abs(va),Math.abs(vb))||1;return['<i style="width:'+Math.round(100*Math.abs(va)/mx)+'%"></i>','<i style="width:'+Math.round(100*Math.abs(vb)/mx)+'%"></i>']})();
   groups[groups.length-1].rows.push('<tr><td class="'+ca+'">'+cell(m)+(m.r?'<em>'+E(m.r)+'</em>':'')+bar[0]+'</td><th scope="row">'+E(m.l)+(m.n?'<small>'+E(m.n)+'</small>':'')+'</th><td class="'+cb+'">'+cell(n)+(n.r?'<em>'+E(n.r)+'</em>':'')+bar[1]+'</td></tr>')});
  const tally=(wa||wb)?'<p class="'+css('tally')+'"><b>'+E(pa.name)+'</b> leads '+wa+' measured row'+(wa===1?'':'s')+' · <b>'+E(pb.name)+'</b> leads '+wb+'. Leads are shown only where both sides have a recorded number; “lower is better” rows (such as best finish or DNFs) reward the smaller value.</p>':'';
  /* Season vs all-time snapshot (every sport): current-season rows next to all-time title / win rows */
  const isSeason=m=>/^(2026|2025|season)/i.test(m.g)||/(2026|this season|current season)/i.test(m.l);
  const isAll=m=>!isSeason(m)&&/(titles?\b|world championships|championships|\bwins\b|podiums|race starts|career points|gold|total medals|appearances|grand prix wins|grand slam singles titles|career match record)/i.test(m.l)&&!/year|latest|first|lost|rate|defences|reigns|previous teams|honours/i.test(m.l);
  const pick=(f,max)=>{const rows=[];pa.metrics.forEach((m,i)=>{const n=pb.metrics[i];if(n&&f(m)&&rows.length<max)rows.push([m,n])});return rows};
  const srow=(m,n)=>{const cell=x=>x.v==null||x.missing?'<span class="'+css('na')+'">'+(x.nt||NS)+'</span>':E(x.t!=null?x.t:x.v);return '<tr><td>'+cell(m)+'</td><th scope="row">'+E(m.l)+'</th><td>'+cell(n)+'</td></tr>'};
  const NORM=x=>String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b(fc|afc|cf|ac|as|sc|the)\b/g,'').replace(/[^a-z0-9]/g,'');
  const standOf=name=>{const S=window.LLL_STANDINGS_2026;if(!S)return null;const t=NORM(name);if(t.length<4)return null;if(/\(/.test(name))return null;const hit=n=>NORM(n)===t;for(const lg of Object.keys(S.football||{})){const r=(S.football[lg].rows||[]).find(x=>hit(x[0]));if(r)return {lg:S.football[lg].name,asOf:S.asOf,f:r}}const nb=S.nba;if(nb){const r=[].concat(nb.east||[],nb.west||[]).find(x=>hit(x[0]));if(r)return {lg:nb.name,asOf:S.asOf,n:r}}return null};
  if(!window.LLL_STANDINGS_2026&&!window.__lllStandReq){window.__lllStandReq=1;load('standings-2026-27.js').then(()=>{try{paint()}catch(e){}}).catch(()=>{})}
  const sa=standOf(pa.name),sb=standOf(pb.name),extra=[];
  if(sa||sb){const kind=(sa||sb).f?'f':'n';const row=(lab,fa,fb)=>'<tr><td>'+(fa==null?'<span class="'+css('na')+'">'+NS+'</span>':fa)+'</td><th scope="row">'+lab+'</th><td>'+(fb==null?'<span class="'+css('na')+'">'+NS+'</span>':fb)+'</td></tr>';const g=(o,i)=>o&&o[kind==='f'?'f':'n']?o[kind==='f'?'f':'n'][i]:null;
   if(kind==='f'){extra.push(row('Played ('+E((sa||sb).lg)+' 2026–27)',g(sa,1),g(sb,1)),row('Wins',g(sa,2),g(sb,2)),row('Draws',g(sa,3),g(sb,3)),row('Losses',g(sa,4),g(sb,4)),row('Points',g(sa,7),g(sb,7)))}
   else{extra.push(row('Wins (NBA 2026–27 regular season)',g(sa,1),g(sb,1)),row('Losses',g(sa,2),g(sb,2)))}
   extra.push('<tr><td colspan="3"><small>Standings fetched '+E((sa||sb).asOf)+', mid-season; clubs have played different numbers of matches. Source and note are on the championship page.</small></td></tr>')}
  const sea=pick(isSeason,8).filter(r=>!/drivers$|line-up|team$|brand$|constructors’ place|motorcycle|riders$/i.test(r[0].l)),all=pick(isAll,8);
  const snapshot='<div class="'+css('wrap')+' lll-cmp-snap"><table class="'+css('table')+'"><caption>Current season and all-time, side by side</caption><thead><tr><th scope="col">'+E(pa.name)+'</th><th scope="col">Measure</th><th scope="col">'+E(pb.name)+'</th></tr></thead><tbody><tr class="grp"><th colspan="3" scope="colgroup">Current season</th></tr>'+((sea.length||extra.length)?sea.map(r=>srow(r[0],r[1])).join('')+extra.join(''):'<tr><td colspan="3"><span class="'+css('na')+'">Current-season wins, points and record for this championship: '+NS+'</span></td></tr>')+'</tbody><tbody><tr class="grp"><th colspan="3" scope="colgroup">All-time titles and career wins</th></tr>'+(all.length?all.map(r=>srow(r[0],r[1])).join(''):'<tr><td colspan="3"><span class="'+css('na')+'">All-time titles and career wins for this championship: '+NS+'</span></td></tr>')+'</tbody></table></div>';
  out.innerHTML='<div class="'+css('cards')+'">'+card(pa,'Side A')+'<div class="vs" aria-hidden="true">VS</div>'+card(pb,'Side B')+'</div>'+snapshot+tally+
   '<div class="'+css('wrap')+'" tabindex="0"><table class="'+css('table')+'"><caption class="sr">'+E(pa.name)+' compared with '+E(pb.name)+'</caption><thead><tr><th scope="col">'+E(pa.name)+'</th><th scope="col">Measure</th><th scope="col">'+E(pb.name)+'</th></tr></thead>'+
   groups.map(g=>'<tbody><tr class="grp"><th colspan="3" scope="colgroup">'+E(g.g)+'</th></tr>'+g.rows.join('')+'</tbody>').join('')+'</table></div>'+(pa.scope?'<p class="'+css('note')+'">'+E(pa.scope)+'</p>':'');
 }
 // wiring
 const sel=$('.'+css('sport')+' select');
 if(mode==='sports'&&!locked){$('.'+css('sport')).hidden=false;sel.innerHTML=sportKeys.map(k=>'<option value="'+k+'">'+SP[k].icon+' '+E(SP[k].label)+'</option>').join('');sel.value=state.sport;
  sel.addEventListener('change',()=>{state.sport=sel.value;state.kind=firstKind(state.sport);refreshKind()})}
 if(mode==='sports'&&locked){root.dataset.lllCompare=locked}
 if(mode==='countries')state.kind='countries';else state.kind=firstKind(state.sport);
 $('.'+css('kinds')).addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;state.kind=b.dataset.k;refreshKind()});
 ['.a','.b'].forEach(s=>{$(s).addEventListener('change',paint);$(s).addEventListener('input',()=>{if(find($(s).value)&&byName.has($(s).value.trim().lllFold()))paint()});$(s).addEventListener('focus',e=>e.target.select())});
 $('.swap').addEventListener('click',()=>{const t=$('.a').value;$('.a').value=$('.b').value;$('.b').value=t;paint()});
 const pickPair=(a,b)=>{$('.a').value=a.name;$('.b').value=b.name;paint()};
 $('.mates').addEventListener('click',()=>{const g=new Map();list.filter(x=>x.team).forEach(x=>{if(!g.has(x.team))g.set(x.team,[]);g.get(x.team).push(x)});const ok=[...g.values()].filter(v=>v.length>1);if(!ok.length)return;const v=ok[Math.floor(Math.random()*ok.length)];const i=Math.floor(Math.random()*v.length);pickPair(v[i],v[(i+1+Math.floor(Math.random()*(v.length-1)))%v.length])});
 $('.rivals').addEventListener('click',()=>{const t=list.filter(x=>x.team);if(t.length<2)return;const a=t[Math.floor(Math.random()*t.length)];const o=t.filter(x=>x.team!==a.team);if(!o.length)return;pickPair(a,o[Math.floor(Math.random()*o.length)])});
 $('.rand').addEventListener('click',()=>{if(list.length<2)return;const i=Math.floor(Math.random()*list.length);let j=Math.floor(Math.random()*list.length);if(j===i)j=(j+1)%list.length;$('.a').value=list[i].name;$('.b').value=list[j].name;paint()});
 refreshKind();
 root.__lllCompare={state,paint};
}
function init(){document.querySelectorAll('[data-lll-compare]').forEach(r=>{if(!r.__lllCompare)build(r)})}
window.LLL_COMPARE={init,SPORTS:SP,COUNTRIES:Countries};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
