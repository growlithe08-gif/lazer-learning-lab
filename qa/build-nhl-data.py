import json
LED="""1893|Montreal AAA
1894|Montreal AAA
1895|Montreal Victorias
1896|Montreal Victorias
1897|Montreal Victorias
1898|Montreal Victorias
1899|Montreal Shamrocks
1900|Montreal Shamrocks
1901|Winnipeg Victorias
1902|Montreal AAA
1903|Ottawa Silver Seven
1904|Ottawa Silver Seven
1905|Ottawa Silver Seven
1906|Montreal Wanderers
1907|Montreal Wanderers
1908|Montreal Wanderers
1909|Ottawa Senators
1910|Montreal Wanderers
1911|Ottawa Senators
1912|Quebec Bulldogs
1913|Quebec Bulldogs
1914|Toronto Blueshirts
1915|Vancouver Millionaires
1916|Montreal Canadiens
1917|Seattle Metropolitans
1918|Toronto Arenas
1919|No award given
1920|Ottawa Senators
1921|Ottawa Senators
1922|Toronto St. Pats
1923|Ottawa Senators
1924|Montreal Canadiens
1925|Victoria Cougars
1926|Montreal Maroons
1927|Ottawa Senators
1928|New York Rangers
1929|Boston Bruins
1930|Montreal Canadiens
1931|Montreal Canadiens
1932|Toronto Maple Leafs
1933|New York Rangers
1934|Chicago Black Hawks
1935|Montreal Maroons
1936|Detroit Red Wings
1937|Detroit Red Wings
1938|Chicago Black Hawks
1939|Boston Bruins
1940|New York Rangers
1941|Boston Bruins
1942|Toronto Maple Leafs
1943|Detroit Red Wings
1944|Montreal Canadiens
1945|Toronto Maple Leafs
1946|Montreal Canadiens
1947|Toronto Maple Leafs
1948|Toronto Maple Leafs
1949|Toronto Maple Leafs
1950|Detroit Red Wings
1951|Toronto Maple Leafs
1952|Detroit Red Wings
1953|Montreal Canadiens
1954|Detroit Red Wings
1955|Detroit Red Wings
1956|Montreal Canadiens
1957|Montreal Canadiens
1958|Montreal Canadiens
1959|Montreal Canadiens
1960|Montreal Canadiens
1961|Chicago Black Hawks
1962|Toronto Maple Leafs
1963|Toronto Maple Leafs
1964|Toronto Maple Leafs
1965|Montreal Canadiens
1966|Montreal Canadiens
1967|Toronto Maple Leafs
1968|Montreal Canadiens
1969|Montreal Canadiens
1970|Boston Bruins
1971|Montreal Canadiens
1972|Boston Bruins
1973|Montreal Canadiens
1974|Philadelphia Flyers
1975|Philadelphia Flyers
1976|Montreal Canadiens
1977|Montreal Canadiens
1978|Montreal Canadiens
1979|Montreal Canadiens
1980|New York Islanders
1981|New York Islanders
1982|New York Islanders
1983|New York Islanders
1984|Edmonton Oilers
1985|Edmonton Oilers
1986|Montreal Canadiens
1987|Edmonton Oilers
1988|Edmonton Oilers
1989|Calgary Flames
1990|Edmonton Oilers
1991|Pittsburgh Penguins
1992|Pittsburgh Penguins
1993|Montreal Canadiens
1994|New York Rangers
1995|New Jersey Devils
1996|Colorado Avalanche
1997|Detroit Red Wings
1998|Detroit Red Wings
1999|Dallas Stars
2000|New Jersey Devils
2001|Colorado Avalanche
2002|Detroit Red Wings
2003|New Jersey Devils
2004|Tampa Bay Lightning
2005|No award given
2006|Carolina Hurricanes
2007|Anaheim Ducks
2008|Detroit Red Wings
2009|Pittsburgh Penguins
2010|Chicago Blackhawks
2011|Boston Bruins
2012|Los Angeles Kings
2013|Chicago Blackhawks
2014|Los Angeles Kings
2015|Chicago Blackhawks
2016|Pittsburgh Penguins
2017|Pittsburgh Penguins
2018|Washington Capitals
2019|St. Louis Blues
2020|Tampa Bay Lightning
2021|Tampa Bay Lightning
2022|Colorado Avalanche
2023|Vegas Golden Knights
2024|Florida Panthers
2025|Florida Panthers
2026|Carolina Hurricanes"""
# id,name,bracket code,standings abbr,conf,div,joined,city,arena,cap,icons,lineage
T=[
('mtl','Montreal Canadiens','MTL','MTL','East','Atlantic',1917,'Montreal, Quebec','Bell Centre',20962,'Maurice Richard, Jean Béliveau, Guy Lafleur',''),
('tor','Toronto Maple Leafs','TOR','TOR','East','Atlantic',1917,'Toronto, Ontario','Scotiabank Arena',18800,'Syl Apps, Darryl Sittler, Mats Sundin','Won the 1918 and 1922 Cups as the Toronto Arenas and the Toronto St. Pats.'),
('bos','Boston Bruins','BOS','BOS','East','Atlantic',1924,'Boston, Massachusetts','TD Garden',17565,'Bobby Orr, Phil Esposito, Ray Bourque',''),
('det','Detroit Red Wings','DET','DET','East','Atlantic',1926,'Detroit, Michigan','Little Caesars Arena',19515,'Gordie Howe, Steve Yzerman, Nicklas Lidström',''),
('buf','Buffalo Sabres','BUF','BUF','East','Atlantic',1970,'Buffalo, New York','KeyBank Center',19070,'Gilbert Perreault, Rick Martin, Dominik Hašek',''),
('ott','Ottawa Senators','OTT','OTT','East','Atlantic',1992,'Ottawa, Ontario','Canadian Tire Centre',19347,'Daniel Alfredsson, Jason Spezza, Chris Phillips','The modern club is not the original Ottawa Senators that won the Cup in 1909 to 1927.'),
('tbl','Tampa Bay Lightning','TBL','TB','East','Atlantic',1992,'Tampa, Florida','Benchmark International Arena',19092,'Steven Stamkos, Martin St. Louis, Vincent Lecavalier',''),
('fla','Florida Panthers','FLA','FLA','East','Atlantic',1993,'Sunrise, Florida','Amerant Bank Arena',19250,'Aleksander Barkov, Pavel Bure, Roberto Luongo',''),
('nyr','New York Rangers','NYR','NYR','East','Metropolitan',1926,'New York City, New York','Madison Square Garden',18006,'Mark Messier, Brian Leetch, Henrik Lundqvist',''),
('nyi','New York Islanders','NYI','NYI','East','Metropolitan',1972,'Elmont, New York','UBS Arena',17255,'Mike Bossy, Bryan Trottier, Denis Potvin',''),
('phi','Philadelphia Flyers','PHI','PHI','East','Metropolitan',1967,'Philadelphia, Pennsylvania','Xfinity Mobile Arena',19538,'Bobby Clarke, Bernie Parent, Eric Lindros',''),
('pit','Pittsburgh Penguins','PIT','PIT','East','Metropolitan',1967,'Pittsburgh, Pennsylvania','PPG Paints Arena',18387,'Mario Lemieux, Sidney Crosby, Evgeni Malkin',''),
('njd','New Jersey Devils','NJD','NJ','East','Metropolitan',1974,'Newark, New Jersey','Prudential Center',16514,'Martin Brodeur, Scott Stevens, Patrik Elias','Began as the Kansas City Scouts (1974), then the Colorado Rockies; in New Jersey since 1982.'),
('wsh','Washington Capitals','WSH','WSH','East','Metropolitan',1974,'Washington, D.C.','Capital One Arena',18573,'Alex Ovechkin, Peter Bondra, Olaf Kolzig',''),
('car','Carolina Hurricanes','CAR','CAR','East','Metropolitan',1979,'Raleigh, North Carolina','Lenovo Center',18547,'Rod Brind\'Amour, Eric Staal, Cam Ward','Began as the Hartford Whalers; in Carolina since 1997.'),
('cbj','Columbus Blue Jackets','CBJ','CBJ','East','Metropolitan',2000,'Columbus, Ohio','Nationwide Arena',18144,'Rick Nash, Sergei Bobrovsky, Zach Werenski',''),
('chi','Chicago Blackhawks','CHI','CHI','West','Central',1926,'Chicago, Illinois','United Center',19717,'Bobby Hull, Stan Mikita, Jonathan Toews',''),
('stl','St. Louis Blues','STL','STL','West','Central',1967,'St. Louis, Missouri','Enterprise Center',18096,'Brett Hull, Bernie Federko, Al MacInnis',''),
('dal','Dallas Stars','DAL','DAL','West','Central',1967,'Dallas, Texas','American Airlines Center',18532,'Mike Modano, Sergei Zubov, Bill Masterton','Began as the Minnesota North Stars; in Dallas since 1993.'),
('col','Colorado Avalanche','COL','COL','West','Central',1979,'Denver, Colorado','Ball Arena',17809,'Joe Sakic, Peter Forsberg, Patrick Roy','Began as the Quebec Nordiques; in Colorado since 1995.'),
('min','Minnesota Wild','MIN','MIN','West','Central',2000,'Saint Paul, Minnesota','Grand Casino Arena',17954,'Marian Gaborik, Mikko Koivu, Kirill Kaprizov',''),
('nsh','Nashville Predators','NSH','NSH','West','Central',1998,'Nashville, Tennessee','Bridgestone Arena',17159,'Pekka Rinne, Shea Weber, Ryan Suter',''),
('wpg','Winnipeg Jets','WPG','WPG','West','Central',1999,'Winnipeg, Manitoba','Canada Life Centre',15321,'Ilya Kovalchuk, Blake Wheeler, Mark Scheifele','Began as the Atlanta Thrashers; in Winnipeg since 2011. Not the same franchise as the original Winnipeg Jets.'),
('uta','Utah Mammoth','UTA','UTA','West','Central',1979,'Salt Lake City, Utah','Delta Center',16020,'Dale Hawerchuk, Teemu Selänne, Shane Doan','Began as the original Winnipeg Jets (1979), then the Phoenix and Arizona Coyotes; in Utah since 2024. Playoff codes before 2024 appear as ARI.'),
('edm','Edmonton Oilers','EDM','EDM','West','Pacific',1979,'Edmonton, Alberta','Rogers Place',18347,'Wayne Gretzky, Mark Messier, Connor McDavid',''),
('vgk','Vegas Golden Knights','VGK','VGK','West','Pacific',2017,'Paradise, Nevada','T-Mobile Arena',17367,'Marc-André Fleury, Jonathan Marchessault, Mark Stone',''),
('sea','Seattle Kraken','SEA','SEA','West','Pacific',2021,'Seattle, Washington','Climate Pledge Arena',17151,'Jordan Eberle, Matty Beniers',''),
('ana','Anaheim Ducks','ANA','ANA','West','Pacific',1993,'Anaheim, California','Honda Center',17174,'Teemu Selänne, Paul Kariya, Scott Niedermayer',''),
('sjs','San Jose Sharks','SJS','SJ','West','Pacific',1991,'San Jose, California','SAP Center',17435,'Joe Thornton, Patrick Marleau, Owen Nolan',''),
('lak','Los Angeles Kings','LAK','LA','West','Pacific',1967,'Los Angeles, California','Crypto.com Arena',18230,'Wayne Gretzky, Marcel Dionne, Luc Robitaille',''),
('cgy','Calgary Flames','CGY','CGY','West','Pacific',1972,'Calgary, Alberta','Scotiabank Saddledome',19289,'Jarome Iginla, Lanny McDonald, Miikka Kiprusoff','Began as the Atlanta Flames; in Calgary since 1980. A new arena, Scotia Place (18,400), is listed as opening in 2027.'),
('van','Vancouver Canucks','VAN','VAN','West','Pacific',1970,'Vancouver, British Columbia','Rogers Arena',18910,'Henrik Sedin, Daniel Sedin, Pavel Bure','')]
T=[list(t) for t in T]
# Bill Masterton did not play for Dallas Stars; replace with safe icon
for t in T:
    if t[0]=='dal': t[10]='Mike Modano, Sergei Zubov, Brett Hull'
name2id={'Montreal Canadiens':'mtl','Toronto Arenas':'tor','Toronto St. Pats':'tor','Toronto Maple Leafs':'tor','Boston Bruins':'bos','Detroit Red Wings':'det','New York Rangers':'nyr','Chicago Black Hawks':'chi','Chicago Blackhawks':'chi','New York Islanders':'nyi','Philadelphia Flyers':'phi','Edmonton Oilers':'edm','Calgary Flames':'cgy','Pittsburgh Penguins':'pit','New Jersey Devils':'njd','Colorado Avalanche':'col','Dallas Stars':'dal','Tampa Bay Lightning':'tbl','Carolina Hurricanes':'car','Anaheim Ducks':'ana','Los Angeles Kings':'lak','Washington Capitals':'wsh','St. Louis Blues':'stl','Vegas Golden Knights':'vgk','Florida Panthers':'fla'}
led=[];cups={}
for l in LED.split('\n'):
    y,w=l.split('|');y=int(y);fid=name2id.get(w)
    led.append([y,w,fid or ''])
    if fid: cups.setdefault(fid,[]).append(y)
for t in T: t.append(cups.get(t[0],[]))
print({k:len(v) for k,v in cups.items()})
standings={'Atlantic':[['OTT',31,19,9,3,41],['FLA',30,17,10,3,37],['TB',28,17,9,2,36],['BOS',28,17,10,1,35],['MTL',30,15,10,5,35],['BUF',29,13,11,5,31],['TOR',31,11,15,5,27],['DET',29,10,16,3,23]],
'Metropolitan':[['CAR',29,22,4,3,47],['NJ',30,22,8,0,44],['NYI',29,14,10,5,33],['NYR',29,15,12,2,32],['WSH',27,14,13,0,28],['PHI',32,10,16,6,26],['CBJ',27,12,14,1,25],['PIT',29,10,17,2,22]],
'Central':[['MIN',32,21,5,6,48],['COL',29,19,7,3,41],['DAL',29,18,9,2,38],['NSH',29,15,8,6,36],['UTA',32,16,13,3,35],['STL',29,15,11,3,33],['WPG',31,14,12,5,33],['CHI',30,12,16,2,26]],
'Pacific':[['EDM',31,20,7,4,44],['VGK',31,18,7,6,42],['SEA',27,13,12,2,28],['ANA',30,13,15,2,28],['SJ',32,13,17,2,28],['LA',27,12,13,2,26],['CGY',31,12,17,2,26],['VAN',32,6,24,2,14]]}
for d,rows in standings.items():
    for r in rows:
        assert r[2]*2+r[4]==r[5] and r[1]==r[2]+r[3]+r[4],(r)
recs=[
{'n':'Wayne Gretzky','pos':'C','team':'Edmonton Oilers, Los Angeles Kings and others','gp':1487,'g':894,'a':1963,'pts':2857,'note':'Career points and assists record.'},
{'n':'Alex Ovechkin','pos':'LW','team':'Washington Capitals','gp':1573,'g':929,'a':None,'pts':1687,'note':'Career goals record. Totals are through 2025-26; the CBS Sports page shows 1 further goal in 2026-27.'},
{'n':'Gordie Howe','pos':'RW','team':'Detroit Red Wings, Hartford Whalers','gp':1767,'g':801,'a':1049,'pts':1850,'note':'NHL regular-season totals only.'},
{'n':'Mario Lemieux','pos':'C','team':'Pittsburgh Penguins','gp':915,'g':690,'a':1033,'pts':1723,'note':''},
{'n':'Sidney Crosby','pos':'C','team':'Pittsburgh Penguins','gp':1420,'g':654,'a':1109,'pts':1761,'note':'Active; totals through 2025-26.'},
{'n':'Connor McDavid','pos':'C','team':'Edmonton Oilers','gp':823,'g':425,'a':857,'pts':1282,'note':'Active; StatMuse career totals including 29 games of 2026-27 (to 28 November 2026).'},
{'n':'Patrick Roy','pos':'G','team':'Montreal Canadiens, Colorado Avalanche','gp':1029,'g':None,'a':None,'pts':None,'so':66,'wins':551,'note':'Goaltender: games and shutouts from the career list; 551 career wins (Hockey-Reference).'},
{'n':'Martin Brodeur','pos':'G','team':'New Jersey Devils','gp':1266,'g':None,'a':None,'pts':None,'so':125,'wins':691,'note':'Goaltender: career wins and shutouts record; 691 wins (Hockey-Reference).'}]
out={'asOf':'7 December 2026','teams':T,'ledger':led,'standings':standings,'standingsAsOf':'6 December 2026 (ESPN stored copy, 22:38 UTC; teams have played 27 to 32 games)','records':recs}
open('nhl-data.js','w',encoding='utf8').write('/* NHL room data, compiled 7 December 2026. Arenas and capacities: Wikipedia List of National Hockey League arenas. Ledger: NHL.com. Standings: ESPN. Records: Wikipedia List of NHL statistical leaders (through 2025-26), StatMuse, CBS Sports. Joined-NHL years and franchise icons are editor-compiled and were not re-checked this pass. */\nwindow.LLL_NHL='+json.dumps(out,ensure_ascii=False)+';\n')
