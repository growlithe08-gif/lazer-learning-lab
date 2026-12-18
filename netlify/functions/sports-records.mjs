/* Read-only provider adapter. Team/athlete IDs are resolved from the provider;
 * no arbitrary upstream URL is accepted. Historical museum datasets stay local. */
import {readMlbTeam,readMlbAthlete} from '../lib/mlb-records.mjs';
const SPORTS={nba:['basketball','nba'],mlb:['baseball','mlb'],nfl:['football','nfl'],pl:['soccer','eng.1']};
const cache=new Map(),TTL=15*60*1000;
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(fc|afc)\b/g,'').replace(/[^a-z0-9]/g,'');
const ALIASES={'laclippers':'losangelesclippers','athletics':'athletics','brighton':'brightonhovealbion','newcastle':'newcastleunited','tottenham':'tottenhamhotspur','nottinghamforest':'nottinghamforest','wolves':'wolverhamptonwanderers','bournemouth':'bournemouth','leeds':'leedsunited','ipswich':'ipswichtown','coventry':'coventrycity','hull':'hullcity'};
async function json(url,fetcher){
 const old=cache.get(url);if(old&&Date.now()-old.time<TTL)return old.data;
 const r=await fetcher(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(7000)});
 if(!r.ok)throw Error('Provider returned '+r.status);const data=await r.json();cache.set(url,{time:Date.now(),data});
 if(cache.size>350)cache.delete(cache.keys().next().value);return data;
}
export function rosterPlayers(data){
 const found=new Map();
 function walk(rows){for(const entry of rows||[]){if(entry.items){walk(entry.items);continue}const a=entry.athlete||entry;
  if(!a.id||!(a.fullName||a.displayName))continue;
  found.set(String(a.id),{id:String(a.id),name:a.fullName||a.displayName,born:a.dateOfBirth||a.birthDate||null,position:a.position?.displayName||a.position?.name||a.position?.abbreviation||null,number:a.jersey??null,height:a.displayHeight||null,weight:a.displayWeight||null,age:a.age??null,experience:a.experience?.years??null,source:a.links?.find(l=>l.rel?.includes('playercard'))?.href||null});
 }}walk(data.athletes||data.roster||[]);return [...found.values()];
}
export function metricRows(data){
 const result=[];const add=(label,value,scope)=>{if(label&&value!=null&&value!==''&&typeof value!=='object')result.push({label:String(label),value:String(value),scope});};
 for(const split of data.team?.record?.items||data.record?.items||[]){for(const s of split.stats||[])add(s.displayName||s.name,s.displayValue??s.value,split.description||split.type||'Team record');}
 const cats=data.results?.stats?.categories||data.statistics?.splits?.categories||data.splits?.categories||data.statistics?.categories||[];
 for(const c of cats)for(const s of c.stats||[])add(s.displayName||s.label||s.name,s.displayValue??s.value,c.displayName||c.name||'Provider statistics');
 // The athlete common API publishes career totals alongside parallel field labels.
 for(const c of data.categories||[]){const totals=c.totals||c.career?.statistics;if(!Array.isArray(totals))continue;
  const labels=c.displayNames||c.labels||c.names||[];totals.forEach((v,i)=>add(labels[i],v,'Career · '+(c.displayName||c.name||'Provider statistics')));}
 return result.filter((x,i,a)=>a.findIndex(y=>y.label===x.label&&y.scope===x.scope&&y.value===x.value)===i);
}
function sourceTeam(code,team){return team.links?.find(l=>l.rel?.includes('clubhouse'))?.href||`https://www.espn.com/${code==='pl'?'soccer':SPORTS[code][0]}/team/_/id/${team.id}`;}
export async function readTeam(code,name,fetcher=fetch){
 if(code==='mlb')return readMlbTeam(name,json,fetcher);
 if(!SPORTS[code])throw Error('Unsupported sport');const [sport,league]=SPORTS[code],root=`https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}`;
 const list=await json(root+'/teams?limit=1000',fetcher);const teams=(list.sports||[]).flatMap(s=>(s.leagues||[]).flatMap(l=>(l.teams||[]).map(t=>t.team||t)));
 const wanted=normalize(name),alias=ALIASES[wanted]||wanted;
 const hits=teams.filter(t=>[t.displayName,t.name,t.shortDisplayName,t.abbreviation,t.slug].some(n=>{const v=normalize(n);return v===wanted||v===alias||ALIASES[v]===alias}));
 if(hits.length!==1)throw Error('A unique current team was not found in this competition');const team=hits[0];
 const [r,d,st]=await Promise.allSettled([json(root+`/teams/${team.id}/roster`,fetcher),json(root+`/teams/${team.id}`,fetcher),json(root+`/teams/${team.id}/statistics`,fetcher)]);
 if(r.status!=='fulfilled')throw Error('Current roster could not be retrieved');
 const players=rosterPlayers(r.value);if(!players.length)throw Error('Provider returned an empty roster');
 const detail=d.status==='fulfilled'?d.value:{};const stats=st.status==='fulfilled'?metricRows(st.value):[];
 return {schemaVersion:1,sport:code,team:{id:String(team.id),name:team.displayName||team.name,firstYear:detail.team?.firstYearOfPlay||null},fetchedAt:new Date().toISOString(),provider:'ESPN',source:sourceTeam(code,team),season:r.value.season||detail.season||list.sports?.[0]?.leagues?.[0]?.season||null,rosterScope:'Provider roster at retrieval; may include reserve, injured or inactive players. A roster is not a match starting lineup.',players,metrics:[...metricRows(detail),...stats],statisticsAvailable:stats.length>0};
}
export async function readAthlete(code,id,fetcher=fetch){
 if(code==='mlb'&&/^mlb-\d{1,12}$/.test(id))return readMlbAthlete(id,json,fetcher);
 if(!SPORTS[code]||!/^\d{1,12}$/.test(id))throw Error('Invalid athlete');const [sport,league]=SPORTS[code];
 const root=`https://site.api.espn.com/apis/common/v3/sports/${sport}/${league}/athletes/${id}`;
 const [bio,stats]=await Promise.allSettled([json(root,fetcher),json(root+'/stats',fetcher)]);
 if(bio.status!=='fulfilled'&&stats.status!=='fulfilled')throw Error('Athlete statistics unavailable');
 const b=bio.status==='fulfilled'?bio.value.athlete||bio.value:{};
 const data=stats.status==='fulfilled'?stats.value:{},history=new Map(),seasonStatistics=[];
 for(const c of data.categories||[]){const labels=c.displayNames||c.labels||c.names||[];const rows=(c.statistics||[]).filter(r=>Array.isArray(r.stats)).map(r=>({season:String(r.season?.displayName||r.season?.year||'Not supplied'),team:data.teams?.[r.teamSlug]?.displayName||r.teamSlug||'Not supplied',values:r.stats.map(v=>v==null?'Not supplied':String(v))}));if(labels.length&&rows.length)seasonStatistics.push({category:c.displayName||c.name||'Statistics',labels,rows});}
 for(const c of data.categories||[])for(const row of c.statistics||[]){const team=data.teams?.[row.teamSlug];if(!team)continue;const key=String(team.id||row.teamSlug);if(!history.has(key))history.set(key,{name:team.displayName||team.name,seasons:[]});const season=row.season?.displayName||row.season?.year;if(season&&!history.get(key).seasons.includes(String(season)))history.get(key).seasons.push(String(season));}
 const metrics=metricRows(data);
 if(!metrics.length)for(const s of b.statsSummary?.statistics||[]){const value=s.displayValue??s.value;if(value!=null&&value!==''&&typeof value!=='object')metrics.push({label:s.displayName||s.name,value:String(value),scope:b.statsSummary.displayName||'Source season summary'});}
 return {schemaVersion:1,sport:code,id,name:b.displayName||b.fullName||null,born:b.dateOfBirth||b.birthDate||b.displayDOB||null,team:b.team?.displayName||b.team?.name||null,number:b.jersey??null,position:b.position?.displayName||b.position?.name||null,fetchedAt:new Date().toISOString(),provider:'ESPN',source:b.links?.find(l=>l.rel?.includes('playercard'))?.href||null,metrics,seasonStatistics,teamHistory:[...history.values()],historyStatus:'Teams and seasons in the returned statistics; this may omit earlier competitions or teams without recorded appearances. Current team is shown separately.'};
}
export const handler=async(event)=>{
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=900','X-Content-Type-Options':'nosniff'};
 if(event.httpMethod!=='GET')return {statusCode:405,headers,body:JSON.stringify({error:'GET required'})};
 const q=event.queryStringParameters||{},sport=q.sport;
 if(!SPORTS[sport]||(!q.athlete&&(!q.team||q.team.length>100))||(q.athlete&&!/^\d{1,12}$/.test(q.athlete)&&!(sport==='mlb'&&/^mlb-\d{1,12}$/.test(q.athlete))))return {statusCode:400,headers,body:JSON.stringify({error:'Choose a supported sport and valid team or athlete'})};
 try{const result=q.athlete?await readAthlete(sport,q.athlete):await readTeam(sport,q.team);return {statusCode:200,headers,body:JSON.stringify(result)};}
 catch{return {statusCode:503,headers:{...headers,'Cache-Control':'no-store'},body:JSON.stringify({error:'Current source data is unavailable. Historical museum records are unchanged.'})};}
};
