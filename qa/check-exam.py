#!/usr/bin/env python3
"""QA for the 50-question Scholar's Exam: bank integrity, 1/3/5 scoring (160 max), live counts, rank sync with the Study Room, resume.
Usage (from the site folder):   python3 qa/check-exam.py     Exit code 0 = all good."""
import subprocess, sys, time, os, re, json
from playwright.sync_api import sync_playwright
PORT = 8797
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fails = []
def fail(m): fails.append(m); print('  FAIL', m)
def rd(f): return open(os.path.join(root, f), encoding='utf-8').read()
html = rd('exam.html'); bank_src = rd('exam-bank.js')
if 'forms.gle' in html or 'forms.google' in html: fail('exam.html still links to a Google Form')
if re.search(r'\bT8[a-z]{1,3}\b', html + bank_src + rd('exam.js')): fail('internal build codename found in exam text')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    # independent counts
    jpg = len([m for m in re.findall(r'"([^"]+)"', rd('lll-image-index.js')) if re.search(r'\.jpe?g$', m, re.I)])
    slots = len(re.findall(r'"[^"]+"', rd('lll-slot-paths.js')))
    ptol = len(re.findall(r",'P'[,\]]", rd('constellation-data.js')))
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1100, 'height': 900}); pg = ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.goto(f'http://localhost:{PORT}/exam.html'); pg.wait_for_selector('#ex-menu:not([hidden])', timeout=10000)
        Q = pg.evaluate('window.LLL_EXAM_RUNTIME.questions')
        if len(Q) != 50: fail(f'expected 50 questions, got {len(Q)}')
        tiers = [sum(1 for q in Q if q['t'] == t) for t in (1, 2, 3)]
        if tiers != [10, 25, 15]: fail(f'tier sizes {tiers}')
        pts = {1: 1, 2: 3, 3: 5}; tot = sum(pts[q['t']] for q in Q)
        if tot != 160: fail(f'max score {tot}')
        for i, q in enumerate(Q):
            if [x['t'] for x in Q][i] != (1 if i < 10 else 2 if i < 35 else 3): fail(f'Q{i+1} is in the wrong tier')
            if len(set(q['o'])) != 4: fail(f'Q{i+1} needs four distinct options')
            if len(q['why']) < 25: fail(f'Q{i+1} has no explanation')
            if '{n}' in q['why'] or 'undefined' in q['q'] + q['why']: fail(f'Q{i+1} has an unfilled placeholder')
        txt = {q['q'][:30]: q['o'][0] for q in Q}
        def ans(prefix): return next(v for k, v in txt.items() if k.startswith(prefix))
        if ans('How many photograph slots') != f'{slots:,}': fail(f'slots answer {ans("How many photograph slots")} vs {slots}')
        if ans('How many .jpg curator') != str(jpg): fail(f'jpg answer vs {jpg}')
        if ans('How many of the Observatory') != str(ptol): fail(f'ptolemy answer vs {ptol}')
        if ans('How many sovereign') != '195': fail('countries answer')
        def run_all(correct):
            pg.goto(f'http://localhost:{PORT}/exam.html'); pg.wait_for_selector('#ex-menu:not([hidden])'); pg.click('#ex-start')
            for i, q in enumerate(Q):
                opts = pg.eval_on_selector_all('.ex-opt', 'e=>e.map(x=>x.textContent)')
                pick = q['o'][0] if correct else next(o for o in opts if o != q['o'][0])
                pg.click(f'.ex-opt:text-is("{pick}")'); pg.click('#ex-next')
            return pg.inner_text('#ex-result')
        r = run_all(False)
        if 'You scored 0 of 160' not in r: fail('all-wrong should score 0: ' + r[:60])
        r = run_all(True)
        if 'You scored 160 of 160' not in r or 'Grand Scholar' not in r: fail('all-right should score 160 / Grand Scholar: ' + r[:80])
        rk = pg.evaluate('window.LLL_EXAM.RANKS.map(r=>r[0]+":"+r[1])')
        if rk != ['0:Curious Beginner', '20:Knowledge Seeker', '40:Junior Scholar', '60:Dedicated Researcher', '80:Senior Scholar', '100:Master Scholar', '130:Grand Scholar']: fail(f'rank ladder {rk}')
        for sc, name in ((19, 'Curious Beginner'), (20, 'Knowledge Seeker'), (39, 'Knowledge Seeker'), (40, 'Junior Scholar'), (59, 'Junior Scholar'), (60, 'Dedicated Researcher'), (79, 'Dedicated Researcher'), (80, 'Senior Scholar'), (99, 'Senior Scholar'), (100, 'Master Scholar'), (129, 'Master Scholar'), (130, 'Grand Scholar'), (160, 'Grand Scholar')):
            got = pg.evaluate(f'window.LLL_EXAM.RANKS[window.LLL_EXAM.rank({sc})][1]')
            if got != name: fail(f'score {sc} should be {name}, got {got}')
        # study room sync
        pg.goto(f'http://localhost:{PORT}/study-room.html'); pg.wait_for_timeout(1500)
        sr = pg.inner_text('#sr-exam')
        if 'Grand Scholar' not in sr or '160 of 160' not in sr: fail('Study Room shelf out of sync: ' + sr.replace('\n', ' '))
        # resume
        pg.goto(f'http://localhost:{PORT}/exam.html'); pg.wait_for_selector('#ex-menu:not([hidden])'); pg.click('#ex-start')
        for q in Q[:3]: pg.click(f'.ex-opt:text-is("{q["o"][0]}")'); pg.click('#ex-next')
        pg.goto(f'http://localhost:{PORT}/exam.html'); pg.wait_for_selector('#ex-menu:not([hidden])')
        if pg.is_hidden('#ex-continue'): fail('resume button missing')
        else:
            pg.click('#ex-continue')
            if 'Question 4 of 50' not in pg.inner_text('#ex-count'): fail('resume did not return to question 4')
        # old-format state ignored
        pg.evaluate("localStorage.setItem('lll_explorer_v1',JSON.stringify({rooms:{exam:{points:999,best:7}}}))")
        pg.goto(f'http://localhost:{PORT}/exam.html'); pg.wait_for_selector('#ex-menu:not([hidden])')
        if pg.inner_text('#ex-points') != '0': fail('legacy exam state should be ignored')
        if errs: fail('page errors: ' + '; '.join(errs[:3]))
        b.close()
finally:
    srv.terminate()
print('EXAM CHECKS FAILED' if fails else 'ALL EXAM CHECKS PASSED'); sys.exit(1 if fails else 0)
