"""T33-P3 Wing 08 (Library & Languages) rooms, from English Wikipedia
articles read through Firecrawl on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is written only
when its raw file exists; rows are never typed in by hand. Totals and shares are counted from the rows."""
import os, re, json, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 8, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None

def num(s):
    s = T(s).replace(',', ''); return float(s) if re.fullmatch(r'\d+(\.\d+)?', s) else None

def mill(s):  # first figure in a sales text, in millions: '>200 million' -> 200, '100–150 million' -> 100
    m = re.search(r'(\d[\d,.]*)', s); return float(m.group(1).replace(',', '')) if m else None

# ---- best-selling books (revision of 22 Dec 2026)
h = raw('wp-list-of-best-selling-books')
if h:
    tb = HT.tables(h)
    BANDS = ['More than 100 million copies', 'Between 50 million and 100 million copies', 'Between 20 million and 50 million copies', 'Between 10 million and 20 million copies']
    SB = ['More than 100 million copies', 'Between 50 million and 100 million copies', 'Between 30 million and 50 million copies', 'Between 20 million and 30 million copies', 'Between 15 million and 20 million copies']
    RB = ['More than 100 million copies', 'Between 50 million and 100 million copies', 'Between 30 million and 50 million copies', 'Between 20 million and 30 million copies']
    def grab(idx, bands, kind):
        out = []
        for i, band in zip(idx, bands):
            t = tb[i]; hd = [T(x[1]) for x in t[0]]
            assert hd[0] == kind and hd[1] == 'Author(s)', hd
            for r in t[1:]:
                if not r: continue
                c = [T(x[1]) for x in r]; d = dict(zip(hd, c))
                sales = d.get('Approximate sales') or d.get('Approx. sales')
                row = {'title': c[0], 'wp': link(r[0][0]), 'by': c[1], 'lang': c[2], 'sales': sales, 'sk': mill(sales), 'band': band.replace(' copies', '')}
                if kind == 'Book series':
                    row['parts'] = c[3]; row['years'] = c[4]; row['genre'] = d.get('Genre', '')
                else:
                    row['first'] = c[3]; row['genre'] = d.get('Genre', '')
                assert row['sk'] is not None, row
                out.append(row)
        return out
    B = grab(range(0, 4), BANDS, 'Book'); S = grab(range(4, 9), SB, 'Book series'); R = grab(range(9, 13), RB, 'Book')
    assert len(B) == 8 + 19 + 72 + 71 and len(S) == 35 + 23 + 23 + 32 + 21 and len(R) == 6 + 4 + 6 + 4  # empty mw-empty-elt rows skipped, (len(B), len(S), len(R))
    assert B[0]['title'] == 'A Tale of Two Cities' and B[0]['sales'] == '>200 million' and S[0]['title'] == 'Harry Potter' and S[0]['sales'] == '600 million'
    bl = Counter(x['lang'] for x in B); top100 = [x['title'] for x in B if x['band'].startswith('More than 100')]
    print('  books', len(B), len(S), len(R), bl.most_common(4), len(top100))
    assert len(top100) == 8 and top100[:3] == ['A Tale of Two Cities', 'The Little Prince (Le Petit Prince)', 'The Alchemist (O Alquimista)'] and bl['English'] == 126
    hp = [x for x in B if x['title'] == "Harry Potter and the Philosopher's Stone"][0]; assert hp['sales'] == '120 million'
    bcols = [{'k': 'title', 'label': 'Book', 'link': 'wp'}, {'k': 'by', 'label': 'Author'}, {'k': 'lang', 'label': 'Original language'}, {'k': 'first', 'label': 'First published'}, {'k': 'sales', 'label': 'Approximate sales', 'sortk': 'sk'}, {'k': 'genre', 'label': 'Genre'}, {'k': 'band', 'label': 'Band'}]
    room(spec('lib-best-selling-books', 'The Best-Selling Books', 'The best-selling individual books, book series and regularly updated books of all time, with authors, languages, first publication and approximate sales, from the English Wikipedia list of best-selling books.',
        'A Tale of Two Cities by Charles Dickens, first published in 1859, heads the English Wikipedia list of best-selling books, at more than 200 million copies. %d single books are listed at more than 100 million, among them The Little Prince, The Alchemist and Harry Potter and the Philosopher\u2019s Stone. Harry Potter is the best-selling series, at 600 million copies. Of the %d individual books on the list, %d were first written in English. The article sets aside the Bible, which Guinness World Records counts as the best-selling book of all time with an estimated 5 to 7 billion copies distributed, along with other religious texts.' % (len(top100), len(B), bl['English']),
        'Every row comes from the thirteen tables in the English Wikipedia article List of best-selling books (revision of 22 December 2026), read on %s. Sales are the article\u2019s approximate figures, written as it writes them; some are numbers printed rather than sold, as the article warns, and figures from before point-of-sale records are estimates by sellers, publishers or authors. Comics and textbooks are not included. Sorting by sales uses the first figure in each entry. The count by language is made here from the rows.' % READ,
        [{'id': 'tr-books', 'heading': 'Best-selling individual books', 'note': 'In the article\u2019s order, by sales band. Search by title, author or language.', 'sort': None, 'cols': bcols, 'rows': B},
         {'id': 'tr-book-series', 'heading': 'Best-selling book series', 'note': 'In the article\u2019s order.', 'sort': None,
          'cols': [{'k': 'title', 'label': 'Series', 'link': 'wp'}, {'k': 'by', 'label': 'Author'}, {'k': 'lang', 'label': 'Original language'}, {'k': 'parts', 'label': 'Instalments'}, {'k': 'years', 'label': 'Published'}, {'k': 'sales', 'label': 'Approximate sales', 'sortk': 'sk'}, {'k': 'band', 'label': 'Band'}], 'rows': S},
         {'id': 'tr-book-updated', 'heading': 'Best-selling regularly updated books', 'note': 'Books brought out again in updated editions, as the article groups them.', 'sort': None,
          'cols': [{'k': 'title', 'label': 'Book', 'link': 'wp'}, {'k': 'by', 'label': 'Author'}, {'k': 'lang', 'label': 'Original language'}, {'k': 'first', 'label': 'Published'}, {'k': 'sales', 'label': 'Approximate sales', 'sortk': 'sk'}, {'k': 'band', 'label': 'Band'}], 'rows': R}],
        [('library.html', 'The Library'), ('languages.html', 'Languages')], [WP('List of best-selling books')]))

# ---- languages by total speakers (revision of 27 Nov 2026)
h = raw('wp-list-of-languages-by-total-number-of-speakers')
if h:
    tb = HT.tables(h); t = tb[0]
    assert [T(x[1]) for x in t[1]] == ['Language', 'Family', 'Branch', '1st, language, (L1)', '2nd, language, (L2)', 'Total, (L1+L2)', 'UN official language'], [T(x[1]) for x in t[1]]
    def mn(s): return None if s in ('N/a', '') else (0.5 if s == '<1' else float(s.replace(',', '')))
    L = []
    for r in t[2:]:
        c = [T(x[1]) for x in r]
        L.append({'lang': c[0].replace(', (', ' ('), 'wp': link(r[0][0]), 'fam': c[1], 'br': '' if c[2] == 'N/a' else c[2], 'l1': '' if c[3] == 'N/a' else c[3], 'l1k': mn(c[3]), 'l2': '' if c[4] == 'N/a' else c[4], 'l2k': mn(c[4]), 'tot': mn(c[5]), 'un': c[6]})
    assert len(L) == 38 and L[0]['lang'].startswith('English') and L[0]['tot'] == 1493 and L[1]['lang'].startswith('Mandarin') and L[1]['tot'] == 1183
    assert all(x['tot'] for x in L) and min(x['tot'] for x in L) >= 50
    un = [x['lang'] for x in L if x['un'] == 'Yes']; fam = Counter(x['fam'] for x in L)
    l1top = max(L, key=lambda x: x['l1k'] or 0); msa = [x for x in L if x['lang'].startswith('Modern Standard Arabic')][0]
    assert l1top['lang'].startswith('Mandarin') and l1top['l1k'] == 988 and msa['l1k'] == 0 and len(un) == 6
    F = tb[1]; assert [T(x[1]) for x in F[0]] == ['Language', 'Percentage of world population (2022)']
    FB = [{'lang': T(r[0][1]), 'pct': T(r[1][1]), 'pk': float(T(r[1][1]).rstrip('%'))} for r in F[1:]]
    assert len(FB) == 10 and FB[0]['lang'] == 'English' and FB[0]['pct'] == '18.8%'
    assert (L[0]['l1'], L[0]['l2'], msa['l2'], L[1]['l1']) == ('372', '1,121', '335', '988')
    print('  langs', len(L), un, fam.most_common(3), FB[1])
    room(spec('lang-most-spoken', 'The Most Spoken Languages', 'The %d languages that Ethnologue counts with 50 million or more speakers, first and second language, with family, branch and UN status, and the World Factbook\u2019s ten most spoken, from the English Wikipedia article List of languages by total number of speakers.' % len(L),
        'English has the most speakers in Ethnologue\u2019s figures for 2026, about 1,493 million, as the English Wikipedia article List of languages by total number of speakers gives them: 372 million speak it as a first language and 1,121 million as a second. Mandarin Chinese is next, at 1,183 million, and has the most first-language speakers, 988 million. Modern Standard Arabic is listed with no first-language speakers at all and 335 million second-language speakers. %d of the %d languages listed belong to the %s family. The article warns that there is no single test of how well someone must speak a language to count as a second-language speaker.' % (fam.most_common(1)[0][1], len(L), fam.most_common(1)[0][0]),
        'Every row comes from the two tables in the English Wikipedia article List of languages by total number of speakers (revision of 27 November 2026), read on %s. Speaker numbers are in millions, as Ethnologue gives them through the article; \u201c<1\u201d means under a million, and a blank means the article gives no figure. Ethnologue\u2019s macrolanguages, such as Arabic, Persian, Malay and Chinese, are not listed as single entries. The count by family is made here from the rows.' % READ,
        [{'id': 'tr-langs', 'heading': 'Languages with 50 million or more speakers (Ethnologue, 2026)', 'note': 'Sorted by total speakers, in millions. Tap a column to sort.', 'sort': None,
          'cols': [{'k': 'lang', 'label': 'Language', 'link': 'wp'}, {'k': 'fam', 'label': 'Family'}, {'k': 'br', 'label': 'Branch'}, {'k': 'l1', 'label': 'First language', 'sortk': 'l1k'}, {'k': 'l2', 'label': 'Second language', 'sortk': 'l2k'}, {'k': 'tot', 'label': 'Total', 'num': True, 'best': 'max'}, {'k': 'un', 'label': 'UN official language'}], 'rows': L},
         {'id': 'tr-langs-factbook', 'heading': 'The ten most spoken (World Factbook, 2022)', 'note': 'Share of the world\u2019s population speaking each, first or second language.', 'sort': None,
          'cols': [{'k': 'lang', 'label': 'Language'}, {'k': 'pct', 'label': 'Share of world population', 'sortk': 'pk'}], 'rows': FB}],
        [('languages.html', 'Languages'), ('dictionary.html', 'Dictionary')], [WP('List of languages by total number of speakers')]))
