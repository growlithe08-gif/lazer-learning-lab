"""T33-P3 Wing 11 (Human Body, Mind & Medicine) rooms from English Wikipedia articles read through Firecrawl on
22 December 2026 and saved as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are
never typed in by hand."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def T(c):
    t = MT.text(c).replace('**', '')
    t = re.sub(r'\s*,(\s*,)+', ',', t); t = re.sub(r':\s*,', ':', t); t = re.sub(r'\s+([,.;:])', r'\1', t)
    return re.sub(r'\s+', ' ', t).strip(' ,')
def first(c):
    L = [l for x, l in MT.links(c) if l]; return L[0] if L else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 11, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def num(t):
    x = re.search(r'[\u2212-]?\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '').replace('\u2212', '-')) if x else None

# ---- Bones of the human skeleton (revision of 15 Dec 2026): the nested list, leaf counts must add up to 206
m = md('wp-list-of-bones-of-the-human-skeleton')
if m:
    def cnt(t):
        x = re.search(r'(\d+) (?:bones )?in total', t) or re.search(r'\((\d+)\)\s*$', t) or re.search(r'\((\d+)\)', t); return int(x.group(1)) if x else None
    def name(t): return re.sub(r'\s*\(.*$', '', re.sub(r'\s*-\s*12 pairs.*$', '', t)).strip()
    AX = {'Head', 'Chest (thorax)', 'Spine (vertebral column)'}
    rows = []
    for sec in re.split(r'\n### ', m[m.find('### Head'):m.find('## See also')])[0:]:
        head = sec.split('\n')[0].replace('### ', '').strip()
        items = []   # (depth, text)
        for l in sec.split('\n'):
            x = re.match(r'^( *)- (.*)$', l)
            if x: items.append((len(x.group(1)) // 2, T(x.group(2))))
        def walk(i, path):
            d, t = items[i]; kids = []; j = i + 1
            while j < len(items) and items[j][0] > d:
                if items[j][0] == d + 1: kids.append(j)
                j += 1
            c = cnt(t); kc = [cnt(items[k][1]) for k in kids]
            if kids and c is not None and all(v is not None for v in kc) and sum(kc) == c:
                for k in kids: walk(k, path + [name(t)])
            else:
                parts = '; '.join(items[k][1] for k in kids) or ', '.join(re.findall(r'\((sometimes[^)]*)\)', t))
                rows.append({'bone': name(t), 'region': head, 'group': ' \u203a '.join(path).replace('earbones', 'ear bones'), 'count': c, 'parts': parts,
                             'skel': 'Axial' if head in AX else 'Appendicular'})
        top = [k for k, (d, _) in enumerate(items) if d == 0]
        for k in top: walk(k, [])
    tot = sum(r['count'] for r in rows); ax = sum(r['count'] for r in rows if r['skel'] == 'Axial')
    assert tot == 206 and ax == 80, (tot, ax)
    hf = sum(r['count'] for r in rows if r['group'].startswith(('Hand', 'Foot')))
    room(spec('body-bones', 'The Bones of the Skeleton', 'All %d bones of the adult human skeleton as the English Wikipedia list counts them, region by region, from the skull to the toes.' % tot,
        'The adult skeleton in this list has 206 bones: 80 in the axial skeleton of the head, chest and spine, and 126 in the limbs and the girdles that hold them. The hands and feet alone hold %d of them. Infants are born with an estimated 270 bones, and many fuse as they grow.' % hf,
        'Every count comes from the English Wikipedia list of bones of the human skeleton (revision of 15 December 2026), read on %s. Each row gives the number of that bone in the whole body, both sides together. Where the list breaks a bone into parts that fuse, such as the three parts of the hip bone, the parts are shown on the bone\u2019s row and not counted again. The list notes that people may have more or fewer bones than the average, and that some sesamoid bones are counted while others are not.' % READ,
        [{'id': 'tr-bones', 'heading': 'Bones from head to toe', 'note': 'In the list\u2019s order. Type a bone or a region such as hand in the filter box.', 'sort': None,
          'cols': [{'k': 'bone', 'label': 'Bone'}, {'k': 'count', 'label': 'In the body', 'num': True, 'best': 'max'}, {'k': 'region', 'label': 'Region'}, {'k': 'group', 'label': 'Group'},
                   {'k': 'skel', 'label': 'Skeleton'}, {'k': 'parts', 'label': 'Parts and notes'}], 'rows': rows}],
        [('anatomy.html', 'Anatomy'), ('body-hormones.html', 'Hormones of the Body')], [WP('List of bones of the human skeleton')]))

# ---- Human hormones (revision of 24 Oct 2026)
m = md('wp-list-of-human-hormones')
if m:
    rows = []
    for a, b, kind in (('## Amine', '## Eicosanoid', 'Amine'), ('## Eicosanoid', '## Polypeptide', 'Eicosanoid'), ('## Polypeptide', '## Steroid', 'Peptide or protein'), ('## Steroid', '## References', 'Steroid')):
        for r in MT.rows(MT.section(m, a, b)):
            c = [T(x) for x in r]
            if len(c) != 9 or c[0] == 'SN': continue
            if kind == 'Steroid': abbr, sub = c[3], c[2]
            else: abbr, sub = c[2], ''
            rows.append({'name': c[1], 'wp': first(r[1]), 'abbr': abbr, 'kind': kind + (' (%s)' % sub if sub else ''), 'tissue': c[4].replace('[dubious\u2013 discuss]', '(marked as disputed in the list)').strip(),
                         'cells': c[5], 'target': c[7], 'effect': c[8]})
    k = Counter(r['kind'].split(' (')[0] for r in rows); tis = Counter()
    for r in rows:
        for t in set(x.strip().lower() for x in re.split(r'[,/]| and ', r['tissue']) if x.strip()): tis[t] += 1
    tis = tis.most_common(2); assert tis[0][1] > tis[1][1]
    print('hormones', len(rows), k, tis)
    assert rows[0]['name'].startswith('Adrenaline')
    room(spec('body-hormones', 'Hormones of the Body', 'The %d hormones in the English Wikipedia list of human hormones, with the tissue that makes each one, the cells, the tissues it acts on and what it does.' % len(rows),
        'The list of human hormones names %d of them: %d peptides or proteins, %d steroids, %d amines and %d eicosanoids. The %s is named as a source of %d of them, more than any other tissue, followed by the %s with %d.' % (len(rows), k['Peptide or protein'], k['Steroid'], k['Amine'], k['Eicosanoid'], tis[0][0], tis[0][1], tis[1][0], tis[1][1]),
        'Every entry comes from the English Wikipedia list of human hormones (revision of 24 October 2026), read on %s. The kind of each hormone is the section of the list it sits in; for steroids the list also gives a chemical class. Some cells of the list are empty, mostly target tissues, and are left empty here. The counts in the opening lines are this room\u2019s own tally, where a hormone made in several tissues counts once for each.' % READ,
        [{'id': 'tr-horm', 'heading': 'Hormones and what they do', 'note': 'In the list\u2019s order. Type a hormone, a gland such as pituitary, or an effect such as sleep in the filter box.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Hormone', 'link': 'wp'}, {'k': 'abbr', 'label': 'Short name'}, {'k': 'kind', 'label': 'Kind'}, {'k': 'tissue', 'label': 'Made in'},
                   {'k': 'cells', 'label': 'Cells'}, {'k': 'target', 'label': 'Acts on'}, {'k': 'effect', 'label': 'Effect'}], 'rows': rows}],
        [('body-bones.html', 'The Bones of the Skeleton'), ('anatomy.html', 'Anatomy')], [WP('List of human hormones')]))

# ---- Causes of death by rate (revision of 17 Nov 2026): Global Burden of Disease Study 2017, Table 1
m = md('wp-list-of-causes-of-death-by-rate')
if m:
    ov, cat, share = [], None, {}
    for r in MT.rows(MT.section(m, '### Overview table', '### Developed')):
        c = [T(x) for x in r]
        if not c or c[0] == 'Category': continue
        if len(c) == 4: cat = c[0]; share[cat] = num(c[3]); c = c[1:3]
        ov.append({'cat': cat, 'cause': c[0], 'pct': num(c[1])})
    det = []
    for r in MT.rows(MT.section(m, '### Detailed table', '## By lost years')):
        c = [T(x) for x in r]
        if c[0] == 'Cause': continue
        det.append({'cause': c[0], 'wp': first(r[0]), 'rate': num(c[1]), 'pct': num(c[2]), 'chg': num(c[3])})
    assert det[0]['cause'] == 'All causes' and det[0]['rate'] == 737.7
    cv = [x for x in ov if x['cause'] == 'Cardiovascular diseases'][0]; nc = [v for kk, v in share.items() if kk.startswith('II.')][0]
    print('causes', len(ov), len(det), share)
    room(spec('med-causes-of-death', 'Causes of Death Worldwide', 'What people died of across the world in 2017, from the Global Burden of Disease Study as the English Wikipedia list of causes of death by rate gives it: %d broad causes and %d detailed rows, with each one\u2019s death rate and how it changed from 2007.' % (len(ov), len(det)),
        'In 2017 the age-standardised death rate from all causes was 737.7 for every 100,000 people. Non-communicable diseases made up %.2f%% of it, and cardiovascular diseases alone %.2f%%.' % (nc, cv['pct']),
        'Every figure comes from the English Wikipedia list of causes of death by rate (revision of 17 November 2026), read on %s, which takes it from Table 1 of the Global Burden of Disease Study 2017 (GBD 2017 Causes of Death Collaborators, The Lancet, 8 November 2018). Rates are age-standardised deaths per 100,000 people in 2017; the change column compares 2007 with 2017. The detailed table nests causes inside the groups above them, such as tuberculosis inside respiratory infections and tuberculosis, so its percentages add up to more than 100%%. Here the rows stay in the list\u2019s order, each group just before the causes inside it.' % READ,
        [{'id': 'tr-cod-ov', 'heading': 'The broad causes', 'note': 'Share of all deaths in 2017. Sort by any column.', 'sort': 'pct', 'dir': 'desc',
          'cols': [{'k': 'cause', 'label': 'Cause'}, {'k': 'pct', 'label': 'Share of deaths (%)', 'num': True, 'dec': 2, 'best': 'max'}, {'k': 'cat', 'label': 'Group'}], 'rows': ov},
         {'id': 'tr-cod', 'heading': 'Every cause in the study', 'note': 'In the list\u2019s order, groups before the causes inside them. Type a disease in the filter box.', 'sort': None,
          'cols': [{'k': 'cause', 'label': 'Cause', 'link': 'wp'}, {'k': 'rate', 'label': 'Deaths per 100,000', 'num': True, 'dec': 1}, {'k': 'pct', 'label': 'Share (%)', 'num': True, 'dec': 2},
                   {'k': 'chg', 'label': 'Change 2007\u20132017 (%)', 'num': True, 'dec': 1}], 'rows': det}],
        [('conditions.html', 'Conditions & Diseases'), ('body-hormones.html', 'Hormones of the Body')], [WP('List of causes of death by rate')]))
