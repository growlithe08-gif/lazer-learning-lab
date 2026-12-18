// Prints the people-photo slots the Research Logs actually render (significant historical figures only).
// Mirrors fieldnotes.js: same isFigure() test, same slug(). Used by build-photo-manifest.py.
const fs=require('fs'),vm=require('vm');
const slug=s=>{const raw=String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(raw.length<=160)return raw;let h=5381;for(const c of raw)h=((h<<5)+h+c.charCodeAt(0))>>>0;return raw.slice(0,150)+'-'+h.toString(36)};
const EVENT=/\b(history|constitution|treaty|war|wars|battle|revolution|independence|emancipation|colonial|colonisation|empire|dynasty|kingdom|valley|mosque|city|peoples?|legend|foundation|accord|pact|agreement|conflict|era|period|movement|massacre|genocide|occupation|migration|reform|civilisation|civilization|culture|sugar|after|before|since|republic|union|federation|settlement|ruins?|temple|castle|fort|bridge|island|mountain)\b|\d/i;
const isFigure=nm=>!!nm&&!EVENT.test(nm)&&/^[A-ZÀ-Þ]/.test(nm.trim());
const add=[],drop=[];
function peopleElsewhere(o,set,skip){ if(!o||typeof o!=='object')return; if(Array.isArray(o)){o.forEach(x=>peopleElsewhere(x,set,skip));return}
  for(const k in o){ if(o===skip)continue; if(k==='people'&&Array.isArray(o[k]))set.add(slug(o[k].join(' '))); else peopleElsewhere(o[k],set,skip);} }
for(const f of fs.readdirSync('.').filter(x=>/^notes-[a-z]{2}\.js$/.test(x))){
  let d=null;const c={FIELD_NOTES_LOAD(x){d=x},console};c.window=c;vm.createContext(c);
  try{vm.runInContext(fs.readFileSync(f,'utf8'),c)}catch(e){continue}
  if(!d)continue;const other=new Set();const rest=Object.assign({},d);delete rest.history;peopleElsewhere(rest,other,null);
  (((d.history||{}).blocks)||[]).forEach(b=>{if(!b.figure)return;(b.figure.people||[]).forEach(p=>{const sl=slug([p].join(' ')),file=`notes-${d.code}-${sl}.jpg`;
    if(isFigure(p))add.push([d.code,d.displayName||d.name,p,((b.figure.captions||{})[p])||b.figure.caption||p,file,'']); else if(!other.has(sl))drop.push(file);});
    // multi-person captions are slugged on the joined names; a caption-only figure uses its caption
    if(!(b.figure.people||[]).length)drop.push(`notes-${d.code}-${slug(b.figure.caption||'')}.jpg`);});
  ((d.thanks||{}).items||[]).forEach(it=>{if(!it.caption)return;const file=`notes-${d.code}-${slug((it.people&&it.people.length?it.people:[it.caption]).join(' '))}.jpg`;add.push([d.code,d.displayName||d.name,it.title||'',it.caption,file,it.legacyFile||'']);if(it.legacyFile)drop.push(it.legacyFile);});
}
console.log(JSON.stringify({add,drop}));
