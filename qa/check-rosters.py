"""Roster integrity check: every NBA, MLB and NFL team has a dated roster, no duplicate names inside a roster,
every roster player links to an athlete profile of the same sport. Exit 1 on failure."""
import subprocess, sys, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8798'], cwd=__file__.rsplit('/qa/', 1)[0], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1); bad = []
try:
    with sync_playwright() as p:
        pg = p.chromium.launch().new_page(); pg.goto('http://localhost:8798/nba.html'); pg.wait_for_timeout(3000)
        r = pg.evaluate("""()=>{const out=[];const V=LLL_VERIFIED_ROSTERS;
          [['nba',13,SPORTS_FRANCHISES.nba],['mlb',15,SPORTS_FRANCHISES.mlb],['nfl',45,typeof NFL_FRANCHISES!=='undefined'?NFL_FRANCHISES:[]]].forEach(([sp,min,list])=>list.forEach(t=>{const s=V.get(sp,t.name);if(!s){out.push('missing '+sp+' roster: '+t.name);return}
            const names=s.groups.flatMap(g=>g.players.map(x=>x[0]));if(new Set(names).size!==names.length)out.push('duplicate name in '+t.name);
            if(names.length<min)out.push(t.name+' has only '+names.length+' players');
            const d=document.createElement('div');d.innerHTML=V.render(sp,t.name);
            d.querySelectorAll('a.verified-roster-player').forEach(a=>{if(!new RegExp('[?&]sport='+sp+'&athlete=').test(a.getAttribute('href')))out.push('bad link in '+t.name)})}));
          PL_CLUBS.forEach(c=>{if(!c.manager)out.push('PL manager missing: '+c.name);if(c.players.length<20)out.push('PL squad short: '+c.name);if(new Set(c.players).size!==c.players.length)out.push('PL duplicate name in '+c.name);if(!PL_MANAGERS[c.manager])out.push('PL manager card missing: '+c.name)});
          Object.entries(LLL_EURO.data).forEach(([lg,L])=>{if(L.clubs.length!=={laliga:20,bundesliga:18,seriea:20,ligue1:18}[lg])out.push(lg+' club count '+L.clubs.length);L.clubs.forEach(c=>{const n=c.groups.flatMap(g=>g.players.map(x=>x[0]));if(!c.manager)out.push(lg+' manager missing: '+c.name);if(n.length<20)out.push(lg+' squad short: '+c.name);if(new Set(n).size!==n.length)out.push(lg+' duplicate in '+c.name);if(!LLL_EURO.find(lg,c.manager))out.push(lg+' manager unindexed: '+c.name)})});
          return out}""")
        bad += r
        # La Liga room: isolated tab, on-demand drawers, clickable names open a La Liga card
        pg.goto('http://localhost:8798/sports.html#la-liga'); pg.wait_for_timeout(2500)
        u = pg.evaluate("""()=>{const o=[];const b=document.querySelector('#sport-body');const ds=b.querySelectorAll('details.euro-club');if(ds.length!==20)o.push(lg+' drawers '+ds.length);
          if(b.querySelectorAll('.euro-player').length)o.push(lg+' players rendered before opening');
          if(document.querySelector('#sport-body .pl-club-grid,#sport-body [data-club]'))o.push('PL content leaked into La Liga');
          ds[0].open=true;return o}""")
        bad += u; pg.wait_for_timeout(500)
        if pg.locator('.euro-player').count() < 15: bad.append('La Liga drawer did not build players')
        pg.locator('.euro-manager').first.click(); pg.wait_for_timeout(1200)
        if 'Manager' not in pg.inner_text('.ath-card'): bad.append('La Liga manager card failed')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        pg.locator('.euro-player').first.click(); pg.wait_for_timeout(1200)
        t = pg.inner_text('.ath-card')
        if 'La Liga' not in t or 'not in the squad list' not in t.lower(): bad.append('La Liga player card failed: '+t[:120])
        pg.goto('http://localhost:8798/sports.html?sport=laliga&athlete=Lamine%20Yamal'); pg.wait_for_timeout(3000)
        if 'Barcelona' not in pg.inner_text('body'): bad.append('La Liga deep link failed')
        # Bundesliga room: same checks, and no La Liga club leaks in
        pg.goto('http://localhost:8798/sports.html#bundesliga'); pg.wait_for_timeout(2500)
        if pg.locator('#sport-body details.euro-club').count()!=18: bad.append('Bundesliga drawers != 18')
        if pg.locator('#sport-body .euro-player').count(): bad.append('Bundesliga players rendered before opening')
        pg.locator('#sport-body details.euro-club summary').first.click(); pg.wait_for_timeout(500)
        if pg.locator('.euro-player').count()<20: bad.append('Bundesliga drawer did not build')
        if 'Barcelona' in pg.inner_text('#sport-body'): bad.append('La Liga leaked into Bundesliga')
        pg.locator('.euro-manager').first.click(); pg.wait_for_timeout(1000)
        if 'Bundesliga' not in pg.inner_text('.ath-card'): bad.append('Bundesliga manager card failed')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
        pg.locator('.euro-player').first.click(); pg.wait_for_timeout(1000)
        t = pg.inner_text('.ath-card')
        if 'Bundesliga' not in t or 'not in the squad list' not in t.lower(): bad.append('Bundesliga player card failed: '+t[:120])
        for key,n,other,deep,who in [('seriea',20,'Barcelona','Lautaro%20Martínez','Inter'),('ligue1',18,'Bayern','Ousmane%20Dembélé','Paris')]:
            pg.keyboard.press('Escape'); pg.goto('http://localhost:8798/sports.html?x='+key+'#'+key); pg.wait_for_timeout(2500)
            if pg.locator('#sport-body details.euro-club').count()!=n: bad.append(key+' drawers != '+str(n))
            if pg.locator('#sport-body .euro-player').count(): bad.append(key+' players rendered before opening')
            pg.locator('#sport-body details.euro-club summary').first.click(); pg.wait_for_timeout(500)
            if pg.locator('.euro-player').count()<18: bad.append(key+' drawer did not build')
            if other in pg.inner_text('#sport-body'): bad.append(other+' leaked into '+key)
            pg.locator('.euro-manager').first.click(); pg.wait_for_timeout(1000)
            if 'Manager' not in pg.inner_text('.ath-card'): bad.append(key+' manager card failed')
            pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
            pg.locator('.euro-player').first.click(); pg.wait_for_timeout(1000)
            if 'not in the squad list' not in pg.inner_text('.ath-card').lower(): bad.append(key+' player card failed')
            pg.goto('http://localhost:8798/sports.html?sport='+key+'&athlete='+deep); pg.wait_for_timeout(3000)
            if who not in pg.inner_text('body'): bad.append(key+' deep link failed')
        # Names linker: plain-text names now open their own room's card
        def open_room(tab):
            pg.keyboard.press('Escape'); pg.goto('http://localhost:8798/sports.html?x='+tab+'#'+tab); pg.wait_for_timeout(2200)
        def click_name(nm):
            loc = pg.locator('#sport-body button.ath-name-link[data-ath-name="%s"]' % nm)
            if loc.count()==0: bad.append('not linked: '+nm); return ''
            loc.first.evaluate('e=>e.click()'); pg.wait_for_timeout(900); t=pg.inner_text('.ath-card'); pg.keyboard.press('Escape'); pg.wait_for_timeout(200); return t
        open_room('nba'); t=click_name('Mike Brown')
        if 'Head coach' not in t: bad.append('NBA coach card: '+t[:80])
        open_room('nfl'); t=click_name('Von Miller')
        if 'Super Bowl' not in t: bad.append('NFL SB MVP card: '+t[:80])
        open_room('premier-league'); t=click_name('Harry Kane')
        if 'top scorer' not in t.lower() or 'Super Bowl' in t: bad.append('PL scorer card: '+t[:80])
        open_room('tdf'); 
        pg.goto('http://localhost:8798/sports.html?sport=tdf&athlete=Maurice%20Garin'); pg.wait_for_timeout(2500)
        if pg.locator('.ath-card').count()==0: bad.append('TdF card missing')
        # MotoGP team seasons
        pg.keyboard.press('Escape'); pg.goto('http://localhost:8798/sports.html?x=m#motogp'); pg.wait_for_timeout(2500)
        if pg.locator('details.moto-seasons').count()!=1: bad.append('MotoGP seasons block missing')
        else:
            pg.evaluate("document.querySelector('details.moto-seasons').open=true")
            pg.select_option('.moto-season-pick','2019'); pg.wait_for_timeout(300)
            tx=pg.inner_text('.moto-season-body')
            if 'Jorge Lorenzo' not in tx or 'Repsol Honda' not in tx: bad.append('MotoGP 2019 grid wrong')
            pg.select_option('.moto-season-pick','2010'); pg.wait_for_timeout(300)
            t10=pg.inner_text('.moto-season-body')
            if 'Casey Stoner' not in t10 or '225 pts' not in t10: bad.append('MotoGP 2010 results missing (Stoner 225 pts)')
            pg.select_option('.moto-season-pick','2012'); pg.wait_for_timeout(300)
            if 'Not in the standings table' not in pg.inner_text('.moto-season-body'): bad.append('MotoGP 2012 unmatched rider not marked')
            pg.select_option('.moto-season-pick','2019'); pg.wait_for_timeout(200)
            pg.locator('.moto-season-body .ath-link', has_text='Cal Crutchlow').first.click(); pg.wait_for_timeout(1000)
            t=pg.inner_text('.ath-card')
            if 'team seasons' not in t or 'premier-class totals' not in t.lower(): bad.append('MotoGP rider grid card failed')
            pg.keyboard.press('Escape')
        pg.goto('http://localhost:8798/sports.html?sport=bundesliga&athlete=Harry%20Kane'); pg.wait_for_timeout(3000)
        if 'Bayern' not in pg.inner_text('body'): bad.append('Bundesliga deep link failed')
finally:
    srv.kill()
print('\n'.join(bad) if bad else 'ROSTER CHECKS PASSED'); sys.exit(1 if bad else 0)
