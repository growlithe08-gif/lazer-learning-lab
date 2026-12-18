"""Build qa/iucn-wikipedia.json from fetched Wikipedia wikitext (scratch JSON: {query: {title, text}}).
Only IUCN 3.1 taxobox statuses that carry a {{cite iucn}} reference are kept; the edition is the assessment year
named in that citation. usage: parse-iucn-wikipedia.py wikitext.json names.txt"""
import json, re, sys
CAT = {'LC': 'Least Concern', 'NT': 'Near Threatened', 'VU': 'Vulnerable', 'EN': 'Endangered', 'CR': 'Critically Endangered',
       'DD': 'Data Deficient', 'EW': 'Extinct in the Wild', 'EX': 'Extinct'}
db = json.load(open(sys.argv[1])); names = [l.strip() for l in open(sys.argv[2]) if l.strip()]
out = {}; why = {}
def field(t, k):
    m = re.search(r'\|\s*' + k + r'\s*=\s*([^\n|]*)', t); return m.group(1).strip() if m else ''
for sc in names:
    e = db.get(sc)
    if not e or not e.get('text'): why[sc] = 'no article'; continue
    t = e['text']
    box = re.search(r'\{\{\s*(?:Speciesbox|Taxobox|Automatic taxobox|Subspeciesbox|Infraspeciesbox)(.*?)\n\}\}', t, re.S | re.I)
    if not box: why[sc] = 'no taxobox'; continue
    b = re.sub(r'<!--.*?-->', '', box.group(1), flags=re.S); st = field(b, 'status').upper(); sys_ = field(b, 'status_system').upper().replace(' ', '')
    if st not in CAT: why[sc] = 'no status ' + st; continue
    if sys_ != 'IUCN3.1': why[sc] = 'system ' + sys_; continue
    ref = re.search(r'\|\s*status_ref\s*=(.*?)(?=\n\s*\||\n\}\})', b, re.S)
    ref = ref.group(1) if ref else ''
    cite = re.search(r'\{\{\s*cite iucn(.*?)\}\}', ref, re.S | re.I)
    if not cite:
        c2 = re.search(r'\{\{\s*cite (?:web|journal)(.*?)\}\}', ref, re.S | re.I)
        if c2 and re.search(r'iucnredlist\.org|IUCN Red List of Threatened Species', c2.group(1), re.I): cite = c2
    if not cite: why[sc] = 'no IUCN citation'; continue
    y = re.search(r'\|\s*(?:year|date)\s*=\s*(\d{4})', cite.group(1)) or re.search(r'\|\s*volume\s*=\s*(\d{4})', cite.group(1))
    if not y: why[sc] = 'citation without year'; continue
    vol = re.search(r'\|\s*volume\s*=\s*(\d{4}(?:\.\d)?)', cite.group(1))
    ed = 'The IUCN Red List of Threatened Species ' + vol.group(1) if vol else 'The IUCN Red List of Threatened Species, assessment published ' + y.group(1)
    out[sc] = [CAT[st], ed, e['title']]
json.dump(out, open('qa/iucn-wikipedia.json', 'w'), ensure_ascii=False, indent=0, sort_keys=True)
import collections
print('sourced', len(out), 'of', len(names)); print(collections.Counter(' '.join(v.split(' ')[:2]) for v in why.values()))
