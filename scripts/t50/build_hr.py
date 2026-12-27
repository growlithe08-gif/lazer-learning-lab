# Builds hr-list-data.js. python3 -I scripts/t50/build_hr.py <hygdata_v41.csv> <tracks.json> <out>
# Stars: HYG 4.1 (astronexus, CC BY-SA 4.0). Tracks: single-star evolution of Hurley, Pols and Tout (2000), run with cosmic-popsynth 4.3.6 at a metal share of 0.014 and its default settings.
import csv,json,math,sys,struct,base64
from collections import Counter
G={'Alp':'Alpha','Bet':'Beta','Gam':'Gamma','Del':'Delta','Eps':'Epsilon','Zet':'Zeta','Eta':'Eta','The':'Theta','Iot':'Iota','Kap':'Kappa','Lam':'Lambda','Mu':'Mu','Nu':'Nu','Xi':'Xi','Omi':'Omicron','Pi':'Pi','Rho':'Rho','Sig':'Sigma','Tau':'Tau','Ups':'Upsilon','Phi':'Phi','Chi':'Chi','Psi':'Psi','Ome':'Omega'}
buf=bytearray();names=[];c=Counter();cl=Counter();eye=Counter()
for r in csv.DictReader(open(sys.argv[1])):
    try:d=float(r['dist']);m=float(r['mag']);M=float(r['absmag']);q=float(r['ci'])
    except ValueError: continue
    if r['id']=='0' or d<=0 or d>=100000: continue
    near=d<=25;ey=m<=6.0
    if not(near or ey) or not -0.6<q<2.6: continue
    s=r['spect'];wd=s.startswith('D') or (M>9.5 and q<0.6 and near)
    b=r['bayer'].split('-');n=r['proper'] or ((G.get(b[0],b[0])+(' '+b[1] if len(b)>1 else '')+' '+r['con']) if r['bayer'] else (r['flam']+' '+r['con'] if r['flam'] else (r['gl'] or ('HIP '+r['hip'] if r['hip'] else 'HD '+r['hd'] if r['hd'] else ''))))
    buf+=struct.pack('<HHHB',round((q+1)*1000),round((M+15)*100),min(65535,round(d*3.2616*10)),(1 if near else 0)+(2 if ey else 0)+(4 if wd else 0));names.append(n+'~'+s[:9].replace('~','').replace('|',''))
    c['near']+=near;c['eye']+=ey;c['wd']+=wd;c['all']+=1
    if near: cl['D' if wd else (s[:1] or '?')]+=1
    if ey: eye[s[:1] or '?']+=1
    if near and ey: c['both']+=1
    if near and M>4.83: c['nearFainter']+=1
    if ey and M<4.83: c['eyeBrighter']+=1
print(c,cl,eye)
T=json.load(open(sys.argv[2]));tr={}
for k,L in T.items():
    L=[x for x in L if x[1]!=13 and x[3]>0 and x[4]>0];o=[];last=None
    for i,x in enumerate(L):
        p=(math.log10(x[4])*4,math.log10(x[3]))
        if last is None or math.hypot(p[0]-last[0],p[1]-last[1])>0.045 or x[1]!=o[-1][4] or i==len(L)-1: o.append([round(x[0],3),round(math.log10(x[4]),4),round(math.log10(x[3]),3),round(x[2],2),int(x[1])]);last=p
    tr[k]=o;print(k,len(o))
W='/* Real stars for the Hertzsprung-Russell diagram, made by scripts/t50/build_hr.py on 27 December 2026.\n   Stars: HYG database 4.1 by David Nash (astronexus), https://codeberg.org/astronexus/hyg , built on the Hipparcos, Yale Bright Star and Gliese catalogues. CC BY-SA 4.0; this file is shared under the same licence.\n   s: seven bytes a star: colour index B-V, absolute magnitude, distance (tenths of a light-year), flags (1 within 25 parsecs, 2 magnitude 6 or brighter, 4 white dwarf). n: name ~ spectral type.\n   tracks: lives of single stars by the formulas of Hurley, Pols and Tout (2000), run with cosmic-popsynth 4.3.6, metal share 0.014: [million years, log10 temperature, log10 light in Suns, mass left, stage]. */\n'
open(sys.argv[3],'w').write(W+'window.LLL_HR={count:'+json.dumps(c)+',s:"'+base64.b64encode(bytes(buf)).decode()+'",\nn:'+json.dumps('|'.join(names),ensure_ascii=False)+',\ntracks:'+json.dumps(tr,separators=(',',':'))+'};\n')
