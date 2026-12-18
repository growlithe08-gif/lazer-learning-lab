(() => {
 'use strict';
 const $=x=>document.querySelector(x), data=window.LLL_CROSSROADS||[], archive=(typeof AWARD_WINNERS!=='undefined'&&AWARD_WINNERS.nobel)||[];
 const medicine=archive.find(x=>x.id==='nobel-nobel-prize-in-physiology-or-medicine');
 if(!medicine||!data.length)throw Error('Crossroads requires the canonical Nobel Medicine winner collection and investigation definitions');
 const source=medicine.officialArchive||'https://www.nobelprize.org/prizes/medicine/all-nobel-laureates-in-physiology-or-medicine/';
 const winners=new Map();medicine.rows.forEach(r=>{const yr=Number(r[0]);const prior=winners.get(yr)||[];prior.push(String(r[2]));winners.set(yr,prior)});
 for(const s of data){if(!winners.has(s.year)||s.stops.length!==3)throw Error('No Nobel prize year or stops for story '+s.year)}
 const theme=$('#topic-filter'), period=$('#period-filter'), query=$('#crossroads-search'), cards=$('#crossroads-cards');
 const stageTitle=$('#stage-title'),stageSummary=$('#stage-summary'),stageLaureates=$('#stage-laureates'),stageQuestion=$('#stage-question'),stageStops=$('#stage-stops'),status=$('#crossroads-progress'),count=$('#crossroads-count');
 const safeKey='lll-crossroads-visited-v1';let visited={};try{visited=JSON.parse(localStorage.getItem(safeKey)||'{}')||{}}catch(_){visited={}}
 const persist=()=>{try{localStorage.setItem(safeKey,JSON.stringify(visited))}catch(_){/* no storage permission: still works for this session */}};
 const themes=[...new Set(data.map(v=>v.theme))].sort();themes.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;theme.appendChild(o)});
 const decades=[...new Set(data.map(v=>Math.floor(v.year/10)*10))].sort((a,b)=>b-a);decades.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x+'s';period.appendChild(o)});
 let active=data[0].year;
 const completed=s=>s.stops.filter((_,i)=>visited[`${s.year}-${i}`]).length;
 const updateStatus=()=>{const total=Object.values(visited).filter(Boolean).length;status.textContent=`${total} of ${data.length*3} stops marked explored on this browser. Current route: ${completed(data.find(s=>s.year===active))} of 3.`};
 function show(s,focus=false){active=s.year;stageTitle.textContent=`${s.year} · ${s.title}`;stageSummary.textContent=s.summary;stageLaureates.textContent='Indexed laureates: '+winners.get(s.year).join(', ');stageQuestion.textContent='Consider: '+s.question;$('#stage-source').href=source;
  stageStops.replaceChildren();s.stops.forEach((stop,i)=>{
    const card=document.createElement('article');card.className='stage-stop';const tag=document.createElement('p');tag.className='label';tag.textContent=`STOP ${i+1} OF 3`;
    const h=document.createElement('h3');h.textContent=stop.title;const p=document.createElement('p');p.textContent=stop.prompt;
    const link=document.createElement('a');link.href=stop.href;link.textContent='Visit this institute →';
    const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed',String(!!visited[`${s.year}-${i}`]));button.textContent=visited[`${s.year}-${i}`]?'Visited ✓ · undo':'Mark this stop explored';
    button.addEventListener('click',()=>{const key=`${s.year}-${i}`;visited[key]=!visited[key];persist();button.setAttribute('aria-pressed',String(visited[key]));button.textContent=visited[key]?'Visited ✓ · undo':'Mark this stop explored';updateStatus();drawCards()});
    card.append(tag,h,p,link,button);stageStops.appendChild(card)});
    updateStatus();if(focus){stageTitle.focus();stageTitle.scrollIntoView({behavior:window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
 }
 function drawCards(){const word=query.value.trim().lllFold();const filtered=data.filter(s=>{
   return (theme.value==='all'||s.theme===theme.value) && (period.value==='all'||Math.floor(s.year/10)*10===Number(period.value)) && (!word || `${s.year} ${s.title} ${s.theme} ${s.summary} ${(winners.get(s.year)||[]).join(' ')}`.lllFold().includes(word))});
   cards.replaceChildren();filtered.forEach(s=>{const card=document.createElement('article');card.className='entry'+(s.year===active?' selected':'');
     const meta=document.createElement('p');meta.className='label';meta.textContent=`${s.year} · ${s.theme}`;
     const h=document.createElement('h3');h.textContent=s.title;const p=document.createElement('p');p.textContent=s.summary;
     const x=document.createElement('p');x.className='mini-stat';x.textContent=`${completed(s)} of 3 institute stops explored`;
     const open=document.createElement('button');open.type='button';open.className='crossroads-open';open.textContent='Open investigation';open.addEventListener('click',()=>{show(s,true);drawCards()});
     card.append(meta,h,p,x,open);cards.appendChild(card)});
   count.textContent=`${filtered.length} of ${data.length} investigations shown.`;
   if(!filtered.length){const p=document.createElement('p');p.textContent='No investigations match these filters. Try a different topic or decade.';cards.appendChild(p)};
 }
 theme.addEventListener('change',drawCards);period.addEventListener('change',drawCards);query.addEventListener('input',drawCards);
 $('#reset-crossroads').addEventListener('click',()=>{visited={};persist();show(data.find(x=>x.year===active));drawCards()});
 let fromUrl=null;try{const params=new URLSearchParams(location.search);fromUrl=Number(params.get('year'))}catch(_){/* optional route hint */}
 show(data.find(s=>s.year===fromUrl)||data[0]);drawCards();
})();
