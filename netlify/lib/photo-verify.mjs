import fs from 'node:fs';import path from 'node:path';import decode from './jpeg-decoder.cjs';
const directories=new Map(),decoded=new Map();
export function invalidatePhotoDirectories(){directories.clear();}
/* Exact spelling is checked even on case-insensitive development filesystems. */
export function exactFile(root,relative){
 if(typeof relative!=='string'||relative.startsWith('/')||relative.includes('\\')||relative.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Invalid photo path');
 let current=root;for(const part of relative.split('/')){
  let dir=directories.get(current);if(!dir){if(!fs.existsSync(current)||!fs.statSync(current).isDirectory())return null;dir={names:new Set(fs.readdirSync(current))};directories.set(current,dir)}
  if(!dir.names.has(part))return null;current=path.join(current,part)}
 return current;
}
export function inspectJpeg(root,relative){
 const filename=exactFile(root,relative);if(!filename)return {state:'missing'};
 const stat=fs.statSync(filename);if(!stat.isFile())return {state:'invalid',reason:'Not a file'};
 const previous=decoded.get(filename);if(previous&&previous.modified===stat.mtimeMs&&previous.bytes===stat.size)return previous.result;
 try{const bytes=fs.readFileSync(filename);if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return {state:'invalid',reason:'Not a JPEG'};
  const image=decode(bytes,{useTArray:true,formatAsRGBA:false,tolerantDecoding:false,maxResolutionInMP:100,maxMemoryUsageInMB:256});
  const result=image.width>0&&image.height>0?{state:'found',width:image.width,height:image.height}:{state:'invalid',reason:'No decoded pixels'};decoded.set(filename,{modified:stat.mtimeMs,bytes:stat.size,result});return result;
 }catch(error){return {state:'invalid',reason:'JPEG decoding failed: '+error.message};}
}
