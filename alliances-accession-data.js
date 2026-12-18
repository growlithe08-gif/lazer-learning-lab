/* Alliance dossiers: founding members, treaties, mandates, primary archives and wave-by-wave accession logs.
   Only checked facts are written. Any wave or reason that is not confirmed reads "Not yet sourced".
   Log entry: {y: year, kind: 'found'|'join'|'exit'|'event', codes: [...roster codes], who: 'names outside the roster', what, why}. */
window.LLL_ALLIANCE_DOSSIER = (function () {
  var NYS = 'Not yet sourced';
  var D = {};
  D.un = { treaty: 'Charter of the United Nations (signed 26 June 1945; in force 24 October 1945)', mandate: 'Peace & security', archive: 'https://www.un.org/en/about-us/un-charter',
    founding: 'ar au be bo br ca cl cn co cr cu dk do ec eg sv et fr gr gt ht hn in ir iq lb lr lu mx nl nz ni no pa py pe ph pl sa sy tr ua za gb us uy ve by ru'.split(' '),
    foundingNote: 'The 51 original members. Czechoslovakia and Yugoslavia are not on the map as one state; Russia holds the seat of the Soviet Union.',
    log: [
      { y: 1945, kind: 'found', codes: 'ar au be bo br ca cl cn co cr cu dk do ec eg sv et fr gr gt ht hn in ir iq lb lr lu mx nl nz ni no pa py pe ph pl sa sy tr ua za gb us uy ve by ru'.split(' '), what: 'The 51 original members', why: 'Founded after the Second World War to keep international peace and security under the UN Charter.' },
      { y: 1955, kind: 'join', codes: 'al at bg kh lk fi hu ie it jo la ly np pt ro es'.split(' '), what: '16 states admitted together', why: 'A Cold War package deal ended a deadlock over new admissions.' },
      { y: 1960, kind: 'join', codes: 'cm tg mg so cd bj ne bf ci td cf cg ga sn ml ng cy'.split(' '), what: '17 new members, 16 of them African', why: 'Newly independent states joined in the year of Africa’s decolonisation.' },
      { y: 1990, kind: 'join', codes: ['na', 'li'], what: 'Namibia and Liechtenstein', why: NYS },
      { y: 1991, kind: 'join', codes: 'ee lv lt kp kr mh fm'.split(' '), what: 'The Baltic states, both Koreas, the Marshall Islands and Micronesia', why: NYS },
      { y: 1992, kind: 'join', codes: 'am az kz kg md tj tm uz sm ge hr si ba'.split(' '), what: 'Former Soviet and Yugoslav republics, and San Marino', why: 'States that emerged after the Soviet Union and Yugoslavia broke up.' },
      { y: 1993, kind: 'join', codes: 'cz sk ad mc er mk'.split(' '), what: 'Czechia, Slovakia, Andorra, Monaco, Eritrea and North Macedonia', why: NYS },
      { y: 1994, kind: 'join', codes: ['pw'], what: 'Palau', why: NYS },
      { y: 1999, kind: 'join', codes: ['ki', 'nr', 'to'], what: 'Kiribati, Nauru and Tonga', why: NYS },
      { y: 2000, kind: 'join', codes: ['tv'], what: 'Tuvalu', why: NYS },
      { y: 2002, kind: 'join', codes: ['ch', 'tl'], what: 'Switzerland and Timor-Leste', why: NYS },
      { y: 2006, kind: 'join', codes: ['me'], what: 'Montenegro', why: NYS },
      { y: 2011, kind: 'join', codes: ['ss'], what: 'South Sudan', why: 'Joined after independence in July 2011.' }
    ] };
  D.nato = { treaty: 'North Atlantic Treaty (Washington, 4 April 1949)', mandate: 'Collective defence', archive: 'https://www.nato.int/cps/en/natohq/official_texts_17120.htm',
    founding: 'be ca dk fr is it lu nl no pt gb us'.split(' '), foundingNote: 'The 12 signatories of the North Atlantic Treaty.',
    log: [
      { y: 1949, kind: 'found', codes: 'be ca dk fr is it lu nl no pt gb us'.split(' '), what: 'The 12 founding members', why: 'Collective defence under Article 5 of the Washington Treaty in the early Cold War.' },
      { y: 1952, kind: 'join', codes: ['gr', 'tr'], what: 'Greece and Türkiye', why: 'Cold War enlargement towards the south-east.' },
      { y: 1955, kind: 'join', codes: ['de'], what: 'West Germany', why: 'Followed the Paris Agreements that ended the occupation of West Germany.' },
      { y: 1982, kind: 'join', codes: ['es'], what: 'Spain', why: 'Joined after its transition to democracy.' },
      { y: 1999, kind: 'join', codes: ['cz', 'hu', 'pl'], what: 'Czechia, Hungary and Poland', why: 'The first post-Cold War enlargement.' },
      { y: 2004, kind: 'join', codes: 'bg ee lv lt ro sk si'.split(' '), what: 'Seven central and eastern European states', why: 'Post-Cold War enlargement.' },
      { y: 2009, kind: 'join', codes: ['al', 'hr'], what: 'Albania and Croatia', why: 'Post-Cold War enlargement.' },
      { y: 2017, kind: 'join', codes: ['me'], what: 'Montenegro', why: 'Post-Cold War enlargement.' },
      { y: 2020, kind: 'join', codes: ['mk'], what: 'North Macedonia', why: 'Post-Cold War enlargement.' },
      { y: 2023, kind: 'join', codes: ['fi'], what: 'Finland', why: 'Applied in May 2022, after Russia’s full-scale invasion of Ukraine.' },
      { y: 2024, kind: 'join', codes: ['se'], what: 'Sweden', why: 'Applied together with Finland in May 2022, after Russia’s full-scale invasion of Ukraine.' }
    ] };
  D.eu = { treaty: 'Treaty of Rome (1957); Maastricht Treaty (1992, in force 1 November 1993)', mandate: 'Economic & political union', archive: 'https://european-union.europa.eu/principles-countries-history/history-eu_en',
    founding: 'be fr de it lu nl'.split(' '), foundingNote: 'The six signatories of the Treaty of Rome.',
    log: [
      { y: 1957, kind: 'found', codes: 'be fr de it lu nl'.split(' '), what: 'The Six sign the Treaty of Rome (in force 1 January 1958)', why: 'To build a common market, growing out of the 1951 European Coal and Steel Community.' },
      { y: 1973, kind: 'join', codes: ['dk', 'ie'], who: 'the United Kingdom', what: 'Denmark, Ireland and the United Kingdom', why: NYS },
      { y: 1981, kind: 'join', codes: ['gr'], what: 'Greece', why: 'Joined after the end of military rule.' },
      { y: 1986, kind: 'join', codes: ['es', 'pt'], what: 'Spain and Portugal', why: 'Joined after their transitions to democracy.' },
      { y: 1995, kind: 'join', codes: ['at', 'fi', 'se'], what: 'Austria, Finland and Sweden', why: NYS },
      { y: 2004, kind: 'join', codes: 'cy cz ee hu lv lt mt pl sk si'.split(' '), what: 'Ten states, the largest single enlargement', why: 'Enlargement towards central and eastern Europe after the Cold War.' },
      { y: 2007, kind: 'join', codes: ['bg', 'ro'], what: 'Bulgaria and Romania', why: NYS },
      { y: 2013, kind: 'join', codes: ['hr'], what: 'Croatia', why: NYS },
      { y: 2020, kind: 'exit', codes: [], who: 'The United Kingdom', what: 'The United Kingdom leaves on 31 January 2020', why: 'Followed the 2016 referendum and the Article 50 withdrawal process.' }
    ] };
  D.au = { treaty: 'Constitutive Act of the African Union (2000); Charter of the Organisation of African Unity (1963)', mandate: 'Continental unity', archive: 'https://au.int/en/overview',
    founding: 'dz bi cm cf td cg cd bj et ga gh gn ci lr ly mg ml mr ma ne ng rw sn sl so sd tz tg tn ug eg bf'.split(' '), foundingNote: 'The 32 states that signed the OAU Charter in 1963; the African Union replaced the OAU in 2002.',
    log: [
      { y: 1963, kind: 'found', codes: 'dz bi cm cf td cg cd bj et ga gh gn ci lr ly mg ml mr ma ne ng rw sn sl so sd tz tg tn ug eg bf'.split(' '), what: 'The 32 founders sign the OAU Charter in Addis Ababa (25 May 1963)', why: 'To promote African unity and support the end of colonial rule.' },
      { y: 1984, kind: 'exit', codes: [], who: 'Morocco', what: 'Morocco leaves the OAU', why: 'Left after Western Sahara was admitted.' },
      { y: 2002, kind: 'event', codes: [], what: 'The African Union replaces the OAU (launched in Durban, 9 July 2002)', why: 'To deepen integration beyond the OAU’s mandate.' },
      { y: 2011, kind: 'join', codes: ['ss'], what: 'South Sudan', why: 'Joined after independence.' },
      { y: 2017, kind: 'join', codes: ['ma'], what: 'Morocco rejoins', why: NYS }
    ] };
  D.asean = { treaty: 'Bangkok Declaration (8 August 1967)', mandate: 'Regional cooperation', archive: 'https://asean.org/',
    founding: 'id my ph sg th'.split(' '), foundingNote: 'The Founding Five.',
    log: [
      { y: 1967, kind: 'found', codes: 'id my ph sg th'.split(' '), what: 'The Founding Five sign the Bangkok Declaration', why: 'Regional cooperation on economic growth, social progress and stability.' },
      { y: 1984, kind: 'join', codes: ['bn'], what: 'Brunei', why: 'Joined a week after its independence (7 January 1984).' },
      { y: 1995, kind: 'join', codes: ['vn'], what: 'Vietnam', why: NYS },
      { y: 1997, kind: 'join', codes: ['la', 'mm'], what: 'Laos and Myanmar', why: NYS },
      { y: 1999, kind: 'join', codes: ['kh'], what: 'Cambodia', why: 'Completed the ten-member ASEAN.' },
      { y: 2025, kind: 'join', codes: ['tl'], what: 'Timor-Leste, the eleventh member', why: 'Applied in 2011; ASEAN agreed in principle in November 2022.' }
    ] };
  D.brics = { treaty: 'No founding treaty (leaders’ summits since 2009)', mandate: 'Emerging-economy forum', archive: 'https://infobrics.org/',
    founding: 'br ru in cn'.split(' '), foundingNote: 'The four BRIC states that held the first leaders’ summit in 2009.',
    log: [
      { y: 2009, kind: 'found', codes: 'br ru in cn'.split(' '), what: 'First BRIC leaders’ summit in Yekaterinburg', why: NYS },
      { y: 2010, kind: 'join', codes: ['za'], what: 'South Africa', why: NYS },
      { y: 2024, kind: 'join', codes: 'eg et ir ae'.split(' '), what: 'Egypt, Ethiopia, Iran and the United Arab Emirates (1 January 2024)', why: 'Invited at the August 2023 Johannesburg summit.' },
      { y: 2025, kind: 'join', codes: ['id'], what: 'Indonesia', why: NYS }
    ] };
  D.g7 = { treaty: 'No treaty (an informal summit forum)', mandate: 'Economic policy forum', archive: 'https://www.g7.utoronto.ca/',
    founding: 'fr de it jp gb us'.split(' '), foundingNote: 'The six states at the first summit in 1975, in France.',
    log: [
      { y: 1975, kind: 'found', codes: 'fr de it jp gb us'.split(' '), what: 'The first summit as the G6', why: NYS },
      { y: 1976, kind: 'join', codes: ['ca'], what: 'Canada', why: NYS },
      { y: 1998, kind: 'event', codes: [], who: 'Russia', what: 'Russia joins, making the G8', why: NYS },
      { y: 2014, kind: 'exit', codes: [], who: 'Russia', what: 'Russia is suspended from the G8, which meets again as the G7', why: 'Followed Russia’s annexation of Crimea.' }
    ] };
  D.g20 = { treaty: 'No treaty (an informal forum)', mandate: 'Global economic forum', archive: 'https://g20.org/',
    founding: 'ar au br ca cn fr de in id it jp mx ru sa za kr tr gb us'.split(' '), foundingNote: 'All 19 countries took part from the start in 1999.',
    log: [
      { y: 1999, kind: 'found', codes: 'ar au br ca cn fr de in id it jp mx ru sa za kr tr gb us'.split(' '), what: 'Finance ministers and central bank governors of 19 countries (and the EU) first meet', why: NYS },
      { y: 2008, kind: 'event', codes: [], what: 'The first leaders’ summit, in Washington', why: NYS },
      { y: 2023, kind: 'event', codes: [], who: 'The African Union', what: 'The African Union becomes a permanent member', why: NYS }
    ] };
  D.commonwealth = { treaty: 'London Declaration (1949)', mandate: 'Shared heritage & values', archive: 'https://thecommonwealth.org/',
    founding: 'gb ca au nz za in pk lk'.split(' '), foundingNote: 'The members at the 1949 London Declaration (Sri Lanka was then Ceylon).',
    log: [
      { y: 1949, kind: 'found', codes: 'gb ca au nz za in pk lk'.split(' '), what: 'The London Declaration', why: 'It allowed India to stay as a republic, creating the modern Commonwealth.' },
      { y: 1957, kind: 'join', codes: ['gh', 'my'], what: 'Ghana and Malaya (today part of Malaysia)', why: NYS },
      { y: 1961, kind: 'exit', codes: [], what: 'South Africa leaves; it rejoins in 1994', why: NYS },
      { y: 1994, kind: 'join', codes: [], what: 'South Africa rejoins', why: NYS },
      { y: 1995, kind: 'join', codes: ['cm', 'mz'], what: 'Cameroon and Mozambique', why: NYS },
      { y: 2009, kind: 'join', codes: ['rw'], what: 'Rwanda', why: NYS },
      { y: 2013, kind: 'exit', codes: [], what: 'The Gambia leaves; it rejoins in 2018', why: NYS },
      { y: 2016, kind: 'exit', codes: [], what: 'The Maldives leaves; it rejoins in 2020', why: NYS },
      { y: 2022, kind: 'join', codes: ['ga', 'tg'], what: 'Gabon and Togo', why: 'Joined at the Kigali summit.' }
    ] };
  D.apec = { treaty: 'Not a treaty body (non-binding, consensus-based)', mandate: 'Trade & investment', archive: 'https://www.apec.org/',
    founding: 'au bn ca id jp kr my nz ph sg th us'.split(' '), foundingNote: 'The 12 economies at the first ministerial meeting in Canberra, 1989.',
    log: [
      { y: 1989, kind: 'found', codes: 'au bn ca id jp kr my nz ph sg th us'.split(' '), what: 'The first ministerial meeting in Canberra', why: 'Growing economic interdependence in the Asia-Pacific.' },
      { y: 1991, kind: 'join', codes: ['cn'], who: 'Hong Kong and Chinese Taipei', what: 'China, Hong Kong and Chinese Taipei', why: NYS },
      { y: 1993, kind: 'join', codes: ['mx', 'pg'], what: 'Mexico and Papua New Guinea', why: NYS },
      { y: 1994, kind: 'join', codes: ['cl'], what: 'Chile', why: NYS },
      { y: 1998, kind: 'join', codes: ['pe', 'ru', 'vn'], what: 'Peru, Russia and Vietnam', why: NYS }
    ] };
  D.arableague = { treaty: 'Pact of the League of Arab States (22 March 1945)', mandate: 'Arab cooperation', archive: 'https://www.lasportal.org/',
    founding: 'eg iq jo lb sa sy ye'.split(' '), foundingNote: 'The seven founders (Jordan was then Transjordan).',
    log: [
      { y: 1945, kind: 'found', codes: 'eg iq jo lb sa sy ye'.split(' '), what: 'The seven founders sign the Pact in Cairo', why: NYS },
      { y: 1953, kind: 'join', codes: ['ly'], what: 'Libya', why: NYS },
      { y: 1956, kind: 'join', codes: ['sd'], what: 'Sudan', why: NYS },
      { y: 1958, kind: 'join', codes: ['ma', 'tn'], what: 'Morocco and Tunisia', why: NYS },
      { y: 1961, kind: 'join', codes: ['kw'], what: 'Kuwait', why: 'Joined after independence.' },
      { y: 1962, kind: 'join', codes: ['dz'], what: 'Algeria', why: 'Joined after independence.' },
      { y: 1971, kind: 'join', codes: ['bh', 'qa', 'om', 'ae'], what: 'Bahrain, Qatar, Oman and the United Arab Emirates', why: 'Joined after independence.' },
      { y: 1973, kind: 'join', codes: ['mr'], what: 'Mauritania', why: NYS },
      { y: 1974, kind: 'join', codes: ['so'], what: 'Somalia', why: NYS },
      { y: 1976, kind: 'join', codes: ['ps'], what: 'Palestine', why: NYS },
      { y: 1977, kind: 'join', codes: ['dj'], what: 'Djibouti', why: 'Joined after independence.' },
      { y: 1993, kind: 'join', codes: ['km'], what: 'Comoros', why: NYS },
      { y: 2011, kind: 'exit', codes: [], what: 'Syria is suspended; it returns in May 2023', why: NYS }
    ] };
  D.mercosur = { treaty: 'Treaty of Asunción (26 March 1991)', mandate: 'Common market', archive: 'https://www.mercosur.int/en/',
    founding: 'ar br py uy'.split(' '), foundingNote: 'The four signatories of the Treaty of Asunción.',
    log: [
      { y: 1991, kind: 'found', codes: 'ar br py uy'.split(' '), what: 'The Treaty of Asunción', why: 'To build a common market in southern South America.' },
      { y: 2012, kind: 'join', codes: ['ve'], what: 'Venezuela’s full membership takes effect (31 July 2012)', why: NYS },
      { y: 2016, kind: 'exit', codes: [], who: 'Venezuela', what: 'Venezuela is suspended (1 December 2016); the suspension is described as indefinite', why: NYS },
      { y: 2024, kind: 'join', codes: ['bo'], what: 'Bolivia', why: 'Signed its accession protocol in December 2012; it deposited ratification at the July 2024 summit in Asunción.' }
    ] };
  D.oas = { treaty: 'Charter of the Organization of American States (Bogotá, 30 April 1948)', mandate: 'Democracy & human rights', archive: 'https://www.oas.org/en/sla/dil/inter_american_treaties_A-41_charter_OAS_signatories.asp',
    founding: 'ar bo br cl co cr cu do ec sv gt ht hn mx ni pa py pe us uy ve'.split(' '), foundingNote: 'The 21 original signatories of the Charter.',
    log: [
      { y: 1948, kind: 'found', codes: 'ar bo br cl co cr cu do ec sv gt ht hn mx ni pa py pe us uy ve'.split(' '), what: 'The 21 original signatories', why: NYS },
      { y: 1962, kind: 'exit', codes: [], who: 'Cuba', what: 'Cuba is suspended; the suspension was lifted in 2009', why: NYS },
      { y: 1990, kind: 'join', codes: ['ca'], what: 'Canada', why: NYS },
      { y: 1991, kind: 'join', codes: ['bz', 'gy'], what: 'Belize and Guyana', why: NYS },
      { y: 2023, kind: 'exit', codes: [], who: 'Nicaragua', what: 'Nicaragua’s withdrawal is completed (November 2023)', why: 'It asked to leave in 2021 after the OAS condemned that year’s election.' }
    ] };
  return D;
})();
