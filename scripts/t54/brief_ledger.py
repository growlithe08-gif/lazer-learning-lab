# Writes the ledger of every brief into handoff.md, between the two marks. Add a finished room to DONE, then run: python3 scripts/t54/brief_ledger.py
import re,sys,html
sys.path.insert(0,'scripts');import campus_map as C
DONE={'World Religions, Sacred Texts':'world-religions','Sacred-Space Orientation':'sacred-space','The Innovation Archive':'innovation','Patents, Priority Disputes':'patents-priority','The Largest Birds':'wild-largest-birds','Hollow Bones':'bird-flight-bones','The Largest Fish':'wild-largest-fish','Buoyancy, Swim':'fish-buoyancy','The Fastest Animals':'wild-fastest-animals','Drag, Reynolds':'drag-streamlines','The Heaviest Land':'wild-heaviest-land-mammals','Square–Cube':'square-cube-law','The Lost Worlds':'lost-worlds','Mass Extinctions':'mass-extinctions','Fossil Files':'fossils','Taphonomy':'how-fossils-form','Animal profile':'animal','Sensory Worlds':'animal-senses','Animals A–Z':'animals-az','Animal Camouflage':'animal-camouflage','Wildlife Institute':'wildlife-institute','Animal Locomotion':'animal-locomotion',"Elements in Earth's Crust":'phys-crust-elements','Goldschmidt Geochemical':'ore-deposits','Thermal Conductivity':'phys-thermal-conductivity','Superfluidity, Cryogenics':'superfluidity','Heat Capacities':'phys-heat-capacities','Phase Transitions, Latent Heat':'phase-transitions','Refractive Indices':'phys-refractive-indices','Metamaterials, Cloaking':'metamaterials','Units of Measurement':'phys-si-units','Dimensional Analysis & Unit Conversion':'dimensional-analysis','Fact or Fiction':'fact-or-fiction','Primary Sources':'sources-hoaxes','Comics, Manga':'comics','Panel Closure':'comic-panels','Children\'s Literature':'childrens-books','Picture-Book Page Turns':'picture-book-press','First Aid, CPR':'first-aid','Interdisciplinary Lab':'interdisciplinary-lab','Systems Feedback Loops':'feedback-emergence','Arcade & Fighting':'arcade-classics','CRT Raster':'crt-sprites','Transistor Counts':'tech-transistors','Photolithography, EUV':'chip-lithography','Best-Selling Game Consoles':'tech-game-consoles','Cartridges, Optical Discs':'console-media','Best-Selling Video Games':'tech-video-games','Game Engines, Physics':'game-engines','Best-Selling Mobile Phones':'tech-best-selling-phones','Cellular Generations':'phone-networks','Largest Technology Companies':'tech-largest-companies','Subsea Fibre':'undersea-cables','Timeline of Programming Languages':'tech-programming-languages','Compilers, Interpreters':'compilers','195 Country Research Logs':'countries','Sovereignty, Microstates':'sovereignty','Atlas Comparison Lab':'atlas-comparison-lab','Map Projections, Area':'map-projections','World Map':'map','Prime Meridians, Geodetic':'prime-meridians','Global Breadth':'global-breadth','Sampling Bias':'sampling-bias','Research Log (':'research-desk','Archival Citation':'citation-trails','World Discovery Challenge':'field-notes-challenge','Spaced Repetition':'testing-effect','Land Borders':'world-land-borders','Enclaves, Exclaves':'enclaves','Capitals by Population':'world-capitals','Planned Capitals':'planned-capitals','Highest and Lowest Points':'world-elevation-extremes','Hypsometry, Vertical':'measuring-heights','Time Zones by Country':'world-time-zones','Solar Time, Equation':'solar-time','Chest-Wall Recoil':'cpr-physics','The Particle Zoo':'phys-particles','Cloud Chambers, Bubble Chambers':'particle-detectors', # words from the brief's title -> page
'Meteor Showers':'cosmos-meteor-showers','Planetary Rings':'planetary-rings','Impact Craters':'cosmos-impact-craters','Lagrange Points':'lagrange-points','Telescopes in Space':'cosmos-space-telescopes','Gravitational Waves & Interferometers':'gravitational-waves','The Largest Stars':'cosmos-largest-stars','Pulsars, Magnetars':'neutron-stars','The Brightest Stars':'cosmos-brightest-stars','Stellar Spectra':'stellar-spectra','First into Orbit':'cosmos-first-orbital-launches','Orbital Mechanics & Hohmann':'orbital-mechanics','Periodic Table (':'periodic-table','Allotropes':'allotropes-lattices','Nobel Prize Hall':'nobel-science-history','Failed Experiments':'failed-experiments',
'Number Theory, Primes':'number-theory','Sieve of Eratosthenes':'sieve-remainders','Algebra, Equations':'algebra','Cayley Group':'groups-discriminants','Geometry, Symmetry':'geometry','Gaussian Curvature (K':'curvature-symmetry','Calculus, Limits':'calculus','Epsilon–Delta Limits':'limits-series','Linear Algebra, Matrices':'linear-algebra','Singular Value Decomposition':'singular-values','Probability, Statistics':'probability','Bayes':'bayes-intervals','Combinatorics, Graph':'combinatorics','Euler Characteristic':'euler-flows','Topology, Knots':'topology','Reidemeister Moves':'knot-moves','Logic, Set Theory':'logic','Cantor Diagonalization':'diagonal-paradox','Algorithms, Computability':'algorithms','Turing Machine State':'halting-growth','Biochemistry, Enzymes':'biochemistry','Michaelis':'enzyme-kinetics','Street Food, Hawker Craft':'street-food','Wok Seasoning':'wok-hei','Alignment Roles':'wrestling','Match Pacing Arcs':'wrestling','The Hardness Scale':'phys-hardness','Fracture, Cleavage':'fracture-cleavage','Lasers of Every Kind':'phys-lasers','Masers, Optical Cavities':'masers-clocks','Referee & Officials':'referee-room','Sightlines, Reaction':'sightlines','Medicines, Drugs & Treatment':'medicines','Pharmacokinetics, Receptor':'pharmacokinetics','Natural Disasters, Hazard':'natural-hazards','Return-Period':'return-periods','CAF Champions League':'caf-champions-league','UEFA European Championship':'euro','Festivals Around the World':'world-festivals','Lunisolar, Solar & Lunar':'calendars','Halloween: Traditions':'halloween','Cross-Quarter Days, Harvest':'turning-points','Lunar New Year & the Twelve':'lunar-new-year','Sexagenary Cycles, Heavenly':'cycle-of-sixty','Mid-Autumn Festival: Chang':'mid-autumn-festival','Harvest Moons, Ecliptic':'harvest-moon','Holi: the Festival of Colours':'holi','Natural Botanical Pigments':'plant-colours','Obon: the Festival':'obon','Traditional Timber Lanterns':'lanterns-and-water','Día de los Muertos: the Day':'dia-de-los-muertos','Cut-Paper Craft':'cut-paper','Hanukkah: the Festival':'hanukkah','Olive-Oil Lamps, Wicks':'oil-lamps','Smithsonian Virtual Museum':'smithsonian','Open-Access Museum Digitization':'digitization','Sports Analytics, Expected':'expected-goals','Scoring Systems, Tiebreakers':'tables-and-brackets','Cross-Sport Glossary':'glossary','Venues Atlas':'venues-atlas','Stadium Acoustics, Retractable':'stadium-sightlines','Olympic Games':'olympics','Photo-Finish Slit':'photo-finish','FIFA World Cup':'fifa-world-cup','Footballs, Panel':'footballs','Premier League':'premier-league','La Liga':'la-liga','Serie A':'serie-a','Bundesliga':'bundesliga','Ligue 1':'ligue-1','English Football League':'efl'}
EXTRA_DONE=[('Airport Terminal: all 17 hubs in halls of their own','airport-terminal'),('Eleven sports simulators with Watch and Play','sports-sim'),('Michelin, Makers, Moments and Time Machine upgrades','michelin, makers, moments, time-machine'),('Eight-rule profile-card audit with a script','qa/tools/names_audit.js'),('Planes, tanks and ships: Hangar','hangar'),('Study Room','study-room'),('Exam Hall','exam'),('Solar System (also Wing 15 Room 01) + Orbits, Gaps and the Frost Line','solar-system, solar-orbits'),('The Milky Way','milky-way'),('The Observatory','observatory'),('Scale of the Universe','cosmic-scale-universe'),('Questboard, World Museum, Library, Musicals theatre','questboard, gallery, library, musicals'),('Campus Walk and Map, 21 wing entrances, Zoo, Grand Atrium','')]
F=[('2026-12-25-every-room-briefs.md',0),('2026-12-25-wing06-rooms-13-27-briefs.md',0),('2026-12-25-wings06-19-table-landing-briefs.md',0)]
NEW={'Number Theory':'n','Algebra, Equations':'n','Geometry, Symmetry':'n','Calculus, Limits':'n','Probability, Statistics':'n','Combinatorics, Graph':'n','Topology, Knots':'n','Logic, Set Theory':'n','Algorithms, Computability':'n','Street Food, Hawker Craft':'n'}
rows=[];seen=set()
for f,_ in F:
    for l in open('qa/briefs/'+f).read().split('\n'):
        m=re.match(r'^\s*(1|2)\.\s+(.*)$',l)
        if not m: continue
        t=re.sub(r'\s*\((`[^)]*`|[\w.-]+\.html)[^)]*\)','',m[2].strip()).replace('`','').replace(' | Lazer Learning Lab','')
        if re.search(r'Controls &|Verification Gate|Assets,|Deep [Rr]esearch|^3D Arch|^Interactive (Study|Exam)|^Visuals',t): continue
        a=re.match(r'(?:Final Bonus Room — )?Wing (\d+) · Room (\d+)(?: —|:) (.*)',t)
        raw=m[2]
        if m[1]=='1' and a:
            key=(int(a[1]),int(a[2]));
            if key in seen: rows_skip=True;continue
            rows_skip=False;seen.add(key);rows.append([key,a[3],'',raw])
        elif m[1]=='1' and re.match(r'(At the Table|Wing 10 · Music|Wrestling Room) — ',t): rows_skip=False;rows.append([(90,len(rows)),t,'',raw])
        elif m[1]=='2' and t.startswith('Companion') and rows and not rows_skip and not rows[-1][2]: rows[-1][2]=t.split('— ',1)[1];rows[-1].append(raw)
        elif m[1]=='1': rows_skip=True
i=next(n for n,r in enumerate(rows) if r[0]==(13,6));rows.insert(i+1,[(13,7),'Biochemistry, Enzymes & Biomolecules','Michaelis–Menten Kinetics, Allosteric Cooperativity & Ramachandran Angles',''])
rows=[r if r[0]!=(19,10) else [r[0],r[1],'Signal vs. Noise, Metadata Schemas and Preservation (named in the introduction only)',''] for r in rows]
rows=[r for r in rows if not ('Street Food, Hawker Craft' in r[1])]+[[(91,1),'At the Table — Street Food, Hawker Craft & High-Heat Wok Cookery','Wok Seasoning, Leidenfrost Cushioning & Wok Hei Pyrolysis',''],[(91,2),'Wrestling Room — Alignment Roles & In-Ring Archetypes','Match Pacing Arcs & Safe Breakfall Force Distribution','']]
i=max(n for n,r in enumerate(rows) if r[0]==(6,27));rows[i+1:i+1]=[[(6,28),'CAF Champions League (brief of 27 December)','',''],[(6,29),'UEFA European Championship (brief of 27 December)','','']]
rows+=[[(91,3),'The Referee & Officials Room','Sightlines, Reaction Latency & Advantage-Window Timing',''],[(91,4),'Medicines, Drugs & Treatment Modalities','Pharmacokinetics, Receptor Binding & Therapeutic Window Curves',''],[(91,5),'Natural Disasters, Hazard Physics & Preparedness (site wing 10)','Return-Period Probability, Intensity Scales & Building Resilience','']]
NOT=['Radiative Hearth']   # briefs whose title only looks like a finished one
def page(t,raw=''):
    if any(x in t for x in NOT): return ''
    for k,v in DONE.items():
        if k in t or (k in raw and k.endswith('(')): return v
    return ''
names={0:''};cnt=[0,0];out=[];w=None
SITE={8:'8',9:'9',10:'20',11:'14',12:'2',13:'2',14:'3 and 11',15:'1',16:'10',17:'2 (user, 27 Dec)',18:'12 and 4',19:'8, 13, 17 and 21'}
for r in rows:
    k=r[0][0]
    if k!=w:
        w=k;out.append('\n**'+('Brief wing %02d'%k if k<90 else 'At the Table, vinyl, wrestling, officials and medicines')+(' → site wing '+SITE[k] if k in SITE else '')+'**')if not(k==91) else None
    a=page(r[1],r[3] if len(r)>3 else '');b=page(r[2]) if r[2] else ''
    if r[1]=='Periodic Table' and k==2: a='periodic-table'
    if k>=12 and k<90 and k!=17 and r[0]!=(13,7): a=b=''
    if k==15 and r[0][1]==1: a,b='solar-system','solar-orbits'
    cnt[0]+=bool(a)+bool(b);cnt[1]+=1+bool(r[2])
    num='%02d '%r[0][1] if k<90 else ''
    f=lambda t,p:('✅ '+t+' (`'+p+'.html`)' if p else '⬜ '+t)
    out.append('- '+num+f(r[1],a)+(' · '+f(r[2],b) if r[2] else ' · no companion in the brief'))
covered={v for v in DONE.values()}|{'solar-system','solar-orbits','milky-way','observatory','cosmic-scale-universe'}
print('rooms asked for',cnt[1],'done',cnt[0])
if '--print' in sys.argv: print('\n'.join(out))
# rooms on the site that no brief names
import glob
text=' '.join(open(f).read() for f in glob.glob('qa/briefs/*.md'));low=text.lower();built={x for v in DONE.values() for x in v.split()}|{'solar-orbits','sports-sim','in-memoriam','library','languages','mythology'};nob=[]
for wn,ss in C.ROOMS.items():
    miss=[]
    for q in ss.split():
        t=html.unescape(re.search(r'<title>(.*?)</title>',open(q+'.html').read())[1]).split(' — ')[0].split(' · ')[0].split(' | ')[0]
        if q in built or q+'.html' in text or q+'-data' in text or t.lower() in low: continue
        miss.append(t)
    if miss: nob.append((wn,next(w[1] for w in C.WINGS if w[0]==wn),miss))
nb='\n\n### Rooms on the site that no brief covers\n**%d rooms.** They exist, but none of the briefs received so far asks for a rebuild. Please check whether a brief is missing.\n'%sum(len(x[2]) for x in nob)+'\n'.join('- **%02d %s (%d):** %s'%(w,n,len(m),'; '.join(m)) for w,n,m in nob)
A,B='<!-- ledger start -->','<!-- ledger end -->';s=open('handoff.md').read()
x=A+'\n✅ built and checked, ⬜ still to build. **%d of %d rooms in the numbered briefs are built.** This list is made by `scripts/t54/brief_ledger.py`.\n\n**Built from earlier briefs that carry no room number**\n'%(cnt[0],cnt[1])+'\n'.join('- ✅ '+t+(' (`'+p+'`)' if p else '') for t,p in EXTRA_DONE)+'\n'+'\n'.join(out)+nb+'\n'+B
if A in s: s=s[:s.index(A)]+x+s[s.index(B)+len(B):];open('handoff.md','w').write(s)
