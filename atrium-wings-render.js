/* Build the optional wing-room directory from data without altering the nine portal doors. */
(()=>{'use strict';const grid=document.querySelector('#wings .grid[data-directory-generated]');if(!grid)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const w of window.LLL_ATRIUM_WINGS||[]){const card=document.createElement('article');card.className='wing';card.id=w.id;card.dataset.keywords=w.key;card.style.setProperty('--accent',w.accent);
 const doorsId='doors-'+w.id.replace(/^wing-/,'');
 card.innerHTML=`<span class="num">${esc(w.number)}</span><span class="sig" aria-hidden="true">${esc(w.symbol)}</span><h2>${esc(w.title)}</h2><p>${esc(w.description)}</p><a class="wing-entrance" href="${esc(w.entrance)}">Enter immersive wing ↗</a><button class="wing-preview" type="button" aria-expanded="false" aria-controls="${esc(doorsId)}">Explore this wing <span aria-hidden="true">⌄</span></button><div class="doors" id="${esc(doorsId)}" hidden>${w.links.map(([label,url])=>`<a href="${esc(url)}">${esc(label)} <span aria-hidden="true">↗</span></a>`).join('')}</div>`;
 grid.appendChild(card)}
})();
