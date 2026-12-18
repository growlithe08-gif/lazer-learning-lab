#!/usr/bin/env node
/* Regression test for Country Cards + World Map -> per-country Research Logs routing.
   Uses Node's built-in JS VM and DOM stubs, so it can run without a browser/network. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const root = path.dirname(__dirname);   // the site folder (this script lives in qa/)
const loadText = name => fs.readFileSync(path.join(root, name), 'utf8');
const errors = [];
const results = [];
const init = vm.createContext({});
vm.runInContext(loadText('data.js'), init, { filename:'data.js', timeout:5000 });
const list = vm.runInContext('COUNTRIES.map(c => ({case:Number(c.case),code:c.code,name:c.name,doc:c.doc}))', init);
const dossierFiles = fs.readdirSync(root).filter(x => /^notes-[a-z]{2}\.js$/.test(x));
const active = new Set(dossierFiles.map(x => x.slice(6,8)));
const page = loadText('research-log.html');
const eager = [...page.matchAll(/<script\s+src="notes-[a-z]{2}\.js"/g)].length;
if (eager) errors.push(`Page still eagerly loads ${eager} country dossiers.`);
if (page.match(/<script\s+src="fieldnotes\.js"/g)?.length !== 1) errors.push('Field Notes reader must load exactly once.');
if (list.length !== 195) errors.push(`Country list has ${list.length} countries, expected 195.`);
for (const c of list) {
  if (c.case <= 95 && !/^https:\/\/docs\.google\.com\//.test(c.doc)) errors.push(`Google Doc replaced at Case ${c.case}: ${c.name}`);
  if (c.case >= 96) {
    const expected = active.has(c.code) ? `research-log.html?c=${c.code}` : '';
    if (c.doc !== expected) errors.push(`Bad local link at Case ${c.case}: ${c.name}: ${c.doc}`);
  }
}
const sectionsExpected = ['history','land','flag','currency','passport','people','thanks','wildlife','food','drinks','places'];
for (const c of list.filter(c => c.case >= 96 && active.has(c.code))) {
  const elements = Object.create(null);
  const el = id => elements[id] ||= {innerHTML:'',textContent:'',scrollIntoView() {}};
  const sandbox = {
    URLSearchParams,
    location: {search:`?c=${c.code}`,hash:''},
    document: {
      title:'',
      getElementById:el,
      createElement: tag => ({ tag,src:'',onload:null,onerror:null }),
      body: {appendChild(script) {
        const dest = path.resolve(root, script.src);
        if (!dest.startsWith(root + path.sep) || !fs.existsSync(dest)) {
          script.onerror?.(); return;
        }
        vm.runInContext(fs.readFileSync(dest,'utf8'), context, {filename:dest,timeout:5000});
        script.onload?.();
      }}
    }
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  try {
    vm.runInContext(loadText('data.js'), context, {filename:'data.js',timeout:5000});
    vm.runInContext(loadText('fieldnotes.js'), context, {filename:'fieldnotes.js',timeout:5000});
    const before = el('fn-body').innerHTML;
    const beforeTitle = el('fn-title').innerHTML;
    const loaded = [...before.matchAll(/<section class="fn-sec" id="([^"]+)"/g)].map(m=>m[1]);
    const missed = sectionsExpected.filter(s=>!loaded.includes(s));
    const wrongTitle = !beforeTitle.startsWith(c.name+' ');
    // Regression: an unrelated country's data must never overwrite the loaded dossier.
    vm.runInContext(loadText('notes-mu.js'),context,{filename:'notes-mu.js',timeout:5000});
    const protectedAgainstOverwrite = (el('fn-body').innerHTML === before && el('fn-title').innerHTML === beforeTitle) || c.code === 'mu';
    const pass = !wrongTitle && !missed.length && protectedAgainstOverwrite;
    if (!pass) errors.push(`Case ${c.case}: ${c.name}: title=${wrongTitle}, missing=${missed.join(',')}, overwritten=${!protectedAgainstOverwrite}`);
    results.push({case:c.case,code:c.code,name:c.name,sections:loaded.length,pass});
  } catch (e) { errors.push(`Case ${c.case}: ${c.name}: ${e.message}`); results.push({case:c.case,code:c.code,name:c.name,pass:false,error:e.message}); }
}
const summary = {
  test:'Country Research Logs navigation regression',
  countries:list.length,google_docs_retained:list.filter(c=>c.case<=95&&/^https:\/\/docs\.google\.com\//.test(c.doc)).length,
  local_dossier_files:active.size,
  local_dossiers_tested:results.length,
  local_dossiers_passed:results.filter(r=>r.pass).length,
  cases_96_onwards_without_local_dossier:list.filter(c=>c.case>=96&&!active.has(c.code)).length,
  eager_dossier_script_tags:eager,
  errors,
  results
};
fs.writeFileSync(path.join(require('os').tmpdir(),'country-navigation-regression.json'),JSON.stringify(summary,null,2));   // report stays out of the site folder
console.log(JSON.stringify({...summary,results:undefined},null,2));
process.exitCode = errors.length ? 1 : 0;
