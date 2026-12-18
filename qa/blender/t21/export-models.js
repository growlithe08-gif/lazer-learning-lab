/* T21: export every creature, fossil cast and hangar machine from the site's own model builder (lll-creature3d.js)
   as world-space meshes, for the Blender renderer (creatures.py). Run against a local server:
   node qa/blender/t21/export-models.js http://127.0.0.1:8798 OUTDIR */
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const [BASE, OUT] = [process.argv[2] || 'http://127.0.0.1:8798', process.argv[3] || '/tmp/t21models'];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  async function run(page, group, listFn) {
    await p.goto(BASE + '/' + page, { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.evaluate(() => new Promise(r => { (window.LLL_C3D_LOAD || (f => f(window.LLL_C3D)))(C => C.load ? C.load(r) : r()); setTimeout(r, 8000); }));
    const items = await p.evaluate(listFn); fs.mkdirSync(path.join(OUT, group), { recursive: true }); let n = 0;
    for (let i = 0; i < items.length; i += 20) {
      const res = await p.evaluate(batch => batch.map(it => { try { const spec = it.spec; if (spec.r && spec.fos) { spec.r.fossil = spec.fos; } return { key: it.key, name: it.name, idle: LLL_C3D._dump(spec, null), walk: it.walk ? LLL_C3D._dump(spec, .7) : null }; } catch (e) { return { key: it.key, err: String(e) }; } }), items.slice(i, i + 20));
      for (const r of res) { if (r.err || !r.idle) { console.log('fail', group, r.key, r.err); continue; } fs.writeFileSync(path.join(OUT, group, r.key.replace(/[^a-z0-9-]/gi, '_') + '.json'), JSON.stringify(r)); n++; }
    }
    console.log(group, n, 'of', items.length);
  }
  await run('animals.html', 'zoo', () => (Array.isArray(window.LLL_ZOO500) ? window.LLL_ZOO500 : (window.LLL_ZOO500.rows || window.LLL_ZOO500.species || [])).map(r => ({ key: r[0] + '|' + (r[4] || ''), name: r[1], walk: 1, spec: { r: r.slice(), pal: LLL_ZOO_ENGINE.palFor(r) } })));
  await run('fossils.html', 'fossil', () => FOSSILS.map(f => ({ key: String(f.id || f.name), name: f.name, spec: { r: [f.id || f.name, f.name, '', 0, 'dino'], fos: LLL_FOSSIL_SPRITE.kind(f), pal: { base: '#e3d2ae', dark: '#7c6648', light: '#f2e6cc' } } })));
  await run('hangar.html', 'machine', () => LLL_HANGAR.map(m => ({ key: m.id, name: m.n, spec: { machine: { sp: m.sp, cls: m.cls, id: m.id } } })));
  await b.close();
})();
