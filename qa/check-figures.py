"""Figure cards QA: each covered non-sports room links its own names, opens a card, and does not link names from other rooms."""
import subprocess, time, sys
from playwright.sync_api import sync_playwright
# T9a: updates.html left this list: What's New is now release-level and names no people.
PAGES = ['nobel-science-history','nobel-peace-history','economic-ideas','in-memoriam','quotes','makers','makers-and-moments-2026','makers-and-moments-week','moments','continental-hall','research-log.html?c=ar','research-log.html?c=at','michelin','library','gallery','innovation','screen-archive','periodic-table','fossils']
bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    for n in PAGES:
        pg.goto('http://localhost:8798/%s' % (n if '.html' in n else n + '.html')); pg.wait_for_timeout(2200)
        pg.evaluate("()=>{const c=document.querySelector('.archive-card,[data-z=\"1\"]');if(c)c.click()}"); pg.wait_for_timeout(700)
        if not pg.query_selector('.fig-name-link:visible'):
            for tb in pg.query_selector_all('[id^=lll-tab-]'):
                try: tb.click(); pg.wait_for_timeout(300)
                except Exception: continue
                if pg.query_selector('.fig-name-link:visible'): break
        links = pg.evaluate("()=>document.querySelectorAll('.fig-name-link').length")
        if links < 1: bad.append(n + ': no linked names')
        btn = pg.query_selector('dialog[open] .fig-name-link:visible') or pg.query_selector('.fig-name-link:visible')
        if btn:
            btn.click(); pg.wait_for_timeout(250)
            t = pg.inner_text('.fig-card')
            if 'THIS ROOM ONLY' not in t.upper(): bad.append(n + ': card did not open')
            if n in ('innovation','nobel-science-history','library','gallery') and not pg.query_selector('.fig-card a[href^=http]'): bad.append(n + ': card has no source link')
            pg.keyboard.press('Escape')
        else: bad.append(n + ': links exist but none visible')
        print(n, links, 'ok' if btn else 'no visible link')
    # isolation: a Peace laureate must not link on the science page, and vice versa
    pg.goto('http://localhost:8798/nobel-science-history.html'); pg.wait_for_timeout(2200)
    names = pg.evaluate("()=>LLL_FIGURE_CARDS.names()")
    if 'Henry Dunant' in names: bad.append('science scope leaks Peace laureate')
    pg.goto('http://localhost:8798/nobel-peace-history.html'); pg.wait_for_timeout(2200)
    names = pg.evaluate("()=>LLL_FIGURE_CARDS.names()")
    if 'Henry Dunant' not in names or 'Francis Halzen' in names: bad.append('peace scope wrong')
    if errs: bad.append('page errors: ' + '; '.join(errs[:3]))
print('FIGURE CHECKS FAILED: ' + '; '.join(bad) if bad else 'ALL FIGURE CHECKS PASSED'); sys.exit(1 if bad else 0)
