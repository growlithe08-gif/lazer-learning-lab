#!/usr/bin/env python3
"""T9a: fold the MICHELIN World Atlas and the five dated edition pages into michelin.html (one Wing 09 room).

- Copies each edition page's exhibit markup into a Guide editions panel of michelin.html (one edition shown at a time).
- Adds the Leaderboards and Restaurant directory panels (drawn by michelin-unified.js).
- Turns the old pages into redirect stubs and adds Netlify 301s, so no old link breaks.
Run once from the site root; it refuses to run twice.
"""
import re, sys, html as H

EDITIONS = [
    ('michelin-singapore-2026.html', 'edition-singapore-2026', 'Singapore 2026', 'michelin-singapore-2026-page.js'),
    ('michelin-hk-macau-2026.html', 'edition-hk-macau-2026', 'Hong Kong & Macau 2026', 'michelin-hk-macau-2026-page.js'),
    ('michelin-dubai-2026.html', 'edition-dubai-2026', 'Dubai 2026', 'michelin-dubai-2026-page.js'),
    ('michelin-malaysia-2026.html', 'edition-malaysia-2026', 'Malaysia 2026', 'michelin-malaysia-2026-page.js'),
    ('michelin-malaysia-2027.html', 'edition-malaysia-2027', 'Malaysia 2027', 'michelin-malaysia-2027-page.js'),
]
TARGET = {e[0]: 'michelin.html#' + e[1] for e in EDITIONS}
TARGET['michelin-world.html'] = 'michelin.html#directory'

def read(p): return open(p, encoding='utf-8').read()
def write(p, s): open(p, 'w', encoding='utf-8').write(s)

m = read('michelin.html')
if 'id="mich-leaderboards"' in m:
    sys.exit('michelin.html is already unified')

def relink(s):
    for old, new in TARGET.items():
        s = s.replace('href="%s"' % old, 'href="#%s"' % new.split('#')[1])
    return s

panes = []
for f, pid, label, js in EDITIONS:
    s = read(f)
    main = re.search(r'<main[^>]*>(.*)</main>', s, re.S).group(1)
    main = re.sub(r'<a class="lll-wing-label".*?</a>', '', main, count=1, flags=re.S)
    main = re.sub(r'<h1>(.*?)</h1>', r'<h3 class="mich-edition-title">\1</h3>', main, count=1, flags=re.S)
    panes.append('<section class="mich-edition verified-main" id="%s" aria-label="%s" hidden>%s</section>' % (pid, H.escape(label), relink(main)))

picker = ''.join('<button type="button" class="mlb-view" data-edition="%s" aria-pressed="false">%s</button>' % (pid, H.escape(label)) for _, pid, label, _ in EDITIONS)
block = (
    '\n<section class="wrap mlb" id="mich-leaderboards" aria-labelledby="mlb-h" hidden><div class="mich-index-intro"><h2 id="mlb-h">Michelin leaderboards</h2>'
    '<p>Ranked like an Olympic medal table: three-star restaurants count first, then two-star, then one-star. Switch to total stars for the other view. '
    'Countries, cities and restaurants are counted from the MICHELIN Guide snapshot of 2 December 2026; the chef table counts only restaurants matched to a chef in the Lab\'s sourced chef files.</p></div>'
    '<div class="mlb-body"></div></section>\n'
    '<section class="wrap" id="mich-directory" aria-labelledby="mw-h" hidden><h2 id="mw-h">Restaurant directory</h2>'
    '<p>Every three-, two- and one-star restaurant, Bib Gourmand and Selected restaurant in the guide snapshot of 2 December 2026. Search by name, city or cuisine and filter by country, price, award or Green Star.</p>'
    '<div id="mw-root"></div></section>\n'
    '<section class="wrap" id="mich-editions" aria-labelledby="me-h" hidden><h2 id="me-h">Guide editions</h2>'
    '<p>Dated regional editions, each read from the guide\'s own published list. An edition is a snapshot of its year, not a live rating.</p>'
    '<div class="mlb-controls" role="group" aria-label="Choose an edition">' + picker + '</div>' + ''.join(panes) + '</section>\n'
)
anchor = '<section aria-live="polite" class="mich-profile" hidden="" id="mich-profile"></section>'
assert m.count(anchor) == 1
m = m.replace(anchor, anchor + block)

css = ''.join('<link rel="stylesheet" href="%s">' % c for c in ['verified-editions.css', 'research-ledgers.css', 'michelin-world.css', 'michelin-unified.css'] if 'href="%s"' % c not in m)
m = m.replace('</head>', css + '</head>', 1)
js = ''.join('<script defer src="%s"></script>' % e[3] for e in EDITIONS) + '<script defer src="michelin-unified.js"></script>'
m = m.replace('</main>', '</main>' + js, 1)
m = relink(m)
write('michelin.html', m)

STUB = ('<!DOCTYPE html>\n<html lang="en" data-lab-page="{f}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>{te} · Lazer Learning Lab</title><meta name="description" content="{te} now lives inside the Michelin room in Wing 09.">'
        '<meta name="robots" content="noindex"><link rel="canonical" href="https://lazer-learning-lab.netlify.app/{to}">'
        '<meta http-equiv="refresh" content="0;url={to}"><script>location.replace(\'{to}\');</script>'
        '<style>body{{margin:0;background:#0B1021;color:#f4f2eb;font:16px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center}}a{{color:#e8c77a}}</style></head>'
        '<body><main><h1>{te} has moved</h1><p>It now lives inside the Michelin room in Wing 09.</p><p><a href="{to}">Go to the Michelin room</a></p></main></body></html>\n')
red = []
for f, to in TARGET.items():
    t = H.unescape(re.split(r' [·|] (?:Complete|Full|Lazer)', re.search(r'<title>(.*?)</title>', read(f)).group(1))[0])
    write(f, STUB.format(f=f, te=H.escape(t), to=to))
    red.append('/%s /%s 301' % (f, to))
r = read('_redirects')
write('_redirects', r.rstrip('\n') + '\n' + '\n'.join(red) + '\n')
print('unified: %d editions, directory, leaderboards; %d redirects' % (len(EDITIONS), len(red)))
