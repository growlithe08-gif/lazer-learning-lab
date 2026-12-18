# Progress 84 — Research and provenance

## Formula 1: team and driver event breakdowns
- F1DB 2026.17.0 (CC BY 4.0): driver podium event rows in `f1-drivers.js`, through round 17 of the 2026 championship, Singapore GP (11 October 2026). The results system uses `[year, Grand Prix, position, constructor]` for each podium row. F1DB licence: https://github.com/f1db/f1db
- Site circuit archive (`sports-data.js`): 78 historical and current circuits. `f1-history-links.js` matches a Grand Prix **year and exact race name** to the correct circuit. It does not guess when ambiguous; regression shows all 3,519 supplied podium event rows map uniquely in this snapshot.
- Formula1.com official F1 team summaries: the 2026 team-card wins and podiums from `f1-teams.js`; existing figures dated after the Singapore GP: https://www.formula1.com/en/teams . **These are not the same measurement as driver podium finishing positions** and may use constructor lineages that do not exactly match current team identities. No new official team numbers are invented.
- Formula1.com 2026 results: https://www.formula1.com/en/results/2026/races and 2026 teams: https://www.formula1.com/en/results/2026/team .
- Predecessor names are shown in separate groups, not counted as the current constructor name.

## Country dossiers
- Slovakia: official Slovak tourism destinations https://slovakia.travel/en/places-to-go/the-best-of-slovakia ; UNESCO https://whc.unesco.org/en/statesparties/sk .
- Iraq: UNESCO world heritage sites https://whc.unesco.org/en/statesparties/iq ; main historic chronology assembled from broad scholarly reference knowledge, requiring further line-by-line editorial checking.
- Tunisia: UNESCO heritage sites https://whc.unesco.org/en/statesparties/tn ; history, cuisine and destinations assembled as a research draft, not certified.
- Currency, passport, contemporary political and cultural details remain editorially unverified; no live passport strength or current political status ranking is claimed.

## Scope caveats
These three new country dossiers meet the site's structural template but are drafts, not published official country profiles. Existing imported files were not modified. Sports player rosters, team partners and coaching information outside the existing snapshot require further independent verification. Browser interaction test blocked by the local execution environment; structural regression and syntax tests pass.
