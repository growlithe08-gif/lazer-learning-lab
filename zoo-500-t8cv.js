/* T8cv: four more biomes, species re-homing, archetype fixes and truer markings for the Field Guide Zoo. Loaded after zoo-500-data.js and before zoo-500.js.
   Biomes are a simplified habitat grouping, not a scientific classification. */
(function () {
  var Z = window.LLL_ZOO500; if (!Z || Z.t8cv) return; Z.t8cv = 1;
  Z.biomes.push(['Temperate Grasslands & Steppe', '🌾'], ['Boreal Forest & Taiga', '🌲'], ['Mediterranean Scrub', '🫒'], ['Freshwater Rivers & Lakes', '🏞️']);
  var S = 9, B = 10, M = 11, F = 12, mv = {};
  function put(bi, list) { list.split(' ').forEach(function (s) { mv[s] = bi; }); }
  put(S, 'american-bison bengal-florican blackbuck great-bustard great-indian-bustard greater-rhea maned-wolf pronghorn bobak-marmot corsac-fox houbara-bustard kulan pallas-s-cat przewalski-s-horse saiga-antelope sociable-lapwing steppe-eagle goitered-gazelle european-ground-squirrel speckled-ground-squirrel eastern-imperial-eagle');
  put(B, 'moose brown-bear wolverine sable siberian-tiger western-capercaillie black-grouse forest-reindeer reindeer least-weasel red-squirrel eurasian-eagle-owl northern-raven willow-ptarmigan gyrfalcon');
  put(M, 'iberian-lynx balkan-lynx barbary-macaque spanish-imperial-eagle eleonora-s-falcon eurasian-hoopoe leopard-snake western-whip-snake mediterranean-chameleon sicilian-shrew iberian-wolf crested-porcupine golden-jackal blue-rock-thrush cape-sugarbird persian-fallow-deer armenian-mouflon iberian-ibex');
  put(F, 'amazon-river-dolphin bolivian-river-dolphin ganges-river-dolphin irrawaddy-dolphin baikal-seal beaver eurasian-beaver eurasian-otter giant-otter smooth-coated-otter brown-trout danube-salmon-huchen hilsa mekong-giant-catfish siamese-fighting-fish sinarapan gharial northern-river-terrapin european-pond-turtle cuban-gar-manjuari platypus pyrenean-desman hippopotamus pygmy-hippopotamus atlantic-salmon whooper-swan');
  var ar = { 'western-chimpanzee': 'primate', 'western-lowland-gorilla': 'primate', 'springbok': 'hoof', 'dorcas-gazelle': 'hoof', 'western-derby-eland': 'hoof', 'western-hartebeest': 'hoof', 'takin': 'hoof', 'caribbean-reef-shark': 'shark', 'whale-shark': 'shark', 'caribbean-spiny-lobster': 'bug', 'pallas-s-cat': 'cat', 'giant-panda': 'bear', 'egyptian-mongoose': 'small', 'yelkouan-shearwater': 'bird', 'irrawaddy-dolphin': 'whale' };
  Z.rows.forEach(function (r) { if (mv[r[0]] !== undefined) r[3] = mv[r[0]]; if (ar[r[0]]) r[4] = ar[r[0]]; });
  window.LLL_ZOO500_TILES = [['#b9b25a', '#82803a'], ['#2f6b57', '#1c4638'], ['#a58f4e', '#756533'], ['#3b8fc4', '#1f5f8f']];
  window.LLL_ZOO500_MARKS = [
    [/lynx|bobcat|caracal/i, ['#c99a5a', '#2a1a0c', 'spots']], [/pallas/i, ['#b8b0a0', '#4a463e', 'stripes']], [/siberian tiger|amur/i, ['#e8a24a', '#2a1608', 'stripes']],
    [/moose/i, ['#4a3426', '#2a1c14', '']], [/brown bear|grizzly/i, ['#6b4426', '#3a2314', '']], [/wolverine/i, ['#3d2c20', '#c8a870', '']], [/sable\b/i, ['#3a2a1e', '#d8b27a', '']], [/bison/i, ['#4a3222', '#2a1c12', '']],
    [/przewalski|kulan|wild ass|onager/i, ['#c8a066', '#3a2a1c', '']], [/saiga/i, ['#d3b27a', '#8a6c3c', '']], [/pronghorn/i, ['#c88a4a', '#f4f0e6', '']], [/blackbuck/i, ['#4a3426', '#f4f0e6', '']], [/mouflon|ibex|argali/i, ['#8a5a36', '#e8dcc4', '']],
    [/capercaillie|black grouse/i, ['#2a2f3a', '#7a2a2a', '']], [/bustard/i, ['#b8905a', '#f2ece0', 'spots']], [/hoopoe/i, ['#e0a060', '#1c1c1c', 'bands']], [/blue rock thrush/i, ['#4a6a9a', '#2a3a5a', '']], [/steppe eagle|imperial eagle/i, ['#5a3f26', '#c8a050', '']],
    [/red squirrel/i, ['#c4561c', '#f4ece0', '']], [/ground squirrel|marmot/i, ['#a8895a', '#6e5a3a', 'spots']], [/least weasel/i, ['#a8703c', '#f4ece0', '']], [/eagle-owl|eagle owl/i, ['#a8783a', '#2a1c10', 'spots']], [/raven/i, ['#1a1c24', '#3a3f55', '']], [/gyrfalcon/i, ['#d8d8d4', '#5a5a5e', 'spots']],
    [/whale shark/i, ['#5a7a9a', '#f4f4f0', 'spots']], [/reef shark|hammerhead/i, ['#7a8a96', '#3a4650', '']], [/dolphin/i, ['#8a9aab', '#d8e0e8', '']], [/seal\b/i, ['#8a8478', '#3a3630', 'spots']],
    [/hippopotamus/i, ['#8a7482', '#4a3a46', '']], [/beaver/i, ['#6b4426', '#2a1c14', '']], [/otter/i, ['#6a4a30', '#d8c8a8', '']], [/platypus/i, ['#6a4e38', '#d8a24a', '']], [/gharial|crocodile|alligator/i, ['#7a8a4c', '#3a4422', '']],
    [/brown trout/i, ['#a88a52', '#c43c2c', 'spots']], [/salmon|huchen|hilsa/i, ['#a8b4c0', '#4a5660', '']], [/siamese fighting|betta/i, ['#c4243c', '#6a1224', '']], [/catfish/i, ['#7a8288', '#3a4046', '']],
    [/chimpanzee|gorilla/i, ['#2e2622', '#8a6a4a', '']], [/macaque/i, ['#a8895a', '#e0c898', '']], [/chameleon/i, ['#7aa23c', '#3a5a1c', 'spots']], [/springbok/i, ['#c89a5a', '#f4f0e6', 'bands']], [/gazelle/i, ['#c8a066', '#f4f0e6', 'bands']], [/eland|hartebeest|sable antelope/i, ['#9a6a3c', '#2a1c10', '']],
    [/porcupine/i, ['#3a322c', '#f0ece0', 'bands']], [/mongoose/i, ['#8a7a64', '#4a4034', '']], [/jackal/i, ['#c8a05a', '#5a4020', '']], [/maned wolf/i, ['#d27a36', '#1c1612', '']], [/shearwater/i, ['#2a2f3a', '#f4f4f0', '']], [/lobster/i, ['#b4452c', '#7a2a18', 'spots']],
    [/sugarbird/i, ['#8a6a3a', '#c8a040', '']], [/leopard snake|whip snake/i, ['#a8a070', '#3a3622', 'spots']], [/takin/i, ['#b8944a', '#4a3a1c', '']]
  ];
})();
