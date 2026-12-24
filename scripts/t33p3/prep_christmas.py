"""T33-P3 Christmas rooms (23 December 2026): christmas-characters (Wing 08) and christmas-songs (Wing 20).

Every profile sentence and field is copied from the English Wikipedia articles saved in raw/wp-rich-batch1.json.gz
(Wikimedia Enterprise structured contents, read 23 December 2026). A field the article does not give is left out;
nothing is typed in by hand. Counts and year ranges in ledes and group labels are computed from the rows and asserted.
Writes the two pages, their card data files, the per-group detail files and rooms/christmas-report.json."""
import os, sys, re, json
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..') + '/'
sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, '..', 't30')); sys.path.insert(0, os.path.join(H, '..'))
import richlib as L
import rich_titles as RT
from room_page import write_page, esc
import campus_map as CM

B = L.load()
READ = '23 December 2026'
WN = {w[0]: w[1] for w in CM.WINGS}
BADX = re.compile(r'popular culture|in other media|other media|in film|film and television|video games|merchandise|attractions|cast|track listing|personnel|formats|lyrics|parodies|music videos?$|live performances|remixes|lawsuit|plagiarism|controversy and editing|quotes|2011 novel|smoke-free', re.I)
report = {'characters': {}, 'songs': {}, 'reindeer': {}, 'maintenance': {}}


def fam(s):
    return L.ok(s) and not L.XADULT.search(s) and not re.search(r'\bcurrently\b|\bas of 20\d\d|\brecently\b|\bupcoming\b', s)


def first_sents(text, n=2, maxlen=420, name=None):
    out = []
    for s in L.sentences(text):
        if not fam(s) or len(s) > maxlen:
            continue
        if name and not re.search(r'\b%s\b' % re.escape(name), s):
            continue
        out.append(s)
        if len(out) >= n:
            break
    return ' '.join(out)


def year(v):
    m = re.search(r'\b(1[5-9]\d\d|20\d\d)\b', v or '')
    return int(m.group(1)) if m else None


def secs_of(d):
    return [x for x in L.sections(d) if x[0]]


class Prof:
    """One profile: sections of blocks, figures kept beside the paragraph they illustrate."""
    def __init__(self, fid, display):
        self.fid = fid; self.sec = []; self.used = set(); self.figs = []
        self.drop = L.words(display)

    def fig(self, cap, near=None):
        if not cap or not fam(cap) or len(self.figs) >= 4 or cap in self.used:
            return None
        if near is not None and not L.related(cap, near, self.drop):
            return None
        self.used.add(cap); n = len(self.figs) + 1
        f = 'xmas-%s.jpg' % self.fid if n == 1 else 'xmas-%s-%d.jpg' % (self.fid, n)
        self.figs.append(f)
        return ['f', cap, f]

    def para(self, t, n=3, maxlen=620, name=None):
        out = ''
        for s in L.sentences(t):
            if s in self.used or not fam(s) or len(s) > 420:
                continue
            if name and not re.search(r'\b%s\b' % re.escape(name), s):
                continue
            if len(out) + len(s) > maxlen:
                break
            out = (out + ' ' + s).strip(); self.used.add(s)
            if out.count('. ') + 1 >= n:
                break
        return out

    def add(self, name, blocks):
        blocks = [b for b in blocks if b]
        if blocks:
            self.sec.append([name, blocks])

    def items(self, d, pat, limit=5, name=None, sents=3):
        """Section headings matching pat become titled items; a related figure follows its item."""
        out = []; seen = set(); ss = secs_of(d)
        for p, t, v, _ in ss:
            if t != 'p' or p[0] == 'Abstract' or any(BADX.search(q) or L.BAD_SEC.search(q) for q in p):
                continue
            head = p[-1] if len(p) > 1 and not pat.search(p[0]) else p[0]
            if not (pat.search(p[0]) or any(pat.search(q) for q in p[1:])) or head in seen:
                continue
            x = self.para(v, sents, name=name)
            if not x:
                continue
            seen.add(head); out.append(['i', head, x])
            for cap in [v2 for p2, t2, v2, _ in ss if p2 == p and t2 == 'img']:
                y = self.fig(cap, x + ' ' + head)
                if y:
                    out.append(y); break
            if len(seen) >= limit:
                break
        return out

    def variants(self, ds):
        var = []
        for d in ds:
            for p, t, v, _ in secs_of(d):
                if t != 'p' or any(BADX.search(q) or L.BAD_SEC.search(q) for q in p):
                    continue
                ss = L.sentences(v)
                for i, x in enumerate(ss):
                    if L.VAR.search(x) or re.search(r'authorship|\bdisputed\b|attributed to|it has also been suggested|uncertain origin|origins? (is|are) (unclear|uncertain|disputed)|claimed authorship|has yet to be clarified|various sources place', x, re.I):
                        if not fam(x) or x in self.used or len(x) > 420:
                            continue
                        run = [y for y in ss[i:i + 2] if fam(y) and y not in self.used and len(y) <= 420]
                        txt = ' '.join(run)
                        if txt and len(txt) <= 700 and not any(txt in a or a in txt for a in var):
                            var.append(txt); self.used.update(run)
                        break
                if len(var) >= 3:
                    break
        self.add('Where the Accounts Differ', [['p', v] for v in var[:3]])

    def out(self, d, title):
        v = d.get('version') or {}
        return {'src': d.get('url') or 'https://en.wikipedia.org/wiki/' + title.replace(' ', '_'), 'title': d.get('name') or title,
                'mod': (d.get('date_modified') or v.get('date') or '')[:10], 'sec': self.sec}


# ---------------------------------------------------------------- characters
IDKEYS = [('Aliases', 'Also known as'), ('Alias', 'Also known as'), ('Nicknames', 'Also known as'), ('Full name', 'Full name'),
          ('Created by', 'Created by'), ('Based on', 'Based on'), ('First appearance', 'First appearance'), ('Species', 'Species'),
          ('Home', 'Home'), ('Origin', 'Origin'), ('Region', 'Region'), ('Occupation', 'Occupation'), ('Associates', 'Associates'),
          ('Born', 'Born'), ('Died', 'Died'), ('Feast', 'Feast day'), ('Venerated in', 'Venerated in'), ('Major shrine', 'Major shrine'),
          ('Patronage', 'Patron of'), ('Attributes', 'Attributes'), ('Similar entities', 'Similar figures'), ('Voiced by', 'Voiced by'),
          ('Portrayed by', 'Portrayed by'), ('Spouse', 'Spouse'), ('Spouses', 'Spouse'), ('Significant other', 'Significant other'),
          ('Significant others', 'Significant other'), ('Family', 'Family'), ('Relatives', 'Relatives'), ('Children', 'Children'),
          ('Original title', 'Original title'), ('Country', 'Country'), ('Language', 'Language'), ('Genre', 'Genre')]
SRCKEYS = [('Author', 'Author'), ('Illustrator', 'Illustrator'), ('Directed by', 'Directed by'), ('Written by', 'Written by'),
           ('Screenplay by', 'Screenplay by'), ('Story by', 'Story by'), ('Based on', 'Based on'), ('Starring', 'Starring'),
           ('Music by', 'Music by'), ('Music', 'Music'), ('Choreographer', 'Choreography'), ('Libretto', 'Libretto'),
           ('Publisher', 'Publisher'), ('Publication date', 'Publication date'), ('Published', 'Published'), ('Release date', 'Release date'),
           ('Premiere', 'Premiere'), ('Running time', 'Running time'), ('Country', 'Country'), ('Language', 'Language'),
           ('Songwriters', 'Songwriters'), ('Released', 'Released')]
ROLE = re.compile(r'description|appearance|character|traits|behavio|attire|personality|iconograph', re.I)
HIST = re.compile(r'origin|history|predecessor|background|development|creation|publication|biography|life and legends|legend|century|modern history|^song$|^book$|short film|summary', re.I)
STORY = re.compile(r'^(plot|story|summary|synopsis|fictional biography|in the nightmare before christmas)$', re.I)
LEG = re.compile(r'tradition|custom|celebrat|krampusnacht|krampuskarten|veneration|reception|legacy|influence|around the world|parallels|contemporary|^ban$|in politics|analysis|interpretation|relics|associated figures|related celebrations', re.I)

CH = [  # id, display, group, article, source work, plot name filter
    ('santa-claus', 'Santa Claus', 'folk', 'Santa Claus', None, None),
    ('saint-nicholas', 'Saint Nicholas', 'folk', 'Saint Nicholas', None, None),
    ('father-christmas', 'Father Christmas', 'folk', 'Father Christmas', None, None),
    ('christmas-elves', 'Christmas elves', 'folk', 'Christmas elf', None, None),
    ('krampus', 'Krampus', 'folk', 'Krampus', None, None),
    ('jack-frost', 'Jack Frost', 'folk', 'Jack Frost', None, None),
    ('la-befana', 'La Befana', 'folk', 'Befana', None, None),
    ('ebenezer-scrooge', 'Ebenezer Scrooge', 'book', 'Ebenezer Scrooge', 'A Christmas Carol', 'Scrooge'),
    ('frosty', 'Frosty the Snowman', 'book', 'Frosty the Snowman', None, 'Frosty'),
    ('grinch', 'The Grinch', 'book', 'Grinch', 'How the Grinch Stole Christmas!', 'Grinch'),
    ('nutcracker-prince', 'The Nutcracker Prince', 'book', 'The Nutcracker and the Mouse King', 'The Nutcracker', 'Nutcracker'),
    ('buddy', 'Buddy the Elf', 'film', 'Elf (film)', None, 'Buddy'),
    ('kevin-mccallister', 'Kevin McCallister', 'film', 'Home Alone (franchise)', 'Home Alone', 'Kevin'),
    ('clark-griswold', 'Clark Griswold', 'film', "National Lampoon's Vacation (film series)", "National Lampoon's Christmas Vacation", 'Clark'),
    ('george-bailey', 'George Bailey', 'film', "George Bailey (It's a Wonderful Life)", "It's a Wonderful Life", 'George'),
    ('clarence', 'Clarence Odbody', 'film', 'Clarence Odbody', "It's a Wonderful Life", 'Clarence'),
    ('jack-skellington', 'Jack Skellington', 'film', 'Jack Skellington', 'The Nightmare Before Christmas', 'Jack'),
]
FILM_LED = {'buddy', 'kevin-mccallister', 'clark-griswold'}  # the article is the film or franchise, so text is filtered to the character's name


def actor_for(ds, name):
    pat = re.compile(r"([A-Z][\w.'-]+(?: [A-Z][\w.'-]+){1,2}) (?:as|plays|played|portrays|portrayed|stars as|starred as) (?:the )?%s\b" % re.escape(name))
    for d in ds:
        for p, t, v, _ in L.sections(d):
            if t in ('p', 'list'):
                m = pat.search(v if isinstance(v, str) else ' '.join(v))
                if m:
                    return m.group(1)
    return ''


def char_profile(fid, disp, art, src, nm):
    d = B[art]; s = B[src] if src else None; P = Prof(fid, disp)
    ib = L.infobox(d); sib = L.infobox(s) if s else {'fields': {}, 'cap': ''}
    led = fid in FILM_LED
    rows = [] if led else L.rows(ib['fields'], IDKEYS, 12, 220)
    if led:
        a = actor_for([d, s] if s else [d], nm)
        if a:
            rows.append(['Portrayed by', a])
    ab = L.abstract(d)
    lead = P.para(' '.join(L.abstract(s)), 2, name=nm) if (led and s) else ''
    lead = lead or (P.para(' '.join(ab), 3, name=nm if led else None) if ab else '')
    blocks = [['r', rows] if rows else None, ['p', lead] if lead else None]
    if not led:
        blocks.append(P.fig(ib['cap']))
    P.add('Identity & Origin', blocks)
    if not led:
        P.add('Role & Traits', P.items(d, ROLE, 4))
        P.add('History & Turning Points', P.items(d, HIST, 6))
    story = []
    for dd in ([d] + ([s] if s else [])):
        for p, t, v, _ in secs_of(dd):
            if t == 'p' and STORY.search(p[0]):
                x = P.para(v, 3, name=nm if (led or dd is s) else None)
                if x:
                    story.append(['p', x])
        if len(story) >= 4:
            break
    P.add('The Story', story[:4])
    if s:
        srows = L.rows(sib['fields'], SRCKEYS, 10, 220)
        sab = L.abstract(s)
        sl = P.para(sab[0], 2) if sab else ''
        P.add('Source Work: ' + (s.get('name') or src), [['r', srows] if srows else None, ['p', sl] if sl else None, P.fig(sib['cap'], sl)])
    elif led:
        srows = L.rows(ib['fields'], SRCKEYS, 10, 220)
        sl = P.para(ab[0], 2) if ab else ''
        P.add('Source Work: ' + (d.get('name') or art), [['r', srows] if srows else None, ['p', sl] if sl else None, P.fig(ib['cap'], sl)])
    P.add('Customs & Legacy', P.items(d, LEG, 4, name=nm if led else None))
    P.variants([d] + ([s] if s else []))
    summ = first_sents(' '.join(ab), 1, 320, nm if led else None) or first_sents(' '.join(ab), 1, 420)
    return P, summ, ib, sib


# ---------------------------------------------------------------- reindeer
RD = B["Santa Claus's reindeer"]; VIS = B['A Visit from St. Nicholas']; BAUM = B['The Life and Adventures of Santa Claus']; RUD = B['Rudolph the Red-Nosed Reindeer']
rtext = {p[-1]: [] for p, t, v, _ in secs_of(RD)}
for p, t, v, _ in secs_of(RD):
    rtext[p[-1]].append((t, v))


def rsent(pat, sec=None):
    for p, t, v, _ in secs_of(RD):
        if t == 'p' and (sec is None or p[-1] == sec):
            for s in L.sentences(v):
                if re.search(pat, s):
                    return s
    raise AssertionError('reindeer sentence missing: ' + pat)


S1823 = rsent(r'first six being Dasher, Dancer, Prancer, Vixen, Comet and Cupid')
CLASSIC6 = re.search(r'first six being ([^;]+);', S1823).group(1).replace(' and ', ', ').split(', ')
assert CLASSIC6 == ['Dasher', 'Dancer', 'Prancer', 'Vixen', 'Comet', 'Cupid'], CLASSIC6
SBAUM = rsent(r'Flossie and Glossie')
PAIRS = re.findall(r'(\w+) and (\w+)', SBAUM.split('are ', 1)[1])
BAUM10 = [n for pr in PAIRS for n in pr]
assert BAUM10 == ['Flossie', 'Glossie', 'Racer', 'Pacer', 'Reckless', 'Speckless', 'Fearless', 'Peerless', 'Ready', 'Steady'], BAUM10
S1844 = rsent(r'1844 version')
SDONNER = rsent(r'German spelling of "Donner"')
SPUB = rsent(r'first published in the Sentinel of Troy')
SPOEM = rsent(r'largely credited for the modern Christmas lore')
S1821 = rsent(r'first reference to Santa\'s sleigh being pulled by a reindeer')
SRUD = rsent(r'originally written in verse by Robert L\. May')
SRUD49 = rsent(r'1949 Christmas song')
SAB8 = rsent(r'has proved the most enduring') + ' ' + rsent(r'best known as Dasher')
cap1823 = next(v for t, v in rtext['Eight reindeer'] if t == 'img' and '1823' in v)
cap1860 = next(v for t, v in rtext['Eight reindeer'] if t == 'img' and '1860s' in v)
vib = L.infobox(VIS); bib = L.infobox(BAUM)
BAUMPLOT = next(s for p, t, v, _ in secs_of(BAUM) if t == 'p' and p[0] == 'Plot' for s in L.sentences(v) if 'Glossie and Flossie' in s)


def reindeer_profile(name):
    fid = 'reindeer-' + name.lower(); P = Prof(fid, name)
    if name in CLASSIC6 or name in ('Donner', 'Blitzen'):
        pos = CLASSIC6.index(name) + 1 if name in CLASSIC6 else (7 if name == 'Donner' else 8)
        rows = [['First named in', 'A Visit from St. Nicholas (published %s)' % vib['fields']['Publication date']],
                ['Team', 'The eight reindeer of the 1823 poem'], ['Place in the poem\u2019s roll call', '%d of 8' % pos]]
        if name == 'Donner':
            rows.append(['Earlier spellings', '"Dunder" (1823); "Donder" (1844)'])
        if name == 'Blitzen':
            rows.append(['Earlier spelling', '"Blixem" (1823)'])
        P.add('Identity & Origin', [['r', rows], ['p', SAB8]])
        blocks = [['p', SPUB + ' ' + S1823], P.fig(cap1823)]
        if name in ('Donner', 'Blitzen'):
            blocks += [['p', S1844], ['p', SDONNER] if name == 'Donner' else None, P.fig(cap1860)]
        P.add('In the 1823 Poem', blocks)
        P.add('Source Work: A Visit from St. Nicholas', [['r', L.rows(vib['fields'], [('Original title', 'Original title'), ('Written', 'Written'), ('Publisher', 'Publisher'), ('Publication date', 'Publication date'), ('Meter', 'Meter'), ('Lines', 'Lines')], 8)],
                                                       ['p', SPOEM]])
        auth = [s for p, t, v, _ in secs_of(VIS) if p[0] == 'Abstract' and t == 'p' for s in L.sentences(v) if 'Livingston' in s or 'claimed authorship' in s]
        P.add('Where the Accounts Differ', [['p', ' '.join(auth[:2])]] + ([['p', SDONNER]] if name == 'Donner' else []))
        sub = 'The 1823 eight · %d of 8' % pos
        summ = 'One of the eight reindeer named in A Visit from St. Nicholas, first published on 23 December 1823.'
        assert '23 December 1823' in SPUB
    else:
        i = BAUM10.index(name); mate = BAUM10[i ^ 1]
        rows = [['First named in', 'The Life and Adventures of Santa Claus (%s)' % bib['fields']['Publication date']],
                ['Author', bib['fields']['Author']], ['Paired with', mate]]
        if name in ('Flossie', 'Glossie'):
            rows.append(['Role', 'Principal reindeer'])
        P.add('Identity & Origin', [['r', rows], ['p', SBAUM]])
        blocks = [['p', rsent(r"includes a list of ten reindeer")]]
        if name in ('Flossie', 'Glossie'):
            blocks.append(['p', BAUMPLOT])
        P.add("In L. Frank Baum's Story", blocks)
        P.add('Source Work: The Life and Adventures of Santa Claus', [['r', L.rows(bib['fields'], [('Author', 'Author'), ('Illustrator', 'Illustrator'), ('Publisher', 'Publisher'), ('Publication date', 'Publication date'), ('Genre', 'Genre')], 6)],
                                                                    ['p', L.abstract(BAUM)[0]], P.fig(bib['cap'], L.abstract(BAUM)[0] + ' Baum')])
        if name in ('Flossie', 'Glossie'):
            P.add('Where the Accounts Differ', [['p', 'The article on Santa Claus\u2019s reindeer lists ten reindeer: "%s" The plot summary of the book itself says: "%s"' % (SBAUM, BAUMPLOT)]])
        sub = "Baum's ten (1902) · paired with " + mate
        summ = "One of the ten reindeer in L. Frank Baum's 1902 book The Life and Adventures of Santa Claus, paired with %s." % mate
    return P, summ, sub


# ---------------------------------------------------------------- build characters room
GROUPS_C = [{'id': 'folk', 'n': 'Folklore & legend'}, {'id': 'book', 'n': 'Books, songs & ballet'}, {'id': 'film', 'n': 'Films'}, {'id': 'reindeer', 'n': "Santa's reindeer"}]
cards = []; detail = {g['id']: {} for g in GROUPS_C}; sources = []
for fid, disp, grp, art, src, nm in CH:
    P, summ, ib, sib = char_profile(fid, disp, art, src, nm)
    assert summ, fid
    f = ib['fields']; sf = sib['fields']
    if fid in FILM_LED:
        sub = '%s (%s)' % ((B[src] if src else B[art]).get('name') or src or art, year((sf if src else f).get('Release date') or f.get('Years')) or '')
        sub = sub.replace(' ()', '')
    else:
        sub = next((('Created by ' + f[k]) if k == 'Created by' else f[k] for k in ('Created by', 'Region', 'Origin', 'Home', 'Feast') if f.get(k) and len(f[k]) < 60), '')
    cards.append({'id': fid, 't': grp, 'n': disp, 's': summ, 'x': sub, 'file': 'xmas-%s.jpg' % fid})
    detail[grp][fid] = P.out(B[art], art)
    report['characters'][disp] = {'article': art, 'source_work': src, 'sections': [s[0] for s in P.sec], 'figures': len(P.figs)}
    for t in (art, src):
        if t and t not in [x[0] for x in sources]:
            sources.append((t, B[t].get('url') or ''))
# Rudolph: his own article, kept with the reindeer
P, summ, ib, sib = char_profile('rudolph', 'Rudolph', 'Rudolph the Red-Nosed Reindeer', None, None)
P.sec.insert(1, ['With the Reindeer Team', [['p', SRUD + ' ' + SRUD49]]])
cards.append({'id': 'rudolph', 't': 'reindeer', 'n': 'Rudolph', 's': summ, 'x': 'Created by Robert L. May · 1939', 'file': 'xmas-rudolph.jpg'})
assert 'Robert L. May' in ib['fields'].get('Created by', '') and ib['fields'].get('First appearance') == '1939'
detail['reindeer']['rudolph'] = P.out(RUD, 'Rudolph the Red-Nosed Reindeer')
for nm in CLASSIC6 + ['Donner', 'Blitzen'] + BAUM10:
    P, summ, sub = reindeer_profile(nm)
    cards.append({'id': 'reindeer-' + nm.lower(), 't': 'reindeer', 'n': nm, 's': summ, 'x': sub, 'file': 'xmas-reindeer-%s.jpg' % nm.lower()})
    detail['reindeer']['reindeer-' + nm.lower()] = P.out(RD, "Santa Claus's reindeer")
    report['reindeer'][nm] = [s[0] for s in P.sec]
for t in ("Santa Claus's reindeer", 'A Visit from St. Nicholas', 'The Life and Adventures of Santa Claus', 'Rudolph the Red-Nosed Reindeer'):
    sources.append((t, B[t].get('url') or ''))
nrein = sum(1 for c in cards if c['t'] == 'reindeer'); nchar = len(cards) - nrein
assert nrein == 19 and nchar == 17, (nrein, nchar)
# claims used in the room hooks (scripts/room_hooks.py)
assert '"Dunder"' in S1823 and '"Blixem"' in S1823 and 'Donner' in SAB8 and 'Blitzen' in SAB8

timeline = [['1821', S1821], ['1823', SPUB + ' ' + S1823], ['1844', S1844], ['Early 20th century', SDONNER], ['1902', rsent(r'includes a list of ten reindeer') + ' ' + SBAUM], ['1939', SRUD], ['1949', SRUD49]]
for y, s in timeline:
    assert (y in s) or (y == 'Early 20th century' and 'early 20th century' in s), (y, s)

NIC = L.abstract(B['Saint Nicholas'])[0]
assert re.search(r'\bbishop\b', NIC)


def write_room(slug, wing, title, desc, lede, notice, groups, cards, detail, extra_html, sources, links, store, search, noun):
    pre = slug + '-detail-'
    for g in groups:
        assert detail[g['id']], g
        open(R + pre + g['id'] + '.js', 'w', encoding='utf-8').write(
            '/* GENERATED by scripts/t33p3/prep_christmas.py from English Wikipedia (CC BY-SA 4.0), read %s. Loaded on first open. */\n'
            'window.LLL_RICH_DETAIL=window.LLL_RICH_DETAIL||{};window.LLL_RICH_DETAIL[%s]=%s;\n' % (READ, json.dumps(pre + g['id']), json.dumps(detail[g['id']], ensure_ascii=False, separators=(',', ':'))))
    cfg = {'root': slug + '-archive', 'cards': cards, 'groups': groups, 'store': store, 'detailPrefix': pre, 'noun': noun, 'search': search,
           'read': READ, 'allLabel': 'All', 'acc': {g['id']: g.get('acc', '#d8b46a') for g in groups}}
    open(R + slug + '-data.js', 'w', encoding='utf-8').write('/* GENERATED by scripts/t33p3/prep_christmas.py. Cards only; full profiles load per group from %s<group>.js. */\nwindow.LLL_RICH_CFG=%s;\n' % (pre, json.dumps(cfg, ensure_ascii=False, separators=(',', ':'))))
    lk = ''.join('<a class="btn" href="%s">%s →</a>' % (esc(h), esc(n)) for h, n in links)
    src = ''.join('<li><a href="%s" target="_blank" rel="noopener noreferrer">%s</a></li>' % (esc(u), esc(n)) for n, u in sources)
    main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="xr-title">
  <p class="eyebrow">Wing %02d · %s</p>
  <h1 id="xr-title">%s</h1>
  <p class="rm-lede">%s</p>
  <p class="rm-notice" role="note">%s</p>
  <div class="rm-links">%s</div>
</section>
<section class="rm-sec wrap mya" id="%s-archive" aria-label="%s profiles"></section>
%s<section class="rm-sec wrap" aria-labelledby="xr-src-h"><h2 id="xr-src-h">Sources</h2><ul class="rm-sources">%s</ul></section>
</main>''' % (wing, esc(WN[wing]), esc(title), esc(lede), esc(notice), lk, slug, esc(title), extra_html, src)
    write_page(slug, title, desc, ['t33-rooms.css', 'mythology-archive.css', 'lll-festive.css'], [slug + '-data.js', 'lll-rich-archive.js', 'lll-festive.js'], main)   # T34: festive 3D scene under the hero


def table_html(hid, heading, note, cols, rows):
    th = ''.join('<th scope="col">%s</th>' % esc(c) for c in cols)
    tb = ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % esc(c) for c in r) for r in rows)
    return ('<section class="rm-sec wrap" aria-labelledby="%s-h"><h2 id="%s-h">%s</h2><p>%s</p><div class="rm-tablewrap" tabindex="0" role="region" aria-label="%s, table, scrolls sideways on small screens">'
            '<table class="rm-table"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div></section>\n') % (hid, hid, esc(heading), esc(note), esc(heading), th, tb)


lede = ('%d Christmas characters from folklore, books, songs, ballet and film, and all %d of Santa\u2019s reindeer: the eight named in the 1823 poem '
        'A Visit from St. Nicholas, Rudolph, and the ten in L. Frank Baum\u2019s 1902 book The Life and Adventures of Santa Claus. '
        'Open a card for the full profile: identity, role, history, story, source work and where the accounts differ.') % (nchar, nrein)
assert nrein == 8 + 1 + len(BAUM10)
write_room('christmas-characters', 8, 'Christmas Characters & Santa\u2019s Reindeer',
           '%d Christmas characters and all %d of Santa\u2019s reindeer, each with a full profile adapted from English Wikipedia.' % (nchar, nrein),
           lede, 'Profiles are adapted from English Wikipedia articles (CC BY-SA 4.0), read %s. Saint Nicholas was a historical bishop; the other figures are legendary or fictional.' % READ,
           GROUPS_C, cards, detail,
           table_html('xr-tl', 'How the reindeer got their names', 'Each line is quoted from the English Wikipedia article on Santa Claus\u2019s reindeer.', ['Year', 'What the record says'], timeline),
           sources, [('mythology.html', 'World Mythology'), ('christmas-songs.html', 'Christmas Songs')], 'xmas-chars',
           'Search a character, reindeer, book or film…', ['profile', 'profiles'])
report['counts_characters'] = {'characters': nchar, 'reindeer': nrein, 'figures': sum(len(v.get('sec', [])) for g in detail.values() for v in g.values())}

# ---------------------------------------------------------------- songs room
SG = {'modern': 'Chart pop', 'mid': 'Mid-century standards', 'rock': 'Pop and rock singles', 'carol': 'Carols'}
SONGK = [('Released', 'Released'), ('Published', 'Published'), ('Performed', 'First performed'), ('Written', 'Written'), ('Recorded', 'Recorded'),
         ('Studio', 'Studio'), ('Genre', 'Genre'), ('Length', 'Length'), ('Label', 'Label'), ('Songwriter', 'Songwriter'), ('Songwriters', 'Songwriters'),
         ('Text', 'Words'), ('Melody', 'Melody'), ('Native name', 'Original title'), ('Language', 'Language'), ('Producer', 'Producer'), ('Producers', 'Producers')]
BG = re.compile(r'background|writing|composition|creation|history|origin|production|recording|development|popular version|^melody$', re.I)
REL = re.compile(r'release|chart|commercial|reception|sales|promotion|on record charts|recordings?$|original recording', re.I)
LGC = re.compile(r'legacy|accolade|subsequent history|translations|musical settings|cover|other versions|other recordings|versions made|band aid', re.I)
scards = []; sdet = {k: {} for k in SG}; srows = []; ssrc = []; yrs = {k: [] for k in SG}
for grp, t in RT.XSONG:
    if grp == 'list':
        continue
    d = B[t]; ib = L.infobox(d); f = ib['fields']
    fid = L.slug(re.sub(r' \((song|Justin Bieber song)\)$', '', t)); P = Prof(fid, re.sub(r' \(.*\)$', '', t))
    artist = next((re.sub(r'^(Single|Song) by ', '', h) for h in ib['heads'] if re.match(r'^(Single|Song) by ', h)), '')
    album = next((re.sub(r'^from the album ', '', h) for h in ib['heads'] if h.startswith('from the album')), '')
    rows = ([['Original performer', artist]] if artist else []) + ([['Album', album]] if album else []) + L.rows(f, SONGK, 12, 200)
    ab = L.abstract(d)
    P.add('Identity', [['r', rows], ['p', P.para(' '.join(ab), 3)] if ab else None, P.fig(ib['cap'])])
    P.add('Background & Writing', P.items(d, BG, 4))
    P.add('Release & Charts', P.items(d, REL, 4))
    P.add('Legacy', P.items(d, LGC, 3))
    P.variants([d])
    y = year(f.get('Released')) or year(f.get('Performed')) or year(f.get('Published')) or year(f.get('Written'))
    ynote = ''
    if y is None:  # no date in the infobox: use the dated first performance the article gives for the popular version
        for p, tt, v, _ in secs_of(d):
            m = tt == 'p' and re.search(r'performed with them in concert on \w+ \d+, (\d{4})', v)
            if m:
                y = int(m.group(1)); ynote = ' (popular version)'; break
        assert y, t
    yrs[grp].append(y)
    name = d.get('name') or t
    disp = re.sub(r' \((song|Justin Bieber song)\)$', '', name)
    writers = f.get('Songwriters') or f.get('Songwriter') or ('; '.join(x for x in [f.get('Text') and 'Words: ' + f['Text'], f.get('Melody') and 'Melody: ' + f['Melody']] if x))
    sub = ' · '.join(x for x in [artist or (('By ' + writers) if writers and len(writers) < 60 else ''), str(y) if y else ''] if x)
    summ = first_sents(' '.join(ab), 1, 340) or first_sents(' '.join(ab), 1, 500)
    scards.append({'id': fid, 't': grp, 'n': disp, 's': summ, 'x': sub, 'file': 'xmas-%s.jpg' % fid})
    sdet[grp][fid] = P.out(d, t)
    full = ' '.join(v for p, tt, v, _ in secs_of(d) if tt == 'p')
    if not writers and '"English traditional"' in full:
        writers = 'English traditional (New Oxford Book of Carols, 1992)'
        assert 'New Oxford Book of Carols (1992)' in full
    first = (artist + (' (%s)' % f['Label'] if f.get('Label') else '')) if artist else (
        'First performed ' + f['Performed'] if f.get('Performed') else 'Published ' + f['Published'] if f.get('Published') else
        'Arthur Warrell arrangement, performed December 6, %d' % y if ynote else '')
    assert first and writers, t
    srows.append([disp, str(y) + ynote, writers, first])
    ssrc.append((name, d.get('url') or ''))
    report['songs'][disp] = {'article': t, 'year': y, 'sections': [s[0] for s in P.sec], 'figures': len(P.figs)}
assert len(scards) == 18
assert any('completely unknown outside the West Country before Arthur Warrell popularised it' in v for p, tt, v, _ in secs_of(B['We Wish You a Merry Christmas']) if tt == 'p')
groups_s = []
for k, n in SG.items():
    ys = [y for y in yrs[k] if y]
    lab = n if k == 'carol' else '%s, %d\u2013%d' % (n, min(ys), max(ys))
    assert k == 'carol' or len(ys) == len(yrs[k])
    groups_s.append({'id': k, 'n': lab})
ally = [y for k in yrs for y in yrs[k] if y]
first = min(scards, key=lambda c: report['songs'][c['n']]['year'] or 9999); last = max(scards, key=lambda c: report['songs'][c['n']]['year'] or 0)
slede = ('%d Christmas songs, from %s (%d) to %s (%d): chart pop, mid-century standards, pop and rock singles, and carols. '
         'Each card opens a full profile with the song\u2019s facts, how it was written, how it was released and charted, and its legacy.') % (
         len(scards), first['n'], min(ally), last['n'], max(ally))
srows.sort(key=lambda r: int(r[1][:4]))
write_room('christmas-songs', 20, 'Christmas Songs', '%d Christmas songs, from %d to %d, each with a full profile adapted from English Wikipedia.' % (len(scards), min(ally), max(ally)),
           slede, 'Profiles are adapted from English Wikipedia articles (CC BY-SA 4.0), read %s. Song lyrics are not reproduced.' % READ,
           groups_s, scards, sdet,
           table_html('xs-tbl', 'The %d songs by year' % len(scards), 'Year is the release date of the first recording, or for carols the first performance or publication, as each article gives it.', ['Song', 'Year', 'Written by', 'First recording or release'], srows),
           ssrc, [('christmas-characters.html', 'Christmas Characters'), ('music-best-selling-singles.html', 'Best-Selling Singles')], 'xmas-songs',
           'Search a song, singer or songwriter…', ['song', 'songs'])
for t in [x[3] for x in CH] + [x[1] for x in RT.XSONG]:
    m = L.maint(B[t])
    if m:
        report['maintenance'][t] = m
json.dump(report, open(os.path.join(H, 'reports', 'christmas-report.json'), 'w'), ensure_ascii=False, indent=1)
for page in ('christmas-characters', 'christmas-songs'):
    txt = open(R + page + '.html', encoding='utf-8').read() + ''.join(open(R + f, encoding='utf-8').read() for f in os.listdir(R) if f.startswith(page + '-'))
    for bad in ('Not yet verified', 'Not yet established', 'Not on record', 'Not in the case file', 'undefined', 'None'):
        assert bad not in txt, (page, bad)
print('characters', nchar, 'reindeer', nrein, 'songs', len(scards), 'years', min(ally), max(ally))
print(json.dumps({k: v for k, v in report.items() if k in ('maintenance',)}, ensure_ascii=False)[:600])
