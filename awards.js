/* Awards page (awards.html): a guide to the world's big entertainment awards, Oscar history, awards-season sweeps, and the EGOT tracker. */
(function () {
  if (!document.getElementById('awards-panel')) return;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;').replace(/'/g, '&#39;');
  const ctry = code => (typeof COUNTRIES !== 'undefined' ? COUNTRIES.find(c => c.code === code) : null);
  const NYS = 'Not in the awards ledger';
  const isPh = a => !a.since;   /* placeholder record: origin, founding year and description were never sourced */
  const whoTxt = a => (!a.who || /^Explore the programme/.test(a.who)) ? NYS : a.who;   /* decision body not in the awards ledger for these programmes */
  const hasTrophy = a => a.trophy && a.trophy !== 'Award programme' && !isPh(a);
  const subLine = a => isPh(a) ? 'Origin and founding year: ' + NYS : ctryLabel(a.country) + ' · since ' + a.since;
  const TERRITORY = { hk: '🇭🇰 Hong Kong SAR', tw: '🇹🇼 Taiwan' };   /* not in the 195-country list */
  const ctryLabel = code => { const c = ctry(code); return c ? `${c.flag} ${c.name}` : (TERRITORY[code] || code.toUpperCase()); };
  const panel = document.getElementById('awards-panel');

  /* ---------- PEGOT mode: one switch that marks EGOT and PEGOT winners on every tab ---------- */
  const PEGOT_KEY = 'lll_pegot_mode';
  const hasPegot = typeof PEGOT !== 'undefined';
  let pegotOn = false; try { pegotOn = hasPegot && localStorage.getItem(PEGOT_KEY) === 'on'; } catch (e) { /* storage off */ }
  const pegotOf = name => hasPegot ? PEGOT.find(p => p[0] === name) : null;
  // Everyone to mark in winner lists: [name, label, title]
  const MARKED = [].concat(
    EGOT_COMPETITIVE.map(p => [p[0], pegotOf(p[0]) ? 'PEGOT' : 'EGOT', pegotOf(p[0]) ? `PEGOT: EGOT completed ${p[6]}, plus a ${pegotOf(p[0])[1]}` : `EGOT completed ${p[6]}`]),
    EGOT_HONORARY.map(p => [p[0], pegotOf(p[0]) ? 'PEGOT*' : 'EGOT*', `${pegotOf(p[0]) ? 'PEGOT' : 'EGOT'} with an honorary award (${p[3]})`])
  );
  function mark(text) {   // escape a winner-list cell and, in PEGOT mode, tag EGOT and PEGOT winners
    let out = esc(text);
    if (!pegotOn) return out;
    MARKED.forEach(([name, label, title]) => {
      const n = esc(name); if (!out.includes(n)) return;
      out = out.split(n).join(`${n}<span class="pegot-tag${label.startsWith('P') ? ' p' : ''}" title="${esc(title)}">${label}</span>`);
    });
    return out;
  }
  const rowHasMarked = cells => cells.some(c => MARKED.some(m => String(c).includes(m[0])));
  const TABS = [
    { id: 'guide', label: '🏆 Awards guide' },
    { id: 'oscars', label: '🎬 Oscars, every year' },
    { id: 'season', label: '✨ Awards-season sweeps' },
    { id: 'egot', label: '🏅 EGOT tracker' }
  ];

  /* ---------- awards guide ---------- */
  let guideGroup = 'All', openAward = null, awardCat = null, winQuery = '', ceremonyYear = null, awardYearSort = 'newest';
  // Where to go back to when an award page is closed: the scroll position, the tab, and the card that was clicked
  let returnTo = null;
  const rememberSpot = (awardId, tab, el) => { returnTo = { y: window.scrollY, award: awardId, tab: tab || 'guide', top: el ? el.getBoundingClientRect().top : null }; };
  function goBack() {
    openAward = null; winQuery = ''; ceremonyYear = null;
    const r = returnTo; returnTo = null;
    if (r && r.tab !== 'guide') select(r.tab); else renderGuide();
    if (!r) return;
    const restore = () => {
      const btn = r.tab === 'guide' && r.top !== null && panel.querySelector(`[data-award="${r.award}"]`);
      window.scrollTo({ top: r.y, behavior: 'instant' });   // exact window.scrollY from before the award page opened
      if (btn) btn.focus({ preventScroll: true });
    };
    requestAnimationFrame(() => { restore(); setTimeout(restore, 120); });   // again once the cards have laid out
  }
  // Winner lists load on demand: awards-winners.js has only the index; each award's lists are in winners-<id>.js
  const W = typeof AWARD_WINNERS !== 'undefined' ? AWARD_WINNERS : {};
  const WIDX = typeof AWARD_WINNERS_INDEX !== 'undefined' ? AWARD_WINNERS_INDEX : {};
  const hasWinners = id => !!(WIDX[id] || W[id]);
  // Programme-wide certification is distinct from the structural quality of indexed records.
  const HISTORICALLY_CERTIFIED = new Set(['oscars','actor-awards','polar','mercury','pulitzer-music','kennedy','rock-hall','tonys','goya']);
  const winnersLoading = {};
  function loadWinners(id) {
    if (W[id] || !WIDX[id]) return Promise.resolve();
    return winnersLoading[id] || (winnersLoading[id] = new Promise(done => {
      const s = document.createElement('script'); s.src = `winners-${id}.js`;
      s.onload = s.onerror = () => done(); document.head.appendChild(s);
    }));
  }
  const loadAllWinners = () => Promise.all(Object.keys(WIDX).map(loadWinners));
  const CAT_LABELS = { picture: 'Best Picture', director: 'Best Director', actor: 'Best Actor', actress: 'Best Actress', screenplay: 'Best Screenplay' };
  const CAT_LABELS_BY_AWARD = { 'actor-awards': { picture: 'Outstanding Cast', actor: 'Male Actor in a Leading Role', actress: 'Female Actor in a Leading Role' } };
  // One award: its trophy photo (or a slot for it) and every winner, category by category
  const catsOf = id => W[id] || [];
  const catById = (id, c) => catsOf(id).find(x => x.id === c);
  // A calendar gap in an intermittent category is not a missing winner.
  const DOCUMENTED_GAP_NOTES = {
    razzies: {
      'worst-new-star': {
        note: '1990 ceremony: no Worst New Star award was presented, as confirmed by the organiser’s 1989-film archive.',
        url: 'https://web.archive.org/web/20120707044333/http://www.razzies.com/asp/content/XcNewsPlus.asp?articleid=29&cmd=view'
      },
      redeemer: {
        note: '2021 ceremony: the organiser lists nine voted categories plus a special Governors’ Award for 2020, but no Razzie Redeemer recipient. This documents the published-results gap; it is not a fabricated winner or an explicit no-award declaration.',
        url: 'https://razzies.com/razz-newz.html'
      }
    }
  };
  // Extra names under a winner (a cast, or a song's writers). A category can rename the label with `credit`.
  const castNote = (c, r) => r[4] ? `<span class="win-cast" title="${esc(r[4])}">${esc(c.credit || 'Cast')}: ${esc(r[4])}</span>` : '';
  const TITLE_IDS = ['picture', 'film', 'tv-drama', 'tv-comedy', 'tv-limited', 'animated', 'non-english', 'box-office', 'tv-drama-ensemble', 'tv-comedy-ensemble', 'international', 'doc-feature', 'doc-short', 'short-animated', 'short-live'];
  // Columns for one category: does it have sub-categories (Drama / Musical or Comedy...), and is the second column ever filled?
  function layoutOf(a, c) {
    const cols = c.cols || (COLS[a.id] ? (typeof COLS[a.id] === 'function' ? COLS[a.id](c.id) : COLS[a.id]) : ['Winner', c.id === 'picture' && a.id === 'oscars' ? 'Producers' : 'Film or show']);
    return { cols, sub: c.rows.some(r => r[1]), second: !!cols[1] && c.rows.some(r => r[3]), subLabel: c.subLabel || 'Category' };
  }
  function winnerRow(a, c, r, opts) {   // one table row; opts.showCat adds the category, opts.showAward the award, opts.lay the single-category layout
    const isTitle = c.title || TITLE_IDS.includes(c.id) || (a.id === 'bafta' && ['film', 'british-film', 'not-english', 'documentary', 'debut', 'short-film', 'short-animation', 'children', 'un-award', 'special-award'].includes(c.id));
    const lay = opts.lay;
    const winner = `<strong>${isTitle ? esc(r[2]) : mark(r[2])}</strong>${castNote(c, r)}`;
    if (lay) return `<tr${opts.first ? ' class="yr-start"' : ''}>
      <td class="win-year">${opts.first === false ? '' : r[0]}</td>
      ${lay.sub ? `<td class="win-subcol">${r[1] ? esc(r[1]) : ''}</td>` : ''}
      <td>${winner}</td>
      ${lay.second ? `<td>${esc(r[3])}</td>` : ''}</tr>`;
    return `<tr>
      ${opts.showAward ? `<td>${a.icon} ${esc(a.name.replace(/ \(.*\)$/, ''))}</td>` : ''}
      <td class="win-year">${r[0]}</td>
      <td><button type="button" class="win-catlink" data-goaward="${a.id}" data-gocat="${c.id}">${esc(c.label)}</button>${r[1] ? `<span class="win-sub">${esc(r[1])}</span>` : ''}</td>
      <td>${winner}</td>
      <td>${esc(r[3])}</td></tr>`;
  }
  // Column headings for awards whose lists aren't "winner + film"
  const COLS = { cannes: ['Film', 'Director'], venice: ['Film', 'Director'], berlin: ['Film or recipient', 'Film or director'], polar: ['Laureate', 'Country'],
    mercury: ['Artist', 'Album'], 'pulitzer-music': ['Composer', 'Work'], kennedy: ['Honoree', ''], 'rock-hall': ['Inductee', ''],
    grammys: id => id === 'bna' ? ['Artist', 'Note'] : id === 'aoty' ? ['Artist', 'Album'] : id === 'soty' ? ['Songwriters', 'Song'] : ['Artist', 'Record'],
    emmys: ['Series', ''], bafta: id => id === 'film' ? ['Film', ''] : id === 'not-english' ? ['Film', 'Country'] : ['british-film', 'animated', 'children'].includes(id) ? ['Film', 'Director'] : id === 'documentary' ? ['Film', 'Director or recipients'] : ['debut', 'short-film', 'short-animation'].includes(id) ? ['Film', 'Recipients'] : ['fellowship', 'rising-star', 'british-contribution'].includes(id) ? ['Recipient', ''] : id === 'un-award' ? ['Film', ''] : id === 'special-award' ? ['Film', 'Director'] : ['Winner', 'Film'], cesar: ['Film', 'Director'], goya: ['Film', 'Director'], vmas: ['Artist', 'Video'], brits: ['Artist', 'Album'], razzies: ['Film', ''], 'latin-grammys': ['Artist', 'Album'], oliviers: ['Recipient', 'Production or context'], 'japan-academy': ['Film', 'Director'], filmfare: ['Film', ''], junos: ['Artist', 'Album'], aacta: ['Film', 'Note'], aria: ['Artist', 'Album'], 'intl-emmys': ['Series', 'Country'], 'canadian-screen': ['Film', 'Awarded at'], logies: ['Winner', 'Show'], helpmann: ['Musical', ''], bbmas: ['Artist', 'Note'], 'blue-dragon': ['Film', 'Director'], 'golden-horse': ['Film', 'Director'], 'kids-choice': ['Winner', 'Film'], 'american-comedy': ['Winner', 'Film or show'], peabody: ['Winner', 'Note'], amas: ['Artist', 'Note'],
    tonys: id => ['play', 'musical', 'revival-play', 'revival-musical'].includes(id) ? ['Show', 'Writer or producers'] : ['Winner', 'Show'] };
  // Where each winner list comes from (shown under the table)
  const SOURCES = { oscars: 'Historically certified from 1929 through the March 2026 ceremony against the Academy\'s 98 official ceremony archives, Academy Awards Database, official Jean Hersholt/Irving Thalberg histories, and separate Scientific and Technical honours. All 43 indexed categories and 3,516 recipient records have been reconciled: 2,524 official main/honorary winner items (including jointly credited historical awards) and 998 distinct Sci-Tech citations. Corrections from Academy source pages and acceptance speeches are documented in AWARDS-OSCARS-FULL-HISTORICAL-CHECK-2026-10-28.json. Governors honorees are catalogued by associated Oscar edition, which can differ from their presentation date.',
    globes: "The base index comes from an open Golden Globes dataset (1944–2020), with 2021–2026 categories added by us. All 83 organiser annual winner archives (1944–2026) were checked: their 1,843 named annual winner blocks find initial counterparts in the Lab, with 77 DeMille/Burnett award-list entries. A separate second-pass check of 133 official person, film and programme profiles independently confirms ALL 153 other indexed rows, including early ties and group awards. Four overlooked retired category collections and 26 absent winning rows were restored, five incorrect imported records removed (including two misplaced 1957 foreign-star honourees), and three TV Drama creator credits corrected to winning series. This is NOT yet full historical certification: eight annual archive sections have blank or irregular winner markup, including three remaining source gaps (1956 Special Achievement, 1964 foreign-film English, 1988 TV drama actress), and strict category-by-year/no-award completeness remains to be independently adjudicated. The 1956 honouree was not invented. Two wrong DeMille overview years are checked against organiser event accounts. See AWARDS-GLOBES-OFFICIAL-ARCHIVE-INVENTORY-2026-10-28.json and AWARDS-GLOBES-PROFILE-REVIEW-2026-10-28.json.",
    'actor-awards': "From the SAG Awards' own list (1995–2023), with 2024–2026 added by us, and the two stunt ensemble awards (since 2008) from Wikipedia's ceremony pages. Casts list every actor who shared the award.",
    'critics-choice': "The archive now includes 78 category collections and 1,063 indexed winners, including early family film and made-for-TV picture honours, Joel Siegel humanitarian recipients, Music + Film, Freedom, Television Icon, Inspiration, Film/TV Genius and separate Real TV / Super Awards distinctions. The 21st and 22nd ceremonies BOTH occurred in 2016 (January and December); preserve their distinct actual dates. All 924 non-quarantined original organiser winner lines match the correct award-year and category. An additional 147 local records have exact, dated historical source witnesses; none of the 1,063 indexed rows is left without either a matching organiser line or an individually cited historical witness. Corrections include 2015 Genius recipient Ron Howard (not presenter Chris Hemsworth), separate 2019 Real TV talk honours, and placing the 2021 Soul animation win in the separate Super Awards. The republished archives contain 18 incorrect/copy-pasted winner marks. Crucially, proving the provenance of rows already in the Lab is NOT proof that all historical year-category awards are present: the exhaustive annual and special-category inventory remains under audit, and this programme is NOT historically certified. Source index: https://www.criticschoice.com/critics-choice-awards-archives/.",
    tonys: "Historically certified against the Tony Awards' official annual archives for all 79 ceremony editions, 1947–2026: 1,999 recipients and honorees across 45 category collections, including historical category changes, special honours and the delayed 2020-labelled ceremony held in 2021. The source and the exact category/recipient verification scope are documented in the Tony certification report. Separate Play and Musical design awards and historic combined design distinctions remain intact.",
    cannes: 'Checked against the festival\'s own records. Shared prizes show every winner. There was no festival in 1948, 1950, 1968 (stopped part-way), or 2020.',
    venice: 'No Golden Lion was given in 1953 and 1956, or from 1969 to 1979.',
    berlin: 'Golden Bear historical winners and official Berlinale International Jury prizes for 2023–2026; 2026 official, short-film, generation, independent and audience awards. Sources: Berlinale 2023–2026 awards bulletins and festival archive. Earlier years of many categories remain to be filled.',
    polar: 'From the Polar Music Prize\'s own list. There was no prize in 2021.',
    mercury: 'Every winner since the first prize in 1992. The 2026 prize went to RAYE on 22 October 2026.',
    'pulitzer-music': 'Every winner through 2026. No prize was given in 1953, 1964, 1965, or 1981.',
    kennedy: 'From the Kennedy Center\'s list. Bill Cosby\'s 1998 honour was rescinded in 2018.',
    grammys: "The archive currently indexes 188 historical category collections and 5,007 winner/honouree entries, 1959–2026. The original Recording Academy has changed, merged and retired numerous award names over time. The indexed names and recipients are useful for browsing, but every year-specific category and winner has NOT yet been independently reconciled against complete organiser rosters; historical certification remains open.",
    emmys: "The curated Primetime and related Creative Arts Emmy history contains 69 category collections and 3,261 records. Category names and ceremony dates have changed, including the delayed 2023 ceremony held in January 2024. The full historical original-category inventory and all recipients have not yet passed source certification; consult the Television Academy for disputed or absent early-year honours.",
    bafta: "72 category collections and 2,719 winner/honouree records are indexed from 1948–2026, including film, fellowship and other BAFTA distinctions. Some historical entries come from secondary published lists; individual 2023–2026 film ceremonies have extra first-party category checks. The entire history of Film, TV, Crafts and Games has not been certified as complete.",
    cesar: "The César index contains 41 historical category collections and 1,183 award records, 1976–2026. Retired and additional prizes have been restored from Académie sources, including student, producers, technical and innovation categories. Older ceremony categories and credits remain under independent historical verification; an omitted winner is not proof that no prize was given.",
    goya: "The Goya Awards are FULLY historically certified for the 40 ceremonies 1987–2026: 32 indexed historical category collections, 1,070 source-reconciled original category-year entries and 1,072 winning recipients/honourees. The original Spanish Film Academy pages were checked, including honorary and international honours and recorded ties. See AWARDS-GOYA-FULL-HISTORICAL-CERTIFICATE-2026-10-29.json.",
    vmas: 'Historical categories indexed from the first show in 1984; a complete first-party historical inventory remains unverified. Now 64 categories and 972 winners, 1984–2026; retired categories end when they were dropped, and categories that began later start later.',
    oliviers: 'Best New Musical historical winners plus every named 2026 Olivier competitive and special award category, from the Society of London Theatre announcement of 12 April 2026. Now 48 categories and 1,137 winners, 1976–2026; retired categories end when they were dropped, and categories that began later start later. Early years of some categories may still have gaps.',
    'japan-academy': 'Indexed historical category collections based on published sources; not verified as an exhaustive original-organiser roster. Picture, Director, Screenplay and the four acting prizes run from the first ceremony in 1978 to March 2026; Animation from 2007; the craft prizes, Newcomer and the honorary awards from 2000 (earlier years are not in our sources yet).',
    filmfare: "The Filmfare Awards currently index 34 category collections and 1,622 winners, 1954–2025. Recent ceremonies have independently checked organiser category inventories, but the complete historical original annual categories, special prizes and winners have not yet been exhaustively reconciled. There were no ceremonies in 1987 or 1988.",
    aacta: 'Headline award: Best Film (the AFI Award until 2010), every year since 1969, via Wikipedia (which cites the Academy\'s own records). Before 1976 it was a gold, silver or grand prix prize rather than a competition. Now 109 categories and 2,007 winners, 1967–2026; retired categories end when they were dropped, and categories that began later start later.',
    'canadian-screen': 'Headline award: Best Motion Picture, every year since the Canadian Film Awards introduced a feature-film prize in 1964, through the Genie Awards (1980–2012) and the Canadian Screen Awards. Years are the year the films came out. Before 1971 there was also a Film of the Year award, listed separately. Via Wikipedia, citing the Academy\'s own records. Now 51 categories and 1,525 winners, 1949–2026; retired categories end when they were dropped, and categories that began later start later.',
    logies: 'Headline award: The Gold Logie, voted by the public, every year since it began in 1960, via Wikipedia (which cites TV Week\'s own records). Some early years had separate male and female winners. There were no ceremonies in 2020 or 2021. Now 67 categories and 1,188 winners, 1960–2026; retired categories end when they were dropped, and categories that began later start later.',
    'blue-dragon': 'Headline award: Best Film, every year since the first Blue Dragon Awards in 1963, via Wikipedia (which cites the awards\' own records). The awards were not held from 1974 to 1989. Now 30 categories and 952 winners, 1963–2025; retired categories end when they were dropped, and categories that began later start later.',
    'kids-choice': '91 indexed historical categories and 766 recorded winners/honourees, 1988–2025. Nickelodeon’s own 2025 post-ceremony report confirms 34 competition winners and two separately presented Silver Blimp honours (Rihanna Icon Award; Jack Black King of Comedy). The 2025 Favorite Video Game result is DISPUTED: the site and several independent lists give Roblox, while NBC and E! published Just Dance 2025 Edition; the original organiser’s results text omits this category. Treat that year as source-qualified, not historically certified. The next ceremony is November 14, 2026, with 36 nominated categories; three new nomination headings are Watch Party: Kids’ Choice, Favorite On-Screen Duo/Trio and Favorite Clutch Player of the Year. No 2026 winner has been announced. See AWARDS-KCA-2025-COMPLETE-ORIGINAL-WINNER-WITNESSES-2026-10-29.json and AWARDS-2026-UPCOMING-CEREMONY-SOURCE-GATES-2026-10-29.json.',
    peabody: 'Every Peabody winner from 2021 to 2026, in every category, via Wikipedia (which cites the Peabody Awards\' own announcements), plus the 2020 special honours and entertainment winners. The Peabodys have honoured thousands of programmes since 1941; earlier decades are still to come.',
    'american-comedy': '43 historically distinct category collections and 267 winner/honouree records, 1987–2001 and the 2014 revival. Six complete ceremony scopes pass independent comparisons. In the ten other ceremony years, all 157 current recipients have at least one named outside witness, but 72 have no contemporary/specialist corroboration and none of those ten ceremonies has a fully verified original category inventory. Penny Marshall’s 1992 award/nominations status, Debbie Reynolds’ lifetime year and a possible 1999 tie remain disputed. NOT HISTORICALLY CERTIFIED.',
    'golden-horse': "Golden Horse archive, 1962–2025: the 2002–2008 full historical winners lists have now supplied 58 previously absent technical, creative, audience, shared and special honour recipient entries; 31 indexed category collections and 1,063 recipients in all. Published year-by-year records are linked in AWARDS-GOLDEN-HORSE-2002-2008-FULL-ROSTER-RESTORATION-2026-10-30.json. The decades before 2002 and certain later year-specific award histories are still undergoing a full category-by-category completeness check; a 2008 visual-effects personnel credit remains disputed. The programme is NOT HISTORICALLY CERTIFIED. The 2026 ceremony has not yet taken place.",
    bbmas: 'Headline award: Top Artist (called Artist of the Year until 2010), every year it was given, via Wikipedia (which cites Billboard\'s own winners lists). It was not given in 1994 or from 2007 to 2010. Now 101 categories and 1,048 winners, 1990–2024; retired categories end when they were dropped, and categories that began later start later. No ceremony after 2024 was found.',
    amas: 'Headline award: Artist of the Year, every year it was given since 1996, via Wikipedia (which cites the AMAs\' winners lists). It was not given in 1997, 1998, 2000, 2023 or 2024. Now 91 categories and 1,259 winners, 1974–2026; retired categories end when they were dropped, and categories that began later start later.',
    helpmann: 'Headline award: Best Musical, every year the Helpmanns were held (2001–2019), via Wikipedia (which cites the awards\' own records). The 2020 and 2021 awards were cancelled, and none have been held since. Now 51 categories and 805 winners, 2001–2021; retired categories end when they were dropped, and categories that began later start later. The Helpmanns have not been held since 2019 (2020 and 2021 were cancelled); the 2021 rows are the 2020 industry-achievement awards, presented in May 2021.',
    'intl-emmys': 'Headline award: Best Drama Series, every year since the category began in 2002, via Wikipedia (which cites the International Academy\'s own records). Now 32 categories and 602 winners, 1973–2025; retired categories end when they were dropped, and categories that began later start later. The 2026 ceremony is in November.',
    aria: 'Headline award: Album of the Year, every year since the first ARIA Awards in 1987, via Wikipedia (which cites ARIA\'s own records). Now 52 categories and 1,180 winners, 1987–2026; retired categories end when they were dropped, and categories that began later start later.',
    junos: 'Headline award: Album of the Year, every year since 1974, via Wikipedia (which cites the Junos\' own records). It was Best Selling Album until 1979; there was no ceremony in 1988. Now 76 categories and 1,973 winners, 1970–2026; retired categories end when they were dropped, and categories that began later start later.',
    'latin-grammys': "The Latin Grammy Awards currently index 67 category collections and 1,262 winners/honourees, 2000–2025. The organiser announced the 2026 category roster for its November ceremony, but the 2026 winners are not yet available. Some annual category inventories and older winner credits remain unverified; this is not a complete-history certificate.",
    razzies: "The Golden Raspberry Awards currently index 47 distinct award categories and 495 winner/honouree records, 1981–2026. Individual recent ceremonies and historic competition category headings have been checked against organiser or independently published sources. Complete original first-party ceremony inventories, especially early one-off and special prizes, are not confirmed for 1981–2017; the full programme remains uncertified.",
    brits: "The British Record Industry awards began with a special 1977 ceremony and resumed annually in 1982. The official 1982–2025 year-by-year history and 2026 winner page have been inventoried, revealing retired honours including the Freddie Mercury Award, a 1985 comedy record, a 1998 best-selling album act award and the 1999 Titanic soundtrack win. The modern official pages contain some incomplete names or conflicting historical credits, and the 1977 organiser year page is unavailable; therefore the BRIT Awards are still under historical review, not certified complete. Now 34 category collections and 659 indexed winner records, 1977–2026.",
    'rock-hall': 'Performer, Musical Influence / Early Influence, Musical Excellence and Ahmet Ertegun / Non-Performer classes reconciled with the Hall’s official class archive, 1986–2025, plus the announced 2026 class. The 2026 ceremony has not yet taken place.' };

  // One award: its trophy photo (or a slot for it) and every winner in every category
  function renderAward(a) {
    if (WIDX[a.id] && !W[a.id]) {   // fetch this award's lists first, then draw
      panel.innerHTML = `<button type="button" class="btn award-back">← Back</button><p class="awards-intro" style="margin-top:18px">Loading the ${esc(a.name)} winners…</p>`;
      panel.querySelector('.award-back').addEventListener('click', goBack);
      loadWinners(a.id).then(() => { if (openAward === a.id) renderAward(a); });
      return;
    }
    const cats = catsOf(a.id), has = cats.length > 0;
    if (!awardCat || !catById(a.id, awardCat)) awardCat = has ? cats[0].id : null;
    const groups = [...new Set(cats.map(c => c.group))];
    const head = cats.filter(c => c.group === 'Headline');
    const total = cats.reduce((n, c) => n + c.rows.length, 0);
    const ceremonyYears = [...new Set(cats.flatMap(c => c.rows.map(r => r[0])))].sort((x,y) => y-x);
    if (ceremonyYear !== null && !ceremonyYears.includes(ceremonyYear)) ceremonyYear = null;
    panel.innerHTML = `
      <button type="button" class="btn award-back">← Back</button>
      <div class="award-detail">
        <figure class="trophy-slot">
          <img src="trophy-${a.id}.jpg" alt="The ${esc(a.name)} trophy" onerror="this.closest('figure').classList.add('empty'); this.remove()">
          <div class="trophy-empty" aria-hidden="true"></div>
          ${hasTrophy(a) ? `<figcaption>${esc(a.trophy)}</figcaption>` : ''}
        </figure>
        <div class="award-detail-text">
          <h3>${a.icon} ${esc(a.name)}</h3>
          <p class="award-sub">${subLine(a)}${a.big5 ? ' <span class="award-flag">Big 5</span>' : ''}${a.egot ? ` <span class="award-flag egot">${a.egot}</span>` : ''}</p>
          <p class="award-who"><strong>Who decides:</strong> ${esc(whoTxt(a))}</p>
          <p class="award-fact">${isPh(a) ? NYS + ' — the category records below are the only sourced material.' : esc(a.fact)}</p>
          <p class="trophy-note"><strong>About the photo:</strong> it shows the standard trophy. ${a.trophySpecial ? esc(a.trophySpecial) + ' ' : ''}Special or honorary versions with a different design aren't shown.</p>
          ${has ? `<p class="award-source-scope"><strong>Historical completeness:</strong> ${HISTORICALLY_CERTIFIED.has(a.id) ? 'Full programme original-source history certified' : 'Provisional archive — available records are published for exploration. Historical categories and recipient credits will be comprehensively vetted in the final source review; gaps and conflicting sources may remain.'}</p>` : ''}
          ${has ? `<p class="award-count"><strong>${total.toLocaleString('en')}</strong> recorded winners/honourees in <strong>${cats.length}</strong> ${cats.length === 1 ? 'category collection' : 'category collections'} across <strong>${ceremonyYears.length}</strong> recorded years.</p>` : ''}
        </div>
      </div>
      ${has ? `
        <div class="award-picker">
          <div class="week-tabs ally-groups award-cats" role="group" aria-label="Main categories">${head.map(c => `<button type="button" class="week-tab${c.id === awardCat ? ' active' : ''}" data-cat="${c.id}">${esc(c.label)}</button>`).join('')}</div>
          <label class="award-allcats">Every category <select id="cat-select">${groups.map(g => `<optgroup label="${esc(g === 'Headline' ? 'Main categories' : g)}">${cats.filter(c => c.group === g).map(c => `<option value="${c.id}"${c.id === awardCat ? ' selected' : ''}>${esc(c.label)} (${c.rows.length})</option>`).join('')}</optgroup>`).join('')}</select></label>
          <label class="award-allcats">All recorded categories in a ceremony year <select id="ceremony-year"><option value="">Browse a single category</option>${ceremonyYears.map(y => `<option value="${y}"${ceremonyYear === y ? ' selected' : ''}>${y}${a.id === 'oscars' && y === 1930 ? ' · two ceremonies' : ''}</option>`).join('')}</select></label>
          <label class="award-allcats">History order <select id="winner-sort-order"><option value="newest"${awardYearSort === 'newest' ? ' selected' : ''}>Newest to oldest</option><option value="oldest"${awardYearSort === 'oldest' ? ' selected' : ''}>Oldest to newest</option></select></label>
        </div>
        <div class="search-row" style="margin:0 0 12px;"><input type="text" id="win-search" class="search-input" placeholder="Search every ${esc(a.name.replace(/ \(.*\)$/, ''))} winner: a name, film, show, or year…" value="${esc(winQuery)}" autocomplete="off"></div>
        <p class="win-status" id="win-status" aria-live="polite"></p>
        <div class="sport-table-wrap"><table class="sport-table award-table"><thead id="win-head"></thead><tbody id="win-body"></tbody></table></div>
        <div id="award-more-results" class="award-more-results"></div>
        <p class="fossil-note">${SOURCES[a.id] || ''} ${a.id === 'game-awards' ? 'The 2014–2016 ceremony results are reconstructed from dated contemporary winner lists, rather than an available organiser Rewind archive: <a href="https://gameinformer.com/b/news/archive/2014/12/05/here-are-the-winners-of-the-game-awards-2014" target="_blank" rel="noopener noreferrer">2014 report ↗</a> · <a href="https://gameinformer.com/b/news/archive/2015/12/03/the-game-awards-2015-winners-news-and-reveals" target="_blank" rel="noopener noreferrer">2015 report ↗</a> · <a href="https://stevivor.com/news/game-awards-2016-winners/" target="_blank" rel="noopener noreferrer">2016 report ↗</a>. These historical entries remain provisional.' : ''} ${a.id === 'oscars'
          ? 'The Lab dates its results by <strong>actual ceremony year</strong>. The Academy labels its third, fourth and fifth ceremonies 1931, 1932 and 1933 for their eligibility seasons, but they were presented in <strong>1930, 1931 and 1932</strong> respectively. Thus the Lab correctly shows two 1930 ceremonies and no 1933 ceremony. <a href="https://www.oscars.org/oscars/ceremonies/1931" target="_blank" rel="noopener noreferrer">Academy ceremony chronology ↗</a> · <a href="https://awardsdatabase.oscars.org/" target="_blank" rel="noopener noreferrer">Academy awards database ↗</a>.'
          : a.id === 'tonys'
          ? 'Years normally follow the organiser’s award archive. <strong>The 74th Tonys are indexed under 2020</strong> for the 2019–20 Broadway season, but their ceremony took place on <strong>26 September 2021</strong> after the pandemic postponement. <a href="https://www.tonyawards.com/history/year-by-year/2020/" target="_blank" rel="noopener noreferrer">Tony Awards’ official explanation ↗</a>.'
          : 'Years are when the ceremony was held.'}</p>`
      : `<p class="awards-intro" style="margin-top:18px">The full list of winners for this award is coming soon.</p>`}`;
    panel.querySelector('.award-back').addEventListener('click', goBack);
    if (!has) return;
    const pick = id => { awardCat = id; ceremonyYear = null; winQuery = ''; renderAward(a); };
    panel.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => pick(b.dataset.cat)));
    panel.querySelector('#cat-select').addEventListener('change', e => pick(e.target.value));
    panel.querySelector('#ceremony-year').addEventListener('change', e => { ceremonyYear = e.target.value ? Number(e.target.value) : null; winQuery = ''; renderAward(a); });
    panel.querySelector('#winner-sort-order').addEventListener('change', e => { awardYearSort = e.target.value; draw(); });
    const body = panel.querySelector('#win-body'), head2 = panel.querySelector('#win-head'), input = panel.querySelector('#win-search'), st = panel.querySelector('#win-status'), more = panel.querySelector('#award-more-results');
    let currentList = [], shown = 0;
    const PAGE_SIZE = 250;
    function displayBatch(items, emptyMessage) {
      currentList = items; shown = 0; body.innerHTML = '';
      const addMore = () => {
        const next = currentList.slice(shown, shown + PAGE_SIZE);
        body.insertAdjacentHTML('beforeend', next.map(item => winnerRow(a, item[0], item[1], { showCat: true })).join(''));
        shown += next.length;
        more.innerHTML = shown < currentList.length ? `<button type="button" class="btn award-load-more">Show next ${Math.min(PAGE_SIZE, currentList.length - shown)} of ${(currentList.length - shown).toLocaleString('en')} remaining</button>` : '';
        more.querySelector('button')?.addEventListener('click', addMore);
      };
      if (items.length) addMore();
      else { body.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-dim);">${emptyMessage}</td></tr>`; more.innerHTML = ''; }
    }
    const draw = () => {
      const q = winQuery.trim().lllFold();
      if (q) { // All matches remain available; render in batches, not a silent 400-row cutoff.
        const hits = [];
        cats.forEach(c => c.rows.forEach(r => { if (r.join(' ').lllFold().includes(q) || c.label.lllFold().includes(q)) hits.push([c, r]); }));
        hits.sort((x, y) => awardYearSort === 'oldest' ? x[1][0] - y[1][0] : y[1][0] - x[1][0]);
        head2.innerHTML = '<tr><th>Year</th><th>Category</th><th>Winner</th><th>Film or show</th></tr>';
        st.textContent = `${hits.length.toLocaleString('en')} matching ${hits.length === 1 ? 'win' : 'wins'} across all categories. All matches are accessible below.`;
        displayBatch(hits, `No winners match "${esc(winQuery)}".`);
      } else if (ceremonyYear !== null) { // Show an entire recorded year at once (including ties and special awards).
        const yearEntries = cats.flatMap(c => c.rows.filter(r => r[0] === ceremonyYear).map(r => [c, r]));
        const categoryCount = new Set(yearEntries.map(e => e[0].id)).size;
        yearEntries.sort((x, y) => (x[0].group === 'Headline' ? -1 : y[0].group === 'Headline' ? 1 : 0) || x[0].label.localeCompare(y[0].label) || String(x[1][2]).localeCompare(String(y[1][2])));
        head2.innerHTML = '<tr><th>Year</th><th>Category</th><th>Winner / honouree</th><th>Film, work or context</th></tr>';
        st.textContent = `${ceremonyYear}: ${yearEntries.length} recorded winner/honouree ${yearEntries.length === 1 ? 'entry' : 'entries'} in ${categoryCount} ${categoryCount === 1 ? 'category' : 'categories'}. ${a.id === 'oscars' && ceremonyYear === 1930 ? 'Both 1930 ceremonies are displayed together. ' : ''}This reflects the current archive; any unverified historical omissions remain under review.`;
        displayBatch(yearEntries, 'No winners are currently recorded for this ceremony year.');
      } else {
        const c = catById(a.id, awardCat), lay = layoutOf(a, c);
        head2.innerHTML = `<tr><th>Year</th>${lay.sub ? `<th>${esc(lay.subLabel)}</th>` : ''}<th>${esc(lay.cols[0])}</th>${lay.second ? `<th>${esc(lay.cols[1])}</th>` : ''}</tr>`;
        const exception = DOCUMENTED_GAP_NOTES[a.id]?.[c.id];
        st.textContent = [c.note, exception?.note].filter(Boolean).join(' · ');
        if(exception){const source=document.createElement('a');source.href=exception.url;source.target='_blank';source.rel='noopener noreferrer';source.textContent=' Original organiser record ↗';st.append(source)}
        let last = null;
        body.innerHTML = c.rows.slice().sort((x, y) => awardYearSort === 'oldest' ? x[0] - y[0] : y[0] - x[0]).map(r => { const first = r[0] !== last; last = r[0]; return winnerRow(a, c, r, { first, lay }); }).join('');
        more.innerHTML = '';
      }
    };
    body.addEventListener('click', e => { const b = e.target.closest('[data-gocat]'); if (b) pick(b.dataset.gocat); });
    input.addEventListener('input', () => { winQuery = input.value; draw(); });
    draw();
  }
  /* ---------- search every winner of every award ---------- */
  function initGlobalSearch() {
    const input = document.getElementById('award-everyone'), out = document.getElementById('award-everyone-result');
    if (!input || !out) return;
    let t = 0;
    let globalQueryVersion = 0;
    const PAGE_SIZE = 250;
    const run = () => {
      const q = input.value.trim().lllFold();
      const thisQuery = ++globalQueryVersion;
      if (q.length < 2) { out.innerHTML = ''; return; }
      if (Object.keys(WIDX).some(id => !W[id])) {   // first search: load every award's lists, then search
        out.innerHTML = '<p class="win-status">Loading every winner list…</p>';
        loadAllWinners().then(run); return;
      }
      const hits = [];
      AWARDS.forEach(a => catsOf(a.id).forEach(c => c.rows.forEach(r => { if (r.join(' ').lllFold().includes(q)) hits.push([a, c, r]); })));
      hits.sort((x, y) => y[2][0] - x[2][0]);
      const byAward = {}; hits.forEach(h => { byAward[h[0].name] = (byAward[h[0].name] || 0) + 1; });
      out.innerHTML = hits.length ? `
        <p class="win-status">${hits.length.toLocaleString('en')} ${hits.length === 1 ? 'win' : 'wins'}: ${Object.entries(byAward).map(([n, k]) => `${esc(n.replace(/ \(.*\)$/, ''))} ${k}`).join(' · ')}. All matches can be viewed below.</p>
        <div class="sport-table-wrap"><table class="sport-table award-table"><thead><tr><th>Award</th><th>Year</th><th>Category</th><th>Winner</th><th>Film or show</th></tr></thead>
        <tbody id="all-winners-body"></tbody></table></div><div id="all-winners-more" class="award-more-results"></div>`
        : `<p class="win-status">No winner matches "${esc(input.value)}" in the ${AWARDS.filter(a => hasWinners(a.id)).length} awards that have winner lists so far.</p>`;
      if (hits.length) {
        const target = out.querySelector('#all-winners-body'), nextButton = out.querySelector('#all-winners-more');
        let shown = 0;
        const addMore = () => {
          if (thisQuery !== globalQueryVersion) return; // Do not append results from a superseded search.
          const batch = hits.slice(shown, shown + PAGE_SIZE);
          target.insertAdjacentHTML('beforeend', batch.map(([a,c,r]) => winnerRow(a,c,r,{showAward:true,showCat:true})).join(''));
          shown += batch.length;
          nextButton.innerHTML = shown < hits.length ? `<button type="button" class="btn award-load-more">Show next ${Math.min(PAGE_SIZE,hits.length-shown)} of ${(hits.length-shown).toLocaleString('en')} remaining</button>` : '';
          nextButton.querySelector('button')?.addEventListener('click',addMore);
        };
        addMore();
      }
    };
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 120); });
    out.addEventListener('click', e => {
      const b = e.target.closest('[data-goaward]'); if (!b) return;
      rememberSpot(b.dataset.goaward, currentTab);
      openAward = b.dataset.goaward; awardCat = b.dataset.gocat; winQuery = '';
      select('guide'); panel.scrollIntoView({ block: 'start' });
    });
  }
  function renderGuide() {
    if (openAward) { const a = AWARDS.find(x => x.id === openAward); if (a) return renderAward(a); openAward = null; }
    const groups = ['All', ...AWARD_GROUPS];
    const list = AWARDS.filter(a => guideGroup === 'All' || a.group === guideGroup);
    panel.innerHTML = `
      <p class="awards-intro">${AWARDS.length} of the world's best-known awards for film, TV, music, and theatre: where they're from, how winners are picked, and what the trophy looks like. The five marked <span class="award-flag">Big 5</span> make up film's awards season (win all five and it's a Big 5 sweep); <span class="award-flag egot">E</span><span class="award-flag egot">G</span><span class="award-flag egot">O</span><span class="award-flag egot">T</span> are the four in an EGOT.${pegotOn ? ' PEGOT mode is on, so the Pulitzer and the Peabody wear a <span class="award-flag pegot">P</span>.' : ''}</p>
      <div class="week-tabs ally-groups">${groups.map(g => `<button type="button" class="week-tab${g === guideGroup ? ' active' : ''}" data-group="${esc(g)}">${esc(g)} (${g === 'All' ? AWARDS.length : AWARDS.filter(a => a.group === g).length})</button>`).join('')}</div>
      <div class="award-grid">${list.map(a => `
        <article class="award-card">
          <div class="award-head"><span class="award-icon">${a.icon}</span><div><h3>${esc(a.name)}</h3>
            <p class="award-sub">${subLine(a)}${a.big5 ? ' <span class="award-flag">Big 5</span>' : ''}${a.egot ? ` <span class="award-flag egot">${a.egot}</span>` : ''}${pegotOn && (a.id === 'peabody' || a.id === 'pulitzer-music') ? ' <span class="award-flag pegot" title="The P in PEGOT">P</span>' : ''}</p></div></div>
          <p class="fossil-meta"><strong>Who decides:</strong> ${esc(whoTxt(a))}</p>
          ${hasTrophy(a) ? `<p class="fossil-meta"><strong>Trophy:</strong> ${esc(a.trophy)}</p>` : ''}
          <p class="teaser">${isPh(a) ? NYS + ' — the category records below are the only sourced material.' : esc(a.fact)}</p>
          <button type="button" class="btn award-open" data-award="${a.id}">🏆 Winners and trophy</button>
        </article>`).join('')}</div>`;
    panel.querySelectorAll('[data-group]').forEach(b => b.addEventListener('click', () => { guideGroup = b.dataset.group; renderGuide(); }));
    panel.querySelectorAll('[data-award]').forEach(b => b.addEventListener('click', () => { rememberSpot(b.dataset.award, 'guide', b); openAward = b.dataset.award; awardCat = null; winQuery = ''; renderGuide(); panel.scrollIntoView({ block: 'start' }); }));
  }

  /* ---------- Oscars ---------- */
  let oscarQuery = '', oscarEgotOnly = false;
  function renderOscars() {
    panel.innerHTML = `
      <p class="awards-intro">The four headline Oscars at all ${OSCARS.length} ceremonies, from the first in 1929 to the most recent in March 2026. The year is when the main ceremony was held, usually honouring films from the year before; there were two ceremonies in 1930 and none in calendar 1933. Governors and separate scientific honours are indexed with their associated Oscars class and can have earlier presentation dates. All 43 historical award collections are independently source-checked. For every other category, from Best Supporting Actor to Visual Effects, use <strong>Search every winner</strong> above or open the Oscars in the Awards guide.</p>
      <div class="search-row" style="margin:0 0 12px;"><input type="text" id="oscar-search" class="search-input" placeholder="Search a film, actor, or director…" value="${esc(oscarQuery)}" autocomplete="off"></div>
      ${pegotOn ? `<label class="pegot-filter"><input type="checkbox" id="oscar-egot-only"${oscarEgotOnly ? ' checked' : ''}> Only years where an EGOT or PEGOT winner took one of these four awards</label>` : ''}
      <div class="sport-table-wrap"><table class="sport-table award-table">
        <thead><tr><th>#</th><th>Year</th><th>Best Picture</th><th>Best Director</th><th>Best Actor</th><th>Best Actress</th></tr></thead>
        <tbody id="oscar-body"></tbody></table></div>`;
    const body = panel.querySelector('#oscar-body'), input = panel.querySelector('#oscar-search');
    const draw = () => {
      const q = oscarQuery.trim().lllFold();
      const rows = OSCARS.slice().reverse().filter(r => (!q || r.join(' ').lllFold().includes(q)) && (!pegotOn || !oscarEgotOnly || rowHasMarked(r.slice(3))));
      body.innerHTML = rows.length ? rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td><strong>${esc(r[2])}</strong></td><td>${mark(r[3])}</td><td>${mark(r[4])}</td><td>${mark(r[5])}</td></tr>`).join('')
        : `<tr><td colspan="6" style="text-align:center; color:var(--text-dim);">No matches.</td></tr>`;
    };
    input.addEventListener('input', () => { oscarQuery = input.value; draw(); });
    const only = panel.querySelector('#oscar-egot-only'); if (only) only.addEventListener('change', () => { oscarEgotOnly = only.checked; draw(); });
    draw();
  }

  /* ---------- awards season ---------- */
  let crownCat = 'All';
  function renderSeason() {
    const SHOWS = ['Critics Choice', 'Golden Globe', 'BAFTA', 'Actor Award', 'Oscar'];
    panel.innerHTML = `
      <p class="awards-intro">Every winter, five ceremonies crown the year's films, in this order: the <strong>Critics Choice Awards</strong> (early January), the <strong>Golden Globes</strong>, the <strong>BAFTAs</strong>, the <strong>Actor Awards</strong> (formerly the SAG Awards), and finally the <strong>Oscars</strong> in March. Winning all five for one performance is a <strong>Big 5 sweep</strong> (below).</p>
      <h3 class="awards-h">The 2026 season</h3>
      <div class="sweep-list">${SWEEP_2026.map(s => `
        <div class="sweep-row"><div class="sweep-who"><strong>${mark(s.who)}</strong><span>${esc(s.what)}</span></div>
          <div class="sweep-dots">${SHOWS.map(x => `<span class="sweep-dot${s.won.includes(x) ? ' on' : ''}" title="${x}${s.won.includes(x) ? ': won' : ''}">${x.replace('Critics Choice', 'Critics').replace('Golden Globe', 'Globe').replace('Actor Award', 'Actor')}</span>`).join('')}</div>
          <p class="sweep-note">${esc(s.note)}</p></div>`).join('')}</div>
      <h3 class="awards-h">Big 5 sweeps</h3>
      <p class="awards-intro">The rarest feat in film acting: one performance winning <strong>all five</strong> of these in a <strong>single season</strong>: the Critics Choice Award, a Golden Globe, a BAFTA, an Actor Award, and the Oscar. Leading and supporting roles both count. Not to be confused with the Oscars' own Big Five further down, which is about one film, or the Triple Crown of Acting (an Oscar, an Emmy, and a Tony, over a whole career).</p>
      <div class="crown-stats">${(() => {
        const Q = BIG5_SWEEPS, people = new Set(Q.map(r => r[1]));
        const twice = [...people].filter(n => Q.filter(r => r[1] === n).length > 1);
        const empty = []; for (let y = 1996; y <= 2026; y++) if (!Q.some(r => r[0] === y)) empty.push(y);
        return `<span><strong>${Q.length}</strong> sweeps</span><span><strong>${people.size}</strong> people</span><span><strong>${twice.length}</strong> won it twice: ${twice.map(esc).join(' and ')}</span><span><strong>${empty.length}</strong> of ${2026 - 1996 + 1} seasons with none${empty.length ? ' (most recently ' + empty[empty.length - 1] + ')' : ''}</span>`;
      })()}</div>
      <div class="crown-filter week-tabs ally-groups" role="group" aria-label="Filter by category">${['All', 'Lead actor', 'Lead actress', 'Supporting actor', 'Supporting actress'].map(c => `<button type="button" class="week-tab${c === crownCat ? ' active' : ''}" data-crown="${c}">${c}</button>`).join('')}</div>
      <div class="sport-table-wrap"><table class="sport-table award-table"><thead><tr><th>Season</th><th>Winner</th><th>Category</th><th>Film</th><th>Note</th></tr></thead>
        <tbody>${BIG5_SWEEPS.filter(r => crownCat === 'All' || r[2] === crownCat).slice().reverse().map(r => `<tr><td>${r[0]}</td><td><strong>${mark(r[1])}</strong></td><td>${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td></tr>`).join('')}</tbody></table></div>
      <p class="fossil-note">Years are when the ceremonies were held; each season's films came out the year before.</p>
      <h3 class="awards-h">One film, one night: the Oscars' Big Five</h3>
      <p class="awards-intro">Inside the Oscars, the "Big Five" means a single <em>film</em> winning Best Picture, Best Director, Best Actor, Best Actress, and Best Screenplay on the same night. Only three films have ever done it: ${OSCAR_BIG_FIVE.map(f => `<strong>${esc(f[1])}</strong> (${f[0]})`).join(', ')}.</p>`;
    panel.querySelectorAll('[data-crown]').forEach(b => b.addEventListener('click', () => { crownCat = b.dataset.crown; const y = window.scrollY; renderSeason(); window.scrollTo(0, y); }));
  }

  /* ---------- EGOT (and, in PEGOT mode, the P) ---------- */
  function renderEgot() {
    const NAMES = { E: 'Emmy', G: 'Grammy', O: 'Oscar', T: 'Tony' };
    const badge = (L, y) => `<span class="egot-badge on" title="${NAMES[L]} ${y}">${L}<small>${y}</small></span>`;
    const pBadge = name => {
      if (!pegotOn) return '';
      const p = pegotOf(name);
      return p ? `<span class="egot-badge on p" title="${esc(p[1])}${p[2] ? ' ' + p[2] : ''}: ${esc(p[3])}">P<small>${p[2] || p[1].slice(0, 4)}</small></span>`
        : `<span class="egot-badge p-empty" title="No Pulitzer or Peabody">P</span>`;
    };
    const ordered = EGOT_COMPETITIVE.slice().sort((a, b) => a[6] - b[6]);
    const pegots = hasPegot ? PEGOT : [];
    const pegotSection = !pegotOn ? '' : `
      <h3 class="awards-h pegot-h">The PEGOT club (${pegots.length})</h3>
      <p class="awards-intro">Add a <strong>P</strong> to EGOT and only a handful of people qualify. Some count the <strong>Pulitzer Prize</strong>, some the <strong>Peabody Award</strong>, so both are here. The first ${pegots.filter(p => p[4] === 'competitive').length} won all four EGOT awards in competition; Barbra Streisand's Tony was a special award.</p>
      <div class="egot-list">${pegots.map(p => {
        const e = EGOT_COMPETITIVE.find(x => x[0] === p[0]);
        return `<div class="egot-row pegot-row"><span class="egot-num">P</span>
          <div class="egot-who"><strong>${esc(p[0])}</strong><span>${esc(p[1])}: ${esc(p[3])}</span></div>
          <div class="egot-badges">${pBadge(p[0])}${e ? badge('E', e[2]) + badge('G', e[3]) + badge('O', e[4]) + badge('T', e[5]) : ['E', 'G', 'O', 'T'].map(L => `<span class="egot-badge on${L === 'T' ? ' hon' : ''}" title="${L === 'T' ? 'Special Tony Award' : NAMES[L]}">${L}</span>`).join('')}</div></div>`;
      }).join('')}</div>
      ${typeof PEGOT_ALMOST !== 'undefined' ? `<p class="awards-intro" style="margin-top:12px">Closest to joining: ${PEGOT_ALMOST.map(p => `<strong>${esc(p[0])}</strong>, who has the P and is missing the ${{ E: 'Emmy', G: 'Grammy', O: 'Oscar', T: 'Tony' }[p[1]]}. ${esc(p[2])}`).join(' ')}</p>` : ''}`;
    panel.innerHTML = `
      <p class="awards-intro"><strong>EGOT</strong> means winning all four of America's top entertainment awards: an <strong>E</strong>mmy (TV), a <strong>G</strong>rammy (music), an <strong>O</strong>scar (film), and a <strong>T</strong>ony (theatre). It's called the grand slam of show business. As of October 2026, ${EGOT_COMPETITIVE.length} people have done it with competitive wins, and ${EGOT_HONORARY.length} more did it with the help of an honorary award.</p>
      ${pegotSection}
      <h3 class="awards-h">The EGOT club (${EGOT_COMPETITIVE.length})</h3>
      ${pegotOn ? '<p class="awards-intro">The fifth circle is the P: lit for a Pulitzer or Peabody, dashed for none.</p>' : ''}
      <div class="egot-list">${ordered.map((p, i) => `
        <div class="egot-row${pegotOn && pegotOf(p[0]) ? ' pegot-row' : ''}"><span class="egot-num">${i + 1}</span>
          <div class="egot-who"><strong>${esc(p[0])}</strong><span>${ctryLabel(p[1])} · ${esc(p[7])}</span></div>
          <div class="egot-badges">${badge('E', p[2])}${badge('G', p[3])}${badge('O', p[4])}${badge('T', p[5])}${pBadge(p[0])}</div>
          <span class="egot-done">Completed ${p[6]}</span></div>`).join('')}</div>
      <p class="fossil-note">Years show each person's first win of each award. A few EGOTs include a Daytime, Sports, or Children's Emmy rather than a Primetime one, which some people argue shouldn't count.</p>
      <h3 class="awards-h">With an honorary award (${EGOT_HONORARY.length})</h3>
      <p class="awards-intro">These stars hold all four, but one was a special or honorary award rather than a competitive win, so they're usually listed separately.</p>
      <div class="sport-table-wrap"><table class="sport-table award-table"><thead><tr><th>Name</th><th>Completed</th><th>The honorary one</th>${pegotOn ? '<th>P</th>' : ''}</tr></thead>
        <tbody>${EGOT_HONORARY.map(p => `<tr><td><strong>${esc(p[0])}</strong></td><td>${p[2]}</td><td>${esc(p[3])}</td>${pegotOn ? `<td>${pegotOf(p[0]) ? `<span class="pegot-tag p">${esc(pegotOf(p[0])[1])}</span>` : '–'}</td>` : ''}</tr>`).join('')}</tbody></table></div>
      <h3 class="awards-h">One award away</h3>
      <p class="awards-intro">A few famous names with three of the four. The missing letter is shown in grey.</p>
      <div class="egot-list">${EGOT_ONE_AWAY.map(p => {
        const pp = pegotOn && typeof PEGOT_ALMOST !== 'undefined' && PEGOT_ALMOST.some(x => x[0] === p[0]);
        return `<div class="egot-row"><div class="egot-who"><strong>${esc(p[0])}</strong><span>${esc(p[2])}</span></div>
          <div class="egot-badges">${['E', 'G', 'O', 'T'].map(L => `<span class="egot-badge${L === p[1] ? '' : ' on'}">${L}</span>`).join('')}${pegotOn ? (pp ? '<span class="egot-badge on p" title="Pulitzer Prize">P</span>' : '<span class="egot-badge p-empty">P</span>') : ''}</div></div>`;
      }).join('')}</div>
      ${pegotOn ? '' : `<h3 class="awards-h">Even rarer: the PEGOT</h3>
      <p class="awards-intro">Add a Pulitzer Prize or a Peabody Award and you get a PEGOT. Richard Rodgers and Marvin Hamlisch won Pulitzers; Mel Brooks, Rita Moreno and Mike Nichols won Peabodies, and so did Barbra Streisand, whose EGOT includes an honorary award. Switch on <strong>PEGOT mode</strong> above to see the P on every list.</p>`}`;
  }

  /* ---------- country lookup ---------- */
  function initLookup() {
    const input = document.getElementById('award-country'), list = document.getElementById('award-country-list'), out = document.getElementById('award-lookup-result');
    if (!input || typeof COUNTRIES === 'undefined') return;
    list.innerHTML = COUNTRIES.slice().sort((a, b) => a.name.localeCompare(b.name)).map(c => `<option value="${esc(c.name)}">`).join('');
    const show = () => {
      const c = COUNTRIES.find(x => x.name.lllFold() === input.value.trim().lllFold());
      if (!c) { out.innerHTML = ''; return; }
      const home = AWARDS.filter(a => !isPh(a) && a.country === c.code), egots = EGOT_COMPETITIVE.filter(p => p[1] === c.code).concat(EGOT_HONORARY.filter(p => p[1] === c.code));
      out.innerHTML = `<p><strong>${c.flag} ${esc(c.name)}</strong></p>
        <p>${home.length ? `Awards from here: ${home.map(a => `${a.icon} ${esc(a.name)}`).join(' · ')}` : 'None of the awards in our guide are based here yet.'}</p>
        ${egots.length ? `<p>EGOT winners from here: ${egots.map(p => esc(p[0])).join(', ')}</p>` : ''}`;
    };
    input.addEventListener('input', show); input.addEventListener('change', show);
  }

  const tabsEl = document.getElementById('awards-tabs');
  const RENDER = { guide: renderGuide, oscars: renderOscars, season: renderSeason, egot: renderEgot };
  function select(id) {
    tabsEl.querySelectorAll('.week-tab').forEach(b => b.classList.toggle('active', b.dataset.id === id));
    currentTab = id; RENDER[id](); history.replaceState(null, '', '#' + id);
  }
  tabsEl.innerHTML = TABS.map(t => `<button type="button" class="week-tab" role="tab" data-id="${t.id}">${t.label}</button>`).join('');
  let currentTab = 'guide';
  if (hasPegot) {
    const bar = document.createElement('div'); bar.className = 'pegot-bar';
    bar.innerHTML = `<button type="button" class="pegot-switch" aria-pressed="${pegotOn}"><span class="pegot-knob" aria-hidden="true"></span><span class="pegot-label">PEGOT mode</span></button>
      <span class="pegot-hint">Marks every EGOT and PEGOT winner in the winner lists, and adds the P (Pulitzer or Peabody) to the tracker.</span>`;
    tabsEl.insertAdjacentElement('afterend', bar);
    const sw = bar.querySelector('.pegot-switch');
    sw.addEventListener('click', () => {
      pegotOn = !pegotOn; sw.setAttribute('aria-pressed', pegotOn);
      try { localStorage.setItem(PEGOT_KEY, pegotOn ? 'on' : 'off'); } catch (e) { /* storage off */ }
      document.body.classList.toggle('pegot-on', pegotOn);
      if (pegotOn) { bar.classList.remove('flash'); void bar.offsetWidth; bar.classList.add('flash'); }
      RENDER[currentTab]();
    });
    document.body.classList.toggle('pegot-on', pegotOn);
  }
  tabsEl.addEventListener('click', e => { const b = e.target.closest('.week-tab'); if (b) select(b.dataset.id); });
  initLookup();
  initGlobalSearch();
  if (location.hash === '#pegot' && hasPegot && !pegotOn) { document.querySelector('.pegot-switch').click(); history.replaceState(null, '', '#egot'); }
  select(RENDER[location.hash.slice(1)] ? location.hash.slice(1) : 'guide');
})();
