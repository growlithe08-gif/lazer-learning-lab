#!/usr/bin/env python3
"""Builds constellation-exact.js: star-pattern sprites projected from J2000 right ascension (hours) and declination (degrees) of the principal stars.
Positions are catalogue values for each named star (to about 0.01 h / 0.1 deg); lines follow the usual stick figure of each constellation.
Constellations not listed here keep their older hand-drawn sprite and are captioned as schematic. Run: python3 qa/constellation-stars.py"""
import math, json, os
S = {  # name: (RA h, Dec deg)
'Betelgeuse':(5.919,7.41),'Rigel':(5.242,-8.20),'Bellatrix':(5.419,6.35),'Mintaka':(5.533,-0.30),'Alnilam':(5.604,-1.20),'Alnitak':(5.679,-1.94),'Saiph':(5.796,-9.67),'Meissa':(5.585,9.93),
'Dubhe':(11.062,61.75),'Merak':(11.031,56.38),'Phecda':(11.897,53.69),'Megrez':(12.257,57.03),'Alioth':(12.900,55.96),'Mizar':(13.399,54.93),'Alkaid':(13.792,49.31),'Psi UMa':(11.161,44.50),'Tania Borealis':(10.285,42.91),'Tania Australis':(10.373,41.50),'Chi UMa':(11.767,47.78),'Alula Borealis':(11.308,33.09),'Alula Australis':(11.303,31.53),
'Polaris':(2.530,89.26),'Yildun':(17.537,86.59),'Epsilon UMi':(16.766,82.04),'Zeta UMi':(15.734,77.79),'Eta UMi':(16.292,75.76),'Pherkad':(15.345,71.83),'Kochab':(14.845,74.16),
'Schedar':(0.675,56.54),'Caph':(0.153,59.15),'Gamma Cas':(0.945,60.72),'Ruchbah':(1.430,60.24),'Segin':(1.907,63.67),
'Deneb':(20.690,45.28),'Sadr':(20.370,40.26),'Albireo':(19.512,27.96),'Gienah Cygni':(20.770,33.97),'Delta Cyg':(19.750,45.13),
'Vega':(18.616,38.78),'Zeta Lyr':(18.746,37.605),'Delta2 Lyr':(18.908,36.90),'Sheliak':(18.835,33.36),'Sulafat':(18.982,32.69),
'Altair':(19.846,8.87),'Tarazed':(19.771,10.61),'Alshain':(19.922,6.41),'Delta Aql':(19.425,3.11),'Theta Aql':(20.188,-0.82),'Lambda Aql':(19.104,-4.88),
'Acrux':(12.443,-63.10),'Gacrux':(12.519,-57.11),'Mimosa':(12.795,-59.69),'Delta Cru':(12.252,-58.75),
'Rigil Kentaurus':(14.660,-60.83),'Hadar':(14.064,-60.37),'Menkent':(14.111,-36.37),'Epsilon Cen':(13.665,-53.47),'Zeta Cen':(13.925,-47.29),
'Sirius':(6.752,-16.72),'Mirzam':(6.378,-17.96),'Adhara':(6.977,-28.97),'Wezen':(7.140,-26.39),'Aludra':(7.402,-29.30),'Furud':(6.338,-30.06),
'Procyon':(7.655,5.22),'Gomeisa':(7.452,8.29),
'Mirfak':(3.405,49.86),'Algol':(3.136,40.96),'Zeta Per':(3.902,31.88),'Xi Per':(3.983,35.79),'Epsilon Per':(3.964,40.01),'Delta Per':(3.715,47.79),'Gamma Per':(3.080,53.51),'Eta Per':(2.845,55.90),'Nu Per':(3.754,42.58),
'Markab':(23.079,15.21),'Scheat':(23.063,28.08),'Algenib':(0.220,15.18),'Alpheratz':(0.140,29.09),'Enif':(21.736,9.88),'Homam':(22.691,10.83),'Matar':(22.717,30.22),'Baham':(22.170,6.20),
'Mirach':(1.162,35.62),'Almach':(2.065,42.33),'Delta And':(0.655,30.86),'Mu And':(0.946,38.50),'Nu And':(0.830,41.08),
'Arcturus':(14.261,19.18),'Izar':(14.750,27.07),'Muphrid':(13.911,18.40),'Seginus':(14.535,38.31),'Nekkar':(15.032,40.39),'Rho Boo':(14.531,30.37),'Delta Boo':(15.258,33.31),
'Alphecca':(15.578,26.71),'Nusakan':(15.464,29.11),'Theta CrB':(15.549,31.36),'Gamma CrB':(15.712,26.30),'Delta CrB':(15.826,26.07),'Epsilon CrB':(15.960,26.88),'Iota CrB':(16.02,29.85),
'Alderamin':(21.310,62.59),'Alfirk':(21.478,70.56),'Errai':(23.656,77.63),'Iota Cep':(22.828,66.20),'Zeta Cep':(22.181,58.20),'Delta Cep':(22.486,58.42),
'Capella':(5.278,46.00),'Menkalinan':(5.992,44.95),'Theta Aur':(5.995,37.21),'Elnath':(5.438,28.61),'Hassaleh':(4.950,33.17),
'Sualocin':(20.660,15.91),'Rotanev':(20.626,14.60),'Gamma Del':(20.777,16.12),'Delta Del':(20.724,15.07),'Epsilon Del':(20.554,11.30),
'Gienah Corvi':(12.263,-17.54),'Kraz':(12.573,-23.40),'Algorab':(12.498,-16.52),'Minkar':(12.169,-22.62),
'Hamal':(2.120,23.46),'Sheratan':(1.911,20.81),'Mesarthim':(1.892,19.29),'41 Ari':(2.833,27.26),
'Aldebaran':(4.599,16.51),'Zeta Tau':(5.627,21.14),'Theta2 Tau':(4.478,15.87),'Gamma Tau':(4.330,15.63),'Delta1 Tau':(4.382,17.54),'Epsilon Tau':(4.477,19.18),'Lambda Tau':(4.011,12.49),'Omicron Tau':(3.414,9.03),
'Castor':(7.577,31.89),'Pollux':(7.755,28.03),'Alhena':(6.629,16.40),'Tejat':(6.383,22.51),'Propus':(6.248,22.51),'Mebsuta':(6.732,25.13),'Wasat':(7.335,21.98),'Mekbuda':(7.069,20.57),
'Tarf':(8.275,9.19),'Asellus Australis':(8.745,18.15),'Asellus Borealis':(8.721,21.47),'Iota Cnc':(8.778,28.76),'Acubens':(8.975,11.86),
'Regulus':(10.139,11.97),'Denebola':(11.818,14.57),'Algieba':(10.333,19.84),'Zosma':(11.235,20.52),'Chertan':(11.237,15.43),'Adhafera':(10.278,23.42),'Rasalas':(9.879,26.01),'Algenubi':(9.764,23.77),'Eta Leo':(10.122,16.76),
'Zubeneschamali':(15.283,-9.38),'Zubenelgenubi':(14.848,-16.04),'Brachium':(15.068,-25.28),'Zubenelhakrabi':(15.592,-14.79),
'Antares':(16.490,-26.43),'Graffias':(16.090,-19.81),'Dschubba':(16.006,-22.62),'Pi Sco':(15.980,-26.11),'Sigma Sco':(16.353,-25.59),'Tau Sco':(16.598,-28.22),'Epsilon Sco':(16.836,-34.29),'Mu1 Sco':(16.865,-38.05),'Zeta2 Sco':(16.909,-42.36),'Eta Sco':(17.203,-43.24),'Sargas':(17.622,-42.99),'Iota1 Sco':(17.793,-40.13),'Kappa Sco':(17.708,-39.03),'Shaula':(17.560,-37.10),'Lesath':(17.513,-37.29),
'Kaus Australis':(18.403,-34.38),'Kaus Media':(18.350,-29.83),'Kaus Borealis':(18.466,-25.42),'Nunki':(18.921,-26.30),'Ascella':(19.044,-29.88),'Phi Sgr':(18.761,-26.99),'Tau Sgr':(19.116,-27.67),'Alnasl':(18.097,-30.42),
'Mothallah':(1.884,29.58),'Beta Tri':(2.159,34.99),'Gamma Tri':(2.289,33.85),
'Atria':(16.811,-69.03),'Beta TrA':(15.919,-63.43),'Gamma TrA':(15.315,-68.68),
'Alpha Mus':(12.620,-69.14),'Beta Mus':(12.771,-68.11),'Gamma Mus':(12.541,-72.13),'Delta Mus':(13.038,-71.55),
'Cor Caroli':(12.934,38.32),'Chara':(12.563,41.36),
'Alnair':(22.137,-46.96),'Beta Gru':(22.711,-46.88),'Gamma Gru':(21.899,-37.37),'Delta Gru':(22.488,-43.50),'Lambda Gru':(22.10,-39.54),
'Sham':(19.668,18.01),'Beta Sge':(19.685,17.48),'Delta Sge':(19.790,18.53),'Gamma Sge':(19.979,19.49),
'Kornephoros':(16.503,21.49),'Zeta Her':(16.688,31.60),'Eta Her':(16.714,38.92),'Pi Her':(17.251,36.81),'Epsilon Her':(17.005,30.93),'Delta Her':(17.251,24.84),'Rasalgethi':(17.244,14.39),
}
# constellation code: [ [chain of star names], ... ]  (a chain joins consecutive stars)
F = {
'Ori':[['Meissa','Betelgeuse','Alnitak','Alnilam','Mintaka','Bellatrix','Meissa'],['Alnitak','Saiph'],['Mintaka','Rigel']],
'UMa':[['Dubhe','Merak','Phecda','Megrez','Dubhe'],['Megrez','Alioth','Mizar','Alkaid'],['Dubhe','Psi UMa','Tania Borealis','Tania Australis'],['Phecda','Chi UMa','Alula Borealis','Alula Australis']],
'UMi':[['Polaris','Yildun','Epsilon UMi','Zeta UMi','Eta UMi','Pherkad','Kochab','Zeta UMi']],
'Cas':[['Caph','Schedar','Gamma Cas','Ruchbah','Segin']],
'Cyg':[['Deneb','Sadr','Albireo'],['Delta Cyg','Sadr','Gienah Cygni']],
'Lyr':[['Vega','Zeta Lyr','Sheliak','Sulafat','Delta2 Lyr','Zeta Lyr']],
'Aql':[['Tarazed','Altair','Alshain'],['Altair','Delta Aql','Lambda Aql'],['Altair','Theta Aql']],
'Cru':[['Acrux','Gacrux'],['Mimosa','Delta Cru']],
'Cen':[['Rigil Kentaurus','Hadar','Epsilon Cen','Zeta Cen','Menkent']],
'CMa':[['Mirzam','Sirius','Wezen','Adhara','Furud'],['Wezen','Aludra']],
'CMi':[['Gomeisa','Procyon']],
'Per':[['Eta Per','Gamma Per','Mirfak','Delta Per','Epsilon Per','Xi Per','Zeta Per'],['Mirfak','Nu Per','Algol']],
'Peg':[['Markab','Scheat','Alpheratz','Algenib','Markab'],['Markab','Homam','Baham','Enif'],['Scheat','Matar']],
'And':[['Alpheratz','Delta And','Mirach','Almach'],['Mirach','Mu And','Nu And']],
'Boo':[['Arcturus','Izar','Delta Boo','Nekkar','Seginus','Rho Boo','Izar'],['Arcturus','Muphrid'],['Arcturus','Rho Boo']],
'CrB':[['Iota CrB','Epsilon CrB','Delta CrB','Gamma CrB','Alphecca','Nusakan','Theta CrB']],
'Cep':[['Alderamin','Alfirk','Errai','Iota Cep','Alderamin','Zeta Cep','Delta Cep','Iota Cep']],
'Aur':[['Capella','Menkalinan','Theta Aur','Elnath','Hassaleh','Capella']],
'Del':[['Sualocin','Rotanev','Delta Del','Gamma Del','Sualocin'],['Rotanev','Epsilon Del']],
'Crv':[['Gienah Corvi','Algorab','Kraz','Minkar','Gienah Corvi']],
'Ari':[['41 Ari','Hamal','Sheratan','Mesarthim']],
'Tau':[['Zeta Tau','Aldebaran','Theta2 Tau','Gamma Tau','Delta1 Tau','Epsilon Tau'],['Elnath','Aldebaran'],['Gamma Tau','Lambda Tau','Omicron Tau']],
'Gem':[['Castor','Mebsuta','Tejat','Propus'],['Pollux','Wasat','Mekbuda','Alhena'],['Castor','Pollux']],
'Cnc':[['Tarf','Asellus Australis','Acubens'],['Asellus Australis','Asellus Borealis','Iota Cnc']],
'Leo':[['Regulus','Eta Leo','Algieba','Adhafera','Rasalas','Algenubi'],['Algieba','Zosma','Denebola','Chertan','Zosma'],['Chertan','Regulus']],
'Lib':[['Zubeneschamali','Zubenelgenubi','Brachium'],['Zubeneschamali','Zubenelhakrabi']],
'Sco':[['Graffias','Dschubba','Pi Sco'],['Dschubba','Sigma Sco','Antares','Tau Sco','Epsilon Sco','Mu1 Sco','Zeta2 Sco','Eta Sco','Sargas','Iota1 Sco','Kappa Sco','Lesath','Shaula','Kappa Sco']],
'Sgr':[['Alnasl','Kaus Australis','Ascella','Tau Sgr','Nunki','Phi Sgr','Kaus Borealis','Kaus Media','Kaus Australis'],['Alnasl','Kaus Media'],['Kaus Media','Ascella'],['Kaus Media','Phi Sgr']],
'Tri':[['Mothallah','Beta Tri','Gamma Tri','Mothallah']],
'TrA':[['Atria','Beta TrA','Gamma TrA','Atria']],
'Mus':[['Alpha Mus','Beta Mus','Delta Mus','Gamma Mus','Alpha Mus']],
'CVn':[['Cor Caroli','Chara']],
'Gru':[['Gamma Gru','Lambda Gru','Alnair','Delta Gru','Beta Gru']],
'Sge':[['Gamma Sge','Delta Sge','Sham'],['Delta Sge','Beta Sge']],
'Her':[['Zeta Her','Eta Her','Pi Her','Epsilon Her','Zeta Her'],['Kornephoros','Zeta Her'],['Epsilon Her','Delta Her','Rasalgethi']],
}
import importlib.util as _u
_sp=_u.spec_from_file_location('ext',os.path.join(os.path.dirname(os.path.abspath(__file__)),'constellation-stars-ext.py'));_m=_u.module_from_spec(_sp);_sp.loader.exec_module(_m)
S.update(_m.S2);F.update(_m.F2)
R = math.pi/180
def proj(ra0, de0, ra, de):
    a=(ra-ra0)*15*R; d=de*R; d0=de0*R
    c=math.sin(d0)*math.sin(d)+math.cos(d0)*math.cos(d)*math.cos(a)
    x=-math.cos(d)*math.sin(a)/c   # east to the left, as on the sky
    y=(math.cos(d0)*math.sin(d)-math.sin(d0)*math.cos(d)*math.cos(a))/c
    return x,y
out={}; sky={}
for code,chains in F.items():
    names=[]
    for ch in chains:
        for n in ch:
            if n not in S: raise SystemExit('missing star '+n)
            if n not in names: names.append(n)
    # first star = brightest-in-list convention is not needed; keep first named as the lead star
    ras=[S[n][0] for n in names]; des=[S[n][1] for n in names]
    # centre of the figure (circular mean for RA)
    ra0=math.atan2(sum(math.sin(r*15*R) for r in ras),sum(math.cos(r*15*R) for r in ras))/R/15 % 24
    de0=(max(des)+min(des))/2
    pts=[proj(ra0,de0,S[n][0],S[n][1]) for n in names]
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    w=max(xs)-min(xs) or 1e-6; h=max(ys)-min(ys) or 1e-6; k=88/max(w,h)
    cx=(max(xs)+min(xs))/2; cy=(max(ys)+min(ys))/2
    s=[[round(50+(p[0]-cx)*k,1),round(50-(p[1]-cy)*k,1)] for p in pts]
    idx={n:i for i,n in enumerate(names)}
    e=[]; seen=set()
    for ch in chains:
        for a,b in zip(ch,ch[1:]):
            key=tuple(sorted((idx[a],idx[b])))
            if key not in seen and a!=b: seen.add(key); e.append([idx[a],idx[b]])
    out[code]={'s':s,'e':e,'n':names}
    sky[code]={'s':[[round(S[n][0],3),round(S[n][1],2)] for n in names],'e':e,'n':names}
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','constellation-exact.js')
open(p,'w').write('/* Exact star-pattern sprites for %d constellations: J2000 positions of the principal stars, gnomonic projection, true proportions, east to the left. Built by qa/constellation-stars.py. All 88 constellations now have an exact-position sprite (nine small figures use provisional faint-star positions). */\nwindow.LLL_CONST_EXACT=%s;\n'%(len(out),json.dumps(out,ensure_ascii=False,separators=(',',':'))))
print(len(out),'constellations,',sum(len(v['s']) for v in out.values()),'stars')

sp=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','constellation-sky-data.js')
open(sp,'w').write('/* T8dg: absolute J2000 positions (RA hours, Dec degrees) and stick-figure links for the principal stars of all 88 constellations, for the planetarium dome. Generated by qa/constellation-stars.py from the same star table as constellation-exact.js; positions were typed from standard catalogue values (no external catalogue was reachable when built), faint stars in nine small southern figures are provisional. */\nwindow.LLL_CONST_SKY=%s;\n' % (json.dumps(sky,separators=(',',':'))))
print('sky data written',len(sky))
