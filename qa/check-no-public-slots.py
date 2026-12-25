#!/usr/bin/env python3
"""T8cn zero-leak gate. Visitors must never see "Slot: <file>.jpg", "Photo context"/"Brief:" labels or any raw .jpg/.jpeg file name.
Static half: no public .js/.html/.css (everything except the Photo Checker files) may contain those label strings, and the brief
helper (lll-photo-brief.js) may only be loaded by photo-checker.html.  Runtime half: qa/check-no-public-slots-dom.js loads every public
page + opens cards/modals in a real browser and scans the rendered text and tooltips.  Exit 1 on any hit.  Usage: [--static-only] [pages...]"""
import os, re, sys, subprocess, time, socket
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
ALLOW = {'photo-checker.html','photo-checker.js','photo-checker.css','lll-photo-brief.js','photo-checker-manifest.json','photo-unlinked-data.js','lll-slot-paths.js','photo-checker-data.js','photo-checker-manifest.js'}
PAT = re.compile(r'((?<![\w.-])Slot\s*:|Photo\s+[Cc]ontext|Photo\s+[Bb]rief|PHOTO\s+SLOT|(?:Photo|photo)\s+slot\s*:|<dt>Photo slot|(?<![\w.-])Brief\s*:|class="[^"]*\blll-brief\b|mya-brief)')
bad = []
for dp, dn, fn in os.walk('.'):
    dn[:] = [d for d in dn if d not in ('qa','node_modules','.git','__pycache__')]
    for f in fn:
        if f in ALLOW or not f.endswith(('.js','.html','.css')): continue
        t = open(os.path.join(dp,f), encoding='utf8', errors='ignore').read()
        for i, line in enumerate(t.split('\n'), 1):
            m = PAT.search(line)
            if m and not re.match(r'\s*(/\*|//)', line): bad.append((os.path.join(dp,f)[2:], i, m.group(0), line.strip()[:110]))
for f in os.listdir('.'):
    if f.endswith(('.html','.js')) and f not in ALLOW and 'lll-photo-brief' in open(f,encoding='utf8',errors='ignore').read() and not re.search(r'^\s*(/\*|//)', '', re.M):
        for i,l in enumerate(open(f,encoding='utf8',errors='ignore').read().split('\n'),1):
            if 'lll-photo-brief' in l and not l.strip().startswith(('/*','//')): bad.append((f,i,'loads lll-photo-brief.js',l.strip()[:110]))
for b in bad: print('  STATIC LEAK', *b)
print('static leaks:', len(bad))
rc = 1 if bad else 0
if '--static-only' not in sys.argv:
    s = socket.socket(); s.bind(('127.0.0.1',0)); port = s.getsockname()[1]; s.close()
    srv = subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.2)
    try:
        env = dict(os.environ); 
        if 'NODE_PATH' not in env: env['NODE_PATH'] = subprocess.run(['npm','root','-g'],capture_output=True,text=True).stdout.strip()
        pages = [a for a in sys.argv[1:] if not a.startswith('--')] or sorted(f for f in os.listdir('.') if f.endswith('.html') and f not in ('photo-checker.html','404.html'))
        # three independent parts at once: one browser took more than ten minutes for the whole site
        jobs = [subprocess.Popen(['node','qa/check-no-public-slots-dom.js',str(port)]+pages[i::3], env=env) for i in range(3) if pages[i::3]]
        for j in jobs: rc = max(rc, 1 if j.wait() else 0)
    finally: srv.terminate()
print('NO-PUBLIC-SLOTS:', 'FAIL' if rc else 'OK'); sys.exit(rc)
