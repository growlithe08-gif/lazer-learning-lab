#!/usr/bin/env python3
"""QA: dropping a .jpg into the site root (over http and file://) removes its Awaiting frame, removes it from the Photo Checker list,
moves the live counters, and when every slot is filled the Photo Checker hides itself, with no rebuild."""
import subprocess, sys, time, os, shutil, json, re
from playwright.sync_api import sync_playwright
PORT=8794; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fails=[]; created=[]
def fail(m): fails.append(m); print('  FAIL',m)
def ok(m): print('  PASS',m)
import tempfile
SRC=os.path.join(tempfile.gettempdir(),'lll-qa-sample.jpg')
if not os.path.exists(SRC):
    from PIL import Image
    Image.new('RGB',(64,48),(90,120,160)).save(SRC,'JPEG')
def drop(name): shutil.copy(SRC,os.path.join(root,name)); created.append(name)
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b=p.chromium.launch()
        for mode in ('http','file'):
            base=f'http://localhost:{PORT}/' if mode=='http' else 'file://'+root+'/'
            ctx=b.new_context(viewport={'width':1280,'height':800}); pg=ctx.new_page(); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)))
            if mode=='http': pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
            # (a) exhibit page: Awaiting frame replaced and removed
            pg.goto(base+'gallery.html'); pg.wait_for_timeout(1500)
            pg.evaluate("LLL_HALL.goto(%d)"%(1 if mode=="http" else 3)); pg.wait_for_timeout(900)
            cap=pg.evaluate("((document.querySelector('#hl-card .hl-photo-slot')||{}).dataset||{}).slot||''")
            m=re.search(r'(\S+?\.jpg)',cap)
            if not m: fail(mode+': no Awaiting frame with a save-as name on the exhibit card'); ctx.close(); continue
            name=pg.evaluate("n=>lllFlatten(n)",m.group(1).strip())
            has_before=pg.evaluate("!!document.querySelector('#hl-card .hl-photo-slot')")
            before=pg.evaluate("LLL_PHOTO_LIVE.stats()")
            drop(name); pg.evaluate("lllPollAwaiting()")
            for _ in range(30):
                pg.wait_for_timeout(200)
                if not pg.evaluate("!!document.querySelector('#hl-card .hl-photo-slot')"): break
            gone=not pg.evaluate("!!document.querySelector('#hl-card .hl-photo-slot')")
            real=pg.evaluate("(()=>{var i=document.querySelector('#hl-card img.hl-photo');return i?i.getAttribute('src'):''})()")
            (ok if has_before and gone and name in real else fail)(f'{mode}: Awaiting frame removed from the DOM and the real .jpg shown ({name})')
            after=pg.evaluate("LLL_PHOTO_LIVE.stats()")
            (ok if after['found']==before['found']+1 and after['missing']==before['missing']-1 else fail)(f'{mode}: live counters moved {before} -> {after}')
            # (b) Photo Checker list + counters
            pg.goto(base+'photo-checker.html'); pg.wait_for_timeout(2500)
            gone_row=pg.evaluate("n=>![...document.querySelectorAll('#photo-rows tr')].some(tr=>tr.innerText.includes(n))",name)
            found_ct=pg.evaluate("parseInt(document.getElementById('found-count').textContent.replace(/,/g,''))")
            (ok if found_ct==after['found'] else fail)(f'{mode}: Photo Checker header found-count {found_ct} matches live {after["found"]}')
            # second file dropped while the checker is open: removed live
            rows=pg.evaluate("[...document.querySelectorAll('#photo-rows tr code')].map(c=>c.textContent).filter(t=>/\\.jpg$/.test(t))")
            nxt=next((r for r in rows if r!=name),None)
            if nxt:
                drop(nxt); pg.evaluate("window.dispatchEvent(new Event('focus'))"); 
                for _ in range(40):
                    pg.wait_for_timeout(250)
                    if not pg.evaluate("n=>[...document.querySelectorAll('#photo-rows tr code')].some(c=>c.textContent===n)",nxt): break
                still=pg.evaluate("n=>[...document.querySelectorAll('#photo-rows tr code')].some(c=>c.textContent===n)",nxt)
                (ok if not still else fail)(f'{mode}: {nxt} removed from the Photo Checker list the moment it was saved (no Found row)')
                fc2=pg.evaluate("parseInt(document.getElementById('found-count').textContent.replace(/,/g,''))")
                (ok if fc2==found_ct+1 else fail)(f'{mode}: header counter rose {found_ct} -> {fc2}')
            (ok if not pg.evaluate("[...document.querySelectorAll('td .status.found')].length") else fail)(f'{mode}: no "Found" rows are ever listed')
            # exam question reads the live count
            if mode=='http':
                pg.goto(base+'exam.html'); pg.wait_for_timeout(800)
                live=pg.evaluate("LLL_PHOTO_LIVE.stats().found"); print('  exam live found =',live)
                # (d) simulate missing === 0
                pg.goto(base+'photo-checker.html'); pg.wait_for_timeout(1200)
                allkeys=pg.evaluate("window.LLL_PHOTO_MANIFEST?window.LLL_PHOTO_MANIFEST.rows.map(r=>r.filename.toLowerCase()):[]")
                pg.evaluate("k=>{localStorage.setItem('lll_photo_canon_v1',JSON.stringify(k));localStorage.removeItem('lll_photo_live_v1')}",allkeys)
                pg.goto(base+'index.html'); pg.wait_for_timeout(1000)
                vis=pg.evaluate("[...document.querySelectorAll('a[href*=\"photo-checker\"],[data-photo-checker]')].filter(e=>e.offsetParent!==null).length")
                st=pg.evaluate("LLL_PHOTO_LIVE.stats()")
                (ok if st['missing']==0 and vis==0 else fail)(f'simulated missingCount===0 hides the Photo Checker links/card ({st}, visible={vis})')
                pg.goto(base+'photo-checker.html'); pg.wait_for_timeout(800)
                (ok if 'retired' in pg.evaluate("(document.querySelector('h1')||{}).textContent||''") else fail)('simulated missingCount===0 retires the Photo Checker page')
                pg.evaluate("localStorage.removeItem('lll_photo_canon_v1')")
            if errs: fail(f'{mode}: page errors {errs[:2]}')
            ctx.close()
            for n in created:
                try: os.remove(os.path.join(root,n))
                except OSError: pass
            created.clear()
        b.close()
finally:
    srv.terminate()
    for n in created:
        try: os.remove(os.path.join(root,n))
        except OSError: pass
print('LIVE PHOTO CHECKS FAILED' if fails else 'ALL LIVE PHOTO CHECKS PASSED'); sys.exit(1 if fails else 0)
