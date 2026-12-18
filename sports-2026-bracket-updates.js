/* Lazer Learning Lab — additional source-checked 2026 championship brackets.
 * Loaded AFTER the original brackets-data.js, BEFORE brackets.js.
 * Original historic results are left untouched. No live scores or guesses.
 */
(() => {
 'use strict';
 if (typeof BRACKETS === 'undefined' || typeof BRACKET_COMPS === 'undefined') return;
 const insert = (id, label, kind, editions) => {
   if (!BRACKET_COMPS.some(c => c.id === id)) BRACKET_COMPS.push({id, label, kind});
   BRACKETS[id] = editions;
 };
 insert('wbc', '⚾ World Baseball Classic', 'gridiron', [{
   year: 2026, host: 'Miami, United States',
   source: 'https://www.mlb.com/news/how-to-watch-the-2026-world-baseball-classic',
   note: 'Completed 17 March 2026. Knockout stage only: four quarter-finals, two semi-finals and the final. Earlier pool games are available through MLB. There was no third-place playoff.',
   rounds: [
     ['Quarter-finals', ['United States|Canada|5–3', 'Dominican Republic|South Korea|10–0', 'Venezuela|Japan|8–5', 'Italy|Puerto Rico|8–6']],
     ['Semi-finals', ['United States|Dominican Republic|2–1', 'Venezuela|Italy|4–2']],
     ['Final', ['Venezuela|United States|3–2']]
   ]
 }]);
 insert('ucl', '⚽ UEFA Champions League', 'football', [{
   year: 2026, host: 'Budapest, Hungary',
   source: 'https://www.uefa.com/uefachampionsleague/news/029c-1e9a2f63fe2d-ebf9ad643892-1000--champions-league-2025-26-all-the-results/',
   note: '2025/26 season, finished on 30 May 2026. The round of 16 to semi-finals show two-leg aggregate scores; the final is a single match. League-phase matches and the knockout play-off are not drawn here.',
   rounds: [
     ['Round of 16', [
       'Sporting CP|Bodø/Glimt|5–3|aggregate', 'Arsenal|Bayer Leverkusen|3–1|aggregate',
       'Paris Saint-Germain|Chelsea|8–2|aggregate', 'Real Madrid|Manchester City|5–1|aggregate',
       'Barcelona|Newcastle United|8–3|aggregate', 'Bayern München|Atalanta|10–2|aggregate',
       'Liverpool|Galatasaray|4–1|aggregate', 'Atlético de Madrid|Tottenham Hotspur|7–5|aggregate'
     ]],
     ['Quarter-finals', [
       'Arsenal|Sporting CP|1–0|aggregate', 'Bayern München|Real Madrid|6–4|aggregate',
       'Atlético de Madrid|Barcelona|3–2|aggregate', 'Paris Saint-Germain|Liverpool|4–0|aggregate'
     ]],
     ['Semi-finals', ['Paris Saint-Germain|Bayern München|6–5|aggregate','Arsenal|Atlético de Madrid|2–1|aggregate']],
     ['Final', ['Paris Saint-Germain|Arsenal|1–1|p 4–3']]
   ]
 }]);
 // Update only the previously uncompleted 2026 MLB postseason. Earlier editions are unchanged.
 const currentMLB = Array.isArray(BRACKETS.mlb) && BRACKETS.mlb.find(e => e.year === 2026);
 if (currentMLB) {
   delete currentMLB.live;
   currentMLB.source='https://www.mlb.com/news/2026-mlb-playoff-and-world-series-schedule';
   currentMLB.note='Completed 28 October 2026. Milwaukee Brewers won their first World Series, 4–1 over Tampa Bay Rays. Official MLB game and series results; no unplayed games remain.';
   currentMLB.rounds=[
     ['Wild card series', ['CWS|HOU|2–0','NYY|BOS|2–0','ATL|PHI|2–1','SD|CHC|2–0']],
     ['Division Series', ['TB|NYY|3–0','CLE|CWS|3–2','MIL|SD|3–1','LAD|ATL|3–1']],
     ['League Championship Series', ['TB|CLE|4–2','MIL|LAD|4–0']],
     ['World Series', ['MIL|TB|4–1']]
   ];
   currentMLB.ws=['MIL 3–2','MIL 5–4','MIL 10–1','TB 4–3','MIL 4–1'];
 }
 if (typeof BRACKET_AWARDS !== 'undefined' && BRACKET_AWARDS.mlb?.years) {
   BRACKET_AWARDS.mlb.years[2026]={...BRACKET_AWARDS.mlb.years[2026],wsmvp:['William Contreras','MIL','2026 World Series MVP · catcher']};
 }
 if (typeof BRACKET_AWARDS !== 'undefined') {
   BRACKET_AWARDS.wbc={list:[{id:'mvp',label:'Tournament MVP',icon:'⚾',what:'2026 World Baseball Classic Most Valuable Player',since:2006}],years:{2026:{mvp:['Maikel García','Venezuela','10 hits and 7 RBI at the 2026 tournament']}}};
   BRACKET_AWARDS.ucl={list:[],years:{}}; // UEFA individual honours are not inferred from the final score.
 }
 // Deep links, e.g. boxing-championship.html?comp=wbc&year=2026
 window.LLL_BRACKET_ADDITIONS={
   competitions:['wbc','ucl'],
   updated:['mlb:2026'],
   sources:{wbc:BRACKETS.wbc[0].source,ucl:BRACKETS.ucl[0].source,mlb:currentMLB?.source}
 };
})();
