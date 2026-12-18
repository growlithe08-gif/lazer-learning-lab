#!/usr/bin/env python3
"""T8dg: Champions Ledger for every Wing 06 championship page. Generates sports-champions-ledger-data.js
from qa/champions-src/*.txt (fetched 7-8 Dec 2026 from the linked sources) plus the site's own datasets
(F1 databank standings, domestic-league champions). Missing facts are marked 'Not yet sourced'."""
import json,os,subprocess,re
HERE=os.path.dirname(os.path.abspath(__file__))
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SRC=os.path.join(R,'qa','champions-src')
NYS='Not yet sourced'
def rows(n,k):
    out=[]
    for ln in open(os.path.join(SRC,n)).read().splitlines():
        p=ln.split('|')
        if len(p)>=k: out.append(p)
    return out
def node(js):
    return json.loads(subprocess.check_output(['node','-e','global.window={};'+js],cwd=R))
P={}
def add(page,name,tables): P[page]={'name':name,'tables':tables}
def T(id,title,cols,rws,src,url,asof='8 December 2026',note=''):
    return {'id':id,'title':title,'cols':cols,'rows':rws,'src':src,'url':url,'asOf':asof,'note':note}

# F1 (computed from the lab's own f1db databank)
f=node('require("./f1-databank-data.js");const d=window.LLL_F1DB;const o={dr:[],co:[]};for(const y of Object.keys(d.stand).sort()){const s=d.stand[y];const a=s.d.filter(r=>r[3]==1)[0],b=s.d.filter(r=>r[3]==2)[0];if(a)o.dr.push([y,d.drivers[a[0]][1],d.cons[a[1]][1],a[2],a[4],b?d.drivers[b[0]][1]:"",b?b[2]:""]);const c=s.c.filter(r=>r[2]==1)[0],c2=s.c.filter(r=>r[2]==2)[0];if(c)o.co.push([y,d.cons[c[0]][1],c[1],c2?d.cons[c2[0]][1]:"",c2?c2[1]:""]);}o.through=d.through;console.log(JSON.stringify(o))')
drv=[[r[0],r[1],r[5] or NYS,'%s pts · %s wins · %s'%(r[3],r[4],r[2])]+([] ) for r in f['dr']]
drv=[[r[0],r[1],(r[5]+(' ('+str(r[6])+' pts)' if r[5] else '')) if r[5] else NYS,'%s · %s pts, %s wins'%(r[2],r[3],r[4])] for r in f['dr']]
con=[[r[0],r[1],(r[3]+' ('+str(r[4])+' pts)') if r[3] else NYS,'%s pts'%r[2]] for r in f['co']]
for r in con:
    if r[0]=='1962' and r[2]==NYS: r[2]='Lotus-Climax'
    if r[0]=='1968' and r[2]==NYS: r[2]='McLaren-Ford'
last=f['dr'][-1][0]
add('f1.html','Formula 1',[
 T('f1-drivers',"World Drivers' Championship, 1950–%s"%last,['Year','Champion','Runner-up','Constructor · points / wins'],drv,'F1DB (f1db/f1db), CC BY 4.0, via the lab F1 Databank','https://github.com/f1db/f1db',note='Final classification as held in the Databank (%s).'%f['through']),
 T('f1-cons',"World Constructors' Championship, 1958–%s"%last,['Year','Champion','Runner-up','Points'],con,'F1DB (f1db/f1db), CC BY 4.0, via the lab F1 Databank','https://github.com/f1db/f1db')])

# domestic leagues
dl=node('require("./domestic-leagues-data.js");console.log(JSON.stringify(window.LLL_DOMESTIC_LEAGUES))')
L=dl['leagues']
import re as _r0
NORM={'Barcelona':'FC Barcelona','Madrid FC':'Real Madrid','Athletic Bilbao':'Athletic Club','Valencia':'Valencia CF','Sevilla':'Sevilla FC','Atlético Madrid':'Atlético de Madrid','Atlético Aviación':'Atlético Aviación','Racing Santander':'Racing de Santander','Sporting Gijón':'Sporting de Gijón','Villarreal':'Villarreal CF','Zaragoza':'Real Zaragoza','Las Palmas':'UD Las Palmas',
'Ambrosiana-Inter':'Inter Milan','Milan':'AC Milan','Roma':'AS Roma','Torino':'Torino','Parma':'Parma','Lazio':'Lazio','Bologna':'Bologna','Fiorentina':'Fiorentina','Inter Milan':'Inter Milan'}
def _re_y(s): return _r0.search(r'\d{4}',s).group(0)
def lg(key,page,name,url,srcname):
    url=L[key].get('source') or url
    r=L[key]['rows']; out=[]
    ov={}
    fn={'laLiga':'laliga.txt','serieA':'serieA.txt','bundesliga':'bundesliga.txt','ligue1':'ligue1.txt'}.get(key)
    if fn:
        import re as _re
        for ln in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'champions-src',fn),encoding='utf-8'):
            p=ln.rstrip('\n').split('|')
            if len(p)>=2 and _re.match(r'\d{4}',p[0]):
                ov[int(p[0][:4])]=(p[2] if (fn=='laliga.txt' and len(p)>3) else p[1], (p[3] if fn=='laliga.txt' and len(p)>3 else ''))
    for x in reversed(r):
        sy=int(_re_y(x['season'])) if True else 0
        o=ov.get(sy)
        ru=x.get('runnerUp') or (o[0] if o and x.get('champion')!='No official winner' else NYS)
        if o and x.get('champion')=='No official winner': ru='—'
        pts=(str(x['points'])+' pts') if x.get('points') else ((o[1]+' pts') if o and o[1] and x.get('champion')!='No official winner' else '')
        out.append([x['season'],x['champion'],NORM.get(ru,ru),pts])
    return T(key,'%s champions, %s–%s'%(name,r[0]['season'],r[-1]['season']),['Season','Champion','Runner-up','Points'],out,srcname,url,note=L[key].get('note',''))
efl=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('efl.txt',3)]][::-1]
add('premier-league.html','Premier League',[lg('premierLeague','','Premier League','https://www.premierleague.com/','Premier League (champion, runner-up and points as held in the lab)')])
add('la-liga.html','La Liga',[lg('laLiga','','La Liga','https://www.rsssf.org/tabless/spanchamp.html','RSSSF Spanish champions')])
add('serie-a.html','Serie A',[lg('serieA','','Serie A','https://www.rsssf.org/tablesi/itachamp.html','RSSSF Italian champions')])
add('bundesliga.html','Bundesliga',[lg('bundesliga','','Bundesliga','https://rsssf.org/tablesd/duitchamp.html','RSSSF German champions')])
add('ligue-1.html','Ligue 1',[lg('ligue1','','Ligue 1','https://www.rsssf.org/tablesf/fraechamp.html','RSSSF French champions')])
add('efl.html','EFL',[T('efl-ch','EFL Championship (second tier) champions, 1992–93 to 2025–26',['Season','Champion','Runner-up','Note'],efl,'Wikipedia: List of winners of the EFL Championship and predecessors','https://en.wikipedia.org/wiki/List_of_winners_of_the_EFL_Championship_and_predecessors',note='Tier-2 winners since the Premier League breakaway.'),
 T('efl-l1','EFL League One (third tier) champions, 2004–05 to 2025–26',['Season','Champion','Runner-up','Note'],[r[:3]+['Season ended early (COVID-19); placings on points per game' if r[0]=='2019–20' else ''] for r in rows('efl-l1.txt',3)][::-1],'Wikipedia: EFL League One (teams promoted), read 11 December 2026','https://en.wikipedia.org/wiki/EFL_League_One',asof='11 December 2026',note='League One began in 2004–05; earlier third-tier winners: '+NYS+'.'),
 T('efl-l2','EFL League Two (fourth tier) champions, 2004–05 to 2025–26',['Season','Champion','Runner-up','Note'],[r[:3]+['Season ended early (COVID-19); placings on points per game' if r[0]=='2019–20' else ''] for r in rows('efl-l2.txt',3)][::-1],'Wikipedia: EFL League Two (teams promoted), read 11 December 2026','https://en.wikipedia.org/wiki/EFL_League_Two',asof='11 December 2026',note='League Two began in 2004–05; earlier fourth-tier winners: '+NYS+'.')])

# World Cup
wc=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('wc.txt',3)]][::-1]
for r in wc:
    if r[0]=='2026': r[3]='Final result as reported by ESPN, 19 Jul 2026 (1–0)'
add('fifa-world-cup.html','FIFA World Cup',[T('wc',"FIFA men's World Cup finals, 1930–2026",['Year','Champion','Runner-up','Note'],wc,'SI: FIFA World Cup full list of winners; ESPN final recap (2026)','https://www.si.com/soccer/fifa-world-cup-full-list-of-winners',note='No tournaments in 1942 and 1946.')])

# US leagues
nba=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('nba.txt',3)]]
add('nba.html','NBA',[T('nba','NBA Finals (BAA 1947–48), 1947–2026',['Year','Champion','Runner-up','Note'],nba,'Topend Sports: NBA Finals winners','https://www.topendsports.com/events/basketball/nba-finals/winners.htm',note='2026 result cross-checked with NBA.com.')])
nfl=[[x[0],x[1],x[2],x[3]] for x in rows('nfl.txt',4)][::-1]
nfl=[[ 'Super Bowl '+a+' ('+b+' season)',c,d,''] for a,b,c,d in nfl]
add('nfl.html','NFL',[T('nfl','Super Bowl, I–LX',['Game','Champion','Runner-up','Note'],nfl,'SI: Super Bowl winners; CBS Sports (LIX, LX)','https://www.si.com/nfl/super-bowl-winners-scores-champions-of-every-nfl-season',note='NFL league titles from 1920 to 1969 are in the next table.'),
 T('nfl-pre','NFL league champions, 1920–1969',['Season','Champion','Runner-up','How decided'],[r[:4] for r in rows('nfl-pre.txt',4)][::-1],'Wikipedia: List of NFL champions (1920–1969), read 11 December 2026','https://en.wikipedia.org/wiki/List_of_NFL_champions_(1920%E2%80%931969)',asof='11 December 2026',note='1920–1932: champion and runner-up by league standings (W–L–T shown for the champion). From 1933: NFL Championship Game, winner’s score first. From the 1966 season the NFL champion went on to the Super Bowl.')])
mlb=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('mlb.txt',3)]][::-1]
mlb+= [['1994','No World Series (players’ strike)','—',''],['1904','No World Series','—','']]
mlb.sort(key=lambda r:-int(r[0]))
add('mlb.html','MLB',[T('mlb','World Series, 1903–2026',['Year','Champion','Runner-up','Note'],mlb,'SI: every World Series winner since 1903; MLB.com and Flashscore (2025, 2026)','https://www.si.com/mlb/every-year-by-year-world-series-winner-since-1903')])
nhl=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('nhl.txt',3)]]
nhl+= [['2005','Season cancelled (lockout)','—',''],['1919','Final abandoned (influenza)','—','']]
nhl.sort(key=lambda r:-int(r[0]))
add('nhl.html','NHL',[T('nhl','Stanley Cup Final, 1915–2026',['Year','Champion','Runner-up','Note'],nhl,'Topend Sports: Stanley Cup winners','https://www.topendsports.com/events/hockey-ice/stanley-cup/winners-list.htm',note='The challenge-cup era (1893–1914) is in the next table.'),
 T('nhl-cc','Stanley Cup, challenge-cup era, 1893–1914',['Date','Cup holder after','Challenger beaten','Score or how won'],[r[:4] for r in rows('nhl-challenge.txt',4)][::-1],'Wikipedia: List of Stanley Cup champions (Challenge Cup era), read 11 December 2026','https://en.wikipedia.org/wiki/List_of_Stanley_Cup_champions',asof='11 December 2026',note='Before 1915 the Cup changed hands by winning the holder’s league or by beating the holder in a challenge, so some years have several entries.')])

# motorsport / cycling
_mp=os.path.join(HERE,'champions-src','motogp-runnerup.txt')
MRU={l.split('|')[0]:l.split('|')[1].strip() for l in open(_mp,encoding='utf-8') if '|' in l} if os.path.exists(_mp) else {}
mg=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('motogp.txt',3)]][::-1]
add('motogp.html','MotoGP',[T('moto','Premier-class (500cc / MotoGP) riders’ champions, 1949–2026',['Year','Champion','Make','Runner-up'],[[a,b,c,MRU.get(a,NYS)] for a,b,c,_ in mg],'Crash.net: all MotoGP world champions; Crash.net final 2026 standings. Runners-up: the Wikipedia season article for each year (premier-class final standings, read 11 December 2026)','https://www.crash.net/motogp/news/1082280/1/all-motogp-world-champions-1949-present-day',note='Make is the champion’s main manufacturer that season. Runner-up is second place in the 500cc (to 2001) or MotoGP final standings.')])
wr=[[a,b,c,NYS] for a,b,c in [x[:3] for x in rows('wrc.txt',3)]][::-1]
WRU={l.split('|')[0]:l.split('|')[1].strip() for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'champions-src','wrc-runnerup.txt'),encoding='utf-8') if '|' in l}
for r in wr:
    if r[0] in WRU: r[3]='Runner-up: '+WRU[r[0]]
    if r[0] in('1977','1978'): r[3]+=' · FIA Cup for Drivers (official title from 1979)'
    if r[0]=='2026': r[3]='Runner-up: Oliver Solberg (Rally Sardegna finale, 4 Oct 2026)'
add('world-rally.html','World Rally Championship',[T('wrc','WRC Drivers’ champions, 1977–2026',['Year','Champion','Manufacturer','Runner-up / note'],wr,'Wikipedia: WRC Drivers’ champions; FIA and racer.com (2025, 2026)','https://en.wikipedia.org/wiki/List_of_World_Rally_Championship_Drivers%27_champions',note='Runners-up as listed in the linked Wikipedia champions list. Co-driver names: '+NYS+'.')])
td=[]
for a,b,c,d in [x[:4] for x in rows('tdf.txt',4)][::-1]:
    td.append([a,b,c,d])
td+= [[y,'Not held (war)','—','—'] for y in ('1915','1916','1917','1918','1940','1941','1942','1943','1944','1945','1946')]
td.sort(key=lambda r:-int(r[0]))
add('tour-de-france.html','Tour de France',[T('tdf','Tour de France general classification podiums, 1903–2026',['Year','Winner','Second','Third'],td,'Domestique Cycling: Tour de France winners (1903–2025); 2026 podium from the lab record','https://www.domestiquecycling.com/en/tour-de-france-winners/',note='1999–2005 titles stripped from Lance Armstrong and left vacated; second and third are shown as originally classified.')])

# tennis / cricket / olympics / chess / boxing
tn=[[a,b,c,d,e] for a,b,c,d,e in [x[:5] for x in rows('tennis.txt',5)]][::-1]
add('tennis.html','Tennis',[T('tennis',"Grand Slam men's singles champions, Open Era 1968–2026",['Year','Australian Open','French Open','Wimbledon','US Open'],tn,'Too Many Rackets and Wikipedia: Grand Slam men’s singles champions (agree)','https://en.wikipedia.org/wiki/List_of_Grand_Slam_men%27s_singles_champions',note="Champions before the Open Era are in the amateur-era tables below. 1977 Australian Open was played twice (January and December).",),
 T('tennis-w',"Grand Slam women's singles champions, Open Era 1968–2026",['Year','Australian Open','French Open','Wimbledon','US Open'],[ln.rstrip('\n').split('|') for ln in open(os.path.join(HERE,'champions-src','tennis-women.txt'),encoding='utf-8')],'Wikipedia: List of Grand Slam women’s singles champions (as retrieved 7 Dec 2026)','https://en.wikipedia.org/wiki/List_of_Grand_Slam_women%27s_singles_champions',note='1977 Australian Open was played twice (January and December). 1986 Australian Open was not held; Wimbledon 2020 was cancelled.'),
 T('tennis-am',"Grand Slam men's singles champions, amateur era 1877–1967",['Year','Australian','French','Wimbledon','US'],rows('tennis-pre.txt',5)[::-1],'Wikipedia: List of Grand Slam men’s singles champions, read 11 December 2026','https://en.wikipedia.org/wiki/List_of_Grand_Slam_men%27s_singles_champions',asof='11 December 2026',note='— means the championship did not exist yet. The French Championships were open only to French club members until 1925. Titles marked unrecognized were played under German occupation and are not recognised by the French federation.'),
 T('tennis-amw',"Grand Slam women's singles champions, amateur era 1884–1967",['Year','Australian','French','Wimbledon','US'],rows('tennis-women-pre.txt',5)[::-1],'Wikipedia: List of Grand Slam women’s singles champions, read 11 December 2026','https://en.wikipedia.org/wiki/List_of_Grand_Slam_women%27s_singles_champions',asof='11 December 2026',note='— means the championship did not exist yet. Married names are given as Wikipedia lists them.')])
ck=[[a,b,c,d] for a,b,c,d in [x[:4] for x in rows('cricket.txt',4)]][::-1]
add('cricket.html','Cricket',[T('cricket',"ICC Men's Cricket World Cup finals, 1975–2023",['Year','Champion','Runner-up','Margin'],ck,'Wikipedia: List of Cricket World Cup finals','https://en.wikipedia.org/wiki/List_of_Cricket_World_Cup_finals',note='The next men’s World Cup is in 2027.'),
 T('cricket-w',"ICC Women's Cricket World Cup, 1973–2025",['Year','Champion','Runner-up','Result'],rows('cricket-women.txt',4)[::-1],'Wikipedia: Women’s Cricket World Cup (results), read 11 December 2026','https://en.wikipedia.org/wiki/Women%27s_Cricket_World_Cup',asof='11 December 2026',note='1973 and 1978 had no final; the title went to the top of the points table. The next tournament is in 2029.'),
 T('cricket-t20',"ICC Men's T20 World Cup finals, 2007–2026",['Year','Champion','Runner-up','Final scores (winner v runner-up)'],rows('cricket-t20.txt',4)[::-1],'Wikipedia: Men’s T20 World Cup (final results), read 11 December 2026','https://en.wikipedia.org/wiki/ICC_Men%27s_T20_World_Cup',asof='11 December 2026'),
 T('cricket-wtc','ICC World Test Championship finals, 2019–21 to 2023–25',['Cycle','Champion','Runner-up','Result'],rows('cricket-wtc.txt',4)[::-1],'Wikipedia: ICC World Test Championship (finals), read 11 December 2026','https://en.wikipedia.org/wiki/ICC_World_Test_Championship',asof='11 December 2026',note='The 2025–2027 final: Not yet established.')])
ol=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('olympics.txt',3)]][::-1]
add('olympics.html','Olympic Games',[T('olym','Summer Olympic Games: host city and top of the medal table, 1896–2024',['Year','Host city','Top nation (medal table)','Note'],ol,'Topend Sports: medal tally leaders from each Olympiad','https://www.topendsports.com/events/summer/medal-tally/leaders.htm',note='1916, 1940 and 1944 Games were cancelled. 2028 Games (Los Angeles): Not yet established.'),
 T('olym-w','Winter Olympic Games: host city and leading nation, 1924–2026',['Year','Host city','Leading nation (medal table)'],[ln.rstrip('\n').split('|') for ln in open(os.path.join(HERE,'champions-src','winter-olympics.txt'),encoding='utf-8')],'Topend Sports: medal tally leaders from each Olympiad (2026 checked against final medal-table reports)','https://www.topendsports.com/events/winter/medal-tally/leaders.htm',note='1940 and 1944 Games were cancelled. Leading nation follows the Topend Sports tally; the 1948 and 1968 leaders are close calls on the gold-medal count. 2030 Games: Not yet established.')])
ch=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('chess.txt',3)]][::-1]
for r in ch:
    if r[0]=='2026': r[3]='Won 7½–5½ over 13 games in Cologny, November–December 2026; Wikipedia: World Chess Championship 2026, read 11 December 2026'
add('chess.html','Chess',[T('chess','World Chess Championship matches, 1886–2026',['Year','Champion after the match','Opponent','Note'],ch,'Lichess: World Chess Championships (pairings); outcomes per standard match records','https://lichess.org/page/world-championships',note='Outcomes are the champion of record after each match. The next match is scheduled for 2028.')])
bx=[[a,b,c,''] for a,b,c in [x[:3] for x in rows('boxing.txt',3)]][::-1]
add('boxing-championship.html','Boxing',[T('box','Lineal world heavyweight champions, 1882–present',['Year won','Champion','Defeated','Note'],bx,'Lineal Boxing Champion: history of the lineal heavyweight championship','https://linealboxingchampion.com/the-history-of-the-lineal-heavyweight-championship-boxing-heavyweight-champions',note='Lineal lines are contested; 2004–2009 was vacant. Other weight classes: '+NYS+'.')])
out={'stamp':'Compiled 8 December 2026 and extended 11 December 2026 from the linked pages and the lab datasets; a season still in progress is marked provisional. Anything not yet checked is shown as “Not yet sourced”.','pages':P}
open(os.path.join(R,'sports-champions-ledger-data.js'),'w').write('/* T8dg: Champions Ledgers (generated by qa/build-champions-ledger.py). */\nwindow.LLL_CHAMPIONS_LEDGER='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print({k:[len(t['rows']) for t in v['tables']] for k,v in P.items()})

# ---- derived records appended to the Record Ledgers (computed from the ledgers above; every row cites the ledger source) ----
from collections import Counter
def clean(n): return re.sub(r'\s*\(.*\)','',n).strip()
def top(c,k=1):
    items=c.most_common(); out=[]
    if not items: return ('',0)
    best=items[0][1]; names=[a for a,b in items if b==best]
    return (' / '.join(names[:4])+(' …' if len(names)>4 else ''),best)
def streak(seq):
    best=(None,0); cur=None; n=0; start=0
    for i,x in enumerate(seq):
        if x==cur: n+=1
        else: cur=x; n=1; start=i
        if n>best[1]: best=(cur,n)
    return best
def derive(page,t,unit,ci=1,ri=2,yi=0,editions='season'):
    rws=[r for r in t['rows'] if not re.match(r'^(Not held|No |Season cancelled|Final abandoned|Vacated)',r[ci])]
    chron=list(reversed(rws)) if int(re.search(r'\d{4}',rws[0][yi]).group())>int(re.search(r'\d{4}',rws[-1][yi]).group()) else rws
    ch=[clean(r[ci]) for r in chron]
    ru=[clean(r[ri]) for r in chron if r[ri] and r[ri] not in('—',NYS)]
    c=Counter(ch); out=[]
    n1,k1=top(c); out.append(['Most %s titles'%unit,n1,'%d'%k1])
    if len(c)>1:
        rest=Counter({a:b for a,b in c.items() if b<k1})
        if rest:
            n2,k2=top(rest); out.append(['Second-most %s titles'%unit,n2,'%d'%k2])
    sn,sk=streak(ch); out.append(['Longest run of consecutive %s titles'%unit,sn,'%d in a row'%sk])
    out.append(['Different %s champions'%unit,'%d'%len(c),'across %d editions in the ledger'%len(ch)])
    out.append(['Most recent %s champion'%unit,ch[-1],chron[-1][yi]])
    out.append(['First %s champion in the ledger'%unit,ch[0],chron[0][yi]])
    if ru:
        cr=Counter(ru); nr,kr=top(cr); out.append(['Most %s runner-up finishes'%unit,nr,'%d'%kr])
        both=Counter(ch)+cr; nb,kb=top(both); out.append(['Most %s finals / top-two finishes'%unit,nb,'%d'%kb])
        losers=[a for a,b in cr.items() if a not in c]
        if losers:
            nl,kl=top(Counter({a:cr[a] for a in losers})); out.append(['Most %s runner-up finishes without a title'%unit,nl,'%d'%kl])
    last25=Counter(ch[-25:]); nl2,kl2=top(last25); out.append(['Most %s titles in the latest 25 editions'%unit,nl2,'%d'%kl2])
    return out
cfg={'f1.html':(0,'drivers’',),'premier-league.html':(0,'Premier League'),'la-liga.html':(0,'La Liga'),'serie-a.html':(0,'Serie A'),'bundesliga.html':(0,'Bundesliga'),'ligue-1.html':(0,'Ligue 1'),'efl.html':(0,'Championship'),'fifa-world-cup.html':(0,'World Cup'),'nba.html':(0,'NBA'),'nfl.html':(0,'Super Bowl'),'mlb.html':(0,'World Series'),'nhl.html':(0,'Stanley Cup'),'motogp.html':(0,'premier-class'),'world-rally.html':(0,'WRC'),'tour-de-france.html':(0,'Tour de France'),'cricket.html':(0,'Cricket World Cup'),'olympics.html':(2,'medal-table'),'chess.html':(0,'championship-match'),'boxing-championship.html':(0,'lineal heavyweight')}
RL=os.path.join(R,'sports-record-ledgers-data.js')
raw=open(RL).read(); pre,js=raw.split('window.LLL_RECORD_LEDGERS=',1)
RD=json.loads(js.rstrip().rstrip(';'))
for k in [k for k in RD['sources'] if k.startswith('cl-')]: del RD['sources'][k]
added={}
for page,P_ in P.items():
    for p2 in list(RD['pages'].get(page,{}).get('rows',[])):
        pass
    base=[r for r in RD['pages'].get(page,{'rows':[]})['rows'] if not str(r[4]).startswith('cl-')]
    new=[]
    for ti,t in enumerate(P_['tables']):
        if page=='f1.html' and ti==1:
            for r in derive(page,t,'constructors’'): new.append(r)
            continue
        if page=='tennis.html':
            tot=Counter(); per={}
            for r in t['rows']:
                for j,n in enumerate(['Australian Open','French Open','Wimbledon','US Open']):
                    for pl in re.split(r' / | \(Jan\) / | \(Dec\)',re.sub(r' \((Jan|Dec)\)','',r[1+j])):
                        pl=pl.strip()
                        if pl and pl not in('Not held','Cancelled'): tot[pl]+=1; per.setdefault(n,Counter())[pl]+=1
            a,b=top(tot); new.append(['Most men’s singles majors, Open Era (1968–2026)',a,'%d'%b])
            rest=Counter({x:y for x,y in tot.items() if y<b}); a2,b2=top(rest); new.append(['Second-most majors, Open Era',a2,'%d'%b2])
            for n in per: a,b=top(per[n]); new.append(['Most %s titles, Open Era'%n,a,'%d'%b])
            new.append(['Different men’s major champions, Open Era','%d'%len(tot),'1968–2026'])
            continue
        yi,unit=cfg.get(page,(0,page))
        ci,ri=(1,2)
        if page=='olympics.html': ci,ri=2,None
        if page=='olympics.html':
            rr=[[r[0],r[1],clean(r[2]),''] for r in t['rows']]; t2=dict(t); t2['rows']=rr
            rows_=derive(page,t2,'medal-table',ci=2,ri=3)
            new.extend([r for r in rows_ if 'runner' not in r[0].lower() and 'final' not in r[0].lower()])
            host=Counter(clean(r[2]).replace(' (host)','') for r in t['rows'] if '(host)' in r[2]); new.append(['Host nations that topped their own medal table',', '.join(sorted(host)),'%d Games'%sum(host.values())])
            continue
        new.extend(derive(page,t,unit,ci=1,ri=2 if page not in('motogp.html','world-rally.html') else 99) if page not in('motogp.html','world-rally.html') else derive(page,dict(t,rows=[[r[0],r[1],'—',r[3]] for r in t['rows']]),unit))
    if page not in RD['pages']: RD['pages'][page]={'name':P_['name'],'rows':[]}
    key='cl-'+page.replace('.html','')
    RD['sources'][key]=P_['tables'][0]['url']
    RD['pages'][page]['rows']=base+[[a+' (from Champions Ledger)',b,c,'8 December 2026',key] for a,b,c in new]
    added[page]=len(RD['pages'][page]['rows'])
RD['stamp']='Compiled 7–8 December 2026 from the linked pages; “Derived from the Champions Ledger” rows are computed from the ledger source linked on that row. Records can change, so check the source for the latest.'
open(RL,'w').write(pre+'window.LLL_RECORD_LEDGERS='+json.dumps(RD,ensure_ascii=False,separators=(',',':'))+';\n')
print(added)
