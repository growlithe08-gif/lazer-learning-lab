#!/usr/bin/env python3
"""T8df: All-Time Record Holders & Milestone Ledger data for Wing 06 championship pages.
Every row carries its own as-of note and source link. Facts were read from the linked pages on 7 December 2026."""
import json,os
S={
 'f1':'https://www.formula1.com/en/latest/article/in-numbers-the-incredible-records-hamilton-holds-ahead-of-his-400th-grand-prix.1yNnQ8vuefRFhQj4AprTh0',
 'pl':'https://www.premierleague.com/en/news/4204873',
 'll':'https://en.wikipedia.org/wiki/La_Liga_records_and_statistics',
 'sa':'https://en.wikipedia.org/wiki/Football_records_in_Italy',
 'bl':'https://www.bundesliga.com/en/bundesliga/news/bundesliga-records-goals-titles-attendances-for-players-and-clubs-24220',
 'l1':'https://en.wikipedia.org/wiki/List_of_Ligue_1_records_and_statistics',
 'efl':'https://en.wikipedia.org/wiki/List_of_footballers_in_England_by_number_of_league_appearances',
 'wc':'https://www.skysports.com/football/news/11095/13564837/world-cup-2026-golden-boot-race-kylian-mbappe-beats-lionel-messi-to-become-top-goalscorer',
 'wcw':'https://en.wikipedia.org/wiki/FIFA_World_Cup_top_goalscorers',
 'nba':'https://en.wikipedia.org/wiki/List_of_NBA_career_scoring_leaders',
 'mlb':'https://en.wikipedia.org/wiki/List_of_Major_League_Baseball_career_home_run_leaders',
 'nfl':'https://en.wikipedia.org/wiki/List_of_NFL_career_passing_yards_leaders',
 'moto':'https://www.wikiwand.com/en/articles/List_of_500cc/MotoGP_rider_records',
 'motog':'https://www.guinnessworldrecords.com/world-records/79599-most-world-motorcycle-championship-500cc-titles',
 'ten':'https://en.wikipedia.org/wiki/List_of_Grand_Slam_and_related_tennis_records',
 'cri':'https://en.wikipedia.org/wiki/List_of_Test_cricket_records',
 'box':'https://en.wikipedia.org/wiki/Longest_reigning_heavyweight_champions',
 'chess':'https://en.wikipedia.org/wiki/World_Chess_Championship',
 'tdf':'https://www.guinnessworldrecords.com/world-records/64397-most-tour-de-france-wins',
 'tdfs':'https://www.wikiwand.com/en/articles/Tour_de_France_records_and_statistics',
 'wrc':'https://en.wikipedia.org/wiki/List_of_World_Rally_Championship_records',
 'oly':'https://olympics.com/en/news/olympics-records-most-medals-michael-phelps-youngest-medallists',
 'db':'athlete-directory.js'}
L={
'f1.html':('Formula 1',[
 ['World Championships (joint most)','Lewis Hamilton and Michael Schumacher','7 each','Before the 2026 São Paulo Grand Prix (article of 5 Nov 2026)','f1'],
 ['Grand Prix wins','Lewis Hamilton','106','Before the 2026 São Paulo Grand Prix','f1'],
 ['Pole positions','Lewis Hamilton','105','Before the 2026 São Paulo Grand Prix','f1'],
 ['Podium finishes','Lewis Hamilton','209','Before the 2026 São Paulo Grand Prix','f1'],
 ['Wins at a single circuit','Lewis Hamilton (Silverstone)','9','Before the 2026 São Paulo Grand Prix','f1'],
 ['Consecutive points finishes','Lewis Hamilton','48','Before the 2026 São Paulo Grand Prix','f1'],
 ['Most race starts','Fernando Alonso','445 (Lab F1 database)','Lab F1 database, through the 2026 Qatar round (round 22)','db']]),
'premier-league.html':('Premier League',[
 ['All-time top scorer','Alan Shearer','260 goals (Harry Kane second with 213)','Premier League article, retrieved 7 Dec 2026','pl'],
 ['Most appearances','James Milner','654','Set in February 2026 (passed Gareth Barry\'s 653)','pl'],
 ['Most points in a season','Manchester City','100 (2017/18)','Premier League article','pl'],
 ['Most clean sheets in a season','Chelsea','25 (2004/05)','Premier League article','pl']]),
'la-liga.html':('La Liga',[
 ['All-time top scorer','Lionel Messi','474 league goals','Wikipedia page, retrieved 7 Dec 2026 (goals table labelled to 20 May 2019)','ll'],
 ['Most appearances (joint)','Andoni Zubizarreta and Joaquín','622 each','As of 25 May 2026','ll'],
 ['Most points in a season','Real Madrid','100 (2011–12); Barcelona matched it in 2012–13','Wikipedia page','ll'],
 ['Most league goals in a season','Lionel Messi','50 (2011–12)','Wikipedia page','ll']]),
'serie-a.html':('Serie A',[
 ['All-time top scorer','Silvio Piola','274 goals','As of 26 August 2024','sa'],
 ['Most appearances','Gianluigi Buffon','657','As of 26 August 2024','sa']]),
'bundesliga.html':('Bundesliga',[
 ['All-time top scorer','Gerd Müller','365 goals for Bayern Munich (1964–79)','Bundesliga.com article, figures as of 6 Nov 2023','bl'],
 ['Most appearances','Karl-Heinz Körbel','602 (all for Eintracht Frankfurt)','Bundesliga.com article','bl'],
 ['Most points in a season','Bayern Munich','91 (2012/13)','Bundesliga.com article','bl'],
 ['Most goals in a season','Robert Lewandowski','41 (2020/21)','Bundesliga.com article','bl']]),
'ligue-1.html':('Ligue 1',[
 ['All-time top scorer','Delio Onnis','299 goals in 449 games','Wikipedia page, lists run to 2025–26','l1'],
 ['Most appearances','Mickaël Landreau','618','Wikipedia page','l1'],
 ['Most points in a season','Paris Saint-Germain','96 (2015–16)','Wikipedia page','l1'],
 ['Most goals in a season','Josip Skoblar','44','Wikipedia page','l1']]),
'efl.html':('English Football League',[
 ['Most league appearances in England','Peter Shilton','1,005','Wikipedia list, 16 Oct 2026','efl'],
 ['Second most','Tony Ford','931','Wikipedia list, 16 Oct 2026','efl'],
 ['Third most','Graham Alexander','833','Wikipedia list, 16 Oct 2026','efl']]),
'fifa-world-cup.html':('FIFA World Cup',[
 ['All-time top scorer (men)','Kylian Mbappé','22 goals','After the 2026 final (Mbappé passed Messi and Klose)','wc'],
 ['2026 Golden Boot','Kylian Mbappé','10 goals (Messi 8; Haaland and Bellingham 7)','2026 tournament','wc'],
 ['2026 champions','Spain','Beat Argentina 1–0 in the final','2026 tournament','wc'],
 ['Previous record before 2026','Miroslav Klose','16 goals (Ronaldo 15, Müller 14)','Through the 2022 tournament','wcw'],
 ['Most goals in one tournament','Just Fontaine (France)','13 (1958)','Wikipedia page','wcw']]),
'nba.html':('NBA',[
 ['Career points leader','LeBron James','43,628','As of 20 Nov 2026','nba'],
 ['Second','Kareem Abdul-Jabbar','38,387','As of 20 Nov 2026','nba'],
 ['Third','Karl Malone','36,928','As of 20 Nov 2026','nba'],
 ['Fourth and fifth','Kobe Bryant 33,643; Kevin Durant 32,954','','As of 20 Nov 2026','nba']]),
'mlb.html':('MLB',[
 ['Career home runs','Barry Bonds','762','As of 30 Jun 2026','mlb'],
 ['Second','Hank Aaron','755','As of 30 Jun 2026','mlb'],
 ['Third','Babe Ruth','714','As of 30 Jun 2026','mlb'],
 ['Fourth and fifth','Albert Pujols 703; Alex Rodriguez 696','','As of 30 Jun 2026','mlb']]),
'nfl.html':('NFL',[
 ['Career passing yards','Tom Brady','89,214','As of Week 5 of the 2026 season','nfl'],
 ['Second','Drew Brees','80,358','As of Week 5 of the 2026 season','nfl'],
 ['Third','Peyton Manning','71,940','As of Week 5 of the 2026 season','nfl'],
 ['Fourth and fifth','Brett Favre 71,838; Aaron Rodgers 67,508','','As of Week 5 of the 2026 season','nfl']]),
'motogp.html':('MotoGP',[
 ['Most premier-class race wins','Valentino Rossi','89 (372 starts)','As of the 2025 Valencian Grand Prix','moto'],
 ['Most premier-class podiums','Valentino Rossi','199','As of the 2025 Valencian Grand Prix','moto'],
 ['Most premier-class poles','Marc Márquez','74','As of the 2025 Valencian Grand Prix','moto'],
 ['Most premier-class titles','Giacomo Agostini and Marc Márquez','8 each (Márquez equalled Agostini on 22 Nov 2026)','Guinness World Records page','motog']]),
'tennis.html':('Tennis',[
 ['Grand Slam singles titles (men)','Novak Djokovic','24','Wikipedia page, data to mid-2026','ten'],
 ['Grand Slam singles titles (women)','Margaret Court','24 (Serena Williams 23)','Wikipedia page, data to mid-2026','ten'],
 ['Australian Open (men)','Novak Djokovic','10','Wikipedia page','ten'],
 ['French Open (men)','Rafael Nadal','14','Wikipedia page','ten'],
 ['Wimbledon (men)','Roger Federer','8','Wikipedia page','ten']]),
'cricket.html':('Cricket (Test)',[
 ['Most Test runs','Sachin Tendulkar','15,921 (Joe Root second, 14,278)','Table updated 14 Jul 2026','cri'],
 ['Most Test wickets','Muttiah Muralitharan','800','Table updated 12 Jul 2024','cri'],
 ['Highest Test innings','Brian Lara','400* v England, Antigua, 2004','Table updated 7 Jul 2025','cri'],
 ['Best bowling in an innings','Jim Laker','10 for 53, Old Trafford 1956','Wikipedia page','cri'],
 ['Best bowling in a match','Jim Laker','19 for 90, Old Trafford 1956','Wikipedia page','cri'],
 ['Most Test centuries and matches','Sachin Tendulkar','51 centuries; 200 matches','Table updated 14 Jul 2026 / 11 Mar 2024','cri']]),
'boxing-championship.html':('Boxing (heavyweight)',[
 ['Longest single heavyweight reign','Joe Louis','11 years, 8 months, 8 days (4,270 days)','As of 1 Jul 2026','box'],
 ['Youngest heavyweight champion','Mike Tyson','20 years, 4 months, 23 days (WBC, 22 Nov 1986)','As of 31 Aug 2026','box']]),
'chess.html':('Chess',[
 ['Longest-reigning world champion','Emanuel Lasker','27 years (1894–1921)','Wikipedia page, retrieved 7 Dec 2026','chess'],
 ['Most championship-match wins','Lasker, Kasparov and Karpov','6 each (a successful defence counts as a win)','Wikipedia page','chess'],
 ['Youngest undisputed world champion','Gukesh Dommaraju','Age 18 (2024; beat Ding Liren 7½–6½)','Wikipedia page','chess']]),
'tour-de-france.html':('Tour de France',[
 ['Most overall victories (joint)','Jacques Anquetil, Eddy Merckx, Bernard Hinault, Miguel Indurain, Tadej Pogačar','5 each (Pogačar: 2020–21, 2024–26)','Guinness World Records page','tdf'],
 ['Most stage wins','Mark Cavendish','35','Page reflects the 2025 edition','tdfs'],
 ['Stripped results','Lance Armstrong','All results since 1 Aug 1998 disqualified','Page note','tdfs']]),
'world-rally.html':('World Rally Championship',[
 ['Most drivers\' titles (joint)','Sébastien Loeb and Sébastien Ogier','9 each','Wikipedia page, retrieved 7 Dec 2026','wrc'],
 ['Most event wins','Sébastien Loeb','80','Wikipedia page','wrc'],
 ['Most stage wins','Sébastien Loeb','939','Wikipedia page','wrc'],
 ['Most podiums','Sébastien Ogier','121 (Loeb 120)','Wikipedia page','wrc'],
 ['Youngest champion','Kalle Rovanperä','22 years, 1 day (2022)','Wikipedia page','wrc']]),
'olympics.html':('Olympic Games',[
 ['Most medals (men\'s record)','Michael Phelps','28','Olympics.com article, Paris 2024 coverage','oly'],
 ['Most gold medals','Michael Phelps','23','Olympics.com article','oly'],
 ['Most golds at one Games','Michael Phelps','8 (Beijing 2008)','Olympics.com article','oly'],
 ['Most medals (women\'s record)','Larisa Latynina','18','Olympics.com article','oly']]),
}
out={'sources':S,'pages':{k:{'name':v[0],'rows':v[1]} for k,v in L.items()},'stamp':'Compiled 7 December 2026 from the linked pages; records can change, so check the source for the latest.'}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sports-record-ledgers-data.js'),'w').write('/* T8df: All-Time Record Holders & Milestone Ledgers (generated by qa/build-record-ledgers.py). */\nwindow.LLL_RECORD_LEDGERS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(L),sum(len(v[1]) for v in L.values()))
