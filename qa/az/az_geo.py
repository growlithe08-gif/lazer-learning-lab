# Region macros and name -> range rules (T8dl). Ranges are broad, from the animal's name, family or breed origin; they are not range maps.
M = {
 'EAF':'KE TZ UG RW BI ET SS SO DJ ER', 'SAF':'ZA ZW ZM BW NA MZ AO MW LS SZ', 'WAF':'SN GM GN SL LR CI GH TG BJ NG ML BF NE GW', 'CAF':'CM GA CG CD CF GQ TD', 'NAF':'MA DZ TN LY EG MR EH SD', 'MG':'MG',
 'ME':'SA AE OM YE IQ SY JO IL LB IR TR KW QA', 'SAS':'IN NP BD LK PK BT', 'SEA':'TH VN LA KH MM MY ID PH SG BN', 'EAS':'CN JP KR KP MN TW', 'CAS':'KZ UZ TM KG TJ AF', 'RU':'RU',
 'EUW':'GB IE FR ES PT DE NL BE LU CH AT IT', 'EUN':'NO SE FI DK IS', 'EUE':'PL CZ SK HU RO BG UA BY LT LV EE RS HR SI BA AL MK GR ME', 'NAM':'US CA MX', 'CAM':'GT BZ SV HN NI CR PA', 'CAR':'CU JM HT DO BS',
 'SAM':'BR AR CL PE CO VE EC BO PY UY GY SR', 'AMZ':'BR PE CO EC BO VE GY SR', 'AUS':'AU', 'NZ':'NZ', 'PNG':'PG', 'PAC':'FJ SB VU NC',
}
M['SSA'] = ' '.join([M['EAF'], M['SAF'], M['WAF'], M['CAF']])
M['AFR'] = ' '.join([M['SSA'], M['NAF'], M['MG']])
M['EUR'] = ' '.join([M['EUW'], M['EUN'], M['EUE']])
M['ASIA'] = ' '.join([M['ME'], M['SAS'], M['SEA'], M['EAS'], M['CAS'], M['RU']])
M['TROPAS'] = ' '.join([M['SAS'], M['SEA'], 'CN'])
M['CENAM'] = ' '.join([M['CAM'], 'MX'])
M['LATAM'] = ' '.join([M['SAM'], M['CAM'], 'MX', M['CAR']])
M['AMERICAS'] = ' '.join([M['NAM'], M['CAM'], M['SAM'], M['CAR']])
M['SAFR'] = M['SAF']
M['OCEANIA'] = 'AU NZ PG FJ SB VU NC'
M['NORTH'] = 'US CA RU NO SE FI IS GL'
M['POLAR'] = 'US CA RU NO GL IS'
M['SOUTHPOLE'] = 'AQ AR CL AU NZ ZA FK'
M['TEMPNH'] = 'US CA GB FR DE ES IT PL RU CN JP KR'
M['WORLD'] = ' '.join([M['AFR'], M['ASIA'], M['EUR'], M['AMERICAS'], M['OCEANIA']])
M['EEU'] = M['EUE']
M['MED'] = 'ES FR IT GR TR MA DZ TN LY EG IL LB SY CY HR AL PT'
M['SAHEL'] = 'SN ML BF NE TD SD ER ET SO'
M['ARID'] = 'US MX MA DZ TN LY EG SD SA AE OM YE IR IQ NA BW AU CN MN KZ'

import re
def macro(s):
    out = []
    for tok in s.replace('+', ' ').split():
        out.extend(M[tok].split() if tok in M else [tok])
    seen = set(); r = []
    for c in out:
        if c not in seen: seen.add(c); r.append(c)
    return r

# (regex on lowercase name, macro string). First match wins. Used for wild species and for breed origins.
G = []
G2 = []
def g2(rx, m): G2.append((re.compile(rx), m))
def g(rx, m): G.append((re.compile(rx), m))
import re

# ---- breed origins (dog, cat, chicken, cattle, goat, horse) ----
g(r'german|doberman|rottweiler|weimaraner|dachshund|boxer\b|great dane|schnauzer|pinscher|leonberger|hovawart|eurasier|spitz.*german|kooikerhond|bavarian|dachsbracke|drever', 'DE')
g(r'dutch|dutch shepherd|keeshond|schapendoes|stabyhoun|netherland', 'NL')
g(r'belgian|brussels|bouvier|groenendael|laekenois|tervuren|malinois|flanders', 'BE')
g(r'french|beauceron|briard|berger|braque|picardy|epagneul|coton|bichon|petit basset|poitevin|frenchton', 'FR')
g(r'swiss|bernese|saint bernard|appenzeller|entlebucher|berger blanc', 'CH')
g(r'italian|cane corso|neapolitan|bolognese|spinone|bracco|volpino|lagotto|maremma|bergamasco|\bsapsali\b|fila$', 'IT')
g(r'spanish|ibizan|podenco|galgo|pyrenean mastiff|mallorca|andalusian', 'ES')
g(r'portuguese|estrela|podengo', 'PT')
g(r'english|british|bulldog$|bull terrier|staffordshire|cocker spaniel|springer|setter|pointer$|foxhound|beagle|whippet|greyhound|airedale|bedlington|border terrier|border collie|bearded collie|collie|cavalier|clumber|field spaniel|sussex|jack russell|parson|norfolk|norwich|lakeland|manchester|yorkshire|devon rex|british timber|tamaskan|lurcher|old english|otterhound|plymouth|orpington|dorking|cornish|leghorn|hamburg|polish chicken|houdan|buff orpington|lineback|highland|longhorn|welsh|corgi|scottish|skye|westie|west highland|cairn|dandie|sealyham|silky|australian silky', 'GB')
g(r'irish|kerry blue|glen of imaal|wolfhound', 'IE')
g(r'norwegian|buhund|elkhound|lundehund|nova scotia', 'NO')
g(r'swedish|vallhund|lapphund|norrbotten|swedish elkhound|danish swedish', 'SE')
g(r'finnish|lapponian|finnish spitz', 'FI')
g(r'danish|broholmer|dansk', 'DK')
g(r'icelandic', 'IS')
g(r'polish|tatra', 'PL')
g(r'cesky|czech|czechoslovakian', 'CZ')
g(r'croatian|dalmatian|tornjak|sarplaninac|kuvasz|komondor|\bpuli\b|\bpumi\b|\bmudi\b|vizsla|wirehaired vizsla|transylvanian', 'HR HU')
g(r'slovak|cuvac', 'SK')
g(r'russian|laika|moscow|caucasian|samoyed|siberian|yakutian', 'RU')
g(r'japanese|akita|shiba|shikoku|kishu|kai ken|hokkaido|tosa|chin\b|ainu|onagadori|yokohama|bantam|koi\b|ayam', 'JP')
g(r'chinese|shar-pei|chow|pekingese|shih tzu|lhasa|tibetan|pug$|crested|paddlefish', 'CN')
g(r'korean|jindo', 'KR')
g(r'thai|ridgeback.*thai|khao manee|siamese|burmese$|birman', 'TH')
g(r'afghan|saluki|persian|azawakh', 'AF IR')
g(r'turkish|anatolian|kangal|akbash|turkish angora|angora', 'TR')
g(r'armenian|gampr', 'AM')
g(r'egyptian|mau|abyssinian', 'EG ET')
g(r'canaan|israel', 'IL')
g(r'rhodesian', 'ZW')
g(r'boerboel|nguni|afrikaner', 'ZA')
g(r'basenji', 'CD')
g(r'mexican|xoloitz|chihuahua|chi chi|teacup chihuahua', 'MX')
g(r'brazilian|fila brasileiro|nelore', 'BR')
g(r'argentine|dogo argentino', 'AR')
g(r'peruvian|inca orchid', 'PE')
g(r'canadian|newfoundland|labrador|chinook|nova scotia|landseer', 'CA')
g(r'australian|aussie|kelpie|koolie|huntaway|tenterfield|labradoodle', 'AU')
g(r'new zealand|huntaway', 'NZ')
g(r'american|alaskan|husky|malamute|boston|chesapeake|boykin|catahoula|carolina|plott|redbone|bluetick|coonhound|treeing|texas|rat terrier|feist|blue lacy|black mouth|mountain cur|pit bull|pitbull|pug.*bull|toy fox|teddy roosevelt|maine coon|sphynx|ragdoll|snowshoe|lykoi|beefalo|senepol|rhode island|new hampshire|wyandotte|jersey', 'US')
g(r'maltese', 'MT')
g(r'cuba|cuban', 'CU')

# ---- wild animals, specific first ----
g(r'african (bush )?elephant|forest elephant', 'SSA')
g(r'asian elephant|indian elephant|sri lankan elephant|sumatran elephant|borneo elephant', 'SAS SEA CN')
g(r'sri lankan', 'LK'); g(r'sumatran', 'ID'); g(r'borneo|bornean', 'MY ID BN'); g(r'javan|java\b', 'ID'); g(r'balinese|bali\b', 'ID')
g(r'giant panda|red panda', 'CN NP IN')
g(r'amur leopard|siberian tiger|amur', 'RU CN KP')
g(r'bengal tiger', 'IN BD NP BT'); g(r'indochinese tiger', 'TH MM LA VN KH'); g(r'malayan tiger|malayan', 'MY'); g(r'south china tiger', 'CN'); g(r'sumatran tiger', 'ID')
g(r'snow leopard|markhor|takin|saola', 'CN NP IN BT MN KZ KG TJ PK AF'); g(r'bhutan', 'BT'); g(r'sichuan', 'CN')
g(r'komodo', 'ID'); g(r'tasmanian|thylacine|devil$', 'AU'); g(r'galapagos', 'EC'); g(r'madagascar|lemur|aye-aye|indri|fossa|tenrec|brookesia', 'MG')
g(r'kangaroo|wallaby|koala|wombat|quokka|quoll|bilby|dingo|emu\b|platypus|echidna|kookaburra|cassowary|lyrebird|numbat|bandicoot|pademelon|potoroo|cuscus|sugar glider|taipan|death adder|tiger snake|brown snake|redback|mulga|woma|carpet python|diamond python|thorny devil|frilled lizard|lace monitor|bearded dragon|budgerigar|gouldian|galah|cockatoo|corella|lorikeet|kowari|dunnart|bluetongue|leichhardt|australorp|kelpie|firehawk|fairy-wren|tawny frogmouth|ocellated|bogong|christmas beetle|australian|aussie|oenpelli|amethystine|arafura', 'AU')
g(r'tree kangaroo|bird of paradise|cassowary', 'PG AU ID')
g(r'kiwi|kakapo|kea\b|tuatara|weta|new zealand|takahe', 'NZ')
g(r'galah', 'AU')
g(r'vicuña|llama|alpaca|guanaco|chinchilla|spectacled bear|andean|condor.*andean', 'PE BO CL AR EC CO')
g(r'amazon|piranha|arapaima|pink dolphin|anaconda|capybara|harpy eagle|poison dart|giant otter|macaw|toucan|sloth|jaguar$|tapir|howler|spider monkey|squirrel monkey|capuchin|marmoset|tamarin|uakari|saki|golden lion|emerald tree boa|bushmaster|brazilian|pygmy marmoset', 'AMZ')
g(r'golden lion tamarin|atlantic forest', 'BR')
g(r'hyacinth macaw|maned wolf|giant armadillo|giant anteater|pantanal', 'BR BO PY AR')
g(r'galapagos|marine iguana|blue-footed', 'EC')
g(r'caribbean|jamaican|cuban|antiguan|hispaniola|puerto rican|bahamas', 'CAR')
g(r'jamaican', 'JM'); g(r'antiguan', 'AG'); g(r'cuban', 'CU')
g(r'quetzal|resplendent', 'CAM MX'); g(r'harlequin|red-eyed tree frog|glass frog|poison dart|keel-billed|jaguarundi|margay|kinkajou|olingo|tamandua|howler|coati', 'CENAM AMZ')
g(r'mexican|axolotl|tarahumara', 'MX'); g(r'texas|oklahoma', 'US'); g(r'arizona|sonoran|gila|saguaro|cactus|kit fox|roadrunner|desert tortoise|mojave|sidewinder|bark scorpion', 'US MX')
g(r'florida|everglades|alligator|manatee|american crocodile', 'US'); g(r'california', 'US MX'); g(r'hawaiian|hawaii|nene|monk seal|\bio\b', 'US')
g(r'alaskan|grizzly|kodiak|caribou|moose|muskox|polar bear|bowhead|walrus|arctic|ptarmigan|lemming|snowy owl|musk ox', 'POLAR')
g(r'arctic fox|arctic hare|arctic wolf|arctic char|arctic tern', 'POLAR')
g(r'antarctic|emperor penguin|adelie|adélie|chinstrap|gentoo|leopard seal|crabeater|weddell|krill|elephant seal', 'SOUTHPOLE')
g(r'king penguin|rockhopper|macaroni|royal penguin', 'AR CL AU NZ FK')
g(r'african penguin', 'ZA NA'); g(r'humboldt|galapagos penguin', 'PE CL EC'); g(r'magellanic', 'AR CL FK'); g(r'little penguin|fairy penguin', 'AU NZ'); g(r'yellow-eyed penguin', 'NZ')
g2(r'north american|northern american|\bnorth america', 'US CA MX'); g2(r'canada|canadian', 'CA'); g2(r'rocky mountain|cougar|mountain lion|puma|bighorn|pronghorn|bobcat|american|eastern|western|northern|southern|virginia|carolina|mississippi|great plains|plains|prairie|appalachian|ozark|pacific|atlantic salmon|great lakes|chesapeake|new england|louisiana|georgia|north carolina', 'US')
g2(r'eurasian|european|common european|palearctic|siberian|baikal', 'EUR RU CN'); g2(r'british|uk\b|england|scottish|irish', 'GB IE')
g(r'alpine|alps|chamois|ibex|edelweiss|marmot', 'FR CH IT AT DE SI'); g(r'pyrenean', 'ES FR'); g(r'iberian|iberia', 'ES PT'); g(r'balkan', 'RS BG MK AL GR HR'); g(r'apennine|marsican', 'IT'); g(r'carpathian', 'RO PL SK UA')
g(r'mediterranean', 'MED'); g(r'baltic', 'LT LV EE'); g(r'arabian', 'SA AE OM YE'); g(r'persian|iranian', 'IR'); g(r'indian|india|bengal|ganges|sri lanka', 'IN'); g(r'nepal', 'NP'); g(r'himalayan', 'NP BT IN CN PK')
g2(r'chinese|china|yangtze|sichuan', 'CN'); g2(r'japanese|japan', 'JP'); g2(r'korean', 'KR'); g2(r'taiwan', 'TW'); g2(r'mongolian|mongol|gobi|bactrian|przewalski', 'MN CN'); g2(r'tibetan|tibet', 'CN NP BT IN'); g2(r'siberian', 'RU')
g(r'philippine|filipino|tarsier|tamaraw', 'PH'); g(r'indonesia|komodo|babirusa|anoa|bornean|borneo|sumatran|javan|celebes|sulawesi|bali\b', 'ID'); g(r'malaysian|malayan|proboscis', 'MY ID BN'); g(r'thai', 'TH'); g(r'burmese|myanmar', 'MM'); g(r'vietnamese|vietnam|saola', 'VN LA'); g(r'cambodia|khmer', 'KH')
g(r'gharial|ganges', 'IN NP'); g(r'komodo|monitor', 'ID')
g(r'gorilla|chimpanzee|bonobo|okapi|mandrill|drill|forest elephant|bongo|colobus|de brazza', 'CAF')
g(r'mountain gorilla|eastern gorilla|eastern lowland|cross river', 'CD RW UG NG CM'); g(r'western (lowland )?gorilla', 'CM CG GA CF GQ'); g(r'bonobo', 'CD'); g(r'okapi', 'CD')
g(r'serengeti|savanna|wildebeest|zebra|giraffe|hartebeest|impala|eland|kudu|nyala|gazelle|springbok|oryx|addax|waterbuck|warthog|hyena|cheetah|serval|caracal|meerkat|aardvark|aardwolf|bat-eared|secretary|ostrich|oxpecker|hippopotamus|rhinoceros|white rhino|black rhino|lion$|leopard$|african|congo|nile|sahara|sahel|kalahari|namib|zambezi|okavango|kenyan|ugandan|ethiopian|egyptian|moroccan|tanzanian|sudan|zulu|cape\b|natal|rift', 'SSA')
g(r'nile|egyptian|sahara', 'EG SD SS UG ET'); g(r'ethiopian|abyssinian|gelada', 'ET'); g(r'kenyan|kenya', 'KE'); g(r'namib|kalahari', 'NA BW ZA'); g(r'cape\b|south african', 'ZA'); g(r'moroccan', 'MA')
g2(r'indian|rajasthan|bengal', 'IN'); g2(r'sri lankan', 'LK')
g(r'sea otter|steller|kelp', 'US CA RU JP'); g(r'gray whale|grey whale', 'US CA MX RU JP')
g(r'caiman|giant river otter|yacare', 'BR BO PY AR'); g(r'orinoco', 'CO VE'); g(r'bolivian', 'BO'); g(r'chilean', 'CL'); g(r'argentin|patagon', 'AR CL'); g(r'guyana|guiana', 'GY SR'); g(r'ecuador', 'EC'); g(r'colombian', 'CO'); g(r'venezuel', 'VE'); g(r'peru', 'PE'); g(r'brazil', 'BR'); g(r'caribbean', 'CAR')
g(r'siberian|east siberian|west siberian', 'RU'); g(r'turkestan|central asian', 'CAS'); g(r'persian gulf|arabian', 'SA AE OM')
g(r'madagascar|malagasy', 'MG')
g(r'japan|jap\.', 'JP')

# category defaults for names with no geographic hint (where a worldwide or widespread range is accurate)
DEFWORLD = {'dog','dogx','catb','chick','cattle','goat','sheep','horse','pet','rabbit'}

# ---- tier 3: family- and group-level ranges, used only when no species rule matched (approximate) ----
GX = []
def gx(rx, m): GX.append((re.compile(rx), m))
# generic names: truly worldwide groups
gx(r'^(fish|bird|insect|insects|snake|spider|ant|bee|wasp|beetle|butterfly|moth|caterpillar|fly|mosquito|housefly|flea|tick|cockroach|termite|earthworm|worm|slug|snail|crab|shrimp|lizard|frog|toad|tree frog|salamander|turtle|tortoise|rat|mouse|bat|owl|hawk|eagle|falcon|vulture|duck|goose|heron|stork|crane|kingfisher|woodpecker|thrush|warbler|finch|flycatcher|sparrow|swallow|pigeon|seagull|shark|whale|dolphin|seal|otter|squirrel|rabbit|hare|deer|fox|bear|monkey|ape|cat|dog|horse|cow|pig|goat|sheep|chicken|rodents|insect)s?$', 'WORLD')
gx(r'^(bear|ape)$', 'WORLD')
# North American birds and reptiles by family word
gx(r'warbler|tanager|grosbeak|vireo|towhee|junco|bunting|bobolink|dickcissel|meadowlark|cowbird|grackle|oriole|chickadee|titmouse|kinglet|gnatcatcher|catbird|waxwing|redstart|ovenbird|yellowthroat|blue jay|bluebird|cardinal|flicker|sapsucker|kingbird|phoebe|killdeer|roadrunner|bobwhite|ruby-throated|rufous hummingbird|anna|costa', 'US CA MX')
gx(r'rattlesnake|copperhead|cottonmouth|moccasin|massasauga|cantil|cascabel|kingsnake|garter snake|hognose|bullsnake|gopher snake|racer|coachwhip|rat snake|ribbon snake|water snake|indigo snake|milk snake|mud snake|pine snake|ground snake|night snake|queen snake|worm snake|earth snake|green snake|sharp-tailed|rim rock|kirtland|coral snake', 'US MX')
gx(r'prairie dog|ground squirrel|chipmunk|woodrat|cactus mouse|deer mouse|gopher\b|fox squirrel|flying squirrel|groundhog|woodchuck|muskrat|mountain beaver|kangaroo rat|pocket', 'US CA MX')
gx(r'eastern|western|southern|northern|texas|florida|arizona|california', 'US')
# Africa
gx(r'cobra|mamba|puff adder|gaboon|boomslang|night adder|rinkhals|bush viper|horned adder|peringuey|rhino viper|rock python|mole snake|egg-eater|collett|twig snake|congo snake|savanna|savannah|warthog|oryx|dik-dik|oribi|klipspringer|hartebeest|nilgai', 'SSA')
gx(r'cobra', 'SAS SEA CN')
gx(r'banded krait|krait|russel|monocled|mamushi|habu|tree viper|pit viper|bamboo viper|asian|saw-scaled|carpet viper|sand viper|spider-tailed', 'ASIA')
gx(r'sea snake', 'IN LK TH VN ID PH AU JP')
gx(r'fer-de-lance|lancehead|urutu|yarara|bushmaster|eyelash viper|jararaca|rainbow boa|emerald tree boa|tree boa|anaconda', 'AMZ')
gx(r'mexican', 'MX'); gx(r'caribbean|cuban|jamaican|hispaniolan', 'CAR')
gx(r'boa constrictor|red tail boa|imG boa|moonglow|lipstick|dumeril|rosy boa|rubber boa', 'AMZ MX CAM')
gx(r'dumeril|dwarf boa|viper boa|madagascar', 'MG')
gx(r'ball python|royal python', 'WAF CAF')
gx(r'python|boelen|bredl|carpet python|timor|savu|oenpelli|olive python|bismarck|woma|children|spotted python|pygmy python|green tree python|black-headed|blood python|sunbeam|boiga|burmese|reticulated|indian python', 'SEA AU PNG')
gx(r'tarantula|skeleton|mexican fireleg|brazilian|chilean|cobalt blue|gooty|orange baboon|pumpkin patch|pink toed|purple tarantula|curly hair', 'AMZ MX')
gx(r'black widow|false widow|redback|huntsman|wolf spider|jumping spider|orb weaver|garden spider|barn spider|crab spider|trapdoor|hobo|yellow sac|house spider|writing spider|grass spider|fishing spider|diving bell|woodlouse spider', 'WORLD')
gx(r'scorpion|camel spider', 'ARID')
gx(r'cockroach|termite|earwig|cricket|grasshopper|locust|katydid|mantis|stick insect|weta', 'WORLD')
gx(r'ladybug|ladybird|dung beetle|stag beetle|click beetle|ground beetle|rove beetle|carrion beetle|soldier beetle|darkling|flour beetle|carpet beetle|larder beetle|furniture beetle|powderpost|bark beetle|weevil|scarab|longhorn|jewel beetle|blister beetle|firefly|glowworm', 'WORLD')
gx(r'goliath beetle|hercules beetle|titan beetle|atlas beetle|elephant beetle|rhino beetle', 'AMZ CAF SEA')
gx(r'japanese beetle', 'JP US'); gx(r'colorado|potato beetle', 'US')
gx(r'monarch', 'US CA MX'); gx(r'ulysses', 'AU PG ID'); gx(r'morpho', 'AMZ MX'); gx(r'swallowtail|fritillary|white butterfly|admiral|peacock butterfly|purple emperor|painted lady', 'EUR NAM RU')
gx(r'atlas moth|hercules moth', 'SEA AU PNG'); gx(r'luna moth|polyphemus|cecropia|io moth|imperial moth|tussock|puss|saddleback|tomato hornworm|tent caterpillar|hickory|woolly bear', 'US CA'); gx(r'gypsy|spongy|winter moth|clothes moth|peppered moth|codling|diamondback|wax moth|indianmeal|dried fruit|cabbage moth|pink bollworm|corn earworm|armyworm|box tree', 'WORLD')
gx(r'bumblebee|mining bee|mason bee|leafcutter|honey bee|honey bees|furrow|squash bee|carpenter|wool carder|flower bee|blue orchard', 'WORLD'); gx(r'hornet', 'EUR ASIA'); gx(r'yellowjacket|paper wasp', 'US CA EUR')
gx(r'mosquito|gnat|housefly|blowfly|horsefly|fruit fl|robber fl|tsetse|midge|no see', 'WORLD'); gx(r'tsetse', 'SSA')
gx(r'aphid|lanternfly|cicada|treehopper|mealybug|water bug|assassin bug|lace bug|bed bug|kissing bug|dobsonfly|mayfly|dragonfly|pond skater', 'WORLD')
gx(r'centipede|millipede|woodlouse|isopod', 'WORLD')
# amphibians
gx(r'frog|toad', 'WORLD'); gx(r'natterjack|common frog|common toad|edible frog|marsh frog|pool frog|fire-bellied|spadefoot', 'EUR'); gx(r'green tree frog|gray tree frog|leopard frog|bullfrog|wood frog|american toad|oak toad|oregon spotted|wyoming toad|green frog|spotted frog', 'US CA')
gx(r'darwin|sehuencas|holy cross|desert rain frog', 'CL AR BO'); gx(r'marine toad|cane toad', 'AMZ MX CAM AU'); gx(r'mantella', 'MG'); gx(r'turtle frog', 'AU'); gx(r'striped rocket', 'AU')
gx(r'salamander|newt|hellbender|mudpuppy|olm', 'US EUR CN JP')
# lizards
gx(r'iguana|anole|basilisk|horned lizard|whiptail|collared', 'MX CAM AMZ US'); gx(r'gecko|skink|agama|monitor|chameleon', 'WORLD'); gx(r'tokay', 'IN BD TH VN ID PH'); gx(r'leopard gecko', 'AF PK IN IR'); gx(r'uromastyx|spiny-tailed', 'NAF ME'); gx(r'water dragon', 'TH VN CN AU'); gx(r'slow worm|sand lizard|glass lizard', 'EUR US'); gx(r'blue iguana|knight anole|virgin islands', 'CAR')
# fish
gx(r'catfish|carp|goldfish|koi|bream|roach|tench|barb|danio|loach|gourami|betta|cichlid|tetra|guppy|molly|platy|oscar|discus|pleco|arowana|arapaima|piranha', 'WORLD')
gx(r'trout|salmon|char\b|grayling|whitefish|pike|walleye|perch|bass|bluegill|crappie|sunfish|pickerel|muskellunge|muskie|sturgeon|paddlefish|gar\b|bowfin|shiner|drum', 'US CA')
gx(r'tuna|mackerel|marlin|sailfish|swordfish|wahoo|barracuda|snapper|grouper|trevally|jack|pompano|amberjack|cobia|tarpon|bonefish|mullet|wrasse|parrotfish|damselfish|surgeon|tang|triggerfish|angelfish|butterflyfish|lionfish|stonefish|scorpion fish|moray|clownfish|seahorse|pipefish|puffer|boxfish|goby|blenny|flounder|halibut|cod|haddock|pollock|herring|sardine|anchov', 'WORLD')
gx(r'shark|ray\b|stingray|skate|sawfish|manta|chimaera|dogfish', 'WORLD')
gx(r'eel|lamprey|hagfish', 'WORLD')
# marine invertebrates
gx(r'jellyfish|octopus|squid|cuttlefish|nautilus|crab|lobster|shrimp|prawn|krill|barnacle|starfish|sea urchin|sand dollar|sea anemone|coral|sponge|oyster|clam|scallop|mussel|cockle|snail|slug|nudibranch|leech', 'WORLD')
# birds
gx(r'penguin', 'SOUTHPOLE'); gx(r'albatross|petrel|shearwater|skua|booby|frigatebird|tropicbird|gull|tern\b|puffin|cormorant|pelican|loon|grebe', 'WORLD')
gx(r'eagle|hawk|falcon|kite|harrier|buzzard|vulture|osprey|kestrel|goshawk|sparrowhawk|owl', 'WORLD')
gx(r'heron|egret|stork|crane|ibis|spoonbill|flamingo|jacana|sandpiper|plover|avocet|moorhen|gallinule|coot', 'WORLD')
gx(r'duck|goose|geese|swan|merganser|eider|mallard|gadwall|pintail|canvasback|scaup|goldeneye|teal', 'WORLD')
gx(r'parrot|macaw|cockatoo|conure|parakeet|lorikeet|cockatiel|budgerigar|lovebird', 'AMZ AU')
gx(r'toucan|toucanet|barbet|quetzal|kiskadee|umbrellabird|cotinga|coquette|tamarin', 'AMZ CAM'); gx(r'hornbill|bee-eater|turaco|oxpecker|weaver|quelea|baya', 'SSA SAS SEA'); gx(r'thrush|nightingale|robin|dunnock|goldcrest|treecreeper|nuthatch|tit\b|yellowhammer|bullfinch|goldfinch|linnet|starling|jay\b|raven|crow|magpie|jackdaw|swallow|sparrow|finch|wren|woodpecker|pigeon|dove|partridge|pheasant|grouse|quail|turkey|cuckoo|hoopoe|ortolan', 'EUR RU CN')
gx(r'kingfisher|kookaburra', 'WORLD'); gx(r'hummingbird', 'AMERICAS'); gx(r'tanager', 'AMERICAS'); gx(r'flycatcher', 'WORLD')
# mammals
gx(r'monkey|macaque|baboon|gibbon|loris|langur|douc|bush baby', 'SSA SAS SEA CN'); gx(r'ape\b', 'SSA SEA'); gx(r'lemur|indri|aye-aye', 'MG')
gx(r'deer|elk|moose|muntjac|sambar|sika|musk deer|roe|red deer|fallow|reindeer', 'EUR RU CN US CA'); gx(r'bison|buffalo', 'US CA IN AF'); gx(r'antelope|gazelle|dik-dik|oribi|klipspringer|hartebeest|saiga|urial|goral|takin|kouprey', 'SSA ASIA'); gx(r'pig\b|boar|peccary', 'EUR ASIA AMERICAS')
gx(r'squirrel|chipmunk|marmot|beaver|porcupine|vole|lemming|dormouse|jerboa|agouti|cane rat|bamboo rat|palm rat|zokor|spalax|gopher|nutria|norway rat|rat\b|mouse|rodents|squirrels', 'WORLD')
gx(r'otter|badger|marten|fisher|weasel|stoat|ermine|polecat|skunk|wolverine|mink', 'WORLD'); gx(r'raccoon|coati|kinkajou|olingo', 'AMERICAS'); gx(r'civet|binturong', 'SEA SAS CN'); gx(r'genet|hyrax|mongoose|meerkat|hyena|aardwolf', 'SSA')
gx(r'fox|wolf|jackal|coyote|dingo|dhole|bush dog', 'WORLD'); gx(r'lynx|wildcat|serval|caracal|ocelot|margay|kodkod|jaguarundi|pallas|fishing cat|sand cat|leopard cat|fossa', 'WORLD')
gx(r'wolf|lynx', 'NORTH'); gx(r'mongoose', 'SSA SAS')
gx(r'seal|sea lion|walrus|fur seal', 'WORLD'); gx(r'whale|dolphin|porpoise|narwhal|beluga|vaquita|orca', 'WORLD'); gx(r'dugong', 'AU ID PH IN'); gx(r'manatee', 'US MX BR CM')
gx(r'shrew|mole|hedgehog|tenrec|pangolin|aardvark|elephant shrew', 'WORLD'); gx(r'sloth|armadillo|anteater', 'AMZ CAM')
gx(r'wolf', 'WORLD')
# domesticates and breeds
gx(r'chihuahua|corgi', 'MX GB'); gx(r'husky|malamute|laika|samoyed|spitz', 'RU US CA NO'); gx(r'terrier', 'GB IE'); gx(r'hound|beagle|bloodhound', 'GB FR'); gx(r'spaniel|retriever|setter|pointer', 'GB')
gx(r'goat|sheep|cattle|cow|horse|donkey|chicken|pig|ox\b|zebu|water buffalo', 'WORLD'); gx(r'ferret|rabbit|hamster|guinea pig|gerbil|chinchilla|fancy mouse', 'WORLD')
