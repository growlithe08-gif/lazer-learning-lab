/* Current-season standings block (data: standings-2026-27.js). Mounts on the NBA and domestic football league pages. */
(function(){'use strict';
var D=window.LLL_STANDINGS_2026;if(!D)return;
var path=(location.pathname.split('/').pop()||'').toLowerCase();
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var key=null,keys=[];Object.keys(D.football).forEach(function(k){if(D.football[k].page===path){keys.push(k);if(!key)key=k}});
var isNba=path==='nba.html';if(!key&&!isNba)return;
function foot(L){
  var r=L.rows.map(function(x,i){var gd=x[5]-x[6];return '<tr><td>'+(i+1)+'</td><td>'+esc(x[0])+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td><td>'+x[3]+'</td><td>'+x[4]+'</td><td>'+x[5]+':'+x[6]+'</td><td>'+(gd>0?'+':'')+gd+'</td><td><b>'+x[7]+'</b></td></tr>'}).join('');
  return '<h2>'+esc(L.name)+' 2026–27 standings</h2><p class="sport-dim">'+esc(L.note)+' Source: <a href="'+esc(L.src)+'" rel="noopener">'+esc(L.src.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])+'</a>. Matches still to be played are added once their results are published.</p><div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>Goals</th><th>GD</th><th>Pts</th></tr></thead><tbody>'+r+'</tbody></table></div>';
}
function conf(t,rows){
  return '<h3>'+t+'</h3><div class="sport-table-wrap"><table class="sport-table"><thead><tr><th>#</th><th>Team</th><th>W</th><th>L</th><th>Pct</th><th>GB</th></tr></thead><tbody>'+rows.map(function(x,i){var p=x[1]/(x[1]+x[2]),l=rows[0],gb=((l[1]-x[1])+(x[2]-l[2]))/2;return '<tr><td>'+(i+1)+'</td><td>'+esc(x[0])+'</td><td>'+x[1]+'</td><td>'+x[2]+'</td><td>'+p.toFixed(3).replace(/^0/,'')+'</td><td>'+(i?gb:'–')+'</td></tr>'}).join('')+'</tbody></table></div>';
}
function html(){
  if(isNba){var N=D.nba;return '<h2>'+esc(N.name)+' standings</h2><p class="sport-dim">'+esc(N.note)+' Source: <a href="'+esc(N.src)+'" rel="noopener">'+esc(N.src.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])+'</a>. Play-in and playoff seeding is set when the regular season ends on 11 April 2027; the play-in runs 13–16 April 2027 (Wikipedia: 2026–27 NBA season, read 19 December 2026).</p>'+conf('Eastern Conference',N.east)+conf('Western Conference',N.west)}
  return keys.map(function(k){return foot(D.football[k])}).join('');
}
function mount(){
  if(document.getElementById('lll-standings'))return;
  var m=document.querySelector('main')||document.body;
  var s=document.createElement('section');s.id='lll-standings';s.className='wrap lll-standings';s.innerHTML=html();
  m.appendChild(s);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
