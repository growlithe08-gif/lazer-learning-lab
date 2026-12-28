/* awards-active-categories.html: script of this page only. It stands in a file so that the Content-Security-Policy can forbid inline scripts. */
(()=>{const root=document.getElementById('aac-root');const data=window.LLL_ACTIVE_AWARD_CATEGORIES||[];const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total=data.reduce((n,p)=>n+p.categories.length,0);document.getElementById('aac-count').textContent=data.length+' running programmes ('+total+' headline categories)';
function paint(){const q=document.getElementById('aac-find').value.trim().toLowerCase();const rows=data.filter(p=>!q||(p.programme+' '+p.org+' '+p.categories.join(' ')).toLowerCase().includes(q));
document.getElementById('aac-status').textContent='Showing '+rows.length+' of '+data.length+' programmes.';
root.innerHTML=rows.map(p=>`<article class="aac-card"><h2><button type="button" class="aac-open" data-aac-q="${esc(p.programme.replace(/\s*\(.*?\)\s*/g,' ').trim())}" title="Search the winner ledgers for ${esc(p.programme)}">${esc(p.programme)}</button></h2><p class="org">${esc(p.org)} · Active programme</p>${p.categories.length?`<div class="aac-cats">${p.categories.map(c=>`<span>${esc(c)}</span>`).join('')}</div>`:'<p class="aac-note">Headline categories not yet itemised for this programme.</p>'}</article>`).join('')||'<p class="aac-note">No programme matches.</p>'}
document.getElementById('aac-find').addEventListener('input',paint);paint();
root.addEventListener('click',e=>{const b=e.target.closest('.aac-open');if(!b)return;const q=document.getElementById('aws-q');if(!q)return;q.value=b.dataset.aacQ;q.dispatchEvent(new Event('input',{bubbles:true}));q.scrollIntoView({block:'center'});q.focus({preventScroll:true})});
})();
