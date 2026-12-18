/* High 32: progressive enhancement. Load a GPS-derived UNOFFICIAL circuit outline
 * only when its downloaded GeoJSON validates; use the High 31 shape otherwise.
 * All source requests are passive (no uploads or cookies), and user progress
 * never depends on the external service being available.
 */
(function(){'use strict';
const index=window.LLL_GEO_HIGH32_SOURCE_FILES||{},lib=window.LLL_GEO_HIGH32_CORE,arcadeData=window.LLL_ARCADE_2026_DATA||[];
const built=window.LLL_CIRCUIT_GEO_HIGH32||{routes:{},importedCount:0};
if(!lib)return;
const imported=Object.assign({},built.routes||{});
const API={routes:imported,source:'bacinger/f1-circuits (MIT)',getCount:()=>Object.keys(imported).length,
 subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},load};
const listeners=new Set();window.LLL_GEO32=API;
function notify(){for(const fn of listeners)try{fn(API)}catch(e){console.error(e)}}
async function load(){
 if(API.loadPromise)return API.loadPromise;
 const keys=Object.keys(index).filter(id=>!imported[id]);
 if(!keys.length){notify();return API}
 if(location.protocol==='file:'){notify();return API}
 const queue=keys.slice(),successes=[],errors=[];
 async function worker(){while(queue.length){const id=queue.shift(),file=index[id];let data=null;
  for(const url of [`https://cdn.jsdelivr.net/gh/bacinger/f1-circuits@master/circuits/${file}`,`https://raw.githubusercontent.com/bacinger/f1-circuits/master/circuits/${file}`]){
   try{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),4500);
    let response;try{response=await fetch(url,{mode:'cors',credentials:'omit',signal:controller.signal})}finally{clearTimeout(timeout)}
    if(!response.ok)throw Error('HTTP '+response.status);
    let blob=await response.text();if(blob.length>500000)throw Error('Unexpectedly large GeoJSON');
    data=JSON.parse(blob);break;
   }catch(e){errors.push({id,detail:String(e).slice(0,120)})}
  }
  if(data){try{
    const meta=arcadeData.find(t=>t.id===id)||{},geo=lib.convertGeoJSON(data,meta.lengthKm,window.LLL_GEO_HIGH34_REGIONS?.[id]);
    imported[id]={...geo,url:`https://github.com/bacinger/f1-circuits/blob/master/circuits/${file}`};successes.push(id);notify();
   }catch(e){errors.push({id,detail:'Rejected geographic data: '+String(e.message||e)})}}
 }}
 API.loadPromise=Promise.all(Array.from({length:Math.min(5,queue.length)},worker)).then(()=>{API.lastResult={downloaded:successes.length,remaining:23-Object.keys(imported).length,errors:errors.length};notify();return API});
 return API.loadPromise;
}
notify();setTimeout(()=>{load().catch(()=>{})},200);
})();
