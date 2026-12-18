import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('./worker.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
const oldFetch=globalThis.fetch;
let called=0;
globalThis.fetch=async url=>{if(!String(url).endsWith('/beam-knowledge.json'))throw Error('unexpected fetch');return Response.json({entries:[{title:'Library',url:'library.html',text:'The Great Library contains books and reading rooms.'}]});};
try{
 const env={ALLOWED_ORIGIN:'https://lab.example',SITE_ORIGIN:'https://lab.example',AI:{run:async(model,args)=>{called++;if(!args.messages.some(x=>x.content.includes('Library')))throw Error('retrieval missing');return {response:'Explore the Great Library.'};}}};
 const response=await worker.fetch(new Request('https://beam.example/ask',{method:'POST',headers:{Origin:'https://lab.example','Content-Type':'application/json'},body:JSON.stringify({question:'Where is the Library?'})}),env);
 const body=await response.json();if(response.status!==200||called!==1||!body.answer.includes('Great Library')||!body.links.some(x=>x.url==='library.html'))throw Error(JSON.stringify({status:response.status,called,body}));
 console.log(JSON.stringify({workers_ai_binding_mock:'PASS',model_calls:called,knowledge_links:body.links.length}));
}finally{globalThis.fetch=oldFetch;}
