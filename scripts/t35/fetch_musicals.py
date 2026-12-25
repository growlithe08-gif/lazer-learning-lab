"""T36: the plot, musical-number and production sections of the 93 musicals' English Wikipedia articles, one slow request at a time.
Usage: python3 scripts/t35/fetch_musicals.py list.json outdir    (list: [[id, title, wikipedia url]]; resumes)"""
import json, os, re, sys, time, urllib.parse, urllib.request
UA = {'User-Agent': 'LLL-research-bot/1.0 (educational)'}; out = sys.argv[2]; os.makedirs(out, exist_ok=True)
for i, title, url in json.load(open(sys.argv[1])):
    f = '%s/%s.txt' % (out, i)
    if os.path.exists(f): continue
    a = urllib.parse.unquote(url.split('/wiki/')[-1]).split('#')[0]
    for n in range(6):
        try:
            t = urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/index.php?action=raw&title=' + urllib.parse.quote(a), headers=UA), timeout=60).read().decode('utf-8')
            m = re.match(r'#REDIRECT\s*\[\[([^\]|#]+)', t, re.I)
            if m: a = m.group(1); time.sleep(8); continue
            open(f, 'w', encoding='utf-8').write(a + '\n' + t); print(i, len(t), flush=True); break
        except Exception as e: print(i, 'err', str(e)[:80], flush=True); time.sleep(65)
    time.sleep(9)
print('done')
