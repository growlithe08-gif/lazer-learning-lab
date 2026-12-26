import json
from PIL import Image,ImageDraw,ImageFilter
import PIL.ImageChops as C
D='/tmp/claude-0/s/646722013979/scratchpad/ob/dl/mw.json';W,H=1024,512
A=Image.new('L',(W,H),0)
for i,f in enumerate(json.load(open(D))['features']):
    X=Image.new('1',(W,H),0);nr=0
    for poly in f['geometry']['coordinates']:
        for ring in poly:
            P=[];last=None
            for x,y in ring:
                if last is not None:
                    while x-last>180:x-=360
                    while x-last<-180:x+=360
                last=x;P.append((x,y))
            net=P[-1][0]-P[0][0]
            if abs(net)>300: print('band ring',i,len(P),net)
            m=Image.new('1',(W,H),0);d=ImageDraw.Draw(m)
            for off in(-720,-360,0,360,720):
                q=[((x+off)/360*W,(90-y)/180*H) for x,y in P]
                if abs(net)>300: q+= [(q[-1][0],-5),(q[0][0],-5)]
                if len(q)>2: d.polygon(q,fill=1)
            X=C.logical_xor(X,m);nr+=1
    L=X.convert('L');print(f['id'],nr,round(L.histogram()[255]/(W*H),3))
    A=C.add(A,L.point(lambda v:48 if v else 0))
A=A.filter(ImageFilter.GaussianBlur(3));A.save('/tmp/claude-0/s/646722013979/scratchpad/shots/mwmap.png');A.save('/home/user/lazer-learning-lab/assets/sky/milky-way.webp',quality=82)
