/* Sports Dynasty Hall — integrated, archive-backed four-league dossier explorer.
 * No new championship values are invented. One result maps to one championship
 * record in the original NBA, MLB, Super Bowl or Premier League source arrays.
 */
(()=>{'use strict';
const root=document.getElementById('sports-dynasty-hall');if(!root)return;
const $=(s)=>root.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mapNFL=window.LLL_SPORTS_LINEAGE?.nflResolve||((x)=>x);
const fr=window.SPORTS_FRANCHISES, bi=typeof PLAYER_BIOS==='object'?PLAYER_BIOS:{};
if(!fr||typeof NBA_CHAMPIONS==='undefined'||typeof MLB_WORLD_SERIES==='undefined'||typeof SUPER_BOWLS==='undefined'||typeof PL_SEASONS==='undefined'||typeof PL_CLUBS==='undefined'||typeof NFL_FRANCHISES==='undefined'){
 root.insertAdjacentHTML('beforeend','<p role="status">The original sports results are temporarily unavailable.</p>');return;
}
const catalogue={
 nba:{name:'NBA',label:'NBA Finals',format:'Finals',latest:2026,source:'https://www.nba.com/playoffs/2026/nba-finals',sport:'nba'},
 mlb:{name:'MLB',label:'World Series',format:'World Series',latest:2026,source:'https://www.mlb.com/postseason/history/2026',sport:'mlb'},
 nfl:{name:'NFL',label:'Super Bowl',format:'Super Bowl',latest:2025,source:'https://www.seahawks.com/super-bowl-lx/',sport:'nfl'},
 pl:{name:'Premier League',label:'Premier League',format:'League table (not a knockout)',latest:'2025–26',source:'https://www.premierleague.com/en/news/4668605/everything-thats-been-decided-in-202526-league',sport:'premier-league'}
};
const all={};
const nbaKey=name=>fr.resolve('nba',name)||name;
const mlbKey=name=>fr.resolve('mlb',name)||name;
const rows={
 nba:NBA_CHAMPIONS.map(r=>({year:Number(r.year),edition:String(r.year),champ:nbaKey(r.franchise),runner:nbaKey(r.runnerUp),historicChamp:r.champion,historicRunner:r.runnerUp,score:r.mvp?'Finals MVP: '+r.mvp:'Finals MVP not recorded in the archive',credit:r.mvp||'',raw:r})),
 mlb:MLB_WORLD_SERIES.map(r=>({year:Number(r.year),edition:String(r.year),champ:mlbKey(r.franchise),runner:mlbKey(r.runnerUp),historicChamp:r.champion,historicRunner:r.runnerUp,score:r.score||'',credit:'',raw:r})),
 nfl:SUPER_BOWLS.map(r=>({year:Number(r.season),edition:r.season+' · Super Bowl '+r.sb,champ:mapNFL(r.winner),runner:mapNFL(r.loser),historicChamp:r.winner,historicRunner:r.loser,score:r.score,credit:r.mvp?'MVP: '+r.mvp:'',raw:r})),
 pl:PL_SEASONS.map((r,i)=>({year:1992+i,edition:r.season,champ:r.champion,runner:r.runnerUp,historicChamp:r.champion,historicRunner:r.runnerUp,score:r.points!=null?'Champion: '+r.points+' points':'League points not indexed',credit:r.topScorer?'League top scorer: '+r.topScorer:'',raw:r}))
};
const current={
 nba:fr.nba.map(t=>({...t,current:true})),
 mlb:fr.mlb.map(t=>({...t,current:true})),
 nfl:NFL_FRANCHISES.map(t=>({...t,current:true})),
 pl:PL_CLUBS.map(t=>({...t,current:true}))
};
for(const league of Object.keys(catalogue)){
 const indexed=new Map(current[league].map(t=>[t.name,t]));
 rows[league].forEach(r=>[r.champ,r.runner].forEach(name=>{if(name&&!indexed.has(name))indexed.set(name,{name,id:null,current:false,division:'Historical archive only'});}));
 all[league]=[...indexed.values()].map(t=>({...t,historyRows:rows[league].filter(r=>r.champ===t.name||r.runner===t.name)}));
}
const state={league:'nfl',query:'',onlyWinners:false,selected:null,limit:12};
const aliases={nba:'NBA',mlb:'MLB',nfl:'NFL',pl:'Premier League'};
$('#dh-tabs').innerHTML=Object.entries(aliases).map(([k,label])=>'<button type="button" class="dh-tab" data-dh-league="'+k+'" aria-pressed="false">'+label+'</button>').join('');
function titleCount(t){return t.historyRows.filter(r=>r.champ===t.name).length;}
function list(){const q=state.query.toLocaleLowerCase();return all[state.league].filter(t=>(!state.onlyWinners||titleCount(t)>0)&&(!q||[t.name,t.division,t.conference,...t.historyRows.map(r=>r.historicChamp+' '+r.historicRunner+' '+r.edition)].some(s=>String(s||'').toLocaleLowerCase().includes(q)))).sort((a,b)=>titleCount(b)-titleCount(a)||a.name.localeCompare(b.name));}
function draw(){const league=state.league, items=list(),conf=catalogue[league];
 $('#dh-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dhLeague===league)));
 $('#dh-subtitle').textContent=conf.label+' · '+rows[league].length+' historical championship editions · Latest indexed: '+(league==='nfl'?'2025 NFL season / February 2026':conf.latest)+(league==='pl'?' · A league table, not a bracket':'');
 $('#dh-stat').innerHTML='<strong>'+all[league].filter(t=>t.current).length+'</strong> teams in the dated team directory <span>·</span> <strong>'+rows[league].length+'</strong> recorded championships <span>·</span> <strong>'+all[league].length+'</strong> searchable current and historical identities';
 $('#dh-list').innerHTML=items.slice(0,state.limit).map(t=>'<button type="button" class="dh-team" data-dh-team="'+esc(t.name)+'" aria-pressed="'+(t.name===state.selected)+'"><span><strong>'+esc(t.name)+'</strong><small>'+(t.current?'Team in the site’s dated directory':'Historical archive only')+'</small></span><span class="dh-titles">'+titleCount(t)+' '+(titleCount(t)===1?'title':'titles')+'</span></button>').join('')||'<p>No matching archive teams. Clear the search or filters.</p>';
 $('#dh-count').textContent='Showing '+Math.min(items.length,state.limit)+' of '+items.length+' matching teams.';
 $('#dh-more').hidden=items.length<=state.limit;
 const t=all[league].find(x=>x.name===state.selected);
 if(!t){$('#dh-detail').innerHTML='<div class="dh-empty"><h3>Choose a team or club</h3><p>Open a franchise to see its recorded championship seasons, final opponents, historical names, researched players, and original dossier links.</p></div>';return;}
 const won=t.historyRows.filter(r=>r.champ===t.name).sort((a,b)=>b.year-a.year),lost=t.historyRows.filter(r=>r.runner===t.name).sort((a,b)=>b.year-a.year);
 const historicNames=[...new Set(t.historyRows.map(r=>r.champ===t.name?r.historicChamp:r.historicRunner).filter(n=>n!==t.name))];
 const ordered=t.historyRows.slice().sort((a,b)=>b.year-a.year);
 const bios=Object.entries(bi[league]||{}).filter(([,b])=>b&&b.team===t.name).map(([name])=>name).sort();
 const sport=catalogue[league].sport;
 const original=t.current&&t.id?'<a class="dh-action" href="sports.html?sport='+encodeURIComponent(sport)+'&amp;team='+encodeURIComponent(t.id)+'">Open full Master dossier ↗</a><a class="dh-action dh-secondary" href="sports.html?sport='+league+'&amp;team='+encodeURIComponent(t.id)+'#championship-rosters">View in Championship Pavilion ↗</a>':'<span class="dh-historical">Historical team in results archive; no present-day dossier is implied.</span>';
 const playerLinks=bios.length?'<h4>Individual player Field Notes in the Master</h4><div class="dh-players">'+bios.slice(0,18).map(name=>'<a href="sports.html?sport='+encodeURIComponent(league)+'&amp;athlete='+encodeURIComponent(name)+'">'+esc(name)+' ↗</a>').join('')+'</div>':'<p class="dh-subtle">No individual player biographies are indexed against this exact team name in the bundled Player Bio archive.</p>';
 const historyDescription=t.history?'<p>'+esc(t.history)+'</p>':'';
 $('#dh-detail').innerHTML='<div class="dh-profile-top"><span class="dh-eyebrow">'+esc(conf.name)+' / HISTORICAL FIELD NOTE</span><h3>'+esc(t.name)+'</h3><p>'+esc(t.division||t.conference||'Historical championship archive')+'</p></div>'+
 '<div class="dh-metrics"><div><strong>'+won.length+'</strong><span>'+esc(conf.label)+' titles</span></div><div><strong>'+lost.length+'</strong><span>'+(league==='pl'?'League runner-up finishes':'Finals runner-up finishes')+'</span></div><div><strong>'+ordered.length+'</strong><span>'+(league==='pl'?'Top-two seasons':'Final appearances')+'</span></div></div>'+historyDescription+
 (historicNames.length?'<p class="dh-alias"><strong>Names used in these historical records:</strong> '+historicNames.map(esc).join(' · ')+'</p>':'')+
 '<p class="dh-subtle">'+(league==='pl'?'League trophies are determined by the season standings, not a final match.':'Final outcomes follow the team/franchise lineage in the dated archive.')+' The table below is a historical result register, not a current team roster.</p>'+
 '<div class="dh-actions">'+original+'</div>'+
 '<div class="dh-table-shell" role="region" tabindex="0" aria-label="Historical '+esc(t.name)+' titles and finals"><table class="dh-table"><thead><tr><th>Season</th><th>Outcome</th><th>'+(league==='pl'?'Other top-two club':'Opponent')+'</th><th>Archived detail</th></tr></thead><tbody>'+ordered.map(r=>{const winner=r.champ===t.name,opponent=winner?r.historicRunner:r.historicChamp;
 return '<tr><th>'+esc(r.edition)+'</th><td><span class="dh-'+(winner?'won':'lost')+'">'+(winner?'Champion':'Runner-up')+'</span></td><td>'+esc(opponent)+'</td><td>'+esc(r.score)+(r.credit?'<small>'+esc(r.credit)+'</small>':'')+'</td></tr>';}).join('')+'</tbody></table></div>'+
 (ordered.length?'':'<p>No '+esc(conf.label)+' championship or runner-up season is indexed for this club.</p>')+playerLinks+
 '<p class="dh-footnote">Competition source: <a href="'+esc(conf.source)+'" target="_blank" rel="noopener noreferrer">Official league / organiser record ↗</a>. Historical archives may have gaps outside the recorded competitions and dates.</p>';
}
function chooseLeague(k){if(!catalogue[k])return;state.league=k;state.query='';state.onlyWinners=false;state.limit=12;$('#dh-search').value='';$('#dh-champions').checked=false;state.selected=all[k].sort((a,b)=>titleCount(b)-titleCount(a))[0]?.name||null;draw();}
$('#dh-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-dh-league]');if(b)chooseLeague(b.dataset.dhLeague)});
$('#dh-search').addEventListener('input',e=>{state.query=e.target.value.trim();state.limit=12;draw()});
$('#dh-champions').addEventListener('change',e=>{state.onlyWinners=e.target.checked;state.limit=12;draw()});
$('#dh-list').addEventListener('click',e=>{const b=e.target.closest('[data-dh-team]');if(!b)return;state.selected=b.dataset.dhTeam;draw();if(matchMedia('(max-width:800px)').matches)$('#dh-detail').scrollIntoView({block:'start',behavior:'smooth'})});
$('#dh-more').addEventListener('click',()=>{state.limit+=12;draw()});
$('#dh-reset').addEventListener('click',()=>{state.query='';state.onlyWinners=false;state.limit=12;$('#dh-search').value='';$('#dh-champions').checked=false;draw()});
const params=new URLSearchParams(location.search),initial=({'football':'pl','basketball':'nba','baseball':'mlb'})[params.get('league')]||params.get('league');chooseLeague(catalogue[initial]?initial:'nfl');
const preTeam=params.get('club');if(preTeam){const team=all[state.league].find(t=>t.name.toLowerCase()===preTeam.toLowerCase()||t.id===preTeam);if(team){state.selected=team.name;draw()}}
window.LLL_SPORTS_DYNASTY_READY=true;
})();
