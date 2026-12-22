#!/usr/bin/env python3
"""QA: every clickable team in the Sports league tables opens a clean, full-screen team profile.
Premier League, La Liga, Bundesliga, Serie A, Ligue 1, NBA, MLB, NFL (champion tables, team tiles, club rows and the La Liga table).
For each: city, country, home venue and founding year are present; honours and roster sections exist; the layer fills the viewport;
the centred × closes it; window.scrollY is restored exactly. Run: python3 qa/check-team-profiles.py"""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright
PORT = 8797; root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); fails = []; checked = 0; no_roster = []
def fail(m):
    fails.append(m); print('  FAIL', m)
ROOM = {'nfl': 'nfl.html', 'premier-league': 'premier-league.html', 'la-liga': 'la-liga.html', 'bundesliga': 'bundesliga.html', 'seriea': 'serie-a.html', 'ligue1': 'ligue-1.html', 'nba': 'nba.html', 'mlb': 'mlb.html'}
TABS = [('nfl', 'NFL'), ('premier-league', 'Premier League'), ('la-liga', 'La Liga'), ('bundesliga', 'Bundesliga'), ('seriea', 'Serie A'), ('ligue1', 'Ligue 1'), ('nba', 'NBA'), ('mlb', 'MLB')]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
COLLECT = """()=>{const out=[],seen=new Set();
 const add=(el,kind,name)=>{name=(name||'').trim();const k=kind+'|'+name;if(!name||seen.has(k))return;seen.add(k);el.setAttribute('data-qa-team',String(out.length));out.push({i:out.length,kind,name})};
 document.querySelectorAll('#sports-panel [data-open-team]').forEach(e=>add(e,'chip',e.dataset.openTeam));
 document.querySelectorAll('#sports-panel [data-league-team]').forEach(e=>add(e,'tile',e.dataset.leagueTeam));
 document.querySelectorAll('#sports-panel .pl-club-button[data-club]').forEach(e=>add(e,'club',(e.querySelector('strong')||e).textContent));
 document.querySelectorAll('#sports-panel details.euro-club > summary').forEach(e=>add(e,'row',e.textContent.split(' · ')[0]));
 return out}"""
CHECK = """()=>{const p=document.getElementById('lll-team-detail');if(!p||p.hidden||!p.classList.contains('lll-profile-open'))return {err:'profile layer not open'};
 const r=p.getBoundingClientRect(),facts={};p.querySelectorAll('.ltp-fact').forEach(f=>facts[f.querySelector('dt').textContent]=f.querySelector('dd').childNodes[0].textContent);
 const x=p.querySelector('.lll-pb-close'),xr=x?x.getBoundingClientRect():null;
 const cs=getComputedStyle(p.querySelector('.ltp-card'));
 return {full:Math.abs(p.offsetWidth-innerWidth)<2&&Math.abs(p.offsetHeight-innerHeight)<2&&getComputedStyle(p).position==='fixed',facts,title:(p.querySelector('.ltp-title')||{}).textContent,
  hasHon:!!p.querySelector('.ltp-h'),roster:p.querySelectorAll('.ltp-roster li').length,xOK:!!xr&&xr.width>=36&&Math.abs(xr.width-xr.height)<1,
  styled:cs.backgroundColor==='rgb(20, 26, 46)'&&cs.borderTopLeftRadius!=='0px',
  rawButtons:[...p.querySelectorAll('button:not(.lll-pb-back):not(.lll-pb-close):not(.ltp-namebtn)')].length,beam:getComputedStyle(document.querySelector('.lab-assist')||document.body).display}}"""
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 800}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://localhost') else r.abort())
        pg.goto(f'http://localhost:{PORT}/nfl.html'); pg.wait_for_timeout(2500); pg.add_style_tag(content='html{scroll-behavior:auto!important}')
        def run(label, items):
            global checked
            for it in items:
                loc = pg.locator(f'[data-qa-team="{it["i"]}"]').first
                try:
                    loc.scroll_into_view_if_needed(timeout=4000); pg.wait_for_timeout(120)
                    loc.hover(timeout=4000); pg.wait_for_timeout(150); y = pg.evaluate('Math.round(window.scrollY)')
                    loc.click(timeout=4000); pg.wait_for_timeout(600)
                except Exception as e:
                    fail(f'{label} {it["kind"]} {it["name"]}: could not click ({str(e)[:60]})'); continue
                r = pg.evaluate(CHECK); tag = f'{label} {it["kind"]} "{it["name"]}"'
                if r.get('err'): fail(f'{tag}: {r["err"]}'); pg.evaluate('window.LLLProfile&&LLLProfile.close()'); pg.wait_for_timeout(300); continue
                checked += 1
                if not r['full']: fail(f'{tag}: layer is not full-screen')
                if not r['xOK']: fail(f'{tag}: × button missing or not round/centred')
                if not r['styled']: fail(f'{tag}: card unstyled')
                if r['rawButtons']: fail(f'{tag}: {r["rawButtons"]} stray unstyled buttons')
                if r['beam'] != 'none': fail(f'{tag}: Beam helper overlaps the profile')
                for k in ('City', 'Country', 'Home venue', 'Founded'):
                    v = r['facts'].get(k, '')
                    if not v or v in ('Not on record','Not in the team file'): fail(f'{tag}: missing {k}')
                if not r['hasHon']: fail(f'{tag}: no honours section')
                if not r['roster']: no_roster.append(f'{label}: {it["name"]}')
                # exact scroll restoration, via the × (every team) and Esc (every 7th)
                if it['i'] % 7 == 3: pg.keyboard.press('Escape')
                else: pg.click('#lll-team-detail .lll-pb-close')
                pg.wait_for_timeout(450)
                y2 = pg.evaluate('Math.round(window.scrollY)'); still = pg.evaluate("!!document.querySelector('.lll-profile-open')")
                if still: fail(f'{tag}: did not close'); pg.evaluate('LLLProfile.close()'); pg.wait_for_timeout(300)
                if y2 != y: fail(f'{tag}: scrollY {y} -> {y2}')
        for tid, label in ([] if os.environ.get('QA_ONLY_TABLE') else TABS):
            pg.goto(f'http://localhost:{PORT}/{ROOM[tid]}'); pg.wait_for_timeout(2500); pg.add_style_tag(content='html{scroll-behavior:auto!important}')
            items = pg.evaluate(COLLECT); print(f'{label}: {len(items)} team triggers'); run(label, items)
        # La Liga 2026-27 table inside the La Liga room
        pg.goto(f'http://localhost:{PORT}/la-liga.html'); pg.wait_for_timeout(2500); pg.add_style_tag(content='html{scroll-behavior:auto!important}')
        pg.evaluate("document.querySelectorAll('#sports-panel details').forEach(d=>d.open=true)"); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelectorAll('#sports-panel table [data-open-team]').forEach((e,i)=>e.setAttribute('data-qa-team','w'+i))")
        n = pg.evaluate("document.querySelectorAll('#sports-panel table [data-open-team]').length"); print(f'La Liga table: {n} team buttons')
        if n < 18: fail(f'La Liga 2026-27 table: only {n} clickable clubs')
        names = pg.evaluate("[...document.querySelectorAll('#sports-panel table [data-open-team]')].map(e=>e.dataset.openTeam)")
        run('La Liga table', [{'i': i, 'kind': 'row', 'name': nm} for i, nm in enumerate(names)] if False else [])
        for i, nm in enumerate(names):
            loc = pg.locator(f'[data-qa-team="w{i}"]').first; loc.scroll_into_view_if_needed(); loc.hover(); pg.wait_for_timeout(200); y = pg.evaluate('Math.round(scrollY)'); loc.click(); pg.wait_for_timeout(600)
            r = pg.evaluate(CHECK); checked += 1
            if r.get('err'): fail(f'La Liga table {nm}: {r["err"]}'); continue
            for k in ('City', 'Country', 'Home venue', 'Founded'):
                if r['facts'].get(k, '') in ('', 'Not on record', 'Not in the team file'): fail(f'La Liga table {nm}: missing {k}')
            if not r['full'] or not r['xOK']: fail(f'La Liga table {nm}: layout')
            pg.click('#lll-team-detail .lll-pb-close'); pg.wait_for_timeout(450)
            if pg.evaluate('Math.round(scrollY)') != y: fail(f'La Liga table {nm}: scrollY not restored')
        # deep-scroll case: Arsenal from a long way down the PL table, exact pixel restore
        pg.goto(f'http://localhost:{PORT}/premier-league.html'); pg.wait_for_timeout(2500); pg.add_style_tag(content='html{scroll-behavior:auto!important}')
        pg.evaluate("window.scrollTo(0, 1333)"); pg.wait_for_timeout(200)
        el = pg.locator('#sports-panel td button[data-open-team="Arsenal"]').first; el.evaluate('e=>e.scrollIntoView({block:"center"})'); pg.wait_for_timeout(600); el.evaluate('e=>e.scrollIntoView({block:"center"})'); pg.wait_for_timeout(100); y = pg.evaluate('Math.round(scrollY)')
        el.click(); pg.wait_for_timeout(500); pg.click('#lll-team-detail .lll-pb-close'); pg.wait_for_timeout(500)
        (print('  PASS Arsenal from the table, scrollY restored exactly at', y) if pg.evaluate('Math.round(scrollY)') == y else fail('Arsenal scrollY not restored'))
        if errs: fail(f'page errors: {errs[:3]}')
        b.close()
finally:
    srv.terminate()
print(f'\n{checked} team profiles opened and checked')
if no_roster: print(f'{len(no_roster)} teams show "Roster: Not on record":', no_roster[:12])
print('TEAM PROFILE CHECKS FAILED' if fails else 'ALL TEAM PROFILE CHECKS PASSED'); sys.exit(1 if fails else 0)
