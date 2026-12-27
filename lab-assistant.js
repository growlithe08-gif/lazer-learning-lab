/* Beam High 19: a helper on all museum pages that points people to the right part of the lab and answers
   questions about how the lab works. It runs entirely in the browser from the index below, so it is fast, free and
   works offline. It cannot make things up about the world: it only knows the lab.

   To connect a real AI model later, set window.LAB_ASSISTANT_CONFIG = { endpoint: 'https://your-server/ask' } BEFORE this
   script loads. The page then POSTs { question, page, history } and shows the { answer, links:[{url,title}] } it gets back.
   The AI key must live on that server, never in this file or anywhere in the browser. */
(function () {
  'use strict';
  if (window.__LLL_BEAM_ACTIVE__) return;
  window.__LLL_BEAM_ACTIVE__ = true;
  const CONFIG = Object.assign({ endpoint: null, name: 'Beam' }, window.LAB_ASSISTANT_CONFIG || {});
  const SAFE_LOCAL_LINK = /^[a-z0-9_-]+\.html(?:\?[^\s#<>"\\]*)?(?:#[a-z0-9_-]+)?$/i;
  const safeLink = value => {
    if(typeof value!=='string'||value.length>1800||!SAFE_LOCAL_LINK.test(value))return null;
    const file=value.split(/[?#]/)[0],pages=window.BEAM_HIGH43_SITE_INDEX?.pages;
    const rooms=window.LLL_MUSEUM_ROOMS?.rooms;   // T37: the older index misses the newer rooms, so the campus list counts too
    return !pages||pages.some(p=>p.url===file)||(rooms&&rooms.some(r=>r.file===file))?value:null;
  };
  const TOURS = [
    { key: 'science', label: 'Science & Cosmos', match: /science|space|cosmos|planet|star|discovery|astronomy|universe|physics/i,
      intro: 'Start above Earth and follow discovery into the laboratory. These three exhibits form a short, cross-wing route.', stops: ['solar-system.html', 'innovation.html', 'periodic-table.html'] },
    { key: 'arts', label: 'Art & Stories', match: /art|painting|movie|film|literature|book|story|gallery|awards/i,
      intro: 'Discover a masterpiece, explore the screen, then investigate how artistic achievements are recognized.', stops: ['gallery.html', 'screen-archive.html', 'awards.html'] },
    { key: 'sports', label: 'Sports & Stadiums', match: /sport|race|formula|f1|driver|champion|stadium|football/i,
      intro: 'Explore champions, then take a virtual lap. Driving scenes are interpretive, not track scans.', stops: ['nba.html', 'premier-league.html', 'f1.html#vh-f1'] },
    { key: 'world', label: 'World & Heritage', match: /world|travel|country|culture|heritage|history|food|restaurant|michelin/i,
      intro: 'Begin with Country Research Logs, discover a culinary tradition, and compare dated Michelin guide editions.', stops: ['countries.html', 'culture-culinary.html', 'michelin.html'] }
  ];
  const TOUR_PAGES = {
    'periodic-table.html': { title: 'Periodic Table', about: 'Explore the chemical elements.' }
  };

  // ---- what is in the lab (one entry per page; keywords are things a visitor might type) ----
  const PAGES = [
    { url: 'photo-checker.html', title: 'Curator Photo Checker', about: 'A read-only deployment-verified list of required, found and missing JPGs with exact filenames, folders, section filters and CSV exports.', k: 'photo checker photo inventory missing photograph image jpeg jpg filename pictures curator where to save photograph folder counter' },
    { url: 'awards.html#awy-workbench', title: 'Awards Verification Workbench', about: 'Inspect 64 awards programmes, 2,452 category collections, indexed years, documented exceptions and research leads; not proof of full historical certification.', k: 'awards workbench verify verification research gaps missing year category timeline audit 6467 365 completion certified' },
    { url: 'michelin.html#michelin-edition-atlas', title: 'Michelin Edition Atlas', about: 'Browse 850 dated regional edition records, compare Malaysia 2026 and 2027, and inspect clearly flagged gaps in worldwide coverage.', k: 'michelin edition atlas malaysia 2027 singapore dubai hong kong macau filter historic source selected 850' },
    { url: 'nba.html', title: 'NBA championship room', about: 'Explore NBA, MLB, NFL and Premier League historical championship records in their own championship rooms.', k: 'dynasty hall championships nba mlb nfl premier league historical seasons winners teams sports' },
    { url: 'michelin.html', title: 'Michelin', about: 'Olympic-style medal table of Michelin chefs and countries, with chef and restaurant profiles.', k: 'michelin star stars chef chefs restaurant restaurants medal gold bib gourmand green selected fork spoon food dining' },
    { url: 'f1.html#vh-f1', title: 'Virtual Circuit Drive', about: 'An illustrated interactive circuit driving game with five venues, lap timing and keyboard or touch controls; not real track geometry.', k: 'drive circuit simulator race track cockpit lap keyboard steering virtual driving game' },
    { url: 'immersive-visits.html', title: 'Museum Stadium and Heritage Visit Portal', about: 'Interactive interpretive room visits for the Louvre, Smithsonian, Wembley, Maracana and the Colosseum, with official tour links.', k: 'visit museum stadium wembley maracana louvre smithsonian colosseum heritage virtual online tour walkthrough places' },
    { url: 'index.html', title: 'Grand Atrium', about: 'The main museum-style entrance: 21 wings in five districts, curiosity trails and a searchable Constellation Index.', k: 'home start main front lab atrium wings entrance constellation all collections' },
    { url: 'classic-lab.html', title: 'Classic Lab', about: 'The preserved original scanner-style homepage with its field notebook, lab samples and classic directory.', k: 'classic original homepage scanner field notebook old home' },
    { url: 'global-breadth.html', title: 'Global Breadth', about: 'Portal to global championships, UNESCO cultural culinary practices, parallel historical periods and interdisciplinary learning.', k: 'global breadth culture culinary food heritage world history championships interconnected phase 3' },
    { url: 'culture-culinary.html', title: 'Cultural Culinary Routes', about: 'Ten UNESCO-documented culinary traditions with links to source material and country notes.', k: 'cuisine culinary food kimchi couscous palov ceviche maize pizza washoku heritage' },
    { url: 'history-periods.html', title: 'Parallel Histories', about: 'Twelve overlapping eras comparing technological, social and cultural transformations across world regions.', k: 'history eras periods timelines global centuries industrial scientific' },
    { url: 'interdisciplinary-lab.html', title: 'Interdisciplinary Lab', about: 'Twelve interactive three-stop journeys connecting topics and wings.', k: 'interdisciplinary lessons science maths physics history arts connections trails' },
    { url: 'library.html', title: 'Great Library', about: 'Enter the library building, browse 138 books on interactive shelves, and read complete legally available editions in the reading desk.', k: 'library great library books classics shelves reading reader novel literature author' },
    { url: 'gallery.html', title: 'World Museum of Antiquities, Sculptures & Masterworks', about: 'Step inside the art museum and discover paintings, artists and curated exhibition rooms.', k: 'gallery museum art painting paintings artwork creator artists' },
    { url: 'innovation.html', title: 'Innovation Archive', about: 'An institute of discoveries, inventors and ideas with searchable exhibition rooms.', k: 'innovation inventions invention science discoveries inventors technology' },
    { url: 'screen-archive.html', title: 'Screen Archive', about: 'Explore films, creators, adaptations and the stories behind the moving image.', k: 'screen archive cinema film movie movies directors adaptations' },
    { url: 'architecture.html', title: 'Architecture Archive', about: 'Enter the architecture institute to explore landmark buildings and their designers.', k: 'architecture architect building buildings landmark design' },
    { url: 'solar-system.html', title: 'The Solar System', about: 'An observatory of planetary exhibits, linked to the existing Astral View.', k: 'cosmic atlas observatory planets planet solar system space astronomy astral' },
    { url: 'lost-worlds.html', title: 'Lost Worlds', about: 'Travel through prehistoric ecosystems and vanished environments; individual fossil discoveries are in Fossil Files.', k: 'lost worlds prehistoric ecosystem ecosystems ancient earth extinction dinosaurs' },
    { url: 'time-machine.html', title: 'Time Machine', about: 'Select a recorded milestone, explore its era and visit related historical people.', k: 'time machine history timeline chronology century era event' },
    { url: 'connections.html', title: 'Connections Institute', about: 'Follow cross-subject journeys between artworks, books, discoveries, history and the natural world.', k: 'connections connected interdisciplinary trails expeditions notebook' },
    { url: 'makers-and-moments-2026.html', title: '2026 Makers and Moments', about: 'Browse all 53 preserved editorial weeks of 2026. This is a frozen archive: no new weekly Makers and Moments editions will be published.', k: 'weeks weekly makers moments edition October' },
    { url: 'in-memoriam.html', title: 'In Memoriam', about: 'A separate remembrance hall with sourced biographical tributes to selected people who died in 2026.', k: 'memoriam memory hall remembrance obituary memorials tributes' },
    { url: 'cota.html', title: 'Circuit of the Americas', about: 'An interactive Circuit of the Americas field exhibit linked to the motorsport collection.', k: 'cota circuit of the americas austin motorsport track racing' },
    { url: 'countries.html', title: 'Countries', about: 'A case file for every country, each with its Research Log (food, drinks, places to visit, wildlife, currency, passport, people).', k: 'country countries nation food drink drinks places visit travel currency money passport wildlife flag capital' },
    { url: 'research-log.html', title: 'Research Log', about: 'The long notes for one country. Open one from the Countries page.', k: 'field notes country food places currency passport' },
    { url: 'map.html', title: 'World Map', about: 'Hover or click a country on the map to pin its card and open its Research Log; also shows circuits, fossils and elements.', k: 'map world pin location where continent circuit' },
    { url: 'passport.html', title: 'Passport', about: 'Your own passport. Each country whose Research Log you open gets stamped here automatically.', k: 'passport stamp stamps my visited' },
    { url: 'wing-experiences.html?wing=6', title: 'Sports & Champions rooms', about: 'World championships: dated La Liga 2026–27 standings, FIBA Women’s World Cup 2026 knockout results, Formula 1, MotoGP, Olympics and many other sports.', k: 'sport sports olympics f1 formula one driver motogp rally nba mlb nfl premier league football soccer tour de france chess stadium arena ballpark la liga fiba women basketball world cup' },
    { url: 'awards.html', title: 'Awards', about: 'Oscars, Golden Globes, BAFTAs, Grammys, Emmys, Tonys and dozens more, with winners year by year.', k: 'award awards oscar oscars grammy grammys emmy emmys bafta tony golden globe winner winners mercury prize' },
    { url: 'makers.html', title: 'Makers of the Moment', about: 'Permanent chronological memorial garden with 363 Makers, January through December, ordered by date and earliest year for shared days.', k: 'makers maker memorial permanent chronological tombstones dates anniversaries remembrance' },
    { url: 'moments.html', title: 'Moments in the Making', about: 'Permanent famous-birthdays collection with 430 selected public figures, browsable by month and name.', k: 'moments birthday birthdays permanent famous people selected month calendar' },
    { url: 'animals.html', title: 'Animals', about: 'A field log of animals with strange superpowers.', k: 'animal animals species wildlife creature' },
    { url: 'fossils.html', title: 'Fossil Files', about: 'Dinosaurs and other extinct creatures: who found them, where and when.', k: 'fossil fossils dinosaur dinosaurs extinct paleontology' },
    { url: 'anatomy.html', title: 'Anatomy', about: 'The human body one system at a time, including all 206 bones.', k: 'anatomy body bone bones muscle organ skeleton human' },
    { url: 'periodic-table.html', title: 'Periodic Table', about: 'All 118 elements: who discovered each, when, where and how it is used.', k: 'periodic table element elements chemistry atom' },
    { url: 'alliances.html', title: 'Alliances', about: 'The big unions and alliances countries belong to, and what members get and must follow.', k: 'alliance alliances union nato eu club member membership' },
    { url: 'wto.html', title: 'WTO', about: 'The World Trade Organization rulebook, negotiating rooms, dispute system and news.', k: 'wto trade tariff dispute world trade organization' },
    { url: 'quotes.html', title: 'Quotes', about: 'Words from remarkable people around the world.', k: 'quote quotes saying words' },
    { url: 'fact-or-fiction.html', title: 'Fact or Fiction', about: 'A statement and two buttons: true or false?', k: 'fact fiction true false game quiz' },
    { url: 'exam.html', title: 'Exam', about: 'Everything you have picked up across the site, in one sitting. No clock.', k: 'exam test quiz questions' },
    { url: 'updates.html', title: "What's New", about: 'Everything added to the lab, week by week, newest first.', k: 'new update updates changelog added latest week patch' },
    { url: 'about.html', title: 'About', about: 'Why the lab was built and who it is for.', k: 'about who why built purpose' },
    { url: 'policy.html', title: 'Editorial Policy', about: 'How the lab decides who is included, how it stays neutral, and the fine print.', k: 'policy editorial neutral fair disclaimer sources' }
  ];

  // ---- questions about how the lab itself works ----
  const FAQ = [
    { k: 'awards workbench audit verification missing category years 6467 2452', a: 'The Awards Verification Workbench compares indexed category years across 64 programmes. Its 6,467 possible interior-year leads are research priorities, not proven missing winners. Recorded winners are not the same as certified historical completeness.', link: 'awards.html#awy-workbench' },
    { k: 'michelin atlas region edition 2026 2027 filter year coverage', a: 'The Michelin Edition Atlas offers 850 dated regional restaurant records in five editions. The Hong Kong and Macau local edition is partial, and the worldwide snapshot is not a complete live Guide catalogue. Compare years only when records match by restaurant and city.', link: 'michelin.html#michelin-edition-atlas' },
    { k: 'sports dynasty hall nba mlb nfl premier league champion finals championships', a: 'The NBA, MLB, NFL and Premier League each have their own championship room. The Premier League is shown as a season title race rather than a knockout bracket. Open the championship histories in Sports.', link: 'nba.html' },
    { k: 'tour show around guide start explore', a: 'Start in the Grand Atrium: 21 wings lead to the countries, living Earth, science, arts, cosmos, awards, people and playful learning. All Collections opens the museum’s registered rooms. Or take a Curiosity Trail between institutes. Which subject would you like to explore first?', link: 'index.html' },
    { k: 'michelin star stars chef chefs restaurant restaurants medal table gold bib gourmand green fork spoon selected', a: 'The Michelin collection lists distinctions awarded to restaurants, not to chefs personally. It also shows associated chefs and explains the distinct Guide classifications, including stars, Bib Gourmand, Selected and Green Star. Open a restaurant profile for its source and edition date.', link: 'michelin.html' },
    { k: 'pin pins colour color colours legend map restaurant stadium arena meaning', a: 'On the World Map, switch on layers under the map: Michelin restaurants are white dots with a red ring, stadiums are green, arenas are blue with a white edge. The older pins keep their colours (amber, gray, pink, violet, ruby, orange).', link: 'map.html' },
    { k: 'fly flight airport airplane plane arrive arrival landing dubai uae terminal', a: 'On a country or wonder card press Take me there. You board, fly, land at that country’s main airport (UAE lands at Dubai, DXB) and walk into an arrivals hall styled for the region, with local signs. Tap the speaker button for hall sound and Stay a while to linger.', link: 'map.html' },
    { k: 'upload jpg passport currency banknote coin livery driver photo picture slot', a: 'Images are managed by the site curator using correctly named original or licensed JPGs; visitors do not upload the website’s exhibition photography.', link: 'countries.html' },
    { k: 'grand atrium beam welcome desk eight wing choose guide portal entrance', a: 'In the Grand Atrium, choose a wing from Beam’s Welcome Desk. Each selection reveals the wing entrance and a real exhibit you can visit. I can also guide you through the Lab’s rooms.', link: 'index.html#beam-welcome-desk' },
    { k: 'michelin dining room restaurant directory chef career rankings tasting notebook', a: 'The Culinary Institute has four doors: worldwide restaurant directory, curated chef dossiers, rankings for the currently indexed establishments, and a tasting notebook stored on this device. Michelin stars are awarded to restaurants, not personally to chefs.', link: 'michelin.html' },
    { k: 'chronology chamber era ancient modern time machine history architecture lost worlds', a: 'The Time Machine’s Chronicle Chamber connects five era doors to 33 dated milestones. You can also enter Newton’s garden or jump to the historical encounters.', link: 'time-machine.html' },
    { k: 'photo photos picture image jpg add upload filename file name', a: 'The site curator can add licensed or original JPGs to the exhibition image folders; no visitor photo upload is needed.', link: 'about.html' },
    { k: 'passport stamp stamps', a: 'Open a country’s Research Log from the Countries page and it is stamped in your Passport automatically.', link: 'passport.html' },
    { k: 'new update updates added latest week weekly when', a: 'The lab ships changes weekly. The What’s New page lists every week, newest first.', link: 'updates.html' },
    { k: 'sources source accurate accuracy wrong trust where data from', a: 'Facts come from named sources noted on each page (for example F1DB for Formula 1, Wikipedia pages that cite the awards’ own records for winners). Where something is not verified yet, the page says so. The Editorial Policy explains how the lab stays fair to every country.', link: 'policy.html' },
    { k: 'athlete card driver click profile team livery former', a: 'On the Sports page, click any athlete to open their card. Formula 1 drivers list their teams; click a team to see its livery and its former drivers, and where each went next. People who won in two sports, like John Surtees and Mike Hailwood, get a card for each sport.', link: 'wing-experiences.html?wing=6' },
    { k: 'stadium arena ballpark map pin location', a: 'Every stadium, arena and ballpark in the Premier League, NFL, NBA and MLB tabs has a 📍 Pin on map button that opens it in Google Maps.', link: 'premier-league.html' },
    { k: 'who made built creator lazer', a: 'The lab is a field notebook signed Lazer0502. The About page explains the idea.', link: 'about.html' },
    { k: 'explorer avatar customise customize custom dress hair clothes skin appearance compass wing', a: 'Open My Explorer at the lower-left of any page. Choose your explorer’s appearance, then use the compass to move between 21 wings and their themed rooms. The avatar stays on this device and uses your Passport name, when set.', link: 'passport.html' },
    { k: 'library shelf shelves section room rooms books reading complete edition full save bookmark', a: 'The Great Library has 138 catalogue books organised into nine themed reading rooms. The 20 available full in-site editions open at a reading desk; other books retain their catalogue/source links. Your saved books and reading place stay on this device.', link: 'library.html' },
    { k: 'newton isaac orchard apple gravity fall tree time machine historical reconstructed', a: 'The Time Machine has a reconstructed Newton orchard: release the apple, explore the gravity questions, and read the original-source trail. It is an interpretation of a reported memory, not an exact record of an afternoon or a story about an apple hitting Newton’s head.', link: 'time-machine.html#newton-orchard' },
    { k: 'galileo jupiter gutenberg printing angkor zimbabwe wright brothers apollo moon time portals', a: 'Six additional interpretive Time Machine scenes let you investigate Galileo’s telescope, a Mainz print workshop, Angkor, Great Zimbabwe, the Wright Flyer and Apollo 11. Each has three interactive evidence-led steps and an original source link.', link: 'time-machine.html#time-portals' },
    { k: 'fiba women basketball world cup final usa france spain germany bracket 2026', a: 'The United States beat France 97–79 in the 2026 FIBA Women’s World Cup final; Spain beat Germany 81–58 for bronze. The completed quarter-finals, semi-finals and final are in the Sports Brackets view.', link: 'wing-experiences.html?wing=6' },
    { k: 'la liga spain primera standings current 2026 2027', a: 'The 2026–27 La Liga season is still in progress: the Lab has a 28 October 2026 snapshot of the 20-club league table with a link to the organiser’s live standings. No champion is declared.', link: 'la-liga.html' },
    { k: 'nobel prize laureates physics chemistry peace medicine literature economics 2026', a: 'Six 2026 Nobel-related prize announcements are shown with original NobelPrize.org citations in the Awards wing. The economics distinction is a separate memorial prize. This is not a certified full historical Nobel archive; eight existing award programmes are historically certified.', link: 'awards.html#nobel-hall' },
    { k: 'gallery rembrandt leonardo da vinci mona lisa art museum masters curator walk route', a: 'World Museum of Antiquities, Sculptures & Masterworks offers curator-led walks through the 18 currently indexed masterpieces, including Leonardo, Rembrandt and other major artists. A route leads to the actual exhibit room and its catalogue notes.', link: 'gallery.html#curated-walks' },
    { k: 'awards certified complete historical verified programme program winner categories evidence', a: 'The Awards Wing contains 64 programmes and thousands of recorded winners. Most category-year histories still require final reconciliation. Do not interpret the number of indexed rows as complete historical coverage. Browse the awards rooms and evidence notes.', link: 'awards.html' },
    { k: 'golden globes historical archive retired old special achievement new foreign star outdoor drama television winners corrected', a: 'The Golden Globes archive now includes 47 category collections and 2,082 indexed entries, including four recovered retired awards. We cross-checked 83 official year pages and the 77 DeMille/Burnett honourees. All 153 historic entries not captured by yearly winner cards were confirmed in 133 individual official recipient/film/show profiles. Five incorrect imported placements were removed. Eight archival sections had blank or irregular winning fields; three remain without authoritative resolutions. Full category/year certification is still pending, so the Golden Globes are NOT historically certified yet.', link: 'awards.html' },
    { k: 'critics choice awards history guest reality SeeHer career best action movie 2016 December animation official archive', a: 'Critics Choice now offers 78 category collections and 1,063 winner records, including separate original film, television, Real TV and Super Awards distinctions. The 31 modern organiser pages yield 924 correctly matched winner lines after excluding 18 mistaken or copied marks; another 147 exact historical winner witnesses cover remaining indexed rows. The 2015 Film Genius honouree was Ron Howard, not presenter Chris Hemsworth. None of the indexed winners lacks a cited counterpart, but checking the completeness of every historical category and every ceremony year is a separate task. Critics Choice is NOT yet certified complete.', link: 'awards.html' },
    { k: 'lost worlds fossil fossils ecosystem creature difference', a: 'Lost Worlds studies prehistoric environments and ecosystems. Fossil Files focuses on individual creatures, fossil finds and discoveries. They link to each other because they answer different questions.', link: 'lost-worlds.html' }
  ];

  const STOP = new Set('the a an of to in on for and or is are do does how what where can i me my you it this that with about find show tell lab please there any some'.split(' '));
  const words = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w && !STOP.has(w));
  const stem = w => w.replace(/(ies|es|s)$/, m => (m === 'ies' ? 'y' : ''));
  const here = (location.pathname.split('/').pop() || 'index.html');
  if (!window.LLL_BEAM_BRAIN) { const bs = document.createElement('script'); bs.src = 'beam-brain.js'; bs.defer = true; document.head.appendChild(bs); }
  if (!window.LLL_BEAM_RAG) { const rs = document.createElement('script'); rs.src = 'beam-rag.js'; rs.defer = true; document.head.appendChild(rs); }
  if (!window.LLL_BEAM_GUIDE) { const gs = document.createElement('script'); gs.src = 'beam-guide.js'; gs.defer = true; document.head.appendChild(gs); }
  if (!window.LLL_BEAM_CURATOR) { const cs = document.createElement('script'); cs.src = 'beam-curator.js'; cs.defer = true; document.head.appendChild(cs); }

  function score(qw, text) {
    const bag = new Set(words(text).map(stem)); let n = 0;
    qw.forEach(w => { if (bag.has(stem(w))) n += 1; });
    return n;
  }
  // High 43: answer on-site navigation questions from the public 21-wing and
  // 103-page visitor index. No remote request is required for these answers.
  function beamHigh43Answer(q) {
    const data=window.BEAM_HIGH43_SITE_INDEX;
    if (!data?.wings?.length || !data?.pages?.length) return null;
    const raw=String(q).toLowerCase(), nav=/\b(where|find|navigate|go to|take me|show me|room|rooms|wing|wings|how do i get|tour|visit|open|explore)\b/.test(raw);
    const norm=t=>String(t||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ');
    const stop=new Set('where find i me my our the a an can could please how do does to in at on for from and or is are you which what who was with one every by wing wings room rooms tell show about navigate go get visit learn more see start'.split(' '));
    const query=norm(q).split(/\s+/).filter(w=>w.length>2&&!stop.has(w));
    if (/\b(how many|list|name|what)\b.*\b(wings|wing)\b/.test(raw) || /\b(nine|9|21|twenty-one) wings\b/.test(raw)) {
      return {answer:'The museum has 21 themed wings in five districts. Choose any door in the Grand Atrium, then select an exhibition room inside. These are the wing entrances:',links:data.wings.map(w=>({url:w.url,title:`Wing ${w.number} · ${w.title}`}))};
    }
    const explicit=data.wings.find(w => norm(w.title).length>=6 && norm(q).includes(norm(w.title)));
    if (explicit && (nav || /\bwhat can i\b/.test(raw))) {
      const roomLinks=explicit.rooms.slice(0,6).map(r=>({url:r.url,title:r.title}));
      return {answer:`Wing ${explicit.number} is ${explicit.title}. ${explicit.intro} Enter the wing to see all its rooms, or open one of these exhibits directly.`,links:[{url:explicit.url,title:'Enter '+explicit.title},...roomLinks]};
    }
    if (/\b(awards?|oscars?|winner|winners?)\b/.test(raw) && /\b(year|category|categories|view|mode|browse|list)\b/.test(raw)) {
      return {answer:'The Awards Ceremony Gallery has two ways to explore the existing 64-programme winner index. Year mode groups recorded categories within a ceremony. Category mode lists indexed recipients for one category across all recorded years. Neither mode guarantees historical completeness.',links:[{url:'awards-ceremonies.html?mode=year',title:'Browse winners by year'},{url:'awards-ceremonies.html?mode=category',title:'Browse winners by category'},{url:'awards-coverage-desk.html',title:'Research and category coverage desk'}]};
    }
    if (/\b(michelin|restaurant|restaurants|chefs?|bib gourmand)\b/.test(raw) && nav) {
      return {answer:'Visit At the Table, Wing 9. The worldwide Michelin directory lets you browse five main distinctions, open restaurant dossiers and follow documented chef relationships. Green Star remains an historical recognition. Dated records are not presented as guaranteed current distinctions.',links:[{url:'wing-experiences.html?wing=9',title:'Enter At the Table · Wing 9'},{url:'michelin.html#high42-guide',title:'Worldwide restaurant guide'},{url:'michelin.html#high41-table',title:'Chef field notes'}]};
    }
    if (!query.length) return null;
    const overlap=(t,weight)=>{const bag=norm(t).split(' ');let hits=0;for(const w of query)if(bag.some(v=>v===w||(w.length>4&&v.startsWith(w))||(v.length>5&&w.startsWith(v))))hits++;return hits*weight};
    const rooms=[];for(const wing of data.wings){for(const room of wing.rooms){let score=overlap(room.title,5)+overlap(wing.title,2);if(score>=5)rooms.push({score,wing,room})}}
    rooms.sort((a,b)=>b.score-a.score);
    if (nav && rooms.length && rooms[0].score>=5) {
      const top=rooms.slice(0,4);
      return {answer:`The closest room in the museum is “${top[0].room.title}” in Wing ${top[0].wing.number}, ${top[0].wing.title}. Open a room below, or enter the wing to browse all its exhibits.`,links:[{url:top[0].wing.url,title:'Enter '+top[0].wing.title},...top.map(x=>({url:x.room.url,title:x.room.title}))]};
    }
    // For factual questions cite the actual museum page and quote only a short
    // passage from its visitor-visible text. Never extrapolate beyond the page.
    const pages=data.pages.map(page=>{const heading=[page.title,...(page.headings||[])].join(' ');const excerpts=page.excerpts||[];let best=null;
      for(const paragraph of excerpts){const sc=overlap(paragraph,1);if(!best||sc>best.score)best={score:sc,text:paragraph}}
      const score=overlap(heading,4)+(best?.score||0);return {page,score,best};
    }).filter(item=>item.score>=Math.max(5,query.length*2)).sort((a,b)=>b.score-a.score);
    if (!pages.length)return null;
    const top=pages.slice(0,3),best=top[0];
    if (!nav && best.best?.score>=Math.max(2,Math.min(4,query.length))) {
      const sentence=best.best.text.length>255?best.best.text.slice(0,252).replace(/\s+\S*$/,'')+'…':best.best.text;
      return {answer:`In the Lab's “${best.page.title}” exhibit, the indexed text says: ${sentence} The linked exhibit provides the context and available source notes; this local summary is not an independent fact check.`,links:top.map(x=>({url:x.page.url,title:x.page.title}))};
    }
    return {answer:'These museum pages match your question. Open the most relevant one to see its rooms, exhibits and source notes:',links:top.map(x=>({url:x.page.url,title:x.page.title}))};
  }
  window.LLL_BEAM_HIGH43_NAV_READY=true;

  function localAnswer(q) {
    const tourIntent = /\b(tour|route|journey|show me around|three stops|3 stops)\b/i.test(q);
    if (tourIntent) {
      const tour = TOURS.find(t => t.match.test(q)) || TOURS[0];
      const links = tour.stops.map(url => {
        const page = PAGES.find(p => p.url === url) || TOUR_PAGES[url];
        return { url, title: page?.title || url.replace('.html', ''), about: page?.about || '' };
      });
      return { answer: tour.label + ' — ' + tour.intro + ' Open these stops in order:', links };
    }
    const qw = words(q);
    if (!qw.length) return { answer: 'Ask me where something is in the lab, or how something works. For example: “where are the Formula 1 teams?” or “how do I add a photo?”', links: [] };
    const faq = FAQ.map(f => [score(qw, f.k), f]).filter(x => x[0] >= 2).sort((a, b) => b[0] - a[0])[0];
    const _beamPages = PAGES.concat(window.LLL_BEAM_EXTRA_ROUTES || []);
    const pages = _beamPages.map(p => [score(qw, p.k) * 2 + score(qw, p.title) * 3 + score(qw, p.about), p]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
    if (faq) {
      const lk = PAGES.find(p => p.url === faq[1].link);
      const url = faq[1].link;
      return { answer: faq[1].a, links: lk ? [{ url, title: lk.title }] : [{ url, title:'Open the experience' }] };
    }
    if (pages.length) return { answer: pages.length === 1 ? 'That lives here:' : 'These look like the best places to start:', links: pages.map(p => ({ url: p.url, title: p.title, about: p.about })) };
    return { answer: 'I could not find that in the lab yet. Try a topic word like “Formula 1”, “awards”, “countries” or “fossils”, or open What’s New to see the latest additions.', links: [{ url: 'updates.html', title: "What's New" }] };
  }

  function releaseAnswer(q){
    const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const raw=norm(q),has=re=>re.test(raw);
    if(has(/\b(photo checker|missing photos|missing images|exact filenames|add a photo|add photos)\b/))return {answer:'Open Photo Checker for the exact JPG filenames and folders. Save a valid JPEG using the listed letter case, then redeploy: the build validates the image automatically. Missing and invalid images stay in the checklist. Refresh the inventory after deployment.',links:[{url:'photo-checker.html',title:'Open Photo Checker'}]};
    if(has(/\b(awards?)\b/)&&has(/\b(finalised|finalized|finished|complete|exhaustive|done)\b/))return {answer:'Awards is finalised for this release. It is an extensive collection, not an exhaustive list of every award ever given. The entrance notice explains the limits of the historical coverage.',links:[{url:'awards.html',title:'Awards collection'},{url:'updates.html',title:'What’s New'}]};
    if(has(/\b(access|browse|search)\b/)&&has(/\b(internet|whole web|entire web)\b/))return {answer:'I navigate the pages and indexed records of Lazer Learning Lab. I can take you to original source links through the exhibits. Beam only guides you around this site; I do not claim to browse the entire internet or verify live facts unless a source was actually retrieved.',links:[{url:'site-directory.html',title:'All website rooms'}]};
    if(has(/\b(current|latest|live)\b/)&&has(/\b(roster|rosters|squad|squads|lineup|lineups|players|members)\b/))return {answer:'Open a team in Sports to retrieve its current roster and available statistics. NBA, NFL and Premier League use ESPN; MLB uses official 40-man lists, which differ from the 26-man active roster. Every returned player links to a profile. Archive rosters retain their dates if the live source is unavailable.',links:[{url:'wing-experiences.html?wing=6',title:'Find a team dossier'},{url:'wing-experiences.html?wing=6',title:'Original Sports collections'}]};
    const _dict=window.LLL_DICTIONARY||[];const _gt=_dict.find(x=>(' '+raw+' ').includes(' '+norm(x.t)+' '));
    if(_gt&&(has(/\b(what is|what s|what are|meaning|define|definition|mean)\b/)||raw===norm(_gt.t)))return {answer:'“'+_gt.t+'” is in the Lab’s dictionary: '+_gt.d+' Open the room that features it, or the dictionary entry:',links:[{url:_gt.u,title:_gt.w+' room'},{url:'dictionary.html#w-'+_gt.t.replace(/\W+/g,'-').toLowerCase(),title:'Dictionary entry: '+_gt.t}]};
    const names=(window.LLL_BEAM_RELEASE?.athletes||[]).filter(a=>(' '+raw+' ').includes(' '+norm(a.name)+' '));
    if(names.length){const sport=has(/\b(f1|formula 1|formula one)\b/)?'f1':has(/\b(motogp|motorcycle)\b/)?'moto':null;const selected=names.find(a=>!sport||a.sport===sport)||names[0];return {answer:selected.text.slice(0,1000),links:names.slice(0,3).map(a=>({url:a.url,title:a.name+' · '+a.sport+' dossier'}))};}
    return null;
  }

  // The existing on-site knowledge index is searched on demand: no background
  // transfer of questions, no invented citations, and no false 'verified' label.
  let knowledgePromise = null;
  async function knowledgeAnswer(q) {
    const queryWords = [...new Set(words(q).map(stem))].filter(w=>w.length>2);
    if (queryWords.length<2) return null;
    try {
      knowledgePromise ||= window.BEAM_KNOWLEDGE ? Promise.resolve(window.BEAM_KNOWLEDGE) : Promise.reject(Error('index unavailable'));   // an index from another script, if there is one; the usual source is beam-rag.js
      const data = await knowledgePromise;
      const results = [];
      for (const entry of data.entries||[]) {
        if (!entry.title||!entry.text||!/^[\w-]+\.html$/.test(entry.url)) continue;
        const title = String(entry.title).toLowerCase(), body = String(entry.text).toLowerCase();
        let hits=0,weight=0;
        for(const word of queryWords) {if(title.includes(word)){hits++;weight+=4;}else if(body.includes(word)){hits++;weight+=1;}}
        if(hits<Math.min(2,queryWords.length)||weight<5)continue;
        results.push({entry,weight});
      }
      results.sort((a,b)=>b.weight-a.weight);
      const unique=[],used=new Set();
      for(const {entry} of results){const id=entry.title+'|'+entry.text;if(used.has(id))continue;used.add(id);unique.push(entry);if(unique.length===3)break;}
      if(!unique.length)return null;
      return {answer:'I found these passages in the Lab’s own notes. They are guide excerpts, not independent historical certification; open the linked collection to check context and source evidence.',links:unique.map(e=>({title:e.title,url:e.url,about:e.text.length>235?e.text.slice(0,232)+'…':e.text}))};
    } catch (_) { knowledgePromise=null; return null; }
  }


  // ---- the mascot: Beam, the lab's laser-eyed helper bot ----
  const MASCOT = (cls) => '<svg class="mq ' + (cls || '') + '" viewBox="0 0 64 64" role="img" aria-label="Beam, the lab guide robot">' +
    '<line x1="32" y1="14" x2="32" y2="7" stroke="#45e8d6" stroke-width="2.4" stroke-linecap="round"/><circle class="mq-bulb" cx="32" cy="5.5" r="3.4" fill="#ff4fa0"/>' +
    '<circle cx="8.5" cy="31" r="3.6" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.6"/><circle cx="55.5" cy="31" r="3.6" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.6"/>' +
    '<rect x="10" y="14" width="44" height="34" rx="14" fill="#1b2740" stroke="#45e8d6" stroke-width="2.2"/>' +
    '<rect x="15" y="20" width="34" height="21" rx="10" fill="#0e1420"/>' +
    '<ellipse class="mq-eye" cx="25" cy="30.5" rx="3.8" ry="4.6" fill="#45e8d6"/><ellipse class="mq-eye" cx="39" cy="30.5" rx="3.8" ry="4.6" fill="#45e8d6"/>' +
    '<circle cx="26.2" cy="28.8" r="1.2" fill="#fff"/><circle cx="40.2" cy="28.8" r="1.2" fill="#fff"/>' +
    '<circle cx="19" cy="38" r="2.6" fill="#ff4fa0" opacity=".55"/><circle cx="45" cy="38" r="2.6" fill="#ff4fa0" opacity=".55"/>' +
    '<path class="mq-mouth" d="M27.5 44.2 Q32 47.8 36.5 44.2" fill="none" stroke="#45e8d6" stroke-width="2" stroke-linecap="round"/>' +
    '<rect x="19" y="50" width="26" height="10" rx="5" fill="#1b2740" stroke="#ff4fa0" stroke-width="1.8"/><circle cx="32" cy="55" r="2" fill="#45e8d6"/></svg>';
  // a tip for each page, shown in Beam's speech bubble and as the first suggested questions
  const TIPS = {
    'index.html': ['Welcome to the Grand Atrium! Pick one of the five districts, or ask me where a subject lives.', ['Give me a tour', 'Where is the Great Library?']],
    'map.html': ['Try the new pin layers: Michelin restaurants, stadiums and arenas.', ['What do the pin colours mean?', 'How do I fly somewhere?']],
    'wing-experiences.html?wing=6': ['Click any athlete or F1 team to open a card.', ['Where are the Formula 1 teams?', 'How do I add a driver photo?']],
    'awards.html': ['Pick a programme, then a category, to see every winner.', ['Show me the awards', 'Where is the Michelin table?']],
    'michelin.html': ['Stars belong to restaurants, not personally to chefs. Open At the Table in Wing 9.', ['How does the medal table work?', 'What is a Green Star?']],
    'countries.html': ['Open any country for its Research Log, currency and passport.', ['How do I add a currency photo?', 'How do I fly there?']],
    'passport.html': ['Every country you read gets stamped here.', ['How do stamps work?', 'Take me to the countries']]
  };

  // High 23: the former weekly people collections are frozen, not a live news feed.
  FAQ.unshift({ k:'makers moments frozen week publishing weekly updates new edition calendar', a:'Makers and Moments are now permanent galleries: Makers is a chronological memorial garden and Moments is a curated famous-birthdays calendar. All 53 original 2026 weeks remain archived, but no new weekly editions will be published.',link:'makers-and-moments-2026.html' });

  // ---- panel ----
  const root = document.createElement('div'); root.className = 'lab-assist';
  root.innerHTML = '<div class="lab-assist-bubble" hidden></div><button type="button" class="lab-assist-fab" aria-label="Ask Beam, the lab guide" aria-expanded="false">' + MASCOT('idle') + '<span>Ask Beam</span></button>' +
    '<section class="lab-assist-panel" role="dialog" aria-modal="true" aria-label="' + CONFIG.name + '" hidden>' +
    '<header><span class="lab-assist-who">' + MASCOT('idle') + '<strong>' + CONFIG.name + '</strong><em>lab guide</em></span><button type="button" class="lab-assist-x" aria-label="Close">×</button></header>' +
    '<p class="lab-assist-mode" role="status" aria-live="polite">' + (CONFIG.endpoint ? 'Website guide ready · Live AI not yet checked' : 'Website guide ready · Local mode') + '</p>' +
    '<p class="lab-assist-privacy">Local replies use the museum index. When live AI is enabled, your question and recent chat may be sent to an external AI provider. Avoid sharing personal information. <a href="policy.html">Privacy details</a>.</p>' +
    '<div class="lab-assist-preferences">' +
      '<button type="button" class="lab-assist-preferences-toggle" aria-expanded="false" aria-controls="beam-visitor-preferences">Visitor controls</button>' +
      '<div class="lab-assist-preferences-content" id="beam-visitor-preferences" hidden>' +
        '<p>These options are saved on this device. System reduced-motion settings are also respected.</p>' +
        '<div class="lab-assist-preference-row"><span id="beam-pref-text">Larger reading text</span><button type="button" data-beam-pref="text" aria-labelledby="beam-pref-text" aria-pressed="false">Off</button></div>' +
        '<div class="lab-assist-preference-row"><span id="beam-pref-motion">Reduce CSS animation</span><button type="button" data-beam-pref="motion" aria-labelledby="beam-pref-motion" aria-pressed="false">Off</button></div>' +
        '<div class="lab-assist-preference-row"><span id="beam-pref-links">Underline exhibition links</span><button type="button" data-beam-pref="links" aria-labelledby="beam-pref-links" aria-pressed="false">Off</button></div>' +
        '<p class="lab-assist-pref-note">Interactive simulations and videos may have their own movement controls.</p>' +
      '</div>' +
    '</div>' +
    '<div class="lab-assist-log" role="log" aria-label="Conversation with Beam" aria-live="polite" aria-relevant="additions text"></div>' +
    '<div class="lab-assist-form"><input type="text" class="lab-assist-in" placeholder="Where is…? How do I…?" autocomplete="off" aria-label="Ask a question"><button type="button" class="lab-assist-go">Ask</button></div></section>';
  document.body.appendChild(root);
  const fab = root.querySelector('.lab-assist-fab'), panel = root.querySelector('.lab-assist-panel'), log = root.querySelector('.lab-assist-log'),
    input = root.querySelector('.lab-assist-in'), history = [];
  const mode = root.querySelector('.lab-assist-mode'), go = root.querySelector('.lab-assist-go');
  let asking = false, serverUnavailable = false, focusBeforeOpen = null;

  // High 20 visitor settings: small, optional, local-only accessibility controls.
  // Never infer historical completeness or transmit these settings to an AI service.
  const prefKey = 'lll_visitor_access_v1';
  const prefButtons = [...root.querySelectorAll('[data-beam-pref]')];
  const prefs = { text:false, motion:false, links:false };
  try {
    const saved = JSON.parse(localStorage.getItem(prefKey) || '{}');
    Object.keys(prefs).forEach(key => { if (typeof saved[key] === 'boolean') prefs[key] = saved[key]; });
  } catch (_) { /* privacy mode or storage disabled: controls still work this visit */ }
  function applyPreferences() {
    document.documentElement.dataset.lllReading = prefs.text ? 'large' : 'default';
    document.documentElement.dataset.lllMotion = prefs.motion ? 'reduce' : 'system';
    document.documentElement.dataset.lllLinks = prefs.links ? 'emphasize' : 'default';
    prefButtons.forEach(button => {
      const active = !!prefs[button.dataset.beamPref];
      button.setAttribute('aria-pressed', String(active));
      button.textContent = active ? 'On' : 'Off';
    });
  }
  applyPreferences();
  const prefToggle = root.querySelector('.lab-assist-preferences-toggle');
  const prefContent = root.querySelector('.lab-assist-preferences-content');
  prefToggle.textContent='Visitor controls & privacy';
  prefContent.appendChild(root.querySelector('.lab-assist-privacy'));
  prefToggle.addEventListener('click', () => {
    const expanded = prefToggle.getAttribute('aria-expanded') === 'true';
    prefToggle.setAttribute('aria-expanded', String(!expanded));
    prefContent.hidden = expanded;
  });
  prefButtons.forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.beamPref;
    if (!Object.prototype.hasOwnProperty.call(prefs,key)) return;
    prefs[key] = !prefs[key];
    applyPreferences();
    try { localStorage.setItem(prefKey, JSON.stringify(prefs)); }
    catch (_) { /* keep in-memory state if storage is denied */ }
  }));

  function say(who, text, links, master) {
    const m = document.createElement('div'); m.className = 'lab-assist-msg ' + who;
    if (who === 'bot') { const av = document.createElement('span'); av.className = 'lab-assist-av'; av.innerHTML = MASCOT('talk'); m.appendChild(av); setTimeout(() => { const q = av.querySelector('.mq'); if (q) q.classList.remove('talk'); }, 1600); }
    const p = document.createElement('p'); p.textContent = text; m.appendChild(p);
    const destinations=(links||[]).filter(l=>safeLink(l?.url));
    const linkList=document.createElement('div');linkList.className='lab-assist-destinations';
    let more=null;
    if(destinations.length>2){more=document.createElement('details');more.className='lab-assist-more';const summary=document.createElement('summary');summary.textContent='More destinations ('+(destinations.length-2)+')';more.appendChild(summary);}
    destinations.forEach((l,index) => {
      const url = safeLink(l?.url);
      if (!url) return;
      const a = document.createElement('a'); a.href = url; a.className = 'lab-assist-link';
      const b = document.createElement('strong'); b.textContent = l.title; a.appendChild(b);
      if (l.about) a.title=l.about;
      (index>1?more:linkList).appendChild(a);
    });
    if(destinations.length)m.appendChild(linkList);
    if(more)m.appendChild(more);
    if (master) {
      const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'lab-assist-master';
      bt.innerHTML = (master.svg || '') + '<span><b></b><small></small></span>';
      bt.querySelector('b').textContent = 'Ask ' + master.name; bt.querySelector('small').textContent = master.role + ' of this room';
      bt.addEventListener('click', () => { if (window.LLL_CAST_OPEN) window.LLL_CAST_OPEN(master.kind, master.ref); });
      m.appendChild(bt);
    }
    log.appendChild(m); log.scrollTop = log.scrollHeight;
  }
  /* T18: direct answers from the Lab's own data (beam-facts.js, built by qa/build-beam-facts.py), loaded only when a
     question needs it. Covers Oscar winners by ceremony year, Grand Slam singles champions by year, and the IUCN Red List
     category of every A-Z species with its source. Works offline on static hosting. */
  let factsPromise = null;
  function loadFacts() {
    if (window.LLL_BEAM_FACTS) return Promise.resolve(window.LLL_BEAM_FACTS);
    factsPromise ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'beam-facts.js'; s.onload = () => ok(window.LLL_BEAM_FACTS); s.onerror = () => { factsPromise = null; no(Error('facts unavailable')); }; document.head.appendChild(s); });
    return factsPromise;
  }
  const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  async function factAnswer(q) {
    const t = ' ' + q.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'\- ]+/g, ' ').replace(/\s+/g, ' ') + ' ';
    const year = (t.match(/\b(1[89]\d\d|20\d\d)\b/) || [])[1];
    const isOscar = /\b(oscars?|academy awards?|best picture|best director|best actor|best actress)\b/.test(t);
    const slam = /\bwimbledon\b/.test(t) ? 'Wimbledon' : /\b(french open|roland garros)\b/.test(t) ? 'French Open' : /\baustralian open\b/.test(t) ? 'Australian Open' : /\bus open\b/.test(t) ? 'US Open' : null;
    const isIucn = /\b(iucn|red list|conservation status|endangered|threatened|extinct|status of)\b/.test(t);
    if (!isOscar && !slam && !isIucn) return null;
    const F = await loadFacts(); if (!F) return null;
    if (isOscar) {
      const ord = (t.match(/\b(\d{1,3})(?:st|nd|rd|th)\b/) || [])[1];
      const row = F.oscars.find(r => (ord && r[0] === +ord) || (!ord && year && r[1] === +year));
      if (!row) return year || ord ? { answer: 'The Lab’s Oscars ledger runs from the 1st ceremony (1929) to the ' + ORD(F.oscars[F.oscars.length - 1][0]) + ' (' + F.oscars[F.oscars.length - 1][1] + '). I could not find that ceremony in it.', links: [{ title: 'Oscars ledger', url: 'oscars-ledger.html' }] } : null;
      const cat = /best director|director/.test(t) ? ['Best Director', row[3]] : /best actress|actress/.test(t) ? ['Best Actress', row[5]] : /best actor|\bactor\b/.test(t) ? ['Best Actor', row[4]] : ['Best Picture', row[2]];
      return { answer: 'At the ' + ORD(row[0]) + ' Academy Awards, presented in ' + row[1] + ', ' + cat[0] + ' went to ' + cat[1] + '. The ceremony year is the year the awards were presented; the films come from the year before.' + (cat[0] !== 'Best Picture' ? ' Best Picture that night: ' + row[2] + '.' : '') + ' Source: the Lab’s Oscars ledger.', links: [{ title: 'Oscars ledger', url: 'oscars-ledger.html' }, { title: 'Awards', url: 'awards.html' }] };
    }
    if (slam) {
      if (!year) return null;
      const col = F.tennis.m.cols.indexOf(slam), m = F.tennis.m.rows.find(r => r[0] === year), w = F.tennis.w.rows.find(r => r[0] === year);
      if (!m && !w) return { answer: 'The Lab’s Grand Slam ledger covers the Open Era, 1968–2026. ' + year + ' is outside it, so I cannot answer that from the Lab’s records.', links: [{ title: 'Tennis', url: 'tennis.html' }] };
      const women = /\b(women|women's|ladies|ladies'|female)\b/.test(t), men = /\b(men|men's|gentlemen|gentlemen's|male)\b/.test(t);
      const parts = [];
      if (!women && m && m[col]) parts.push(m[col] + ' won the men’s singles');
      if (!men && w && w[col]) parts.push(w[col] + ' won the women’s singles');
      if (!parts.length) return null;
      return { answer: 'At ' + slam + ' ' + year + ', ' + parts.join(' and ') + '. Source: the Lab’s Grand Slam singles ledger (Open Era).', links: [{ title: 'Tennis', url: 'tennis.html' }] };
    }
    const hits = F.az.filter(r => t.includes(' ' + r[0].toLowerCase() + ' ') || (r[1] && t.includes(' ' + r[1].toLowerCase() + ' '))).sort((a, b) => b[0].length - a[0].length);
    const r = hits[0]; if (!r) return null;
    const nm = r[0].charAt(0) + r[0].slice(1).toLowerCase();
    const src = (r[3] === 'w' || r[3] === 'p' || r[3] === 'sp') ? r[4] : '';
    const ans = (!r[2] || r[3] === 'q')
      ? (r[2] && r[2] !== 'No Red List category on record' ? 'The ' + nm + (r[1] ? ' (' + r[1] + ')' : '') + ' is filed as “' + r[2] + '”.' : 'Neither Wikidata nor the English Wikipedia taxobox gives an IUCN Red List category for the ' + nm + (r[1] ? ' (' + r[1] + ')' : '') + ', so I will not guess one.')
      : r[3] === 'sp' ? 'The ' + nm + ' has no separate Red List entry; its parent species is listed as ' + r[2] + '. Source: ' + src + '.'
      : src ? 'The ' + nm + (r[1] ? ' (' + r[1] + ')' : '') + ' is listed as ' + r[2] + ' on the IUCN Red List. Source: ' + src + '.'
      : 'The Lab records the ' + nm + ' as “' + r[2] + '”. That label is not an individually cited IUCN Red List category.';
    return { answer: ans, links: [{ title: r[0] + ' profile', url: 'animal.html?a=' + encodeURIComponent(r[5]) }, { title: 'Animals', url: 'animals.html' }] };
  }
  async function ask(q) {
    q = q.trim().slice(0, 1000); if (!q || asking) return; asking = true; go.disabled = true;
    say('you', q); input.value = ''; history.push({ role: 'user', text: q }); root.classList.add('thinking');
    for(const detail of log.querySelectorAll('details[open]'))detail.open=false;
    const preferences=root.querySelector('.lab-assist-preferences-content');preferences.hidden=true;root.querySelector('.lab-assist-preferences-toggle').setAttribute('aria-expanded','false');
    let res = null, curated = false;
    let brain = false;
    let guided = false;
    let facted = false;
    let conversed = false;
    let usedLive = false, ragged = false;
    const ask0 = q;
    /* T26: the conversation layer goes first: banter, follow-ups resolved from this visit's memory ("tell me more",
       "when was he born?", "take me there") and cross-wing records. A follow-up it cannot answer itself comes back
       rewritten ("when was Denny Hulme born?") so every engine below sees the full question. */
    await guideReady();
    try { if (window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.converse) { const cv = await window.LLL_BEAM_GUIDE.converse(q); if (cv) { if (cv.q) q = cv.q; if (cv.res) { res = cv.res; conversed = true; } } } } catch (e) { res = null; }
    /* T26: with beam-server connected, open-ended conversational turns go to the live AI first (museum-safe system
       prompt on the server, this visit's context attached); any failure falls straight back to the local engine. */
    if (!res && CONFIG.endpoint && !serverUnavailable && window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.openEnded && window.LLL_BEAM_GUIDE.openEnded(q)) { const lv = await live(q, 9000); if (lv) { res = lv; usedLive = true; } }
    try { if (!res) { res = await factAnswer(q); facted = !!res; } } catch (e) { res = null; }
    /* T37 grounded retrieval: a person asked for by any of their names is answered from that person's own row; anything else goes to the wayfinding
       guide first and then to the best matching passages. With beam-server connected, the live guide writes the answer from the same passages. */
    const RG = window.LLL_BEAM_RAG, GD = window.LLL_BEAM_GUIDE, sent = GD && GD.context ? GD.context() : null, asksWay = /\b(where (is|are|can|do)|take me|which (wing|room)|how do i get|go to|what('s| is) in (this )?(wing|district))\b/i.test(q), out = !!(GD && GD.offTopic && GD.offTopic(q));
    let got = null; if (!res && RG && !out) { try { got = await RG.answer(q, { room: here, subject: sent && sent.subject }); } catch (e) { got = null; } }
    const byName = got && got.byName && !asksWay;
    if (!res && got && CONFIG.endpoint && !serverUnavailable && !asksWay) { const lv = await live(q, 12000); if (lv) { res = lv; usedLive = true; } }
    if (!res && byName) { res = got; ragged = true; }
    try { if (!res && window.LLL_BEAM_GUIDE) { res = await window.LLL_BEAM_GUIDE.answer(q, history); guided = !!res; } } catch (e) { res = null; }
    if (!res && got) { res = got; ragged = true; }
    try { if (!res && window.LLL_BEAM_BRAIN) { res = await window.LLL_BEAM_BRAIN.answer(q, history); brain = !!res; curated = brain; } } catch (e) { res = null; }
    try { if (!res && window.LLL_BEAM_CURATOR) { res = await window.LLL_BEAM_CURATOR.answer(q, history); curated = !!res; } } catch (e) { res = null; }
    if (!res) res = releaseAnswer(q) || beamHigh43Answer(q); // navigation works without a server key
    if(res)mode.textContent=usedLive?'Live AI · Written from the Lab’s own passages':ragged?'Beam records · Quoted from the Lab’s own data, no live model':conversed?'Beam · Conversation memory and the Lab’s own records, no live model':facted?'Beam records · Read from the Lab’s own data, no live model':guided?'Beam guide · This website only, no live model':brain?'Beam reasoning · Local data, no live model':curated?'Beam curator · Local museum knowledge':'Website guide · Local museum knowledge';
    if (!res && CONFIG.endpoint && !serverUnavailable) { const lv = await live(q, 15000); if (lv) { res = lv; usedLive = true; } }
    if (res && res.answer && usedLive && !/^Live AI/.test(mode.textContent)) mode.textContent = 'Live AI · Website source retrieval';
    if (!res || !res.answer) {
      mode.textContent = CONFIG.endpoint ? 'Website guide · Live AI unavailable; using local index' : 'Website guide · Local index';
      res = beamHigh43Answer(q) || localAnswer(q);
      // Specific questions beyond wayfinding can fall back to the local field-note index.
      if (/\b(what|when|who|which|why|how|first|year|history|winner|won)\b/i.test(q) &&
          (res.answer.startsWith('I could not') || res.answer.startsWith('These look'))) {
        const archival = await knowledgeAnswer(q);
        if (archival) res = archival;
      }
      if (CONFIG.endpoint) res.answer = 'I’m using the Lab’s local guide because live AI is not available. ' + res.answer;
    }
    if (window.LLL_BEAM_BRAIN && (/^I could not find/.test(res.answer) || /^These museum pages match/.test(res.answer) && !(res.links || []).length)) { try { const rs = await window.LLL_BEAM_BRAIN.rescue(q); if (rs) res = rs; } catch (e) {} }
    if (!guided && !facted && !ragged && window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.weak(res)) { try { const rec = await window.LLL_BEAM_GUIDE.records(q); if (rec) { res = rec; mode.textContent = 'Beam guide · Read from the Lab’s own records'; } } catch (e) {} }
    /* T37: a person or thing the Lab does not hold gets a plain "not here", never a list of unrelated rooms */
    const whoQ = /^\s*(?:who(?:'s| is| was)|tell me about)\s+(.{2,80}?)\s*[?.!]*\s*$/i.exec(q);
    if (whoQ && !got && !guided && !facted && !conversed && !usedLive && !ragged && (!res || GD && GD.weak(res) || /^(I am not sure|These look|I could not)/.test(res.answer))) res = { answer: 'I don’t have ' + whoQ[1] + ' in the Lab, so I won’t guess. Try another spelling or an earlier name, or search all the rooms.', links: [{ title: 'Search every room', url: 'site-directory.html' }, { title: 'People Registry', url: 'people.html' }], guide: 'none' };
    let master = null; try { if (window.LLL_BEAM_BRAIN) master = await window.LLL_BEAM_BRAIN.master(res); } catch (e) {}
    history.push({ role: 'assistant', text: res.answer });
    try { if (window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.remember) window.LLL_BEAM_GUIDE.remember(q, res); } catch (e) { /* storage off */ }
    root.classList.remove('thinking');
    asking = false; go.disabled = false;
    say('bot', res.answer, res.links, master);
    suggest(res);
    /* T26: "take me there" opens the room after a moment, so the visitor sees where they are going */
    const dest = res.go && safeLink(res.go);
    if (dest && ask0) setTimeout(() => { location.href = dest; }, 1100);
  }
  /* T26: wait briefly for beam-guide.js, which this script adds with defer */
  function guideReady() {
    if (window.LLL_BEAM_GUIDE) return Promise.resolve();
    return new Promise(ok => { let n = 0; const iv = setInterval(() => { if (window.LLL_BEAM_GUIDE || ++n > 30) { clearInterval(iv); ok(); } }, 50); });
  }
  /* T26: one call to the connected beam-server; null on any failure so the local engine answers at once */
  async function live(qq, ms) {
    let typing = document.createElement('div'); typing.className = 'lab-assist-msg bot lab-assist-typing'; typing.innerHTML = '<p>Beam is thinking…</p>'; log.appendChild(typing); log.scrollTop = log.scrollHeight;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), ms || 12000);
    try {
      const ctx = window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.context ? window.LLL_BEAM_GUIDE.context() : null;
      const past = ctx && ctx.turns.length ? ctx.turns.reduce((a, x) => a.concat([{ role: 'user', text: x.q }, { role: 'assistant', text: x.a }]), []).filter(x => x.text) : history.slice(0, -1);
      const r = await fetch(CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ question: qq, page: here, history: past.slice(-(CONFIG.maxHistory || 8)), context: ctx ? { room: ctx.room, subject: ctx.subject } : null, memory: window.LLL_BEAM_CURATOR ? window.LLL_BEAM_CURATOR.memory() : null, systemPrompt: CONFIG.systemPrompt || undefined }) });
      if (r.ok) { const data = await r.json(); if (data && typeof data.answer === 'string' && data.answer.trim()) return data; }
      else if ([404, 405, 503].includes(r.status)) serverUnavailable = true;
    } catch (e) { /* offline, blocked or timed out: the local engine answers */ }
    finally { clearTimeout(timer); typing.remove(); }
    return null;
  }
  /* follow-up chips under the last answer: each one asks the question when pressed */
  function suggest(res) {
    log.querySelectorAll('.lab-assist-suggest').forEach(el => el.remove());
    const list = (res && res.sugg || []).filter(Boolean).slice(0, 3); if (!list.length) return;
    const box = document.createElement('div'); box.className = 'lab-assist-suggest';
    list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lab-assist-chip'; b.textContent = t; b.addEventListener('click', () => ask(t)); box.appendChild(b); });
    log.appendChild(box); log.scrollTop = log.scrollHeight;
  }
  function open(on) {
    if (on) focusBeforeOpen = document.activeElement;
    panel.hidden = !on; fab.setAttribute('aria-expanded', String(on));
    if (on) {
      if (!log.children.length) {
        const cur = PAGES.find(p => p.url === here);
        const tip = TIPS[here];
        const ctx = window.LLL_BEAM_GUIDE && window.LLL_BEAM_GUIDE.context ? window.LLL_BEAM_GUIDE.context() : null;
        const lastTurn = ctx && ctx.turns.length ? ctx.turns[ctx.turns.length - 1] : null;
        if (lastTurn) {
          say('bot', 'Welcome back! Last time you asked “' + lastTurn.q + '”' + (ctx.subject ? ', and we were talking about ' + ctx.subject.name : '') + '. Carry on, or ask me something new.' + (cur ? ' You’re on ' + cur.title + ' now.' : ''));
          if (ctx.subject) suggest({ sugg: ['Tell me more', 'Take me there', 'Forget that'] });
        } else say('bot', 'Hi, I’m Beam, the lab’s guide. I can point you to the right page, compare records across the wings, remember what we were just talking about, or tell you a joke.' + (cur ? ' You’re on ' + cur.title + '.' : '') + (tip ? ' ' + tip[0] : ''));
      }
      input.focus();
    } else {
      const target = focusBeforeOpen;
      if (target && typeof target.focus === 'function') target.focus();
      else fab.focus();
    }
  }
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const enabled = [...panel.querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')]
      .filter(el => !el.hidden && el.getClientRects().length);
    if (!enabled.length) return;
    const first = enabled[0], last = enabled[enabled.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  fab.addEventListener('click', () => open(panel.hidden));
  /* T26: other scripts (the Lab Induction) can open Beam with a question */
  window.LLL_BEAM_ASK = (qq) => { open(true); if (qq) ask(String(qq)); };
  root.querySelector('.lab-assist-x').addEventListener('click', () => { open(false); fab.focus(); });
  root.querySelector('.lab-assist-go').addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') ask(input.value); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  // Beam waves hello once per visit
  (function () {
    const bub = root.querySelector('.lab-assist-bubble'), tip = TIPS[here];
    let seen = false; try { seen = sessionStorage.getItem('lll_beam_hi') === '1'; } catch (e) { /* storage off */ }
    if (seen || !tip || document.querySelector('.night-hero') || matchMedia('(max-width: 600px)').matches) return;   // never over the Atrium's headline, and never by itself on a phone
    setTimeout(() => {
      if (!panel.hidden) return; bub.hidden = false; bub.textContent = tip[0]; root.classList.add('waving');
      try { sessionStorage.setItem('lll_beam_hi', '1'); } catch (e) { /* storage off */ }
      setTimeout(() => { bub.hidden = true; root.classList.remove('waving'); }, 9000);
    }, 3500);
    bub.addEventListener('click', () => { bub.hidden = true; open(true); });
    fab.addEventListener('click', () => { bub.hidden = true; });
  })();
  window.LabAssistant = { ask, localAnswer:q=>releaseAnswer(q)||beamHigh43Answer(q)||localAnswer(q), pages: PAGES, tours: TOURS };
})();
