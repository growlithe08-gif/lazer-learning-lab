// Indexed winner lists for awards.html. Historical coverage is incomplete for most programmes; consult certification ledger.
// AWARD_WINNERS[award id] = list of categories: { id, label, group, rows }. Each row: [ceremony year, sub-category or '',
// winner, film or show, (for casts and ensembles) the actors who shared it]. Years are when the ceremony was held.
// Sources: Oscars — open DLu/oscar_data dataset, complete through the 98th ceremony (March 2026), including honorary and
// Scientific and Technical awards. Golden Globes — open Kaggle dataset (1944–2020; it has no Cecil B. DeMille Award), with
// every 2021–2026 category added by hand and checked against published results. Actor Awards (SAG) — the SAG Awards'
// own nominations list (1995–2023), with 2024–2026 added by hand. Critics Choice — every film and television category,
// from Wikipedia's category and ceremony pages (checked October 2026). Grammys, Emmys and Tonys — see sources/README notes.
// The lists themselves are in winners-<award id>.js, loaded on demand by awards.js.
const AWARD_WINNERS = {};
const AWARD_WINNERS_INDEX = {"oscars":{"cats":66,"rows":3517},"globes":{"cats":64,"rows":2061},"actor-awards":{"cats":16,"rows":486},"critics-choice":{"cats":47,"rows":893},"cannes":{"cats":34,"rows":1213},"venice":{"cats":32,"rows":776},"berlin":{"cats":54,"rows":1146},"polar":{"cats":1,"rows":69},"mercury":{"cats":1,"rows":35},"pulitzer-music":{"cats":1,"rows":80},"kennedy":{"cats":1,"rows":240},"rock-hall":{"cats":4,"rows":425},"tonys":{"cats":38,"rows":1999},"grammys":{"cats":188,"rows":5007},"emmys":{"cats":69,"rows":3261},"bafta":{"cats":72,"rows":2719},"cesar":{"cats":35,"rows":1164},"goya":{"cats":32,"rows":1072},"vmas":{"cats":64,"rows":972},"brits":{"cats":31,"rows":654},"razzies":{"cats":47,"rows":495},"latin-grammys":{"cats":50,"rows":1197},"oliviers":{"cats":48,"rows":1137},"japan-academy":{"cats":26,"rows":969},"filmfare":{"cats":34,"rows":1622},"junos":{"cats":76,"rows":1973},"aacta":{"cats":109,"rows":2007},"aria":{"cats":52,"rows":1180},"intl-emmys":{"cats":32,"rows":602},"canadian-screen":{"cats":51,"rows":1525},"logies":{"cats":67,"rows":1188},"helpmann":{"cats":51,"rows":805},"bbmas":{"cats":101,"rows":1048},"amas":{"cats":91,"rows":1259},"blue-dragon":{"cats":30,"rows":952},"golden-horse":{"cats":31,"rows":1063},"kids-choice":{"cats":91,"rows":766},"peabody":{"cats":9,"rows":2116},"american-comedy":{"cats":43,"rows":267},"pritzker":{"cats":1,"rows":49},"turing":{"cats":1,"rows":81},"booker":{"cats":1,"rows":60},"international-booker":{"cats":1,"rows":17},"nobel":{"cats":6,"rows":1036},"national-book":{"cats":7,"rows":244},"game-awards":{"cats":50,"rows":332},"golden-joystick":{"cats":35,"rows":183},"european-film":{"cats":31,"rows":183},"asian-film":{"cats":22,"rows":126},"independent-spirit":{"cats":29,"rows":124},"gotham":{"cats":15,"rows":66},"annie":{"cats":37,"rows":130},"seoul-drama":{"cats":14,"rows":54},"rose-dor":{"cats":18,"rows":80},"mama":{"cats":95,"rows":315},"melon":{"cats":31,"rows":142},"golden-melody":{"cats":25,"rows":123},"bet":{"cats":23,"rows":225},"soul-train":{"cats":12,"rows":67},"drama-desk":{"cats":36,"rows":154},"obie":{"cats":6,"rows":58},"dice":{"cats":26,"rows":334},"hugo":{"cats":19,"rows":574},"nebula":{"cats":7,"rows":249}};
// Tony design-award taxonomy: source rows already identify Play vs Musical.
// Keep the historical combined award as a separate category when it existed;
// do not rewrite its recipients as if they won a Play or Musical distinction.
// Official index: https://www.tonyawards.com/winners/year/any/category/scenic-design-play/show/any/
// Do not treat this classification correction as full 1947–2026 certification.
function normalizeTonyDesign(cats) {
  const ids = new Set(['scenic-design','costume-design','lighting-design','sound-design']);
  return cats.flatMap(cat => {
    if (!ids.has(cat.id)) return [cat];
    const named = { Play: [], Musical: [] }, historic = [];
    for (const row of cat.rows) {
      if (row[1] === 'Play' || row[1] === 'Musical') named[row[1]].push([row[0], '', ...row.slice(2)]);
      else historic.push(row);
    }
    const label = cat.label;
    const subcats = ['Play','Musical'].map(kind => ({
      id: `${cat.id}-${kind.toLowerCase()}`,
      label: `${label} (${kind})`,
      group: cat.group,
      officialArchive: `https://www.tonyawards.com/winners/year/any/category/${cat.id}-${kind.toLowerCase()}/show/any/`,
      rows: named[kind]
    })).filter(c => c.rows.length);
    return historic.length ? [{ ...cat, label: `${label} (historical combined award)`, rows: historic }, ...subcats] : subcats;
  });
}
AWARD_WINNERS_INDEX.tonys.cats = 45; // 3 historic shared headings + 8 Play/Musical categories.
function normalizeOscarArchiveSpelling(cats) {
  // The source data spells the 1935 Art Direction winner "Fredric Hope".
  // The Academy's own 1935 ceremony archive uses "Frederic Hope".
  // Correct this single credit in the loaded archive without rewriting other
  // indexed winners or the source dataset's bundled provenance.
  for (const category of cats) {
    if (category.id !== 'art-direction' && category.id !== 'scitech') continue;
    for (const row of category.rows) {
      if (category.id === 'art-direction' && row[0] === 1935 && row[2] === 'Cedric Gibbons, Fredric Hope') {
        row[2] = 'Cedric Gibbons, Frederic Hope';
      }
      // Academy 2025 Sci-Tech citation and ceremony archive both identify
      // DJI Ronin 2 engineer Bei Shimeng (the source export dropped its g).
      if (category.id === 'scitech' && row[0] === 2025 && row[2] === 'Su Tie, Bei Shimen, Zhao Yanchong') {
        row[2] = 'Su Tie, Bei Shimeng, Zhao Yanchong';
        row[3] = row[3].replace('BEI SHIMEN ', 'BEI SHIMENG ');
      }
    }
  }
  return cats;
}
// Owner's eight-programme category brief (31 October 2026): preserve winner identity,
// ties and award-year provenance while showing historical ballot splits separately.
function normalizeOscarHistoricalSplits(cats) {
  const map={
    'picture': {'Unique and Artistic Picture (first ceremony only)': ['unique-and-artistic-production','Unique and Artistic Production (1929)']},
    'director': {'Comedy':['director-comedy-first-ceremony','Director — Comedy Picture (1929)'],'Drama':['director-drama-first-ceremony','Director — Dramatic Picture (1929)']},
    'screenplay': {'Original':['original-screenplay','Best Original Screenplay'],'Adapted':['adapted-screenplay','Best Adapted Screenplay'],'Screenplay':['screenplay-historical','Screenplay (historical combined form)']},
    'cinematography': {'Black and White':['cinematography-black-white','Cinematography — Black-and-White'],'Color':['cinematography-color','Cinematography — Color']},
    'art-direction': {'Black and White':['art-direction-black-white','Art Direction — Black-and-White'],'Color':['art-direction-color','Art Direction — Color']},
    'costume-design': {'Black and White':['costume-design-black-white','Costume Design — Black-and-White'],'Color':['costume-design-color','Costume Design — Color']},
    'sound': {'Sound Editing':['sound-editing-retired','Sound Editing (retired)'],'Sound Mixing':['sound-mixing-retired','Sound Mixing (retired)'],'Sound Recording':['sound-recording-historic','Sound Recording (historical)']},
    'shorts-old': {'Comedy':['short-subject-comedy','Short Subject — Comedy'],'Novelty':['short-subject-novelty','Short Subject — Novelty'],'Color':['short-subject-color','Short Subject — Color'],'One-reel':['short-subject-one-reel','Short Subject — One-Reel'],'Two-reel':['short-subject-two-reel','Short Subject — Two-Reel']},
    'scitech': {
      'SCIENTIFIC OR TECHNICAL AWARD (Class I)':['scitech-merit','Scientific & Technical — Academy Award of Merit'],
      'SCIENTIFIC OR TECHNICAL AWARD (Academy Award of Merit)':['scitech-merit','Scientific & Technical — Academy Award of Merit'],
      'Academy Award of Merit':['scitech-merit','Scientific & Technical — Academy Award of Merit'],
      'SCIENTIFIC OR TECHNICAL AWARD (Class II)':['scitech-engineering','Scientific & Technical — Scientific and Engineering Award'],
      'SCIENTIFIC OR TECHNICAL AWARD (Scientific and Engineering Award)':['scitech-engineering','Scientific & Technical — Scientific and Engineering Award'],
      'Scientific and Engineering Award':['scitech-engineering','Scientific & Technical — Scientific and Engineering Award'],
      'SCIENTIFIC OR TECHNICAL AWARD (Class III)':['scitech-technical','Scientific & Technical — Technical Achievement Award'],
      'SCIENTIFIC OR TECHNICAL AWARD (Technical Achievement Award)':['scitech-technical','Scientific & Technical — Technical Achievement Award'],
      'Technical Achievement Award':['scitech-technical','Scientific & Technical — Technical Achievement Award'],
      'Special Award':['scitech-special','Scientific & Technical — Special Award']
    },
    'visual-effects': {'__1929__':['engineering-effects-1929','Engineering Effects (1929, first ceremony)']}
  };
  const result=[];
  for(const cat of cats){const spec=map[cat.id];if(!spec){result.push(cat);continue;}
    const by=new Map();
    for(const row of cat.rows){
      const split=cat.id==='visual-effects'&&row[0]===1929?spec.__1929__:spec[row[1]];
      const key=split?split[0]:cat.id;
      if(!by.has(key))by.set(key,{...cat,id:key,label:split?split[1]:cat.label,group:split?(
        cat.id==='scitech'?'Scientific & Technical honours':
        cat.id==='shorts-old'?'Retired short film categories':
        cat.id==='screenplay'?'Screenwriting':
        'Historical category distinctions'):cat.group,rows:[]});
      by.get(key).rows.push([...row]);
    }
    result.push(...by.values());
  }
  const before=cats.reduce((n,c)=>n+c.rows.length,0),after=result.reduce((n,c)=>n+c.rows.length,0);
  if(before!==after)throw Error('Oscar historical split lost winner rows');
  const ids=result.map(c=>c.id);if(new Set(ids).size!==ids.length)throw Error('Oscar historical split produced duplicate category IDs');
  return result;
}
// SAG-AFTRA's Life Achievement Award began in 1962, decades before the
// televised ceremony. Its earlier dates are HONOUR YEARS, not ceremony years.
// 1985 has two separately credited recipients and both must be retained.
const LLL_ACTOR_GUILD_HONOURS = [[1962, "", "Eddie Cantor", ""], [1964, "", "Stan Laurel", ""], [1965, "", "Bob Hope", ""], [1966, "", "Barbara Stanwyck", ""], [1967, "", "William Gargan", ""], [1968, "", "James Stewart", ""], [1969, "", "Edward G. Robinson", ""], [1970, "", "Gregory Peck", ""], [1971, "", "Charlton Heston", ""], [1972, "", "Frank Sinatra", ""], [1973, "", "Martha Raye", ""], [1974, "", "Walter Pidgeon", ""], [1975, "", "Rosalind Russell", ""], [1976, "", "Pearl Bailey", ""], [1977, "", "James Cagney", ""], [1978, "", "Edgar Bergen", ""], [1979, "", "Katharine Hepburn", ""], [1980, "", "Leon Ames", ""], [1982, "", "Danny Kaye", ""], [1983, "", "Ralph Bellamy", ""], [1984, "", "Iggie Wolfington", ""], [1985, "", "Paul Newman", ""], [1985, "", "Joanne Woodward", ""], [1986, "", "Nanette Fabray", ""], [1987, "", "Red Skelton", ""], [1988, "", "Gene Kelly", ""], [1989, "", "Jack Lemmon", ""], [1990, "", "Brock Peters", ""], [1991, "", "Burt Lancaster", ""], [1992, "", "Audrey Hepburn", ""], [1993, "", "Ricardo Montalban", ""]];
function appendActorGuildHonours(cats){
  if(cats.some(c=>c.id==='guild-era-life-achievement'))throw Error('Guild heritage already present');
  return [...cats,{
    id:'guild-era-life-achievement',label:'Screen Actors Guild Life Achievement — Guild-era Honourees (1962–1993; award year)',
    group:'Guild-era honours — award year (predates the Actor Awards ceremony)',
    officialArchive:'https://www.sagawards.org/nominees/life-achievement-award-recipient/62nd',
    rows:LLL_ACTOR_GUILD_HONOURS.map(row=>[...row])
  }];
}
AWARD_WINNERS_INDEX['actor-awards'].cats += 1;
AWARD_WINNERS_INDEX['actor-awards'].rows += LLL_ACTOR_GUILD_HONOURS.length;
// Separate the Golden Globes' historically distinct drama / musical-comedy,
// television and retired technical ballot variants. Do not invent winners.
function normalizeGlobesHistoricalSplits(cats){
  const mapping={
    'picture': {'Drama':['picture-drama','Best Motion Picture — Drama'],'Musical or Comedy':['picture-musical-comedy','Best Motion Picture — Musical or Comedy'],'Comedy':['picture-comedy-early','Best Motion Picture — Comedy (historical standalone)'],'Musical':['picture-musical-early','Best Motion Picture — Musical (historical standalone)']},
    'actor': {'Drama':['actor-drama','Best Actor — Motion Picture Drama'],'Musical or Comedy':['actor-musical-comedy','Best Actor — Motion Picture Musical or Comedy']},
    'actress': {'Drama':['actress-drama','Best Actress — Motion Picture Drama'],'Musical or Comedy':['actress-musical-comedy','Best Actress — Motion Picture Musical or Comedy']},
    'tv-actor': {'Drama':['tv-actor-drama','Best Actor — Television Drama'],'Musical or Comedy':['tv-actor-musical-comedy','Best Actor — Television Musical or Comedy']},
    'tv-actress': {'Drama':['tv-actress-drama','Best Actress — Television Drama'],'Musical or Comedy':['tv-actress-musical-comedy','Best Actress — Television Musical or Comedy']},
    'new-star': {'Actor':['new-star-actor','New Star of the Year — Actor (retired)'],'Actress':['new-star-actress','New Star of the Year — Actress (retired)']},
    'cinematography': {'Black and White':['cinematography-bw','Best Cinematography — Black-and-White (retired)'],'Color':['cinematography-color','Best Cinematography — Color (retired)']},
    'new-foreign-star': {'Actor':['foreign-new-star-actor','New Foreign Star — Actor (retired)'],'Actress':['foreign-new-star-actress','New Foreign Star — Actress (retired)']},
    'tv-supporting-actor': {'Limited Series or TV Film':['tv-supporting-actor-limited-2023','Best Supporting Actor — Limited Series or TV Film (2023)'],'Musical, Comedy, or Drama Series':['tv-supporting-actor-series-2023','Best Supporting Actor — Television Series (2023)']},
    'tv-supporting-actress': {'Limited Series or TV Film':['tv-supporting-actress-limited-2023','Best Supporting Actress — Limited Series or TV Film (2023)'],'Musical, Comedy, or Drama Series':['tv-supporting-actress-series-2023','Best Supporting Actress — Television Series (2023)']}
  };
  const result=[];
  for(const c of cats){let spec=mapping[c.id];if(!spec){result.push(c);continue;}
    let groups=new Map();for(const r of c.rows){const split=spec[r[1]],id=split?split[0]:c.id;
      if(!groups.has(id))groups.set(id,{...c,id,label:split?split[1]:c.label,rows:[]});
      groups.get(id).rows.push([...r]);}
    result.push(...groups.values());
  }
  if(result.reduce((n,c)=>n+c.rows.length,0)!==cats.reduce((n,c)=>n+c.rows.length,0))throw Error('Golden Globes split lost winners');
  if(new Set(result.map(c=>c.id)).size!==result.length)throw Error('Golden Globes split duplicated category IDs');
  return result;
}
// Rehouse all 12 Academy Juvenile Award honourees under their actual special
// award heading. The 1939 joint citation becomes two named recipient rows;
// all other source credits are preserved exactly and not duplicated.
function normalizeOscarJuvenileHonours(cats){
  const original=[
    [1935,'Shirley Temple'],[1939,'Deanna Durbin, Mickey Rooney'],[1940,'Judy Garland'],
    [1945,"Margaret O'Brien"],[1946,'Peggy Ann Garner'],[1947,'Claude Jarman'],
    [1949,'Ivan Jandl'],[1950,'Bobby Driscoll'],[1955,'Jon Whiteley'],
    [1955,'Vincent Winter'],[1961,'Hayley Mills']
  ];
  const juveniles=[];
  for(const [year,name] of original){
    const matches=cats.flatMap(c=>['special-award','honorary-award'].includes(c.id)?c.rows.filter(r=>r[0]===year&&r[2]===name).map(r=>({c,r})):[]);
    if(matches.length!==1)throw Error('Missing or ambiguous juvenile award: '+year+' '+name);
    const {c,r}=matches[0];c.rows=c.rows.filter(x=>x!==r);
    if(name==='Deanna Durbin, Mickey Rooney'){
      juveniles.push([year,'Joint honorary presentation','Deanna Durbin',r[3]]);
      juveniles.push([year,'Joint honorary presentation','Mickey Rooney',r[3]]);
    }else juveniles.push([...r]);
  }
  const cleaned=cats.filter(c=>c.rows.length);
  cleaned.push({id:'academy-juvenile-award',label:'Academy Juvenile Award (special honorary, 1935–1961)',
    group:'Retired & special Academy honours',officialArchive:'https://awardsdatabase.oscars.org/Help/Statistics?file=Act-OldestYoungest.pdf',rows:juveniles});
  if(juveniles.length!==12)throw Error('All twelve Academy Juvenile honourees must be recorded');
  return cleaned;
}
function appendOfficialGoldenGlobesRetiredHonours(cats) {
  // These distinctions were omitted from the open Golden Globes index.
  // Every credited recipient below is displayed on the organiser's annual
  // https://goldenglobes.com/nominations/YYYY archive as a marked winner.
  // The 1956 Special Achievement card is blank on the annual page, but the
  // organiser's James Dean profile, East of Eden profile and 1956 historical
  // article independently identify his posthumous Special Achievement win.
  // Do not confuse it with Walt Disney's separate 1956 Trailblazer honour,
  // and do not claim complete programme certification.
  const retired = 'Retired and special';
  const additions = [
    {id:'special-achievement',label:'Special Achievement Award (retired)',group:retired,rows:[
      [1947,'','Harold Russell','The Best Years of Our Lives'],
      [1948,'','Walt Disney','Bambi'],
      [1952,'','Alain Resnais','Pictura'],
      [1953,'','Francis Kee Teller','Navajo'],
      [1954,'','Walt Disney','The Living Desert'],
      [1956,'','James Dean','East of Eden'],
      [1957,'','Dimitri Tiomkin',''],
      [1958,'','Bob Hope',''],
      [1959,'','Shirley MacLaine',''],
      [1960,'','Andrew Marton','Ben-Hur'],
      [1961,'','Fred Zinnemann','The Sundowners'],
      [1962,'','Samuel Bronston','El Cid'],
      [1963,'','Nathaniel Coles',''],
      [1964,'','Connie Francis',''],
      [1993,'','Robin Williams','Aladdin']
    ]},
    {id:'outdoor-drama',label:'Best Outdoor Drama (retired)',group:retired,rows:[
      [1956,'','Wichita','']
    ]},
    {id:'new-foreign-star',label:'New Foreign Star of the Year (retired)',group:retired,rows:[
      [1957,'Actress','Taina Elg',''],
      [1957,'Actor','Jacques Bergerac','']
    ]},
    {id:'silent-film-stars',label:'Famous Silent Filmstars (retired)',group:retired,rows:[
      [1960,'','José Ramon Samaniego','']
    ]},
    {id:'trailblazer-honor',label:'Trailblazer Honor (1956, retired)',group:retired,rows:[
      // The organiser's own retrospective and Disney's official recipient
      // biography both name this distinct 1956 honorary recognition.
      // https://goldenglobes.com/history-golden-globes/
      // https://goldenglobes.com/person/walt-disney/
      [1956,'American storytelling','Walt Disney','']
    ]}
  ];
  for(const category of additions){
    if(cats.some(c=>c.id===category.id))throw new Error('Duplicate Golden Globes historical category '+category.id);
    cats.push(category);
  }
  return cats;
}
function reconcileGoldenGlobesAnnualWinningCredits(cats) {
  // Targeted corrections to open-dataset rows compared directly against the
  // original marked "Winner" records on goldenglobes.com/nominations/YEAR.
  // A documented correction is not a certification of the remaining history.
  const byId=id=>cats.find(c=>c.id===id);
  const sourced=[
    ['actress',[1957,'Drama','Ingrid Bergman','Anastasia']],
    ['non-english',[1961,'','Rocco and His Brothers','']],
    ['supporting-actor',[1965,'','Edmond O’Brien','Seven Days in May']],
    ['samuel-goldwyn-international-award',[1965,'','Sallah','']],
    ['henrietta',[1966,'','Doris Day','']],
    ['henrietta',[1969,'','Julie Andrews','']],
    ['tv-actress',[1982,'Drama','Barbara Bel Geddes','Dallas']],
    ['tv-actress',[1983,'Drama','Joan Collins','Dynasty']],
    // The current organiser database accidentally marks the 1988 prize
    // as vacant and Susan Dey as a nominee, contradicting original 1988
    // televised ceremony footage and eyewitness reporting published on
    // 25 January 1988. The 1989 Dey/Eikenberry shared result is separate.
    // https://www.youtube.com/watch?v=dDdnD45gipM
    // https://www.latimes.com/archives/la-xpm-1988-01-25-ca-25651-story.html
    ['tv-actress',[1988,'Drama','Susan Dey','L.A. Law']],
    // The organiser's own history names Lucille Ball jointly with Desi
    // Arnaz for American comedy in 1956. The republished yearly card only
    // names Desi; retain the independently documented co-honouree.
    // https://goldenglobes.com/history-golden-globes/
    ['television-achievement',[1956,'','Lucille Ball','American Comedy, The']]
  ];
  // The open import wrongly placed Joan Collins and Linda Evans as the 1982
  // Drama actress winners. The organiser lists Barbara Bel Geddes as winner,
  // Joan Collins as a 1982 nominee and the *1983* winner, and Linda Evans as
  // a nominee in 1983. Remove only the two demonstrably incorrect winner rows.
  const televisionActress=byId('tv-actress');
  televisionActress.rows=televisionActress.rows.filter(row=>!(row[0]===1982&&row[1]==='Drama'&&['Joan Collins','Linda Evans'].includes(row[2])));
  // Independent organiser person pages expose three more incorrect imported
  // placements: Edmond O'Brien won Supporting ACTOR in 1965, not Supporting
  // Actress in 1964; the two 1957 newcomers won the separate "New Foreign
  // Star" award and are already indexed under that restored distinction.
  // https://goldenglobes.com/person/edmond-obrien/
  // https://goldenglobes.com/person/jacques-bergerac/
  // https://goldenglobes.com/person/taina-elg/
  const supportingActress=byId('supporting-actress');
  supportingActress.rows=supportingActress.rows.filter(row=>!(row[0]===1964&&row[2]==="Edmond O'Brien"&&row[3]==='Seven Days in May'));
  const newStar=byId('new-star');
  newStar.rows=newStar.rows.filter(row=>!(row[0]===1957&&['Jacques Bergerac','Taina Elg'].includes(row[2])&&!row[3]));
  const televisionDrama=byId('tv-drama');
  const officialSeries={1982:'Hill Street Blues',1983:'Hill Street Blues',1987:'L.A. Law'};
  for(const row of televisionDrama.rows){
    if(officialSeries[row[0]]&&row[2]==='Steven Bochco'&&!row[3]){
      row[2]=officialSeries[row[0]];
      row[3]='Original imported creator credit: Steven Bochco';
    }
  }
  for(const [id,row] of sourced){
    const category=byId(id);
    if(!category)throw new Error('Missing Golden Globes category '+id);
    if(category.rows.some(r=>r[0]===row[0]&&r[1]===row[1]&&r[2]===row[2]))throw new Error('Duplicate official Golden Globes winner '+row[2]);
    category.rows.push(row);
  }
  for(const c of cats)c.rows.sort((a,b)=>a[0]-b[0]);
  return cats;
}
// Restored originally documented Critics Choice distinctions from every one
// of the organiser's 31 first-party archive pages (1996–2026 ceremonies).
// The 22nd edition's TV prizes were awarded in December 2016, unlike its
// 2017 film cycle. 29th/2024 source pages anomalously repeat some 2018 TV
// results; those copied television prizes were intentionally excluded.
// Source comparison: AWARDS-CRITICS-CHOICE-OFFICIAL-INVENTORY-2026-10-28.json
function appendCriticsChoiceOfficialHistoricalDistinctions(cats) {
  const additions = [{"id":"family-film","label":"Best Family Film (retired)","group":"Historical and special","rows":[[1996,"","Babe",""],[1997,"","Fly Away Home",""],[1998,"","Anastasia",""],[2000,"","October Sky",""],[2001,"","My Dog Skip",""]]},{"id":"lifetime-achievement","label":"Lifetime Achievement Award","group":"Historical and special","rows":[[1997,"","Lauren Bacall",""],[1998,"","Robert Wise",""],[2020,"","Eddie Murphy",""],[2022,"","Billy Crystal",""],[2023,"","Jeff Bridges",""]]},{"id":"tv-picture-historic","label":"Best Picture Made for Television (historical)","group":"Television history","rows":[[1998,"","Don King: Only in America",""],[1999,"","From the Earth to the Moon",""],[2000,"Tie","RKO 281",""],[2000,"Tie","Tuesdays with Morrie",""],[2011,"","The Pacific",""]]},{"id":"inanimate-object","label":"Best Inanimate Object (one-off)","group":"Historical and special","rows":[[2001,"","Wilson","Cast Away"]]},{"id":"tv-picture-actor-historic","label":"Actor in a Picture Made for Television (retired)","group":"Television history","rows":[[2002,"","James Franco","James Dean"]]},{"id":"tv-picture-actress-historic","label":"Actress in a Picture Made for Television (retired)","group":"Television history","rows":[[2002,"","Judy Davis","Life with Judy Garland: Me and My Shadows"]]},{"id":"tv-reality-competition","label":"Best Reality Competition Series (historical)","group":"Television history","rows":[[2011,"","American Idol",""],[2012,"","The Voice",""],[2013,"","The Voice",""],[2014,"","Shark Tank",""],[2015,"","Face Off",""],[2016,"January ceremony","The Voice",""],[2016,"December ceremony","The Voice",""],[2018,"","The Voice",""]]},{"id":"tv-reality-noncompetition","label":"Best Reality Non-Competition Series (historical)","group":"Television history","rows":[[2011,"Tie","Hoarders",""],[2011,"Tie","Real Housewives Of Beverly Hills",""],[2012,"","Anthony Bourdain: No Reservations",""],[2013,"Tie","Duck Dynasty",""],[2013,"Tie","Push Girls",""],[2014,"","Cosmos: A Spacetime Odyssey",""],[2015,"","Shark Tank",""]]},{"id":"tv-reality-host","label":"Best Reality Show Host (historical)","group":"Television history","rows":[[2011,"","Mike Rowe","Dirty Jobs"],[2012,"Tie","Cat Deeley","So You Think You Can Dance"],[2012,"Tie","Tom Bergeron","Dancing With The Stars"],[2013,"","Tom Bergeron","Dancing With The Stars"],[2014,"","Neil deGrasse Tyson","Cosmos: A Spacetime Odyssey"],[2015,"","Cat Deeley","So You Think You Can Dance"],[2016,"January ceremony","Anthony Bourdain","Anthony Bourdain: Parts Unknown"],[2016,"December ceremony","Anthony Bourdain","Anthony Bourdain: Parts Unknown"],[2018,"","RuPaul","RuPaul’s Drag Race"]]},{"id":"tv-exciting-new-series","label":"Most Exciting New Series (retired)","group":"Television history","rows":[[2011,"Co-winner","Alcatraz",""],[2011,"Co-winner","Apartment 23",""],[2011,"Co-winner","Awake",""],[2011,"Co-winner","Falling Skies",""],[2011,"Co-winner","New Girl",""],[2011,"Co-winner","Ringer",""],[2011,"Co-winner","Smash",""],[2011,"Co-winner","Terra Nova",""],[2012,"Co-winner","Nashville",""],[2012,"Co-winner","Political Animals",""],[2012,"Co-winner","The Following",""],[2012,"Co-winner","The Mindy Project",""],[2012,"Co-winner","The Newsroom",""],[2013,"Co-winner","Marvel’s Agents of S.H.I.E.L.D.",""],[2013,"Co-winner","Masters of Sex",""],[2013,"Co-winner","Ray Donovan",""],[2013,"Co-winner","The Bridge",""],[2013,"Co-winner","The Michael J. Fox Show",""],[2013,"Co-winner","Under the Dome",""],[2014,"Co-winner","Extant",""],[2014,"Co-winner","Gotham",""],[2014,"Co-winner","Halt And Catch Fire",""],[2014,"Co-winner","Outlander",""],[2014,"Co-winner","Penny Dreadful",""],[2014,"Co-winner","The Leftovers",""],[2014,"Co-winner","The Strain",""],[2015,"Co-winner","American Crime Story",""],[2015,"Co-winner","Aquarius",""],[2015,"Co-winner","Blindspot",""],[2015,"Co-winner","Minority Report",""],[2015,"Co-winner","Scream Queens",""],[2015,"Co-winner","Supergirl",""],[2015,"Co-winner","The Muppets",""],[2015,"Co-winner","UnREAL",""]]},{"id":"tv-guest-drama-historic","label":"Guest Performer in a Drama Series (retired)","group":"Television history","rows":[[2012,"","Lucy Liu","Southland"],[2013,"","Jane Fonda","The Newsroom"],[2015,"","Sam Elliott","Justified"],[2016,"January ceremony","Margo Martindale","The Good Wife"]]},{"id":"tv-guest-comedy-historic","label":"Guest Performer in a Comedy Series (retired)","group":"Television history","rows":[[2013,"","Patton Oswalt","Parks And Recreation"]]},{"id":"tv-bingeworthy","label":"Most Bingeworthy Series (retired)","group":"Television history","rows":[[2015,"","The Walking Dead",""],[2016,"","Outlander",""],[2017,"","Outlander",""]]},{"id":"tv-reality-structured","label":"Best Structured Reality Show (historical)","group":"Television history","rows":[[2016,"January ceremony","Shark Tank",""],[2016,"December ceremony","Shark Tank",""],[2018,"","Shark Tank",""]]},{"id":"tv-reality-unstructured","label":"Best Unstructured Reality Show (historical)","group":"Television history","rows":[[2016,"January ceremony","Anthony Bourdain: Parts Unknown",""],[2016,"December ceremony","Anthony Bourdain: Parts Unknown",""],[2018,"","Born This Way",""]]},{"id":"seeher","label":"SeeHer Award","group":"Historical and special","rows":[[2018,"","Gal Gadot",""],[2019,"","Claire Foy",""],[2020,"","Kristen Bell",""],[2021,"","Zendaya",""],[2022,"","Halle Berry",""],[2023,"","Janelle Monáe",""],[2024,"","America Ferrera",""]]}];
  // These seven official award-year credits also appeared elsewhere in the
  // legacy film/TV catalogue, so the first-pass text comparison mistakenly
  // treated their distinct historical categories as already indexed.
  for (const [id,row] of [
    ['family-film',[1999,'','A Bug’s Life','']],
    ['tv-guest-comedy-historic',[2012,'','Paul Rudd','Parks And Recreation']],
    ['tv-guest-comedy-historic',[2014,'','Uzo Aduba','Orange Is The New Black']],
    ['tv-guest-comedy-historic',[2015,'','Bradley Whitford','Transparent']],
    ['tv-guest-comedy-historic',[2016,'January ceremony','Laurie Metcalf','The Big Bang Theory']],
    ['tv-guest-drama-historic',[2014,'','Allison Janney','Masters Of Sex']],
    // Original 22nd ceremony results, dated 11 December 2016. The general
    // annual archive indexes 22nd film titles under the 2017 awards cycle.
    // https://members.criticschoice.com/movie-awards/22nd-annual-critics-choice-awards-winners/
    ['tv-guest-drama-historic',[2016,'December ceremony','Jeffrey Dean Morgan','The Walking Dead']],
    ['seeher',[2017,'','Viola Davis','']]
  ]) {
    const c=additions.find(c=>c.id===id);
    if (!c || c.rows.some(r=>r[0]===row[0]&&r[1]===row[1]&&r[2]===row[2])) throw new Error('Critics Choice sourced recovery conflict '+id);
    c.rows.push(row);
  }
  for (const c of additions) {
    if (cats.some(existing=>existing.id===c.id)) throw new Error('Duplicate Critics Choice historical distinction '+c.id);
    if (!c.rows.length) throw new Error('Empty Critics Choice historical distinction '+c.id);
    c.officialArchive='https://www.criticschoice.com/critics-choice-awards-archives/';
    cats.push(c);
  }
  // Former action/comedy performance and short-form awards recovered from
  // original organiser ceremony listings (2013–2021), including ties.
  const additionalPerformanceCollections=[{"id":"action-actor-historic","label":"Best Actor in an Action Movie (retired)","group":"Historical and special","rows":[[2013,"","Daniel Craig","Skyfall"],[2015,"","Bradley Cooper","American Sniper"],[2016,"","Tom Hardy","Mad Max: Fury Road"],[2017,"","Andrew Garfield","Hacksaw Ridge"]]},{"id":"action-actress-historic","label":"Best Actress in an Action Movie (retired)","group":"Historical and special","rows":[[2013,"","Jennifer Lawrence","The Hunger Games"],[2015,"","Emily Blunt","Edge of Tomorrow"],[2016,"","Charlize Theron","Mad Max: Fury Road"],[2017,"","Margot Robbie","Suicide Squad"]]},{"id":"comedy-actor-historic","label":"Best Actor in a Comedy Movie (retired)","group":"Historical and special","rows":[[2013,"","Bradley Cooper","Silver Linings Playbook"],[2015,"","Michael Keaton","Birdman"],[2016,"","Christian Bale","The Big Short"],[2017,"","Ryan Reynolds","Deadpool"],[2018,"","James Franco","The Disaster Artist"],[2019,"","Christian Bale","Vice"]]},{"id":"comedy-actress-historic","label":"Best Actress in a Comedy Movie (retired)","group":"Historical and special","rows":[[2013,"","Jennifer Lawrence","Silver Linings Playbook"],[2015,"","Jenny Slate","Obvious Child"],[2016,"","Amy Schumer","Trainwreck"],[2017,"","Meryl Streep","Florence Foster Jenkins"],[2018,"","Margot Robbie","I, Tonya"],[2019,"","Olivia Colman","The Favourite"]]},{"id":"tv-short-form-historic","label":"Best Short Form Series (retired)","group":"Historical and special","rows":[[2021,"","Better Call Saul: Ethics Training with Kim Wexler",""]]}];
  for (const c of additionalPerformanceCollections) {
    if (cats.some(old=>old.id===c.id)) throw new Error('Duplicate Critics Choice action/comedy historical category '+c.id);
    c.officialArchive='https://www.criticschoice.com/critics-choice-awards-archives/';
    cats.push(c);
  }
  // The primary association's older, dated WINNERS releases preserve awards
  // that are absent, mistitled or mis-flagged in the modern republished list.
  // 14th–17th: https://members.criticschoice.com/movie-awards/critics%E2%80%99-choice-movie-awards-winners-archive/
  // 20th: https://members.criticschoice.com/movie-awards/20th-annual-critics-choice-awards-winners/
  // 21st: https://members.criticschoice.com/movie-awards/21st-annual-critics-choice-awards-winners/
  // 22nd: https://members.criticschoice.com/movie-awards/22nd-annual-critics-choice-awards-winners/
  // 29th: https://www.criticschoice.com/29th-annual-critics-choice-awards-list-of-nominees-and-winners-2024/
  for (const c of [
    {id:'critics-choice-mvp',label:'Critics Choice MVP Award (retired)',group:'Historical and special',rows:[[2015,'','Jessica Chastain',''],[2016,'January ceremony','Amy Schumer','']]},
    {id:'louis-xiii-genius',label:'Louis XIII Critics Choice Film Genius Award (retired)',group:'Historical and special',rows:[[2013,'','Judd Apatow',''],[2014,'Joint recipients','Ethan Hawke, Julie Delpy, Richard Linklater','Before trilogy'],[2015,'','Ron Howard',''],[2016,'January ceremony','Industrial Light & Magic','']]},
    {id:'tv-louis-xiii-genius',label:'Louis XIII Critics Choice Television Genius Award (retired)',group:'Historical and special',rows:[[2014,'','Ryan Murphy',''],[2015,'','Seth MacFarlane','']]},
    {id:'joel-siegel',label:'Joel Siegel Award (humanitarian honour)',group:'Historical and special',rows:[[2008,'','Don Cheadle',''],[2009,'','Richard Gere',''],[2010,'','Kevin Bacon',''],[2011,'','Matt Damon',''],[2012,'','Sean Penn',''],[2014,'','Forest Whitaker','']]},
    {id:'music-film',label:'Critics Choice Music + Film Award (retired)',group:'Historical and special',rows:[[2011,'','Quentin Tarantino',''],[2012,'','Martin Scorsese','']]},
    {id:'freedom-award',label:'Freedom Award (one-off)',group:'Historical and special',rows:[[2006,'','George Clooney','Good Night, and Good Luck.']]},
    {id:'tv-icon-award',label:'Critics Choice Television Icon Award (historical)',group:'Historical and special',rows:[[2013,'','Bob Newhart','']]},
    {id:'tv-inspiration-award',label:'thalo Critics Choice Inspiration Award (one-off)',group:'Historical and special',rows:[[2013,'','Bunheads','']]},
    {id:'tv-real-late-night',label:'Critics Choice Real TV Award: Late-Night Talk Show (historical)',group:'Television history',rows:[[2019,'Tie','Last Week Tonight with John Oliver','HBO'],[2019,'Tie','The Late Late Show with James Corden','CBS']]},
    {id:'super-animated',label:'Critics Choice Super Awards: Best Animated Movie (separate event)',group:'Historical and special',rows:[[2021,'Inaugural Super Awards','Soul','']]},
    {id:'career-achievement',label:'Career Achievement Award',group:'Historical and special',rows:[[2024,'','Harrison Ford','']]}
  ]) {
    if (cats.some(old=>old.id===c.id)) throw new Error('Duplicate Critics Choice original special distinction '+c.id);
    c.officialArchive='https://www.criticschoice.com/critics-choice-awards-archives/';
    cats.push(c);
  }
  // Disambiguate separate January 24th Critics Choice and June inaugural
  // Critics Choice Real TV shows. The legacy import called the latter pair a
  // tie for the main ceremony Best Talk Show; this was never a main-show tie.
  // Primary Real TV source: https://members.criticschoice.com/2019-critics-choice-real-tv-awards-winners/
  // Main ceremony: https://members.criticschoice.com/movie-awards/24th-annual-critics-choice-awards-winners/
  const talk=cats.find(c=>c.id==='tv-talk-show');
  if(!talk)throw new Error('Missing Critics Choice main Talk Show category');
  const late2019=talk.rows.find(r=>r[0]===2019&&r[2]==='The Late Late Show with James Corden');
  const john2019=talk.rows.find(r=>r[0]===2019&&r[2]==='Last Week Tonight with John Oliver');
  if(!late2019||!john2019)throw new Error('Missing separate 2019 Critics Choice talk distinctions');
  talk.rows=talk.rows.filter(r=>r!==john2019);
  late2019[1]='';
  // At the 2021 CCA event, Animated Movie was awarded by the new January
  // SUPER AWARDS, not by the main March 26th Critics Choice ceremony.
  // CCA/CW original release:
  // https://www.cwtvpr.com/the-cw/shows/specials/releases/?view=56706-winners-announced-for-the-inaugural-critics-choice-super-awards
  const mainAnimated=cats.find(c=>c.id==='animated');
  const soulMain=mainAnimated?.rows.find(r=>r[0]===2021&&r[2]==='Soul');
  if(!soulMain)throw new Error('Missing incorrectly combined 2021 Animated category');
  mainAnimated.rows=mainAnimated.rows.filter(r=>r!==soulMain);
  // The 20th ceremony winners summary misidentifies PRESENTER Hemsworth as
  // the 2015 Genius honouree. Original sponsor/BFCA release explicitly
  // identifies recipient Ron Howard and presenter Chris Hemsworth:
  // https://en.prnasia.com/releases/global/Chris_Hemsworth_Presents_Prestigious_Critics_Choice_LOUIS_XIII_Genius_Award_to_Film_Icon_Ron_Howard_at_20th_Annual_Critics_Choice_Movie_Awards-113458.shtml
  // The 21st annual organiser release likewise calls ILM's award Lifetime
  // Achievement, but the actual broadcast, contemporary ABC/THR and current
  // organiser film list all identify it as the 2016 Genius Award.
  // Distinct historical category placements, including the 2009 and 2010
  // Television Film honours omitted by the newer summary archives.
  for (const [id,row] of [
    ['lifetime-achievement',[2015,'','Kevin Costner','']],
    // Contemporary 7th–13th ceremony lists, each bearing the event year.
    // 2002–2007: https://www.digitalhit.com/critics-choice-awards/YYYY/
    // https://www.cbsnews.com/news/sunshine-wins-big-at-critics-awards/
    // https://www.cbsnews.com/news/critics-choice-winners-list/
    ['family-film',[2002,'','Harry Potter and the Sorcerer’s Stone','']],
    ['family-film',[2003,'','Harry Potter and the Chamber of Secrets','']],
    ['family-film',[2004,'','Pirates of the Caribbean: The Curse of the Black Pearl','']],
    ['family-film',[2005,'','Finding Neverland','']],
    ['family-film',[2006,'','The Chronicles of Narnia: The Lion, the Witch and the Wardrobe','']],
    ['family-film',[2007,'','Charlotte’s Web','']],
    ['family-film',[2008,'','Enchanted','']],
    ['tv-picture-historic',[2002,'','Life with Judy Garland: Me and My Shadows','']],
    ['tv-picture-historic',[2003,'','Door to Door','']],
    ['tv-picture-historic',[2004,'','Angels in America','']],
    ['tv-picture-historic',[2005,'','The Life and Death of Peter Sellers','']],
    ['tv-picture-historic',[2006,'','Into the West','']],
    ['tv-picture-historic',[2007,'','Elizabeth I','']],
    ['tv-picture-historic',[2008,'','Bury My Heart at Wounded Knee','']],
    ['tv-picture-historic',[2009,'','John Adams','']],
    ['tv-picture-historic',[2010,'','Grey Gardens','']],
    ['cinematography',[2001,'','John Mathieson','Gladiator']],
    ['sound',[2010,'','Avatar','']],
    ['sound',[2011,'','Inception','']],
    ['sound',[2012,'','Harry Potter and the Deathly Hallows: Part 2','']],
    ['tv-guest-comedy-historic',[2016,'December ceremony','Alec Baldwin','Saturday Night Live']]
  ]) {
    const c=cats.find(x=>x.id===id);
    if(!c||c.rows.some(r=>r[0]===row[0]&&r[1]===row[1]&&r[2]===row[2]))throw new Error('Critics Choice dated source recovery conflict '+id);
    c.rows.push(row);
    c.rows.sort((a,b)=>a[0]-b[0]);
  }
  // The 21st and 22nd honours were both physically presented in 2016.
  // Both original winners notices award Most Bingeworthy to Outlander;
  // the old 2017 index date is the film-season label, not TV ceremony date.
  const binge=cats.find(c=>c.id==='tv-bingeworthy');
  const janBinge=binge?.rows.find(r=>r[0]===2016&&r[2]==='Outlander');
  const decBinge=binge?.rows.find(r=>r[0]===2017&&r[2]==='Outlander');
  if(!janBinge||!decBinge)throw new Error('Expected Critics Choice Bingeworthy date labels missing');
  janBinge[1]='January ceremony';
  decBinge[0]=2016;decBinge[1]='December ceremony';
  // The organiser's 16th and 21st ceremony lists also establish the earliest
  // Animated Series winner and correct its January 2016 edition respectively.
  // https://www.criticschoice.com/16th-annual-critics-choice-awards-list-of-nominees-and-winners-2011/
  // https://www.criticschoice.com/21st-annual-critics-choice-awards-list-of-nominees-and-winners-2016/
  const animated=cats.find(c=>c.id==='tv-animated-series');
  if (!animated) throw new Error('Missing Critics Choice Animated Series archive');
  const jan16=animated.rows.find(r=>r[0]===2016&&r[1]==='January ceremony'&&r[2]==='BoJack Horseman');
  if (!jan16) throw new Error('Expected imported Critics Choice January 2016 animation credit is missing');
  jan16[2]='Rick and Morty';
  jan16[3]='Adult Swim';
  animated.rows.push([2011,'','Archer','']);
  animated.rows.sort((a,b)=>a[0]-b[0]);
  // Normalise the spelling/punctuation of the documented five-person 2026
  // Sound recipient credit to the association's own current archive.
  const sound=cats.find(c=>c.id==='sound');
  const sound2026=sound?.rows.find(r=>r[0]===2026&&r[2]==='Al Nelson, Gwendolyn Yates Whittle, Gary A. Rizzo, Juan Peralta and Gareth John');
  if (!sound2026) throw new Error('Missing Critics Choice 2026 Sound credit');
  sound2026[2]='Al Nelson, Gwendolyn Yates Whittle, Gary A. Rizzo, Juan Peralta, Gareth John';
  return cats;
}
// Additional 6 distinctive historical special-award collections and 29
// recipient/category-year placements verified against original organisers'
// releases, contemporary ceremony accounts and dated specialist archives.
// Primary provenance:
// https://members.criticschoice.com/television-awards/broadcast-television-journalists-association-announces-winners-of-the-3rd-annual-critics-choice-television-awards/
// https://members.criticschoice.com/television-awards/2015-the-critics-choice-television-awards-winners/
// https://members.criticschoice.com/movie-awards/19th-annual-critics-choice-awards-winners/
// https://members.criticschoice.com/2011_ccma/
// https://members.criticschoice.com/movie-awards/sean-penn-to-receive-joel-siegel-award-at-2012-ccmas/
// https://ir.paramount.com/news-releases/news-release-details/richard-gere-receive-joel-siegel-award-presented-diane-lane-vh1s
// https://www.prnewswire.com/news-releases/the-16th-annual-critics-choice-movie-awards-select-the-social-network-as-best-picture-and-david-fincher-as-best-director-113704429.html
// https://www.prnewswire.com/news-releases/the-17th-annual-critics-choice-movie-awards-select-the-artist-as-best-picture-and-michel-hazanavicius-as-best-director-137230968.html
AWARD_WINNERS_INDEX['critics-choice'].cats += 32;
AWARD_WINNERS_INDEX['critics-choice'].rows += 170;
AWARD_WINNERS_INDEX.globes.cats += 5;
AWARD_WINNERS_INDEX.globes.rows += 25; // Previous +21; Trailblazer, James Dean Special Achievement, Lucille Ball joint TV and 1988 Susan Dey.
// The organiser's modern year-by-year BRIT Awards pages retain several one-off
// distinctions that the original encyclopedia-derived index omitted.
// Preserve the imported catalogue, adding explicitly documented awards only.
// https://www.brits.co.uk/history/the-brits-1985/
// https://www.brits.co.uk/history/the-brits-1996/
// https://www.brits.co.uk/history/the-brits-1998/
// https://www.brits.co.uk/history/the-brits-1999/
// https://www.brits.co.uk/news/2013/elton-john-honoured-with-brits-icon-award/
// https://www.brits.co.uk/news/2016/robbie-williams-brits-icon/
function appendBritsOfficialHistory(cats) {
  const amended = cats.map(cat => ({ ...cat, rows: cat.rows.map(row => row.slice()) }));
  // Preserve the exact 1986/1988/1991/1992 award years despite errors in the
  // currently republished BRITs annual pages. Original 1986 organisers'
  // ceremony footage expressly names Nigel Kennedy; dated 1988 industry
  // awards reportage names the Vaughan Williams recording by Vernon Handley;
  // and original February 1991 Music Week reportage names the Three Tenors
  // recording, with Zubin Mehta credited as conductor on Decca's own release.
  // https://www.youtube.com/watch?v=nAwxFC-B3ss
  // https://www.worldradiohistory.com/UK/Music-Week/1986/Music-Week-1986-01-04.pdf
  // https://www.worldradiohistory.com/Archive-All-Music/Billboard/80s/1988/BB-1988-02-20.pdf
  // https://www.worldradiohistory.com/UK/Music-Week/1991/MW-1991-02-23.pdf
  // https://www.youtube.com/watch?v=pj5n2goJrz4 (1992 televised Solti/Otello award)
  const classical=amended.find(cat=>cat.id==='classical');
  if(!classical)throw new Error('Missing historical BRITs Classical Recording collection');
  for(const [year,recipient,recording] of [
    [1986,'Nigel Kennedy','Elgar: Violin Concerto'],
    [1988,'Vernon Handley','Vaughan Williams: Symphony No. 5'],
    [1991,'Zubin Mehta','Carreras Domingo Pavarotti in Concert'],
    [1992,'Georg Solti','Verdi: Otello']
  ]){
    const match=classical.rows.filter(r=>r[0]===year&&r[2]===recipient);
    if(match.length!==1||match[0][3])throw new Error('BRITs Classical Recording original-witness credit mismatch '+year);
    match[0][3]=recording;
  }
  const icons = amended.find(cat => cat.id === 'icon');
  if (icons) {
    for (const row of icons.rows) {
      // Both honours had their own presentation events outside the following
      // spring's televised ceremony; classify by the actual year conferred.
      if (row[0] === 2014 && row[2] === 'Elton John') row[0] = 2013;
      if (row[0] === 2017 && row[2] === 'Robbie Williams') row[0] = 2016;
    }
    icons.rows.sort((a,b)=>a[0]-b[0]);
  }
  const soundtrack = amended.find(cat => cat.id === 'soundtrack');
  if (soundtrack && !soundtrack.rows.some(row => row[0] === 1999 && row[2] === 'Titanic')) {
    soundtrack.rows.push([1999, '', 'Titanic', '']);
    soundtrack.rows.sort((a, b) => a[0] - b[0]);
  }
  // 1985 comedy record was a dedicated historical distinction, not a generic
  // discretionary honour. "Neil" was the credited fictional recording artist;
  // Nigel Planer performed the character.
  const specials = amended.find(cat => cat.id === 'special-other');
  if (specials) specials.rows = specials.rows.filter(row => !(row[0] === 1985 && row[2] === 'Nigel Planer' && row[3] === 'Hole in My Shoe'));
  amended.push({ id:'comedy-record', label:'Best Comedy Record (1985)', group:'Retired categories', rows:[[1985,'','Neil','Hole in My Shoe (Nigel Planer in character)']], cols:['Artist','Recording'], subLabel:'Note' });
  amended.push({ id:'freddie-mercury', label:'The Freddie Mercury Award (1996, 1998–1999)', group:'Special honours', rows:[
    [1996,'','The Help Album for the charity War Child',''],
    [1998,'','Elton John',''],
    [1999,'','Jubilee 2000','']
  ], cols:['Honouree',''], subLabel:'Note' });
  amended.push({ id:'best-selling-british-album-act', label:'Best Selling British Album Act (1998)', group:'Special honours', rows:[[1998,'','Spice Girls','']], cols:['Artist',''], subLabel:'Note' });
  return amended;
}
AWARD_WINNERS_INDEX.brits.cats += 3;
AWARD_WINNERS_INDEX.brits.rows += 5;
// Original and adapted writing prizes are separate Critics Choice categories
// in the organiser's 2026 winners list (and selected earlier ceremonies).
// Keep 1996/97 and 2002–09 combined Best Screenplay/Best Writer in their
// actual historic category, rather than treating later split awards as one.
// 2026 primary source: https://www.criticschoice.com/2026-cca-winners/
function normalizeCriticsChoiceScreenplayCategories(cats) {
  return cats.flatMap(cat => {
    if (cat.id !== 'screenplay') return [cat];
    const original=[],adapted=[],historic=[];
    for (const row of cat.rows) {
      const kind=String(row[1]||'').toLowerCase();
      if (kind.startsWith('original')) original.push(row);
      else if (kind.startsWith('adapted')) adapted.push(row);
      else historic.push(row);
    }
    if (!original.length||!adapted.length||!historic.length) throw Error('Critics Choice screenplay taxonomy unexpectedly changed');
    return [
      {...cat,label:'Best Screenplay / Best Writer (historical combined)',rows:historic},
      {id:'screenplay-original',label:'Best Original Screenplay',group:cat.group,rows:original},
      {id:'screenplay-adapted',label:'Best Adapted Screenplay',group:cat.group,rows:adapted}
    ];
  });
}
AWARD_WINNERS_INDEX['critics-choice'].cats += 2;
// Official Académie des César ceremony pages (1984–1986, 1989, 2018–2020),
// the 1985 and 1995 retrospective ceremony accounts, and the original student
// award yearbook (2019–2026).  Source-year fixture: audit-cesar-retired-categories.mjs.
// Do not equate category coverage in these years with full 1976–2026 certification.
AWARD_WINNERS_INDEX.cesar.cats += 6;
AWARD_WINNERS_INDEX.cesar.rows += 19;
function appendCesarRetiredAndStudentAwards(cats) {
  const original = [
    {id:'public-prize-retired',label:'César du Public (2018–2020; retired)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/ceremonie-des-cesar-2018/',rows:[
      [2018,'','Raid Dingue','Dany Boon'],
      [2019,'','Les Tuche 3','Olivier Baroux'],
      [2020,'','Les Misérables','Ladj Ly']
    ]},
    {id:'lyceens',label:'César des Lycéens (student-selected award; 2019–)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/cesar-des-lyceens-2026/',rows:[
      [2019,'','Jusqu’à la garde','Xavier Legrand'],
      [2020,'','Hors Normes','Éric Toledano and Olivier Nakache'],
      [2021,'','Adieu les cons','Albert Dupontel'],
      [2022,'','BAC Nord','Cédric Jimenez'],
      [2023,'','La Nuit du 12','Dominik Moll'],
      [2024,'','Je verrai toujours vos visages','Jeanne Herry'],
      [2025,'','Le Comte de Monte-Cristo','Matthieu Delaporte and Alexandre de La Patellière'],
      [2026,'','Dossier 137','Dominik Moll']
    ]},
    {id:'francophone-film-retired',label:'Best Francophone Film (1984–1986; retired)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/ceremonie-des-cesar-1984/',rows:[
      [1984,'','Dans la ville blanche','Alain Tanner'],
      [1985,'','Wênd Kûuni','Gaston Kaboré'],
      [1986,'','Derborence','Francis Reusser']
    ]},
    {id:'advertising-film-retired',label:'Best Advertising Film (1985–1986 verified; retired)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/ceremonie-des-cesar-1985/',rows:[
      [1985,'','Les Vautours (Hertz)','Jean-Jacques Annaud'],
      [1986,'','Citroën','Jean Becker']
    ]},
    {id:'european-community-film-1989',label:'Best European Community Film (1989, one-off)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/ceremonie-des-cesar-1989/',rows:[
      [1989,'','Bagdad Café','Percy Adlon']
    ]},
    {id:'cesar-of-cesars-retrospective',label:'César des Césars (retrospective special award, 1985 and 1995)',group:'Historical and special',officialArchive:'https://www.academie-cinema.org/evenements/ceremonie-des-cesar-1995/',rows:[
      [1985,'','Le Vieux Fusil','Robert Enrico'],
      [1995,'','Cyrano de Bergerac','Jean-Paul Rappeneau']
    ]}
  ];
  for(const c of original){if(cats.some(x=>x.id===c.id))throw Error('Duplicate original César category: '+c.id);cats.push(c)}
  return cats;
}
// Latin Recording Academy original 2025 results and historical category archives restored in 2026 source reconciliation.
AWARD_WINNERS_INDEX['latin-grammys'].cats += 17;
AWARD_WINNERS_INDEX['latin-grammys'].rows += 65;
// 2026-10-30: append separately administered Recording Academy Special Merit Awards.
const LLL_GRAMMY_SPECIAL_MERIT_ADDITIONS = [{"id":"g-technical-grammy-special-merit","label":"Technical Grammy Award (special merit; 1994–)","group":"Recording Academy Special Merit","officialArchive":"https://www.grammy.com/awards/technical-awards/","rows":[[1994,"","Dr. Thomas G. Stockham, Jr.","Recording technology and engineering"],[1995,"","Ray Dolby","Recording technology and engineering"],[1997,"","Rupert Neve","Recording technology and engineering"],[1998,"","George Massenburg","Recording technology and engineering"],[1998,"","Sony/Philips","Recording technology and engineering"],[1999,"","Georg Neumann GmbH","Recording technology and engineering"],[2000,"","AMS Neve PLC","Recording technology and engineering"],[2000,"","Bill Putnam","Recording technology and engineering"],[2001,"","Digidesign","Recording technology and engineering"],[2001,"","Les Paul","Recording technology and engineering"],[2002,"","Apple Computer, Inc.","Recording technology and engineering"],[2002,"","Dr. Robert Moog","Recording technology and engineering"],[2003,"","Geoff Emerick","Recording technology and engineering"],[2003,"","Shure Incorporated","Recording technology and engineering"],[2004,"","Douglas Sax","Recording technology and engineering"],[2004,"","Solid State Logic","Recording technology and engineering"],[2005,"","JBL Professional","Recording technology and engineering"],[2005,"","Phil Ramone","Recording technology and engineering"],[2006,"","Tom Dowd","Recording technology and engineering"],[2006,"","Western Electric/Bell Labs","Recording technology and engineering"],[2007,"","David M. Smith","Recording technology and engineering"],[2007,"","Yamaha Corporation","Recording technology and engineering"],[2008,"","Ampex Corporation","Recording technology and engineering"],[2008,"","John Eargle","Recording technology and engineering"],[2009,"","Leo Fender","Recording technology and engineering"],[2009,"","Universal Audio","Recording technology and engineering"],[2010,"","AKG Acoustics GmbH","Recording technology and engineering"],[2010,"","Thomas Alva Edison","Recording technology and engineering"],[2011,"","Roger Linn","Recording technology and engineering"],[2011,"","WAVES Audio Ltd.","Recording technology and engineering"],[2012,"","Celemony Software GmbH","Recording technology and engineering"],[2012,"","Roger Nichols","Recording technology and engineering"],[2013,"","Ikutaro Kakehashi & Dave Smith","Recording technology and engineering"],[2013,"","Royer Labs","Recording technology and engineering"],[2014,"","Emile Berliner","Recording technology and engineering"],[2014,"","Lexicon","Recording technology and engineering"],[2015,"","Dr. Raymond Kurzweil","Recording technology and engineering"],[2016,"","EMT","Recording technology and engineering"],[2016,"","Dr. Harvey Fletcher","Recording technology and engineering"],[2017,"","Alan Dower Blumlein","Recording technology and engineering"],[2018,"","Tony Agnello & Richard Factor","Recording technology and engineering"],[2019,"","Saul Walker","Recording technology and engineering"],[2020,"","George Augspurger","Recording technology and engineering"],[2021,"","Daniel Weiss","Recording technology and engineering"],[2023,"","Audio Engineering Society (AES)","Recording technology and engineering"],[2023,"","Dr. Andy Hildebrand","Recording technology and engineering"],[2024,"","Tom Kobayashi & Tom Scott","Recording technology and engineering"],[2025,"","Dr. Leo Beranek","Recording technology and engineering"],[2026,"","John Chowning","Recording technology and engineering"]]},{"id":"g-lifetime-special-merit","label":"Recording Academy Lifetime Achievement Award (2023–2026 additions)","group":"Recording Academy Special Merit","officialArchive":"https://www.grammy.com/awards/lifetime-achievement-awards/","rows":[[2023,"","Bobby McFerrin","Recording Academy Special Merit Award"],[2023,"","Nirvana","Recording Academy Special Merit Award"],[2023,"","Ma Rainey","Recording Academy Special Merit Award"],[2023,"","Nile Rodgers","Recording Academy Special Merit Award"],[2023,"","Slick Rick \"The Ruler\"","Recording Academy Special Merit Award"],[2023,"","The Supremes","Recording Academy Special Merit Award"],[2023,"","Ann & Nancy Wilson of Heart","Recording Academy Special Merit Award"],[2024,"","Laurie Anderson","Recording Academy Special Merit Award"],[2024,"","The Clark Sisters","Recording Academy Special Merit Award"],[2024,"","Gladys Knight","Recording Academy Special Merit Award"],[2024,"","N.W.A","Recording Academy Special Merit Award"],[2024,"","Donna Summer","Recording Academy Special Merit Award"],[2024,"","Tammy Wynette","Recording Academy Special Merit Award"],[2025,"","Frankie Beverly","Recording Academy Special Merit Award"],[2025,"","The Clash","Recording Academy Special Merit Award"],[2025,"","Dr. Bobby Jones","Recording Academy Special Merit Award"],[2025,"","Taj Mahal","Recording Academy Special Merit Award"],[2025,"","Prince","Recording Academy Special Merit Award"],[2025,"","Roxanne Shante","Recording Academy Special Merit Award"],[2025,"","Frankie Valli","Recording Academy Special Merit Award"],[2026,"","Carlos Santana","Recording Academy Special Merit Award"],[2026,"","Chaka Khan","Recording Academy Special Merit Award"],[2026,"","Cher","Recording Academy Special Merit Award"],[2026,"","Fela Kuti","Recording Academy Special Merit Award"],[2026,"","Paul Simon","Recording Academy Special Merit Award"],[2026,"","Whitney Houston","Recording Academy Special Merit Award"]]},{"id":"g-trustees-special-merit","label":"Recording Academy Trustees Award (2023–2026 additions)","group":"Recording Academy Special Merit","officialArchive":"https://www.grammy.com/awards/trustee-awards/","rows":[[2023,"","Henry Diltz","Recording Academy Special Merit Award"],[2023,"","Ellis Marsalis","Recording Academy Special Merit Award"],[2023,"","Jim Stewart","Recording Academy Special Merit Award"],[2024,"","Peter Asher","Recording Academy Special Merit Award"],[2024,"","DJ Kool Herc","Recording Academy Special Merit Award"],[2024,"","Joel Katz","Recording Academy Special Merit Award"],[2025,"","Erroll Garner","Recording Academy Special Merit Award"],[2025,"","Glyn Johns","Recording Academy Special Merit Award"],[2025,"","Tania León","Recording Academy Special Merit Award"],[2026,"","Bernie Taupin","Recording Academy Special Merit Award"],[2026,"","Eddie Palmieri","Recording Academy Special Merit Award"],[2026,"","Sylvia Rhone","Recording Academy Special Merit Award"]]},{"id":"g-song-social-change-special-merit","label":"Harry Belafonte Best Song for Social Change (special merit)","group":"Recording Academy Special Merit","officialArchive":"https://www.grammy.com/awards/best-song-for-social-change-award/","rows":[[2023,"","Baraye","Shervin Hajipour"],[2024,"","Refugee","K’naan, Steve McEwan and Gerald Eaton"],[2025,"","Deliver","Iman Jordan, Roy Gartrell, Tam Jones and Ariel Loh"],[2026,"","Ice Cream Man.","RAYE, BloodPop and Mike Sabath"]]}];
// AUTO-GENERATED GRAMMY ORIGINAL SPECIAL MERIT BACKFILL START
// Separate historical honourees; original Academy archive crosscheck required for the final source review.
const LLL_GRAMMY_ORIGINAL_SPECIAL_MERIT_BACKFILL = {"g-lifetime-special-merit":[[1963,"","Bing Crosby","Recording Academy Special Merit Award"],[1965,"","Frank Sinatra","Recording Academy Special Merit Award"],[1966,"","Duke Ellington","Recording Academy Special Merit Award"],[1967,"","Ella Fitzgerald","Recording Academy Special Merit Award"],[1968,"","Irving Berlin","Recording Academy Special Merit Award"],[1971,"","Elvis Presley","Recording Academy Special Merit Award"],[1972,"","Louis Armstrong","Recording Academy Special Merit Award"],[1972,"","Mahalia Jackson","Recording Academy Special Merit Award"],[1984,"","Chuck Berry","Recording Academy Special Merit Award"],[1984,"","Charlie Parker","Recording Academy Special Merit Award"],[1985,"","Leonard Bernstein","Recording Academy Special Merit Award"],[1986,"","Benny Goodman","Recording Academy Special Merit Award"],[1986,"","The Rolling Stones","Recording Academy Special Merit Award"],[1986,"","Andrés Segovia","Recording Academy Special Merit Award"],[1987,"","Roy Acuff","Recording Academy Special Merit Award"],[1987,"","Benny Carter","Recording Academy Special Merit Award"],[1987,"","Enrico Caruso","Recording Academy Special Merit Award"],[1987,"","Ray Charles","Recording Academy Special Merit Award"],[1987,"","Fats Domino","Recording Academy Special Merit Award"],[1987,"","Woody Herman","Recording Academy Special Merit Award"],[1987,"","Billie Holiday","Recording Academy Special Merit Award"],[1987,"","B.B. King","Recording Academy Special Merit Award"],[1987,"","Isaac Stern","Recording Academy Special Merit Award"],[1987,"","Igor Stravinsky","Recording Academy Special Merit Award"],[1987,"","Arturo Toscanini","Recording Academy Special Merit Award"],[1987,"","Hank Williams","Recording Academy Special Merit Award"],[1989,"","Fred Astaire","Recording Academy Special Merit Award"],[1989,"","Pablo Casals","Recording Academy Special Merit Award"],[1989,"","Dizzy Gillespie","Recording Academy Special Merit Award"],[1989,"","Jascha Heifetz","Recording Academy Special Merit Award"],[1989,"","Lena Horne","Recording Academy Special Merit Award"],[1989,"","Leontyne Price","Recording Academy Special Merit Award"],[1989,"","Bessie Smith","Recording Academy Special Merit Award"],[1989,"","Art Tatum","Recording Academy Special Merit Award"],[1989,"","Sarah Vaughan","Recording Academy Special Merit Award"],[1990,"","Nat King Cole","Recording Academy Special Merit Award"],[1990,"","Miles Davis","Recording Academy Special Merit Award"],[1990,"","Vladimir Horowitz","Recording Academy Special Merit Award"],[1990,"","Paul McCartney","Recording Academy Special Merit Award"],[1991,"","Marian Anderson","Recording Academy Special Merit Award"],[1991,"","Bob Dylan","Recording Academy Special Merit Award"],[1991,"","John Lennon","Recording Academy Special Merit Award"],[1991,"","Kitty Wells","Recording Academy Special Merit Award"],[1992,"","James Brown","Recording Academy Special Merit Award"],[1992,"","John Coltrane","Recording Academy Special Merit Award"],[1992,"","Jimi Hendrix","Recording Academy Special Merit Award"],[1992,"","Muddy Waters","Recording Academy Special Merit Award"],[1993,"","Chet Atkins","Recording Academy Special Merit Award"],[1993,"","Little Richard","Recording Academy Special Merit Award"],[1993,"","Thelonious Monk","Recording Academy Special Merit Award"],[1993,"","Bill Monroe","Recording Academy Special Merit Award"],[1993,"","Pete Seeger","Recording Academy Special Merit Award"],[1993,"","Fats Waller","Recording Academy Special Merit Award"],[1994,"","Bill Evans","Recording Academy Special Merit Award"],[1994,"","Aretha Franklin","Recording Academy Special Merit Award"],[1994,"","Artur Rubinstein","Recording Academy Special Merit Award"],[1995,"","Patsy Cline","Recording Academy Special Merit Award"],[1995,"","Peggy Lee","Recording Academy Special Merit Award"],[1995,"","Henry Mancini","Recording Academy Special Merit Award"],[1995,"","Curtis Mayfield","Recording Academy Special Merit Award"],[1995,"","Barbra Streisand","Recording Academy Special Merit Award"],[1996,"","Dave Brubeck","Recording Academy Special Merit Award"],[1996,"","Marvin Gaye","Recording Academy Special Merit Award"],[1996,"","Georg Solti","Recording Academy Special Merit Award"],[1996,"","Stevie Wonder","Recording Academy Special Merit Award"],[1997,"","Bobby \"Blue\" Bland","Recording Academy Special Merit Award"],[1997,"","Everly Brothers","Recording Academy Special Merit Award"],[1997,"","Judy Garland","Recording Academy Special Merit Award"],[1997,"","Stéphane Grappelli","Recording Academy Special Merit Award"],[1997,"","Buddy Holly","Recording Academy Special Merit Award"],[1997,"","Charles Mingus","Recording Academy Special Merit Award"],[1997,"","Oscar Peterson","Recording Academy Special Merit Award"],[1997,"","Frank Zappa","Recording Academy Special Merit Award"],[1998,"","Bo Diddley","Recording Academy Special Merit Award"],[1998,"","Mills Brothers","Recording Academy Special Merit Award"],[1998,"","Roy Orbison","Recording Academy Special Merit Award"],[1998,"","Paul Robeson","Recording Academy Special Merit Award"],[1999,"","Johnny Cash","Recording Academy Special Merit Award"],[1999,"","Sam Cooke","Recording Academy Special Merit Award"],[1999,"","Mel Tormé","Recording Academy Special Merit Award"],[1999,"","Otis Redding","Recording Academy Special Merit Award"],[1999,"","Smokey Robinson","Recording Academy Special Merit Award"],[2000,"","Harry Belafonte","Recording Academy Special Merit Award"],[2000,"","Woody Guthrie","Recording Academy Special Merit Award"],[2000,"","John Lee Hooker","Recording Academy Special Merit Award"],[2000,"","Mitch Miller","Recording Academy Special Merit Award"],[2000,"","Willie Nelson","Recording Academy Special Merit Award"],[2001,"","The Beach Boys","Recording Academy Special Merit Award"],[2001,"","Tony Bennett","Recording Academy Special Merit Award"],[2001,"","Sammy Davis Jr.","Recording Academy Special Merit Award"],[2001,"","Bob Marley","Recording Academy Special Merit Award"],[2001,"","The Who","Recording Academy Special Merit Award"],[2002,"","Count Basie","Recording Academy Special Merit Award"],[2002,"","Rosemary Clooney","Recording Academy Special Merit Award"],[2002,"","Perry Como","Recording Academy Special Merit Award"],[2002,"","Al Green","Recording Academy Special Merit Award"],[2002,"","Joni Mitchell","Recording Academy Special Merit Award"],[2003,"","Etta James","Recording Academy Special Merit Award"],[2003,"","Glenn Miller","Recording Academy Special Merit Award"],[2003,"","Johnny Mathis","Recording Academy Special Merit Award"],[2003,"","Simon and Garfunkel","Recording Academy Special Merit Award"],[2003,"","Tito Puente","Recording Academy Special Merit Award"],[2004,"","Van Cliburn","Recording Academy Special Merit Award"],[2004,"","The Funk Brothers","Recording Academy Special Merit Award"],[2004,"","Ella Jenkins","Recording Academy Special Merit Award"],[2004,"","Sonny Rollins","Recording Academy Special Merit Award"],[2004,"","Artie Shaw","Recording Academy Special Merit Award"],[2004,"","Doc Watson","Recording Academy Special Merit Award"],[2005,"","Eddy Arnold","Recording Academy Special Merit Award"],[2005,"","Art Blakey","Recording Academy Special Merit Award"],[2005,"","The Carter Family","Recording Academy Special Merit Award"],[2005,"","Jelly Roll Morton","Recording Academy Special Merit Award"],[2005,"","Morton Gould","Recording Academy Special Merit Award"],[2005,"","Janis Joplin","Recording Academy Special Merit Award"],[2005,"","Led Zeppelin","Recording Academy Special Merit Award"],[2005,"","Jerry Lee Lewis","Recording Academy Special Merit Award"],[2005,"","Pinetop Perkins","Recording Academy Special Merit Award"],[2005,"","The Staple Singers","Recording Academy Special Merit Award"],[2006,"","David Bowie","Recording Academy Special Merit Award"],[2006,"","Cream","Recording Academy Special Merit Award"],[2006,"","Merle Haggard","Recording Academy Special Merit Award"],[2006,"","Robert Johnson","Recording Academy Special Merit Award"],[2006,"","Jessye Norman","Recording Academy Special Merit Award"],[2006,"","Richard Pryor","Recording Academy Special Merit Award"],[2006,"","The Weavers","Recording Academy Special Merit Award"],[2007,"","Joan Baez","Recording Academy Special Merit Award"],[2007,"","Booker T. & the M.G.'s","Recording Academy Special Merit Award"],[2007,"","Maria Callas","Recording Academy Special Merit Award"],[2007,"","Ornette Coleman","Recording Academy Special Merit Award"],[2007,"","Grateful Dead","Recording Academy Special Merit Award"],[2007,"","The Doors","Recording Academy Special Merit Award"],[2007,"","Bob Wills","Recording Academy Special Merit Award"],[2008,"","Burt Bacharach","Recording Academy Special Merit Award"],[2008,"","The Band","Recording Academy Special Merit Award"],[2008,"","Cab Calloway","Recording Academy Special Merit Award"],[2008,"","Doris Day","Recording Academy Special Merit Award"],[2008,"","Max Roach","Recording Academy Special Merit Award"],[2008,"","Earl Scruggs","Recording Academy Special Merit Award"],[2009,"","Gene Autry","Recording Academy Special Merit Award"],[2009,"","The Blind Boys of Alabama","Recording Academy Special Merit Award"],[2009,"","Four Tops","Recording Academy Special Merit Award"],[2009,"","Hank Jones","Recording Academy Special Merit Award"],[2009,"","Dean Martin","Recording Academy Special Merit Award"],[2009,"","Brenda Lee","Recording Academy Special Merit Award"],[2009,"","Tom Paxton","Recording Academy Special Merit Award"],[2010,"","Leonard Cohen","Recording Academy Special Merit Award"],[2010,"","Bobby Darin","Recording Academy Special Merit Award"],[2010,"","David Honeyboy Edwards","Recording Academy Special Merit Award"],[2010,"","Michael Jackson","Recording Academy Special Merit Award"],[2010,"","Loretta Lynn","Recording Academy Special Merit Award"],[2010,"","André Previn","Recording Academy Special Merit Award"],[2010,"","Clark Terry","Recording Academy Special Merit Award"],[2011,"","Julie Andrews","Recording Academy Special Merit Award"],[2011,"","Roy Haynes","Recording Academy Special Merit Award"],[2011,"","Juilliard String Quartet","Recording Academy Special Merit Award"],[2011,"","The Kingston Trio","Recording Academy Special Merit Award"],[2011,"","Dolly Parton","Recording Academy Special Merit Award"],[2011,"","The Ramones","Recording Academy Special Merit Award"],[2011,"","George Beverly Shea","Recording Academy Special Merit Award"],[2012,"","The Allman Brothers Band","Recording Academy Special Merit Award"],[2012,"","Glen Campbell","Recording Academy Special Merit Award"],[2012,"","Antonio Carlos Jobim","Recording Academy Special Merit Award"],[2012,"","George Jones","Recording Academy Special Merit Award"],[2012,"","The Memphis Horns","Recording Academy Special Merit Award"],[2012,"","Diana Ross","Recording Academy Special Merit Award"],[2012,"","Gil Scott-Heron","Recording Academy Special Merit Award"],[2013,"","Carole King","Recording Academy Special Merit Award"],[2013,"","Glenn Gould","Recording Academy Special Merit Award"],[2013,"","Charlie Haden","Recording Academy Special Merit Award"],[2013,"","Lightnin' Hopkins","Recording Academy Special Merit Award"],[2013,"","Patti Page","Recording Academy Special Merit Award"],[2013,"","Ravi Shankar","Recording Academy Special Merit Award"],[2013,"","The Temptations","Recording Academy Special Merit Award"],[2014,"","The Beatles","Recording Academy Special Merit Award"],[2014,"","Clifton Chenier","Recording Academy Special Merit Award"],[2014,"","The Isley Brothers","Recording Academy Special Merit Award"],[2014,"","Kraftwerk","Recording Academy Special Merit Award"],[2014,"","Kris Kristofferson","Recording Academy Special Merit Award"],[2014,"","Armando Manzanero","Recording Academy Special Merit Award"],[2014,"","Maud Powell","Recording Academy Special Merit Award"],[2015,"","Bee Gees","Recording Academy Special Merit Award"],[2015,"","Pierre Boulez","Recording Academy Special Merit Award"],[2015,"","Buddy Guy","Recording Academy Special Merit Award"],[2015,"","George Harrison","Recording Academy Special Merit Award"],[2015,"","Flaco Jiménez","Recording Academy Special Merit Award"],[2015,"","The Louvin Brothers","Recording Academy Special Merit Award"],[2015,"","Wayne Shorter","Recording Academy Special Merit Award"],[2016,"","Ruth Brown","Recording Academy Special Merit Award"],[2016,"","Celia Cruz","Recording Academy Special Merit Award"],[2016,"","Earth, Wind & Fire","Recording Academy Special Merit Award"],[2016,"","Herbie Hancock","Recording Academy Special Merit Award"],[2016,"","Jefferson Airplane","Recording Academy Special Merit Award"],[2016,"","Linda Ronstadt","Recording Academy Special Merit Award"],[2016,"","Run-DMC","Recording Academy Special Merit Award"],[2017,"","Shirley Caesar","Recording Academy Special Merit Award"],[2017,"","Ahmad Jamal","Recording Academy Special Merit Award"],[2017,"","Charley Pride","Recording Academy Special Merit Award"],[2017,"","Nina Simone","Recording Academy Special Merit Award"],[2017,"","Sly Stone","Recording Academy Special Merit Award"],[2017,"","Jimmie Rodgers","Recording Academy Special Merit Award"],[2017,"","The Velvet Underground","Recording Academy Special Merit Award"],[2018,"","Hal Blaine","Recording Academy Special Merit Award"],[2018,"","Neil Diamond","Recording Academy Special Merit Award"],[2018,"","Emmylou Harris","Recording Academy Special Merit Award"],[2018,"","Louis Jordan","Recording Academy Special Merit Award"],[2018,"","The Meters","Recording Academy Special Merit Award"],[2018,"","Queen","Recording Academy Special Merit Award"],[2018,"","Tina Turner","Recording Academy Special Merit Award"],[2019,"","Black Sabbath","Recording Academy Special Merit Award"],[2019,"","Billy Eckstine","Recording Academy Special Merit Award"],[2019,"","George Clinton & Parliament-Funkadelic","Recording Academy Special Merit Award"],[2019,"","Donny Hathaway","Recording Academy Special Merit Award"],[2019,"","Julio Iglesias","Recording Academy Special Merit Award"],[2019,"","Sam & Dave","Recording Academy Special Merit Award"],[2019,"","Dionne Warwick","Recording Academy Special Merit Award"],[2020,"","Chicago","Recording Academy Special Merit Award"],[2020,"","Roberta Flack","Recording Academy Special Merit Award"],[2020,"","Isaac Hayes","Recording Academy Special Merit Award"],[2020,"","Iggy Pop","Recording Academy Special Merit Award"],[2020,"","John Prine","Recording Academy Special Merit Award"],[2020,"","Public Enemy","Recording Academy Special Merit Award"],[2020,"","Sister Rosetta Tharpe","Recording Academy Special Merit Award"],[2021,"","Grandmaster Flash & the Furious Five","Recording Academy Special Merit Award"],[2021,"","Lionel Hampton","Recording Academy Special Merit Award"],[2021,"","Marilyn Horne","Recording Academy Special Merit Award"],[2021,"","Bonnie Raitt","Recording Academy Special Merit Award"],[2021,"","Salt-N-Pepa","Recording Academy Special Merit Award"],[2021,"","Selena","Recording Academy Special Merit Award"],[2021,"","Talking Heads","Recording Academy Special Merit Award"]],"g-trustees-special-merit":[[1967,"","Georg Solti & John Culshaw","Recording Academy Special Merit Award"],[1968,"","Duke Ellington & Billy Strayhorn","Recording Academy Special Merit Award"],[1968,"","Krzysztof Penderecki","Recording Academy Special Merit Award"],[1971,"","Chris Albertson","Recording Academy Special Merit Award"],[1971,"","John Hammond","Recording Academy Special Merit Award"],[1971,"","Larry Hiller","Recording Academy Special Merit Award"],[1971,"","Paul Weston","Recording Academy Special Merit Award"],[1972,"","The Beatles","Recording Academy Special Merit Award"],[1977,"","Thomas A. Edison","Recording Academy Special Merit Award"],[1977,"","Leopold Stokowski","Recording Academy Special Merit Award"],[1979,"","Goddard Lieberson","Recording Academy Special Merit Award"],[1979,"","Frank Sinatra","Recording Academy Special Merit Award"],[1981,"","Count Basie","Recording Academy Special Merit Award"],[1981,"","Aaron Copland","Recording Academy Special Merit Award"],[1983,"","Les Paul","Recording Academy Special Merit Award"],[1984,"","Béla Bartók","Recording Academy Special Merit Award"],[1985,"","Eldridge R. Johnson","Recording Academy Special Merit Award"],[1986,"","George & Ira Gershwin","Recording Academy Special Merit Award"],[1987,"","Harold Arlen","Recording Academy Special Merit Award"],[1987,"","Emile Berliner","Recording Academy Special Merit Award"],[1987,"","Jerome Kern","Recording Academy Special Merit Award"],[1987,"","Johnny Mercer","Recording Academy Special Merit Award"],[1989,"","Walt Disney","Recording Academy Special Merit Award"],[1989,"","Quincy Jones","Recording Academy Special Merit Award"],[1989,"","Cole Porter","Recording Academy Special Merit Award"],[1989,"","Richard Rodgers","Recording Academy Special Merit Award"],[1990,"","Dick Clark","Recording Academy Special Merit Award"],[1991,"","Milt Gabler","Recording Academy Special Merit Award"],[1991,"","Berry Gordy","Recording Academy Special Merit Award"],[1991,"","Sam Phillips","Recording Academy Special Merit Award"],[1992,"","Thomas A. Dorsey","Recording Academy Special Merit Award"],[1992,"","Christine M. Farnon","Recording Academy Special Merit Award"],[1992,"","Oscar Hammerstein II","Recording Academy Special Merit Award"],[1992,"","Lorenz Hart","Recording Academy Special Merit Award"],[1993,"","Ahmet Ertegun","Recording Academy Special Merit Award"],[1993,"","W. C. Handy","Recording Academy Special Merit Award"],[1993,"","George T. Simon","Recording Academy Special Merit Award"],[1994,"","Norman Granz","Recording Academy Special Merit Award"],[1995,"","Pierre Cossette","Recording Academy Special Merit Award"],[1995,"","Nesuhi Ertegun","Recording Academy Special Merit Award"],[1996,"","George Martin","Recording Academy Special Merit Award"],[1996,"","Jerry Wexler","Recording Academy Special Merit Award"],[1997,"","Herb Alpert & Jerry Moss","Recording Academy Special Merit Award"],[1997,"","Burt Bacharach & Hal David","Recording Academy Special Merit Award"],[1998,"","Holland/Dozier/Holland","Recording Academy Special Merit Award"],[1998,"","Frances Preston","Recording Academy Special Merit Award"],[1999,"","Kenneth Gamble & Leon Huff","Recording Academy Special Merit Award"],[1999,"","Alan Jay Lerner & Frederick Loewe","Recording Academy Special Merit Award"],[1999,"","Jerry Leiber & Mike Stoller","Recording Academy Special Merit Award"],[2000,"","Clive Davis","Recording Academy Special Merit Award"],[2000,"","Phil Spector","Recording Academy Special Merit Award"],[2001,"","Arif Mardin","Recording Academy Special Merit Award"],[2001,"","Phil Ramone","Recording Academy Special Merit Award"],[2002,"","Tom Dowd","Recording Academy Special Merit Award"],[2002,"","Alan Freed","Recording Academy Special Merit Award"],[2003,"","Alan Lomax","Recording Academy Special Merit Award"],[2003,"","New York Philharmonic","Recording Academy Special Merit Award"],[2004,"","Gerry Goffin & Carole King","Recording Academy Special Merit Award"],[2004,"","Orrin Keepnews","Recording Academy Special Merit Award"],[2004,"","Marian McPartland","Recording Academy Special Merit Award"],[2005,"","Hoagy Carmichael","Recording Academy Special Merit Award"],[2005,"","Don Cornelius","Recording Academy Special Merit Award"],[2005,"","Alfred Lion","Recording Academy Special Merit Award"],[2005,"","Dr. Billy Taylor","Recording Academy Special Merit Award"],[2006,"","Chris Blackwell","Recording Academy Special Merit Award"],[2006,"","Owen Bradley","Recording Academy Special Merit Award"],[2006,"","Al Schmitt","Recording Academy Special Merit Award"],[2007,"","Estelle Axton","Recording Academy Special Merit Award"],[2007,"","Cosimo Matassa","Recording Academy Special Merit Award"],[2007,"","Stephen Sondheim","Recording Academy Special Merit Award"],[2008,"","Clarence Avant","Recording Academy Special Merit Award"],[2008,"","Jac Holzman","Recording Academy Special Merit Award"],[2008,"","Willie Mitchell","Recording Academy Special Merit Award"],[2009,"","George Avakian","Recording Academy Special Merit Award"],[2009,"","Elliott Carter","Recording Academy Special Merit Award"],[2009,"","Allen Toussaint","Recording Academy Special Merit Award"],[2010,"","Harold Bradley","Recording Academy Special Merit Award"],[2010,"","Florence Greenberg","Recording Academy Special Merit Award"],[2010,"","Walter C. Miller","Recording Academy Special Merit Award"],[2011,"","Al Bell","Recording Academy Special Merit Award"],[2011,"","Wilma Cozart Fine","Recording Academy Special Merit Award"],[2011,"","Bruce Lundvall","Recording Academy Special Merit Award"],[2012,"","Dave Bartholomew","Recording Academy Special Merit Award"],[2012,"","Steve Jobs","Recording Academy Special Merit Award"],[2012,"","Rudy Van Gelder","Recording Academy Special Merit Award"],[2013,"","Marilyn & Alan Bergman","Recording Academy Special Merit Award"],[2013,"","Leonard & Phil Chess","Recording Academy Special Merit Award"],[2013,"","Alan Livingston","Recording Academy Special Merit Award"],[2014,"","Rick Hall","Recording Academy Special Merit Award"],[2014,"","Jim Marshall","Recording Academy Special Merit Award"],[2014,"","Ennio Morricone","Recording Academy Special Merit Award"],[2015,"","Barry Mann & Cynthia Weil","Recording Academy Special Merit Award"],[2015,"","George Wein","Recording Academy Special Merit Award"],[2015,"","Richard Perry","Recording Academy Special Merit Award"],[2016,"","John Cage","Recording Academy Special Merit Award"],[2016,"","Fred Foster","Recording Academy Special Merit Award"],[2016,"","Chris Strachwitz","Recording Academy Special Merit Award"],[2017,"","Thom Bell","Recording Academy Special Merit Award"],[2017,"","Mo Ostin","Recording Academy Special Merit Award"],[2017,"","Ralph S. Peer","Recording Academy Special Merit Award"],[2018,"","Bill Graham","Recording Academy Special Merit Award"],[2018,"","Seymour Stein","Recording Academy Special Merit Award"],[2018,"","John Williams","Recording Academy Special Merit Award"],[2019,"","Lou Adler","Recording Academy Special Merit Award"],[2019,"","Ashford & Simpson","Recording Academy Special Merit Award"],[2019,"","Johnny Mandel","Recording Academy Special Merit Award"],[2020,"","Ken Ehrlich","Recording Academy Special Merit Award"],[2020,"","Philip Glass","Recording Academy Special Merit Award"],[2020,"","Frank Walker","Recording Academy Special Merit Award"],[2021,"","Ed Cherney","Recording Academy Special Merit Award"],[2021,"","Kenneth Babyface Edmonds","Recording Academy Special Merit Award"],[2021,"","Benny Golson","Recording Academy Special Merit Award"]]};
for (const category of LLL_GRAMMY_SPECIAL_MERIT_ADDITIONS) {
  const candidates=LLL_GRAMMY_ORIGINAL_SPECIAL_MERIT_BACKFILL[category.id]||[];
  const seen=new Set(category.rows.map(r=>String(r[0])+'|'+String(r[2]).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'')));
  for (const r of candidates){const k=String(r[0])+'|'+String(r[2]).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');if(!seen.has(k)){category.rows.push(r);seen.add(k)}}
  if (category.id==='g-lifetime-special-merit')category.label='Recording Academy Lifetime Achievement Award (1963–2026; provisional historical roster)';
  if (category.id==='g-trustees-special-merit')category.label='Recording Academy Trustees Award (1967–2026; provisional historical roster)';
}
// AUTO-GENERATED GRAMMY ORIGINAL SPECIAL MERIT BACKFILL END
// Recording Academy + GRAMMY Museum annual Music Educator Award, recorded separately from competitive GRAMMY categories.
LLL_GRAMMY_SPECIAL_MERIT_ADDITIONS.push({"id":"g-music-educator-special-merit","label":"Music Educator Award (Recording Academy & GRAMMY Museum; 2014–2026)","group":"Recording Academy & GRAMMY Museum honours","officialArchive":"https://www.grammy.com/awards/music-educator-award/","rows":[[2014,"","Kent Knappenberger","Music education · Recording Academy & GRAMMY Museum"],[2015,"","Jared Cassedy","Music education · Recording Academy & GRAMMY Museum"],[2016,"","Phillip Riggs","Music education · Recording Academy & GRAMMY Museum"],[2017,"","Keith Hancock","Music education · Recording Academy & GRAMMY Museum"],[2018,"","Melissa Salguero","Music education · Recording Academy & GRAMMY Museum"],[2019,"","Dr. Jeffery Redding","Music education · Recording Academy & GRAMMY Museum"],[2020,"","Mickey Smith Jr.","Music education · Recording Academy & GRAMMY Museum"],[2021,"","Jeffrey Murdock","Music education · Recording Academy & GRAMMY Museum"],[2022,"","Stephen Cox","Music education · Recording Academy & GRAMMY Museum"],[2023,"","Pamela Dawson","Music education · Recording Academy & GRAMMY Museum"],[2024,"","Annie Ray","Music education · Recording Academy & GRAMMY Museum"],[2025,"","Adrian L. Maclin","Music education · Recording Academy & GRAMMY Museum"],[2026,"","Jennifer Jimenez","Music education · Recording Academy & GRAMMY Museum"]]});
// Idempotent merge: Session 3 already wrote five special-honour categories into
// winners-grammys.js. Loading that file must not add them a second time.
function appendGrammySpecialMerit(cats) {
  for (const category of LLL_GRAMMY_SPECIAL_MERIT_ADDITIONS) {
    const existing = cats.find(c => c.id === category.id);
    if (!existing) { cats.push({ ...category, rows: category.rows.map(r => [...r]) }); continue; }
    const fingerprint = row => String(row[0])+'|'+String(row[2]).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
    const known = new Set(existing.rows.map(fingerprint));
    for (const row of category.rows) {
      const k=fingerprint(row);
      if (!known.has(k)) {existing.rows.push([...row]); known.add(k);}
    }
    if (!existing.officialArchive && category.officialArchive) existing.officialArchive=category.officialArchive;
  }
  AWARD_WINNERS_INDEX.grammys.cats=cats.length;
  AWARD_WINNERS_INDEX.grammys.rows=cats.reduce((n,c)=>n+c.rows.length,0);
  return cats;
}
// The eager archive already contains these 445 entries. Do not inflate its index.
AWARD_WINNERS_INDEX.grammys.cats = 193;
AWARD_WINNERS_INDEX.grammys.rows = 5452;
// The Critics Choice 2026 original complete winners list uses Best Casting/Ensemble,
// naming casting director Francine Maisler for Sinners. It does not award a
// separate Best Acting Ensemble category at that ceremony.
function correctCriticsChoice2026Casting(cats){
  // Idempotent reconciliation. Some distributions already contain the fixed
  // source row in winners-critics-choice.js; older copies still carry the
  // 2026 Sinners record in Best Acting Ensemble. Never append twice or fail
  // to load a correctly revised catalogue.
  const acting=cats.find(c=>c.id==='ensemble');
  if (acting) acting.rows=acting.rows.filter(r=>!(Number(r[0])===2026 && String(r[3]||r[2]).trim()==='Sinners'));
  const existing=cats.find(c=>c.id==='casting-ensemble'||c.id==='casting-ensemble-2026');
  if (!existing) cats.push({id:'casting-ensemble',label:'Best Casting/Ensemble',group:'Motion picture',
    officialArchive:'https://www.criticschoice.com/2026-cca-winners/',
    rows:[[2026,'','Francine Maisler','Sinners']]});
  return cats;
}
function AWARD_WINNERS_ADD(id, cats) {
  AWARD_WINNERS[id] = id === 'tonys' ? normalizeTonyDesign(cats) : id === 'oscars' ? normalizeOscarJuvenileHonours(normalizeOscarHistoricalSplits(normalizeOscarArchiveSpelling(cats))) : id === 'actor-awards' ? appendActorGuildHonours(cats) : id === 'globes' ? normalizeGlobesHistoricalSplits(reconcileGoldenGlobesAnnualWinningCredits(appendOfficialGoldenGlobesRetiredHonours(cats))) : id === 'critics-choice' ? correctCriticsChoice2026Casting(normalizeCriticsChoiceScreenplayCategories(appendCriticsChoiceOfficialHistoricalDistinctions(cats))) : id === 'brits' ? appendBritsOfficialHistory(cats) : id === 'cesar' ? appendCesarRetiredAndStudentAwards(cats) : id === 'grammys' ? appendGrammySpecialMerit(cats) : cats;
}
