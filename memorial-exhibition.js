(()=>{'use strict';
const data=Array.isArray(window.LLL_MEMORIAM_2026)?window.LLL_MEMORIAM_2026:[];
const gallery=document.getElementById('memorial-gallery');const search=document.getElementById('memorial-search');const count=document.getElementById('memorial-count');
const altar=document.querySelector('.altar-room');const initials=document.getElementById('altar-initials');const photo=document.getElementById('altar-photo');const title=document.getElementById('altar-name');const date=document.getElementById('altar-date');const legacy=document.getElementById('altar-legacy');const source=document.getElementById('altar-source');
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const entries=data.slice().sort((a,b)=>a.sort.localeCompare(b.sort));
function spotlight(p){
  title.textContent=p.name;date.textContent=(p.born?`${p.born} — ${p.date||''}`:`Died ${p.date||''}`)+(p.age?` · aged ${p.age}`:'');legacy.textContent=p.legacy||p.summary;
  initials.textContent=p.name.split(/\s+/).filter(Boolean).map(s=>s[0]).join('').slice(0,2);initials.hidden=false;
  photo.hidden=true;photo.removeAttribute('src');photo.alt='';
  if(p.photo&&/^images\/memorials\/[a-z0-9-]+\.jpg$/i.test(p.photo)){
    photo.onload=()=>{photo.hidden=false;initials.hidden=true};photo.onerror=()=>{photo.hidden=true;initials.hidden=false};photo.alt=`Portrait of ${p.name}`;photo.src=p.photo;
  }
  if(p.source&&/^https:\/\//.test(p.source)){source.href=p.source;source.hidden=false}else source.hidden=true;
  const top=altar.getBoundingClientRect().top+window.scrollY;window.scrollTo({top,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function render(){const q=search.value.trim().lllFold();const shown=entries.filter(p=>[p.name,p.role,p.summary,p.legacy,p.date].some(x=>String(x||'').lllFold().includes(q)));
  count.textContent=`${shown.length} of ${entries.length} selected memorials`;
  gallery.innerHTML=shown.map((p,i)=>`<article class="memorial-card"><div class="memorial-portrait"><span class="initials" aria-hidden="true">${esc(p.name.split(/\s+/).map(s=>s[0]).join('').slice(0,2))}</span>${p.photo?`<img src="${esc(p.photo)}" loading="lazy" alt="Portrait of ${esc(p.name)}" onerror="this.remove()">`:""}</div><div class="memorial-content"><p class="period">${esc(p.date)}</p><h3>${esc(p.name)}</h3><p class="role">${esc(p.role)}</p><p>${esc(p.summary)}</p><button type="button" data-name="${esc(p.name)}" aria-label="Remember ${esc(p.name)} at the candlelit altar">View their legacy at the altar</button><a class="source" href="${esc(p.source)}" target="_blank" rel="noopener noreferrer">Read source biography</a></div></article>`).join('')||'<p>No profiles match this search.</p>';
}
gallery.addEventListener('click',event=>{const b=event.target.closest('button[data-name]');if(!b)return;const p=data.find(x=>x.name===b.dataset.name);if(p)spotlight(p)});search.addEventListener('input',render);
const motion=document.getElementById('memorial-motion');motion.addEventListener('click',()=>{const still=altar.classList.toggle('still');motion.setAttribute('aria-pressed',String(still));motion.textContent=still?'Animate candlelight':'Still candles'});
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){altar.classList.add('still');motion.setAttribute('aria-pressed','true');motion.textContent='Animate candlelight'}
render();
})();
