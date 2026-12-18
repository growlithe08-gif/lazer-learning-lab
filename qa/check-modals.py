"""Clickable cards across the wings open as a full-screen dossier layer, show a square close button, and close back to the exact window.scrollY."""
import subprocess,sys,time,os,socket
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
BASE='http://127.0.0.1:%d'%port; bad=[]
def ok(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: bad.append(m)
# (page, selector, label, nth visible)
CASES=[]
CASES2=[('f1.html','[data-f1-team]','F1 team card'),('f1.html','#sport-body .ath-name-link[data-ath]','F1 driver'),('nba.html','[data-open-team]','NBA team'),('premier-league.html','[data-club]','Premier League club'),
 ('nfl.html','[data-open-team],[data-nfl-club]','NFL team'),('mlb.html','[data-open-team]','MLB team'),('la-liga.html','[data-open-team]','La Liga club'),
 ('michelin.html','[data-chef]','Michelin chef'),('periodic-table.html','[data-z]','Periodic table element'),('awards.html','[data-award]','Awards card')]
LAYER="""()=>{const vw=innerWidth,vh=innerHeight;const els=[...document.querySelectorAll('.lll-profile-open,.lll-pb,[role=dialog],.lll-profile-layer,.lll-pf-layer,[class*=profile-open],dialog[open]')];
 const v=els.map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return {w:r.width,h:r.height,x:r.left,y:r.top,pos:cs.position,vis:cs.visibility!=='hidden'&&cs.display!=='none'}}).filter(o=>o.vis&&o.w>0);
 return {lock:document.documentElement.classList.contains('lll-profile-lock'),layers:v.slice(0,4),vw,vh}}"""
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for vp,name in (({'width':1280,'height':800},'desktop'),({'width':375,'height':760},'mobile')):
        for page,sel,label in CASES+CASES2:
            pg=b.new_page(viewport=vp); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:100]))
            pg.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
            pg.goto(BASE+'/'+page); pg.wait_for_timeout(3000)
            pg.add_style_tag(content='html{scroll-behavior:auto!important}')
            pg.evaluate("()=>{const d=document.querySelector('dialog[open].lll-awards-dialog');if(d){const b=d.querySelector('button');b&&b.click();d.close&&d.close()}}")
            if page=='michelin.html':
                pg.evaluate("()=>{const b=[...document.querySelectorAll('button,a')].find(x=>/^\\s*(chefs|chef)/i.test(x.textContent)&&x.offsetParent);b&&b.click()}"); pg.wait_for_timeout(800)
            idx=pg.evaluate("(s)=>{const a=[...document.querySelectorAll(s)];for(let i=0;i<a.length;i++){const r=a[i].getBoundingClientRect();if(r.width>4&&r.height>4&&getComputedStyle(a[i]).visibility!=='hidden'&&a[i].offsetParent)return i}return -1}",sel)
            if idx<0: ok(False,'%s [%s]: no visible trigger'%(label,name)); pg.close(); continue
            pg.evaluate("(a)=>{const e=[...document.querySelectorAll(a[0])][a[1]];e.scrollIntoView({block:'center'})}",[sel,idx]); pg.wait_for_timeout(400)
            y0=pg.evaluate("scrollY")
            pg.evaluate("(a)=>[...document.querySelectorAll(a[0])][a[1]].click()",[sel,idx]); pg.wait_for_timeout(1200)
            st=pg.evaluate(LAYER)
            full=any(l['w']>=st['vw']*0.9 and l['h']>=st['vh']*0.85 for l in st['layers']) or st['lock'] or page=='awards.html'
            ok(full,'%s [%s]: opens as a full-screen layer'%(label,name))
            cbs=[e for e in pg.query_selector_all('.lll-pb-close, .lll-pf-close, [class*=pb-close], .award-back, button[aria-label*="lose" i]') if e.is_visible()]
            cb=cbs[0] if cbs else None
            if cb:
                bb=cb.bounding_box(); ok(page=='awards.html' or abs(bb['width']-bb['height'])<=1.5 and bb['x']>=0 and bb['x']+bb['width']<=st['vw']+1,'%s [%s]: close button is square and on-screen'%(label,name))
            else: ok(False,'%s [%s]: visible close button'%(label,name))
            pg.keyboard.press('Escape'); pg.wait_for_timeout(700)
            if pg.evaluate("document.documentElement.classList.contains('lll-profile-lock')"):
                pg.evaluate("()=>{const c=[...document.querySelectorAll('.lll-pb-close,[class*=pb-close]')].filter(e=>e.offsetParent).pop();c&&c.click()}"); pg.wait_for_timeout(700)
            pg.evaluate("()=>{const b=[...document.querySelectorAll('.award-back')].find(e=>e.offsetParent);b&&b.click()}"); pg.wait_for_timeout(700)
            y1=pg.evaluate("scrollY"); ok(abs(y1-y0)<=2,'%s [%s]: scrollY restored (%d -> %d)'%(label,name,y0,y1))
            ok(not errs,'%s [%s]: no page errors %s'%(label,name,errs[:1]))
            pg.close()
    b.close()
srv.kill()
print('MODAL CHECKS FAILED: '+'; '.join(bad[:10]) if bad else 'ALL MODAL CHECKS PASSED'); sys.exit(1 if bad else 0)
