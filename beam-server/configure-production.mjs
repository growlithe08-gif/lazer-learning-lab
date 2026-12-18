/** Configure Beam only after the user has deployed the website and Cloudflare Worker.
 * Usage: node beam-server/configure-production.mjs https://example.com https://beam.username.workers.dev
 */
import fs from 'node:fs';
import path from 'node:path';
const [siteArg,workerArg]=process.argv.slice(2);
function origin(raw,label){
 if(!raw)throw Error(`${label} is required`);
 const u=new URL(raw);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||u.pathname!=='/')throw Error(`${label} must be an HTTPS origin, without path or query`);
 if(/YOUR-SITE|example\.(com|org)|YOUR_SUBDOMAIN/i.test(u.hostname))throw Error(`${label} must be a real deployed hostname`);
 return u.origin;
}
try{
 const site=origin(siteArg,'Website origin');const worker=origin(workerArg,'Worker origin');
 const root=path.resolve(import.meta.dirname,'..');
 const wrangler=path.join(root,'beam-server','wrangler.toml');
 let cfg=fs.readFileSync(wrangler,'utf8');
 cfg=cfg.replace(/^ALLOWED_ORIGIN = .*$/m,`ALLOWED_ORIGIN = ${JSON.stringify(site)}`).replace(/^SITE_ORIGIN = .*$/m,`SITE_ORIGIN = ${JSON.stringify(site)}`);
 fs.writeFileSync(wrangler,cfg);
 fs.writeFileSync(path.join(root,'beam-config.js'),`/* Public Beam endpoint. Never put secrets here. */\nwindow.LAB_ASSISTANT_CONFIG = Object.assign({ endpoint: ${JSON.stringify(worker)} }, window.LAB_ASSISTANT_CONFIG || {});\n`);
 console.log('Beam configuration written. Publish website and deploy Worker, then test real AI response from the site.');
}catch(e){console.error('Configuration refused:',e.message);process.exitCode=1}
