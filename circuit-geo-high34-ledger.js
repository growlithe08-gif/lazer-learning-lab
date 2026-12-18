/* High 34 circuit source-status ledger. Never calls schematics "real". */
(function(){'use strict';
const body=document.getElementById('geo34-ledger-body'),select=document.getElementById('track-select'),count=document.getElementById('geo34-count');if(!body||!select)return;
const filter=document.getElementById('geo34-filter'),search=document.getElementById('geo34-search'),empty=document.getElementById('geo34-empty');
const tracks=window.LLL_ARCADE_2026_DATA||window.LLL_ARCADE_2026||[],geo=window.LLL_GEO32;
function render(){
 const ids=Object.keys(geo?.routes||{});count.textContent=ids.length+' of 23 geographic outlines loaded';
 const q=(search.value||'').toLocaleLowerCase().trim(),mode=filter.value;
 const entries=tracks.filter(t=>{const has=!!geo?.routes?.[t.id];return (mode==='all'||(mode==='imported'?has:!has))&&(!q||(t.name+' '+t.city+' '+t.country).toLocaleLowerCase().includes(q))});
 body.replaceChildren();empty.hidden=entries.length!==0;
 for(const t of entries){const data=geo?.routes?.[t.id],tr=document.createElement('tr'),name=document.createElement('td'),button=document.createElement('button');button.type='button';button.textContent=t.name;button.title='Open '+t.name+' in the driving simulator';button.addEventListener('click',()=>{window.LLL_CIRCUIT_ARCADE?.selectCircuit(t.id);document.getElementById('geo33-compare')?.scrollIntoView({behavior:'smooth',block:'start'})});name.appendChild(button);tr.appendChild(name);
 const status=document.createElement('td'),label=document.createElement('span');label.className=data?'geo34-ok':'geo34-wait';label.textContent=data?'Unofficial geographic outline':'Schematic fallback';status.appendChild(label);tr.appendChild(status);
 const km=document.createElement('td');km.textContent=data&&Number.isFinite(data.sourceKm)?Number(data.sourceKm).toFixed(3)+' km source vs '+t.lengthKm.toFixed(3)+' km listed':t.lengthKm.toFixed(3)+' km listed (no geographic source)';tr.appendChild(km);
 const info=document.createElement('td');info.textContent=data?((data.sourcePoints||'Unknown')+' source points · region plausibility screened · start/direction not certified'):'No actual coordinate file included for this venue';tr.appendChild(info);body.appendChild(tr)}
}
filter.addEventListener('change',render);search.addEventListener('input',render);if(geo?.subscribe)geo.subscribe(render);render();window.LLL_GEO_HIGH34_LEDGER={render,getRows:()=>body.rows.length};
})();
