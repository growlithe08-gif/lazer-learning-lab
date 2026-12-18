/* Michelin section data (SEED). Tallies on the Michelin page are COMPUTED from the restaurants listed here, so adding a
   restaurant with its chef updates the chef ranking by itself. This is a starter set, not the whole guide: check every
   star count against guide.michelin.com before publishing, and set asOf to the guide year you checked.
   Restaurant: id, name, city, country, coords [lat,lng], chef (id), stars 0-3, status[] (any of 'bib','selected','green',
   'fork'), forkSpoon (1-5 or null), opened, history, signature[], editorial ratings {food,price,ambience,service} 1-5 or null.
   Chef: id, name, born, nationality, bio, shows[{title,role,note}], judge[] (competitions or panels they have judged),
   other[{restaurant,note}] for past or other venues not in the list. Ratings left null show as "not rated yet". */
window.MICHELIN_META = { asOf: 'all 33 curated restaurants individually checked on 28 October 2026 against their latest published Guide editions (New York 2025; other regions 2026); selected sample, not a worldwide inventory', statuses: {
  bib: 'Bib Gourmand', selected: 'Selected', green: 'Green Star', fork: 'Fork and Spoon' } };
window.MICHELIN_CHEFS = [
 { id:'ramsay', name:'Gordon Ramsay', born:'Johnstone, Scotland, 1966', nationality:'British', bio:'Trained under Albert Roux, Marco Pierre White and Guy Savoy. His Chelsea flagship has held three stars since 2001.', shows:[{title:'MasterChef (US)',role:'Judge'},{title:"Hell's Kitchen",role:'Host'},{title:'Kitchen Nightmares',role:'Host'}], judge:['MasterChef (US)'] },
 { id:'ripert', name:'Eric Ripert', born:'Antibes, France, 1965', nationality:'French-American', bio:'Chef and co-owner of Le Bernardin in New York, famous for seafood and a long friendship with Anthony Bourdain.', shows:[{title:'Avec Eric',role:'Host'},{title:'Top Chef',role:'Guest judge'}], judge:['Top Chef (guest)'] },
 { id:'bottura', name:'Massimo Bottura', born:'Modena, Italy, 1962', nationality:'Italian', bio:'Chef of Osteria Francescana, founder of the Food for Soul food-waste project.', shows:[{title:"Chef's Table",role:'Featured chef',note:'Season 1'}], judge:[] },
 { id:'colagreco', name:'Mauro Colagreco', born:'La Plata, Argentina, 1976', nationality:'Argentine-Italian', bio:'Runs Mirazur on the French-Italian border, known for a garden-led menu.', shows:[], judge:[] },
 { id:'humm', name:'Daniel Humm', born:'Strengelbach, Switzerland, 1976', nationality:'Swiss-American', bio:'Chef of Eleven Madison Park, which moved to a plant-based menu in 2021.', shows:[], judge:[] },
 { id:'keller', name:'Thomas Keller', born:'Oceanside, California, 1955', nationality:'American', bio:'Founder of The French Laundry in Yountville and Per Se in New York.', shows:[], judge:[] },
 { id:'kofoed', name:'Rasmus Kofoed', born:'Denmark, 1974', nationality:'Danish', bio:'Chef of Geranium in Copenhagen; won the Bocuse d\'Or in 2011.', shows:[], judge:['Bocuse d\'Or (winner 2011)'] },
 { id:'passard', name:'Alain Passard', born:'La Guerche-de-Bretagne, France, 1956', nationality:'French', bio:'Chef of Arpège in Paris, who moved the menu toward vegetables from his own farms.', shows:[], judge:[] },
 { id:'royer', name:'Julien Royer', born:'Cantal, France', nationality:'French', bio:'Chef-owner of Odette in Singapore.', shows:[], judge:[] },
 { id:'roux', name:'Alain Roux', born:'', nationality:'British-French', bio:'Chef-patron of The Waterside Inn, taking over from his father Michel Roux.', shows:[], judge:[] },
 { id:'smyth', name:'Clare Smyth', born:'County Antrim, Northern Ireland, 1978', nationality:'British', bio:'Former chef-patron at Restaurant Gordon Ramsay; opened Core in Notting Hill in 2017.', shows:[], judge:[] },
 { id:'jayfai', name:'Supinya "Jay Fai" Junsuta', born:'Bangkok, Thailand', nationality:'Thai', bio:'Street-food chef, known for crab omelette cooked over charcoal behind protective goggles.', shows:[{title:'Street Food: Asia',role:'Featured chef'}], judge:[] },
 { id:'ducasse', name:'Alain Ducasse', nationality:'French-Monégasque', bio:'Runs a worldwide restaurant group; his Dorchester restaurant in London and Le Louis XV in Monaco are both three-star.', shows:[], judge:[] },
 { id:'rogan', name:'Simon Rogan', nationality:'British', bio:'Chef-owner of L\'Enclume in Cartmel, Cumbria, built around produce from his own farm.', shows:[], judge:[] },
 { id:'graham', name:'Brett Graham', nationality:'Australian', bio:'Chef-patron of The Ledbury in Notting Hill, London.', shows:[], judge:[] },
 { id:'blumenthal', name:'Heston Blumenthal', nationality:'British', bio:'Founder of The Fat Duck in Bray, known for experimental, science-led cooking.', shows:[{title:'In Search of Perfection',role:'Presenter'}], judge:[] },
 { id:'birchall', name:'Mark Birchall', nationality:'British', bio:'Chef-owner of Moor Hall in Aughton, Lancashire.', shows:[], judge:[] },
 { id:'gagnaire', name:'Pierre Gagnaire', nationality:'French', bio:'French chef behind The Lecture Room & Library at Sketch in London.', shows:[], judge:[] },
 { id:'alleno', name:'Yannick Alléno', nationality:'French', bio:'Chef of Alléno Paris au Pavillon Ledoyen.', shows:[], judge:[] },
 { id:'kobayashi', name:'Kei Kobayashi', nationality:'Japanese', bio:'Japanese chef cooking French cuisine at Kei in Paris.', shows:[], judge:[] },
 { id:'cruz', name:'Jordi Cruz', nationality:'Spanish', bio:'Chef of ABaC in Barcelona.', shows:[], judge:[] },
 { id:'subijana', name:'Pedro Subijana', nationality:'Spanish', bio:'Chef of Akelaŕe in San Sebastián.', shows:[], judge:[] },
 { id:'bradley', name:'William Bradley', nationality:'American', bio:'Chef of Addison in San Diego.', shows:[], judge:[] },
 { id:'perbellini', name:'Giancarlo Perbellini', nationality:'Italian', bio:'Chef of Casa Perbellini 12 Apostoli in Verona.', shows:[], judge:[] },
 { id:'cannavacciuolo', name:'Antonino Cannavacciuolo', nationality:'Italian', bio:'Chef of Villa Crespi at Lake Orta.', shows:[], judge:[] },
 { id:'ros', name:'Ana Roš', nationality:'Slovenian', bio:'Chef of Hiša Franko in Kobarid, Slovenia.', shows:[{title:"Chef's Table",role:'Featured chef',note:'Season 2'}], judge:[] },
 { id:'kang', name:'Mingoo Kang', nationality:'South Korean', bio:'Chef of Mingles in Seoul.', shows:[], judge:[] },
 { id:'tanate', name:'Nelson Tanate', nationality:'', bio:'Chef at De Librije in Zwolle, the Netherlands.', shows:[], judge:[] },
 { id:'norregaard', name:'Nicolai Nørregaard', nationality:'Danish', bio:'Chef of Kadeau Copenhagen.', shows:[], judge:[] },
 { id:'souza', name:'Luiz Filipe Souza', nationality:'Brazilian', bio:'Chef of Evvai in São Paulo.', shows:[], judge:[] },
 { id:'ralston', name:'Ivan Ralston', nationality:'Brazilian', bio:'Chef of Tuju in São Paulo.', shows:[], judge:[] }
];
window.MICHELIN_RESTAURANTS = [
 { id:'ramsay-chelsea', name:'Restaurant Gordon Ramsay', city:'London', country:'United Kingdom', coords:[51.4849,-0.1627], chef:'ramsay', stars:3, status:[], forkSpoon:null, opened:'1998', history:'Opened on Royal Hospital Road in 1998 and awarded its third star in 2001.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'bernardin', name:'Le Bernardin', city:'New York', country:'United States', coords:[40.7616,-73.9819], chef:'ripert', stars:3, status:[], forkSpoon:null, opened:'1986 (New York)', history:'A seafood restaurant founded by Gilbert and Maguy Le Coze; Eric Ripert became chef in 1994.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'francescana', name:'Osteria Francescana', city:'Modena', country:'Italy', coords:[44.6476,10.9253], chef:'bottura', stars:3, status:[], forkSpoon:null, opened:'1995', history:'Opened in 1995 in a small Modena street; known for reinterpreting Emilian classics.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'mirazur', name:'Mirazur', city:'Menton', country:'France', coords:[43.7848,7.5062], chef:'colagreco', stars:3, status:[], forkSpoon:null, opened:'2006', history:'Opened by Mauro Colagreco in 2006 on a hillside above the sea at Menton.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'emp', name:'Eleven Madison Park', city:'New York', country:'United States', coords:[40.7416,-73.9872], chef:'humm', stars:3, status:[], forkSpoon:null, opened:'1998', history:'Opened by Danny Meyer in 1998 in an Art Deco building facing Madison Square Park.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'frenchlaundry', name:'The French Laundry', city:'Yountville', country:'United States', coords:[38.4048,-122.3647], chef:'keller', stars:3, status:[], forkSpoon:null, opened:'1994 (Keller)', history:'Housed in a former steam laundry; Thomas Keller bought it in 1994.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'geranium', name:'Geranium', city:'Copenhagen', country:'Denmark', coords:[55.7026,12.5714], chef:'kofoed', stars:3, status:[], forkSpoon:null, opened:'2007', history:'On the eighth floor of Parken stadium; serves a meat-free menu.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'arpege', name:'Arpège', city:'Paris', country:'France', coords:[48.8564,2.3149], chef:'passard', stars:3, status:[], forkSpoon:null, opened:'1986', history:'Alain Passard took over L\'Archestrate in 1986 and renamed it Arpège.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'odette', name:'Odette', city:'Singapore', country:'Singapore', coords:[1.2905,103.8515], chef:'royer', stars:3, status:[], forkSpoon:null, opened:'2015', history:'In the National Gallery Singapore; named after chef Royer\'s grandmother.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'waterside', name:'The Waterside Inn', city:'Bray', country:'United Kingdom', coords:[51.5069,-0.7036], chef:'roux', stars:3, status:[], forkSpoon:null, opened:'1972', history:'Opened by Michel and Albert Roux on the Thames; its three stars have been held since 1985.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'core', name:'Core by Clare Smyth', city:'London', country:'United Kingdom', coords:[51.5113,-0.2005], chef:'smyth', stars:3, status:[], forkSpoon:null, opened:'2017', history:'Opened in Notting Hill in 2017 and earned three stars in 2021.', ratings:{food:null,price:null,ambience:null,service:null} },
 { id:'jayfai', name:'Raan Jay Fai', city:'Bangkok', country:'Thailand', coords:[13.7547,100.5055], chef:'jayfai', stars:1, status:[], forkSpoon:null, opened:'', history:'A street-food shophouse that received a star in the first Bangkok guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'louisxv', name:'Le Louis XV – Alain Ducasse à l\'Hôtel de Paris', city:'Monaco', country:'Monaco', coords:[43.7392,7.4276], chef:'ducasse', stars:3, status:[], forkSpoon:null, opened:'', history:'Alain Ducasse opened it in 1987 in the Hôtel de Paris, Monte-Carlo.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'ducasse-dorchester', name:'Alain Ducasse at The Dorchester', city:'London', country:'United Kingdom', coords:[51.5072,-0.1527], chef:'ducasse', stars:3, status:[], forkSpoon:null, opened:'', history:'Inside The Dorchester hotel on Park Lane.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'enclume', name:'L\'Enclume', city:'Cartmel', country:'United Kingdom', coords:[54.201,-2.9503], chef:'rogan', stars:3, status:[], forkSpoon:null, opened:'', history:'Simon Rogan\'s restaurant in a former smithy in Cartmel, Cumbria.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'roganic-hk', name:'Roganic', city:'Hong Kong', country:'China (Hong Kong)', chef:'rogan', stars:1, status:['green'], forkSpoon:null, opened:'', history:'Simon Rogan\'s Hong Kong restaurant: one MICHELIN Star plus a separate Green Star in the 2026 guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'ledbury', name:'The Ledbury', city:'London', country:'United Kingdom', coords:[51.515,-0.2005], chef:'graham', stars:3, status:[], forkSpoon:null, opened:'', history:'Brett Graham\'s restaurant on Ledbury Road, Notting Hill.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'fatduck', name:'The Fat Duck', city:'Bray', country:'United Kingdom', coords:[51.5083,-0.7036], chef:'blumenthal', stars:3, status:[], forkSpoon:null, opened:'1995', history:'Heston Blumenthal opened it in Bray in 1995.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'moorhall', name:'Moor Hall', city:'Aughton', country:'United Kingdom', chef:'birchall', stars:3, status:[], forkSpoon:null, opened:'', history:'A restaurant with rooms in Aughton, Lancashire; joined the three-star list in the 2026 guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'sketch', name:'Sketch (The Lecture Room & Library)', city:'London', country:'United Kingdom', coords:[51.5126,-0.1424], chef:'gagnaire', stars:3, status:[], forkSpoon:null, opened:'', history:'The first-floor restaurant at Sketch, Conduit Street.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'ledoyen', name:'Alléno Paris au Pavillon Ledoyen', city:'Paris', country:'France', coords:[48.8663,2.3125], chef:'alleno', stars:3, status:[], forkSpoon:null, opened:'', history:'In the Pavillon Ledoyen on the Champs-Élysées gardens.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'kei', name:'Kei', city:'Paris', country:'France', chef:'kobayashi', stars:3, status:[], forkSpoon:null, opened:'', history:'Kei Kobayashi\'s restaurant near the Louvre.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'abac', name:'ABaC', city:'Barcelona', country:'Spain', chef:'cruz', stars:3, status:[], forkSpoon:null, opened:'', history:'Jordi Cruz\'s restaurant in Barcelona.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'akelare', name:'Akelaŕe', city:'San Sebastián', country:'Spain', chef:'subijana', stars:3, status:[], forkSpoon:null, opened:'', history:'On Mount Igueldo above San Sebastián.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'addison', name:'Addison', city:'San Diego', country:'United States', chef:'bradley', stars:3, status:[], forkSpoon:null, opened:'', history:'San Diego\'s three-star restaurant.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'perbellini', name:'Casa Perbellini 12 Apostoli', city:'Verona', country:'Italy', chef:'perbellini', stars:3, status:[], forkSpoon:null, opened:'', history:'Giancarlo Perbellini\'s restaurant in Verona.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'villacrespi', name:'Villa Crespi', city:'Orta San Giulio', country:'Italy', chef:'cannavacciuolo', stars:3, status:[], forkSpoon:null, opened:'', history:'A Moorish-style villa on Lake Orta.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'hisafranko', name:'Hiša Franko', city:'Kobarid', country:'Slovenia', chef:'ros', stars:3, status:[], forkSpoon:null, opened:'', history:'Ana Roš\'s restaurant in the Soča valley; three stars since 2023.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'mingles', name:'Mingles', city:'Seoul', country:'South Korea', chef:'kang', stars:3, status:[], forkSpoon:null, opened:'', history:'Three stars since the 2025 Seoul guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'librije', name:'De Librije', city:'Zwolle', country:'Netherlands', chef:'tanate', stars:3, status:[], forkSpoon:null, opened:'', history:'A three-star restaurant in Zwolle since 2004.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'kadeau', name:'Kadeau Copenhagen', city:'Copenhagen', country:'Denmark', chef:'norregaard', stars:3, status:[], forkSpoon:null, opened:'', history:'Three stars since the 2026 guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'evvai', name:'Evvai', city:'São Paulo', country:'Brazil', chef:'souza', stars:3, status:[], forkSpoon:null, opened:'', history:'Three stars since the 2026 São Paulo guide.', ratings:{food:null,price:null,ambience:null,service:null} }
,{ id:'tuju', name:'Tuju', city:'São Paulo', country:'Brazil', chef:'ralston', stars:3, status:[], forkSpoon:null, opened:'', history:'Three stars since the 2026 São Paulo guide.', ratings:{food:null,price:null,ambience:null,service:null} }
];

/* Individual 2026 Guide star checks, source-matched by id. This covers only the curated site collection, not the entire global Michelin Guide. */
window.MICHELIN_GUIDE_CHECKS = {
  "ramsay-chelsea": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "waterside": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "core": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "ducasse-dorchester": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "enclume": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "ledbury": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "fatduck": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "moorhall": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "sketch": {
    "edition": "Great Britain & Ireland 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/michelin-stars-news-uk-ireland-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "odette": {
    "edition": "Singapore 2026",
    "source": "https://guide.michelin.com/sg/en/article/michelin-guide-ceremony/full-list-michelin-guide-sg-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "frenchlaundry": {
    "edition": "United States 2026 (California)",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/guide-michelin-california",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "addison": {
    "edition": "United States 2026 (California)",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/guide-michelin-california",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "bernardin": {
    "edition": "United States 2025 (New York)",
    "source": "https://guide.michelin.com/us/en/article/michelin-guide-ceremony/all-the-stars-in-the-michelin-guide-to-new-york-city-2025",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "emp": {
    "edition": "United States 2025 (New York)",
    "source": "https://guide.michelin.com/us/en/article/michelin-guide-ceremony/all-the-stars-in-the-michelin-guide-to-new-york-city-2025",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "francescana": {
    "edition": "Italy 2026",
    "source": "https://guide.michelin.com/it/it/notizia/michelin-guide-ceremony/tutte-le-stelle-della-guida-michelin-italia-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "perbellini": {
    "edition": "Italy 2026",
    "source": "https://guide.michelin.com/it/it/notizia/michelin-guide-ceremony/tutte-le-stelle-della-guida-michelin-italia-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "villacrespi": {
    "edition": "Italy 2026",
    "source": "https://guide.michelin.com/it/it/notizia/michelin-guide-ceremony/tutte-le-stelle-della-guida-michelin-italia-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "mirazur": {
    "edition": "France & Monaco 2026",
    "source": "https://guide.michelin.com/us/en/article/news-and-views/michelin-star-restaurants-france-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "louisxv": {
    "edition": "France & Monaco 2026",
    "source": "https://guide.michelin.com/us/en/article/news-and-views/michelin-star-restaurants-france-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "arpege": {
    "edition": "France & Monaco 2026",
    "source": "https://guide.michelin.com/us/en/article/news-and-views/michelin-star-restaurants-france-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "ledoyen": {
    "edition": "France & Monaco 2026",
    "source": "https://guide.michelin.com/us/en/article/news-and-views/michelin-star-restaurants-france-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "kei": {
    "edition": "France & Monaco 2026",
    "source": "https://guide.michelin.com/us/en/article/news-and-views/michelin-star-restaurants-france-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "abac": {
    "edition": "Spain 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/all-michelin-star-restaurants-in-spain-2026-the-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "akelare": {
    "edition": "Spain 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/all-michelin-star-restaurants-in-spain-2026-the-full-list",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "geranium": {
    "edition": "Nordic countries 2026",
    "source": "https://guide.michelin.com/se/en/article/michelin-guide-ceremony/full-list-of-michelin-star-restaurants-in-the-nordic-countries",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "kadeau": {
    "edition": "Nordic countries 2026",
    "source": "https://guide.michelin.com/se/en/article/michelin-guide-ceremony/full-list-of-michelin-star-restaurants-in-the-nordic-countries",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "evvai": {
    "edition": "Brazil 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/brazil-restaurants-three-michelin-stars",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "tuju": {
    "edition": "Brazil 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/brazil-restaurants-three-michelin-stars",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "hisafranko": {
    "edition": "Slovenia 2026",
    "source": "https://www.michelin.com/en/publications/products-and-services/the-michelin-guide-slovenia-2026-edition",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "mingles": {
    "edition": "Seoul & Busan 2026",
    "source": "https://guide.michelin.com/sg/en/article/michelin-guide-ceremony/all-the-stars-michelin-guide-seoul-busan-2026",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "librije": {
    "edition": "Netherlands 2026",
    "source": "https://guide.michelin.com/en/article/michelin-guide-ceremony/azurite-and-suis-awarded-two-michelin-stars-each-in-the-2026-netherlands-michelin-guide",
    "stars": 3,
    "checkedAsOf": "2026-10-28"
  },
  "jayfai": {
    "edition": "Thailand 2026",
    "source": "https://guide.michelin.com/hk/en/article/michelin-guide-ceremony/full-list-michelin-stars-michelin-guide-thailand-2026",
    "stars": 1,
    "checkedAsOf": "2026-10-28"
  },
  "roganic-hk": {
    "edition": "Hong Kong & Macau 2026",
    "source": "https://guide.michelin.com/hk/en/article/michelin-guide-ceremony/hong-kong-macau-full-list",
    "stars": 1,
    "checkedAsOf": "2026-10-28",
    "green": true
  }
};
