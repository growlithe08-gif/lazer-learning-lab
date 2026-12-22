#!/usr/bin/env python3
"""Build curator-cvs-data.js: a fictional staff resume for Beam, the 9 Wing Directors and every Room Curator.
Every person is an invented character; countries, cities and credentials are plausible but no real person, employer or event is described.
Deterministic: same input, same output."""
import json, hashlib, os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
s = open(os.path.join(ROOT, 'museum-cast-data.js'), encoding='utf8').read()
C = json.loads(s[s.index('window.LLL_CAST=') + 16:s.rindex('}') + 1])
# country code -> (name, [cities])
CT = {'CL':('Chile',['Antofagasta','Valparaíso','Santiago']),'MA':('Morocco',['Fez','Marrakesh','Rabat']),'IT':('Italy',['Bologna','Turin','Naples']),'BR':('Brazil',['Belo Horizonte','Recife','Porto Alegre']),'CH':('Switzerland',['Bern','Basel','Lausanne']),'AU':('Australia',['Perth','Adelaide','Brisbane']),'JP':('Japan',['Kyoto','Sendai','Osaka']),'CU':('Cuba',['Santiago de Cuba','Camagüey','Havana']),'FR':('France',['Lyon','Lille','Marseille']),
'KE':('Kenya',['Nairobi','Nakuru','Mombasa']),'NA':('Namibia',['Windhoek','Swakopmund']),'IN':('India',['Pune','Chennai','Kolkata']),'ZA':('South Africa',['Cape Town','Durban']),'NP':('Nepal',['Pokhara','Kathmandu']),'PE':('Peru',['Cusco','Arequipa','Lima']),'NO':('Norway',['Bergen','Tromsø']),'ID':('Indonesia',['Yogyakarta','Surabaya']),'NG':('Nigeria',['Lagos','Ibadan','Enugu']),'KR':('South Korea',['Busan','Daegu']),'GB':('the United Kingdom',['Leeds','Cardiff','Glasgow']),'MX':('Mexico',['Guadalajara','Oaxaca','Monterrey']),'EG':('Egypt',['Alexandria','Luxor','Cairo']),
'CA':('Canada',['Winnipeg','Halifax','Calgary']),'DE':('Germany',['Hamburg','Leipzig','Stuttgart']),'ET':('Ethiopia',['Addis Ababa','Bahir Dar']),'AE':('the United Arab Emirates',['Sharjah','Abu Dhabi']),'PL':('Poland',['Kraków','Gdańsk']),'DK':('Denmark',['Aarhus','Odense']),'FI':('Finland',['Tampere','Oulu']),'GH':('Ghana',['Accra','Kumasi']),'TW':('Taiwan',['Tainan','Taichung']),'SE':('Sweden',['Uppsala','Gothenburg']),'PK':('Pakistan',['Lahore','Karachi']),'CR':('Costa Rica',['San José','Monteverde']),'MG':('Madagascar',['Antananarivo','Toliara']),'BW':('Botswana',['Maun','Gaborone']),'MY':('Malaysia',['Kuching','Penang','Kuala Lumpur']),'AT':('Austria',['Vienna','Graz']),'CO':('Colombia',['Medellín','Cartagena']),'IE':('Ireland',['Cork','Galway']),'LB':('Lebanon',['Beirut','Tripoli']),'IS':('Iceland',['Reykjavík','Akureyri']),'MN':('Mongolia',['Ulaanbaatar','Darkhan']),'GR':('Greece',['Thessaloniki','Patras']),'ES':('Spain',['Seville','Bilbao','Valencia']),'AR':('Argentina',['Córdoba','Rosario','Mendoza']),'US':('the United States',['Chicago','Austin','Pittsburgh']),'DO':('the Dominican Republic',['Santo Domingo','Santiago']),'LK':('Sri Lanka',['Kandy','Colombo']),'JM':('Jamaica',['Kingston','Montego Bay']),'AM':('Armenia',['Yerevan','Gyumri']),'UZ':('Uzbekistan',['Samarkand','Tashkent']),'PH':('the Philippines',['Cebu','Davao']),'TH':('Thailand',['Chiang Mai','Bangkok']),'TR':('Turkey',['Izmir','Gaziantep']),'SG':('Singapore',['Singapore']),'HK':('Hong Kong',['Hong Kong']),'JO':('Jordan',['Amman','Petra']),'IR':('Iran',['Isfahan','Shiraz']),'NZ':('New Zealand',['Dunedin','Wellington']),'SN':('Senegal',['Dakar','Saint-Louis']),'VN':('Vietnam',['Hue','Hanoi']),'TZ':('Tanzania',['Arusha','Dar es Salaam']),'UG':('Uganda',['Kampala','Entebbe']),'CZ':('the Czech Republic',['Brno','Prague']),'PT':('Portugal',['Porto','Coimbra']),'NL':('the Netherlands',['Utrecht','Rotterdam']),'BE':('Belgium',['Ghent','Antwerp']),'HU':('Hungary',['Debrecen','Budapest'])}
def flag(cc): return ''.join(chr(0x1F1E6 + ord(c) - 65) for c in cc)
def h(*a): return int(hashlib.sha256('|'.join(map(str, a)).encode()).hexdigest(), 16)
def pick(lst, *k): return lst[h(*k) % len(lst)]
F = {}  # family -> dict
def fam(names, pool, early, mid, late, cred, ach, keep):
    for n in names: F[n] = dict(pool=pool, early=early, mid=mid, late=late, cred=cred, ach=ach, keep=keep)
fam(['Atrium Docent'], ['KE','IN','BR','NG','JP','MX','PL','TR','AU','GH','CO','PH','NO','ZA','LK','CZ','PT','VN','TZ','SE'],
 ['Trained as a school-trip guide in {city}, learning to hold a restless class for ninety minutes.','Started as a front-desk volunteer at a small {city} heritage centre.','Spent two summers leading walking tours through {city}.'],
 ['Ran the visitor-experience programme at a regional museum in {city}.','Wrote and delivered family-learning trails for a {city} science centre.','Coordinated school partnerships for a {city} cultural trust.'],
 ['Designed accessible, multi-language gallery guides used by several thousand visitors a year.','Trained a team of volunteer docents across three cities.','Rebuilt the museum signage so a first-time visitor could never get lost.'],
 ['Diploma in museum education','BA in history with a teaching certificate','Certificate in public engagement','First-aid and crowd-safety accreditation'],
 ['Cut average visitor wait time at the entrance by redesigning the welcome route','Wrote a visitor guide that was translated into four languages','Won a regional award for family learning trails','Trained more than forty volunteer guides'],
 ['a battered laminated floor plan covered in handwritten shortcuts','a brass whistle used to gather school groups','a pocket notebook of visitor questions','a lanyard with a badge from every venue worked'])
fam(['Astronomer Docent','Griffith Astronomer'], ['CL','NA','AU','IN','ZA','NP','CA','ES','MX','IR'],
 ['Spent their teens building a telescope from salvaged lenses and a drainpipe near {city}.','Began as a night-shift telescope operator near {city}.'],
 ['Took a doctorate in observational astronomy and spent years on remote mountain observatories.','Ran the public-observing programme at a university observatory in {city}.'],
 ['Became the person the whole town called when something odd appeared in the sky.','Led planetarium shows that sent school groups home looking up.'],
 ['PhD in astronomy','MSc in astrophysics','Certified planetarium presenter','Dark-sky advocate accreditation'],
 ['Discovered a variable star later confirmed by two other teams','Co-authored a catalogue of binary stars for amateur observers','Brought dark-sky protection to a regional park','Taught telescope-making to over two hundred students'],
 ['a hand-ground mirror blank from the first telescope','a red-light torch worn smooth by thousands of nights','a star atlas with every observing night pencilled in','a brass planisphere gifted by a mentor'])
fam(['Cartographer'], ['CH','NP','KE','PE','NO','ID','AT','NZ','IS','CA','AR','JO','CO','PH','MN','TZ'],
 ['Started drawing maps of the family farm near {city} at the age of nine.','Began as a survey assistant in the hills above {city}.'],
 ['Worked in the national mapping office, correcting coastlines and trail names.','Produced hiking and expedition maps for a {city} publisher.'],
 ['Charted remote routes on foot and checked every contour line on the ground.','Built a digital atlas that schools in the region still use.'],
 ['MSc in geography and cartography','Licensed land surveyor','GIS specialist certification','Diploma in map design'],
 ['Redrew a regional trail network after walking all of it','Produced a school atlas adopted across several districts','Led a mapping expedition that corrected a mountain pass','Digitised a century of paper survey sheets'],
 ['a worn brass dividers set','a folded survey sheet with her own corrections','a field notebook stained with river water','a tiny compass that still points true'])
fam(['Architect'], ['BR','DK','JP','IR','MX','FI','NL','PT','CO','KR'],
 ['Sketched buildings in the margins of school books in {city}.','Apprenticed with a restoration architect in {city}.'],
 ['Designed community halls, libraries and small museums.','Led conservation work on historic buildings in {city}.'],
 ['Became known for plans that let visitors find their way without a single sign.','Specialised in light, circulation and quiet corners.'],
 ['Master of architecture','Registered architect','Heritage-conservation diploma','Accessibility-design certificate'],
 ['Completed a library whose reading room became a local landmark','Restored a century-old market hall without losing a single column','Won a design award for a step-free museum entrance','Published a pocket guide to the city’s staircases'],
 ['an architect’s scale rule worn smooth','a roll of tracing paper with a first floor plan','a wooden model of a staircase','a set of mechanical pencils from every project'])
fam(['Time Keeper','Dig Boss'], ['EG','MN','AR','MA','JO','GR','PE','IN','ET','TR'],
 ['Joined their first excavation season as a teenage volunteer near {city}.','Began cataloguing finds in a museum basement in {city}.'],
 ['Spent years running dig sites and teaching students to record every layer.','Worked as a field archaeologist and conservator.'],
 ['Became the site supervisor everyone trusted with the most fragile finds.','Led teams that reconstructed daily life from pottery and postholes.'],
 ['MA in archaeology','Field-school director certificate','Conservation diploma','Radiocarbon-dating workshop certificate'],
 ['Directed a multi-season excavation that recovered a complete workshop floor','Published a plain-language guide to reading a trench wall','Trained a generation of student diggers','Rebuilt a ruined doorway from its scattered stones'],
 ['a trowel worn to half its size','a sieve frame from the first season','a clay lamp fragment kept in a tin','a pocket hourglass from a market stall'])
fam(['Professor'], ['BR','JP','IN','DE','NG','CO','SE','ET','KR','AU'],
 ['Taught evening classes to adult learners in {city}.','Began as a teaching assistant at a university in {city}.'],
 ['Spent years lecturing and designing exams that tested understanding rather than memory.','Led curriculum design for a regional school network.'],
 ['Became the examiner students feared a little and respected a lot.','Built a question bank that showed learners exactly why an answer was wrong.'],
 ['PhD in education','Postgraduate teaching certificate','Assessment-design certification','Learning-sciences fellowship'],
 ['Wrote a widely used guide to fair, clear exam questions','Raised a regional pass rate by redesigning feedback','Mentored dozens of early-career teachers','Created a free revision course used in several languages'],
 ['a red pen worn to the last millimetre','a stack of annotated first-year exam scripts','a chalk holder from a first classroom','a battered textbook with every margin filled'])
fam(['Gala Host'], ['GB','NG','KR','BR','IT','IN','ZA','FR','MX','AU','JM','SE','LB','PH'],
 ['Started as a runner at a local theatre awards night in {city}.','Presented a student radio arts show in {city}.'],
 ['Hosted ceremonies, festival openings and press conferences.','Produced arts coverage for a regional broadcaster.'],
 ['Became known for pronouncing every nominee’s name correctly and reading the room.','Ran live ceremonies where nothing went wrong in public.'],
 ['BA in drama and media','Broadcast-journalism diploma','Live-events producer certificate','Languages certificate (three languages)'],
 ['Hosted a televised ceremony for over a million viewers','Built a nominees-research desk that caught errors before air','Won a regional broadcasting prize for arts coverage','Trained presenters in pronunciation and pacing'],
 ['a velvet envelope kept sealed','a pair of cufflinks from the first ceremony','a running order covered in handwritten notes','a tiny gold-painted statuette from a school play'])
fam(['Louvre-style Curator'], ['FR','MX','EG','JP','IT','BR','IN','TR','ES','NL'],
 ['Spent childhood Sundays in the galleries of {city}.','Interned in a gallery’s conservation studio in {city}.'],
 ['Curated exhibitions of painting, stage design and film.','Worked as a registrar caring for loaned artworks.'],
 ['Became the curator who could explain a stage set to a seven-year-old and a critic alike.','Specialised in making complex exhibitions walkable.'],
 ['MA in art history','Museum-studies diploma','Exhibition-design certificate','Archive-cataloguing certificate'],
 ['Curated a retrospective of stage design that toured three cities','Catalogued a film archive of several thousand reels','Introduced audio descriptions for blind visitors','Restored a theatre’s costume collection'],
 ['a white cotton conservation glove','a postcard from a first gallery visit','a pencil sketch of a stage set','a gallery label written by hand'])
fam(['Hangar Chief Mechanic'], ['CA','DE','BR','AE','ET','FI','JP','AU','MX','NO'],
 ['Fixed motorbikes and tractors near {city} before touching an aircraft.','Apprenticed in an aircraft maintenance hangar in {city}.'],
 ['Became a licensed aircraft engineer on narrow-body and regional jets.','Worked on line maintenance across several airports.'],
 ['Became the chief mechanic who signs off the last page of every inspection.','Led teams through major heavy-maintenance checks.'],
 ['Licensed aircraft maintenance engineer','Diploma in aeronautical engineering','Non-destructive testing certificate','Safety-management certification'],
 ['Led a heavy-maintenance check that returned an aircraft a week early','Found a hairline fatigue crack on a routine walk-round','Wrote a plain-language maintenance guide for apprentices','Trained forty apprentices to full licence'],
 ['a torque wrench from the first apprenticeship','a logbook page signed by a mentor','a scrap of fuselage skin with the first rivets','a worn pair of safety glasses'])
fam(['Quantum Physicist'], ['JP','PL','IN','DK','AT','KR','TW','CH','IR','ZA'],
 ['Was fascinated by a classroom demonstration of interference in {city}.','Began in a university laboratory in {city} building optical benches.'],
 ['Took a doctorate in condensed-matter and quantum physics.','Worked on cold-atom experiments in a {city} laboratory.'],
 ['Became a researcher who could explain superposition without a single equation.','Led outreach labs where schoolchildren built their own spectrographs.'],
 ['PhD in physics','MSc in quantum optics','Laser-safety officer certification','Science-communication diploma'],
 ['Co-authored a paper on entanglement used in teaching labs','Built a table-top experiment that students can run themselves','Won a prize for physics outreach','Reduced the cost of a school spectroscope tenfold'],
 ['a diffraction grating from the first experiment','a coffee-stained lab notebook','a laser-alignment card with burn marks','a tiny prism wrapped in tissue'])
fam(['Workshop Inventor'], ['FI','GH','TW','CL','KE','DE','IN','BR','NL','SE'],
 ['Took apart radios in {city} before learning what they were for.','Began in a community repair café in {city}.'],
 ['Worked as a prototyping engineer for small manufacturing firms.','Ran a makerspace for teenagers.'],
 ['Became the inventor who writes down every failure along with every success.','Built tools that other workshops copied.'],
 ['BEng in mechanical engineering','Industrial-design diploma','CNC and 3D-printing certification','Patent-literacy course'],
 ['Held a small portfolio of utility patents','Built a low-cost water filter used in rural clinics','Taught a hundred teenagers to solder','Won a regional invention fair'],
 ['a soldering iron with a burnt handle','a failed first prototype in a jar','a notebook of crossed-out designs','a tiny gear from the first clock'])
fam(['Laureate Host'], ['SE','NO','PK','IN','GH','CO','DE','FI','JP','NG'],
 ['Read biographies of scientists and peacemakers in the library in {city}.','Began as a researcher in a {city} history institute.'],
 ['Worked as a science and history writer.','Organised public lectures by visiting scholars.'],
 ['Became the host who can place any laureate’s work in its era.','Interviewed prize-winners for radio and print.'],
 ['MA in the history of science','Journalism diploma','Languages certificate (three languages)','Archive-research training'],
 ['Wrote a popular history of a century of discoveries','Hosted a lecture series with record attendance','Translated a laureate’s memoir','Built a timeline used in schools'],
 ['a signed lecture programme','a prize-ceremony ticket from childhood','a notebook of interview questions','a pressed medal ribbon in a frame'])
fam(['Diplomat'], ['GH','SG','AT','CO','CH','IN','ET','NL','JO','CL'],
 ['Interned at a consulate in {city} drafting briefing notes.','Began in a trade ministry in {city}.'],
 ['Served as a trade negotiator and treaty drafter.','Worked in a multilateral secretariat.'],
 ['Became known for turning a hundred pages of protocol into one clear paragraph.','Chaired working groups that ended on time.'],
 ['Master’s in international relations','Languages certificate (four languages)','Diploma in trade law','Mediation certification'],
 ['Helped draft a regional trade agreement','Chaired a working group that settled a long dispute','Wrote a plain-language guide to alliances','Trained junior negotiators'],
 ['a pen used at a first signing','a folded protocol card','a passport full of stamps','a flag pin from every posting'])
fam(['Zoo Ranger'], ['KE','CR','MG','BW','MY','TZ','UG','NA','CO','ID','NP','ZA'],
 ['Grew up following animal tracks around {city}.','Began as a volunteer on a wildlife reserve near {city}.'],
 ['Worked as a ranger and field biologist protecting wildlife.','Ran anti-poaching patrols and community education.'],
 ['Became the ranger who can identify an animal from a single footprint.','Led conservation education for schools and visitors.'],
 ['BSc in zoology','Field-ranger certification','Wildlife first-aid accreditation','Conservation-education diploma'],
 ['Helped reintroduce a threatened species to its range','Trained community scouts in wildlife monitoring','Counted and tagged hundreds of animals over a decade','Founded a school wildlife club'],
 ['a plaster cast of a first footprint','a pair of binoculars with tape on the barrel','a field journal with sketches of every animal','a carved wooden animal from a village'])
fam(['Lexicographer'], ['IE','IN','LB','ET','FR','NG','JP','DE','CZ','TR'],
 ['Collected unusual words in a notebook in {city}.','Began as a proofreader at a publishing house in {city}.'],
 ['Worked on a dictionary team tracking how words change.','Edited reference works and glossaries.'],
 ['Became the editor who knows the first recorded use of a thousand words.','Led a project documenting a vanishing dialect.'],
 ['MA in linguistics','Lexicography diploma','Translation certificate','Corpus-linguistics course'],
 ['Edited a bilingual dictionary used in schools','Documented a dialect with fewer than a thousand speakers','Added new entries every year for a decade','Wrote a plain-language style guide'],
 ['an index card with a favourite word','a pocket dictionary worn to pieces','a blue pencil kept in a tin','a notebook of word histories'])
fam(['Lorekeeper'], ['IS','MN','GR','NG','IN','JP','IE','PE','IR','EG'],
 ['Listened to stories told by elders in {city}.','Began collecting folktales for a {city} archive.'],
 ['Worked as a folklorist recording oral stories.','Taught comparative mythology.'],
 ['Became the storyteller who can tell the same myth five different ways.','Compiled an anthology of world tales.'],
 ['MA in folklore','Oral-history certificate','Languages certificate (three languages)','Comparative-religion diploma'],
 ['Recorded and transcribed hundreds of oral tales','Published an anthology of world myths for young readers','Led a storytelling festival for ten years','Helped revive a nearly lost epic'],
 ['a cassette of a grandmother’s story','a carved storyteller’s staff','a notebook of variants of one tale','a small clay figure from a festival'])
fam(['Head Coach'], ['BR','DE','ES','IT','FR','GB','AR','GH','US','DO','JP','CA'],
 ['Played local league football on the pitches around {city}.','Coached a youth team in {city}.'],
 ['Moved into coaching academies and assistant roles.','Studied tactics and sports analytics.'],
 ['Became the head coach who reads a match like a story.','Led squads through whole seasons.'],
 ['Pro coaching licence','Diploma in sports science','Performance-analysis certificate','First-aid accreditation'],
 ['Won a regional title as head coach','Developed a youth academy that sent players to professional clubs','Introduced data analysis to a whole league','Mentored dozens of young coaches'],
 ['a whistle from a first training session','a laminated tactics board','a team shirt signed by the first squad','a stopwatch with a cracked glass'])
fam(['Race Engineer'], ['IT','FI','AU','BR','ES','GB','MX','JP','DE','FR'],
 ['Built go-karts in a garage near {city}.','Began as a data intern on a junior racing team.'],
 ['Worked trackside as a data and performance engineer.','Analysed lap-time telemetry.'],
 ['Became the engineer who hears a problem in a driver’s voice.','Managed race strategy through changing weather.'],
 ['MEng in mechanical or motorsport engineering','Telemetry-analysis certificate','Race-control radio licence','Safety-delegate training'],
 ['Helped a team win a championship through a strategy call','Reduced pit-stop times over a season','Built a telemetry dashboard used across a series','Trained a new generation of data engineers'],
 ['a stopwatch from the first race weekend','a worn pit-wall headset','a pass lanyard from the first race','a brake disc fragment'])
fam(['Cricket Umpire'], ['IN','PK','LK','JM','AU','ZA','NZ','GB'],
 ['Played club cricket on the grounds around {city}.','Began scoring junior matches in {city}.'],
 ['Moved up through umpiring club, state and domestic matches.','Studied the laws of the game.'],
 ['Became the umpire whose decisions players accept without a word.','Stood in major tournaments.'],
 ['Accredited umpire (national panel)','Laws-of-cricket examination','Technology-review training','First-aid certificate'],
 ['Stood in a major tournament final','Wrote a guide to the laws for new umpires','Umpired thousands of matches across a long career','Trained junior umpires'],
 ['a bag of six pebbles for counting deliveries','a white umpire’s coat','a bail from the first match stood in','a counter clicker'])
fam(['Chair Umpire'], ['AU','FR','GB','US','ES','DE','JP','AR'],
 ['Played club tennis and kept the score for friends in {city}.','Started as a line judge in {city}.'],
 ['Moved from line judging to the chair at professional tournaments.','Worked tournaments across several countries.'],
 ['Became a chair umpire known for a calm voice and a fair hand.','Officiated major finals.'],
 ['Certified chair umpire','Rules-of-tennis examination','Electronic line-calling training','First-aid certificate'],
 ['Officiated a major final','Introduced a new training programme for line judges','Mediated a notorious on-court dispute calmly','Mentored new officials'],
 ['a stopwatch from the first tournament','a scorecard from a first match','a white cap with the first badge','a ball with a signature'])
fam(['Games Official','Stage Marshal','Corner Coach','Grandmaster'], ['GR','JP','FR','FI','CU','PH','MX','AM','NO','IN','UZ','FR'],
 ['Competed locally in {city} before moving into officiating and coaching.','Began as a volunteer at a regional event in {city}.'],
 ['Worked as an official, coach or analyst at national and international events.','Studied the rules and the history of the sport.'],
 ['Became a trusted voice at the biggest events in the sport.','Led training programmes for new officials and athletes.'],
 ['National officiating or coaching certification','Diploma in sports science','Rules-of-the-sport examination','First-aid accreditation'],
 ['Worked at a major international championship','Wrote a guide to the rules for young athletes','Trained hundreds of volunteers and officials','Coached an athlete to a national title'],
 ['a stopwatch from the first event','a well-worn rulebook','a medal ribbon from a first championship','a whistle on a bootlace'])
fam(['Archivist'], ['DE','GH','MX','KR','ZA','AR','IE','NL','IN','PT'],
 ['Spent school holidays sorting boxes in a local archive in {city}.','Began as a records assistant in {city}.'],
 ['Worked as a records manager and digitisation lead.','Catalogued oral histories and photographs.'],
 ['Became the archivist who can find any paper in a minute.','Led a project to digitise a whole city’s records.'],
 ['MA in archival studies','Records-management certificate','Digital-preservation diploma','Conservation-handling certificate'],
 ['Digitised a municipal archive of several hundred thousand pages','Catalogued a collection of family photographs for a community','Wrote a guide to preserving personal papers','Rescued a flooded collection'],
 ['a stack of acid-free folders from the first project','a pair of cotton gloves','a faded index card catalogue','a rubber stamp from an old office'])
fam(['Librarian'], ['EG','AR','NG','IS','JP','SE','IN','DE','CZ','CO'],
 ['Read their way through the local library in {city}.','Began as a library assistant in {city}.'],
 ['Worked as a reference librarian and archivist.','Ran reading programmes for schools.'],
 ['Became the librarian who finds the book you did not know you wanted.','Led a library through a major renovation.'],
 ['Master of library and information science','Cataloguing certificate','Reader-advisory training','Literacy-programme diploma'],
 ['Reopened a library after a flood with every book accounted for','Launched a reading programme for adults learning to read','Curated a rare-books collection','Trained volunteers to catalogue a donated collection'],
 ['a library card from the first branch','a due-date stamp','a brass bookmark','a small brass bell from the issue desk'])
fam(['Michelin Sommelier','Culinary Guide'], ['FR','JP','MY','SG','AE','HK','PE','TR','TH','IT','ES','VN'],
 ['Washed dishes in a family restaurant in {city} before learning to cook.','Began as a commis cook in {city}.'],
 ['Worked as a chef, sommelier and restaurant inspector.','Studied regional cuisines and wine pairing.'],
 ['Became the guide who can taste a sauce and name the region it came from.','Reviewed restaurants for a food guide.'],
 ['Culinary-arts diploma','Sommelier certification','Food-writing certificate','Food-safety accreditation'],
 ['Inspected hundreds of restaurants across a region','Wrote a guide to street-food traditions','Trained service staff and sommeliers','Co-founded a cooking school'],
 ['a worn chef’s knife','a wine key from a first restaurant','a notebook of tasting notes','a spoon from a street stall'])
# title overrides for the country (the room's theme decides the origin when there is an obvious match)
TITLE_CC = [('bundesliga','DE'),('la liga','ES'),('serie a','IT'),('ligue 1','FR'),('english football','GB'),('premier league','GB'),('nba','US'),('nfl','US'),('mlb','DO'),('nhl','CA'),('fifa','BR'),('cricket','IN'),('tennis','AU'),('olympic','GR'),('tour de france','FR'),('rally','FI'),('boxing','CU'),('chess','AM'),('motogp','ES'),('formula 1','IT'),('f1','GB'),('mexico city','MX'),('circuit of the americas','US'),
 ('singapore','SG'),('hong kong','HK'),('dubai','AE'),('kuala lumpur','MY'),('malaysia','MY'),('michelin','FR'),('nobel','SE'),('peace','NO'),('economic','SE'),('periodic','RU' if False else 'PL'),('anatomy','JP'),('airport','AE'),('departures','AE'),('hangar','DE'),('military','TR'),('zoo','KE'),('animal','KE'),('mythology','IS'),('language','LB'),('milky way','CL'),('solar system','AU'),('astral','NA'),('world map','CH'),('fossil','AR'),('lost worlds','EG'),('architecture','JP'),('time machine','EG'),('newton','GB'),('oscars','US'),('tony','US'),('broadway','US'),('booker','IN'),('pritzker','JP'),('latin grammy','CO'),('golden globe','US'),('quotes','IE'),('dictionary','IE'),('library','AR'),('birthday','MX'),('ofrenda','MX'),('memoriam','MX')]
def origin(i, role, title):
    t = title.lower()
    for k, cc in TITLE_CC:
        if k in t and cc in CT: return cc
    return F[role]['pool'][h('o', i, role) % len(F[role]['pool'])]
def year(i): return 1988 + h('y', i) % 14
def cv(i, name, role, title, outfit, extra=None):
    f = F[role]; cc = origin(i, role, title); cn, cities = CT[cc]; city = pick(cities, 'c', i); y0 = year(i)
    fill = lambda s: s.replace('{city}', city).replace('{country}', cn)
    early, mid, late = fill(pick(f['early'], 'e', i)), fill(pick(f['mid'], 'm', i)), fill(pick(f['late'], 'l', i))
    cred = [pick(f['cred'], 'c1', i)]; c2 = pick(f['cred'], 'c2', i)
    if c2 not in cred: cred.append(c2)
    ach = []
    for k in range(3):
        a = pick(f['ach'], 'a%d' % k, i, name)
        if a not in ach: ach.append(a)
    while len(ach) < 2: ach.append(pick(f['ach'], 'z', len(ach), i))
    career = [{'years': '%d–%d' % (y0, y0 + 5), 'text': early}, {'years': '%d–%d' % (y0 + 6, y0 + 14), 'text': mid}, {'years': '%d–%d' % (y0 + 15, y0 + 23), 'text': late}]
    why = 'Considered for the %s post because of "%s": %s. After a trial week walking the room with the Lab\'s staff, the panel accepted %s as the room\'s curator.' % (title, ach[0].rstrip('.'), 'a record that matched what visitors need from this room', name)
    return {'cc': cc, 'flag': flag(cc), 'country': cn, 'home': city, 'career': career, 'cred': cred, 'ach': ach, 'why': why, 'uniform': outfit[0].upper() + outfit[1:] + '.', 'keep': pick(f['keep'], 'k', i)}
OUT = {}
OUT['beam'] = {'cc': 'XX', 'flag': '🤖', 'country': 'Built in the Lab', 'home': 'The Lab’s first workshop', 'career': [{'years': 'Year one', 'text': 'Assembled from a laser projector, a spare telescope motor and borrowed enthusiasm.'}, {'years': 'Year one, autumn', 'text': 'Answered a single question for a whole season: “what is that light?”'}, {'years': 'Year two', 'text': 'Learned all nine wings by walking them at night.'}], 'cred': ['Self-taught across nine wings', 'Certified by the Lab’s very first visitors'], 'ach': ['Learned the quietest shortcut through every wing', 'Answered the first thousand visitor questions without ever making up a fact', 'Became the Chief Guide of the Grand Atrium'], 'why': 'Beam was considered because visitors kept asking it for directions, and it never once guessed. The Lab’s founders accepted it as Chief Guide on the spot.', 'uniform': 'A glowing robot body, a laser-eyed visor, a teal antenna and a pink bulb.', 'keep': 'a brass lens cap from the first telescope'}
WING = {
 1: ('CL','Atacama Radio Astronomer','Dr. Vesper Orrin',['Spent eleven winters tuning radio dishes at 5,000 metres.','Grew up under the clearest skies in the world near Antofagasta.'],['Doctorate in radio astronomy','Fellowship in interferometry'],['Detected a faint repeating signal that turned out to be a faulty cable, and wrote the story up for students','Taught sky-reading to three generations of village schoolchildren']),
 2: ('MA','Field Paleontologist','Ilyas Marrow',['Summers in the badlands with a brush and a flask of tea.','First find: a single vertebra under a fence post near Fez.'],['PhD in paleontology','Field-director licence'],['Recovered and labelled a complete dinosaur skeleton from a remote ridge','Ran field schools for hundreds of students']),
 3: ('IT','West End Stage Manager','Maestra Seraphine Vale',['Called cues from the prompt corner of a West End theatre for hundreds of nights.','Grew up in a Bologna theatre family.'],['Diploma in stage management','Conservatory training in theatre direction'],['Never missed a cue in over a thousand performances','Stage-managed an international touring production']),
 4: ('BR','Supersonic Test Pilot','Chief Orville Brass',['A career of supersonic test sorties, one change at a time.','Learned to fly gliders over the hills near Belo Horizonte.'],['Test-pilot school graduate','BEng in aerospace engineering'],['Flew first sorties of a new fighter-trainer','Wrote the checklist training manual used by a whole squadron']),
 5: ('CH','Diplomatic Cartographer','Marguerite Tolliver',['Drew the lines diplomats argued over at treaty tables.','Born in Bern, grew up reading old atlases.'],['Master’s in cartography','Fellowship in international boundary studies'],['Redrew a disputed border map that both sides accepted','Authored a guide to the history of borders']),
 6: ('AU','F1 Telemetry Engineer','Coach Dani Rowe',['Long race weekends watching a thousand telemetry channels from the pit wall.','Raced karts around Adelaide as a teenager.'],['MEng in motorsport engineering','Data-analysis certification'],['Helped a team win a constructors’ title','Founded a youth academy for engineers']),
 7: ('JP','Rare-Book Conservator','Archivist Percival Quill',['Decades repairing bindings with Japanese tissue, one stitch at a time.','Trained as a bookbinder in Kyoto.'],['Master bookbinder qualification','Conservation diploma'],['Restored a thousand-year-old scroll','Taught conservation to museum staff across the region']),
 8: ('CU','Particle-Accelerator Researcher','Librarian Odalys Finch',['Years of night shifts in a deep underground detector hall.','Grew up in Camagüey with a library card and a transistor radio.'],['PhD in particle physics','Library and information science diploma'],['Co-authored a result on a rare decay','Founded a physics reading room for schoolchildren']),
 9: ('FR','Culinary Chronicler','Chef Aurelie Fontaine',['Queued before dawn at hawker centres in Singapore to learn from stallholders who had cooked one dish for fifty years.','Trained in the kitchens of Lyon.'],['Culinary-arts diploma','Food-history certificate'],['Documented a hundred vanishing street-food recipes','Published a chronicle of food traditions in a dozen cities'])}
for w in C['wings']:
    n = w['n']; cc, role, nm, career, cred, ach = WING[n]; cn, cities = CT[cc]; y0 = 1985 + n * 2
    OUT['w%d' % n] = {'cc': cc, 'flag': flag(cc), 'country': cn, 'home': cities[0], 'career': [{'years': '%d–%d' % (y0, y0 + 9), 'text': career[1]}, {'years': '%d–%d' % (y0 + 10, y0 + 25), 'text': career[0]}], 'cred': cred, 'ach': ach, 'why': 'Chosen as Wing Director because their career, "%s", matched the wing’s mission. The founding staff accepted them after a week of walking the wing with visitors.' % ach[0].rstrip('.'), 'uniform': w['outfit'][0].upper() + w['outfit'][1:] + '.', 'keep': ''}
for i, r in enumerate(C['rooms']):
    OUT['r%d' % i] = cv(i, r['name'], r['role'], r['t'], r['outfit'])
outp = os.path.join(ROOT, 'curator-cvs-data.js')
open(outp, 'w', encoding='utf8').write('/* GENERATED by qa/build-curator-cvs.py (T8dd). Fictional staff resumes for Beam, the nine Wing Directors and every Room Curator: origin country, career before the Lab, credentials, achievements, uniform and field keepsake. Every person is an invented character; no real person or employer is described. */\nwindow.LLL_CURATOR_CV=' + json.dumps(OUT, ensure_ascii=False, separators=(',', ':')) + ';\n')
from collections import Counter
print(len(OUT), 'resumes;', len({v['cc'] for v in OUT.values()}), 'countries;', Counter(v['cc'] for v in OUT.values()).most_common(5))
