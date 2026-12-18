/* More championship brackets (20 Nov 2026). Loaded AFTER sports-2026-bracket-updates.js and BEFORE brackets.js.
 * Results read from published tournament pages on 20 Nov 2026; knockouts only, no group or league-phase matches. */
(() => {
 'use strict';
 if (typeof BRACKETS === 'undefined' || typeof BRACKET_COMPS === 'undefined') return;
 const insert = (id, label, kind, editions) => {
   if (!BRACKET_COMPS.some(c => c.id === id)) BRACKET_COMPS.push({id, label, kind});
   BRACKETS[id] = editions;
 };
 insert('euro', '⚽ UEFA European Championship', 'football', [{
   year: 2024, host: 'Germany',
   source: 'https://en.wikipedia.org/wiki/UEFA_Euro_2024_knockout_stage',
   note: 'Spain won a record fourth European title and beat England 2–1 in the final in Berlin. Knockouts only. There was no third-place match.',
   rounds: [
     ['Round of 16', ['Switzerland|Italy|2–0','Germany|Denmark|2–0','England|Slovakia|2–1|aet','Spain|Georgia|4–1','France|Belgium|1–0','Portugal|Slovenia|0–0|p 3–0','Netherlands|Romania|3–0','Turkey|Austria|2–1']],
     ['Quarter-finals', ['Spain|Germany|2–1|aet','France|Portugal|0–0|p 5–3','England|Switzerland|1–1|p 5–3','Netherlands|Turkey|2–1']],
     ['Semi-finals', ['Spain|France|2–1','England|Netherlands|2–1']],
     ['Final', ['Spain|England|2–1']]
   ]
 }]);
 insert('copa', '⚽ Copa América', 'football', [{
   year: 2024, host: 'United States',
   source: 'https://en.wikipedia.org/wiki/2024_Copa_Am%C3%A9rica_knockout_stage',
   note: 'Argentina won a record 16th Copa América, beating Colombia 1–0 after extra time. Knockouts only.',
   rounds: [
     ['Quarter-finals', ['Argentina|Ecuador|1–1|p 4–2','Canada|Venezuela|1–1|p 4–3','Colombia|Panama|5–0','Uruguay|Brazil|0–0|p 4–2']],
     ['Semi-finals', ['Argentina|Canada|2–0','Colombia|Uruguay|1–0']],
     ['Final', ['Argentina|Colombia|1–0|aet']]
   ],
   third: 'Uruguay|Canada|2–2|p 4–3'
 }]);
 insert('club-wc', '⚽ FIFA Club World Cup', 'football', [{
   year: 2025, host: 'United States',
   source: 'https://www.101greatgoals.com/?p=113059',
   note: 'The first 32-team Club World Cup. Chelsea beat Paris Saint-Germain 3–0 in the final. Knockouts only; there was no third-place match.',
   rounds: [
     ['Round of 16', ['Palmeiras|Botafogo|1–0|aet','Chelsea|Benfica|4–1|aet','Paris Saint-Germain|Inter Miami|4–0','Bayern München|Flamengo|4–2','Fluminense|Inter Milan|2–0','Al Hilal|Manchester City|4–3|aet','Real Madrid|Juventus|1–0','Borussia Dortmund|Monterrey|2–1']],
     ['Quarter-finals', ['Fluminense|Al Hilal|2–1','Chelsea|Palmeiras|2–1','Paris Saint-Germain|Bayern München|2–0','Real Madrid|Borussia Dortmund|3–2']],
     ['Semi-finals', ['Chelsea|Fluminense|2–0','Paris Saint-Germain|Real Madrid|4–0']],
     ['Final', ['Chelsea|Paris Saint-Germain|3–0']]
   ]
 }]);
 insert('uel', '⚽ UEFA Europa League', 'football', [{
   year: 2026, host: 'Istanbul, Türkiye (final)',
   source: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_UEFA_Europa_League_knockout_phase',
   note: '2025/26 season, finished on 20 May 2026: Aston Villa beat SC Freiburg 3–0 in the final at the Beşiktaş Stadium. Rounds before the final show two-leg aggregate scores. League-phase matches and the knockout play-offs are not drawn here.',
   rounds: [
     ['Round of 16', ['Braga|Ferencváros|4–2|aggregate','Real Betis|Panathinaikos|4–1|aggregate','SC Freiburg|Genk|5–2|aggregate','Celta Vigo|Lyon|3–1|aggregate','Porto|VfB Stuttgart|4–1|aggregate','Nottingham Forest|Midtjylland|2–2|p 3–0','Bologna|Roma|5–4|aggregate','Aston Villa|Lille|3–0|aggregate']],
     ['Quarter-finals', ['Braga|Real Betis|5–3|aggregate','SC Freiburg|Celta Vigo|6–1|aggregate','Nottingham Forest|Porto|2–1|aggregate','Aston Villa|Bologna|7–1|aggregate']],
     ['Semi-finals', ['SC Freiburg|Braga|4–3|aggregate','Aston Villa|Nottingham Forest|4–1|aggregate']],
     ['Final', ['Aston Villa|SC Freiburg|3–0']]
   ]
 }]);
 insert('afcon', '⚽ Africa Cup of Nations', 'football', [{
   year: 2025, host: 'Morocco',
   source: 'https://en.wikipedia.org/wiki/2025_Africa_Cup_of_Nations_knockout_stage',
   note: 'DISPUTED FINAL: the match on the pitch ended Senegal 1–0 Morocco after extra time, and match reports name Senegal champions. The Wikipedia knockout page read on 20 Nov 2026 lists Morocco as the winner by a 3–0 award. Check CAF (cafonline.com) for the official ruling. In the third-place match Nigeria beat Egypt on penalties after 0–0. Knockouts only.',
   rounds: [
     ['Round of 16', ['Senegal|Sudan|3–1','Mali|Tunisia|1–1|p','Morocco|Tanzania|1–0','Cameroon|South Africa|2–1','Egypt|Benin|3–1','Nigeria|Mozambique|4–0','Algeria|DR Congo|1–0|aet','Ivory Coast|Burkina Faso|3–0']],
     ['Quarter-finals', ['Senegal|Mali|1–0','Morocco|Cameroon|2–0','Nigeria|Algeria|2–0','Egypt|Ivory Coast|3–2']],
     ['Semi-finals', ['Senegal|Egypt|1–0','Morocco|Nigeria|0–0|p']],
     ['Final', ['Senegal|Morocco|1–0|aet']]
   ]
 }]);
})();
