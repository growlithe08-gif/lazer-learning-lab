# Builds nobel-records-data.js.  build_nobel.py <folder> : prizes.json, l1-l3.json (official Nobel Prize API 2.1, saved whole) and wd.json (Wikidata names, "mul" and "en"). Read 27 December 2026.
import json,re,sys,unicodedata,os
F=sys.argv[1]
def rd(f):
    r=json.load(open(os.path.join(F,f)))['rawHtml'];return json.loads(r[r.index('{'):r.rindex('}')+1])
L=[l for f in ('l1.json','l2.json','l3.json') for l in rd(f)['laureates']];W=json.load(open(os.path.join(F,'wd.json')))
CAT={'Physics':'p','Chemistry':'c','Physiology or Medicine':'m','Literature':'l','Peace':'e','Economic Sciences':'k'};CON=['Europe','North America','Asia','Africa','Oceania','South America']
# shown inside the card only where the name differs clearly from the headline; middle names alone stay in the search words
LEGAL={'Ada E. Yonath':'Ada Livšic','Alexis Carrel':'Marie-Joseph-Auguste Carrel-Billard','Alice Munro':'Alice Ann Laidlaw','Anatole France':'Jacques Anatole Thibault','Annie Ernaux':'Annie Duchesne','Avram Hershko':'Ferenc Herskó','Bertha von Suttner':'Countess Bertha Kinsky von Chinic und Tettau','Bob Dylan':'Robert Allen Zimmerman','Doris Lessing':'Doris May Tayler','Egas Moniz':'António Caetano de Abreu Freire de Resende','Elinor Ostrom':'Elinor Claire Awan','Gabriela Mistral':'Lucila Godoy Alcayaga','Gerty Cori':'Gerty Theresa Radnitz','Giorgos Seferis':'Giorgos Seferiadis','Halldór Laxness':'Halldór Guðjónsson','Irène Joliot-Curie':'Irène Curie','Knut Hamsun':'Knud Pedersen','Leon N. Cooper':'Leon N. Kupchik','Lord Rayleigh':'John William Strutt','Maria Goeppert Mayer':'Maria Göppert','Maria Ressa':'María Angelita Delfín Aycardo','Marie Curie':'Maria Salomea Skłodowska','May-Britt Moser':'May-Britt Andreassen','Mo Yan':'Guan Moye','Mother Teresa':'Anjezë Gonxhe Bojaxhiu','Odysseus Elytis':'Odysseus Alepoudhelis','Pablo Neruda':'Ricardo Eliécer Neftalí Reyes Basoalto','Pearl Buck':'Pearl Comfort Sydenstricker','Philip Noel-Baker':'Philip John Baker','Rita Levi-Montalcini':'Rita Levi','Rosalyn Yalow':'Rosalyn Sussman','Saint-John Perse':'Marie René Auguste Alexis Leger','Saul Bellow':'Solomon Bellows','Shimon Peres':'Szymon Perski','Sully Prudhomme':'René François Armand Prudhomme','The 14th Dalai Lama':'Tenzin Gyatso (religious name)','Toni Morrison':'Chloe Ardelia Wofford','Wangari Maathai':'Wangari Muta','Willy Brandt':'Herbert Ernst Karl Frahm','Władysław Reymont':'Władysław Stanisław Rejment','Hideki Yukawa':'Hideki Ogawa'}
PUB={'Il´ja M. Frank':'Ilya Frank','Sir Chandrasekhara Venkata Raman':'C. V. Raman','Jean-Marie Gustave Le Clézio':'J. M. G. Le Clézio','William Butler Yeats':'W. B. Yeats','Le Duc Tho':'Lê Đức Thọ'}   # better known this way; the official form stays in the search words
fold=lambda s:re.sub(r'[^a-z0-9 ]',' ',''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c)).lower().replace('ø','o').replace('ł','l').replace('ß','ss').replace('æ','ae').replace('đ','d'));en=lambda o:(o if isinstance(o,str) else (o or {}).get('en','')).strip()
N={}
for x in W['name']: N.setdefault(x['i'],[]).append((x['p'],x.get('l',''),x['v']))
A={}
for x in W['alias']: A.setdefault(x['i'],[]).append(x['v'])
M=re.findall(r'\[(\d{4}),"","((?:[^"\\]|\\.)*)",',open('winners-nobel.js').read());mus={}
for y,n in M: mus.setdefault(y,[]).append(json.loads('"'+n+'"'))
mot=[];mi={};out=[];miss=[];usedL=set()
def bar(s,t): a,b=set(fold(s).split()),set(fold(t).split());return len(a&b)/max(1,min(len(a),len(b)))
for l in L:
    q=l['wikidata']['id'];org='orgName' in l;name=en(l.get('knownName') or l['orgName']).replace('\u2019',"'");name=PUB.get(name,re.sub('^Sir ','',name));full=en(l.get('fullName')) or name;nm=N.get(q,[])
    script=[v for p,g,v in nm if p=='native' and re.search(r'[^\u0000-\u024f\u1e00-\u1eff\u2000-\u206f]',v)]
    ex=[full,en(l.get('knownName') or l['orgName'])]+[v for p,g,v in nm]+A.get(q,[]);
    if org: ex+=[en(l.get('acronym'))]
    if name=='The 14th Dalai Lama': ex.append('Tenzin Gyatso Lhamo Dhondup')
    legal=LEGAL.get(name,'');usedL.add(name if legal else '')
    seen=set(fold(name).split());words=[]
    for e in ex+[legal]:
        for w in re.split(r'[\s,()/]+',e):
            f=fold(w).strip() or w
            if len(w)>1 and f not in seen: seen.add(f);words.append(w)
    aw=[]
    for n in l['nobelPrizes']:
        m=en(n['motivation'])
        if m not in mi: mi[m]=len(mot);mot.append(m)
        af='; '.join(', '.join(x for x in (en(a.get('name')),en(a.get('city')),en(a.get('countryNow') or a.get('country'))) if x) for a in n.get('affiliations',[]))
        u=next((k['href'] for k in n['links'] if k['href'].endswith('/facts/')),'').replace('https://www.nobelprize.org/prizes/','')
        aw.append([int(n['awardYear']),CAT[n['category']['en']],n['portion'],{'received':0,'declined':1,'restricted':2}[n['prizeStatus']],mi[m],af,u])
    c=max(mus.get(str(aw[0][0]),['']),key=lambda x:bar(name,x));ok=bar(name,c)
    if name=='Doctors Without Borders': c=next((x for x in mus.get(str(aw[0][0]),[]) if 'Borders' in x or 'Sans' in x),name)
    if ok<0.5 and name!='Doctors Without Borders': miss.append((name,c,ok));c=name
    slug=re.sub(r'^-|-$','',re.sub(r'[^a-z0-9]+','-',c.lower()))
    b=l.get('birth') or l.get('founded') or {};pl=b.get('place',{});co=en(pl.get('continent')) or en(l.get('foundedContinent'));cn=en(pl.get('countryNow')) or en(l.get('foundedCountryNow'));city=en(pl.get('cityNow')) or en(pl.get('city'))
    out.append([int(l['id']),name,b.get('year') or b.get('date','')[:4],(l.get('death',{}).get('date','') or '')[:4],CON.index(co) if co in CON else 3 if q=='Q317877' else -1,', '.join(x for x in (city,cn) if x),1 if org else 0,legal,script[0] if script else '',' '.join(words)[:420],slug,aw])
assert usedL>=set(LEGAL),set(LEGAL)-usedL
P=rd('prizes.json')['nobelPrizes'];none={}
for p in P:
    if not p.get('laureates'): none.setdefault(CAT[p['category']['en']],[]).append(int(p['awardYear']))
out.sort(key=lambda r:(r[11][0][0],r[11][0][1],r[0]))
js='/* Every Nobel laureate and every award from 1901 to 2026. Made by scripts/t53/build_nobel.py. Prizes, shares, citations, places: official Nobel Prize API 2.1 (nobelprize.org). Names in other scripts and other spellings: Wikidata. Read 27 December 2026.\n   people: [id, name, born or founded, died, continent of birth, birthplace today, organisation, birth or legal name, name in its own script, search words, photo name, awards]\n   award: [year, category, share, 0 received 1 declined 2 not allowed to accept, citation number, place of work, page on nobelprize.org] */\nwindow.LLL_NOBEL={continents:'+json.dumps(CON)+',none:'+json.dumps(none,separators=(',',':'))+',cites:'+json.dumps(mot,ensure_ascii=False,separators=(',',':'))+',people:[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+']};\n'
open('nobel-records-data.js','w').write(js);print(len(out),sum(len(r[11]) for r in out),'cites',len(mot),'bytes',len(js.encode()));print('unmatched photo names',miss);print([(r[1],r[2],r[5],r[11][0][:2]) for r in out if r[4]<0]);print(next(r for r in out if r[1]=='Marie Curie'));print(next(r for r in out if 'Tu Y' in r[1] or r[1]=='Tu Youyou'));print([r[1] for r in out if len(set(x[10] for x in [r]))<1]);s=[r[10] for r in out];print('dup slugs',{x for x in s if s.count(x)>1})
