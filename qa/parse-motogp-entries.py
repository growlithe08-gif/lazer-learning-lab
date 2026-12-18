"""T18: parse the premier-class "Teams and riders" entry table of Wikipedia season articles
(fetched with Special:Export) into [{team, make, rider, no, rounds}]. Usage: parse-motogp-entries.py wp.json [...] > out.json"""
import json, re, sys

def txt(v):
    v = re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', v, flags=re.S)
    v = re.sub(r'<br\s*/?>', ' / ', v, flags=re.I)
    v = re.sub(r'\[\[(?:File|Image):(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]', '', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:flagicon|flag)[^}]*\}\}', '', v, flags=re.I)
    v = re.sub(r'\{\{\s*(?:nowrap|tooltip)\s*\|([^|}]*)[^}]*\}\}', r'\1', v, flags=re.I)
    v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]+)\]\]', r'\1', v)
    v = re.sub(r'<[^>]+>', '', v).replace("'''", '').replace("''", '')
    v = v.replace('[[', '').replace(']]', '')
    return re.sub(r'\s+', ' ', v).strip(' /')

def split_attr(line):
    depth = 0
    for i, ch in enumerate(line):
        if ch in '[{': depth += 1
        elif ch in ']}': depth -= 1
        elif ch == '|' and depth == 0:
            left = line[:i]
            if '=' in left and '[[' not in left and '{{' not in left: return left, line[i + 1:]
            return '', line
    return '', line

def cell(line):
    line = line[1:].strip() if line[:1] in '|!' else line.strip()
    attrs, val = split_attr(line)
    rs = re.search(r'rowspan\s*=\s*"?(\d+)', attrs); cs = re.search(r'colspan\s*=\s*"?(\d+)', attrs)
    return txt(val), int(rs.group(1)) if rs else 1, int(cs.group(1)) if cs else 1

def row_cells(row):
    out = []
    for l in row.split('\n'):
        if not l.startswith(('|', '!')) or l.startswith(('|}', '|-', '|+')): continue
        if '||' in l or '!!' in l:
            parts = re.split(r'\|\||!!', l[1:]); parts = [l[0] + x for x in parts]
        else: parts = [l]
        for p in parts:
            v, rs, cs = cell(p)
            for _ in range(cs): out.append((v, rs))
    return out

def parse(t):
    i = re.search(r'==+\s*MotoGP (?:class )?participants\s*==+', t) or re.search(r'==+\s*(?:Teams and riders|Entry list|Participants)\s*==+', t)
    if not i: return None
    rows = hi = None
    for tb in list(re.finditer(r'\{\|\s*class="?wikitable.*?\n\|\}', t[i.end():], re.S))[:4]:
        rr = tb.group(0).split('\n|-')
        h = next((k for k, r in enumerate(rr) if re.search(r'^!.*Rider', r, re.M) and re.search(r'^!.*Round', r, re.M)), None)
        if h is not None: rows, hi = rr, h; break
    if rows is None: return None
    hdr = [v.lower() for v, _ in row_cells(rows[hi])]
    def col(*names):
        for n in names:
            for k, h in enumerate(hdr):
                if h.startswith(n): return k
        return None
    ci = {'team': col('team'), 'make': col('constructor', 'manufacturer'), 'no': col('no', 'bike'), 'rider': col('rider'), 'rounds': col('round')}
    if None in (ci['team'], ci['rider'], ci['rounds']): return None
    n = len(hdr); carry = [None] * n; out = []
    for row in rows[hi + 1:]:
        cells = row_cells(row)
        if len(cells) == 1 and not carry[0]: continue
        vals = [None] * n; k = 0
        for c in range(n):
            if carry[c] and carry[c][1] > 0:
                vals[c] = carry[c][0]; carry[c] = (carry[c][0], carry[c][1] - 1); continue
            if k < len(cells):
                v, rs = cells[k]; k += 1; vals[c] = v
                carry[c] = (v, rs - 1) if rs > 1 else None
        if not vals[ci['rider']] or not vals[ci['rounds']]: continue
        e = {key: (vals[c] if c is not None else '') for key, c in ci.items()}
        if not re.fullmatch(r'(All|[\d–\-, ]+)', e['rounds'].strip()): continue
        out.append(e)
    return out

res = {}
for f in sys.argv[1:]:
    for title, v in json.load(open(f)).items():
        t = v if isinstance(v, str) else (v.get('text') or '')
        if not t: continue
        y = re.match(r'(\d{4})', title)
        if y: res[y.group(1)] = {'title': title, 'entries': parse(t)}
json.dump(res, sys.stdout, ensure_ascii=False, indent=0)
