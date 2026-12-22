/* FIFA World Cup National Team Profile Card (Wing 06). Opens from every national-team chip on the World Cup pane.
   Finals history is computed from WORLD_CUP_MEN; champion squads come from fifa-wc-data.js. Anything else is "Not in the Lab’s World Cup files". */
(function(){'use strict';
var NYS='<a href="policy.html#editorial-standard">Not in the Lab’s World Cup files</a>';
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function canon(n){return n==='West Germany'?'Germany':n}
var modal=null,teamKey=null;
function squads(){return window.LLL_WC_SQUADS||{}}
function finals(team){
  var W=typeof WORLD_CUP_MEN!=='undefined'?WORLD_CUP_MEN:[],won=[],lost=[];
  W.forEach(function(r){if(canon(r.winner)===team)won.push(r);if(canon(r.runnerUp)===team)lost.push(r)});
  return {won:won,lost:lost};
}
function allTeams(){
  var W=typeof WORLD_CUP_MEN!=='undefined'?WORLD_CUP_MEN:[],m={},T=window.LLL_WC_TEAMS||{};
  W.forEach(function(r){[[r.winner,r.winnerCode],[r.runnerUp,r.runnerUpCode]].forEach(function(p){var n=canon(p[0]);if(!m[n])m[n]=p[1]||''; if(!m[n]&&p[1])m[n]=p[1]})});
  Object.keys(T).forEach(function(n){if(!m[n])m[n]=T[n].code||''});
  return Object.keys(m).sort().map(function(n){return {name:n,code:m[n]}});
}
function flag(code){return code?'<img class="wc-flag" src="flags/'+esc(code)+'.png" alt="" loading="lazy" onerror="this.style.display=\'none\'">':'<span class="wc-flag-ph">⚽</span>'}
function ensure(){
  if(modal)return modal;
  modal=document.createElement('div');modal.className='pt-modal wc-modal';modal.hidden=true;
  modal.innerHTML='<div class="pt-backdrop" data-wc-close></div><div class="pt-card wc-card" role="dialog" aria-modal="true" aria-labelledby="wc-title" tabindex="-1"><button type="button" class="pt-close" data-wc-close aria-label="Close">×</button><div class="wc-body"></div></div>';
  document.body.appendChild(modal);
  modal.addEventListener('click',function(e){
    if(e.target.closest('[data-wc-close]')){close();return}
    var p=e.target.closest('[data-wc-player]');
    if(p){var n=p.dataset.wcPlayer;close();if(typeof openAthlete==='function')openAthlete('worldcup',n,'');}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&modal&&!modal.hidden)close()});
  return modal;
}
var lastFocus=null;
function close(){if(!modal)return;modal.hidden=true;document.body.classList.remove('pt-modal-open');if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}}
function open(team){
  var M=ensure(),body=M.querySelector('.wc-body'),S=squads()[team],F=finals(team);
  var code=(S&&S.code)||((window.LLL_WC_TEAMS||{})[team]||{}).code||(allTeams().filter(function(t){return t.name===team})[0]||{}).code||'';
  var dcode=/^gb-/.test(code)?'gb':code;
  var cdos=(typeof COUNTRIES!=='undefined'&&dcode)?COUNTRIES.find(function(c){return c.code===dcode}):null;
  lastFocus=document.activeElement;
  var fl=function(r){return '<tr><td>'+r.year+'</td><td>'+esc(r.host)+'</td><td>'+esc(r.winner==='West Germany'&&canon(r.winner)===team?r.winner:r.winner)+'</td><td>'+esc(r.runnerUp)+'</td><td>'+esc(r.final)+'</td></tr>'};
  var fin=F.won.concat(F.lost).sort(function(a,b){return a.year-b.year});
  var finalsHtml=fin.length?'<div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>Year</th><th>Host</th><th>Winner</th><th>Runner-up</th><th>Final</th></tr></thead><tbody>'+fin.map(fl).join('')+'</tbody></table></div>':'<p class="sport-dim">No men\'s World Cup final on the site\'s record. Full tournament history is '+NYS+'.</p>';
  var TT=(window.LLL_WC_TEAMS||{})[team],appHtml=TT?'<p class="wc-titles"><b>'+TT.years.length+' tournament'+(TT.years.length===1?'':'s')+':</b> '+TT.years.join(', ')+'</p><p class="wc-titles"><b>Best result:</b> '+esc(TT.best)+'</p>'+(TT.note?'<p class="sport-dim">'+esc(TT.note)+'</p>':''):'<p class="sport-dim">Tournament appearances for this team are '+NYS+'.</p>';
  var sq=S?S.squads:[];
  var sqHtml=sq.length?sq.map(function(s){
    var by={GK:[],DF:[],MF:[],FW:[]};s.players.forEach(function(p){(by[p[1]]||(by[p[1]]=[])).push(p[0])});
    var lab={GK:'Goalkeepers',DF:'Defenders',MF:'Midfielders',FW:'Forwards'};
    return '<section class="wc-squad"><h4>'+s.year+' champions'+(s.as!==team?' ('+esc(s.as)+')':'')+'</h4><p class="sport-dim">Head coach: '+esc(s.coach)+' · '+s.players.length+' players</p>'+
      ['GK','DF','MF','FW'].map(function(k){return by[k]&&by[k].length?'<p class="wc-pos"><b>'+lab[k]+'</b></p><div class="wc-players">'+by[k].map(function(n){return '<button type="button" class="ally-chip wc-player" data-wc-player="'+esc(n)+'"><span>'+esc(n)+'</span></button>'}).join('')+'</div>':''}).join('')+'</section>';
  }).join(''):'<p class="sport-dim">Only title-winning squads are listed on the site so far. Other tournament rosters for this team are '+NYS+'.</p>';
  var ru=F.lost.map(function(r){return '<li><b>'+r.year+' runners-up</b> (lost the final to '+esc(r.winner)+', '+esc(r.final)+'): squad and head coach '+NYS+'.</li>'}).join('');
  if(ru)sqHtml+='<section class="wc-squad"><h4>Runner-up squads</h4><p class="sport-dim">Runner-up rosters are listed by tournament so each one can be filled in once checked against a published squad page.</p><ul class="wc-ru">'+ru+'</ul></section>';
  body.innerHTML='<div class="wc-head">'+flag(code)+'<div><h3 id="wc-title">'+esc(team)+'</h3><p class="sport-dim">National team · FIFA World Cup (men)</p></div></div>'+
    '<div class="ath-stats"><div class="ath-stat"><b>'+F.won.length+'</b><span>World Cup title'+(F.won.length===1?'':'s')+'</span></div><div class="ath-stat"><b>'+(F.won.length+F.lost.length)+'</b><span>Finals played</span></div><div class="ath-stat"><b>'+F.lost.length+'</b><span>Runner-up</span></div></div>'+
    '<p class="wc-titles">'+(F.won.length?'<b>Titles:</b> '+F.won.map(function(r){return r.year}).join(', '):'No men\'s World Cup title on the site\'s record.')+'</p>'+
    '<h4 class="ath-h">World Cup appearances</h4>'+appHtml+'<h4 class="ath-h">Finals history</h4>'+finalsHtml+
    '<h4 class="ath-h">Verified historic rosters</h4>'+sqHtml+
    '<h4 class="ath-h">2026 squad</h4><p class="sport-dim">2026 tournament squad and current manager: '+NYS+'. Nothing is filled in until it is sourced.</p>'+
    '<p class="ath-src">Finals from the site\'s World Cup table (West Germany counts for Germany). Appearances: Wikipedia, read 1 Dec 2026. Squads: Wikipedia World Cup squad pages, fetched 27 Nov 2026; appearances, group-stage results and other rosters are not in the Lab’s World Cup files.</p>'+
    (cdos?'<p><a class="btn wc-dossier" href="research-log.html?c='+esc(dcode)+'">View Country Dossier ↗</a></p>':'<p class="sport-dim">No country dossier for this team (former country or not on our roster).</p>');
  M.hidden=false;document.body.classList.add('pt-modal-open');M.querySelector('.wc-card').focus();M.querySelector('.wc-card').scrollTop=0;
}
/* personal profile for any listed champion-squad player */
function section(name){
  var S=squads(),hits=[];
  Object.keys(S).forEach(function(t){S[t].squads.forEach(function(s){s.players.forEach(function(p){if(p[0]===name)hits.push({t:t,s:s,pos:p[1]})})})});
  if(!hits.length)return null;
  var P={GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'};
  var pos=P[hits[0].pos]||hits[0].pos,t=hits[0].t;
  return {sport:'worldcup',code:S[t].code,career:name+' was in '+hits.map(function(h){return h.t+'\'s '+h.s.year}).join(' and ')+' World Cup-winning squad'+(hits.length>1?'s':'')+'. Birth date, caps, goals and club career are not in the Lab’s World Cup files.',
    head:{tile:'⚽',name:name,sub:pos+' · '+t},
    facts:[['Position',esc(pos)],['National team',esc(t)],['Title-winning squads',esc(hits.map(function(h){return h.s.year}).join(', '))],['Head coach',esc(hits.map(function(h){return h.s.coach}).filter(function(v,i,a){return a.indexOf(v)===i}).join(', '))]],
    html:'<p class="ath-src">From the champion squad lists (Wikipedia, fetched 27 Nov 2026). <button type="button" class="btn wc-back" data-wc-team="'+esc(t)+'">Open '+esc(t)+' team card</button></p>'};
}
window.LLL_WC_PROFILE={open:open,section:section,close:close,teams:allTeams};
/* hooks: WC pane chips + searchable grid */
function mount(){
  var P=document.getElementById('sports-panel');if(!P||P.querySelector('.wc-grid')||!P.querySelector('.sport-table'))return;
  if(!/World Cup/i.test(P.textContent.slice(0,400)))return;
  var g=document.createElement('div');g.className='wc-grid';
  g.innerHTML='<h3 class="ally-sub">National teams</h3><p class="sport-note">Tap a team for its World Cup profile card: titles, finals, and verified rosters.</p><div class="ally-chips">'+allTeams().map(function(t){return '<button type="button" class="ally-chip" data-wc-team="'+esc(t.name)+'">'+(t.code?'<img src="flags/'+esc(t.code)+'.png" alt="" loading="lazy" onerror="this.style.display=\'none\'">':'')+'<span>'+esc(t.name)+'</span></button>'}).join('')+'</div>';
  var first=P.querySelector('.sport-note');(first&&first.parentNode===P?first:P.firstChild).insertAdjacentElement('afterend',g);
}
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-wc-team]');if(b){e.preventDefault();open(b.dataset.wcTeam);return}
  var P=document.getElementById('sports-panel');
  var a=e.target.closest('a.ally-chip,span.ally-chip.plain');
  if(a&&P&&P.contains(a)&&P.querySelector('.wc-grid')){
    var tx=(a.querySelector('span')||a).childNodes[0];var n=tx?tx.textContent.trim():'';
    if(n)n=canon(n);
    if(n&&allTeams().some(function(t){return t.name===n})){e.preventDefault();open(n)}
  }
},true);
function init(){mount();var P=document.getElementById('sports-panel');if(P)new MutationObserver(mount).observe(P,{childList:true,subtree:false})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
