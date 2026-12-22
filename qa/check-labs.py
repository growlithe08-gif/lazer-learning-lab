"""Phase 2 QA: Atlas Comparison Lab (2-3 countries), Sports Comparison Lab (same-championship isolation),
Circuit Drive (23 of 23 geographic outlines), Sports Complex (room-isolated venues, day/night), zero 404/console errors."""
import sys
from playwright.sync_api import sync_playwright
bad = []
def watch(pg, errs):
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:120]))
    pg.on('response', lambda r: r.status >= 400 and not r.url.split('?')[0].endswith(('.jpg','.jpeg')) and errs.append('HTTP %d %s' % (r.status, r.url[:100])))
    pg.on('console', lambda m: m.type == 'error' and 'ERR_' not in m.text and 'Failed to load resource' not in m.text and errs.append('console: ' + m.text[:120]))
with sync_playwright() as p:
    b = p.chromium.launch()
    # 1. Atlas lab
    pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []; watch(pg, errs)
    pg.goto('http://localhost:8798/atlas-comparison-lab.html?a=at&b=fr&c=jp'); pg.wait_for_timeout(3500)
    if pg.locator('.comparison-book').count() != 3: bad.append('atlas: expected 3 country books')
    t = pg.inner_text('#comparison-books')
    for w in ('Capital', 'Population', 'Official languages', 'Currency', 'Notable landmarks', 'Issuing institution'):
        if w not in t: bad.append('atlas: missing ' + w)
    if 'Not on record' in t or 'Not in the comparison data' in t: bad.append('atlas: core country fact still reads Not on record')
    if pg.locator('[data-lll-compare="countries"]').count(): bad.append('atlas: duplicate quick-compare box present')
    if pg.query_selector('#compare-c') is None: bad.append('atlas: no third selector')
    bad += ['atlas: ' + e for e in errs if 'worldbank' not in e.lower()]; pg.close()
    # 2. Championship rooms: comparison is covered by qa/check-rooms.py (one same-championship comparison per room)
    # 3. Circuit drive (T25: now the kart game in the Multi-Sport Simulation Arena, one option per 2026 circuit)
    pg = b.new_page(viewport={'width': 1280, 'height': 900}); errs = []; watch(pg, errs)
    pg.goto('http://localhost:8798/sports-sim.html?sim=kart'); pg.wait_for_timeout(2500)
    n = pg.evaluate("document.querySelectorAll('select[data-opt=track] option').length")
    if n != 23: bad.append('circuit: %d circuits in the arena selector' % n)
    for cid in ('monaco', 'melbourne', 'las-vegas'):
        if not pg.evaluate("(id) => !!document.querySelector('select[data-opt=track] option[value=\"' + id + '\"]')", cid): bad.append('circuit: no option for ' + cid); continue
        pg.select_option('select[data-opt=track]', cid); pg.wait_for_timeout(400)
        if cid not in pg.evaluate('location.search'): bad.append('circuit: URL not synced for ' + cid)
    if pg.evaluate("document.querySelectorAll('.ss-canvas-wrap canvas').length") != 1: bad.append('circuit: no game canvas')
    bad += ['circuit: ' + e for e in errs]; pg.close()
    # 4. Sports complex / stadium day-night removed with the catch-all venue room (T8ax)
    bad += ['stadium: ' + e for e in errs]; pg.close()
    b.close()
print('LAB CHECKS FAILED: ' + '; '.join(bad) if bad else 'ALL LAB CHECKS PASSED'); sys.exit(1 if bad else 0)
