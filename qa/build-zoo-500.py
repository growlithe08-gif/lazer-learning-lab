#!/usr/bin/env python3
"""T8cm: build zoo-500-data.js (500 species, 9 biomes) from the country dossiers. Run from the site root: python3 qa/build-zoo-500.py
Needs /tmp/t8cm/ent.json style input: it is rebuilt below from notes-*.js + qa/animal-slots.json."""
import json,glob,re,collections,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
canon=json.load(open("qa/animal-slots.json",encoding="utf8"));sci2slug={v["sci"]:k for k,v in canon.items() if v["sci"]}
ent={}
for fn in sorted(glob.glob("notes-*.js")):
    t=open(fn,encoding="utf8").read();d=json.loads(t[t.index("{"):t.rindex("}")+1])
    for a in (d.get("wildlife") or {}).get("animals") or []:
        if len(a)<5 or a[1].strip() not in sci2slug: continue
        s=sci2slug[a[1].strip()];e=ent.setdefault(s,{"slug":s,"name":canon[s]["name"],"sci":a[1].strip(),"items":[]});e["items"].append(a[2:5])

I=lambda *w:'|'.join(w)
def m(rx,t): return re.search(rx,t) is not None
# ---------- biome rules ----------
R={
'cave':r'\bolm\b|\bbats?\b|flying fox|fruit bat|pipistrelle|aye-aye|tarsier|solenodon|scops owl|eagle-owl|\bowl\b|\bloris\b|flying lemur|pangolin|k[aā]k[aā]p[oō]|fossa\b|hutia|tooth-billed|nightjar|mongoose',
'polar':r'polar bear|arctic|reindeer|walrus|muskox|puffin|beluga|wolverine|lemming|gyrfalcon|ringed seal|eider|baikal seal|snowy owl|ptarmigan',
'reef':r'coral|reef|shark|\bray\b|manta|clownfish|anemonefish|tuna|dolphin|porpoise|whale|orca|dugong|manatee|sea turtle|leatherback|ridley|hawksbill|sea lion|\bseal\b|conch|lobster|wrasse|moray|noddy|\btern\b|booby|frigatebird|tropicbird|penguin|\bcod\b|coelacanth|stingray|hammerhead|octopus|squid|cuttle|sweetlips|palolo|shearwater|petrel|coconut crab|sea otter|brown pelican|crab-plover|spinner|pilot whale',
'wet':r'mangrove|swamp|marsh|wetland|crocodile|alligator|caiman|gharial|hippopotamus|\bhippo\b|beaver|\botter\b|heron|\bibis\b|stork|\bcrane\b|flamingo|spoonbill|jacana|\bswan\b|\bduck\b|\bteal\b|egret|sitatunga|lechwe|\bkob\b|arapaima|catfish|terrapin|softshell|river dolphin|anaconda|fishing cat|water buffalo|water deer|swamphen|shoebill|finfoot|sandpiper|lapwing|pond|marsh frog|trout|salmon|huchen|tigerfish|hilsa|eel\b|pelican|cormorant|\bgull\b|fish eagle|frog|toad|newt|salamander|\bmugger\b|goose|reed warbler|aquatic warbler|poison|chinese alligator|capybara|piranha|ohrid|sinarapan|manumea|siamese fighting|mudskipper|gar\b|\(manjuar',
}
OV={ # slug-free name overrides: name regex -> biome
 r'^takin$':'alpine',r'keel-billed':'rain',r'mountain hare':'alpine',r'rock ptarmigan':'alpine',r'willow ptarmigan':'polar',r'dorcas':'desert',r'red-fronted gazelle':'sav',r'antiguan racer':'desert',r'green anole':'wood',r'rhesus':'wood',r'vervet':'sav',r'golden snub':'alpine',r'barbary macaque':'wood',r'bahamian rock iguana':'desert',r'bahama parrot':'wood',
 r'caspian seal':'reef',r'yelkouan':'reef',r'golden poison frog':'rain',r'strawberry poison':'rain',r'panamanian golden frog':'rain',r'mountain chicken':'rain',r'whistling frog':'rain',r'cuban tree frog':'rain',r'monte iberia':'rain',r'fiji ground frog':'rain',r'alpine salamander':'alpine',r'fire salamander':'wood',r'caucasian salamander':'wood',r'kihansi':'rain',r'tobago glass':'rain',r'glass frog':'rain',r'\bolm\b':'cave',
 r'sevan trout':'wet',r'brown trout':'wet',r'danube salmon':'wet',r'atlantic salmon':'reef',r'european pond turtle':'wet',r'goliath heron':'wet',r'great white pelican':'wet',r'dalmatian pelican':'wet',r'armenian gull':'wet',r'socotra cormorant':'reef',r'greater flamingo':'wet',r'cuban gar':'wet',r'black caiman':'wet',
 r'saimaa':'wet',r'baikal seal':'wet',r'sea otter':'reef',r'giant otter':'wet',r'mountain gorilla':'alpine',r'eastern gorilla':'rain',r'galápagos giant tortoise':'desert',r'aldabra giant tortoise':'desert',r'king cobra':'rain',r'bengal tiger':'wet',r'sumatran tiger':'rain',r'siberian tiger':'wood',r'tiger$':'rain',r'asian elephant':'rain',r'spotted deer':'wood',r'sun bear':'rain',r'giant panda':'alpine',r'red panda':'alpine',r'clouded leopard':'rain',r'asiatic black bear':'wood',r'ocelot':'rain',r'bald eagle':'wood',r'ludlow':'alpine',r'great blue turaco':'rain',r'helmeted hornbill':'rain',r'hoatzin':'wet',r'brown-throated sloth':'rain',r'bornean clouded':'rain',r'leopard$':'sav',r'caucasian leopard':'alpine',r'cheetah':'sav',r'meerkat':'desert',r'african wild dog':'sav',r'egyptian vulture':'desert',r'cinereous vulture':'alpine',r'spanish imperial eagle':'wood',r'saker falcon':'desert',r'hungarian meadow viper':'wood',r'laotian rock rat':'cave',r'javan rhinoceros':'rain',r'sumatran rhinoceros':'rain',r'indian rhinoceros':'wet',r'gaur':'wood',r'dhole':'wood',r'cyprus wheatear':'desert',r'rüppell':'desert',r'desert hedgehog':'desert',r'jamaican giant swallowtail':'rain',r'bali myna':'rain',r'la selle':'alpine',r'atlas day gecko':'desert',r'cape vulture':'sav',r'hartmann':'desert',r'long-tailed goral':'alpine',r'marsican':'wood',r'mountain gazelle':'desert',r'arabian tahr':'desert',r'blanford':'desert',r'cuvier':'alpine',r'ethiopian wolf':'alpine',
 r'komodo':'sav',r'^sable$':'wood',r'green sea turtle':'reef',r'whale shark':'reef',r'humphead':'reef',r'bull shark':'reef',r'coconut crab':'reef',r'queen conch':'reef',r'pink pigeon':'wood',r'arabian oryx':'desert',r'sand cat':'desert',r'scimitar':'desert',r'addax':'desert',r'dama gazelle':'desert',r'oryx or gemsbok':'desert',r'saharan cheetah':'desert',
}
SCI={'sav':r'rhinoceros|giraffe|zebra|wildebeest|lion|elephant|buffalo|hyena|warthog|gazelle|antelope|impala|kudu|eland|dik-dik|jackal|baboon|kangaroo|wombat|bison|pronghorn|rhea|bongo|blackbuck|hartebeest|springbok|roan|sable|nyala|bustard|secretarybird|ground hornbill|roller|hirola|cassowary|anteater|crowned crane|grey crowned|kori|wild dog|deer|springbok|reedbuck|rhebok|sengi|hippo|ostrich|wolf',
 'alpine':r'alpine|mountain|himalaya|andes|andean|chamois|ibex|marmot|snow|vicu|bharal|tahr|monal|tragopan|chough|griffon|bearded vulture|condor|golden eagle|highland|spectacled bear|pudú|tatra|gelada|walia|tur\b|mouflon|snowcock|tian shan|wild goat|kri-kri|rock partridge|quetzal|argali|cock-of-the-rock|sword-billed|bearded|mountain tapir|northern raven',
 'desert':r'desert|arid|sahara|sand|fennec|caracal|camel|dromedary|oryx|jerboa|scorpion|spiny-tailed|monitor|wheatear|houbara|sooty falcon|tortoise|gecko|hyrax|corsac|saiga|gobi|kulan|wild ass|przewalski|steppe|sandgrouse|scarab|cobra|hare|hedgehog|ostrich|wolf',
 'rain':r'monkey|macaw|toucan|sloth|gibbon|orangutan|tamarin|poison|tree frog|bird-of-paradise|hornbill|gorilla|chimpanzee|bonobo|okapi|mandrill|colobus|hummingbird|quetzal|tapir|langur|peafowl|pitta|macaque|anole|tree-kangaroo|lemur|indri|harpy|jaguar|howler|capuchin|trogon|drill|curassow|lorikeet|cockatoo|parrot|amazon|iguana|boa|racer|toad|cicada|beetle|tody|woodpecker|gecko|eleuth|dove|pigeon|kingfisher|whistler|fantail|starling|white-eye|triller|honeyeater|sunbird|weaver|oriole|fody|finch|tanager|babbler|thrush|bullfinch|swallow|jay|wren|flycatcher|monarch|crimson|silktail|goshawk|boobook|mongoose|chameleon|cuckooshrike|lory|forest elephant|river hog|forest buffalo|bongo|peccary|armadillo|coati|kinkajou|tarsier|tamaraw|cassowary|sunbird',
 'wood':r'.'}
SCI={k:(v if k=='wood' else '|'.join(r'\b'+w for w in v.split('|'))) for k,v in SCI.items()}
NAME_BIOME={}
for _n in 'Blue Rock Thrush|Wild Boar|Sloth Bear|Indian Peafowl|Amur Leopard|Bukhara deer|Persian Fallow Deer|Red deer|Roe Deer|Timor deer|White-tailed deer|European Bison|Golden jackal|Wombat|Iberian Wolf|European hedgehog|Spotted Deer'.split('|'): NAME_BIOME[_n]='wood'
for _n in 'Mediterranean Chameleon|Palestine Sunbird|Cuban Rock Iguana|Arabian leopard|Asiatic Cheetah|Hamadryas baboon|Striped hyena|Arabian Gazelle|Goitered gazelle|Saharan Cheetah|Red Kangaroo|Beira|Dibatag|Barbary sheep|El Hierro Giant Lizard|Pallas’s cat|Nubian ibex|Bobak Marmot|Sociable Lapwing'.split('|'): NAME_BIOME[_n]='desert'
for _n in 'Patas monkey|Green Monkey|Bengal Florican|Springbok|Maned Wolf|Kordofan giraffe|Reticulated Giraffe|Thornicroft’s Giraffe|West African giraffe|Ostrich|Eland|Mountain reedbuck|Kob|Blue Crane'.split('|'): NAME_BIOME[_n]='sav'
for _n in 'Caucasian Leopard|Kipunji|Saola|Syrian brown bear|Black-necked Crane'.split('|'): NAME_BIOME[_n]='alpine'
for _n in "Philippine Mouse-deer|Sumatran Elephant|Royal Antelope|Babirusa|Cuban Painted Snail|Echo parakeet|Gaur|Jentink’s Duiker|Lowland Anoa|Mauritius kestrel|Maʻoma|Oriental Magpie-Robin|Palawan Peacock-pheasant|Palmchat|Philippine Eagle|Pink pigeon|Siamese Fireback|Visayan Spotted Deer|Visayan Warty Pig|White-necked Rockfowl|Javan Hawk-eagle|Emerald tree monitor|Mountain Bongo|Guianan Cock-of-the-rock|Newton's fiscal|Liberian mongoose|Manumea (Tooth-billed Pigeon)".split('|'): NAME_BIOME[_n]='rain'
for _n in 'Amazon river dolphin|Bolivian river dolphin|Ganges River Dolphin|Florida Panther|Philippine Sailfin Lizard|Platypus|Pyrenean Desman'.split('|'): NAME_BIOME[_n]='wet'
for _n in 'Yellow-legged Gull'.split('|'): NAME_BIOME[_n]='reef'
NAME_BIOME['Egyptian Mongoose']='desert'
NAME_BIOME['Cape Sugarbird']='wood'
def biome(e):
    n=e['name'];t=(n+' '+e['sci']).lower()
    if n in NAME_BIOME: return NAME_BIOME[n]
    for rx,b in OV.items():
        if re.search(rx,n.lower()): return b
    for b in ['cave','polar','reef','wet']:
        if re.search(R[b],t): return b
    for b in ['alpine','desert','rain','sav']:
        if re.search(SCI[b],t): return b
    return 'wood'
for e in ent.values(): e['biome']=biome(e)
# ---------- drop non-species ----------
DROP=r'seagrass|honey bee|common swift|common blackbird|rock pigeon|house sparrow|eurasian magpie|european robin|italian wall lizard|common wall lizard|eurasian jay|palolo|maltese|cocrico|doctor bird|torogoz|bananaquit|cattle egret|small indian mongoose'
cand=[e for e in ent.values() if not re.search(DROP,e['name'].lower())]
# ---------- archetype ----------
A=[('bat',r'\bbat\b|fruit bat|flying fox|pipistrelle'),('whale',r'whale|dolphin|porpoise|orca|beluga|dugong|manatee'),('seal',r'\bseal\b|sea lion|walrus'),
('shark',r'shark|\bray\b|manta|stingray|hammerhead'),('octo',r'octopus|squid|cuttle'),('fish',r'trout|salmon|tuna|\bcod\b|fish\b|wrasse|\beel\b|moray|hilsa|catfish|arapaima|\bgar\b|coelacanth|sweetlips|huchen|sinarapan|clownfish|anemonefish|ohrid|goliath tigerfish|mazaalai(?!x)x'),
('turtle',r'turtle|tortoise|terrapin|softshell'),('croc',r'crocodile|alligator|caiman|gharial|mugger'),('snake',r'snake|python|\bboa\b|boa imperator|cobra|viper|anaconda|racer'),
('lizard',r'iguana|lizard|gecko|monitor|anole|skink|chameleon|komodo|tuatara|dragon|basilisk|sailfin|spiny-tailed'),('frog',r'frog|toad|salamander|newt|\bolm\b|eleuth'),
('bug',r'beetle|scarab|cicada|\bbee\b|swallowtail|scorpion|snail|worm|\bcrab\b|lobster|conch|shrimp|spider|mantis|coconut crab'),
('wader',r'flamingo|\bcrane\b|heron|\bibis\b|stork|egret|spoonbill|jacana|shoebill|sandpiper|crab-plover|finfoot|lapwing'),
('ratite',r'ostrich|rhea|cassowary|kiwi|bustard|secretarybird|ground hornbill|kākāpō|k[aā]k[aā]p[oō]'),
('penguin',r'penguin|puffin'),('raptor',r'eagle|vulture|falcon|hawk|\bkite\b|harrier|gyrfalcon|kestrel|goshawk|\bowl\b|osprey|condor|raven'),
('bird',r'parrot|macaw|hornbill|toucan|hummingbird|pigeon|\bdove\b|finch|thrush|warbler|wheatear|chough|\bjay\b|robin|swallow|trogon|tody|woodpecker|peafowl|pheasant|tragopan|monal|snowcock|partridge|grouse|capercaillie|ptarmigan|curassow|guan|turaco|lorikeet|cockatoo|pitta|myna|sunbird|weaver|oriole|fody|bullfinch|flycatcher|whistler|fantail|starling|triller|white-eye|honeyeater|friarbird|kingfisher|roller|hoatzin|quetzal|cock-of-the-rock|tern\b|noddy|booby|frigatebird|tropicbird|gull|petrel|shearwater|cormorant|pelican|swan|duck|teal|goose|eider|megapode|scrubfowl|swiftlet|palmchat|wren|babbler|sparrow|bird-of-paradise|wagtail|magpie|crowned|lapwing|swamphen|bunting|silktail|fiscal|rockjumper|siskin|sugarbird|rockfowl|dove|tern'),
('primate',r'monkey|gibbon|orangutan|langur|macaque|baboon|gorilla|chimpanzee|bonobo|mandrill|drill|colobus|tamarin|capuchin|howler|lemur|indri|aye-aye|tarsier|gelada|kipunji|loris'),
('cat',r'lion|tiger|leopard|cheetah|lynx|caracal|ocelot|wildcat|cat\b|fossa|panther'),('canid',r'fox|wolf|jackal|dhole|wild dog|hyena'),('bear',r'\bbear\b|panda(?!x)'),
('pachy',r'elephant|rhinoceros|hippopotamus|tapir'),
('hoof',r'gazelle|antelope|deer|goat|sheep|ibex|chamois|oryx|giraffe|zebra|horse|buffalo|bison|wildebeest|kudu|eland|camel|vicu|\bpig\b|boar|warthog|\bhog\b|okapi|bongo|nyala|sitatunga|lechwe|\bkob\b|dik-dik|tahr|takin|\btur\b|bharal|goral|mouflon|argali|saiga|maral|muskox|reindeer|moose|pudú|hirola|hartebeest|sable|roan|springbok|blackbuck|rhebok|reedbuck|babirusa|anoa|tamaraw|gaur|wild ass|kulan|peccary|dromedary|nubian|ass\b|dibatag|gerenuk|beira|pronghorn|chevrotain|mouse-deer|duiker|impala|barbary sheep|gemsbok|wildebeest|hartebeest|chamois|tragelaphus|kri-kri|walia|wild goat|bharal')]
ARCH_OV=[(r'amazon$|parrot|parakeet|^kea$|hummingbird|carib|trembler|turkey|hoopoe|cuckooshrike|grosbeak|fireback|ma.oma','bird'),(r'griffon','raptor'),(r'florican','ratite'),(r'bhutan glory','bug'),(r'whiptail','lizard'),(r'^addax$','hoof'),(r'sea otter','seal'),(r'sengi','small'),(r'fish eagle','raptor'),(r'crab-plover','wader'),(r'red coral','x'),(r'^sable$','small')]
def arche(e):
    t=(e['name']+' '+e['sci']).lower()
    for rx,a in ARCH_OV:
        if re.search(rx,e['name'].lower()): return a
    if re.search(r'eagle|vulture|falcon|\bowl\b',t): return 'raptor'
    for a,rx in A:
        if re.search(rx,t): return a
    return 'small'
for e in cand: e['arch']=arche(e)

cand=[e for e in cand if e['arch']!='x']
BIOMES=[('rain','Tropical Rainforest','🌴'),('sav','African Savanna & Grassland','🌾'),('polar','Arctic & Antarctic Polar Tundra','❄️'),('reef','Coral Reef & Deep Ocean Aquarium','🪸'),('wood','Temperate Woodland','🌲'),('desert','Arid Desert & Scrubland','🏜️'),('alpine','Alpine & Cloud Forest','⛰️'),('wet','Mangroves & Freshwater Wetlands','🌿'),('cave','Nocturnal Cavern','🦇')]
TARGET={'rain':76,'sav':61,'polar':14,'reef':70,'wood':64,'desert':60,'alpine':52,'wet':70,'cave':33}
canon=json.load(open('qa/animal-slots.json',encoding='utf8'))
def best(e):
    it=max(e['items'],key=lambda x:len(x[2]))
    return it
def score(e): return (len(canon[e['slug']]['countries']),len(best(e)[2]))
sel=[]
for b,_,_ in BIOMES:
    pool=sorted([e for e in cand if e['biome']==b],key=score,reverse=True)
    sel+=pool[:TARGET[b]]
print(len(sel),collections.Counter(e['biome'] for e in sel))
IUCN={ 'loxodonta africana':'EN','loxodonta cyclotis':'CR','elephas maximus':'EN','panthera leo':'VU','panthera tigris':'EN','panthera pardus':'VU','acinonyx jubatus':'VU','giraffa camelopardalis':'VU','hippopotamus amphibius':'VU','choeropsis liberiensis':'EN','syncerus caffer':'NT','ceratotherium simum':'NT','diceros bicornis':'CR','rhinoceros unicornis':'VU','rhinoceros sondaicus':'CR','dicerorhinus sumatrensis':'CR','gorilla beringei':'CR','gorilla gorilla':'CR','pan troglodytes':'EN','pan paniscus':'EN','pongo abelii':'CR','pongo pygmaeus':'CR','pongo tapanuliensis':'CR','ailuropoda melanoleuca':'VU','ailurus fulgens':'EN','ursus maritimus':'VU','ursus arctos':'LC','ursus thibetanus':'VU','helarctos malayanus':'VU','tremarctos ornatus':'VU','odobenus rosmarus':'VU','orcinus orca':'DD','delphinapterus leucas':'LC','balaenoptera musculus':'EN','megaptera novaeangliae':'LC','physeter macrocephalus':'VU','rhincodon typus':'EN','carcharodon carcharias':'VU','sphyrna lewini':'CR','dugong dugon':'VU','trichechus manatus':'VU','eretmochelys imbricata':'CR','chelonia mydas':'EN','dermochelys coriacea':'VU','lepidochelys olivacea':'VU','crocodylus niloticus':'LC','crocodylus porosus':'LC','alligator sinensis':'CR','gavialis gangeticus':'CR','crocodylus intermedius':'CR','crocodylus rhombifer':'CR','varanus komodoensis':'EN','ophiophagus hannah':'VU','python bivittatus':'VU','eunectes murinus':'LC','aldabrachelys gigantea':'VU','amblyrhynchus cristatus':'VU','atelopus zeteki':'CR','sphenodon punctatus':'LC','struthio camelus':'LC','casuarius casuarius':'LC','spheniscus humboldti':'VU','spheniscus mendiculus':'EN','spheniscus demersus':'CR','fratercula arctica':'VU','haliaeetus leucocephalus':'LC','aquila chrysaetos':'LC','harpia harpyja':'VU','pithecophaga jefferyi':'CR','gypaetus barbatus':'NT','gyps fulvus':'LC','gyps coprotheres':'VU','aegypius monachus':'NT','neophron percnopterus':'EN','phoenicopterus roseus':'LC','phoenicopterus ruber':'LC','psittacus erithacus':'EN','anodorhynchus hyacinthinus':'VU','ara glaucogularis':'CR','ara macao':'LC','pavo cristatus':'LC','afropavo congensis':'VU','ramphastos sulfuratus':'NT','pharomachrus mocinno':'NT','phascolarctos cinereus':'VU','ornithorhynchus anatinus':'NT','vombatus ursinus':'LC','osphranter rufus':'LC','macropus rufus':'LC','sarcophilus harrisii':'EN','strigops habroptila':'CR','nestor notabilis':'EN','lemur catta':'EN','daubentonia madagascariensis':'EN','cryptoprocta ferox':'VU','indri indri':'CR','canis lupus':'LC','lycaon pictus':'EN','vulpes lagopus':'LC','vulpes zerda':'LC','hyaena hyaena':'NT','crocuta crocuta':'LC','suricata suricatta':'LC','okapia johnstoni':'EN','equus grevyi':'EN','equus ferus':'EN','oryx dammah':'EN','oryx leucoryx':'VU','addax nasomaculatus':'CR','nanger dama':'CR','gazella dama':'CR','saiga tatarica':'NT','bison bonasus':'NT','bison bison':'NT','alces alces':'LC','rangifer tarandus':'VU','ovibos moschatus':'LC','vicugna vicugna':'LC','capra ibex':'LC','rupicapra rupicapra':'LC','marmota marmota':'LC','castor fiber':'LC','lynx pardinus':'VU','felis silvestris':'LC','caracal caracal':'LC','prionailurus viverrinus':'VU','lutra lutra':'NT','pteronura brasiliensis':'EN','aonyx capensis':'LC','lutrogale perspicillata':'VU','enhydra lutris':'EN','monachus monachus':'VU','pusa caspica':'EN','bradypus variegatus':'LC','choloepus hoffmanni':'LC','myrmecophaga tridactyla':'VU','manis pentadactyla':'CR','tapirus bairdii':'EN','tapirus pinchaque':'EN','tapirus terrestris':'VU','chrysocyon brachyurus':'NT','saguinus oedipus':'CR','ateles geoffroyi':'EN','nasalis larvatus':'EN','rhinopithecus roxellana':'EN','mandrillus sphinx':'VU','mandrillus leucophaeus':'EN','theropithecus gelada':'LC','papio anubis':'LC','macaca mulatta':'LC','macaca sylvanus':'EN','macaca silenus':'EN','beatragus hunteri':'CR','bos gaurus':'VU','bubalus arnee':'EN','bubalus mindorensis':'CR','budorcas taxicolor':'VU','pseudois nayaur':'LC','hemitragus jemlahicus':'NT','nilgiritragus hylocrius':'EN','ovis ammon':'NT','cervus elaphus':'LC','capreolus capreolus':'LC','sus scrofa':'LC','salmo salar':'LC','gadus morhua':'VU','thunnus thynnus':'LC','thunnus albacares':'NT','hucho hucho':'EN','latimeria chalumnae':'CR','anguilla anguilla':'CR','cheilinus undulatus':'EN','falco peregrinus':'LC','falco cherrug':'EN','falco rusticolus':'LC','pavo muticus':'EN','leucopsar rothschildi':'CR','bucorvus leadbeateri':'VU','ciconia ciconia':'LC','ciconia nigra':'LC','geronticus eremita':'EN','pelecanus crispus':'NT','pelecanus occidentalis':'LC','balaeniceps rex':'VU','sagittarius serpentarius':'EN','ardeotis nigriceps':'CR','ardeotis kori':'NT','grus nigricollis':'NT','leucogeranus leucogeranus':'CR','grus leucogeranus':'CR','grus virgo':'LC','anthropoides virgo':'LC','rhea americana':'NT','pitta gurneyi':'EN','gazella dorcas':'VU','struthio camelus':'LC','phoca vitulina':'LC','halichoerus grypus':'LC','manta birostris':'EN','tursiops truncatus':'LC','stenella longirostris':'LC','mirounga leonina':'LC','sula nebouxii':'LC','arctocephalus pusillus':'LC','zalophus wollebaeki':'EN','lycalopex':'LC','canis aureus':'LC','vulpes vulpes':'LC','meles meles':'LC','sciurus vulgaris':'LC','erinaceus europaeus':'NT','lepus europaeus':'LC','lepus timidus':'LC','gulo gulo':'LC','lemmus lemmus':'LC','lagopus lagopus':'LC','lagopus muta':'LC','somateria mollissima':'NT','sterna paradisaea':'LC','alopex lagopus':'LC','aptenodytes forsteri':'NT','okapia':'EN','giraffa':'VU','hydrochoerus hydrochaeris':'LC','cebus capucinus':'LC','cebus albifrons':'LC','alouatta seniculus':'LC','nasua narica':'LC','tamandua':'LC','dasypus novemcinctus':'LC','chinchilla':'EN','puma concolor':'LC','panthera onca':'NT','leopardus pardalis':'LC','panthera uncia':'VU','neofelis nebulosa':'VU','neofelis diardi':'VU','catopuma':'EN','prionailurus bengalensis':'LC','nyctalus':'LC','pteropus giganteus':'LC','rousettus aegyptiacus':'LC','eidolon helvum':'NT','otocyon':'LC','vulpes cana':'LC','vulpes rueppellii':'LC','felis margarita':'LC','hystrix cristata':'LC','paraechinus aethiopicus':'LC','uromastyx':'LC','chamaeleo':'LC','nilssonia':'EN','crocodylus acutus':'VU','crocodylus moreletii':'LC','melanosuchus niger':'LC','caiman yacare':'LC','caiman crocodilus':'LC','ctenosaura':'LC','iguana iguana':'LC','boa imperator':'LC','mugger':'VU','crocodylus palustris':'VU','pelomedusa':'LC'}
DIETS=[ # (name regex, diet text)
(r'whale shark|manta|spinner','Plankton and small fish (filter feeder)'),(r'blue whale|humpback','Krill and small fish (filter feeder)'),(r'sperm whale','Squid and deep-sea fish'),(r'orca','Fish and marine mammals, depending on the population'),
(r'beluga','Fish and invertebrates'),(r'dolphin|porpoise|pilot whale','Fish and squid'),(r'dugong|manatee','Seagrass and other aquatic plants'),(r'great white','Seals, fish and other marine animals'),(r'shark|hammerhead|ray\b','Fish and other marine animals'),
(r'green sea turtle','Seagrass and algae (adults)'),(r'leatherback','Jellyfish'),(r'hawksbill','Sponges'),(r'ridley','Crabs, jellyfish and algae'),
(r'giant panda|red panda','Bamboo'),(r'polar bear','Seals'),(r'koala','Eucalyptus leaves'),(r'sloth','Leaves and fruit'),(r'anteater|pangolin|echidna','Ants and termites'),(r'flamingo','Algae and small crustaceans'),(r'hummingbird|carib|sunbird','Nectar and small insects'),(r'vulture','Carrion'),(r'penguin','Fish, squid and krill'),(r'puffin','Small fish'),
(r'hippopotamus|pygmy hippo','Grasses (hippo) or leaves and fruit (pygmy hippo)'),(r'elephant','Grasses, leaves, bark and fruit'),(r'giraffe','Leaves, mostly acacia'),(r'okapi','Leaves and fruit'),(r'aye-aye','Insect larvae, nuts and fruit'),(r'tarsier','Insects and small animals'),(r'gorilla','Leaves, stems and fruit'),(r'chimpanzee|bonobo','Fruit, leaves and some animal food'),(r'sea otter','Shellfish, sea urchins and crabs'),(r'fruit bat|flying fox','Fruit and nectar'),(r'pipistrelle','Insects'),(r'marine iguana','Algae'),(r'komodo','Carrion and large prey'),(r'king cobra','Other snakes'),(r'poison frog|poison dart','Ants, mites and other tiny invertebrates'),(r'meerkat','Insects, scorpions and small animals'),(r'beaver','Bark, twigs and aquatic plants'),(r'platypus','Aquatic insects, shrimp and worms'),(r'kākāpō|kakapo','Leaves, seeds and fruit'),(r'wolverine','Carrion and prey'),(r'boar|warthog|river hog|babirusa|peccary|\bpig\b|\bhog\b','Plants, roots and some animal food'),(r'maned wolf','Fruit and small animals'),
]
def diet(e):
    t=e['name'].lower()
    for rx,d in DIETS:
        if re.search(rx,t): return d
    a=e['arch']
    return {'cat':'Meat','canid':'Mostly meat, with fruit and carrion at times','hoof':'Plants','pachy':'Plants','raptor':'Meat (prey and carrion)','croc':'Fish, birds and other vertebrates','bear':'Plants, insects and meat','primate':'Mostly fruit, leaves and insects','seal':'Fish and shellfish','whale':'Fish and squid','turtle':'Not yet sourced'}.get(a,'Not yet sourced')
def iucn(e):
    s=e['sci'].lower()
    return IUCN.get(s,IUCN.get(' '.join(s.split()[:2]),''))
def sent(x):
    x=x.strip();return x if x[-1:] in '.!?' else x+'.'
rows=[]
for e in sel:
    tag,place,fact=best(e)
    if place.endswith('.'): place=place[:-1]
    rows.append([e['slug'],e['name'],e['sci'],[b[0] for b in BIOMES].index(e['biome']),e['arch'],sent(tag)+' '+sent(fact)+' Where to look: '+place+'.',iucn(e),diet(e)])
rows.sort(key=lambda r:(r[3],r[1].lower()))
print('iucn sourced',sum(1 for r in rows if r[6]),'of',len(rows),'diet sourced',sum(1 for r in rows if r[7]!='Not yet sourced'))
hdr='/* T8cm: Field Guide Zoo, 500 species in nine biomes. GENERATED by qa/build-zoo-500.py from the 195 country dossiers (notes-*.js wildlife entries, qa/animal-slots.json).\n   Row: [slug, common name, scientific name, biome index, body-plan archetype, plaque (tagline + dossier fact + where to look), IUCN code or "" = Not yet sourced, broad-group diet]. One image per species, named animal-<slug>.\n   IUCN categories are global categories entered from the editor\'s knowledge of the Red List (not re-read live on 1 Dec 2026); blank = Not yet sourced. Diets are broad group-level statements. Biomes are a simplified habitat grouping, not a scientific classification. */\nwindow.LLL_ZOO500={biomes:'+json.dumps([[b[1],b[2]] for b in BIOMES],ensure_ascii=False)+',iucn:{EW:"Extinct in the Wild",CR:"Critically Endangered",EN:"Endangered",VU:"Vulnerable",NT:"Near Threatened",LC:"Least Concern",DD:"Data Deficient"},rows:'+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+'};\n'
open('zoo-500-data.js','w',encoding='utf8').write(hdr)
print(os.path.getsize('zoo-500-data.js'))
print(collections.Counter(r[4] for r in rows))
