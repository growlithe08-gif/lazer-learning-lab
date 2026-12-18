import json,subprocess,re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
CONT={}
for cont,codes in {
 'Africa':'dz ao bj bw bf bi cm cv cf td km cg cd ci dj eg gq er sz et ga gm gh gn gw ke ls lr ly mg mw ml mr mu ma mz na ne ng rw st sn sc sl so za ss sd tz tg tn ug zm zw',
 'Asia':'af am az bh bd bt bn kh cn ge hk in id ir iq il jp jo kz kw kg la lb mo my mv mn mm np kp om pk ps ph qa sa sg kr lk sy tw tj th tl tr tm ae uz vn ye cy',
 'Europe':'al ad at by be ba bg hr cz dk ee fi fr de gr hu is ie it xk lv li lt lu mt md mc me nl mk no pl pt ro ru sm rs sk si es se ch ua gb va',
 'North America':'ag bs bb bz ca cr cu dm do sv gd gt ht hn jm mx ni pa kn lc vc tt us pr',
 'South America':'ar bo br cl co ec gy py pe sr uy ve',
 'Oceania':'au fj ki mh fm nr nz pw pg ws sb to tv vu pf nc'}.items():
    for c in codes.split(): CONT[c]=cont
# country names for codes not in data.js
EXTRA={'hk':'Hong Kong','mo':'Macau','tw':'Taiwan','pr':'Puerto Rico','pf':'French Polynesia','nc':'New Caledonia','gb':'United Kingdom','us':'United States','cd':'Democratic Republic of the Congo','kr':'South Korea','tr':'Türkiye','cz':'Czechia'}
js="const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync('data.js','utf8')+';this.__C=COUNTRIES.map(x=>[x.code,x.name])',c);console.log(JSON.stringify(c.__C))"
names={a:b for a,b in json.loads(subprocess.check_output(['node','-e',js]))}
names.update(EXTRA)
rows={}
for l in open('qa/t8ce_airports_src.txt',encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    iata,icao,name,city,cc,lat,lon=l.strip().split('|'); cc=cc.lower()
    rows[iata]=dict(id=iata.lower(),name=name,iata=iata,icao=icao,city=city,cc=cc,lat=float(lat),lon=float(lon))
# merge the Lab's own 209 country airports (no ICAO on file)
src=open('airports-data.js',encoding='utf8').read()
m=re.search(r'const AIRPORT_ROWS = `(.*?)`;',src,re.S)
added=0
for l in m.group(1).split('\n'):
    p=l.split('|')
    if len(p)<6 or not re.fullmatch(r'[a-z]{2}',p[0]): continue
    iata=p[1]
    if iata in rows: continue
    rows[iata]=dict(id=iata.lower(),name=p[2],iata=iata,icao=None,city=p[3],cc=p[0],lat=float(p[4]),lon=float(p[5])); added+=1
out=[];miss=set()
for r in rows.values():
    cont=CONT.get(r['cc']); 
    if not cont: miss.add(r['cc']); continue
    country=names.get(r['cc'])
    if not country: miss.add(r['cc']); continue
    out.append(dict(id=r['id'],name=r['name'],iata=r['iata'],icao=r['icao'],city=r['city'],country=country,cat=cont,lat=r['lat'],lon=r['lon']))
print('missing',miss,'total',len(out),'merged from Lab list',added)
by={}
for o in out: by[o['cat']]=by.get(o['cat'],0)+1
print(by)
open('airports-atlas-data.js','w',encoding='utf8').write("/* T8ce: airport atlas data. About %d major airports compiled from public references (IATA/ICAO codes, names, cities, coordinates rounded to 3 decimals) plus the Lab's own list of national main airports. This is NOT the full 47,000+ airfield dataset (OurAirports); it is the major commercial airports. Antarctica has no commercial airports here. */\nwindow.LLL_AIRPORT_ATLAS=%s;\n"%(len(out),json.dumps(out,ensure_ascii=False,separators=(',',':'))))
