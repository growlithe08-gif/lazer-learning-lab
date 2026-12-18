import json,re,glob,importlib,sys,os
os.chdir('/home/claude/pol')
sys.path.insert(0,'qa')
EM={'food':'🍽️','drinks':'🥤','places':'📍'}
PEND={'food':'food','drinks':'drinks','places':'places'}
n=0
for mod in sorted(glob.glob('qa/t8bb_data[0-9]*.py')):
    DATA=importlib.import_module(os.path.basename(mod)[:-3]).DATA
    for cc,d in DATA.items():
        f=f'notes-{cc}.js'; s=open(f).read()
        m=re.match(r'(.*?FIELD_NOTES_LOAD\()(.*)\);?\s*$',s,re.S)
        obj=json.loads(m.group(2))
        if 'Baseline dossier' not in obj.get('checked','') and not obj.get('baseline'): print('skip',cc); continue
        done=[]
        for k,rows in d.items():
            obj[k]=[[EM[k],a,b] for a,b in rows]; done.append(k)
        obj['pending']=[p for p in obj.get('pending',[]) if p['id'] not in done]
        names={'food':'food','drinks':'drink','places':'places'}
        left=[x for x in ['people','inventions','wildlife','food','drink','places'] if x not in [names[k] for k in done]]
        obj['checked']='Baseline dossier: catalogue facts, flag and landscape notes written; food, drink and places written from established general knowledge; '+', '.join(left)+' Not yet sourced' if left else obj['checked']
        open(f,'w').write(m.group(1)+json.dumps(obj,ensure_ascii=False,indent=0)+');\n'); n+=1
print('updated',n)
