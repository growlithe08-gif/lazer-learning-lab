import { readFile } from 'node:fs/promises';
const raw=await readFile(new URL('./worker.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(raw).toString('base64'))).default;
const host='https://lab.example';
const env={ALLOWED_ORIGIN:host,SITE_ORIGIN:host};
const req=(method,origin=host,body='{}')=>new Request('https://beam.example/ask',{method,headers:{Origin:origin,'Content-Type':'application/json'},...(['POST','PUT'].includes(method)?{body}:{} )});
const cases=[
 ['wrong method',await worker.fetch(req('GET'),env),405],
 ['untrusted origin',await worker.fetch(req('POST','https://attacker.example','{"question":"test"}'),env),403],
 ['empty question',await worker.fetch(req('POST',host,'{"question":""}'),env),400],
 ['no provider credentials',await worker.fetch(req('POST',host,'{"question":"Hello"}'),env),503],
 ['invalid payload',await worker.fetch(req('POST',host,'bad JSON'),env),400],
];
for(const [name,response,want] of cases){if(response.status!==want)throw Error(name+': expected '+want+', got '+response.status);}
console.log(JSON.stringify({worker_checks:cases.length,passed:true,checks:cases.map(x=>x[0])}));
