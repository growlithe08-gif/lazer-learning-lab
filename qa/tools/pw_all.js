const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const files = fs.readdirSync(require('path').join(__dirname,'..','..')).filter(f => f.endsWith('.html')).sort().filter((f, i) => i % (+process.argv[4] || 1) === (+process.argv[3] || 0));   // SHARD: out.txt <n> <of>
  const b = await chromium.launch(); const out = []; let i = 0;
  async function worker() {
    while (i < files.length) { const f = files[i++];
      for (const vw of [1280, 375]) {
        const ctx = await b.newContext({ viewport: { width: vw, height: 900 } }); const pg = await ctx.newPage(); const errs = [];
        pg.on('pageerror', e => errs.push(e.message.slice(0, 120)));
        try { await pg.goto('http://127.0.0.1:8798/' + f, { waitUntil: 'load', timeout: 30000 }); await pg.waitForTimeout(1800);
          const ov = await pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
          if (errs.length || ov > 1) out.push([f, vw, 'overflow ' + ov, errs.join(' | ')].join('\t'));
        } catch (e) { out.push([f, vw, 'LOAD ' + e.message.slice(0, 80)].join('\t')); }
        await ctx.close();
      } }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  fs.writeFileSync(process.argv[2], out.join('\n') + '\n'); console.log('pages', files.length, 'problems', out.length); await b.close();
})();
