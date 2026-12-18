/* Championship dossier deep links. Preserves original Sports tab and Field Note renderers. */
(() => {
 'use strict';
 const params=new URLSearchParams(location.search);
 const team=params.get('team'), athlete=params.get('athlete');
 const sportCode=(params.get('sport')||window.LLL_ROOM_SPORT||'f1').toLowerCase();
 const originalURL=new URL(location.href);
 const tabId=({'pl':'premier-league','laliga':'la-liga','bundesliga':'bundesliga','seriea':'seriea','ligue1':'ligue1','football':'premier-league','basketball':'nba','baseball':'mlb','moto':'motogp'})[sportCode]||sportCode;
 if(!team&&!athlete&&!params.has('tab'))return;
 function restore(){
  const tabs=document.getElementById('sports-tabs');
  const tab=tabs&&tabs.querySelector(`[data-id="${tabId}"]`);
  if(!tab){ return; }
  // script.js renders the requested archive synchronously when a tab is selected.
  tab.click();
  // The legacy tab handler writes a hash-only URL. Preserve this dossier's
  // query parameters, including the source athlete ID used by current rosters.
  originalURL.hash=tabId;history.replaceState(null,'',originalURL.href);
  const original=document.getElementById('sport-body');
  if(!original)return;
  if(team){
   const selectors={
    f1:['[data-f1-team]',team],
    'premier-league':['[data-club]',team],
    nba:['[data-league-team]',window.SPORTS_FRANCHISES?.nba?.find(t=>t.id===team)?.name||team],
    mlb:['[data-league-team]',window.SPORTS_FRANCHISES?.mlb?.find(t=>t.id===team)?.name||team],
    nfl:['[data-nfl-club]',team]
   };
   const [selector,value]=selectors[tabId]||[];
   const btn=selector&&[...original.querySelectorAll(selector)].find(b=>b.getAttribute(selector.slice(1,-1))===value);
   if(btn){btn.click(); const target=original.querySelector('#f1-team-detail,#pl-detail,#nba-team-detail,#mlb-team-detail,#nfl-team-detail,.league-profile-detail');
    // Don't displace the keyboard focus while the user is reading the opened dossier.
    if(target&&target.textContent.trim())target.scrollIntoView({block:'nearest',behavior:'instant'});
   } else {
    const status=document.createElement('p');status.setAttribute('role','status');status.className='sport-deeplink-notice';
    status.textContent='No full dossier is indexed for this name in the selected championship. Browse the active-team archive below.';
    original.prepend(status);
   }
  }
  if(athlete && typeof window.openAthlete==='function'){
   const athleteSport=({'premier-league':'pl','la-liga':'laliga',bundesliga:'bundesliga',seriea:'seriea',ligue1:'ligue1',football:'pl',basketball:'nba',baseball:'mlb',motogp:'moto'})[sportCode]||sportCode;
   Promise.resolve(window.openAthlete(athleteSport,athlete,params.get('noc')||'')).catch(err=>{
    const status=document.createElement('p');status.setAttribute('role','status');status.textContent='This athlete dossier could not be opened.';
    original.prepend(status);console.warn('Athlete dossier:',err);
   });
  }
 }
 // Deferred scripts execute while readyState is interactive, before the
 // DOMContentLoaded handler in script.js has populated the sports tabs.
 if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',restore,{once:true});else restore();
})();
