/* Builds zoo-500-profile.js (T8cz): a diet for every one of the 500 Field Guide Zoo species, a "weird and wonderful" fact for the oddly named ones, a few conservation statuses the
   editor is confident of, one archetype fix, and a diet for all 269 fossils.
   Diets are BROAD feeding groups written by the editor from general knowledge (not copied from a database); IUCN statuses below are the editor's recall and must be confirmed on iucnredlist.org.
   Anything not covered stays "Not yet sourced". Run from the project root: node qa/build-zoo-profile.js */
const fs = require('fs'), path = require('path');
global.window = global; const root = path.join(__dirname, '..');
const load = f => new Function('window', fs.readFileSync(path.join(root, f), 'utf8'))(global);
load('zoo-500-data.js'); load('zoo-500-t8cv.js'); const Z = window.LLL_ZOO500;
const byName = {}; Z.rows.forEach(r => byName[r[1]] = r[0]);
const D = {
  'African grey parrot': 'Seeds, nuts, fruit and flowers', 'Bali Myna': 'Fruit, seeds and insects', 'Central Fijian Banded Iguana': 'Leaves, flowers and fruit', 'Cuban Amazon': 'Fruit, seeds and flowers',
  'Cuban Painted Snail': 'Algae, fungi and lichens scraped from bark and leaves', 'Cuban Tody': 'Insects and spiders', 'Cuban Tree Frog': 'Insects and other small animals', 'Cuban Trogon (Tocororo)': 'Insects, fruit and small lizards',
  'Fiji Crested Iguana': 'Leaves, flowers and fruit', 'Fiji Ground Frog': 'Insects and other small invertebrates', 'Great Hornbill': 'Fruit (especially figs), with small animals', 'Green Peafowl': 'Seeds, insects and small reptiles',
  'Hyacinth Macaw': 'Palm nuts', 'Keel-billed Toucan': 'Fruit, with insects and small animals', 'Lesser Antillean bullfinch': 'Seeds, fruit and insects', 'Lesser Antillean iguana': 'Leaves, flowers and fruit',
  'Manumea (Tooth-billed Pigeon)': 'Fruit of native forest trees', 'Maʻoma': 'Nectar, fruit and insects (broad group)', 'Monte Iberia Eleuth': 'Insects and other small invertebrates', 'Palawan Peacock-pheasant': 'Fruit, seeds and insects',
  'Palmchat': 'Fruit, flowers and buds', 'Panamanian Golden Frog': 'Small insects such as ants and mites', 'Philippine Cockatoo': 'Seeds, nuts and fruit', 'Ricord’s Iguana': 'Leaves, flowers and fruit', 'Rufous Hornbill': 'Fruit and insects',
  'Samoan Starling': 'Fruit and insects', 'Scarlet Macaw': 'Seeds, nuts and fruit', 'Siamese Fireback': 'Seeds, fruit and insects', 'Silktail': 'Insects and fruit', 'Southern cassowary': 'Fallen fruit, with fungi and small animals',
  'Western Red Colobus': 'Leaves, seeds and fruit', 'Whistling frog': 'Insects and other small invertebrates', 'White-necked Rockfowl': 'Fruit, insects and small animals', 'White-nosed Coati': 'Fruit, invertebrates and small animals',
  'Abyssinian Roller': 'Insects and small reptiles', 'Bengal Florican': 'Insects, seeds and shoots', 'Blue Crane': 'Seeds, grasses and insects', 'Golden-rumped Sengi': 'Insects and other invertebrates', 'Great Bustard': 'Plants, insects and small animals',
  'Great Indian Bustard': 'Insects, seeds and small animals', 'Greater rhea': 'Plants, insects and small animals', 'Kori Bustard': 'Insects, small animals, seeds and gum', 'Lilac-breasted Roller': 'Insects and small reptiles',
  'Ostrich': 'Plants, seeds and insects', 'Secretarybird': 'Snakes, lizards, rodents and insects', 'Solomon Islands skink': 'Leaves and fruit', 'Western Derby Eland': 'Leaves, shoots and fruit', 'Western hartebeest': 'Grasses',
  'Arctic Tern': 'Small fish and krill', 'Common Eider': 'Mussels, crabs and other shellfish', 'Norway Lemming': 'Mosses, sedges and grasses', 'Willow Ptarmigan': 'Willow shoots, buds and berries',
  'Atlantic Bluefin Tuna': 'Fish and squid', 'Atlantic Cod': 'Fish, crustaceans and shellfish', 'Atlantic Salmon': 'Insects when young; fish and krill at sea', 'Black noddy': 'Small fish and squid', 'Blue-footed booby': 'Fish and squid',
  'Brown noddy': 'Small fish and squid', 'Brown pelican': 'Fish', 'Coconut Crab': 'Fruit, coconuts and carrion', 'Crab-plover': 'Crabs', 'European Storm Petrel': 'Plankton and small fish', 'Fiji Petrel': 'Fish and squid',
  'Great Barrier Reef Clownfish': 'Algae, plankton and small crustaceans', 'Great frigatebird': 'Fish and squid, with food stolen from other birds', 'Humphead Wrasse': 'Molluscs, crustaceans and fish', 'Indonesian Coelacanth': 'Fish and squid',
  'Magnificent frigatebird': 'Fish and squid, with food stolen from other birds', 'Oriental sweetlips': 'Crustaceans, worms and small fish', 'Pacific reef heron': 'Fish and crustaceans', 'Queen conch': 'Algae and seagrass',
  'Red Sea Anemonefish': 'Algae and plankton', 'Red-billed Tropicbird': 'Fish and squid', 'Red-footed booby': 'Flying fish and squid', 'Red-tailed tropicbird': 'Fish and squid', "Scopoli's Shearwater": 'Fish and squid',
  'Socotra cormorant': 'Fish', 'Sooty Tern': 'Small fish and squid', 'West Indian Ocean Coelacanth': 'Fish and squid', 'White tern': 'Small fish', 'Yelkouan Shearwater': 'Small fish and squid', 'Yellow-legged Gull': 'Fish, invertebrates, scraps and eggs',
  'Yellowfin tuna': 'Fish, squid and crustaceans', 'Bahama parrot': 'Seeds, fruit and flowers', 'Black Grouse': 'Berries, shoots, buds and insects', 'Blue Chaffinch': 'Seeds and insects', 'Blue Rock Thrush': 'Insects and berries',
  'Brown Trembler': 'Insects and fruit', 'Cape Sugarbird': 'Nectar and insects', 'Crested Porcupine': 'Roots, bulbs, fruit and bark', 'Eurasian hoopoe': 'Insects and their larvae', 'European Badger': 'Earthworms, insects, small animals and fruit',
  'European Ground Squirrel': 'Seeds, plants and insects', 'European hedgehog': 'Insects, worms and slugs', 'Fire Salamander': 'Slugs, worms and insects', 'Green anole': 'Insects and spiders', 'Indian Crested Porcupine': 'Roots, bulbs, fruit and bark',
  'Indian Peafowl': 'Seeds, insects and small reptiles', 'Least Weasel': 'Voles and other small rodents', 'Leopard Snake': 'Rodents, lizards and birds', 'Mascarene swiftlet': 'Flying insects', 'Northern Luzon Giant Cloud Rat': 'Leaves and fruit',
  'Ocellated Turkey': 'Seeds, fruit, leaves and insects', 'Red Squirrel': 'Seeds, nuts, fungi and buds', 'Sable': 'Small mammals, birds, fruit and nuts', 'Saint Lucia warbler': 'Insects', 'Saint Lucia whiptail': 'Insects and fruit',
  'Seychelles Magpie-Robin': 'Insects and small lizards', 'Sicilian Shrew': 'Insects and other invertebrates', 'Speckled Ground Squirrel': 'Seeds, plants and insects', 'São Tomé grosbeak': 'Seeds and fruit', 'Tasmanian Devil': 'Carrion and small to medium animals',
  'Timor python': 'Rodents and birds', 'Western capercaillie': 'Pine needles, berries and shoots', 'Western Whip Snake': 'Lizards and small mammals', 'Wombat': 'Grasses, sedges and roots', 'African Spurred Tortoise': 'Grasses, succulents and flowers',
  'Atlas Day Gecko': 'Insects, nectar and fruit', 'Bahamian rock iguana': 'Leaves, flowers and fruit', 'Bengal Monitor': 'Insects, eggs and small animals', 'Bobak Marmot': 'Grasses and herbs', 'Cuban Rock Iguana': 'Leaves, flowers and fruit',
  'Deathstalker Scorpion': 'Insects and other arthropods', 'Desert hedgehog': 'Insects and small animals', 'Desert monitor': 'Lizards, insects and small mammals', 'Egyptian Cobra': 'Rodents, birds, toads and other snakes',
  'Egyptian Mongoose': 'Rodents, reptiles, birds and eggs', 'El Hierro Giant Lizard': 'Plants and insects', 'Houbara bustard': 'Seeds, shoots and insects', 'Lesser Egyptian jerboa': 'Seeds, roots and insects', 'Mediterranean Chameleon': 'Insects',
  'Moroccan Spiny-Tailed Lizard': 'Plants, mostly', 'North African hedgehog': 'Insects', 'Ornate day gecko': 'Insects, nectar and fruit', 'Red Kangaroo': 'Grasses and shrubs', 'Rock Hyrax': 'Grasses, leaves and fruit',
  'Russian Tortoise': 'Grasses, flowers and leaves', 'Sacred Scarab': 'Dung', 'Sociable Lapwing': 'Insects', 'Spiny-tailed Lizard': 'Plants, with some insects', 'Alpine Chough': 'Insects, berries and scraps',
  'Alpine Marmot': 'Grasses, flowers and herbs', 'Alpine Salamander': 'Insects, worms and snails', 'Andean Cock-of-the-rock': 'Fruit, with some insects', 'Black-necked Crane': 'Roots, tubers, grain and small animals',
  'Himalayan Monal': 'Roots, tubers, seeds and insects', "Ludlow's Bhutan Glory": 'Leaves as a caterpillar; nectar as an adult butterfly', 'Marmot': 'Grasses and herbs', 'Mountain Hare': 'Grasses, heather and shoots',
  'Resplendent Quetzal': 'Fruit (wild avocados), with small animals', 'Rock partridge': 'Seeds, shoots and insects', 'Rock Ptarmigan': 'Buds, shoots and berries', 'Satyr Tragopan': 'Leaves, seeds and fruit', 'Tatra marmot': 'Grasses and herbs',
  'Tibetan snowcock': 'Grasses, seeds and shoots', 'African jacana': 'Insects and seeds', 'Aquatic Warbler': 'Insects and spiders', 'Black crowned crane': 'Seeds, insects and small animals', 'Black stork': 'Fish, amphibians and insects',
  'Brown Trout': 'Insects, crustaceans and small fish', 'Common Crane': 'Seeds, plants and insects', 'Cuban Gar (Manjuarí)': 'Fish', 'Dalmatian Pelican': 'Fish', 'Danube Salmon (Huchen)': 'Fish', 'Egyptian Goose': 'Grasses, seeds and leaves',
  'Eurasian otter': 'Fish and crustaceans', 'European pond turtle': 'Insects, tadpoles, fish and plants', 'Giant Otter': 'Fish', 'Green anaconda': 'Mammals, birds and reptiles', 'Grey Crowned Crane': 'Seeds, insects and small animals',
  'Hilsa': 'Plankton, algae and small crustaceans', 'Hoatzin': 'Leaves', 'Masked Finfoot': 'Fish, insects and crustaceans', 'Mekong Giant Catfish': 'Algae and plants (adults)', 'Northern bald ibis': 'Insects, lizards and small animals',
  'Northern River Terrapin': 'Aquatic plants and fruit', 'Philippine Sailfin Lizard': 'Fruit, flowers and insects', 'Pyrenean Desman': 'Aquatic insect larvae and crustaceans', 'Scarlet Ibis': 'Crustaceans and insects',
  'Shoebill': 'Fish (especially lungfish) and amphibians', 'Siamese Fighting Fish': 'Insects, larvae and zooplankton', 'Siberian Crane': 'Roots and tubers, with fish and insects', 'Sinarapan': 'Zooplankton', 'Smooth-coated Otter': 'Fish and crabs',
  'Spoon-billed Sandpiper': 'Insects, crustaceans and seeds', 'São Tomé ibis': 'Insects, worms and crustaceans', 'Western Swamphen': 'Aquatic plants, shoots and eggs', 'White Stork': 'Insects, frogs and small mammals', 'White-bellied Heron': 'Fish',
  'Whooper Swan': 'Aquatic plants and grasses', 'Bahama hutia': 'Bark, leaves and fruit', 'Cuban Solenodon': 'Insects, worms and small animals', "Desmarest's Hutia": 'Bark, leaves and fruit', 'Fijian Monkey-faced Bat': 'Fruit',
  'Hispaniolan Hutia': 'Bark, leaves and fruit', 'Hispaniolan Solenodon': 'Insects, worms and small animals', 'Jamaican Hutia': 'Bark, leaves and fruit', 'Laotian Rock Rat (Kha-nyou)': 'Seeds, leaves and grasses', 'Olm': 'Tiny crustaceans, snails and worms'
};
const W = {
  'Babirusa': 'Its upper tusks grow up through the skin of the snout and curl back toward its forehead.',
  'Bongo': 'Both sexes carry spiralled horns, and the white stripes on the chestnut coat break up its outline in dappled forest light.',
  'Hoatzin': 'Chicks have two claws on each wing for climbing back into the nest, and the adult ferments leaves in its crop, which gives it a manure-like smell.',
  'Olm': 'This blind cave salamander can go about a decade without food and may live for around a century.',
  'Aye-aye': 'It taps hollow branches with a very thin middle finger, listens for grubs, and hooks them out.',
  'Kākāpō': 'The heaviest parrot in the world cannot fly, and males make deep booming calls to attract females.',
  'Sinarapan': 'It is among the smallest fish in the world, only about a centimetre long.',
  'Pyrenean Desman': 'Its long, flexible, trunk-like snout works as a snorkel and a feeler when it hunts underwater.',
  'Cuban Solenodon': 'It is one of the few mammals with venomous saliva, delivered along grooves in its teeth.',
  'Hispaniolan Solenodon': 'It is one of the few mammals with venomous saliva, delivered along grooves in its teeth.',
  'Saola': 'Nicknamed the Asian unicorn, it was only described by scientists in 1992.',
  'Takin': 'It looks like a cross between a musk ox and a gnu, and an oily secretion helps its coat shed rain.',
  'Fossa': "Madagascar's largest land predator is a cat-like relative of the mongooses.",
  'Palmchat': 'It is the only member of its bird family, and many pairs share one huge communal stick nest.',
  'Shoebill': 'Its huge shoe-shaped bill is used to catch lungfish, and the bird can stand motionless for hours.',
  'Secretarybird': 'It hunts on foot, stamping on snakes and other prey with its long legs.',
  'Gelada': 'It is the only living primate that eats mostly grass, and it has a bare red chest patch.',
  'Kipunji': 'This monkey was first seen by scientists in 2003 and formally described in 2005.',
  'Laotian Rock Rat (Kha-nyou)': 'Known from a meat market in 2005, it turned out to belong to a family thought extinct for millions of years.',
  'Sword-billed Hummingbird': 'It is the only bird whose bill is longer than its body, not counting the tail.',
  'Andean Cock-of-the-rock': 'Males gather at display grounds (leks) to show off bright orange crests.',
  'Panamanian Golden Frog': 'It waves its hands to signal to other frogs, and it is now extinct in the wild.',
  'Kihansi Spray Toad': 'It gives birth to live toadlets instead of laying eggs, and it is extinct in the wild.',
  'Platypus': 'Males carry venom spurs on their back legs, and the bill can sense electric fields.',
  'Chinese Pangolin': 'Its scales are made of keratin, the same material as fingernails.',
  'West Indian Ocean Coelacanth': 'It was thought extinct for about 66 million years until a living one was caught in 1938.',
  'Indonesian Coelacanth': 'It belongs to a lineage once known only from fossils until a living one was caught in 1938.',
  'Humphead Wrasse': 'It can live for decades, grows a bump on its forehead, and some females change into males.',
  'Whale Shark': 'It is the largest fish in the sea, a filter feeder with a spot pattern as individual as a fingerprint.',
  'Sea Otter': 'It wraps itself in kelp while resting so it does not drift away.',
  'Beluga Whale': "Its chirps and whistles earned it the nickname 'canary of the sea'.",
  'Mandrill': 'It is the largest monkey, and its red-and-blue face brightens when it is excited.',
  'Proboscis Monkey': 'The male’s large nose helps amplify his calls, and these monkeys swim well.',
  'Brown-throated Sloth': 'Algae grow in its fur, adding a green tint that helps camouflage it.',
  'Tasmanian Devil': 'Its bite is among the strongest for a mammal of its size, and its screams can be heard far away.',
  'Wombat': 'It produces cube-shaped droppings.',
  'Koala': 'Its fingerprints are so close to human ones that they can be hard to tell apart under a microscope.',
  'Hilsa': 'It swims from the sea up rivers to spawn and is the national fish of Bangladesh.',
  'Mekong Giant Catfish': 'It is one of the largest freshwater fish, reaching about three metres.',
  'Sacred Scarab': 'Dung beetles roll dung into balls and some species steer by the Milky Way.',
  'Deathstalker Scorpion': 'Its venom contains a peptide, chlorotoxin, that researchers study for medicine.',
  'Coconut Crab': 'It is the largest land-living arthropod and can crack open coconuts with its claws.',
  'Queen conch': 'It has eyes on stalks that poke out of its shell.',
  'Great frigatebird': 'Males inflate a bright red throat pouch to attract a mate.',
  'Magnificent frigatebird': 'Males inflate a bright red throat pouch to attract a mate.',
  'Blue-footed booby': 'Its foot colour reflects its health, and males show them off in courtship.',
  'Atlantic Puffin': 'It can hold several small fish crossways in its bill, helped by backward-pointing spines on its tongue.',
  'Arctic Tern': 'It makes the longest migration of any animal, roughly 70,000 km each year.',
  'Walrus': 'Its tusks help it haul out onto ice, and its whiskers feel for clams on the sea floor.',
  'Wolverine': 'It can crunch through frozen carcasses and bones with its strong jaws.',
  'Muskox': 'Its soft underwool, qiviut, is much warmer than sheep’s wool.',
  'Pronghorn': 'It is the fastest land animal in North America and sheds the outer sheaths of its horns every year.',
  'Springbok': "It 'pronks', bounding stiff-legged high into the air.",
  'Cheetah': 'It can reach about 100 km/h in a few seconds.',
  'Komodo Dragon': 'It has venom glands in its lower jaw and the heaviest body of any living lizard.',
  'Giraffe': 'It has the same number of neck bones as a human: seven, each hugely long.',
  'Ostrich': 'It has the largest eyes of any land animal.',
  'Meerkat': 'Group members take turns as sentries, standing on their hind legs to watch for danger.',
  'Fennec fox': 'Its huge ears help it lose heat in the desert and hear prey underground.',
  'Dromedary Camel': 'It can drink a great deal of water at once without harm.',
  'Spotted Hyena': 'Females lead the clan and are larger than males.',
  'Giant Panda': 'It uses an enlarged wrist bone like a thumb to grip bamboo.',
  'Red Panda': 'It is not closely related to the giant panda but also has a false thumb for gripping bamboo.',
  'Vicuña': 'Its fine wool is among the most prized in the world, and its front teeth never stop growing.',
  'Hippopotamus': "It secretes a red-orange fluid sometimes called 'blood sweat' that acts as a sunscreen.",
  'Sun Bear': 'It has the longest tongue of any bear, used to reach honey and insects.',
  'Giant Anteater': 'Its tongue is about 60 cm long and flicks in and out many times a second.',
  'Gharial': 'Adult males grow a bulb called a ghara on the end of the snout.',
  'Philippine Tarsier': 'Each eye is about as large as its brain.',
  'Philippine Flying Lemur': 'It is not a lemur and cannot truly fly, but it glides long distances between trees.',
  "Kitti's Hog-nosed Bat": 'Also called the bumblebee bat, it is among the smallest mammals in the world.',
  'Egyptian Fruit Bat': 'It is one of the few fruit bats that echolocates, and it does so with tongue clicks.',
  'Golden-crowned Flying Fox': 'It is among the largest bats, with a wingspan that can approach 1.7 m.',
  'Cuban Gar (Manjuarí)': 'It belongs to an ancient lineage of armoured fish that has changed little over a very long time.',
  'Danube Salmon (Huchen)': 'It is one of the largest members of the salmon family and can grow over a metre long.',
  'Golden-rumped Sengi': 'Sengis, or elephant shrews, are not shrews at all; they are more closely related to elephants and manatees.',
  'Manumea (Tooth-billed Pigeon)': 'Its bill has tooth-like notches, and it is related to the extinct dodo.',
  'Drill': 'A close relative of the mandrill, it is one of Africa’s most endangered primates.',
  'Dhole': 'This Asian wild dog whistles to keep its pack together instead of howling.',
  'Alpine Ibex': 'Its horns can grow longer than 90 cm in males and mark their age in yearly rings.',
  'Bharal': "Also called the blue sheep, it sits between sheep and goats, and its slate-grey coat can show a bluish sheen.",
  'Hirola': 'It is the only surviving member of its genus.',
  'Giant Otter': 'It lives in noisy family groups and has a throat patch that is unique to each animal.'
};
const NAME_ALIAS = { 'Sword-billed Hummingbird': 'Sword-billed Hummingbird' };
const ST = { 'Giraffe': 'VU', 'Patas monkey': 'LC', 'Coconut Crab': 'DD', 'Arabian tahr': 'CR', 'Armenian mouflon': 'VU', 'Nurse shark': 'VU' };
const out = { diet: {}, weird: {}, status: {}, statusSrc: {}, arch: { 'western-red-colobus': 'primate' }, fossilDiet: {} };
const missing = [];
for (const [n, v] of Object.entries(D)) { if (!byName[n]) { missing.push('diet:' + n); continue; } out.diet[byName[n]] = v; }
for (const [n, v] of Object.entries(W)) { if (!byName[n]) { missing.push('weird:' + n); continue; } out.weird[byName[n]] = v; }
for (const [n, v] of Object.entries(ST)) { if (!byName[n]) { missing.push('status:' + n); continue; } out.status[byName[n]] = v; }
/* T8cz research pass (7 Dec 2026): statuses read from each species' Wikipedia page, which quotes IUCN 3.1 */
if (fs.existsSync(path.join(root, 'qa/research/iucn-found.txt'))) for (const l of fs.readFileSync(path.join(root, 'qa/research/iucn-found.txt'), 'utf8').split('\n')) { if (!l || l[0] === '#') continue; const [slug, code, src] = l.split('|'); out.status[slug] = code; out.statusSrc[slug] = src; }
/* fossils: diet from body plan and group, written by the editor; inferred from anatomy and relatives, not observed */
const s = fs.readFileSync(path.join(root, 'data.js'), 'utf8'); const F = new Function('window', s + ';return FOSSILS')(global);
load('fossil-sprites.js'); const kind = f => window.LLL_FOSSIL_SPRITE.kind(f);
const FD = { theropod: 'Carnivore (meat)', raptor: 'Carnivore (meat)', runner: 'Omnivore (plants, small animals and eggs, inferred)', sauropod: 'Herbivore (leaves and twigs)', ceratopsian: 'Herbivore (ferns, cycads and low plants)', stegosaur: 'Herbivore (low plants)', ankylosaur: 'Herbivore (low plants)', hadrosaur: 'Herbivore (leaves, twigs and seeds)', pachy: 'Herbivore (plants)', avian: 'Insects, small animals and seeds (inferred)', pterosaur: 'Carnivore (fish and small animals)', swimmer: 'Carnivore (fish and squid)', plesiosaur: 'Carnivore (fish and squid)', mosasaur: 'Carnivore (fish, shellfish and marine reptiles)', turtle: 'Omnivore (shellfish, jellyfish and plants, inferred)', whale: 'Carnivore (fish and squid)', cat: 'Carnivore (large mammals)', proboscid: 'Herbivore (leaves, grasses and bark)', armoured: 'Herbivore (plants)', sloth: 'Herbivore (leaves)', hoof: 'Herbivore (plants)', small: 'Omnivore (insects, seeds and small animals, inferred)', sail: 'Carnivore (small animals)', therapsid: 'Carnivore (small animals and insects, inferred)', snake: 'Carnivore (small animals)', croc: 'Carnivore (fish and land animals)', lizard: 'Carnivore (small animals)', fishy: 'Carnivore (small fish and invertebrates, inferred)', chordate: 'Filter feeder (tiny particles, inferred)', shark: 'Carnivore (fish and shellfish)', edestus: 'Carnivore (fish and shellfish)', skull: 'Omnivore (plants, fruit and some meat)', foot: 'Not applicable (trace fossil: footprints)', trilobite: 'Scavenger and deposit feeder (small animals and organic mud, inferred)', arthropod: 'Carnivore or scavenger (inferred)', anomalocaris: 'Carnivore (soft-bodied animals)', worm: 'Deposit feeder (organic mud, inferred)', ediacaran: 'Absorbed nutrients (feeding is poorly understood)', plant: 'Photosynthesis (makes its own food from sunlight)', bigbird: 'Carnivore (small animals)' };
const FO = { spinosaurus: 'Carnivore (mostly fish)', 'tyrannosaurus-rex': 'Carnivore (meat and carrion)', 'deinonychus': 'Carnivore (meat)', 'oviraptor': 'Omnivore (eggs, plants and small animals, inferred)', 'compsognathus': 'Carnivore (small lizards and insects)', 'microraptor': 'Carnivore (small animals and fish, inferred)', 'archaeopteryx': 'Insects and small animals (inferred)', 'ichthyosaurus': 'Carnivore (fish and squid)', 'megalodon': 'Carnivore (whales and large fish)', 'otodus-megalodon': 'Carnivore (whales and large fish)', 'smilodon': 'Carnivore (large mammals)', 'woolly-mammoth': 'Herbivore (grasses and sedges)', 'helicoprion': 'Carnivore (soft-bodied prey, inferred)' };
F.forEach(f => { const k = kind(f); out.fossilDiet[f.id] = FO[f.id] || FD[k] || 'Not yet sourced'; });
/* T24 guard: never overwrite research. Values already in zoo-500-profile.js (the T23 sourced diets, dietSrc and any
   Wikidata/Firecrawl overrides) win over what this script generates; keys and sections it does not know are kept,
   and the file's existing header comment (which records those sources) is kept as written. */
let HEAD = null;
{ const fp = path.join(root, 'zoo-500-profile.js');
  if (fs.existsSync(fp) && !process.env.ZOO_PROFILE_RESET) {
    const txt = fs.readFileSync(fp, 'utf8'); const g = {}; new Function('window', txt)(g); const old = g.LLL_ZOO_PROFILE || {};
    HEAD = txt.slice(0, txt.indexOf('window.LLL_ZOO_PROFILE='));
    let kept = 0;
    for (const sec of Object.keys(old)) { out[sec] = out[sec] || {}; for (const [k, v] of Object.entries(old[sec])) { if (v === 'Not yet sourced' && out[sec][k] && out[sec][k] !== 'Not yet sourced') continue; if (out[sec][k] !== v) kept++; out[sec][k] = v; } }
    console.log('guard: kept', kept, 'existing research values');
  } }
if (HEAD !== null) fs.writeFileSync(path.join(root, 'zoo-500-profile.js'), HEAD + 'window.LLL_ZOO_PROFILE=' + JSON.stringify(out) + ';\n'); else fs.writeFileSync(path.join(root, 'zoo-500-profile.js'), '/* T8cz: broad diets (all 500 species and 269 fossils), weird-and-wonderful facts, a few conservation statuses and one archetype fix. Written by the editor from general knowledge via qa/build-zoo-profile.js; statuses must be confirmed on iucnredlist.org; fossil diets are inferred from body plan and relatives. */\nwindow.LLL_ZOO_PROFILE=' + JSON.stringify(out) + ';\n');
const left = Z.rows.filter(r => r[7] === 'Not yet sourced' && !out.diet[r[0]]).map(r => r[1]);
console.log('diet entries', Object.keys(out.diet).length, 'weird', Object.keys(out.weird).length, 'status', Object.keys(out.status).length, 'fossil diets', Object.keys(out.fossilDiet).length, 'fossil unknown', Object.values(out.fossilDiet).filter(x => x === 'Not yet sourced').length);
console.log('species still without a diet:', left.length, left.join('; ')); console.log('names not found:', missing.join('; '));
