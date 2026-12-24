"""T33-P2: Antiquities & Sculptures section of gallery.html (World Museum of Antiquities, Sculptures & Masterworks, Wing 14).
Each card is the opening of the object's English Wikipedia summary (scripts/t30/wiki_summaries.json, read 22 December 2026; the Lion-man, Sutton Hoo helmet, Moai and Benin Bronzes were read
24 December 2026 from the structured article, Moai without its pronunciation guide and the Lion-man with the sentence carrying its carbon-dated age).
Objects whose summary is missing or a disambiguation page are left out."""
import os, sys, json, re
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); R = os.path.dirname(os.path.dirname(H))
from room_page import write_data
S = json.load(open(os.path.join(H, 'wiki_summaries.json'), encoding='utf-8'))
ORDER = ['Lion-man_of_Hohlenstein-Stadel', 'Venus_of_Willendorf', 'Standard_of_Ur', 'Code_of_Hammurabi', 'Nefertiti_Bust', 'Mask_of_Tutankhamun', 'Ishtar_Gate',
         'Discobolus', 'Riace_bronzes', 'Terracotta_Army', 'Rosetta_Stone', 'Winged_Victory_of_Samothrace', 'Pergamon_Altar', 'Venus_de_Milo',
         'Laocoön_and_His_Sons', 'Sutton_Hoo_helmet', 'Moai', 'Benin_Bronzes']   # by the dates in each summary: Lion-man 35,000-41,000 years (carbon-dated layer), Willendorf c. 30,000; Laocoön's date is disputed; Sutton Hoo c. 620-625; Moai 1250-1500; Benin from the 14th century
def art(n): return n if re.match(r'(Laocoön|Discobolus|Moai|Benin)', n) else 'the ' + n
def sents(e, n=2):
    p = re.split(r'(?<=[a-z0-9\)"])\.\s+(?=[A-Z])', e.strip()); return ('. '.join(p[:n]).rstrip('.') + '.')
items, miss = [], []
for t in ORDER:
    v = S.get(t)
    if not v or 'error' in v or not v.get('extract') or v.get('type') == 'disambiguation' or 'may refer to' in v['extract']: miss.append(t); continue
    items.append({'name': v['title'], 'kind': v.get('desc') or '', 'text': sents(v['extract'], 3), 'src': v['url']})
write_data(os.path.join(R, 'gallery-antiquities-data.js') if False else 'gallery-antiquities-data.js', 'LLL_ANTIQ', {'read': '22 and 24 December 2026', 'items': items})
p = os.path.join(R, 'gallery.html'); s = open(p, encoding='utf-8').read()
A, B = '<!-- T33-P2 antiquities -->', '<!-- /T33-P2 antiquities -->'
sec = A + '''<section class="rm-sec wrap" id="antiquities" aria-labelledby="antiq-h"><h2 id="antiq-h">Antiquities &amp; sculptures</h2>
<p class="rm-sub">From %s to %s: %d objects, roughly in the order they were made, each with the opening of its Wikipedia article. Where that opening gives no date, the object’s place in the order is approximate.</p>
<div class="rm-grid" id="antiq-grid"></div></section>
<script src="gallery-antiquities-data.js"></script><script defer src="gallery-antiquities.js"></script>''' % (art(items[0]['name']), art(items[-1]['name']), len(items)) + B
if A in s: s = s[:s.index(A)] + sec + s[s.index(B) + len(B):]
else: s = s.replace('</main>', sec + '</main>', 1)
if 't33-rooms.css' not in s: s = s.replace('<link rel="stylesheet" href="lll-t18.css">', '<link rel="stylesheet" href="lll-t18.css"><link rel="stylesheet" href="t33-rooms.css">', 1)
open(p, 'w', encoding='utf-8').write(s)
print('antiquities', len(items), 'missing', miss)
