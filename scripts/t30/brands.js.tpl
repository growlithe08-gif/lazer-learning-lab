(function(){'use strict';
var D=window.LLL_BRANDS;if(!D)return;var B=D.brands;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
var $=function(id){return document.getElementById(id);};
var regions=['All'].concat(Array.from(new Set(B.map(function(b){return b.region;}))));
var cats=['All categories'].concat(Array.from(new Set(B.map(function(b){return b.cat;}))).sort());
var st={r:'All',c:'All categories',q:''};
var rg=$('br-region');
rg.innerHTML=regions.map(function(r){var n=r==='All'?B.length:B.filter(function(b){return b.region===r;}).length;return '<button type="button" class="br-chip" aria-pressed="'+(r==='All')+'" data-r="'+esc(r)+'">'+esc(r)+' <span aria-hidden="true">· '+n+'</span></button>';}).join('');
$('br-cat').innerHTML=cats.map(function(c){return '<option>'+esc(c)+'</option>';}).join('');
rg.addEventListener('click',function(e){var b=e.target.closest('.br-chip');if(!b)return;st.r=b.dataset.r;rg.querySelectorAll('.br-chip').forEach(function(x){x.setAttribute('aria-pressed',x===b);});draw();});
$('br-cat').addEventListener('change',function(e){st.c=e.target.value;draw();});
$('br-q').addEventListener('input',function(e){st.q=e.target.value.trim().toLowerCase();draw();});
function hit(b){if(st.r!=='All'&&b.region!==st.r)return false;if(st.c!=='All categories'&&b.cat!==st.c)return false;if(!st.q)return true;return [b.name,b.flag,b.hq,b.country,b.cat,b.parent].join(' ').toLowerCase().indexOf(st.q)>-1;}
function draw(){var L=B.filter(hit);$('br-count').textContent=L.length+' of '+B.length+' brands shown';
 $('br-grid').innerHTML=L.length?L.map(function(b){return '<button type="button" class="br-card" data-id="'+b.id+'" aria-haspopup="dialog"><span class="br-mono" aria-hidden="true">'+esc(b.name.charAt(0))+'</span><span class="br-tag">'+esc(b.cat)+'</span><h3>'+esc(b.name)+'</h3><span class="br-meta">'+esc(b.country)+' · founded '+esc(b.founded)+'</span><span class="br-rev">'+esc(b.rev)+' <small>('+esc(b.fy)+')</small></span></button>';}).join(''):'<p class="br-count">No brand matches that search. Try another name, product or city.</p>';}
draw();
var last=null,modal=$('br-modal');
function open(id){var b=B.find(function(x){return x.id===id;});if(!b)return;last=document.activeElement;
 var peers=B.filter(function(x){return x.cat===b.cat&&x.id!==b.id;});
 var rows=[['Headquarters',esc(b.hq)],['Founded',esc(b.founded)],['Owner or parent',esc(b.parent)],['Latest revenue',esc(b.rev)+' <span class="br-src">Fiscal year: '+esc(b.fy)+' · Source: '+esc(b.revsrc)+'</span>'],['Reach',esc(b.reach)]];
 if(b.amb)rows.push(['Ambassadors',esc(b.amb)]);rows.push(['Flagship products',esc(b.flag)]);
 $('br-m-body').innerHTML='<p class="br-tag">'+esc(b.cat)+' · '+esc(b.region)+'</p><h3 id="br-m-title">'+esc(b.name)+'</h3><p class="br-about">'+esc(b.about)+'</p><dl class="br-dl">'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>';}).join('')+'</dl><div class="br-acts"><a href="'+esc(b.site)+'" target="_blank" rel="noopener noreferrer">Official site ↗<span class="sr-only"> (opens in a new tab)</span></a><a href="'+esc(b.wiki)+'" target="_blank" rel="noopener noreferrer">Wikipedia article ↗<span class="sr-only"> (opens in a new tab)</span></a></div>'+(peers.length?'<p class="br-peers">Also in '+esc(b.cat)+': '+peers.map(function(p){return '<button type="button" data-peer="'+p.id+'">'+esc(p.name)+'</button>';}).join(' ')+'</p>':'');
 modal.hidden=false;document.body.style.overflow='hidden';modal.querySelector('.br-dialog').focus();}
function close(){modal.hidden=true;document.body.style.overflow='';if(last&&last.focus)last.focus();}
$('br-grid').addEventListener('click',function(e){var c=e.target.closest('.br-card');if(c)open(c.dataset.id);});
modal.addEventListener('click',function(e){if(e.target.closest('[data-close]'))close();var p=e.target.closest('[data-peer]');if(p)open(p.dataset.peer);});
document.addEventListener('keydown',function(e){if(modal.hidden)return;if(e.key==='Escape'){close();return;}
 if(e.key==='Tab'){var f=modal.querySelectorAll('button,a[href]');if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
var h=location.hash.replace('#','');if(h&&B.some(function(b){return b.id===h;}))open(h);
})();
