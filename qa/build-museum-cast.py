#!/usr/bin/env python3
"""T8cn: builds museum-cast-data.js, the cast of Beam, the 5 District Deans, 21 Wing Directors and one Room Curator per room.
Outfits are chosen by room theme; names are fictional and deterministic. Sprites are drawn in code by museum-cast.js."""
import json,re,os,hashlib
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
idx=open('syllabus-index.js',encoding='utf8').read(); idx=json.loads(idx[idx.index('=')+1:].rstrip().rstrip(';'))
pages=idx['pages']+[{'u':'photo-checker.html','t':'Photo Checker · Visitor Services'}]  # T24: tool page kept out of the syllabus but given a room
sd=open('site-directory.html',encoding='utf8').read()
wing={}
for m in re.finditer(r'<section class="dir-wing" data-group="[^"]+" id="wing-directory-(\d+)">(.*?)</section>',sd,re.S):
    for h in re.findall(r'<a class="dir-link"[^>]*href="([^"#?]+)',m.group(2)): wing.setdefault(h,int(m.group(1)))
import sys; sys.path.insert(0,'scripts'); import campus_map as CM  # T33-P2: 5 districts, 21 wings
def wing_of(f):
    return CM.ROOM_WING.get(f, 0)
WINGS=[(w[0],w[1])+(w[9][1],w[9][0])+tuple(w[9][2:]) for w in CM.WINGS]
ROLE_FIX={'animal-atlas.html':'Zoo & A–Z Guide'}
NAME_FIX={'sports-sim.html':'Ottilie Brannagh'}  # T25: the Arena Referee keeps the name her sprite and dialogue were made for
# theme rules: (regex on file+title, role, outfit, hat, coat, trim, prop)
R=[
 (r'^(halloween|lunar-new-year|mid-autumn-festival|holi|obon|dia-de-los-muertos|hanukkah|world-festivals)\.html','Festival Keeper','embroidered festival coat and a lantern','none','#1d2b4a','#d8b46a','torch'),  # 24 Dec 2026: Wing 05 festival rooms
 (r'sports-sim','Arena Referee','striped referee shirt, whistle and stopwatch','cap','#1b1b1f','#f4f2eb','stopwatch'),  # T25: Multi-Sport Simulation Arena
 (r'f1|pit-stop|circuit|motogp|nascar','Race Engineer','team polo, headset and tablet','headset','#c0392b','#111','tablet'),
 (r'rally|tour-de-france','Stage Marshal','hi-vis vest and flag','cap','#e67e22','#fff','flag'),
 (r'^(?!animal-locomotion).*(animal-atlas|animals|zoo)','Zoo Ranger','ranger shirt, wide hat and binoculars','safari','#6b7f3a','#d8c690','binoculars'),
 (r'^(?=x)never$','Dig Boss','khaki field shirt, pith helmet and brush','pith','#8a6d3b','#e6d3a3','brush'),
 (r'observatory','Griffith Astronomer','observatory frock coat and brass telescope','cap-astro','#1d2b53','#d4af37','telescope'),
 (r'milky-way','Galactic Cartographer','star-chart cape and brass dividers','cap-astro','#1b2350','#d8b46a','telescope'),
 (r'astral|solar|cosmic|planetary-rings|lagrange|gravitational|neutron-stars|stellar-spectra|orbital-mechanics','Astronomer Docent','star-chart coat and brass astrolabe','cap-astro','#16224a','#d4af37','astrolabe'),
 (r'flavour','Flavour Chemist','chef\'s whites, toque and tasting flask','toque','#f4f2eb','#d8b46a','flask'),
 (r'michelin','Michelin Sommelier','black waistcoat, apron and tasting cup','none','#1b1b1f','#a6192e','tastevin'),
 (r'culture-culinary','Culinary Guide','chef\'s whites and wooden spoon','toque','#f4f2eb','#c0392b','ladle'),
 (r'hangar|aircraft|airport|departures|airports-atlas|military','Hangar Chief Mechanic','oil-stained coveralls and torque wrench','cap','#2c5282','#f6ad55','wrench'),
 (r'^(number-theory|sieve-remainders|algebra|groups-discriminants|geometry|curvature-symmetry|calculus|limits-series|linear-algebra|singular-values|probability|bayes-intervals|combinatorics|euler-flows|topology|knot-moves|logic|diagonal-paradox|algorithms|halting-growth|biochemistry|enzyme-kinetics)\.html','Mathematician','waistcoat, scarf and a slate of sums','glasses','#4a3826','#d8b46a','book'),
 (r'^phys-hardness\.html','Stone Tester','leather apron, goggles and a small hammer','goggles','#3a3d45','#d8b46a','wrench'),
 (r'^fracture-cleavage\.html','Stone Splitter','goggles, gloves and a steel hammer','goggles','#26385e','#d8b46a','wrench'),
 (r'^street-food\.html','Hawker Cook','short jacket, apron and a big ladle','none','#a6322a','#f4f2eb','ladle'),
 (r'^wok-hei\.html','Wok Keeper','leather apron, goggles and a ladle','goggles','#3a4048','#d8b46a','ladle'),
 (r'^phys-lasers\.html','Laser Technician','dark lab coat, goggles and a small mirror','goggles','#23262e','#d8b46a','flask'),
 (r'^masers-clocks\.html','Keeper of the Clocks','waistcoat, compass and a brass clock','compass','#26385e','#d8b46a','astrolabe'),
 (r'^referee-room\.html','Head of Officials','striped shirt, whistle and two cards','cap','#14161c','#e6c52a','whistle'),
 (r'^sightlines\.html','Assistant Referee','bright shirt, goggles and a flag','goggles','#e6c52a','#14161c','stopwatch'),
 (r'^medicines\.html','Museum Pharmacist','white coat, goggles and a stoppered flask','goggles','#eef2f4','#3a9f7f','flask'),
 (r'^pharmacokinetics\.html','Curve Reader','navy coat, compass and a pointer','compass','#26385e','#d8b46a','pointer'),
 (r'^natural-hazards\.html','Preparedness Warden','sturdy jacket, backpack and a rolled map','backpack','#8a3f2c','#d8b46a','map'),
 (r'^return-periods\.html','Return-Period Clerk','waistcoat, scarf and a brass pointer','scarf','#26385e','#d8b46a','pointer'),
 (r'^caf-champions-league\.html','Fourth Official','black tracksuit and stopwatch','cap','#1b1b1f','#2ecc71','stopwatch'),
 (r'^euro\.html','Tournament Ambassador','national scarf and flag','none','#1e3799','#f6e7c3','flag'),
 (r'^phys-particles\.html','Keeper of the Particle Zoo','lab coat, goggles and a jar of glowing marbles','goggles','#e8e2d4','#b8693a','flask'),
 (r'^particle-detectors\.html','Reader of Tracks','dark lab coat, lamp and a roll of film','goggles','#2a323e','#d8b46a','book'),
 (r'^phys-si-units\.html','Keeper of the Standards','grey suit, white gloves and a small platinum weight','none','#3a4250','#d8b46a','book'),
 (r'^dimensional-analysis\.html','Checker of Sums','waistcoat, sleeves rolled up and two rulers','compass','#2f4a4a','#d8b46a','pointer'),
 (r'^phys-refractive-indices\.html','Keeper of the Prisms','dark coat, brass telescope and a wedge of glass','none','#232b38','#d8b46a','book'),
 (r'^metamaterials\.html','Ring Setter','grey work coat, goggles and a sheet of copper rings','goggles','#39414e','#c4703c','wrench'),
 (r'^phys-heat-capacities\.html','Keeper of the Warm Hall','apron, copper ladle and a thermometer','scarf','#4a2e22','#c4703c','ladle'),
 (r'^phase-transitions\.html','Keeper of the Borders','white coat, woollen scarf and a block of ice','scarf','#dfe6ee','#5f9ad0','flask'),
 (r'^phys-thermal-conductivity\.html','Keeper of the Rods','grey lab coat, goggles and a copper rod','goggles','#59616c','#c79a4e','wrench'),
 (r'^superfluidity\.html','Keeper of the Cold','blue coat, thick scarf and a silver flask','scarf','#2a4468','#9fc4f0','flask'),
 (r'^phys-crust-elements\.html','Keeper of the Stones','earth-brown jacket, backpack and a hand lens','backpack','#6a4a38','#d8a878','wrench'),
 (r'^ore-deposits\.html','Keeper of the Ores',"dark green coat, compass and a miner's hammer",'compass','#2f5a48','#e8b84a','wrench'),
 (r'^wildlife-institute\.html','Keeper of the Herds','olive field jacket, compass and a notebook','compass','#5a6a3a','#d8b46a','book'),
 (r'^animal-locomotion\.html','Keeper of the Stride','warm brown waistcoat, goggles and a stopwatch','goggles','#7a4a30','#e8c878','stopwatch'),
 (r'^animals-az\.html','Zoo Ranger','ranger shirt, wide hat and binoculars','safari','#6b7f3a','#d8c690','binoculars'),
 (r'^animal-camouflage\.html','Keeper of the Disguises','mottled green cloak, goggles and a hand lens','goggles','#4a5a34','#c8a860','flask'),
 (r'^animal\.html','Keeper of the Specimens','white lab coat, goggles and a brass measuring tape','goggles','#e4dccb','#8a6a3a','pointer'),
 (r'^animal-senses\.html','Keeper of the Senses','midnight blue coat, goggles and a tuning flask','goggles','#23305a','#7fd0e0','flask'),
 (r'^fossils\.html','Keeper of the Bones','sand-coloured work coat, goggles and a soft brush','goggles','#d8c49a','#7a5a34','pointer'),
 (r'^how-fossils-form\.html','Keeper of the Layers','moss green jacket, a compass and a small hammer','compass','#5a6a4a','#d8b46a','pointer'),
 (r'^lost-worlds\.html','Keeper of the Lost Worlds','fern green travelling coat and a well-worn backpack','backpack','#4a6a4a','#d8c08a','pointer'),
 (r'^mass-extinctions\.html','Keeper of the Dark Layers','charcoal coat with ember trim, a compass and a lamp','compass','#3a3438','#e8703a','pointer'),
 (r'^wild-fastest-animals\.html','Keeper of the Stopwatch','track-red jacket, goggles and a brass stopwatch','goggles','#a8382e','#f0d890','pointer'),
 (r'^drag-streamlines\.html','Keeper of the Currents','sea-green coat, a long scarf and a flask of dye','scarf','#2e6a72','#f0c860','flask'),
 (r'^wild-heaviest-land-mammals\.html','Keeper of the Scales','slate-grey overall, a compass and a brass weight','compass','#5a626a','#d8a84a','pointer'),
 (r'^square-cube-law\.html','Keeper of the Right Size','chestnut coat, a gold star and a folding rule','star','#7a4a30','#f0d8a0','pointer'),
 (r'^wild-largest-birds\.html','Keeper of the Rookery','cedar-brown coat, a cream scarf and a feather duster','scarf','#8a5630','#f0e4c8','pointer'),
 (r'^bird-flight-bones\.html','Keeper of the Air','steel-blue coat, a white scarf and a bellows','scarf','#4a6a80','#f4f4ee','pointer'),
 (r'^wild-largest-fish\.html','Keeper of the Tank','deep-sea blue coat, goggles and a net','goggles','#1c3a6a','#8ab8cc','pointer'),
 (r'^fish-buoyancy\.html','Keeper of the Balance','sea-green coat, goggles and a flask','goggles','#2a6a64','#ffd878','flask'),
 (r'^bodywork\.html','Keeper of the Bathhouse','cream linen coat, a brass star and a wooden ladle','star','#c8a878','#4a7a80','pointer'),
 (r'^heat-cold-float\.html','Keeper of the Balance','moss-green coat, a brass star and a thermometer','star','#5a7048','#d86a4a','flask'),
 (r'^world-religions\.html','Keeper of the Lecterns','sand-coloured linen coat, a woven scarf and a small brass lamp','scarf','#d8b46a','#7a5a3a','pointer'),
 (r'^sacred-space\.html','Keeper of Directions','deep blue coat with a brass compass and a roll of parchment','compass','#5a88a8','#c8a24a','pointer'),
 (r'^innovation\.html','Master of the Workshop','rust-red work coat, goggles and a brass spanner','goggles','#a8563c','#5a4030','pointer'),
 (r'^patents-priority\.html','Keeper of the Dates','dark green coat, a brass compass and two folders','compass','#3a6a5a','#d8b46a','pointer'),
 (r'^fact-or-fiction\.html','Keeper of the Verdicts',"green waistcoat, a banker's visor and two stamps",'star','#2f6a4a','#7a4a2c','pointer'),
 (r'^sources-hoaxes\.html','Examiner of Documents','grey smock, goggles and a magnifying glass','goggles','#5a6a78','#c8a050','pointer'),
 (r'^comics\.html','Keeper of the Drawing Board','ink-stained apron, a pencil behind the ear and a long scarf','scarf','#3a6a8a','#d8a040','pointer'),
 (r'^comic-panels\.html','Printer of the Four Inks','rolled sleeves, goggles and a loupe on a string','goggles','#8a3a5a','#5aa8c8','pointer'),
 (r'^childrens-books\.html','Reader Aloud','a long knitted cardigan with a pocket for every book','star','#4a7a6a','#e8a84a','pointer'),
 (r'^picture-book-press\.html','Bookbinder','leather apron, a bone folder and red thread','compass','#7a4a3a','#d8b46a','pointer'),
 (r'^first-aid\.html','First Aid Trainer','green polo shirt, a roll of gauze on the belt and a rucksack','backpack','#2a7a5a','#e8b040','pointer'),
 (r'^cpr-physics\.html','Physicist of Small Pressures','white coat, goggles and a pocket full of gauges','goggles','#5a6a8a','#d86a4a','pointer'),
 (r'^interdisciplinary-lab\.html','Builder of Bridges','travelling coat with 21 small buttons and a folding rule','compass','#4a5a7a','#d8a050','pointer'),
 (r'^feedback-emergence\.html','Watcher of Patterns','jacket with a pattern that nobody drew, and goggles','goggles','#2a6a6a','#e8904a','pointer'),
 (r'^arcade-classics\.html','Keeper of the Coin Box','waistcoat with a patch for every cabinet and a ring of small keys','star','#5a3a2a','#ffb050','pointer'),
 (r'^crt-sprites\.html','Repairer of Old Screens','apron with thick gloves and a small mirror on a stick','goggles','#2a4a5a','#8affe0','pointer'),
 (r'^tech-transistors\.html','Counter of Small Things','long coat with a magnifying glass on a chain and a row of tiny counters','compass','#3a4a5a','#d8b46a','pointer'),
 (r'^chip-lithography\.html','Keeper of the Yellow Room','white suit with a hood folded back and yellow glasses','goggles','#e8e8e0','#e0b030','pointer'),
 (r'^tech-game-consoles\.html','Collector of Old Plugs','patched jacket with loops of cable at the belt and a tin of small screws','backpack','#4a3a2e','#7ad8ff','pointer'),
 (r'^console-media\.html','Listener to Old Drives','soft shirt with a stethoscope over the shoulder and a disc in the pocket','scarf','#3a4a5a','#6ad0c0','pointer'),
 (r'^tech-video-games\.html','Keeper of the Boxes','long coat with many pockets and a folded map in every one','star','#4a3a2e','#d8b46a','pointer'),
 (r'^game-engines\.html','Winder of the Loop','short coat with a flip book at the belt and a stopwatch on a chain','goggles','#3a4a5a','#6ad0c0','pointer'),
 (r'^tech-best-selling-phones\.html','Finder of Lost Phones','jacket with a row of old handsets on the belt and a coiled cord over one shoulder','compass','#3a4a5a','#d8b46a','pointer'),
 (r'^phone-networks\.html','Climber of Masts','work jacket with a climbing harness and a small dish on the back','goggles','#4a3a2e','#ff9a60','pointer'),
 (r'^tech-largest-companies\.html','Keeper of the Ledger','dark suit with brass buttons and a small pair of scales on a chain','star','#2a2c32','#d8b46a','pointer'),
 (r'^undersea-cables\.html','Splicer on a Cable Ship','oilskin jacket with a coil of cable over the shoulder and a head lamp','compass','#2a4a5a','#7ad8ff','pointer'),
 (r'^tech-programming-languages\.html','Speaker of Many Languages','long coat printed with lines of code and a string of small wooden pins','scarf','#5a3e28','#d8b46a','pointer'),
 (r'^compilers\.html','Translator for Machines','waistcoat with a row of letter blocks and a brass cog on a chain','goggles','#3a3e48','#ffc090','pointer'),
 (r'^countries\.html','Archivist of the Folios','linen coat with a folio strapped to the back and a small brass globe at the belt','compass','#6e4c32','#d8b46a','pointer'),
 (r'^sovereignty\.html','Keeper of the Round Table','dark coat with a wax seal on a ribbon and two keys at the belt','star','#5a3e28','#6ad0c0','pointer'),
 (r'^atlas-comparison-lab\.html','Keeper of the Light Table','vest with rolled maps in the back and a pair of brass dividers','compass','#5a3e28','#5ab8d0','pointer'),
 (r'^map-projections\.html','Peeler of Globes','apron with an orange in the pocket and a lamp on the forehead','goggles','#4a4c50','#ff9a60','pointer'),
 (r'^map\.html','Turner of the Globe','light shirt with a compass rose on the back and a sextant at the belt','compass','#8a6e4a','#5ab8d0','pointer'),
 (r'^prime-meridians\.html','Watcher at the Line','night-blue coat with a brass line down the front and a pocket watch','goggles','#3e4248','#ff7a60','pointer'),
 (r'^global-breadth\.html','Checker of the Scales','long waistcoat with a row of small weights and a pair of pans on a chain','star','#6e4c32','#d8b46a','pointer'),
 (r'^sampling-bias\.html','Shaker of Sieves','apron with two sieves on the back and a magnifying glass at the belt','goggles','#4a3626','#6ad0c0','pointer'),
 (r'^research-desk\.html','Keeper of the Files','waistcoat with twelve small drawers and a spool of red thread at the belt','backpack','#4e3a28','#d8b46a','pointer'),
 (r'^citation-trails\.html','Follower of Footnotes','long coat with paper slips pinned all over and a reading glass on a cord','scarf','#4a2f24','#d8b46a','pointer'),
 (r'^field-notes-challenge\.html','Dealer of Cards','green jacket with a card pocket on each sleeve and a brass compass on the chest','compass','#3e4a3a','#d8b46a','pointer'),
 (r'^testing-effect\.html','Keeper of Five Boxes','lab coat with five coloured pockets and flash cards on a ring','scarf','#3e4a50','#7aa06a','pointer'),
 (r'^world-land-borders\.html','Walker of Borders','sand-coloured field coat with red and white poles on the back and a folding rule','compass','#54452e','#c83a2a','pointer'),
 (r'^enclaves\.html','Dweller on Both Sides','coat in two colours, split down the middle, with a double doorbell on the belt','backpack','#c8884a','#3a8a8a','pointer'),
 (r'^world-capitals\.html','Counter of Crowds','terracotta coat with a skyline round the hem and a clicker counter in the hand','goggles','#5a4a38','#d8b46a','pointer'),
 (r'^planned-capitals\.html','Mover of Governments','blue overall with rolled-up plans on the back and a bunch of office keys','backpack','#3e4a4e','#4ad0b0','pointer'),
 (r'^world-elevation-extremes\.html','Knower of Tops','warm climbing jacket with a coiled rope and a plumb line at the belt','goggles','#3a3a40','#7ac8e0','pointer'),
 (r'^measuring-heights\.html','Seeker of Nought','lab coat with a striped staff on the back and a spirit level in the pocket','compass','#2e4450','#e8a050','pointer'),
 (r'^world-time-zones\.html','Keeper of Odd Hours','coat with four small clocks on the front that all show something else','scarf','#4e4030','#d8b46a','pointer'),
 (r'^solar-time\.html','Misser of a Friday','sun-yellow jacket with a figure of eight on the back and a small sundial on the wrist','star','#5a3e24','#ffc850','pointer'),
 (r'^world-festivals\.html','Keeper of the Feasts','bright patchwork coat with twelve pockets and a string of tiny lamps','star','#5e4030','#ffd070','pointer'),
 (r'^calendars\.html','Mender of Calendars','night-blue coat with three rings on the sleeve and a string of thirteen beads','scarf','#38405a','#d8b46a','pointer'),
 (r'^halloween\.html','Carver of Turnips','moss-green coat with leaves in the hem and a lantern on a string','goggles','#3a2a22','#e07a20','pointer'),
 (r'^turning-points\.html','Counter of Daylight','olive coat with eight buttons and a small sun on a wire','backpack','#4a4428','#ffd860','pointer'),
 (r'^lunar-new-year\.html','Drummer of the Lion','red silk jacket with twelve buttons, a different animal on each','star','#7a2a20','#ffd060','pointer'),
 (r'^cycle-of-sixty\.html','Turner of the Two Wheels','grey-green coat with ten buttons on the left and twelve on the right','goggles','#3a4a44','#d8b46a','pointer'),
 (r'^mid-autumn-festival\.html','Host of the Moon Pavilion','midnight-blue robe with a round white Moon on the back','scarf','#2c3a56','#f4ecd0','pointer'),
 (r'^harvest-moon\.html','Waiter for the Moon','brown coat with straw in the pockets and seven silver buttons in a slanting row','compass','#4a4232','#ffdf98','pointer'),
 (r'^holi\.html','Thrower of Colours','white shirt with splashes in eight colours and a small brass squirt','scarf','#f0e8dc','#e8641e','pointer'),
 (r'^plant-colours\.html','Stirrer of the Vats','brown apron with blue, red and yellow drops and rolled-up sleeves','goggles','#5a4a3a','#d2bc3a','pointer'),
 (r'^obon\.html','Drummer on the Tower','indigo festival coat with a white wave along the hem and a towel round the head','star','#2e4a7a','#ffd8a0','pointer'),
 (r'^lanterns-and-water\.html','Painter of Lanterns','grey work coat with paper strips in the pocket and glue on the fingers','compass','#4a463e','#ffe0a8','pointer'),
 (r'^dia-de-los-muertos\.html','Lighter of Candles','black jacket with orange flowers on the shoulders and a painted skull on the back','star','#2a2230','#ff9a18','pointer'),
 (r'^cut-paper\.html','Master of the Chisels','leather apron with six chisels in a row and scraps of paper in the hair','goggles','#5a4030','#e83a7a','pointer'),
 (r'^hanukkah\.html','Keeper of the Ninth Light','blue coat with eight silver buttons and one gold one at the collar','star','#34507a','#ffd070','pointer'),
 (r'^oil-lamps\.html','Tender of the Lamps','sooty apron with a wick behind the ear and a small clay lamp on the belt','goggles','#5a4636','#ffb040','pointer'),
 (r'^smithsonian\.html','Keeper of 157 Million Things','brick-red jacket with a huge bunch of keys and a label on every pocket','backpack','#8a4030','#d8b46a','pointer'),
 (r'^digitization\.html','Photographer of Vases','grey overall with a camera round the neck and a card with 24 colours','goggles','#46505a','#8ad0ff','pointer'),
 (r'^expected-goals\.html','Counter of Chances','green tracksuit with a decimal point on the back and chalk on the knees','compass','#2e4a3a','#ffd860','pointer'),
 (r'^tables-and-brackets\.html','Maker of Timetables','brown waistcoat with eight buttons, then four, then two, then one','compass','#4e4038','#d8b46a','pointer'),
 (r'^glossary\.html','Interpreter of the Whistle','referee stripes under a librarian cardigan, one yellow card as a bookmark','star','#5a4630','#ffd060','pointer'),
 (r'^venues-atlas\.html','Model Builder of Stadiums','concrete-grey apron, cardboard offcuts in every pocket','goggles','#3a4048','#d8b46a','pointer'),
 (r'^stadium-sightlines\.html','Keeper of the Good View','labcoat with a folding ruler, always half a head too short','compass','#303a44','#7ae08a','pointer'),
 (r'^olympics\.html','Bell Ringer of the Last Lap','sand-coloured track jacket with a small bronze bell on the belt','star','#a89878','#e8503a','pointer'),
 (r'^photo-finish\.html','Keeper of the Thin Line','labcoat with one single white stripe down the middle','goggles','#2e3640','#7ae0ff','pointer'),
 (r'^fifa-world-cup\.html','Walker of Pickles','green raincoat, a dog lead in one pocket and dog biscuits in the other','scarf','#22382c','#f0c84a','pointer'),
 (r'^footballs\.html','Tamer of Wobbling Balls','wind jacket, hair always blown to one side, a leather lace as a belt','goggles','#2e3a44','#bfe4ff','pointer'),
 (r'^premier-league\.html','Listener at the Final Whistle','bobble scarf, a stopped watch at 93:20','scarf','#3a2a30','#c8202a','pointer'),
 (r'^la-liga\.html','Friend of the Lions','sun hat, a member card on a string','scarf','#5a3a24','#e8b030','pointer'),
 (r'^serie-a\.html','Climber of Spiral Ramps','light raincoat, three little enamel stars on the collar','star','#4a3028','#2a8a4a','pointer'),
 (r'^bundesliga\.html','Singer on the Yellow Wall','yellow jersey, a pocket radio in the trouser pocket','scarf','#2c2c30','#f0d020','pointer'),
 (r'^ligue-1\.html','Lender of Lucky Boots','blue smock, one golden boot on a chain','star','#26324a','#6ab8e8','pointer'),
 (r'^efl\.html','Warden of Gate 12','flat cap, green waistcoat, a bunch of iron keys','star','#3a2c20','#2a6a4a','pointer'),
 (r'^goal-line\.html','Seventh Eye under the Roof','black polo, a tiny camera on a headband','goggles','#26303a','#7ae0ff','pointer'),
 (r'^positional-play\.html','Painter of Five Lanes','paint-splashed tracksuit in five colours','compass','#3a2a30','#e8b030','pointer'),
 (r'^catenaccio\.html','Keeper of the Bolt','grey smock, a broom over the shoulder','compass','#40302a','#ffd060','pointer'),
 (r'^counter-press\.html','Runner of the First Five Seconds','yellow running shirt, a stopwatch in each hand','goggles','#2e2e30','#ff8a5a','pointer'),
 (r'^football-schools\.html','Coach of the Smallest','whistle on a daisy chain, pockets full of plasters','star','#30405a','#7ae08a','pointer'),
 (r'^football-pyramid\.html','Carrier of the Village Flag','club scarf from the ninth league, muddy wellington boots','star','#3a2e24','#e8c04a','pointer'),
 (r'^nba\.html','Climber to the Peach Basket','woollen gym jersey, a short ladder under one arm','star','#4a2e1c','#e87a2a','pointer'),
 (r'^three-pointers\.html','Counter of the Last Second','referee trousers, a buzzer in the breast pocket','compass','#3e2c20','#ff8a3a','pointer'),
 (r'^mlb\.html','Rubber of Muddy Balls','old striped cap, a jar of mud in the crook of one arm','star','#5a3a22','#2f7d46','pointer'),
 (r'^nfl\.html','Whisperer in the Circle','quilted jacket, a finger always on the lips','compass','#2a1c14','#4a6ab8','pointer'),
 (r'^nhl\.html','Driver of the Smooth Ice','thick mittens, a woollen hat with a pompom','goggles','#e8c8a0','#3a8ac8','pointer'),
 (r'^pitch-lab\.html','Reader of the Seam','flannel shirt, chalk on two fingertips','compass','#7a4a2c','#c8703a','pointer'),
 (r'^route-trees\.html','Drawer of the Ten Ways','sleeves full of ink, a ruler behind the ear','star','#e0b088','#4a9a5a','pointer'),
 (r'^ice-lab\.html','Listener to the Cold Pipes','padded overalls, a thermometer on a string','goggles','#f0c8a8','#5ab0e0','pointer'),
 (r'^court-lab\.html','Sweeper of the Red Dust','one white and one red shoe, a broom','scarf','#4a2e1c','#d8743a','pointer'),
 (r'^tennis\.html','Counter of Fifteens','white knitted jumper, an egg in the pocket','star','#e0b088','#2f7d3c','pointer'),
 (r'^cricket\.html','Keeper of the Tiny Urn','cream blazer, a teapot under one arm','backpack','#8a5a3a','#e8c040','pointer'),
 (r'^boxing-championship\.html','Ringer of the Brass Bell','white shirt, bow tie, a towel round the neck','compass','#5a3420','#c8302a','pointer'),
 (r'^ufc\.html','Bower to Both Corners','loose white jacket, bare feet, a folded belt','goggles','#d8a47c','#4a4e58','pointer'),
 (r'^field-hockey\.html','Waterer of the Blue Carpet','rubber boots, a hose over one shoulder','scarf','#8a5a3a','#2a6ac8','pointer'),
 (r'^champions-league\.html','Hummer of the Great Song','dark coat with a silver star','star','#e0b088','#3a5ac8','pointer'),
 (r'^europa-league\.html','Holder of the Number Board','short sleeves, two watches, a whistle','compass','#8a5a3a','#e87a2a','pointer'),
 (r'^conference-league\.html','Packer of Forty Boots','travel waistcoat, luggage labels everywhere','backpack','#4a2a18','#2a8a5a','pointer'),
 (r'^copa-libertadores\.html','Beater of the Great Drum','striped scarf, paper snow in the hair','scarf','#8a5a3a','#f0c020','pointer'),
 (r'^afc-champions-league\.html','Reader of Two Watches','light suit, a paper fan','goggles','#e0b088','#1f7a5a','pointer'),
 (r'^swing-lab\.html','Polisher of One Side','white trousers with one red leg','goggles','#8a5a3a','#c81c28','pointer'),
 (r'^punch-lab\.html','Winder of Bandages','apron with ten rolls of bandage','compass','#e0b088','#8a3a24','pointer'),
 (r'^ring-lab\.html','Tightener of Ring Screws','dungarees, a spanner as long as an arm','backpack','#f0c8a8','#4a90c8','pointer'),
 (r'^lever-lab\.html','Lifter of Heavy Uncles','rolled-up sleeves, a wooden beam','star','#a8703e','#7ae08a','pointer'),
 (r'^turf-lab\.html','Opener of the Big Tap','yellow raincoat, a key for the water','scarf','#e8c8a0','#e8c020','pointer'),
 (r'^thin-air\.html','Seller of Mountain Tea','bright shawl, a copper kettle','scarf','#a8703e','#d8302a','pointer'),
 (r'^athlete-registry\.html','Filer of Every Card','grey cardigan, a pencil in the hair','goggles','#e8c8a0','#c8703a','pointer'),
 (r'^one-name\.html','Collector of Misspelt Envelopes','waistcoat full of stamps','scarf','#e0b088','#2a5ac8','pointer'),
 (r'^swiss-table\.html','Stirrer of the Four Bowls','dark suit, rolled-up sleeves','star','#e0b088','#e8b83a','pointer'),
 (r'^two-legs\.html','Kneader of Tired Calves','short sleeves, a bottle of oil','backpack','#f0c8a8','#e8803a','pointer'),
 (r'^long-trips\.html','Sleeper in Many Airports','crumpled coat, earplugs on a string','backpack','#8a5a3a','#2a8a7a','pointer'),
 (r'^east-and-west\.html','Hoister of the Heat Flag','wide straw hat, a water bottle','compass','#8a5a3a','#e8c020','pointer'),
 (r'^copa-america\.html','Sweeper of Paper Snow','sky-blue jacket, a broom under the arm','star','#e0b088','#7ab8e8','pointer'),
 (r'^straight-to-penalties\.html','Tosser of Breakfast Coins','brown jacket with one very worn pocket','compass','#c89068','#2a6a4a','pointer'),
 (r'^afcon\.html','Drummer with One Free Foot','yellow and green jacket, bells at the ankle','scarf','#5a3420','#e8b83a','pointer'),
 (r'^dust-and-calendars\.html','Counter of Vanishing Signs','long scarf, sand in every pocket','goggles','#5a3420','#c89a5a','pointer'),
 (r'^asian-cup\.html','Keeper of the Marked Card','white coat, a pack of cards up the sleeve','goggles','#a87048','#7a1c34','pointer'),
 (r'^level-on-points\.html','Reader of Page Four','polo shirt, a rule book with forty bookmarks','scarf','#c89068','#2a6a6e','pointer'),
 (r'^wnba\.html','Girl from the Top Row, Grown Up','orange polo, a ticket from 1997 in a frame','compass','#6a4028','#e87a2a','pointer'),
 (r'^smaller-ball\.html','Thrower Who Never Misses the Bin','jacket full of paper balls','star','#6a4028','#e8b83a','pointer'),
 (r'^euroleague\.html','Supporter without a Voice','blue jacket, three scarves','scarf','#e0b088','#24407a','pointer'),
 (r'^two-courts\.html','Layer of Two-Coloured Floors','jacket with blue and red paint','backpack','#e0b088','#c8302a','pointer'),
 (r'^chess\.html','Whisperer beside the Board','white coat, felt slippers','goggles','#e0b088','#3a2a1c','pointer'),
 (r'^number-behind-the-name\.html','Owner of the Number 1,612','white coat, a bun with a pencil in it','goggles','#f0c8a8','#4a8ae0','pointer'),
 (r'^continental-hall\.html','Traveller with Two Flights and a Boat','blue polo, a shell on a string','backpack','#6a4028','#2ab0c0','pointer'),
 (r'^two-calendars\.html','Holder of Two Diaries','polo shirt, one diary for each hand','compass','#c89068','#e8803a','pointer'),
 (r'periodic|allotropes|failed-experiments|anatomy|fact-or-fiction','Quantum Physicist','lab coat, goggles and prism','goggles','#eef2f7','#4a90d9','flask'),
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
used=set(n[3] for n in WINGS)|set(d[1] for d in CM.DEANS)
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
hdr='/* GENERATED by qa/build-museum-cast.py (T8cn): Beam, 5 District Deans, 21 Wing Directors and one Room Curator per room. Names are fictional characters; outfits follow each room\'s theme; sprites are drawn in code. */\n'
js=hdr+'window.LLL_CAST='+json.dumps({'beam':{'name':'Beam','role':'Chief Guide of the Grand Atrium','outfit':'a glowing robot body with a laser-eyed visor face, a teal antenna and a pink bulb','line':'Welcome to the Lazer Learning Lab. Tell me what you are curious about and I will point you to the right room, or take you to the Wing Director who knows it best.'},
 'districts':[{'n':d[0],'name':d[1],'tagline':d[2],'color':d[3],'accent':CM.ACCENT[d[0]],'trail':[CM.TRAILS[d[0]][0],[f for f in CM.TRAILS[d[0]][1] if f in CM.ROOM_WING]],'wings':d[4],'dean':{'name':CM.DEANS[d[0]-1][1],'role':CM.DEANS[d[0]-1][2],'outfit':CM.DEANS[d[0]-1][3],'hat':CM.DEANS[d[0]-1][4],'coat':CM.DEANS[d[0]-1][5],'trim':CM.DEANS[d[0]-1][6],'prop':CM.DEANS[d[0]-1][7],'line':CM.DEANS[d[0]-1][8]}} for d in CM.DISTRICTS],
 'wings':[{'n':w[0],'wing':w[1],'role':w[2],'name':w[3],'outfit':w[4],'hat':w[5],'coat':w[6],'trim':w[7],'prop':w[8],'line':w[9]} for w in WINGS],
 'rooms':[{'f':r[0],'t':r[1],'w':r[2],'name':r[3],'role':r[4],'outfit':r[5],'hat':r[6],'coat':r[7],'trim':r[8],'prop':r[9],'d':r[10]} for r in rooms]},ensure_ascii=False,separators=(',',':'))+';\n'
open('museum-cast-data.js','w',encoding='utf8').write(js)
import collections
print('rooms',len(rooms),'wings',collections.Counter(r[2] for r in rooms)); print(collections.Counter(r[4] for r in rooms).most_common(40))
