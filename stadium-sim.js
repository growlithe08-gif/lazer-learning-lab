/* T8cl: pitch-side Stadium Simulator. Sports: football, basketball, boxing, racing. Mode 1 = Automated Broadcast (classic score or AI simulation), Mode 2 = User Control.
   Athlete names come from the site's own data (champion squads, club NBA rosters, WBC champions, 2026 F1 grid). Match action itself is simulated, never a real replay. */
(() => {
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const LOAD={};const need=src=>LOAD[src]||(LOAD[src]=new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=()=>r(true);s.onerror=()=>r(false);document.head.appendChild(s)}));
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const last=n=>{const w=String(n).trim().replace(/,?\s+(Jr\.?|Sr\.?|II|III|IV)$/i,'').split(/\s+/);return w[w.length-1]};
 /* ---------- data providers ---------- */
 async function footballTeams(){await need('fifa-wc-data.js');const S=window.LLL_WC_SQUADS||{};const out={};Object.keys(S).forEach(n=>{const sq=S[n].squads.slice().sort((a,b)=>b.year-a.year)[0];if(sq)out[n]={name:n,tag:sq.year+' champion squad',players:sq.players.map(p=>({n:p[0],pos:p[1]}))}});return out}
 async function nbaTeams(){await need('sports-verified-rosters-2026.js');await need('sports-verified-rosters-nba-2026-11-21.js');const V=window.LLL_VERIFIED_ROSTERS,out={};if(V&&V.data&&V.data.nba)Object.keys(V.data.nba).forEach(n=>{const t=V.data.nba[n],pl=[].concat.apply([],(t.groups||[]).map(g=>g.players||[]));if(pl.length>=5)out[n]={name:n,tag:'2026–27 roster, first five listed',players:pl.map(p=>({n:p[0],pos:p[2]||''}))}});return out}
 const NBA_CL={'Cleveland Cavaliers (2016)':['LeBron James','Kyrie Irving','Kevin Love','J.R. Smith','Tristan Thompson'],'Golden State Warriors (2016)':['Stephen Curry','Klay Thompson','Draymond Green','Harrison Barnes','Andre Iguodala'],'Chicago Bulls (1998)':['Michael Jordan','Scottie Pippen','Dennis Rodman','Toni Kukoc','Ron Harper'],'Utah Jazz (1998)':['John Stockton','Jeff Hornacek','Bryon Russell','Karl Malone','Greg Ostertag'],'Miami Heat (2013)':['LeBron James','Dwyane Wade','Chris Bosh','Shane Battier','Mario Chalmers'],'San Antonio Spurs (2013)':['Tony Parker','Danny Green','Kawhi Leonard','Tim Duncan','Tiago Splitter']};
 async function boxers(){await need('boxing-data.js');const B=window.LLL_BOXING,set=new Set();(B&&B.divisions||[]).forEach(d=>{if(d.champ)set.add(d.champ);(d.notable||[]).forEach(x=>set.add(x))});['Muhammad Ali','George Foreman','Joe Frazier','Mike Tyson','Buster Douglas','Evander Holyfield','Sugar Ray Leonard','Thomas Hearns','Floyd Mayweather Jr.','Manny Pacquiao'].forEach(x=>set.add(x));return [...set].filter(x=>!/not yet/i.test(x)).sort()}
 async function f1Grid(){await need('sports-latest-records.js');const R=window.LLL_LATEST_RACING;return R?R.f1Result.map(r=>({n:r[0],team:r[1],pos:r[2]})):[]}
 const CLASSIC={football:[['1970 final: Brazil 4–1 Italy','Brazil','Italy',[4,1],''],['1986 final: Argentina 3–2 West Germany','Argentina','Germany',[3,2],''],['1998 final: France 3–0 Brazil','France','Brazil',[3,0],''],['2010 final: Spain 1–0 Netherlands (after extra time)','Spain','Netherlands',[1,0],'after extra time'],['2014 final: Germany 1–0 Argentina (after extra time)','Germany','Argentina',[1,0],'after extra time'],['2022 final: Argentina 3–3 France (Argentina win 4–2 on penalties)','Argentina','France',[3,3],'Argentina won 4–2 on penalties']],
  basketball:[['2016 NBA Finals Game 7: Cavaliers 93–89 Warriors','Cleveland Cavaliers (2016)','Golden State Warriors (2016)',[93,89],''],['1998 NBA Finals Game 6: Bulls 87–86 Jazz','Chicago Bulls (1998)','Utah Jazz (1998)',[87,86],''],['2013 NBA Finals Game 6: Heat 103–100 Spurs (after overtime)','Miami Heat (2013)','San Antonio Spurs (2013)',[103,100],'after overtime']],
  boxing:[['Rumble in the Jungle, 30 Oct 1974: Ali KO8 Foreman','Muhammad Ali','George Foreman','A',8,'KO'],['Thrilla in Manila, 1 Oct 1975: Ali TKO14 Frazier (Frazier\'s corner stopped it)','Muhammad Ali','Joe Frazier','A',14,'TKO'],['Tokyo, 11 Feb 1990: Douglas KO10 Tyson','Buster Douglas','Mike Tyson','A',10,'KO'],['Las Vegas, 2 May 2015: Mayweather beats Pacquiao on points (12 rounds)','Floyd Mayweather Jr.','Manny Pacquiao','A',12,'UD']]};
 /* ---------- UI shell ---------- */
 let M,ST=null,raf=0,lastT=0,keys={},pad={},cv,ctx,lastFocus;
 const SPORT_LABEL={football:'Football (soccer) pitch',basketball:'Basketball court',boxing:'Boxing ring',racing:'Racing circuit',baseball:'Baseball diamond',nfl:'American football field',tennis:'Tennis court',cricket:'Cricket ground',nhl:'Ice hockey rink'};
 let _adp=null;const ADP=()=>_adp||(_adp={football:{init:fbInit,step:fbStep,draw:fbDraw},basketball:{init:bbInit,step:bbStep,draw:bbDraw},boxing:{init:bxInit,step:bxStep,draw:bxDraw},racing:{init:rcInit,step:rcStep,draw:rcDraw},baseball:{init:bsInit,step:bsStep,draw:bsDraw},nfl:{init:gfInit,step:gfStep,draw:gfDraw},tennis:{init:tnInit,step:tnStep,draw:tnDraw},cricket:{init:crInit,step:crStep,draw:crDraw},nhl:{init:hkInit,step:hkStep,draw:hkDraw}});
 function shell(){if(M)return M;M=document.createElement('div');M.className='ss-modal';M.hidden=true;M.setAttribute('role','dialog');M.setAttribute('aria-modal','true');M.setAttribute('aria-labelledby','ss-title');
  M.innerHTML='<div class="ss-panel"><div class="ss-head"><div><span class="ss-eyebrow" id="ss-sport"></span><h2 id="ss-title"></h2></div><div class="ss-head-btns"><button type="button" class="ss-btn" data-ss="light" aria-pressed="false">Night</button><button type="button" class="ss-btn" data-ss="pause">Pause</button><button type="button" class="ss-btn" data-ss="close" aria-label="Close simulator">Close ×</button></div></div>'+
   '<form class="ss-setup" autocomplete="off"></form><div class="ss-stage" hidden><div class="ss-board" aria-live="off"></div><canvas class="ss-canvas" tabindex="0" aria-label="Pitch-side simulator view"></canvas><div class="ss-banner" hidden>Controls paused: a text field has focus. Click the pitch to play.</div><div class="ss-ticker" aria-live="polite"></div><div class="ss-pad" hidden><div class="ss-dpad"><button type="button" data-k="w">▲</button><button type="button" data-k="a">◀</button><button type="button" data-k="s">▼</button><button type="button" data-k="d">▶</button></div><div class="ss-acts"><button type="button" data-k=" ">Space</button><button type="button" data-k="e">E</button><button type="button" data-k="q">Q</button></div></div><p class="ss-hint"></p></div><p class="ss-note"></p></div>';
  document.body.appendChild(M);cv=M.querySelector('.ss-canvas');ctx=cv.getContext('2d');
  M.addEventListener('click',e=>{const b=e.target.closest('[data-ss]');if(e.target===M||(b&&b.dataset.ss==='close'))close();else if(b&&b.dataset.ss==='pause'){if(ST){ST.paused=!ST.paused;b.textContent=ST.paused?'Resume':'Pause'}}else if(b&&b.dataset.ss==='light'){if(ST){ST.night=!ST.night;b.setAttribute('aria-pressed',String(ST.night));b.textContent=ST.night?'Day':'Night'}}});
  const padDown=e=>{const b=e.target.closest('[data-k]');if(b){pad[b.dataset.k]=1;e.preventDefault()}},padUp=e=>{pad={}};
  M.addEventListener('pointerdown',padDown);M.addEventListener('pointerup',padUp);M.addEventListener('pointercancel',padUp);M.addEventListener('pointerleave',padUp);
  document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);window.addEventListener('blur',()=>{keys={}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ST)ST.paused=true});return M}
 const typing=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
 const typingNow=()=>typing(document.activeElement);
 function kd(e){if(!M||M.hidden)return;if(e.key==='Escape'){close();return}if(typing(e.target)||typingNow()){keys={};return}const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k)&&M.contains(document.activeElement)||ST&&!M.hidden&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k))e.preventDefault();keys[k]=1}
 function ku(e){const k=e.key.length===1?e.key.toLowerCase():e.key;delete keys[k]}
 const held=k=>!!(keys[k]||pad[k]);
 function input(){if(typingNow())return {x:0,y:0,a:0,b:0,c:0,paused:true};const x=(held('d')||held('ArrowRight')?1:0)-(held('a')||held('ArrowLeft')?1:0),y=(held('s')||held('ArrowDown')?1:0)-(held('w')||held('ArrowUp')?1:0);return {x,y,a:held(' ')?1:0,b:held('e')?1:0,c:(held('q')||held('Shift'))?1:0}}
 function say(t){if(!ST)return;const now=ST.clock;if(now-ST.lastSay<0.6&&!/GOAL|SCORE|KNOCK|KO|TKO|Full time|FINISH|Half|Final|CHEQUERED|Kick-off|Lights out|HOME RUN|TOUCHDOWN|FIELD GOAL|WICKET|SIX|FOUR|ACE|GAME|Game over|Play ball|Innings break|win by|Middle of inning/i.test(t))return;ST.lastSay=now;ST.log.unshift(t);ST.log.length=Math.min(ST.log.length,4);M.querySelector('.ss-ticker').innerHTML=ST.log.map((l,i)=>'<div'+(i?' class="old"':'')+'>'+esc(l)+'</div>').join('')}
 function close(){if(!M||M.hidden)return;M.hidden=true;cancelAnimationFrame(raf);ST=null;keys={};document.documentElement.classList.remove('ss-open');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
 function board(html){M.querySelector('.ss-board').innerHTML=html}
 /* ---------- setup ---------- */
 async function open(venue,sport){sport=sport||'football';shell();lastFocus=document.activeElement;M.hidden=false;document.documentElement.classList.add('ss-open');
  M.querySelector('#ss-title').textContent=venue?venue.name:'Stadium';M.querySelector('#ss-sport').textContent=(SPORT_LABEL[sport]||sport)+' · pitch-side';
  const setup=M.querySelector('.ss-setup'),stage=M.querySelector('.ss-stage');stage.hidden=true;setup.hidden=false;ST=null;cancelAnimationFrame(raf);
  M.querySelector('.ss-note').textContent='Athlete names come from the site\'s own squad, roster, WBC and F1 data. The action is simulated: scores and moments are not a replay of any real match unless the headline result is labelled real.';
  setup.innerHTML='<p>Loading athletes…</p>';
  const o=(arr,sel)=>arr.map(x=>'<option'+(x===sel?' selected':'')+'>'+esc(x)+'</option>').join('');
  let teams=null,list=null,grid=null;
  if(sport==='football')teams=await footballTeams();else if(sport==='basketball')teams=await nbaTeams();else if(sport==='boxing')list=await boxers();else if(sport==='racing')grid=await f1Grid();else if(sport==='baseball')teams=await mlbTeams();else if(sport==='nfl')teams=await nflTeams();else if(sport==='tennis')list=await tennisList();else if(sport==='nhl')teams=await nhlTeams();else if(sport==='cricket')teams=Object.fromEntries(CRK_TEAMS.map(n=>[n,{name:n,players:[]}]));
  const names=teams?Object.keys(teams).sort():[];if(sport==='cricket'&&teams)teams=teams;
  if((teams&&names.length<2)||(grid&&grid.length<4)||(list&&list.length<2)){setup.innerHTML='<p>The athlete data for this simulator did not load. Reload the page to try again.</p>';return}
  let h='<fieldset><legend>Mode</legend><label><input type="radio" name="mode" value="1" checked> Mode 1 · Automated Broadcast (live commentary)</label><label><input type="radio" name="mode" value="2"> Mode 2 · User Control</label></fieldset>';
  if(sport==='racing'){h+='<label>Your driver (Mode 2)<select name="a">'+o(grid.map(g=>g.n),'Kimi Antonelli')+'</select></label>'}
  else if(sport==='boxing'){h+='<label>Fighter A (you in Mode 2)<select name="a">'+o(list,'Muhammad Ali')+'</select></label><label>Fighter B<select name="b">'+o(list,'George Foreman')+'</select></label>'}
  else if(sport==='tennis'){h+='<label>Player A (you in Mode 2)<select name="a">'+o(list,'Novak Djokovic')+'</select></label><label>Player B<select name="b">'+o(list,'Rafael Nadal')+'</select></label>'}
  else{const d0={baseball:['Los Angeles Dodgers','New York Yankees'],nfl:['Seattle Seahawks','Kansas City Chiefs'],nhl:['Carolina Hurricanes','Vegas Golden Knights'],cricket:['India','Australia']}[sport]||['Argentina','France'];h+='<label>Team A (you in Mode 2)<select name="a">'+o(names,names.includes(d0[0])?d0[0]:names[0])+'</select></label><label>Team B<select name="b">'+o(names,names.includes(d0[1])?d0[1]:names[1])+'</select></label>'}
  const classic=CLASSIC[sport];
  h+='<label>Broadcast type (Mode 1)<select name="type"><option value="ai">AI random simulation</option>'+(classic||sport==='racing'?'<option value="classic">Classic event'+(sport==='racing'?' (Qatar GP 2026 finishing order, real)':'')+'</option>':'')+'</select></label>';
  if(classic)h+='<label class="ss-classic" hidden>Classic event<select name="cl">'+classic.map((c,i)=>'<option value="'+i+'">'+esc(c[0])+'</option>').join('')+'</select></label>';
  h+='<button type="submit" class="ss-go">Start ▶</button><p class="ss-dim">'+(sport==='football'||sport==='basketball'?'Controls in Mode 2: WASD or arrows to move, Space to pass, E to shoot. Control switches automatically to the teammate nearest the ball, shown with a ring.':sport==='boxing'?'Controls in Mode 2: A/D and W/S to move, Space = jab, E = hook, Q or Shift = block.':sport==='baseball'?'Controls in Mode 2: you are Team A. Batting: press Space as the pitch reaches the plate. Pitching: Space = fastball, E = curveball, A/D = aim.':sport==='nhl'?'Controls in Mode 2: WASD or arrows to skate, Space to pass, E to shoot. Lines are each franchise\'s icons plus generic skaters: the site has no verified current NHL rosters, so these are not real line-ups.':sport==='nfl'?'Controls in Mode 2: you are Team A. On offence press Space to run or E to pass (it auto-calls if you wait), and on 4th down Space goes for it.':sport==='tennis'?'Controls in Mode 2: A/D move your player, press Space as the ball arrives to hit, and hold A or D while hitting to aim. Fast4 short set, first to four games, deciding point at 3–3 in points.':sport==='cricket'?'Controls in Mode 2: you are Team A. Batting: Space = defend and rotate, E = loft for six or out. Bowling: Space = attack, E = tight line. T20, 20 overs a side.':'Controls in Mode 2: W accelerate, S brake, A/D change line, Space or E = overtake boost.')+' Controls pause while a text box or the Beam assistant has focus.</p>';
  setup.innerHTML=h;
  const typeSel=setup.querySelector('[name=type]'),cls=setup.querySelector('.ss-classic');
  typeSel.addEventListener('change',()=>{if(cls)cls.hidden=typeSel.value!=='classic'||sport==='racing'});
  setup.onsubmit=ev=>{ev.preventDefault();const f=new FormData(setup),mode=+f.get('mode'),type=f.get('type');
   const cfg={sport,mode,type,venue,a:f.get('a'),b:f.get('b'),cl:f.get('cl')!=null?CLASSIC[sport][+f.get('cl')]:null,teams,grid};start(cfg)}}
 /* ---------- common start/loop ---------- */
 function start(cfg){const setup=M.querySelector('.ss-setup'),stage=M.querySelector('.ss-stage');setup.hidden=true;stage.hidden=false;
  const w=Math.min(stage.clientWidth||M.clientWidth-40,980);cv.width=Math.max(300,w);cv.height=Math.round(cv.width*(innerWidth<600?0.78:0.52));
  ST={cfg,paused:false,night:false,clock:0,lastSay:-9,log:[],seed:Math.random(),crowd:crowd(),done:false};
  M.querySelector('[data-ss=pause]').textContent='Pause';M.querySelector('[data-ss=light]').textContent='Night';
  const sp=cfg.sport,pd=M.querySelector('.ss-pad');pd.hidden=!(cfg.mode===2);
  M.querySelector('.ss-note').textContent=(cfg.type==='classic'?(sp==='football'?'Classic event: the final score is real. Goal times, scorers and line-ups are simulated; players shown come from the site\'s champion-squad lists, not the actual match line-ups, and nations without a listed squad show placeholder names.':sp==='boxing'?'Classic bout: the result is real; every punch is simulated.':sp==='basketball'?'Classic game: the final score is real. The baskets, scorers and timeline are simulated, and the five players shown per side are representative stars from that team, not the real starting lineup.':'Classic race: the finishing order is the site\'s Qatar GP 2026 result; the racing is simulated.'):M.querySelector('.ss-note').textContent);M.querySelector('.ss-hint').textContent=cfg.mode===2?'Mode 2 · you are in control. Click the pitch if keys do not respond.':'Mode 1 · automated broadcast. Switch to Mode 2 by closing and choosing it.';
  ADP()[sp].init(cfg);M.querySelector('.ss-banner').hidden=true;cv.focus({preventScroll:true});lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 function loop(t){if(!ST||M.hidden)return;const dt=Math.min(.05,(t-lastT)/1000||0.016);lastT=t;const inp=input();M.querySelector('.ss-banner').hidden=!(ST.cfg.mode===2&&inp.paused);
  if(!ST.paused){ST.clock+=dt;ADP()[ST.cfg.sport].step(dt,inp)}
  ADP()[ST.cfg.sport].draw();raf=requestAnimationFrame(loop)}
 function crowd(){const d=[];for(let i=0;i<900;i++)d.push({u:Math.random(),v:Math.random(),c:Math.floor(Math.random()*6),p:Math.random()*6});return d}
 const SHIRT=['#d8362f','#2f6fd0','#f3c623','#f4f4f4','#33a85c','#8a4fd0'];
 /* shared stand + sky drawing; horizon at yh; returns nothing */
 function backdrop(yh,tiers){const W=cv.width,H=cv.height,n=ST.night;const g=ctx.createLinearGradient(0,0,0,yh);g.addColorStop(0,n?'#050913':'#6fb3f2');g.addColorStop(1,n?'#10203f':'#cfe6fb');ctx.fillStyle=g;ctx.fillRect(0,0,W,yh+2);
  const top=H*.05,bot=yh;ctx.fillStyle=n?'#121a2e':'#8d99a8';ctx.fillRect(0,top,W,bot-top);
  for(let t=0;t<tiers;t++){const y0=top+(bot-top)*t/tiers,y1=top+(bot-top)*(t+1)/tiers;ctx.fillStyle=n?'#18233f':(t%2?'#aeb8c6':'#9aa6b6');ctx.fillRect(0,y0,W,y1-y0-2)}
  const tt=ST.clock;ST.crowd.forEach(d=>{const x=d.u*W,y=top+d.v*(bot-top-6)+Math.sin(tt*3+d.p)*(d.c%2?1.3:0);ctx.fillStyle=SHIRT[d.c];ctx.globalAlpha=n?.55:.95;ctx.fillRect(x,y,3,4);ctx.fillStyle=n?'#c9a98a':'#f0c9a0';ctx.fillRect(x+.5,y-2.5,2,2.4)});ctx.globalAlpha=1;
  ctx.fillStyle=n?'#0a1020':'#243a66';ctx.fillRect(0,yh-14,W,14);ctx.fillStyle=n?'#c9d6ff':'#ffffff';ctx.font='700 9px system-ui';for(let x=6;x<W;x+=104)ctx.fillText('LAZER LEARNING LAB',x,yh-4);
  [W*.07,W*.93].forEach(x=>{ctx.fillStyle='#aab3c2';ctx.fillRect(x-2,top-8,4,bot-top+8);ctx.fillStyle='#f6f2c9';ctx.fillRect(x-14,top-14,28,8);if(n){const r=ctx.createRadialGradient(x,top-10,2,x,top-10,H*.6);r.addColorStop(0,'rgba(255,248,200,.55)');r.addColorStop(1,'rgba(255,248,200,0)');ctx.fillStyle=r;ctx.fillRect(0,0,W,H)}})}
 function nightShade(){if(ST.night){ctx.fillStyle='rgba(2,6,20,.28)';ctx.fillRect(0,0,cv.width,cv.height)}}
 const FIND=(arr,fn)=>arr.reduce((b,p)=>!b||fn(p)<fn(b)?p:b,null);
 /* =========================== FOOTBALL =========================== */
 const FW_=105,FH_=68,GY=[30.34,37.66];
 function fbProj(x,y,z){const W=cv.width,H=cv.height,t=y/FH_,s=.58+.42*t,top=H*.40,bot=H*.9;return [W/2+(x-FW_/2)*s*(W*.0092),top+(bot-top)*t-(z||0)*s*(W*.0092)]}
 function lineup(team,teamIdx){const pl=team.players,by=k=>pl.filter(p=>p.pos===k);let gk=by('GK'),df=by('DF'),mf=by('MF'),fw=by('FW');const rest=pl.slice();const take=(a,n)=>{const r=a.slice(0,n);r.forEach(p=>{const i=rest.indexOf(p);if(i>=0)rest.splice(i,1)});while(r.length<n&&rest.length)r.push(rest.shift());return r};
  const sel=[].concat(take(gk,1).map(p=>[p,'GK']),take(df,4).map(p=>[p,'DF']),take(mf,4).map(p=>[p,'MF']),take(fw,2).map(p=>[p,'FW']));const F=[[.03,.5],[.2,.15],[.2,.38],[.2,.62],[.2,.85],[.45,.15],[.45,.38],[.45,.62],[.45,.85],[.7,.38],[.7,.62]];
  return sel.map((s,i)=>{const fx=F[i][0],fy=F[i][1],hx=teamIdx===0?fx*FW_:(1-fx)*FW_,hy=fy*FH_;return {team:teamIdx,name:s[0].n,pos:s[1],x:hx,y:hy,hx,hy,vx:0,vy:0,cd:0}})}
 function fbInit(cfg){const A=cfg.teams[cfg.a],B=cfg.teams[cfg.b],c=cfg.cl;let An=A,Bn=B;
  if(cfg.type==='classic'&&c){const mk=n=>cfg.teams[n]||{name:n,players:Array.from({length:11},(_,i)=>({n:n+' player '+(i+1),pos:i?(i<5?'DF':i<9?'MF':'FW'):'GK'}))};An=mk(c[1]);Bn=mk(c[2])}
  const S=ST;S.W=FW_;S.names=[An.name,Bn.name];S.P=lineup(An,0).concat(lineup(Bn,1));S.score=[0,0];S.ball={x:FW_/2,y:FH_/2,vx:0,vy:0,owner:null,z:0};S.min=0;S.ended=false;S.half=false;S.active=S.P[9];S.kick=0;S.target=null;S.sched=[];
  if(cfg.type==='classic'&&c){S.target=c[3].slice();[0,1].forEach(t=>{for(let i=0;i<c[3][t];i++)S.sched.push({t,at:rnd(4,88),done:false})})}
  fbKickoff(0);say('Kick-off at '+(cfg.venue?cfg.venue.name:'the stadium')+': '+An.name+' v '+Bn.name+'.')}
 function fbKickoff(team){const S=ST;S.P.forEach(p=>{p.x=p.hx;p.y=p.hy;p.vx=p.vy=0});const b=S.ball;b.x=FW_/2;b.y=FH_/2;b.vx=b.vy=0;const k=S.P.filter(p=>p.team===team&&p.pos==='FW')[0];k.x=FW_/2-(team?-1:1)*.8;k.y=FH_/2;b.owner=k;S.pause=1}
 function fbMin(){return Math.min(90,Math.floor(ST.clock/120*90))}
 function fbKick(p,tx,ty,sp,kind){const S=ST,b=S.ball,d=Math.hypot(tx-b.x,ty-b.y)||1;b.owner=null;b.vx=(tx-b.x)/d*sp;b.vy=(ty-b.y)/d*sp;b.z=0;p.cd=.5;S.lastKicker=p;S.lastKind=kind}
 function fbStep(dt,inp){const S=ST,b=S.ball,cfg=S.cfg;if(S.ended)return;const m=fbMin();S.min=m;if(!S.half&&m>=45){S.half=true;say('Half-time: '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.')}
  if(S.clock>=120){S.ended=true;const t=S.cfg.type==='classic'&&S.cfg.cl&&S.cfg.cl[4]?' ('+S.cfg.cl[4]+')':'';say('Full time: '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+t+'.');boardFb();return}
  if(S.pause>0){S.pause-=dt;boardFb();return}
  /* scheduled goals for classic mode */
  if(S.sched.length&&!S.forcing){const due=S.sched.find(g=>!g.done&&m>=g.at);if(due){due.done=true;S.forcing=due;const t=due.t,atk=S.P.filter(p=>p.team===t&&(p.pos==='FW'||p.pos==='MF'));const sc=pick(atk);const gx=t===0?FW_:0;sc.x=gx+(t===0?-14:14);sc.y=rnd(24,44);b.owner=sc;b.x=sc.x;b.y=sc.y;S.forceScorer=sc}}
  /* active player auto-switch (team A, nearest to ball) */
  if(cfg.mode===2){const cand=S.P.filter(p=>p.team===0&&p.pos!=='GK');const best=FIND(cand,p=>dist(p,b));if(!S.active||S.active.team!==0||(dist(best,b)+3<dist(S.active,b)))S.active=best}
  const owner=b.owner;S.P.forEach(p=>{p.cd=Math.max(0,p.cd-dt);const sp=(owner===p?6.6:7.6);let tx=p.hx,ty=p.hy;const own=owner&&owner.team===p.team,atkDir=p.team===0?1:-1;
   if(cfg.mode===2&&p===S.active){p.vx=inp.x*sp;p.vy=inp.y*sp}
   else{if(p.pos==='GK'){tx=p.team===0?1.5:FW_-1.5;ty=clamp(b.y,GY[0]-3,GY[1]+3)}
    else if(owner===p){tx=p.team===0?FW_:0;ty=FH_/2+(p.hy-FH_/2)*.4}
    else{const near=FIND(S.P.filter(q=>q.team===p.team&&q.pos!=='GK'&&!(cfg.mode===2&&q===S.active)),q=>dist(q,b));if(p===near)tx=b.x,ty=b.y;else{const shift=own?.5:.3;tx=p.hx+(b.x-FW_/2)*shift+(own?atkDir*8:0);ty=p.hy+(b.y-FH_/2)*.25}}
    const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>.6){p.vx=dx/d*sp;p.vy=dy/d*sp}else p.vx=p.vy=0}
   p.x=clamp(p.x+p.vx*dt,0,FW_);p.y=clamp(p.y+p.vy*dt,0,FH_)});
  /* ball */
  if(owner){const dir=Math.hypot(owner.vx,owner.vy)>.1?[owner.vx,owner.vy]:[owner.team===0?1:-1,0],d=Math.hypot(dir[0],dir[1])||1;b.x=owner.x+dir[0]/d*.7;b.y=owner.y+dir[1]/d*.7;b.vx=b.vy=0}
  else{b.x+=b.vx*dt;b.y+=b.vy*dt;const f=Math.pow(.55,dt);b.vx*=f;b.vy*=f;b.z=Math.max(0,b.z-dt*3);
   const cands=S.P.filter(p=>p.cd<=0&&dist(p,b)<1.3&&(!S.forcing||S.forcing.t!==p.team||true));const c=FIND(cands,p=>dist(p,b));if(c&&Math.hypot(b.vx,b.vy)<22){b.owner=c;if(S.lastKicker&&S.lastKicker.team!==c.team&&S.lastKind==='pass')say(c.name+' intercepts.');else if(S.lastKicker&&S.lastKicker.team===c.team&&S.lastKicker!==c&&S.lastKind==='pass'&&Math.random()<.5)say(last(S.lastKicker.name)+' finds '+last(c.name)+'.');S.lastKind=''}}
  /* AI decisions for owner */
  if(b.owner&&!(cfg.mode===2&&b.owner===S.active)){const o=b.owner,gx=o.team===0?FW_:0,dg=Math.hypot(gx-o.x,FH_/2-o.y);o.dec=(o.dec||0)-dt;if(o.dec<=0){o.dec=rnd(.5,1.2);const press=S.P.some(q=>q.team!==o.team&&dist(q,o)<3.2);
    if(dg<24&&Math.random()<.55||(S.forcing&&o===S.forceScorer)){fbShoot(o)}
    else if(press&&Math.random()<.7){const mates=S.P.filter(q=>q!==o&&q.team===o.team&&q.pos!=='GK'&&((q.x-o.x)*(o.team===0?1:-1)>-4));if(mates.length){const r=pick(mates.sort((p,q)=>dist(p,o)-dist(q,o)).slice(0,4));fbKick(o,r.x,r.y,15,'pass');say(last(o.name)+' passes to '+last(r.name)+'.')}}}
   if(Math.random()<.9*dt){const foe=S.P.find(q=>q.team!==o.team&&dist(q,o)<1.4&&q.cd<=0&&q.pos!=='GK');if(foe&&!(cfg.mode===2&&o===S.active&&Math.random()<.5)){b.owner=foe;foe.cd=.2;say(last(foe.name)+' wins the ball from '+last(o.name)+'.')}}}
  /* user actions */
  if(cfg.mode===2&&S.active&&!inp.paused){const a=S.active;S.kick-=dt;if(S.kick<=0&&(inp.a||inp.b)){S.kick=.35;if(b.owner===a){if(inp.b){fbShoot(a,inp.y)}else{const dir=[inp.x||(a.team===0?1:-1),inp.y],mates=S.P.filter(q=>q!==a&&q.team===0&&q.pos!=='GK');let best=null,bs=-9;mates.forEach(q=>{const dx=q.x-a.x,dy=q.y-a.y,d=Math.hypot(dx,dy)||1,sc=(dx*dir[0]+dy*dir[1])/d-d/80;if(sc>bs){bs=sc;best=q}});fbKick(a,best.x,best.y,16,'pass');say(last(a.name)+' passes to '+last(best.name)+'.')}}
    else if(dist(a,b)<2.6){const dr=a.team===0?1:-1;fbKick(a,b.x+dr*10,b.y,10,'clear');say(last(a.name)+' clears the danger.')}}}
  /* goal / out of play */
  const inGoal=b.y>GY[0]&&b.y<GY[1];
  if(!b.owner&&(b.x<0||b.x>FW_)){const t=b.x>FW_?0:1;
   if(inGoal){const allowed=!S.target||(S.forcing&&S.forcing.t===t);if(allowed){S.score[t]++;S.forcing=null;const sc=(S.lastKicker&&S.lastKicker.team===t?S.lastKicker:pick(S.P.filter(p=>p.team===t&&p.pos==='FW')));say('GOAL! '+sc.name+' scores for '+S.names[t]+'. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');fbKickoff(1-t);S.pause=2.2;return}
    else{S.forcing=S.forcing&&S.forcing.t===t?S.forcing:null;say('Off the post! Cleared away.');b.vx*=-.6;b.x=b.x<0?.5:FW_-.5}}
   else{const def=S.P.filter(p=>p.team!==t).sort((p,q)=>dist(p,b)-dist(q,b))[0];b.x=b.x<0?1:FW_-1;b.vx=b.vy=0;b.owner=def;def.x=b.x;def.y=clamp(b.y,2,FH_-2);say('Goal kick to '+last(def.name)+'.')}}
  if(!b.owner&&(b.y<0||b.y>FH_)){const last_=S.lastKicker?S.lastKicker.team:0,rec=S.P.filter(p=>p.team!==last_&&p.pos!=='GK').sort((p,q)=>dist(p,b)-dist(q,b))[0];b.y=b.y<0?.5:FH_-.5;b.vx=b.vy=0;b.owner=rec;rec.x=b.x;rec.y=b.y;say('Throw-in to '+S.names[rec.team]+'.')}
  boardFb()}
 function fbShoot(p,aim){const S=ST,b=S.ball,gx=p.team===0?FW_:0;const gy=clamp(FH_/2+(aim||0)*3.2+rnd(-3,3),GY[0]+.4,GY[1]-.4);
  const forced=S.forcing&&S.forcing.t===p.team,gk=S.P.find(q=>q.team!==p.team&&q.pos==='GK');
  const saveChance=forced?0:S.target?.9:.45;fbKick(p,gx+(p.team===0?3:-3),gy,rnd(21,27),'shot');say(last(p.name)+' shoots!');
  if(Math.random()<saveChance&&!forced){const g=gk;setTimeout(()=>{if(ST===S&&!S.ended&&S.ball.owner===null){S.ball.vx*=-.35;S.ball.vy=rnd(-6,6);S.ball.x=g.x+(p.team===0?-1.5:1.5);S.ball.y=clamp(gy,2,FH_-2);say(g.name+' saves!');S.lastKicker=g}},clamp(Math.abs(gx-p.x)/24*1000,200,1000))}}
 function boardFb(){const S=ST;board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.score[0]+' – '+S.score[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'FT':S.min+"'")+'</span>'+(S.cfg.mode===2&&S.active?' <span class="ss-you">You: '+esc(S.active.name)+'</span>':''))}
 function fbDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);const top=H*.40;backdrop(top,3);ctx.fillStyle=n?'#0a2a18':'#1f6e3a';ctx.fillRect(0,top,W,H-top);
  const pt=(x,y,z)=>fbProj(x,y,z);const quad=[pt(0,0),pt(FW_,0),pt(FW_,FH_),pt(0,FH_)];
  ctx.fillStyle=n?'#0f3a22':'#2f9a4f';ctx.beginPath();quad.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fill();
  for(let i=0;i<10;i++){if(i%2)continue;const a=pt(i*FW_/10,0),b2=pt((i+1)*FW_/10,0),c=pt((i+1)*FW_/10,FH_),d=pt(i*FW_/10,FH_);ctx.fillStyle=n?'rgba(70,170,100,.18)':'rgba(255,255,255,.10)';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.fill()}
  ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=1.4;const line=(a,b)=>{const p=pt(a[0],a[1]),q=pt(b[0],b[1]);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()};
  [[0,0,FW_,0],[FW_,0,FW_,FH_],[FW_,FH_,0,FH_],[0,FH_,0,0],[FW_/2,0,FW_/2,FH_],[0,13.8,16.5,13.8],[16.5,13.8,16.5,54.2],[16.5,54.2,0,54.2],[FW_,13.8,FW_-16.5,13.8],[FW_-16.5,13.8,FW_-16.5,54.2],[FW_-16.5,54.2,FW_,54.2]].forEach(l=>line([l[0],l[1]],[l[2],l[3]]));
  ctx.beginPath();for(let a=0;a<=32;a++){const q=pt(FW_/2+9.15*Math.cos(a/32*6.283),FH_/2+9.15*Math.sin(a/32*6.283));a?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.stroke();
  /* goals: posts, crossbar, net */
  [0,FW_].forEach(gx=>{const sgn=gx===0?-1:1,a=pt(gx,GY[0],0),b2=pt(gx,GY[0],2.44),c=pt(gx,GY[1],2.44),d=pt(gx,GY[1],0),a2=pt(gx+sgn*2.2,GY[0],0),b3=pt(gx+sgn*2.2,GY[0],2.2),c3=pt(gx+sgn*2.2,GY[1],2.2),d2=pt(gx+sgn*2.2,GY[1],0);
   ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=.8;ctx.beginPath();[[b2,b3],[c,c3],[b3,c3],[a2,b3],[d2,c3],[a,a2],[d,d2]].forEach(l=>{ctx.moveTo(l[0][0],l[0][1]);ctx.lineTo(l[1][0],l[1][1])});for(let k=1;k<6;k++){const t=k/6,p1=[b2[0]+(c[0]-b2[0])*t,b2[1]+(c[1]-b2[1])*t],p2=[b3[0]+(c3[0]-b3[0])*t,b3[1]+(c3[1]-b3[1])*t];ctx.moveTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1])}ctx.stroke();
   ctx.strokeStyle='#fff';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke()});
  /* entities by depth */
  const ents=S.P.map(p=>({y:p.y,p})).concat([{y:S.ball.y,ball:true}]).sort((a,b)=>a.y-b.y);
  ents.forEach(e=>{if(e.ball){const b=S.ball,g=pt(b.x,b.y,0),f=pt(b.x,b.y,b.z*.5+.3),sc=.58+.42*b.y/FH_;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(g[0],g[1],5*sc,2*sc,0,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.beginPath();ctx.arc(f[0],f[1]-3*sc,4*sc,0,6.3);ctx.fill();ctx.stroke();return}
   const p=e.p,g=pt(p.x,p.y,0),sc=.58+.42*p.y/FH_,h=34*sc*(cv.width/760),col=p.team===0?'#6fb4ff':'#ff7a6e';
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],8*sc,3*sc,0,0,6.3);ctx.fill();
   if(S.cfg.mode===2&&p===S.active){ctx.strokeStyle='#ffe066';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(g[0],g[1],11*sc,4.4*sc,0,0,6.3);ctx.stroke()}
   ctx.fillStyle=p.pos==='GK'?'#f3c623':col;ctx.fillRect(g[0]-3.6*sc,g[1]-h*.75,7.2*sc,h*.5);ctx.fillStyle='#f0c9a0';ctx.beginPath();ctx.arc(g[0],g[1]-h*.85,3*sc,0,6.3);ctx.fill();ctx.fillStyle='#223';ctx.fillRect(g[0]-3*sc,g[1]-h*.25,2.4*sc,h*.25);ctx.fillRect(g[0]+.6*sc,g[1]-h*.25,2.4*sc,h*.25);
   if(S.cfg.mode===2&&p===S.active){ctx.fillStyle='#fff';ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText(last(p.name),g[0],g[1]-h-2);ctx.textAlign='left'}});
  /* near advertising boards */
  const nb=pt(0,FH_),nb2=pt(FW_,FH_);ctx.fillStyle=n?'#0b1224':'#17264a';ctx.fillRect(0,nb[1]+4,W,Math.max(8,H*.05));ctx.fillStyle='#fff';ctx.font='700 10px system-ui';for(let x=10;x<W;x+=130)ctx.fillText('FOOTBALL · LAZER LEARNING LAB',x,nb[1]+4+Math.max(8,H*.05)*.72);
  nightShade()}
 /* =========================== BASKETBALL =========================== */
 const BW=28,BH=15;
 function bbProj(x,y,z){const W=cv.width,H=cv.height,t=y/BH,s=.62+.38*t,top=H*.42,bot=H*.88;return [W/2+(x-BW/2)*s*(W*.032),top+(bot-top)*t-(z||0)*s*(W*.032)]}
 function bbInit(cfg){const cl=cfg.type==='classic'&&cfg.cl,mkc=n=>({name:n,players:NBA_CL[n].map(x=>({n:x,pos:''}))}),A=cl?mkc(cfg.cl[1]):cfg.teams[cfg.a],B=cl?mkc(cfg.cl[2]):cfg.teams[cfg.b],S=ST;S.names=[A.name,B.name];const mk=(t,idx)=>t.players.slice(0,5).map((p,i)=>{const hx=idx===0?[6,8,10,8,11][i]:BW-[6,8,10,8,11][i],hy=[4,11,7.5,2.5,12.5][i];return {team:idx,name:p.n,x:hx,y:hy,hx,hy,vx:0,vy:0,cd:0}});
  S.P=mk(A,0).concat(mk(B,1));S.score=[0,0];S.ball={x:BW/2,y:BH/2,z:1,owner:S.P[0],flight:null};S.active=S.P[0];S.kick=0;S.ended=false;S.q=1;S.shotClock=0;say('Tip-off: '+A.name+' v '+B.name+'.')}
 function bbMake(p,pr,pts){const S=ST,c=S.cfg;if(c.type==='classic'&&c.cl){const tg=c.cl[3][p.team],rem=tg-S.score[p.team];if(rem<pts)return false;const exp=tg*Math.min(1,S.clock/172);return S.score[p.team]<exp-1?Math.random()<.9:Math.random()<.12}return Math.random()<pr}
 function bbShoot(p){const S=ST,b=S.ball;if(b.flight)return;const hx=p.team===0?BW:0,d=Math.hypot(hx-p.x,BH/2-p.y),three=d>7.2,open=!S.P.some(q=>q.team!==p.team&&dist(q,p)<1.6),pr=clamp(.82-d*.028+(open?.12:0),.1,.8)*(S.cfg.mode===2&&p===S.active?1:.92);b.owner=null;b.flight={t:0,dur:.9,sx:p.x,sy:p.y,hx,hy:BH/2,make:bbMake(p,pr,three?3:2),pts:three?3:2,p};say(last(p.name)+' '+(three?'launches from deep':'pulls up')+'.')}
 function bbStep(dt,inp){const S=ST,b=S.ball,cfg=S.cfg;if(S.ended)return;const qlen=45,q=Math.min(4,1+Math.floor(S.clock/qlen));if(q!==S.q){S.q=q;say('End of quarter. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.')}
  if(S.clock>=qlen*4){S.ended=true;if(S.cfg.type==='classic'&&S.cfg.cl)S.score=S.cfg.cl[3].slice();say('Final: '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');boardBb();return}
  if(b.flight){const f=b.flight;f.t+=dt;const u=Math.min(1,f.t/f.dur);b.x=f.sx+(f.hx-f.sx)*u;b.y=f.sy+(f.hy-f.sy)*u;b.z=1+Math.sin(u*Math.PI)*4+u*2.05;if(u>=1){b.flight=null;const t=f.p.team;if(f.make){S.score[t]+=f.pts;say('SCORE! '+f.p.name+' hits '+(f.pts===3?'a three':'two')+'. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');const o=S.P.filter(p=>p.team!==t).sort((p,q2)=>dist(p,{x:t===0?BW:0,y:BH/2})-dist(q2,{x:t===0?BW:0,y:BH/2}))[0];b.owner=o;b.x=o.x;b.y=o.y;S.pass=1}else{const r=S.P.filter(p=>true).sort((p,q2)=>dist(p,b)-dist(q2,b))[0];say(last(f.p.name)+' misses; rebound to '+last(r.name)+'.');b.owner=r;b.z=1}}}
  if(cfg.mode===2){const best=FIND(S.P.filter(p=>p.team===0),p=>dist(p,b.owner||b));if(!S.active||S.active.team!==0||(!b.flight&&dist(best,b.owner||b)+2<dist(S.active,b.owner||b)))S.active=b.owner&&b.owner.team===0?b.owner:best}
  const o=b.owner;S.P.forEach(p=>{p.cd=Math.max(0,p.cd-dt);const sp=o===p?4.6:5.4;let tx=p.hx,ty=p.hy;const own=o&&o.team===p.team,hoop=p.team===0?BW:0;
   if(cfg.mode===2&&p===S.active){p.vx=inp.x*sp;p.vy=inp.y*sp}else{
    if(o===p){tx=hoop;ty=BH/2+(p.hy-BH/2)*.4}else if(own){const dx=(hoop-o.x)*.55;tx=clamp(p.hx+(p.team===0?1:-1)*Math.abs(dx)*.5+(o.x-BW/2)*.15,2,BW-2);ty=p.hy}
    else{const mark=S.P.filter(q=>q.team!==p.team)[S.P.indexOf(p)%5];const mk=mark||o||b;const myHoop=p.team===0?0:BW;tx=mk.x+(myHoop-mk.x)*.12;ty=mk.y+(BH/2-mk.y)*.12;if(o&&p===FIND(S.P.filter(q=>q.team!==o.team&&!(cfg.mode===2&&q===S.active)),q=>dist(q,o))){tx=o.x;ty=o.y}}
    const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>.5){p.vx=dx/d*sp;p.vy=dy/d*sp}else p.vx=p.vy=0}
   p.x=clamp(p.x+p.vx*dt,.5,BW-.5);p.y=clamp(p.y+p.vy*dt,.5,BH-.5)});
  if(o&&!b.flight){b.x=o.x;b.y=o.y;b.z=1;S.pass=Math.max(0,(S.pass||0)-dt);
   if(!(cfg.mode===2&&o===S.active)){const hoop=o.team===0?BW:0,d=Math.abs(hoop-o.x);o.dec=(o.dec||0)-dt;if(o.dec<=0){o.dec=rnd(.5,1.1);if(S.pass<=0){if(d<8.5&&Math.random()<.7)bbShoot(o);else if(Math.random()<.35){const m=pick(S.P.filter(q=>q.team===o.team&&q!==o));b.owner=m;say(last(o.name)+' swings it to '+last(m.name)+'.')}}}}
   if(Math.random()<.5*dt){const foe=S.P.find(q=>q.team!==o.team&&dist(q,o)<1.1);if(foe&&!(cfg.mode===2&&o===S.active&&inp.c)){b.owner=foe;say(last(foe.name)+' strips '+last(o.name)+'!')}}}
  if(cfg.mode===2&&S.active&&!inp.paused&&!b.flight){S.kick-=dt;if(S.kick<=0&&(inp.a||inp.b)&&b.owner===S.active){S.kick=.5;if(inp.b)bbShoot(S.active);else{const dir=[inp.x||1,inp.y],mates=S.P.filter(q=>q.team===0&&q!==S.active);let best=null,bs=-9;mates.forEach(m=>{const dx=m.x-S.active.x,dy=m.y-S.active.y,d=Math.hypot(dx,dy)||1,sc=(dx*dir[0]+dy*dir[1])/d-d/40;if(sc>bs){bs=sc;best=m}});b.owner=best;say(last(S.active.name)+' dishes to '+last(best.name)+'.')}}}
  boardBb()}
 function boardBb(){const S=ST,t=Math.max(0,45-(S.clock%45));board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.score[0]+' – '+S.score[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'Final':'Q'+S.q+' '+Math.floor(t/ (45/12))+':'+String(Math.floor((t%(45/12))*(60/(45/12)))).padStart(2,'0'))+'</span>'+(S.cfg.mode===2&&S.active?' <span class="ss-you">You: '+esc(S.active.name)+'</span>':''))}
 function bbDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);const top=H*.42;backdrop(top,3);ctx.fillStyle=n?'#1a1f30':'#3a4468';ctx.fillRect(0,top,W,H-top);const pt=bbProj;
  const q=[pt(0,0),pt(BW,0),pt(BW,BH),pt(0,BH)];ctx.fillStyle=n?'#6e4a24':'#c58a4a';ctx.beginPath();q.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath();ctx.fill();
  for(let i=0;i<14;i++){const a=pt(i*2,0),b=pt(i*2,BH);ctx.strokeStyle='rgba(90,50,10,.15)';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
  ctx.strokeStyle='#f8ecd2';ctx.lineWidth=1.4;const L=(a,b)=>{const p=pt(a[0],a[1]),r=pt(b[0],b[1]);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(r[0],r[1]);ctx.stroke()};
  [[0,0,BW,0],[BW,0,BW,BH],[BW,BH,0,BH],[0,BH,0,0],[BW/2,0,BW/2,BH],[0,5,5.8,5],[5.8,5,5.8,10],[5.8,10,0,10],[BW,5,BW-5.8,5],[BW-5.8,5,BW-5.8,10],[BW-5.8,10,BW,10]].forEach(l=>L([l[0],l[1]],[l[2],l[3]]));
  ctx.beginPath();for(let a=0;a<=32;a++){const p=pt(BW/2+1.8*Math.cos(a/32*6.283),BH/2+1.8*Math.sin(a/32*6.283));a?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke();
  [0,BW].forEach(hx=>{const s=hx===0?1:-1;ctx.beginPath();for(let a=-16;a<=16;a++){const th=a/16*1.35,p=pt(hx+s*Math.cos(th)*6.75,BH/2+Math.sin(th)*6.75);a>-16?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke();
   const base=pt(hx-s*.3,BH/2,0),rim=pt(hx+s*.6,BH/2,3.05),board=pt(hx-s*.1,BH/2,3.7);ctx.strokeStyle='#cdd5e2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(base[0],base[1]);ctx.lineTo(board[0],board[1]);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(board[0]-9,board[1]-10,18,14);ctx.strokeStyle='#ff6b2b';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(rim[0],rim[1],7,2.6,0,0,6.3);ctx.stroke()});
  const ents=S.P.map(p=>({y:p.y,p})).concat([{y:S.ball.y,ball:true}]).sort((a,b)=>a.y-b.y);
  ents.forEach(e=>{if(e.ball){const b=S.ball,g=pt(b.x,b.y,0),f=pt(b.x,b.y,b.z),sc=.62+.38*b.y/BH;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],6*sc,2.2*sc,0,0,6.3);ctx.fill();ctx.fillStyle='#e8762c';ctx.strokeStyle='#4a2308';ctx.lineWidth=1;ctx.beginPath();ctx.arc(f[0],f[1],5.5*sc,0,6.3);ctx.fill();ctx.stroke();return}
   const p=e.p,g=pt(p.x,p.y,0),sc=.62+.38*p.y/BH,h=36*sc*(W/760),col=p.team===0?'#6fb4ff':'#ff7a6e';ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],9*sc,3.2*sc,0,0,6.3);ctx.fill();
   if(S.cfg.mode===2&&p===S.active){ctx.strokeStyle='#ffe066';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(g[0],g[1],12*sc,4.6*sc,0,0,6.3);ctx.stroke()}
   ctx.fillStyle=col;ctx.fillRect(g[0]-4.5*sc,g[1]-h*.78,9*sc,h*.5);ctx.fillStyle='#e0b48a';ctx.beginPath();ctx.arc(g[0],g[1]-h*.88,3.4*sc,0,6.3);ctx.fill();ctx.fillStyle='#223';ctx.fillRect(g[0]-3.6*sc,g[1]-h*.28,3*sc,h*.28);ctx.fillRect(g[0]+.6*sc,g[1]-h*.28,3*sc,h*.28);
   if(S.cfg.mode===2&&p===S.active){ctx.fillStyle='#fff';ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText(last(p.name),g[0],g[1]-h-2);ctx.textAlign='left'}});
  nightShade()}
 /* =========================== BOXING =========================== */
 function bxInit(cfg){const S=ST,c=cfg.cl;let a=cfg.a,b=cfg.b;if(cfg.type==='classic'&&c){a=c[1];b=c[2];S.script={win:c[3],round:c[4],how:c[5]}}
  S.names=[a,b];S.F=[0,1].map(i=>({i,name:i?b:a,x:i?3.3:2.7,y:0,hp:100,st:100,punch:0,kind:'',block:0,cd:0,landed:0,down:0}));S.round=1;S.rt=0;S.RL=cfg.type==='classic'&&c?9:18;S.rounds=cfg.type==='classic'&&c?Math.max(12,c[4]):6;if(cfg.type==='classic'&&c&&c[4]>12)S.rounds=c[4];S.ended=false;S.rest=0;say('The bell rings at '+(cfg.venue?cfg.venue.name:'the ring')+': '+a+' v '+b+'.')}
 function bxStep(dt,inp){const S=ST,cfg=S.cfg;if(S.ended)return;const F=S.F;
  if(S.rest>0){S.rest-=dt;if(S.rest<=0)say('Round '+S.round+'. Seconds out.');boardBx();return}
  S.rt+=dt;if(S.rt>=S.RL){S.rt=0;if(S.round>=S.rounds){bxEnd('decision');return}S.round++;S.rest=1.8;say('End of round '+(S.round-1)+'.')}
  F.forEach(f=>{f.cd=Math.max(0,f.cd-dt);f.punch=Math.max(0,f.punch-dt);f.st=Math.min(100,f.st+dt*8);f.block=Math.max(0,f.block-dt);if(f.down>0)f.down-=dt});
  const A=F[0],B=F[1];
  /* user */
  if(cfg.mode===2&&!inp.paused){A.x=clamp(A.x+inp.x*1.8*dt,1.1,4.9);A.y=clamp(A.y+inp.y*1.4*dt,-1.4,1.4);if(inp.c)A.block=.25;if(A.cd<=0&&A.down<=0){if(inp.a)bxPunch(A,B,'jab');else if(inp.b)bxPunch(A,B,'hook')}}
  else bxAI(A,B,dt);
  bxAI(B,A,dt);
  /* keep apart */
  const gap=B.x-A.x;if(gap<.9){const m=(.9-gap)/2;A.x-=m;B.x+=m}
  if(S.script&&S.round===S.script.round&&S.rt>S.RL*.7&&!S.scripted){S.scripted=true;const w=F[0],l=F[1];if(S.script.how==='UD'){}else{l.hp=0;bxEnd(S.script.how,true)}}
  if(!S.ended&&(A.hp<=0||B.hp<=0)&&!S.script){bxEnd('KO')}
  boardBx()}
 function bxAI(f,o,dt){const S=ST;if(f.down>0||f.cd>0)return;const d=Math.abs(o.x-f.x),dirTo=o.x>f.x?1:-1;f.x=clamp(f.x+(d>1.35?dirTo*1.2*dt:(Math.random()<.4?-dirTo*.9*dt:0)),1.1,4.9);f.y+=(o.y-f.y)*dt*.8;
  if(Math.random()<.9*dt)f.block=.35;if(d<1.5&&Math.random()<1.0*dt){bxPunch(f,o,Math.random()<.65?'jab':'hook')}}
 function bxPunch(f,o,kind){const S=ST;if(f.st<(kind==='hook'?14:6))return;f.cd=kind==='hook'?.7:.4;f.punch=.22;f.kind=kind;f.st-=kind==='hook'?14:6;const d=Math.abs(o.x-f.x);if(d>1.55||Math.abs(o.y-f.y)>.9)return;
  let hit=kind==='hook'?.5:.7;if(S.script){const w=S.script.win==='A'?0:1;hit*=f.i===w?1.25:.7}if(o.block>0)hit*=.3;if(Math.random()>hit){say(last(f.name)+' misses with a '+kind+'.');return}
  let dmg=(kind==='hook'?7:3)*(o.block>0?.4:1);if(S.script){const w=S.script.win==='A'?0:1;dmg*=f.i===w?1:.5;if(f.i!==w)dmg=Math.min(dmg,2)}
  o.hp=Math.max(S.script?8:0,o.hp-dmg);f.landed+=dmg;say(last(f.name)+(kind==='hook'?' lands a heavy hook on ':' snaps a jab into ')+last(o.name)+'.')}
 function bxEnd(how,scripted){const S=ST;S.ended=true;const A=S.F[0],B=S.F[1];let w;if(S.script)w=S.script.win==='A'?A:B;else w=A.landed>=B.landed?A:B;
  if(how==='decision'||how==='UD'){say('Final bell. '+w.name+' wins the decision after '+S.rounds+' rounds.')}else if(how==='TKO'){say('TKO! The fight is stopped in round '+S.round+'. '+w.name+' wins!')}else{say('KO! '+(w===A?B:A).name+' is down in round '+S.round+' and stays down. '+w.name+' wins!')}
  S.winner=w;boardBx();if(S.cfg.type==='classic')say('The result of this classic bout is real; the punches are simulated.')}
 function boardBx(){const S=ST,F=S.F;board('<b>'+esc(F[0].name)+'</b> <span class="ss-hp"><i style="width:'+Math.max(0,F[0].hp)+'%"></i></span> <span class="ss-time">'+(S.ended?(S.winner?esc(last(S.winner.name))+' wins':'Over'):'Round '+S.round+'/'+S.rounds)+'</span> <span class="ss-hp b"><i style="width:'+Math.max(0,F[1].hp)+'%"></i></span> <b>'+esc(F[1].name)+'</b>')}
 function bxProj(x,y,z){const W=cv.width,H=cv.height;return [W/2+(x-3)*W*.17+y*W*.04,H*.74-y*H*.08-(z||0)*H*.19]}
 function bxDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);backdrop(H*.38,3);
  const spot=ctx.createRadialGradient(W/2,H*.45,10,W/2,H*.62,W*.5);spot.addColorStop(0,n?'rgba(255,245,210,.5)':'rgba(255,255,255,0)');spot.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=spot;ctx.fillRect(0,H*.3,W,H*.7);
  /* canvas floor and apron */
  ctx.fillStyle=n?'#262c3e':'#3a4468';ctx.fillRect(0,H*.38,W,H*.62);const p0=[W*.1,H*.58],p1=[W*.9,H*.58],p2=[W*.98,H*.93],p3=[W*.02,H*.93];ctx.fillStyle=n?'#b8b4a4':'#e8e2cc';ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(p2[0],p2[1]);ctx.lineTo(p3[0],p3[1]);ctx.closePath();ctx.fill();
  /* ropes */
  const post=(u,v)=>[p0[0]+(p1[0]-p0[0])*u+(p3[0]-p0[0])*v*(1-u*0)+((p2[0]-p3[0])-(p1[0]-p0[0]))*u*v,p0[1]+(p3[1]-p0[1])*v];
  const cols=['#e33','#fff','#2f6fd0'];for(let r=0;r<3;r++){ctx.strokeStyle=cols[r];ctx.lineWidth=3;const hh=(r+1)*H*.055;ctx.beginPath();ctx.moveTo(W*.1,H*.58-hh);ctx.lineTo(W*.9,H*.58-hh);ctx.stroke()}
  ctx.fillStyle='#8a94a8';ctx.fillRect(W*.1-4,H*.58-H*.2,8,H*.2+4);ctx.fillRect(W*.9-4,H*.58-H*.2,8,H*.2+4);
  S.F.slice().sort((a,b)=>a.y-b.y).forEach(f=>{const g=bxProj(f.x,f.y,0),sc=1+f.y*.05,h=H*.34*sc,col=f.i?'#ff7a6e':'#6fb4ff',dir=f.i?-1:1;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],h*.2,h*.05,0,0,6.3);ctx.fill();
   const down=f.hp<=0||f.down>0;if(S.ended&&S.winner&&S.winner!==f&&S.script&&S.script.how!=='UD'||(S.ended&&f.hp<=0)){ctx.save();ctx.translate(g[0],g[1]);ctx.rotate(-dir*1.4);ctx.fillStyle=col;ctx.fillRect(-h*.09,-h*.55,h*.18,h*.4);ctx.fillStyle='#e0b48a';ctx.beginPath();ctx.arc(0,-h*.62,h*.07,0,6.3);ctx.fill();ctx.restore();return}
   ctx.fillStyle='#223';ctx.fillRect(g[0]-h*.1,g[1]-h*.33,h*.08,h*.33);ctx.fillRect(g[0]+h*.02,g[1]-h*.33,h*.08,h*.33);ctx.fillStyle=col;ctx.fillRect(g[0]-h*.12,g[1]-h*.62,h*.24,h*.3);ctx.fillStyle='#e0b48a';ctx.beginPath();ctx.arc(g[0],g[1]-h*.72,h*.075,0,6.3);ctx.fill();
   const ext=f.punch>0?h*(f.kind==='hook'?.24:.34)*(1-Math.abs(f.punch/.22-.5)):0;ctx.fillStyle='#c0262a';ctx.beginPath();ctx.arc(g[0]+dir*(h*.14+ext),g[1]-h*(f.block>0?.7:.58),h*.055,0,6.3);ctx.fill();ctx.beginPath();ctx.arc(g[0]+dir*h*.05,g[1]-h*(f.block>0?.74:.52),h*.05,0,6.3);ctx.fill()});
  /* near ropes in front of fighters + ring-side crowd silhouettes */
  ctx.fillStyle=n?'#05070e':'#111a33';for(let x=0;x<W;x+=18)ctx.beginPath(),ctx.arc(x+9,H-4,10,3.14,6.3),ctx.fill();
  nightShade()}
 /* =========================== RACING =========================== */
 const LAPS=3;
 function trk(t,off){const a=t*6.2832,rx=44+(off||0)*.8,ry=22+(off||0)*.6;return [50+rx*Math.cos(a)*(1+.06*Math.cos(2*a)),30+ry*Math.sin(a)*(1-.05*Math.cos(3*a))]}
 function rcProj(x,y){const W=cv.width,H=cv.height,t=y/60,s=.5+.5*t;return [W/2+(x-50)*s*(W*.0102),H*.43+(H*.92-H*.43)*t]}
 function rcInit(cfg){const S=ST,G=cfg.grid;S.names=['Grid'];S.cars=G.map((g,i)=>({name:g.n,team:g.team,pos0:i,prog:-i*.012,spd:0,base:1,off:0,dnf:false,best:0,rank:i+1,boost:0,bcd:0,me:cfg.mode===2&&g.n===cfg.a}));
  S.ended=false;S.finished=[];S.cl=cfg.type==='classic';if(S.cl){S.cars.forEach((c,i)=>{const g=G[i];c.target=(typeof g.pos==='number')?g.pos:99;c.base=1+(22-Math.min(22,c.target))*.0013;if(g.pos==='DNF'){c.base=.9;c.dnfLap=Math.random()<.5?1:2}})}else S.cars.forEach(c=>{c.base=1+rnd(-.02,.02)});
  S.cars.forEach((c,i)=>{c.colr=['#e10600','#00d2be','#ff8000','#1e41ff','#229971','#2293d1','#ff87bc','#b6babd','#52e252','#6692ff','#ffffff'][(c.team.length+i)%11]});
  say('Lights out at '+(cfg.venue?cfg.venue.name:'the circuit')+': '+LAPS+' laps'+(S.cl?', Qatar GP 2026 finishing order is real, the racing is simulated.':'.'))}
 function rcStep(dt,inp){const S=ST,cfg=S.cfg;if(S.ended)return;const start=S.clock>2.2;if(!start){boardRc();return}
  const prev=S.cars.slice().sort((a,b)=>b.prog-a.prog);const prevRank=new Map(prev.map((c,i)=>[c,i]));
  S.cars.forEach(c=>{if(c.fin)return;c.bcd=Math.max(0,c.bcd-dt);c.boost=Math.max(0,c.boost-dt);let v=.03*c.base*(1+Math.sin(S.clock*.7+c.pos0)*.012);
   if(c.dnfLap&&c.prog>c.dnfLap-.4){c.dnf=true}if(c.dnf){c.spd*=.98;c.prog+=c.spd*dt;return}
   if(c.me&&!inp.paused){v*=(inp.y<0?1.14:inp.y>0?.7:1);c.off=clamp(c.off+inp.x*3*dt,-3,3);if((inp.a||inp.b)&&c.bcd<=0){c.boost=2.2;c.bcd=7;say(last(c.name)+' hits the overtake boost!')}}
   else if(c.me){v*=1}else{c.off+=(Math.sin(S.clock*.4+c.pos0*2)*2-c.off)*dt}
   if(c.boost>0)v*=1.09;const lead=prev.find(q=>q!==c&&q.prog>c.prog&&q.prog-c.prog<.01);if(lead&&c.boost<=0&&!c.me&&Math.abs(c.off-lead.off)<1.4)v*=.94;
   c.spd=v;c.prog+=v*dt;if(c.prog>=LAPS&&!c.fin){c.fin=true;S.finished.push(c)}});
  const now=S.cars.slice().sort((a,b)=>(b.fin?1000-S.finished.indexOf(b):b.prog)-(a.fin?1000-S.finished.indexOf(a):a.prog));now.forEach((c,i)=>{c.rank=i+1;const pr=prevRank.get(c);if(pr!=null&&i<pr&&S.clock>5&&i<8&&!c.dnf){const passed=prev[i];if(passed&&passed!==c&&Math.random()<.9)say(last(c.name)+' sweeps past '+last(passed.name)+' into Turn '+(1+Math.floor((c.prog%1)*16))+'!')}});
  if(S.finished.length>=S.cars.filter(c=>!c.dnf).length&&S.finished.length>0){S.ended=true;const w=S.finished[0];say('CHEQUERED FLAG! '+w.name+' wins at '+(cfg.venue?cfg.venue.name:'the circuit')+'.');S.winner=w}
  if(S.clock>150&&!S.ended){S.ended=true;S.winner=now[0];say('FINISH: '+now[0].name+' leads at the flag.')}
  boardRc()}
 function boardRc(){const S=ST,sorted=S.cars.slice().sort((a,b)=>a.rank-b.rank);const me=S.cars.find(c=>c.me),lap=Math.min(LAPS,Math.floor(Math.max(...S.cars.map(c=>c.prog),0))+1);board('<span class="ss-time">'+(S.ended?'Chequered flag':'Lap '+lap+'/'+LAPS)+'</span> '+sorted.slice(0,3).map((c,i)=>'<b>P'+(i+1)+'</b> '+esc(last(c.name))).join(' · ')+(me?' <span class="ss-you">You: P'+me.rank+' '+esc(last(me.name))+'</span>':''))}
 function rcDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);backdrop(H*.43,3);
  ctx.fillStyle=n?'#0d3320':'#2f8a45';ctx.fillRect(0,H*.43,W,H*.57);
  const N=120;const seg=(w,col,dash)=>{ctx.strokeStyle=col;for(let i=0;i<N;i++){const a=rcProj(...trk(i/N)),b=rcProj(...trk((i+1)/N)),sc=.5+.5*(trk(i/N)[1]/60);ctx.lineWidth=w*sc;if(dash&&i%2)ctx.strokeStyle='#fff';else ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}};
  seg(W*.034,'#d8362f',true);seg(W*.026,n?'#2d3036':'#44484f',false);
  const sl=rcProj(...trk(0)),sl2=rcProj(...trk(0,8));ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(sl[0]-W*.014,sl[1]);ctx.lineTo(sl[0]+W*.014,sl[1]);ctx.stroke();ctx.setLineDash([]);
  S.cars.slice().sort((a,b)=>trk(a.prog%1)[1]-trk(b.prog%1)[1]).forEach(c=>{const t=((c.prog%1)+1)%1,p=trk(t,c.off),g=rcProj(p[0],p[1]),sc=.5+.5*p[1]/60;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(g[0]-5*sc,g[1]+1*sc,12*sc,3*sc);ctx.fillStyle=c.colr;ctx.fillRect(g[0]-6*sc,g[1]-4*sc,12*sc,5.5*sc);ctx.fillStyle='#111';ctx.fillRect(g[0]-1*sc,g[1]-6*sc,4*sc,3*sc);if(c.me){ctx.strokeStyle='#ffe066';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(g[0],g[1],11*sc,5*sc,0,0,6.3);ctx.stroke();ctx.fillStyle='#fff';ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText(last(c.name),g[0],g[1]-10);ctx.textAlign='left'}});
  ctx.fillStyle=n?'#05070e':'#111a33';for(let x=0;x<W;x+=18){ctx.beginPath();ctx.arc(x+9,H-2,10,3.14,6.3);ctx.fill()}
  if(S.clock<2.2){const k=Math.floor(S.clock/.5);for(let i=0;i<5;i++){ctx.fillStyle=i<=k?'#e33':'#411';ctx.beginPath();ctx.arc(W/2-40+i*20,40,8,0,6.3);ctx.fill()}}
  nightShade()}
 /* ======== T8cm: baseball, American football, tennis, cricket (shared helpers) ======== */
 const COLA='#6fb4ff',COLB='#ff7a6e',TCOL=[COLA,COLB];
 async function rosterTeams(key,file,minN){await need('sports-verified-rosters-2026.js');await need(file);const V=window.LLL_VERIFIED_ROSTERS,out={};if(V&&V.data&&V.data[key])Object.keys(V.data[key]).forEach(n=>{const t=V.data[key][n],pl=[].concat.apply([],(t.groups||[]).map(g=>g.players||[])).map(p=>({n:p[0],pos:p[2]||''}));if(pl.length>=minN)out[n]={name:n,tag:'club-published roster, as of '+(t.asOf||'2026'),players:pl}});return out}
 const mlbTeams=()=>rosterTeams('mlb','sports-verified-rosters-mlb-2026-11-21.js',9),nflTeams=()=>rosterTeams('nfl','sports-verified-rosters-nfl-2026-11-21.js',11);
 async function tennisList(){await need('tennis-data.js');const T=window.LLL_TENNIS;return ((T&&T.players)||[]).map(p=>p[0]).sort()}
 const CRK_XI={'India':['Virender Sehwag','Sachin Tendulkar','Rahul Dravid','Virat Kohli','Sourav Ganguly','MS Dhoni','Kapil Dev','Anil Kumble','Harbhajan Singh','Zaheer Khan','Jasprit Bumrah'],'Australia':['Matthew Hayden','Adam Gilchrist','Ricky Ponting','Steve Smith','Michael Clarke','Steve Waugh','Allan Border','Shane Warne','Brett Lee','Dennis Lillee','Glenn McGrath'],'England':['Alastair Cook','Marcus Trescothick','Joe Root','Kevin Pietersen','Ian Botham','Ben Stokes','Jos Buttler','Graeme Swann','Stuart Broad','James Anderson','Bob Willis'],'New Zealand':['Martin Guptill','Brendon McCullum','Kane Williamson','Ross Taylor','Nathan Astle','Chris Cairns','Daniel Vettori','Richard Hadlee','Tim Southee','Trent Boult','Shane Bond'],'Pakistan':['Saeed Anwar','Babar Azam','Javed Miandad','Inzamam-ul-Haq','Younis Khan','Imran Khan','Shahid Afridi','Wasim Akram','Waqar Younis','Shoaib Akhtar','Mohammad Yousuf'],'South Africa':['Graeme Smith','Gary Kirsten','Hashim Amla','Jacques Kallis','AB de Villiers','Herschelle Gibbs','Mark Boucher','Shaun Pollock','Dale Steyn','Makhaya Ntini','Allan Donald'],'Sri Lanka':['Sanath Jayasuriya','Tillakaratne Dilshan','Kumar Sangakkara','Mahela Jayawardene','Aravinda de Silva','Arjuna Ranatunga','Angelo Mathews','Chaminda Vaas','Muttiah Muralitharan','Lasith Malinga','Rangana Herath'],'West Indies':['Gordon Greenidge','Desmond Haynes','Viv Richards','Brian Lara','Clive Lloyd','Garry Sobers','Shivnarine Chanderpaul','Malcolm Marshall','Michael Holding','Curtly Ambrose','Courtney Walsh']};
 const CRK_TEAMS=['Australia','England','India','New Zealand','Pakistan','South Africa','Sri Lanka','West Indies'];
 function person(x,y,col,sc,ring){ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x,y,7*sc,2.4*sc,0,0,6.3);ctx.fill();ctx.fillStyle=col;ctx.fillRect(x-3.6*sc,y-24*sc,7.2*sc,13*sc);ctx.fillStyle='#e0b48a';ctx.beginPath();ctx.arc(x,y-28*sc,3.3*sc,0,6.3);ctx.fill();ctx.fillStyle='#223';ctx.fillRect(x-3*sc,y-11*sc,2.6*sc,11*sc);ctx.fillRect(x+.4*sc,y-11*sc,2.6*sc,11*sc);if(ring){ctx.strokeStyle='#ffe066';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,11*sc,4*sc,0,0,6.3);ctx.stroke()}}
 const txt=(t,x,y,c,f)=>{ctx.fillStyle=c||'#fff';ctx.font=f||'600 11px system-ui';ctx.textAlign='center';ctx.fillText(t,x,y);ctx.textAlign='left'};
 /* =========================== BASEBALL =========================== */
 function bsInit(cfg){const S=ST,T=[cfg.teams[cfg.a],cfg.teams[cfg.b]];S.names=[T[0].name,T[1].name];S.lu=T.map(t=>{const b=t.players.filter(p=>!/pitcher/i.test(p.pos));return (b.length>=9?b:t.players).slice(0,9)});S.pit=T.map(t=>(t.players.find(p=>/pitcher/i.test(p.pos))||t.players[0]).n);
  S.score=[0,0];S.inn=1;S.bt=0;S.outs=0;S.bases=[0,0,0];S.bi=[0,0];S.phase='wait';S.pt=.5;S.wait=0;S.hit=null;S.pitch=null;S.swung=null;S.ended=false;S.last='';say('Play ball! '+S.names[0]+' visit '+S.names[1]+'.')}
 function bsFinish(m){const S=ST;S.ended=true;say('Game over: '+m+' '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');bsBoard()}
 function bsStep(dt,inp){const S=ST,u=S.cfg.mode===2;if(S.ended)return;S.pt-=dt;if(S.hit){S.hit.t+=dt;if(S.hit.t>=S.hit.dur)S.hit=null}
  const bn=()=>S.lu[S.bt][S.bi[S.bt]%9].n;
  if(S.phase==='after'){if(S.pt<=0){S.phase='wait';S.pt=.3}bsBoard();return}
  if(S.phase==='wait'){if(S.pt>0){bsBoard();return}
   if(u&&S.bt===1){S.wait+=dt;if(!(inp.a||inp.b)&&S.wait<2.5){bsBoard();return}S.pType=inp.b?'curve':'fast';S.aim=inp.x||0}else{S.pType='fast';S.aim=0}
   S.wait=0;S.phase='pitch';S.pitch={t:0,dur:.6};S.swung=null;return}
  if(S.phase==='pitch'){S.pitch.t+=dt;if(u&&S.bt===0&&S.swung==null&&(inp.a||inp.b)&&S.pitch.t>.15)S.swung=S.pitch.t;if(S.pitch.t<S.pitch.dur)return;
   const b=S.bases,name=bn(),pn=S.pit[1-S.bt];let r;
   if(u&&S.bt===0){if(S.swung==null)r=Math.random()<.3?'BB':'K';else{const q=1-Math.abs(S.swung-S.pitch.dur*.92)/.22;r=q<=0?'K':q>.8?pick(['HR','2B','1B','1B','OUT']):q>.45?pick(['1B','1B','OUT','OUT','2B']):pick(['OUT','OUT','OUT','K'])}}
   else{let k=.22,hr=.035;if(u&&S.bt===1){k=S.pType==='curve'?.3:.24;hr=S.pType==='curve'?.02:.04;if(S.aim)k+=.04}const x=Math.random();r=x<k?'K':x<k+.09?'BB':x<k+.09+hr?'HR':x<k+.14+hr?'2B':x<k+.29+hr?'1B':'OUT'}
   let runs=0,t='';const adv=n=>{if(n===1&&b[1]&&Math.random()<.4){b[1]=0;runs++}for(let i=2;i>=0;i--)if(b[i]){const j=i+n;b[i]=0;if(j>=3)runs++;else b[j]=1}if(n<4)b[n-1]=1;else runs++};
   if(r==='K'){S.outs++;t=name+' strikes out'+(u&&S.bt===0&&S.swung==null?' looking':' swinging')+' against '+last(pn)+'.'}
   else if(r==='BB'){if(b[0]){if(b[1]){if(b[2])runs++;else b[2]=1}b[1]=1}b[0]=1;t=name+' draws a walk.'}
   else if(r==='OUT'){if(b[0]&&S.outs<2&&Math.random()<.2){S.outs+=2;b[0]=0;t='Double play! '+name+' grounds into two.'}else{S.outs++;if(b[2]&&S.outs<3&&Math.random()<.3){b[2]=0;runs++;t=name+' flies out; the runner tags and scores.'}else t=name+' is out in play.'}}
   else{adv({'1B':1,'2B':2,'HR':4}[r]);t=r==='HR'?'HOME RUN! '+name+' goes deep.':(r==='2B'?name+' drives a double.':name+' singles.')}
   if(runs){S.score[S.bt]+=runs;t+=' '+runs+' run'+(runs>1?'s':'')+' score. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.'}
   say(t);S.bi[S.bt]++;if(r==='HR'||r==='1B'||r==='2B'||r==='OUT')S.hit={t:0,dur:1,ang:rnd(-.7,.7),far:r==='HR'?1.12:r==='OUT'?rnd(.35,.9):rnd(.5,.8),hr:r==='HR'};
   S.phase='after';S.pt=.55;
   if(S.bt===1&&S.inn>=9&&S.score[1]>S.score[0]){bsFinish('walk-off, home win.');return}
   if(S.outs>=3){S.outs=0;S.bases=[0,0,0];if(S.bt===0){if(S.inn>=9&&S.score[1]>S.score[0]){bsFinish('home team leads, no bottom half.');return}S.bt=1;say('Middle of inning '+S.inn+'.')}else{if(S.inn>=9&&S.score[0]!==S.score[1]){bsFinish('final.');return}if(S.inn>=12){bsFinish('tied after 12 innings, the simulator stops.');return}S.inn++;S.bt=0;say('Inning '+S.inn+' begins.')}}
   bsBoard()}}
 function bsBoard(){const S=ST;board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.score[0]+' – '+S.score[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'Final':(S.bt?'Bot ':'Top ')+S.inn+' · '+S.outs+' out')+'</span>'+(S.ended?'':' <span class="ss-you">'+(S.cfg.mode===2?(S.bt===0?'You bat: Space to swing in time. ':'You pitch: Space fast, E curve. '):'')+'At bat: '+esc(S.lu[S.bt][S.bi[S.bt]%9].n)+'</span>'))}
 function bsPt(x,y,z){const W=cv.width,H=cv.height,s=1-.5*y;return [W/2+x*W*.52*s,H*.9-y*H*.52-(z||0)*H*.3*s]}
 function bsDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night,yh=H*.34;ctx.clearRect(0,0,W,H);backdrop(yh,3);ctx.fillStyle=n?'#1c4a2a':'#3f9b56';ctx.fillRect(0,yh,W,H-yh);
  const path=(pts,f,s)=>{ctx.beginPath();pts.forEach((q,i)=>{const p=bsPt(q[0],q[1]);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();if(f){ctx.fillStyle=f;ctx.fill()}if(s){ctx.strokeStyle=s;ctx.stroke()}};
  const fan=[[0,0]];for(let a=-45;a<=45;a+=5){const t=a*Math.PI/180;fan.push([Math.sin(t),Math.cos(t)])}path(fan,n?'#226034':'#58b873','#d9e2f2');
  path([[0,.02],[.2,.2],[0,.4],[-.2,.2]],n?'#6b5236':'#c8a26b','#fff');const m=bsPt(0,.2);ctx.fillStyle=n?'#7a5c3c':'#b88c56';ctx.beginPath();ctx.ellipse(m[0],m[1],14,5,0,0,6.3);ctx.fill();
  [[0,.02],[.2,.2],[0,.4],[-.2,.2]].forEach(q=>{const p=bsPt(q[0],q[1]);ctx.fillStyle='#fff';ctx.fillRect(p[0]-5,p[1]-3,10,6)});
  const bx=1-S.bt,F=[[.26,.24],[.1,.38],[-.1,.38],[-.26,.24],[-.5,.72],[0,.85],[.5,.72],[0,.2],[0,-.05]];F.forEach(q=>{const p=bsPt(q[0],q[1]),sc=(W/760)*(1-.4*q[1]);person(p[0],p[1],TCOL[bx],sc)});
  S.bases.forEach((o,i)=>{if(o){const q=[[.2,.2],[0,.4],[-.2,.2]][i],p=bsPt(q[0],q[1]),sc=(W/760)*(1-.4*q[1]);person(p[0]+6,p[1],TCOL[S.bt],sc)}});
  {const p=bsPt(.06,0),sc=W/760*1.1;person(p[0],p[1],TCOL[S.bt],sc,S.cfg.mode===2&&S.bt===0)}
  if(S.phase==='pitch'&&S.pitch){const u=S.pitch.t/S.pitch.dur,p=bsPt(S.aim*.01,.2-.18*u,.12-.08*u+(S.pType==='curve'?.03*Math.sin(u*3):0));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],3+u*2.5,0,6.3);ctx.fill();if(S.cfg.mode===2&&S.bt===0)txt('SPACE to swing',W/2,H*.2,'#ffe066','700 13px system-ui')}
  if(S.hit){const h=S.hit,u=h.t/h.dur,tx=Math.sin(h.ang)*h.far,ty=Math.cos(h.ang)*h.far,g=bsPt(tx*u,ty*u),p=bsPt(tx*u,ty*u,Math.sin(u*Math.PI)*(h.hr?1.5:h.far>.6?1:.4));ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],4,1.6,0,0,6.3);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],4,0,6.3);ctx.fill()}
  nightShade()}
 /* =========================== AMERICAN FOOTBALL =========================== */
 function gfInit(cfg){const S=ST,T=[cfg.teams[cfg.a],cfg.teams[cfg.b]],f=(t,re,i)=>(t.players.find(p=>re.test(p.pos))||t.players[i]).n;S.names=[T[0].name,T[1].name];S.qb=T.map(t=>f(t,/^QB$/,0));S.rb=T.map(t=>f(t,/^(RB|FB)$/,1));S.wr=T.map(t=>f(t,/^WR$/,2));S.k=T.map(t=>f(t,/^(K|PK)$/,3));
  S.score=[0,0];S.off=0;S.ball=25;S.down=1;S.togo=10;S.q=1;S.qc=600;S.pt=.8;S.wait=0;S.anim=null;S.ended=false;S.from=25;say('Kickoff! '+S.names[1]+' kick to '+S.names[0]+'. Compressed 10-minute quarters.')}
 const gfAbs=(x,off)=>off===0?x:100-x;
 function gfStep(dt,inp){const S=ST,u=S.cfg.mode===2;if(S.ended)return;S.pt-=dt;if(S.anim){S.anim.t+=dt;if(S.anim.t>=S.anim.dur)S.anim=null}if(S.pt>0){gfBoard();return}
  let call=null;if(u&&S.off===0){S.wait+=dt;if(inp.a)call='run';else if(inp.b)call='pass';else if(S.wait<2.2){gfBoard();return}}S.wait=0;
  const o=S.off,fromAbs=gfAbs(S.ball,o),dd=100-S.ball+17;let kind;
  if(S.down===4){if(call)kind='go';else if(S.ball>=62&&dd<=57)kind='fg';else if(S.togo<=2&&S.ball>45)kind='go';else kind='punt'}else kind=call||(Math.random()<.45?'run':'pass');
  let t='',clock=25,flip=false,spot=S.ball,kick=false;
  const touchdown=()=>{S.score[S.off]+=6;const x=Math.random()<.94;if(x)S.score[S.off]++;t='TOUCHDOWN '+S.names[S.off]+'! '+(x?'The kick is good.':'The extra point is missed.');kick=true};
  if(kind==='fg'){const ok=Math.random()<clamp(1.02-dd*.012,.2,.97);clock=12;if(ok){S.score[o]+=3;t='FIELD GOAL! '+S.k[o]+' is good from '+dd+' yards.';kick=true}else{t=S.k[o]+' misses from '+dd+' yards.';flip=true;spot=clamp(100-(S.ball-7),20,80)}}
  else if(kind==='punt'){clock=12;const net=rnd(35,48),nb=S.ball+net;t=S.names[o]+' punt.';flip=true;spot=nb>=100?20:clamp(100-nb,1,80)}
  else{const run=kind==='run'||(kind==='go'&&Math.random()<.5),r=Math.random();let yds=0;
   if(run){if(r<.015){t=S.rb[o]+' fumbles! '+S.names[1-o]+' recover.';flip=true;spot=clamp(100-S.ball,1,99)}else{yds=Math.round(rnd(-2,9));t=S.rb[o]+' runs for '+yds+(Math.abs(yds)===1?' yard.':' yards.')}}
   else{if(r<.07){yds=-Math.round(rnd(4,9));t=S.qb[o]+' is sacked for '+(-yds)+'.'}else if(r<.095){t=S.qb[o]+' is intercepted!';flip=true;spot=clamp(100-(S.ball+Math.round(rnd(5,15))),1,99)}else if(r<.425){t=S.qb[o]+' pass incomplete.';clock=8}else{yds=Math.round(rnd(4,24));t=S.qb[o]+' to '+S.wr[o]+' for '+yds+' yards.'}}
   if(!flip){S.ball=Math.max(1,S.ball+yds);if(S.ball>=100){touchdown()}else{S.togo-=yds;if(S.togo<=0){S.down=1;S.togo=Math.min(10,100-S.ball);t+=' First down.'}else{S.down++;if(S.down>4){t+=' Turnover on downs.';flip=true;spot=clamp(100-S.ball,1,99)}}}}}
  if(kick){S.off=1-o;S.ball=25;S.down=1;S.togo=10;t+=' '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.'}
  else if(flip){S.off=1-o;S.ball=spot;S.down=1;S.togo=Math.min(10,100-spot)}
  S.qc-=clock;const toAbs=gfAbs(S.ball,S.off);S.anim={t:0,dur:.9,from:fromAbs,to:toAbs};say(t);S.pt=1.1;
  if(S.qc<=0){S.q++;S.qc=600;if(S.q===3){S.off=1;S.ball=25;S.down=1;S.togo=10;say('Half-time. '+S.names[1]+' receive the second-half kickoff.')}if(S.q>4){S.ended=true;say('Final: '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+(S.score[0]===S.score[1]?' (level; the simulator plays no overtime).':'.'))}}
  gfBoard()}
 function gfBoard(){const S=ST,m=Math.floor(Math.max(0,S.qc)/60),s=String(Math.floor(Math.max(0,S.qc)%60)).padStart(2,'0');board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.score[0]+' – '+S.score[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'Final':'Q'+Math.min(4,S.q)+' '+m+':'+s)+'</span>'+(S.ended?'':' <span class="ss-you">'+esc(S.names[S.off])+' ball · '+S.down+' &amp; '+S.togo+(S.cfg.mode===2&&S.off===0?' · Space run, E pass':'')+'</span>'))}
 function gfDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night,top=H*.42,bot=H*.9,X=y=>W*.05+(y+10)/120*W*.9;ctx.clearRect(0,0,W,H);backdrop(top-6,3);
  ctx.fillStyle=n?'#1d5a31':'#3c9a54';ctx.fillRect(W*.05,top,W*.9,bot-top);ctx.fillStyle=n?'#244a8a':'#2b5fb4';ctx.fillRect(X(-10),top,X(0)-X(-10),bot-top);ctx.fillStyle=n?'#8a2c2c':'#b43a3a';ctx.fillRect(X(100),top,X(110)-X(100),bot-top);
  ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.2;for(let y=0;y<=100;y+=5){ctx.beginPath();ctx.moveTo(X(y),top);ctx.lineTo(X(y),bot);ctx.stroke()}
  ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='700 '+Math.round(W*.016)+'px system-ui';ctx.textAlign='center';[10,20,30,40,50,60,70,80,90].forEach(y=>ctx.fillText(String(y<=50?y:100-y),X(y),bot-6));ctx.save();ctx.font='700 '+Math.round(W*.018)+'px system-ui';[[S.names[0],(X(-10)+X(0))/2],[S.names[1],(X(100)+X(110))/2]].forEach(e=>{ctx.save();ctx.translate(e[1],(top+bot)/2);ctx.rotate(-Math.PI/2);ctx.fillText(e[0].toUpperCase().slice(0,16),0,0);ctx.restore()});ctx.restore();ctx.textAlign='left';
  let bs=gfAbs(S.ball,S.off);if(S.anim){const u=S.anim.t/S.anim.dur;bs=S.anim.from+(S.anim.to-S.anim.from)*u}const d=S.off===0?1:-1;
  ctx.strokeStyle='#3b7bff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(bs),top);ctx.lineTo(X(bs),bot);ctx.stroke();const fd=gfAbs(Math.min(100,S.ball+S.togo),S.off);ctx.strokeStyle='#ffe066';ctx.beginPath();ctx.moveTo(X(fd),top);ctx.lineTo(X(fd),bot);ctx.stroke();
  const sc=W/760*.8;for(let i=0;i<11;i++){const row=top+(bot-top)*(.12+.76*(i/10)),xo=[1.2,1,1,1.2,2.4,3.4,2.4,1,1,1,1][i];if(i<=10){person(X(bs-d*xo*1.4),row,TCOL[S.off],sc,S.cfg.mode===2&&S.off===0&&i===5);person(X(bs+d*(1+(i%3)*.8)),row,TCOL[1-S.off],sc)}}
  ctx.fillStyle='#7a4a22';ctx.beginPath();ctx.ellipse(X(bs),(top+bot)/2,6,3.4,0,0,6.3);ctx.fill();nightShade()}
 /* =========================== TENNIS =========================== */
 function tnInit(cfg){const S=ST;S.names=[cfg.a,cfg.b];S.pts=[0,0];S.g=[0,0];S.srv=0;S.px=[0,0];S.phase='serve';S.pt=.8;S.wait=0;S.ball=null;S.press=-9;S.ended=false;S.rally=0;S.fault=0;say('Fast4 short set, first to four games. '+cfg.a+' v '+cfg.b+'. '+cfg.a+' serves.')}
 const TPT=['0','15','30','40'];
 function tnWin(w,why){const S=ST;S.ball=null;S.pts[w]++;say(why+' Point '+S.names[w]+'.');S.phase='gap';S.pt=.8;
  if(S.pts[w]>=4){S.g[w]++;S.pts=[0,0];S.srv=1-S.srv;say('GAME '+S.names[w]+'. '+S.g[0]+'–'+S.g[1]+' in games.');if(S.g[w]>=4){S.ended=true;say('Game, set and match: '+S.names[w]+' win the Fast4 set '+S.g[0]+'–'+S.g[1]+'.')}}}
 function tnStep(dt,inp){const S=ST,u=S.cfg.mode===2;if(S.ended){tnBoard();return}
  const tgt=S.ball?S.ball.tx:0;if(u)S.px[0]=clamp(S.px[0]+inp.x*1.7*dt,-1,1);else S.px[0]+=clamp((S.ball&&S.ball.to===0?tgt:0)-S.px[0],-1.3*dt,1.3*dt);
  S.px[1]+=clamp((S.ball&&S.ball.to===1?tgt:0)-S.px[1],-1.3*dt,1.3*dt);
  if(u&&(inp.a||inp.b))S.press=S.clock;
  if(S.phase==='gap'){S.pt-=dt;if(S.pt<=0){S.phase='serve';S.pt=.5}tnBoard();return}
  if(S.phase==='serve'){S.pt-=dt;if(S.pt>0){tnBoard();return}const s=S.srv;if(u&&s===0){S.wait+=dt;if(!(inp.a||inp.b)&&S.wait<2){tnBoard();return}}S.wait=0;
   const r=Math.random();if(r<.03){tnWin(1-s,S.names[s]+' double-faults.');return}if(r<.1){tnWin(s,'ACE! '+S.names[s]+'.');return}
   S.rally=1;S.phase='fly';S.press=-9;S.ball={from:s,to:1-s,t:0,dur:.7,tx:rnd(-.7,.7),sx:S.px[s]};tnBoard();return}
  if(S.phase==='fly'){const b=S.ball;b.t+=dt;const r=b.to,hitter=b.from,grace=u&&r===0?.14:0;if(b.t<b.dur+grace){tnBoard();return}
   let ok=true;if(u&&r===0){ok=S.clock-S.press<=.55&&S.clock-S.press>=-.1&&Math.abs(S.px[0]-b.tx)<.24}else{ok=Math.random()>clamp(.12+S.rally*.02,.1,.35)&&Math.abs(S.px[r]-b.tx)<.3}
   if(!ok){tnWin(hitter,(Math.abs(S.px[r]-b.tx)>=.24?S.names[r]+' cannot reach it.':S.names[r]+' mistimes the return.'));return}
   let err=Math.random()<(u&&hitter===0?.09:.1);if(err){tnWin(r,S.names[hitter]+' hits long.');return}
   if(Math.random()<.07){tnWin(r,'Clean winner from '+S.names[r]+'!');return}
   S.rally++;S.press=-9;const dir=u&&r===0?clamp(inp.x*.8+rnd(-.15,.15),-.9,.9):rnd(-.85,.85);S.ball={from:r,to:hitter,t:0,dur:.85,tx:dir,sx:S.px[r]};tnBoard();return}}
 function tnBoard(){const S=ST,sc=S.pts[0]>=3&&S.pts[1]>=3?'Deciding point':TPT[Math.min(3,S.pts[0])]+'–'+TPT[Math.min(3,S.pts[1])];board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.g[0]+' – '+S.g[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'Final':sc)+'</span>'+(S.ended?'':' <span class="ss-you">'+(S.cfg.mode===2?'You: '+esc(S.names[0])+' · A/D move, Space to hit, aim with A/D at the hit':'Serving: '+esc(S.names[S.srv]))+'</span>'))}
 function tnPt(x,v,z){const W=cv.width,H=cv.height,hw=W*(.44+(.2-.44)*v);return [W/2+x*hw*.62,H*.9+(H*.36-H*.9)*v-(z||0)*H*.3*(1-.5*v)]}
 function tnDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);backdrop(H*.3,3);ctx.fillStyle=n?'#173a5e':'#2d6aa8';ctx.fillRect(0,H*.3,W,H*.7);
  const quad=(a,b,c,d,f)=>{ctx.beginPath();[a,b,c,d].forEach((q,i)=>{const p=tnPt(q[0],q[1]);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();if(f){ctx.fillStyle=f;ctx.fill()}ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.stroke()};
  quad([-1.25,-.04],[1.25,-.04],[1.25,1.04],[-1.25,1.04],n?'#1e4f80':'#3b7bb8');quad([-1,0],[1,0],[1,1],[-1,1],n?'#2a6aa2':'#4e92cf');quad([-1,.23],[1,.23],[1,.77],[-1,.77],null);const a=tnPt(0,.23),b=tnPt(0,.77);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  const n1=tnPt(-1.1,.5),n2=tnPt(1.1,.5),h=H*.07;ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(n1[0],n1[1]-h,n2[0]-n1[0],h);ctx.strokeStyle='#fff';ctx.strokeRect(n1[0],n1[1]-h,n2[0]-n1[0],h);
  const draws=[{v:1,p:1},{v:.5,net:1},{v:0,p:0}];
  const pl=i=>{const p=tnPt(S.px[i],i?1.0:0),sc=(W/760)*(i?.75:1.15);person(p[0],p[1],TCOL[i],sc,S.cfg.mode===2&&i===0);const r=tnPt(S.px[i]+.12,i?1:0,.05);ctx.strokeStyle='#eee';ctx.beginPath();ctx.ellipse(r[0],r[1]-18*sc,3.4*sc,5*sc,0,0,6.3);ctx.stroke()};pl(1);
  if(S.ball){const bb=S.ball,u=Math.min(1,bb.t/bb.dur),v0=bb.from?1:0,v1=bb.to?1:0,x=bb.sx+(bb.tx-bb.sx)*u,v=v0+(v1-v0)*u,g=tnPt(x,v),p=tnPt(x,v,Math.sin(u*Math.PI)*.45+.03);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],4,1.6,0,0,6.3);ctx.fill();ctx.fillStyle='#d6f24a';ctx.beginPath();ctx.arc(p[0],p[1],4+(1-v)*2,0,6.3);ctx.fill()}
  pl(0);if(S.cfg.mode===2&&S.ball&&S.ball.to===0)txt('Press SPACE as the ball lands',W/2,H*.2,'#ffe066','700 13px system-ui');nightShade()}
 /* =========================== CRICKET =========================== */
 function crInit(cfg){const S=ST;S.names=[cfg.a,cfg.b];S.inn=0;S.runs=[0,0];S.wk=[0,0];S.balls=[0,0];S.pt=.8;S.phase='wait';S.dl=null;S.react=null;S.ended=false;S.shot=null;say('T20 match, 20 overs a side: '+cfg.a+' bat first. The players are iconic internationals from each country across eras, not a real match line-up.')}
 const crBat=()=>ST.inn;
 function crEnd(){const S=ST;if(S.inn===0){S.inn=1;S.phase='wait';S.pt=1.4;say('Innings break: '+S.names[1]+' need '+(S.runs[0]+1)+' to win from 20 overs.')}else{S.ended=true;const a=S.runs[0],b=S.runs[1];say(b>a?S.names[1]+' win by '+(10-S.wk[1])+' wickets.':b===a?'Match tied.':S.names[0]+' win by '+(a-b)+' runs.')}crBoard()}
 function crStep(dt,inp){const S=ST,u=S.cfg.mode===2;if(S.ended){crBoard();return}S.pt-=dt;const bi=S.inn;if(S.shot){S.shot.t+=dt;if(S.shot.t>S.shot.dur)S.shot=null}
  if(S.phase==='wait'){if(S.pt<=0){S.phase='bowl';S.dl={t:0,dur:.32};S.react=null}crBoard();return}
  S.dl.t+=dt;const userBat=u&&bi===0,userBowl=u&&bi===1;if((userBat||userBowl)&&!S.react){if(inp.b)S.react='b';else if(inp.a)S.react='a'}
  if(S.dl.t<S.dl.dur)return;
  let P={wide:.03,wk:.05,d:.34,r1:.30,r2:.08,r3:.01,r4:.12,r6:.07};
  if(userBat&&S.react==='a')P={wide:.03,wk:.02,d:.25,r1:.42,r2:.12,r3:.01,r4:.09,r6:.03};
  else if(userBat&&S.react==='b')P={wide:.02,wk:.14,d:.2,r1:.2,r2:.05,r3:.01,r4:.18,r6:.2};
  else if(userBowl&&S.react==='a')P={wide:.04,wk:.08,d:.3,r1:.27,r2:.08,r3:.01,r4:.14,r6:.08};
  else if(userBowl&&S.react==='b')P={wide:.02,wk:.04,d:.45,r1:.32,r2:.06,r3:.01,r4:.07,r6:.03};
  else if(bi===1&&!userBowl){const need=S.runs[0]+1-S.runs[1],left=Math.max(1,120-S.balls[1]),rr=need/left;if(rr>1.5){P.r6+=.05;P.r4+=.04;P.wk+=.04;P.d-=.13}}
  let x=Math.random(),k='d';for(const key of ['wide','wk','d','r1','r2','r3','r4','r6']){x-=P[key];if(x<=0){k=key;break}}
  let t='',ruN=0,legal=true;const who=(CRK_XI[S.names[bi]]||[])[S.wk[bi]%11]||('Batter '+(S.wk[bi]+1));
  if(k==='wide'){ruN=1;legal=false;t='Wide. One extra.'}else if(k==='wk'){S.wk[bi]++;t='WICKET! '+who+' of '+S.names[bi]+' is out. '+S.wk[bi]+' down.'}else{ruN=({d:0,r1:1,r2:2,r3:3,r4:4,r6:6})[k];t=k==='r6'?'SIX! '+who+' clears the rope.':k==='r4'?'FOUR! '+who+' finds the boundary.':ruN?who+' takes '+ruN+(ruN>1?' runs.':' run.'):'Dot ball.'}
  S.runs[bi]+=ruN;if(legal)S.balls[bi]++;S.shot={t:0,dur:.9,k,ang:rnd(-1.2,1.2)};if(k==='wk'||ruN>=4||(S.balls[bi]%6===0&&legal))say(t+' '+S.names[bi]+' '+S.runs[bi]+'/'+S.wk[bi]+' after '+Math.floor(S.balls[bi]/6)+'.'+S.balls[bi]%6+'.');
  S.phase='wait';S.pt=.2;S.dl=null;
  if(S.wk[bi]>=10||S.balls[bi]>=120||(bi===1&&S.runs[1]>S.runs[0]))crEnd();else crBoard()}
 function crBoard(){const S=ST,b=Math.min(1,S.inn),ov=Math.floor(S.balls[b]/6)+'.'+S.balls[b]%6;board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.runs[0]+'/'+S.wk[0]+'</span> v <b>'+esc(S.names[1])+'</b> <span class="ss-sc">'+S.runs[1]+'/'+S.wk[1]+'</span> <span class="ss-time">'+(S.ended?'Final':'Inn '+(S.inn+1)+' · '+ov+' ov')+'</span>'+(S.ended?'':' <span class="ss-you">'+(S.inn===1?'Need '+Math.max(0,S.runs[0]+1-S.runs[1])+' from '+(120-S.balls[1])+' balls. ':'')+(S.cfg.mode===2?(S.inn===0?'You bat: Space defend, E loft.':'You bowl: Space attack, E tight line.'):'')+'</span>'))}
 function crPt(x,y,z){const W=cv.width,H=cv.height,s=.45+.55*y;return [W/2+x*W*.45*s,H*.4+y*H*.5-(z||0)*H*.25*s]}
 function crDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night,yh=H*.3;ctx.clearRect(0,0,W,H);backdrop(yh,3);ctx.fillStyle=n?'#1b4a2b':'#47a35e';ctx.fillRect(0,yh,W,H-yh);
  ctx.strokeStyle='#fff';ctx.lineWidth=1.6;ctx.beginPath();for(let a=0;a<=40;a++){const t=a/40*Math.PI*2,p=crPt(Math.cos(t)*1.0,.55+Math.sin(t)*.5);a?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle=n?'#6e5a3a':'#d6bd88';ctx.beginPath();[[-.07,.1],[.07,.1],[.045,.92],[-.045,.92]].forEach((p,i)=>{const z=crPt(p[0],p[1]);i?ctx.lineTo(z[0],z[1]):ctx.moveTo(z[0],z[1])});ctx.closePath();ctx.fill();
  const stump=(y,sc)=>{const p=crPt(0,y);ctx.fillStyle='#f4ecd0';for(let i=-1;i<=1;i++)ctx.fillRect(p[0]+i*3.2*sc-1,p[1]-16*sc,2,16*sc)};stump(.12,1.1);stump(.9,.6);
  const bi=Math.min(1,S.inn),fld=1-bi,bat=bi;const F=[[-.5,.3],[.55,.28],[-.3,.55],[.4,.6],[0,.85],[-.75,.5],[.8,.5],[-.35,.15]];F.forEach(f=>{const p=crPt(f[0],f[1]);person(p[0],p[1],TCOL[fld],(W/760)*(.4+.6*f[1]))});
  const kp=crPt(.0,.04);person(kp[0],kp[1],TCOL[fld],W/760*1.1);const bp=crPt(.12,.13);person(bp[0],bp[1],TCOL[bat],W/760*1.2,S.cfg.mode===2&&S.inn===0);
  const bw=crPt(0,.88-(S.dl?S.dl.t/S.dl.dur*.06:0));person(bw[0],bw[1],TCOL[fld],W/760*.6,S.cfg.mode===2&&S.inn===1);
  if(S.dl){const u=S.dl.t/S.dl.dur,p=crPt(0,.88-.76*u,.18+Math.sin(u*Math.PI)*.12);ctx.fillStyle='#c8202f';ctx.beginPath();ctx.arc(p[0],p[1],2.5+u*2.5,0,6.3);ctx.fill();if(S.cfg.mode===2)txt(S.inn===0?'SPACE defend · E loft, before the ball arrives':'SPACE attack · E tight line',W/2,H*.2,'#ffe066','700 12px system-ui')}
  if(S.shot&&S.shot.k!=='d'&&S.shot.k!=='wide'&&S.shot.k!=='wk'){const h=S.shot,u=h.t/h.dur,far=h.k==='r6'?1.12:h.k==='r4'?1.02:h.k==='r3'?.6:h.k==='r2'?.5:.35,tx=Math.sin(h.ang)*far,ty=.55+Math.cos(h.ang)*far*.5,x=.0+(tx)*u,y=.13+(ty-.13)*u,p=crPt(x,y,Math.sin(u*Math.PI)*(h.k==='r6'?1.2:.35));ctx.fillStyle='#c8202f';ctx.beginPath();ctx.arc(p[0],p[1],4,0,6.3);ctx.fill()}
  if(S.shot&&S.shot.k==='wk'){txt('OUT!',W/2,H*.5,'#ff6b6b','800 28px system-ui')}
  nightShade()}
 
 /* ---------- ice hockey (T8da) ---------- */
 const nhlTeams=async()=>{await need('nhl-data.js');const D=window.LLL_NHL;if(!D)return {};const G=['Centre','Left wing','Right wing','Defence','Defence'],out={};D.teams.forEach(t=>{const ic=t[10].split(',').map(x=>x.trim()).filter(Boolean),pl=ic.map((n,i)=>({n,pos:G[i]||'Skater'}));while(pl.length<5)pl.push({n:t[1].replace(/^.* /,'')+' '+G[pl.length],pos:G[pl.length]});out[t[1]]={name:t[1],players:pl}});return out};
 const HW=30,HH=13,PLEN=40;
 const hkX=(x)=>cv.width*.04+x/HW*cv.width*.92,hkY=(y)=>cv.height*.12+y/HH*cv.height*.76;
 function hkInit(cfg){const S=ST,A=cfg.teams[cfg.a],B=cfg.teams[cfg.b];S.names=[A.name,B.name];const hx=[4,8,8,12,12],hy=[6.5,3,10,4.5,8.5];const mk=(t,idx)=>t.players.slice(0,5).map((p,i)=>({team:idx,name:p.n,x:idx===0?hx[i]:HW-hx[i],y:hy[i],hx:idx===0?hx[i]:HW-hx[i],hy:hy[i],vx:0,vy:0,cd:0,dec:rnd(.4,1)}));
  S.P=mk(A,0).concat(mk(B,1));S.score=[0,0];S.ball={x:HW/2,y:HH/2,owner:S.P[0],flight:null};S.active=S.P[0];S.kick=0;S.ended=false;S.per=1;S.pass=0;say('Puck drop: '+A.name+' v '+B.name+'. Not a replay of a real game.')}
 function hkShoot(p){const S=ST,b=S.ball;if(b.flight)return;const gx=p.team===0?HW:0,d=Math.abs(gx-p.x),open=!S.P.some(q=>q.team!==p.team&&dist(q,p)<1.8),pr=clamp(.34-d*.012+(open?.1:0),.06,.4);b.owner=null;b.flight={t:0,dur:.5,sx:p.x,sy:p.y,hx:gx,hy:HH/2+rnd(-1.4,1.4),goal:Math.random()<pr,p};say(last(p.name)+' fires from '+Math.round(d)+' feet.')}
 function hkStep(dt,inp){const S=ST,b=S.ball,cfg=S.cfg;if(S.ended)return;const per=Math.min(3,1+Math.floor(S.clock/PLEN));if(per!==S.per){S.per=per;say('End of period. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.')}
  if(S.clock>=PLEN*3){S.ended=true;say('Final: '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');boardHk();return}
  if(b.flight){const f=b.flight;f.t+=dt;const u=Math.min(1,f.t/f.dur);b.x=f.sx+(f.hx-f.sx)*u;b.y=f.sy+(f.hy-f.sy)*u;if(u>=1){b.flight=null;const t=f.p.team;if(f.goal){S.score[t]++;say('GOAL! '+f.p.name+'. '+S.names[0]+' '+S.score[0]+'–'+S.score[1]+' '+S.names[1]+'.');const o=S.P.filter(p=>p.team!==t)[0];b.owner=o;b.x=HW/2;b.y=HH/2;S.P.forEach(p=>{p.x=p.hx;p.y=p.hy})}else{const r=pick(S.P.filter(p=>p.team!==t));say('Saved. '+last(r.name)+' covers the rebound.');b.owner=r}}}
  if(cfg.mode===2){const best=FIND(S.P.filter(p=>p.team===0),p=>dist(p,b.owner||b));if(!S.active||S.active.team!==0||(!b.flight&&dist(best,b.owner||b)+2<dist(S.active,b.owner||b)))S.active=b.owner&&b.owner.team===0?b.owner:best}
  const o=b.owner;S.P.forEach(p=>{p.cd=Math.max(0,p.cd-dt);const sp=o===p?5.2:5.8;let tx=p.hx,ty=p.hy;const own=o&&o.team===p.team,goal=p.team===0?HW:0;
   if(cfg.mode===2&&p===S.active){p.vx=inp.x*sp;p.vy=inp.y*sp}else{
    if(o===p){tx=goal;ty=HH/2+(p.hy-HH/2)*.5}else if(own){tx=clamp(o.x+(goal-o.x)*.35+(p.hx-HW/2)*.1,2,HW-2);ty=p.hy}
    else{const mk=S.P.filter(q=>q.team!==p.team)[S.P.indexOf(p)%5]||o||b;const my=p.team===0?0:HW;tx=mk.x+(my-mk.x)*.12;ty=mk.y;if(o&&p===FIND(S.P.filter(q=>q.team!==o.team&&!(cfg.mode===2&&q===S.active)),q=>dist(q,o))){tx=o.x;ty=o.y}}
    const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);if(d>.5){p.vx=dx/d*sp;p.vy=dy/d*sp}else p.vx=p.vy=0}
   p.x=clamp(p.x+p.vx*dt,.6,HW-.6);p.y=clamp(p.y+p.vy*dt,.6,HH-.6)});
  if(o&&!b.flight){b.x=o.x;b.y=o.y;S.pass=Math.max(0,S.pass-dt);
   if(!(cfg.mode===2&&o===S.active)){const gx=o.team===0?HW:0,d=Math.abs(gx-o.x);o.dec-=dt;if(o.dec<=0){o.dec=rnd(.5,1.2);if(S.pass<=0){if(d<11&&Math.random()<.7)hkShoot(o);else if(Math.random()<.35){const m=pick(S.P.filter(q=>q.team===o.team&&q!==o));b.owner=m;say(last(o.name)+' passes to '+last(m.name)+'.')}}}}
   if(Math.random()<.55*dt){const foe=S.P.find(q=>q.team!==o.team&&dist(q,o)<1.3);if(foe&&!(cfg.mode===2&&o===S.active&&inp.c)){b.owner=foe;say(last(foe.name)+' takes the puck from '+last(o.name)+'.')}}}
  if(cfg.mode===2&&S.active&&!inp.paused&&!b.flight){S.kick-=dt;if(S.kick<=0&&(inp.a||inp.b)&&b.owner===S.active){S.kick=.5;if(inp.b)hkShoot(S.active);else{const m=FIND(S.P.filter(q=>q.team===0&&q!==S.active),q=>dist(q,S.active));if(m){b.owner=m;S.active=m;S.pass=.5;say(last(S.active.name)+' receives the pass.')}}}}
  boardHk()}
 function boardHk(){const S=ST,t=Math.max(0,PLEN-(S.clock-(S.per-1)*PLEN));board('<b>'+esc(S.names[0])+'</b> <span class="ss-sc">'+S.score[0]+' – '+S.score[1]+'</span> <b>'+esc(S.names[1])+'</b> <span class="ss-time">'+(S.ended?'Final':'P'+S.per+' '+Math.floor(t/2)+':'+String(Math.floor((t%2)*30)).padStart(2,'0'))+'</span>'+(S.cfg.mode===2&&S.active?' <span class="ss-you">You: '+esc(S.active.name)+'</span>':''))}
 function hkDraw(){const S=ST,W=cv.width,H=cv.height,n=S.night;ctx.clearRect(0,0,W,H);ctx.fillStyle=n?'#0b1220':'#2b3a55';ctx.fillRect(0,0,W,H);
  const x0=hkX(0),y0=hkY(0),w=hkX(HW)-x0,h=hkY(HH)-y0,r=Math.min(w,h)*.22;ctx.beginPath();ctx.moveTo(x0+r,y0);ctx.lineTo(x0+w-r,y0);ctx.quadraticCurveTo(x0+w,y0,x0+w,y0+r);ctx.lineTo(x0+w,y0+h-r);ctx.quadraticCurveTo(x0+w,y0+h,x0+w-r,y0+h);ctx.lineTo(x0+r,y0+h);ctx.quadraticCurveTo(x0,y0+h,x0,y0+h-r);ctx.lineTo(x0,y0+r);ctx.quadraticCurveTo(x0,y0,x0+r,y0);ctx.closePath();ctx.fillStyle=n?'#6c7f92':'#e8f4fb';ctx.fill();ctx.strokeStyle='#f5f5f5';ctx.lineWidth=4;ctx.stroke();
  const L=(x,c,lw)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(hkX(x),y0+2);ctx.lineTo(hkX(x),y0+h-2);ctx.stroke()};L(HW/2,'#d33',3);L(HW*.36,'#2a6fd6',3);L(HW*.64,'#2a6fd6',3);L(1.6,'#d33',1.5);L(HW-1.6,'#d33',1.5);
  ctx.strokeStyle='#d33';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(hkX(HW/2),hkY(HH/2),h*.14,0,6.3);ctx.stroke();
  [0,HW].forEach(gx=>{const s=gx===0?1:-1;ctx.fillStyle='rgba(60,140,220,.35)';ctx.beginPath();ctx.arc(hkX(gx+s*1.6),hkY(HH/2),h*.12,s>0?-1.57:1.57,s>0?1.57:4.71);ctx.fill();ctx.strokeStyle='#d33';ctx.lineWidth=3;ctx.strokeRect(s>0?hkX(gx+.2):hkX(gx-1.3),hkY(HH/2-.9),hkX(1.1)-hkX(0),hkY(1.8)-hkY(0))});
  S.P.forEach(p=>{const px=hkX(p.x),py=hkY(p.y),col=p.team===0?'#2f7de1':'#e0453a';ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(px,py+8,9,3.4,0,0,6.3);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,8.5,0,6.3);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke();if(S.cfg.mode===2&&p===S.active){ctx.strokeStyle='#ffe066';ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(px,py,12.5,0,6.3);ctx.stroke();ctx.fillStyle='#fff';ctx.font='600 10px system-ui';ctx.textAlign='center';ctx.fillText(last(p.name),px,py-16);ctx.textAlign='left'}});
  const b=S.ball;ctx.fillStyle='#111';ctx.beginPath();ctx.arc(hkX(b.x),hkY(b.y),4.2,0,6.3);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.stroke();boardHk()}
 window.LLL_STADIUM_SIM={open,close,_state:()=>ST,_fast:secs=>{if(!ST)return;const f=ADP()[ST.cfg.sport].step;for(let t=0;t<secs&&ST&&!ST.ended;t+=.05){ST.clock+=.05;f(.05,input())}}};
})();
