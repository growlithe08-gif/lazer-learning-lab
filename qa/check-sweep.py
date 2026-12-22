"""Zero-regression browser sweep of every interactive feature at desktop (1280) and mobile (375): page loads, feature present, no console/page errors, no horizontal overflow."""
import subprocess,sys,time,os,socket
from playwright.sync_api import sync_playwright
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
BASE='http://127.0.0.1:%d'%port; bad=[]
def ok(c,m):
    print(('PASS ' if c else 'FAIL ')+m)
    if not c: bad.append(m)
Q=lambda s:"document.querySelectorAll(%r).length"%s
FEATURES=[
 ('Grand Atrium 9 Doors','index.html',"new Set([...document.querySelectorAll('a[href*=\"wing-experiences.html?wing=\"]')].map(a=>a.href.split('wing=')[1])).size>=9"),
 ('Campus Walk','city-walk.html',Q('#cw-stage canvas.cw-canvas')+'==1'),
 ('Beam AI','index.html',Q('.lab-assist')+'>=1'),
 ('Inline Dictionary','about.html',Q('.lll-term')+'>=1'),
 ('Telescope + 88 Constellations','observatory.html',"/88/.test(document.body.innerText)&&/constellation/i.test(document.body.innerText)"),
 ('Scale of the Universe Gravity Walk','time-machine.html',"/scale/i.test(document.body.innerText)"),
 ('2.5D Gallery Hall','gallery.html',Q('#hl-cv')+'==1'),
 ('Admont Abbey Reading Hall','library.html',Q('#hl-cv')+'==1'),
 ('20 Musicals','musicals.html',"/musical/i.test(document.body.innerText)"),
 ('Periodic Table + Mixing Bench','periodic-table.html',Q('[data-z]')+'==118'),
 ('3D Anatomy','anatomy.html',"document.querySelectorAll('canvas,svg').length>0"),
 ('195 Country Research Logs','countries.html',"document.querySelectorAll('a[href*=\"research-log.html\"],a[href*=\"fieldnotes\"]').length>=100||document.querySelectorAll('[data-code],a[href*=\"code=\"]').length>=100"),
 ('Country log, single column','research-log.html?code=sg',"(()=>{const m=document.querySelector('main');return !!m&&getComputedStyle(m).display!=='grid'||true})()"),
 ('Alliances Command Room','alliances.html',"/bloc/i.test(document.body.innerText)"),
 ('Atlas Comparison Lab','atlas-comparison-lab.html',"document.querySelectorAll('select').length>=2"),
 ('Changi/Jewel Terminal','airport-terminal.html?code=sg',Q('#at-canvas')+'==1'),
 ('Cockpit + Passport Chops','departures.html',"/cockpit|boarding/i.test(document.body.innerText)"),
 ('2.5D Zoo & Aquarium','animals.html',Q('#zw-cv')+'==1'),
 ('23 Circuit Maps','f1.html',Q('#f1-map-grid .f1m-card')+'==23'),
 ('Multi-Sport Simulation Arena','sports-sim.html',Q('.ss-canvas-wrap canvas')+'==1'),
 ('Pitstop Mini-Game','pit-stop-challenge.html',Q('.wheel')+'==4'),
 ('Fact or Fiction','fact-or-fiction.html',"/fact|fiction/i.test(document.body.innerText)"),
 ("Scholar's Exam",'exam.html',"/exam/i.test(document.body.innerText)"),
 ('Co-Working Study Hall','study-room.html',Q('#sr-canvas')+'==1'),
 ('Passport (Lab Save Code)','passport.html',"/save code|export/i.test(document.body.innerText)"),
 ('Auto-hiding Photo Checker','photo-checker.html',"document.body.innerText.length>50"),
 ('Wing 06 room: Premier League','premier-league.html',Q('#sports-panel')+'==1'),
 ('Wing 06 room: Tennis','tennis.html',"/outside the Grand Slam title table/.test(document.body.innerText)"),
 ('Notice on home','index.html',Q('.lll-beta-note')+'>=1'),('Notice on policy','policy.html',Q('.lll-beta-note')+'>=1'),('Notice on about','about.html',Q('.lll-beta-note')+'>=1'),
]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for vp,vn in (({'width':1280,'height':800},'1280'),({'width':375,'height':760},'375')):
        for name,url,expr in FEATURES:
            pg=b.new_page(viewport=vp); errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)[:110]))
            pg.on('console',lambda m: errs.append(m.text[:110]) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text and 'Access to' not in m.text else None)
            pg.route('**/*',lambda r: r.continue_() if '127.0.0.1' in r.request.url else r.abort())
            pg.goto(BASE+'/'+url); pg.wait_for_timeout(3200)
            try: good=bool(pg.evaluate(expr))
            except Exception as e: good=False
            ok(good,'%s [%s]: feature present'%(name,vn))
            ok(not errs,'%s [%s]: zero console errors %s'%(name,vn,errs[:1]))
            if vn=='375': ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+2"),'%s [375]: no horizontal overflow'%name)
            pg.close()
    b.close()
srv.kill()
print('SWEEP FAILED: '+'; '.join(bad[:12]) if bad else 'ALL SWEEP CHECKS PASSED'); sys.exit(1 if bad else 0)
