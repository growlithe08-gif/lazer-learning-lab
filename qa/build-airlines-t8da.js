// Builds airlines-directory-data.js from qa/t8da-*.txt . Validates every id.
const fs=require('fs'),vm=require('vm');
const c={window:{}};c.window=c.window;
const A=fs.readFileSync('aviation-data.js','utf8');const ctx={window:{}};vm.createContext(ctx);vm.runInContext(A,ctx);
const D=ctx.window.LLL_AVIATION;const acIds=new Set(D.aircraft.map(a=>a.id));
const rd=f=>fs.readFileSync(f,'utf8').split('\n').filter(l=>l&&!l.startsWith('#')).map(l=>l.split('|'));
const air=rd('qa/t8da-aircraft.txt').map(r=>({id:r[0],name:r[1],mfr:r[2],cat:r[3],status:r[4],first:+r[5]||null,intro:+r[6]||null,cruise:+r[7]||null,max:+r[8]||null,range:+r[9]||null,cap:+r[10]||null,built:+r[11]||null,ops:[],operators:'',blurb:r[12]||''}));
air.forEach(a=>acIds.add(a.id));
const have=new Set(D.airlines.map(a=>a.id));
const ext={};const bad=[];
rd('qa/t8da-airlines-existing.txt').forEach(r=>{if(r.length!==9)bad.push('E:'+r[0]+' '+r.length);if(!have.has(r[0]))bad.push('E?:'+r[0]);ext[r[0]]={callsign:r[1],cc:r[2],dest:+r[3]||null,ctry:+r[4]||null,hubs:r[5]?r[5].split(','):[],rev:r[6]?+r[6]:null,prof:r[7],types:r[8]?r[8].split(','):[]};});
const fresh=[];
rd('qa/t8da-airlines-new.txt').forEach(r=>{if(r.length!==16)bad.push('N:'+r[0]+' '+r.length);if(have.has(r[0]))bad.push('N dup:'+r[0]);fresh.push({id:r[0],name:r[1],iata:r[2],icao:r[3],callsign:r[4],cc:r[5],country:r[6],founded:+r[7],alliance:r[8],fleet:+r[9]||null,dest:+r[10]||null,ctry:+r[11]||null,hubs:r[12]?r[12].split(','):[],rev:r[13]?+r[13]:null,prof:r[14],types:r[15]?r[15].split(','):[]});});
const all=D.airlines.map(a=>a.id).concat(fresh.map(f=>f.id));const allSet=new Set(all);
Object.values(ext).concat(fresh).forEach(a=>a.types.forEach(t=>{if(!acIds.has(t))bad.push('type '+t+' in '+(a.id||a.callsign))}));
const T={};rd('qa/t8da-terminals.txt').forEach(r=>{const h=r[0];(T[h]=T[h]||[]).push({id:r[1],name:r[2],note:r[3],c:r[4]?r[4].split(','):[]});r[4]&&r[4].split(',').forEach(i=>{if(!allSet.has(i))bad.push('terminal carrier '+i+' @'+h+r[1])});});
if(bad.length){console.error('PROBLEMS\n'+bad.join('\n'));process.exit(1)}
const ver={};rd('qa/research/airlines-found.txt').forEach(r=>{const id=r[0].trim();if(!allSet.has(id)){bad.push('ver?:'+id);return}const n=v=>{v=(v||'').trim();return v?+v:null};ver[id]={fleet:n(r[1]),dest:n(r[2]),ctry:n(r[3]),revNative:(r[4]||'').trim()||null,rev:n(r[5])}});
if(bad.length){console.error('PROBLEMS\n'+bad.join('\n'));process.exit(1)}
const out={aircraft:air,ext:ext,fresh:fresh,terminals:T,ver:ver};
fs.writeFileSync('airlines-directory-data.js','/* T8cz airline directory extension: built by qa/build-airlines-t8da.js from qa/t8da-*.txt. Figures are rounded and approximate (editor knowledge, except the airlines listed in ver, which were re-read from their English Wikipedia infoboxes on 7 December 2026); blanks read "Not yet sourced". */\nwindow.LLL_AIR_X='+JSON.stringify(out)+';\n');
console.log('verified',Object.keys(ver).length);console.log('aircraft +'+air.length,'ext',Object.keys(ext).length,'new',fresh.length,'total airlines',all.length,'hubs with terminals',Object.keys(T).length);
