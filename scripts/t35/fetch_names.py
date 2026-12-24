"""T35: read the infobox name fields (birth or legal name, ring names, nicknames) of the people in our sports and music files from English Wikipedia.
Usage: python3 scripts/t35/fetch_names.py titles.txt out.jsonl   (one title per line; resumes)"""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
UA = {'User-Agent': 'LLL-research-bot/1.0 (educational)'}
KEYS = ('birth_name', 'birthname', 'realname', 'real_name', 'full_name', 'fullname', 'names', 'ring_names', 'ring name', 'nickname', 'nicknames', 'other_names', 'othername', 'alias', 'also_known_as', 'name')
def infobox(t):
    i = re.search(r'\{\{\s*[Ii]nfobox', t)
    if not i: return ''
    d, j = 0, i.start()
    while j < len(t):
        if t.startswith('{{', j): d += 1; j += 2; continue
        if t.startswith('}}', j):
            d -= 1; j += 2
            if d == 0: return t[i.start():j]
            continue
        j += 1
    return t[i.start():]
def fields(box):
    out, depth, cur = {}, 0, ''
    parts, k = [], 0
    while k < len(box):
        two = box[k:k+2]
        if two in ('{{', '[['): depth += 1; cur += two; k += 2; continue
        if two in ('}}', ']]'): depth -= 1; cur += two; k += 2; continue
        if box[k] == '|' and depth == 1: parts.append(cur); cur = ''; k += 1; continue
        cur += box[k]; k += 1
    parts.append(cur)
    kind = re.sub(r'<!--.*?-->', '', parts[0], flags=re.S).strip('{ \n').lower()
    for p in parts[1:]:
        if '=' in p:
            a, b = p.split('=', 1); a = a.strip().lower()
            if a in KEYS and b.strip(): out[a] = b.strip()
    return kind, out
def main(src, dst):
    """One article at a time (lead section only), about one every two and a half seconds; waits 65 s whenever the site says 429."""
    done = set()
    if os.path.exists(dst): done = {json.loads(l)['q'] for l in open(dst, encoding='utf-8')}
    todo = [t for t in dict.fromkeys(x.strip() for x in open(src, encoding='utf-8')) if t and t not in done]; print('todo', len(todo), flush=True)
    f = open(dst, 'a', encoding='utf-8')
    for n, t in enumerate(todo):
        title, c = t, ''
        for a in range(12):
            try:
                c = urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/index.php?action=raw&section=0&title=' + urllib.parse.quote(title.replace(' ', '_')), headers=UA), timeout=40).read().decode('utf-8', 'replace')
                r = re.match(r'\s*#redirect\s*\[\[([^\]|#]+)', c, re.I)
                if r and title == t: title = r.group(1).strip(); time.sleep(1.5); continue
                break
            except urllib.error.HTTPError as e:
                if e.code == 404: c = ''; break
                print('err', e, flush=True); time.sleep(65 if e.code == 429 else 10)
            except Exception as e: print('err', e, flush=True); time.sleep(10)
        rec = {'q': t, 't': title.replace('_', ' ')}
        if c:
            box = infobox(c)
            if box: rec['k'], rec['f'] = fields(box)
            l = re.search(r"'''(.{2,120}?)'''", c); rec['lead'] = l.group(1) if l else ''; rec['dis'] = bool(re.search(r'\{\{\s*(disambig|hndis|human name disambig)', c, re.I))
        f.write(json.dumps(rec, ensure_ascii=False) + '\n'); f.flush(); time.sleep(2.5)
        if n % 100 == 99: print(n + 1, flush=True)
    print('done', flush=True)
main(sys.argv[1], sys.argv[2])
