# -*- coding: utf-8 -*-
# T8ci awards: fill ledger gaps from Wikipedia reference tables (retrieved 1 Dec 2026) and apply the label standard.
import re,json,glob
def load(f):
    t=open(f,encoding='utf8').read(); m=re.search(r'AWARD_WINNERS_ADD\("([^"]+)",(\[.*\])\);?\s*$',t,re.S)
    return t,m,json.loads(m.group(2))
def save(f,t,m,arr):
    open(f,'w',encoding='utf8').write(t[:m.start(2)]+json.dumps(arr,ensure_ascii=False,separators=(',',':'))+t[m.end(2):])
SRC={'golden-melody':'https://en.wikipedia.org/wiki/Golden_Melody_Award_for_Album_of_the_Year','mama':'https://en.wikipedia.org/wiki/MAMA_Award_for_Album_of_the_Year','melon':'https://en.wikipedia.org/wiki/Melon_Music_Award_for_Album_of_the_Year','seoul-drama':'https://en.wikipedia.org/wiki/Seoul_Drama_Awards','obie':'https://en.wikipedia.org/wiki/Obie_Award'}
G={'golden-melody':{2000:("Mavis Fan","I Want Us Together"),2001:("Jay Chou","Jay"),2002:("Jay Chou","Fantasy"),2003:("Eason Chan","Special Thanks to..."),2004:("Jay Chou","Ye Hui Mei"),2017:("Sangpuy","Yaangad"),2018:("Eason Chan","C'mon In~"),2019:("Jolin Tsai","Ugly Beauty"),2020:("Abao","Kinakaian MOTHER TONGUE"),2021:("Sangpuy","Gain Strength"),2022:("Tanya Chua","Depart")},
 'mama':{2006:("SG Wannabe","The 3rd Masterpiece"),2007:("Epik High","Remapping the Human Soul"),2008:("TVXQ","Mirotic"),2009:("G-Dragon","Heartbreaker"),2010:("2NE1","To Anyone"),2011:("Super Junior","Mr. Simple"),2012:("Super Junior","Sexy, Free & Single"),2013:("Exo","XOXO"),2014:("Exo","Overdose"),2015:("Exo","Exodus"),2016:("Exo","Ex'Act"),2017:("Exo","The War"),2018:("BTS","Love Yourself: Tear"),2019:("BTS","Map of the Soul: Persona"),2026:("BTS","Arirang")},
 'melon':{2009:("G-Dragon","Heartbreaker"),2010:("2NE1","To Anyone"),2011:("2NE1","2NE1 2nd Mini Album"),2012:("Busker Busker","Busker Busker 1st Album"),2013:("Busker Busker","Busker Busker 2nd Album"),2014:("g.o.d","Chapter 8"),2015:("Exo","Exodus"),2016:("BTS","The Most Beautiful Moment in Life: Young Forever"),2017:("IU","Palette"),2018:("BTS","Love Yourself: Tear"),2019:("BTS","Map of the Soul: Persona"),2020:("BTS","Map of the Soul: 7"),2021:("IU","Lilac"),2022:("Lim Young-woong","Im Hero"),2026:("BTS","Arirang")},
 'seoul-drama':{2008:("Missing","Spain"),2009:("Memoirs in China","China"),2010:("Shoe-shine Boy","Japan"),2011:("Three Kingdoms","China"),2012:("Deep Rooted Tree","South Korea"),2013:("Prisoners of War","Israel"),2014:("Kaboul Kitchen","France"),2015:("Naked Among Wolves","Germany"),2016:("The Night Manager","U.K."),2017:("This Is Us","U.S."),2018:("Babylon Berlin","Germany"),2019:("On the Spectrum","Israel"),2020:("Orphans of a Nation","Brazil"),2021:("Missing Child","South Korea"),2022:("Help","U.K.")},
 'obie':{2001:("José Rivera","References to Salvador Dalí Make Me Hot"),2002:("Tony Kushner","Homebody/Kabul"),2005:("Caryl Churchill; Lynn Nottage","A Number; Fabulation"),2008:("David Henry Hwang","Yellow Face"),2009:("Lynn Nottage","Ruined"),2013:("Annie Baker","The Flick"),2017:("Lynn Nottage; J.T. Rogers","Sweat; Oslo"),2018:("Rajiv Joseph","Describe the Night"),2019:("Heidi Schreck","What the Constitution Means to Me")}}
NOAWARD={'golden-melody':{y:"Album of the Year was not awarded in these years (the category was discontinued from 2005 to 2016, per Wikipedia)" for y in range(2005,2017)},
 'mama':{y:"No Album of the Year award yet (first winner 2006)" for y in range(2000,2006)}}
filled={}
for k in ['golden-melody','mama','melon','seoul-drama','obie']:
    f='winners-%s.js'%k; t,m,arr=load(f); n=0
    for a in arr:
        for r in a['rows']:
            if r[2]!='Not yet sourced': continue
            y=r[0]
            if y in G.get(k,{}):
                w,al=G[k][y]; r[2]=w; r[3]=al+('  (per Wikipedia reference table; the Obie category was called Playwriting in earlier years and the entry reflects Wikipedia’s listing)' if k=='obie' else '  (per Wikipedia reference table, 1 Dec 2026)'); n+=1
            elif y in NOAWARD.get(k,{}):
                r[2]='No award given'; r[3]=NOAWARD[k][y]; n+=1
        if k in SRC and 'sourceByYear' in a or True:
            a.setdefault('referenceSource',SRC[k])
    # convert programme-not-running labels
    for a in arr:
        for r in a['rows']:
            if r[2]=='Not yet established' and re.search(r'Programme not yet running|Biennial|no award this year|No ceremony',r[3]):
                r[2]='No award given'
    filled[k]=n; save(f,t,m,arr)
# apply the same label rule to every other ledger
for f in glob.glob('winners-*.js'):
    t,m,arr=load(f); ch=0
    for a in arr:
        for r in a['rows']:
            if r[2]=='Not yet established' and re.search(r'Programme not yet running|Biennial|no award this year|No ceremony',r[3]): r[2]='No award given'; ch+=1
    if ch: save(f,t,m,arr)
print(filled)
