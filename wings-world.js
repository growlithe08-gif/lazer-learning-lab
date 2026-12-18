(()=>{'use strict';const search=document.getElementById('wing-search'),cards=Array.from(document.querySelectorAll('.wing')),count=document.getElementById('wing-count'),empty=document.getElementById('no-wings');
search.addEventListener('input',()=>{const q=search.value.trim().toLocaleLowerCase();let visible=0;cards.forEach(card=>{const ok=card.dataset.keywords.toLocaleLowerCase().includes(q);card.hidden=!ok;if(ok)visible++});count.textContent=visible+' of '+cards.length+' wings';empty.hidden=visible>0});
for(const b of document.querySelectorAll('.wing-preview')){b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')==='true';const section=document.getElementById(b.getAttribute('aria-controls'));b.setAttribute('aria-expanded',String(!open));section.hidden=open;b.lastElementChild.textContent=open?'⌄':'⌃'})}
if(location.hash&&/^#wing-[1-9]$/.test(location.hash)){const section=document.querySelector(location.hash);section?.querySelector('button.wing-preview')?.click()}
})();

/* T8cp: the wing search also lists direct links: pick a wing or room and you are inside it. */
(()=>{const input=document.getElementById('wing-search');if(!input)return;const wrap=input.closest('.search-wrap')||input.parentElement;
const hits=document.createElement('div');hits.className='lll-hits';hits.id='wing-hits';hits.hidden=true;hits.setAttribute('role','region');hits.setAttribute('aria-label','Search results: tap one to open it');wrap.appendChild(hits);
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='lll-search-hits.css';document.head.appendChild(lk);
const show=()=>{const q=input.value.trim();if(q.length<2){hits.hidden=true;hits.innerHTML='';return}
 const go=()=>{const all=window.LLL_SYLLABUS_FIND?window.LLL_SYLLABUS_FIND(q):[],r=all.slice(0,12);hits.innerHTML='';
  const h=document.createElement('h2');h.textContent=all.length?all.length+' direct link'+(all.length===1?'':'s')+(all.length>12?' · top 12 shown':''):'No match yet. Try a shorter word, a room name or a country.';hits.appendChild(h);
  r.forEach(x=>{const a=document.createElement('a');a.href=x.href;const s1=document.createElement('strong');s1.textContent=x.title;const s2=document.createElement('small');s2.textContent=(x.wing?x.wing+' · ':'')+x.why;const ar=document.createElement('span');ar.setAttribute('aria-hidden','true');ar.textContent='→';a.append(s1,s2,ar);hits.appendChild(a)});hits.hidden=false};
 if(window.LLL_SYLLABUS_FIND&&window.LLL_SYLLABUS_READY&&window.LLL_SYLLABUS_READY())return go();
 const ld=()=>window.LLL_SYLLABUS_LOAD(go);if(window.LLL_SYLLABUS_FIND)return ld();const sc=document.createElement('script');sc.src='syllabus-engine.js';sc.onload=ld;document.head.appendChild(sc)};
input.addEventListener('input',show);
document.addEventListener('click',e=>{if(!wrap.contains(e.target))hits.hidden=true});
input.addEventListener('keydown',e=>{if(e.key==='Escape')hits.hidden=true;if(e.key==='Enter'){const a=hits.querySelector('a');if(a){e.preventDefault();location.href=a.getAttribute('href')}}});
})();
