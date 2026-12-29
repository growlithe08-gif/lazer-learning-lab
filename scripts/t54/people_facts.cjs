// Counts for the hall of the People Registry: node scripts/t54/people_facts.cjs -> people-facts.js. Only dates that are in people-dates.js; nothing is guessed.
global.window={};const fs=require('fs');process.chdir(__dirname+'/../..');for(const f of ['people-registry-data.js','people-dates.js','people-rich-index.js'])require(process.cwd()+'/'+f);
const R=window.LLL_PEOPLE,X=window.LLL_PEOPLE_DATES,RX=window.LLL_PEOPLE_RICH_IDX||{};
const role=r=>{const s=new Set(r[2].map(x=>x[0]));return s.has('nobel')?'nobel':s.has('elem')?'elem':s.has('f1')?'f1':s.has('ath')||s.has('nhl')?'ath':s.has('chef')||s.has('mc')?'chef':s.has('oscar')?'oscar':'mem'};
const T={};R.forEach(r=>{const s=new Set(r[2].map(x=>x[0]==='nhl'?'ath':x[0]==='mc'?'chef':x[0]));if(s.has('f1'))s.delete('ath');s.forEach(k=>T[k]=(T[k]||0)+1)});
const multi=R.map(r=>{const s=new Set(r[2].map(x=>x[0]==='nhl'?'ath':x[0]==='mc'?'chef':x[0]));if(s.has('f1'))s.delete('ath');return[r[1],[...s],r[0]]}).filter(x=>x[1].length>1);
const P=[];let open=0;R.forEach(r=>{const d=X[r[0]];if(!d||!d.b)return;const b=+d.b.slice(0,4);let e=d.d?+d.d.slice(0,4):0;if(!e){if(b<1926){open++;return}e=2026}P.push([r[1],b,e,role(r),RX[r[0]]?1:0,d.d?1:0,r[0]])});
const K=['oscar','nobel','f1','ath','chef','elem'];const alive={};for(let y=1750;y<=2026;y+=2){alive[y]=K.map(k=>P.filter(p=>p[3]===k&&p[1]<=y&&p[2]>=y).length)}
const dec={};P.forEach(p=>{const k=Math.floor(p[1]/10)*10;dec[k]=(dec[k]||0)+1});
// up to seven names for each step of ten years: first people with a full profile, then laureates and discoverers, spread over the roles
const pick={};for(let y=1750;y<=2026;y+=10){const L=P.filter(p=>p[1]+18<=y&&p[2]>=y).sort((a,b)=>b[4]-a[4]||(a[3]==='nobel'||a[3]==='elem'?0:1)-(b[3]==='nobel'||b[3]==='elem'?0:1)||a[1]-b[1]);const o=[],c={};for(const p of L){if((c[p[3]]||0)>=2)continue;c[p[3]]=(c[p[3]]||0)+1;o.push([p[0],p[1],p[5]?p[2]:0,p[3],p[6]]);if(o.length>=7)break}pick[y]=o}
const len={};P.filter(p=>p[5]).forEach(p=>{const a=p[2]-p[1];const k=Math.floor(a/10)*10;len[k]=(len[k]||0)+1});
const out={people:R.length,dated:P.length,open,nodate:R.length-P.length-open,roles:T,multi:multi.length,ex:multi.filter(m=>!m[1].includes('mem')).map(m=>[m[0],m[1],m[2]]).slice(0,60),K,alive,dec,pick,len};
fs.writeFileSync('people-facts.js','/* Counted by scripts/t54/people_facts.cjs from people-registry-data.js and people-dates.js. Do not edit by hand. */\nwindow.LLL_PEOPLEFACTS='+JSON.stringify(out)+';\n');
console.log(out.people,out.dated,'open',open,'nodate',out.nodate,T,'multi',out.multi,JSON.stringify(out.ex).slice(0,1500));console.log(JSON.stringify(dec),JSON.stringify(len),alive[1900],alive[1950],alive[2026]);console.log(JSON.stringify([pick[1780],pick[1900],pick[1950]]));
