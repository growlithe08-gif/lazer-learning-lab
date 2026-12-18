#!/usr/bin/env python3
"""T8dh: exhaustive Hangar. Builds hangar-data.js from the T8co base (qa/hangar-base.json), the lab's own airline/aircraft datasets (operators)
and qa/hangar-t8dh-data.py (added specs). Also registers one hangar-<id>.jpg photo slot per entry in photo-checker-manifest.json."""
import json,os,re,subprocess,importlib.util
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); os.chdir(R)
NS='Not yet sourced'; NA='Not applicable'
spec=importlib.util.spec_from_file_location('d','qa/hangar-t8dh-data.py'); D=importlib.util.module_from_spec(spec); spec.loader.exec_module(D)
base_path='qa/hangar-base.json'
if not os.path.exists(base_path):
    raw=subprocess.check_output(['node','-e','global.window={};require("./hangar-data.js");console.log(JSON.stringify(window.LLL_HANGAR))'])
    json.dump(json.loads(raw),open(base_path,'w'),ensure_ascii=False)
base=json.load(open(base_path))
av=json.loads(subprocess.check_output(['node','-e','global.window={};require("./airlines-directory-data.js");require("./aviation-data.js");console.log(JSON.stringify({a:window.LLL_AVIATION,x:window.LLL_AIR_X}))']))
AC={a['id']:a for a in av['a']['aircraft']+av['x']['aircraft']}
AL={a['id']:a for a in av['a']['airlines']}
ops={}   # aircraft id -> airline ids
for a in av['a']['aircraft']+av['x']['aircraft']:
    for o in a.get('ops',[]): ops.setdefault(a['id'],set()).add(o)
for al in av['a']['airlines']:
    for t in al.get('aircraft',[]): ops.setdefault(t,set()).add(al['id'])
for k,v in av['x']['ext'].items():
    for t in v.get('types',[]): ops.setdefault(t,set()).add(k)
def opa(i): return [x for x in sorted(ops.get(i,[]),key=lambda z:AL[z]['name'] if z in AL else z) if x in AL]
def pair(ids): return [[x,AL[x]['name'],AL[x].get('country','')] for x in ids]
out=[]
for m in base:
    m=dict(m); i=m['id']
    if m['cls'] in('Airliner','Retired icon'): m['opa']=opa(i); m['opt']=AC.get(i,{}).get('operators',''); m['room']='aircraft-airlines.html#aircraft-'+i
    else: m['opc']=D.OPC.get(i,[])
    out.append(m)
have={m['id'] for m in out}
SP={'Widebody':'airliner','Narrowbody':'narrow','Regional jet':'narrow','Turboprop':'narrow','Supersonic':'delta'}
for i,(mtow,eng,crew,built) in D.COM.items():
    if i in have or i not in AC: continue
    a=AC[i]; st=a['status']; ret=st.startswith('Retired')
    out.append({'id':i,'n':a['name'],'cls':'Retired icon' if ret else 'Airliner','sp':SP.get(a['cat'],'narrow'),'speed':a['cruise'],'range':a['range'],'maxw':mtow,'crew':crew,'intro':a['intro'],'built':built or a.get('built'),'status':st if st!='In development' else 'In development / certification','origin':a['mfr'],'gun':NA,'engine':eng,'armour':NA,'fire':NA,'fuel':NS,'payload':'About %d seats in a typical layout'%a['cap'] if a.get('cap') else NS,'avionics':NS,'d':a['blurb'],'room':'aircraft-airlines.html#aircraft-'+i,'opa':opa(i),'opt':a.get('operators','')})
    have.add(i)
for (i,n,cls,sp,speed,rng,maxw,crew,intro,built,status,origin,eng,payload,d,names) in D.EXTRA_COM:
    out.append({'id':i,'n':n,'cls':cls,'sp':sp,'speed':speed,'range':rng,'maxw':maxw,'crew':crew,'intro':intro,'built':built,'status':status,'origin':origin,'gun':NA,'engine':eng,'armour':NA,'fire':NA,'fuel':NS,'payload':payload,'avionics':NS,'d':d,'room':'aircraft-airlines.html','opa':[],'opt':', '.join(x.title() if x.islower() else x for x in names)})
for (i,n,cls,sp,speed,rng,maxw,crew,intro,built,status,origin,gun,eng,arm,payload,d,cc) in D.MIL:
    ship=cls=='Naval vessel'
    out.append({'id':i,'n':n,'cls':cls,'sp':sp,'speed':speed,'range':rng,'maxw':maxw,'crew':crew,'intro':intro,'built':built,'status':status,'origin':origin,'gun':gun,'engine':eng,'armour':arm,'fire':NS if cls!='Transport & helicopter' else NA,'fuel':NS,'payload':payload,'avionics':NS,'d':d,'room':'military-vehicles.html','opc':cc})
import unicodedata
def nm(x): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',x.lower()).encode('ascii','ignore').decode())
ALN={nm(v['name']):k for k,v in AL.items()}
for m in out:
    if m['cls'] in('Airliner','Retired icon'):
        if not m['opa'] and not m['opt'] and m['id'] in D.EXTRA_OPS: m['opt']=D.EXTRA_OPS[m['id']]
        for part in re.split(r',\s*(?![^()]*\))',m['opt'] or ''):
            k=ALN.get(nm(re.sub(r'\(.*?\)','',part)))
            if k and k not in m['opa']: m['opa'].append(k)
for m in out:
    if m['range'] is None and m['id'] in D.RANGE: m['range']=D.RANGE[m['id']]
for m in out:
    if m['id'] in ('cvn-78','cvn-68','charles-de-gaulle','kirov','ohio','astute','borei-a','virginia','los-angeles-sub','seawolf','columbia','dreadnought-sub','triomphant','yasen','typhoon-sub'): m['rnote']='Effectively unlimited by fuel (nuclear powered); limited by supplies and crew endurance'
# ---- T8di: extra tanks and ships, first-flight, production, fuel, fire-control, avionics ----
import importlib.util as _iu
_sp=_iu.spec_from_file_location('t8di',os.path.join(os.path.dirname(os.path.abspath(__file__)),'hangar-t8di-data.py')); T8=_iu.module_from_spec(_sp); _sp.loader.exec_module(T8)
_have={m['id'] for m in out}
_ex=lambda v: v if v not in ('',None) else None
def _int(v):
    try: return int(v)
    except Exception: return v
for t in T8.TANKS:
    if t[0] in _have: continue
    (i,n,sp_,rg,mw,cr,it,bl,stt,og,gn,en,ar,fu,fi,av,pl,ds,cc)=t
    out.append({'id':i,'n':n,'cls':'Tank','sp':'tank','speed':sp_,'range':rg,'maxw':mw,'crew':cr,'intro':_int(it),'built':_ex(bl),'status':stt,'origin':og,'gun':gn,'engine':en,'armour':ar,'fire':fi,'fuel':fu,'payload':pl,'avionics':av,'d':ds,'room':'military-vehicles.html','opa':[],'opt':'','opc':cc})
for t in T8.SHIPS:
    if t[0] in T8.DROP or t[0] in _have: continue
    t=list(t)
    if not isinstance(t[2],str): t.insert(2,'carrier' if ('carrier' in t[1].lower() or 'assault' in t[1].lower()) else 'destroyer')
    (i,n,kind,sp_,rg,mw,cr,it,bl,stt,og,gn,en,ar,fu,fi,av,pl,ds,cc)=t
    out.append({'id':i,'n':n,'cls':'Naval vessel','sp':kind,'speed':T8.SPEEDFIX.get(i,sp_),'range':rg,'maxw':mw,'crew':cr,'intro':_int(it),'built':_ex(bl),'status':stt,'origin':og,'gun':gn,'engine':en,'armour':ar,'fire':fi,'fuel':fu,'payload':pl,'avionics':av,'d':ds,'room':'military-vehicles.html','opa':[],'opt':'','opc':cc})
    if i in ('columbia','dreadnought-sub'): out[-1]['range']=None
for m in out:
    i=m['id']
    if i in T8.FF: m['first']=T8.FF[i]
    if i in T8.BUILT: m['built']=T8.BUILT[i]
    if i in T8.FUEL and m.get('fuel') in (NS,None): m['fuel']=T8.FUEL[i]
    if i in T8.NUC and m['range'] is None: m['rnote']='Effectively unlimited by fuel (nuclear powered); limited by supplies and crew endurance'
    if i in ('type-055','type-003','mogami'): m['rnote']='Not published by the navy'
    if m['range'] is None and i in T8.RANGE2: m['range']=T8.RANGE2[i]
    if i in T8.NUC or m['cls']=='Naval vessel' and 'nuclear' in (m.get('engine') or '').lower(): m['fuel']='Effectively unlimited (nuclear powered); endurance is set by food and maintenance'
    if m['cls'] in('Airliner','Retired icon'):
        if m.get('fire') in (NS,None): m['fire']='Not applicable (civil aircraft)'
        if m.get('avionics') in (NS,None):
            for k,v in T8.AVN_CIV:
                if i.startswith(k): m['avionics']=v; break
            else: m['avionics']='Conventional cockpit instruments of its era (analogue gauges, with later retrofits on some airframes)'
    else:
        if i in T8.FIRE_MIL and m.get('fire')==NS: m['fire']=T8.FIRE_MIL[i]
        if i in T8.AVN_MIL and m.get('avionics')==NS: m['avionics']=T8.AVN_MIL[i]

order={'Airliner':0,'Retired icon':1,'Fighter':2,'Bomber':3,'Transport & helicopter':4,'Tank':5,'Naval vessel':6}
for m in out: m['slot']=re.sub(r'[^a-z0-9]+','-',m['id'].lower()).strip('-')
out.sort(key=lambda m:(order[m['cls']],))
for m in out:
    if 'opa' in m: m['opa']=pair(m['opa'])
PHS=['hangar-%s.jpg'%m['slot'] for m in out]
hdr='/* GENERATED by qa/build-hangar-t8dh.py (T8dh): Wing 04 Aerospace & Armoured Hangar, %d entries. Speed, range, crew and service dates come from aviation-data.js and military-data.js where present; other figures are compiled from public manufacturer, government and reference specification summaries, are rounded, and are NOT individually source-verified. Anything not published is shown as Not yet sourced; armour thickness is shown as Not published (classified) where governments do not release it. */\n'%len(out)
open('hangar-data.js','w',encoding='utf8').write(hdr+'window.LLL_HANGAR='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
# photo slots
mp='photo-checker-manifest.json'; man=json.load(open(mp))
man['rows']=[r for r in man['rows'] if r['section']!='Hangar']
for m,ph in zip(out,PHS):
    man['rows'].append({'path':ph,'section':'Hangar','subject':m['n'],'exhibit':'Hangar roster: '+m['cls'],'folder':'(site root)','filename':ph,'wiring':'wired','status':'missing','acceptedPaths':[ph,ph[len('hangar-'):]]})
json.dump(man,open(mp,'w'),ensure_ascii=False,indent=1)
from collections import Counter
print(len(out),Counter(m['cls'] for m in out),'no-opa',[m['id'] for m in out if m['cls'] in('Airliner','Retired icon') and not m['opa'] and not m['opt']])
