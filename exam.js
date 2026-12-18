/* Scholar's Exam: 50 questions in a fixed order, scored 1 / 3 / 5 points by tier (maximum 160). Tier 3 counts are taken from the live site when the page loads. */
(function(){'use strict';
var E=window.LLL_EXAM,B=window.LLL_EXAM_BANK,$=function(i){return document.getElementById(i)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var PTS={1:1,2:3,3:5},TNAME={1:'Explorer',2:'Researcher',3:'Lab Insider'};
var Q=[],order={},run=null;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function load(src,ready){return new Promise(function(res){var s=document.createElement('script');s.src=src;s.onload=function(){res(ready())};s.onerror=function(){res(null)};document.head.appendChild(s)})}
function decoys(n){var out=[],seen={};seen[n]=1;var st=Math.max(1,Math.round(n/25));[-1,1,-2,2,-3,3,-5,5,-10,10,-11,11].forEach(function(d){var v=n+d*(n>60?st:1);if(v>=0&&!seen[v]&&out.length<3){seen[v]=1;out.push(v)}});var k=n+30;while(out.length<3){if(!seen[k]){seen[k]=1;out.push(k)}k++}return out}
function fmt(n){return n.toLocaleString('en-GB')}
async function counts(){
 var c={};
 if(window.LLL_PHOTO_LIVE){c.jpg=window.LLL_PHOTO_LIVE.stats().found}else if(window.LLL_IMAGE_INDEX){var j=0;window.LLL_IMAGE_INDEX.forEach(function(f){if(/\.jpe?g$/i.test(f))j++});c.jpg=j}
 if(typeof COUNTRIES!=='undefined'&&COUNTRIES.length)c.countries=COUNTRIES.length;
 var cc=await load('constellation-data.js',function(){return window.LLL_CONST});
 if(cc&&cc.length)c.ptolemy=cc.filter(function(k){return /Ptolemy’s 48/.test(k.origin)&&/^One of/.test(k.origin)}).length;
 var sp=await load('lll-slot-paths.js',function(){return window.LLL_SLOT_PATHS});
 if(sp&&sp.size)c.slots=sp.size;
 return c}
async function build(){
 var c=await counts(),out=[];
 B.forEach(function(b,i){var q={n:i+1,t:b.t,q:b.q,why:b.why};
  if(b.dyn){var n=c[b.dyn];if(n==null)return;var d=decoys(n);q.o=[fmt(n)].concat(d.map(fmt));q.why=b.why.replace('{n}',fmt(n))}else q.o=b.o;
  out.push(q)});
 return out}
function total(){return Q.reduce(function(s,q){return s+PTS[q.t]},0)}
function score(r){var s=0;Q.forEach(function(q,i){if(r.ok[i]===1)s+=PTS[q.t]});return s}
function save(){var s=E.get();s.run=run;E.put(s)}
function newRun(){run={i:0,pick:Q.map(function(){return null}),ok:Q.map(function(){return null}),seq:Q.map(function(q){return shuffle(q.o)})};var s=E.get();s.streak=0;s.run=run;E.put(s);play()}
function resume(r){if(!r||r.pick.length!==Q.length){newRun();return}run=r;if(!run.seq||run.seq.length!==Q.length)run.seq=Q.map(function(q){return shuffle(q.o)});play()}
function show(id){['ex-menu','ex-play','ex-end'].forEach(function(x){$(x).hidden=x!==id})}
function play(){if(run.i>=Q.length){finish();return}show('ex-play');var q=Q[run.i],picked=run.pick[run.i],opts=run.seq[run.i];
 $('ex-tier').textContent='Tier '+q.t+' · '+TNAME[q.t]+' · '+PTS[q.t]+(PTS[q.t]>1?' points':' point');
 $('ex-count').textContent='Question '+q.n+' of '+Q.length;$('ex-bar').style.width=(run.i/Q.length*100)+'%';
 $('ex-qtext').textContent=q.q;
 $('ex-opts').innerHTML=opts.map(function(o,k){var cls='ex-opt';if(picked!=null){if(o===q.o[0])cls+=' ok';else if(o===picked)cls+=' bad'}return '<button type="button" class="'+cls+'" data-k="'+k+'"'+(picked!=null?' disabled':'')+'>'+esc(o)+'</button>'}).join('');
 var got=score(run);$('ex-run').textContent='Score so far: '+got+' of '+total()+' · Streak: '+E.get().streak;
 if(picked!=null){var ok=run.ok[run.i]===1;$('ex-fb').textContent=(ok?'Correct! +'+PTS[q.t]+(PTS[q.t]>1?' points. ':' point. '):'Not quite. The answer is '+q.o[0]+'. ')+q.why;$('ex-next').hidden=false;$('ex-next').textContent=run.i+1>=Q.length?'See results':'Next question'}
 else{$('ex-fb').textContent='';$('ex-next').hidden=true;var f=$('ex-opts').querySelector('button');if(f)f.focus()}}
function answer(k){if(run.pick[run.i]!=null)return;var q=Q[run.i],o=run.seq[run.i][k],ok=o===q.o[0];run.pick[run.i]=o;run.ok[run.i]=ok?1:0;
 var s=E.get();s.run=run;if(ok){s.streak++;if(s.streak>s.bestStreak)s.bestStreak=s.streak}else s.streak=0;E.put(s);play();$('ex-next').focus()}
function next(){run.i++;save();play()}
function finish(){var sc=score(run),s=E.get();s.attempts++;s.last=sc;if(sc>s.best)s.best=sc;var done=run;s.run=null;E.put(s);E.award(s.best);run=done;
 show('ex-end');var r=E.RANKS[E.rank(sc)],tiers=[1,2,3].map(function(t){var g=0,m=0,right=0,n=0;Q.forEach(function(q,i){if(q.t!==t)return;n++;m+=PTS[t];if(done.ok[i]===1){g+=PTS[t];right++}});return 'Tier '+t+' '+TNAME[t]+': '+g+' of '+m+' points ('+right+' of '+n+' correct)'});
 $('ex-result').innerHTML='<b>You scored '+sc+' of '+E.MAX+'.</b> Rank for this score: '+r[2]+' '+esc(r[1])+'. Your best score is '+s.best+'.<br>'+tiers.map(esc).join('<br>');
 var miss=Q.filter(function(q,i){return done.ok[i]!==1});
 $('ex-review').innerHTML=miss.length?'<h3>Questions to revisit</h3><ol class="ex-miss">'+miss.map(function(q){return '<li value="'+q.n+'"><b>'+esc(q.q)+'</b><br>Answer: '+esc(q.o[0])+'. '+esc(q.why)+'</li>'}).join('')+'</ol>':'<p>A perfect paper. Every question was answered correctly.</p>';
 paint()}
function paint(){var s=E.get(),k=E.rank(s.best),r=E.RANKS[k],nx=E.RANKS[k+1];
 $('ex-points').textContent=s.best;$('ex-best').textContent=s.bestStreak;$('ex-att').textContent=s.attempts;$('ex-rankname').textContent=r[2]+' '+r[1];
 $('ex-next-rank').textContent=s.attempts?(nx?'Score '+nx[0]+' or more to reach '+nx[1]+'.':'You hold the highest rank.'):'Sit the exam to earn your first Scholar Rank.';
 $('ex-ranks').innerHTML=E.RANKS.map(function(x,j){var hi=E.RANKS[j+1]?E.RANKS[j+1][0]-1:E.MAX;return '<li class="'+(s.attempts&&j<=k?'got':'')+'">'+x[2]+' '+esc(x[1])+' · '+x[0]+'–'+hi+'</li>'}).join('');
 var rr=s.run&&s.run.pick&&s.run.pick.length===Q.length?s.run:null,answered=rr?rr.ok.filter(function(v){return v!=null}).length:0;
 $('ex-resume').hidden=!(rr&&answered>0&&answered<Q.length);$('ex-resume-note').textContent=rr?'You are on question '+Math.min(Q.length,answered+1)+' of '+Q.length+'.':''}
document.addEventListener('click',function(e){
 if(e.target.closest('#ex-start')){newRun();return}
 if(e.target.closest('#ex-continue')){resume(E.get().run);return}
 var o=e.target.closest('.ex-opt');if(o){answer(+o.dataset.k);return}
 if(e.target.closest('#ex-next')){next();return}
 if(e.target.closest('#ex-again')){show('ex-menu');paint()}});
build().then(function(q){Q=q;$('ex-loading').hidden=true;$('ex-total').textContent=total();$('ex-qn').textContent=Q.length;show('ex-menu');paint();window.LLL_EXAM_RUNTIME={questions:Q,total:total}});
})();
