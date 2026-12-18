/* High 32: shared pure GeoJSON circuit normalisation. Works in browsers and Node.
 * Transforms WGS84 coordinate polylines to an aspect-correct, arc-length sampled
 * arcade view. NOT an FIA survey, authoritative start line, or racing telemetry.
 */
(function (global) {
'use strict';
const canvasAspect=360/290; // inner usable map rectangle: 410×340 canvas minus 2×25 padding
function haversine(a,b){
 const R=6371000,rad=Math.PI/180,phi1=a[1]*rad,phi2=b[1]*rad,dphi=(b[1]-a[1])*rad,dl=(b[0]-a[0])*rad;
 const s=Math.sin(dphi/2)**2+Math.cos(phi1)*Math.cos(phi2)*Math.sin(dl/2)**2;
 return 2*R*Math.asin(Math.min(1,Math.sqrt(s)));
}
function collection(input){
 if(!input||typeof input!=='object')return [];
 if(input.type==='FeatureCollection'&&Array.isArray(input.features))return input.features;
 if(input.type==='Feature')return [input];
 return [{type:'Feature',geometry:input}];
}
function segments(geometry){
 if(!geometry)return [];
 if(geometry.type==='LineString' && Array.isArray(geometry.coordinates))return [geometry.coordinates];
 if(geometry.type==='MultiLineString' && Array.isArray(geometry.coordinates))return geometry.coordinates;
 if(geometry.type==='Polygon' && Array.isArray(geometry.coordinates))return geometry.coordinates.slice(0,1);
 if(geometry.type==='GeometryCollection')return (geometry.geometries||[]).flatMap(segments);
 return [];
}
function clean(points){
 if(!Array.isArray(points)||points.length<8)return null;
 const valid=[];const wasClosed=points.length>2&&haversine(points[0],points[points.length-1])<.25; // the source line repeats its first vertex: a closed loop
 for(const p of points){
  if(!Array.isArray(p)||p.length<2||!Number.isFinite(p[0])||!Number.isFinite(p[1])||Math.abs(p[0])>180||Math.abs(p[1])>90)return null;
  const a=[Number(p[0]),Number(p[1])];if(!valid.length||haversine(valid[valid.length-1],a)>.12) valid.push(a);
 }
 if(valid.length>7000)return null;
 if(valid.length>2&&haversine(valid[0],valid[valid.length-1])<.25) valid.pop();
 if(valid.length<8)return null;valid.closed=wasClosed;return valid;
}
function project(track){
 let lon0=track.reduce((a,p)=>a+p[0],0)/track.length,lat0=track.reduce((a,p)=>a+p[1],0)/track.length;
 const rad=Math.PI/180,R=6371000,cos=Math.cos(lat0*rad);
 const xy=track.map(([lon,lat])=>[(lon-lon0)*rad*R*cos,-(lat-lat0)*rad*R]);
 let xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 if(maxX-minX<40||maxY-minY<40)return null;
 let centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
 // Uniform map scaling in metres, adjusted for the 360×290 display viewport.
 let scale=Math.max((maxX-minX)/(canvasAspect*.84),(maxY-minY)/.84);
 return xy.map(([x,y])=>[0.5+(x-centerX)/(scale*canvasAspect),0.5+(y-centerY)/scale]);
}
function sampleClosed(track,n=240){
 const seg=[],len=[0];let distance=0;
 for(let i=0;i<track.length;i++){
  let a=track[i],b=track[(i+1)%track.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push(d);distance+=d;len.push(distance);
 }
 if(distance<=0)return null;
 const out=[];let ix=0;
 for(let k=0;k<n;k++){
  let at=k*distance/n;while(ix<len.length-2&&len[ix+1]<at)ix++;
  let a=track[ix],b=track[(ix+1)%track.length],u=seg[ix]?(at-len[ix])/seg[ix]:0;
  out.push([Number((a[0]+(b[0]-a[0])*u).toFixed(6)),Number((a[1]+(b[1]-a[1])*u).toFixed(6))]);
 }
 return out;
}
function convertGeoJSON(input,expectedKm,venueRegion){
 let options=collection(input).flatMap(f=>segments(f.geometry).map(clean)).filter(Boolean);
 let candidates=[];
 for(const points of options){
  // Coarse venue-area check: blocks a valid-looking track from another city.
  // The anchor is intentionally approximate; this is never GPS/FIA certification.
  if(venueRegion && Array.isArray(venueRegion.approximateRegionalCentre)){
   const center=venueRegion.approximateRegionalCentre;
   const radiusKm=Number(venueRegion.maximumDistanceKm)||30;
   const mean=[points.reduce((a,p)=>a+p[0],0)/points.length,points.reduce((a,p)=>a+p[1],0)/points.length];
   if(haversine(mean,center)>radiusKm*1000)continue;
  }
  let close=points.closed?haversine(points[0],points[points.length-1])*0:haversine(points[0],points[points.length-1]);
  if(close>350)continue; // Never invent a long missing connecting segment.
  let measured=0;
  for(let i=0;i<points.length;i++)measured+=haversine(points[i],points[(i+1)%points.length]);
  let km=measured/1000;
  if(km<.75||km>30)continue;
  if(Number.isFinite(expectedKm)&&expectedKm>0&&(km<expectedKm*.66||km>expectedKm*1.38))continue;
  const outline=project(points);
  if(!outline)continue;
  const resampled=sampleClosed(outline);
  if(!resampled)continue;
  candidates.push({points:resampled,rawPointCount:points.length,sourceLengthKm:Number(km.toFixed(3)),closureGapMetres:Number(close.toFixed(2))});
 }
 candidates.sort((a,b)=>{
  if(expectedKm)return Math.abs(a.sourceLengthKm-expectedKm)-Math.abs(b.sourceLengthKm-expectedKm);
  return b.sourceLengthKm-a.sourceLengthKm;
 });
 if(!candidates.length)throw new Error('No plausible closed WGS84 circuit centreline found (check venue region, geometry, layout variant and source).');
 return candidates[0];
}
const api={convertGeoJSON,haversine,sourceName:'bacinger/f1-circuits · MIT license'};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
global.LLL_GEO_HIGH32_CORE=api;
})(typeof window!=='undefined'?window:globalThis);
