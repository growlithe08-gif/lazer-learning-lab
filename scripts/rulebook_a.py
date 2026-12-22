# Rulebook dossiers, part A (23 December 2026): football, MotoGP, boxing, MMA, tennis, cricket, basketball.
# Each room holds only its own championship; other competitions appear only as comparison notes.
# Sources: the English Wikipedia articles named in each entry's src list, read 22-23 December 2026.

ROOMS = {}

ROOMS['fifa-world-cup.html'] = dict(name='FIFA World Cup and the Laws of the Game', src=['Laws of the Game (association football)', 'FIFA World Cup', 'International Football Association Board', 'Offside (association football)', 'Back-pass rule', 'Penalty card', 'Video assistant referee', 'Golden goal', 'Penalty shoot-out (association football)', 'FIFA Women\'s World Cup'], sec=[
 ('Tournament format', [
  ('Field size by era', 'The first World Cup in 1930 had 13 teams. Most tournaments from 1934 to 1978 had 16, the field grew to 24 in 1982 and to 32 in 1998. The 2026 tournament in Canada, Mexico and the United States is the first with 48 teams: 12 groups of four, the top two in each group and the eight best third-placed teams go into a round of 32, for 104 matches in all.'),
  ('The 1950 final group', 'The 1950 tournament had no final. Four teams played a last round-robin group; Uruguay beat Brazil 2–1 at the Maracanã on 16 July 1950 in the match that decided the title.'),
  ('Points in the group stage', 'A win was worth two points until the 1990 tournament. Three points for a win were first used at the 1994 World Cup in the United States.'),
  ('Group tie-breakers', 'Teams level on points are separated by goal difference, then goals scored, then head-to-head results among the tied teams. Fair-play points (deductions for yellow and red cards) were added for 2018, when Japan went through ahead of Senegal on fewer cards. Drawing of lots is the last resort.'),
  ('Knockout matches', 'A drawn knockout match goes to 30 minutes of extra time in two halves of 15 minutes, then to a penalty shoot-out. The first World Cup shoot-out was the 1982 semi-final between West Germany and France.'),
  ('Golden goal at the World Cup', 'The golden goal (first goal in extra time ends the match) was used at the 1998 and 2002 World Cups. Laurent Blanc scored the first World Cup golden goal, for France against Paraguay in 1998. The IFAB removed the golden and silver goal from the Laws in 2004.'),
  ('Squads and substitutes', 'Squads were 23 players up to 2018 and 26 at the 2022 tournament. Substitutes were first allowed at the 1970 World Cup, two per match; three were allowed from 1998, and five (with a sixth in extra time) from 2022.'),
  ('The Women\'s World Cup', 'The FIFA Women\'s World Cup began in China in 1991 with 12 teams, and its matches were 80 minutes long. It reached 32 teams in 2023; the women\'s tournament is a separate championship from the men\'s World Cup.'),
 ]),
 ('Eras of the Laws of the Game', [
  ('Offside', 'The 1863 Football Association rules allowed no forward pass at all. From 1866 an attacker needed three opponents between them and the goal line; the 1925 change to two opponents produced a surge in goals. Since 1990 an attacker level with the second-last opponent is onside.'),
  ('Yellow and red cards', 'Cards were introduced at the 1970 World Cup in Mexico, from an idea of referee Ken Aston. Evgeni Lovchev of the Soviet Union received the first yellow card in the opening match on 31 May 1970; the first red card at a World Cup was shown to Chile\'s Carlos Caszely in 1974.'),
  ('The back-pass rule', 'From 1992, after a defensive 1990 World Cup, goalkeepers may not handle a ball deliberately kicked to them by a team-mate. The 1994 World Cup was the first played under it; throw-ins were added to the rule in 1997.'),
  ('Penalty shoot-outs', 'The IFAB added kicks from the penalty mark to the Laws in 1970. Teams kick alternately (ABAB). An ABBA order, as in a tennis tie-break, was trialled from 2017 and dropped the following year.'),
  ('Goal-line technology and VAR', 'Goal-line technology was first used at a World Cup in 2014. The video assistant referee entered the Laws in March 2018 and made its World Cup debut that summer in Russia; semi-automated offside technology followed at Qatar 2022.'),
  ('Substitution history', 'No substitutes were allowed in the early decades. Over time the Laws moved from none to one, two, three and, from 2020, five substitutes in three stoppages, with an extra one in extra time; permanent concussion substitutes have been trialled since 2021.'),
  ('Three points for a win', 'England\'s Football League gave three points for a win from the 1981–82 season. FIFA used it at the 1994 World Cup, and it became the worldwide standard in the mid-1990s.'),
 ]),
 ('Fouls and sanctions', [
  ('Direct free kick offences', 'Charging, jumping at, kicking, pushing, striking, tackling or tripping an opponent carelessly, recklessly or with excessive force; holding; biting or spitting; deliberate handball. Inside a team\'s own penalty area these give a penalty kick.'),
  ('Cautions (yellow card)', 'Unsporting behaviour, dissent, persistent offences, delaying the restart, failing to respect the distance at a restart, entering or leaving the field without permission. Two cautions in one match equal a sending-off.'),
  ('Sending-off (red card)', 'Serious foul play, violent conduct, biting or spitting, denying an obvious goal-scoring opportunity by handball or an offence punishable by a free kick (with some exceptions inside the area since 2016), offensive or abusive language or gestures, a second caution.'),
  ('Tournament suspensions', 'At the World Cup a red card brings at least a one-match ban, and accumulated yellow cards lead to a suspension; single yellow cards are wiped after the quarter-finals so no player misses the final for one caution.'),
  ('Abandonment and forfeit', 'A team reduced to fewer than seven players cannot continue and the match is abandoned. A team that fields an ineligible player, refuses to play or causes an abandonment may forfeit the match, normally recorded as a 3–0 defeat.'),
 ]),
])

def _league(name, src, items_format, items_rules):
    return dict(name=name, src=src, sec=[('Competition format', items_format), ('Rules particular to this league', items_rules)])

ROOMS['premier-league.html'] = _league('Premier League', ['Premier League', 'Premier League Profit and Sustainability Rules', 'Video assistant referee'], [
  ('Clubs and season', 'The Premier League began in 1992 with 22 clubs and has had 20 since 1995–96. Each club plays the others home and away, 38 matches, with three points for a win and one for a draw.'),
  ('Separating clubs level on points', 'Goal difference, then goals scored, then head-to-head points and head-to-head away goals; a play-off is held only if a tie affects the title, relegation or European places and cannot otherwise be broken.'),
  ('Relegation and promotion', 'The bottom three go down to the EFL Championship. The Championship\'s top two go up automatically and the third goes up through the play-off final at Wembley.'),
 ], [
  ('Substitutes', 'Five substitutes in three stoppages, made permanent from 2022–23, from a bench of nine.'),
  ('VAR', 'The video assistant referee has been used since 2019–20, reviewing goals, penalties, direct red cards and mistaken identity.'),
  ('Squads and home-grown players', 'Each club names a 25-player squad for the season, of whom at least eight must be home-grown (trained for three seasons in England or Wales before turning 21); under-21 players may be added freely.'),
  ('Profit and Sustainability Rules', 'Clubs may lose no more than £105 million over three seasons. Breaches are punished with points deductions: Everton were docked 10 points in November 2023, reduced to 6 on appeal, and a further 2 in April 2024; Nottingham Forest were docked 4 points in March 2024.'),
 ])

ROOMS['la-liga.html'] = _league('La Liga', ['La Liga', 'Squad cost limit'], [
  ('Clubs and season', '20 clubs, 38 matches. Three points for a win have been given since 1995–96.'),
  ('Separating clubs level on points', 'La Liga puts head-to-head first: points between the tied clubs, then head-to-head goal difference, then overall goal difference, then goals scored.'),
  ('Relegation and promotion', 'Three clubs go down to the Segunda División. Two come up directly and a third through the Segunda play-offs.'),
 ], [
  ('VAR', 'Video review has been used since 2018–19.'),
  ('Squad cost limit', 'La Liga sets each club a spending limit on its squad (players and coaches) from its income; a club over its limit may not register new signings until it complies.'),
 ])

ROOMS['serie-a.html'] = _league('Serie A', ['Serie A', 'Serie A 2022–23'], [
  ('Clubs and season', '20 clubs since 2004–05 (18 before). Three points for a win since 1994–95.'),
  ('Separating clubs level on points', 'Head-to-head results come first, then head-to-head goal difference, overall goal difference and goals scored. A tie for the title or for the last safe place is settled by a one-match play-off (spareggio): Verona beat Spezia 3–1 in the relegation play-off of June 2023.'),
  ('Relegation and promotion', 'Three clubs go down to Serie B; two come up directly and a third through the Serie B play-offs.'),
 ], [
  ('VAR', 'Serie A adopted video review in 2017–18, among the first major leagues to do so.'),
 ])

ROOMS['bundesliga.html'] = _league('Bundesliga', ['Bundesliga', '50+1 rule'], [
  ('Clubs and season', '18 clubs, 34 matches; three points for a win since 1995–96.'),
  ('Separating clubs level on points', 'Goal difference, then goals scored, then head-to-head results.'),
  ('Relegation and promotion', 'The bottom two go down to the 2. Bundesliga; the 16th-placed club plays the 2. Bundesliga\'s third-placed club over two legs for the last place.'),
 ], [
  ('The 50+1 rule', 'A club\'s members must hold a majority of the voting rights in its football company, so outside investors cannot take control; Bayer Leverkusen and VfL Wolfsburg are exempt because their company backers funded them for more than 20 years.'),
  ('VAR', 'Video review has been used since 2017–18.'),
 ])

ROOMS['ligue-1.html'] = _league('Ligue 1', ['Ligue 1'], [
  ('Clubs and season', '18 clubs since 2023–24 (20 before), 34 matches; three points for a win since 1994–95.'),
  ('Separating clubs level on points', 'Goal difference first, then head-to-head results and goals scored.'),
  ('Relegation and promotion', 'The bottom two go down to Ligue 2; the 16th-placed club plays a two-legged play-off against the winner of the Ligue 2 play-offs.'),
 ], [
  ('VAR', 'Video review has been used since 2018–19.'),
  ('DNCG financial control', 'The DNCG audits club finances each year and can cap a club\'s payroll, ban signings or relegate it administratively.'),
 ])

ROOMS['efl.html'] = _league('English Football League', ['English Football League', 'EFL Championship play-offs'], [
  ('Three divisions', 'The Championship, League One and League Two have 24 clubs each and 46 matches a season. Three points for a win started here, in 1981–82.'),
  ('Promotion and play-offs', 'Championship: top two up, third to sixth into the play-offs. League One: top two up, third to sixth play-offs. League Two: top three up, fourth to seventh play-offs. Every play-off final is at Wembley.'),
  ('Relegation', 'Three go down from the Championship, four from League One and two from League Two to the National League.'),
 ], [
  ('Administration penalty', 'A club entering administration is docked 12 points.'),
  ('Financial rules', 'The Championship uses Profitability and Sustainability Rules; Leagues One and Two use a salary cost management protocol that limits wages to a share of turnover.'),
 ])

ROOMS['motogp.html'] = dict(name='MotoGP World Championship', src=['Grand Prix motorcycle racing', 'MotoGP', 'Moto2', 'Moto3', 'MotoE World Championship', 'Grand Prix motorcycle racing classes'], sec=[
 ('Classes through the eras', [
  ('500cc (1949–2001)', 'The premier class from the first season in 1949, two-strokes dominating from the 1970s.'),
  ('MotoGP 990cc (2002–2006)', 'Four-stroke engines up to 990cc replaced the 500cc two-strokes, which were allowed alongside them in 2002.'),
  ('800cc (2007–2011) and 1000cc (2012–2026)', 'Capacity fell to 800cc for safety and rose again to 1000cc, with a maximum bore of 81 mm and four cylinders.'),
  ('850cc rules from 2027', 'From 2027 engines shrink to 850cc with a maximum bore of 75 mm, fuel tanks drop to 20 litres of fully sustainable fuel, ride-height and holeshot devices are banned and aerodynamics are reduced.'),
  ('Moto2 and Moto3', 'Moto2 replaced the 250cc class in 2010 with a spec Honda 600cc engine, a Triumph 765cc triple from 2019. Moto3 replaced the 125cc class in 2012 with 250cc single-cylinder four-strokes.'),
  ('MotoE', 'An electric series that ran as a World Cup from 2019 and a World Championship from 2023.'),
  ('Retired classes', '350cc (1949–1982), 250cc (1949–2009), 125cc (1949–2011), 50cc (1962–1983), 80cc (1984–1989) and the Sidecar class (1949–1996 in the Grand Prix championship).'),
 ]),
 ('Weekend format', [
  ('Practice and qualifying', 'Since 2013 qualifying is split: riders outside the top ten after practice go to Q1, and its two fastest join the top ten in Q2, which sets the first four rows.'),
  ('Tissot Sprint', 'Since 2023 every Grand Prix weekend has a Saturday sprint over about half the race distance, paying 12-9-7-6-5-4-3-2-1 points to the top nine.'),
  ('The Grand Prix points scale', 'Since 1993: 25-20-16-13-11-10-9-8-7-6-5-4-3-2-1 for the top fifteen.'),
  ('Flag-to-flag races', 'Since 2005 a race is not stopped for rain: a white flag allows riders to pit and swap to a second bike with different tyres.'),
  ('Concessions', 'Since 2024 manufacturers are ranked A to D on results; lower ranks get more testing, more engines and more wildcard entries.'),
 ]),
 ('Penalties and disqualification', [
  ('Long lap and ride-through', 'The long lap penalty (introduced in 2019) sends a rider through a longer loop marked on the run-off; double long laps, ride-throughs, time penalties and grid penalties follow for more serious or repeated offences.'),
  ('Track limits', 'Riding on the green paint beyond the kerbs is policed lap by lap: lap times are cancelled in qualifying, and repeated or gaining offences bring penalties in races.'),
  ('Tyre pressure rule', 'A minimum front tyre pressure must be held for a set share of the race; breaches bring time penalties.'),
  ('Black flag', 'A black flag with the rider\'s number orders them into the pits, disqualified; a black flag with an orange disc calls in a bike with a dangerous mechanical problem.'),
  ('Technical disqualification', 'A bike that fails scrutineering after the race, for weight, fuel or an illegal part, loses its result.'),
 ]),
])

ROOMS['boxing-championship.html'] = dict(name='Professional boxing world championships', src=['Weight class (boxing)', 'Cruiserweight (boxing)', 'Bridgerweight', 'World Boxing Association', 'World Boxing Council', 'International Boxing Federation', 'World Boxing Organization', 'The Ring (magazine)', 'Lineal championship', 'Boxing scoring', 'Glossary of boxing'], sec=[
 ('Weight divisions', [
  ('The 17 traditional divisions', 'Minimumweight 105 lb, light flyweight 108, flyweight 112, super flyweight 115, bantamweight 118, super bantamweight 122, featherweight 126, super featherweight 130, lightweight 135, super lightweight 140, welterweight 147, super welterweight 154, middleweight 160, super middleweight 168, light heavyweight 175, cruiserweight 200 and heavyweight with no upper limit.'),
  ('Cruiserweight', 'Created by the WBC in 1979 at 190 lb for fighters too heavy for light heavyweight and too light for the heavyweights; the limit was later raised to 195 lb and then 200 lb.'),
  ('Bridgerweight', 'The WBC created bridgerweight in 2020, from 200 to 224 lb, between cruiserweight and heavyweight.'),
 ]),
 ('Who crowns the champions', [
  ('Sanctioning bodies', 'The WBA traces back to the National Boxing Association of 1921 and took its present name in 1962. The WBC was founded in 1963, the IBF in 1983 and the WBO in 1988. A fighter holding all four belts at once is the undisputed champion.'),
  ('NYSAC and NBA eras', 'Before the four bodies, the New York State Athletic Commission and the National Boxing Association each recognised world champions, and at times recognised different men.'),
  ('The Ring and the lineal champion', 'The Ring magazine has awarded championship belts since 1922. The lineal champion is the man who beat the man: the title passes only by defeat in the ring, not by a sanctioning body\'s ruling.'),
 ]),
 ('Rounds and results', [
  ('Scheduled rounds', 'Professional bouts are scheduled for 4, 6, 8, 10 or 12 three-minute rounds. World title fights were 15 rounds until the WBC cut them to 12 in 1983 after the death of Duk-koo Kim; the WBA and IBF followed later in the decade.'),
  ('Ten-point must system', 'Each of three judges gives the winner of a round 10 points and the loser 9 or fewer; knockdowns and deducted points lower the loser\'s score.'),
  ('Results', 'KO (counted out), TKO (referee stoppage), RTD (the corner retires its fighter between rounds), UD unanimous decision, SD split decision, MD majority decision, draws (unanimous, split or majority), DQ disqualification, NC no contest, and technical decision when an accidental foul stops a fight after the set number of rounds.'),
  ('Three-knockdown rule', 'Some commissions and title bouts end a fight automatically when a boxer is knocked down three times in one round; many world title fights waive it, so the rule depends on where and under whom the fight is held.'),
 ]),
 ('Fouls and disqualification', [
  ('Fouls', 'Low blows, head-butts, holding, hitting behind the head (rabbit punches) or on the back, hitting after the bell, hitting a downed opponent, elbows, and pushing.'),
  ('Penalties', 'The referee warns, then deducts a point; repeated or deliberate fouls bring disqualification.'),
  ('Weigh-ins', 'Fighters weigh in the day before; a boxer over the limit usually cannot win the vacant or held title. The IBF adds a second-day check that limits weight regained.'),
 ]),
])

ROOMS['ufc.html'] = dict(name='UFC and mixed martial arts', src=['Unified Rules of Mixed Martial Arts', 'Ultimate Fighting Championship', 'Pride Fighting Championships', 'ONE Championship', 'Weight classes in mixed martial arts'], sec=[
 ('Weight classes', [
  ('Unified Rules classes', 'Strawweight 115 lb, flyweight 125, bantamweight 135, featherweight 145, lightweight 155, welterweight 170, middleweight 185, light heavyweight 205, heavyweight 265 and super heavyweight above 265. The Association of Boxing Commissions added super lightweight 165, super welterweight 175, super middleweight 195 and cruiserweight 225 in 2017.'),
  ('UFC divisions', 'The UFC uses the men\'s divisions from flyweight to heavyweight and women\'s divisions from strawweight upward.'),
  ('Atomweight', 'Atomweight, 105 lb, is a women\'s class used by promotions such as Invicta FC and ONE Championship, not by the UFC.'),
 ]),
 ('Rule sets', [
  ('Unified Rules', 'Drafted with the New Jersey State Athletic Control Board in 2000–2001 and adopted by the Association of Boxing Commissions in 2009, with revisions in 2017. Rounds last five minutes; non-title fights have three rounds and title fights and UFC main events five.'),
  ('PRIDE rules', 'PRIDE Fighting Championships (Japan, 1997–2007) used a ten-minute first round followed by five-minute rounds, fought in a ring, and allowed soccer kicks and stomps to a grounded opponent while banning elbows to the head.'),
  ('ONE Championship rules', 'ONE judges the whole fight rather than round by round, allows knees to the head of a grounded opponent, and controls weight with hydration testing.'),
  ('Octagon, cage and ring', 'The UFC has fought in its eight-sided Octagon since UFC 1 on 12 November 1993. Other promotions use round or hexagonal cages; PRIDE and ONE used rings.'),
 ]),
 ('How fights end', [
  ('Finishes', 'Knockout; technical knockout (referee, doctor or corner stoppage); submission, by tap-out or verbal submission, or technical submission when a fighter is choked unconscious or a limb is damaged.'),
  ('Submission families', 'Chokes: rear-naked, guillotine, triangle, arm-triangle, d\'Arce, anaconda, north-south, Ezekiel. Joint locks: armbar, kimura, americana, kneebar, heel hook, toe hold, straight ankle lock.'),
  ('Decisions', 'Three judges score each round 10-9, 10-8 or 10-7. Results: unanimous, split or majority decision, and unanimous, split or majority draw.'),
  ('Other outcomes', 'Disqualification for a deliberate foul; no contest for an accidental foul that ends a fight early, or when a result is overturned for a failed drug test.'),
  ('Tournaments', 'UFC 1 was an eight-man one-night tournament. PRIDE ran Grand Prix tournaments (open weight in 2000 and 2006, heavyweight in 2004); the PFL runs a regular season with play-offs.'),
 ]),
 ('Fouls', [
  ('Banned techniques', 'Head-butts, eye-gouging, biting, hair-pulling, fish-hooking, groin strikes, small-joint manipulation, strikes to the spine or the back of the head, throat strikes, and kicks or knees to the head of a grounded opponent.'),
  ('The 12-to-6 elbow', 'The downward 12-to-6 elbow was long banned under the Unified Rules; the Association of Boxing Commissions voted in 2024 to remove the ban, and adoption depends on each commission.'),
  ('Penalties', 'Warnings, point deductions and disqualification; a fighter who misses weight forfeits part of the purse and cannot win the title.'),
 ]),
])

ROOMS['tennis.html'] = dict(name='Tennis: Grand Slams and the tours', src=['Grand Slam (tennis)', 'Tennis scoring system', 'Tiebreak (tennis)', 'Hawk-Eye', 'Davis Cup', 'Billie Jean King Cup', 'Laver Cup', 'ATP Tour Masters 1000', 'WTA 1000 tournaments'], sec=[
 ('Surfaces', [
  ('The four Slams today', 'Australian Open hard court (Melbourne Park, since 1988; grass before), French Open clay, Wimbledon grass, US Open hard court (since 1978).'),
  ('Retired surfaces', 'The US Open was played on grass until 1974 and on clay (Har-Tru) from 1975 to 1977. Indoor carpet was dropped from the ATP Tour after 2008.'),
 ]),
 ('Scoring', [
  ('Match length', 'Men\'s Grand Slam singles are best of five sets; women\'s singles and almost all other tour matches are best of three.'),
  ('Tie-breaks', 'The tie-break was devised by James Van Alen and first used at a Grand Slam at the 1970 US Open. Since 2022 all four Slams play a 10-point tie-break at 6–6 in the final set; before that each Slam had its own rule, and the French Open had no final-set tie-break.'),
  ('Doubles', 'ATP and WTA tour doubles have used no-ad scoring (a deciding point at deuce) and a 10-point match tie-break instead of a third set since 2006.'),
 ]),
 ('Officiating and conduct', [
  ('Electronic line calling', 'Hawk-Eye challenges began in 2006. Live electronic line calling replaced line judges at all ATP events from 2025, and Wimbledon dropped its line judges for the 2025 Championships.'),
  ('Shot clock', 'A 25-second serve clock between points has been used at the Slams since 2018.'),
  ('Code of conduct', 'Violations (ball or racquet abuse, audible obscenity, coaching where banned, time violations) bring a warning, then a point penalty, then a game penalty, then default. Novak Djokovic was defaulted from the 2020 US Open on 6 September 2020 after a ball he hit away struck a line judge.'),
 ]),
 ('Tiers, team events and disciplines', [
  ('Tour tiers', 'ATP Masters 1000 (nine events) and WTA 1000 rank just below the Slams; each season ends with the ATP Finals and the WTA Finals for the top eight.'),
  ('Team competitions', 'Davis Cup (men\'s nations, since 1900); Billie Jean King Cup (women\'s nations, founded as the Federation Cup in 1963, renamed in 2020); Laver Cup (Europe against the World, since 2017); United Cup (mixed nations, since 2023).'),
  ('Disciplines', 'Singles, doubles and mixed doubles; wheelchair singles and doubles, and quad events for players with impairment in three or more limbs, are held at all four Slams.'),
 ]),
])

ROOMS['cricket.html'] = dict(name='Cricket: Tests, ODIs and T20Is', src=['Test cricket', 'One Day International', 'Twenty20 International', 'The Hundred (cricket)', 'Timeless Test', 'Dismissal (cricket)', 'Duckworth–Lewis–Stern method', 'Decision Review System', 'Powerplay (cricket)'], sec=[
 ('Formats', [
  ('Test cricket', 'The first Test was played in Melbourne between Australia and England from 15 to 19 March 1877. Tests now last up to five days with two innings a side.'),
  ('Timeless Tests', 'Some Tests were played to a finish with no time limit. The last, at Durban in March 1939, was abandoned as a draw after ten days so England could catch their ship home.'),
  ('First-class and List A', 'First-class cricket covers multi-day matches with two innings a side, Tests included; List A covers one-day limited-overs matches, ODIs included.'),
  ('One Day Internationals', 'The first ODI was played in Melbourne on 5 January 1971. The first three World Cups (1975, 1979, 1983) were 60 overs a side; 50 overs has been standard since the 1987 World Cup.'),
  ('T20 and T20 Internationals', 'Twenty20 began in English domestic cricket in 2003; the first men\'s T20 International was Australia against New Zealand in Auckland on 17 February 2005.'),
  ('The Hundred', 'An English competition from 2021: 100 balls an innings, bowled in sets of five or ten from each end.'),
 ]),
 ('Trophies', [
  ('Bilateral series', 'The Ashes between England and Australia dates from 1882–83; the Border–Gavaskar Trophy between India and Australia from 1996–97.'),
  ('ICC events', 'Cricket World Cup (1975), T20 World Cup (2007), Champions Trophy (first held in 1998) and the World Test Championship, whose first final was in 2021.'),
 ]),
 ('The ten ways to be out', [
  ('Dismissals', 'Bowled, caught, leg before wicket, run out, stumped, hit wicket, hit the ball twice, obstructing the field, timed out and retired out. Handled the ball was folded into obstructing the field in 2017.'),
  ('Timed out', 'A new batter must be ready within the set time; Angelo Mathews became the first player timed out in international cricket, for Sri Lanka against Bangladesh at the World Cup on 6 November 2023.'),
 ]),
 ('Playing regulations', [
  ('Duckworth–Lewis–Stern', 'Rain-reduced targets are reset with the Duckworth–Lewis method, used internationally from 1997 and renamed Duckworth–Lewis–Stern after Steven Stern revised it in 2014.'),
  ('Powerplays', 'In ODIs only two fielders may stand outside the 30-yard circle in overs 1–10, four in overs 11–40 and five in overs 41–50. In T20s the powerplay covers the first six overs.'),
  ('Decision Review System', 'DRS was trialled in 2008 and used officially from 2009: each side may ask for a limited number of reviews, using ball-tracking and edge detection, with umpire\'s call for marginal cases.'),
  ('Follow-on', 'In a five-day Test a side leading by 200 runs or more on first innings may make its opponents bat again at once.'),
  ('Ties in limited-overs matches', 'A tied match goes to a super over. After the 2019 World Cup final was decided on boundaries scored, the ICC changed the rule so super overs repeat until there is a winner.'),
 ]),
 ('Offences and penalties', [
  ('No-balls and free hits', 'Overstepping the crease is a no-ball; in ODIs and T20Is the next delivery is a free hit from which the batter cannot be out bowled or caught.'),
  ('Ball-tampering', 'Changing the condition of the ball brings five penalty runs and a replacement ball, with bans for the players involved. Using saliva on the ball was banned in 2020, permanently from 2022.'),
  ('Stop clock', 'In white-ball internationals since 2024 the fielding side must start each over within 60 seconds of the last; a third breach in an innings costs five penalty runs.'),
 ]),
])

ROOMS['nba.html'] = dict(name='NBA and the rules of basketball', src=['National Basketball Association', 'Basketball Association of America', 'American Basketball Association', 'Shot clock', 'Three-point field goal', 'Elam Ending', 'NBA Cup', 'NBA play-in tournament', 'NBA draft lottery', '3x3 basketball'], sec=[
 ('Leagues behind the NBA', [
  ('BAA and NBL', 'The Basketball Association of America began in 1946 and merged with the National Basketball League in 1949 to form the NBA.'),
  ('ABA', 'The American Basketball Association played from 1967 to 1976 with a red, white and blue ball and the three-point shot; the Nets, Nuggets, Pacers and Spurs joined the NBA in 1976.'),
 ]),
 ('Rules eras', [
  ('Shot clock', 'The 24-second clock arrived in 1954–55, proposed by Syracuse owner Danny Biasone. The clock resets to 14 seconds after an offensive rebound since 2018–19.'),
  ('Three-point line', 'The NBA adopted the three-point line in 1979–80 at 22 ft in the corners and 23 ft 9 in at the top. It was shortened to 22 ft all round from 1994 to 1997 and then restored.'),
  ('Zone defence and hand-checking', 'Illegal-defence rules were replaced in 2001 by a defensive three-second rule that allows zones. Hand-checking on the perimeter was outlawed from 2004–05.'),
  ('Coach\'s challenge', 'Each coach may challenge one call per game since 2019–20.'),
 ]),
 ('Season and play-offs', [
  ('Play-In Tournament', 'Since 2021 the teams seeded 7 to 10 in each conference play in for the last two play-off places.'),
  ('Series length', 'First-round series were best of five from 1984 to 2002 and have been best of seven since 2003, like every other round.'),
  ('NBA Cup', 'An in-season tournament since 2023, played inside regular-season games, with knockout rounds and a final in Las Vegas.'),
  ('Draft lottery', 'The lottery began in 1985, was weighted from 1990, and since 2019 gives the three worst teams equal 14% odds of the first pick.'),
  ('All-Star Game formats', 'East against West for most of its history; captains picked teams from 2018 to 2023; the target-score Elam Ending was used in the All-Star Game from 2020.'),
 ]),
 ('Fouls and ejections', [
  ('Personal fouls', 'Six personal fouls disqualify a player. A team over the foul limit in a quarter gives free throws for every further defensive foul.'),
  ('Flagrant and technical fouls', 'Flagrant 1 (unnecessary contact) gives two shots and possession; flagrant 2 (unnecessary and excessive) also ejects. Two technical fouls eject a player or coach.'),
  ('Violations', 'Travelling, double dribble, three seconds in the lane, eight seconds to cross half-court, shot-clock violation, goaltending and basket interference.'),
 ]),
 ('Other competitions compared', [
  ('WNBA', 'Founded in 1997. Its shot clock was 30 seconds until 2006 and is now 24; its three-point line is 22 ft 1.75 in (6.75 m) since 2013.'),
  ('FIBA', 'International rules moved to a 24-second clock in 2000 and to a 6.75 m three-point line in 2010; players foul out on five fouls.'),
  ('3x3', 'Half-court, three a side, a 12-second shot clock, first to 21 points or the leader after ten minutes; an Olympic event since Tokyo 2020.'),
 ]),
])
