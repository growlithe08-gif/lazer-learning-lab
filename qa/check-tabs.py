#!/usr/bin/env python3
"""Lightweight QA: do the room tabs initialise, and does each tab show only its own topic?

Usage (from the site folder):   python3 qa/check-tabs.py
Needs:  pip install playwright && playwright install chromium
Exit code 0 = all good, 1 = something failed (so it can run in CI or before zipping a release).
Add a page to PAGES when you add tabs to it. Pages without tabs are skipped.
"""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

PORT = 8799
# page -> (attribute marking panels, expected tab keys)
PAGES = {
    'michelin.html':       ('data-at-panel', ['leaderboards', 'restaurants', 'directory', 'chefs', 'editions', 'distinctions', 'histories', 'notebook']),  # T9a: one Michelin & Culinary room
    'awards.html':         ('data-aw-panel', ['find', 'categories', 'desk', 'years', 'nobel', 'audit']),
    'time-machine.html':   ('data-rt-panel', ['timeline', 'doors', 'newton', 'empires']),
}
# page -> grid selector that must show at most 24 items at first (paged lists)
PAGERS = {'map.html': '#map-country-list', 'fossils.html': '#fossils-grid', 'countries.html': '#countries-grid', 'gallery.html': '#archive-grid',
          'animals.html': '#animals-grid', 'musicals.html': '#musicals-grid', 'nobel-peace-history.html': '#matches',
          'awards-active-categories.html': '#aac-root', 'awards-owner-64.html': '#winners', 'awards-coverage-desk.html': '#category-grid',
          'michelin.html?tab=editions#edition-singapore-2026': '#edition-singapore-2026 .verified-grid', 'michelin.html?tab=editions#edition-dubai-2026': '#edition-dubai-2026 .verified-grid',
          'in-memoriam.html': '#memorial-gallery', 'quotes.html': '#quotes-grid', 'library.html': '#archive-grid'}  # T25: dictionary.html pages itself, checked below
fails = []
def fail(msg): fails.append(msg); print('  FAIL', msg)

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:120]))
        for page, (attr, keys) in PAGES.items():
            print(page); errs.clear()
            pg.goto(f'http://localhost:{PORT}/{page}'); pg.wait_for_timeout(2200)
            try: pg.locator('.lll-awards-dialog button').first.click(timeout=600)   # awards notice dialog
            except Exception: pass
            state = pg.evaluate("document.documentElement.getAttribute('data-tabs')")
            if state != 'ready':
                fail(f'{page}: tabs did not initialise (data-tabs={state}) {pg.evaluate("JSON.stringify(window.LLL_TABS_STATUS||{})")}'); continue
            have = pg.evaluate("[...document.querySelectorAll('.lll-room-tabs button[role=tab]')].map(b=>b.getAttribute('data-at')||b.getAttribute('data-aw')||b.getAttribute('data-rt'))")
            if have != keys: fail(f'{page}: expected tabs {keys}, found {have}')
            for k in have:
                pg.click(f'.lll-room-tabs button[role=tab][data-at={k}], .lll-room-tabs button[role=tab][data-aw={k}], .lll-room-tabs button[role=tab][data-rt={k}]'); pg.wait_for_timeout(250)
                vis = pg.evaluate(f"[...new Set([...document.querySelectorAll('[{attr}]')].filter(e=>e.offsetHeight>0).map(e=>e.getAttribute('{attr}')))]")
                if vis != [k]: fail(f'{page}: tab "{k}" shows panels {vis}')
                sel = pg.evaluate(f"document.querySelector('.lll-room-tabs button[aria-selected=true]').getAttribute('data-at')||document.querySelector('.lll-room-tabs button[aria-selected=true]').getAttribute('data-aw')||document.querySelector('.lll-room-tabs button[aria-selected=true]').getAttribute('data-rt')")
                if sel != k: fail(f'{page}: aria-selected is "{sel}" after choosing "{k}"')
            # keyboard: Arrow moves to the next tab and keeps focus on the tab row
            pg.click(f'.lll-room-tabs button[role=tab] >> nth=0'); pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(250)
            if pg.evaluate("document.activeElement && document.activeElement.getAttribute('role')") != 'tab': fail(f'{page}: arrow key lost focus from the tab row')
            if errs: fail(f'{page}: page errors {errs}')
            if not [f for f in fails if f.startswith(page)]: print('  ok')

        # extra isolation checks
        print('michelin tier + country isolation')
        pg.goto(f'http://localhost:{PORT}/michelin.html'); pg.wait_for_timeout(2200)
        for tier, label in [('3', 'Three Stars'), ('2', 'Two Stars'), ('1', 'One Star')]:
            pg.click(f'[data-h41-tier="{tier}"]'); pg.wait_for_timeout(500)
            tiers = set(pg.evaluate("[...document.querySelectorAll('#h42-grid .h42-tier')].map(e=>e.textContent.trim())"))
            if not tiers or any(label not in t for t in tiers): fail(f'michelin: {label} chip shows {tiers}')
        pg.select_option('#h42-country', label='France'); pg.select_option('#h42-distinction', index=0); pg.wait_for_timeout(500)
        cities = pg.evaluate("[...document.querySelectorAll('#h42-grid .h42-restaurant-card')].map(c=>c.innerText.split('\\n').filter(x=>x.trim())).map(l=>l.find(x=>/, /.test(x))||'')")
        if not cities or any('France' not in c for c in cities): fail(f'michelin: France filter leaked {[c for c in cities if "France" not in c][:3]}')
        for ctry, dist, tag in [('Italy', 'Bib Gourmand', 'Bib Gourmand'), ('Italy', 'One Star', 'One Star'), ('Japan', 'One Star', 'One Star')]:
            pg.select_option('#h42-country', label=ctry); pg.select_option('#h42-distinction', label=[o for o in pg.evaluate("[...document.querySelectorAll('#h42-distinction option')].map(o=>o.textContent.trim())") if dist in o][0]); pg.wait_for_timeout(500)
            cards = pg.evaluate("[...document.querySelectorAll('#h42-grid .h42-restaurant-card')].map(c=>c.innerText)")
            if not cards: fail(f'michelin: {ctry} + {dist} returns zero'); continue
            if len(cards) > 24: fail(f'michelin: {ctry} + {dist} shows {len(cards)} cards on one page')
            if any(tag not in c or ctry not in c for c in cards): fail(f'michelin: {ctry} + {dist} leaked another tier/country')
        print('awards group chips match counts')
        pg.goto(f'http://localhost:{PORT}/awards.html'); pg.wait_for_timeout(2200)
        try: pg.locator('.lll-awards-dialog button').first.click(timeout=600)
        except Exception: pass
        chips = pg.evaluate("[...document.querySelectorAll('.ally-groups button')].map(b=>b.textContent.trim())")
        for i, c in enumerate(chips):
            if c.startswith('All'): continue
            want = int(c.split('(')[1].rstrip(')'))
            pg.locator('.ally-groups button').nth(i).click(); pg.wait_for_timeout(300)
            got = pg.evaluate("document.querySelector('.award-grid').children.length")
            if got != want: fail(f'awards: chip "{c}" shows {got} cards')
        bad = pg.evaluate("[...document.querySelectorAll('.award-grid > *')].map(c=>c.innerText).filter(t=>/since 0\\b|Origin and founding year: Not (on record|in the awards ledger)/.test(t)).length")
        if bad: fail(f'awards: {bad} cards still show an origin or year with no named source')
        print('paged lists show <= 24 items')
        for page, sel in PAGERS.items():
            pg.goto(f'http://localhost:{PORT}/{page}'); pg.wait_for_timeout(2200)
            shown = pg.evaluate(f"[...document.querySelector('{sel}').children].filter(c=>c.offsetHeight>0).length")
            total = pg.evaluate(f"document.querySelector('{sel}').children.length")
            if total > 24 and shown > 24: fail(f'{page}: {shown} of {total} items visible (expected paging)')
            if total > 24 and not pg.evaluate("!!document.querySelector('.lll-pager')"): fail(f'{page}: no pager bar')
        # T25: the Dictionary shows 120 entries at a time with its own Show more button
        pg.goto(f'http://localhost:{PORT}/dictionary.html'); pg.wait_for_timeout(2200)
        shown = pg.evaluate("document.querySelector('#dict-list').children.length")
        if shown > 120: fail(f'dictionary.html: {shown} entries shown at first (expected at most 120)')
        if not pg.evaluate("!!document.querySelector('#dict-more')"): fail('dictionary.html: no Show more button')
        b.close()
finally:
    srv.terminate()
print('\nALL TAB CHECKS PASSED' if not fails else f'\n{len(fails)} CHECK(S) FAILED')
sys.exit(1 if fails else 0)
