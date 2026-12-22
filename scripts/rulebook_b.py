# Rulebook dossiers, part B (23 December 2026): American football, baseball, ice hockey, field hockey, cycling, chess, Olympics.
# Sources: the English Wikipedia articles named in each entry's src list, read 22-23 December 2026.

ROOMS = {}

ROOMS['nfl.html'] = dict(name='NFL and American football', src=['National Football League', 'American Football League', 'All-America Football Conference', 'Forward pass', 'Two-point conversion', 'Overtime (sports)', 'Kickoff (gridiron football)', 'College Football Playoff', 'Canadian football', 'Formation (American football)'], sec=[
 ('Leagues and eras', [
  ('NFL', 'Founded in 1920 as the American Professional Football Association and renamed the NFL in 1922.'),
  ('AAFC (1946–1949)', 'The All-America Football Conference rivalled the NFL for four seasons; the Browns, 49ers and Colts joined the NFL in 1950.'),
  ('AFL (1960–1969)', 'The American Football League merged with the NFL under a 1966 agreement; the first Super Bowl was played on 15 January 1967 and the merger was completed in 1970.'),
  ('Season length', 'NFL regular seasons grew to 14 games in 1961, 16 games in 1978 and 17 games in 2021. The play-off field grew from 12 to 14 teams in 2020.'),
 ]),
 ('Rules eras', [
  ('The forward pass', 'Legalised in American football in 1906; from 1933 the NFL allowed a pass from anywhere behind the line of scrimmage.'),
  ('Two-point conversion', 'College football adopted it in 1958, the AFL used it throughout 1960–1969, and the NFL added it in 1994.'),
  ('Overtime', 'Regular-season overtime began in 1974 as 15 minutes of sudden death. From 2010 (play-offs) and 2012 (regular season) a first-possession field goal no longer ended the game; regular-season overtime was cut to 10 minutes in 2017. Since 2022 in the play-offs, and since 2025 in the regular season, both teams are guaranteed a possession.'),
  ('Kickoff', 'Kickoffs moved to the 35-yard line in 2011, and touchbacks to the 25 in 2016. The 2024 dynamic kickoff lines the coverage team up at the receiving team\'s 40; touchbacks come out to the 35 since 2025.'),
 ]),
 ('Penalties and ejections', [
  ('Five-yard fouls', 'False start, offside, encroachment, delay of game, illegal formation, defensive holding (with an automatic first down).'),
  ('Ten-yard fouls', 'Offensive holding, illegal block in the back, offensive pass interference, tripping.'),
  ('Fifteen-yard fouls', 'Unnecessary roughness, roughing the passer or kicker, face mask, horse-collar tackle, unsportsmanlike conduct, illegal use of the helmet.'),
  ('Defensive pass interference', 'A spot foul: the ball is placed where the foul happened, with a first down.'),
  ('Ejection', 'Officials eject players for flagrant fouls, fighting or two unsportsmanlike-conduct fouls in one game; the league can fine and suspend afterwards.'),
 ]),
 ('Other codes compared', [
  ('Canadian football and the CFL', 'Twelve players a side, three downs, a 110-yard field and the rouge, a single point for a kick that is not returned out of the end zone; its championship is the Grey Cup.'),
  ('USFL and UFL', 'The USFL played spring seasons in 1983–1985 and was relaunched in 2022; it merged with the XFL to form the UFL in 2024.'),
  ('College football', 'The BCS chose the national championship game from 1998 to 2013; the College Football Playoff had four teams from 2014 and twelve from the 2024 season.'),
 ]),
 ('Personnel and schemes', [
  ('Personnel groupings', 'Two digits give the running backs and tight ends on the field: 11 personnel is one back, one tight end and three receivers; 12 is one back and two tight ends; 21 is two backs and one tight end.'),
  ('Schemes', 'Offences: West Coast (short timing passes), Air Coryell (vertical passing), spread. Defences: 4-3 and 3-4 fronts, man and zone coverage, Cover 2 and Cover 3 shells.'),
 ]),
])

ROOMS['mlb.html'] = dict(name='Major League Baseball', src=['Major League Baseball', 'Negro league baseball', 'Dead-ball era', 'Designated hitter', 'Pitch clock', 'Major League Baseball postseason', 'Wins Above Replacement', 'World Baseball Classic'], sec=[
 ('Leagues and eras', [
  ('National and American Leagues', 'The National League began in 1876 and the American League became a major league in 1901. The World Series began in 1903; none was played in 1904 or 1994.'),
  ('Negro leagues', 'In December 2020 MLB recognised seven Negro leagues of 1920–1948 as major leagues, and their statistics joined the official record in May 2024.'),
  ('Dead-ball and live-ball eras', 'Low-scoring baseball lasted until about 1920; the spitball was banned that year (17 pitchers were allowed to keep throwing it) and home runs rose quickly.'),
  ('Integration', 'Jackie Robinson played his first game for the Brooklyn Dodgers on 15 April 1947.'),
 ]),
 ('Rules eras', [
  ('Designated hitter', 'The American League adopted the DH in 1973; it became universal in 2022.'),
  ('2023 changes', 'A pitch clock (15 seconds with the bases empty, 20 with runners on, cut to 18 in 2024), limits on infield shifts (two infielders on each side of second base, all on the dirt), larger bases and a limit of two pickoff attempts or step-offs per plate appearance.'),
  ('Extra innings', 'Since 2020, and permanently since 2023, each extra inning starts with a runner on second base.'),
  ('Postseason', 'League Championship Series since 1969, Division Series since 1995, a Wild Card Game from 2012 and a 12-team bracket with best-of-three Wild Card Series since 2022.'),
 ]),
 ('Suspensions and eligibility', [
  ('Ejections', 'Umpires eject players and managers for arguing balls and strikes, throwing at a batter or unsporting conduct; the league adds suspensions and fines.'),
  ('Foreign substances', 'Pitchers caught using a sticky substance are ejected and suspended for ten games under checks begun in 2021.'),
  ('Performance-enhancing drugs', 'A first positive test brings an 80-game suspension, a second a full season, a third a lifetime ban.'),
  ('Permanent ineligibility', 'Pete Rose agreed to permanent ineligibility in 1989 for betting on baseball; in May 2025 MLB removed players from the list after their deaths, making him eligible for Hall of Fame consideration.'),
 ]),
 ('Statistics explained', [
  ('WAR', 'Wins Above Replacement estimates how many wins a player adds over a freely available replacement.'),
  ('OPS+ and wRC+', 'On-base plus slugging, and weighted runs created, both scaled so 100 is league average after adjusting for ballpark.'),
  ('FIP', 'Fielding Independent Pitching rates a pitcher only on strikeouts, walks, hit batters and home runs.'),
 ]),
 ('Other leagues compared', [
  ('NPB, KBO and LIDOM', 'Japan\'s Nippon Professional Baseball (two leagues since 1950), Korea\'s KBO League (1982) and the Dominican winter league LIDOM.'),
  ('World Baseball Classic', 'A national-team tournament held since 2006.'),
 ]),
])

ROOMS['nhl.html'] = dict(name='National Hockey League', src=['National Hockey League', 'Original Six', 'World Hockey Association', 'Overtime (ice hockey)', 'Icing (ice hockey)', 'Professional Women\'s Hockey League', 'Penalty (ice hockey)'], sec=[
 ('Leagues and eras', [
  ('Original Six', 'From 1942 to 1967 the NHL had six teams: Boston, Chicago, Detroit, Montreal, New York Rangers and Toronto. The 1967 expansion doubled it to twelve.'),
  ('WHA (1972–1979)', 'The World Hockey Association rivalled the NHL; Edmonton, Hartford, Quebec and Winnipeg joined the NHL in 1979.'),
 ]),
 ('Rules eras', [
  ('Overtime', 'Regular-season overtime was dropped in 1942 and returned in 1983–84 as five minutes of sudden death. It became 4-on-4 in 1999–2000, shootouts replaced ties in 2005–06, and overtime has been 3-on-3 since 2015–16. Play-off games continue with full 20-minute sudden-death periods.'),
  ('Points', 'Two points for any win and one for an overtime or shootout loss; tied games ended in 2005.'),
  ('Icing', 'Hybrid icing (the linesman judges a race for the puck rather than requiring a touch) since 2013–14; a team that ices the puck may not change lines.'),
  ('2005 changes', 'The two-line offside pass was removed, the goalkeeper trapezoid limited where goalies may play the puck, and shooting the puck over the glass from the defensive zone became a delay-of-game penalty.'),
  ('Coach\'s challenge', 'Since 2015–16 coaches may challenge goals for offside or goaltender interference.'),
 ]),
 ('Penalties', [
  ('Minor and major', 'Minor penalty two minutes (tripping, hooking, slashing, holding, interference, high-sticking); double minor four minutes; major five minutes (fighting, or injuries from other fouls).'),
  ('Misconducts', 'A misconduct is ten minutes for the player but not a shorthanded team; a game misconduct or match penalty ends the player\'s game, with match penalties for deliberate attempts to injure.'),
  ('Penalty shot', 'Awarded when a player on a clear breakaway is fouled from behind.'),
  ('Special-teams situations', 'Power play, penalty kill, 5-on-3, 4-on-4, and the delayed penalty with the goalie pulled for an extra skater.'),
 ]),
 ('Other leagues compared', [
  ('PWHL', 'The Professional Women\'s Hockey League began in January 2024 and gives three points for a regulation win, two for an overtime or shootout win and one for an overtime or shootout loss.'),
  ('Europe and the IIHF', 'The KHL (founded 2008), Sweden\'s SHL and Finland\'s Liiga; the IIHF runs the World Championships. Ice hockey has been an Olympic sport for men since 1920 and for women since 1998.'),
 ]),
])

ROOMS['tour-de-france.html'] = dict(name='Tour de France and road cycling', src=['Tour de France', 'Grand Tour (cycling)', 'Cycling monuments', 'General classification in the Tour de France', 'Hour record', 'Track cycling', 'UCI'], sec=[
 ('The Tour', [
  ('Origins', 'First run in 1903, organised by the newspaper L\'Auto; today about 21 stages over three weeks in July.'),
  ('Jerseys', 'Yellow for the overall leader (since 1919), green for the points classification (since 1953), white with red dots for the best climber (jersey since 1975) and white for the best young rider (since 1975).'),
  ('Time trials and bonuses', 'Individual and team time trials and short prologues are part of the route; time bonuses go to the first finishers on many stages.'),
  ('Crashes near the finish', 'Riders delayed by a crash in the final kilometres of a flat stage are given the same time as the group they were in.'),
  ('Time cut', 'Riders who finish a stage outside a time limit set from the winner\'s time are eliminated.'),
 ]),
 ('Disqualification and sanctions', [
  ('Doping', 'Riders who fail tests lose their results: Floyd Landis was stripped of the 2006 Tour, Alberto Contador of 2010, and Lance Armstrong of his seven titles (1999–2005) in 2012.'),
  ('Race offences', 'Holding on to team cars, dangerous sprinting, littering outside zones and abuse bring fines, time penalties and expulsion from the race.'),
 ]),
 ('The wider sport compared', [
  ('The other Grand Tours', 'Giro d\'Italia (1909, pink jersey since 1931) and Vuelta a España (1935, red jersey since 2010).'),
  ('Monuments', 'Milan–San Remo (1907), Tour of Flanders (1913), Paris–Roubaix (1896), Liège–Bastogne–Liège (1892) and Il Lombardia (1905).'),
  ('Disciplines', 'Road, track, mountain bike, BMX, cyclo-cross, gravel, trials and esports, each with UCI world championships.'),
  ('Track events', 'Sprint, keirin, team sprint, individual and team pursuit, madison, omnium, points race, scratch, elimination race, kilo and 500 m time trial.'),
  ('Hour record', 'The farthest distance ridden in one hour on a track. The UCI split the record into a traditional-bike record and a best human effort in 2000 and reunified it in 2014; Filippo Ganna set 56.792 km on 8 October 2022.'),
 ]),
])

ROOMS['chess.html'] = dict(name='World Chess Championship and the rules of chess', src=['World Chess Championship', 'Time control', 'Armageddon (chess)', 'Chess960', 'Encyclopaedia of Chess Openings', 'FIDE titles', 'Elo rating system', 'Rules of chess'], sec=[
 ('Championship history', [
  ('First matches', 'Wilhelm Steinitz beat Johannes Zukertort in 1886 in the first match billed as a world championship.'),
  ('FIDE and the split title', 'FIDE took over the title in 1948. It split in 1993 when Kasparov and Short played outside FIDE, and was reunified when Kramnik beat Topalov in 2006.'),
  ('Qualifying', 'The Candidates Tournament chooses the challenger; the FIDE World Cup, a knockout event, is one route into it.'),
 ]),
 ('Time controls and variants', [
  ('Time controls', 'Standard (classical) games give each player at least 60 minutes for a FIDE standard rating; rapid is over 10 and under 60 minutes; blitz 10 minutes or less; bullet under 3 minutes. Increments add time after every move.'),
  ('Armageddon', 'A tie-break game in which White has more time but Black wins the tie with a draw.'),
  ('Variants', 'Chess960 (Fischer Random, a shuffled back rank; a FIDE world championship since 2019), blindfold chess, simultaneous exhibitions and bughouse, played in pairs.'),
  ('Tournament formats', 'Round robins, knockouts and the Swiss system, in which players with similar scores meet; tie-breaks include Buchholz and Sonneborn–Berger.'),
 ]),
 ('Ratings, titles and openings', [
  ('Elo', 'FIDE adopted Arpad Elo\'s rating system in 1970.'),
  ('FIDE titles', 'Grandmaster (awarded since 1950), International Master, FIDE Master, Candidate Master, and the women\'s titles WGM, WIM, WFM and WCM. Grandmaster needs norms and a rating of 2500.'),
  ('ECO codes', 'The Encyclopaedia of Chess Openings classifies openings from A00 to E99 in five volumes, A to E.'),
 ]),
 ('Draws, forfeits and fair play', [
  ('Draws', 'Stalemate, insufficient material, agreement, threefold repetition and the 50-move rule on a player\'s claim; since 2014 fivefold repetition and 75 moves without a capture or pawn move end the game automatically.'),
  ('Touch-move and illegal moves', 'A player who deliberately touches a piece must move it if they can. In standard chess an illegal move gives the opponent extra time and a second one loses; in rapid and blitz the first completed illegal move can lose.'),
  ('Electronic devices', 'Carrying a phone or other device in the playing area can forfeit the game; proven computer assistance leads to bans.'),
  ('Flag fall', 'A player whose time runs out loses, unless the opponent cannot possibly checkmate, in which case the game is drawn.'),
 ]),
])

ROOMS['olympics.html'] = dict(name='The Olympic Games', src=['Ancient Olympic Games', 'Olympic Games', 'Winter Olympic Games', 'Youth Olympic Games', 'Paralympic Games', 'Discontinued sports in the Summer Olympics', 'ISU Judging System', 'Field hockey', 'Hockey5s'], sec=[
 ('Editions', [
  ('Ancient Games', 'Held at Olympia from 776 BC, traditionally, until AD 393, when Theodosius I ended pagan festivals.'),
  ('Modern Summer and Winter Games', 'The modern Summer Games began in Athens in 1896, the Winter Games in Chamonix in 1924. Both were held in the same year until 1992; from Lillehammer 1994 they alternate every two years.'),
  ('Youth Olympics', 'Summer Youth Games since Singapore 2010, Winter since Innsbruck 2012.'),
  ('Paralympics', 'The first Paralympic Games were in Rome in 1960, growing from the Stoke Mandeville Games of 1948; the Winter Paralympics began in 1976. Inclusion and adapted sport are explored in the <a href="accessibility-lab.html">Accessibility Lab</a>.'),
 ]),
 ('The programme', [
  ('Host-proposed sports', 'Since the Olympic Agenda 2020 reforms, hosts may propose extra sports: Tokyo added karate, skateboarding, sport climbing, surfing and baseball/softball; Los Angeles 2028 adds cricket (T20), flag football, lacrosse (sixes), squash and baseball/softball.'),
  ('Discontinued sports', 'Tug of war (1900–1920), polo, cricket (1900 only, returning in 2028), lacrosse, croquet, rackets, jeu de paume, motorboating (1908) and the art competitions (1912–1948). Golf returned in 2016 after 1900 and 1904; tennis returned in 1988 after 1924.'),
 ]),
 ('Scoring formats', [
  ('Figure skating', 'The 6.0 system was replaced by the ISU Judging System after the judging scandal at Salt Lake City 2002; it was first used at the Olympics in 2006.'),
  ('Gymnastics', 'Nadia Comăneci scored the first perfect 10 in 1976. Since 2006 scores are open-ended: a difficulty score plus an execution score out of 10.'),
  ('Decathlon and heptathlon', 'Each event converts to points on tables (the current ones date from 1985), so one total ranks the athletes.'),
 ]),
 ('Disqualification', [
  ('Doping', 'Athletes who test positive lose results and medals, which are reallocated; samples are stored and can be retested years later.'),
  ('False starts', 'In athletics one false start disqualifies the athlete (since 2010); swimmers are disqualified for any early start.'),
  ('Lane and technical infringements', 'Stepping out of lane on a bend, illegal strokes or turns in swimming, and equipment that breaks the rules all lead to disqualification.'),
 ]),
 ('Hockey (field) at the Games', [
  ('Olympic history', 'Men\'s hockey has been played at the Olympics since 1908 and women\'s since 1980; matches have been on artificial turf since 1976.'),
  ('Match format', 'Four 15-minute quarters since 2014, replacing two 35-minute halves. Drawn knockout matches go to a shoot-out, one attacker against the goalkeeper from the 23-metre line with eight seconds to score.'),
  ('Set pieces', 'Penalty corner (attackers insert the ball from the back line; at most five defenders behind it); penalty stroke from 6.4 m for an offence that stops a probable goal.'),
  ('Cards', 'Green: a two-minute suspension. Yellow: at least five minutes. Red: permanent.'),
  ('Other competitions compared', 'The Hockey World Cup (men 1971, women 1974), the FIH Pro League (2019), the former Champions Trophy (1978–2018), the EuroHockey League (2007), indoor hockey and Hockey5s.'),
 ]),
])

# Professional wrestling: the conventions every match is presented under, from the "Rules and other dramatic elements"
# section of the English Wikipedia article (read 22 December 2026). Match-specific rules live in the room's match encyclopedia.
ROOMS['wrestling.html'] = dict(name='Professional wrestling', src=['Professional wrestling', 'Professional wrestling match types', 'Pin (professional wrestling)'], sec=[
 ('How a match is won', [
  ('Pinfall', 'Both of the opponent\'s shoulders held on the mat, back down, while the referee slaps the mat three times. The count is stopped if any part of the pinned wrestler is touching or under the ropes. Using the ropes for leverage or holding the opponent\'s clothing is disallowed, and usually only cancels the pin.'),
  ('Submission', 'The opponent gives up, by tapping a free hand on the mat or the opponent (popularised by Ken Shamrock in 1997) or by telling the referee. A manager throwing in the towel counts as a submission.'),
  ('Knockout and technical submission', 'The referee lifts and drops the wrestler\'s arm; if it falls one or three times in a row (WWE practice), or the wrestler shows no reaction to a hand waved in front of the face, the opponent wins.'),
  ('Count-out', 'A wrestler outside the ring for a count of ten (twenty in some promotions, usually Japan) loses. Re-entering the ring breaks and restarts the count. In most major promotions a championship cannot change hands on a count-out.'),
  ('Forfeit', 'Rare: a wrestler who does not appear or refuses to compete loses. A forfeit can crown a new champion.'),
 ]),
 ('What disqualifies a wrestler', [
  ('Illegal holds', 'Refusing to break a hold when the opponent reaches the ropes, pulling hair, choking, biting or repeated closed-fist punches. The referee counts to five; failing to stop by five is a disqualification. A closed fist thrown in mid-air, such as a diving fist drop, is allowed.'),
  ('Deliberate injury', 'Attacking the eyes (raking, poking, gouging) or other deliberate harm. AAA stripped Sexy Star of the AAA Women\'s Championship after she legitimately injured Rosemary at Triplemanía XXV.'),
  ('Outside interference', 'A person not in the match striking or holding a wrestler. The wrestler attacked is awarded the win. A manager is allowed limited involvement at ringside, at the referee\'s discretion.'),
  ('Foreign objects', 'Striking an opponent with any object the match rules do not allow. A decision can be reversed if the referee sees the weapon before the pin or after the match.'),
  ('Low blows', 'A direct blow to the groin, unless the match rules allow it.'),
  ('Touching the referee', 'Intentionally laying hands on the referee, except pulling the referee away from a pin count without hurting them.'),
  ('Regional offences', 'Removing an opponent\'s mask (illegal in Mexico and sometimes in Japan) and throwing an opponent over the top rope (illegal in the National Wrestling Alliance).'),
  ('Seeing it happen', 'In WWE and most English-speaking promotions the referee must see the offence; video replay is usually not enough, except where the referee still sees the weapon in the offender\'s hand.'),
 ]),
 ('Penalties short of disqualification', [
  ('Public warnings and cards', 'Traditional European promotions caution severe or repeated fouls: a "public warning" in the UK, an avertissement in France and a yellow card in Germany. Three cautions mean disqualification (a red card in Germany). Stampede Wrestling in Calgary used the German cards from the late 1970s.'),
  ('Pure rules', 'In the ROH Pure Championship rules (also used by AEW), each wrestler has three rope breaks; once they are used, pins and holds on the ropes are legal. A first closed fist brings a warning, a second a disqualification, and judges decide a match that reaches its time limit.'),
  ('Referee discretion', 'Not every violation ends a match. Referees usually disqualify at once only for low blows, weapons, interference and assaulting the referee; other fouls get a count or a warning first.'),
 ]),
 ('Tag team rules', [
  ('Legal wrestlers', 'One wrestler per team is legal at a time. Partners change places by tagging hands while the incoming wrestler touches the corner turnbuckle or a tag rope; the outgoing wrestler has a five count to leave the ring.'),
  ('Illegal partners', 'Wrestlers waiting outside must stay out of the ring and avoid deliberate contact with opponents, or the referee reprimands them.'),
  ('Texas Tornado rules', 'Everyone is legal at once and no tags are needed. Every match under hardcore rules, with no disqualifications, works the same way in practice.'),
  ('The Outlaw Rule', 'A wrestler cannot pin their own tag team partner, even where the rules would technically allow it. It is named after the New Age Outlaws, the first team to try it to keep their titles.'),
 ]),
 ('Draws and no contests', [
  ('Draw', 'Both wrestlers disqualified at once, neither answering a ten count, or both winning at the same moment (two pins, or a pin and a submission together). A championship traditionally does not change hands on a draw. A time-limit draw comes when no one wins inside the time set.'),
  ('Double count-out', 'If every active wrestler is down in the ring together, the referee counts (usually to ten, twenty in Japan); if no one stands, the match is a draw. In a Last Man Standing match this count is the only way to win.'),
  ('No contest', 'Declared when the match cannot be won at all: excessive interference, the referee losing control, or an injury. It differs from a draw, where a winning condition was met.'),
 ]),
])
