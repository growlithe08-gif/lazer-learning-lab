/* Sports data, batch 2: MLB World Series, Tour de France, MotoGP, ICC Men's T20 World Cup, IPL.
   Compiled by hand from published records and checked against news reports (October 2026).
   To add a new season, add one line at the end of the right list, then update SPORTS_META2. */

const SPORTS_META2 = {
  mlbThrough: 2026,           // Milwaukee Brewers won the 2026 World Series on October 28
  tdfThrough: 2026,
  motogpThrough: 2025,        // the 2026 title race is still open
  t20Through: 2026,
  iplThrough: 2026,
  resultsAsOf: "2026-11-18",
  motogp2026: "Marc Márquez secured the 2026 title at the Portuguese Grand Prix on 22 November 2026 (his eighth premier-class title). Sources: motogp.com champion feature and The Race, checked 23 November 2026. Earlier snapshot: after Qatar (8 November) he led Jorge Martín by 60 points."
};

/* ---------- MLB World Series: year | champion | runner-up | games (champion first) ---------- */
const MLB_ROWS = `1903|Boston Americans|Pittsburgh Pirates|5–3
1905|New York Giants|Philadelphia Athletics|4–1
1906|Chicago White Sox|Chicago Cubs|4–2
1907|Chicago Cubs|Detroit Tigers|4–0 (1 tie)
1908|Chicago Cubs|Detroit Tigers|4–1
1909|Pittsburgh Pirates|Detroit Tigers|4–3
1910|Philadelphia Athletics|Chicago Cubs|4–1
1911|Philadelphia Athletics|New York Giants|4–2
1912|Boston Red Sox|New York Giants|4–3 (1 tie)
1913|Philadelphia Athletics|New York Giants|4–1
1914|Boston Braves|Philadelphia Athletics|4–0
1915|Boston Red Sox|Philadelphia Phillies|4–1
1916|Boston Red Sox|Brooklyn Robins|4–1
1917|Chicago White Sox|New York Giants|4–2
1918|Boston Red Sox|Chicago Cubs|4–2
1919|Cincinnati Reds|Chicago White Sox|5–3
1920|Cleveland Indians|Brooklyn Robins|5–2
1921|New York Giants|New York Yankees|5–3
1922|New York Giants|New York Yankees|4–0 (1 tie)
1923|New York Yankees|New York Giants|4–2
1924|Washington Senators|New York Giants|4–3
1925|Pittsburgh Pirates|Washington Senators|4–3
1926|St. Louis Cardinals|New York Yankees|4–3
1927|New York Yankees|Pittsburgh Pirates|4–0
1928|New York Yankees|St. Louis Cardinals|4–0
1929|Philadelphia Athletics|Chicago Cubs|4–1
1930|Philadelphia Athletics|St. Louis Cardinals|4–2
1931|St. Louis Cardinals|Philadelphia Athletics|4–3
1932|New York Yankees|Chicago Cubs|4–0
1933|New York Giants|Washington Senators|4–1
1934|St. Louis Cardinals|Detroit Tigers|4–3
1935|Detroit Tigers|Chicago Cubs|4–2
1936|New York Yankees|New York Giants|4–2
1937|New York Yankees|New York Giants|4–1
1938|New York Yankees|Chicago Cubs|4–0
1939|New York Yankees|Cincinnati Reds|4–0
1940|Cincinnati Reds|Detroit Tigers|4–3
1941|New York Yankees|Brooklyn Dodgers|4–1
1942|St. Louis Cardinals|New York Yankees|4–1
1943|New York Yankees|St. Louis Cardinals|4–1
1944|St. Louis Cardinals|St. Louis Browns|4–2
1945|Detroit Tigers|Chicago Cubs|4–3
1946|St. Louis Cardinals|Boston Red Sox|4–3
1947|New York Yankees|Brooklyn Dodgers|4–3
1948|Cleveland Indians|Boston Braves|4–2
1949|New York Yankees|Brooklyn Dodgers|4–1
1950|New York Yankees|Philadelphia Phillies|4–0
1951|New York Yankees|New York Giants|4–2
1952|New York Yankees|Brooklyn Dodgers|4–3
1953|New York Yankees|Brooklyn Dodgers|4–2
1954|New York Giants|Cleveland Indians|4–0
1955|Brooklyn Dodgers|New York Yankees|4–3
1956|New York Yankees|Brooklyn Dodgers|4–3
1957|Milwaukee Braves|New York Yankees|4–3
1958|New York Yankees|Milwaukee Braves|4–3
1959|Los Angeles Dodgers|Chicago White Sox|4–2
1960|Pittsburgh Pirates|New York Yankees|4–3
1961|New York Yankees|Cincinnati Reds|4–1
1962|New York Yankees|San Francisco Giants|4–3
1963|Los Angeles Dodgers|New York Yankees|4–0
1964|St. Louis Cardinals|New York Yankees|4–3
1965|Los Angeles Dodgers|Minnesota Twins|4–3
1966|Baltimore Orioles|Los Angeles Dodgers|4–0
1967|St. Louis Cardinals|Boston Red Sox|4–3
1968|Detroit Tigers|St. Louis Cardinals|4–3
1969|New York Mets|Baltimore Orioles|4–1
1970|Baltimore Orioles|Cincinnati Reds|4–1
1971|Pittsburgh Pirates|Baltimore Orioles|4–3
1972|Oakland Athletics|Cincinnati Reds|4–3
1973|Oakland Athletics|New York Mets|4–3
1974|Oakland Athletics|Los Angeles Dodgers|4–1
1975|Cincinnati Reds|Boston Red Sox|4–3
1976|Cincinnati Reds|New York Yankees|4–0
1977|New York Yankees|Los Angeles Dodgers|4–2
1978|New York Yankees|Los Angeles Dodgers|4–2
1979|Pittsburgh Pirates|Baltimore Orioles|4–3
1980|Philadelphia Phillies|Kansas City Royals|4–2
1981|Los Angeles Dodgers|New York Yankees|4–2
1982|St. Louis Cardinals|Milwaukee Brewers|4–3
1983|Baltimore Orioles|Philadelphia Phillies|4–1
1984|Detroit Tigers|San Diego Padres|4–1
1985|Kansas City Royals|St. Louis Cardinals|4–3
1986|New York Mets|Boston Red Sox|4–3
1987|Minnesota Twins|St. Louis Cardinals|4–3
1988|Los Angeles Dodgers|Oakland Athletics|4–1
1989|Oakland Athletics|San Francisco Giants|4–0
1990|Cincinnati Reds|Oakland Athletics|4–0
1991|Minnesota Twins|Atlanta Braves|4–3
1992|Toronto Blue Jays|Atlanta Braves|4–2
1993|Toronto Blue Jays|Philadelphia Phillies|4–2
1995|Atlanta Braves|Cleveland Indians|4–2
1996|New York Yankees|Atlanta Braves|4–2
1997|Florida Marlins|Cleveland Indians|4–3
1998|New York Yankees|San Diego Padres|4–0
1999|New York Yankees|Atlanta Braves|4–0
2000|New York Yankees|New York Mets|4–1
2001|Arizona Diamondbacks|New York Yankees|4–3
2002|Anaheim Angels|San Francisco Giants|4–3
2003|Florida Marlins|New York Yankees|4–2
2004|Boston Red Sox|St. Louis Cardinals|4–0
2005|Chicago White Sox|Houston Astros|4–0
2006|St. Louis Cardinals|Detroit Tigers|4–1
2007|Boston Red Sox|Colorado Rockies|4–0
2008|Philadelphia Phillies|Tampa Bay Rays|4–1
2009|New York Yankees|Philadelphia Phillies|4–2
2010|San Francisco Giants|Texas Rangers|4–1
2011|St. Louis Cardinals|Texas Rangers|4–3
2012|San Francisco Giants|Detroit Tigers|4–0
2013|Boston Red Sox|St. Louis Cardinals|4–2
2014|San Francisco Giants|Kansas City Royals|4–3
2015|Kansas City Royals|New York Mets|4–1
2016|Chicago Cubs|Cleveland Indians|4–3
2017|Houston Astros|Los Angeles Dodgers|4–3
2018|Boston Red Sox|Los Angeles Dodgers|4–1
2019|Washington Nationals|Houston Astros|4–3
2020|Los Angeles Dodgers|Tampa Bay Rays|4–2
2021|Atlanta Braves|Houston Astros|4–2
2022|Houston Astros|Philadelphia Phillies|4–2
2023|Texas Rangers|Arizona Diamondbacks|4–1
2024|Los Angeles Dodgers|New York Yankees|4–1
2025|Los Angeles Dodgers|Toronto Blue Jays|4–3
2026|Milwaukee Brewers|Tampa Bay Rays|4–1`;
const MLB_FRANCHISE = {
  "Boston Americans": "Boston Red Sox", "New York Giants": "San Francisco Giants", "Philadelphia Athletics": "Athletics",
  "Oakland Athletics": "Athletics", "Boston Braves": "Atlanta Braves", "Milwaukee Braves": "Atlanta Braves",
  "Cleveland Indians": "Cleveland Guardians", "Washington Senators": "Minnesota Twins", "Brooklyn Dodgers": "Los Angeles Dodgers",
  "Brooklyn Robins": "Los Angeles Dodgers", "Florida Marlins": "Miami Marlins", "Anaheim Angels": "Los Angeles Angels"
};
const MLB_WORLD_SERIES = MLB_ROWS.split('\n').map(l => {
  const [year, champion, runnerUp, score] = l.split('|');
  return { year: +year, champion, franchise: MLB_FRANCHISE[champion] || champion, runnerUp, score, country: champion === 'Toronto Blue Jays' ? 'ca' : 'us' };
});

/* ---------- Tour de France (men's): year | rider | country | note. Blank rider = no official winner ---------- */
const TDF_ROWS = `1903|Maurice Garin|fr|
1904|Henri Cornet|fr|Awarded the title after the first four finishers were disqualified, including Maurice Garin
1905|Louis Trousselier|fr|
1906|René Pottier|fr|
1907|Lucien Petit-Breton|fr|
1908|Lucien Petit-Breton|fr|
1909|François Faber|lu|
1910|Octave Lapize|fr|
1911|Gustave Garrigou|fr|
1912|Odile Defraye|be|
1913|Philippe Thys|be|
1914|Philippe Thys|be|
1919|Firmin Lambot|be|
1920|Philippe Thys|be|
1921|Léon Scieur|be|
1922|Firmin Lambot|be|
1923|Henri Pélissier|fr|
1924|Ottavio Bottecchia|it|
1925|Ottavio Bottecchia|it|
1926|Lucien Buysse|be|
1927|Nicolas Frantz|lu|
1928|Nicolas Frantz|lu|
1929|Maurice De Waele|be|
1930|André Leducq|fr|
1931|Antonin Magne|fr|
1932|André Leducq|fr|
1933|Georges Speicher|fr|
1934|Antonin Magne|fr|
1935|Romain Maes|be|
1936|Sylvère Maes|be|
1937|Roger Lapébie|fr|
1938|Gino Bartali|it|
1939|Sylvère Maes|be|
1947|Jean Robic|fr|
1948|Gino Bartali|it|
1949|Fausto Coppi|it|
1950|Ferdi Kübler|ch|
1951|Hugo Koblet|ch|
1952|Fausto Coppi|it|
1953|Louison Bobet|fr|
1954|Louison Bobet|fr|
1955|Louison Bobet|fr|
1956|Roger Walkowiak|fr|
1957|Jacques Anquetil|fr|
1958|Charly Gaul|lu|
1959|Federico Bahamontes|es|
1960|Gastone Nencini|it|
1961|Jacques Anquetil|fr|
1962|Jacques Anquetil|fr|
1963|Jacques Anquetil|fr|
1964|Jacques Anquetil|fr|
1965|Felice Gimondi|it|
1966|Lucien Aimar|fr|
1967|Roger Pingeon|fr|
1968|Jan Janssen|nl|
1969|Eddy Merckx|be|
1970|Eddy Merckx|be|
1971|Eddy Merckx|be|
1972|Eddy Merckx|be|
1973|Luis Ocaña|es|
1974|Eddy Merckx|be|
1975|Bernard Thévenet|fr|
1976|Lucien Van Impe|be|
1977|Bernard Thévenet|fr|
1978|Bernard Hinault|fr|
1979|Bernard Hinault|fr|
1980|Joop Zoetemelk|nl|
1981|Bernard Hinault|fr|
1982|Bernard Hinault|fr|
1983|Laurent Fignon|fr|
1984|Laurent Fignon|fr|
1985|Bernard Hinault|fr|
1986|Greg LeMond|us|
1987|Stephen Roche|ie|
1988|Pedro Delgado|es|
1989|Greg LeMond|us|
1990|Greg LeMond|us|
1991|Miguel Induráin|es|
1992|Miguel Induráin|es|
1993|Miguel Induráin|es|
1994|Miguel Induráin|es|
1995|Miguel Induráin|es|
1996|Bjarne Riis|dk|
1997|Jan Ullrich|de|
1998|Marco Pantani|it|
1999||| No official winner: Lance Armstrong finished first, but all his results from 1998 on were erased in 2012 for doping
2000||| No official winner: Lance Armstrong finished first, but his result was erased
2001||| No official winner: Lance Armstrong finished first, but his result was erased
2002||| No official winner: Lance Armstrong finished first, but his result was erased
2003||| No official winner: Lance Armstrong finished first, but his result was erased
2004||| No official winner: Lance Armstrong finished first, but his result was erased
2005||| No official winner: Lance Armstrong finished first, but his result was erased
2006|Óscar Pereiro|es|Awarded the title after Floyd Landis, who finished first, was disqualified for doping
2007|Alberto Contador|es|
2008|Carlos Sastre|es|
2009|Alberto Contador|es|
2010|Andy Schleck|lu|Awarded the title after Alberto Contador, who finished first, was disqualified for doping
2011|Cadel Evans|au|
2012|Bradley Wiggins|gb|
2013|Chris Froome|gb|Born in Kenya; raced for Great Britain
2014|Vincenzo Nibali|it|
2015|Chris Froome|gb|
2016|Chris Froome|gb|
2017|Chris Froome|gb|
2018|Geraint Thomas|gb|
2019|Egan Bernal|co|
2020|Tadej Pogačar|si|
2021|Tadej Pogačar|si|
2022|Jonas Vingegaard|dk|
2023|Jonas Vingegaard|dk|
2024|Tadej Pogačar|si|
2025|Tadej Pogačar|si|
2026|Tadej Pogačar|si|Fifth title; won by 6 min 26 s over Remco Evenepoel, with Isaac del Toro third`;
const TDF_WINNERS = TDF_ROWS.split('\n').map(l => {
  const p = l.split('|');
  return { year: +p[0], rider: p[1] || null, country: p[2] || null, note: (p[3] || '').trim() };
});

/* ---------- MotoGP premier class (500cc until 2001, MotoGP from 2002): year | rider | country | bike ---------- */
const MOTOGP_ROWS = `1949|Leslie Graham|gb|AJS
1950|Umberto Masetti|it|Gilera
1951|Geoff Duke|gb|Norton
1952|Umberto Masetti|it|Gilera
1953|Geoff Duke|gb|Gilera
1954|Geoff Duke|gb|Gilera
1955|Geoff Duke|gb|Gilera
1956|John Surtees|gb|MV Agusta
1957|Libero Liberati|it|Gilera
1958|John Surtees|gb|MV Agusta
1959|John Surtees|gb|MV Agusta
1960|John Surtees|gb|MV Agusta
1961|Gary Hocking|zw|MV Agusta
1962|Mike Hailwood|gb|MV Agusta
1963|Mike Hailwood|gb|MV Agusta
1964|Mike Hailwood|gb|MV Agusta
1965|Mike Hailwood|gb|MV Agusta
1966|Giacomo Agostini|it|MV Agusta
1967|Giacomo Agostini|it|MV Agusta
1968|Giacomo Agostini|it|MV Agusta
1969|Giacomo Agostini|it|MV Agusta
1970|Giacomo Agostini|it|MV Agusta
1971|Giacomo Agostini|it|MV Agusta
1972|Giacomo Agostini|it|MV Agusta
1973|Phil Read|gb|MV Agusta
1974|Phil Read|gb|MV Agusta
1975|Giacomo Agostini|it|Yamaha
1976|Barry Sheene|gb|Suzuki
1977|Barry Sheene|gb|Suzuki
1978|Kenny Roberts|us|Yamaha
1979|Kenny Roberts|us|Yamaha
1980|Kenny Roberts|us|Yamaha
1981|Marco Lucchinelli|it|Suzuki
1982|Franco Uncini|it|Suzuki
1983|Freddie Spencer|us|Honda
1984|Eddie Lawson|us|Yamaha
1985|Freddie Spencer|us|Honda
1986|Eddie Lawson|us|Yamaha
1987|Wayne Gardner|au|Honda
1988|Eddie Lawson|us|Yamaha
1989|Eddie Lawson|us|Honda
1990|Wayne Rainey|us|Yamaha
1991|Wayne Rainey|us|Yamaha
1992|Wayne Rainey|us|Yamaha
1993|Kevin Schwantz|us|Suzuki
1994|Mick Doohan|au|Honda
1995|Mick Doohan|au|Honda
1996|Mick Doohan|au|Honda
1997|Mick Doohan|au|Honda
1998|Mick Doohan|au|Honda
1999|Àlex Crivillé|es|Honda
2000|Kenny Roberts Jr.|us|Suzuki
2001|Valentino Rossi|it|Honda
2002|Valentino Rossi|it|Honda
2003|Valentino Rossi|it|Honda
2004|Valentino Rossi|it|Yamaha
2005|Valentino Rossi|it|Yamaha
2006|Nicky Hayden|us|Honda
2007|Casey Stoner|au|Ducati
2008|Valentino Rossi|it|Yamaha
2009|Valentino Rossi|it|Yamaha
2010|Jorge Lorenzo|es|Yamaha
2011|Casey Stoner|au|Honda
2012|Jorge Lorenzo|es|Yamaha
2013|Marc Márquez|es|Honda
2014|Marc Márquez|es|Honda
2015|Jorge Lorenzo|es|Yamaha
2016|Marc Márquez|es|Honda
2017|Marc Márquez|es|Honda
2018|Marc Márquez|es|Honda
2019|Marc Márquez|es|Honda
2020|Joan Mir|es|Suzuki
2021|Fabio Quartararo|fr|Yamaha
2022|Francesco Bagnaia|it|Ducati
2023|Francesco Bagnaia|it|Ducati
2024|Jorge Martín|es|Ducati
2025|Marc Márquez|es|Ducati
2026|Marc Márquez|es|Ducati`;
const MOTOGP_CHAMPIONS = MOTOGP_ROWS.split('\n').map(l => { const p = l.split('|'); return { year: +p[0], rider: p[1], country: p[2], bike: p[3] }; });

/* ---------- ICC Men's T20 World Cup: year | host | winner | winner code | runner-up | result | venue of the final ---------- */
const T20_ROWS = `2007|South Africa|India|in|Pakistan|India won by 5 runs|Johannesburg
2009|England|Pakistan|pk|Sri Lanka|Pakistan won by 8 wickets|London (Lord's)
2010|West Indies|England|gb|Australia|England won by 7 wickets|Bridgetown
2012|Sri Lanka|West Indies||Sri Lanka|West Indies won by 36 runs|Colombo
2014|Bangladesh|Sri Lanka|lk|India|Sri Lanka won by 6 wickets|Dhaka
2016|India|West Indies||England|West Indies won by 4 wickets|Kolkata
2021|United Arab Emirates and Oman|Australia|au|New Zealand|Australia won by 8 wickets|Dubai
2022|Australia|England|gb|Pakistan|England won by 5 wickets|Melbourne
2024|West Indies and USA|India|in|South Africa|India won by 7 runs|Bridgetown
2026|India and Sri Lanka|India|in|New Zealand|India won by 96 runs|Ahmedabad`;
const T20_WORLD_CUPS = T20_ROWS.split('\n').map(l => { const p = l.split('|'); return { year: +p[0], host: p[1], winner: p[2], winnerCode: p[3] || null, runnerUp: p[4], result: p[5], venue: p[6] }; });

/* ---------- IPL: year | champion | runner-up ---------- */
const IPL_ROWS = `2008|Rajasthan Royals|Chennai Super Kings
2009|Deccan Chargers|Royal Challengers Bangalore
2010|Chennai Super Kings|Mumbai Indians
2011|Chennai Super Kings|Royal Challengers Bangalore
2012|Kolkata Knight Riders|Chennai Super Kings
2013|Mumbai Indians|Chennai Super Kings
2014|Kolkata Knight Riders|Kings XI Punjab
2015|Mumbai Indians|Chennai Super Kings
2016|Sunrisers Hyderabad|Royal Challengers Bangalore
2017|Mumbai Indians|Rising Pune Supergiant
2018|Chennai Super Kings|Sunrisers Hyderabad
2019|Mumbai Indians|Chennai Super Kings
2020|Mumbai Indians|Delhi Capitals
2021|Chennai Super Kings|Kolkata Knight Riders
2022|Gujarat Titans|Rajasthan Royals
2023|Chennai Super Kings|Gujarat Titans
2024|Kolkata Knight Riders|Sunrisers Hyderabad
2025|Royal Challengers Bengaluru|Punjab Kings
2026|Royal Challengers Bengaluru|Gujarat Titans`;
const IPL_CHAMPIONS = IPL_ROWS.split('\n').map(l => { const p = l.split('|'); return { year: +p[0], champion: p[1], runnerUp: p[2] }; });

/* ---------- World Chess Championship (open): year | era | title | where | champion | country code | score | runner-up | note ----------
   Source: Wikipedia, "List of World Chess Championships" (checked October 2026). A blank champion means no winner.
   era: private (1886-1946), fide (1948-1990), split (1993-2006, two rival titles), reunified (2006 on). A blank code means no country card
   (Austria-Hungary, the Soviet Union). For knockout tournaments the runner-up is the finalist and the score is blank.
   A match not yet played ends with |upcoming|defending champion|challenger and leaves the champion blank; when it
   finishes, fill in the champion, code, score and runner-up and delete the last three fields. */
const CHESS_ROWS = `1886|private||New York City, St. Louis, and New Orleans|Wilhelm Steinitz||12½–7½|Johannes Zukertort|The first official world championship. The first to win 10 games took the title.
1889|private||Havana|Wilhelm Steinitz||10½–6½|Mikhail Chigorin|
1890–91|private||New York City|Wilhelm Steinitz||10½–8½|Isidor Gunsberg|
1892|private||Havana|Wilhelm Steinitz||12½–10½|Mikhail Chigorin|It was 10–10 after the main games, then Steinitz won the tiebreak games 2½–½.
1894|private||New York City, Philadelphia, and Montréal|Emanuel Lasker|de|12–7|Wilhelm Steinitz|Lasker becomes champion at 25.
1896–97|private||Moscow|Emanuel Lasker|de|12½–4½|Wilhelm Steinitz|
1907|private||United States (several cities)|Emanuel Lasker|de|11½–3½|Frank Marshall|
1908|private||Düsseldorf and Munich|Emanuel Lasker|de|10½–5½|Siegbert Tarrasch|
1910 (Jan–Feb)|private||Vienna and Berlin|Emanuel Lasker|de|5–5|Carl Schlechter|A drawn match, so Lasker kept the title.
1910 (Nov–Dec)|private||Berlin|Emanuel Lasker|de|9½–1½|Dawid Janowski|
1921|private||Havana|José Raúl Capablanca|cu|9–5|Emanuel Lasker|Capablanca did not lose a single game.
1927|private||Buenos Aires|Alexander Alekhine|fr|18½–15½|José Raúl Capablanca|A 34-game match. Alekhine was born in Russia and played for France.
1929|private||Germany and the Netherlands|Alexander Alekhine|fr|15½–9½|Efim Bogoljubow|
1934|private||Germany|Alexander Alekhine|fr|15½–10½|Efim Bogoljubow|
1935|private||The Netherlands|Max Euwe|nl|15½–14½|Alexander Alekhine|Euwe won by a single point.
1937|private||The Netherlands|Alexander Alekhine|fr|15½–9½|Max Euwe|Alekhine won the title back.
1948|fide||The Hague and Moscow|Mikhail Botvinnik||14–6|Vasily Smyslov|A five-player tournament to fill the title left empty by Alekhine's death in 1946. Scores are points.
1951|fide||Moscow|Mikhail Botvinnik||12–12|David Bronstein|A drawn match, so Botvinnik kept the title.
1954|fide||Moscow|Mikhail Botvinnik||12–12|Vasily Smyslov|A drawn match, so Botvinnik kept the title.
1957|fide||Moscow|Vasily Smyslov||12½–9½|Mikhail Botvinnik|
1958|fide||Moscow|Mikhail Botvinnik||12½–10½|Vasily Smyslov|The rematch, which the old champion was entitled to.
1960|fide||Moscow|Mikhail Tal||12½–8½|Mikhail Botvinnik|Tal becomes champion at 23.
1961|fide||Moscow|Mikhail Botvinnik||13–8|Mikhail Tal|The rematch.
1963|fide||Moscow|Tigran Petrosian||12½–9½|Mikhail Botvinnik|
1966|fide||Moscow|Tigran Petrosian||12½–11½|Boris Spassky|
1969|fide||Moscow|Boris Spassky||12½–10½|Tigran Petrosian|
1972|fide||Reykjavík, Iceland|Bobby Fischer|us|12½–8½|Boris Spassky|The "Match of the Century." Fischer ended the Soviet Union's run of champions.
1975|fide||Manila, Philippines (cancelled)|Anatoly Karpov||—|Bobby Fischer|Fischer did not play, so FIDE declared Karpov champion.
1978|fide||Baguio, Philippines|Anatoly Karpov||16½–15½|Viktor Korchnoi|A 32-game match; the first to win 6 games took the title.
1981|fide||Merano, Italy|Anatoly Karpov||11–7|Viktor Korchnoi|
1984–85|fide||Moscow|||25–23|Anatoly Karpov|Stopped after 48 games with no result (Karpov had 5 wins to Kasparov's 3), so the match was replayed.
1985|fide||Moscow|Garry Kasparov||13–11|Anatoly Karpov|Kasparov becomes champion at 22, the youngest until Gukesh in 2024.
1986|fide||London and Leningrad|Garry Kasparov||12½–11½|Anatoly Karpov|
1987|fide||Seville, Spain|Garry Kasparov||12–12|Anatoly Karpov|A drawn match, so Kasparov kept the title.
1990|fide||New York City and Lyon|Garry Kasparov||12½–11½|Anatoly Karpov|
1993|split|Classical|London|Garry Kasparov|ru|12½–7½|Nigel Short|Kasparov and Short broke away from FIDE and set up their own organization, the PCA.
1993|split|FIDE|Netherlands and Indonesia|Anatoly Karpov|ru|12½–8½|Jan Timman|FIDE took Kasparov's title away and held its own match.
1995|split|Classical|New York City|Garry Kasparov|ru|10½–7½|Viswanathan Anand|
1996|split|FIDE|Elista, Russia|Anatoly Karpov|ru|10½–7½|Gata Kamsky|
1998|split|FIDE|Lausanne, Switzerland|Anatoly Karpov|ru|5–3|Viswanathan Anand|The final of a knockout tournament: 3–3 in the main games, then 2–0 in the playoff.
1999|split|FIDE|Las Vegas|Alexander Khalifman|ru||Vladimir Akopian|The winner of a knockout tournament. The runner-up shown is the finalist.
2000|split|Classical|London|Vladimir Kramnik|ru|8½–6½|Garry Kasparov|Kramnik ended Kasparov's 15-year reign.
2000|split|FIDE|New Delhi and Tehran|Viswanathan Anand|in||Alexei Shirov|The winner of a knockout tournament. The runner-up shown is the finalist.
2002|split|FIDE|Moscow|Ruslan Ponomariov|ua||Vasyl Ivanchuk|The winner of a knockout tournament. The runner-up shown is the finalist.
2004|split|Classical|Brissago, Switzerland|Vladimir Kramnik|ru|7–7|Peter Leko|A drawn match, so Kramnik kept the classical title.
2004|split|FIDE|Tripoli, Libya|Rustam Kasimdzhanov|uz||Michael Adams|The winner of a knockout tournament. The runner-up shown is the finalist.
2005|split|FIDE|San Luis, Argentina|Veselin Topalov|bg|10–4|Viswanathan Anand|An eight-player tournament. Scores are points.
2006|reunified||Elista, Russia|Vladimir Kramnik|ru|8½–7½|Veselin Topalov|The match that reunited the two titles: 6–6, then 2½–1½ in the tiebreaks.
2007|reunified||Mexico City|Viswanathan Anand|in|9–5|Vladimir Kramnik|An eight-player tournament. Scores are points.
2008|reunified||Bonn, Germany|Viswanathan Anand|in|6½–4½|Vladimir Kramnik|
2010|reunified||Sofia, Bulgaria|Viswanathan Anand|in|6½–5½|Veselin Topalov|
2012|reunified||Moscow|Viswanathan Anand|in|8½–7½|Boris Gelfand|6–6 in the main games, then 2½–1½ in the tiebreaks.
2013|reunified||Chennai, India|Magnus Carlsen|no|6½–3½|Viswanathan Anand|
2014|reunified||Sochi, Russia|Magnus Carlsen|no|6½–4½|Viswanathan Anand|
2016|reunified||New York City|Magnus Carlsen|no|9–7|Sergey Karjakin|6–6 in the main games, then 3–1 in the tiebreaks.
2018|reunified||London|Magnus Carlsen|no|9–6|Fabiano Caruana|All 12 main games were drawn, a first. Carlsen won the tiebreaks 3–0.
2021|reunified||Dubai|Magnus Carlsen|no|7½–3½|Ian Nepomniachtchi|The match ended after game 11, when Carlsen had clinched it.
2023|reunified||Astana, Kazakhstan|Ding Liren|cn|9½–8½|Ian Nepomniachtchi|Carlsen chose not to defend his title. 7–7 in the main games, then 2½–1½ in the tiebreaks.
2024|reunified||Singapore|Gukesh Dommaraju|in|7½–6½|Ding Liren|Gukesh becomes champion at 18, the youngest ever.
2026|reunified||Cologny, Geneva, Switzerland|Javokhir Sindarov|uz|7½–5½|Gukesh Dommaraju|Played at the Fondation Martin Bodmer from 24 November 2026. Sindarov reached 7½ points with a draw in game 13 on 10 December, so the last classical game and the tiebreaks were not needed. He became the 19th undisputed world champion and the second youngest, after Gukesh. Both players were 20 when the match began, the youngest pairing ever.`;
const CHESS_MATCHES = CHESS_ROWS.split('\n').map(l => {
  const p = l.split('|');
  const up = p[9] === 'upcoming';   // a match not played yet: who defends, who challenges (no winner, so it never counts as a title)
  return { year: p[0], era: p[1], title: p[2], place: p[3], champion: p[4] || null, code: p[5] || null, score: p[6] || '', runnerUp: p[7], note: (p[8] || '').trim(),
    upcoming: up, defender: up ? p[10] : null, challenger: up ? p[11] : null };
});
SPORTS_META2.chessThrough = 2026;
SPORTS_META2.chessNext = { champion: "Gukesh Dommaraju (India)", challenger: "Javokhir Sindarov (Uzbekistan)", place: "the Fondation Martin Bodmer in Cologny, Geneva, Switzerland", dates: "24 November to 12 December 2026", format: "up to 14 classical games" };

/* ---------- Chess player cards: one line per player ----------
   name | full name | born (YYYY-MM-DD) | birthplace | died | place of death | country or federation(s) | title (year) |
   official world champion number ('' if none) | peak FIDE rating (FIDE ratings began in 1971) | country code for the flag ('' = none)
   Source: each player's Wikipedia infobox (checked October 2026). Places are named as they were at the time. */
const CHESS_PLAYER_ROWS = `Wilhelm Steinitz||1836-05-14|Prague, Kingdom of Bohemia, Austrian Empire|1900-08-12|New York City, United States|Austria-Hungary, then the United States||1||
Johannes Zukertort|Johannes Hermann Zukertort|1842-09-07|Lublin, Congress Poland, Russian Empire|1888-06-20|London, England|German Empire (before 1878), then the United Kingdom|||gb|
Mikhail Chigorin|Mikhail Ivanovich Chigorin|1850-11-12|Gatchina, Russian Empire|1908-01-25|Lublin, Russian Empire|Russian Empire||||
Isidor Gunsberg|Isidor Arthur Gunsberg|1854-11-01|Pest, Kingdom of Hungary|1930-05-02|London, United Kingdom|Austria-Hungary, then the United Kingdom|||gb|
Emanuel Lasker||1868-12-24|Berlinchen, Kingdom of Prussia|1941-01-11|New York City, United States|Germany||2||de
Frank Marshall|Frank James Marshall|1877-08-10|New York City, United States|1944-11-09|New Jersey, United States|United States||||us
Siegbert Tarrasch||1862-03-05|Breslau, Kingdom of Prussia (now Wrocław, Poland)|1934-02-17|Munich, Germany|Germany||||de
Carl Schlechter||1874-03-02|Vienna, Austria-Hungary|1918-12-27|Budapest, Hungary|Austria-Hungary||||
Dawid Janowski|Dawid Markelowicz Janowski|1868-05-25|Wołkowysk, Russian Empire (now Vawkavysk, Belarus)|1927-01-15|Hyères, France|France (until 1918), then Poland||||fr
José Raúl Capablanca|José Raúl Capablanca y Graupera|1888-11-19|Havana, Cuba|1942-03-08|New York City, United States|Cuba||3||cu
Alexander Alekhine|Alexander Alexandrovich Alekhine|1892-10-31|Moscow, Russian Empire|1946-03-24|Estoril, Portugal|Russia (before 1921), then France (from 1924)||4||fr
Efim Bogoljubow|Yefim Dmitriyevich Bogolyubov|1889-04-14|Stanislavchik, Kiev Governorate, Russian Empire|1952-06-18|Triberg im Schwarzwald, West Germany|Russian Empire, Soviet Union, then Germany|Grandmaster (1951)|||de
Max Euwe||1901-05-20|Amsterdam, Netherlands|1981-11-26|Amsterdam, Netherlands|Netherlands|Grandmaster (1950)|5|2530 (May 1974)|nl
Mikhail Botvinnik|Mikhail Moiseyevich Botvinnik|1911-08-17|Kuokkala, Grand Duchy of Finland, Russian Empire|1995-05-05|Moscow, Russia|Soviet Union|Grandmaster (1950)|6|2630 (July 1971)|
Vasily Smyslov||1921-03-24|Moscow, Russian SFSR|2010-03-27|Moscow, Russia|Soviet Union|Grandmaster (1950)|7|2620 (July 1971)|
David Bronstein|David Ionovich Bronstein|1924-02-19|Bila Tserkva, Ukrainian SSR, Soviet Union|2006-12-05|Minsk, Belarus|Soviet Union, then Russia|Grandmaster (1950)||2595 (May 1974)|
Mikhail Tal|Mikhail Nekhemyevich Tal|1936-11-09|Riga, Latvia|1992-06-28|Moscow, Russia|Soviet Union (until 1991), then Latvia|Grandmaster (1957)|8|2705 (January 1980)|
Tigran Petrosian|Tigran Vardani Petrosian|1929-06-17|Tiflis, Georgian SSR, Soviet Union|1984-08-13|Moscow, Soviet Union|Soviet Union|Grandmaster (1952)|9|2645 (July 1972)|
Boris Spassky|Boris Vasilyevich Spassky|1937-01-30|Leningrad, Soviet Union|2025-02-27|Moscow, Russia|Soviet Union (until 1982), France (1982–2013), then Russia|Grandmaster (1955)|10|2690 (January 1971)|
Bobby Fischer|Robert James Fischer|1943-03-09|Chicago, Illinois, United States|2008-01-17|Reykjavík, Iceland|United States|Grandmaster (1958)|11|2785 (July 1972)|us
Anatoly Karpov|Anatoly Yevgenyevich Karpov|1951-05-23|Zlatoust, Russian SFSR, Soviet Union|||Soviet Union (until 1991), then Russia|Grandmaster (1970)|12|2780 (July 1994)|ru
Viktor Korchnoi|Viktor Lvovich Korchnoi|1931-03-23|Leningrad, Soviet Union|2016-06-06|Wohlen, Switzerland|Soviet Union (until 1977), stateless, then Switzerland (from 1979)|Grandmaster (1956)||2695 (January 1979)|ch
Garry Kasparov|Garry Kimovich Kasparov|1963-04-13|Baku, Azerbaijan SSR, Soviet Union|||Soviet Union (until 1991), then Russia|Grandmaster (1980)|13|2851 (July 1999)|ru
Nigel Short|Nigel David Short|1965-06-01|Leigh, Lancashire, England|||England|Grandmaster (1984)||2712 (April 2004)|gb
Jan Timman||1951-12-14|Amsterdam, Netherlands|2026-02-18|Arnhem, Netherlands|Netherlands|Grandmaster (1974)||2680 (January 1990)|nl
Viswanathan Anand||1969-12-11|Mayiladuthurai, Tamil Nadu, India|||India|Grandmaster (1988)|15|2817 (March 2011)|in
Gata Kamsky|Gataulla Rustemovich Sabirov (birth name)|1974-06-02|Novokuznetsk, Russian SFSR, Soviet Union|||Soviet Union (until 1989), United States (1989–2025), then France|Grandmaster (1990)||2763 (July 2013)|us
Alexander Khalifman|Alexander Valeryevich Khalifman|1966-01-18|Leningrad, Soviet Union|||Soviet Union, Germany (1991–1992), then Russia|Grandmaster (1990)||2702 (October 2001)|ru
Vladimir Akopian||1971-12-07|Baku, Azerbaijan SSR, Soviet Union|||Soviet Union, Armenia (1991–2021), then the United States|Grandmaster (1991)||2713 (July 2006)|am
Vladimir Kramnik|Vladimir Borisovich Kramnik|1975-06-25|Tuapse, Russian SFSR, Soviet Union|||Soviet Union (until 1991), then Russia|Grandmaster (1992)|14|2817 (October 2016)|ru
Alexei Shirov||1972-07-04|Riga, Latvia|||Soviet Union, Latvia, then Spain|Grandmaster (1990)||2755 (January 2008)|es
Ruslan Ponomariov|Ruslan Olehovych Ponomariov|1983-10-11|Horlivka, Ukrainian SSR, Soviet Union|||Ukraine|Grandmaster (1998)||2764 (July 2011)|ua
Vasyl Ivanchuk|Vasyl Mykhailovych Ivanchuk|1969-03-18|Kopychyntsi, Ukrainian SSR, Soviet Union|||Soviet Union (until 1991), then Ukraine|Grandmaster (1988)||2787 (October 2007)|ua
Peter Leko||1979-09-08|Subotica, Yugoslavia|||Hungary|Grandmaster (1994)||2763 (April 2005)|hu
Rustam Kasimdzhanov||1979-12-05|Tashkent, Uzbek SSR, Soviet Union|||Uzbekistan|Grandmaster (1997)||2715 (May 2015)|uz
Michael Adams||1971-11-17|Truro, Cornwall, England|||England|Grandmaster (1989)||2761 (September 2013)|gb
Veselin Topalov|Veselin Aleksandrov Topalov|1975-03-15|Ruse, Bulgaria|||Bulgaria|Grandmaster (1992)||2816 (July 2015)|bg
Boris Gelfand|Boris Abramovich Gelfand|1968-06-24|Minsk, Byelorussian SSR, Soviet Union|||Soviet Union, Belarus (1991–1999), then Israel|Grandmaster (1989)||2777 (November 2013)|il
Magnus Carlsen|Sven Magnus Øen Carlsen|1990-11-30|Tønsberg, Norway|||Norway|Grandmaster (2004)|16|2882 (May 2014)|no
Sergey Karjakin|Sergey Alexandrovich Karjakin|1990-01-12|Simferopol, Crimea, Soviet Union|||Ukraine (until 2009), then Russia|Grandmaster (2003)||2788 (July 2011)|ru
Fabiano Caruana|Fabiano Luigi Caruana|1992-07-30|Miami, Florida, United States|||United States (Italy 2005–2015)|Grandmaster (2007)||2844 (October 2014)|us
Ian Nepomniachtchi|Ian Alexandrovich Nepomniachtchi|1990-07-14|Bryansk, Russian SFSR, Soviet Union|||Russia|Grandmaster (2007)||2795 (March 2023)|ru
Ding Liren||1992-10-24|Wenzhou, Zhejiang, China|||China|Grandmaster (2009)|17|2816 (November 2018)|cn
Gukesh Dommaraju||2006-05-29|Chennai, Tamil Nadu, India|||India|Grandmaster (2019)|18|2794 (October 2024)|in
Javokhir Sindarov||2005-12-08|Tashkent, Uzbekistan|||Uzbekistan|Grandmaster (2018)||2778 (September 2026)|uz`;
const CHESS_PLAYERS = {};
CHESS_PLAYER_ROWS.split('\n').forEach(l => {
  const p = l.split('|');
  CHESS_PLAYERS[p[0]] = { full: p[1], born: p[2], bornIn: p[3], died: p[4], diedIn: p[5], fed: p[6], title: p[7], num: p[8] ? +p[8] : null, peak: p[9], code: p[10] };
});
