"""Single source of truth for flat photo names. Every .jpg photograph lives in the site root (next to index.html).
The same rules are mirrored in lll-photo-guard.js (lllFlatten); qa/check-flat.py proves the two agree.
Legacy nested paths such as images/countries/af/food-doogh.jpg map to country-af-food-doogh.jpg."""
import re
RULES=[
 (r'^images/countries/([a-z]{2})/(.+\.jpe?g)$', r'country-\1-\2'),
 (r'^images/gallery/art-(.+\.jpe?g)$', r'gallery-\1'),
 (r'^images/gallery/(.+\.jpe?g)$', r'gallery-\1'),
 (r'^images/library/(.+\.jpe?g)$', r'library-\1'),
 (r'^images/people/makers/(.+\.jpe?g)$', r'maker-\1'),
 (r'^images/people/moments/(.+\.jpe?g)$', r'moment-\1'),
 (r'^images/weekly-people/makers/(.+\.jpe?g)$', r'weekly-maker-\1'),
 (r'^images/weekly-people/moments/(.+\.jpe?g)$', r'weekly-moment-\1'),
 (r'^images/weekly/(.+\.jpe?g)$', r'weekly-\1'),
 (r'^images/michelin/restaurants/(.+\.jpe?g)$', r'michelin-restaurant-\1'),
 (r'^images/michelin/high42/chefs/(.+\.jpe?g)$', r'michelin-h42-chef-\1'),
 (r'^images/michelin/high42/restaurants/(.+\.jpe?g)$', r'michelin-h42-restaurant-\1'),
 (r'^images/sports/f1/history/(.+\.jpe?g)$', r'f1-history-\1'),
 (r'^images/memorials/(.+\.jpe?g)$', r'memorial-\1'),
]
def flat(p):
    for a,b in RULES:
        if re.match(a,p,re.I): return re.sub(a,b,p,flags=re.I)
    m=re.match(r'^images/(.+\.jpe?g)$',p,re.I)      # any other nested photo: images/a/b/x.jpg -> a-b-x.jpg
    return m.group(1).replace('/','-') if m else p

# Unprefixed fallback: a photo may also be saved WITHOUT its wing prefix (anglerfish.jpg for animal-anglerfish.jpg). country-xx-... keeps the country code so
# two countries never share a file (country-sg-01.jpg -> sg-01.jpg). Purely numeric leftovers (f1-history-1950.jpg -> 1950.jpg) are too ambiguous and get no alternate.
UNPREFIX=r'^(?:country-(?=[a-z]{2}-)|weekly-(?:maker|moment)-|michelin-(?:h42-)?(?:restaurant|chef)-|michelin-|f1-history-|f1-|weekly-|notes-|moment-|maker-|musical-|nfl-|mlb-|nba-|element-|venue-|fossil-|tdf-|gallery-|animal-|memorial-|library-|moto-|boxing-|circuit-|wrc-|pl-)'
def unprefixed(name):
    m=re.match(UNPREFIX,name,re.I)
    if not m: return None
    rest=name[m.end():]
    if not re.search(r'[a-z]',rest.rsplit('.',1)[0],re.I): return None
    return rest
