"""T33-P3 batch 1: rebuild the World Mythology & Legends Archive to the Zeus template (23 December 2026).

Inputs: raw/wp-rich-batch1.json.gz (structured-contents of every figure's English Wikipedia
article), raw/wp-myth-sources.json (abstracts of the ancient source texts, for their dates),
the existing mythology-archive-data.js (cross-links and photo file names of kept dossiers).
Outputs: mythology-archive-data.js (cards) and myth-detail-<tradition>.js (lazy profiles).
"""
import json, re, os, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import richlib as L, myth_roster, rich_titles

ROOT = os.path.abspath(os.path.join(L.HERE, '..', '..'))
B = L.load()
READ = '23 December 2026'

src = open(os.path.join(ROOT, 'mythology-archive-data.js')).read()
dec = json.JSONDecoder()
def grab(m):
    i = src.index(m) + len(m); return dec.raw_decode(src[i:].lstrip())[0]
TRAD = grab('window.LLL_MYTH_TRAD=')
OLD = {d['id']: d for d in grab('window.LLL_MYTH_ARCHIVE=')}
MCN = grab('window.LLL_MYTH_CN=')

SRCDATE = {}
p = os.path.join(L.HERE, 'raw', 'wp-myth-sources.json')
if os.path.exists(p):
    SRCDATE = json.load(open(p))

# Ancient and medieval source texts and authors looked for in each article (name shown -> patterns).
SOURCES = [
 ('Iliad', r'\bIliad\b'), ('Odyssey', r'\bOdyssey\b'), ('Theogony', r'\bTheogony\b'), ('Works and Days', r'\bWorks and Days\b'),
 ('Homeric Hymns', r'\bHomeric Hymns?\b'), ('Bibliotheca', r'\bBibliotheca\b(?! historica)|Pseudo-Apollodorus'),
 ('Metamorphoses', r'\bMetamorphoses\b'), ('Fasti', r'\bFasti\b'), ('Aeneid', r'\bAeneid\b'),
 ('Livy', r'Ab Urbe Condita|\bLivy\b'), ('Argonautica', r'\bArgonautica\b'),
 ('Poetic Edda', r'\bPoetic Edda\b'), ('Prose Edda', r'\bProse Edda\b'), ('Heimskringla', r'\bHeimskringla\b'), ('Gesta Danorum', r'\bGesta Danorum\b'),
 ('Pyramid Texts', r'\bPyramid Texts\b'), ('Coffin Texts', r'\bCoffin Texts\b'), ('Book of the Dead', r'\bBook of the Dead\b'),
 ('Rigveda', r'\bRig ?veda\b'), ('Atharvaveda', r'\bAtharva ?veda\b'), ('Upanishads', r'\bUpanishads?\b'), ('Mahabharata', r'\bMahabharata\b'),
 ('Ramayana', r'\bRamayana\b'), ('Bhagavata Purana', r'\bBhagavata Purana\b'), ('Vishnu Purana', r'\bVishnu Purana\b'), ('Shiva Purana', r'\bShiva Purana\b'),
 ('Devi Mahatmya', r'\bDevi Mahatmya\b'), ('Bhagavad Gita', r'\bBhagavad Gita\b'),
 ('Kojiki', r'\bKojiki\b'), ('Nihon Shoki', r'\bNihon Shoki\b'), ('Konjaku Monogatarishū', r'\bKonjaku\b'),
 ('Epic of Gilgamesh', r'\bEpic of Gilgamesh\b'), ('Enūma Eliš', r'\bEn[uū]ma [EE]li[sš]\b'), ('Atra-Hasis', r'\bAtra-?[Hh]asis\b'),
 ("Inanna's Descent to the Netherworld", r"Descent of Inanna|Inanna's Descent"),
 ('Lebor Gabála Érenn', r'Lebor Gab[aá]la'), ('Táin Bó Cúailnge', r'T[aá]in B[oó] C[uú]ailnge'), ('Mabinogion', r'\bMabinogi(on)?\b'),
 ('Historia Regum Britanniae', r'Historia Regum Britanniae'), ('Historia Brittonum', r'Historia Brittonum'), ('Annales Cambriae', r'Annales Cambriae'),
 ("Le Morte d'Arthur", r"Morte d'Arthur|Morte Darthur"), ('Lancelot-Grail (Vulgate Cycle)', r'Lancelot[- ]Grail|Vulgate Cycle'),
 ('Chrétien de Troyes', r'Chr[ée]tien de Troyes'),
 ('Journey to the West', r'Journey to the West'), ('Classic of Mountains and Seas', r'Classic of Mountains and Seas|Shan ?hai ?jing'),
 ('Huainanzi', r'\bHuainanzi\b'), ('Investiture of the Gods', r'Investiture of the Gods|Fengshen'), ('Chu Ci', r'\bChu ?Ci\b'),
 ('Kumulipo', r'\bKumulipo\b'), ('Hikayat Hang Tuah', r'Hikayat Hang Tuah'), ('Malay Annals', r'Malay Annals|Sejarah Melayu'), ('Ramakien', r'\bRamakien\b'),
 ('Hesiod', r'\bHesiod\b'), ('Homer', r'\bHomer\b'), ('Pindar', r'\bPindar\b'), ('Pausanias', r'\bPausanias\b'), ('Herodotus', r'\bHerodotus\b'),
 ('Plutarch', r'\bPlutarch\b'), ('Snorri Sturluson', r'\bSnorri\b'), ('Saxo Grammaticus', r'\bSaxo\b'), ('Geoffrey of Monmouth', r'Geoffrey of Monmouth'),
 ('Thomas Malory', r'\bMalory\b'), ('Virgil', r'\bVirgil\b|\bVergil\b'), ('Ovid', r'\bOvid\b'),
]
NAME_KEYS = ['Other names', 'Native name', 'Greek', 'Roman', 'Etruscan', 'Egyptian', 'Greek equivalent', 'Roman equivalent', 'Norse equivalent',
             'Devanagari', 'Sanskrit transliteration', 'Tamil', 'Affiliation', 'Chinese', 'Traditional Chinese', 'Simplified Chinese',
             'Hanyu Pinyin', 'Literal meaning', 'Kanji', 'Hiragana', 'Japanese', 'Hangul', 'Vietnamese alphabet', 'Thai', 'Burmese', 'Khmer',
             'Malay', 'Indonesian', 'Tagalog', 'Javanese', 'Hawaiian', 'Māori', 'Irish', 'Welsh', 'Old Norse', 'Akkadian', 'Sumerian',
             'Hinduism equivalent', 'Mesopotamian equivalent', 'Egyptian equivalent', 'Celtic equivalent', 'Canaanite equivalent', 'Hurrian equivalent']
DOMAIN_KEYS = ['Abode', 'Abodes', 'Home', 'Planet', 'Day', 'Mount', 'Weapon', 'Weapons', 'Region', 'Grouping', 'Sub grouping', 'Similar entities',
               'Folklore', 'Country', 'Habitat', 'Ethnic group', 'Venerated in', 'Religion', 'Title', 'Occupation', 'Nationality']
LINE_KEYS = ['Parents', 'Siblings', 'Consort', 'Consorts', 'Spouse', 'Spouses', 'Children', 'Offspring', 'Relatives', 'Family', 'Predecessor',
             'Successor', 'Dynasty', 'House', 'Father', 'Mother']
SYM_KEYS = ['Symbols', 'Symbol', 'Attributes', 'Animals', 'Animal', 'Plant', 'Plants', 'Tree', 'Colour', 'Color', 'Gem', 'Metal', 'Number',
            'Mantra', 'Major cult center', 'Cult center', 'Major shrine', 'Temples', 'Temple', 'Festivals', 'Feast', 'Sacred places']
STRUCT = re.compile(r'^(genealogy|equivalents?|personal information|family|information|in-universe information|publication information|'
                    r'chinese name|japanese name|korean name|vietnamese name|thai name|transcriptions|names?|other names|general information|'
                    r'.*equivalents?|associations?|.*chronology|.*mythology$)$', re.I)
MYTHSEC = re.compile(r'myth|legend|stor(y|ies)|narrative|biography|^life|tale|exploits|deeds|career|adventures|in the (iliad|odyssey|ramayana|mahabharata|kojiki)|labou?rs|quest|birth|death', re.I)
CTXSEC = re.compile(r'worship|cult|histor|origin|archaeolog|attestation|historicity|legacy|influence|development|religio|veneration|interpretation|analysis|theor|comparative|evolution|depiction|iconography|role|function|theology|associations', re.I)
SYMSEC = re.compile(r'iconograph|symbol|attribute|depiction|temple|sanctuar|shrine|festival|cult|worship', re.I)
NAMESEC = re.compile(r'^(name|names|etymology|etymology and .*|names and .*|nomenclature|epithets?|titles?)$', re.I)
VAR = L.VAR

COUNTRY = [(r'Philippine|Filipino|Tagalog|Visayan|Ilocano|Bikol|Kapampangan', 'ph'), (r'\bThai\b|Thailand|Siam', 'th'),
           (r'\bMalay\b|Malaysia', 'my'), (r'Indonesia|Javanese|Balinese|Sundanese', 'id'), (r'Burm|Myanmar', 'mm'),
           (r'Vietnam', 'vn'), (r'Khmer|Cambodia', 'kh'), (r'\bLao\b|Laos', 'la'), (r'Singapore', 'sg')]
ACC_FIX = {'arthurian': '#c9a46a'}
GRK = ['Iliad', 'Odyssey', 'Theogony', 'Works and Days', 'Homeric Hymns', 'Bibliotheca', 'Argonautica', 'Hesiod', 'Homer', 'Pindar', 'Pausanias', 'Herodotus', 'Plutarch']
LAT = ['Metamorphoses', 'Fasti', 'Aeneid', 'Livy', 'Virgil', 'Ovid', 'Plutarch']
IND = ['Rigveda', 'Atharvaveda', 'Upanishads', 'Mahabharata', 'Ramayana', 'Bhagavata Purana', 'Vishnu Purana', 'Shiva Purana', 'Devi Mahatmya', 'Bhagavad Gita']
BYTRAD = {'greek': GRK + LAT, 'roman': LAT + GRK, 'norse': ['Poetic Edda', 'Prose Edda', 'Heimskringla', 'Gesta Danorum', 'Snorri Sturluson', 'Saxo Grammaticus'],
          'egyptian': ['Pyramid Texts', 'Coffin Texts', 'Book of the Dead', 'Herodotus', 'Plutarch'], 'hindu': IND,
          'chinese': ['Journey to the West', 'Classic of Mountains and Seas', 'Huainanzi', 'Investiture of the Gods', 'Chu Ci'],
          'japanese': ['Kojiki', 'Nihon Shoki', 'Konjaku Monogatarishū'],
          'mesopotamian': ['Epic of Gilgamesh', 'Enūma Eliš', 'Atra-Hasis', "Inanna's Descent to the Netherworld", 'Herodotus'],
          'celtic': ['Lebor Gabála Érenn', 'Táin Bó Cúailnge', 'Mabinogion'],
          'arthurian': ['Historia Regum Britanniae', 'Historia Brittonum', 'Annales Cambriae', "Le Morte d'Arthur", 'Lancelot-Grail (Vulgate Cycle)', 'Chrétien de Troyes', 'Geoffrey of Monmouth', 'Thomas Malory', 'Mabinogion'],
          'polynesian': ['Kumulipo'], 'seasia': ['Hikayat Hang Tuah', 'Malay Annals', 'Ramakien'] + IND}
AUTHOR_OF = {'Hesiod': ['Theogony', 'Works and Days'], 'Homer': ['Iliad', 'Odyssey'], 'Ovid': ['Metamorphoses', 'Fasti'], 'Virgil': ['Aeneid'],
             'Snorri Sturluson': ['Prose Edda', 'Heimskringla'], 'Saxo Grammaticus': ['Gesta Danorum'], 'Geoffrey of Monmouth': ['Historia Regum Britanniae'],
             'Thomas Malory': ["Le Morte d'Arthur"]}


def find_sources(txts, ibf, trad):
    out = []
    allowed = set(BYTRAD.get(trad, []))
    if ibf.get('Texts'):
        out.append(['Texts named in the infobox', ibf['Texts'], ''])
    seen = set()
    for name, pat in SOURCES:
        if name not in allowed or any(w in seen for w in AUTHOR_OF.get(name, [])):
            continue
        r = re.compile(pat)
        for t in txts:
            if r.search(t):
                for s in L.sentences(t):
                    if r.search(s) and L.ok(s) and len(s) <= 380:
                        if name not in seen:
                            dt = SRCDATE.get(name, '')
                            label = name
                            if name == 'Metamorphoses' and 'Ovid' not in s:
                                dt = ''
                                if 'Antoninus Liberalis' in s:
                                    label = 'Metamorphoses (Antoninus Liberalis)'
                            seen.add(name); out.append([label, s, dt])
                        break
                break
        if len(out) >= 8:
            break
    return out


def profile(d, fid, display, file0, trad):
    ib = L.infobox(d, 'deity|creature|mythical|royalty|character|saint|person|Chinese|poem')
    f = ib['fields']; secs = L.sections(d)
    used = set(); figs = []; figidx = [1]

    drop = L.words(display + ' ' + (d.get('name') or ''))

    def fig(cap, near=None):
        if not cap or not L.ok(cap) or len(figs) >= 4 or cap in used:
            return None
        if near is not None and not L.related(cap, near, drop):
            return None
        used.add(cap); n = figidx[0]; figidx[0] += 1
        file = file0 if n == 1 else file0.replace('.jpg', '-%d.jpg' % n)
        figs.append(file); return ['f', cap, file]

    def para(t, n=2):
        s = L.take(t, n)
        if s and s not in used:
            used.add(s); return ['p', s]
        return None

    out = []
    ab = L.abstract(d)
    # 1 Identity & Naming
    blocks = []
    r = []
    first = ab[0] if ab else ''
    m = re.search(r'\(([^()]*(?:\([^()]*\)[^()]*)*)\)', first)
    if m:
        nat = re.sub(r'/[^/]*/\s*[,;]?\s*', '', m.group(1)).strip(' ,;')
        nat = re.sub(r'\s*\(\s*', ' (', nat)
        if nat and len(nat) <= 220 and re.search(r'[^\x00-\x7f]|:', nat) and not re.search(r'\b(born|died|c\.\s*\d|BC|AD|CE)\b', nat):
            r.append(['Name in its own language', nat])
    r += L.rows(f, NAME_KEYS, cap=8)
    if d.get('main_entity'):
        r.append(['Wikidata item', d['main_entity']['identifier']])
    if r:
        blocks.append(['r', r])
    name_txt = [v for p, t, v, _ in secs if t == 'p' and p and NAME_KEYS and NAMESEC.match(p[-1])]
    pie = [s for t in name_txt for s in L.sentences(t) if re.search(r'Proto-Indo-European|\bPIE\b', s) and L.ok(s)]
    if pie:
        blocks.append(['p', ' '.join(pie[:2])]); used.add(' '.join(pie[:2]))
    elif name_txt:
        x = para(name_txt[0]); x and blocks.append(x)
    x = fig(ib['cap']); x and blocks.append(x)
    out.append(['Identity & Naming', blocks])
    # 2 Domain & Office
    blocks = []
    heads = [h for h in ib['heads'] if h and h != display and h != d.get('name') and not STRUCT.match(h) and len(h) < 200]
    r = []
    if d.get('description'):
        r.append(['In brief', L.clean(d['description'])])
    if heads:
        r.append(['Office', '; '.join(heads[:3])])
    r += L.rows(f, DOMAIN_KEYS, cap=7)
    if r:
        blocks.append(['r', r])
    rolep = [v for p, t, v, _ in secs if t == 'p' and p and re.search(r'^(roles?|functions?|domains?|attributes|theology|character|description|appearance|nature|powers?|abilities)', p[-1], re.I)]
    if rolep:
        x = para(rolep[0]); x and blocks.append(x)
    if blocks:
        out.append(['Domain & Office', blocks])
    # 3 Lineage & Family
    blocks = []
    r = L.rows(f, LINE_KEYS, cap=8, maxlen=320)
    if r:
        blocks.append(['r', r])
    famp = [v for p, t, v, _ in secs if t == 'p' and p and re.search(r'genealogy|family|parent|birth|offspring|children|lineage|origins?$', p[-1], re.I) and not L.BAD_SEC.search(p[-1])]
    if famp:
        x = para(famp[0]); x and blocks.append(x)
    if blocks:
        out.append(['Lineage & Family', blocks])
    # 4 Symbols, Attributes & Sacred Sites
    blocks = []
    r = L.rows(f, SYM_KEYS, cap=8, maxlen=300)
    if r:
        blocks.append(['r', r])
    n = 0
    for p, t, v, extra in secs:
        if p and SYMSEC.search(' '.join(p)) and not any(L.BAD_SEC.search(q) for q in p):
            if t == 'p' and n < 2:
                x = para(v)
                if x:
                    blocks.append(x); n += 1
                    for cap in [v2 for p2, t2, v2, _ in secs if p2 == p and t2 == 'img']:
                        y = fig(cap, x[1] + ' ' + ' '.join(p))
                        if y:
                            blocks.append(y); break
    if blocks:
        out.append(['Symbols, Attributes & Sacred Sites', blocks])
    # 5 Key Myths & Turning Points
    blocks = []
    groups = collections.OrderedDict()
    for p, t, v, extra in secs:
        if len(p) >= 1 and p[0] != 'Abstract' and MYTHSEC.search(' '.join(p)) and not any(L.BAD_SEC.search(q) for q in p):
            key = p[1] if len(p) > 1 else p[0]
            groups.setdefault(key, []).append((t, v))
    for key, items in groups.items():
        txt = next((v for t, v in items if t == 'p' and L.take(v, 1)), '')
        s = L.take(txt, 2) if txt else ''
        if s and s not in used:
            used.add(s); blocks.append(['i', key, s])
            for cap in [v for t, v in items if t == 'img']:
                y = fig(cap, s + ' ' + key)
                if y:
                    blocks.append(y); break
        if len([b for b in blocks if b[0] == 'i']) >= 6:
            break
    if not blocks:  # no myth-named sections: the stories sit under the attestation headings (e.g. Thor, Odin)
        for p, t, v, extra in secs:
            if t == 'p' and len(p) > 1 and re.search(r'attestation|edda|saga|texts|literature|sources', p[0], re.I) and not any(L.BAD_SEC.search(q) for q in p):
                s2 = L.take(v, 2)
                if s2 and s2 not in used and p[-1] not in [b[1] for b in blocks if b[0] == 'i']:
                    used.add(s2); blocks.append(['i', p[-1], s2])
            if len(blocks) >= 5:
                break
    if blocks:
        out.append(['Key Myths & Turning Points', blocks])
    # 6 Cultural & Historical Context
    blocks = []; seenk = set()
    for p, t, v, extra in secs:
        if t != 'p' or not p or p[0] == 'Abstract' or any(L.BAD_SEC.search(q) for q in p):
            continue
        if CTXSEC.search(p[0]) and p[0] not in seenk and len(seenk) < 4:
            x = para(v)
            if x:
                seenk.add(p[0]); blocks.append(['i', p[0], x[1]])
    if len(ab) > 1:
        x = para(ab[1]); x and blocks.insert(0, x)
    if blocks:
        out.append(['Cultural & Historical Context', blocks])
    # 7 Primary Ancient Sources
    txts = ab + [v for p, t, v, _ in secs if t == 'p' and p and not any(L.BAD_SEC.search(q) for q in p)]
    srcs = find_sources(txts, f, trad)
    if srcs:
        out.append(['Primary Ancient Sources', [['s', srcs]]])
    # 8 Variant traditions
    var = []
    for t in txts:
        ss = [x for x in L.sentences(t)]
        for i, x in enumerate(ss):
            if VAR.search(x):
                run = [y for y in ss[i:i + 3] if L.ok(y) and y not in used]
                txt = ''
                for y in run:
                    if len(txt) + len(y) > 620:
                        break
                    txt = (txt + ' ' + y).strip()
                if txt and txt not in var and not any(txt in v or v in txt for v in var):
                    var.append(txt); used.update(run)
                break
    if var:
        out.append(['Where the Accounts Differ', [['p', v] for v in var[:4]]])
    return out, figs


def summary(d):
    ab = L.abstract(d)
    t = ' '.join(ab[:2])
    return L.take(t, 3, maxlen=360) or L.take(t, 2, maxlen=700) or L.clean(d.get('description'))


def main():
    cards = []; detail = collections.defaultdict(dict); report = {'flags': [], 'tale': [], 'counts': {}}
    entries = []
    for oid, title in rich_titles.KEEP.items():
        o = OLD[oid]; entries.append((oid, o['t'], o['k'], o['n'], title, o))
    have = set(rich_titles.KEEP.values())
    ids = set(e[0] for e in entries)
    for trad, kind, disp, title in myth_roster.R:
        if title in have:
            continue
        have.add(title); fid = L.slug(disp)
        if fid in ids:
            fid = fid + '-' + trad
        ids.add(fid); entries.append((fid, trad, kind, disp, title, None))
    for fid, trad, kind, disp, title, o in entries:
        d = B[title]
        prof, figs = profile(d, fid, disp, (o or {}).get('file') or 'myth-%s.jpg' % fid, trad)
        s = summary(d)
        assert s, title
        mt = L.maint(d)
        if mt:
            report['flags'].append([disp, title, mt])
        if title in ('Biag ni Lam-ang', 'The Tale of the Bamboo Cutter'):
            report['tale'].append([disp, title])
        cn = list((o or {}).get('cn') or [])
        if not o:
            ab = ' '.join(L.abstract(d)[:2])
            for pat, c in COUNTRY:
                if re.search(pat, ab) and c in MCN and c not in cn:
                    cn.append(c)
        card = {'id': fid, 't': trad, 'k': kind, 'n': disp, 's': s, 'cn': cn, 'con': (o or {}).get('con', ''), 'art': (o or {}).get('art', ''),
                'file': figs[0] if figs else ((o or {}).get('file') or 'myth-%s.jpg' % fid), 'q': (d.get('main_entity') or {}).get('identifier', '')}
        cards.append(card)
        detail[trad][fid] = {'src': d.get('url'), 'title': d.get('name'), 'mod': (d.get('date_modified') or '')[:10], 'sec': prof}
    order = [t['id'] for t in TRAD]
    kord = ['Deity', 'Hero', 'Mortal', 'Creature', 'Spirit']
    cards.sort(key=lambda c: (order.index(c['t']), kord.index(c['k'])))
    cnt = collections.Counter(c['t'] for c in cards)
    for t in order:
        assert cnt[t] >= 20, (t, cnt[t])
    report['counts'] = dict(cnt); report['total'] = len(cards)
    report['kinds'] = dict(collections.Counter(c['k'] for c in cards))
    secn = collections.Counter(h for tr in detail.values() for p in tr.values() for h, _ in p['sec'])
    report['sections'] = dict(secn)
    report['figures'] = sum(1 for tr in detail.values() for p in tr.values() for h, bl in p['sec'] for b in bl if b[0] == 'f')
    # zero-placeholder gate
    blob = json.dumps(cards) + json.dumps(detail)
    for bad in ('Not yet verified', 'Not yet established', 'Not on record', 'Not yet sourced'):
        assert bad not in blob, bad
    assert not L.ADULT.search(json.dumps([c['s'] for c in cards])), 'adult text in a summary'
    trad_out = [dict(t, acc=ACC_FIX.get(t['id'])) if t['id'] in ACC_FIX else t for t in TRAD]
    head = ('/* World Mythology & Legends Archive (T33-P3, 23 December 2026): %d figures across %d traditions. Card summaries and every profile '
            'sentence come from each figure\'s English Wikipedia article (CC BY-SA 4.0), read %s; full profiles load per tradition from '
            'myth-detail-<tradition>.js. */\n') % (len(cards), len(order), READ)
    js = head + 'window.LLL_MYTH_TRAD=' + json.dumps(trad_out, ensure_ascii=False) + ';\n'
    js += 'window.LLL_MYTH_ARCHIVE=' + json.dumps(cards, ensure_ascii=False, separators=(',', ':')) + ';\n'
    js += 'window.LLL_MYTH_CN=' + json.dumps(MCN, ensure_ascii=False) + ';\n'
    open(os.path.join(ROOT, 'mythology-archive-data.js'), 'w').write(js)
    for t in order:
        body = ('/* Mythology profiles: %s tradition (%d figures), adapted from English Wikipedia (CC BY-SA 4.0), read %s. */\n'
                'window.LLL_RICH_DETAIL=window.LLL_RICH_DETAIL||{};window.LLL_RICH_DETAIL[%s]=%s;\n') % (
            t, len(detail[t]), READ, json.dumps('myth-' + t), json.dumps(detail[t], ensure_ascii=False, separators=(',', ':')))
        open(os.path.join(ROOT, 'myth-detail-%s.js' % t), 'w').write(body)
    json.dump(report, open(os.path.join(L.HERE, 'reports', 'myth-rich-report.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({k: report[k] for k in ('total', 'counts', 'kinds', 'sections', 'figures')}, ensure_ascii=False))
    print('flags', len(report['flags']), 'tale', report['tale'])


if __name__ == '__main__':
    main()
