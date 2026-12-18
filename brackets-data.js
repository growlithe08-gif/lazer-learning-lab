// KNOCKOUT BRACKETS for the Sports page (wing-experiences.html?wing=6 → 🏆 Brackets tab). Drawn by brackets.js.
// Checked against published results in October 2026. 2026 results (World Cup, NBA, T20 World Cup, IPL, MLB) were checked
// against FIFA, Basketball-Reference, ESPN, CBS Sports, ESPNcricinfo, and team and league sites.
//
// HOW A MATCH IS WRITTEN — always WINNER FIRST, separated by |
//   Football:  'Winner|Loser|score|extra'          e.g. 'Argentina|France|3–3|p 4–2'
//              extra: aet (after extra time), p 4–2 (won on penalties), gg (golden goal), replay, wo (walkover)
//   Cricket:   'Winner|Loser|winner score|loser score|result|label'   e.g. 'India|Pakistan|157/5|152|won by 5 runs'
//   NBA / MLB: 'Winner|Loser|series|note'          e.g. 'CLE|GSW|4–3'   (one-game wild cards: 'SF|NYM|1–0|3–0')
//   Unfinished: put 'live' as the note and the LEADER first ('CWS|CLE|2–1|live'), or leave the series empty with
//   'upcoming'. A team still to be decided is written as the teams it could be: 'CWS/CLE'.
// You never have to put matches in bracket order: brackets.js works out who fed into which match from the winners.
// To add a season, copy the newest block in that list and edit it.

const BRACKET_COMPS = [
  { id: 'wc-men', label: "⚽ Men's World Cup", kind: 'football' },
  { id: 'wc-women', label: "⚽ Women's World Cup", kind: 'football' },
  { id: 'nba', label: '🏀 NBA playoffs', kind: 'series' },
  { id: 'mlb', label: '⚾ MLB postseason', kind: 'series' },
  { id: 'nfl', label: '🏈 NFL playoffs', kind: 'gridiron' },
  { id: 'premier-league', label: '⚽ Premier League seasons', kind: 'league' },
  { id: 'nhl', label: '🏒 Stanley Cup playoffs', kind: 'series' },
  { id: 't20', label: "🏏 Men's T20 World Cup", kind: 'cricket' },
  { id: 'ipl', label: '🏏 IPL playoffs', kind: 'cricket' }
];

const BRACKETS = {
'wc-men': [
  { year: 1930, host: 'Uruguay', note: 'Only four teams reached the knockouts; there was no third-place match.', rounds: [
    ['Semi-finals', ['Argentina|United States|6–1', 'Uruguay|Yugoslavia|6–1']],
    ['Final', ['Uruguay|Argentina|4–2']]] },
  { year: 1934, host: 'Italy', note: 'The whole tournament was a knockout, so it starts at the round of 16. A drawn match was replayed the next day.', rounds: [
    ['Round of 16', ['Italy|United States|7–1', 'Czechoslovakia|Romania|2–1', 'Germany|Belgium|5–2', 'Austria|France|3–2|aet', 'Spain|Brazil|3–1', 'Switzerland|Netherlands|3–2', 'Sweden|Argentina|3–2', 'Hungary|Egypt|4–2']],
    ['Quarter-finals', ['Italy|Spain|1–1, 1–0|replay', 'Czechoslovakia|Switzerland|3–2', 'Germany|Sweden|2–1', 'Austria|Hungary|2–1']],
    ['Semi-finals', ['Italy|Austria|1–0', 'Czechoslovakia|Germany|3–1']],
    ['Final', ['Italy|Czechoslovakia|2–1|aet']]],
    third: 'Germany|Austria|3–2' },
  { year: 1938, host: 'France', note: 'Another all-knockout tournament. Austria had qualified, but it was annexed by Germany before the finals, so Sweden went through without playing.', rounds: [
    ['Round of 16', ['Switzerland|Germany|1–1, 4–2|replay', 'Cuba|Romania|3–3, 2–1|replay', 'Hungary|Dutch East Indies|6–0', 'France|Belgium|3–1', 'Czechoslovakia|Netherlands|3–0|aet', 'Brazil|Poland|6–5|aet', 'Italy|Norway|2–1|aet', 'Sweden|Austria|–|wo']],
    ['Quarter-finals', ['Sweden|Cuba|8–0', 'Hungary|Switzerland|2–0', 'Italy|France|3–1', 'Brazil|Czechoslovakia|1–1, 2–1|replay']],
    ['Semi-finals', ['Italy|Brazil|2–1', 'Hungary|Sweden|5–1']],
    ['Final', ['Italy|Hungary|4–2']]],
    third: 'Brazil|Sweden|4–2' },
  { year: 1950, host: 'Brazil', note: 'No knockout rounds at all: the title went to the top team in a four-team final group. Uruguay beat Brazil 2–1 in the deciding match in Rio, the famous Maracanazo.', rounds: [] },
  { year: 1954, host: 'Switzerland', rounds: [
    ['Quarter-finals', ['Austria|Switzerland|7–5', 'Uruguay|England|4–2', 'Hungary|Brazil|4–2', 'West Germany|Yugoslavia|2–0']],
    ['Semi-finals', ['West Germany|Austria|6–1', 'Hungary|Uruguay|4–2|aet']],
    ['Final', ['West Germany|Hungary|3–2']]],
    third: 'Austria|Uruguay|3–1' },
  { year: 1958, host: 'Sweden', rounds: [
    ['Quarter-finals', ['France|Northern Ireland|4–0', 'West Germany|Yugoslavia|1–0', 'Sweden|Soviet Union|2–0', 'Brazil|Wales|1–0']],
    ['Semi-finals', ['Brazil|France|5–2', 'Sweden|West Germany|3–1']],
    ['Final', ['Brazil|Sweden|5–2']]],
    third: 'France|West Germany|6–3' },
  { year: 1962, host: 'Chile', rounds: [
    ['Quarter-finals', ['Yugoslavia|West Germany|1–0', 'Brazil|England|3–1', 'Chile|Soviet Union|2–1', 'Czechoslovakia|Hungary|1–0']],
    ['Semi-finals', ['Brazil|Chile|4–2', 'Czechoslovakia|Yugoslavia|3–1']],
    ['Final', ['Brazil|Czechoslovakia|3–1']]],
    third: 'Chile|Yugoslavia|1–0' },
  { year: 1966, host: 'England', rounds: [
    ['Quarter-finals', ['England|Argentina|1–0', 'West Germany|Uruguay|4–0', 'Portugal|North Korea|5–3', 'Soviet Union|Hungary|2–1']],
    ['Semi-finals', ['West Germany|Soviet Union|2–1', 'England|Portugal|2–1']],
    ['Final', ['England|West Germany|4–2|aet']]],
    third: 'Portugal|Soviet Union|2–1' },
  { year: 1970, host: 'Mexico', rounds: [
    ['Quarter-finals', ['Uruguay|Soviet Union|1–0|aet', 'Italy|Mexico|4–1', 'Brazil|Peru|4–2', 'West Germany|England|3–2|aet']],
    ['Semi-finals', ['Italy|West Germany|4–3|aet', 'Brazil|Uruguay|3–1']],
    ['Final', ['Brazil|Italy|4–1']]],
    third: 'West Germany|Uruguay|1–0' },
  { year: 1974, host: 'West Germany', note: 'The quarter- and semi-finals were replaced by a second group stage. The two group winners met in the final.', rounds: [
    ['Final', ['West Germany|Netherlands|2–1']]], third: 'Poland|Brazil|1–0' },
  { year: 1978, host: 'Argentina', note: 'A second group stage again replaced the quarter- and semi-finals.', rounds: [
    ['Final', ['Argentina|Netherlands|3–1|aet']]], third: 'Brazil|Italy|2–1' },
  { year: 1982, host: 'Spain', note: 'A second group stage decided the four semi-finalists. West Germany v France was the first World Cup match settled by a penalty shootout.', rounds: [
    ['Semi-finals', ['Italy|Poland|2–0', 'West Germany|France|3–3|p 5–4']],
    ['Final', ['Italy|West Germany|3–1']]],
    third: 'Poland|France|3–2' },
  { year: 1986, host: 'Mexico', rounds: [
    ['Round of 16', ['Mexico|Bulgaria|2–0', 'Belgium|Soviet Union|4–3|aet', 'Brazil|Poland|4–0', 'Argentina|Uruguay|1–0', 'France|Italy|2–0', 'West Germany|Morocco|1–0', 'England|Paraguay|3–0', 'Spain|Denmark|5–1']],
    ['Quarter-finals', ['France|Brazil|1–1|p 4–3', 'West Germany|Mexico|0–0|p 4–1', 'Argentina|England|2–1', 'Belgium|Spain|1–1|p 5–4']],
    ['Semi-finals', ['West Germany|France|2–0', 'Argentina|Belgium|2–0']],
    ['Final', ['Argentina|West Germany|3–2']]],
    third: 'France|Belgium|4–2|aet' },
  { year: 1990, host: 'Italy', rounds: [
    ['Round of 16', ['Cameroon|Colombia|2–1|aet', 'Czechoslovakia|Costa Rica|4–1', 'Argentina|Brazil|1–0', 'West Germany|Netherlands|2–1', 'Ireland|Romania|0–0|p 5–4', 'Italy|Uruguay|2–0', 'Yugoslavia|Spain|2–1|aet', 'England|Belgium|1–0|aet']],
    ['Quarter-finals', ['Argentina|Yugoslavia|0–0|p 3–2', 'Italy|Ireland|1–0', 'West Germany|Czechoslovakia|1–0', 'England|Cameroon|3–2|aet']],
    ['Semi-finals', ['Argentina|Italy|1–1|p 4–3', 'West Germany|England|1–1|p 4–3']],
    ['Final', ['West Germany|Argentina|1–0']]],
    third: 'Italy|England|2–1' },
  { year: 1994, host: 'United States', rounds: [
    ['Round of 16', ['Germany|Belgium|3–2', 'Spain|Switzerland|3–0', 'Sweden|Saudi Arabia|3–1', 'Romania|Argentina|3–2', 'Netherlands|Ireland|2–0', 'Brazil|United States|1–0', 'Italy|Nigeria|2–1|aet', 'Bulgaria|Mexico|1–1|p 3–1']],
    ['Quarter-finals', ['Italy|Spain|2–1', 'Brazil|Netherlands|3–2', 'Bulgaria|Germany|2–1', 'Sweden|Romania|2–2|p 5–4']],
    ['Semi-finals', ['Italy|Bulgaria|2–1', 'Brazil|Sweden|1–0']],
    ['Final', ['Brazil|Italy|0–0|p 3–2']]],
    third: 'Sweden|Bulgaria|4–0' },
  { year: 1998, host: 'France', rounds: [
    ['Round of 16', ['Italy|Norway|1–0', 'Brazil|Chile|4–1', 'France|Paraguay|1–0|gg', 'Denmark|Nigeria|4–1', 'Germany|Mexico|2–1', 'Netherlands|Yugoslavia|2–1', 'Croatia|Romania|1–0', 'Argentina|England|2–2|p 4–3']],
    ['Quarter-finals', ['France|Italy|0–0|p 4–3', 'Brazil|Denmark|3–2', 'Netherlands|Argentina|2–1', 'Croatia|Germany|3–0']],
    ['Semi-finals', ['Brazil|Netherlands|1–1|p 4–2', 'France|Croatia|2–1']],
    ['Final', ['France|Brazil|3–0']]],
    third: 'Croatia|Netherlands|2–1' },
  { year: 2002, host: 'South Korea and Japan', rounds: [
    ['Round of 16', ['Germany|Paraguay|1–0', 'England|Denmark|3–0', 'Senegal|Sweden|2–1|gg', 'Spain|Ireland|1–1|p 3–2', 'United States|Mexico|2–0', 'Brazil|Belgium|2–0', 'Turkey|Japan|1–0', 'South Korea|Italy|2–1|gg']],
    ['Quarter-finals', ['Brazil|England|2–1', 'Germany|United States|1–0', 'South Korea|Spain|0–0|p 5–3', 'Turkey|Senegal|1–0|gg']],
    ['Semi-finals', ['Germany|South Korea|1–0', 'Brazil|Turkey|1–0']],
    ['Final', ['Brazil|Germany|2–0']]],
    third: 'Turkey|South Korea|3–2' },
  { year: 2006, host: 'Germany', rounds: [
    ['Round of 16', ['Germany|Sweden|2–0', 'Argentina|Mexico|2–1|aet', 'Italy|Australia|1–0', 'Ukraine|Switzerland|0–0|p 3–0', 'England|Ecuador|1–0', 'Portugal|Netherlands|1–0', 'Brazil|Ghana|3–0', 'France|Spain|3–1']],
    ['Quarter-finals', ['Germany|Argentina|1–1|p 4–2', 'Italy|Ukraine|3–0', 'Portugal|England|0–0|p 3–1', 'France|Brazil|1–0']],
    ['Semi-finals', ['Italy|Germany|2–0|aet', 'France|Portugal|1–0']],
    ['Final', ['Italy|France|1–1|p 5–3']]],
    third: 'Germany|Portugal|3–1' },
  { year: 2010, host: 'South Africa', rounds: [
    ['Round of 16', ['Uruguay|South Korea|2–1', 'Ghana|United States|2–1|aet', 'Netherlands|Slovakia|2–1', 'Brazil|Chile|3–0', 'Argentina|Mexico|3–1', 'Germany|England|4–1', 'Paraguay|Japan|0–0|p 5–3', 'Spain|Portugal|1–0']],
    ['Quarter-finals', ['Uruguay|Ghana|1–1|p 4–2', 'Netherlands|Brazil|2–1', 'Germany|Argentina|4–0', 'Spain|Paraguay|1–0']],
    ['Semi-finals', ['Netherlands|Uruguay|3–2', 'Spain|Germany|1–0']],
    ['Final', ['Spain|Netherlands|1–0|aet']]],
    third: 'Germany|Uruguay|3–2' },
  { year: 2014, host: 'Brazil', rounds: [
    ['Round of 16', ['Brazil|Chile|1–1|p 3–2', 'Colombia|Uruguay|2–0', 'Netherlands|Mexico|2–1', 'Costa Rica|Greece|1–1|p 5–3', 'France|Nigeria|2–0', 'Germany|Algeria|2–1|aet', 'Argentina|Switzerland|1–0|aet', 'Belgium|United States|2–1|aet']],
    ['Quarter-finals', ['Brazil|Colombia|2–1', 'Germany|France|1–0', 'Netherlands|Costa Rica|0–0|p 4–3', 'Argentina|Belgium|1–0']],
    ['Semi-finals', ['Germany|Brazil|7–1', 'Argentina|Netherlands|0–0|p 4–2']],
    ['Final', ['Germany|Argentina|1–0|aet']]],
    third: 'Netherlands|Brazil|3–0' },
  { year: 2018, host: 'Russia', rounds: [
    ['Round of 16', ['France|Argentina|4–3', 'Uruguay|Portugal|2–1', 'Russia|Spain|1–1|p 4–3', 'Croatia|Denmark|1–1|p 3–2', 'Brazil|Mexico|2–0', 'Belgium|Japan|3–2', 'Sweden|Switzerland|1–0', 'England|Colombia|1–1|p 4–3']],
    ['Quarter-finals', ['France|Uruguay|2–0', 'Belgium|Brazil|2–1', 'England|Sweden|2–0', 'Croatia|Russia|2–2|p 4–3']],
    ['Semi-finals', ['France|Belgium|1–0', 'Croatia|England|2–1|aet']],
    ['Final', ['France|Croatia|4–2']]],
    third: 'Belgium|England|2–0' },
  { year: 2022, host: 'Qatar', rounds: [
    ['Round of 16', ['Netherlands|United States|3–1', 'Argentina|Australia|2–1', 'France|Poland|3–1', 'England|Senegal|3–0', 'Croatia|Japan|1–1|p 3–1', 'Brazil|South Korea|4–1', 'Morocco|Spain|0–0|p 3–0', 'Portugal|Switzerland|6–1']],
    ['Quarter-finals', ['Croatia|Brazil|1–1|p 4–2', 'Argentina|Netherlands|2–2|p 4–3', 'Morocco|Portugal|1–0', 'France|England|2–1']],
    ['Semi-finals', ['Argentina|Croatia|3–0', 'France|Morocco|2–0']],
    ['Final', ['Argentina|France|3–3|p 4–2']]],
    third: 'Croatia|Morocco|2–1' },
  { year: 2026, host: 'United States, Canada, and Mexico', note: 'The first 48-team World Cup, so the knockouts began with a new round of 32. Egypt and Norway won their first-ever World Cup knockout matches.', rounds: [
    ['Round of 32', ['Canada|South Africa|1–0', 'Brazil|Japan|2–1', 'Paraguay|Germany|1–1|p 4–3', 'Morocco|Netherlands|1–1|p 3–2', 'Norway|Ivory Coast|2–1', 'France|Sweden|3–0', 'Mexico|Ecuador|2–0', 'England|DR Congo|2–1', 'Belgium|Senegal|3–2|aet', 'United States|Bosnia and Herzegovina|2–0', 'Spain|Austria|3–0', 'Portugal|Croatia|2–1', 'Switzerland|Algeria|2–0', 'Egypt|Australia|1–1|p 4–2', 'Argentina|Cape Verde|3–2|aet', 'Colombia|Ghana|1–0']],
    ['Round of 16', ['Morocco|Canada|3–0', 'France|Paraguay|1–0', 'Norway|Brazil|2–1', 'England|Mexico|3–2', 'Spain|Portugal|1–0', 'Belgium|United States|4–1', 'Argentina|Egypt|3–2', 'Switzerland|Colombia|0–0|p 4–3']],
    ['Quarter-finals', ['France|Morocco|2–0', 'Spain|Belgium|2–1', 'England|Norway|2–1', 'Argentina|Switzerland|3–1']],
    ['Semi-finals', ['Spain|France|2–0', 'Argentina|England|2–1']],
    ['Final', ['Spain|Argentina|1–0|aet']]],
    third: 'England|France|6–4' }
],

'wc-women': [
  { year: 1991, host: 'China', note: 'Matches lasted 80 minutes at the first Women\'s World Cup.', rounds: [
    ['Quarter-finals', ['Sweden|China|1–0', 'Norway|Italy|3–2|aet', 'United States|Chinese Taipei|7–0', 'Germany|Denmark|2–1|aet']],
    ['Semi-finals', ['United States|Germany|5–2', 'Norway|Sweden|4–1']],
    ['Final', ['United States|Norway|2–1']]], third: 'Sweden|Germany|4–0' },
  { year: 1995, host: 'Sweden', rounds: [
    ['Quarter-finals', ['Germany|England|3–0', 'China|Sweden|1–1|p 4–3', 'Norway|Denmark|3–1', 'United States|Japan|4–0']],
    ['Semi-finals', ['Germany|China|1–0', 'Norway|United States|1–0']],
    ['Final', ['Norway|Germany|2–0']]], third: 'United States|China|2–0' },
  { year: 1999, host: 'United States', note: 'The final at the Rose Bowl drew about 90,000 people, then a record for a women\'s sporting event.', rounds: [
    ['Quarter-finals', ['United States|Germany|3–2', 'Brazil|Nigeria|4–3|gg', 'Norway|Sweden|3–1', 'China|Russia|2–0']],
    ['Semi-finals', ['United States|Brazil|2–0', 'China|Norway|5–0']],
    ['Final', ['United States|China|0–0|p 5–4']]], third: 'Brazil|Norway|0–0|p 5–4' },
  { year: 2003, host: 'United States', rounds: [
    ['Quarter-finals', ['United States|Norway|1–0', 'Germany|Russia|7–1', 'Sweden|Brazil|2–1', 'Canada|China|1–0']],
    ['Semi-finals', ['Germany|United States|3–0', 'Sweden|Canada|2–1']],
    ['Final', ['Germany|Sweden|2–1|gg']]], third: 'United States|Canada|3–1' },
  { year: 2007, host: 'China', note: 'Germany won without conceding a single goal in the whole tournament.', rounds: [
    ['Quarter-finals', ['Germany|North Korea|3–0', 'United States|England|3–0', 'Norway|China|1–0', 'Brazil|Australia|3–2']],
    ['Semi-finals', ['Germany|Norway|3–0', 'Brazil|United States|4–0']],
    ['Final', ['Germany|Brazil|2–0']]], third: 'United States|Norway|4–1' },
  { year: 2011, host: 'Germany', rounds: [
    ['Quarter-finals', ['Japan|Germany|1–0|aet', 'Sweden|Australia|3–1', 'France|England|1–1|p 4–3', 'United States|Brazil|2–2|p 5–3']],
    ['Semi-finals', ['Japan|Sweden|3–1', 'United States|France|3–1']],
    ['Final', ['Japan|United States|2–2|p 3–1']]], third: 'Sweden|France|2–1' },
  { year: 2015, host: 'Canada', rounds: [
    ['Round of 16', ['Germany|Sweden|4–1', 'China|Cameroon|1–0', 'United States|Colombia|2–0', 'France|South Korea|3–0', 'Canada|Switzerland|1–0', 'England|Norway|2–1', 'Australia|Brazil|1–0', 'Japan|Netherlands|2–1']],
    ['Quarter-finals', ['Germany|France|1–1|p 5–4', 'United States|China|1–0', 'England|Canada|2–1', 'Japan|Australia|1–0']],
    ['Semi-finals', ['United States|Germany|2–0', 'Japan|England|2–1']],
    ['Final', ['United States|Japan|5–2']]], third: 'England|Germany|1–0|aet' },
  { year: 2019, host: 'France', rounds: [
    ['Round of 16', ['Germany|Nigeria|3–0', 'Norway|Australia|1–1|p 4–1', 'England|Cameroon|3–0', 'France|Brazil|2–1|aet', 'United States|Spain|2–1', 'Sweden|Canada|1–0', 'Italy|China|2–0', 'Netherlands|Japan|2–1']],
    ['Quarter-finals', ['England|Norway|3–0', 'United States|France|2–1', 'Netherlands|Italy|2–0', 'Sweden|Germany|2–1']],
    ['Semi-finals', ['United States|England|2–1', 'Netherlands|Sweden|1–0|aet']],
    ['Final', ['United States|Netherlands|2–0']]], third: 'Sweden|England|2–1' },
  { year: 2023, host: 'Australia and New Zealand', rounds: [
    ['Round of 16', ['Spain|Switzerland|5–1', 'Japan|Norway|3–1', 'Netherlands|South Africa|2–0', 'Sweden|United States|0–0|p 5–4', 'England|Nigeria|0–0|p 4–2', 'Australia|Denmark|2–0', 'Colombia|Jamaica|1–0', 'France|Morocco|4–0']],
    ['Quarter-finals', ['Spain|Netherlands|2–1|aet', 'Sweden|Japan|2–1', 'Australia|France|0–0|p 7–6', 'England|Colombia|2–1']],
    ['Semi-finals', ['Spain|Sweden|2–1', 'England|Australia|3–1']],
    ['Final', ['Spain|England|1–0']]], third: 'Sweden|Australia|2–0' }
],

// NBA: 16 teams, four best-of-seven rounds. finals = every game of the NBA Finals, winner first ('GSW 124–114 OT').
'nba': [
  { year: 2016, rounds: [
    ['First round', ['GSW|HOU|4–1', 'POR|LAC|4–2', 'OKC|DAL|4–1', 'SAS|MEM|4–0', 'CLE|DET|4–0', 'ATL|BOS|4–2', 'MIA|CHA|4–3', 'TOR|IND|4–3']],
    ['Conference semifinals', ['GSW|POR|4–1', 'OKC|SAS|4–2', 'CLE|ATL|4–0', 'TOR|MIA|4–3']],
    ['Conference finals', ['GSW|OKC|4–3', 'CLE|TOR|4–2']],
    ['NBA Finals', ['CLE|GSW|4–3']]],
    finals: ['GSW 104–89', 'GSW 110–77', 'CLE 120–90', 'GSW 108–97', 'CLE 112–97', 'CLE 115–101', 'CLE 93–89'],
    note: 'Cleveland became the first team to come back from 3–1 down in the Finals, against a Golden State side that had won a record 73 regular-season games.' },
  { year: 2017, rounds: [
    ['First round', ['GSW|POR|4–0', 'SAS|MEM|4–2', 'HOU|OKC|4–1', 'UTA|LAC|4–3', 'BOS|CHI|4–2', 'WAS|ATL|4–2', 'CLE|IND|4–0', 'TOR|MIL|4–2']],
    ['Conference semifinals', ['GSW|UTA|4–0', 'SAS|HOU|4–2', 'BOS|WAS|4–3', 'CLE|TOR|4–0']],
    ['Conference finals', ['GSW|SAS|4–0', 'CLE|BOS|4–1']],
    ['NBA Finals', ['GSW|CLE|4–1']]],
    finals: ['GSW 113–91', 'GSW 132–113', 'GSW 118–113', 'CLE 137–116', 'GSW 129–120'],
    note: 'Golden State went 16–1, the best record in NBA playoff history.' },
  { year: 2018, rounds: [
    ['First round', ['HOU|MIN|4–1', 'UTA|OKC|4–2', 'NOP|POR|4–0', 'GSW|SAS|4–1', 'TOR|WAS|4–2', 'CLE|IND|4–3', 'PHI|MIA|4–1', 'BOS|MIL|4–3']],
    ['Conference semifinals', ['HOU|UTA|4–1', 'GSW|NOP|4–1', 'CLE|TOR|4–0', 'BOS|PHI|4–1']],
    ['Conference finals', ['GSW|HOU|4–3', 'CLE|BOS|4–3']],
    ['NBA Finals', ['GSW|CLE|4–0']]],
    finals: ['GSW 124–114 OT', 'GSW 122–103', 'GSW 110–102', 'GSW 108–85'],
    note: 'The fourth Finals in a row between Golden State and Cleveland.' },
  { year: 2019, rounds: [
    ['First round', ['GSW|LAC|4–2', 'HOU|UTA|4–1', 'POR|OKC|4–1', 'DEN|SAS|4–3', 'MIL|DET|4–0', 'BOS|IND|4–0', 'PHI|BKN|4–1', 'TOR|ORL|4–1']],
    ['Conference semifinals', ['GSW|HOU|4–2', 'POR|DEN|4–3', 'MIL|BOS|4–1', 'TOR|PHI|4–3']],
    ['Conference finals', ['GSW|POR|4–0', 'TOR|MIL|4–2']],
    ['NBA Finals', ['TOR|GSW|4–2']]],
    finals: ['TOR 118–109', 'GSW 109–104', 'TOR 123–109', 'TOR 105–92', 'GSW 106–105', 'TOR 114–110'],
    note: 'Toronto won the first NBA title for a team based outside the United States.' },
  { year: 2020, rounds: [
    ['First round', ['LAL|POR|4–1', 'HOU|OKC|4–3', 'DEN|UTA|4–3', 'LAC|DAL|4–2', 'MIL|ORL|4–1', 'MIA|IND|4–0', 'BOS|PHI|4–0', 'TOR|BKN|4–0']],
    ['Conference semifinals', ['LAL|HOU|4–1', 'DEN|LAC|4–3', 'MIA|MIL|4–1', 'BOS|TOR|4–3']],
    ['Conference finals', ['LAL|DEN|4–1', 'MIA|BOS|4–2']],
    ['NBA Finals', ['LAL|MIA|4–2']]],
    finals: ['LAL 116–98', 'LAL 124–114', 'MIA 115–104', 'LAL 102–96', 'MIA 111–108', 'LAL 106–93'],
    note: 'Played without fans inside a "bubble" at Walt Disney World in Florida because of the COVID-19 pandemic.' },
  { year: 2021, rounds: [
    ['First round', ['PHX|LAL|4–2', 'DEN|POR|4–2', 'UTA|MEM|4–1', 'LAC|DAL|4–3', 'PHI|WAS|4–1', 'ATL|NYK|4–1', 'MIL|MIA|4–0', 'BKN|BOS|4–1']],
    ['Conference semifinals', ['PHX|DEN|4–0', 'LAC|UTA|4–2', 'ATL|PHI|4–3', 'MIL|BKN|4–3']],
    ['Conference finals', ['PHX|LAC|4–2', 'MIL|ATL|4–2']],
    ['NBA Finals', ['MIL|PHX|4–2']]],
    finals: ['PHX 118–105', 'PHX 118–108', 'MIL 120–100', 'MIL 109–103', 'MIL 123–119', 'MIL 105–98'],
    note: 'Milwaukee came back from 2–0 down. Giannis Antetokounmpo scored 50 points in the deciding Game 6.' },
  { year: 2022, rounds: [
    ['First round', ['PHX|NOP|4–2', 'DAL|UTA|4–2', 'GSW|DEN|4–1', 'MEM|MIN|4–2', 'MIA|ATL|4–1', 'PHI|TOR|4–2', 'MIL|CHI|4–1', 'BOS|BKN|4–0']],
    ['Conference semifinals', ['DAL|PHX|4–3', 'GSW|MEM|4–2', 'MIA|PHI|4–2', 'BOS|MIL|4–3']],
    ['Conference finals', ['GSW|DAL|4–1', 'BOS|MIA|4–3']],
    ['NBA Finals', ['GSW|BOS|4–2']]],
    finals: ['BOS 120–108', 'GSW 107–88', 'BOS 116–100', 'GSW 107–97', 'GSW 104–94', 'GSW 103–90'] },
  { year: 2023, rounds: [
    ['First round', ['DEN|MIN|4–1', 'PHX|LAC|4–1', 'LAL|MEM|4–2', 'GSW|SAC|4–3', 'MIA|MIL|4–1', 'NYK|CLE|4–1', 'PHI|BKN|4–0', 'BOS|ATL|4–2']],
    ['Conference semifinals', ['DEN|PHX|4–2', 'LAL|GSW|4–2', 'MIA|NYK|4–2', 'BOS|PHI|4–3']],
    ['Conference finals', ['DEN|LAL|4–0', 'MIA|BOS|4–3']],
    ['NBA Finals', ['DEN|MIA|4–1']]],
    finals: ['DEN 104–93', 'MIA 111–108', 'DEN 109–94', 'DEN 108–95', 'DEN 94–89'],
    note: 'Denver\'s first title. Miami reached the Finals from the play-in tournament, as the 8th seed.' },
  { year: 2024, rounds: [
    ['First round', ['OKC|NOP|4–0', 'DAL|LAC|4–2', 'MIN|PHX|4–0', 'DEN|LAL|4–1', 'BOS|MIA|4–1', 'CLE|ORL|4–3', 'IND|MIL|4–2', 'NYK|PHI|4–2']],
    ['Conference semifinals', ['DAL|OKC|4–2', 'MIN|DEN|4–3', 'BOS|CLE|4–1', 'IND|NYK|4–3']],
    ['Conference finals', ['DAL|MIN|4–1', 'BOS|IND|4–0']],
    ['NBA Finals', ['BOS|DAL|4–1']]],
    finals: ['BOS 107–89', 'BOS 105–98', 'BOS 106–99', 'DAL 122–84', 'BOS 106–88'],
    note: 'Boston\'s 18th title, the most of any franchise.' },
  { year: 2025, rounds: [
    ['First round', ['OKC|MEM|4–0', 'GSW|HOU|4–3', 'MIN|LAL|4–1', 'DEN|LAC|4–3', 'CLE|MIA|4–0', 'BOS|ORL|4–1', 'NYK|DET|4–2', 'IND|MIL|4–1']],
    ['Conference semifinals', ['OKC|DEN|4–3', 'MIN|GSW|4–1', 'IND|CLE|4–1', 'NYK|BOS|4–2']],
    ['Conference finals', ['OKC|MIN|4–1', 'IND|NYK|4–2']],
    ['NBA Finals', ['OKC|IND|4–3']]],
    finals: ['IND 111–110', 'OKC 123–107', 'IND 116–107', 'OKC 111–104', 'OKC 120–109', 'IND 108–91', 'OKC 103–91'] },
  { year: 2026, rounds: [
    ['First round', ['OKC|PHX|4–0', 'LAL|HOU|4–2', 'MIN|DEN|4–2', 'SAS|POR|4–1', 'DET|ORL|4–3', 'CLE|TOR|4–3', 'NYK|ATL|4–2', 'PHI|BOS|4–3']],
    ['Conference semifinals', ['OKC|LAL|4–0', 'SAS|MIN|4–2', 'CLE|DET|4–3', 'NYK|PHI|4–0']],
    ['Conference finals', ['SAS|OKC|4–3', 'NYK|CLE|4–0']],
    ['NBA Finals', ['NYK|SAS|4–1']]],
    finals: ['SAS 105–95', 'NYK 105–104', 'SAS 115–111', 'NYK 107–106', 'NYK 94–90'],
    note: 'The Knicks\' first title in 53 years, since 1973. San Antonio won Game 7 in Oklahoma City to reach the Finals.' }
],

// MLB: wild card round, Division Series, League Championship Series, World Series. ws = every World Series game, winner first.
'mlb': [
  { year: 2016, rounds: [
    ['Wild card game', ['SF|NYM|1–0|3–0', 'TOR|BAL|1–0|5–2, 11 inn.']],
    ['Division Series', ['CLE|BOS|3–0', 'TOR|TEX|3–0', 'CHC|SF|3–1', 'LAD|WSH|3–2']],
    ['League Championship Series', ['CLE|TOR|4–1', 'CHC|LAD|4–2']],
    ['World Series', ['CHC|CLE|4–3']]],
    ws: ['CLE 6–0', 'CHC 5–1', 'CLE 1–0', 'CLE 7–2', 'CHC 3–2', 'CHC 9–3', 'CHC 8–7 (10 inn.)'],
    note: 'The Cubs\' first title since 1908, after coming back from 3–1 down.' },
  { year: 2017, rounds: [
    ['Wild card game', ['NYY|MIN|1–0|8–4', 'ARI|COL|1–0|11–8']],
    ['Division Series', ['HOU|BOS|3–1', 'NYY|CLE|3–2', 'LAD|ARI|3–0', 'CHC|WSH|3–2']],
    ['League Championship Series', ['HOU|NYY|4–3', 'LAD|CHC|4–1']],
    ['World Series', ['HOU|LAD|4–3']]],
    ws: ['LAD 3–1', 'HOU 7–6 (11 inn.)', 'HOU 5–3', 'LAD 6–2', 'HOU 13–12 (10 inn.)', 'LAD 3–1', 'HOU 5–1'],
    note: 'Houston\'s first title. In 2020, MLB found the team had broken the rules by using a camera to steal opposing catchers\' signs that season.' },
  { year: 2018, rounds: [
    ['Wild card game', ['NYY|OAK|1–0|7–2', 'COL|CHC|1–0|2–1, 13 inn.']],
    ['Division Series', ['BOS|NYY|3–1', 'HOU|CLE|3–0', 'MIL|COL|3–0', 'LAD|ATL|3–1']],
    ['League Championship Series', ['BOS|HOU|4–1', 'LAD|MIL|4–3']],
    ['World Series', ['BOS|LAD|4–1']]],
    ws: ['BOS 8–4', 'BOS 4–2', 'LAD 3–2 (18 inn.)', 'BOS 9–6', 'BOS 5–1'],
    note: 'Game 3 lasted 18 innings and more than seven hours, the longest World Series game ever.' },
  { year: 2019, rounds: [
    ['Wild card game', ['WSH|MIL|1–0|4–3', 'TB|OAK|1–0|5–1']],
    ['Division Series', ['HOU|TB|3–2', 'NYY|MIN|3–0', 'WSH|LAD|3–2', 'STL|ATL|3–2']],
    ['League Championship Series', ['HOU|NYY|4–2', 'WSH|STL|4–0']],
    ['World Series', ['WSH|HOU|4–3']]],
    ws: ['WSH 5–4', 'WSH 12–3', 'HOU 4–1', 'HOU 8–1', 'HOU 7–1', 'WSH 7–2', 'WSH 6–2'],
    note: 'The away team won all seven games, a first in any major North American league\'s championship series.' },
  { year: 2020, rounds: [
    ['Wild card series', ['TB|TOR|2–0', 'NYY|CLE|2–0', 'OAK|CWS|2–1', 'HOU|MIN|2–0', 'LAD|MIL|2–0', 'ATL|CIN|2–0', 'SD|STL|2–1', 'MIA|CHC|2–0']],
    ['Division Series', ['TB|NYY|3–2', 'HOU|OAK|3–1', 'LAD|SD|3–0', 'ATL|MIA|3–0']],
    ['League Championship Series', ['TB|HOU|4–3', 'LAD|ATL|4–3']],
    ['World Series', ['LAD|TB|4–2']]],
    ws: ['LAD 8–3', 'TB 6–4', 'LAD 6–2', 'TB 8–7', 'LAD 4–2', 'LAD 3–1'],
    note: 'A 60-game season because of the pandemic, so 16 teams made the playoffs and the later rounds were played at neutral sites.' },
  { year: 2021, rounds: [
    ['Wild card game', ['BOS|NYY|1–0|6–2', 'LAD|STL|1–0|3–1']],
    ['Division Series', ['BOS|TB|3–1', 'HOU|CWS|3–1', 'ATL|MIL|3–1', 'LAD|SF|3–2']],
    ['League Championship Series', ['HOU|BOS|4–2', 'ATL|LAD|4–2']],
    ['World Series', ['ATL|HOU|4–2']]],
    ws: ['ATL 6–2', 'HOU 7–2', 'ATL 2–0', 'ATL 3–2', 'HOU 9–5', 'ATL 7–0'] },
  { year: 2022, note: 'The first year of the 12-team format: the top two teams in each league skip the wild card round.', rounds: [
    ['Wild card series', ['CLE|TB|2–0', 'SEA|TOR|2–0', 'PHI|STL|2–0', 'SD|NYM|2–1']],
    ['Division Series', ['HOU|SEA|3–0', 'NYY|CLE|3–2', 'PHI|ATL|3–1', 'SD|LAD|3–1']],
    ['League Championship Series', ['HOU|NYY|4–0', 'PHI|SD|4–1']],
    ['World Series', ['HOU|PHI|4–2']]],
    ws: ['PHI 6–5 (10 inn.)', 'HOU 5–2', 'PHI 7–0', 'HOU 5–0', 'HOU 3–2', 'HOU 4–1'] },
  { year: 2023, rounds: [
    ['Wild card series', ['TEX|TB|2–0', 'MIN|TOR|2–0', 'ARI|MIL|2–0', 'PHI|MIA|2–0']],
    ['Division Series', ['TEX|BAL|3–0', 'HOU|MIN|3–1', 'ARI|LAD|3–0', 'PHI|ATL|3–1']],
    ['League Championship Series', ['TEX|HOU|4–3', 'ARI|PHI|4–3']],
    ['World Series', ['TEX|ARI|4–1']]],
    ws: ['TEX 6–5 (11 inn.)', 'ARI 9–1', 'TEX 3–1', 'TEX 11–7', 'TEX 5–0'],
    note: 'Texas won its first title and went 11–0 on the road through the playoffs.' },
  { year: 2024, rounds: [
    ['Wild card series', ['KC|BAL|2–0', 'DET|HOU|2–0', 'NYM|MIL|2–1', 'SD|ATL|2–0']],
    ['Division Series', ['NYY|KC|3–1', 'CLE|DET|3–2', 'LAD|SD|3–2', 'NYM|PHI|3–1']],
    ['League Championship Series', ['NYY|CLE|4–1', 'LAD|NYM|4–2']],
    ['World Series', ['LAD|NYY|4–1']]],
    ws: ['LAD 6–3 (10 inn.)', 'LAD 4–2', 'LAD 4–2', 'NYY 11–4', 'LAD 7–6'],
    note: 'Freddie Freeman won Game 1 with the first walk-off grand slam in World Series history.' },
  { year: 2025, rounds: [
    ['Wild card series', ['NYY|BOS|2–1', 'DET|CLE|2–1', 'LAD|CIN|2–0', 'CHC|SD|2–1']],
    ['Division Series', ['TOR|NYY|3–1', 'SEA|DET|3–2', 'LAD|PHI|3–1', 'MIL|CHC|3–2']],
    ['League Championship Series', ['TOR|SEA|4–3', 'LAD|MIL|4–0']],
    ['World Series', ['LAD|TOR|4–3']]],
    ws: ['TOR 11–4', 'LAD 5–1', 'LAD 6–5 (18 inn.)', 'TOR 6–2', 'TOR 6–1', 'LAD 3–1', 'LAD 5–4 (11 inn.)'],
    note: 'The Dodgers became the first team to win back-to-back titles since the 1998–2000 Yankees.' },
  { year: 2026, live: 'As of Sunday, October 18, 2026, 11:59 PM ET', note: 'Milwaukee swept the Dodgers 4–0 in the NLCS, clinching with a 6–4 win in Los Angeles on October 15 to reach its first World Series since 1982. Tampa Bay leads the ALCS 3–2 after winning Game 5 3–1 in Cleveland on October 18, with Game 6 at Tropicana Field on October 19. The World Series starts October 23 in Milwaukee.', rounds: [
    ['Wild card series', ['CWS|HOU|2–0', 'NYY|BOS|2–0', 'ATL|PHI|2–1', 'SD|CHC|2–0']],
    ['Division Series', ['TB|NYY|3–0', 'CLE|CWS|3–2', 'MIL|SD|3–1', 'LAD|ATL|3–1']],
    ['League Championship Series', ['TB|CLE|3–2|live', 'MIL|LAD|4–0']],
    ['World Series', ['TB/CLE|MIL||upcoming']]],
    ws: [] }
],

// T20 World Cup: only the semi-finals and final are knockouts.
't20': [
  { year: 2007, host: 'South Africa', rounds: [
    ['Semi-finals', ['Pakistan|New Zealand|147/4|143/8|won by 6 wickets', 'India|Australia|188/5|173/7|won by 15 runs']],
    ['Final', ['India|Pakistan|157/5|152|won by 5 runs']]] },
  { year: 2009, host: 'England', rounds: [
    ['Semi-finals', ['Pakistan|South Africa|149/4|142/5|won by 7 runs', 'Sri Lanka|West Indies|158/5|101|won by 57 runs']],
    ['Final', ['Pakistan|Sri Lanka|139/2|138/6|won by 8 wickets']]] },
  { year: 2010, host: 'West Indies', rounds: [
    ['Semi-finals', ['England|Sri Lanka|132/3|128/6|won by 7 wickets', 'Australia|Pakistan|197/7|191/6|won by 3 wickets']],
    ['Final', ['England|Australia|148/3|147/6|won by 7 wickets']]] },
  { year: 2012, host: 'Sri Lanka', rounds: [
    ['Semi-finals', ['Sri Lanka|Pakistan|139/4|123/7|won by 16 runs', 'West Indies|Australia|205/4|131|won by 74 runs']],
    ['Final', ['West Indies|Sri Lanka|137/6|101|won by 36 runs']]] },
  { year: 2014, host: 'Bangladesh', rounds: [
    ['Semi-finals', ['Sri Lanka|West Indies|160/6|80/4|won by 27 runs (rain rule)', 'India|South Africa|176/4|172/4|won by 6 wickets']],
    ['Final', ['Sri Lanka|India|134/4|130/4|won by 6 wickets']]] },
  { year: 2016, host: 'India', rounds: [
    ['Semi-finals', ['England|New Zealand|159/3|153/8|won by 7 wickets', 'West Indies|India|196/3|192/2|won by 7 wickets']],
    ['Final', ['West Indies|England|161/6|155/9|won by 4 wickets']]],
    note: 'West Indies needed 19 off the last over, and Carlos Brathwaite hit the first four balls for six.' },
  { year: 2021, host: 'United Arab Emirates and Oman', rounds: [
    ['Semi-finals', ['New Zealand|England|167/5|166/4|won by 5 wickets', 'Australia|Pakistan|177/5|176/4|won by 5 wickets']],
    ['Final', ['Australia|New Zealand|173/2|172/4|won by 8 wickets']]] },
  { year: 2022, host: 'Australia', rounds: [
    ['Semi-finals', ['Pakistan|New Zealand|153/3|152/4|won by 7 wickets', 'England|India|170/0|168/6|won by 10 wickets']],
    ['Final', ['England|Pakistan|138/5|137/8|won by 5 wickets']]] },
  { year: 2024, host: 'West Indies and USA', rounds: [
    ['Semi-finals', ['South Africa|Afghanistan|60/1|56|won by 9 wickets', 'India|England|171/7|103|won by 68 runs']],
    ['Final', ['India|South Africa|176/7|169/8|won by 7 runs']]] },
  { year: 2026, host: 'India and Sri Lanka', rounds: [
    ['Semi-finals', ['New Zealand|South Africa|173/1|169/8|won by 9 wickets', 'India|England|253/7|246/7|won by 7 runs']],
    ['Final', ['India|New Zealand|255/5|159|won by 96 runs']]],
    note: 'Finn Allen hit the fastest century in T20 World Cup history (33 balls) in the first semi-final. India\'s 255/5 is the highest total in a T20 World Cup final, and they became the first team to win three titles and the first to defend one.' }
],

// IPL: semi-finals until 2010, then the top two play Qualifier 1 (winner straight to the final, loser gets a second chance
// in Qualifier 2) while 3rd and 4th play the Eliminator. Team codes are explained in brackets.js (IPL_TEAMS).
'ipl': [
  { year: 2008, rounds: [
    ['Semi-finals', ['RR|DD|192/9|87|won by 105 runs', 'CSK|KXIP|116/1|112/8|won by 9 wickets']],
    ['Final', ['RR|CSK|164/7|163/5|won by 3 wickets']]] },
  { year: 2009, note: 'Played in South Africa because the dates clashed with India\'s general election.', rounds: [
    ['Semi-finals', ['DEC|DD|169/4|166/9|won by 6 wickets', 'RCB|CSK|147/4|146/5|won by 6 wickets']],
    ['Final', ['DEC|RCB|143/6|137/9|won by 6 runs']]] },
  { year: 2010, rounds: [
    ['Semi-finals', ['MI|RCB|184/5|149/9|won by 35 runs', 'CSK|DEC|142/7|104|won by 38 runs']],
    ['Final', ['CSK|MI|168/5|146/9|won by 22 runs']]],
    third: 'RCB|DEC||82|won by 9 wickets' },
  { year: 2011, rounds: [
    ['Qualifier 1 and Eliminator', ['CSK|RCB|177/4|175/4|won by 6 wickets|Qualifier 1', 'MI|KKR|148/6|147/8|won by 4 wickets|Eliminator']],
    ['Qualifier 2', ['RCB|MI|185/4|142/8|won by 43 runs|Qualifier 2']],
    ['Final', ['CSK|RCB|205/5|147/8|won by 58 runs']]] },
  { year: 2012, rounds: [
    ['Qualifier 1 and Eliminator', ['KKR|DD|162/4|144/8|won by 18 runs|Qualifier 1', 'CSK|MI|187/5|149|won by 38 runs|Eliminator']],
    ['Qualifier 2', ['CSK|DD|222/5|136|won by 86 runs|Qualifier 2']],
    ['Final', ['KKR|CSK|192/5|190/3|won by 5 wickets']]] },
  { year: 2013, rounds: [
    ['Qualifier 1 and Eliminator', ['CSK|MI|192/1|144|won by 48 runs|Qualifier 1', 'RR|SRH|135/6|132/7|won by 4 wickets|Eliminator']],
    ['Qualifier 2', ['MI|RR|169/6|165/6|won by 4 wickets|Qualifier 2']],
    ['Final', ['MI|CSK|148/9|125/9|won by 23 runs']]] },
  { year: 2014, rounds: [
    ['Qualifier 1 and Eliminator', ['KKR|KXIP|163/8|135/8|won by 28 runs|Qualifier 1', 'CSK|MI|176/3|173/8|won by 7 wickets|Eliminator']],
    ['Qualifier 2', ['KXIP|CSK|226/6|202/7|won by 24 runs|Qualifier 2']],
    ['Final', ['KKR|KXIP|200/7|199/4|won by 3 wickets']]] },
  { year: 2015, rounds: [
    ['Qualifier 1 and Eliminator', ['MI|CSK|187/6|162/8|won by 25 runs|Qualifier 1', 'RCB|RR|180/4|109|won by 71 runs|Eliminator']],
    ['Qualifier 2', ['CSK|RCB|140/7|139/8|won by 3 wickets|Qualifier 2']],
    ['Final', ['MI|CSK|202/5|161/8|won by 41 runs']]] },
  { year: 2016, rounds: [
    ['Qualifier 1 and Eliminator', ['RCB|GL|159/6|158|won by 4 wickets|Qualifier 1', 'SRH|KKR|162/8|140/8|won by 22 runs|Eliminator']],
    ['Qualifier 2', ['SRH|GL|163/6|162/7|won by 4 wickets|Qualifier 2']],
    ['Final', ['SRH|RCB|208/7|200/7|won by 8 runs']]] },
  { year: 2017, rounds: [
    ['Qualifier 1 and Eliminator', ['RPS|MI|162/4|142/9|won by 20 runs|Qualifier 1', 'KKR|SRH|48/3|128/7|won by 7 wickets (rain rule)|Eliminator']],
    ['Qualifier 2', ['MI|KKR|111/4|107|won by 6 wickets|Qualifier 2']],
    ['Final', ['MI|RPS|129/8|128/6|won by 1 run']]] },
  { year: 2018, rounds: [
    ['Qualifier 1 and Eliminator', ['CSK|SRH|140/8|139/7|won by 2 wickets|Qualifier 1', 'KKR|RR|169/7|144/4|won by 25 runs|Eliminator']],
    ['Qualifier 2', ['SRH|KKR|174/7|160/9|won by 14 runs|Qualifier 2']],
    ['Final', ['CSK|SRH|181/2|178/6|won by 8 wickets']]] },
  { year: 2019, rounds: [
    ['Qualifier 1 and Eliminator', ['MI|CSK|132/4|131/4|won by 6 wickets|Qualifier 1', 'DC|SRH|165/8|162/8|won by 2 wickets|Eliminator']],
    ['Qualifier 2', ['CSK|DC|151/4|147/9|won by 6 wickets|Qualifier 2']],
    ['Final', ['MI|CSK|149/8|148/7|won by 1 run']]] },
  { year: 2020, note: 'Played in the United Arab Emirates because of the pandemic.', rounds: [
    ['Qualifier 1 and Eliminator', ['MI|DC|200/5|143/8|won by 57 runs|Qualifier 1', 'SRH|RCB|132/4|131/7|won by 6 wickets|Eliminator']],
    ['Qualifier 2', ['DC|SRH|189/3|172/8|won by 17 runs|Qualifier 2']],
    ['Final', ['MI|DC|157/5|156/7|won by 5 wickets']]] },
  { year: 2021, rounds: [
    ['Qualifier 1 and Eliminator', ['CSK|DC|173/6|172/5|won by 4 wickets|Qualifier 1', 'KKR|RCB|139/6|138/7|won by 4 wickets|Eliminator']],
    ['Qualifier 2', ['KKR|DC|136/7|135/5|won by 3 wickets|Qualifier 2']],
    ['Final', ['CSK|KKR|192/3|165/9|won by 27 runs']]] },
  { year: 2022, rounds: [
    ['Qualifier 1 and Eliminator', ['GT|RR|191/3|188/6|won by 7 wickets|Qualifier 1', 'RCB|LSG|207/4|193/6|won by 14 runs|Eliminator']],
    ['Qualifier 2', ['RR|RCB|161/3|157/8|won by 7 wickets|Qualifier 2']],
    ['Final', ['GT|RR|133/3|130/9|won by 7 wickets']]],
    note: 'Gujarat Titans won the title in their first season.' },
  { year: 2023, rounds: [
    ['Qualifier 1 and Eliminator', ['CSK|GT|172/7|157|won by 15 runs|Qualifier 1', 'MI|LSG|182/8|101|won by 81 runs|Eliminator']],
    ['Qualifier 2', ['GT|MI|233/3|171|won by 62 runs|Qualifier 2']],
    ['Final', ['CSK|GT|171/5|214/4|won by 5 wickets (rain rule: 171 in 15 overs)']]] },
  { year: 2024, rounds: [
    ['Qualifier 1 and Eliminator', ['KKR|SRH|164/2|159|won by 8 wickets|Qualifier 1', 'RR|RCB|174/6|172/8|won by 4 wickets|Eliminator']],
    ['Qualifier 2', ['SRH|RR|175/9|139/7|won by 36 runs|Qualifier 2']],
    ['Final', ['KKR|SRH|114/2|113|won by 8 wickets']]] },
  { year: 2025, rounds: [
    ['Qualifier 1 and Eliminator', ['RCB|PBKS|106/2|101|won by 8 wickets|Qualifier 1', 'MI|GT|228/5|208/6|won by 20 runs|Eliminator']],
    ['Qualifier 2', ['PBKS|MI|207/5|203/6|won by 5 wickets|Qualifier 2']],
    ['Final', ['RCB|PBKS|190/9|184/7|won by 6 runs']]],
    note: 'Royal Challengers Bengaluru\'s first title, in their fourth final.' },
  { year: 2026, rounds: [
    ['Qualifier 1 and Eliminator', ['RCB|GT|254/5|162|won by 92 runs|Qualifier 1', 'RR|SRH|243/8|196|won by 47 runs|Eliminator']],
    ['Qualifier 2', ['GT|RR|219/3|214/6|won by 7 wickets|Qualifier 2']],
    ['Final', ['RCB|GT|161/5|155/8|won by 5 wickets']]],
    note: 'RCB became the third team to defend the title, after Chennai and Mumbai. Vaibhav Sooryavanshi hit 97 off 29 balls in the Eliminator.' }
]
};

// TOURNAMENT AWARDS shown with each bracket (the "Awards" view and the cards under each bracket).
// years[year][award id] = [name, team, stat] — or a list of those when the award was shared. Team uses the same
// names/codes as the brackets above. Leave an award out of a year when it wasn't given yet.
// 2026 checked against FIFA/ICC/NBA/IPL coverage in October 2026. MLB 2026 awards are filled in when the series end.
const BRACKET_AWARDS = {
'wc-men': {
  list: [
    { id: 'ball', label: 'Golden Ball', icon: '🥇', what: 'Best player of the tournament', since: 1982 },
    { id: 'boot', label: 'Golden Boot', icon: '👟', what: 'Top scorer', since: 1930, note: 'Officially awarded since 1982; earlier years show the top scorer. Goal counts follow FIFA.' },
    { id: 'glove', label: 'Golden Glove', icon: '🧤', what: 'Best goalkeeper', since: 1994, note: 'Called the Lev Yashin Award until 2006.' },
    { id: 'young', label: 'Best Young Player', icon: '🌱', what: 'Best player aged 21 or under', since: 2006 },
    { id: 'fair', label: 'Fair Play Trophy', icon: '🤝', what: 'Team with the best disciplinary record', since: 1970 },
    { id: 'pof', label: 'Player of the Final', icon: '⭐', what: 'FIFA\'s player of the match in the final', since: 2002, note: 'FIFA has named an official player of the match for every game since 2002.' }],
  years: {
    1930: { boot: ['Guillermo Stábile', 'Argentina', '8 goals'] },
    1934: { boot: ['Oldřich Nejedlý', 'Czechoslovakia', '5 goals'] },
    1938: { boot: ['Leônidas', 'Brazil', '7 goals'] },
    1950: { boot: ['Ademir', 'Brazil', '8 goals'] },
    1954: { boot: ['Sándor Kocsis', 'Hungary', '11 goals'] },
    1958: { boot: ['Just Fontaine', 'France', '13 goals, still the record'] },
    1962: { boot: [['Garrincha', 'Brazil', '4 goals'], ['Vavá', 'Brazil', '4'], ['Leonel Sánchez', 'Chile', '4'], ['Flórián Albert', 'Hungary', '4'], ['Valentin Ivanov', 'Soviet Union', '4'], ['Dražan Jerković', 'Yugoslavia', '4']] },
    1966: { boot: ['Eusébio', 'Portugal', '9 goals'] },
    1970: { boot: ['Gerd Müller', 'West Germany', '10 goals'], fair: ['Peru', 'Peru', ''] },
    1974: { boot: ['Grzegorz Lato', 'Poland', '7 goals'], fair: ['West Germany', 'West Germany', ''] },
    1978: { boot: ['Mario Kempes', 'Argentina', '6 goals'], fair: ['Argentina', 'Argentina', ''] },
    1982: { ball: ['Paolo Rossi', 'Italy', ''], boot: ['Paolo Rossi', 'Italy', '6 goals'], fair: ['Brazil', 'Brazil', ''] },
    1986: { ball: ['Diego Maradona', 'Argentina', ''], boot: ['Gary Lineker', 'England', '6 goals'], fair: ['Brazil', 'Brazil', ''] },
    1990: { ball: ['Salvatore Schillaci', 'Italy', ''], boot: ['Salvatore Schillaci', 'Italy', '6 goals'], fair: ['England', 'England', ''] },
    1994: { ball: ['Romário', 'Brazil', ''], boot: [['Hristo Stoichkov', 'Bulgaria', '6 goals'], ['Oleg Salenko', 'Russia', '6 goals, 5 in one match']], glove: ['Michel Preud\'homme', 'Belgium', ''], fair: ['Brazil', 'Brazil', ''] },
    1998: { ball: ['Ronaldo', 'Brazil', ''], boot: ['Davor Šuker', 'Croatia', '6 goals'], glove: ['Fabien Barthez', 'France', ''], fair: [['England', 'England', ''], ['France', 'France', '']] },
    2002: { ball: ['Oliver Kahn', 'Germany', 'the only goalkeeper to win it'], boot: ['Ronaldo', 'Brazil', '8 goals'], glove: ['Oliver Kahn', 'Germany', ''], fair: ['Belgium', 'Belgium', ''], pof: ['Ronaldo', 'Brazil', ''] },
    2006: { ball: ['Zinedine Zidane', 'France', ''], boot: ['Miroslav Klose', 'Germany', '5 goals'], glove: ['Gianluigi Buffon', 'Italy', ''], young: ['Lukas Podolski', 'Germany', ''], fair: [['Brazil', 'Brazil', ''], ['Spain', 'Spain', '']], pof: ['Andrea Pirlo', 'Italy', ''] },
    2010: { ball: ['Diego Forlán', 'Uruguay', ''], boot: ['Thomas Müller', 'Germany', '5 goals'], glove: ['Iker Casillas', 'Spain', ''], young: ['Thomas Müller', 'Germany', ''], fair: ['Spain', 'Spain', ''], pof: ['Andrés Iniesta', 'Spain', ''] },
    2014: { ball: ['Lionel Messi', 'Argentina', ''], boot: ['James Rodríguez', 'Colombia', '6 goals'], glove: ['Manuel Neuer', 'Germany', ''], young: ['Paul Pogba', 'France', ''], fair: ['Colombia', 'Colombia', ''], pof: ['Mario Götze', 'Germany', ''] },
    2018: { ball: ['Luka Modrić', 'Croatia', ''], boot: ['Harry Kane', 'England', '6 goals'], glove: ['Thibaut Courtois', 'Belgium', ''], young: ['Kylian Mbappé', 'France', ''], fair: ['Spain', 'Spain', ''], pof: ['Antoine Griezmann', 'France', ''] },
    2022: { ball: ['Lionel Messi', 'Argentina', 'his second'], boot: ['Kylian Mbappé', 'France', '8 goals'], glove: ['Emiliano Martínez', 'Argentina', ''], young: ['Enzo Fernández', 'Argentina', ''], fair: ['England', 'England', ''], pof: ['Lionel Messi', 'Argentina', ''] },
    2026: { ball: ['Rodri', 'Spain', ''], boot: ['Kylian Mbappé', 'France', '10 goals, his second Golden Boot'], glove: ['Unai Simón', 'Spain', '7 clean sheets'], young: ['Pau Cubarsí', 'Spain', ''], fair: ['Netherlands', 'Netherlands', ''], pof: ['Ferran Torres', 'Spain', 'came off the bench to score the winner in extra time'] }
  } },
'wc-women': {
  list: [
    { id: 'ball', label: 'Golden Ball', icon: '🥇', what: 'Best player of the tournament', since: 1991 },
    { id: 'boot', label: 'Golden Boot', icon: '👟', what: 'Top scorer', since: 1991 },
    { id: 'glove', label: 'Golden Glove', icon: '🧤', what: 'Best goalkeeper', since: 2003 },
    { id: 'young', label: 'Best Young Player', icon: '🌱', what: 'Best player aged 21 or under', since: 2011 },
    { id: 'fair', label: 'Fair Play Trophy', icon: '🤝', what: 'Team with the best disciplinary record', since: 1991 },
    { id: 'pof', label: 'Player of the Final', icon: '⭐', what: 'FIFA\'s player of the match in the final', since: 2015, note: 'Shown for the finals we have confirmed; 2011 and 2023 are still to be added.' }],
  years: {
    1991: { ball: ['Carin Jennings', 'United States', ''], boot: ['Michelle Akers', 'United States', '10 goals'], fair: ['Germany', 'Germany', ''] },
    1995: { ball: ['Hege Riise', 'Norway', ''], boot: ['Ann Kristin Aarønes', 'Norway', '6 goals'], fair: ['Sweden', 'Sweden', ''] },
    1999: { ball: ['Sun Wen', 'China', ''], boot: [['Sun Wen', 'China', '7 goals'], ['Sissi', 'Brazil', '7 goals']], fair: ['China', 'China', ''] },
    2003: { ball: ['Birgit Prinz', 'Germany', ''], boot: ['Birgit Prinz', 'Germany', '7 goals'], glove: ['Silke Rottenberg', 'Germany', ''], fair: ['China', 'China', ''] },
    2007: { ball: ['Marta', 'Brazil', ''], boot: ['Marta', 'Brazil', '7 goals'], glove: ['Nadine Angerer', 'Germany', 'no goals conceded all tournament'], fair: ['Norway', 'Norway', ''] },
    2011: { ball: ['Homare Sawa', 'Japan', ''], boot: ['Homare Sawa', 'Japan', '5 goals'], glove: ['Hope Solo', 'United States', ''], young: ['Caitlin Foord', 'Australia', ''], fair: ['Japan', 'Japan', ''] },
    2015: { ball: ['Carli Lloyd', 'United States', 'hat-trick in the final'], boot: ['Célia Šašić', 'Germany', '6 goals'], glove: ['Hope Solo', 'United States', ''], young: ['Kadeisha Buchanan', 'Canada', ''], fair: ['France', 'France', ''], pof: ['Carli Lloyd', 'United States', 'hat-trick in 16 minutes'] },
    2019: { ball: ['Megan Rapinoe', 'United States', ''], boot: ['Megan Rapinoe', 'United States', '6 goals'], glove: ['Sari van Veenendaal', 'Netherlands', ''], young: ['Giulia Gwinn', 'Germany', ''], fair: ['France', 'France', ''], pof: ['Megan Rapinoe', 'United States', ''] },
    2023: { ball: ['Aitana Bonmatí', 'Spain', ''], boot: ['Hinata Miyazawa', 'Japan', '5 goals'], glove: ['Mary Earps', 'England', ''], young: ['Salma Paralluelo', 'Spain', ''], fair: ['Japan', 'Japan', ''] }
  } },
'nba': {
  list: [
    { id: 'fmvp', label: 'Finals MVP', icon: '🏆', what: 'Bill Russell Trophy, best player in the NBA Finals', since: 1969 },
    { id: 'east', label: 'East finals MVP', icon: '🍀', what: 'Larry Bird Trophy, Eastern Conference finals', since: 2022 },
    { id: 'west', label: 'West finals MVP', icon: '✨', what: 'Magic Johnson Trophy, Western Conference finals', since: 2022 }],
  years: {
    2016: { fmvp: ['LeBron James', 'CLE', ''] }, 2017: { fmvp: ['Kevin Durant', 'GSW', ''] }, 2018: { fmvp: ['Kevin Durant', 'GSW', ''] },
    2019: { fmvp: ['Kawhi Leonard', 'TOR', ''] }, 2020: { fmvp: ['LeBron James', 'LAL', 'with a third different team'] }, 2021: { fmvp: ['Giannis Antetokounmpo', 'MIL', ''] },
    2022: { fmvp: ['Stephen Curry', 'GSW', ''], east: ['Jayson Tatum', 'BOS', ''], west: ['Stephen Curry', 'GSW', ''] },
    2023: { fmvp: ['Nikola Jokić', 'DEN', ''], east: ['Jimmy Butler', 'MIA', ''], west: ['Nikola Jokić', 'DEN', ''] },
    2024: { fmvp: ['Jaylen Brown', 'BOS', ''], east: ['Jaylen Brown', 'BOS', ''], west: ['Luka Dončić', 'DAL', ''] },
    2025: { fmvp: ['Shai Gilgeous-Alexander', 'OKC', ''], east: ['Tyrese Haliburton', 'IND', ''], west: ['Shai Gilgeous-Alexander', 'OKC', ''] },
    2026: { fmvp: ['Jalen Brunson', 'NYK', ''], east: ['Jalen Brunson', 'NYK', '25.5 points a game in a sweep of Cleveland'], west: ['Victor Wembanyama', 'SAS', ''] }
  } },
'mlb': {
  list: [
    { id: 'wsmvp', label: 'World Series MVP', icon: '🏆', what: 'Willie Mays Award, best player in the World Series', since: 1955 },
    { id: 'alcs', label: 'ALCS MVP', icon: '🅰️', what: 'American League Championship Series', since: 1980 },
    { id: 'nlcs', label: 'NLCS MVP', icon: '🅽', what: 'National League Championship Series', since: 1977 }],
  years: {
    2016: { wsmvp: ['Ben Zobrist', 'CHC', ''], alcs: ['Andrew Miller', 'CLE', ''], nlcs: [['Javier Báez', 'CHC', 'shared'], ['Jon Lester', 'CHC', 'shared']] },
    2017: { wsmvp: ['George Springer', 'HOU', ''], alcs: ['Justin Verlander', 'HOU', ''], nlcs: [['Chris Taylor', 'LAD', 'shared'], ['Justin Turner', 'LAD', 'shared']] },
    2018: { wsmvp: ['Steve Pearce', 'BOS', ''], alcs: ['Jackie Bradley Jr.', 'BOS', ''], nlcs: ['Cody Bellinger', 'LAD', ''] },
    2019: { wsmvp: ['Stephen Strasburg', 'WSH', ''], alcs: ['Jose Altuve', 'HOU', ''], nlcs: ['Howie Kendrick', 'WSH', ''] },
    2020: { wsmvp: ['Corey Seager', 'LAD', ''], alcs: ['Randy Arozarena', 'TB', ''], nlcs: ['Corey Seager', 'LAD', ''] },
    2021: { wsmvp: ['Jorge Soler', 'ATL', ''], alcs: ['Yordan Alvarez', 'HOU', ''], nlcs: ['Eddie Rosario', 'ATL', ''] },
    2022: { wsmvp: ['Jeremy Peña', 'HOU', 'the first rookie position player to win it'], alcs: ['Jeremy Peña', 'HOU', ''], nlcs: ['Bryce Harper', 'PHI', ''] },
    2023: { wsmvp: ['Corey Seager', 'TEX', 'his second'], alcs: ['Adolis García', 'TEX', ''], nlcs: ['Ketel Marte', 'ARI', ''] },
    2024: { wsmvp: ['Freddie Freeman', 'LAD', ''], alcs: ['Juan Soto', 'NYY', ''], nlcs: ['Tommy Edman', 'LAD', ''] },
    2025: { wsmvp: ['Yoshinobu Yamamoto', 'LAD', 'won three games, including Game 7'], alcs: ['Vladimir Guerrero Jr.', 'TOR', ''], nlcs: ['Shohei Ohtani', 'LAD', ''] },
    2026: {}
  } },
't20': {
  list: [
    { id: 'pot', label: 'Player of the Tournament', icon: '🏅', what: 'Best player across the whole event', since: 2007 },
    { id: 'pof', label: 'Player of the Final', icon: '🏆', what: 'Best player in the final', since: 2007 },
    { id: 'runs', label: 'Most runs', icon: '🏏', what: 'Top run-scorer', since: 2007 },
    { id: 'wkts', label: 'Most wickets', icon: '🎯', what: 'Top wicket-taker', since: 2007 }],
  years: {
    2007: { pot: ['Shahid Afridi', 'Pakistan', ''], pof: ['Irfan Pathan', 'India', ''], runs: ['Matthew Hayden', 'Australia', '265'], wkts: ['Umar Gul', 'Pakistan', '13'] },
    2009: { pot: ['Tillakaratne Dilshan', 'Sri Lanka', ''], pof: ['Shahid Afridi', 'Pakistan', ''], runs: ['Tillakaratne Dilshan', 'Sri Lanka', '317'], wkts: ['Umar Gul', 'Pakistan', '13'] },
    2010: { pot: ['Kevin Pietersen', 'England', ''], pof: ['Craig Kieswetter', 'England', ''], runs: ['Mahela Jayawardene', 'Sri Lanka', '302'], wkts: ['Dirk Nannes', 'Australia', '14'] },
    2012: { pot: ['Shane Watson', 'Australia', ''], pof: ['Marlon Samuels', 'West Indies', ''], runs: ['Shane Watson', 'Australia', '249'], wkts: ['Ajantha Mendis', 'Sri Lanka', '15'] },
    2014: { pot: ['Virat Kohli', 'India', ''], pof: ['Kumar Sangakkara', 'Sri Lanka', ''], runs: ['Virat Kohli', 'India', '319'], wkts: [['Imran Tahir', 'South Africa', '12'], ['Ahsan Malik', 'Netherlands', '12']] },
    2016: { pot: ['Virat Kohli', 'India', 'his second in a row'], pof: ['Marlon Samuels', 'West Indies', ''], runs: ['Tamim Iqbal', 'Bangladesh', '295'], wkts: ['Mohammad Nabi', 'Afghanistan', '12'] },
    2021: { pot: ['David Warner', 'Australia', ''], pof: ['Mitchell Marsh', 'Australia', ''], runs: ['Babar Azam', 'Pakistan', '303'], wkts: ['Wanindu Hasaranga', 'Sri Lanka', '16'] },
    2022: { pot: ['Sam Curran', 'England', ''], pof: ['Sam Curran', 'England', ''], runs: ['Virat Kohli', 'India', '296'], wkts: ['Wanindu Hasaranga', 'Sri Lanka', '15'] },
    2024: { pot: ['Jasprit Bumrah', 'India', ''], pof: ['Virat Kohli', 'India', ''], runs: ['Rahmanullah Gurbaz', 'Afghanistan', '281'], wkts: [['Arshdeep Singh', 'India', '17'], ['Fazalhaq Farooqi', 'Afghanistan', '17']] },
    2026: { pot: ['Sanju Samson', 'India', '321 runs at a strike rate of 199'], pof: ['Jasprit Bumrah', 'India', '4 for 15'], runs: ['Sahibzada Farhan', 'Pakistan', '383, a T20 World Cup record'], wkts: ['Jasprit Bumrah', 'India', '14'] }
  } },
'ipl': {
  list: [
    { id: 'orange', label: 'Orange Cap', icon: '🟠', what: 'Most runs in the season', since: 2008 },
    { id: 'purple', label: 'Purple Cap', icon: '🟣', what: 'Most wickets in the season', since: 2008 },
    { id: 'mvp', label: 'Most Valuable Player', icon: '🏅', what: 'Player of the season', since: 2008, note: 'Called Man of the Tournament in the early seasons.' },
    { id: 'pof', label: 'Player of the Final', icon: '🏆', what: 'Best player in the final', since: 2008 }],
  years: {
    2008: { orange: ['Shaun Marsh', 'KXIP', '616 runs'], purple: ['Sohail Tanvir', 'RR', '22 wickets'], mvp: ['Shane Watson', 'RR', ''], pof: ['Yusuf Pathan', 'RR', ''] },
    2009: { orange: ['Matthew Hayden', 'CSK', '572 runs'], purple: ['RP Singh', 'DEC', '23 wickets'], mvp: ['Adam Gilchrist', 'DEC', ''], pof: ['Anil Kumble', 'RCB', ''] },
    2010: { orange: ['Sachin Tendulkar', 'MI', '618 runs'], purple: ['Pragyan Ojha', 'DEC', '21 wickets'], mvp: ['Sachin Tendulkar', 'MI', ''], pof: ['Suresh Raina', 'CSK', ''] },
    2011: { orange: ['Chris Gayle', 'RCB', '608 runs'], purple: ['Lasith Malinga', 'MI', '28 wickets'], mvp: ['Chris Gayle', 'RCB', ''], pof: ['Murali Vijay', 'CSK', ''] },
    2012: { orange: ['Chris Gayle', 'RCB', '733 runs'], purple: ['Morné Morkel', 'DD', '25 wickets'], mvp: ['Sunil Narine', 'KKR', ''], pof: ['Manvinder Bisla', 'KKR', ''] },
    2013: { orange: ['Michael Hussey', 'CSK', '733 runs'], purple: ['Dwayne Bravo', 'CSK', '32 wickets'], mvp: ['Shane Watson', 'RR', ''], pof: ['Kieron Pollard', 'MI', ''] },
    2014: { orange: ['Robin Uthappa', 'KKR', '660 runs'], purple: ['Mohit Sharma', 'CSK', '23 wickets'], mvp: ['Glenn Maxwell', 'KXIP', ''], pof: ['Manish Pandey', 'KKR', ''] },
    2015: { orange: ['David Warner', 'SRH', '562 runs'], purple: ['Dwayne Bravo', 'CSK', '26 wickets'], mvp: ['Andre Russell', 'KKR', ''], pof: ['Rohit Sharma', 'MI', ''] },
    2016: { orange: ['Virat Kohli', 'RCB', '973 runs'], purple: ['Bhuvneshwar Kumar', 'SRH', '23 wickets'], mvp: ['Virat Kohli', 'RCB', ''], pof: ['Ben Cutting', 'SRH', ''] },
    2017: { orange: ['David Warner', 'SRH', '641 runs'], purple: ['Bhuvneshwar Kumar', 'SRH', '26 wickets'], mvp: ['Ben Stokes', 'RPS', ''], pof: ['Krunal Pandya', 'MI', ''] },
    2018: { orange: ['Kane Williamson', 'SRH', '735 runs'], purple: ['Andrew Tye', 'KXIP', '24 wickets'], mvp: ['Sunil Narine', 'KKR', ''], pof: ['Shane Watson', 'CSK', ''] },
    2019: { orange: ['David Warner', 'SRH', '692 runs'], purple: ['Imran Tahir', 'CSK', '26 wickets'], mvp: ['Andre Russell', 'KKR', ''], pof: ['Jasprit Bumrah', 'MI', ''] },
    2020: { orange: ['KL Rahul', 'KXIP', '670 runs'], purple: ['Kagiso Rabada', 'DC', '30 wickets'], mvp: ['Jofra Archer', 'RR', ''], pof: ['Trent Boult', 'MI', ''] },
    2021: { orange: ['Ruturaj Gaikwad', 'CSK', '635 runs'], purple: ['Harshal Patel', 'RCB', '32 wickets'], mvp: ['Harshal Patel', 'RCB', ''], pof: ['Faf du Plessis', 'CSK', ''] },
    2022: { orange: ['Jos Buttler', 'RR', '863 runs'], purple: ['Yuzvendra Chahal', 'RR', '27 wickets'], mvp: ['Jos Buttler', 'RR', ''], pof: ['Hardik Pandya', 'GT', ''] },
    2023: { orange: ['Shubman Gill', 'GT', '890 runs'], purple: ['Mohammed Shami', 'GT', '28 wickets'], mvp: ['Shubman Gill', 'GT', ''], pof: ['Devon Conway', 'CSK', ''] },
    2024: { orange: ['Virat Kohli', 'RCB', '741 runs'], purple: ['Harshal Patel', 'PBKS', '24 wickets'], mvp: ['Sunil Narine', 'KKR', 'his third'], pof: ['Mitchell Starc', 'KKR', ''] },
    2025: { orange: ['Sai Sudharsan', 'GT', '759 runs'], purple: ['Prasidh Krishna', 'GT', '25 wickets'], mvp: ['Suryakumar Yadav', 'MI', ''], pof: ['Krunal Pandya', 'RCB', ''] },
    2026: { orange: ['Vaibhav Sooryavanshi', 'RR', '776 runs, aged 15'], purple: ['Kagiso Rabada', 'GT', '29 wickets'], mvp: ['Vaibhav Sooryavanshi', 'RR', 'also Emerging Player of the Season'], pof: ['Virat Kohli', 'RCB', ''] }
  } }
};

// NFL: generated from the open nflverse games file (github.com/nflverse/nfldata), which is complete through Super Bowl LX.
// The year is the year the Super Bowl was played (the season before). Team codes are explained in brackets.js (NFL_TEAMS).
BRACKETS['nfl'] = [
  {"year": 2016, "rounds": [["Wild card round", ["KC|HOU|30–0", "PIT|CIN|18–16", "SEA|MIN|10–9", "GB|WAS|35–18"]], ["Divisional round", ["NE|KC|27–20", "ARI|GB|26–20|OT", "CAR|SEA|31–24", "DEN|PIT|23–16"]], ["Conference championships", ["DEN|NE|20–18", "CAR|ARI|49–15"]], ["Super Bowl 50", ["DEN|CAR|24–10"]]], "note": "Denver's defence beat Carolina in Super Bowl 50, Peyton Manning's last game."},
  {"year": 2017, "rounds": [["Wild card round", ["HOU|OAK|27–14", "SEA|DET|26–6", "PIT|MIA|30–12", "GB|NYG|38–13"]], ["Divisional round", ["ATL|SEA|36–20", "NE|HOU|34–16", "GB|DAL|34–31", "PIT|KC|18–16"]], ["Conference championships", ["ATL|GB|44–21", "NE|PIT|36–17"]], ["Super Bowl LI", ["NE|ATL|34–28|OT"]]], "note": "New England came back from 28–3 down to win the first Super Bowl decided in overtime."},
  {"year": 2018, "rounds": [["Wild card round", ["TEN|KC|22–21", "ATL|LAR|26–13", "JAX|BUF|10–3", "NO|CAR|31–26"]], ["Divisional round", ["PHI|ATL|15–10", "NE|TEN|35–14", "JAX|PIT|45–42", "MIN|NO|29–24"]], ["Conference championships", ["NE|JAX|24–20", "PHI|MIN|38–7"]], ["Super Bowl LII", ["PHI|NE|41–33"]]], "note": "Philadelphia's first Super Bowl win, with backup quarterback Nick Foles."},
  {"year": 2019, "rounds": [["Wild card round", ["IND|HOU|21–7", "DAL|SEA|24–22", "LAC|BAL|23–17", "PHI|CHI|16–15"]], ["Divisional round", ["KC|IND|31–13", "LAR|DAL|30–22", "NE|LAC|41–28", "NO|PHI|20–14"]], ["Conference championships", ["LAR|NO|26–23|OT", "NE|KC|37–31|OT"]], ["Super Bowl LIII", ["NE|LAR|13–3"]]]},
  {"year": 2020, "rounds": [["Wild card round", ["HOU|BUF|22–19|OT", "TEN|NE|20–13", "MIN|NO|26–20|OT", "SEA|PHI|17–9"]], ["Divisional round", ["SF|MIN|27–10", "TEN|BAL|28–12", "KC|HOU|51–31", "GB|SEA|28–23"]], ["Conference championships", ["KC|TEN|35–24", "SF|GB|37–20"]], ["Super Bowl LIV", ["KC|SF|31–20"]]]},
  {"year": 2021, "rounds": [["Wild card round", ["BUF|IND|27–24", "LAR|SEA|30–20", "TB|WAS|31–23", "BAL|TEN|20–13", "NO|CHI|21–9", "CLE|PIT|48–37"]], ["Divisional round", ["GB|LAR|32–18", "BUF|BAL|17–3", "KC|CLE|22–17", "TB|NO|30–20"]], ["Conference championships", ["TB|GB|31–26", "KC|BUF|38–24"]], ["Super Bowl LV", ["TB|KC|31–9"]]], "note": "The first season with 14 playoff teams, so only the top seed in each conference skipped the wild card round. Tampa Bay became the first team to win a Super Bowl in its home stadium."},
  {"year": 2022, "rounds": [["Wild card round", ["CIN|LV|26–19", "BUF|NE|47–17", "TB|PHI|31–15", "SF|DAL|23–17", "KC|PIT|42–21", "LAR|ARI|34–11"]], ["Divisional round", ["CIN|TEN|19–16", "SF|GB|13–10", "LAR|TB|30–27", "KC|BUF|42–36|OT"]], ["Conference championships", ["CIN|KC|27–24|OT", "LAR|SF|20–17"]], ["Super Bowl LVI", ["LAR|CIN|23–20"]]]},
  {"year": 2023, "rounds": [["Wild card round", ["SF|SEA|41–23", "JAX|LAC|31–30", "BUF|MIA|34–31", "NYG|MIN|31–24", "CIN|BAL|24–17", "DAL|TB|31–14"]], ["Divisional round", ["KC|JAX|27–20", "PHI|NYG|38–7", "CIN|BUF|27–10", "SF|DAL|19–12"]], ["Conference championships", ["PHI|SF|31–7", "KC|CIN|23–20"]], ["Super Bowl LVII", ["KC|PHI|38–35"]]], "note": "Kansas City beat Philadelphia in the first Super Bowl with two Black starting quarterbacks."},
  {"year": 2024, "rounds": [["Wild card round", ["HOU|CLE|45–14", "KC|MIA|26–7", "GB|DAL|48–32", "DET|LAR|24–23", "BUF|PIT|31–17", "TB|PHI|32–9"]], ["Divisional round", ["BAL|HOU|34–10", "SF|GB|24–21", "DET|TB|31–23", "KC|BUF|27–24"]], ["Conference championships", ["KC|BAL|17–10", "SF|DET|34–31"]], ["Super Bowl LVIII", ["KC|SF|25–22|OT"]]], "note": "Kansas City won in overtime to become the first back-to-back champions in almost 20 years."},
  {"year": 2025, "rounds": [["Wild card round", ["HOU|LAC|32–12", "BAL|PIT|28–14", "BUF|DEN|31–7", "PHI|GB|22–10", "WAS|TB|23–20", "LAR|MIN|27–9"]], ["Divisional round", ["KC|HOU|23–14", "WAS|DET|45–31", "PHI|LAR|28–22", "BUF|BAL|27–25"]], ["Conference championships", ["PHI|WAS|55–23", "KC|BUF|32–29"]], ["Super Bowl LIX", ["PHI|KC|40–22"]]]},
  {"year": 2026, "rounds": [["Wild card round", ["LAR|CAR|34–31", "CHI|GB|31–27", "BUF|JAX|27–24", "SF|PHI|23–19", "NE|LAC|16–3", "HOU|PIT|30–6"]], ["Divisional round", ["DEN|BUF|33–30|OT", "SEA|SF|41–6", "NE|HOU|28–16", "LAR|CHI|20–17|OT"]], ["Conference championships", ["NE|DEN|10–7", "SEA|LAR|31–27"]], ["Super Bowl LX", ["SEA|NE|29–13"]]], "note": "Seattle won without committing a single turnover in the whole postseason, and kicker Jason Myers set a Super Bowl record with five field goals."},
];

// NHL: Stanley Cup playoffs, four best-of-seven rounds. finals = every game of the Stanley Cup Final, winner first.
// 2026 checked against Hockey-Reference and NHL.com (October 2026).
BRACKETS['nhl'] = [
  { year: 2016, rounds: [
    ['First round', ['WSH|PHI|4–2', 'PIT|NYR|4–1', 'TBL|DET|4–1', 'NYI|FLA|4–2', 'DAL|MIN|4–2', 'STL|CHI|4–3', 'SJS|LAK|4–1', 'NSH|ANA|4–3']],
    ['Second round', ['PIT|WSH|4–2', 'TBL|NYI|4–1', 'STL|DAL|4–3', 'SJS|NSH|4–3']],
    ['Conference finals', ['PIT|TBL|4–3', 'SJS|STL|4–2']],
    ['Stanley Cup Final', ['PIT|SJS|4–2']]],
    finals: ['PIT 3–2', 'PIT 2–1 OT', 'SJS 3–2 OT', 'PIT 3–1', 'SJS 4–2', 'PIT 3–1'] },
  { year: 2017, rounds: [
    ['First round', ['WSH|TOR|4–2', 'PIT|CBJ|4–1', 'OTT|BOS|4–2', 'NYR|MTL|4–2', 'NSH|CHI|4–0', 'STL|MIN|4–1', 'ANA|CGY|4–0', 'EDM|SJS|4–2']],
    ['Second round', ['PIT|WSH|4–3', 'OTT|NYR|4–2', 'NSH|STL|4–2', 'ANA|EDM|4–3']],
    ['Conference finals', ['PIT|OTT|4–3', 'NSH|ANA|4–2']],
    ['Stanley Cup Final', ['PIT|NSH|4–2']]],
    finals: ['PIT 5–3', 'PIT 4–1', 'NSH 5–1', 'NSH 4–1', 'PIT 6–0', 'PIT 2–0'],
    note: 'Pittsburgh became the first team to win back-to-back Cups since Detroit in 1997 and 1998.' },
  { year: 2018, rounds: [
    ['First round', ['TBL|NJD|4–1', 'BOS|TOR|4–3', 'WSH|CBJ|4–2', 'PIT|PHI|4–2', 'NSH|COL|4–2', 'WPG|MIN|4–1', 'VGK|LAK|4–0', 'SJS|ANA|4–0']],
    ['Second round', ['TBL|BOS|4–1', 'WSH|PIT|4–2', 'WPG|NSH|4–3', 'VGK|SJS|4–2']],
    ['Conference finals', ['WSH|TBL|4–3', 'VGK|WPG|4–1']],
    ['Stanley Cup Final', ['WSH|VGK|4–1']]],
    finals: ['VGK 6–4', 'WSH 3–2', 'WSH 3–1', 'WSH 6–2', 'WSH 4–3'],
    note: 'Washington\'s first Cup. Vegas reached the Final in its very first season.' },
  { year: 2019, rounds: [
    ['First round', ['CBJ|TBL|4–0', 'BOS|TOR|4–3', 'NYI|PIT|4–0', 'CAR|WSH|4–3', 'DAL|NSH|4–2', 'STL|WPG|4–2', 'SJS|VGK|4–3', 'COL|CGY|4–1']],
    ['Second round', ['BOS|CBJ|4–2', 'CAR|NYI|4–0', 'STL|DAL|4–3', 'SJS|COL|4–3']],
    ['Conference finals', ['BOS|CAR|4–0', 'STL|SJS|4–2']],
    ['Stanley Cup Final', ['STL|BOS|4–3']]],
    finals: ['BOS 4–2', 'STL 3–2 OT', 'BOS 7–2', 'STL 4–2', 'STL 2–1', 'BOS 5–1', 'STL 4–1'],
    note: 'St. Louis won its first Cup after being last in the whole league in early January.' },
  { year: 2020, rounds: [
    ['First round', ['TBL|CBJ|4–1', 'BOS|CAR|4–1', 'PHI|MTL|4–2', 'NYI|WSH|4–1', 'VGK|CHI|4–1', 'COL|ARI|4–1', 'DAL|CGY|4–2', 'VAN|STL|4–2']],
    ['Second round', ['TBL|BOS|4–1', 'NYI|PHI|4–3', 'VGK|VAN|4–3', 'DAL|COL|4–3']],
    ['Conference finals', ['TBL|NYI|4–2', 'DAL|VGK|4–1']],
    ['Stanley Cup Final', ['TBL|DAL|4–2']]],
    finals: ['DAL 4–1', 'TBL 3–2', 'TBL 5–2', 'TBL 5–4 OT', 'DAL 3–2 2OT', 'TBL 2–0'],
    note: 'Played in "bubbles" in Toronto and Edmonton because of the pandemic, after a qualifying round that is not shown here.' },
  { year: 2021, rounds: [
    ['First round', ['CAR|NSH|4–2', 'TBL|FLA|4–2', 'NYI|PIT|4–2', 'BOS|WSH|4–1', 'COL|STL|4–0', 'VGK|MIN|4–3', 'MTL|TOR|4–3', 'WPG|EDM|4–0']],
    ['Second round', ['TBL|CAR|4–1', 'NYI|BOS|4–2', 'VGK|COL|4–2', 'MTL|WPG|4–0']],
    ['Semi-finals', ['TBL|NYI|4–3', 'MTL|VGK|4–2']],
    ['Stanley Cup Final', ['TBL|MTL|4–1']]],
    finals: ['TBL 5–1', 'TBL 3–1', 'TBL 6–3', 'MTL 3–2 OT', 'TBL 1–0'],
    note: 'Teams played in four realigned divisions this season because of border closures, so the bracket is grouped by division, not conference.' },
  { year: 2022, rounds: [
    ['First round', ['FLA|WSH|4–2', 'TBL|TOR|4–3', 'CAR|BOS|4–3', 'NYR|PIT|4–3', 'COL|NSH|4–0', 'STL|MIN|4–2', 'CGY|DAL|4–3', 'EDM|LAK|4–3']],
    ['Second round', ['TBL|FLA|4–0', 'NYR|CAR|4–3', 'COL|STL|4–2', 'EDM|CGY|4–1']],
    ['Conference finals', ['TBL|NYR|4–2', 'COL|EDM|4–0']],
    ['Stanley Cup Final', ['COL|TBL|4–2']]],
    finals: ['COL 4–3 OT', 'COL 7–0', 'TBL 6–2', 'COL 3–2 OT', 'TBL 3–2', 'COL 2–1'] },
  { year: 2023, rounds: [
    ['First round', ['FLA|BOS|4–3', 'TOR|TBL|4–2', 'CAR|NYI|4–2', 'NJD|NYR|4–3', 'VGK|WPG|4–1', 'EDM|LAK|4–2', 'DAL|MIN|4–2', 'SEA|COL|4–3']],
    ['Second round', ['FLA|TOR|4–1', 'CAR|NJD|4–1', 'VGK|EDM|4–2', 'DAL|SEA|4–3']],
    ['Conference finals', ['FLA|CAR|4–0', 'VGK|DAL|4–2']],
    ['Stanley Cup Final', ['VGK|FLA|4–1']]],
    finals: ['VGK 5–2', 'VGK 7–2', 'FLA 3–2 OT', 'VGK 3–2', 'VGK 9–3'],
    note: 'Vegas won the Cup in only its sixth season. Florida had knocked out Boston, which had just set the record for most regular-season wins.' },
  { year: 2024, rounds: [
    ['First round', ['FLA|TBL|4–1', 'BOS|TOR|4–3', 'NYR|WSH|4–0', 'CAR|NYI|4–1', 'DAL|VGK|4–3', 'COL|WPG|4–1', 'VAN|NSH|4–2', 'EDM|LAK|4–1']],
    ['Second round', ['FLA|BOS|4–2', 'NYR|CAR|4–2', 'DAL|COL|4–2', 'EDM|VAN|4–3']],
    ['Conference finals', ['FLA|NYR|4–2', 'EDM|DAL|4–2']],
    ['Stanley Cup Final', ['FLA|EDM|4–3']]],
    finals: ['FLA 3–0', 'FLA 4–1', 'FLA 4–3', 'EDM 8–1', 'EDM 5–3', 'EDM 5–1', 'FLA 2–1'],
    note: 'Edmonton came back from 3–0 down to force a Game 7, which Florida won for its first Cup.' },
  { year: 2025, rounds: [
    ['First round', ['TOR|OTT|4–2', 'FLA|TBL|4–1', 'WSH|MTL|4–1', 'CAR|NJD|4–1', 'WPG|STL|4–3', 'DAL|COL|4–3', 'VGK|MIN|4–2', 'EDM|LAK|4–2']],
    ['Second round', ['FLA|TOR|4–3', 'CAR|WSH|4–1', 'DAL|WPG|4–2', 'EDM|VGK|4–1']],
    ['Conference finals', ['FLA|CAR|4–1', 'EDM|DAL|4–1']],
    ['Stanley Cup Final', ['FLA|EDM|4–2']]],
    finals: ['EDM 4–3 OT', 'FLA 5–4 2OT', 'FLA 6–1', 'EDM 5–4 OT', 'FLA 5–2', 'FLA 5–1'],
    note: 'A rematch of the 2024 Final, and Florida won again to go back to back.' },
  { year: 2026, rounds: [
    ['First round', ['MTL|TBL|4–3', 'BUF|BOS|4–2', 'CAR|OTT|4–0', 'PHI|PIT|4–2', 'ANA|EDM|4–2', 'VGK|UTA|4–2', 'MIN|DAL|4–2', 'COL|LAK|4–0']],
    ['Second round', ['MTL|BUF|4–3', 'CAR|PHI|4–0', 'VGK|ANA|4–2', 'COL|MIN|4–1']],
    ['Conference finals', ['CAR|MTL|4–1', 'VGK|COL|4–0']],
    ['Stanley Cup Final', ['CAR|VGK|4–2']]],
    finals: ['VGK 5–4', 'CAR 4–3 OT', 'VGK 5–4 2OT', 'CAR 5–3', 'CAR 4–2', 'CAR 3–0'],
    note: 'Carolina won its second Cup, and first since 2006, going 16–3 through the playoffs.' }
];

BRACKET_AWARDS['nfl'] = {
  list: [{ id: 'sbmvp', label: 'Super Bowl MVP', icon: '🏈', what: 'Pete Rozelle Trophy, best player in the Super Bowl', since: 1967 }],
  years: {
    2016: { sbmvp: ['Von Miller', 'DEN', 'a linebacker'] }, 2017: { sbmvp: ['Tom Brady', 'NE', 'his fourth'] }, 2018: { sbmvp: ['Nick Foles', 'PHI', ''] },
    2019: { sbmvp: ['Julian Edelman', 'NE', ''] }, 2020: { sbmvp: ['Patrick Mahomes', 'KC', ''] }, 2021: { sbmvp: ['Tom Brady', 'TB', 'his fifth, a record'] },
    2022: { sbmvp: ['Cooper Kupp', 'LAR', ''] }, 2023: { sbmvp: ['Patrick Mahomes', 'KC', ''] }, 2024: { sbmvp: ['Patrick Mahomes', 'KC', 'his third'] },
    2025: { sbmvp: ['Jalen Hurts', 'PHI', ''] }, 2026: { sbmvp: ['Kenneth Walker III', 'SEA', '135 rushing yards; the first running back to win it since 1998'] }
  } };
BRACKET_AWARDS['nhl'] = {
  list: [{ id: 'conn', label: 'Conn Smythe Trophy', icon: '🏒', what: 'Most valuable player of the whole playoffs', since: 1965, note: 'Voted for the whole postseason, so it can go to a player on the losing finalist.' }],
  years: {
    2016: { conn: ['Sidney Crosby', 'PIT', ''] }, 2017: { conn: ['Sidney Crosby', 'PIT', 'his second in a row'] }, 2018: { conn: ['Alex Ovechkin', 'WSH', ''] },
    2019: { conn: ['Ryan O\'Reilly', 'STL', ''] }, 2020: { conn: ['Victor Hedman', 'TBL', ''] }, 2021: { conn: ['Andrei Vasilevskiy', 'TBL', ''] },
    2022: { conn: ['Cale Makar', 'COL', ''] }, 2023: { conn: ['Jonathan Marchessault', 'VGK', ''] },
    2024: { conn: ['Connor McDavid', 'EDM', 'for the losing team, only the sixth time'] }, 2025: { conn: ['Sam Bennett', 'FLA', ''] },
    2026: { conn: ['Jordan Staal', 'CAR', '8 goals, 6 of them in the Final'] }
  } };

// The Premier League is a round-robin league, not a knockout cup. No fabricated playoff bracket.
BRACKETS['premier-league'] = [{year:2026, rounds:[], note:'2026/27 season: full final table not yet available. This panel links to the 20 club profiles; standings will be added only when verified.'}];
