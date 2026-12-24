import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
I=[i.resize((w,i.height*w//i.width)) for i in I]; h=max(i.height for i in I); r=-(-len(I)//cols); o=Image.new('RGB',(cols*w,r*h))
for k,i in enumerate(I): o.paste(i,((k%cols)*w,(k//cols)*h))
o.save(out)
