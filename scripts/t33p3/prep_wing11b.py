"""T33-P3 Wing 11 (Human Body, Mind & Medicine) rooms, second set (prep_wing11.py holds the first), from English
Wikipedia articles read through Firecrawl on 22 December 2026 and saved as HTML in scripts/t33p3/raw/. A room is
written only when its raw file exists; rows are never typed in by hand."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import htmltable as HT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def raw(n):
    p = os.path.join(RAW, n + '.html'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 11, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def T(t): return re.sub(r'\s+', ' ', t or '').strip(' ,*').strip()
def link(cell):
    L = HT.links(cell); return 'https://en.wikipedia.org/wiki/' + L[0] if L else None
def num(s):
    s = T(s).replace('\u2212', '-'); return float(s) if re.fullmatch(r'-?\d+(\.\d+)?', s) else None

# ---- Life expectancy by country, UN estimates for 2023 (revision of 9 Nov 2026)
h = raw('wp-list-of-countries-by-life-expectancy')
if h:
    t = HT.tables(h)[2]
    assert t[0][1][1] == '2023' and [x[1] for x in t[1][1:4]] == ['All', 'Male', 'Female'] and t[1][5][1] == '2019' and 'Recovery' in t[1][14][1]
    rows, world = [], None
    for r in t[2:]:
        c = [T(x[1]) for x in r]
        row = {'name': c[0], 'wp': link(r[0][0]), 'all': num(c[1]), 'm': num(c[2]), 'f': num(c[3]), 'gap': num(c[4]), 'y19': num(c[5]), 'rec': num(c[14])}
        assert all(row[k] is not None for k in ('all', 'm', 'f', 'gap', 'y19', 'rec')), c
        assert abs(row['f'] - row['m'] - row['gap']) < 0.02, c
        if c[0] == 'World': world = row; continue
        rows.append(row)
    hi, lo = max(rows, key=lambda x: x['all']), min(rows, key=lambda x: x['all'])
    neg = sum(1 for x in rows if x['gap'] < 0)
    print('  life', len(rows), world, hi['name'], lo['name'], neg)
    assert neg == 0 and world and len(rows) == 210 and hi['name'] == 'Hong Kong, China' and lo['name'] == 'Nigeria'
    room(spec('med-life-expectancy', 'Life Expectancy by Country', 'Life expectancy at birth in 2023 for 210 countries and territories, overall and for men and women, with the 2019 figure and the change since, from the United Nations estimates in the English Wikipedia list.',
        'A baby born in 2023 could expect to live %.2f years on average across the world, according to the United Nations estimates in the English Wikipedia article List of countries by life expectancy: %.2f for boys and %.2f for girls. The highest figure in the table is %s at %.2f years and the lowest is %s at %.2f. In every one of the %d places listed, women can expect to live longer than men.' % (world['all'], world['m'], world['f'], hi['name'], hi['all'], lo['name'], lo['all'], len(rows)),
        'Every row comes from the table \u201cUN: Change of life expectancy from 2019 to 2023\u201d in the English Wikipedia article List of countries by life expectancy (revision of 9 November 2026), read on %s. The world figure is the table\u2019s own World row. Life expectancy at birth is an average for everyone born that year if death rates stayed as they were, not a forecast for any one person. The last column is the change from 2019 to 2023, which the article heads \u201cRecovery from COVID-19\u201d.' % READ,
        [{'id': 'tr-life', 'heading': 'Life expectancy at birth, 2023', 'note': 'Ranked from highest to lowest overall, as in the article. Tap a column to rank by it.', 'sort': 'all', 'dir': 'desc',
          'cols': [{'k': 'name', 'label': 'Country or territory', 'link': 'wp'}, {'k': 'all', 'label': 'Everyone, years', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'm', 'label': 'Men, years', 'num': True, 'dec': 2}, {'k': 'f', 'label': 'Women, years', 'num': True, 'dec': 2},
                   {'k': 'gap', 'label': 'Women minus men, years', 'num': True, 'dec': 2}, {'k': 'y19', 'label': '2019, years', 'num': True, 'dec': 2},
                   {'k': 'rec', 'label': 'Change 2019 to 2023, years', 'num': True, 'dec': 2}], 'rows': rows}],
        [('med-child-mortality.html', 'Child Mortality'), ('med-causes-of-death.html', 'Causes of Death')], [WP('List of countries by life expectancy')]))

# ---- Infant and under-five mortality, World Bank / UN IGME 2024 (revision of 30 Nov 2026)
h = raw('wp-list-of-countries-by-infant-and-under-five-mortality-rates')
if h:
    ti, tu = HT.tables(h)[0], HT.tables(h)[1]
    assert ti[0][1][1] == '2024' and tu[0][1][1] == '2024'
    def rows_of(t): return [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'v': num(r[1][1])} for r in t[1:]]
    I, U = rows_of(ti), rows_of(tu)
    blank = sum(1 for x in I if x['v'] is None); I = [x for x in I if x['v'] is not None]
    assert blank == 21 and len(I) == 196 and len(U) == 193 and all(x['v'] is not None for x in U)
    ilo, ihi = min(I, key=lambda x: x['v']), max(I, key=lambda x: x['v'])
    ulo, uhi = min(U, key=lambda x: x['v']), max(U, key=lambda x: x['v'])
    print('  child', ilo, ihi, ulo, uhi)
    assert ihi['name'] == 'South Sudan' and uhi['name'] == 'Nigeria' and ilo['name'] == ulo['name'] == 'San Marino'
    room(spec('med-child-mortality', 'Child Mortality', 'How many babies die before their first birthday, and how many children before their fifth, for every 1,000 born in 2024, in 196 and 193 countries and territories, from the World Bank figures in the English Wikipedia list.',
        'Across the world about 27.7 to 28 babies in every 1,000 born in 2024 died before their first birthday, and 37.4 in every 1,000 before their fifth, according to the World Bank figures quoted in the English Wikipedia article List of countries by infant and under-five mortality rates. The rates run from %s, at %.1f and %.1f, to %s, where %.1f babies in 1,000 died in their first year, and %s, where %.1f children in 1,000 died before turning five.' % (ilo['name'], ilo['v'], ulo['v'], ihi['name'], ihi['v'], uhi['name'], uhi['v']),
        'Both tables come from the English Wikipedia article List of countries by infant and under-five mortality rates (revision of 30 November 2026), read on %s. The article takes them from World Bank Open Data, which uses the estimates of the UN Inter-agency Group for Child Mortality Estimation for 2024. The infant table lists %d places with no 2024 figure, mostly overseas territories; they are left out here. The world rates in the introduction are the article\u2019s own.' % (READ, blank),
        [{'id': 'tr-infant', 'heading': 'Infant mortality, 2024', 'note': 'Deaths before age one per 1,000 live births, in alphabetical order. Tap the rate to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country or territory', 'link': 'wp'}, {'k': 'v', 'label': 'Deaths per 1,000 live births', 'num': True, 'best': 'min', 'dec': 1}], 'rows': I},
         {'id': 'tr-under5', 'heading': 'Under-five mortality, 2024', 'note': 'Deaths before age five per 1,000 live births, in alphabetical order. Tap the rate to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'v', 'label': 'Deaths per 1,000 live births', 'num': True, 'best': 'min', 'dec': 1}], 'rows': U}],
        [('med-life-expectancy.html', 'Life Expectancy by Country'), ('med-causes-of-death.html', 'Causes of Death')], [WP('List of countries by infant and under-five mortality rates')]))

# ---- Medical doctors per 10,000 people, WHO Global Health Observatory (revision of 26 Feb 2026)
h = raw('wp-list-of-countries-by-number-of-medical-doctors')
if h:
    t = HT.tables(h)[0]
    assert t[0][0][1] == 'Country' and 'Doctors per' in t[0][1][1] and t[0][2][1] == 'Year'
    rows = [{'name': T(r[0][1]), 'wp': link(r[0][0]), 'v': num(r[1][1]), 'year': int(T(r[2][1]))} for r in t[1:]]
    assert len(rows) == 197 and all(x['v'] is not None for x in rows)
    hi, lo = max(rows, key=lambda x: x['v']), min(rows, key=lambda x: x['v'])
    recent = sum(1 for x in rows if x['year'] >= 2021)
    print('  doctors', len(rows), hi, lo, recent)
    assert hi['name'] == 'Cuba' and lo['name'] == 'Central African Republic'
    room(spec('med-doctors', 'Doctors per Person', 'How many medical doctors each of 197 countries has for every 10,000 people, with the year of each figure, from the World Health Organization data in the English Wikipedia list.',
        'Cuba has the most medical doctors for its population of the 197 countries in the English Wikipedia article List of countries by number of medical doctors: %.1f for every 10,000 people in %d. The Central African Republic has the fewest, %.2f per 10,000 in %d, which works out at about one doctor for every %s people.' % (hi['v'], hi['year'], lo['v'], lo['year'], '{:,}'.format(int(round(10000 / lo['v'], -3)))),
        'Every row comes from the table \u201cList\u201d in the English Wikipedia article List of countries by number of medical doctors (revision of 26 February 2026), read on %s. The article cites the World Health Organization\u2019s Global Health Observatory, \u201cMedical doctors (per 10 000 population)\u201d. Each country\u2019s figure is the latest year the WHO had for it, so the years differ: %d of the %d figures are from 2021 or later.' % (READ, recent, len(rows)),
        [{'id': 'tr-doctors', 'heading': 'Medical doctors per 10,000 people', 'note': 'In alphabetical order. Tap a column to rank by it.', 'sort': None,
          'cols': [{'k': 'name', 'label': 'Country', 'link': 'wp'}, {'k': 'v', 'label': 'Doctors per 10,000 people', 'num': True, 'best': 'max', 'dec': 3}, {'k': 'year', 'label': 'Year'}], 'rows': rows}],
        [('med-life-expectancy.html', 'Life Expectancy by Country'), ('med-child-mortality.html', 'Child Mortality')], [WP('List of countries by number of medical doctors')]))
