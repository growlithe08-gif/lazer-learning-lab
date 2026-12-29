"""T33-P2: the one source of truth for the campus: 5 Districts, 21 Wings, their Deans and Directors,
and which wing every room belongs to. scripts/build_campus.py writes every navigation file from this.
Names of Deans and Directors are fictional characters."""

DISTRICTS = [
    # n, name, tagline (verbatim from the brief), anchor colour, wings
    (1, 'Science & Nature Quad', 'From Subatomic Particles to Distant Galaxies — How Nature & the Universe Work.', '#7fc6f5', [1, 2, 3, 10]),
    (2, 'Human Body & Engineering Plaza', 'Inside the Human Mind & Body — And the Machines We Build to Extend Them.', '#96ecb9', [4, 11, 12]),
    (3, 'World, History & Civilisations Crescent', '195 Nations, Rising Empires, and the Laws That Shaped Our World.', '#b9d690', [5, 13, 16, 21]),
    (4, 'Arts, Literature & Human Stories Quarter', 'Every Story Ever Told — Through Art, Music, Language, and Extraordinary Lives.', '#ebb6c8', [7, 8, 14, 15, 20]),
    (5, 'Sports, Gastronomy & Global Commerce Commons', 'How the World Competes, Dines, Explores, and Builds Global Icons.', '#ffd48a', [6, 9, 17, 18, 19]),
]

# One muted accent per District (user brief, 25 Dec 2026): map ground, roof trims, filter pills and chip borders. The lighter colour above is for text on navy.
ACCENT = {1: '#2E6F73', 2: '#3B5E8C', 3: '#8C6A3E', 4: '#7A3E48', 5: '#3F6E52'}
# Cross-wing trails each Dean suggests: a title, then rooms from different wings.
TRAILS = {
    1: ('From stardust to storms', ['solar-system.html', 'periodic-table.html', 'fossils.html', 'astral.html']),
    2: ('The body and the machine', ['anatomy.html', 'innovation.html', 'hangar.html', 'periodic-table.html']),
    3: ('How the map was drawn', ['countries.html', 'time-machine.html', 'conquerors.html', 'mythology.html']),
    4: ('One story, many rooms', ['library.html', 'gallery.html', 'musicals.html', 'people.html']),
    5: ('A day out in the Commons', ['olympics.html', 'michelin.html', 'brands.html', 'f1.html']),
}

# Deans: one per District (fictional). hat/coat/trim/prop use the sprite kit's vocabulary.
DEANS = [
    (1, 'Professor Isolde Starling', 'Dean of the Science & Nature Quad', 'academic gown with a sky-blue hood and a brass orrery pin', 'mortar', '#14304a', '#7fc6f5', 'telescope',
     'Four wings, one question: how does the universe work? Start with the stars, the elements, the living world or the planet under your feet.'),
    (2, 'Professor Augustin Vell', 'Dean of the Human Body & Engineering Plaza', 'academic gown with a mint hood and a drafting compass', 'mortar', '#173b30', '#96ecb9', 'blueprint',
     'Here we study two machines: the one you live in and the ones people build. Both reward a close look at how the parts fit.'),
    (3, 'Professor Saoirse Calloway', 'Dean of the World, History & Civilisations Crescent', 'academic gown with a sage hood and a rolled treaty', 'mortar', '#2f3d22', '#b9d690', 'scroll',
     'Every border on today\'s map has a story behind it. Walk the Crescent from the nations to the empires and the treaties that tied them together.'),
    (4, 'Professor Ottoline Marchbanks', 'Dean of the Arts, Literature & Human Stories Quarter', 'academic gown with a rose hood and a fountain pen', 'mortar', '#3f2230', '#ebb6c8', 'quill',
     'Paintings, songs, words, films and lives: this Quarter keeps the stories people tell about themselves.'),
    (5, 'Professor Kwabena Hale', 'Dean of the Sports, Gastronomy & Global Commerce Commons', 'academic gown with a gold hood and a winner\'s medal', 'mortar', '#3d3218', '#ffd48a', 'medal',
     'Competition, cooking, travel and trade: the Commons is where the world meets. Pick a wing and I will point you to the scoreboard.'),
]

# Wings: n, name, district, colour, glyph, kicker, entrance subtitle, curiosity hook, home page,
#        director (name, role, outfit, hat, coat, trim, prop, line), old sprite slug the director keeps (or None for a new render)
WINGS = [
    (1, 'Cosmos & Astronomy', 1, '#7fc6f5', '☀', 'THE CELESTIAL DOME',
     'Begin at the Sun, land on a planet, then travel out through the Milky Way.',
     'Sunlight takes about 8 minutes 20 seconds to reach Earth, so the Sun you see is already 8 minutes old. How far back in time can a telescope look?',
     'wing-experiences.html?wing=1',
     ('Dr. Vesper Orrin', 'Atacama Radio Astronomer', 'star-chart coat and brass astrolabe', 'cap-astro', '#16224a', '#d4af37', 'astrolabe',
      'Every light you see tonight left its star long before you arrived. I will help you read the sky.'), 'wing-1'),
    (2, 'Matter, Physics & Chemistry', 1, '#86d4ea', '⚛', 'THE ELEMENT HALL',
     'From the 118 elements to the laureates who split, bonded and measured them.',
     'The gold on Earth was forged in violent cosmic events, such as colliding neutron stars, before our Sun existed. Which elements came from the Big Bang, and which from stars?',
     'periodic-table.html',
     ('Dr. Linnea Voss', 'Synchrotron Chemist', 'white lab coat, safety goggles and a stoppered flask', 'goggles', '#e8edf0', '#3a8fb9', 'flask',
      'Everything you can touch is built from 118 elements. Put on your goggles and we will take a few apart.'), None),
    (3, 'Wildlife, Fossils & Natural History', 1, '#7fd6dc', '❦', 'THE NATURAL HISTORY HALL',
     'Living animals, the fossil record and the worlds that vanished before us.',
     'Birds are living dinosaurs: they descend from small feathered theropods. Which of today\'s animals has the oldest family line?',
     'animals.html',
     ('Ilyas Marrow', 'Field Paleontologist', 'field frock coat and pocket hourglass', 'tophat', '#5a3a22', '#c89b4a', 'hourglass',
      'Mind the dig-site: the living zoo, the fossil drawers and the lost worlds are all on my route.'), 'wing-2'),
    (4, 'Discovery, Computing & Innovation', 2, '#96ecb9', '⌘', 'THE INVENTION WORKSHOP',
     'Inventions, cross-subject puzzles and the habit of checking what is true.',
     'The first electronic computers filled whole rooms; a phone today runs billions of operations a second. What changed first: the parts, or the ideas?',
     'innovation.html',
     ('Professor Ravi Calder', 'Retro-Computing Engineer', 'circuit-print cardigan and a handheld console', 'glasses', '#1d3b34', '#96ecb9', 'tablet',
      'Every invention began as a rough sketch and a stubborn question. Bring yours and we will test it.'), None),
    (5, 'World & Cultures: 195 Nations', 3, '#b9d690', '◎', 'THE NATIONS HALL',
     'Every UN member and observer state, compared, mapped and researched.',
     'There are 193 UN member states and 2 observer states. Which country borders the most other countries?',
     'countries.html',
     ('Marguerite Tolliver', 'Diplomatic Cartographer', 'explorer trench coat and brass compass', 'safari', '#7a6a4a', '#f0e6c8', 'compass',
      'Pick any country on the globe and I will show you the road in.'), 'wing-5'),
    (6, 'Sports & Champions', 5, '#ffd48a', '★', 'THE CHAMPIONS ARENA',
     'One room for every championship, with every champion on its ledger.',
     'Each room here holds exactly one championship. Which competition has crowned the same champion the most times?',
     'wing-experiences.html?wing=6',
     ('Coach Imani Brooks', 'Head of Sports Statistics', 'team tracksuit, whistle and clipboard', 'cap', '#0f2f4d', '#ffd48a', 'whistle',
      'Records are made to be studied. Warm up, and let me walk you through the champions.'), None),
    (7, 'People & Legacies', 4, '#d5c2f0', '❋', 'THE HALL OF LIVES',
     'The people behind the dates: registries, makers, moments and memorials.',
     'Behind every date in this Lab is a person. Whose story will you open first?',
     'people.html',
     ('Archivist Percival Quill', 'Rare-Book Conservator', 'velvet curator waistcoat and quill', 'none', '#4a1530', '#d4af37', 'quill',
      'Behind every date is a person. I keep their stories in order.'), 'wing-7'),
    (8, 'Library, Language & Connections', 4, '#ebb6c8', '▤', 'THE GREAT READING ROOM',
     'Words, languages, myths, quotations and the links between ideas.',
     'Writing was invented independently in more than one part of the world. Which scripts are still read today?',
     'library.html',
     ('Librarian Odalys Finch', 'Reading-Room Keeper', 'cardigan, half-moon spectacles and library ladder badge', 'glasses', '#3b4b5a', '#e8d8b0', 'book',
      'Words, quotations and quiet corners: ask me where any idea connects.'), 'wing-8'),
    (9, 'At the Table', 5, '#f3c98a', '✧', 'THE GRAND KITCHEN',
     'Guides, flavours and the culinary routes that cross the world.',
     'Taste is only part of flavour: much of what we call taste is smell. How does a cook use that?',
     'michelin.html',
     ('Chef Aurelie Fontaine', 'Culinary Chronicler', 'double-breasted chef\'s jacket and tall toque', 'toque', '#f4f2eb', '#c0392b', 'ladle',
      'A country is best understood at its table. Tie your apron, we are about to taste the world.'), 'wing-9'),
    (10, 'Earth, Oceans & Climate', 1, '#6fa8e8', '◍', 'THE PLANET OBSERVATORY',
     'Our own planet: its layers, air, seasons, oceans and hazards.',
     'Earth\'s axis is tilted about 23.4 degrees, and that tilt, not distance from the Sun, makes the seasons. What would happen with no tilt at all?',
     'astral.html',
     ('Dr. Tamsin Reef', 'Oceanographer & Climate Scientist', 'field parka and a weather gauge', 'safari', '#163652', '#6fa8e8', 'compass',
      'Seven tenths of this planet is ocean. Let us start below the waves and work up to the sky.'), None),
    (11, 'Human Body, Mind & Medicine', 2, '#8fe3c8', '✚', 'THE ANATOMY THEATRE',
     'How the body is built, how it goes wrong and how the mind sees.',
     'An adult skeleton usually has 206 bones, but a newborn has more, because some fuse as we grow. Which ones?',
     'anatomy.html',
     ('Dr. Selim Arcadi', 'Neurologist & Anatomy Lecturer', 'white coat with a stethoscope', 'glasses', '#eef2f4', '#3a9f7f', 'pointer',
      'You carry the most complex machine in the Lab around with you. Let me show you how it works.'), None),
    (12, 'Engineering, Aviation & Megastructures', 2, '#a2e6a8', '⛭', 'THE HANGAR & DRAWING OFFICE',
     'Aircraft, airports, buildings and the engineering that holds them up.',
     'A big airliner wing flexes upward by metres in flight, by design. Why is a wing that bends safer than one that does not?',
     'hangar.html',
     ('Chief Orville Brass', 'Supersonic Test Pilot', 'flight jacket, goggles and drafting compass', 'pilot', '#6b4a2b', '#c9c9c9', 'compass',
      'Everything with wings or girders started on a drawing board. Pull up a stool and we will read the plans.'), 'wing-4'),
    (13, 'Time Machine & Chronicles', 3, '#d3d58f', '⌛', 'THE CHRONICLE HALL',
     'Step through the eras: the Time Machine, the corridor of dates and parallel histories.',
     'When the Great Pyramid of Giza was new, woolly mammoths still lived on Wrangel Island. What else overlapped in time that seems impossible?',
     'time-machine.html',
     ('Chronicler Hesper Vane', 'Keeper of the Chronicle Corridor', 'time-traveller frock coat and pocket hourglass', 'tophat', '#4a4426', '#d3d58f', 'hourglass',
      'Every doorway here is a different year. Set the dial and I will meet you on the other side.'), None),
    (14, 'Visual Arts & World Museum of Antiquities', 4, '#eeb0a6', '◇', 'THE GALLERY OF MASTERWORKS',
     'Paintings, sculptures and antiquities from the world\'s great museums.',
     'Many ancient Greek marble statues were once brightly painted; the colour has worn away. What did they really look like?',
     'gallery.html',
     ('Curator Benedetta Sol', 'Keeper of Antiquities', 'linen restorer\'s smock and a fine brush', 'beret', '#4a2a28', '#eeb0a6', 'brush',
      'Look closely: every brushstroke and chisel mark was a decision. I will show you where to stand.'), None),
    (15, 'Screen, Awards & Prizes', 4, '#ecb2d2', '✪', 'THE AWARDS HALL',
     'Film, television and the prizes that crown books, buildings and performances.',
     'The first Academy Awards ceremony, in 1929, lasted about 15 minutes. How long are the great ceremonies now?',
     'awards.html',
     ('Archivist Augusta Merriweather', 'Film Archivist & Awards Historian', 'velvet dinner jacket and a sealed envelope', 'none', '#2b1626', '#ecb2d2', 'trophy',
      'The envelope, please. Every winner here is checked against the record, category by category.'), None),
    (16, 'Conquerors, Empires & Military History', 3, '#9fc48c', '⚔', 'THE CAMPAIGN ROOM',
     'Empires, campaigns and the machines of war, set on the map.',
     'At its height the Mongol Empire was the largest contiguous land empire in history. How did a horseback army hold so much ground?',
     'conquerors.html',
     ('Colonel Edmund Harrowgate', 'Military Historian', 'tweed field jacket and a campaign map', 'none', '#3a4426', '#9fc48c', 'map',
      'Wars are best studied so they are not repeated. The campaign maps are laid out on the table.'), None),
    (17, 'Global Brands & Industry', 5, '#ecd57f', '◆', 'THE TRADE EXCHANGE',
     'The companies, ideas and industries behind the world\'s best-known names.',
     'Some of the world\'s best-known companies began as something else entirely. Which household name started out selling a different product?',
     'global-companies.html',
     ('Director Juno Mercer', 'Industrial Historian', 'pinstripe blazer and a leather ledger', 'glasses', '#3a3418', '#ecd57f', 'book',
      'Every logo you know has a balance sheet and a founding story behind it. Let me open the ledger.'), None),
    (18, 'Destinations & Journeys', 5, '#f6df9a', '✈', 'THE DEPARTURES LOUNGE',
     'Wonders, passports and expeditions across the world.',
     'Of the Seven Wonders of the Ancient World, only the Great Pyramid of Giza still stands. Which wonder would you visit first?',
     'wonders.html',
     ('Captain Leopold Fairway', 'Expedition Navigator', 'explorer jacket and field binoculars', 'pith', '#4a4026', '#f6df9a', 'binoculars',
      'Pack light and stamp your passport. Every route on my map starts at this desk.'), None),
    (19, 'Motorsport, Cycling & Endurance', 5, '#ffc674', '⚑', 'THE PIT WALL',
     'Formula 1, MotoGP, rally and the three Grand Tours of cycling.',
     'A cycling Grand Tour covers more than 3,000 km in three weeks. How does a rider recover overnight to race again the next morning?',
     'f1.html',
     ('Coach Dani Rowe', 'F1 Telemetry Engineer', 'team blazer, headset and stopwatch', 'cap', '#0f3d2e', '#ffd24a', 'stopwatch',
      'Every lap leaves a trace in the data. Pull up a chair at the pit wall.'), 'wing-6'),
    (20, 'Music, Theatre & Performing Arts', 4, '#e2a6be', '♪', 'THE STAGE DOOR',
     'Musicals, stage design, music awards and the listening room.',
     'Some long-running musicals have played eight shows a week for decades. How does a cast keep a performance fresh?',
     'musicals.html',
     ('Maestra Seraphine Vale', 'West End Stage Manager', 'evening tuxedo, beret and conductor\'s baton', 'beret', '#15151c', '#e8e0cf', 'baton',
      'Lights down, curtain up. The stages, scores and stage designs are all in my wing.'), 'wing-3'),
    (21, 'Laws, Treaties & World Order', 3, '#c4d9a6', '⚖', 'THE TREATY CHAMBER',
     'Alliances, trade rules and the people honoured for keeping the peace.',
     'The WTO\'s rules are agreed by consensus among its members. How do so many countries ever agree?',
     'alliances.html',
     ('Counsellor Theodora Vance', 'Treaty Archivist', 'barrister\'s robe and a sealed scroll', 'none', '#2a2f3a', '#c4d9a6', 'scroll',
      'A treaty is a promise written down. I keep the signed copies and the stories of how they were won.'), None),
]

# Every room's wing. Pages not listed stay in Wing 0 (Atrium & Visitor Services).
ROOMS = {
    1: 'solar-system solar-orbits milky-way observatory cosmic-scale-universe cosmos-meteor-showers planetary-rings cosmos-impact-craters lagrange-points cosmos-space-telescopes gravitational-waves cosmos-largest-stars neutron-stars cosmos-brightest-stars stellar-spectra cosmos-first-orbital-launches orbital-mechanics',
    2: 'periodic-table allotropes-lattices nobel-science-history failed-experiments number-theory sieve-remainders algebra groups-discriminants geometry curvature-symmetry calculus limits-series linear-algebra singular-values probability bayes-intervals combinatorics euler-flows topology knot-moves logic diagonal-paradox algorithms halting-growth biochemistry enzyme-kinetics phys-hardness fracture-cleavage phys-lasers masers-clocks phys-particles particle-detectors phys-si-units dimensional-analysis phys-refractive-indices metamaterials phys-heat-capacities phase-transitions phys-thermal-conductivity superfluidity phys-crust-elements ore-deposits',
    3: 'animals wildlife-institute animal-locomotion animals-az animal-camouflage animal animal-senses fossils how-fossils-form lost-worlds mass-extinctions wild-fastest-animals drag-streamlines wild-heaviest-land-mammals square-cube-law wild-largest-birds bird-flight-bones wild-largest-fish fish-buoyancy',
    4: 'innovation patents-priority fact-or-fiction sources-hoaxes interdisciplinary-lab feedback-emergence arcade-classics crt-sprites tech-transistors chip-lithography tech-game-consoles console-media tech-video-games game-engines tech-best-selling-phones phone-networks tech-largest-companies undersea-cables tech-programming-languages compilers',
    5: 'countries sovereignty atlas-comparison-lab map-projections map prime-meridians global-breadth sampling-bias research-log citation-trails research-desk field-notes-challenge testing-effect world-land-borders enclaves world-capitals planned-capitals world-elevation-extremes measuring-heights world-time-zones solar-time world-festivals calendars world-religions sacred-space halloween turning-points lunar-new-year cycle-of-sixty mid-autumn-festival harvest-moon holi plant-colours obon lanterns-and-water dia-de-los-muertos cut-paper hanukkah oil-lamps smithsonian digitization',
    6: ('sports-sim expected-goals glossary tables-and-brackets venues-atlas stadium-sightlines olympics photo-finish fifa-world-cup footballs premier-league goal-line la-liga positional-play serie-a catenaccio bundesliga counter-press ligue-1 football-schools efl football-pyramid nba three-pointers mlb pitch-lab nfl route-trees nhl ice-lab '
        'tennis court-lab cricket swing-lab boxing-championship punch-lab wrestling ring-lab ufc lever-lab athlete-registry one-name field-hockey turf-lab champions-league swiss-table europa-league two-legs conference-league long-trips '
        'copa-libertadores thin-air afc-champions-league east-and-west caf-champions-league euro copa-america straight-to-penalties afcon dust-and-calendars asian-cup level-on-points wnba smaller-ball euroleague two-courts chess number-behind-the-name continental-hall two-calendars referee-room sightlines'),
    7: 'people lost-days in-memoriam makers-and-moments-2026 makers moments makers-and-moments-week accessibility-lab people-oldest-verified people-apollo-astronauts people-time-person',
    8: 'library dictionary languages mythology quotes connections discovery-crossroads exam lib-best-selling-books comics comic-panels childrens-books picture-book-press lang-most-spoken christmas-characters',
    9: 'michelin flavour-lab culture-culinary street-food wok-hei food-coffee-production food-wine-production food-national-dishes food-cocoa-production food-rice-production food-potato-production food-scoville',
    10: 'astral earth-summits-8000 earth-seven-summits earth-islands earth-rivers earth-lakes earth-deserts earth-oceans earth-trenches earth-earthquakes earth-volcanic-eruptions natural-hazards return-periods',
    11: 'anatomy conditions psychology-lab body-bones body-hormones med-causes-of-death med-life-expectancy med-child-mortality med-doctors med-largest-hospitals medicines pharmacokinetics bodywork heat-cold-float first-aid cpr-physics',
    12: 'hangar hangar-registry aircraft-airlines airline-alliances architecture airport-terminal airports-atlas departures eng-tallest-buildings eng-suspension-bridges eng-longest-tunnels eng-tallest-dams',
    13: 'time-machine chronicle-corridor history-periods time-oldest-cities time-oldest-universities time-largest-cities time-far-future time-longest-reigns time-oldest-buildings time-egyptian-pyramids',
    14: 'gallery art-paintings-prices art-museums-visited art-museums-largest art-statues-tallest art-sculpture-prices art-photo-prices art-stolen-paintings art-monoliths art-egypt-pyramids art-vermeer-paintings',
    15: ('awards oscars-ledger screen-archive awards-ceremonies awards-30-master awards-eight-rooms awards-eight-histories awards-research-overview '
         'awards-2026-primary-editions awards-active-categories awards-categories awards-gap-ledger awards-actors-critics-2025-2026 awards-owner-64 '
         'awards-coverage-desk awards-inventory awards-quality awards-booker-ledger awards-international-booker-chronicle awards-globes-2024-2026 '
         'awards-2024-2025-film-source-check awards-pritzker-chronicle'),
    16: 'conquerors military-vehicles war-largest-empires war-death-toll war-armed-forces war-battles-casualties war-military-spending war-aircraft-carriers war-nuclear-arsenals war-arms-trade',
    17: 'global-companies economic-ideas brands econ-stock-exchanges econ-largest-banks econ-currencies econ-oldest-companies econ-valuable-brands econ-largest-companies econ-trillion-dollar-companies',
    18: 'wonders passport discovery-passport expedition-route-studio global-expeditions global-journeys destinations travel-tourist-arrivals travel-museums travel-city-visitors travel-heritage-in-danger',
    19: 'f1 cota mexico-city-2026 pit-stop-challenge motogp motogp-heritage nascar world-rally tour-de-france giro-d-italia vuelta',
    20: 'musicals tony-design-gallery awards-tonys-2025-2026 latin-grammy-2026-categories soundtracks music-best-selling-albums music-best-selling-singles music-concert-tours music-best-selling-artists stage-longest-broadway christmas-songs',
    21: 'alliances wto nobel-peace-history law-independence-days law-constitutions law-international-courts law-un-members law-rome-statute law-security-council law-eu-members',
}
ROOM_WING = {f + '.html': w for w, s in ROOMS.items() for f in s.split()}
assert len(ROOM_WING) == sum(len(s.split()) for s in ROOMS.values()), 'a room is listed in two wings'
# Where the old nine-wing numbers move when a link is not a room of its own (query links, landmark visits).
OLD_TO_NEW = {0: 0, 1: 1, 2: 13, 3: 15, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9}

# T33-P3 council defaults
# Short names used in navigation (breadcrumb, hook room lists, campus map); each page keeps its full title.
NAV_NAMES = {'gallery.html': 'Masterworks Gallery',   # short door names, where a page's own title is long or reads like a file name
             'atlas-comparison-lab.html': 'Compare Countries', 'makers-and-moments-2026.html': 'Makers and Moments: All of 2026', 'makers-and-moments-week.html': 'Makers and Moments: This Week',
             'chronicle-corridor.html': 'Chronicle Corridor', 'oscars-ledger.html': 'Academy Awards: Every Year', 'awards-30-master.html': 'Thirty Awards Data Vault', 'awards-eight-rooms.html': 'Eight Awards Rooms',
             'awards-eight-histories.html': 'Eight Awards: Category Histories', 'awards-2026-primary-editions.html': '2026 Awards: Categories', 'awards-categories.html': 'Thirty Awards: Category Histories', 'awards-gap-ledger.html': 'Why Some Award Years Are Empty',
             'awards-owner-64.html': 'Award Categories', 'awards-booker-ledger.html': 'The Booker Prize', 'awards-international-booker-chronicle.html': 'The International Booker Prize', 'awards-globes-2024-2026.html': 'Golden Globes 2024 to 2026',
             'awards-2024-2025-film-source-check.html': 'Oscars and BAFTAs 2024 to 2025', 'awards-pritzker-chronicle.html': 'The Pritzker Architecture Prize', 'awards-tonys-2025-2026.html': 'Tony Awards 2025 to 2026', 'cota.html': 'Circuit of the Americas',
             'soundtracks.html': 'Soundtrack Listening Room', 'destinations.html': 'Destinations Atlas'}
# Wing 06 room list grouped by sport (every Wing 06 room appears in exactly one group).
GROUPS = {6: [
    ('Across sports', 'sports-sim glossary venues-atlas athlete-registry continental-hall referee-room sightlines expected-goals tables-and-brackets stadium-sightlines photo-finish footballs goal-line positional-play catenaccio counter-press football-schools football-pyramid three-pointers pitch-lab route-trees ice-lab court-lab swing-lab punch-lab ring-lab lever-lab turf-lab thin-air one-name swiss-table two-legs long-trips east-and-west straight-to-penalties dust-and-calendars level-on-points smaller-ball two-courts number-behind-the-name two-calendars'),
    ('Olympics', 'olympics'),
    ('Football: clubs', 'premier-league la-liga serie-a bundesliga ligue-1 efl champions-league europa-league conference-league copa-libertadores afc-champions-league caf-champions-league'),
    ('Football: national teams', 'fifa-world-cup euro copa-america afcon asian-cup'),
    ('Basketball', 'nba wnba euroleague'),
    ('North American leagues', 'mlb nfl nhl'),
    ('Racket, bat and stick', 'tennis cricket field-hockey'),
    ('Combat sports', 'boxing-championship wrestling ufc'),
    ('Mind sports', 'chess'),
]}
for _w, _g in GROUPS.items():
    _flat = [f + '.html' for _, s in _g for f in s.split()]
    _own = [f + '.html' for f in ROOMS[_w].split()]
    assert sorted(_flat) == sorted(_own), 'wing %d groups do not match its rooms' % _w
