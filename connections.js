/* Connections Institute · private, accessible learning-trail notebook.
   Browsing and marking an exhibit are local-only; never interpreted as academic certification. */
(()=>{'use strict';
const paths=window.LLL_CONNECTION_PATHS||[];
const holder=document.getElementById('connection-paths');
const input=document.getElementById('connection-search');
if(!holder||!input)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=([,href,q])=>href+(q?'?q='+encodeURIComponent(q):'');
const storeKey='lll_connection_visits_v1';
let visited={};
try{const read=JSON.parse(localStorage.getItem(storeKey)||'{}');if(read&&typeof read==='object'&&!Array.isArray(read))visited=read;}catch(_){/* storage is optional */}
const save=()=>{try{localStorage.setItem(storeKey,JSON.stringify(visited))}catch(_){/* private browser mode */}};
const trailId=p=>p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const markKey=(p,j)=>trailId(p)+'/'+j;
let filter='all';
const controls=document.createElement('div');controls.className='connection-journal';
controls.innerHTML='<div><strong>Your Explorer’s Notebook</strong><p>Keep track of the exhibits you explore. Your notes stay in this browser and are never sent to a server.</p></div><div class="connection-filter" role="group" aria-label="Filter your learning trails"><button type="button" data-filter="all" aria-pressed="true">All trails</button><button type="button" data-filter="started" aria-pressed="false">My explorations</button><button type="button" data-filter="finished" aria-pressed="false">Finished trails</button></div><span id="connection-status" role="status"></span>';
holder.before(controls);
const status=controls.querySelector('#connection-status');
function render(focusKey=''){
 const q=input.value.trim().toLocaleLowerCase();
 const matches=paths.filter(p=>{
   const completed=p.visits.filter((_,j)=>visited[markKey(p,j)]).length;
   return [p.name,p.question,p.detail,...p.visits.map(v=>v[0])].join(' ').toLocaleLowerCase().includes(q)
    &&(filter==='all'||filter==='started'&&completed>0||filter==='finished'&&completed===p.visits.length);
 });
 holder.innerHTML=matches.map(p=>{
  const count=p.visits.filter((_,j)=>visited[markKey(p,j)]).length;
  const finished=count===p.visits.length;
  return `<article class="connection-path" data-trail="${esc(trailId(p))}"><div class="connection-identity"><span class="connection-symbol" aria-hidden="true">${esc(p.icon)}</span><div><p class="eyebrow">CURATED LEARNING TRAIL</p><h2>${esc(p.name)}</h2><p class="connection-question">${esc(p.question)}</p><p>${esc(p.detail)}</p></div></div><div class="connection-trail-state"><span>${finished?'✓ Trail explored':count?`${count} of ${p.visits.length} exhibits visited`:'Ready to explore'}</span>${count?`<button type="button" data-reset="${esc(trailId(p))}">Clear this trail</button>`:''}</div><ol class="connection-steps">${p.visits.map((x,j)=>{const key=markKey(p,j),done=!!visited[key];return `<li class="${done?'connection-visited':''}"><a href="${esc(url(x))}" data-visit="${esc(key)}"><span class="connection-step-index">${done?'✓':j+1}</span>${esc(x[0])}<span aria-hidden="true"> ↗</span></a><button type="button" class="connection-mark" data-mark="${esc(key)}" aria-pressed="${done}" aria-label="${done?'Mark as not visited':'Mark as visited'}: ${esc(x[0])}">${done?'Visited ✓':'Mark visited'}</button></li>`}).join('')}</ol></article>`;
 }).join('')||'<p>No trails match your search. Try another topic or switch to all trails.</p>';
 // Native event delegation is attached once; state is not lost when filtered.
 if(focusKey){const button=[...holder.querySelectorAll('[data-mark]')].find(x=>x.dataset.mark===focusKey);button?.focus();}
}
controls.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
 filter=b.dataset.filter;
 controls.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 render();
}));
input.addEventListener('input',()=>render());
holder.addEventListener('click',e=>{
 const visit=e.target.closest('[data-visit]');
 if(visit){visited[visit.dataset.visit]=true;save();return;}
 const mark=e.target.closest('[data-mark]');
 if(mark){const k=mark.dataset.mark;visited[k]=!visited[k];if(!visited[k])delete visited[k];save();status.textContent=visited[k]?'Exhibit marked as visited.':'Exhibit marked as not visited.';render(k);return;}
 const reset=e.target.closest('[data-reset]');
 if(reset){for(const k of Object.keys(visited))if(k.startsWith(reset.dataset.reset+'/'))delete visited[k];save();status.textContent='Trail entries cleared from this browser.';render();}
});
render();
})();
