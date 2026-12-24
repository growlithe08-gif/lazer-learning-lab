"""T33-P3b festival rooms (Wing 05, built 24 December 2026, logged under the week of 30 December 2026).

Rooms: halloween, lunar-new-year, mid-autumn-festival, holi, obon, dia-de-los-muertos, hanukkah, world-festivals.
World Festivals also holds Songkran, Dongzhi, Yule, Boxing Day and Kwanzaa; Obon holds Tōrō nagashi from the Water lantern article.
Every sentence, row and caption is copied from the English Wikipedia articles saved in fest/raw/*.json.gz
(Wikimedia Enterprise structured contents). A field an article does not give is left out; nothing is typed in by hand
except headings, labels and computed counts, which are asserted against the rows.

Each room has an inline dossier on the festival itself (what it is, where it came from, why people celebrate, how it is
celebrated, around the world, where the accounts differ) and a card archive of related profiles in the shared
lll-rich-archive.js layout. Figures sit right below the paragraph that introduces their subject.
Lunar New Year: the twelve animals in their fixed order and the Great Race with its attributed variants; no fortune,
compatibility or feng shui readings (sections and sentences about them are left out)."""
import os, sys, re, json, gzip, glob
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..') + '/'
sys.path.insert(0, H); sys.path.insert(0, os.path.join(H, '..', 't30')); sys.path.insert(0, os.path.join(H, '..'))
import richlib as L
from room_page import write_page, esc
import campus_map as CM

B = {}
for f in sorted(glob.glob(os.path.join(H, 'fest', 'raw', '*.json.gz'))):
    for r in json.load(gzip.open(f, 'rt')):
        B[r['name']] = r
# Yule's newest revision (an unregistered edit, "adding Icelandic", revert risk 0.91) only added "Icelandic" to one list;
# use the sentence as it read before that edit.
_yj = json.dumps(B['Yule'], ensure_ascii=False)
assert _yj.count('Swedish, Icelandic and Finnish') == 2  # the description and the abstract
B['Yule'] = json.loads(_yj.replace('Swedish, Icelandic and Finnish', 'Swedish and Finnish'))
# Songkran: the article runs two sentences together ("added in..As"); separate them.
_sk = json.dumps(B['Songkran (Thailand)'], ensure_ascii=False)
assert _sk.count('added in..As') == 1
B['Songkran (Thailand)'] = json.loads(_sk.replace('added in..As', 'added in. As'))
READ = '24 December 2026'
WN = {w[0]: w[1] for w in CM.WINGS}
WING = 5
report = {'rooms': {}, 'maintenance': {}, 'omitted': []}

# Fortune-telling, compatibility and feng shui are left out of every room (the user's ruling for Lunar New Year).
PRED = re.compile(r'feng shui|fortune|compatib|horoscop|lucky (numbers?|colou?rs?|days?|years?|directions?|flowers?|signs?)|\bunlucky\b|auspicious|inauspicious|personalit|prognostic|astrolog|zodiac sign.{0,20}(predict|tell)|born in the year|born within', re.I)
BADX = re.compile(r'popular culture|in other media|other media|in film|film and television|video games|merchandise|cast|track listing|personnel|formats|lyrics|parodies|music videos?$|live performances|remixes|lawsuit|plagiarism|controvers|quotes|compatibility|years and the five elements|lunar mansion|further reading|cost$|economics|politics|guinness|battles|criticism|commerciali|in politics|^dates?$|dates in the|public holiday|nowruz and food inflation|hanukkah in the white house|courtship|matchmaking|english translation|36 temporal|^in historical records$', re.I)


FAMX = re.compile(r'violent revolution|The cultural revolution gives|butted people', re.I)


def fam(s):
    return not FAMX.search(s) and L.ok(s) and not L.XADULT.search(s) and not PRED.search(s) and not re.search(r'\bcurrently\b|\bas of 20\d\d|\brecently\b|\bupcoming\b|\bthis year\b|\blast year\b|\bnext year\b', s)


def secs_of(d):
    return [x for x in L.sections(d) if x[0]]


def bad_path(p):
    return any(BADX.search(q) or L.BAD_SEC.search(q) for q in p)


class Prof:
    """A profile or dossier: sections of blocks, each figure kept right after the paragraph it illustrates."""
    def __init__(self, room, fid, display, used=None):
        self.room = room; self.fid = fid; self.sec = []; self.used = used if used is not None else set(); self.figs = []; self.heads = set()
        self.drop = L.words(display)

    def fig(self, cap, near=None):
        if not cap or not fam(cap) or len(self.figs) >= 5 or cap in self.used or len(cap) > 300:
            return None
        if near is not None and not L.related(cap, near, self.drop):
            return None
        self.used.add(cap); n = len(self.figs) + 1
        f = 'fest-%s-%s.jpg' % (self.room, self.fid) if n == 1 else 'fest-%s-%s-%d.jpg' % (self.room, self.fid, n)
        self.figs.append(f)
        return ['f', cap, f]

    def para(self, t, n=3, maxlen=640, name=None):
        out = ''; gap = False
        for s in L.sentences(t):
            dang = re.match(r'(He|She|It|They|His|Her|Its|Their|This|These|Those|There|Here)\b', s)
            if s in self.used or not fam(s) or len(s) > 430 or (gap and dang) or re.search(r':-?\s*$', s):
                gap = True; continue
            if name and not re.search(r'\b%s\b' % re.escape(name), s):
                gap = True; continue
            gap = False
            if out and len(out) + len(s) > maxlen:
                break
            out = (out + ' ' + s).strip(); self.used.add(s)
            if out.count('. ') + 1 >= n:
                break
        return out

    def add(self, name, blocks):
        blocks = [b for b in blocks if b]
        if blocks:
            self.sec.append([name, blocks])

    def items(self, d, pat, limit=6, sents=3, prefix=None, skip=None, maxlen=640):
        """Sections whose heading matches pat become titled items; a related figure from the same section follows."""
        out = []; seen = set(); ss = secs_of(d)
        for p, t, v, _ in ss:
            if t != 'p' or p[0] == 'Abstract' or bad_path(p):
                continue
            if prefix and p[:len(prefix)] != prefix:
                continue
            if skip and any(skip.search(q) for q in p):
                continue
            if not any(pat.search(q) for q in p):
                continue
            head = p[-1]
            if head in seen or head in self.heads:
                continue
            if sents > 3:  # a story reads on through every paragraph of its section
                v = ' '.join(v2 for p2, t2, v2, _ in ss if p2 == p and t2 == 'p')
            x = self.para(v, sents, maxlen)
            if not x:
                continue
            seen.add(head); self.heads.add(head); out.append(['i', head, x])
            for cap in [v2 for p2, t2, v2, _ in ss if p2 == p and t2 == 'img']:
                y = self.fig(cap, x + ' ' + head + ' ' + ' '.join(p))
                if y:
                    out.append(y); break
            if len(seen) >= limit:
                break
        return out

    def variants(self, ds, limit=3):
        self.vpairs([(p, v) for d in ds for p, t, v, _ in secs_of(d) if t == 'p'], limit)

    def vpairs(self, pairs, limit=3):
        var = []
        if True:
            for p, v in pairs:
                if bad_path(p):
                    continue
                ss = L.sentences(v)
                for i, x in enumerate(ss):
                    if re.match(r'(He|She|It|They|His|Her|Its|Their|This|These|Those)\b', x):
                        continue
                    if L.VAR.search(x) or re.search(r'\bdisputed\b|attributed to|it has also been suggested|uncertain origin|origins? (is|are) (unclear|uncertain|disputed)|another (version|variant|legend|story)|other (sources|legends|stories) (say|said)|yet another legend|some scholars|scholars (disagree|debate|differ)|is (unclear|uncertain|debated)|vary (by|from|between) (region|place|source)|in (older|earlier|later|some|other|another|many|most) (versions?|tellings?|accounts?)|other versions|one version', x, re.I):
                        if not fam(x) or x in self.used or len(x) > 430:
                            continue
                        run = [y for y in ss[i:i + 2] if fam(y) and y not in self.used and len(y) <= 430]
                        txt = ' '.join(run)
                        if txt and len(txt) <= 760 and not any(txt in a or a in txt for a in var):
                            var.append(txt); self.used.update(run)
                        break
                if len(var) >= limit:
                    break
        self.add('Where the Accounts Differ', [['p', v] for v in var[:limit]])

    def out(self, d):
        v = d.get('version') or {}
        t = d.get('name') or ''
        return {'src': d.get('url') or 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'), 'title': t,
                'mod': (d.get('date_modified') or v.get('date') or '')[:10], 'sec': self.sec}


FEST_KEYS = [('Also called', 'Also called'), ('Official name', 'Official name'), ('Observed by', 'Observed by'), ('Type', 'Type'),
             ('Significance', 'Significance'), ('Celebrations', 'Celebrations'), ('Observances', 'Observances'), ('Date', 'Date'),
             ('Begins', 'Begins'), ('Ends', 'Ends'), ('Duration', 'Duration'), ('2027 date', 'Date in 2027'), ('Frequency', 'Frequency'),
             ('Related to', 'Related to'), ('Literal meaning', 'Literal meaning'), ('Traditional Chinese', 'Traditional Chinese'),
             ('Simplified Chinese', 'Simplified Chinese'), ('Hanyu Pinyin', 'Hanyu Pinyin')]
GEN_KEYS = FEST_KEYS + [('Type', 'Type'), ('Course', 'Course'), ('Place of origin', 'Place of origin'), ('Region or state', 'Region'),
                        ('Main ingredients', 'Main ingredients'), ('Chinese', 'Chinese'), ('Created by', 'Created by'), ('Based on', 'Based on'),
                        ('Directed by', 'Directed by'), ('Written by', 'Written by'), ('Screenplay by', 'Screenplay by'), ('Produced by', 'Produced by'),
                        ('Starring', 'Starring'), ('Music by', 'Music by'), ('Release date', 'Release date'), ('Released', 'Released'),
                        ('Running time', 'Running time'), ('Country', 'Country'), ('Language', 'Language'), ('Songwriters', 'Songwriters'),
                        ('Songwriter', 'Songwriter'), ('Producer', 'Producer'), ('Producers', 'Producers'), ('Genre', 'Genre'), ('Label', 'Label'),
                        ('Length', 'Length'), ('Recorded', 'Recorded'), ('First appearance', 'First appearance'), ('Grouping', 'Grouping'),
                        ('Sub grouping', 'Kind'), ('Folklore', 'Folklore'), ('Region', 'Region'), ('Artist', 'Artist'), ('Year', 'Year'),
                        ('Medium', 'Medium'), ('Location', 'Location')]

ORIG = re.compile(r'etymolog|^names?$|history|origin|mythology|background|historical|early|development|^about|moon worship|first year', re.I)
WHY = re.compile(r'significance|meaning|religious|symbol|legend|gods|goddess|about the festival|theology|traditional view|zoroastrian|bah|shia|jainism|sikhism|buddhism|hinduism|islam|judaism|neopagan|christian', re.I)
HOW = re.compile(r'custom|practice|celebrat|festivit|ritual|food|costume|trick|games|activit|lights|kindling|candle|blessing|maoz|altar|ofrend|calaver|dance|odori|lantern|colour|color|mooncake|parade|preceding|eve$|day$|days$|music|dreidel|gelt|haft|red envelope|firework|market|clothing|flowers|shōryō|haunted|pumpkin|prayer|zakat|giving|day \d|dahan|haft-sin|visiting|cleaning|boloni|khoncha|amu|kosa|kampirak|nauryz|uposatha|observ', re.I)
WORLD = re.compile(r'outside|geography|communities|around the world|other cultures|^similar|shared origin|analogous|local|regional|other countries|influence|abroad|east asia|southeast asia|south asia|north america|europe|latin america|asia and oceania', re.I)


def dossier(room, art, used):
    """The festival itself, read in the order a visitor asks: what, where from, why, how, where, and where accounts differ."""
    d = B[art]; ib = L.infobox(d); P = Prof(room, 'main', d.get('name') or art, used)
    ab = L.abstract(d)
    P.add('What It Is', [['r', L.rows(ib['fields'], FEST_KEYS, 12, 240)], ['p', P.para(' '.join(ab), 4, 900)], P.fig(ib['cap'])])
    if len(ab) > 1:
        rest = P.para(' '.join(ab[1:]), 3, 700)
        if rest:
            P.sec[-1][1].append(['p', rest])
    P.add('Where It Came From', P.items(d, ORIG, 6, skip=WORLD))
    P.add('Why People Celebrate', P.items(d, WHY, 6, skip=WORLD))
    P.add('How It Is Celebrated', P.items(d, HOW, 8, skip=WORLD))
    P.add('Around the World', P.items(d, WORLD, 8, sents=2))
    P.variants([d])
    return P


def article_card(room, cid, grp, art, sub=None, name=None, used=None, extra=None):
    d = B[art]; ib = L.infobox(d); nm = name or re.sub(r' \((song|film|\d{4} film|zodiac)\)$', '', d.get('name') or art)
    P = Prof(room, cid, nm, used if used is not None else set())
    ab = L.abstract(d)
    P.add('Identity', [['r', L.rows(ib['fields'], GEN_KEYS, 10, 220)], ['p', P.para(' '.join(ab), 3, 760)], P.fig(ib['cap'])])
    for p, t, v, _ in secs_of(d):
        if t == 'img' and p[0] == 'Abstract':
            y = P.fig(v, ' '.join(ab))
            if y:
                P.sec[-1][1].append(y); break
    if extra:
        for title, blocks in extra(P):
            P.add(title, blocks)
    P.add('The Story', P.items(d, re.compile(r'^(myth|tales?|lore|legends?|story|plot|synopsis|summary|folklore|the legend|mythology)$', re.I), 4, sents=9, maxlen=1500))
    P.add('History & Background', P.items(d, ORIG, 5))
    P.add('Customs & Meaning', P.items(d, re.compile(WHY.pattern + '|' + HOW.pattern + r'|description|characteristics|plot|story|synopsis|summary|legend|folklore|reception|legacy|release|writing|composition|background|production|recording|variet|types|preparation|regional', re.I), 6))
    P.variants([d])
    summ = first(ab, 1, 360) or first(ab, 1, 520)
    assert summ, art
    sub = sub if sub is not None else next((ib['fields'][k] for k in ('Type', 'Observed by', 'Place of origin', 'Release date', 'Released', 'Folklore', 'Region') if ib['fields'].get(k) and len(ib['fields'][k]) < 64), '')
    return {'id': cid, 't': grp, 'n': nm, 's': summ, 'x': sub, 'file': 'fest-%s-%s.jpg' % (room, cid)}, P.out(d), art


def section_card(room, cid, grp, art, path, name=None, sub=None, used=None):
    """A card made from one section of an article (and its subsections): every paragraph, its figures beside it."""
    d = B[art]; nm = name or path[-1]; P = Prof(room, cid, nm, set())  # a section card is the full section, so it may repeat the dossier's opening lines
    blocks = []; subs = []; first_p = ''
    for p, t, v, _ in secs_of(d):
        if p[:len(path)] != tuple(path) or bad_path(p[len(path):]):
            continue
        if len(p) == len(path):
            if t == 'p':
                x = P.para(v, 4, 900)
                if x:
                    blocks.append(['p', x]); first_p = first_p or x
            elif t == 'img':
                y = P.fig(v, ' '.join(b[1] for b in blocks if b[0] == 'p') + ' ' + nm)
                if y:
                    blocks.append(y)
            elif t == 'list':
                its = [i for i in v if fam(i) and len(i) < 300][:8]
                if its:
                    blocks.append(['p', '; '.join(its) + '.'])
        else:
            subs.append((p, t, v))
    P.add('Overview', blocks)
    items = []; seen = set()
    for p, t, v in subs:
        if t == 'p' and p[-1] not in seen:
            x = P.para(v, 3)
            if x:
                seen.add(p[-1]); items.append(['i', p[-1], x]); first_p = first_p or x
        elif t == 'img' and items:
            y = P.fig(v, items[-1][2] + ' ' + items[-1][1])
            if y:
                items.append(y)
    P.add('In Detail', items[:40])
    P.vpairs([(p, v) for p, t, v, _ in secs_of(d) if t == 'p' and p[:len(path)] == tuple(path)])
    summ = first([first_p], 1, 360) or first([first_p], 1, 600)
    if not P.sec or not summ:
        report['omitted'].append({'card': nm, 'article': art, 'section': ' > '.join(path), 'why': 'no family-safe paragraph in the section'})
        return None, None, art
    out = P.out(d); out['title'] = (d.get('name') or art) + ' § ' + ' › '.join(path)
    out['src'] = (d.get('url') or '') + '#' + path[-1].replace(' ', '_')
    return {'id': cid, 't': grp, 'n': nm, 's': summ, 'x': sub or '', 'file': 'fest-%s-%s.jpg' % (room, cid)}, out, art


def words(out):
    return len(json.dumps(out.get('sec', []), ensure_ascii=False).split())


def merged_card(room, cid, grp, art, paths, label):
    """Short regional sections, gathered into one card: one titled item per region, its figure beside it."""
    d = B[art]; P = Prof(room, cid, label, set()); items = []
    for path in paths:
        txt = ' '.join(v for p, t, v, _ in secs_of(d) if t == 'p' and p[:len(path)] == tuple(path) and not bad_path(p[len(path):]))
        x = P.para(txt, 4, 900)
        if not x:
            continue
        items.append(['i', ' › '.join(path[1:]) if len(path) > 2 else path[-1], x])
        cap = next((v for p, t, v, _ in secs_of(d) if t == 'img' and p[:len(path)] == tuple(path)), None)
        y = P.fig(cap, x + ' ' + path[-1]) if cap else None
        if y:
            items.append(y)
    P.add('Region by Region', items)
    heads = [b[1] for b in items if b[0] == 'i']
    out = P.out(d); out['title'] = (d.get('name') or art)
    summ = '%d more places: %s.' % (len(heads), ', '.join(h.split(' › ')[-1] for h in heads))
    return {'id': cid, 't': grp, 'n': label, 's': summ, 'x': '%d places' % len(heads), 'file': 'fest-%s-%s.jpg' % (room, cid)}, out


def first(paras, n=1, maxlen=360):
    out = []
    for s in L.sentences(' '.join(p for p in paras if p)):
        if fam(s) and len(s) <= maxlen:
            out.append(s)
            if len(out) >= n:
                break
    return ' '.join(out)


def sec_paths(art, top, depth=None):
    """The section paths under a top heading, in article order (for regional or practice cards)."""
    seen = []
    for p, t, v, _ in secs_of(B[art]):
        if p[0] == top and len(p) > 1 and t == 'p' and not bad_path(p):
            q = tuple(p[:depth]) if depth else tuple(p)
            if len(q) > 1 and q not in seen:
                seen.append(q)
    return seen


def table_html(hid, heading, note, cols, rows):
    th = ''.join('<th scope="col">%s</th>' % esc(c) for c in cols)
    tb = ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % esc(c) for c in r) for r in rows)
    return ('<section class="rm-sec wrap" aria-labelledby="%s-h"><h2 id="%s-h">%s</h2><p>%s</p><div class="rm-tablewrap" tabindex="0" role="region" aria-label="%s, table, scrolls sideways on small screens">'
            '<table class="rm-table"><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div></section>\n') % (hid, hid, esc(heading), esc(note), esc(heading), th, tb)


def write_room(slug, title, desc, lede, groups, cards, detail, feature, extra_html, arts, links, search, noun):
    pre = slug + '-detail-'
    for g in groups:
        assert detail[g['id']], (slug, g)
        open(R + pre + g['id'] + '.js', 'w', encoding='utf-8').write(
            '/* GENERATED by scripts/t33p3/prep_festivals.py from English Wikipedia (CC BY-SA 4.0), read %s. Loaded on first open. */\n'
            'window.LLL_RICH_DETAIL=window.LLL_RICH_DETAIL||{};window.LLL_RICH_DETAIL[%s]=%s;\n' % (READ, json.dumps(pre + g['id']), json.dumps(detail[g['id']], ensure_ascii=False, separators=(',', ':'))))
    cfg = {'root': slug + '-archive', 'cards': cards, 'groups': groups, 'store': 'fest-' + slug, 'detailPrefix': pre, 'noun': noun, 'search': search,
           'read': READ, 'allLabel': 'All', 'acc': {g['id']: g.get('acc', '#d8b46a') for g in groups}}
    if feature:
        cfg['feature'] = feature
    open(R + slug + '-data.js', 'w', encoding='utf-8').write('/* GENERATED by scripts/t33p3/prep_festivals.py. Cards and the festival dossier; full profiles load per group from %s<group>.js. */\nwindow.LLL_RICH_CFG=%s;\n' % (pre, json.dumps(cfg, ensure_ascii=False, separators=(',', ':'))))
    lk = ''.join('<a class="btn" href="%s">%s →</a>' % (esc(h), esc(n)) for h, n in links)
    srcs = []
    for a in arts:
        if a not in [x[0] for x in srcs]:
            srcs.append((a, B[a].get('url') or 'https://en.wikipedia.org/wiki/' + a.replace(' ', '_')))
    src = ''.join('<li><a href="%s" target="_blank" rel="noopener noreferrer">%s</a></li>' % (esc(u), esc(B[n].get('name') or n)) for n, u in srcs)
    feat = ('<section class="rm-sec wrap" aria-labelledby="fx-dos-h"><h2 id="fx-dos-h">%s</h2><div id="%s-archive-feature"></div></section>\n' % (esc(feature['heading']), slug)) if feature else ''
    main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="fx-title">
  <p class="eyebrow">Wing %02d · %s</p>
  <h1 id="fx-title">%s</h1>
  <p class="rm-lede">%s</p>
  <p class="rm-notice" role="note">Every sentence here is adapted from English Wikipedia articles (CC BY-SA 4.0), read %s. Where tellings of a story differ, each version is named as a version.</p>
  <div class="rm-links">%s</div>
</section>
%s<section class="rm-sec wrap mya" id="%s-archive" aria-label="%s profiles"></section>
%s<section class="rm-sec wrap" aria-labelledby="fx-src-h"><h2 id="fx-src-h">Sources</h2><ul class="rm-sources">%s</ul></section>
</main>''' % (WING, esc(WN[WING]), esc(title), esc(lede), READ, lk, feat, slug, esc(title), extra_html, src)
    write_page(slug, title, desc, ['t33-rooms.css', 'mythology-archive.css', 'lll-festive.css'], [slug + '-data.js', 'lll-rich-archive.js', 'lll-festive.js'], main)   # T34: festive 3D scene under the hero
    for a in arts:
        m = L.maint(B[a])
        if m:
            report['maintenance'][a] = m
    report['rooms'][slug] = {'cards': len(cards), 'groups': {g['id']: sum(1 for c in cards if c['t'] == g['id']) for g in groups},
                             'dossier_sections': [s[0] for s in feature['sec']] if feature else [], 'articles': len(set(arts))}


def build(slug, title, desc_fn, lede_fn, main_art, heading, groups, specs, extra_html='', links=(), search='Search…', noun=('profile', 'profiles'), extra_fn=None):
    used = set()
    feature = None
    if main_art:
        P = dossier(slug, main_art, used)
        feature = P.out(B[main_art]); feature['heading'] = heading
    cards = []; detail = {g['id']: {} for g in groups}; arts = ([main_art] if main_art else []); thin = {}
    for sp in specs:
        kind = sp[0]
        if kind == 'a':
            _, cid, grp, art = sp[:4]; kw = sp[4] if len(sp) > 4 else {}
            c, out, a = article_card(slug, cid, grp, art, used=used, extra=(extra_fn(cid) if extra_fn else None), **kw)
        else:
            _, cid, grp, art, path = sp[:5]; kw = sp[5] if len(sp) > 5 else {}
            c, out, a = section_card(slug, cid, grp, art, path, used=used, **kw)
            if c is None:
                continue
        if kind == 's' and len(sp) > 6 and sp[6] and words(out) < 100:
            thin.setdefault((grp, art, sp[6]), []).append(sp[4]); continue
        assert cid not in [x['id'] for x in cards], cid
        cards.append(c); detail[grp][cid] = out; arts.append(a)
    for (grp, art, label), paths in thin.items():
        c, out = merged_card(slug, 'more-' + grp, grp, art, paths, label)
        cards.append(c); detail[grp][c['id']] = out
    n = len(cards)
    write_room(slug, title, desc_fn(n), lede_fn(n, cards), groups, cards, detail, feature, extra_html, arts, links, search, noun)
    for txt in [json.dumps(feature, ensure_ascii=False) if feature else ''] + [json.dumps(detail, ensure_ascii=False)]:
        for bad in ('Not yet verified', 'Not yet established', 'Not on record', 'undefined', 'feng shui', 'Feng shui'):
            assert bad not in txt, (slug, bad)
    return cards


def regional(art, top, grp, prefix, depth=None, limit=40, name_fn=None, merge='More places'):
    out = []
    for p in sec_paths(art, top, depth)[:limit]:
        cid = prefix + L.slug(p[-1])
        out.append(('s', cid, grp, art, p, {'name': name_fn(p) if name_fn else p[-1]}, merge))
    return out


# ================================================================ Halloween
build('halloween', 'Halloween: Traditions, Characters, Films & Music',
      lambda n: 'Halloween explained: where it came from, why it is kept on 31 October and how people celebrate it, with %d profiles of its customs, characters, films and songs.' % n,
      lambda n, c: 'Halloween falls on 31 October, the eve of All Saints\u2019 Day. Read the full dossier on where it came from, why people keep it and how it is celebrated, then open %d profiles: trick-or-treating, the jack-o\u2019-lantern, the Headless Horseman, and the Halloween films and songs.' % n,
      'Halloween', 'The Festival', [
          {'id': 'custom', 'n': 'Customs', 'acc': '#f0a04b'}, {'id': 'char', 'n': 'Characters & legends', 'acc': '#b8c4e8'},
          {'id': 'film', 'n': 'Films', 'acc': '#d8b46a'}, {'id': 'music', 'n': 'Music', 'acc': '#e88a6a'}], [
          ('a', 'trick-or-treating', 'custom', 'Trick-or-treating'),
          ('a', 'jack-o-lantern', 'custom', "Jack-o'-lantern"),
          ('s', 'costumes', 'custom', 'Halloween', ('Costumes',)),
          ('s', 'games', 'custom', 'Halloween', ('Games and other activities',), {'name': 'Games & activities'}),
          ('s', 'haunted-attractions', 'custom', 'Halloween', ('Haunted attractions',)),
          ('s', 'halloween-food', 'custom', 'Halloween', ('Food',), {'name': 'Halloween food'}),
          ('s', 'symbols', 'char', 'Halloween', ('Symbols',), {'name': 'Symbols & figures of Halloween'}),
          ('a', 'headless-horseman', 'char', 'Headless Horseman'),
          ('a', 'hocus-pocus', 'film', 'Hocus Pocus (1993 film)', {'name': 'Hocus Pocus'}),
          ('a', 'great-pumpkin', 'film', "It's the Great Pumpkin, Charlie Brown"),
          ('a', 'nightmare-before-christmas', 'film', 'The Nightmare Before Christmas'),
          ('a', 'casper', 'film', 'Casper (film)', {'name': 'Casper'}),
          ('a', 'monster-mash', 'music', 'Monster Mash'),
          ('a', 'thriller', 'music', 'Thriller (song)', {'name': 'Thriller'}),
          ('a', 'ghostbusters', 'music', 'Ghostbusters (song)', {'name': 'Ghostbusters'})],
      links=[('dia-de-los-muertos.html', 'Día de los Muertos'), ('christmas-characters.html', 'Christmas Characters'), ('world-festivals.html', 'World Festivals')],
      search='Search a custom, character, film or song…')

# ================================================================ Lunar New Year
Z = B['Chinese zodiac']
RACE = [v for p, t, v, _ in secs_of(Z) if p == ('Origin stories', 'Great Race') and t == 'p']
RVAR = [v for p, t, v, _ in secs_of(Z) if p == ('Origin stories', 'Great Race', 'Variations') and t == 'p']
RACECAP = next(v for p, t, v, _ in secs_of(Z) if p == ('Origin stories', 'Great Race') and t == 'img')
ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
ORDN = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
assert 'The zodiac traditionally begins with the sign of the Rat' in ' '.join(v for p, t, v, _ in secs_of(Z) if p == ('Signs',) and t == 'p')
# The order is checked against each animal's own article ("the third of the 12-year cycle" and so on).
for i, a in enumerate(ANIMALS):
    ab = ' '.join(L.abstract(B[a + ' (zodiac)']))
    assert re.search(r'\b%s\b' % ORDN[i], ab, re.I), (a, ab[:200])
# 2026 is a Horse year and 2019 a Pig year in the articles; the cycle years below are counted from that.
assert '17 February (Horse)' in L.infobox(B['Chinese New Year'])['fields']['2026 date']
assert re.search(r'2019', ' '.join(L.abstract(B['Pig (zodiac)'])))
assert ANIMALS[(2026 - 4) % 12] == 'Horse' and ANIMALS[(2019 - 4) % 12] == 'Pig'
RACE_FOR = {}
for i, a in enumerate(ANIMALS):
    key = a if a != 'Goat' else 'Goat'
    RACE_FOR[a] = [s for v in RACE for s in L.sentences(v) if re.search(r'\b%s\b' % key, s)]
    assert RACE_FOR[a], a
for v in RVAR + RACE:
    assert not PRED.search(v)
assert any('Rat pushed the Cat into the water' in v for v in RACE) and any('bring rain' in v for v in RACE) and any('puff of breath' in v for v in RACE)
# Neither of these tellings is in the saved articles, so neither appears in the room (reported, per the user's ruling).
alltxt = ' '.join(v for d in B.values() for p, t, v, _ in secs_of(d) if t == 'p')
for miss, pat in [('the centipede (or worm) and the rooster\u2019s crown', r'centipede|earthworm'), ('the Dragon putting out a village fire', r'(dragon[^.]{0,120}(put out|extinguish)[^.]{0,40}fire)')]:
    assert not re.search(pat, ' '.join(RACE + RVAR), re.I)
    report['omitted'].append({'version': miss, 'found_in_saved_articles': bool(re.search(pat, alltxt, re.I))})
BRANCH = {}
for a in ANIMALS:
    ab = ' '.join(L.abstract(B[a + ' (zodiac)']))
    m = re.search(r'Earthly Branch(?: symbol| character)?,? (\S)\s?\(?(\w*)', ab)
    if m and re.match(r'[\u4e00-\u9fff]', m.group(1)):
        BRANCH[a] = m.group(1)
YEARS = {a: [y for y in range(1924, 2045) if ANIMALS[(y - 4) % 12] == a] for a in ANIMALS}


def zodiac_extra(cid):
    a = next((x for x in ANIMALS if 'zodiac-' + x.lower() == cid), None)
    if not a:
        if cid == 'great-race':
            return lambda P: [('The Story, Animal by Animal', [['p', v] for v in RACE[:2]] + [P.fig(RACECAP)] + [['p', v] for v in RACE[2:]]),
                              ('Other Tellings', [['p', v] for v in RVAR])]
        return None
    i = ANIMALS.index(a)

    def f(P):
        rows = [['Place in the cycle', '%d of 12' % (i + 1)]]
        if a in BRANCH:
            rows.append(['Earthly Branch', BRANCH[a]])
        rows.append(['Recent years', ', '.join(str(y) for y in YEARS[a] if 1984 <= y <= 2040) + ' (each year begins at Chinese New Year)'])
        txt = ' '.join(s for s in RACE_FOR[a] if s not in P.used)
        P.used.update(RACE_FOR[a])
        more = [x for pp, t, v, _ in secs_of(Z) if t == 'p' and pp[:2] != ('Origin stories', 'Great Race') and not bad_path(pp) for x in L.sentences(v)
                if re.search(r'\b%s\b' % a, x) and fam(x) and x not in P.used and len(x) < 430][:3]
        P.used.update(more)
        return [('In the Cycle', [['r', rows]]), ('In the Great Race', [['p', txt]] if txt else []), ('Elsewhere in the Zodiac', [['p', m] for m in more])]
    return f


lny_rows = [[str(i + 1), a, BRANCH.get(a, ''), ', '.join(str(y) for y in YEARS[a] if 2000 <= y <= 2035), ' '.join(RACE_FOR[a][:1])] for i, a in enumerate(ANIMALS)]
lny_table = table_html('lny-order', 'The twelve animals in order',
                       'The order is fixed, whichever story is told to explain it. Years are counted along the twelve-year cycle; each animal\u2019s year begins at Chinese New Year, not on 1 January. The last column quotes the first line about each animal in the Great Race as English Wikipedia tells it.',
                       ['Place', 'Animal', 'Earthly Branch', 'Years, 2000\u20132035', 'In the Great Race'], lny_rows)
build('lunar-new-year', 'Lunar New Year & the Twelve Animals',
      lambda n: 'Lunar New Year explained, with the twelve zodiac animals in their fixed order, the Great Race and its other tellings, and %d profiles.' % n,
      lambda n, c: 'Chinese New Year, the Spring Festival, begins the year on the traditional lunisolar calendar; in 2027 it falls on 6 February, the start of the Year of the Goat. Read how it began and how it is kept, then meet the twelve animals in their fixed order, from the Rat to the Pig, and the Great Race with every telling named as a version. %d profiles in all.' % n,
      'Chinese New Year', 'The Festival', [
          {'id': 'fest', 'n': 'Customs & legends', 'acc': '#ef5b5b'}, {'id': 'race', 'n': 'The Great Race', 'acc': '#d8b46a'},
          {'id': 'animals', 'n': 'The twelve animals', 'acc': '#f0c060'}, {'id': 'world', 'n': 'Around Asia', 'acc': '#9fc4e8'}], [
          ('a', 'lunar-new-year', 'fest', 'Lunar New Year', {'name': 'Lunar New Year across Asia'}),
          ('a', 'nian', 'fest', 'Nian'),
          ('a', 'lion-dance', 'fest', 'Lion dance'),
          ('a', 'red-envelope', 'fest', 'Red envelope'),
          ('s', 'cny-food', 'fest', 'Chinese New Year', ('Traditional food',), {'name': 'New Year food'}),
          ('s', 'cny-fireworks', 'fest', 'Chinese New Year', ('Practices', 'Fireworks'), {'name': 'Fireworks'}),
          ('s', 'cny-spring-travel', 'fest', 'Chinese New Year', ('Practices', 'Spring travel'), {'name': 'Spring travel'}),
          ('a', 'great-race', 'race', 'Chinese zodiac', {'name': 'The Great Race', 'sub': 'Why the animals are in this order'})] +
      [('a', 'zodiac-' + a.lower(), 'animals', a + ' (zodiac)', {'name': 'The ' + a, 'sub': '%s of 12' % ORDN[i].capitalize()}) for i, a in enumerate(ANIMALS)] +
      regional('Chinese New Year', 'Festivities outside China', 'world', 'cny-', depth=2),
      extra_html=lny_table, links=[('mid-autumn-festival.html', 'Mid-Autumn Festival'), ('mythology.html', 'World Mythology'), ('world-festivals.html', 'World Festivals')],
      search='Search an animal, custom or country…', extra_fn=zodiac_extra)
assert ANIMALS[(2027 - 4) % 12] == 'Goat' and '6 February (Goat)' in L.infobox(B['Chinese New Year'])['fields']['2027 date']

# ================================================================ Mid-Autumn
build('mid-autumn-festival', 'Mid-Autumn Festival: Chang\u2019e, Hou Yi & the Moon',
      lambda n: 'The Mid-Autumn Festival explained, with the legend of Chang\u2019e and Hou Yi in its different tellings, mooncakes, lanterns and %d profiles.' % n,
      lambda n, c: 'The Mid-Autumn Festival falls on the 15th day of the 8th lunar month, when the moon is held to be at its fullest; in 2027 that is 15 September. Read how it began and how families keep it, then open %d profiles: Chang\u2019e and the archer Hou Yi, the Moon rabbit, Wu Gang, the mooncake and the moon festivals of neighbouring countries.' % n,
      'Mid-Autumn Festival', 'The Festival', [
          {'id': 'legend', 'n': 'Legends of the moon', 'acc': '#e8dcb0'}, {'id': 'custom', 'n': 'Customs & food', 'acc': '#f0c060'},
          {'id': 'world', 'n': 'Moon festivals elsewhere', 'acc': '#9fc4e8'}], [
          ('a', 'change', 'legend', "Chang'e", {'name': 'Chang\u2019e'}),
          ('a', 'hou-yi', 'legend', 'Hou Yi'),
          ('a', 'moon-rabbit', 'legend', 'Moon rabbit'),
          ('a', 'wu-gang', 'legend', 'Wu Gang'),
          ('a', 'mooncake', 'custom', 'Mooncake'),
          ('s', 'lanterns', 'custom', 'Mid-Autumn Festival', ('Celebration', 'Lanterns'), {'name': 'Lanterns'}),
          ('s', 'other-foods', 'custom', 'Mid-Autumn Festival', ('Celebration', 'Other foods and food displays'), {'name': 'Other foods'}),
          ('s', 'games', 'custom', 'Mid-Autumn Festival', ('Celebration', 'Games and activities'), {'name': 'Games & activities'})] +
      regional('Mid-Autumn Festival', 'Similar holidays in other cultures', 'world', 'ma-', depth=2),
      links=[('lunar-new-year.html', 'Lunar New Year'), ('mythology.html', 'World Mythology'), ('world-festivals.html', 'World Festivals')],
      search='Search a legend, food or country…')
assert '15 September' in L.infobox(B['Mid-Autumn Festival'])['fields']['2027 date']

# ================================================================ Holi
HOLI_REG = [q for q in sec_paths('Holi', 'Celebrations') if len(q) == 3 and q[1] == 'India'] + [q for q in sec_paths('Holi', 'Celebrations') if q == ('Celebrations', 'Pakistan')]
build('holi', 'Holi: the Festival of Colours',
      lambda n: 'Holi explained: the legends behind it, Holika Dahan, the colours and how it is celebrated across India and beyond, with %d profiles.' % n,
      lambda n, c: 'Holi, the festival of colours, is kept at Phalguna Purnima, the full moon of the month of Phalguna. Read why it is celebrated and how, then open %d profiles: the legend of Holika, Radha and Krishna, the bonfire night, the main day, the colours and their traditional sources, and how %d regions keep the festival.' % (n, len(HOLI_REG)),
      'Holi', 'The Festival', [
          {'id': 'legend', 'n': 'Legends', 'acc': '#ff9a4d'}, {'id': 'custom', 'n': 'Celebrations & colours', 'acc': '#f06aa0'},
          {'id': 'region', 'n': 'Across India and beyond', 'acc': '#6fcf8e'}], [
          ('a', 'holika', 'legend', 'Holika'),
          ('s', 'radha-krishna', 'legend', 'Holi', ('Gods and goddesses', 'Radha Krishna'), {'name': 'Radha and Krishna'}),
          ('s', 'kama-rati', 'legend', 'Holi', ('Gods and goddesses', 'Kama and Rati'), {'name': 'Kama and Rati'}),
          ('s', 'holika-dahan', 'custom', 'Holi', ('Celebrations', 'Holika Dahan'), {'name': 'Holika Dahan, the bonfire night'}),
          ('s', 'main-day', 'custom', 'Holi', ('Celebrations', 'Main day'), {'name': 'The main day'}),
          ('s', 'colours', 'custom', 'Holi', ('Holi colours',), {'name': 'The colours'})] +
      [('s', 'holi-' + L.slug(q[-1]), 'region', 'Holi', q, {}, 'More regions') for q in HOLI_REG],
      links=[('world-festivals.html', 'World Festivals'), ('mythology.html', 'World Mythology')],
      search='Search a legend, custom or region…')

# ================================================================ Obon
build('obon', 'Obon: the Festival of the Ancestors',
      lambda n: 'Obon explained: how Japanese families welcome and send off the spirits of their ancestors, with Bon Odori, lanterns and altars, in %d profiles.' % n,
      lambda n, c: 'Obon, or Bon, is the Japanese Buddhist custom of honouring the spirits of one\u2019s ancestors, kept over about four days in summer. Read where it came from and how it is kept, then open %d profiles: the Bon Odori dance, the altar, the lights, the floating lanterns of t\u014dr\u014d nagashi, the cucumber horse and eggplant cow, and Obon in the Ryukyu Islands, Korea and the Americas.' % n,
      'Obon', 'The Festival', [
          {'id': 'custom', 'n': 'Practices', 'acc': '#f3a6c4'}, {'id': 'shared', 'n': 'Festivals of shared origin', 'acc': '#d8b46a'},
          {'id': 'world', 'n': 'Obon outside Japan', 'acc': '#9fc4e8'}],
      [('s', 'obon-' + L.slug(q[-1]), 'custom', 'Obon', q, {}, 'More practices') for q in sec_paths('Obon', 'Practices')] +
      [('s', 'toro-nagashi', 'custom', 'Water lantern', ('East Asia', 'Japan'), {'name': 'T\u014dr\u014d nagashi: floating lanterns'})] +
      [('s', 'obon-' + L.slug(q[-1]), 'shared', 'Obon', q, {}, 'More festivals of shared origin') for q in sec_paths('Obon', 'Festivals of shared origin') if len(q) == 3] +
      [('s', 'obon-' + L.slug(q[-1]), 'world', 'Obon', q, {}, 'More places') for q in sec_paths('Obon', 'Celebrations outside Japan')],
      links=[('dia-de-los-muertos.html', 'Día de los Muertos'), ('mid-autumn-festival.html', 'Mid-Autumn Festival'), ('world-festivals.html', 'World Festivals')],
      search='Search a practice or country…')

# ================================================================ Día de los Muertos
DOD_MX = [q for q in sec_paths('Day of the Dead', 'Observance in Mexico') if len(q) == 2]
DOD_OUT = sec_paths('Day of the Dead', 'Observances outside of Mexico', 2) + sec_paths('Day of the Dead', 'Similar or related festivities', 2)
build('dia-de-los-muertos', 'Día de los Muertos: the Day of the Dead',
      lambda n: 'The Day of the Dead explained: why Mexican families remember their dead on 1 and 2 November, the ofrenda, calaveras and La Catrina, in %d profiles.' % n,
      lambda n, c: 'The Day of the Dead, Día de los Muertos, is kept on 1 and 2 November, when families in Mexico and beyond pray for and remember friends and relatives who have died. Read where it came from and how it is kept, then open %d profiles: the ofrenda, La Calavera Catrina, calaveras, the Mexico City parade, the film Coco and related festivals from Belize to the Philippines.' % n,
      'Day of the Dead', 'The Festival', [
          {'id': 'custom', 'n': 'In Mexico', 'acc': '#f0a04b'}, {'id': 'icon', 'n': 'Icons & film', 'acc': '#f06aa0'},
          {'id': 'world', 'n': 'Beyond Mexico', 'acc': '#9fc4e8'}],
      [('a', 'ofrenda', 'custom', 'Ofrenda')] +
      [('s', 'dod-' + L.slug(q[-1]), 'custom', 'Day of the Dead', q, {}, 'More traditions in Mexico') for q in DOD_MX if not re.search(r'altars', q[-1], re.I)] +
      [('a', 'la-catrina', 'icon', 'La Calavera Catrina'), ('a', 'coco', 'icon', 'Coco (2017 film)', {'name': 'Coco'})] +
      [('s', 'dod-' + L.slug(q[-1]), 'world', 'Day of the Dead', q, {'name': ('Related festivals: ' if q[0].startswith('Similar') else 'Kept in: ') + q[-1]}, 'More places') for q in DOD_OUT],
      links=[('halloween.html', 'Halloween'), ('obon.html', 'Obon'), ('world-festivals.html', 'World Festivals')],
      search='Search a tradition, icon or country…')

# ================================================================ Hanukkah
build('hanukkah', 'Hanukkah: the Festival of Lights',
      lambda n: 'Hanukkah explained: the eight nights, the menorah, the blessings, the dreidel, the foods and the history behind the festival, in %d profiles.' % n,
      lambda n, c: 'Hanukkah, the Jewish Festival of Lights, is kept for eight nights from the 25th of Kislev; in 2027 it begins at sunset on 24 December. Read its history and why it is kept, then open %d profiles: kindling the lights night by night, the blessings and Maoz Tzur, the dreidel, Hanukkah gelt, the foods and the songs.' % n,
      'Hanukkah', 'The Festival', [
          {'id': 'ritual', 'n': 'Rituals', 'acc': '#9fc4e8'}, {'id': 'custom', 'n': 'Customs', 'acc': '#d8b46a'},
          {'id': 'history', 'n': 'Sources & history', 'acc': '#c9a46a'}],
      [('s', 'han-' + L.slug(q[-1]), 'ritual', 'Hanukkah', q, {}, 'More rituals') for q in sec_paths('Hanukkah', 'Rituals', 2)] +
      [('s', 'han-' + L.slug(q[-1]), 'custom', 'Hanukkah', q, {}, 'More customs') for q in sec_paths('Hanukkah', 'Customs')] +
      [('s', 'han-' + L.slug(q[-1]), 'history', 'Hanukkah', q, {}, 'More sources') for q in sec_paths('Hanukkah', 'Historical sources')],
      links=[('christmas-characters.html', 'Christmas Characters'), ('world-festivals.html', 'World Festivals')],
      search='Search a ritual, custom or source…')
assert '24 December' in L.infobox(B['Hanukkah'])['fields']['2027 date']

# ================================================================ World festivals
WF = [('diwali', 'Diwali', 'light'), ('vesak', 'Vesak', 'faith'), ('eid-al-fitr', 'Eid al-Fitr', 'faith'), ('nowruz', 'Nowruz', 'season'),
      ('carnival', 'Carnival', 'season'), ('thanksgiving', 'Thanksgiving', 'season'), ('songkran', 'Songkran (Thailand)', 'season'),
      ('dongzhi', 'Dongzhi', 'winter'), ('yule', 'Yule', 'winter'), ('boxing-day', 'Boxing Day', 'winter'), ('kwanzaa', 'Kwanzaa', 'winter')]
wf_rows = []
for cid, art, g in WF:
    f = L.infobox(B[art])['fields']
    wf_rows.append([re.sub(r' \(Thailand\)$', '', B[art].get('name') or art), f.get('Observed by', ''), f.get('Date', '') if len(f.get('Date', '')) < 120 else '', f.get('2027 date', '')])
# (section title, [(heading pattern, sentences per item), ...]); the Songkran myth is long, so only its opening line is used
WF_DEEP = {
    'songkran': [('Origin & Myth', [(r'^etymology$', 7), (r'^origin and myths$', 1)]), ('How Songkran Is Kept', [(r'^(practices|regional practices|elsewhere)$', 7)])],
    'kwanzaa': [('The Seven Principles', [(r'^nguzo saba', 7)]), ('How Kwanzaa Began', [(r'^history and etymology$', 7)]), ('How It Is Kept', [(r'^(symbols|observances|karamu|adherence|practice outside)', 7)])],
    'boxing-day': [('Where the Name Comes From', [(r'^(etymology|date)$', 7)]), ('How the Day Is Spent', [(r'^(shopping|comparisons to black friday|sport|food)$', 7)])],
    'dongzhi': [('How Dongzhi Is Kept', [(r'^(china|korea|taiwan)$', 7)])],
}


def ordered_items(art, head):
    """An ordered list in a section (such as the Seven Principles), one titled item per entry 'Name (English): text'."""
    def find(secs):
        for x in secs or []:
            if x.get('type') == 'section':
                if re.match(head, x.get('name') or '', re.I):
                    return x
                y = find(x.get('has_parts'))
                if y:
                    return y
    sec = find(B[art].get('sections')); out = []
    for h in (sec or {}).get('has_parts') or []:
        if h.get('type') in ('ordered_list', 'list'):
            for it in h.get('has_parts') or []:
                m = re.match(r'([^:]{2,60}):\s*(.+)$', it.get('value', ''))
                if m and fam(m.group(2)):
                    out.append(['i', m.group(1).strip(), m.group(2).strip()])
    return out


def wf_extra(cid):
    if cid not in WF_DEEP:
        return None
    art = {c: a for c, a, g in WF}[cid]

    def f(P):
        out = []
        for title, pats in WF_DEEP[cid]:
            blocks = []
            for pat, n in pats:
                blocks += P.items(B[art], re.compile(pat, re.I), 8, sents=n, maxlen=1300 if n > 3 else 640)
            if cid == 'kwanzaa' and title == 'The Seven Principles':
                seven = ordered_items(art, r'^nguzo saba')
                assert len(seven) == 7, seven
                blocks += seven
            out.append((title, blocks))
        return out
    return f


build('world-festivals', 'Festivals Around the World',
      lambda n: '%d festivals and holidays celebrated around the world, each with a full profile: what it marks, where it came from and how it is kept.' % n,
      lambda n, c: 'Festivals of light, faith and the turning year from around the world: %s. Each card opens a full profile of what the festival marks, where it came from and how it is kept. The Wing 05 festival rooms hold Halloween, Lunar New Year, the Mid-Autumn Festival, Holi, Obon, Día de los Muertos and Hanukkah.' % ', '.join(x['n'] for x in c),
      None, None, [
          {'id': 'light', 'n': 'Festivals of light', 'acc': '#f0c060'}, {'id': 'faith', 'n': 'Holy days', 'acc': '#9fc4e8'},
          {'id': 'season', 'n': 'New year & harvest', 'acc': '#6fcf8e'}, {'id': 'winter', 'n': 'Midwinter & year\u2019s end', 'acc': '#b8c4e8'}],
      [('a', cid, g, art, ({'name': 'Songkran'} if art.startswith('Songkran') else {})) for cid, art, g in WF],
      extra_html=table_html('wf-tbl', 'When they fall', 'As each article\u2019s infobox gives it. Festivals kept by a lunar or lunisolar calendar move against the Gregorian year.', ['Festival', 'Observed by', 'Date', 'Date in 2027'], wf_rows),
      links=[('halloween.html', 'Halloween'), ('lunar-new-year.html', 'Lunar New Year'), ('holi.html', 'Holi'), ('hanukkah.html', 'Hanukkah')],
      search='Search a festival or custom…', noun=('festival', 'festivals'), extra_fn=wf_extra)

json.dump(report, open(os.path.join(H, 'reports', 'festivals-report.json'), 'w'), ensure_ascii=False, indent=1)
for k, v in report['rooms'].items():
    print(k, v['cards'], v['groups'], v['dossier_sections'])
print('maintenance', report['maintenance']); print('omitted', report['omitted'])
