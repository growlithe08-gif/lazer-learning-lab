"""Backfill helper: add sourced winner rows to one category of one awards programme file.
usage (from Python): add_rows('annie','best-animated-feature',rows,srcs,group_note)
rows = [[year,'',winner,note],...]; existing years are never overwritten."""
import json,re,io
def add_rows(prog,cat,rows,srcs,group_note=None):
    f='winners-%s.js'%prog
    t=open(f,encoding='utf8').read()
    m=re.search(r'AWARD_WINNERS_ADD\("%s",(\[.*\])\);?\s*$'%re.escape(prog),t,re.S)
    assert m,f
    d=json.loads(m.group(1))
    c=next(x for x in d if x['id']==cat)
    have={int(r[0]) for r in c['rows']}
    new=[r for r in rows if int(r[0]) not in have]
    c['rows']=sorted(c['rows']+new,key=lambda r:-int(r[0]))
    sb=c.setdefault('sourceByYear',{})
    for r in new: sb[str(r[0])]=srcs
    if group_note: c['group']=group_note
    out=t[:m.start(1)]+json.dumps(d,ensure_ascii=False,separators=(',',':'))+t[m.end(1):]
    open(f,'w',encoding='utf8').write(out)
    return len(new)
