/* Verified new-championship athlete dossiers: isolated, dated snapshots.
 * Compatible with the original athlete modal, without deleting any earlier profile.
 */
(() => {
 'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const profileData={
  'Maikel García':{
    sport:'mlb', fullname:'Maikel José García',birth:'2000-03-03',birthplace:'La Sabana, Venezuela',nationality:'Venezuela',position:'Third baseman',club:'Kansas City Royals',number:'#11',
    count:[30,'MLB career home runs · 2026'],
    metrics:[['At-bats',1966],['Batting average','.264'],['Home runs',30],['RBI',222],['Stolen bases',88],['OPS','.703']],
    achievement:'2026 World Baseball Classic MVP (Venezuela); 10 tournament hits, 7 RBI and a championship.',
    scope:'MLB regular-season career totals shown on the official player page as of the 2026 season; separate from WBC tournament statistics.',
    source:'https://www.mlb.com/player/maikel-garcia-672580',trophySource:'https://www.mlb.com/press-release/press-release-most-valuable-player-and-all-tournament-team-of-the-2026-world-baseball-classic-announced'
  },
  'William Contreras':{
    sport:'mlb',fullname:'William Jesús Contreras',birth:'1997-12-24',birthplace:'Puerto Cabello, Venezuela',nationality:'Venezuela',position:'Catcher',club:'Milwaukee Brewers',number:'#24',
    count:[103,'MLB career home runs · 2026'],
    metrics:[['At-bats',2774],['Batting average','.272'],['Home runs',103],['RBI',409],['Stolen bases',24],['OPS','.796']],
    achievement:'2026 World Series MVP; hit .381 and drove in four runs during Milwaukee’s five-game title victory.',
    scope:'MLB regular-season career totals through the 2026 season, shown separately from World Series performance.',
    source:'https://www.mlb.com/player/william-contreras-661388',trophySource:'https://www.mlb.com/news/william-contreras-wins-2026-world-series-mvp'
  },
  'Breanna Stewart':{
    sport:'nba',fullname:'Breanna Mackenzie Stewart',birth:'1994-08-27',birthplace:'',nationality:'United States',position:'Power forward',club:'New York Liberty',number:'#10 · national team',
    count:[2,'FIBA Women’s World Cup MVP awards'],
    metrics:[['2026 World Cup points/game',12.8],['2026 World Cup rebounds/game',7.3],['2026 World Cup assists/game',2.8],['2026 World Cup games',6],['MVP editions','2018, 2026']],
    achievement:'2018 and 2026 FIBA Women’s World Cup MVP; helped the United States win the 2026 championship.',
    scope:'Listed statistics are the 2026 FIBA tournament only; WNBA career totals are not inferred.',
    source:'https://www.fiba.basketball/en/events/fiba-womens-basketball-world-cup-2026/teams/usa/176575-breanna-stewart',trophySource:'https://www.fiba.basketball/en/events/fiba-womens-basketball-world-cup-2026/news/breanna-stewart-makes-history-as-two-time-womens-world-cup-tissot-mvp'
  }
 };
 function find(sport,name) {
   const p=profileData[name] || profileData[{'Maikel Garcia':'Maikel García'}[name]];
   if(!p||sport!==p.sport)return null;
   const fmt=d=>d?new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}):'Not verified';
   return {
    sport,head:{name:p.fullname,sub:p.position+' · '+p.club,tile:p.number,tileLabel:'2026 roster / international number',nation:p.nationality},
    facts:[['Born',fmt(p.birth)+(p.birthplace?'<br><span>'+esc(p.birthplace)+'</span>':'')],['Nationality',esc(p.nationality)],['Position',esc(p.position)],['Team (source snapshot)',esc(p.club)]],
    count:p.count,
    html:`<h4 class="ath-h">2026 championship honour</h4><p>${esc(p.achievement)}</p><div class="ath-stats">${p.metrics.map(([label,val])=>`<div class="ath-stat"><strong>${esc(val)}</strong><span>${esc(label)}</span></div>`).join('')}</div><p class="ath-src">${esc(p.scope)} <a href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Official career or tournament profile ↗</a> · <a href="${esc(p.trophySource)}" target="_blank" rel="noopener noreferrer">Championship award ↗</a></p>`
   };
 }
 const editions=[
  {key:'mlb',sport:'mlb',title:'2026 World Series',winner:'Milwaukee Brewers',runner:'Tampa Bay Rays',score:'4–1',source:'https://www.mlb.com/news/2026-mlb-playoff-and-world-series-schedule',mvp:'William Contreras',role:'Catcher · Brewers',team:'Milwaukee Brewers',note:'Milwaukee’s first World Series title. Five games, 23–28 October 2026.',link:'boxing-championship.html?comp=mlb&year=2026'},
  {key:'wbc',sport:'mlb',title:'2026 World Baseball Classic',winner:'Venezuela',runner:'United States',score:'3–2',source:'https://www.mlb.com/news/how-to-watch-the-2026-world-baseball-classic',mvp:'Maikel García',role:'Third baseman · Venezuela',note:'First title for Venezuela. Final played 17 March 2026.',link:'boxing-championship.html?comp=wbc&year=2026'},
  {key:'ucl',sport:'football',title:'2025/26 UEFA Champions League',winner:'Paris Saint-Germain',runner:'Arsenal',score:'1–1 · PSG won 4–3 on penalties',source:'https://www.uefa.com/uefachampionsleague/news/029c-1e9a2f63fe2d-ebf9ad643892-1000--champions-league-2025-26-all-the-results/',note:'Paris retained the European title. Final played 30 May 2026.',link:'boxing-championship.html?comp=ucl&year=2026'},
  {key:'fiba-women',sport:'nba',title:'2026 FIBA Women’s World Cup',winner:'United States',runner:'France',score:'97–79',source:'https://www.fiba.basketball/en/events/fiba-womens-basketball-world-cup-2026/news/usa-continue-dominance-with-12th-fiba-womens-basketball-world-cup-title',mvp:'Breanna Stewart',role:'Forward · United States',note:'United States’ twelfth title. Final played 13 September 2026.',link:'boxing-championship.html?comp=fiba-women&year=2026'}
 ];
 function spotlightHTML(){
  return `<section id="sports-recent-championship-profiles" class="sports-recent-championship-profiles" aria-label="2026 verified championship results"><div class="scr-heading"><span>THE CHAMPIONSHIP DOSSIERS · 2026</span><h2>New titles. Original-style profiles.</h2><p>Completed competitions with sourced brackets and individual MVP profiles. A season result never replaces an athlete’s all-time career record.</p></div><div class="scr-grid">${editions.map(e=>`<article class="scr-card"><div class="scr-kicker">${esc(e.title)}</div><div class="scr-podium"><strong>${esc(e.winner)}</strong><span>Defeated ${esc(e.runner)} · ${esc(e.score)}</span></div><p>${esc(e.note)}</p>${e.mvp?`<p class="scr-mvp"><b>MVP:</b> <a class="scr-person" href="sports.html?sport=${encodeURIComponent(e.sport)}&athlete=${encodeURIComponent(e.mvp)}">${esc(e.mvp)} ↗</a><small>${esc(e.role)}</small></p>`:''}<div class="scr-actions"><a href="${esc(e.link)}">Explore knockout results →</a><a href="${esc(e.source)}" target="_blank" rel="noopener noreferrer">Official results ↗</a></div></article>`).join('')}</div></section>`;
 }
 function mount(){
  const page=document.body;
  if(page.querySelector('#sports-recent-championship-profiles'))return;
  const target=document.getElementById('lll-sports-expansion')||document.getElementById('championship-rosters')||document.getElementById('sports-tabs');
  if(target){target.insertAdjacentHTML('beforebegin',spotlightHTML());}
 }
 window.LLL_SPORTS_RECENT_PROFILES={find,profileData,editions,spotlightHTML,mount};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
