"""Opening section (fact box and first paragraphs) of the articles behind qa/comics/raw-*.json, up to 50 per request, into qa/comics/lead-<job>.json. Waits 63 s on a 429. Run: python3 scripts/t54/leads_comics.py <job> ..."""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')); UA = {'User-Agent': 'museum-reader/1.0'}
def api(q):
    for i in range(60):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(q), headers=UA), timeout=90))
        except urllib.error.HTTPError as e: print(e.code, flush=True); time.sleep(63)
        except Exception as e: print(str(e)[:90], flush=True); time.sleep(15)
def clean(t):
    t = re.sub(r'<ref[^>/]*/>|<ref.*?</ref>|<!--.*?-->', '', t, flags=re.S); t = re.sub(r'\[\[(?:File|Image):[^\]]*(?:\[\[[^\]]*\]\][^\]]*)*\]\]', '', t); t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t); return t.replace("'''", '').replace("''", '').replace('&nbsp;', ' ')
def split(t):
    """fact box fields and the plain opening"""
    t = clean(t); B = {}; m = re.search(r'\{\{\s*Infobox', t, re.I)
    if m:
        d = 0; i = m.start(); j = i
        while j < len(t) - 1:
            if t[j:j + 2] == '{{': d += 1; j += 2; continue
            if t[j:j + 2] == '}}':
                d -= 1; j += 2
                if not d: break
                continue
            j += 1
        for f in re.split(r'\n\s*\|', t[i:j]):
            if '=' in f:
                k, v = f.split('=', 1); k = k.strip().lower(); v = re.sub(r'\{\{(?:unbulleted list|ubl|plainlist|nowrap|small|flatlist|start date|end date)\s*\|?', '', v, flags=re.I); v = re.sub(r'[{}]|<[^>]+>', ' ', v); v = re.sub(r'\s+', ' ', v.replace('|', ', ').replace('*', ', ')).strip(' ,')
                if v and len(k) < 24 and k not in ('image', 'caption', 'imagesize', 'image_size', 'alt', 'color', 'colour', 'sortkey', 'cat', 'subcat', 'addcharcat', 'hero', 'villain', 'title', 'converted', 'italic title'): B[k] = v[:500]
        t = t[:i] + t[j:]
    for _ in range(4): t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'<[^>]+>', '', t); return B, re.sub(r'\n{2,}', '\n', t).strip()[:1800]
for job in sys.argv[1:]:
    R = json.load(open('qa/comics/raw-%s.json' % job, encoding='utf8')); F = 'qa/comics/lead-%s.json' % job; O = json.load(open(F, encoding='utf8')) if os.path.exists(F) else {}
    T = {o['wp']: i for i, o in R.items() if o.get('wp') and i not in O}; L = list(T)
    for s in range(0, len(L), 50):
        q = dict(action='query', prop='revisions', rvprop='content', rvslots='main', rvsection=0, redirects=1, format='json', formatversion=2, titles='|'.join(L[s:s + 50])); r = api(q)['query']; mp = {}
        for k in ('normalized', 'redirects'):
            for n in r.get(k, []): mp[n['from']] = n['to']
        G = {p['title']: p['revisions'][0]['slots']['main']['content'] for p in r['pages'] if p.get('revisions')}
        for t in L[s:s + 50]:
            n = mp.get(t, t); n = mp.get(n, n)
            if n in G: B, x = split(G[n]); O[T[t]] = {'title': n, 'box': B, 'lead': x}
        json.dump(O, open(F, 'w', encoding='utf8'), ensure_ascii=False, indent=0); print(job, len(O), flush=True); time.sleep(6)
    print(job, 'done', len(O), 'of', len(R), flush=True)
