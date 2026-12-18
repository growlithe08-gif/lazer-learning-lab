/* Current team membership is separate from preserved championship histories. */
(()=>{'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const birthday=v=>v?(/^\d{4}-\d{2}-\d{2}/.test(String(v))?String(v).slice(0,10):String(v)):'Not provided by source';
const aliases={football:'pl','premier-league':'pl',basketball:'nba',baseball:'mlb',moto:'motogp'};
const cache=new Map(),members=new Map();let compareSerial=0;
const canonical=s=>aliases[s]||s;
const key=(s,n)=>canonical(s)+'|'+n;
function labelSeason(s){if(!s)return 'Season not supplied by source';if(typeof s==='string'||typeof s==='number')return String(s);return s.displayName||s.name||s.year||'Season not supplied by source';}
function sourceUrl(u){return typeof u==='string'&&/^https:\/\/([a-z0-9-]+\.)*(?:espn\.com|statsapi\.mlb\.com|nba\.com|mlb\.com|seahawks\.com|chiefs\.com|nfl\.com)\//i.test(u)?u:'';}
function metrics(rows){return rows?.length?'<div class="lll-stats">'+rows.map(r=>'<div class="lll-stat"><strong>'+esc(r.value)+'</strong><span>'+esc(r.label)+'</span><small>'+esc(r.scope)+'</small></div>').join('')+'</div>':'<p>Detailed statistics are not available from this response. Missing figures are not counted as zero.</p>';}
function seasonTables(groups){return (groups||[]).map(g=>'<details><summary>'+esc(g.category)+' · season records</summary><div class="lll-table-scroll"><table><thead><tr><th>Season</th><th>Team</th>'+g.labels.map(l=>'<th>'+esc(l)+'</th>').join('')+'</tr></thead><tbody>'+g.rows.map(r=>'<tr><th>'+esc(r.season)+'</th><td>'+esc(r.team)+'</td>'+g.labels.map((_,i)=>'<td>'+esc(r.values[i]??'Not supplied')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>').join('');}
async function request(sport,field,value){const id=[sport,field,value].join('|');if(cache.has(id))return cache.get(id);
 const task=(async()=>{const r=await fetch('/.netlify/functions/sports-records?sport='+encodeURIComponent(sport)+'&'+field+'='+encodeURIComponent(value),{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('Source unavailable');const d=await r.json();if(d.schemaVersion!==1||d.sport!==sport)throw Error('Unexpected source response');return d})();cache.set(id,task);try{return await task}catch(e){cache.delete(id);throw e}
}
function box(sport,team){return '<section class="lll-source-records" data-current-sport="'+esc(sport)+'" data-current-team="'+esc(team)+'"><h3>Current roster & season record</h3><p role="status">Retrieving current membership from the sports source…</p></section>';}
async function fill(el){
 if(el.dataset.started)return;el.dataset.started='true';el.setAttribute('aria-busy','true');
 const sport=canonical(el.dataset.currentSport),team=el.dataset.currentTeam;
 try{const d=await request(sport,'team',team);if(!el.isConnected)return;
  if(!Array.isArray(d.players)||!d.players.length)throw Error('No roster');
  for(const p of d.players){members.set(key(sport,p.name),{...p,team:d.team.name,provider:d.provider,source:d.source,fetchedAt:d.fetchedAt,season:d.season});}
  const source=sourceUrl(d.source);el.innerHTML='<h3>'+esc(d.team.name)+' · current roster</h3><p>'+esc(labelSeason(d.season))+' · retrieved '+esc(new Date(d.fetchedAt).toLocaleString())+'</p><p>'+esc(d.rosterScope)+'</p>'+
   '<div class="lll-table-scroll"><table><thead><tr><th>Athlete</th><th>Position</th><th>Number</th><th>Birthday</th></tr></thead><tbody>'+d.players.map(p=>'<tr><td><a href="sports.html?sport='+sport+'&athlete='+encodeURIComponent(p.name)+'&playerId='+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a></td><td>'+esc(p.position||'Not provided')+'</td><td>'+esc(p.number??'Not provided')+'</td><td>'+esc(birthday(p.born))+'</td></tr>').join('')+'</tbody></table></div>'+
   '<details><summary>Statistics and record scope</summary><p>Each figure retains its reported season, career or franchise scope. Regular-season wins are separate from championship titles in the historical dossier.</p>'+metrics(d.metrics)+(sourceUrl(d.statisticsSource)?'<a href="'+esc(d.statisticsSource)+'" target="_blank" rel="noopener noreferrer">Statistics source ↗</a>':'')+'</details>'+(d.team.firstYear?'<p>First year of play: '+esc(d.team.firstYear)+'</p>':'')+
   (source?'<p><a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">'+esc(d.provider)+' team source ↗</a></p>':'');
 }catch{if(el.isConnected){el.innerHTML='<h3>Current roster & season record</h3><p role="status">The current roster could not be retrieved. The names and results in the historical dossier remain dated archive records; they are not a verified current squad.</p><button type="button" data-roster-retry>Retry current source</button>';el.querySelector('button').addEventListener('click',()=>{delete el.dataset.started;cache.delete([sport,'team',team].join('|'));fill(el)})}}
 finally{el.removeAttribute('aria-busy')}
}
function scan(root=document){for(const el of root.querySelectorAll('[data-current-sport][data-current-team]'))fill(el);}
function mount(el,sport,team){if(!el||!['nba','mlb','nfl','pl'].includes(canonical(sport)))return;const old=el.querySelector('[data-current-team]');if(old?.dataset.currentTeam===team)return;if(old)old.remove();el.insertAdjacentHTML('beforeend',box(canonical(sport),team));scan(el);}
function fromLegacyClick(b){
 if(b.hasAttribute('data-league-team')){const sport=b.closest('#nba-team-detail')?'nba':document.querySelector('#nba-team-detail')?'nba':'mlb';mount(document.getElementById(sport+'-team-detail'),sport,b.dataset.leagueTeam);}
 if(b.hasAttribute('data-club')){const c=typeof PL_CLUBS!=='undefined'&&PL_CLUBS.find(t=>t.id===b.dataset.club);if(c)mount(document.getElementById('pl-detail'),'pl',c.name);}
 if(b.hasAttribute('data-nfl-club')){const t=typeof NFL_FRANCHISES!=='undefined'&&NFL_FRANCHISES.find(t=>t.id===b.dataset.nflClub);if(t)mount(document.getElementById('nfl-team-detail'),'nfl',t.name);}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-league-team],[data-club],[data-nfl-club]');if(b)setTimeout(()=>fromLegacyClick(b),0)});
async function athleteSection(sport,name,id){sport=canonical(sport);if(!['nba','mlb','nfl','pl'].includes(sport))return null;
 let member=members.get(key(sport,name));let details=null;
 const verified=window.LLL_VERIFIED_ROSTERS?.player(sport,name);
 if(!member&&verified)member={name,team:verified.team,number:verified.number,position:verified.role,born:verified.born,provider:'Official team roster snapshot',source:verified.source,fetchedAt:verified.asOf+'T00:00:00Z',season:verified.asOf,rosterScope:verified.group};
 // Resolve a provider athlete ID only from an unambiguous, exact roster match.
 // The authoritative dated snapshot remains visible if the live provider is offline.
 if(!id&&verified){
  try{const teamRecord=await request(sport,'team',verified.team);
   const matches=(teamRecord.players||[]).filter(p=>p.name===name);
   if(matches.length===1){id=matches[0].id;member={...matches[0],...member};}
  }catch{}
 }
 if(id&&(/^[0-9]+$/.test(id)||(sport==='mlb'&&/^mlb-[0-9]+$/.test(id)))){try{details=await request(sport,'athlete',id)}catch{}}
 // A direct roster link carries a provider ID; never attach another person's bio.
 if(details&&(!details.name||details.name!==name)){details=null;}
 if(!member&&!details)return null;
 member={...member,...details,born:details?.born||member.born,position:details?.position||member.position,number:details?.number??member.number,team:member.team||details?.team||null};
 const born=details?.born||member?.born,source=sourceUrl(details?.source)||sourceUrl(member?.source),rows=details?.metrics||[];
 const wins=rows.find(x=>/^(wins|games won)$/i.test(x.label)&&/career/i.test(x.scope));
 return {sport,head:{tile:member?.number?'#'+esc(member.number):'👤',name,sub:member?.team||'Source-linked athlete'},facts:[['Born',esc(birthday(born))],['Snapshot or source team',esc(member?.team||'Not provided')],['Position',esc(member?.position||'Not provided')]],count:wins?[wins.value,'Career wins · provider scope']:null,
 html:'<section class="lll-source-records"><h4>Source-linked player statistics</h4><p>Retrieved '+esc(new Date(details?.fetchedAt||member.fetchedAt).toLocaleString())+'. Career totals retain the source’s category labels; missing goals, assists, passes, points or wins are not inferred.</p>'+metrics(rows)+seasonTables(details?.seasonStatistics)+(details?.teamHistory?.length?'<h4>Teams in recorded playing statistics</h4><p>'+esc(details.historyStatus)+'</p><ul>'+details.teamHistory.map(t=>'<li>'+esc(t.name)+' · '+esc(t.seasons.join(', '))+'</li>').join('')+'</ul>':'')+(source?'<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">'+esc(details?.provider||member?.provider||'Sports')+' athlete / team source ↗</a>':'')+'</section>'};
}
function init(){scan();const root=document.getElementById('roster-detail');if(root)new MutationObserver(()=>scan(root)).observe(root,{childList:true});
 if(root){const sport=document.querySelector('#roster-sports [aria-pressed="true"]')?.dataset.sport;const name=root.querySelector('h2')?.textContent;if(sport&&name)mount(root,sport,name);}
 const params=new URLSearchParams(location.search);if(params.has('team'))setTimeout(()=>{const s=canonical(params.get('sport')||'f1'),team=params.get('team');let name=team;
  if(s==='pl'&&typeof PL_CLUBS!=='undefined')name=PL_CLUBS.find(x=>x.id===team)?.name||team;
  if(s==='nfl'&&typeof NFL_FRANCHISES!=='undefined')name=NFL_FRANCHISES.find(x=>x.id===team)?.name||team;
  mount(document.getElementById(({pl:'pl',nba:'nba',mlb:'mlb',nfl:'nfl'})[s]+'-team-detail')||document.getElementById('pl-detail'),s,name);
 },0);
 const select=document.getElementById('compare-sport');if(select){const panel=document.createElement('section');panel.className='workspace';panel.innerHTML='<h2>Current squads & season records</h2><p>Both teams use the same sport and source. Check their reported seasons before comparing; current figures are separate from historical title totals.</p><div class="lll-compare-live"></div>';document.getElementById('compare-summary')?.closest('.workspace')?.after(panel);
  const update=()=>{++compareSerial;const s=canonical(select.value),a=document.getElementById('compare-a'),b=document.getElementById('compare-b'),target=panel.querySelector('div');if(!['nba','mlb','nfl','pl'].includes(s)){panel.hidden=true;return}panel.hidden=false;target.innerHTML=box(s,a.selectedOptions[0]?.textContent||a.value)+box(s,b.selectedOptions[0]?.textContent||b.value);scan(target)};
  for(const el of [select,document.getElementById('compare-a'),document.getElementById('compare-b')])el.addEventListener('change',update);update();
 }
}
window.LLL_CURRENT_SPORTS={box,mount,athleteSection,metrics,scan};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
