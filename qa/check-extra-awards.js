/* T8dk: every xa-* trophy must be earnable by real clicks, and none may appear on page load. Needs http.server on 8798. */
const { chromium } = require('playwright');
const U = 'http://localhost:8798/';
const want = ['xa-era-first','xa-era-5','xa-era-all','xa-plaque-first','xa-plaque-10','xa-plaque-all','xa-emp-first','xa-emp-5','xa-emp-all','xa-emp-compare','xa-az-first','xa-az-25','xa-az-100','xa-az-500','xa-az-letter','xa-az-alphabet','xa-az-search','xa-az-group','xa-reg-first','xa-reg-all','xa-reg-deep','xa-reg-search','xa-reg-filter'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const got = async () => p.evaluate(() => { try { return Object.keys(JSON.parse(localStorage.getItem('lll_explorer_v1') || '{}').trophies || {}); } catch (e) { return []; } });
  const have = new Set(); const add = async () => (await got()).forEach(x => have.add(x));
  /* Time Machine */
  await p.goto(U + 'time-machine.html'); await p.waitForSelector('.te-scene'); await p.waitForTimeout(800);
  let t = (await got()).filter(x => x.startsWith('xa-')); if (t.length) { console.log('FAIL awarded on load', t); process.exit(1); }
  const n = await p.$$eval('[role=tab][id^=te-tab-]', x => x.length);
  for (let i = 0; i < n; i++) { await p.click('[id^=te-tab-][data-i="' + i + '"]'); const k = await p.$$eval('.te-hot', x => x.length); for (let j = 0; j < k; j++) await p.click('.te-hot[data-k="' + j + '"]'); }
  await add();
  /* Empires */
  await p.click('[role=tab][aria-controls="empires-explorer"]'); await p.waitForSelector('#em-chips', {state:'visible'});
  const ids = await p.$$eval('#em-chips [data-id]', x => x.map(e => e.dataset.id));
  for (const id of ids) { await p.click('#em-chips [data-id="' + id + '"]'); }
  await p.click('#em-m2'); await p.selectOption('#em-a', ids[0]); await p.selectOption('#em-b', ids[1]); await p.waitForTimeout(200); await add();
  /* A-Z */
  await p.goto(U + 'animals-az.html'); await p.waitForSelector('.az-tab'); await p.waitForTimeout(500);
  const L = await p.$$eval('.az-tab[data-l]', x => x.map(e => e.dataset.l).filter(l => l !== 'all'));
  for (const l of L) await p.evaluate(x => document.querySelector('.az-tab[data-l="' + x + '"]').click(), l);
  await p.evaluate(() => document.querySelector('.az-tab[data-l="all"]').click()); await p.fill('#az-q', 'lion'); await p.dispatchEvent('#az-q', 'change'); const cats = await p.$$eval('#az-cat option', o => o.map(x => x.value).filter(Boolean)); if (cats.length) await p.selectOption('#az-cat', cats[0]);
  await add();
  const slugs = await p.evaluate(() => { const o = []; (window.AZ_INDEX || window.AZI || []).slice && 0; return o; });
  /* get 520 distinct slugs from the index file */
  const idx = require('fs').readFileSync('az-index.js', 'utf8'); const sl = [...idx.matchAll(/\["([a-z0-9-]+)",/g)].map(m => m[1]).slice(0, 520);
  for (let i = 0; i < sl.length; i++) { await p.goto(U + 'animal.html?a=' + sl[i], { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(i < 3 ? 600 : 260); if (i === 0 || i === 24 || i === 99) await add(); }
  await add();
  /* Registry */
  await p.goto(U + 'hangar-registry.html'); await p.waitForSelector('.az-tab[data-k]'); await p.waitForTimeout(500);
  const ks = await p.$$eval('.az-tab[data-k]', x => x.map(e => e.dataset.k));
  for (const k of ks) await p.evaluate(x => document.querySelector('.az-tab[data-k="' + x + '"]').click(), k);
  await p.evaluate(() => document.querySelector('.az-tab[data-k]').click());
  await p.evaluate(() => { const a = document.querySelector('a[href^="hangar.html#"]'); if (a) { a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); } });
  const w3 = await p.$eval('tbody th', e => e.textContent.trim().slice(0, 3)); await p.fill('#rg-q', w3); await p.dispatchEvent('#rg-q', 'change'); const fo = await p.$$eval('#rg-f option', o => o.map(x => x.value).filter(Boolean)); if (fo.length) await p.selectOption('#rg-f', fo[0]);
  await add();
  const miss = want.filter(x => !have.has(x)); const extra = [...have].filter(x => x.startsWith('xa-') && !want.includes(x));
  console.log('earned', want.length - miss.length, 'of', want.length, miss.length ? 'MISSING ' + miss.join(',') : '', extra.length ? 'UNLISTED ' + extra.join(',') : '', 'js errors', errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); process.exit(miss.length || errs.length || extra.length ? 1 : 0);
})();
