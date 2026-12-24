const fs=require('fs'),vm=require('vm');const w={};w.window=w;const c=vm.createContext(w);const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),c);
const out={};fs.readdirSync('wrestling').filter(f=>/^roster/.test(f)).forEach(f=>run('wrestling/'+f));out.wrestling=[].concat(...Object.keys(w.LLL_WR).filter(k=>/^roster/.test(k)).map(k=>w.LLL_WR[k])).filter(r=>r[10]).map(r=>r[10]);
for(const s of['boxing','mma']){fs.readdirSync('registry/'+s).filter(f=>/^[a-z0]\.js$/.test(f)).forEach(f=>run('registry/'+s+'/'+f));out[s]=[].concat(...Object.keys(w.LLL_REG).filter(k=>k.startsWith(s+'/')).map(k=>w.LLL_REG[k])).filter(r=>r[6]).map(r=>r[6]);}
for(const k in out){fs.writeFileSync(process.env.S+'/names/'+k+'.txt',out[k].join('\n'));console.log(k,out[k].length)}
