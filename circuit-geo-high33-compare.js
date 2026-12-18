/* High 33 circuit source comparison. No sample coordinates: uses only the live
   simulator schematic and validated geographic data that actually loaded. */
(function () {
'use strict';
const el=document.getElementById('geo33-compare');
const arcade=window.LLL_CIRCUIT_ARCADE, geo=window.LLL_GEO32;
if(!el||!arcade)return;
const NS='http://www.w3.org/2000/svg';
const select=document.getElementById('track-select');
const lab=document.getElementById('geo33-label');
const sourceMeta=document.getElementById('geo33-meta');
const notes=document.getElementById('geo33-notes');
const show=document.getElementById('geo33-show-overlay');
const fallback=document.getElementById('geo33-schematic');
const imported=document.getElementById('geo33-geographic');
const overlay=document.getElementById('geo33-overlay');
const lengths=document.getElementById('geo33-count');
function circuitPoints(id){
 const roster=(typeof LLL_ARCADE_2026 !== 'undefined' ? LLL_ARCADE_2026 : (window.LLL_ARCADE_2026_DATA||[]));
 const t=roster.find(t=>t.id===id);
 const basic=window.LLL_CIRCUIT_OUTLINES_HIGH31?.[id];
 return {track:t, schematic:basic, imported:geo?.routes?.[id]||null};
}
function shapePath(points){
 if(!Array.isArray(points)||points.length<8)return '';
 return points.map((p,i)=>`${i?'L':'M'}${(p[0]*100).toFixed(2)},${(p[1]*100).toFixed(2)}`).join(' ')+' Z';
}
function makeSvg(points, color, extra){
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('role','img');
 svg.setAttribute('aria-label',extra);
 const path=document.createElementNS(NS,'path');
 path.setAttribute('d',shapePath(points));path.setAttribute('fill','none');
 path.setAttribute('stroke',color);path.setAttribute('stroke-width','1.6');
 path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
 path.setAttribute('vector-effect','non-scaling-stroke');svg.appendChild(path);
 return svg;
}
function setView(host, svg){host.replaceChildren(svg)}
function labelGeo(v){
 if(!v) return 'Source not loaded';
 if(v.sourceKm)return 'Geographic trace · '+Number(v.sourceKm).toFixed(3)+' km';
 return 'Geographic trace · imported';
}
function render(){
 const id=select.value, data=circuitPoints(id);
 if(!data.schematic)return;
 const source=data.imported;
 const shown=Boolean(source && Array.isArray(source.points) && source.points.length>=40);
 const name=data.track?.name||id;
 lab.textContent=name+' · '+(shown?'source outline available':'schematic only');
 setView(fallback,makeSvg(data.schematic,'#f7d39f',name+' · reference-guided schematic, not an official survey'));
 setView(imported,shown?makeSvg(source.points,'#7fe9ce',name+' · imported unofficial GeoJSON outline'):makeSvg(data.schematic,'#60798a',name+' · schematic shown instead of missing source'));
 imported.classList.toggle('geo33-missing',!shown);
 show.disabled=!shown;
 if(!shown)show.checked=false;
 lengths.textContent=shown?'Compare two independently shaped routes':'Geographic source not loaded · offline schematic available';
 sourceMeta.textContent=shown?labelGeo(source)+(source.sourcePoints?' · '+source.sourcePoints+' source coordinates':''):'The real coordinate file is not bundled; this panel does not claim to show a real GIS trace.';
 notes.textContent=shown?'Unofficial outlines may differ by year. The starting point, travel direction and real corner markers remain unverified.':'A curator can add the licensed original repository ZIP using HIGH-33-INGEST-REPOSITORY-ZIP.py and rebuild; source inspection will then become available.';
 const composite=document.createElementNS(NS,'svg');
 composite.setAttribute('viewBox','0 0 100 100');composite.setAttribute('role','img');composite.setAttribute('aria-label',name+' schematic overlaid with unofficial geographic trace');
 if(shown){
   for(const [pts,color,dash] of [[data.schematic,'#f7d39f',''],[source.points,'#7fe9ce','3 1.5']]){
      const p=makeSvg(pts,color,'').firstChild;p.setAttribute('stroke-width','1.5');if(dash)p.setAttribute('stroke-dasharray',dash);composite.appendChild(p);
   }
 }
 setView(overlay,composite);
 el.classList.toggle('geo33-overlay-active',show.checked && shown);
}
show.addEventListener('change',render);
select.addEventListener('change',render);
if(geo?.subscribe)geo.subscribe(render);
render();
window.LLL_CIRCUIT_GEO33_COMPARE={render,getState:()=>({track:select.value,hasSource:!!geo?.routes?.[select.value],overlay:show.checked&&!show.disabled})};
})();
