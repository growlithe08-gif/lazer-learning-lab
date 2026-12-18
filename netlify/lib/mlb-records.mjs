/* Official MLB IDs are prefixed so they cannot be mistaken for ESPN athlete IDs. */
const ROOT='https://statsapi.mlb.com/api/v1';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^oaklandathletics$/,'athletics');
const label=s=>({rbi:'Runs Batted In',avg:'Batting Average',obp:'On-base Percentage',slg:'Slugging Percentage',ops:'OPS',era:'ERA',whip:'WHIP'}[s]||s.replace(/([a-z])([A-Z0-9])/g,'$1 $2').replace(/^./,c=>c.toUpperCase()));
const metrics=(stat,scope)=>Object.entries(stat||{}).filter(([k,v])=>k!=='age'&&v!=null&&typeof v!=='object').map(([k,v])=>({label:label(k),value:String(v),scope}));
export async function readMlbTeam(name,json,fetcher){
 const directory=await json(ROOT+'/teams?sportId=1',fetcher);
 const hits=(directory.teams||[]).filter(t=>[t.name,t.teamName,t.shortName,t.abbreviation].some(n=>norm(n)===norm(name)));
 if(hits.length!==1)throw Error('A unique current MLB team was not found');const team=hits[0];
 const rosterUrl=ROOT+`/teams/${team.id}/roster?rosterType=40Man&hydrate=person`;
 const historyUrl=ROOT+`/teams/${team.id}/stats?stats=yearByYear&group=pitching&gameType=R&sportIds=1`;
 const [roster,historyResult]=await Promise.allSettled([json(rosterUrl,fetcher),json(historyUrl,fetcher)]);
 if(roster.status!=='fulfilled'||!roster.value.roster?.length)throw Error('Official roster unavailable');
 const players=roster.value.roster.map(r=>({id:'mlb-'+r.person.id,name:r.person.fullName,born:r.person.birthDate||null,number:r.jerseyNumber??r.person.primaryNumber??null,position:r.position?.name||r.person.primaryPosition?.name||null,height:r.person.height||null,weight:r.person.weight??null,source:'https://statsapi.mlb.com'+r.person.link}));
 const years=historyResult.status==='fulfilled'?(historyResult.value.stats||[]).find(s=>s.type?.displayName==='yearByYear'&&s.group?.displayName==='pitching')?.splits||[]:[];
 const unique=years.length&&new Set(years.map(s=>s.season)).size===years.length;
 const latest=[...years].sort((a,b)=>Number(b.season)-Number(a.season))[0];const rows=latest?metrics(latest.stat,latest.season+' · regular season · pitching/team record'):[];
 if(unique){const scope=`Franchise database history ${years[0].season}–${latest.season} · regular season; includes predecessor locations and names`;for(const k of ['wins','losses','gamesPlayed'])if(years.every(s=>Number.isFinite(s.stat?.[k])))rows.push({label:label(k),value:String(years.reduce((n,s)=>n+s.stat[k],0)),scope});rows.push({label:'Recorded seasons',value:String(years.length),scope});}
 return {schemaVersion:1,sport:'mlb',provider:'MLB StatsAPI',team:{id:String(team.id),name:team.name,firstYear:null},source:rosterUrl,statisticsSource:historyUrl,fetchedAt:new Date().toISOString(),season:latest?.season||null,rosterScope:'Official MLB 40-man roster at retrieval. This is not the 26-man active roster or a match lineup; vacant places can make the list shorter than 40.',players,metrics:rows,statisticsAvailable:rows.length>0};
}
export async function readMlbAthlete(id,json,fetcher){
 const playerId=id.replace(/^mlb-/,'');if(!/^\d{1,12}$/.test(playerId))throw Error('Invalid MLB player');
 const source=ROOT+'/people/'+playerId;
 const [bio,stats]=await Promise.allSettled([json(source,fetcher),json(source+'/stats?stats=yearByYear,career&group=hitting,pitching',fetcher)]);
 const b=bio.status==='fulfilled'?bio.value.people?.[0]:null;if(!b?.fullName)throw Error('Official player bio unavailable');
 const all=stats.status==='fulfilled'?stats.value.stats||[]:[],rows=[],history=new Map(),seasonStatistics=[];
 for(const group of all){const category=group.group?.displayName||'Statistics',splits=(group.splits||[]).filter(s=>(!s.gameType||s.gameType==='R')&&(!s.sport?.id||s.sport.id===1));
  if(group.type?.displayName==='career'){for(const split of splits)rows.push(...metrics(split.stat,'Career · regular season · '+category));}
  if(group.type?.displayName==='yearByYear'){
   const keys=[...new Set(splits.flatMap(s=>Object.keys(s.stat||{})))].filter(k=>k!=='age');
   seasonStatistics.push({category:'Regular season · '+category,labels:keys.map(label),rows:splits.map(s=>({season:s.season,team:s.team?.name||'Combined teams / not supplied',values:keys.map(k=>s.stat?.[k]==null?'Not supplied':String(s.stat[k]))}))});
   for(const s of splits){if(!s.team?.name)continue;const key=String(s.team.id);if(!history.has(key))history.set(key,{name:s.team.name,seasons:[]});if(!history.get(key).seasons.includes(s.season))history.get(key).seasons.push(s.season);}
  }
 }
 return {schemaVersion:1,sport:'mlb',id,name:b.fullName,born:b.birthDate||null,number:b.primaryNumber??null,position:b.primaryPosition?.name||null,team:b.currentTeam?.name||null,fetchedAt:new Date().toISOString(),provider:'MLB StatsAPI',source,metrics:rows,seasonStatistics,teamHistory:[...history.values()],historyStatus:'MLB teams with recorded regular-season appearances. Minor leagues, unplayed contracts and postseason are excluded. Pitcher wins are not team wins; batting averages and innings retain the source notation.'};
}
