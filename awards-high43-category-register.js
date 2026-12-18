/* High active-category pass, 10 November 2026.
   Current/latest roster is a working catalogue. Historical labels stay available.
   This file does not modify winners, or claim complete independent verification. */
(()=>{'use strict';
const root=document.getElementById('high43-category-register'),data=window.OWNER_AWARDS_MANIFEST;
if(!root||!Array.isArray(data?.programmes)||data.programmes.length!==64)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const programmes=data.programmes.slice().sort((a,b)=>a.programme.localeCompare(b.programme));
const metrics=data.activeCategoryPass||{};
const fmt=n=>Number(n||0).toLocaleString('en-US');
root.innerHTML=`
<div class="h43-category-top">
 <span class="eyebrow">AWARDS WING · 64 PROGRAMMES</span>
 <h2>Current categories & historical archives</h2>
 <p>Explore the working current-category selections for every award programme. Earlier categories and renamed honours remain preserved in the historical catalogue. A current listing is not a guarantee that all past winners have been indexed.</p>
 <p class="h43-register-metrics"><strong>${fmt(programmes.length)}</strong> programmes · <strong>${fmt(metrics.workingCurrentCategoryLabels)}</strong> working category labels · <strong>${fmt(metrics.labelsAdded)}</strong> newly included labels</p>
</div>
<div class="h43-register-controls">
 <label for="h43-reg-program">Programme<select id="h43-reg-program"></select></label>
 <label for="h43-reg-view">Catalogue view<select id="h43-reg-view"><option value="current">Current / latest published categories</option><option value="all">All category names, including historical</option></select></label>
 <label for="h43-reg-search">Find a category<input id="h43-reg-search" type="search" placeholder="e.g. Best Picture, Visual Effects"></label>
 <button id="h43-reg-export" type="button">Export shown categories (CSV)</button>
</div>
<p id="h43-reg-count" aria-live="polite"></p>
<div id="h43-reg-list"></div>
<p class="h43-register-foot">This is a working category inventory, not a historical winner certification. Organiser-by-organiser verification is scheduled separately. Long-inactive programmes display their latest known categories, clearly labelled.</p>`;
const select=root.querySelector('#h43-reg-program'),view=root.querySelector('#h43-reg-view'),search=root.querySelector('#h43-reg-search'),list=root.querySelector('#h43-reg-list'),count=root.querySelector('#h43-reg-count');
select.innerHTML=programmes.map(p=>`<option value="${esc(p.id)}">${esc(p.programme)} (${(p.activeCategories||p.categories).length})</option>`).join('');
let shown=[];
function render(){
 const programme=programmes.find(p=>p.id===select.value)||programmes[0];
 const all=view.value==='all',labels=all?programme.categories:(programme.activeCategories||programme.categories);
 const query=search.value.trim().toLocaleLowerCase();
 shown=labels.filter(label=>!query||label.toLocaleLowerCase().includes(query));
 const meta=programme.categoryRosterStatus||'Working inventory';
 count.textContent=`${shown.length} of ${labels.length} ${all?'all recorded':'current/latest'} labels for ${programme.programme}. ${meta}.`;
 list.innerHTML=`<h3>${esc(programme.programme)}</h3><div class="h43-reg-pills">${shown.map(label=>`<span>${esc(label)}</span>`).join('')||'<p>No matching categories.</p>'}</div><p><a href="awards-owner-64.html?award=${encodeURIComponent(programme.number)}">View categories alongside indexed winners</a> · <a href="awards-ceremonies.html?mode=category&award=${encodeURIComponent(programme.id)}">Browse existing winner records</a></p>`;
}
select.addEventListener('change',()=>{search.value='';render()});view.addEventListener('change',render);search.addEventListener('input',render);
root.querySelector('#h43-reg-export').addEventListener('click',()=>{
 const programme=programmes.find(p=>p.id===select.value)||programmes[0];
 const header=['Programme','Category','Catalogue view','Inventory date','Verification status'];
 const lines=[header,...shown.map(label=>[programme.programme,label,view.value,data.activeCategoryPass?.asOf||'', 'Working inventory; exhaustive verification pending'])];
 const csv=lines.map(fields=>fields.map(field=>'"'+String(field??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const blob=new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=`awards-${programme.id}-${view.value}-category-register.csv`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
});
select.value=programmes[0].id;render();window.LLL_HIGH_AWARDS_ACTIVE_CATEGORY_REGISTER_READY=true;
})();
