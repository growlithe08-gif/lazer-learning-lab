"""T33-P3 Wing 17 (Economy) rooms from English Wikipedia list tables read through Firecrawl on 22 December 2026 and saved
as markdown in scripts/t33p3/raw/. A room is written only when its raw file exists; rows are never typed in by hand."""
import os, re, json, sys
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); OUT = os.path.join(H, 'rooms')
sys.path.insert(0, H); import mdtable as MT
READ = '22 December 2026'
def room(spec): json.dump(spec, open(os.path.join(OUT, spec['slug'] + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('room', spec['slug'], sum(len(t['rows']) for t in spec['tables']))
def md(n):
    p = os.path.join(RAW, n + '.md'); return open(p, encoding='utf-8').read() if os.path.exists(p) else None
def T(c): return re.sub(r'\s+', ' ', MT.text(c).replace('**', '').replace('\u200e', '')).strip(' ,')
def first(c):
    L = [l for x, l in MT.links(c) if l]; return L[0] if L else None
def spec(slug, title, desc, lede, notice, tables, links, sources):
    return {'slug': slug, 'wing': 17, 'title': title, 'desc': desc, 'read': READ, 'lede': lede, 'notice': notice,
            'tables': tables, 'links': links, 'sources': sources}
WP = lambda t: ('English Wikipedia: ' + t, 'https://en.wikipedia.org/wiki/' + t.replace(' ', '_'))
def num(t):
    x = re.search(r'\d[\d,]*(?:\.\d+)?', t or ''); return float(x.group().replace(',', '')) if x else None

# ---- Major stock exchanges (revision of 8 Dec 2026)
m = md('wp-list-of-major-stock-exchanges')
if m:
    rows, prev = [], None
    for r in MT.rows(MT.section(m, '## Major stock exchanges', '## See also')):
        c = [T(x) for x in r]
        if c[0] in ('Stock exchange', 'Open'): continue
        if len(c) == 3: c = [c[0], c[1]] + prev[2:4] + [c[2]] + prev[5:7]  # shares region, city and time zone with the row above
        rows.append({'name': c[0], 'wp': first(r[0]), 'mic': c[1], 'region': c[2], 'city': c[3], 'cap': num(c[4]), 'tz': c[5], 'utc': c[6].replace('\u2212', '\u2212')})
        prev = c
    assert rows[0]['name'] == 'Nasdaq' and rows[0]['cap'] == 36.0 and rows[1]['name'].startswith('New York Stock Exchange') and rows[1]['cap'] == 31.0
    tot = round(sum(x['cap'] for x in rows), 2)
    room(spec('econ-stock-exchanges', 'The World\u2019s Stock Exchanges', 'The %d stock exchange groups whose listed companies were worth more than US$1 trillion in September 2026, with where they are and their time zones.' % len(rows),
        'In September 2026 the companies listed on Nasdaq were worth US$36.0 trillion, more than on any other stock exchange. The New York Stock Exchange came next with US$31.0 trillion. This room lists the %d exchange groups whose listed companies were worth more than US$1 trillion; together they come to about US$%s trillion.' % (len(rows), f'{tot:,.1f}'),
        'Every entry comes from the English Wikipedia list of major stock exchanges (revision of 8 December 2026), read on %s. Market capitalisation is the total value of the issued shares of an exchange\u2019s listed companies, in trillions of US dollars, as of September 2026. The total in the opening lines is this room\u2019s sum of the listed figures. MIC is the exchange\u2019s market identifier code. The UTC column is the exchange\u2019s offset from Coordinated Universal Time without daylight saving. The list\u2019s opening hours are not shown.' % READ,
        [{'id': 'tr-exch', 'heading': 'Stock exchanges worth more than US$1 trillion', 'note': 'Ranked by the value of their listed companies. Type an exchange, a city or a country in the filter box.', 'sort': 'cap',
          'cols': [{'k': 'name', 'label': 'Stock exchange', 'link': 'wp'}, {'k': 'cap', 'label': 'Market cap (US$ trillion)', 'num': True, 'best': 'max', 'dec': 2},
                   {'k': 'region', 'label': 'Country or region'}, {'k': 'city', 'label': 'City'}, {'k': 'mic', 'label': 'MIC'}, {'k': 'tz', 'label': 'Time zone'}, {'k': 'utc', 'label': 'UTC'}], 'rows': rows}],
        [('global-companies.html', 'Global Companies'), ('econ-largest-banks.html', 'The Largest Banks')], [WP('List of major stock exchanges')]))

# ---- Largest banks (revision of 15 Dec 2026)
m = md('wp-list-of-largest-banks')
if m:
    banks = []
    for r in MT.rows(MT.section(m, '## By total assets', '### Banks by')):
        c = [T(x) for x in r]
        if c[0] == 'Rank': continue
        banks.append({'rank': int(c[0]), 'name': c[1], 'wp': first(r[1]), 'assets': num(c[2])})
    cty, rk = [], None
    for r in MT.rows(MT.section(m, '### Banks by', '## By market')):
        c = [T(x) for x in r]
        if c[0] == 'Rank': continue
        if len(c) == 3: rk = int(c[0]); c = c[1:]
        cty.append({'rank': rk, 'country': c[0], 'n': int(c[1])})
    cap = []
    for r in MT.rows(MT.section(m, '## By market', '## See also')):
        c = [T(x) for x in r]
        if len(c) != 3: continue
        cap.append({'name': c[0], 'wp': first(r[0]), 'rank': int(c[1]), 'cap': num(c[2])})
    assert banks[0]['name'].startswith('Industrial and Commercial Bank of China') and banks[0]['assets'] == 7645.80 and len(banks) == 100
    assert cty[0]['country'] == 'China' and cty[0]['n'] == 21 and cap[0]['name'] == 'JPMorgan Chase' and cap[0]['cap'] == 852.89
    ncty = sum(x['n'] for x in cty)
    room(spec('econ-largest-banks', 'The Largest Banks', 'The 100 largest banks in the world by total assets in April 2026, the countries they come from, and the ten largest banks by market capitalisation.',
        'The Industrial and Commercial Bank of China is the largest bank in the world by total assets, with US$7,645.80 billion in April 2026. China is home to %d of the 100 largest banks and the United States to %d. Measured instead by what its shares are worth, the largest is JPMorgan Chase, at US$852.89 billion.' % (cty[0]['n'], cty[1]['n']),
        'Every entry comes from the English Wikipedia list of largest banks (revision of 15 December 2026), read on %s. The ranking by total assets is based on the April 2026 S&P Global Market Intelligence report of the 100 largest banks; the list says assets are as reported and not adjusted for different accounting treatments. The ranking by market capitalisation is the list\u2019s top ten dated 12/06/2026. Banks that share a count share a rank in the table by country.' % READ,
        [{'id': 'tr-banks', 'heading': 'The 100 largest banks by total assets', 'note': 'Total assets in billions of US dollars, April 2026. Type a bank in the filter box.', 'sort': 'assets',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Bank', 'link': 'wp'}, {'k': 'assets', 'label': 'Total assets (US$ billion)', 'num': True, 'best': 'max', 'dec': 2}], 'rows': banks},
         {'id': 'tr-banks-cty', 'heading': 'Where the 100 largest banks are based', 'note': 'How many of the 100 banks each country has.', 'sort': 'n',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'country', 'label': 'Country'}, {'k': 'n', 'label': 'Banks in the top 100', 'num': True, 'best': 'max'}], 'rows': cty},
         {'id': 'tr-banks-cap', 'heading': 'The ten largest banks by market capitalisation', 'note': 'The value of each bank\u2019s shares in billions of US dollars.', 'sort': 'cap',
          'cols': [{'k': 'rank', 'label': 'Rank', 'num': True}, {'k': 'name', 'label': 'Bank', 'link': 'wp'}, {'k': 'cap', 'label': 'Market cap (US$ billion)', 'num': True, 'best': 'max', 'dec': 2}], 'rows': cap}],
        [('global-companies.html', 'Global Companies'), ('econ-stock-exchanges.html', 'The World\u2019s Stock Exchanges')], [WP('List of largest banks')]))
    print('banks by country add up to', ncty)

# ---- Circulating currencies (revision of 16 Nov 2026)
m = md('wp-list-of-circulating-currencies')
if m:
    rows, st = [], None
    for r in MT.rows(MT.section(m, '## List of circulating', '## Currencies by number')):
        c = [T(x) for x in r]
        if len(c) < 5 or c[0] == 'State or territory': continue
        if len(c) == 6: st = (c[0], first(r[0])); c = c[1:]; r = r[1:]
        none = lambda v: 'None' if v == '(none)' else v  # the list writes (none) where a currency has no code or smaller unit
        rows.append({'state': st[0], 'swp': st[1], 'cur': c[0], 'wp': first(r[0]), 'sym': none(c[1]), 'iso': none(c[2]), 'frac': none(c[3]), 'per': none(c[4]), 'pn': num(none(c[4]))})
    shared = []
    for r in MT.rows(MT.section(m, '## Currencies by number', '## See also')):
        c = [T(x) for x in r]
        if len(c) != 7: continue
        shared.append({'cur': c[0], 'wp': first(r[0]), 'sym': c[1], 'iso': c[2], 'frac': c[3], 'n': int(c[5]), 'users': c[6]})
    states = len({x['state'] for x in rows}); curs = len({x['cur'] for x in rows})
    assert shared[0]['cur'] == 'Euro' and shared[0]['n'] == 44 and shared[1]['cur'] == 'United States dollar' and shared[1]['n'] == 19
    room(spec('econ-currencies', 'Money of the World', 'Every circulating currency in the English Wikipedia list, state by state and territory by territory, with its symbol, its ISO code and the smaller unit it divides into, and the currencies that several places share.',
        'The euro is used in %d countries and territories, more than any other currency, and the United States dollar in %d. This room lists the money of %d states and territories, %d currencies in all, with their symbols, their ISO codes and the smaller units they divide into.' % (shared[0]['n'], shared[1]['n'], states, curs),
        'Every entry comes from the English Wikipedia list of circulating currencies (revision of 16 November 2026), read on %s. The list counts only currencies that are legal tender; currencies used by non-state entities, private scrip and virtual currencies are left out. A place that uses more than one currency has a row for each. The list notes that including a fractional unit does not mean it is still used in practice. The second table gives the formal users of each currency shared by more than one place.' % READ,
        [{'id': 'tr-cur', 'heading': 'Currencies by state or territory', 'note': 'Type a country, a currency or a code such as JPY in the filter box.', 'sort': None,
          'cols': [{'k': 'state', 'label': 'State or territory'}, {'k': 'cur', 'label': 'Currency', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'iso', 'label': 'ISO code'},
                   {'k': 'frac', 'label': 'Smaller unit'}, {'k': 'per', 'label': 'Smaller units in one', 'sortk': 'pn'}], 'rows': rows},
         {'id': 'tr-cur-shared', 'heading': 'Currencies shared by several places', 'note': 'Ranked by how many countries and territories formally use them.', 'sort': 'n',
          'cols': [{'k': 'cur', 'label': 'Currency', 'link': 'wp'}, {'k': 'sym', 'label': 'Symbol'}, {'k': 'iso', 'label': 'ISO code'}, {'k': 'n', 'label': 'Countries and territories', 'num': True, 'best': 'max'}, {'k': 'users', 'label': 'Formal users'}], 'rows': shared}],
        [('economic-ideas.html', 'Economic Ideas'), ('econ-largest-banks.html', 'The Largest Banks')], [WP('List of circulating currencies')]))
