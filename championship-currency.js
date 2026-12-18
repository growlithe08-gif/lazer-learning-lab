/* Championship results currency — 23 November 2026
   How to add a NEW championship (follow Premier League + NBA):
   1. Teams: array of {name, id} like PL_CLUBS — membership only, no invented clubs.
   2. Lineups/rosters: object id → string[] of verified player names only (PL_ROSTERS). Empty/omit if unverified.
   3. Champions history: year/champion/runnerUp/mvp like NBA_CHAMPIONS.
   4. Knockouts: BRACKETS entries WINNER|LOSER|score or series (see brackets-data.js header).
   5. Standings (league): pos, team, p,w,d,l,gf,ga,gd,pts with asOf date.
   Never invent players, scores, or sponsors.
*/
window.LLL_CHAMPIONSHIP_CURRENCY = {
  asOf: "2026-11-23",
  items: [
    { id:"f1", label:"Formula 1 2026", through:"Abu Dhabi GP, 6 Dec 2026 (round 23/23)", status:"complete", note:"Kimi Antonelli is the 2026 World Drivers' Champion (442 pts) and Mercedes won the constructors' title (734). Max Verstappen won the Abu Dhabi finale." },
    { id:"nba", label:"NBA", through:"2026 Finals", status:"complete", note:"New York Knicks def. San Antonio Spurs 4–1; Finals MVP Jalen Brunson. Bracket in brackets-data.js." },
    { id:"mlb", label:"MLB World Series", through:"2026", status:"complete", note:"Milwaukee Brewers champions (sports-data-2 meta)." },
    { id:"premier-league", label:"Premier League 2026/27", through:"Matchweek 14, 7 Dec 2026", status:"in-season", note:"Standings in pl-standings-2026-27.js; clubs/rosters in football-clubs.js." },
    { id:"motogp", label:"MotoGP 2026", through:"Portuguese GP, 22 Nov 2026", status:"title-decided", note:"Marc Márquez champion (8th premier-class title). Rounds after Portugal, if any, not yet checked." },
    { id:"tdf", label:"Tour de France", through:"2026", status:"complete", note:"See TDF_WINNERS in sports-data-2." },
    { id:"t20", label:"Men's T20 World Cup", through:"2026", status:"complete", note:"brackets-data + sports-data-2." },
    { id:"ipl", label:"IPL", through:"2026", status:"complete", note:"IPL_CHAMPIONS in sports-data-2." },
    { id:"wc-men", label:"FIFA World Cup", through:"2026", status:"see-brackets", note:"wc-men brackets include 2026 where archived." },
    { id:"nfl", label:"NFL / Super Bowl", through:"archived seasons in brackets", status:"seasonal", note:"Playoff brackets in brackets-data.js." },
    { id:"nhl", label:"Stanley Cup", through:"archived seasons in brackets", status:"seasonal", note:"Playoff brackets in brackets-data.js." }
  ],
  newChampionshipTemplate: {
    teams: "PL_CLUBS style — [{name,id}, ...] for the season membership",
    lineups: "PL_ROSTERS style — { [id]: [player names verified only] }",
    results: "League table or NBA_CHAMPIONS-style year rows",
    brackets: "BRACKETS[id] seasons with WINNER|LOSER|score"
  }
};
