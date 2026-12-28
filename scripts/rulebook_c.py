# Rulebook dossiers, part C (22 December 2026): the fifteen competition rooms of Wing 06.
# Sources: the English Wikipedia articles named in each entry's src list, scraped 22 December 2026.
# Field hockey's general rules live here only; the Olympics room keeps just the Olympic history of hockey.

ROOMS = {}

ROOMS['field-hockey.html'] = dict(name='Field hockey', src=['Field hockey', 'Indoor field hockey', 'Hockey5s', 'Penalty shoot-out (field hockey)', 'Field hockey at the 2016 Summer Olympics'], sec=[
 ('The 11-a-side game', [
  ('Teams', 'Eleven players a side: ten field players and a goalkeeper. Substitutions are rolling and unlimited, and two umpires control the match.'),
  ('Pitch and goal', 'A 91.4 m by 55 m pitch with lines 23 m from each back line. The goal is 2.14 m high and 3.66 m wide, inside a shooting circle (the "D") reaching 16 yards (14.63 m) from the back line. The penalty spot is 6.40 m from the goal.'),
  ('Four quarters since 2014', 'On 20 March 2014 the FIH changed international matches from two 35-minute halves to four 15-minute quarters, with 2 minutes between quarters and 15 at half-time. In December 2018 the FIH announced that 15-minute quarters would apply to all levels from January 2019.'),
  ('Draws and shoot-outs', 'Since March 2013, FIH classification matches that end level go straight to a shoot-out with no extra time. In a shoot-out, introduced in 2011, an attacker starts on the 23 m line and has 8 seconds to score against the goalkeeper; five players each, then sudden death. Before 2011, ties were settled by penalty strokes.'),
  ('The rules cycle', 'The FIH has revised the rules on a two-year cycle since 2007–08. The current rulebook took effect on 1 January 2026.'),
 ]),
 ('Turf eras', [
  ('Grass', 'The game was played on natural grass for most of its history.'),
  ('Synthetic turf', 'Synthetic surfaces spread from the early 1970s. The 1976 Montreal Olympics were the first played on artificial turf, and synthetic turf is now required for international hockey.'),
 ]),
 ('Restarts and free hits', [
  ('Free hit', 'Opponents must stand 5 m away. Since 2009 the player taking it may self-pass, dribbling the ball rather than passing it.'),
  ('Free hit inside the 23 m area', 'An attacking free hit inside the opponent\'s 23 m area cannot go straight into the circle: another player must touch it first, or the taker must dribble it at least 5 m on a self-pass.'),
  ('15 m hit', 'A free hit to the defending team, used for example to restart play after a saved penalty stroke.'),
  ('Long corner', 'A free hit to the attackers from the 23 m line when a defender last touched the ball before it crossed the back line, unless it was played over deliberately (that is a penalty corner).'),
  ('Dangerous play', 'Raising the ball above knee height at an opponent within 5 m is an offence.'),
 ]),
 ('Penalty corners and strokes', [
  ('When a penalty corner is given', 'For an offence inside the circle that does not stop a probable goal, an intentional offence inside the 23 m area, intentionally playing the ball over the back line, or the ball lodging in a player\'s clothing or equipment in the circle.'),
  ('How it is taken', 'An attacker plays the ball in from the back line. Up to five defenders, including the goalkeeper, start behind the back line; the other defenders must be beyond the centre line until the ball is in play. The ball must leave the circle before an attacker may shoot. Substitutions are not allowed between the award and the end of a penalty corner.'),
  ('Shot height', 'If the first shot is a hit, it must cross the goal line no higher than 460 mm (the height of the backboard). A drag flick or other push may be higher, unless it is dangerous.'),
  ('Penalty stroke', 'Taken from the 6.4 m spot with a push, flick or scoop, one attempt against the goalkeeper. Given for a foul in the circle that prevents a probable goal, a deliberate foul in the circle, or defenders repeatedly breaking early at a penalty corner.'),
 ]),
 ('Green, yellow and red cards', [
  ('Green card', 'A warning with a two-minute suspension in international hockey.'),
  ('Yellow card', 'A temporary suspension of at least five minutes, set by the umpire.'),
  ('Red card', 'Permanent exclusion from the match.'),
  ('Repeat offences', 'A player can receive more than one green or yellow card, but a second card for the same offence must be more serious than the first.'),
 ]),
 ('Equipment', [
  ('Stick', 'Between 80 and 95 cm. Every stick is right-handed: only the flat face may play the ball, and metal sticks are banned.'),
  ('Ball', 'A hard ball 71.3 to 74.8 mm across, weighing 156 to 163 g.'),
  ('Protection', 'Shin guards and mouth guards are required; goggles with a metal cage are banned. Goalkeepers wear a helmet, leg guards and kickers.'),
 ]),
 ('Indoor hockey (6 a side)', [
  ('Teams', 'Six a side including the goalkeeper (five a side in 2014 and 2015), with up to 12 players on a team.'),
  ('Pitch', '36 to 44 m by 18 to 22 m, with sideboards along the long sides. The shooting circle has a 9 m radius and the goal is 2 m high and 3 m wide.'),
  ('Time and ties', 'Two 20-minute halves. A drawn match can go to up to two 5-minute golden-goal periods, then a shoot-out.'),
  ('Ball in play', 'The ball is pushed, never hit, and may be raised only for a shot at goal inside the circle.'),
  ('History', 'Developed in Germany in the 1950s. The FIH recognised indoor hockey in 1968 and held its first matches in 1972; the Indoor Hockey World Cup began in 2003.'),
 ]),
 ('Hockey5s', [
  ('Teams and pitch', 'Five a side including the goalkeeper, on a 55 m by 41.70 m pitch.'),
  ('Scoring', 'There is no shooting circle and no penalty corner: players may score from anywhere, and the penalty stroke is replaced by a one-on-one "challenge".'),
  ('Competitions', 'Played at the Youth Olympic Games since 2014; the first FIH Hockey5s World Cup was held in 2024.'),
 ]),
])

ROOMS['champions-league.html'] = dict(name='UEFA Champions League', src=['UEFA Champions League', 'List of European Cup and UEFA Champions League finals'], sec=[
 ('Format', [
  ('League phase', 'Since 2024–25, 36 clubs play a single league phase. Before that the competition began with a double round-robin group stage of 32 clubs.'),
  ('Knockouts', 'Two-legged knockout rounds lead to a single-match final at a venue chosen in advance.'),
  ('Qualifying', 'Clubs not given direct entry come through two qualifying streams: one for national champions and one for clubs that finished second, third or fourth in their league.'),
  ('Coefficients', 'Each association\'s number of places depends on its UEFA coefficient, built from its clubs\' results in the previous five seasons of the Champions League, Europa League and Conference League.'),
 ]),
 ('Eras', [
  ('European Champion Clubs\' Cup', 'Played from 1955–56 as a knockout cup for national champions. A round-robin group stage was added in 1991 and the competition took its current name in 1992; several clubs from the same country have entered since 1997–98.'),
 ]),
])

ROOMS['europa-league.html'] = dict(name='UEFA Europa League', src=['UEFA Europa League', 'List of UEFA Cup and Europa League finals'], sec=[
 ('Format and eras', [
  ('UEFA Cup', 'Introduced in 1971 as the UEFA Cup, replacing the Inter-Cities Fairs Cup. Finals were two-legged until 1996–97 and a single match from 1997–98.'),
  ('Group stage', 'A group stage was added before the knockout phase in 2004–05.'),
  ('Europa League', 'Renamed in 2009, when it absorbed the UEFA Intertoto Cup and its group stage grew.'),
  ('League phase', 'Since 2024–25 a 36-team league phase replaces the group stage.'),
  ('Qualification', 'Places go to clubs finishing just below the Champions League places in their league and to domestic cup winners, set by each association\'s UEFA coefficient.'),
 ]),
])

ROOMS['conference-league.html'] = dict(name='UEFA Conference League', src=['UEFA Conference League', 'List of UEFA Conference League finals'], sec=[
 ('Format', [
  ('Third tier', 'Played since 2021 as UEFA\'s third club competition, below the Champions League and Europa League. It was named the Europa Conference League until 2024.'),
  ('League phase', 'Since 2024–25, 36 clubs play a league phase. No club qualifies directly: entrants come from the Conference League qualifying and play-off rounds and from clubs eliminated in the Europa League play-off round.'),
  ('Knockouts', 'Knockout play-offs, then a round of 16, quarter-finals and semi-finals over two legs, and a single-match final.'),
  ('Two paths', 'Qualifying is split into a champions path and a main path, each with three rounds and a play-off.'),
 ]),
])

ROOMS['copa-libertadores.html'] = dict(name='Copa Libertadores', src=['Copa Libertadores', 'List of Copa Libertadores finals'], sec=[
 ('Format and eras', [
  ('CONMEBOL\'s club cup', 'Played since 1960 by South American clubs that win or finish high in their domestic leagues; the title holder gets a place in the group stage.'),
  ('Two-legged finals', 'Until 2018 the final was played over two legs. In early editions ties were decided on points, with a third match if the clubs were level.'),
  ('Single final', 'Since 2019 the final has been a single match at a venue chosen in advance.'),
  ('No extra time or away goals', 'Unlike most competitions, the Libertadores historically used neither extra time nor away goals.'),
 ]),
])

ROOMS['afc-champions-league.html'] = dict(name='AFC Champions League Elite', src=['AFC Champions League Elite'], sec=[
 ('Format', [
  ('League stage', 'From 2026–27 the league stage has 32 clubs split into an East league and a West league; each club plays eight opponents from its own league, four at home and four away.'),
  ('Round of 16', 'The top eight in each league reach a two-legged round of 16. A tie level after 180 minutes goes to extra time, then a penalty shoot-out.'),
  ('Finals', 'The quarter-finals, semi-finals and final are single matches at a central venue, with East against West.'),
 ]),
 ('Eras', [
  ('One lineage', 'The AFC counts one lineage: the Asian Champion Club Tournament (from 1967), the Asian Club Championship, the AFC Champions League (from 2002) and the AFC Champions League Elite (from 2024).'),
 ]),
])

ROOMS['caf-champions-league.html'] = dict(name='CAF Champions League', src=['CAF Champions League', 'List of African Cup of Champions Clubs and CAF Champions League finals'], sec=[
 ('Format', [
  ('Qualifying', 'Two knockout qualifying rounds over two legs, the preliminary round and the first round. Higher-ranked clubs enter in the first round.'),
  ('Group stage', 'The 16 winners of the first round are drawn into four groups of four and play home and away.'),
  ('Knockouts and final', 'Two-legged quarter-finals and semi-finals lead to a home-and-away final.'),
  ('Eras', 'Played as the African Cup of Champions Clubs from 1964–65. The first final was a single match; finals were two-legged from 1966, a single match from 2019–20 to 2021–22, and two-legged again from 2022–23.'),
 ]),
])

ROOMS['euro.html'] = dict(name='UEFA European Championship', src=['UEFA European Championship', 'List of UEFA European Championship finals'], sec=[
 ('Format and eras', [
  ('Finalists', 'Four teams reached the finals before 1980, eight from 1980, 16 from 1996 and 24 from 2016.'),
  ('Qualifying', 'In 1960 and 1964 qualifying was by home-and-away play-offs; from 1968 by groups and play-offs. From 1980 to 2024 the hosts qualified automatically; for 2028 they have to play for their places too, and up to two places are kept for hosts.'),
  ('Drawn matches', 'Up to 1968 a drawn match was settled by a coin toss, except the final, which was replayed.'),
  ('Tournament', 'Most editions have a round-robin group stage followed by single-elimination knockouts.'),
 ]),
])

ROOMS['copa-america.html'] = dict(name='Copa América', src=['Copa América', 'List of Copa América finals'], sec=[
 ('Format and eras', [
  ('South American Championship', 'First played in 1916 and known as the South American Football Championship until 1975. Teams from North America and Asia have been invited since the 1990s.'),
  ('Round-robin editions', 'Early tournaments were a single round-robin; until 1967 a tie on points at the top led to a play-off match.'),
  ('Today', 'Twelve teams play three groups of four, then a single-elimination knockout stage.'),
 ]),
])

ROOMS['afcon.html'] = dict(name='Africa Cup of Nations', src=['Africa Cup of Nations', 'List of Africa Cup of Nations finals'], sec=[
 ('Format and eras', [
  ('Founding', 'First played in 1957 by Egypt, Ethiopia and Sudan, three of CAF\'s founding members.'),
  ('Qualifying', 'Knockout qualifying began in 1962; from 1992 qualifying used groups, with each team playing its group opponents home and away.'),
  ('24 teams', 'The hosts qualify automatically and 23 teams come through qualifying. The 24 finalists play six groups of four; the top two in each group and the four best third-placed teams reach the round of 16.'),
 ]),
])

ROOMS['asian-cup.html'] = dict(name='AFC Asian Cup', src=['AFC Asian Cup', 'List of AFC Asian Cup finals'], sec=[
 ('Format and eras', [
  ('Round-robin years', 'From 1956 to 1968 the champion was decided in a final round-robin, so those editions have no final.'),
  ('Groups and knockouts', 'Since 1972 the finals have had a group stage and a knockout stage.'),
  ('24 teams', 'Since 2019, 24 teams play six groups of four (16 teams from 2004 to 2015). Group winners, runners-up and the four best third-placed teams reach the round of 16.'),
 ]),
])

ROOMS['wnba.html'] = dict(name='WNBA', src=["Women's National Basketball Association", 'List of WNBA champions'], sec=[
 ('Format', [
  ('The league', 'Founded on 24 April 1996, with play starting in 1997. There are 15 teams (14 in the United States and one in Canada).'),
  ('Playoffs', 'The top eight teams, regardless of conference, qualify for the playoffs, which end with the WNBA Finals.'),
  ('Commissioner\'s Cup', 'An in-season competition first played in 2021; the top Cup team in each conference meets in a one-game Commissioner\'s Cup Final.'),
  ('Olympic years', 'In Summer Olympic years the season pauses for a month so players can join their national teams.'),
 ]),
])

ROOMS['euroleague.html'] = dict(name='EuroLeague', src=['EuroLeague', 'List of EuroLeague finals'], sec=[
 ('Format and eras', [
  ('FIBA European Champions Cup', 'From 1958 the champions of Europe\'s national leagues played a knockout cup; finals were a single game or a two-game aggregate, with a third game when needed.'),
  ('Final Four', 'The FIBA European League (1991–92 to 1995–96) and the FIBA EuroLeague (1996–97 to 1999–2000) both ended with a Final Four, as the EuroLeague does today; the 2025 Final Four was held in Abu Dhabi.'),
  ('2000–01', 'Two competitions ran that season: FIBA\'s SuproLeague and Euroleague Basketball\'s Euroleague. The Euroleague final was a best-of-five series; both champions are listed in the ledger.'),
  ('Today', 'Twenty teams, sixteen of them holding long-term licences or wild cards, so the league is semi-closed.'),
 ]),
])

ROOMS['giro-d-italia.html'] = dict(name="Giro d'Italia", src=["Giro d'Italia", "List of Giro d'Italia general classification winners"], sec=[
 ('Format', [
  ('Grand Tour', 'A three-week stage race, mostly in Italy, first run in 1909. It is a UCI World Tour event, ridden mainly by UCI WorldTeams plus invited wild-card teams.'),
  ('Route', 'The route changes each year but always includes at least two time trials and a passage through the Alps, including the Dolomites.'),
  ('Pink jersey', 'Every stage is timed and the rider with the lowest total time leads the general classification and wears the pink jersey (maglia rosa).'),
  ('Other classifications', 'Points, mountains and best young rider, each with its own jersey. A rider leading two classifications wears the more prestigious jersey; the second rider in the other one wears its jersey.'),
 ]),
])

ROOMS['vuelta.html'] = dict(name='Vuelta a España', src=['Vuelta a España', 'List of Vuelta a España general classification winners'], sec=[
 ('Format', [
  ('Grand Tour', 'A three-week stage race, mostly in Spain, first run in 1935 and every year since 1955. It is a UCI World Tour event.'),
  ('Route', 'The route changes each year but includes at least two time trials, the Pyrenees or the Cantabrian Mountains, and a finish in Madrid.'),
  ('Red jersey', 'The overall leader wears the red jersey. The points leader wears green and the King of the Mountains a blue-on-white polka-dot jersey.'),
  ('Jersey history', 'Classification leaders other than the overall leader have worn their own jerseys since 1950. The combination classification ran until 2018.'),
 ]),
])
