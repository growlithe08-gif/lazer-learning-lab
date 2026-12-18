#!/usr/bin/env python3
"""QA: the walkable zoo. Every animal in the zoo (Field Guide 500 + Species Log extras + every A-Z animal) has an enclosure plaque; walking up to each plaque and pressing E opens its profile,
and clicking a sample of drawn signs where they are drawn walks to them and opens the profile. Also checks the zone tram, search + guide arrow, the player's avatar and zero page errors."""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright
PORT=8795; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fails=[]
def fail(m): fails.append(m); print('  FAIL',m)
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT)],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
OPEN="(()=>!!document.querySelector('.az-modal:not([hidden])')||!!document.querySelector('.z5-modal:not([hidden])')||!!document.querySelector('dialog.zoo-modal[open]'))()"
CLOSE="(()=>{var d=document.querySelector('dialog.zoo-modal[open]');if(d)d.close();var a=document.querySelector('.az-modal:not([hidden])');if(a){var ax=a.querySelector('.az-x');if(ax)ax.click();}var m=document.querySelector('.z5-modal:not([hidden])');if(m){var x=m.querySelector('.z5-x,[data-close],button[aria-label*=Close],button[aria-label*=close]');if(x)x.click();else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));}})()"
try:
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':800}); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
        pg.goto(f'http://localhost:{PORT}/animals.html'); pg.wait_for_timeout(2500)
        st=pg.evaluate("window.LLL_ZOO_WALK&&{n:LLL_ZOO_WALK.species,pens:LLL_ZOO_WALK.pens,zones:LLL_ZOO_WALK.zones,ids:LLL_ZOO_WALK.ids}")
        if not st: fail('the walkable zoo did not start'); raise SystemExit
        az=pg.evaluate("LLL_ZOO_WALK.az")
        if az['rows']!=2720 or az['covered']!=az['rows']: fail('A-Z coverage: %s (every one of the 2,720 animals needs an enclosure; T25 removed 24 synonyms and 26 non-species rows)'%az)
        print('A-Z animals with an enclosure: %d of %d (%d own plaques, %d share a Field Guide/Species Log plaque)'%(az['covered'],az['rows'],az['own'],az['alias']))
        ids=st['ids']; print('animals:',st['n'],'enclosures:',st['pens'],'zones:',st['zones'])
        rows=pg.evaluate("LLL_ZOO500_UI.rows.length")
        if st['n']<rows+30: fail('zoo has %d animals; expected the %d Field Guide species plus the Species Log extras'%(st['n'],rows))
        if len(set(ids))!=len(ids): fail('duplicate animal ids in the zoo')
        pg.evaluate("document.getElementById('zw-cv').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
        pg.evaluate("document.querySelectorAll('.cast-hi').forEach(x=>x.remove())")
        # avatar: the player is drawn by the shared LLLX.drawAvatar
        if not pg.evaluate("typeof LLLX.drawAvatar==='function'"): fail('shared avatar renderer missing')
        # every plaque: walk up, press E, a profile opens
        bad=0
        for i,id_ in enumerate(ids):
            # T22: settle first. The previous profile must be fully closed before E is pressed, or a stale open
            # modal can be mistaken for this plaque's (the old cause of a rare 3,138/3,139 visited count under load).
            for _ in range(50):
                if not pg.evaluate(OPEN): break
                pg.evaluate(CLOSE); pg.wait_for_timeout(20)
            pg.evaluate("(id)=>{var s=LLL_ZOO_WALK.spotOf(id);LLL_ZOO_WALK.teleport(s.x,s.y)}",id_); pg.wait_for_timeout(90)
            before=pg.evaluate("LLL_ZOO_WALK.state().seen")
            pg.focus('#zw-cv'); pg.keyboard.press('e')
            ok=False
            for _ in range(60):
                pg.wait_for_timeout(25)
                if pg.evaluate(OPEN): ok=True; break
            if ok and pg.evaluate("LLL_ZOO_WALK.state().seen")<=before:
                # opened but not yet counted: give the visit a moment to register before moving on
                for _ in range(20):
                    pg.wait_for_timeout(25)
                    if pg.evaluate("LLL_ZOO_WALK.state().seen")>before: break
            if not ok:
                bad+=1
                if bad<=5: fail('plaque for %s did not open its profile'%id_)
            pg.keyboard.press('Escape'); pg.wait_for_timeout(20); pg.evaluate(CLOSE)
            pg.evaluate("(()=>{var d=document.querySelector('dialog.zoo-modal[open]');if(d)d.close()})()")
        if bad: fail('%d plaques did not open'%bad)
        pg.wait_for_timeout(500); seen=pg.evaluate("LLL_ZOO_WALK.state().seen")
        if seen!=st['n']: fail('visited counter %d, expected %d'%(seen,st['n']))
        # click a sample of drawn signs
        import random; random.seed(3); sample=random.sample(ids,12); cbad=0
        for id_ in sample:
            pos=pg.evaluate("(id)=>{var s=LLL_ZOO_WALK.spotOf(id);LLL_ZOO_WALK.teleport(s.x-120,s.y);return {x:s.hit.x,y:s.hit.y}}",id_); pg.wait_for_timeout(900)
            xy=pg.evaluate("(p)=>{var c=LLL_ZOO_WALK.game.cam(),r=document.getElementById('zw-cv').getBoundingClientRect();return {x:r.left+(p.x-c.x)*c.zoom,y:r.top+(p.y-c.y)*c.zoom}}",pos)
            pg.mouse.click(xy['x'],xy['y']); ok=False
            for _ in range(60):
                pg.wait_for_timeout(100)
                if pg.evaluate(OPEN): ok=True; break
            if not ok: cbad+=1; fail('click on the drawn sign of %s did not open its profile'%id_)
            pg.evaluate(CLOSE); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
            pg.evaluate("(()=>{var d=document.querySelector('dialog.zoo-modal[open]');if(d)d.close()})()")
        # tram + search + guide
        pg.click('#zw-zones button[data-go="3"]'); pg.wait_for_timeout(300)
        px=pg.evaluate("LLL_ZOO_WALK.state().player"); zp=pg.evaluate("LLL_ZOO_WALK.zonePoint(3)")
        if abs(px['x']-zp['x'])>5: fail('tram did not take the visitor to the aquarium zone')
        pg.fill('#zw-q','beagle'); pg.wait_for_timeout(200)
        if not pg.evaluate("document.querySelectorAll('#zw-res button').length"): fail('search found no beagle')
        pg.fill('#zw-q','narwhal'); pg.wait_for_timeout(200)
        if not pg.evaluate("document.querySelectorAll('#zw-res button').length"): fail('search found no narwhal')
        else:
            pg.click('#zw-res button'); pg.wait_for_timeout(200)
            if not pg.evaluate("LLL_ZOO_WALK.state().guide"): fail('search did not set the guide')
        # walking: the visitor can step from an avenue into a zone street and along it (no invisible seams)
        for zi in (0,3,12,13,16,19):
            pg.evaluate("(i)=>{var p=LLL_ZOO_WALK.zonePoint(i);LLL_ZOO_WALK.teleport(p.x-90,p.y)}",zi); pg.wait_for_timeout(200)
            x0=pg.evaluate("LLL_ZOO_WALK.state().player.x"); pg.focus('#zw-cv'); pg.keyboard.down('d'); pg.wait_for_timeout(900); pg.keyboard.up('d')
            dx=pg.evaluate("LLL_ZOO_WALK.state().player.x")-x0
            if dx<150: fail('zone %d: visitor could only walk %d px from the avenue into the zone street'%(zi,dx))
        if not pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"): fail('horizontal overflow')
        if errs: fail('page errors %s'%errs[:2])
        b.close()
finally: srv.terminate()
print('ZOO CHECKS FAILED' if fails else 'ALL ZOO CHECKS PASSED'); sys.exit(1 if fails else 0)
