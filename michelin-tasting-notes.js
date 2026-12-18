/* Browser-only private restaurant notes. Never claims live Michelin status. */
(()=>{'use strict';const pane=document.querySelector('.mich-notebook-content');if(!pane)return;
 const restaurants=window.MICHELIN_RESTAURANTS||[];const key='lll_michelin_journal_v2';let saved={};try{const v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object')saved=v}catch(_){};
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(saved))}catch(_){}};
 pane.innerHTML=`<label for="mich-journal-select">Restaurant</label><select id="mich-journal-select"><option value="">Choose a restaurant…</option>${restaurants.map(r=>`<option value="${esc(r.id)}">${esc(r.name)} · ${esc(r.city)}</option>`).join('')}</select><label for="mich-journal-note">Personal notes</label><textarea id="mich-journal-note" placeholder="What would you like to discover here?"></textarea><button type="button" id="mich-journal-save">Save to notebook</button><button type="button" id="mich-journal-remove">Remove selected</button><p role="status" id="mich-journal-status"></p><h3>Your saved places</h3><ul id="mich-journal-list"></ul><p>Notes remain on this device. Verify current restaurants and distinctions with the Michelin Guide.</p>`;
 const select=pane.querySelector('#mich-journal-select'),txt=pane.querySelector('textarea'),list=pane.querySelector('ul'),status=pane.querySelector('#mich-journal-status');
 function draw(){const entries=restaurants.filter(r=>Object.prototype.hasOwnProperty.call(saved,r.id));list.innerHTML=entries.map(r=>`<li><button type="button" data-select="${esc(r.id)}">${esc(r.name)}</button> — ${esc(r.city)}</li>`).join('')||'<li>No saved restaurants yet.</li>'}
 select.addEventListener('change',()=>{txt.value=saved[select.value]||'';status.textContent=''});
 pane.querySelector('#mich-journal-save').addEventListener('click',()=>{if(!select.value){status.textContent='Choose a restaurant first.';return}saved[select.value]=txt.value.trim();persist();draw();status.textContent='Saved on this device.'});
 pane.querySelector('#mich-journal-remove').addEventListener('click',()=>{if(!select.value)return;delete saved[select.value];txt.value='';persist();draw();status.textContent='Removed from notebook.'});
 list.addEventListener('click',e=>{const b=e.target.closest('[data-select]');if(b){select.value=b.dataset.select;txt.value=saved[select.value]||'';select.focus()}});draw();
})();
