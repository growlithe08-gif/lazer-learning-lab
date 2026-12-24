const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const bad = []; let n = 0;
 let pages = []; for (let i = 1; i <= 21; i++) pages.push('wing-experiences.html?wing=' + i);
 pages.push('index.html', 'site-directory.html', 'wings.html', 'city-walk.html', 'city-isometric.html', 'gallery.html', 'conquerors.html', 'astral.html', 'economic-ideas.html', 'chronicle-corridor.html', 'dictionary.html', 'awards.html', 'airports-atlas.html', 'wto.html', 'f1.html', 'musicals.html');
 pages = pages.filter((_, i) => i % 2 === 0);
 for (const vw of [1280]) {
  const ctx = await b.newContext({ viewport: { width: vw, height: 820 } }); const pg = await ctx.newPage();
  let errs = []; pg.on('pageerror', e => errs.push(e.message.slice(0, 140))); pg.on('console', m => { if (m.type() === 'error' && !/favicon|net::|Failed to load resource|CORS policy|wikipedia/.test(m.text())) errs.push(m.text().slice(0, 140)); });
  for (const p of pages) { errs = []; n++;
   try { await pg.goto('http://127.0.0.1:8798/' + p, { waitUntil: 'load', timeout: 30000 }); } catch (e) { bad.push(vw + ' ' + p + ' LOAD ' + e.message.slice(0, 80)); continue; }
   await pg.waitForTimeout(1900);
   const r = await pg.evaluate(() => { const q = /wing=(\d+)/.exec(location.search); const idx = (document.getElementById('wing-index') || {}).textContent || '';
     const h = document.querySelector('.lll-hook'); const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 2).map(e => e.tagName + '.' + (e.className || '').toString().slice(0, 30));
     return { ov: document.documentElement.scrollWidth > innerWidth + 1, wide, idxok: !q || idx.startsWith('WING ' + String(q[1]).padStart(2, '0')), hookRooms: h ? h.querySelectorAll('li').length : -1, stuck: document.documentElement.classList.contains('lll-entering') || !!document.querySelector('.lll-wing-scene') }; });
   if (r.ov || !r.idxok || r.stuck || errs.length || (/wing-exp/.test(p) && r.hookRooms < 1)) bad.push(vw + ' ' + p + ' ' + JSON.stringify(r) + ' ' + errs.join(' | '));
  }
  await ctx.close(); }
 console.log('checked', n, 'bad', bad.length); console.log(bad.join('\n')); await b.close(); })();
