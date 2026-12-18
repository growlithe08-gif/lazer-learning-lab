/* Globally distributed, organizer-referenced venues shared by the flat map,
   Astral globe and Sports Complex. Coordinates are approximate map pins. */
(() => {
 'use strict';
 const layers=window.LLL_MAP_LAYERS||[];
 const stadiums=layers.find(l=>l.id==='stadiums'),arenas=layers.find(l=>l.id==='arenas');
 if(!stadiums||!arenas)return;
 const additions=[
  {id:'fnb-johannesburg',name:'FNB Stadium (Soccer City)',where:'Johannesburg, South Africa',coords:[-26.2348,27.9827],note:'2010 FIFA World Cup opening match and final venue',region:'Africa',source:'https://www.fifa.com/en/articles/five-unforgettable-world-cup-opening-matches'},
  {id:'alassane-ouattara',name:'Alassane Ouattara Stadium',where:'Abidjan, Côte d’Ivoire',coords:[5.467,-3.980],note:'2023 Africa Cup of Nations final venue',region:'Africa',source:'https://inside.fifa.com/organisation/president/news/gianni-infantino-says-caf-africa-cup-of-nations-brought-the-continent'},
  {id:'cairo-international',name:'Cairo International Stadium',where:'Cairo, Egypt',coords:[30.0728,31.3115],note:'A major Egyptian national football venue',region:'Africa',source:'https://inside.fifa.com/fr/news/stade-international-caire-1105525'},
  {id:'gelora-bung-karno',name:'Gelora Bung Karno Stadium',where:'Jakarta, Indonesia',coords:[-6.2186,106.8025],note:'2007 AFC Asian Cup final venue',region:'Asia',source:'https://www.the-afc.com/en/more/news/great_grounds_of_asia_gelora_bung_karno_stadium.html'},
  {id:'bukit-jalil',name:'Bukit Jalil National Stadium',where:'Kuala Lumpur, Malaysia',coords:[3.0546,101.6918],note:'2007 AFC Asian Cup matches and Malaysian national football',region:'Asia',source:'https://www.the-afc.com/en/more/news/great_grounds_of_asia_national_stadium_bukit_jalil.html'},
  {id:'rajamangala',name:'Rajamangala National Stadium',where:'Bangkok, Thailand',coords:[13.755,100.622],note:'Thailand national football and Asian qualifiers',region:'Asia',source:'https://www.the-afc.com/en/national/fifa_world_cup/news/great_grounds_of_asia_rajamangala_stadium.html'},
  {id:'seoul-world-cup',name:'Seoul World Cup Stadium',where:'Seoul, South Korea',coords:[37.5682,126.8974],note:'Built for the 2002 FIFA World Cup',region:'Asia',source:'https://www.the-afc.com/en/more/news/great_grounds_of_asia_seoul_world_cup_stadium.html'},
  {id:'zayed-sports-city',name:'Zayed Sports City Stadium',where:'Abu Dhabi, United Arab Emirates',coords:[24.414,54.454],note:'2019 AFC Asian Cup final venue',region:'Asia',source:'https://www.the-afc.com/en/national/afc_asian_cup/news/great_grounds_of_asia_zayed_sports_city.html'},
  {id:'centenario',name:'Estadio Centenario',where:'Montevideo, Uruguay',coords:[-34.8949,-56.1531],note:'Scheduled venue for the 2026 CONMEBOL Libertadores final (28 November; not yet played)',region:'South America',source:'https://gol.conmebol.com/libertadores/es/news/la-final-de-la-conmebol-libertadores-2026-se-disputara-en-montevideo'},
  {id:'monumental-river',name:'Estadio Más Monumental',where:'Buenos Aires, Argentina',coords:[-34.5453,-58.4496],note:'River Plate home and CONMEBOL Libertadores venue',region:'South America',source:'https://gol.conmebol.com/libertadores/es/team/26'},
  {id:'sydney-olympic',name:'Stadium Australia',where:'Sydney, Australia',coords:[-33.8471,151.0634],note:'Sydney Olympic Park stadium',region:'Oceania',source:'https://library.olympics.com/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?documentId=206950&parentDocumentId=68090&skipCopyright=true&skipWatermark=true'}
 ];
 const known=new Set(stadiums.items.map(i=>i.id));
 additions.forEach(v=>{if(!known.has(v.id))stadiums.items.push(v)});
 const regions=[['Europe',-12,35,72,45],['Africa',-20,-36,38,55],['Asia',38,-1,80,180],['North America',-170,5,82,-50],['South America',-82,-57,15,-33],['Oceania',110,-50,0,180]];
 const regionFor=v=>v.region||((regions.find(r=>{const [lat,lon]=v.coords;return lon>=r[1]&&lon<=r[4]&&lat>=r[2]&&lat<=r[3]})||[])[0]||'International');
 // Explicit geographic metadata only; no claims of current team tenancy.
 for(const layer of [stadiums,arenas])for(const item of layer.items)item.region=regionFor(item);
 const staleArena=arenas.items.find(v=>v.id==='cryptocom');if(staleArena)staleArena.note='NBA Lakers, NHL Kings and other events';
 const o2=arenas.items.find(v=>v.id==='o2');if(o2)o2.note='Concerts and major indoor sports events';
 window.LLL_VENUE_DIRECTORY={stadiums:stadiums.items,arenas:arenas.items,additions};
 const prior=window.lllVenuePanel;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 window.lllVenuePanel=meta=>{
  prior?.(meta);
  const L=layers.find(x=>x.id===meta.layer),it=L?.items.find(x=>x.id===meta.id),panel=document.getElementById('map-info-panel');
  if(!it||!panel)return;
  const more=document.createElement('div');more.className='venue-map-actions';
  more.innerHTML=`<p class="fossil-meta">Map point is approximate, not an entrance or seating coordinate.</p><a class="fly-btn primary" href="sports.html?venue=${encodeURIComponent(meta.layer+':'+it.id)}#sports-complex">🏟 Enter the venue experience →</a>${it.source?`<a class="fly-btn" href="${esc(it.source)}" target="_blank" rel="noopener noreferrer">Organizer record ↗</a>`:''}`;
  panel.append(more);
 };
 const linkId=new URLSearchParams(location.search).get('venue');
 const [layerName,venueId]=String(linkId||'').split(':');
 if(location.pathname.endsWith('map.html')&&layers.some(l=>l.id===layerName&&l.items.some(i=>i.id===venueId))){
  window.LLL_LAYER_ON[layerName]=true;
  document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(()=>{
   const toggle=document.getElementById('toggle-'+layerName);if(toggle)toggle.checked=true;
   window.lllVenuePanel({layer:layerName,id:venueId});
  }));
 }
})();
