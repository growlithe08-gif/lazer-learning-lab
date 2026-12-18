import json
fb=lambda s:[s.split('|')[0]]+[int(x) for x in s.split('|')[1:]]
MIS=[]
def parse(s,tag):
    out=[]
    for l in s.strip().split('\n'):
        r=fb(l)
        if r[1]!=r[2]+r[3]+r[4]: MIS.append((tag,l,'games'))
        if r[2]*3+r[3]!=r[6]: MIS.append((tag,l,'points'))
        out.append(r)
    return out
D={}
D['la']="""FC Barcelona|16|15|0|1|44|45
Real Madrid|15|12|0|3|25|36
Atlético Madrid|15|11|1|3|16|34
Real Betis|14|8|3|3|4|27
Sevilla|14|6|4|4|0|22
Real Sociedad|16|7|1|8|-8|22
Villarreal|15|6|3|6|4|21
Deportivo Alavés|15|5|5|5|1|20
Racing Santander|15|6|2|7|-11|20
Athletic Club|13|5|4|4|4|19
Deportivo La Coruña|15|4|6|5|-4|18
Rayo Vallecano|14|5|3|6|-5|18
Espanyol|15|4|5|6|0|17
Osasuna|14|4|4|6|-10|16
Celta Vigo|15|2|7|6|-5|13
Valencia|14|3|4|7|-11|13
Getafe|14|3|4|7|-13|13
Levante|15|2|6|7|-8|12
Elche|14|2|5|7|-7|11
Málaga|14|0|5|9|-16|5"""
D['sa']="""Lazio|13|11|2|0|20|35
Roma|14|10|3|1|28|33
Inter|14|10|3|1|19|33
AC Milan|13|9|3|1|15|30
Como|14|9|2|3|11|29
Frosinone|14|7|3|4|8|24
Bologna|14|6|4|4|3|22
Juventus|13|6|3|4|4|21
Napoli|14|5|4|5|4|19
Atalanta|13|5|3|5|-2|18
Genoa|13|5|1|7|-7|16
Cagliari|13|5|1|7|-8|16
Torino|13|4|2|7|-4|14
Monza|14|4|1|9|-7|13
Lecce|14|4|1|9|-13|13
Fiorentina|13|2|3|8|-12|9
Udinese|13|2|3|8|-12|9
Sassuolo|13|2|3|8|-15|9
Parma|13|2|2|9|-15|8
Venezia|13|2|1|10|-17|7"""
D['bl']="""Bayern München|12|7|5|0|21|26
Borussia Dortmund|11|7|3|1|9|24
SC Freiburg|11|7|2|2|11|23
RB Leipzig|11|7|1|3|18|22
Bayer Leverkusen|11|7|1|3|8|22
Werder Bremen|11|5|4|2|6|19
Eintracht Frankfurt|11|4|4|3|-4|16
FC Augsburg|11|4|3|4|6|15
VfB Stuttgart|11|4|2|5|0|14
1. FC Köln|11|3|4|4|1|13
SC Paderborn|12|3|4|5|-1|13
Mainz 05|11|4|1|6|-2|13
Elversberg|11|4|1|6|-7|13
Hamburger SV|11|4|1|6|-14|13
Hoffenheim|11|4|0|7|-6|12
Schalke 04|11|1|4|6|-13|7
Union Berlin|11|1|4|6|-19|7
Borussia Mönchengladbach|11|1|2|8|-14|5"""
D['l1']="""Paris Saint-Germain|13|10|2|1|17|32
Paris FC|13|7|3|3|10|24
AS Monaco|13|6|5|2|5|23
Lille|13|6|4|3|5|22
Marseille|12|7|0|5|9|21
Brest|12|6|3|3|8|21
Nice|12|6|2|4|5|20
Lyon|12|6|2|4|5|20
Lorient|13|5|4|4|1|19
Lens|13|5|2|6|4|17
Toulouse|13|4|5|4|0|17
Rennes|12|5|2|5|-1|17
Le Mans|13|3|6|4|-5|15
Strasbourg|13|4|1|8|-5|13
Auxerre|13|3|3|7|-13|12
Troyes|12|3|2|7|-11|11
Angers|13|2|2|9|-18|8
Le Havre|13|1|2|10|-16|5"""
D['ch']="""Wolverhampton Wanderers|19|11|5|3|15|38
West Bromwich Albion|19|11|5|3|13|38
Stoke City|19|12|2|5|8|38
Middlesbrough|19|10|6|3|12|36
Swansea City|19|10|3|6|8|33
Birmingham City|19|9|5|5|12|32
Southampton|19|10|5|4|15|31
Queens Park Rangers|19|7|8|4|6|29
West Ham United|19|7|7|5|14|28
Sheffield United|19|7|7|5|6|28
Blackburn Rovers|19|8|4|7|-1|28
Norwich City|19|8|3|8|9|27
Portsmouth|19|7|5|7|0|26
Wrexham|19|6|8|5|0|26
Bolton Wanderers|19|7|3|9|-7|24
Charlton Athletic|19|6|5|8|-7|23
Millwall|19|6|3|10|-6|21
Cardiff City|19|5|6|8|-7|21
Bristol City|19|5|4|10|-13|19
Watford|19|4|4|11|-16|16
Lincoln City|19|4|4|11|-17|16
Burnley|19|2|9|8|-10|15
Preston North End|19|3|5|11|-13|14
Derby County|19|2|6|11|-21|12"""
D['pl']="""Arsenal|14|9|4|1|10|31
Manchester City|14|8|3|3|10|27
Liverpool|14|7|4|3|6|25
Brighton|14|7|3|4|16|24
Leeds United|14|6|5|3|7|23
Brentford|14|5|7|2|13|22
Chelsea|14|7|1|6|3|22
Bournemouth|14|6|4|4|3|22
Hull City|14|5|6|3|5|21
Tottenham Hotspur|14|5|5|4|3|20
Aston Villa|14|4|7|3|-2|19
Newcastle United|14|5|4|5|-2|19
Everton|14|4|6|4|-3|18
Coventry City|14|5|0|9|-11|15
Nottingham Forest|14|3|5|6|-5|14
Fulham|14|2|7|5|-3|13
Ipswich Town|14|3|3|8|-10|12
Sunderland|14|3|3|8|-11|12
Manchester United|14|2|5|7|-12|11
Crystal Palace|14|2|2|10|-17|8"""
R={k:parse(v,k) for k,v in D.items()}
H=['Team','P','W','D','L','GD','Pts']
snap={
'premier-league':[{'title':'Premier League 2026/27 · Matchweek 14','asof':'7 December 2026','src':'Sport News Africa table stamped 7 Dec 2026 03:00 GMT; Tottenham 1–1 Arsenal also reported by 112.ua. Not checked against premierleague.com.','head':H,'rows':R['pl'],'note':'Last Matchweek 14 result: Tottenham Hotspur 1–1 Arsenal (6 December 2026). Goals for and against are Not yet sourced.'}],
'efl':[{'title':'EFL Championship 2026/27 · after 19 games','asof':'6 December 2026','src':'Sports Mole table. ESPN agrees on every club except Burnley and Preston (18 games in the ESPN copy) and the order of Wrexham and Portsmouth.','head':H,'rows':R['ch'],'note':'Top two promoted, 3rd to 8th in the play-offs, bottom three relegated. Southampton\'s published 31 points are four fewer than 10 wins and 5 draws would give; the source does not say why, so the figure is shown as published.'}],
'la-liga':[{'title':'La Liga 2026/27','asof':'6 December 2026','src':'soccernews.com league table, page note "Last updated 6 Dec 2026". Clubs have played 13 to 16 games.','head':H,'rows':R['la'],'note':'Not checked against laliga.com.'}],
'serie-a':[{'title':'Serie A 2026/27','asof':'6 December 2026','src':'soccernews.com league table, page note "Last updated 6 Dec 2026". Clubs have played 13 or 14 games.','head':H,'rows':R['sa'],'note':'Not checked against legaseriea.it.'}],
'bundesliga':[{'title':'Bundesliga 2026/27','asof':'6 December 2026','src':'soccernews.com league table, page note "Last updated 6 Dec 2026". Most clubs have played 11 games, Bayern and Paderborn 12.','head':H,'rows':R['bl'],'note':'Not checked against bundesliga.com.'}],
'ligue-1':[{'title':'Ligue 1 2026/27','asof':'7 December 2026','src':'soccernews.com league table, page note "Last updated 7 Dec 2026". Clubs have played 12 or 13 games.','head':H,'rows':R['l1'],'note':'Not checked against ligue1.com.'}]}
ne=[('Philadelphia 76ers',14,4),('Boston Celtics',12,6),('New York Knicks',11,6),('Detroit Pistons',11,6),('Atlanta Hawks',11,6),('Miami Heat',10,6),('Cleveland Cavaliers',9,9),('Orlando Magic',7,10),('Washington Wizards',7,12),('Toronto Raptors',6,11),('Indiana Pacers',6,12),('Chicago Bulls',5,12),('Charlotte Hornets',4,12),('Brooklyn Nets',3,13),('Milwaukee Bucks',2,16)]
nw=[('San Antonio Spurs',15,3),('Los Angeles Lakers',15,3),('Minnesota Timberwolves',13,5),('Houston Rockets',13,5),('Memphis Grizzlies',13,5),('Dallas Mavericks',11,7),('Portland Trail Blazers',11,6),('Denver Nuggets',10,6),('Oklahoma City Thunder',10,8),('Golden State Warriors',9,8),('Phoenix Suns',9,7),('New Orleans Pelicans',5,14),('LA Clippers',4,12),('Utah Jazz',3,16),('Sacramento Kings',2,15)]
snap['nba']=[{'title':'NBA 2026-27 regular season · '+c,'asof':'25 November 2026 (stale)','src':'ESPN standings page, stored copy retrieved 25 Nov 2026. Teams have played 16 to 19 games; this is not a 7 December table.','head':['Team','W','L'],'rows':[list(x) for x in r],'note':'Ordered by win percentage here. The 7 December 2026 table is Not yet sourced.'} for c,r in (('Eastern Conference',ne),('Western Conference',nw))]
nfl={'AFC East':'Buffalo 10-2-0|New England 7-5-0|NY Jets 4-8-0|Miami 1-11-0','AFC North':'Cincinnati 8-4-0|Pittsburgh 7-4-0|Cleveland 7-5-0|Baltimore 4-8-0','AFC South':'Jacksonville 8-4-0|Houston 5-6-0|Indianapolis 3-9-0|Tennessee 2-10-0','AFC West':'Denver 9-3-0|Kansas City 9-3-0|Las Vegas 5-7-0|LA Chargers 1-11-0','NFC East':'NY Giants 7-4-1|Washington 5-6-1|Dallas 5-7-0|Philadelphia 4-8-0','NFC North':'Chicago 10-2-0|Detroit 9-3-0|Minnesota 9-3-0|Green Bay 7-5-0','NFC South':'Carolina 6-6-0|Tampa Bay 4-8-0|Atlanta 3-9-0|New Orleans 3-9-0','NFC West':'San Francisco 11-1-0|LA Rams 7-5-0|Seattle 6-5-0|Arizona 4-9-0'}
rows=[]
for d,v in nfl.items():
    for t in v.split('|'):
        n,rec=t.rsplit(' ',1); w,l,ti=map(int,rec.split('-')); rows.append([d,n,w,l,ti])
snap['nfl']=[{'title':'NFL 2026 regular season standings','asof':'about Week 13 (stored copy 7 Dec 2026 02:18 UTC)','src':'ESPN standings page. The page names no week; its news links cover Week 13 and teams show 11 or 12 games, so Week 14 games are not in this copy.','head':['Division','Team','W','L','T'],'rows':rows,'note':'Playoff seedings and tiebreakers are Not yet sourced.'}]
snap['chess']=[{'title':'World Chess Championship 2026 · Sindarov v Gukesh','asof':'7 December 2026','src':'FIDE game 9 report (fide.com), with Al Jazeera 1 Dec 2026 and ChessBase game reports.','text':'Javokhir Sindarov leads defending champion Gukesh Dommaraju 5½–3½ after nine of 14 classical games; FIDE reports games 8 and 9 as draws (game 9 agreed at move 41). The match is at the Fondation Martin Bodmer, Cologny, Geneva, from 24 November to 12 December 2026, with rapid and blitz tiebreaks if the classical games finish level. The match is still in progress, so the champion is Not yet established until 12 December.'}]
snap['tennis']=[{'title':'Nitto ATP Finals 2026 · Turin','asof':'22 November 2026','src':'ATP Tour match report.','text':'Carlos Alcaraz beat Alexander Zverev 6–2, 7–6 in the final to win his first ATP Finals title, his sixth title of 2026 and 30th overall. He is the fourth man to win all four majors and the year-end championship. (The source prints the tie-break score two different ways, so it is left out here.)'}]
open('league-snapshots-2026-12-07.js','w',encoding='utf8').write('/* Dated league snapshots read on 7 December 2026 from the sources named in each entry. Not official tables. */\nwindow.LLL_SNAP='+json.dumps(snap,ensure_ascii=False)+';\n')
print({k:len(v) for k,v in snap.items()}); print('MISMATCH',MIS)
