"""Transcribe fighter specifications from each aircraft's own Wikipedia article ({{Aircraft specs}} or the older
{{Aircraft specifications}} template) into qa/lists/specs-fighters-wp.tsv. Only values the article states are kept;
units are converted only from the article's own figures. usage: parse-fighter-specs.py wikitext.json fighter_titles.json"""
import json, re, sys
db = json.load(open(sys.argv[1])); titles = json.load(open(sys.argv[2]))
def clean(v):
    v = re.sub(r'<ref[^>]*/>|<ref.*?</ref>', '', v, flags=re.S); v = re.sub(r'<!--.*?-->', '', v, flags=re.S)
    v = re.sub(r'\{\{\s*(?:convert|cvt)\s*\|([\d.,]+)\|([^|}]+)[^}]*\}\}', r'\1 \2', v, flags=re.I)
    v = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]+)\]\]', r'\1', v); v = re.sub(r'\{\{[^{}]*\}\}', '', v)
    v = re.sub(r"<br\s*/?>", '; ', v); v = re.sub(r'<[^>]+>', '', v); v = v.replace("'''", '').replace("''", '')
    return re.sub(r'\s+', ' ', v).strip(' ;,')
def params(block):
    out = {}; depth = 0; cur = ''; parts = []
    for ch in block:
        if ch in '{[': depth += 1
        elif ch in '}]': depth -= 1
        if ch == '|' and depth == 0: parts.append(cur); cur = ''
        else: cur += ch
    parts.append(cur)
    for p in parts:
        if '=' in p: k, v = p.split('=', 1); out[k.strip().lower()] = v.strip()
    return out
def tmpl(t, names):
    m = re.search(r'\{\{\s*(?:' + names + r')\s*\n?\|', t, re.I)
    if not m: return None
    i = m.start(); depth = 0
    for j in range(i, len(t) - 1):
        if t[j:j + 2] == '{{': depth += 1
        elif t[j:j + 2] == '}}':
            depth -= 1
            if depth == 0: return t[m.end() - 1:j]
    return None
def num(v):
    m = re.search(r'([\d][\d,]*(?:\.\d+)?)', v or ''); return float(m.group(1).replace(',', '')) if m else None
def fmt(x): return '{:,}'.format(int(round(x)))
rows = []; stats = {'no article': 0, 'no specs': 0, 'ok': 0}
for name, title in titles.items():
    e = db.get(title)
    if not e or not e.get('text'): stats['no article'] += 1; continue
    t = e['text']; b = tmpl(t, 'Aircraft specs'); old = False
    if b is None: b = tmpl(t, 'Aircraft specifications'); old = True
    if b is None: stats['no specs'] += 1; continue
    P = {k: clean(v) for k, v in params(b).items()}
    g = lambda *ks: next((P[k] for k in ks if P.get(k)), '')
    if not old:
        n = g('eng1 number'); en = g('eng1 name'); ty = g('eng1 type')
        pw = (g('eng1 hp') and g('eng1 hp') + ' hp') or (g('eng1 kw') and g('eng1 kw') + ' kW') or (g('eng1 lbf-ab') and g('eng1 lbf-ab') + ' lbf with afterburner') or (g('eng1 lbf') and g('eng1 lbf') + ' lbf thrust') or (g('eng1 kn') and g('eng1 kn') + ' kN thrust')
        power = ((n + ' × ') if n else '') + ' '.join(x for x in (en, ty) if x) + (', ' + pw if pw else '') if (en or ty) else ''
        sp = num(g('max speed kmh')); sp = sp or (num(g('max speed mph')) and num(g('max speed mph')) * 1.609344) or (num(g('max speed kts')) and num(g('max speed kts')) * 1.852)
        speed = fmt(sp) + ' km/h' if sp else ''
        if g('max speed mach') and speed: speed += ' (Mach ' + g('max speed mach') + ')'
        rg = num(g('range km')) or (num(g('range miles')) and num(g('range miles')) * 1.609344) or (num(g('range nmi')) and num(g('range nmi')) * 1.852)
        rng = fmt(rg) + ' km' if rg else ''
        if not rng:
            cr = num(g('combat range km')); rng = fmt(cr) + ' km combat radius' if cr else ''
        cl = num(g('ceiling m')) or (num(g('ceiling ft')) and num(g('ceiling ft')) * 0.3048)
        ceil = fmt(cl) + ' m' if cl else ''
        arm = '; '.join(x for x in (g('guns'), g('rockets'), g('missiles'), g('bombs')) if x)
    else:
        power = ' '.join(x for x in (g('number of props', 'number of jets'), g('engine (prop)', 'engine (jet)')) if x); pv = g('power main', 'thrust main')
        if pv: power += ', ' + pv
        speed = g('max speed main'); rng = g('range main'); ceil = g('ceiling main'); arm = '; '.join(x for x in (g('guns'), g('rockets'), g('missiles'), g('bombs')) if x)
    vals = [power, speed, rng, ceil, arm]
    vals = [re.sub(r'\s*\|.*', '', v)[:160] for v in vals]
    if sum(1 for v in vals if v) < 2: stats['no specs'] += 1; continue
    stats['ok'] += 1; rows.append('|'.join([name] + vals + [title]))
open('qa/lists/specs-fighters-wp.tsv', 'w', encoding='utf-8').write('\n'.join(sorted(rows)) + '\n')
print(stats)
