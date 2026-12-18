/* Fact or Fiction integrity: >= 5,000 statements, 0 duplicates after normalising case/punctuation, every entry has statement + boolean isFact + explanation + wing.
   NOTE: the loader in fact-or-fiction-to-5000.js skips duplicates, so this check also compares the raw added list. Run: node qa/check-fof-unique.js */
const fs=require('fs'),path=require('path');global.window=global;const root=path.join(__dirname,'..');let src='';
fs.readFileSync(path.join(root,'fact-or-fiction.html'),'utf8').match(/<script src="(?:data|fact-or-fiction[^"]*)\.js">/g).forEach(m=>{src+=fs.readFileSync(path.join(root,m.match(/"(.*)"/)[1]),'utf8')+'\n;'});
const F=new Function('window',src+';return FACT_OR_FICTION')(global);const n=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const seen=new Map();let dup=0,bad=0;F.forEach(x=>{if(!x.statement||typeof x.isFact!=='boolean'||!x.explanation||!x.wing)bad++;const k=n(x.statement||'');if(seen.has(k))dup++;seen.set(k,1)});
const add=fs.readFileSync(path.join(root,'fact-or-fiction-to-5000.js'),'utf8').match(/const add=(\[.*\]);/);const raw=add?JSON.parse(add[1]):[];const rs=new Set();let rd=0;raw.forEach(x=>{const k=n(x.statement);if(rs.has(k))rd++;rs.add(k)});
console.log('total',F.length,'duplicates',dup,'raw-added duplicates',rd,'malformed',bad);
if(F.length<5000||dup||rd||bad){console.log('FAIL');process.exit(1)}console.log('OK');
