/* LAZER LEARNING LAB — HIGH 28 / THE EXHIBIT INDEX.
 * Progressive enhancement only: existing room handlers, controls and data remain intact. */
(()=>{'use strict';
 const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
 function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
 function boot(){
  const file=document.documentElement.dataset.labPage||location.pathname.split('/').pop()||'index.html';
  const rooms=window.LLL_MUSEUM_ROOMS?.rooms||[];
  const room=rooms.find(r=>r.file===file);
  if(room&&Number.isFinite(Number(room.wing)))document.body.dataset.museumWing=String(room.wing);
  const main=document.querySelector('.legacy-page-main');
  if(!main||file==='research-log.html'||main.querySelector('.museum28-chapters'))return;
  const sections=[...main.querySelectorAll(':scope > section.section')].filter(sec=>sec.querySelector('h2'));
  if(sections.length<2)return;
  const used=new Set([...document.querySelectorAll('[id]')].map(x=>x.id));
  const nav=make('nav','museum28-chapters');nav.setAttribute('aria-label','Exhibits on this page');
  const wrap=make('div','museum28-chapters-inner');
  const label=make('span','museum28-chapter-label','EXPLORE THIS ROOM');wrap.append(label);
  const details=make('details','museum28-chapter-drawer');
  const summary=make('summary','museum28-chapter-toggle','Jump to a section');details.append(summary);
  const links=make('div','museum28-chapter-links');
  for(const [i,sec] of sections.entries()){
   let id=sec.id; if(!id){id='museum28-exhibit-'+(i+1);let n=1;while(used.has(id)){id='museum28-exhibit-'+(i+1)+'-'+(n++);}sec.id=id;used.add(id)}
   const h=sec.querySelector('h2');const txt=clean(h?.textContent)||'Section '+(i+1);
   const a=make('a','museum28-chapter-link',txt);a.href='#'+encodeURIComponent(id);
   a.addEventListener('click',()=>{details.open=false});links.append(a);
  }
  details.append(links);wrap.append(details);wrap.append(make('span','museum28-chapter-total',sections.length+' EXHIBITS'));nav.append(wrap);
  const hero=main.querySelector(':scope > .hero');if(hero)hero.insertAdjacentElement('afterend',nav);else main.prepend(nav);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
