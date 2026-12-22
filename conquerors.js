/* T29 Conquerors room: map, profile cards, comparison and battle ledger from window.LLL_CONQUERORS */
(function(){
  var D=window.LLL_CONQUERORS, W=window.LLL_WORLD; if(!D) return;
  var $=function(id){return document.getElementById(id)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var nf=function(n){return Number(n).toLocaleString('en-GB')};
  var L=D.leaders, B=D.battles, byId={}; L.forEach(function(l){byId[l.id]=l});
  var ERAS=['Ancient','Medieval','Early modern','Modern','World Wars'];
  var wiki=function(t){return 'https://en.wikipedia.org/wiki/'+encodeURIComponent(t).replace(/%2F/g,'/')};
  var ext=function(t,label){return '<a href="'+wiki(t)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'};
  var area=function(l){return l.area?nf(l.area)+' km² ('+nf(l.sqmi)+' sq mi)':'No peak-area estimate'};
  $('cq-read') && ($('cq-read').textContent=D.read);

  /* ---------- map ---------- */
  var era='all', cur=null, maxA=Math.max.apply(null,L.map(function(l){return l.area||0}));
  var proj=function(lat,lon){return [(lon+180)/360*1000,(90-lat)/180*500]};
  function buildMap(){
    var s='<svg viewBox="0 0 1000 500" role="img" aria-label="World map with one circle per leader, sized by peak empire area"><g>';
    for(var lon=-150;lon<=150;lon+=30){var x=(lon+180)/360*1000; s+='<path class="grat" d="M'+x+' 0V500"/>';}
    for(var lat=-60;lat<=60;lat+=30){var y=(90-lat)/180*500; s+='<path class="grat" d="M0 '+y+'H1000"/>';}
    if(W&&W.c){for(var k in W.c){ if(W.c[k].p) s+='<path class="land" d="'+W.c[k].p+'"/>'; }}
    s+='</g><g id="cq-terr" aria-hidden="true"></g><g id="cq-dots">';
    L.slice().sort(function(a,b){return (b.area||0)-(a.area||0)}).forEach(function(l){
      var p=proj(l.cap[0],l.cap[1]), r=l.area?Math.max(4,Math.sqrt(l.area/maxA)*62):4;
      s+='<circle class="cq-dot'+(l.capApprox?' approx':'')+'" data-id="'+l.id+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+r.toFixed(1)+'"><title>'+esc(l.name+' · '+l.polity)+'</title></circle>';
      s+='<circle class="cq-pin" data-pin="'+l.id+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="1.8"/>';
    });
    $('cq-map').innerHTML=s+'</g></svg>';
    $('cq-map').addEventListener('click',function(e){var t=e.target.closest('.cq-dot'); if(t) select(t.getAttribute('data-id'));});
  }
  function chips(){
    var h='<button type="button" class="cq-chip" data-era="all" aria-pressed="true">All eras</button>';
    ERAS.forEach(function(e){h+='<button type="button" class="cq-chip" data-era="'+e+'" aria-pressed="false">'+e+'</button>'});
    $('cq-era').innerHTML=h;
    $('cq-era').addEventListener('click',function(e){var b=e.target.closest('.cq-chip'); if(!b) return; era=b.getAttribute('data-era');
      [].forEach.call($('cq-era').children,function(c){c.setAttribute('aria-pressed',String(c===b))}); applyEra();});
  }
  function roster(){
    $('cq-roster').innerHTML=L.map(function(l){return '<button type="button" role="listitem" class="cq-pick" data-id="'+l.id+'" data-era="'+esc(l.era)+'">'+esc(l.name)+'</button>'}).join('');
    $('cq-roster').addEventListener('click',function(e){var b=e.target.closest('.cq-pick'); if(b) select(b.getAttribute('data-id'));});
  }
  function applyEra(){
    var on=function(l){return era==='all'||l.era===era};
    [].forEach.call(document.querySelectorAll('.cq-dot'),function(d){d.classList.toggle('is-off',!on(byId[d.getAttribute('data-id')]))});
    [].forEach.call(document.querySelectorAll('.cq-pin'),function(d){d.style.opacity=on(byId[d.getAttribute('data-pin')])?1:0});
    [].forEach.call(document.querySelectorAll('.cq-pick'),function(b){b.hidden=!on(byId[b.getAttribute('data-id')])});
    if(cur&&!on(byId[cur])){var f=L.filter(on)[0]; if(f) select(f.id);}
  }
  function select(id){
    cur=id; var l=byId[id];
    terr(id);
    [].forEach.call(document.querySelectorAll('.cq-dot'),function(d){d.classList.toggle('is-on',d.getAttribute('data-id')===id)});
    [].forEach.call(document.querySelectorAll('.cq-pick'),function(b){b.setAttribute('aria-current',String(b.getAttribute('data-id')===id))});
    $('cq-panel').innerHTML='<h3>'+esc(l.name)+'</h3><p class="role">'+esc(l.role)+' · '+esc(l.polity)+'</p><dl class="cq-stats">'+
      '<div><dt>Peak area</dt><dd>'+(l.area?nf(l.area)+' km²':'—')+'</dd></div>'+
      '<div><dt>In square miles</dt><dd>'+(l.area?nf(l.sqmi)+' sq mi':'—')+'</dd></div>'+
      '<div><dt>Share of world land</dt><dd>'+(l.area?l.pct.toFixed(2)+'%':'—')+'</dd></div>'+
      '<div><dt>Peak year</dt><dd>'+esc(l.areaYear||'—')+'</dd></div>'+
      '<div><dt>Capital</dt><dd>'+esc(l.capital)+'</dd></div>'+
      '<div><dt>Active</dt><dd>'+esc(l.active)+'</dd></div></dl>'+
      (l.areaNote?'<p class="note">'+esc(l.areaNote)+'</p>':'')+(l.capApprox?'<p class="note">The circle is placed at an approximate capital location.</p>':'')+
      '<button type="button" class="btn open" data-open="'+l.id+'">Open the full profile →</button>';
  }
  /* 23 Dec 2026: the lands each leader ruled, from the historical-basemaps world map of the nearest year (conquerors-territories.js, loaded on first use) */
  var T=null, tWait=[];
  function loadT(cb){ if(T) return cb(T); tWait.push(cb); if(tWait.length>1) return;
    var sc=document.createElement('script'); sc.src='conquerors-territories.js'; sc.async=true;
    sc.onload=function(){ T=window.LLL_CQ_TERR||{}; tWait.splice(0).forEach(function(f){f(T)}); };
    sc.onerror=function(){ T={}; tWait.splice(0).forEach(function(f){f(T)}); };
    document.head.appendChild(sc); }
  function yr(y){ return y<0?(-y)+' BC':(y<1000?'AD '+y:String(y)); }
  function terr(id){
    loadT(function(TT){ if(cur!==id) return; var g=document.getElementById('cq-terr'), t=TT[id], n=document.getElementById('cq-terr-note');
      if(g) g.innerHTML=t&&t.d?'<path class="cq-terr" d="'+t.d+'"/>':''; $('cq-map').classList.toggle('has-sel',!!(t&&t.d));
      if(!n){ n=document.createElement('p'); n.id='cq-terr-note'; n.className='cq-terr-note'; var wr=$('cq-map').parentNode; wr.parentNode.insertBefore(n, wr.nextSibling); }
      var l=byId[id];
      n.innerHTML=t&&t.d?'<span class="cq-swatch" aria-hidden="true"></span><b>'+esc(l.name)+':</b> '+esc(t.n)+' shaded. '+esc(t.note)+' <small>Borders: <a href="https://github.com/aourednik/historical-basemaps" target="_blank" rel="noopener noreferrer">historical-basemaps</a> world map for '+yr(t.y)+'.</small>'
        :'<b>'+esc(l.name)+':</b> the open border maps have no layer for the '+esc(l.polity)+', so only the capital circle shows.';
    }); }
  if('requestIdleCallback' in window) requestIdleCallback(function(){loadT(function(){})}); else setTimeout(function(){loadT(function(){})},1500);
  $('cq-panel').addEventListener('click',function(e){var b=e.target.closest('[data-open]'); if(b) openModal(b.getAttribute('data-open'),b);});

  /* ---------- cards + modal ---------- */
  function cards(){
    $('cq-cards').innerHTML=L.map(function(l){
      return '<button type="button" class="cq-card" data-open="'+l.id+'"><span class="era">'+esc(l.era)+' · '+esc(l.active.split(' (')[0])+'</span><h3>'+esc(l.name)+'</h3><p class="role">'+esc(l.role)+'</p>'+
        '<span class="row"><span class="cq-tag">'+(l.area?nf(l.area)+' km²':'Area: no estimate')+'</span><span class="cq-tag">'+l.nb+' battle'+(l.nb===1?'':'s')+'</span><span class="cq-tag">'+l.span+' yr</span></span></button>';
    }).join('');
    $('cq-cards').addEventListener('click',function(e){var b=e.target.closest('[data-open]'); if(b) openModal(b.getAttribute('data-open'),b);});
  }
  var lastFocus=null;
  function bName(id){var b=B.filter(function(x){return x.id===id})[0]; return b?b:null}
  function openModal(id,from){
    var l=byId[id]; lastFocus=from||document.activeElement;
    var bl=l.battles.map(function(bid){var b=bName(bid); return b?'<li>'+ext(b.wiki,b.name)+' ('+esc(b.date)+'): '+esc(b.result)+'</li>':''}).join('');
    $('cq-m-body').innerHTML='<div class="cq-m-head"><span class="era">'+esc(l.era)+'</span><h3 id="cq-m-title">'+esc(l.name)+'</h3><p>'+esc(l.role)+' · born '+esc(l.born)+', died '+esc(l.died)+'</p></div>'+
      '<div class="cq-m-stats"><div><b>'+(l.area?nf(l.area):'—')+'</b><span>km² at peak'+(l.areaYear?' ('+esc(l.areaYear)+')':'')+'</span></div><div><b>'+(l.area?nf(l.sqmi):'—')+'</b><span>square miles</span></div><div><b>'+(l.area?l.pct.toFixed(2)+'%':'—')+'</b><span>of world land</span></div><div><b>'+esc(l.active.split(' (')[0])+'</b><span>active years</span></div><div><b>'+esc(l.capital.split(';')[0])+'</b><span>capital</span></div></div>'+
      (l.areaNote?'<p class="cq-m-src">'+esc(l.areaNote)+'</p>':'')+
      '<div class="cq-m-sec"><h4>Purpose and goals</h4><p>'+esc(l.purpose)+'</p></div>'+
      '<div class="cq-m-two"><div class="cq-m-sec"><h4>Army</h4><p>'+esc(l.army)+'</p></div><div class="cq-m-sec"><h4>Funding</h4><p>'+esc(l.funding)+'</p></div></div>'+
      '<div class="cq-m-sec"><h4>Body count</h4><p>'+esc(l.casualties)+'</p></div>'+
      '<div class="cq-m-two"><div class="cq-m-sec"><h4>Achievements and reforms</h4><ul>'+l.good.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div><div class="cq-m-sec"><h4>Atrocities and harms</h4><ul>'+l.bad.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div></div>'+
      '<div class="cq-m-sec"><h4>How the power ended</h4><p>'+esc(l.fell)+'</p></div>'+
      '<div class="cq-m-sec"><h4>How he died</h4><p>'+esc(l.death)+'</p></div>'+
      (bl?'<div class="cq-m-sec"><h4>Battles in the ledger</h4><ul>'+bl+'</ul></div>':'')+
      '<p class="cq-m-src">Source: '+ext(l.wiki,'English Wikipedia, '+l.name)+', read '+esc(D.read)+'. Educational record only; no endorsement (<a href="policy.html#conflict-history">policy</a>).</p>';
    var m=$('cq-modal'); m.hidden=false; document.body.style.overflow='hidden'; m.querySelector('.cq-close').focus();
  }
  function closeModal(){var m=$('cq-modal'); if(m.hidden) return; m.hidden=true; document.body.style.overflow=''; if(lastFocus&&lastFocus.focus) lastFocus.focus();}
  $('cq-modal').addEventListener('click',function(e){if(e.target===this||e.target.closest('.cq-close')) closeModal();});
  document.addEventListener('keydown',function(e){
    var m=$('cq-modal'); if(m.hidden) return;
    if(e.key==='Escape'){closeModal();return;}
    if(e.key==='Tab'){var f=m.querySelectorAll('a,button'); if(!f.length) return; var a=f[0],z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();} else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
  });

  /* ---------- compare ---------- */
  function opts(sel,def){sel.innerHTML=L.map(function(l){return '<option value="'+l.id+'"'+(l.id===def?' selected':'')+'>'+esc(l.name)+'</option>'}).join('');}
  function compare(){
    var a=byId[$('cq-c1').value], b=byId[$('cq-c2').value];
    var win=function(x,y){return x>y?' class="win"':''};
    var row=function(h,va,vb,na,nb){return '<tr><th scope="row">'+h+'</th><td'+(na!=null?win(na,nb):'')+'>'+va+'</td><td'+(nb!=null?win(nb,na):'')+'>'+vb+'</td></tr>'};
    $('cq-compare').innerHTML='<table class="cq-cmp"><thead><tr><th scope="col"><span class="sr-only">Measure</span></th><th scope="col">'+esc(a.name)+'</th><th scope="col">'+esc(b.name)+'</th></tr></thead><tbody>'+
      row('Peak area',area(a),area(b),a.area||0,b.area||0)+
      row('Share of world land',a.area?a.pct.toFixed(2)+'%':'—',b.area?b.pct.toFixed(2)+'%':'—',a.area||0,b.area||0)+
      row('Years in command',a.span+' ('+esc(a.active)+')',b.span+' ('+esc(b.active)+')',a.span,b.span)+
      row('Battles in this ledger',String(a.nb),String(b.nb),a.nb,b.nb)+
      row('Army (cited)',esc(a.army),esc(b.army))+
      row('Casualties (cited)',esc(a.casualties),esc(b.casualties))+
      row('Realm',esc(a.polity),esc(b.polity))+
      '</tbody></table>';
  }

  /* ---------- ledger ---------- */
  var yr=function(y){return y<0?(-y)+' BC':String(y)};
  var leadNames=function(ids){return ids.map(function(i){return byId[i]?byId[i].name:i}).join(', ')};
  function ledger(){
    var lf=$('cq-lf').value, ef=$('cq-ef').value;
    var rows=B.filter(function(b){var ids=b.la.concat(b.lb); if(lf&&ids.indexOf(lf)<0) return false;
      if(ef&&!ids.some(function(i){return byId[i]&&byId[i].era===ef})) return false; return true;});
    var d=function(s){return s?esc(s):'—'};
    $('cq-tbody').innerHTML=rows.map(function(b){
      return '<tr><td class="y">'+yr(b.y)+'</td><td>'+ext(b.wiki,b.name)+'<span class="lead">'+esc(b.date)+'</span></td><td>'+esc(b.a)+(b.la.length?'<span class="lead">'+esc(leadNames(b.la))+'</span>':'')+'</td><td>'+esc(b.b)+(b.lb.length?'<span class="lead">'+esc(leadNames(b.lb))+'</span>':'')+'</td><td>'+esc(b.result)+'</td><td>'+d(b.sa)+'</td><td>'+d(b.sb)+'</td><td>'+d(b.ca)+'</td><td>'+d(b.cb)+'</td></tr>';
    }).join('');
    $('cq-count').textContent=rows.length+' of '+B.length+' battles';
  }

  buildMap(); chips(); roster(); applyEra(); select('genghis'); cards();
  opts($('cq-c1'),'genghis'); opts($('cq-c2'),'napoleon'); compare();
  $('cq-c1').addEventListener('change',compare); $('cq-c2').addEventListener('change',compare);
  $('cq-lf').insertAdjacentHTML('beforeend',L.map(function(l){return '<option value="'+l.id+'">'+esc(l.name)+'</option>'}).join(''));
  $('cq-ef').insertAdjacentHTML('beforeend',ERAS.map(function(e){return '<option>'+e+'</option>'}).join(''));
  $('cq-lf').addEventListener('change',ledger); $('cq-ef').addEventListener('change',ledger); ledger();
})();
