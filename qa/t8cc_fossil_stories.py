#!/usr/bin/env python3
"""T8cc: compose a 2-3 sentence field story for every FOSSILS entry from the entry's OWN fields
(period, age, group, discoverer, year, site, fact) plus one general-knowledge scene line per geological period.
Nothing is added about an individual specimen beyond what its entry already records.
Writes qa/t8cc_fossil_stories.json and appends FOSSIL_STORIES to data.js (idempotent)."""
import json, re, hashlib, os
F = json.load(open('/tmp/fossils.json'))
SCENE = [  # (regex on period, scene clause) - general, widely taught context only
 (r'^Ediacaran', 'when the oldest large, soft-bodied animals were drifting across shallow seabeds'),
 (r'Cambrian', 'when the seas were filling with the first hard-shelled animals'),
 (r'Silurian', 'when life was spreading from the sea toward the shore'),
 (r'Devonian', 'in the age of fishes, when the first four-limbed animals were testing the shoreline'),
 (r'Carboniferous', 'when vast swampy forests laid down the coal beds of later ages'),
 (r'Permian', 'when the continents were crowding together into the supercontinent Pangaea'),
 (r'Triassic', 'when the first dinosaurs and the earliest mammals were appearing'),
 (r'Jurassic', 'when dinosaurs dominated the land and great reptiles patrolled warm seas'),
 (r'Cretaceous', 'when flowering plants were spreading and dinosaurs were at their most varied'),
 (r'Paleocene|Eocene', 'when mammals were spreading into the world the big dinosaurs had left'),
 (r'Oligocene|Miocene', 'when grasslands were spreading and mammals were diversifying'),
 (r'Pliocene', 'when the climate was cooling toward the ice ages'),
 (r'Pleistocene', 'during the ice ages, when glaciers advanced and retreated across the north'),
]
SPAN = re.compile(r' to |–|\(|lineage|some argue', re.I)
VERB = {'Marine Reptile': 'swam', 'Prehistoric Fish': 'swam', 'Pterosaur': 'flew', 'Prehistoric Plant': 'grew'}
def h(s): return int(hashlib.md5(s.encode()).hexdigest(), 16)
def clean(s): return re.sub(r'\s+', ' ', s).strip()
def cap(s): return s[:1].upper() + s[1:]
def end(s): s = s.strip(); return s if s[-1:] in '.!?' else s + '.'
def scene(p):
    if SPAN.search(p): return ''
    for rx, t in SCENE:
        if re.search(rx, p): return t
    return ''
def age(f):
    m, n, v = f['mya'].strip(), f['name'], VERB.get(f['group'], 'lived')
    if not m or 'Not yet' in m: return None
    if m.startswith('lineage'): return f"{n} belongs to a lineage that is {m[len('lineage '):]}", True
    if m.startswith('extinct'): return f"{n} {v} until it died out {m[len('extinct '):]}", True
    if m.startswith('until'): return f"{n} {v} {m}", True
    return f"{n} {v} {m}", False
def story(i, f):
    n, p, sc = f['name'], f['period'], None
    a = age(f); out = []
    sc = scene(p)
    if a:
        base, special = a
        if special or not p: s1 = base + (', ' + sc if sc else '') + '.'
        else:
            frames = [f"{base}, in the {p}" , f"In the {p}, {base[0].lower()+base[1:] if base.startswith(n) is False else base}", f"{base} during the {p}", f"{base}, deep in the {p}"]
            s1 = frames[h(f['id']) % 4] if h(f['id']) % 4 != 1 else frames[0]
            s1 = s1 + (', ' + sc if sc else '') + '.'
    else:
        s1 = f"{n} dates to the {p}" + (', ' + sc if sc else '') + '.'
    out.append(s1)
    disc, yr, site, fact = clean(f['discoveredBy']), clean(f['year']), clean(f['site']), end(clean(f['fact']))
    yr_ok = re.fullmatch(r'\d{4}', yr) is not None
    skip = yr_ok and yr in fact
    if not skip:
        none = re.match(r'^(unknown|not recorded|not yet|unknown collector)', disc, re.I) or not disc
        if none:
            when = f" (described {re.search(r'described (\d{4})', yr).group(1)})" if re.search(r'described (\d{4})', yr) else (f" in the {yr}" if re.fullmatch(r'\d{4}s', yr) else '')
            s2 = f"The finder was not recorded, but the trail leads to {site}{when}."
            if 'Not yet' in site or not site: s2 = ''
        else:
            d = disc[0].lower() + disc[1:] if re.match(r'^(Found|Spotted|First)', disc) is None and False else disc
            when = ('in ' + yr) if yr_ok else ('in the ' + yr if re.fullmatch(r'\d{4}s', yr) else ('(' + yr + ')' if yr and 'Not yet' not in yr else ''))
            if re.match(r'^(Found|Spotted|First|Excavat)', disc):
                s2 = f"{disc} {when} at {site}.".replace('  ', ' ')
            else:
                v = ['brought it to light', 'uncovered it', 'turned it up', 'recovered it'][h(f['id'] + 'v') % 4]
                s2 = f"{cap(disc)} {v} {when}, at {site}.".replace(' ,', ',').replace('  ', ' ')
            if 'Not yet' in site: s2 = s2.replace(', at Not yet sourced', '').replace(' at Not yet sourced', '')
        if s2: out.append(s2)
    out.append(fact)
    return ' '.join(out)
S = {f['id']: story(i, f) for i, f in enumerate(F)}
json.dump(S, open('/home/claude/pol/qa/t8cc_fossil_stories.json', 'w'), ensure_ascii=False, indent=0)
n2 = sum(1 for s in S.values() if len(re.findall(r'[.!?](?:\s|$)', s)) >= 2)
print(len(S), 'stories;', n2, 'have 2+ sentences; avg chars', sum(map(len, S.values())) // len(S))
for k in list(S)[:8] + ['patagotitan', 'java-man', 'coelacanth', 'dinornis']:
    if k in S: print('-', S[k])
