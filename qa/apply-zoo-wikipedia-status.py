"""T13: IUCN categories for zoo species that Wikidata could not resolve, taken from the species' own
Wikipedia article infobox, which cites the IUCN Red List (rule accepted by the editor on 11 Dec 2026).
Only rows whose article covers the same taxon as the zoo row are listed. Idempotent."""
import re, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
ROWS = {  # slug: (code, article, revision, assessment version)
 'asiatic-lion': ('EN', 'Asiatic lion', 1390513700, '3.1'),
 'blue-crane': ('VU', 'Blue crane', 1378746833, '3.1'),
 'eland': ('LC', 'Common eland', 1390249101, '3.1'),
 'masai-giraffe': ('EN', 'Masai giraffe', 1384669980, '3.1'),
 'queen-conch': ('NT', 'Aliger gigas', 1390408186, '3.1'),
 'amur-leopard': ('CR', 'Amur leopard', 1390834992, '3.1'),
 'european-hedgehog': ('NT', 'European hedgehog', 1387275390, '3.1'),
 'iberian-wolf': ('VU', 'Iberian wolf', 1384915052, '3.1'),
 'sao-tome-grosbeak': ('CR', 'São Tomé grosbeak', 1385806229, '3.1'),
 'arabian-leopard': ('CR', 'Arabian leopard', 1389116373, '3.1'),
 'arabian-wolf': ('EN', 'Arabian wolf', 1388854228, '3.1'),
 'bahamian-rock-iguana': ('EN', 'Cyclura rileyi', 1365053087, '2.3'),
 'somali-wild-ass': ('CR', 'Somali wild ass', 1382451039, '3.1'),
 'caucasian-leopard': ('EN', 'Panthera pardus tulliana', 1384835943, '3.1'),
 'syrian-brown-bear': ('EN', 'Syrian brown bear', 1389274389, '3.1'),
 'african-fish-eagle': ('LC', 'African fish eagle', 1389269104, '3.1'),
 'european-pond-turtle': ('NT', 'European pond turtle', 1388276110, '3.1'),
 'kakapo': ('CR', 'Kākāpō', 1389474433, '3.1'),
}
p = 'zoo-500-data.js'; s = open(p).read()
n = 0
for slug, (code, art, rev, ver) in ROWS.items():
    m = re.search(r'\["%s",\s*(?:(?:"(?:[^"\\]|\\.)*"|-?\d+),\s*){5}"([A-Z]*)"' % re.escape(slug), s)
    assert m, slug
    if m.group(1) != code:
        s = s[:m.start(1)] + code + s[m.end(1):]; n += 1
    note = 'IUCN Red List (criteria %s) as cited in Wikipedia: %s, revision %d' % (ver, art, rev)
    s = re.sub(r'(iucnEd:\{)', lambda mm: mm.group(1) + json.dumps(slug, ensure_ascii=False) + ':' + json.dumps(note, ensure_ascii=False) + ',', s, count=1) if ('"%s":' % slug) not in s[s.index('iucnEd:{'):s.index('rows:')] else s
open(p, 'w').write(s)
print('codes changed:', n)
