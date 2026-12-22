/* Team facts for the full-screen team profile (lll-team-profile.js).
   founded  = the year the club or franchise itself records as its founding (merged or renamed clubs: see note).
   city / venue for NFL, NBA, MLB and the Premier League come from LEAGUE_VENUES (sports-leagues-data.js);
   the four continental leagues carry their own city and ground here.
   Anything not listed here reads "Not in the team file" in the profile; nothing is estimated. */
(function () {
  'use strict';
  var T = {
    /* Premier League 2026/27 */
    pl: {
      'Arsenal': [1886], 'Aston Villa': [1874], 'AFC Bournemouth': [1899], 'Brentford': [1889], 'Brighton & Hove Albion': [1901],
      'Chelsea': [1905], 'Coventry City': [1883], 'Crystal Palace': [1905, '', '', 'Current club formed in 1905; an earlier Crystal Palace club dates from 1861.'], 'Everton': [1878],
      'Fulham': [1879], 'Hull City': [1904], 'Ipswich Town': [1878], 'Leeds United': [1919], 'Liverpool': [1892],
      'Manchester City': [1880, '', '', 'Founded as St. Mark\'s (West Gorton) in 1880; renamed Manchester City in 1894.'], 'Manchester United': [1878, '', '', 'Founded as Newton Heath LYR in 1878; renamed Manchester United in 1902.'],
      'Newcastle United': [1892], 'Nottingham Forest': [1865], 'Sunderland': [1879], 'Tottenham Hotspur': [1882],
      /* former champions and runners-up shown in the title table */
      'Blackburn Rovers': [1875, 'Blackburn', 'Ewood Park'], 'Leicester City': [1884, 'Leicester', 'King Power Stadium']
    },
    /* NFL: franchise founding years */
    nfl: {
      'Arizona Cardinals': [1898], 'Atlanta Falcons': [1965], 'Baltimore Ravens': [1996], 'Buffalo Bills': [1960], 'Carolina Panthers': [1993],
      'Chicago Bears': [1919], 'Cincinnati Bengals': [1966], 'Cleveland Browns': [1944], 'Dallas Cowboys': [1960], 'Denver Broncos': [1960],
      'Detroit Lions': [1930], 'Green Bay Packers': [1919], 'Houston Texans': [1999], 'Indianapolis Colts': [1953], 'Jacksonville Jaguars': [1993],
      'Kansas City Chiefs': [1960], 'Las Vegas Raiders': [1960], 'Los Angeles Chargers': [1960], 'Los Angeles Rams': [1936], 'Miami Dolphins': [1965],
      'Minnesota Vikings': [1960], 'New England Patriots': [1959], 'New Orleans Saints': [1966], 'New York Giants': [1925], 'New York Jets': [1959],
      'Philadelphia Eagles': [1933], 'Pittsburgh Steelers': [1933], 'San Francisco 49ers': [1946], 'Seattle Seahawks': [1974], 'Tampa Bay Buccaneers': [1974],
      'Tennessee Titans': [1959], 'Washington Commanders': [1932]
    },
    nba: {
      'Atlanta Hawks': [1946], 'Boston Celtics': [1946], 'Brooklyn Nets': [1967], 'Charlotte Hornets': [1988], 'Chicago Bulls': [1966],
      'Cleveland Cavaliers': [1970], 'Dallas Mavericks': [1980], 'Denver Nuggets': [1967], 'Detroit Pistons': [1941], 'Golden State Warriors': [1946],
      'Houston Rockets': [1967], 'Indiana Pacers': [1967], 'Los Angeles Clippers': [1970], 'Los Angeles Lakers': [1947], 'Memphis Grizzlies': [1995],
      'Miami Heat': [1988], 'Milwaukee Bucks': [1968], 'Minnesota Timberwolves': [1989], 'New Orleans Pelicans': [2002], 'New York Knicks': [1946],
      'Oklahoma City Thunder': [1967], 'Orlando Magic': [1989], 'Philadelphia 76ers': [1946], 'Phoenix Suns': [1968], 'Portland Trail Blazers': [1970],
      'Sacramento Kings': [1923], 'San Antonio Spurs': [1967], 'Toronto Raptors': [1995], 'Utah Jazz': [1974], 'Washington Wizards': [1961]
    },
    mlb: {
      'Arizona Diamondbacks': [1998], 'Athletics': [1901], 'Atlanta Braves': [1871], 'Baltimore Orioles': [1901], 'Boston Red Sox': [1901],
      'Chicago Cubs': [1876], 'Chicago White Sox': [1901], 'Cincinnati Reds': [1881], 'Cleveland Guardians': [1901], 'Colorado Rockies': [1993],
      'Detroit Tigers': [1894], 'Houston Astros': [1962], 'Kansas City Royals': [1969], 'Los Angeles Angels': [1961], 'Los Angeles Dodgers': [1883],
      'Miami Marlins': [1993], 'Milwaukee Brewers': [1969], 'Minnesota Twins': [1901], 'New York Mets': [1962], 'New York Yankees': [1901],
      'Philadelphia Phillies': [1883], 'Pittsburgh Pirates': [1881], 'San Diego Padres': [1969], 'San Francisco Giants': [1883], 'Seattle Mariners': [1977],
      'St. Louis Cardinals': [1882], 'Tampa Bay Rays': [1995], 'Texas Rangers': [1961], 'Toronto Blue Jays': [1976], 'Washington Nationals': [1969]
    },
    /* [founded, city, ground] */
    laliga: {
      'Athletic Club': [1898, 'Bilbao', 'San Mamés'], 'Atlético Madrid': [1903, 'Madrid', 'Riyadh Air Metropolitano'], 'Barcelona': [1899, 'Barcelona', 'Spotify Camp Nou'],
      'Celta Vigo': [1923, 'Vigo', 'Abanca-Balaídos'], 'Deportivo Alavés': [1921, 'Vitoria-Gasteiz', 'Mendizorrotza'], 'Deportivo La Coruña': [1906, 'A Coruña', 'Riazor'],
      'Elche': [1923, 'Elche', 'Estadio Manuel Martínez Valero'], 'Espanyol': [1900, 'Cornellà de Llobregat', 'RCDE Stadium'], 'Getafe': [1983, 'Getafe', 'Coliseum'],
      'Levante': [1909, 'Valencia', 'Ciutat de València'], 'Málaga': [1948, 'Málaga', 'La Rosaleda'], 'Osasuna': [1920, 'Pamplona', 'El Sadar'],
      'Racing Santander': [1913, 'Santander', 'El Sardinero'], 'Rayo Vallecano': [1924, 'Madrid', 'Estadio de Vallecas'], 'Real Betis': [1907, 'Seville', 'Benito Villamarín'],
      'Real Madrid': [1902, 'Madrid', 'Santiago Bernabéu'], 'Real Sociedad': [1909, 'San Sebastián', 'Reale Arena'], 'Sevilla': [1890, 'Seville', 'Ramón Sánchez-Pizjuán'],
      'Valencia': [1919, 'Valencia', 'Mestalla'], 'Villarreal': [1923, 'Villarreal', 'Estadio de la Cerámica']
    },
    bundesliga: {
      '1. FC Köln': [1948, 'Cologne', 'RheinEnergieStadion'], '1. FC Union Berlin': [1966, 'Berlin', 'Stadion An der Alten Försterei'], '1. FSV Mainz 05': [1905, 'Mainz', 'Mewa Arena'],
      'Bayer 04 Leverkusen': [1904, 'Leverkusen', 'BayArena'], 'Bayern Munich': [1900, 'Munich', 'Allianz Arena'], 'Borussia Dortmund': [1909, 'Dortmund', 'Signal Iduna Park'],
      'Borussia Mönchengladbach': [1900, 'Mönchengladbach', 'Borussia-Park'], 'Eintracht Frankfurt': [1899, 'Frankfurt', 'Deutsche Bank Park'], 'FC Augsburg': [1907, 'Augsburg', 'WWK Arena'],
      'FC Schalke 04': [1904, 'Gelsenkirchen', 'Veltins-Arena'], 'Hamburger SV': [1887, 'Hamburg', 'Volksparkstadion', 'Traces its founding to SC Germania in 1887; the present club was formed in 1919.'],
      'RB Leipzig': [2009, 'Leipzig', 'Red Bull Arena'], 'SC Freiburg': [1904, 'Freiburg', 'Europa-Park Stadion'], 'SC Paderborn 07': [1907, 'Paderborn', 'Home Deluxe Arena'],
      'SV Elversberg': [1907, 'Spiesen-Elversberg', 'Ursapharm-Arena an der Kaiserlinde'], 'SV Werder Bremen': [1899, 'Bremen', 'Weserstadion'], 'TSG Hoffenheim': [1899, 'Sinsheim', 'PreZero Arena'],
      'VfB Stuttgart': [1893, 'Stuttgart', 'MHPArena']
    },
    seriea: {
      'Atalanta': [1907, 'Bergamo', 'Gewiss Stadium'], 'Bologna': [1909, 'Bologna', 'Stadio Renato Dall\'Ara'], 'Cagliari': [1920, 'Cagliari', 'Unipol Domus'],
      'Como': [1907, 'Como', 'Stadio Giuseppe Sinigaglia'], 'Fiorentina': [1926, 'Florence', 'Stadio Artemio Franchi'], 'Frosinone': [1928, 'Frosinone', 'Stadio Benito Stirpe'],
      'Genoa': [1893, 'Genoa', 'Stadio Luigi Ferraris'], 'Inter': [1908, 'Milan', 'San Siro (Stadio Giuseppe Meazza)'], 'Juventus': [1897, 'Turin', 'Allianz Stadium'],
      'Lazio': [1900, 'Rome', 'Stadio Olimpico'], 'Lecce': [1908, 'Lecce', 'Stadio Via del Mare'], 'Milan': [1899, 'Milan', 'San Siro (Stadio Giuseppe Meazza)'],
      'Monza': [1912, 'Monza', 'U-Power Stadium'], 'Napoli': [1926, 'Naples', 'Stadio Diego Armando Maradona'], 'Parma': [1913, 'Parma', 'Stadio Ennio Tardini'],
      'Roma': [1927, 'Rome', 'Stadio Olimpico'], 'Sassuolo': [1920, 'Sassuolo', 'Mapei Stadium'], 'Torino': [1906, 'Turin', 'Stadio Olimpico Grande Torino'],
      'Udinese': [1896, 'Udine', 'Bluenergy Stadium'], 'Venezia': [1907, 'Venice', 'Stadio Pier Luigi Penzo']
    },
    ligue1: {
      'AJ Auxerre': [1905, 'Auxerre', 'Stade de l\'Abbé-Deschamps'], 'AS Monaco': [1924, 'Monaco', 'Stade Louis II'], 'Brest': [1950, 'Brest', 'Stade Francis-Le Blé'],
      'FC Lorient': [1926, 'Lorient', 'Stade du Moustoir'], 'Le Havre': [1872, 'Le Havre', 'Stade Océane'], 'Le Mans': [1985, 'Le Mans', 'MMArena'],
      'Lille OSC': [1944, 'Villeneuve-d\'Ascq', 'Decathlon Arena – Stade Pierre-Mauroy'], 'OGC Nice': [1904, 'Nice', 'Allianz Riviera'], 'Olympique Lyonnais': [1950, 'Décines-Charpieu', 'Groupama Stadium'],
      'Olympique de Marseille': [1899, 'Marseille', 'Stade Vélodrome'], 'Paris FC': [1969, 'Paris', 'Stade Sébastien-Charléty'], 'Paris Saint-Germain': [1970, 'Paris', 'Parc des Princes'],
      'RC Lens': [1906, 'Lens', 'Stade Bollaert-Delelis'], 'RC Strasbourg': [1906, 'Strasbourg', 'Stade de la Meinau'], 'SCO Angers': [1919, 'Angers', 'Stade Raymond Kopa'],
      'Stade Rennais': [1901, 'Rennes', 'Roazhon Park'], 'Toulouse FC': [1937, 'Toulouse', 'Stadium de Toulouse'], 'Troyes': [1986, 'Troyes', 'Stade de l\'Aube', 'ESTAC was formed in 1986; its predecessor AS Troyes-Savinienne dates from 1900.']
    }
  };
  /* country by league, with the exceptions */
  var COUNTRY = { pl: 'England', nfl: 'United States', nba: 'United States', mlb: 'United States', laliga: 'Spain', bundesliga: 'Germany', seriea: 'Italy', ligue1: 'France' };
  var EXCEPT = { 'Toronto Raptors': 'Canada', 'Toronto Blue Jays': 'Canada', 'AS Monaco': 'Monaco' };
  window.LLL_TEAM_FACTS = { teams: T, country: COUNTRY, exceptions: EXCEPT };
})();
