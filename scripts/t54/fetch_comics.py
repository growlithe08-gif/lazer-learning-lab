"""Facts for the entries in scripts/t54/comics/*.txt: article openings (qa/comics/leads.json, not in git) and Wikidata (qa/comics/facts.json). Run again to fill gaps: python3 scripts/t54/fetch_comics.py [files ...]"""
import json, os, sys, time, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.argv, ARG = sys.argv[:1], sys.argv[1:]
from harvest_comics import sparql, details
import importlib.util
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'leads_comics.py'), encoding='utf8').read().split('\nfor job in')[0]; exec(compile(src, 'leads', 'exec'))
def titles(files):
    T = []
    for f in files:
        for l in open(f, encoding='utf8'):
            l = l.rstrip('\n')
            if not l or l[0] in '#-': continue
            p = l.split('|'); t = p[1] if p[0] == 'S' else p[0]
            if t not in T: T.append(t)
    return T
def load(f): return json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}
if __name__ == '__main__':
    T = titles([ 'scripts/t54/comics/%s.txt' % a for a in ARG] or sorted(glob.glob('scripts/t54/comics/*.txt'))); F = load('qa/comics/facts.json'); L = load('qa/comics/leads.json'); print(len(T), 'titles')
    for f in glob.glob('qa/comics/lead-*.json'):
        for o in load(f).values(): L.setdefault(o['title'], o)
    need = [t for t in T if t not in F]
    for s in range(0, len(need), 80):
        c = need[s:s + 80]; m = {x['t']: x['i'] for x in sparql('SELECT ?t ?i WHERE { VALUES ?t { %s } ?a schema:name ?t ; schema:isPartOf <https://en.wikipedia.org/> ; schema:about ?i }' % ' '.join(json.dumps(t, ensure_ascii=False) + '@en' for t in c)) or []}
        D = details(sorted(set(m.values()))) if m else {}
        for t in c:
            if t in m: F[t] = dict(D.get(m[t], {}), id=m[t])
        json.dump(F, open('qa/comics/facts.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    print('no Wikidata item under this title:', [t for t in T if t not in F], flush=True)
    if os.environ.get('FACTS'): sys.exit()
    need = [t for t in T if t not in L]; print(len(need), 'openings to read', flush=True)
    for s in range(0, len(need), 50):
        c = need[s:s + 50]; r = api(dict(action='query', prop='revisions', rvprop='content', rvslots='main', rvsection=0, redirects=1, format='json', formatversion=2, titles='|'.join(c)))['query']; mp = {}
        for k in ('normalized', 'redirects'):
            for n in r.get(k, []): mp[n['from']] = (n['to'], n.get('tofragment'))
        G = {p['title']: p['revisions'][0]['slots']['main']['content'] for p in r['pages'] if p.get('revisions')}
        for t in c:
            n, fr = mp.get(t, (t, None)); n2, fr2 = mp.get(n, (n, None)); fr = fr2 or fr; n = n2
            if n in G: B, x = split(G[n]); L[t] = {'title': n, 'frag': fr, 'box': B, 'lead': x}
            else: L[t] = {'title': None}
        json.dump(L, open('qa/comics/leads.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0); print('openings', len(L), flush=True); time.sleep(20)
    print('missing pages:', [t for t in T if L.get(t, {}).get('title') is None]); print('redirected:', [(t, L[t]['title'], L[t].get('frag')) for t in T if L[t].get('title') and L[t]['title'] != t], flush=True); print('FETCHED')
