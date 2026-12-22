#!/usr/bin/env python3
"""T8cn: builds museum-cast-data.js, the cast of Beam, the 9 Wing Directors and one Room Curator per room.
Outfits are chosen by room theme; names are fictional and deterministic. Sprites are drawn in code by museum-cast.js."""
import json,re,os,hashlib
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
idx=open('syllabus-index.js',encoding='utf8').read(); idx=json.loads(idx[idx.index('=')+1:].rstrip().rstrip(';'))
pages=idx['pages']+[{'u':'photo-checker.html','t':'Photo Checker · Visitor Services'}]  # T24: tool page kept out of the syllabus but given a room
sd=open('site-directory.html',encoding='utf8').read()
wing={}
for m in re.finditer(r'<section class="dir-wing" data-group="[^"]+" id="wing-directory-(\d+)">(.*?)</section>',sd,re.S):
    for h in re.findall(r'<a class="dir-link"[^>]*href="([^"#?]+)',m.group(2)): wing.setdefault(h,int(m.group(1)))
def wing_of(f):
    if re.match(r'(michelin|culture-culinary|flavour-lab)',f): return 9
    if re.match(r'(f1|pit-stop|circuit|sports|venues-atlas|classic-lab|motogp|world-rally|tour-de|mexico-city-2026)',f): return 6
    if f.startswith('awards') or f.startswith('latin-grammy'): return 3
    if f.startswith('makers') or f.startswith('people'): return 7
    return wing.get(f,0)
WINGS=[
 (1,'Cosmos','Atacama Radio Astronomer','Dr. Vesper Orrin','star-chart coat and brass astrolabe','cap-astro','#16224a','#d4af37','astrolabe','Every light you see tonight left its star long before you arrived. I will help you read the sky.'),
 (2,'Time & Civilisations','Field Paleontologist','Ilyas Marrow','time-traveller frock coat and pocket hourglass','tophat','#5a3a22','#c89b4a','hourglass','Step this way: the Time Machine, the dig-site and the lost worlds are all on my route.'),
 (3,'Arts & Entertainment','West End Stage Manager','Maestra Seraphine Vale','evening tuxedo, beret and conductor\'s baton','beret','#15151c','#e8e0cf','baton','Lights down, curtain up. Galleries, screens, stages and the great prizes are all in my wing.'),
 (4,'Discovery & Innovation','Supersonic Test Pilot','Chief Orville Brass','flight jacket, goggles and drafting compass','pilot','#6b4a2b','#c9c9c9','compass','Every invention began as a rough sketch. Bring a question and we will take it apart.'),
 (5,'World & Cultures','Diplomatic Cartographer','Marguerite Tolliver','explorer trench coat and brass compass','safari','#7a6a4a','#f0e6c8','compass','Pick any country on the globe and I will show you the road in.'),
 (6,'Sports & Champions','F1 Telemetry Engineer','Coach Dani Rowe','team blazer, whistle and stopwatch','cap','#0f3d2e','#ffd24a','stopwatch','Records are made to be studied. Warm up, and let me walk you through the champions.'),
 (7,'People & Legacies','Rare-Book Conservator','Archivist Percival Quill','velvet curator waistcoat and quill','none','#4a1530','#d4af37','quill','Behind every date is a person. I keep their stories in order.'),
 (8,'Library & Connections','Particle-Accelerator Researcher','Librarian Odalys Finch','cardigan, half-moon spectacles and library ladder badge','glasses','#3b4b5a','#e8d8b0','book','Words, quotations and quiet corners: ask me where any idea connects.'),
 (9,'At the Table','Culinary Chronicler','Chef Aurelie Fontaine','double-breasted chef\'s jacket and tall toque','toque','#f4f2eb','#c0392b','ladle','A country is best understood at its table. Tie your apron, we are about to taste the world.'),
]
ROLE_FIX={'animal-atlas.html':'Zoo & A–Z Guide'}
NAME_FIX={'sports-sim.html':'Ottilie Brannagh'}  # T25: the Arena Referee keeps the name her sprite and dialogue were made for
# theme rules: (regex on file+title, role, outfit, hat, coat, trim, prop)
R=[
 (r'sports-sim','Arena Referee','striped referee shirt, whistle and stopwatch','cap','#1b1b1f','#f4f2eb','stopwatch'),  # T25: Multi-Sport Simulation Arena
 (r'f1|pit-stop|circuit|motogp','Race Engineer','team polo, headset and tablet','headset','#c0392b','#111','tablet'),
 (r'rally|tour-de-france','Stage Marshal','hi-vis vest and flag','cap','#e67e22','#fff','flag'),
 (r'animal-atlas|animals|zoo','Zoo Ranger','ranger shirt, wide hat and binoculars','safari','#6b7f3a','#d8c690','binoculars'),
 (r'fossils|lost-worlds','Dig Boss','khaki field shirt, pith helmet and brush','pith','#8a6d3b','#e6d3a3','brush'),
 (r'observatory','Griffith Astronomer','observatory frock coat and brass telescope','cap-astro','#1d2b53','#d4af37','telescope'),
 (r'milky-way','Galactic Cartographer','star-chart cape and brass dividers','cap-astro','#1b2350','#d8b46a','telescope'),
 (r'astral|solar|cosmic','Astronomer Docent','star-chart coat and brass astrolabe','cap-astro','#16224a','#d4af37','astrolabe'),
 (r'flavour','Flavour Chemist','chef\'s whites, toque and tasting flask','toque','#f4f2eb','#d8b46a','flask'),
 (r'michelin','Michelin Sommelier','black waistcoat, apron and tasting cup','none','#1b1b1f','#a6192e','tastevin'),
 (r'culture-culinary','Culinary Guide','chef\'s whites and wooden spoon','toque','#f4f2eb','#c0392b','ladle'),
 (r'hangar|aircraft|airport|departures|airports-atlas|military','Hangar Chief Mechanic','oil-stained coveralls and torque wrench','cap','#2c5282','#f6ad55','wrench'),
 (r'periodic|anatomy|fact-or-fiction','Quantum Physicist','lab coat, goggles and prism','goggles','#eef2f7','#4a90d9','flask'),
 (r'innovation|interdisciplinary|global-companies|economic','Workshop Inventor','leather apron, goggles and blueprint','goggles','#6b4a2b','#c9c9c9','blueprint'),
 (r'nobel','Laureate Host','white-tie evening wear and medal ribbon','none','#15151c','#d4af37','medal'),
 (r'gallery|tony|screen|musicals|soundtrack|cota','Louvre-style Curator','smart jacket, beret and gallery pointer','beret','#2b2b35','#e8e0cf','pointer'),
 (r'awards|oscars','Gala Host','tuxedo with bow tie and golden trophy','none','#15151c','#d4af37','trophy'),
 (r'chess','Grandmaster','waistcoat and a carved knight','none','#2f3640','#d4af37','knight'),
 (r'olympics','Games Official','team tracksuit and torch','cap','#2471a3','#f1c40f','torch'),
 (r'boxing','Corner Coach','satin robe and gloves','none','#a93226','#f4d03f','gloves'),
 (r'wrestling','Ring Referee','black-and-white referee shirt and the rule book','none','#1b1b1f','#f4f2eb','book'),  # 23 Dec 2026
 (r'ufc','Octagon Judge','black judge polo and scorecard','none','#1b1b1f','#a93226','tablet'),
 (r'athlete-registry','Registry Archivist','team blazer and register ledger','none','#0f3d2e','#d8b46a','book'),
 (r'^field-hockey\.html','Hockey Umpire','umpire shirt with green, yellow and red cards','cap','#1e4d8c','#2ecc71','whistle'),  # 22 Dec 2026: competition rooms
 (r'^champions-league\.html','Final Night Referee','black referee kit and whistle','none','#1b1b1f','#d8b46a','whistle'),
 (r'^europa-league\.html','Matchday Steward','orange steward bib and corner flag','cap','#e67e22','#1b1b1f','flag'),
 (r'^conference-league\.html','Club Historian','green blazer and scrapbook','none','#1f6f4a','#f4f2eb','book'),
 (r'^copa-libertadores\.html','Trophy Engraver','leather work apron and the trophy','none','#5d4037','#d4af37','trophy'),
 (r'^afc-champions-league\.html','Match Commissioner','commissioner blazer and match tablet','none','#0b3d91','#d8b46a','tablet'),
 (r'^caf-champions-league\.html','Fourth Official','black tracksuit and stopwatch','cap','#1b1b1f','#2ecc71','stopwatch'),
 (r'^euroleague\.html','Courtside Statistician','arena polo and stat tablet','none','#0f2557','#f39c12','tablet'),
 (r'^euro\.html','Tournament Ambassador','national scarf and flag','none','#1e3799','#f6e7c3','flag'),
 (r'^copa-america\.html','Kit Historian','retro striped shirt and archive book','none','#74b9ff','#f4f2eb','book'),
 (r'^afcon\.html','Squad Statistician','team jacket and clipboard tablet','cap','#1e8449','#f1c40f','tablet'),
 (r'^asian-cup\.html','Medal Steward','ceremonial jacket and medal','none','#8b1e2d','#d8b46a','medal'),
 (r'^wnba\.html','Basketball Scout','team hoodie and stopwatch','cap','#e67e22','#1b1b1f','stopwatch'),
 (r'^giro-d-italia\.html','Race Commissaire','pink race jacket and flag','cap','#d6457a','#f4f2eb','flag'),
 (r'^vuelta\.html','Race Director','red race jacket and binoculars','cap','#c0392b','#f1c40f','binoculars'),
 (r'tennis','Chair Umpire','white blazer and racket','visor','#f4f2eb','#2e7d32','racket'),
 (r'cricket','Cricket Umpire','white coat, cap and bat','cap','#f4f2eb','#1e4d8c','bat'),
 (r'mlb|nfl|nba|premier|la-liga|bundesliga|serie-a|ligue|efl|fifa|sports|venues|classic-lab|efl','Head Coach','club jacket, whistle and clipboard','cap','#0f3d2e','#ffd24a','whistle'),
 (r'mythology','Lorekeeper','hooded robe with laurel wreath','laurel','#4a2a6a','#d4af37','scroll'),
 (r'conqueror','Campaign Historian','navy field coat with brass buttons and a campaign map','beret','#1f2d4a','#d8b46a','map'),  # T29: Conquerors, Empires & Great Campaigns
 (r'time-machine|newtons|chronicle|history','Time Keeper','time-traveller frock coat and pocket hourglass','tophat','#5a3a22','#c89b4a','hourglass'),
 (r'architecture|city|expedition-route','Architect','hard hat and rolled plans','hardhat','#d35400','#fff','blueprint'),
 (r'countries|research-log|map|passport|global|atlas|continental|field-notes|immersive|discovery','Cartographer','trench coat and brass compass','safari','#7a6a4a','#f0e6c8','compass'),
 (r'languages|dictionary|quotes','Lexicographer','scarf, spectacles and open dictionary','glasses','#34495e','#e8d8b0','book'),
 (r'library|connections','Librarian','cardigan, spectacles and book','glasses','#3b4b5a','#e8d8b0','book'),
 (r'makers|moments|in-memoriam|birthday|people','Archivist','velvet waistcoat and quill','none','#4a1530','#d4af37','quill'),
 (r'wto|alliances','Diplomat','pinstripe suit and treaty folder','none','#2c3e50','#bdc3c7','scroll'),
 (r'exam|study','Professor','academic gown and mortarboard','mortar','#2c2c54','#d4af37','book'),
 (r'photo-checker','Photo Desk Conservator','archivist smock, loupe and cotton gloves','glasses','#2f3d4f','#d8b46a','book'),
 (r'updates|about|manual|policy|wings|index|site-directory|wing-experiences','Atrium Docent','museum blazer and name badge','none','#1f3a5f','#d4af37','map'),
]
FN='Ada Bruno Celeste Dmitri Elio Farah Gwen Hiro Ines Jonas Kaia Leif Mira Noor Otis Priya Quinn Rafa Sana Tomas Uma Viktor Wren Xavi Yara Zane Amara Bastien Cleo Dara Emil Freya Gabriel Hana Ivo Jun Kofi Lena Matteo Nia Oren Pia Remy Sofia Theo Una Vera Wes Yusuf Zoe'.split()
LN='Abernathy Bellweather Castellan Draycott Everhart Falkner Greystone Holloway Ironwood Jessamine Kestrel Lindqvist Marlowe Northcott Oakhurst Pemberton Quillfeather Rosewood Sinclair Thornbury Underhill Vandermeer Whitlock Yarrow Zephyrine Ashgrove Brightwater Copperfield Dunmore Eldridge Fairweather Gallagher Hawthorne Inglewood Kingsley Lockhart Mortimer Nightingale Ormsby Prescott Ravenscroft Stonebridge Tennant Upton Valentine Winterbourne'.split()
used=set(n[3] for n in WINGS)
def pick(f):
    h=int(hashlib.md5(f.encode()).hexdigest(),16)
    for k in range(200):
        n=FN[(h>>3)%len(FN)]+' '+LN[(h>>11)%len(LN)]
        if n not in used: used.add(n); return n
        h+=7919
    return n
rooms=[]
for p in pages:
    f=p['u']
    title=re.sub(r'\s*[·|—-]\s*Lazer Learning Lab.*$','',p['t'])
    key=(f+' '+title).lower()
    for rx,role,outfit,hat,coat,trim,prop in R:
        if re.search(rx,key): break
    desc=p.get('d','') or ''
    w=wing_of(f)
    nm=pick(f)  # picked even for stubs so every other curator keeps the same name
    nm=NAME_FIX.get(f,nm)
    if os.path.exists(f) and 'http-equiv="refresh"' in open(f,encoding='utf8').read(3000): continue  # T9a: redirect stubs are not rooms
    role=ROLE_FIX.get(f,role)  # T23: a few masters carry a more exact title
    rooms.append([f,title,w,nm,role,outfit,hat,coat,trim,prop,desc[:240]])
rooms.sort(key=lambda r:(r[2],r[1]))
hdr='/* GENERATED by qa/build-museum-cast.py (T8cn): Beam, 9 Wing Directors and one Room Curator per room. Names are fictional characters; outfits follow each room\'s theme; sprites are drawn in code. */\n'
js=hdr+'window.LLL_CAST='+json.dumps({'beam':{'name':'Beam','role':'Chief Guide of the Grand Atrium','outfit':'a glowing robot body with a laser-eyed visor face, a teal antenna and a pink bulb','line':'Welcome to the Lazer Learning Lab. Tell me what you are curious about and I will point you to the right room, or take you to the Wing Director who knows it best.'},
 'wings':[{'n':w[0],'wing':w[1],'role':w[2],'name':w[3],'outfit':w[4],'hat':w[5],'coat':w[6],'trim':w[7],'prop':w[8],'line':w[9]} for w in WINGS],
 'rooms':[{'f':r[0],'t':r[1],'w':r[2],'name':r[3],'role':r[4],'outfit':r[5],'hat':r[6],'coat':r[7],'trim':r[8],'prop':r[9],'d':r[10]} for r in rooms]},ensure_ascii=False,separators=(',',':'))+';\n'
open('museum-cast-data.js','w',encoding='utf8').write(js)
import collections
print('rooms',len(rooms),'wings',collections.Counter(r[2] for r in rooms)); print(collections.Counter(r[4] for r in rooms).most_common(40))
