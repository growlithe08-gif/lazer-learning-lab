"""Single-subject photo captions: no '(left)/(right)' split captions, no collages.
Rewrites history figure captions (per-person `captions` map) and thanks-item captions in notes-<cc>.js.
Items that had no `people` get people=[title] so the slot name is short and stable; the old caption-derived name is kept as `legacyFile`."""
import glob, json, re, unicodedata
LR = re.compile(r'\((left|right)\)', re.I)
def slug(s):
    raw = re.sub(r'[^a-z0-9]+', '-', re.sub(r'[̀-ͯ]', '', unicodedata.normalize('NFD', str(s))).lower()).strip('-')
    if len(raw) <= 160: return raw
    h = 5381
    for ch in raw: h = ((h << 5) + h + ord(ch)) & 0xFFFFFFFF
    def b36(n):
        d = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
        while n: o = d[n % 36] + o; n //= 36
        return o or '0'
    return raw[:150] + '-' + b36(h)
GENERIC_B = re.compile(r'^(an example of|the contribution|in practice)', re.I)
pa = re.compile(r'^(?P<a>.+?) \(left\)(?P<ad>[^;]*?);\s*(?P<b>.+?) \(right\)(?P<bd>.*)$')
pb = re.compile(r'^(?P<a>.+?) \(left\) and (?P<b>.+?) \(right\)(?P<tail>.*)$')
def cap_first(s): s = s.strip(); return s[:1].upper() + s[1:]
def clean_tail(t):
    t = t.strip().lstrip(',').strip()
    t = re.sub(r'^(illustrating|showing how|showing|demonstrating|representing|reflecting)\s+', lambda m: m.group(1) + ' ', t)
    return t.rstrip('.')
def split_parts(cap):
    m = pb.match(cap)
    if m: return m['a'].strip(), '', m['b'].strip(), m['tail'].strip().lstrip('.').strip()
    m = pa.match(cap)
    if m: return m['a'].strip(), m['ad'].strip().lstrip(',').strip(), m['b'].strip(), m['bd'].strip()
    return None
def for_person(p, cap):
    """one-subject caption for the person p (history figures)"""
    sp = split_parts(cap)
    if not sp: return p
    a, ad, b, bd = sp
    last = p.split()[-1]
    if p in a or last in a: return a + (', ' + ad if ad else '')
    if p in b or last in b: return b
    return p
def for_thanks(it):
    cap = it['caption']; sp = split_parts(cap)
    title = it.get('title', ''); tag = (it.get('tagline') or '').strip().rstrip('.')
    people = it.get('people') or []
    if sp:
        a, ad, b, bd = sp
        if people:
            p = people[0]; last = p.split()[-1]
            if p in a or last in a: return a + (', ' + ad if ad else '')
        if not GENERIC_B.match(b) and ' ' in b:
            tail = clean_tail(bd)
            return cap_first(b) + (', ' + tail if tail and not tail.lower().startswith(('an ', 'a ')) or tail else '')
    # generic: the contribution itself is the single subject
    return f"{title}" + (f" — {cap_first(tag)}" if tag and tag.lower() != title.lower() else '')
stats = {'hist': 0, 'thanks': 0, 'pinned': 0}
for fn in sorted(glob.glob('notes-*.js')):
    s = open(fn, encoding='utf8').read(); i = s.index('{'); j = s.rindex('}') + 1
    d = json.loads(s[i:j]); changed = False; code = d['code']
    for b in d.get('history', {}).get('blocks', []):
        f = b.get('figure')
        if f and LR.search(f.get('caption', '')):
            f['captions'] = {p: for_person(p, f['caption']) for p in f.get('people', [])}
            f['caption'] = f['captions'][f['people'][0]] if f.get('people') else re.sub(r'\s*\((left|right)\)', '', f['caption'])
            stats['hist'] += 1; changed = True
    for it in d.get('thanks', {}).get('items', []):
        if it.get('caption') and LR.search(it['caption']):
            old = f"notes-{code}-{slug((it.get('people') or [it['caption']]) and ' '.join(it.get('people') or [it['caption']]))}.jpg"
            if not it.get('people'):
                it['legacyFile'] = old; it['people'] = [it['title']]; stats['pinned'] += 1
            it['caption'] = for_thanks(it); stats['thanks'] += 1; changed = True
    if changed: open(fn, 'w', encoding='utf8').write(s[:i] + json.dumps(d, ensure_ascii=False, indent=0) + s[j:])
print(stats)
