(()=>{'use strict';
const records=window.LLL_FIELD_CHALLENGE||[];if(!records.length)return;
const byCode=new Map(records.map(c=>[c.code,c]));const $=id=>document.getElementById(id);
const mode=$('challenge-mode'),question=$('challenge-question'),options=$('challenge-options'),type=$('challenge-type'),feedback=$('challenge-feedback'),next=$('challenge-next'),roundLabel=$('challenge-round'),streakLabel=$('challenge-streak'),progress=$('challenge-progress'),fill=$('challenge-progress-fill'),source=$('challenge-source'),reviewArea=$('challenge-review-list');
const STORAGE='lll-country-discovery-v1',MAX=8;let state={answers:{},wrong:{},streak:0};
try{const old=JSON.parse(localStorage.getItem(STORAGE)||'null');if(old&&typeof old==='object'&&old.answers&&old.wrong)state={...state,...old}}catch{}
const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(state))}catch{}};
const esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
// Questions describe where an entry is indexed, not exclusive cultural origin.
const bank={capitals:[],places:[],foods:[]};
for(const c of records){
 bank.capitals.push({id:`capitals:${c.code}`,code:c.code,label:c.capital,detail:'Capital recorded in the country’s The Land chapter.'});
 for(const [i,[name,detail]] of c.places.entries())bank.places.push({id:`places:${c.code}:${i}`,code:c.code,label:name,detail});
 for(const [i,[name,detail]] of c.foods.entries())bank.foods.push({id:`foods:${c.code}:${i}`,code:c.code,label:name,detail});
}
const byID=new Map(Object.values(bank).flat().map(x=>[x.id,x]));
const shuffled=items=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a};
let current=null,queue=[],index=0,answered=false,reviewOnly=false,seenThisRound=[];
function stats(){const ans=Object.entries(state.answers);const currentCorrect=ans.filter(([key,v])=>key.startsWith(mode.value+':')&&v.correct).length;const explored=ans.filter(([key])=>key.startsWith(mode.value+':')).length;$('challenge-explored').textContent=explored;$('challenge-correct').textContent=currentCorrect;$('challenge-remaining').textContent=Math.max(0,bank[mode.value].length-explored);streakLabel.textContent=`${state.streak||0} in a row`;roundLabel.textContent=`Question ${Math.min(index+1,MAX)} of ${MAX}`;fill.style.width=`${Math.min(index,MAX)/MAX*100}%`;progress.setAttribute('aria-valuenow',String(Math.min(index,MAX)))}
function getOptions(q){const distractors=shuffled(records.filter(c=>c.code!==q.code)).slice(0,3);return shuffled([byCode.get(q.code),...distractors])}
function render(){stats();answered=false;next.disabled=true;feedback.innerHTML='';options.innerHTML='';source.innerHTML='<p class="eyebrow">SOURCE NOTES</p><p>Each answer comes directly from one of the first 24 published Research Logs. The complete cultural records are scheduled for the final source review review.</p>';
if(index>=queue.length){current=null;question.textContent=`Round complete — ${seenThisRound.length} questions explored!`;roundLabel.textContent='Round finished';fill.style.width='100%';progress.setAttribute('aria-valuenow','8');feedback.textContent='Choose a new round or another topic to keep researching.';next.disabled=true;next.textContent='Round complete';return}
current=queue[index];const title=esc(current.label),name=mode.value;
type.textContent=name==='capitals'?'CAPITAL CITIES':name==='places'?'DESTINATIONS':'FOOD TRADITIONS';question.innerHTML=name==='capitals'?`Which country has <em>${title}</em> listed as its capital?`:`Which country's Field Note includes <em>${title}</em>?`;
for(const c of getOptions(current)){const b=document.createElement('button');b.type='button';b.className='answer-option';b.textContent=c.name;b.dataset.code=c.code;b.addEventListener('click',()=>choose(c.code));options.appendChild(b)}
next.textContent=index===queue.length-1?'Finish round →':'Next question →';}
function choose(code){if(answered||!current)return;answered=true;const correct=code===current.code;const official=byCode.get(current.code);const previous=state.answers[current.id];if(!previous){state.answers[current.id]={correct,attempts:1}}else{previous.attempts=(previous.attempts||1)+1;previous.correct=previous.correct||correct}
if(correct){state.streak=(state.streak||0)+1;delete state.wrong[current.id]}else{state.streak=0;state.wrong[current.id]=true}
seenThisRound.push({id:current.id,correct});save();
for(const button of options.querySelectorAll('button')){button.disabled=true;if(button.dataset.code===current.code)button.classList.add('correct');else if(button.dataset.code===code)button.classList.add('wrong')}
feedback.innerHTML=`${correct?'<strong>Correct!</strong>':'Not quite.'} This entry appears in <strong>${esc(official.name)}</strong>’s local Field Note. <a href="research-log.html?c=${encodeURIComponent(current.code)}">Open the source chapter ↗</a>`;
source.innerHTML=`<p class="eyebrow">FROM THE FIELD NOTE</p><h3>${esc(official.name)}</h3><p><strong>${esc(current.label)}</strong> — ${esc(current.detail)}</p><a href="research-log.html?c=${encodeURIComponent(current.code)}">Read the full eleven-section dossier →</a><p class="muted">Provisional editorial entry; source verification is a the final source review task.</p>`;
next.disabled=false;stats();drawReview();}
function startRound(preferred=[]){reviewOnly=preferred.length>0;const pool=preferred.length?preferred.map(id=>byID.get(id)).filter(Boolean):shuffled(bank[mode.value]);queue=pool.slice(0,MAX);if(!queue.length){reviewOnly=false;queue=shuffled(bank[mode.value]).slice(0,MAX)}index=0;seenThisRound=[];render()}
function drawReview(){const wrong=Object.keys(state.wrong).map(id=>byID.get(id)).filter(Boolean);if(!wrong.length){reviewArea.innerHTML='<p class="muted">No mistakes to review yet. You can explore the questions at your own pace.</p>';return}
reviewArea.innerHTML=`<div class="review-list">${wrong.slice(-20).reverse().map(q=>`<button type="button" data-id="${esc(q.id)}"><strong>${esc(q.label)}</strong><small>${esc(byCode.get(q.code).name)} · Select to retry this question</small></button>`).join('')}</div>`;}
next.addEventListener('click',()=>{if(!answered)return;index++;render()});$('challenge-new-round').addEventListener('click',()=>startRound());mode.addEventListener('change',()=>startRound());$('challenge-review').addEventListener('click',()=>{const ids=Object.keys(state.wrong).filter(id=>id.startsWith(mode.value+':'));if(ids.length)startRound(shuffled(ids));else {feedback.textContent='No saved mistakes in this topic yet. Keep exploring!';mode.focus()}});
reviewArea.addEventListener('click',event=>{const btn=event.target.closest('[data-id]');if(!btn)return;const q=byID.get(btn.dataset.id);if(!q)return;mode.value=q.id.split(':')[0];startRound([q.id])});
const dialog=$('challenge-reset-dialog');$('challenge-reset').addEventListener('click',()=>dialog.showModal());$('challenge-confirm-reset').addEventListener('click',()=>{state={answers:{},wrong:{},streak:0};save();drawReview();startRound()});
drawReview();startRound();window.LLL_COUNTRY_DISCOVERY_READY=true;
})();
