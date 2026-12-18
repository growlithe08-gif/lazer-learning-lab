/* Lazer Learning Lab | High 32 progressive 23-circuit ARCADE. Imported unofficial GIS traces when available; otherwise High31 fallback. Not FIA-certified. */
(()=>{'use strict';
const layouts=window.LLL_CIRCUIT_OUTLINES_HIGH31 || {};
const $=id=>document.getElementById(id), canvas=$('road-canvas'),map=$('map-canvas');
if(!canvas||!map||typeof LLL_ARCADE_2026==='undefined')return;
const r=canvas.getContext('2d'),m=map.getContext('2d'),select=$('track-select'),keys=new Set();
const tracks=LLL_ARCADE_2026.map(t=>({...t,points:layouts[t.id]}));
if(tracks.length!==23||tracks.some(t=>!t.points||t.points.length<10))throw Error('2026 arcade circuit inventory incomplete');
let userMotionReduced=false;
try{userMotionReduced=localStorage.getItem('lll-arcade-reduce-motion-2026')==='1'}catch(_){}
const reduced=()=>userMotionReduced||Boolean(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function syncMotion(){document.documentElement.classList.toggle('motion-minimal',reduced());const b=$('drive-motion');b.setAttribute('aria-pressed',String(userMotionReduced));b.textContent=userMotionReduced?'Restore animation':'Reduce motion';b.setAttribute('aria-label',userMotionReduced?'Restore decorative animation':'Reduce visual animation')}
function toggleMotion(){userMotionReduced=!userMotionReduced;try{localStorage.setItem('lll-arcade-reduce-motion-2026',userMotionReduced?'1':'0')}catch(_){}syncMotion();announce(userMotionReduced?'Visual motion reduced. Driving controls remain active.':'Normal animation restored.')}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const recordKey=id=>'lll-arcade-best-2026-'+id;
const readRecord=id=>{try{const v=Number(localStorage.getItem(recordKey(id)));return v>0&&v<3600?v:null}catch(_){return null}};
const saveRecord=(id,time)=>{try{localStorage.setItem(recordKey(id),time.toFixed(3))}catch(_){}};
function refreshPassport(){const visited=tracks.filter(t=>readRecord(t.id)!==null);$('passport-count').textContent=visited.length+' of '+tracks.length+' circuits completed';$('passport-bar').setAttribute('aria-valuenow',String(visited.length));$('passport-fill').style.width=(visited.length/tracks.length*100).toFixed(2)+'%';document.querySelectorAll('[data-track-link]').forEach(a=>{const time=readRecord(a.dataset.trackLink),stamp=a.querySelector('.record-note');if(stamp){stamp.textContent=time===null?'Not yet raced':'Best '+timeText(time);stamp.classList.toggle('empty',time===null)}})}
function tryUnvisited(){const start=tracks.findIndex(t=>t.id===current.id);const order=[...tracks.slice(start+1),...tracks.slice(0,start+1)];const next=order.find(t=>readRecord(t.id)===null)||order[0];if(next){choose(next.id);document.getElementById('main').scrollIntoView({behavior:reduced()?'instant':'smooth'});announce('Now at '+next.name+'.')}}
function exportLaps(){const csv=[['round','circuit','best_arcade_lap_seconds'],...tracks.filter(t=>readRecord(t.id)!==null).map(t=>[t.round,t.name,readRecord(t.id).toFixed(3)])].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');const blob=new Blob([csv+'\r\n'],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='lazer-circuit-passport-2026.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);announce('Lap record export requested.')}
const timeText=t=>t==null?'—':Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
function spline(a,b,c,d,t){let t2=t*t,t3=t2*t;return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3)}
function buildPath(points){let out=[];for(let i=0;i<points.length;i++){let n=points.length,p0=points[(i-1+n)%n],p1=points[i],p2=points[(i+1)%n],p3=points[(i+2)%n];for(let j=0;j<12;j++){let t=j/12;out.push([clamp(spline(p0[0],p1[0],p2[0],p3[0],t),.05,.95),clamp(spline(p0[1],p1[1],p2[1],p3[1],t),.05,.95)])}}return out}
const paths=Object.fromEntries(tracks.map(t=>[t.id,buildPath(t.points)]));
const geo32=window.LLL_GEO32||null;
const geoAvailable=new Set();
function geographyText(t){return geoAvailable.has(t.id)?"Unofficial geographic centreline imported (layout variant/start/direction unverified).":"Reference-guided hand-traced silhouette (source not loaded)."}
function geoStats(){const el=$("geometry-status");if(!el)return;el.textContent=`${geoAvailable.size} of 23 geographic circuit outlines loaded · ${23-geoAvailable.size} schematic fallbacks. Drive, passport and controls work in either mode. Start positions and direction are illustrative.`;}
const query=new URLSearchParams(location.search);
let current=tracks.find(t=>t.id===query.get('circuit'))||tracks[0];
let running=false,auto=false,done=false,progress=0,speed=0,lane=0,elapsed=0,best=readRecord(current.id),completed=0,lastLap=null,lastFrame=0,offTrack=false,paceChain=0,preview=0,lastStatus='';
let camera='cockpit',challengeLaps=3,sector=1,sectorStart=0,sectorSplits=[],lastSplits=[];
function sample(p){let path=paths[current.id],u=((p%1)+1)%1*path.length,at=Math.floor(u),frac=u-at,a=path[at%path.length],b=path[(at+1)%path.length],x=a[0]+(b[0]-a[0])*frac,y=a[1]+(b[1]-a[1])*frac;let pre=path[(at-2+path.length)%path.length],post=path[(at+3)%path.length];return {x,y,angle:Math.atan2(post[1]-pre[1],post[0]-pre[0])}}
function bend(){const a=sample(progress).angle,b=sample(progress+.022).angle;return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
function announce(msg){if(lastStatus!==msg){lastStatus=msg;$('drive-announcement').textContent=msg}}
function updateAccessibleSummary(){const summary=$('drive-text-summary');if(!summary)return;
summary.textContent=current.name+'. Lap '+Math.min(completed+1,challengeLaps)+' of '+challengeLaps+'. Sector '+sector+' of 3. '+(done?'Challenge complete.':auto?'Watching a lap.':running?(offTrack?'Outside the course.':'Driving on course.'):'Paused or ready.')+' '+(lastLap===null?'No completed lap yet.':'Last lap '+timeText(lastLap)+'.')+(best===null?'':' Personal best '+timeText(best)+'.');}

function reset(){running=false;auto=false;done=false;progress=0;speed=0;lane=0;elapsed=0;completed=0;lastLap=null;offTrack=false;paceChain=0;preview=0;sector=1;sectorStart=0;sectorSplits=[];lastSplits=[];keys.clear();best=readRecord(current.id);announce('Circuit ready. Select Start driving.');updateHUD();updateAccessibleSummary();refreshPassport()}
function choose(id){let next=tracks.find(t=>t.id===id);if(!next)return;current=next;select.value=next.id;document.querySelectorAll('[data-track-link]').forEach(a=>{a.setAttribute('aria-current',a.dataset.trackLink===current.id?'true':'false')});$('track-name').textContent=current.name;$('track-location').textContent='ROUND '+String(current.round).padStart(2,'0')+' · '+current.city+' · '+current.country;$('track-description').textContent='Circuit exhibit · '+(current.lengthKm?current.lengthKm.toFixed(3)+' km':'')+' · '+current.turns+' listed corners. '+geographyText(current);$('track-counter').textContent=current.round+' of 23';canvas.setAttribute('aria-label',current.name+' illustrated driving view. Focus this image to drive with WASD or arrow keys.');reset();if(choose.booted)try{(function(){var q=new URLSearchParams(location.search);q.set('circuit',id);history.replaceState(null,'',location.pathname+'?'+q.toString()+location.hash)})()}catch(_){}}
function buildChoices(){for(let t of tracks){let opt=document.createElement('option');opt.value=t.id;opt.textContent=String(t.round).padStart(2,'0')+' · '+t.name;select.appendChild(opt)}let deck=$('track-picker-grid');for(let t of tracks){let a=document.createElement('a');a.href='?circuit='+encodeURIComponent(t.id);a.dataset.trackLink=t.id;a.innerHTML='<span>'+String(t.round).padStart(2,'0')+'</span><strong></strong><small></small><em class="record-note empty"></em>';a.querySelector('strong').textContent=t.name;a.querySelector('small').textContent=t.city;const provenance=document.createElement('span');provenance.className='track-geo-provenance';provenance.textContent='Schematic';provenance.setAttribute('aria-label','Schematic track silhouette');a.appendChild(provenance);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('class','track-silhouette');svg.setAttribute('aria-hidden','true');
const outline=document.createElementNS('http://www.w3.org/2000/svg','path');outline.setAttribute('d',t.points.map((pt,i)=>(i?'L':'M')+(pt[0]*100).toFixed(1)+' '+(pt[1]*100).toFixed(1)).join(' ')+' Z');outline.setAttribute('fill','none');outline.setAttribute('stroke','currentColor');outline.setAttribute('stroke-width','3');outline.setAttribute('stroke-linecap','round');outline.setAttribute('stroke-linejoin','round');svg.appendChild(outline);a.prepend(svg);
deck.appendChild(a);a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();choose(t.id);document.getElementById('main').scrollIntoView({behavior:reduced()?'instant':'smooth'});})}}
function updateHUD(){let pace=Math.round(speed);$('lap-label').textContent='Lap '+Math.min(completed+1,challengeLaps)+' / '+challengeLaps;$('sector-label').textContent='Sector '+sector+' / 3';$('split-label').textContent=lastSplits.length?'Last splits '+lastSplits.map(timeText).join(' · '):'Splits —';$('speed-label').textContent=pace+' pace';$('time-label').textContent=timeText(elapsed);$('best-label').textContent='Best '+timeText(best);$('last-label').textContent='Last '+timeText(lastLap);$('hud-status').textContent=done?'Challenge complete!':auto?'Auto-tour in progress':running?(offTrack?'Outside track · pace reduced':'On circuit · keep your pace'):'Paused';$('drive-toggle').textContent=running&&!auto?'Ⅱ Pause':'▶ Start driving';$('drive-preview').textContent=auto?'Ⅱ Stop tour':'◉ Watch a lap';$('pace-meter').style.width=(speed/240*100).toFixed(1)+'%';$('drive-speed-dial').textContent=pace.toString().padStart(3,'0')}

function drawFormulaCar(ctx, x, y, scale, angle, danger){
 if(window.LLLGFX){window.LLLGFX.f1car(ctx,x,y,scale*.95,angle,{danger:danger});return}
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
 // Nose points up; broad wings, four tyres, halo, sidepods and tapered nose.
 ctx.shadowColor='#030b18aa';ctx.shadowBlur=7;ctx.shadowOffsetY=4;
 ctx.fillStyle='#0d1620';
 for(const side of [-1,1]){
   ctx.fillRect(side*16-6,-22,12,17);ctx.fillRect(side*16-6,12,12,17);
 }
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 ctx.fillStyle='#17283a';ctx.fillRect(-20,23,40,7); // rear wing
 ctx.fillStyle=danger?'#fb9176':'#f8c949';
 ctx.beginPath();ctx.moveTo(-10,22);ctx.lineTo(-11,5);ctx.lineTo(-7,-8);ctx.lineTo(-4,-28);ctx.lineTo(4,-28);ctx.lineTo(7,-8);ctx.lineTo(11,5);ctx.lineTo(10,22);ctx.closePath();ctx.fill();
 // Sidepods.
 ctx.fillStyle=danger?'#d76c54':'#d8404e';
 ctx.beginPath();ctx.moveTo(-8,-2);ctx.lineTo(-14,4);ctx.lineTo(-13,17);ctx.lineTo(-6,17);ctx.closePath();ctx.fill();
 ctx.beginPath();ctx.moveTo(8,-2);ctx.lineTo(14,4);ctx.lineTo(13,17);ctx.lineTo(6,17);ctx.closePath();ctx.fill();
 // Front wing assembly and endplates.
 ctx.fillStyle='#162635';ctx.fillRect(-22,-30,44,5);ctx.fillRect(-22,-34,5,10);ctx.fillRect(17,-34,5,10);
 // Cockpit opening and protective halo.
 ctx.fillStyle='#111827';ctx.beginPath();ctx.ellipse(0,5,4.5,9,0,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#f6e7ae';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(-5,11);ctx.lineTo(-5,0);ctx.quadraticCurveTo(0,-7,5,0);ctx.lineTo(5,11);ctx.stroke();
 ctx.fillStyle='#fff7e1';ctx.fillRect(-2,-22,4,11);
 ctx.restore();
}

function drawMap(){const w=410,h=340;m.clearRect(0,0,w,h);m.fillStyle='#102a27';m.fillRect(0,0,w,h);let path=paths[current.id],pad=25,coords=path.map(p=>[pad+p[0]*(w-pad*2),pad+p[1]*(h-pad*2)]);function stroke(width,color){m.beginPath();coords.forEach(([x,y],i)=>i?m.lineTo(x,y):m.moveTo(x,y));m.closePath();m.lineWidth=width;m.strokeStyle=color;m.stroke()}
m.lineJoin='round';stroke(29,'#243a34');stroke(20,'#d4d2c7');stroke(16,'#414852');if(!reduced()){m.setLineDash([3,9]);stroke(1.4,'#ffffff44');m.setLineDash([])}
let at=sample(progress),x=pad+at.x*(w-pad*2),y=pad+at.y*(h-pad*2),angle=at.angle+Math.PI/2; x+=-Math.sin(at.angle)*lane*12; y+=Math.cos(at.angle)*lane*12;
drawFormulaCar(m,x,y,.55,angle,offTrack);
const start=coords[0],startHeading=sample(0).angle;m.save();m.translate(start[0],start[1]);m.rotate(startHeading);m.fillStyle='#ffffff';m.fillRect(-2,-11,4,22);m.restore();m.font='700 12px system-ui';m.fillStyle='#d5f5e6';m.fillText(current.city.toUpperCase(),15,22);m.fillStyle='#a5c1bb';m.fillText(geoAvailable.has(current.id)?'OPEN GEOJSON · UNOFFICIAL':'TRACED SCHEMATIC FALLBACK',15,h-12);
}
/* Mini City look for the cockpit view: shaded isometric trees and grandstands along the verge, soft ground shadows, and tyres that face along the direction of travel */
function sceneryCockpit(w,h,curve,focus,night){const I=window.LLL_ISO;if(!I)return;const items=[];for(let k=0;k<7;k++){const t=((k/7+progress*55)%1);items.push({t,k})}items.sort((p,q)=>p.t-q.t);
 for(const it of items){const t=it.t,rw=20+t*t*430,c=focus+curve*(1-t)*(1-t),y=h*.53+Math.pow(t,1.7)*h*.5,sc=.12+t*t*1.25;if(t<.06)continue;
  for(const side of [-1,1]){const x=c+side*(rw+40*sc+(it.k%3)*26*sc);if(x<-80||x>w+80)continue;r.save();r.translate(x,y);r.scale(sc,sc);
   if((it.k+(side>0?1:0))%3===0){I.box(r,-26,-38,52,38,16,night?'#4a5f86':(side>0?'#c8d4e6':'#d9b78c'),night?'#7a8db3':'#e8eef9');r.fillStyle=night?'#cfe4ff':'#fff';for(let q=0;q<4;q++)r.fillRect(-20+q*12,-30,7,5)}
   else I.tree(r,0,0,26,0,night?['#143a3d','#1d5a58','#2c8a7a']:['#1f6b43','#2e8b57','#49c786']);
   r.restore()}}}
function tyres(w,h){const I=window.LLL_ISO,sh=I?I.shade:(x=>x);r.save();for(const side of [-1,1]){const x=side<0?w*.08:w*.74,tw=w*.18,ty=h*.88,th=h*.14;
  r.fillStyle='rgba(0,0,0,.28)';r.beginPath();r.ellipse(x+tw/2,ty+th+2,tw*.62,6,0,0,7);r.fill();
  const g=r.createLinearGradient(0,ty,0,ty+th);g.addColorStop(0,'#2b3445');g.addColorStop(1,'#0d121b');r.fillStyle=g;r.beginPath();r.roundRect?r.roundRect(x,ty,tw,th,6):r.rect(x,ty,tw,th);r.fill();
  r.fillStyle='#3b475c';r.fillRect(x+4,ty+2,tw-8,4);r.strokeStyle='rgba(255,255,255,.12)';r.lineWidth=1;for(let q=1;q<5;q++){r.beginPath();r.moveTo(x+q*tw/5,ty+7);r.lineTo(x+q*tw/5,ty+th);r.stroke()}
  r.fillStyle='#17283a';r.fillRect(side<0?x+tw:w*.5-(w*.5-x-0)*.0+0,ty+th*.35,0,0);
  r.strokeStyle='#8795ad';r.lineWidth=3;r.beginPath();r.moveTo(side<0?x+tw:x,ty+th*.45);r.lineTo(w*.5+(side<0?-w*.1:w*.1),h*.93);r.stroke()}
 r.restore()}
function drawCockpit(){const w=canvas.width,h=canvas.height,id=current.round;const night=['marina-bay','las-vegas','lusail','yas-marina','baku'].includes(current.id);const sun=night?'#142a4b':'#6fb6d1',horizon=night?'#304779':'#f0b46b';r.clearRect(0,0,w,h);let sky=r.createLinearGradient(0,0,0,h*.65);sky.addColorStop(0,sun);sky.addColorStop(1,horizon);r.fillStyle=sky;r.fillRect(0,0,w,h);r.fillStyle=night?'#122b35':'#4b8064';r.fillRect(0,h*.49,w,h*.51);
if(!reduced()){let count=Math.round(speed/30);for(let i=0;i<count;i++){const v=(i*73+id*41)%w,y=h*.54+((i*31+Math.floor(preview*25))%180);r.strokeStyle=night?'#a9d8e94a':'#e5f6d24a';r.lineWidth=1+(speed/140);r.beginPath();r.moveTo(v,y);r.lineTo(v+((i%2)?1:-1)*speed/14,y+speed/12);r.stroke()}}
let curve=bend()*160+Math.sin(progress*20)*12,focus=w/2-lane*48;for(let i=0;i<40;i++){let t1=i/40,t2=(i+1)/40,y1=h*.53+Math.pow(t1,1.7)*h*.50,y2=h*.53+Math.pow(t2,1.7)*h*.50,rw1=20+t1*t1*430,rw2=20+t2*t2*430,shift1=curve*(1-t1)*(1-t1),shift2=curve*(1-t2)*(1-t2),c1=focus+shift1,c2=focus+shift2;
r.fillStyle=i%2?'#40464e':'#343c46';r.beginPath();r.moveTo(c1-rw1,y1);r.lineTo(c1+rw1,y1);r.lineTo(c2+rw2,y2);r.lineTo(c2-rw2,y2);r.fill();for(let edge of [-1,1]){r.fillStyle=(i+Math.floor(progress*150))%4<2?'#f3f6f4':'#ec6468';r.beginPath();r.moveTo(c1+edge*rw1,y1);r.lineTo(c1+edge*(rw1+5+t1*15),y1);r.lineTo(c2+edge*(rw2+5+t2*15),y2);r.lineTo(c2+edge*rw2,y2);r.fill()}}
for(let k=0;k<8;k++){const t=((k/8+progress*70)%1),rw=20+t*t*430,c=focus+curve*(1-t)*(1-t),y=h*.53+t*t*h*.5;r.fillStyle='#fff9d6';r.fillRect(c-2-t*3,y,4+t*6,2+t*13)}
sceneryCockpit(w,h,curve,focus,night);const cockpitY=h*.90;tyres(w,h);r.fillStyle='#e3bf49';r.beginPath();r.moveTo(w*.41,h);r.lineTo(w*.44,cockpitY);r.lineTo(w*.48,h*.80);r.lineTo(w*.52,h*.80);r.lineTo(w*.56,cockpitY);r.lineTo(w*.59,h);r.fill();r.fillStyle='#223447';r.fillRect(w*.23,h*.91,w*.54,h*.042);r.strokeStyle='#f5dd86';r.lineWidth=6;r.beginPath();r.arc(w*.5,h*.99,75,Math.PI,2*Math.PI);r.stroke();r.font='700 12px system-ui';r.fillStyle='#e9fbff';r.fillText('ROUND '+current.round+' · '+current.city.toUpperCase(),20,29);if(offTrack){r.fillStyle='#ffb0ab';r.fillText('OUTSIDE TRACK — SLOWING',20,50)}
}
function drawChase(){const w=canvas.width,h=canvas.height;r.clearRect(0,0,w,h);r.fillStyle='#1b493d';r.fillRect(0,0,w,h);let center=sample(progress),rot=center.angle+Math.PI/2,scale=790; // follow an illustrated road in a moving top-down view
r.save();r.translate(w/2,h*.61);r.rotate(-rot);r.translate(-center.x*scale,-center.y*scale);let path=paths[current.id];r.lineJoin='round';function line(width,color){r.beginPath();path.forEach((p,i)=>i?r.lineTo(p[0]*scale,p[1]*scale):r.moveTo(p[0]*scale,p[1]*scale));r.closePath();r.lineWidth=width;r.strokeStyle=color;r.stroke()};line(115,'#9eb0a4');line(101,'#c54e52');line(91,'#eff4ee');line(78,'#343d48');r.setLineDash([3,18]);line(2,'#ffffff77');r.setLineDash([]);
for(let i=0;i<22;i++){let x=(i*181+current.round*79)%870,y=(i*109+current.round*57)%760;r.fillStyle=i%3?'#2b6b4d':'#3f8866';r.beginPath();r.arc(x,y,9+i%4*3,0,Math.PI*2);r.fill()};r.restore();
drawFormulaCar(r,w/2+lane*48,h*.61,1.28,0,offTrack);r.fillStyle='#eaffff';r.font='700 15px system-ui';r.fillText('CHASE VIEW · '+current.city.toUpperCase(),20,28)
}
function tick(now){let dt=lastFrame?Math.min(.05,(now-lastFrame)/1000):0;lastFrame=now;if(running){if(auto){speed=clamp(speed+100*dt,0,150);lane=Math.sin(progress*Math.PI*8)*.23}else{let boost=keys.has('accelerate')?100:-42;speed=clamp(speed+boost*dt-(keys.has('brake')?160*dt:0),0,240);lane=clamp(lane+((keys.has('right')?1:0)-(keys.has('left')?1:0))*dt*(.60+speed/300)+bend()*(speed/240)*dt*.92,-1.6,1.6);lane*=Math.pow(.996,dt*60)}
offTrack=Math.abs(lane)>1;if(offTrack){speed=Math.max(0,speed-110*dt);paceChain=0}else{paceChain=Math.min(999,paceChain+dt)}
let rate=(speed/240)*(.042+(paceChain>4?.004:0));progress+=rate*dt;elapsed+=dt;preview+=dt*speed/160;
// Split thresholds are intentionally thirds of the arcade illustration,
// not claims about the real circuit's FIA timing sectors.
if(progress>=2/3&&sector===2){sectorSplits.push(elapsed-sectorStart);sectorStart=elapsed;sector=3;updateAccessibleSummary()}
else if(progress>=1/3&&sector===1){sectorSplits.push(elapsed-sectorStart);sectorStart=elapsed;sector=2;updateAccessibleSummary()}
if(progress>=1){progress-=1;completed++;let lapTime=elapsed;lastLap=lapTime;sectorSplits.push(lapTime-sectorStart);lastSplits=sectorSplits.slice();sectorSplits=[];sectorStart=0;sector=1;if(!auto){best=best===null?lapTime:Math.min(best,lapTime);saveRecord(current.id,best);refreshPassport()}elapsed=0;announce('Lap '+completed+' complete in '+timeText(lapTime)+'.');if(completed>=challengeLaps&&!auto){running=false;done=true;keys.clear();announce(challengeLaps+'-lap challenge complete. Best lap '+timeText(best)+'. Last sector times '+lastSplits.map(timeText).join(', ')+'.')}if(auto){running=false;auto=false;announce('Circuit tour completed. Ready to drive.')}updateAccessibleSummary()}}
if(camera==='chase')drawChase();else drawCockpit();drawMap();updateHUD();requestAnimationFrame(tick)}
function toggle(){if(done)reset();if(auto){auto=false;running=false}running=!running;keys.clear();announce(running?'Driving started':'Driving paused');if(!running)adoptGeographicRoutes();updateHUD();updateAccessibleSummary();if(running)canvas.focus({preventScroll:true})}
function tour(){if(auto){auto=false;running=false;reset();return}reset();auto=true;running=true;speed=90;announce('Cinematic circuit tour playing');updateHUD();updateAccessibleSummary()}
function setCamera(v){camera=v;document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.camera===v)))}
function onKey(e){if(e.target?.closest?.('input,select,textarea,[contenteditable=true]'))return;if(e.target?.closest?.('button,a'))return;
// Keyboard steering is intentionally scoped to the focusable game canvas,
// so WASD and arrow keys never hijack keyboard navigation elsewhere.
if(document.activeElement!==canvas)return;
let key={'arrowup':'accelerate','w':'accelerate','arrowdown':'brake','s':'brake','arrowleft':'left','a':'left','arrowright':'right','d':'right'}[e.key.toLowerCase()];if(key){if(!running||auto)return;e.preventDefault();if(e.type==='keydown')keys.add(key);else keys.delete(key)}if(e.type==='keydown'&&e.code==='Space'&&!e.repeat&&document.activeElement===canvas){e.preventDefault();toggle()}}
buildChoices();choose(current.id);choose.booted=1;/* T24: the first pick no longer writes ?circuit= into the address, so the page arrives at the top */$('drive-toggle').addEventListener('click',toggle);$('drive-reset').addEventListener('click',reset);$('drive-preview').addEventListener('click',tour);$('passport-next').addEventListener('click',tryUnvisited);$('passport-export').addEventListener('click',exportLaps);$('drive-motion').addEventListener('click',toggleMotion);canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}));syncMotion();select.addEventListener('change',()=>choose(select.value));$('challenge-length').addEventListener('change',()=>{challengeLaps=Number($('challenge-length').value);reset()});document.querySelectorAll('[data-camera]').forEach(b=>b.addEventListener('click',()=>setCamera(b.dataset.camera)));document.addEventListener('keydown',onKey);document.addEventListener('keyup',onKey);document.addEventListener('focusin',e=>{if(e.target?.closest?.('input,select,textarea,button,a,[contenteditable=true]'))keys.clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;auto=false;keys.clear();updateHUD();updateAccessibleSummary()}});window.addEventListener('blur',()=>{running=false;auto=false;keys.clear();updateHUD();updateAccessibleSummary()});
for(let btn of document.querySelectorAll('[data-drive]')){let key=btn.dataset.drive;function down(e){e.preventDefault();if(auto)return;keys.add(key);btn.setAttribute('aria-pressed','true');if(btn.setPointerCapture)try{btn.setPointerCapture(e.pointerId)}catch(_){}}function up(){keys.delete(key);btn.setAttribute('aria-pressed','false')}btn.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,up))}
window.LLL_CIRCUIT_ARCADE={trackCount:tracks.length,get geometryVersion(){return `High 33 · ${geoAvailable.size} geographic outlines, ${23-geoAvailable.size} fallbacks`},getGeometry:(id)=>paths[id]?.map(p=>p.slice())||null,getGeometryQuality:(id)=>geoAvailable.has(id)?'unofficial-geographic':'hand-traced-fallback',getImportCount:()=>geoAvailable.size,circuits:tracks.map(t=>t.id),selectCircuit:choose,getState:()=>({id:current.id,running,auto,progress,speed,lane,offTrack,lap:Math.min(completed+1,challengeLaps),completed,best,elapsed,camera,challengeLaps,sector,lastSplits,passportVisited:tracks.filter(t=>readRecord(t.id)!==null).length})};

// Load validated traces without interrupting an active lap or corrupting its timing.
function adoptGeographicRoutes(){
 if(!geo32)return;
 let activeChanged=false;
 for(const t of tracks){
  const imported=geo32.routes[t.id];
  if(!imported||geoAvailable.has(t.id)||!Array.isArray(imported.points)||imported.points.length<40)continue;
  if((running||auto)&&current.id===t.id)continue; // Defer until next pause/reset or selection.
  if(!imported.points.every(pt=>Array.isArray(pt)&&pt.length===2&&pt.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))continue;
  geoAvailable.add(t.id);t.points=imported.points;
  paths[t.id]=imported.points.map(pt=>pt.slice());
  let card=document.querySelector('[data-track-link="'+t.id+'"]');
  if(card){let shape=card.querySelector('svg path');if(shape)shape.setAttribute('d',t.points.map((pt,i)=>(i?'L':'M')+(pt[0]*100).toFixed(2)+' '+(pt[1]*100).toFixed(2)).join(' ')+' Z');let badge=card.querySelector('.track-geo-provenance');if(badge){badge.textContent='GeoJSON outline';badge.setAttribute('aria-label','Open geographic outline imported; official route details not yet verified');}}
  if(current.id===t.id)activeChanged=true;
 }
 geoStats();
 if(activeChanged){reset();$('track-description').textContent='Circuit exhibit · '+current.lengthKm.toFixed(3)+' km · '+current.turns+' listed corners. '+geographyText(current);announce('Geographic centreline loaded. Lap reset for consistent geometry.');}
}
if(geo32){geo32.subscribe(adoptGeographicRoutes);adoptGeographicRoutes();}
else geoStats();

requestAnimationFrame(tick);
})();
