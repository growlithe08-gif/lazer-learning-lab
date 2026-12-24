const fs=require('fs'),vm=require('vm');const w={};w.window=w;const c=vm.createContext(w);const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),c);const P=[];
run('makers-moments-evergreen-data.js');P.push(...w.LLL_PEOPLE_ARCHIVE.makers.map(p=>p.name),...w.LLL_PEOPLE_ARCHIVE.moments.map(p=>p.name));
try{const h=fs.readFileSync('music-best-selling-artists-data.js','utf8');[...h.matchAll(/wikipedia\.org\/wiki\/([^"\\]+)"/g)].forEach(m=>P.push(decodeURIComponent(m[1])))}catch(e){console.log('no artists data',e.message)}
fs.readdirSync('wrestling').filter(f=>/^roster/.test(f)).forEach(f=>run('wrestling/'+f));const W=[].concat(...Object.keys(w.LLL_WR).filter(k=>/^roster/.test(k)).map(k=>w.LLL_WR[k])).filter(r=>r[10]).sort((a,b)=>(b[11]||[]).length-(a[11]||[]).length);
const R={};for(const s of['boxing','mma']){fs.readdirSync('registry/'+s).filter(f=>/^[a-z0]\.js$/.test(f)).forEach(f=>run('registry/'+s+'/'+f));R[s]=[].concat(...Object.keys(w.LLL_REG).filter(k=>k.startsWith(s+'/')).map(k=>w.LLL_REG[k])).filter(r=>r[6]).sort((a,b)=>(b[7]?1:0)-(a[7]?1:0));console.log(s,R[s].filter(r=>r[7]).length)}
const n=W.filter(r=>(r[11]||[]).length).length;console.log('titled wrestlers',n);
P.push('Hulk Hogan',...W.slice(0,n).map(r=>r[10]),...R.boxing.filter(r=>r[7]).map(r=>r[6]),...R.mma.filter(r=>r[7]).map(r=>r[6]),...W.slice(n).map(r=>r[10]),...R.mma.filter(r=>!r[7]).map(r=>r[6]),...R.boxing.filter(r=>!r[7]).map(r=>r[6]));
const L=[...new Set(P.map(x=>x.replace(/_/g,' ')))];fs.writeFileSync(process.env.S+'/names/prio.txt',L.join('\n'));console.log(L.length)
