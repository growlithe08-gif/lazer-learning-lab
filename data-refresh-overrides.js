/* DATA REFRESH OVERRIDES: the one file you edit to put a fresh result on the site before the open datasets catch up.
   Every entry here is applied once, in the browser, on top of the generated F1 data (F1 Databank: calendar, race pages, circuit pages,
   driver and team career totals, champion lines, standings tables). When the next dataset refresh (scripts/refresh_results.py f1 --download)
   already contains a race, its override entry is ignored automatically, so you can leave it or delete it.
   Names are F1DB ids, the same text you see after the # in a profile link: f1.html#db/d/lando-norris -> "lando-norris", #c/mclaren -> "mclaren".

   Currently applied: the 2026 Abu Dhabi Grand Prix (round 23, 6 December 2026), final 2026 standings after the post-race Norris 5-second penalty. Sources: RaceFans, Crash.net, PlanetF1, Sports Illustrated and formulaonehistory.com, read 7 December 2026.

   Check the file with:  python3 qa/check-overrides.py
*/
window.LLL_OVERRIDES = {
  asOf: '7 December 2026: Abu Dhabi GP and final 2026 standings',
  f1: {
    races: [
      { year: 2026, round: 23, winner: 'max-verstappen', team: 'red-bull', pole: 'isack-hadjar', second: 'oscar-piastri', third: 'kimi-antonelli', laps: 58 }
    ],
    champions: {
      2026: { driver: 'kimi-antonelli', points: 442, constructor: 'mercedes', constructorPoints: 736 }
    },
    standings: {
      2026: { drivers: [
        { driver: 'kimi-antonelli', team: 'mercedes', points: 442, wins: 10 },
        { driver: 'max-verstappen', team: 'red-bull', points: 341, wins: 5 },
        { driver: 'george-russell', team: 'mercedes', points: 294, wins: 3 },
        { driver: 'lando-norris', team: 'mclaren', points: 284, wins: 3 },
        { driver: 'lewis-hamilton', team: 'ferrari', points: 283, wins: 1 },
        { driver: 'charles-leclerc', team: 'ferrari', points: 262, wins: 1 },
        { driver: 'oscar-piastri', team: 'mclaren', points: 200, wins: 0 },
        { driver: 'isack-hadjar', team: 'red-bull', points: 130, wins: 0 },
        { driver: 'liam-lawson', team: 'racing-bulls', points: 91, wins: 0 },
        { driver: 'pierre-gasly', team: 'alpine', points: 54, wins: 0 },
        { driver: 'arvid-lindblad', team: 'racing-bulls', points: 38, wins: 0 },
        { driver: 'franco-colapinto', team: 'alpine', points: 35, wins: 0 },
        { driver: 'oliver-bearman', team: 'haas', points: 24, wins: 0 },
        { driver: 'gabriel-bortoleto', team: 'audi', points: 15, wins: 0 },
        { driver: 'nico-hulkenberg', team: 'audi', points: 14, wins: 0 },
        { driver: 'carlos-sainz-jr', team: 'williams', points: 11, wins: 0 },
        { driver: 'esteban-ocon', team: 'haas', points: 7, wins: 0 },
        { driver: 'fernando-alonso', team: 'aston-martin', points: 7, wins: 0 },
        { driver: 'alexander-albon', team: 'williams', points: 5, wins: 0 },
        { driver: 'yuki-tsunoda', team: 'racing-bulls', points: 1, wins: 0 },
        { driver: 'ryo-hirakawa', team: 'haas', points: 1, wins: 0 },
        { driver: 'lance-stroll', team: 'aston-martin', points: 0, wins: 0 },
        { driver: 'valtteri-bottas', team: 'cadillac', points: 0, wins: 0 },
        { driver: 'sergio-perez', team: 'cadillac', points: 0, wins: 0 },
        { driver: 'rafael-camara', team: 'haas', points: 0, wins: 0 }
      ], constructors: [
        { team: 'mercedes', points: 734, wins: 13 },
        { team: 'ferrari', points: 545, wins: 2 },
        { team: 'red-bull', points: 485, wins: 5 },
        { team: 'mclaren', points: 484, wins: 3 },
        { team: 'racing-bulls', points: 116, wins: 0 },
        { team: 'alpine', points: 89, wins: 0 },
        { team: 'haas', points: 32, wins: 0 },
        { team: 'audi', points: 29, wins: 0 },
        { team: 'williams', points: 16, wins: 0 },
        { team: 'aston-martin', points: 7, wins: 0 },
        { team: 'cadillac', points: 0, wins: 0 }
      ] }
    }
  }
};
