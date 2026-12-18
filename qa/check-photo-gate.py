#!/usr/bin/env python3
"""QA: the Photo Checker is visible while any tracked .jpg slot is missing and hides itself (links, panels and the page) when none are.
Usage (from the site folder):   python3 qa/check-photo-gate.py"""
import subprocess, sys, time, os, re
from playwright.sync_api import sync_playwright
PORT = 8796
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def fail(m): fails.append(m); print('  FAIL', m)
real = open(os.path.join(root, 'lll-checker-gate.js'), encoding='utf-8').read()
m = re.search(r'tracked:(\d+),found:(\d+),missing:(\d+)', real)
if not m or int(m.group(1)) - int(m.group(2)) != int(m.group(3)): fail('gate stats are inconsistent')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch()
        def visible(body, page):
            ctx = b.new_context(); ctx.route('**/lll-checker-gate.js', lambda r: r.fulfill(body=body, content_type='application/javascript')); pg = ctx.new_page()
            pg.goto(f'http://localhost:{PORT}/{page}'); pg.wait_for_timeout(900)
            n = pg.evaluate('[...document.querySelectorAll(\'a[href*="photo-checker"],[data-photo-checker]\')].filter(e=>e.offsetParent!==null).length')
            h = pg.evaluate("(document.querySelector('h1')||{}).textContent||''"); ctx.close(); return n, h
        zero = re.sub(r'missing:\d+', 'missing:0', real); some = re.sub(r'missing:\d+', 'missing:1', real)
        for page in ('index.html', 'site-directory.html', 'gallery.html', 'manual.html'):
            if visible(some, page)[0] == 0: fail(f'{page}: checker links should be visible while a slot is missing')
            if visible(zero, page)[0] != 0: fail(f'{page}: checker links should be hidden when nothing is missing')
        if 'retired' not in visible(zero, 'photo-checker.html')[1]: fail('photo-checker.html should show the retired notice when nothing is missing')
        if 'Photo Checker' not in visible(some, 'photo-checker.html')[1]: fail('photo-checker.html should stay available while a slot is missing')
        b.close()
finally: srv.terminate()
print('PHOTO GATE CHECKS FAILED' if fails else 'ALL PHOTO GATE CHECKS PASSED'); sys.exit(1 if fails else 0)
