"""T33-P3 table rooms. Each scripts/t33p3/rooms/<slug>.json holds one room: its text, its tables and their rows.
Rows are written by the prep_*.py scripts from saved source data (scripts/t33p3/raw/), never typed in by hand.
This script turns each spec into <slug>.html (shared shell from scripts/t30/room_page.py) and <slug>-data.js."""
import os, sys, json, glob
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, '..', 't30')); sys.path.insert(0, os.path.join(H, '..'))
from room_page import write_page, write_data, esc
import campus_map as C
WN = {w[0]: w[1] for w in C.WINGS}
for f in sorted(glob.glob(os.path.join(H, 'rooms', '*.json'))):
    S = json.load(open(f, encoding='utf-8')); slug = S['slug']
    for t in S['tables']:
        assert t['rows'], slug + ': empty table ' + t['id']
        for c in t['cols']: assert any(r.get(c['k']) not in (None, '') for r in t['rows']), slug + ': empty column ' + c['k']
    write_data(slug + '-data.js', 'LLL_TROOM', {'read': S['read'], 'tables': S['tables']})
    secs = ''.join('<section class="rm-sec wrap" aria-labelledby="%s-h"><h2 id="%s-h">%s</h2><p>%s</p><div class="rm-tablewrap" id="%s" tabindex="0" role="region" aria-label="%s, table, scrolls sideways on small screens"></div></section>\n'
                   % (t['id'], t['id'], esc(t['heading']), esc(t['note']), t['id'], esc(t['heading'])) for t in S['tables'])
    links = ''.join('<a class="btn" href="%s">%s →</a>' % (esc(h), esc(n)) for h, n in S.get('links', []))
    src = ''.join('<li><a href="%s" target="_blank" rel="noopener noreferrer">%s</a></li>' % (esc(u), esc(n)) for n, u in S['sources'])
    main = '''<main class="rm-main" id="main-content">
<section class="rm-hero wrap" aria-labelledby="tr-title">
  <p class="eyebrow">Wing %02d · %s</p>
  <h1 id="tr-title">%s</h1>
  <p class="rm-lede">%s</p>
  <p class="rm-notice" role="note">%s</p>
  <div class="rm-links">%s</div>
</section>
%s<section class="rm-sec wrap" aria-labelledby="tr-src-h"><h2 id="tr-src-h">Sources</h2><ul class="rm-sources">%s</ul></section>
</main>''' % (S['wing'], esc(WN[S['wing']]), esc(S['title']), esc(S['lede']), esc(S['notice']), links, secs, src)
    write_page(slug, S['title'], S['desc'], ['t33-rooms.css'], [slug + '-data.js', 'lll-table-room.js'], main)
    print(slug, sum(len(t['rows']) for t in S['tables']), 'rows')
