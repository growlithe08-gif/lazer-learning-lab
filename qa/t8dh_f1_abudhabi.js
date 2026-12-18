// Roll the F1 career/team/year/pole tables forward from round 22 (Qatar) to round 22 (Qatar, 29 Nov 2026).
// Source: the verified classification supplied in the brief (Formula1.com, 29 Nov 2026). Fastest lap: Not yet sourced.
const fs=require('fs');
const R=[['Max Verstappen',1,25],['Oscar Piastri',2,18],['Kimi Antonelli',3,15],['George Russell',4,12],['Lando Norris',5,10],['Lewis Hamilton',6,8],['Charles Leclerc',7,6],['Isack Hadjar',8,4],['Pierre Gasly',9,2],['Oliver Bearman',10,1],['Franco Colapinto',11,0],['Nico Hülkenberg',12,0],['Liam Lawson',13,0],['Carlos Sainz Jr.',14,0],['Rafael Câmara',15,0],['Fernando Alonso',16,0],['Alexander Albon',17,0],['Lance Stroll',18,0],['Sergio Pérez',19,0],['Gabriel Bortoleto',null,0],['Valtteri Bottas',null,0],['Arvid Lindblad',null,0]];
// --- drivers
let s=fs.readFileSync('f1-drivers.js','utf8');
const a=s.indexOf('F1_DRIVERS_LOAD(')+16, b=s.lastIndexOf(');');
if(!s.includes('"through":[2026,22,"Qatar"]')) throw 'already rolled?';
const D=JSON.parse(s.slice(a,b)); D.through=[2026,23,'Abu Dhabi'];
const team={};
for(const [n,p,pt] of R){const d=D.drivers[n]; if(!d) throw 'missing '+n;
 const t=d.teams[d.teams.length-1][0]; team[n]=t;
 d.starts++; d.pts+=pt; d.last='2026 Abu Dhabi';
 if(p===1)d.wins++; if(p&&p<=3){d.podiums++; d.pods.push([2026,'Abu Dhabi',p,t]);}
 if(n==='Isack Hadjar')d.poles++;
 if(!d.best||(p&&p<d.best))d.best=d.best&&d.best<(p||99)?d.best:(p||d.best);
}
s=s.slice(0,a)+JSON.stringify(D)+s.slice(b);
s=s.replace('through 2026 round 22 (Qatar), a source-dated 23 Nov 2026 cutoff','through 2026 round 22 (Qatar), a source-dated 29 Nov 2026 cutoff');
fs.writeFileSync('f1-drivers.js',s);
// --- driver years
let y=fs.readFileSync('f1-driver-years.js','utf8'); global.window={}; eval(y); const Y=window.F1_DRIVER_YEARS;
const tot={}; for(const tk in Y)for(const n in Y[tk])for(const r of Y[tk][n])if(r[0]===2026)tot[n]=(tot[n]||0)+r[2];
const rank=o=>Object.entries(o).sort((x,z)=>z[1]-x[1]).map(e=>e[0]);
const before=rank(tot); let mism=0;
for(const tk in Y)for(const n in Y[tk])for(const r of Y[tk][n])if(r[0]===2026&&r[1]!==null&&before.indexOf(n)+1!==r[1])mism++;
console.log('driver-year rank mismatches before update:',mism);
for(const [n,p,pt] of R){const tk=Object.keys(Y).find(k=>Y[k][n]&&Y[k][n].some(r=>r[0]===2026&&true)&&(Y[k][n].slice(-1)[0][0]===2026)); if(!tk) {console.log('no yr row',n);continue;}
 const r=Y[tk][n].find(r=>r[0]===2026); r[2]+=pt; if(p===1)r[3]++; if(p&&p<=3)r[4]++; tot[n]=(tot[n]||0)+pt;}
const after=rank(tot);
for(const tk in Y)for(const n in Y[tk])for(const r of Y[tk][n])if(r[0]===2026&&r[1]!==null)r[1]=after.indexOf(n)+1;
y=y.replace(/^window\.F1_DRIVER_YEARS=.*$/m,'window.F1_DRIVER_YEARS='+JSON.stringify(Y)+';').replace('through 2026 round 22 (Qatar)','through 2026 round 23 (Abu Dhabi)').replace('Updated 1 Dec 2026','Updated 8 Dec 2026');
fs.writeFileSync('f1-driver-years.js',y);
// --- poles
let p=fs.readFileSync('f1-poles.js','utf8'); const pm=p.match(/^const F1_POLES = (\{.*\});?\s*$/m); const P=JSON.parse(pm[1]);
(P['Isack Hadjar']=P['Isack Hadjar']||[]).push([2026,'Abu Dhabi','yas-marina','Red Bull']); p=p.replace(pm[1],JSON.stringify(P)).replace('through round 22 (Qatar; Qatar pole added;','through round 23 (Abu Dhabi; Abu Dhabi pole added; Qatar pole added;');
fs.writeFileSync('f1-poles.js',p);
// --- team history
let h=fs.readFileSync('f1-team-history.js','utf8'); const hm=h.match(/const F1_TEAM_HISTORY = (\{.*\});?\s*$/m); const H=JSON.parse(hm[1]); H.through=[2026,23,'Abu Dhabi'];
const tp={}; for(const [n,p,pt] of R){tp[team[n]]=(tp[team[n]]||0)+pt;}
const cur=Object.values(H.teams).map(t=>t.current).filter(c=>c&&c.seasons&&c.seasons.some(r=>r[0]===2026));
const norm=x=>x.toLowerCase().replace(/ racing| f1 team| f1/g,'');
for(const c of cur){const k=Object.keys(tp).find(t=>norm(t)===norm(c.name)||c.name.toLowerCase().includes(norm(t))||norm(t).includes(c.name.toLowerCase())); const row=c.seasons.find(r=>r[0]===2026); if(k)row[2]+=tp[k]; else console.log('no team pts for',c.name);
 for(const [n,pos] of R){ if(!k||team[n]!==k)continue; const dr=c.drivers.find(x=>x[0]===n); if(!dr){console.log('no team driver row',n,c.name);continue;} dr[3]++; if(pos===1)dr[4]++; if(pos&&pos<=3){dr[5]++; c.pods.push([2026,'Abu Dhabi','yas-marina',n,pos]);} if(n==='Isack Hadjar')dr[6]++; dr[7]+=R.find(r=>r[0]===n)[2]; }}
const order=cur.map(c=>[c.id,c.seasons.find(r=>r[0]===2026)[2]]).sort((a,b)=>b[1]-a[1]).map(e=>e[0]);
for(const c of cur)c.seasons.find(r=>r[0]===2026)[1]=order.indexOf(c.id)+1;
console.log('team order',order.join(','));
h=h.replace(hm[1],JSON.stringify(H)).replace('through round 22 (Qatar)','through round 23 (Abu Dhabi)'); fs.writeFileSync('f1-team-history.js',h);
console.log('ok');
