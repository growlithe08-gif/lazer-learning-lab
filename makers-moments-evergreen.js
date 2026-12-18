(()=>{'use strict';
const kind=document.body.dataset.archiveKind;
const data=(window.LLL_PEOPLE_ARCHIVE||{})[kind]||[];
const root=document.getElementById('archive-months');
const search=document.getElementById('archive-search');
const month=document.getElementById('archive-month');
const count=document.getElementById('archive-count');
const shortcuts=document.getElementById('archive-shortcuts');
const clear=document.getElementById('archive-clear');
if(!root||!search||!month||!count)return;
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
months.forEach((n,i)=>month.add(new Option(n,String(i+1).padStart(2,'0'))));
function safeUrl(s){try{const u=new URL(s,location.href);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch(e){return null;}}
function card(p){
const m=Number(p.date.slice(5,7))-1;const day=Number(p.date.slice(8,10));
const label=kind==='makers'?'Date of passing':'Date of birth';
const week=p.weekId?'makers-and-moments-week.html?week='+encodeURIComponent(p.weekId):'';
const source=safeUrl(p.source);
const bio=p.biography||p.intro||'';
const detail=(bio||p.connection)?'<details class="archive-biography"><summary>'+ (kind==='makers'?'Read remembrance':'Read profile')+'</summary>'+ (bio?'<p>'+esc(bio)+'</p>':'')+(p.connection?'<p>'+esc(p.connection)+'</p>':'')+'</details>':'';
const photo='images/people/'+kind+'/'+slug(p.name)+'.jpg';
return '<article class="archive-person '+(kind==='moments'?'birthday':'')+'">'
+'<figure class="archive-person-photo" data-initials="'+esc(String(p.name).split(/\s+/).filter(Boolean).map(w=>w[0]).filter(c=>/\p{L}/u.test(c)).slice(0,2).join('').toUpperCase())+'"><img loading="lazy" src="'+photo+'" alt="Portrait of '+esc(p.name)+'" onerror="this.closest(\'figure\').classList.add(\'empty\');this.remove()"></figure>'
+'<h3>'+esc(p.name)+'</h3><span class="archive-date-label">'+label+'</span>'
+'<time datetime="'+esc(p.date)+'">'+day+' '+months[m]+' '+p.date.slice(0,4)+'</time>'
+'<p class="archive-role">'+esc(p.role)+'</p>'+(p.biography?'<p class="archive-excerpt">'+esc((p.biography.match(/^.*?[.!?](?=\s|$)/)||[p.biography])[0].slice(0,220))+'</p>':'')+detail
+'<div class="archive-person-actions">'+(week?'<a href="'+week+'">Original archived week</a>':'')
+(source?'<a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">Research background</a>':'')+'</div></article>';
}
function render(){
const q=search.value.trim().toLocaleLowerCase();const m=month.value;
const found=data.filter(p=>(!m||p.date.slice(5,7)===m)&&(!q||(p.name+' '+p.role+' '+p.date+' '+(p.theme||'')).toLocaleLowerCase().includes(q)));
count.textContent=found.length+' of '+data.length+' people shown · chronological by month, day, earliest year';
let blocks=[],links=[];
for(let i=1;i<=12;i++){
 const mm=String(i).padStart(2,'0');const rows=found.filter(p=>p.date.slice(5,7)===mm);if(!rows.length)continue;
 links.push('<a href="#month-'+mm+'">'+months[i-1].slice(0,3)+'</a>');
 blocks.push('<section class="archive-month" id="month-'+mm+'"><h2>'+months[i-1]+' <small>('+rows.length+')</small></h2><div class="archive-grid">'+rows.map(card).join('')+'</div></section>');
}
shortcuts.innerHTML=links.join('');
root.innerHTML=blocks.join('')||'<p class="archive-empty">No people match your search. Try another name or <button type="button" id="archive-reset-in-empty">clear the filters</button>.</p>';
const resetInEmpty=document.getElementById('archive-reset-in-empty');if(resetInEmpty)resetInEmpty.addEventListener('click',reset);
}
function reset(){search.value='';month.value='';render();search.focus();}
search.addEventListener('input',render);month.addEventListener('change',render);if(clear)clear.addEventListener('click',reset);
render();
})();