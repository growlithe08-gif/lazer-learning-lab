/* Lazer Learning Lab · Museum Compass
 * High 14: replaces the broken legacy wing switcher with a searchable 103-room,
 * 21-wing navigator. Uses only the release's real page and wing registry.
 * The five dedicated immersive environments keep their own scene navigation.
 */
(function () {
  'use strict';
  const source = window.LLL_MUSEUM_ROOMS;
  if (!source || !Array.isArray(source.rooms) || !Array.isArray(source.wings)) return;
  if (document.querySelector('[data-wing-switcher]')) return;
  const rooms = source.rooms;
  const wings = source.wings;
  const wingByNumber = new Map(wings.map(wing => [Number(wing.number),wing]));
  const currentFile = document.documentElement.getAttribute('data-lab-page') || decodeURIComponent((window.location.pathname.split('/').pop() || 'index.html'));
  const currentRoom = rooms.find(room => room.file === currentFile);
  const currentWing = currentRoom ? currentRoom.wing : 0;
  const accents = {0:'#8dd8d3',1:'#7fc6f5',2:'#86d4ea',3:'#7fd6dc',4:'#96ecb9',5:'#b9d690',6:'#ffd48a',7:'#d5c2f0',8:'#ebb6c8',9:'#f3c98a',10:'#6fa8e8',11:'#8fe3c8',12:'#a2e6a8',13:'#d3d58f',14:'#eeb0a6',15:'#ecb2d2',16:'#9fc48c',17:'#ecd57f',18:'#f6df9a',19:'#ffc674',20:'#e2a6be',21:'#c4d9a6'};
  const accent = accents[currentWing] || accents[0];
  document.body.dataset.museumWing = String(currentWing);
  document.documentElement.style.setProperty('--museum-wing-accent',accent);

  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = 'museum-compass.css';
  document.head.appendChild(style);
  // The original wing navigation stylesheet is harmless, but the new stylesheet
  // intentionally comes last to reconcile its old toggle and panel rules.

  function node(tag, className, text) {
    const element=document.createElement(tag);
    if(className)element.className=className;
    if(text!==undefined)element.textContent=text;
    return element;
  }
  function anchor(label,href,classname) {
    const a=node('a',classname||'',label);
    a.href=href;
    return a;
  }
  function normalized(s) {
    return String(s||'').toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  }
  const container=node('div','wing-switcher museum-compass');
  container.setAttribute('data-wing-switcher','');
  const button=node('button','wing-switcher-toggle museum-compass-launch','Explore the Lab');
  button.type='button';
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-keyshortcuts','Alt+W');
  button.title='Find any museum room (Alt+W)';
  const dialog=node('dialog','wing-switcher-panel museum-compass-dialog');
  dialog.id='museum-compass-dialog';
  dialog.setAttribute('aria-labelledby','museum-compass-heading');
  button.setAttribute('aria-controls',dialog.id);

  const top=node('div','museum-compass-header');
  const kicker=node('p','museum-compass-kicker','LAZER LEARNING LAB · THE WAYFINDER');
  const heading=node('h2','','Explore the Lab');heading.id='museum-compass-heading';
  const sub=node('p','museum-compass-sub',(wings.filter(wing=>wing.number).length)+' wings, '+rooms.length+' actual rooms. Search, select a wing, or pick up your journey.');
  const close=node('button','museum-compass-close','Close ×');close.type='button';close.setAttribute('aria-label','Close room finder');
  const titleBlock=node('div'); titleBlock.append(kicker,heading,sub);
  top.append(titleBlock,close);dialog.append(top);
  const form=node('form','museum-compass-form');form.setAttribute('role','search');
  const label=node('label','museum-compass-label','Find a room, sport, award or exhibit');
  label.htmlFor='museum-compass-search';
  const input=node('input','museum-compass-search');input.type='search';input.id='museum-compass-search';
  input.autocomplete='off';input.placeholder='Try “Michelin”, “Gallery”, “Formula 1”…';
  form.append(label,input);form.addEventListener('submit',e=>e.preventDefault());dialog.append(form);
  const filterTitle=node('h3','museum-compass-filter-title','Choose a wing');dialog.append(filterTitle);
  const filters=node('div','museum-compass-filters');filters.setAttribute('role','group');filters.setAttribute('aria-label','Filter room results by wing');
  const all=node('button','museum-compass-filter','All '+rooms.length+' rooms');all.type='button';all.dataset.filter='all';filters.append(all);
  wings.filter(wing=>wing.number).forEach(wing=>{
    const chip=node('button','museum-compass-filter',String(wing.number).padStart(2,'0')+' · '+wing.name);
    chip.type='button';chip.dataset.filter=String(wing.number);
    filters.append(chip);
  });dialog.append(filters);

  const quick=node('section','museum-compass-quick');
  const quickTitle=node('h3','','Continue in this wing');
  const quickLinks=node('div','museum-compass-quick-links');
  quick.append(quickTitle,quickLinks);
  dialog.append(quick);
  const resultHeader=node('div','museum-compass-result-header');
  const resultTitle=node('h3','','Museum rooms');
  const count=node('p','museum-compass-count');count.id='museum-compass-count';count.setAttribute('aria-live','polite');
  resultHeader.append(resultTitle,count);
  dialog.append(resultHeader);
  const results=node('div','museum-compass-results');dialog.append(results);
  const more=node('button','museum-compass-more','Show more rooms');more.type='button';dialog.append(more);
  const footer=node('div','museum-compass-footer');
  footer.append(anchor('Grand Atrium','index.html'),anchor('All rooms directory','site-directory.html'),anchor('Campus Walk','city-walk.html'));
  const hint=node('span','','Alt+W to open · Esc to close');footer.append(hint);
  dialog.append(footer);
  container.append(button,dialog);
  document.body.appendChild(container);

  // All feature links come from the indexed, existing HTML files.
  const featuredByWing={
    0:['wings.html','site-directory.html','city-walk.html','immersive-visits.html'],
    1:['milky-way.html','map.html','astral.html','solar-system.html'],
    2:['time-machine.html','chronicle-corridor.html','architecture.html','lost-worlds.html'],
    3:['gallery.html','awards.html','screen-archive.html','awards-ceremonies.html'],
    4:['innovation.html','anatomy.html','periodic-table.html','fact-or-fiction.html','aircraft-airlines.html','military-vehicles.html','global-companies.html'],
    5:['departures.html','airport-terminal.html','airports-atlas.html','countries.html','animals.html','passport.html'],
    6:['f1.html','olympics.html','fifa-world-cup.html','premier-league.html','la-liga.html','serie-a.html','bundesliga.html','ligue-1.html','efl.html','nba.html','mlb.html','nfl.html','nhl.html','motogp.html','tennis.html','cricket.html','boxing-championship.html','chess.html','world-rally.html','tour-de-france.html'],
    7:['makers.html','moments.html','in-memoriam.html'],
    8:['library.html','connections.html','dictionary.html','quotes.html'],
    9:['michelin.html','michelin.html#edition-dubai-2026','michelin.html#edition-singapore-2026']
  };
  function nearby() {
    const featured=featuredByWing[currentWing]||featuredByWing[0];
    const desired=featured.filter(file=>file!==currentFile);
    const matches=desired.map(file=>rooms.find(room=>room.file===file)).filter(Boolean);
    const currentWingRooms=rooms.filter(room=>room.wing===currentWing && room.file!==currentFile);
    for(const room of currentWingRooms)if(!matches.includes(room))matches.push(room);
    return matches.slice(0,4);
  }
  function renderNearby(){
    quickTitle.textContent=currentWing===0?'Continue your visit':'Continue in '+(wingByNumber.get(currentWing)?.name||'this wing');
    quickLinks.replaceChildren(...nearby().map(room=>{
      const a=anchor(room.title,room.file);
      a.title=room.description;
      return a;
    }));
  }
  let activeWing='all';
  let visible=12;
  function selectedRooms() {
    const q=normalized(input.value);
    const terms=q?q.split(/\s+/).filter(Boolean):[];
    return rooms.filter(room=>{
      if(activeWing!=='all'&&String(room.wing)!==activeWing)return false;
      if(!terms.length)return true;
      const haystack=normalized([room.title,room.description,room.keywords,room.file,wingByNumber.get(room.wing)?.name].join(' '));
      return terms.every(word=>haystack.includes(word));
    }).sort((a,b)=>{
      if(terms.length){
        // Put exact title and filename matches ahead of description-only matches.
        function score(room){const title=normalized(room.title),file=normalized(room.file),q=terms.join(' ');
          return (title===q?20:0)+(title.startsWith(q)?10:0)+(title.includes(q)?5:0)+(file.includes(q)?3:0)+(room.wing===currentWing?1:0);
        }
        const order=score(b)-score(a);if(order)return order;
      }
      if(a.wing===currentWing&&b.wing!==currentWing)return -1;
      if(b.wing===currentWing&&a.wing!==currentWing)return 1;
      return (a.wing||9)-(b.wing||9)||a.title.localeCompare(b.title);
    });
  }
  function render(){
    filters.querySelectorAll('button').forEach(chip=>{
      const on=chip.dataset.filter===activeWing;
      chip.classList.toggle('is-active',on);chip.setAttribute('aria-pressed',String(on));
    });
    const found=selectedRooms();
    count.textContent=found.length?`Showing ${Math.min(visible,found.length)} of ${found.length} matching rooms`:'No rooms match this search';
    const items=found.slice(0,visible).map(room=>{
      const a=anchor('',room.file,'museum-compass-result');
      const topLine=node('span','museum-compass-result-top');
      topLine.append(node('span','museum-compass-result-wing',room.wing?'Wing '+String(room.wing).padStart(2,'0')+' · '+(wingByNumber.get(room.wing)?.name||''):'Atrium & services'));
      if(room.file===currentFile){const now=node('span','museum-compass-here','You are here');topLine.append(now);a.setAttribute('aria-current','page');}
      a.append(topLine,node('strong','',room.title),node('span','museum-compass-result-info',room.description));
      return a;
    });
    if(!items.length){const empty=node('p','museum-compass-empty','No matching rooms. Try another keyword or select All rooms.');results.replaceChildren(empty)}
    else results.replaceChildren(...items);
    more.hidden=found.length<=visible;
    if(!more.hidden)more.textContent='Show 12 more rooms ('+(found.length-visible)+' remaining)';
  }
  filters.addEventListener('click',event=>{
    const chip=event.target.closest('button[data-filter]');
    if(!chip)return;
    activeWing=chip.dataset.filter;visible=12;render();
  });
  input.addEventListener('input',()=>{visible=12;render();});
  more.addEventListener('click',()=>{visible+=12;render();});
  function open(){
    if(dialog.open)return;
    if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
    button.setAttribute('aria-expanded','true');
    renderNearby();render();input.focus();
  }
  function shut(){
    if(!dialog.open)return;
    if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');button.focus();}
  }
  button.addEventListener('click',()=>dialog.open?shut():open());
  close.addEventListener('click',shut);
  dialog.addEventListener('click',event=>{if(event.target===dialog)shut();});
  dialog.addEventListener('close',()=>{button.setAttribute('aria-expanded','false');button.focus();});
  document.addEventListener('keydown',event=>{
    // High 20: explicitly dismiss the Compass on Escape. Relying on native
    // dialog cancel alone failed in some injected and embedded environments.
    if (event.key === 'Escape' && dialog.open) { event.preventDefault(); shut(); return; }
    const target=event.target;
    const typing=target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
    if(event.altKey&&!event.ctrlKey&&!event.metaKey&&event.key.toLowerCase()==='w'&&!typing){
      event.preventDefault();if(dialog.open)shut();else open();
    }
  });
  renderNearby();render();

  // Repeated content sections are unnecessary. This quiet cross-wing route
  // footer is a consistent stop on ordinary pages only, never in scene rooms.
  const main=document.querySelector('main');
  if(main&&currentFile!=='index.html'&&!document.querySelector('.museum-continue')){
    const related=window.LLL_ROOM_SPORT?[{title:'Wing hall · Sports & Champions',file:'wing-experiences.html?wing=6'}]:nearby().slice(0,3);
    if(related.length){
      const region=node('aside','museum-continue');
      region.setAttribute('aria-label','Continue exploring the Lab');
      region.append(node('span','museum-continue-kicker','YOUR NEXT EXHIBIT'),node('h2','',currentWing?'Continue through '+(wingByNumber.get(currentWing)?.name||'the Lab'):'Explore another room'));
      const row=node('nav','museum-continue-links');row.setAttribute('aria-label','Recommended museum rooms');
      related.forEach(room=>row.append(anchor(room.title+' ↗',room.file)));
      row.append(anchor('Return to Grand Atrium','index.html'));
      region.append(row);
      main.insertAdjacentElement('afterend',region);
    }
  }
  // Ensure a skip-to-content affordance on the plain legacy pages lacking it.
  if(main&&!document.querySelector('a.skip,a.site-skip-link,a[href="#main-content"]')){
    if(!main.id)main.id='lab-primary-content';
    const skip=anchor('Skip to main content','#'+main.id,'museum-skip-link');
    document.body.insertBefore(skip,document.body.firstChild);
  }
})();
