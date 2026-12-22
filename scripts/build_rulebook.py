#!/usr/bin/env python3
"""Builds rules/<page>.js rulebook dossiers from scripts/rulebook_a.py, rulebook_b.py and rulebook_c.py (23 December 2026).
Each file is loaded only by its own room through sports-rulebook.js."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import rulebook_a, rulebook_b, rulebook_c
READ = '23 December 2026'
rooms = {**rulebook_a.ROOMS, **rulebook_b.ROOMS, **rulebook_c.ROOMS}
LINK = re.compile(r'<a href="([a-z0-9-]+\.html)">([^<]+)</a>')
n_items = 0
for page, r in rooms.items():
    if not os.path.exists(os.path.join(ROOT, page)): print('no room for', page); continue
    sec = []
    for h, items in r['sec']:
        sec.append({'h': h, 'i': [[t, b] for t, b in items]}); n_items += len(items)
    data = {'name': r['name'], 'read': READ, 'src': r['src'], 'sec': sec}
    js = '/* Rulebook dossier for ' + page + ' (built by scripts/build_rulebook.py, ' + READ + '). Facts from the English Wikipedia articles listed in src. */\n'
    js += '(window.LLL_RULEBOOK=window.LLL_RULEBOOK||{})[' + json.dumps(page) + ']=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'rules', page.replace('.html', '.js')), 'w', encoding='utf-8').write(js)
print(len(rooms), 'rooms,', n_items, 'rules')
