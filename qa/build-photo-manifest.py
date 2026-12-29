#!/usr/bin/env python3
"""Rebuild photo-checker-manifest.json (status from the files on disk) and MISSING-COUNTRY-PHOTOS-MANIFEST-2026-11-23.csv.
Keeps every existing requirement row, adds Gallery and Musical-poster slots, and checks acceptedPaths against disk.
Usage (site root): python3 qa/build-photo-manifest.py   (then python3 qa/build-image-index.py)"""
import json,os,re,csv,subprocess,datetime,collections,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from flatten import flat, unprefixed   # every .jpg lives in the site root: nested legacy paths are flattened here
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
m=json.load(open('photo-checker-manifest.json'))
rows=[r for r in m['rows'] if r['section'] not in('Gallery','Musical posters','Library covers','makers.html','moments.html') and not re.match(r'^(country-)?[a-z]{2}-cover\.jpg$',os.path.basename(r['path']))]   # country *-cover.jpg slots are not rendered on any page, so they are not tracked   # T33-P2: makers.html and moments.html carry no photo slots
# Research Logs follow significant historical figures only: event photo slots are not tracked, figure slots are
_fs=json.loads(subprocess.check_output(['node','qa/figure-slots.js']))
_drop=set(_fs['drop'])
rows=[r for r in rows if os.path.basename(r['path']) not in _drop and not re.match(r'^(country-)?[a-z]{2}-history\.jpg$',os.path.basename(r['path']))]
rows=[r for r in rows if not re.match(r'^country-[a-z]{2}-landscape\.jpg$',os.path.basename(r['path']))]   # T34: The Land of ... now draws the country's outline from Natural Earth (lll-country-shape.js); no landscape photo slot
_valid={a_[4] for a_ in _fs['add']}
rows=[r for r in rows if not (os.path.basename(r['path']).startswith('notes-') and re.search(r'\((left|right)\)',r['subject'],re.I) and os.path.basename(r['path']) not in _valid)]   # split (left)/(right) slots from older builds
rows=[r for r in rows if not (re.match(r'^country-[a-z]{2}-wildlife-',os.path.basename(r['path'])) and r['subject'].startswith('Wildlife:'))]   # one .jpg per species now (qa/build-animal-canon.py)
_have={os.path.basename(r['path']) for r in rows}
subprocess.check_call(['python3','qa/build-animal-canon.py'])
_ANIM=json.load(open('qa/animal-slots.json',encoding='utf8'))
for _sl,_e in _ANIM.items():
    _f='animal-%s.jpg'%_sl
    if _f in _have: continue
    rows.append({'path':_f,'section':'Animals','subject':_e['name']+(' ('+_e['sci']+')' if _e['sci'] else ''),'exhibit':'Wildlife: shared by %d countr%s'%(len(_e['countries']),'y' if len(_e['countries'])==1 else 'ies'),'folder':'(site root)','filename':_f,'wiring':'wired','status':'missing','acceptedPaths':[_f,_sl+'.jpg']}); _have.add(_f)
# Food & drinks: one .jpg per dish/drink site-wide (qa/t8cg_food_dedupe.py); the old per-country food/drinks slots are retired
rows=[r for r in rows if not re.match(r'^country-[a-z]{2}-(food|drinks)-',os.path.basename(r['path']))]
_have={os.path.basename(r['path']) for r in rows}
_FS=json.load(open('qa/food-slots.json',encoding='utf8'))
for _g,_pre,_lab in(('food','food-','Dish'),('drinks','drink-','Drink')):
    for _sl,_e in _FS[_g].items():
        _f=_pre+_sl+'.jpg'
        if _f in _have: continue
        _n=len(_e['countries'])
        rows.append({'path':_f,'section':'Food & Drinks','subject':_lab+': '+_e['name'],'exhibit':('Shared by %d countries (%s)'%(_n,', '.join(_e['countries'][:6])+('…' if _n>6 else ''))) if _n>1 else 'Country dossier: '+_e['countries'][0].upper(),'folder':'(site root)','filename':_f,'wiring':'wired','status':'missing','acceptedPaths':[_f]})
# MasterChef judges (Wing 09): one single-subject portrait each
for _r in json.load(open('qa/masterchef-judges.json',encoding='utf8')):
    _f='chef-%s.jpg'%_r[0]
    if _f not in {os.path.basename(x['path']) for x in rows}:
        rows.append({'path':_f,'section':'Michelin chefs','subject':_r[1]+' (MasterChef judge)','exhibit':'Wing 09 · MasterChef Judges & Culinary Icons','folder':'(site root)','filename':_f,'wiring':'wired','status':'missing','acceptedPaths':[_f],'context':'Single-subject portrait of '+_r[1]+' alone, head and shoulders, clear face. Landscape or portrait both accepted.'})
# Fossil Atlas (T8ch): one slot per specimen in data.js FOSSILS
import re as _re
import subprocess as _sp
_fd=_sp.run(['node','-e',"global.window=global;eval(require('fs').readFileSync('data.js','utf8')+';console.log(JSON.stringify(FOSSILS.map(f=>[f.photo,f.name])))')"],capture_output=True,text=True).stdout
_FP=json.loads(_fd)
for _f,_n in _FP:
    if _f not in {os.path.basename(x['path']) for x in rows}:
        rows.append({'path':_f,'section':'Fossils','subject':_n,'exhibit':'Fossil Files','folder':'(site root)','filename':_f,'wiring':'wired','status':'missing','acceptedPaths':[_f]})
def add(path,section,subject,exhibit,context=None):
    path=flat(path)
    folder=os.path.dirname(path) or '(site root)'
    rows.append({'path':path,'section':section,'subject':subject,'exhibit':exhibit,'folder':folder,'filename':os.path.basename(path),'wiring':'wired','status':'missing','acceptedPaths':[path]})
    if context: rows[-1]['context']=context
# T42: one slot per profile in The Solar System (the painted model shows until a photograph is added)
rows=[r for r in rows if r['section']!='The Solar System']
for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./solar-data.js');console.log(JSON.stringify(window.LLL_SOLAR.bodies.map(b=>[b.id,b.name])))"])):
    add('solar-%s.jpg'%_id,'The Solar System',_nm+' (one photograph, this world only)','The Solar System')
for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./galaxy-data.js');console.log(JSON.stringify(window.LLL_MILKYWAY.items.map(b=>[b.id,b.name])))"])):
    add('milky-%s.jpg'%_id,'The Milky Way',_nm+' (one photograph or telescope image, this subject only)','The Milky Way')
for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./observatory-data.js');require('./sky-constellations-data.js');const c=window.LLL_SKYCON;console.log(JSON.stringify(Object.keys(c).map(k=>[k.toLowerCase(),c[k].n+' (the constellation)']).concat(window.LLL_OBSERVE.obs.map(b=>[b.id,b.name]))))"])):
    add('sky-%s.jpg'%_id,'The Observatory',_nm+' (one photograph, this subject only)','The Observatory')
for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./scale-data.js');console.log(JSON.stringify(window.LLL_SCALE.items.map(b=>[b.id,b.name])))"])):
    add('scale-%s.jpg'%_id,'Scale of the Universe',_nm+' (one photograph or microscope image, this subject only)','Scale of the Universe')
for _f,_v,_p,_sec in [('meteor-data.js','[...window.LLL_METEORS.showers,...window.LLL_METEORS.parents]','meteor','Meteor Showers'),('rings-data.js','[...window.LLL_RINGS.systems,...window.LLL_RINGS.moons]','rings','Planetary Rings and Shepherd Moons'),('crater-data.js','window.LLL_CRATERS.craters','crater','Impact Craters on Earth'),('lagrange-data.js','window.LLL_LAGRANGE.items','lagrange','Lagrange Points and Halo Orbits'),('scopes-data.js','window.LLL_SCOPES.items','scope','Telescopes in Space'),('waves-data.js','window.LLL_WAVES.items','wave','Gravitational Waves and Interferometers'),('stars-data.js','window.LLL_STARS.stars','star','The Largest Stars'),('neutron-data.js','window.LLL_NEUTRON.items','neutron','Pulsars, Magnetars and Neutron Stars'),('bright-data.js','window.LLL_BRIGHT.stars','bright','The Brightest Stars'),('spectra-data.js','window.LLL_SPECTRA.items','spectral','Stellar Spectra and the Hertzsprung–Russell Diagram'),('orbit-first-data.js','window.LLL_FIRST.items','orbit','First into Orbit'),('numbers-data.js','window.LLL_NUMBERS.items','number','Number Theory, Primes and Modular Arithmetic'),('remainders-data.js','window.LLL_REMAINDERS.items','remainder','Sieves, Remainders and Clock Puzzles'),('algebra-data.js','window.LLL_ALGEBRA.items','algebra','Algebra, Equations and Abstract Structures'),('groups-data.js','window.LLL_GROUPS.items','groups','Group Tables, Discriminants and the Fifth Degree'),('geometry-data.js','window.LLL_GEOMETRY.items','geometry','Geometry, Symmetry and Non-Euclidean Spaces'),('curvature-data.js','window.LLL_CURVATURE.items','curvature','Curvature, Model Worlds and Repeating Patterns'),('calculus-data.js','window.LLL_CALCULUS.items','calculus','Calculus, Limits and Infinite Series'),('limits-data.js','window.LLL_LIMITS.items','limits','Limits, Power Series and the Gibbs Spike'),('linear-data.js','window.LLL_LINEAR.items','linear','Linear Algebra, Matrices and Vector Spaces'),('singular-data.js','window.LLL_SINGULAR.items','singular','Singular Values, Condition Numbers and Least Squares'),('probability-data.js','window.LLL_PROBABILITY.items','probability','Probability, Statistics and Inference'),('bayes-data.js','window.LLL_BAYES.items','bayes','Base Rates, Averages and Confidence Intervals'),('combinatorics-data.js','window.LLL_COMBINATORICS.items','combinatorics','Combinatorics, Graph Theory and Networks'),('eulerflows-data.js','window.LLL_EULERFLOWS.items','eulerflows','Euler’s Number, Twin Maps and Bottlenecks'),('topology-data.js','window.LLL_TOPOLOGY.items','topology','Topology, Knots and Manifolds'),('knotmoves-data.js','window.LLL_KNOTMOVES.items','knotmoves','Three Moves, Three Colours and Loops'),('logic-data.js','window.LLL_LOGIC.items','logic','Logic, Set Theory and Foundations'),('diagonal-data.js','window.LLL_DIAGONAL.items','diagonal','The Diagonal, the Paradox and the Secret Numbers'),('algorithms-data.js','window.LLL_ALGORITHMS.items','algorithms','Algorithms, Computability and Complexity'),('halting-data.js','window.LLL_HALTING.items','halting','Halting, Growth and Hard Puzzles'),('biochem-data.js','window.LLL_BIOCHEM.items','biochem','Biochemistry, Enzymes and Biomolecules'),('kinetics-data.js','window.LLL_KINETICS.items','kinetics','Enzyme Speed, Teamwork and Bending Chains'),('streetfood-data.js','window.LLL_STREETFOOD.items','streetfood','Street Food, Hawker Craft and High-Heat Wok Cookery'),('wokhei-data.js','window.LLL_WOKHEI.items','wokhei','Seasoned Steel, Dancing Drops and the Breath of the Wok'),('wrestling-arts-data.js','window.LLL_RINGARTS.items','ringarts','Wrestling Room: roles, five acts and the safe fall'),('hardness-data.js','window.LLL_HARDNESS.items','hardness','The Hardness Scale'),('fracture-data.js','window.LLL_FRACTURE.items','fracture','Fracture, Cleavage and Tenacity'),('lasers-data.js','window.LLL_LASERS.items','lasers','Lasers of Every Kind'),('masers-data.js','window.LLL_MASERS.items','masers','Masers, Optical Cavities and Atomic Clocks'),('officials-data.js','window.LLL_OFFICIALS.items','officials','The Referee and Officials Room'),('sightlines-data.js','window.LLL_SIGHT.items','sight','Sightlines, Reaction Time and Advantage'),('medicines-data.js','window.LLL_MEDICINES.items','medicines','Medicines, Drugs and Treatment Modalities'),('pharmaco-data.js','window.LLL_PHARMACO.items','pharmaco','Pharmacokinetics, Receptor Binding and Therapeutic Windows'),('hazards-data.js','window.LLL_HAZARDS.items','hazards','Natural Disasters, Hazard Physics and Preparedness'),('resilience-data.js','window.LLL_RESILIENCE.items','resilience','Return-Period Probability, Intensity Scales and Building-Resilience Mechanics'),('caf-room-data.js','window.LLL_CAFCUP.items','cafcup','CAF Champions League'),('euro-room-data.js','window.LLL_EUROCUP.items','eurocup','UEFA European Championship'),('particle-room-data.js','window.LLL_PARTICLES.items','particles','The Particle Zoo'),('detector-room-data.js','window.LLL_DETECTORS.items','detectors','Cloud Chambers, Bubble Chambers and Particle Detectors'),('si-room-data.js','window.LLL_SI.items','si','Units of Measurement'),('dimensions-room-data.js','window.LLL_DIMENSIONS.items','dimensions','Dimensional Analysis and Unit Conversion Failures'),('refraction-room-data.js','window.LLL_REFRACTION.items','refraction','Refractive Indices'),('metamaterials-room-data.js','window.LLL_METAMATERIALS.items','metamaterials','Metamaterials, Cloaking and Negative Refraction'),('heat-room-data.js','window.LLL_HEATROOM.items','heatroom','Heat Capacities'),('phase-room-data.js','window.LLL_PHASES.items','phases','Phase Transitions, Latent Heat and Supercooling'),('conduct-room-data.js','window.LLL_CONDUCT.items','conduct','Thermal Conductivity'),('cold-room-data.js','window.LLL_COLD.items','cold','Superfluidity, Cryogenics and Absolute Zero'),('crust-room-data.js','window.LLL_CRUST.items','crust',"Elements in Earth's Crust"),('ores-room-data.js','window.LLL_ORES.items','ores',"Goldschmidt's Classification and Ore Deposits"),('wild-room-data.js','window.LLL_WILD.items','wild','Wildlife Institute: Conservation Pavilion'),('motion-room-data.js','window.LLL_MOTION.items','motion','How Animals Move'),('az-room-data.js','window.LLL_AZROOM.items','azroom','Animals A–Z'),('camo-room-data.js','window.LLL_CAMO.items','camo','Camouflage, Mimicry and Warning Signals'),('specimen-room-data.js','window.LLL_SPECROOM.items','specimen','Animal Profile'),('senses-room-data.js','window.LLL_SENSES.items','senses','Sensory Worlds'),('fossil-room-data.js','window.LLL_FOSSILROOM.items','fossilroom','Fossil Files'),('tapho-room-data.js','window.LLL_TAPHO.items','tapho','How Fossils Form'),('lost-room-data.js','window.LLL_LOSTROOM.items','lostroom','The Lost Worlds'),('extinct-room-data.js','window.LLL_EXTINCT.items','extinct','Mass Extinctions'),('fast-room-data.js','window.LLL_FASTROOM.items','fastroom','The Fastest Animals'),('drag-room-data.js','window.LLL_DRAGROOM.items','dragroom','Drag and Streamlines'),('heavy-room-data.js','window.LLL_HEAVYROOM.items','heavyroom','The Heaviest Land Mammals'),('scaling-room-data.js','window.LLL_SCALEROOM.items','scaleroom','The Square–Cube Law'),('bigbird-room-data.js','window.LLL_BIGBIRD.items','bigbird','The Largest Birds'),('flight-room-data.js','window.LLL_FLIGHTROOM.items','flightroom','Bones, Air Sacs and Flight'),('bigfish-room-data.js','window.LLL_BIGFISH.items','bigfish','The Largest Fish'),('float-room-data.js','window.LLL_FLOATROOM.items','floatroom','Why Fish Don’t Sink'),('bath-room-data.js','window.LLL_BATHROOM.items','bathroom','Massage, Sauna and Floating'),('thermo-room-data.js','window.LLL_THERMOROOM.items','thermoroom','Heat, Cold and Floating in the Body'),('faith-room-data.js','window.LLL_FAITHROOM.items','faithroom','World Religions'),('sacred-room-data.js','window.LLL_SACREDROOM.items','sacredroom','Sacred Space: Direction, Echo and Copies'),('invent-room-data.js','window.LLL_INVENTROOM.items','inventroom','The Innovation Archive'),('priority-room-data.js','window.LLL_PRIORITYROOM.items','priorityroom','Patents, Priority Disputes and Co-Invention'),('verdict-room-data.js','window.LLL_VERDICTROOM.items','verdictroom','Fact or Fiction'),('hoax-room-data.js','window.LLL_HOAXROOM.items','hoaxroom','Primary Sources and Hoaxes'),('comic-room-data.js','window.LLL_COMICROOM.items','comicroom','Comics, Manga & Graphic Novels'),('gutter-room-data.js','window.LLL_GUTTERROOM.items','gutterroom','Panels, Reading Direction and Dots'),('book-room-data.js','window.LLL_BOOKROOM.items','bookroom','Children’s Literature & Illustrated Books'),('press-room-data.js','window.LLL_PRESSROOM.items','pressroom','Page Turns, Gutters and Colour Plates'),('aid-room-data.js','window.LLL_AIDROOM.items','aidroom','First Aid, CPR & AED Fundamentals'),('pulse-room-data.js','window.LLL_PULSEROOM.items','pulseroom','Recoil, Airway and Shock'),('bridge-room-data.js','window.LLL_BRIDGEROOM.items','bridgeroom','Interdisciplinary Lab'),('loop-room-data.js','window.LLL_LOOPROOM.items','looproom','Feedback and Emergence'),('arcade-room-data.js','window.LLL_ARCADEROOM.items','arcaderoom','Arcade & Fighting Game Classics'),('tube-room-data.js','window.LLL_TUBEROOM.items','tuberoom','CRT Screens, Scanlines and Sprites'),('chip-room-data.js','window.LLL_CHIPROOM.items','chiproom','Transistor Counts'),('litho-room-data.js','window.LLL_LITHOROOM.items','lithoroom','Printing Chips with Light'),('console-room-data.js','window.LLL_CONSOLEROOM.items','consoleroom','Best-Selling Game Consoles'),('media-room-data.js','window.LLL_MEDIAROOM.items','mediaroom','Cartridges, Discs and Flash'),('game-room-data.js','window.LLL_GAMEROOM.items','gameroom','Best-Selling Video Games'),('engine-room-data.js','window.LLL_ENGINEROOM.items','engineroom','Game Engines and Frame Pacing'),('phone-room-data.js','window.LLL_PHONEROOM.items','phoneroom','Best-Selling Mobile Phones'),('cell-room-data.js','window.LLL_CELLROOM.items','cellroom','Cells, Masts and Handover'),('firm-room-data.js','window.LLL_FIRMROOM.items','firmroom','The Largest Technology Companies'),('cable-room-data.js','window.LLL_CABLEROOM.items','cableroom','Undersea Cables and Data Centres'),('lang-room-data.js','window.LLL_LANGROOM.items','langroom','A Timeline of Programming Languages'),('compiler-room-data.js','window.LLL_COMPILERROOM.items','compilerroom','Compilers, Interpreters and Virtual Machines'),('country-room-data.js','window.LLL_COUNTRYROOM.items','countryroom','195 Country Research Logs'),('state-room-data.js','window.LLL_STATEROOM.items','stateroom','Sovereignty, Microstates and Recognition'),('compare-room-data.js','window.LLL_COMPAREROOM.items','compareroom','The Atlas Comparison Lab'),('projection-room-data.js','window.LLL_PROJROOM.items','projroom','Map Projections'),('map-room-data.js','window.LLL_MAPROOM.items','maproom','World Map'),('meridian-room-data.js','window.LLL_MERIDROOM.items','meridroom','Prime Meridians and the Grid of the Earth'),('breadth-room-data.js','window.LLL_BREADTHROOM.items','breadthroom','Global Breadth'),('bias-room-data.js','window.LLL_BIASROOM.items','biasroom','Sampling Bias'),('desk-room-data.js','window.LLL_DESKROOM.items','deskroom','The Research Desk'),('trail-room-data.js','window.LLL_TRAILROOM.items','trailroom','Citation Trails'),('discovery-room-data.js','window.LLL_DISCOVERYROOM.items','discoveryroom','The World Discovery Challenge'),('testing-room-data.js','window.LLL_TESTINGROOM.items','testingroom','The Testing Effect'),('land-borders-data.js','window.LLL_BORDERROOM.items','borderroom','Land Borders'),('enclave-room-data.js','window.LLL_ENCLAVEROOM.items','enclaveroom','Enclaves and Tripoints'),('capital-room-data.js','window.LLL_CAPITALROOM.items','capitalroom','Capitals by Population'),('planned-room-data.js','window.LLL_PLANNEDROOM.items','plannedroom','Planned Capitals'),('height-room-data.js','window.LLL_HEIGHTROOM.items','heightroom','Highest and Lowest Points'),('datum-room-data.js','window.LLL_DATUMROOM.items','datumroom','How Heights Get Measured'),('zone-room-data.js','window.LLL_ZONEROOM.items','zoneroom','Time Zones by Country'),('solar-room-data.js','window.LLL_SOLARROOM.items','solarroom','Solar Time and the Date Line'),('feast-room-data.js','window.LLL_FEASTROOM.items','feastroom','Festivals Around the World'),('calendar-room-data.js','window.LLL_CALENDARROOM.items','calendarroom','Calendars and Drifting Dates'),('hallow-room-data.js','window.LLL_HALLOWROOM.items','hallowroom','Halloween'),('cross-room-data.js','window.LLL_CROSSROOM.items','crossroom','The Turning Points of the Year'),('zodiac-room-data.js','window.LLL_ZODIACROOM.items','zodiacroom','Lunar New Year and the Twelve Animals'),('sixty-room-data.js','window.LLL_SIXTYROOM.items','sixtyroom','The Cycle of Sixty'),('moonfeast-room-data.js','window.LLL_MOONFEASTROOM.items','moonfeastroom','Mid-Autumn Festival'),('moonrise-room-data.js','window.LLL_MOONRISEROOM.items','moonriseroom','Harvest Moon and Moonrise'),('holi-room-data.js','window.LLL_HOLIROOM.items','holiroom','Holi: the Festival of Colours'),('dye-room-data.js','window.LLL_DYEROOM.items','dyeroom','Plant Colours'),('obon-room-data.js','window.LLL_OBONROOM.items','obonroom','Obon: the Festival of the Ancestors'),('lantern-room-data.js','window.LLL_LANTERNROOM.items','lanternroom','Lanterns and Water'),('muertos-room-data.js','window.LLL_MUERTOSROOM.items','muertosroom','Día de los Muertos: the Day of the Dead'),('papel-room-data.js','window.LLL_PAPELROOM.items','papelroom','Cut Paper'),('nulls-data.js','window.LLL_NULLS.items','nullresult','Failed Experiments and Null Results'),('allotropes-data.js','window.LLL_ALLO.items','lattice','Allotropes and Crystal Lattices'),('orbits-data.js','window.LLL_ORBITS.items','transfer','Orbital Mechanics and Hohmann Transfers')]:
    for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./%s');console.log(JSON.stringify(%s.map(b=>[b.id,b.name])))"%(_f,_v)])):
        add('%s-%s.jpg'%(_p,_id),_sec,_nm+' (one photograph, this subject only)',_sec)
# T53: one portrait slot per laureate in the Nobel Prize Hall (the photo names the old timeline already used)
rows=[r for r in rows if r['section']!='Nobel Prize Hall']
for _id,_nm in json.loads(subprocess.check_output(['node','-e',"global.window={};require('./nobel-records-data.js');console.log(JSON.stringify(window.LLL_NOBEL.people.map(p=>[p[10],p[1]])))"])):
    add('laureate-%s.jpg'%_id,'Nobel Prize Hall',_nm+' (one portrait or emblem, this laureate only)','Nobel Prize Hall')
# T8cz: one tail-fin-logo slot per airline (aircraft-airlines.html)
_al=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');const c={window:{}};vm.createContext(c);for(const f of ['aviation-data.js','airlines-directory-data.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const D=c.window.LLL_AVIATION,X=c.window.LLL_AIR_X;console.log(JSON.stringify(D.airlines.map(a=>[a.id,a.name]).concat(X.fresh.map(a=>[a.id,a.name]))))"]))
for _id,_nm in _al:
    add('airline-tail-%s.jpg'%_id,'Airline tail logos',_nm+': aircraft tail fin logo (one photo, tail fin only)','Aircraft & Airlines')

js="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);for(const f of ['archives-data.js','archives-expansion.js','gallery-expanded-collection.js','gallery-collection-data.js','gallery-world-paintings.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);console.log(JSON.stringify(c.LLL_GALLERY_COLLECTION.images.map(i=>[i.path,i.wikiTitle])))"
for p,t in json.loads(subprocess.check_output(['node','-e',js])): add(p,'Gallery',t,'Gallery')
_byfile={os.path.basename(r['path']):r for r in rows}
for _c,_n,_p,_cap,_f,_leg in _fs['add']:
    if _f not in _have: add(_f,'Country people & history',_cap,_n); _have.add(_f); _byfile[_f]=rows[-1]
    else: _byfile[_f]['subject']=_cap     # one standalone photograph per slot: refresh the caption from the dossier
    if _leg: _byfile[_f].setdefault('legacyPaths',[]).append(_leg)
jsL="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);for(const f of ['archives-data.js','archives-expansion.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);console.log(JSON.stringify((c.LLL_ARCHIVES.library||[]).slice(0,16).map(b=>[b[0],b[1]])))"
for t,a in json.loads(subprocess.check_output(['node','-e',jsL])):
    add('images/library/%s.jpg'%re.sub(r'^-|-$','',re.sub(r'[^a-z0-9]+','-',t.lower())),'Library covers',t+' by '+a+': cover','Reading Hall')
js2="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);for(const f of ['musicals-data.js','musicals-more.js','musicals-extra.js']){try{vm.runInContext(fs.readFileSync(f,'utf8'),c)}catch(e){}};console.log(JSON.stringify((c.LLL_MUSICALS||[]).map(m=>[m.id,m.title])))"
_SC=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs');const c={window:{}};new Function('window',fs.readFileSync('musicals-scenes.js','utf8').replace('window.LLL_MUSICALS||[]','[]'))(c.window);console.log(JSON.stringify(c.window.LLL_MUSICAL_SCENES))"]))
for mid,title in json.loads(subprocess.check_output(['node','-e',js2])):
    add('musical-%s-poster.jpg'%mid,'Musical posters',title+': poster','Musicals')
    for n in (1,2,3): add('musical-%s-scene-%d.jpg'%(mid,n),'Musical posters',title+': Scene %d'%n,'Musicals',(_SC.get(mid) or [None]*3)[n-1])
# T8cf: every player in all 20 Premier League squads (pl-squads file), not only the starting-XI portraits
import unicodedata as _ud
_plsrc=open('pl-squads-2026-11-21.js',encoding='utf8').read()
_PLD=json.loads(re.search(r'var D=(\{.*?\});\s*\n',_plsrc,re.S).group(1))
_haveP={r['path'] for r in rows}
for _cid,_v in _PLD.items():
    for _no,_pn in _v['squad']:
        _s=re.sub(r'[^a-z0-9]+','-',re.sub(r'[\u0300-\u036f]','',_ud.normalize('NFD',_pn.lower()))).strip('-')
        _f='%s-%s.jpg'%(_cid,_s)
        if _f not in _haveP: add(_f,'Athlete portraits — PL',_pn+' ('+_cid.replace('-',' ').title()+'): head-and-shoulders portrait, plain background if possible; shown uncropped (contain).','Premier League squads'); _haveP.add(_f)
rows=[r for r in rows if not os.path.basename(r['path']).startswith(('myth-','memorial-'))]
_jm="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('in-memoriam-data.js','utf8'),c);console.log(JSON.stringify(c.LLL_MEMORIAM_2026.map(x=>[x.photo,x.name,x.role])))"
for _ph,_nm,_ro in json.loads(subprocess.check_output(['node','-e',_jm])):   # In Memoriam: one portrait per person
    if not _ph: continue   # T8dc: entries without a photo slot are not added to the manifest
    add(_ph,'In Memoriam','Portrait of '+_nm+' ('+_ro+'): one standalone photograph','In Memoriam')
    rows[-1]['acceptedPaths'].append(os.path.basename(_ph))
rows=[r for r in rows if not os.path.basename(r['path']).startswith('myth-')]
for _w in json.load(open('qa/wonders-data.json',encoding='utf8')):   # T8cn Wonders room: one standalone photograph per wonder
    add('wonder-'+_w[0]+'.jpg','Wonders',_w[1]+': '+_w[12],'Wonders of the World')
for _f,_n,_brief,_t in json.load(open('qa/myth-slots.json',encoding='utf8')):   # Mythology archive: one standalone photograph per figure
    add(_f,'Mythology',_n+': '+_brief,'Mythology & Legends Archive')
_jt="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('tennis-data.js','utf8'),c);console.log(JSON.stringify(c.LLL_TENNIS.players))"
rows=[r for r in rows if not os.path.basename(r['path']).startswith('tennis-')]
for _p in json.loads(subprocess.check_output(['node','-e',_jt])):   # Tennis: one portrait per player row (T8ce)
    _nm,_tour,_cty=_p[0],_p[1],_p[2]; _slug=re.sub(r'^-|-$','',re.sub(r'[^a-z0-9]+','-',__import__('unicodedata').normalize('NFKD',_nm).encode('ascii','ignore').decode().lower()))
    _gs=sum(x for x in _p[3:7] if isinstance(x,int))
    add('tennis-%s.jpg'%_slug,'Athlete portraits — Tennis',_nm+' ('+_cty+', '+('ATP' if str(_tour).lower().startswith(('m','a')) else 'WTA')+'): head-and-shoulders portrait, ideally with a transparent or plain background; shown uncropped (contain). %d Grand Slam singles titles on the profile card.'%_gs,'Wing 06 · Tennis athlete profile card')
_once={}   # one row per path: this script starts from its own last output, so slots added again above (wonders, airline tails) piled up on every rebuild
for r in rows: _once[r['path']]=r   # the newest row wins
rows=list(_once.values())
for r in rows:   # flatten rows carried over from an older manifest
    r['path']=flat(r['path']); alt=unprefixed(r['path']); r['acceptedPaths']=[r['path']]+sorted(({flat(q) for q in (r.get('acceptedPaths') or [r['path']])+r.pop('legacyPaths',[])}|({alt} if alt else set()))-{r['path']})
    r['folder']='(site root)'; r['filename']=r['path']
def state(r):
    for p in r['acceptedPaths']:
        if os.path.isfile(p) and os.path.getsize(p)>2:
            with open(p,'rb') as f: h=f.read(3)
            return 'found' if h[:2]==b'\xff\xd8' else 'invalid'
    return 'missing'
by=collections.OrderedDict(); cnt=collections.Counter()
for r in rows:
    r['status']=state(r); cnt[r['status']]+=1
    b=by.setdefault(r['section'],{'total':0,'found':0,'missing':0,'invalid':0,'planned':0}); b['total']+=1; b[r['status']]+=1
m.update({'sourceRelease':'qa/build-photo-manifest.py','generatedAt':datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'),'method':'Local scan of exact file paths (qa/build-photo-manifest.py); a path counts as Found only if a JPEG with a valid start marker is on disk.',
 'counts':{'required':len(rows),'found':cnt['found'],'missing':cnt['missing'],'invalid':cnt['invalid'],'planned':0},'bySection':dict(sorted(by.items())),'rows':rows})
json.dump(m,open('photo-checker-manifest.json','w'),ensure_ascii=False,indent=1)
# the same manifest as a script, so photo-checker.html also works when double-clicked (file://), where fetch() of a local JSON file is blocked
open('photo-checker-manifest.js','w',encoding='utf-8').write('/* GENERATED by qa/build-photo-manifest.py: same data as photo-checker-manifest.json, loadable over file:// */\nwindow.LLL_PHOTO_MANIFEST='+json.dumps(m,ensure_ascii=False,separators=(',',':'))+';\n')
# country slot CSV (every country-<code>-*.jpg or notes-<code>-*.jpg slot in the site root)
codes=set(); out=[]
for r in rows:
    mm=re.match(r'country-([a-z]{2})-(.+)\.jpg$',r['path']) or re.match(r'(?:)notes-([a-z]{2})-(.+)\.jpg$',r['path'])
    if not mm: continue
    code=mm.group(1); codes.add(code)
    if r['status']!='found': out.append((r['path'],mm.group(2).split('-')[0] if r['path'].startswith('country-') else 'portrait (notes-*.jpg)',code,'research-log.html?c='+code))
w=csv.writer(open('MISSING-COUNTRY-PHOTOS-MANIFEST-2026-11-23.csv','w',encoding='utf8',newline='')); w.writerow(['slot_path','kind','country_code','seen_on_page']); w.writerows(sorted(out))
print('rows',len(rows),dict(cnt),'countries with slots',len(codes),'csv rows',len(out))
# every tracked photo slot path (manifest + accepted alternates): the "Awaiting verified photo" crosshair is shown ONLY for these
slots=sorted({q for r in rows for q in [r['path']]+list(r.get('acceptedPaths',[]))})
open('lll-slot-paths.js','w').write('/* GENERATED by qa/build-photo-manifest.py: every .jpg slot tracked in photo-checker-manifest.json. The Awaiting verified photo placeholder is shown only for these paths. */\nwindow.LLL_SLOT_PATHS=new Set('+json.dumps(slots,ensure_ascii=False)+');\n')
print('slot paths',len(slots))
