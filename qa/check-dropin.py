#!/usr/bin/env python3
"""Drop-in photo test. Serves a scratch copy of the site, saves a brand-new .jpg at an exact slot path WITHOUT rebuilding
lll-image-index.js, and checks the exhibit page shows it and the Photo Checker flips the slot to Found.
Also checks that an empty slot falls back to "Awaiting verified photo"."""
import os,shutil,subprocess,sys,threading,http.server,socketserver,functools,tempfile,json
from playwright.sync_api import sync_playwright
from PIL import Image
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tmp=tempfile.mkdtemp(prefix='lll-dropin-')
site=os.path.join(tmp,'site')
shutil.copytree(root,site,ignore=shutil.ignore_patterns('qa','*.zip','node_modules'))
fails=[]
def ok(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=site)
class Q(H.func):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=site))
BASE='http://127.0.0.1:%d'%srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
# slots: (page, path to drop, selector fragment that identifies the slot)
man=json.load(open(os.path.join(site,'photo-checker-manifest.json')))
rows={r['path']:r for r in man['rows']}
tests=[('animals.html','animal-anglerfish.jpg'),('fossils.html','fossil-albertosaurus.jpg'),
 ('research-log.html?c=af','notes-af-ahmad-shah-durrani.jpg'),('research-log.html?c=af','country-af-currency.jpg'),
 ('musicals.html','musical-wicked-poster.jpg'),('michelin.html','michelin-chef-alleno.jpg'),
 ('makers.html','maker-a-j-p-taylor.jpg'),('gallery.html','gallery-mona-lisa.jpg'),('library.html','library-pride-and-prejudice.jpg')]
import sys
if len(sys.argv)>1: tests=[t for t in tests if any(a in t[1] for a in sys.argv[1:])]
idx=open(os.path.join(site,'lll-image-index.js')).read()
with sync_playwright() as p:
    b=p.chromium.launch(); 
    ACT={'gallery-mona-lisa.jpg':"(()=>{const e=[...document.querySelectorAll('button,a,[role=button]')].find(x=>/Mona Lisa/i.test(x.innerText||x.getAttribute('aria-label')||''));e&&e.click()})()",'michelin-chef-alleno.jpg':"(()=>{let e=document.querySelector('[data-chef=\"alleno\"]');if(!e){const t=[...document.querySelectorAll('button,a')].find(x=>/chef/i.test(x.innerText)&&x.tagName==='BUTTON');t&&t.click()}e=document.querySelector('[data-chef=\"alleno\"]');e&&e.click()})()",
     'library-pride-and-prejudice.jpg':"window.LLL_HALL.goto(0)"}
    nested=[]
    def probe(page_url,path):
        pg=b.new_page(); pg.on('request',lambda r: nested.append(r.url) if '/images/' in r.url and r.url.lower().split('?')[0].endswith(('.jpg','.jpeg')) else None); pg.goto(page_url); pg.wait_for_timeout(1200)
        if path in ACT:
            pg.evaluate(ACT[path]); pg.wait_for_timeout(1500)
        pg.evaluate("""(path)=>{document.querySelectorAll('img').forEach(i=>{i.loading='eager';const s=i.getAttribute('src')||'';if(s===path){i.scrollIntoView()}})}""",path); pg.wait_for_timeout(1200)
        res=pg.evaluate("""(path)=>{const out=[];document.querySelectorAll('img').forEach(i=>{const s=i.getAttribute('src')||'';if(s===path||i.dataset.curatorFile===path||i.dataset.lllMissing===path)out.push({src:s,ok:i.complete&&i.naturalWidth>0,aw:i.classList.contains('lll-awaiting')||/awaiting/.test(s)||(i.alt||'').startsWith('Awaiting'),hidden:i.hidden,cls:i.className,par:(i.parentElement.className||'')+'|'+i.parentElement.tagName})});return out}""",path)
        pg.close(); return res
    for page,path in tests:
        ok(path in rows,'%s is a tracked slot'%path)
        before=probe(''+BASE+'/'+page,path)
        ok(path not in idx,'%s is NOT in lll-image-index.js (no build run)'%path)
        print('  before drop:',before[:2])
        Image.new('RGB',(640,420),(30,80,150)).save(os.path.join(site,path) if os.makedirs(os.path.dirname(os.path.join(site,path)) or site,exist_ok=True) is None else '','JPEG')
        after=probe(''+BASE+'/'+page,path)
        print('  after drop:',after[:2])
        ok(any(a['ok'] for a in after),'%s renders on %s straight after being saved'%(path,page))
        # the Photo Checker detects it on its own: open it BEFORE the file exists, then save the file while it is open
        os.remove(os.path.join(site,path))
        pg=b.new_page(); pg.goto(BASE+'/photo-checker.html'); pg.wait_for_timeout(1500)
        pg.fill('#photo-search',path); pg.wait_for_timeout(700)
        was=pg.evaluate("[document.getElementById('missing-count').innerText, [...document.querySelectorAll('#photo-rows tr')].length, document.getElementById('photo-rows').innerText.includes('Missing')]")
        Image.new('RGB',(640,420),(30,80,150)).save(os.path.join(site,path),'JPEG')
        pg.evaluate("window.dispatchEvent(new Event('focus'))"); pg.wait_for_timeout(2500)   # what happens when you tab back to the checker
        now=pg.evaluate("[document.getElementById('missing-count').innerText, [...document.querySelectorAll('#photo-rows tr')].some(r=>r.innerText.split('\\n').some(l=>l.trim()===%s))]"%json.dumps(path))
        ok(was[2] and not now[1] and int(now[0].replace(',',''))<int(was[0].replace(',','')),'Photo Checker: %s left the missing list live (missing %s -> %s)'%(path,was[0],now[0]))
        pg.close()
        # the same photo saved WITHOUT its wing prefix (anglerfish.jpg): the loader falls back to it, and the Photo Checker counts it too
        sys.path.insert(0,os.path.join(root,'qa')); from flatten import unprefixed
        alt=unprefixed(path)
        if alt:
            for f_ in (path,alt):
                if os.path.exists(os.path.join(site,f_)): os.remove(os.path.join(site,f_))
            Image.new('RGB',(640,420),(150,80,30)).save(os.path.join(site,alt),'JPEG')
            pg=b.new_page(); pg.goto(BASE+'/'+page); pg.wait_for_timeout(1200)
            if path in ACT: pg.evaluate(ACT[path]); pg.wait_for_timeout(1500)
            pg.evaluate("document.querySelectorAll('img').forEach(i=>{i.loading='eager'})"); pg.wait_for_timeout(2500)
            got=pg.evaluate("(a)=>[...document.querySelectorAll('img')].filter(i=>(i.getAttribute('src')||'')===a).map(i=>i.complete&&i.naturalWidth>0)",alt)
            ok(any(got),'%s renders on %s from the UNPREFIXED file %s'%(path,page,alt)); pg.close()
            os.remove(os.path.join(site,alt))
            pg=b.new_page(); pg.goto(BASE+'/photo-checker.html'); pg.wait_for_timeout(1500)
            pg.fill('#photo-search',path); pg.wait_for_timeout(700)
            was=int(pg.evaluate("document.getElementById('missing-count').innerText").replace(',',''))
            Image.new('RGB',(640,420),(150,80,30)).save(os.path.join(site,alt),'JPEG')
            pg.evaluate("window.dispatchEvent(new Event('focus'))"); pg.wait_for_timeout(2500)
            now=int(pg.evaluate("document.getElementById('missing-count').innerText").replace(',',''))
            ok(now<was,'Photo Checker: unprefixed %s clears %s from the missing list (missing %d -> %d)'%(alt,path,was,now)); pg.close()
            os.remove(os.path.join(site,alt))
    ok(not nested,'no .jpg was ever requested from a subfolder (%d nested requests)'%len(nested))
    # an empty slot must fall back to the Awaiting verified photo placeholder (not a broken image)
    pg=b.new_page(); pg.goto(BASE+'/research-log.html?c=af',wait_until='domcontentloaded'); pg.wait_for_timeout(1500)
    pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); pg.wait_for_timeout(3500)
    r=pg.evaluate("[...document.querySelectorAll('img')].filter(i=>/images\\/countries\\/(af\\/(landscape|currency|passport)|awaiting)|notes-af/.test(i.getAttribute('src')||'')).map(i=>({s:i.getAttribute('src'),w:!i.complete||i.naturalWidth>0}))")
    broken=[x for x in r if not x['w'] and 'awaiting' not in x['s']]
    ok(r and not broken,'research log: empty photo slots show the Awaiting placeholder, no broken images (%d slots, %d broken)'%(len(r),len(broken)))
    pg.close()
    # file:// : double-click photo-checker.html (no web server). The manifest loads as a script and slots are probed with new Image().
    furl='file://'+site+'/photo-checker.html'
    fp=b.new_page(); ferr=[]; fp.on('pageerror',lambda e:ferr.append(str(e)))
    fp.goto(furl); fp.wait_for_timeout(2500)
    rows0=fp.evaluate("document.querySelectorAll('#photo-rows tr').length")
    ok(rows0>0 and not fp.evaluate("document.getElementById('load-error').hidden===false"),'file://: Photo Checker loads its manifest without a server (%d rows)'%rows0)
    fpath='animal-axolotl.jpg'; falt=unprefixed(fpath)
    for f_ in (fpath,falt):
        if os.path.exists(os.path.join(site,f_)): os.remove(os.path.join(site,f_))
    fp.reload(); fp.wait_for_timeout(2000); fp.fill('#photo-search',fpath); fp.wait_for_timeout(700)
    fwas=int(fp.evaluate("document.getElementById('missing-count').innerText").replace(',',''))
    Image.new('RGB',(320,200),(10,90,60)).save(os.path.join(site,falt),'JPEG')
    fp.evaluate("window.dispatchEvent(new Event('focus'))"); fp.wait_for_timeout(2500)
    fnow=int(fp.evaluate("document.getElementById('missing-count').innerText").replace(',',''))
    ok(fnow<fwas,'file://: dropping the unprefixed %s removes %s from the missing list live (missing %d -> %d)'%(falt,fpath,fwas,fnow))
    Image.new('RGB',(320,200),(10,90,60)).save(os.path.join(site,'animal-bornean-orangutan.jpg'),'JPEG') if False else None
    ok(not ferr,'file://: no script errors %s'%ferr[:2]); fp.close()
    # file:// exhibit page: the prefixed and unprefixed names both render
    Image.new('RGB',(320,200),(10,90,60)).save(os.path.join(site,fpath),'JPEG'); os.remove(os.path.join(site,falt))
    ap=b.new_page(); ap.goto('file://'+site+'/animals.html'); ap.wait_for_timeout(2500)
    ap.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); ap.wait_for_timeout(2000)
    ok(not ap.evaluate("[...document.querySelectorAll('img')].some(i=>/^(?:\\.\\/)?images\\/(?!countries\\/awaiting|curator)/.test(i.getAttribute('src')||''))"),'file://: exhibit page requests only root-level .jpg names'); ap.close()
    b.close()
srv.shutdown(); shutil.rmtree(tmp,ignore_errors=True)
print('drop-in check:', 'FAILED' if fails else 'all passed'); sys.exit(1 if fails else 0)
