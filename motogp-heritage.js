(()=>{'use strict';
if(typeof MOTOGP_CHAMPIONS==='undefined'||!Array.isArray(MOTOGP_CHAMPIONS))return;
const $=id=>document.getElementById(id),data=MOTOGP_CHAMPIONS.map(r=>({...r,era:r.year<=2001?'500cc':'MotoGP'}));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const makers=[...new Set(data.map(r=>r.bike))].sort((a,b)=>a.localeCompare(b));
$('moto-bike').innerHTML='<option value="all">All motorcycles</option>'+makers.map(m=>`<option value="${esc(m)}">${esc(m)}</option>`).join('');
const riders=[...new Set(data.map(r=>r.rider))].sort((a,b)=>a.localeCompare(b)),counts=name=>data.filter(r=>r.rider===name);
for(const id of ['moto-rider-a','moto-rider-b'])$(id).innerHTML=riders.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('');
$('moto-rider-a').value='Valentino Rossi';$('moto-rider-b').value='Marc Márquez';
$('moto-stats').innerHTML=`<div><strong>${data.length}</strong><small>indexed season champions</small></div><div><strong>${riders.length}</strong><small>different title-winning riders</small></div><div><strong>${makers.length}</strong><small>winning motorcycle makes</small></div><div><strong>${data[0].year}–${data.at(-1).year}</strong><small>completed premier-class era</small></div>`;
let visible=30;
function matched(){const q=$('moto-search').value.lllFold().trim(),era=$('moto-era').value,bike=$('moto-bike').value;return data.filter(r=>(era==='all'||(era==='classic'?r.year<=2001:r.year>=2002))&&(bike==='all'||r.bike===bike)&&(!q||[r.year,r.rider,r.bike,r.country].some(s=>String(s).lllFold().includes(q)))).sort((a,b)=>b.year-a.year)}
function render(){const found=matched();$('moto-status').textContent=`${found.length} matching seasons · showing ${Math.min(visible,found.length)} of ${found.length}.`; $('moto-rows').innerHTML=found.slice(0,visible).map(r=>`<tr><th scope="row">${r.year}</th><td>${r.era}</td><td>${esc(r.rider)}</td><td>${esc(r.country.toUpperCase())}</td><td>${esc(r.bike)}</td></tr>`).join('')||'<tr><td colspan="5">No matching championship seasons.</td></tr>';$('moto-more').hidden=found.length<=visible}
for(const id of ['moto-era','moto-bike','moto-search'])$(id).addEventListener(id==='moto-search'?'input':'change',()=>{visible=30;render()});
$('moto-more').addEventListener('click',()=>{visible+=30;render()});$('moto-reset').addEventListener('click',()=>{$('moto-era').value='all';$('moto-bike').value='all';$('moto-search').value='';visible=30;render()});
function riderCard(name){const results=counts(name),first=results[0],bikes=[...new Set(results.map(r=>r.bike))];return `<article class="moto-rider"><h3>${esc(name)}</h3><strong>${results.length}</strong><small>premier-class world ${results.length===1?'title':'titles'}</small><p>Title seasons: ${results.map(r=>r.year).join(', ')}</p><p>Championship-winning motorcycles: ${bikes.map(esc).join(', ')}</p><p>Nation code: ${esc(first.country.toUpperCase())}</p><a href="wing-experiences.html?wing=6">Rider dossier in Sports Wing →</a></article>`}
function compare(){$('moto-compare').innerHTML=riderCard($('moto-rider-a').value)+riderCard($('moto-rider-b').value)};
['moto-rider-a','moto-rider-b'].forEach(id=>$(id).addEventListener('change',compare));
const distribution=makers.map(name=>({name,count:data.filter(r=>r.bike===name).length})).sort((a,b)=>b.count-a.count),max=distribution[0].count;
$('moto-manufacturers').innerHTML='<div class="moto-makers">'+distribution.map(r=>`<div class="moto-maker"><span>${esc(r.name)}</span><div><span style="width:${100*r.count/max}%"></span></div><strong>${r.count}</strong></div>`).join('')+'</div>';
function csvEscape(v){return '"'+String(v??'').replace(/"/g,'""')+'"'};
$('moto-csv').addEventListener('click',()=>{const csv=['Year,Era,Champion,Nation,Motorcycle',...matched().map(r=>[r.year,r.era,r.rider,r.country,r.bike].map(csvEscape).join(','))].join('\r\n');const obj=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=obj;a.download='lll-motogp-premier-class-champions.csv';a.click();setTimeout(()=>URL.revokeObjectURL(obj),1000)});
compare();render();window.LLL_MOTOGP_HERITAGE_READY={seasons:data.length,riders:riders.length,makes:makers.length};
})();
