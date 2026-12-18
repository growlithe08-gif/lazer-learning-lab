(function(){var D=window.LLL_AWARD_GAPS||[],T={none:['No ceremony','#2e7d57'],label:['Year-label difference','#b7892b'],gap:['Real gap · not yet sourced','#b3402f']},cur='all';
function yr(a){var o=[],i=0;while(i<a.length){var j=i;while(j+1<a.length&&a[j+1]==a[j]+1)j++;o.push(j>i?a[i]+'–'+a[j]:''+a[i]);i=j+1}return o.join(', ')}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function draw(){var c={none:0,label:0,gap:0};D.forEach(function(o){c[o.status]+=o.years.length});
document.getElementById('gl-sum').innerHTML=Object.keys(T).map(function(k){return '<div><b>'+c[k]+'</b>'+T[k][0]+'</div>'}).join('');
document.getElementById('gl-filter').innerHTML=['all'].concat(Object.keys(T)).map(function(k){return '<button data-k="'+k+'" class="'+(cur==k?'on':'')+'">'+(k=='all'?'All':T[k][0])+'</button>'}).join('');
document.getElementById('gl-list').innerHTML=D.filter(function(o){return cur=='all'||o.status==cur}).map(function(o){var t=T[o.status];return '<article class="gl-item" style="--c:'+t[1]+'"><h3>'+esc(o.programme)+' · '+yr(o.years)+'</h3><small>'+t[0]+'</small><p>'+esc(o.note)+'</p>'+(o.source?'<p><a href="'+esc(o.source)+'" target="_blank" rel="noopener noreferrer">Source</a></p>':'<p><small>No source yet.</small></p>')+'</article>'}).join('');
Array.prototype.forEach.call(document.querySelectorAll('#gl-filter button'),function(b){b.onclick=function(){cur=b.dataset.k;draw()}})}
draw()})();