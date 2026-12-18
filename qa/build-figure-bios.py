import json,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); rows={}
for l in open(os.path.join(root,'qa','figure-bios.txt'),encoding='utf8'):
    l=l.strip()
    if not l or l.startswith('#'): continue
    n,b,d,nat=l.split('|'); rows[n]=[b,d,nat]
open(os.path.join(root,'figure-bios.js'),'w',encoding='utf8').write('/* Standard biographical dates for people named in the museum rooms (born, died, nationality). Built from qa/figure-bios.txt by qa/build-figure-bios.py.\n   Only universally documented dates appear; where historians dispute a date it says so. "Living" means still alive. A person missing here shows "Not yet sourced". */\nwindow.LLL_FIGURE_BIOS='+json.dumps(rows,ensure_ascii=False,separators=(',',':'))+';\n')
print(len(rows),'people')
