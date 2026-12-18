/* Lazer Learning Lab · High 27 · Museum-wide Atlas design shell.
 * Adds navigable presentation, never replaces exhibit handlers/data. */
(()=>{'use strict';
function init(){
 const root=document.documentElement;const file=document.documentElement.getAttribute('data-lab-page')||decodeURIComponent(location.pathname.split('/').pop()||'index.html');
 const register=window.LLL_MUSEUM_ROOMS;const rooms=Array.isArray(register?.rooms)?register.rooms:[];
 const wings=Array.isArray(register?.wings)?register.wings:[];
 const current=rooms.find(r=>r.file===file);
 /* T9a: the immersive wing portal names the wing it is showing (?wing=N), not the Atrium. */
 const qWing=file==='wing-experiences.html'?Number(new URLSearchParams(location.search).get('wing'))||1:0;
 const wing=wings.find(w=>w.number===(qWing||current?.wing));
 const legacy=!!document.querySelector('.legacy-page-main');
 document.body.dataset.museumStyle=legacy?'master-reimagined':file==='index.html'||/^(city-walk|circuits-stadiums|stadium-night|milky-way|wing-experiences|wings)\.html$/.test(file)?'immersive':'institute';
 if(document.querySelector('.museum27-topbar'))return;
 const el=(tag,cl,text)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(text!=null)e.textContent=text;return e};
 const anchor=(text,href,cl)=>{const a=el('a',cl,text);a.href=href;return a};
 const top=el('div','museum27-topbar');top.setAttribute('role','banner');
 const inner=el('div','museum27-inner');top.append(inner);
 const brand=anchor('', 'index.html','museum27-mark');brand.setAttribute('aria-label','Return to Lazer Learning Lab Grand Atrium');
 brand.append(el('span','museum27-symbol','L'));
 const brandText=el('span','museum27-brand-text','LAZER LEARNING LAB');brandText.append(el('small','museum27-brand-line','THE IMMERSIVE MUSEUM'));brand.append(brandText);inner.append(brand);
 const locationBox=el('div','museum27-location');locationBox.append(el('small','',wing?'WING '+String(wing.number).padStart(2,'0')+' · '+wing.name:'THE GRAND ATRIUM'));
 locationBox.append(el('strong','',current?.title||document.title.replace(/\s*[—|·-]\s*Lazer Learning Lab.*$/i,'')));
 inner.append(locationBox,el('div','museum27-spacer'));
 const actions=el('nav','museum27-actions');actions.setAttribute('aria-label','Museum-wide navigation');
 const nav2=(label,sub,href)=>{const a=el('a','museum27-nav2');a.href=href;a.append(el('span','',label),el('small','',sub));if(href.split('#')[0]===file)a.setAttribute('aria-current','page');return a};
 actions.append(nav2('Observatory','Atrium','index.html'),nav2('Curriculum','Nine Wings','wings.html'),nav2('Lexicon','Dictionary','dictionary.html'),nav2('Archives',"What's New",'updates.html'),nav2('Field Notes','Passport','passport.html'));
 const details=el('details','museum27-menu');const summary=el('summary','museum27-nav2');summary.append(el('span','','Syllabus ☰'),el('small','','All rooms'));details.append(summary);
 const panel=el('div','museum27-panel');const intro=el('div','museum27-panel-intro');intro.append(el('h2','','Explore the Museum'),el('span','',`${rooms.length||103} rooms`));panel.append(intro);
 const search=el('input','museum27-search');search.type='search';search.placeholder='Search galleries, people, awards, sports…';search.setAttribute('aria-label','Search museum rooms');panel.append(search);
 const list=el('div','museum27-room-list');list.setAttribute('role','navigation');list.setAttribute('aria-label','Museum rooms');
 const actualRooms=rooms.length?rooms:[{file:'about.html',title:'About',wing:0},{file:'countries.html',title:'Countries',wing:5},{file:'wing-experiences.html?wing=6',title:'Sports',wing:6},{file:'awards.html',title:'Awards',wing:3},{file:'michelin.html',title:'Michelin',wing:5},{file:'makers.html',title:'Makers',wing:7},{file:'moments.html',title:'Moments',wing:7},{file:'library.html',title:'Library',wing:8}];
 actualRooms.forEach(r=>{const a=anchor('',r.file);a.dataset.search=(r.title+' '+r.file+' '+(r.description||'')+' '+(wings.find(w=>w.number===r.wing)?.name||'')).toLowerCase();
 a.append(el('small','',r.wing?'WING '+String(r.wing).padStart(2,'0'):'ATRIUM'),el('span','',r.title));if(r.file===file)a.setAttribute('aria-current','page');list.append(a)});
 panel.append(list);const count=el('p','museum27-room-count','All '+actualRooms.length+' rooms');count.setAttribute('aria-live','polite');panel.append(count);
 const links=el('div','museum27-panel-links');links.append(anchor('Directory','site-directory.html'),anchor('What’s New','updates.html'),anchor('About','about.html'),anchor('Editorial Policy','policy.html'));panel.append(links);
 const hits=el('div','museum27-hits');hits.hidden=true;hits.setAttribute('aria-label','Search results');search.insertAdjacentElement('afterend',hits);
 const showHits=()=>{const q=search.value.trim();if(q.length<2){hits.hidden=true;hits.innerHTML='';return}
  const go=()=>{const r=(window.LLL_SYLLABUS_FIND?window.LLL_SYLLABUS_FIND(q):[]).slice(0,10);hits.innerHTML='';r.forEach(x=>{const a=document.createElement('a');a.href=x.href;const s1=document.createElement('strong');s1.textContent=x.title;const s2=document.createElement('small');s2.textContent=x.why;a.append(s1,s2);hits.append(a)});hits.hidden=!r.length};
  if(window.LLL_SYLLABUS_FIND&&window.LLL_SYLLABUS_READY&&window.LLL_SYLLABUS_READY())return go();
  const ld=()=>{window.LLL_SYLLABUS_LOAD(go)};if(window.LLL_SYLLABUS_FIND)return ld();const sc=document.createElement('script');sc.src='syllabus-engine.js';sc.onload=ld;document.head.appendChild(sc)};
 search.addEventListener('input',showHits);
 search.addEventListener('input',()=>{const q=search.value.toLocaleLowerCase().trim();let n=0;list.querySelectorAll('a').forEach(a=>{a.hidden=!!q&&!a.dataset.search.includes(q);if(!a.hidden)n++});count.textContent=n+' matching rooms'});
 details.addEventListener('toggle',()=>{if(details.open){search.focus()}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&details.open){details.open=false;summary.focus()}});
 document.addEventListener('click',e=>{if(details.open&&!details.contains(e.target))details.open=false});
 details.append(panel);actions.append(details);inner.append(actions);
 const before=document.body.firstElementChild;if(before?.matches?.('.site-skip-link, a[href="#main-content"].skip-link'))before.insertAdjacentElement('afterend',top);else if(before)document.body.insertBefore(top,before);else document.body.append(top);
 if(legacy){const hero=document.querySelector('.legacy-page-main>.hero');if(hero){hero.dataset.museumMark=String(current?.wing||'L').padStart(2,'0');
 const wrap=hero.querySelector('.wrap');if(wrap&&!wrap.querySelector('.museum27-topic-bar')){const bar=el('nav','museum27-topic-bar');bar.setAttribute('aria-label','From this exhibit');
 bar.append(anchor('Grand Atrium','index.html'),anchor(wing?'Explore '+wing.name:'All Wings',wing?.home||'wings.html'),anchor('All Rooms','site-directory.html'));wrap.append(bar)}}
 }
 if(file==='about.html'){
 const hero=document.querySelector('.legacy-page-main>.hero');const div=el('div','museum27-about-gallery');
 [['01 · THE COLLECTION','Eight immersive wings','wings.html','Every subject has an entrance.'],['02 · THE ARCHIVES','History, science & culture','site-directory.html','Follow the original research into redesigned rooms.'],['03 · YOUR GUIDE','Beam and museum navigation','index.html','Explore the museum through the Grand Atrium.']].forEach(([k,t,u,sub])=>{const a=anchor('',u);a.append(el('small','',k),el('strong','',t),el('span','',sub));div.append(a)});
 if(hero)hero.insertAdjacentElement('afterend',div);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
