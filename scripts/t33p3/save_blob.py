"""Save a Firecrawl scrape blob as raw/<name>.html (data-mw stripped) and print revision date + ambox check."""
import json, re, sys
b, name = sys.argv[1], sys.argv[2]
d = json.load(open(b, encoding='utf-8')); h = d['html']; h = re.sub(r' data-mw="[^"]*"', '', h)
open('raw/%s.html' % name, 'w', encoding='utf-8').write(h)
m = d.get('metadata', {})
print(name, len(h), m.get('dateModified') or m.get('modifiedTime'), 'ambox' if 'ambox' in h else 'no-ambox', m.get('url') or m.get('sourceURL'))
for a in re.findall(r'class="[^"]*ambox[^"]*"[^>]*>(.{0,400})', h)[:4]: print('  AMBOX:', re.sub('<[^>]+>', '', a)[:200])
