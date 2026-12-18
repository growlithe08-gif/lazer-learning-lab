import re,unicodedata
def norm(s):
    s=unicodedata.normalize('NFKD',s.lower());s=''.join(c for c in s if not unicodedata.combining(c))
    s=re.sub(r'\(.*?\)','',s);return re.sub(r'[^a-z0-9 ]','',s).strip()
def slug(s): return re.sub(r'\s+','-',norm(s))
ALIAS={ # variant -> canonical name (shared items map to ONE jpg)
'fresh coconut water':'coconut water','coconut water':'coconut water','tender coconut water':'coconut water',
'passion fruit juice':'passionfruit juice','passionfruit juice':'passionfruit juice',
'tamarind drink':'tamarind juice','tamarind juice':'tamarind juice',
'sorrel drink':'sorrel','sorrel':'sorrel','bissap':'hibiscus drink','hibiscus infusion':'hibiscus drink','hibiscus tea':'hibiscus drink','karkade':'hibiscus drink','sorrel hibiscus drink':'sorrel',
'ginger drink':'ginger tea','ginger juice':'ginger tea','ginger tea':'ginger tea',
'fresh lemonade':'lemonade','lemonade':'lemonade','citronnade':'lemonade',
'baobab fruit drink':'baobab juice','baobab juice':'baobab juice',
'fresh orange juice':'orange juice','orange juice':'orange juice',
'milk tea':'tea with milk','tea with milk':'tea with milk',
'hot black tea':'black tea','black tea':'black tea',
'iced lemon tea':'iced tea','iced tea':'iced tea',
'turkish coffee':'turkish coffee','arabic coffee':'arabic coffee',
'mint tea':'mint tea','moroccan mint tea':'mint tea','maghrebi mint tea':'mint tea',
'yerba mate':'mate','mate':'mate','mate tea':'mate',
'kopi':'kopi','kopi o':'kopi',
'laban':'laban','ayran':'ayran','doogh':'ayran',
'lime juice':'lime juice','fresh lime drink':'lime juice',
'papaya smoothie':'papaya juice','papaya juice':'papaya juice',
'banana smoothie':'banana smoothie',
'coconut milk drink':'coconut milk drink',
'kompot':'kompot','compote':'kompot','kompot (stewed-fruit drink)':'kompot',
'rooibos tea':'rooibos tea','rosehip tea':'rosehip tea',
# foods
'baklawa':'baklava','baclava':'baklava','hummus':'hummus','houmous':'hummus',
'jollof rice':'jollof rice','coconut rice':'coconut rice','roasted breadfruit':'breadfruit','breadfruit dishes':'breadfruit','breadfruit':'breadfruit',
'palusami':'palusami','taro with coconut cream':'taro with coconut cream','poisson braise':'grilled fish','grilled reef fish':'grilled fish','fresh reef fish':'grilled fish','grilled fish':'grilled fish',
'cassava leaf stew':'cassava leaf stew','callaloo soup':'callaloo','callaloo':'callaloo',
'ceviche':'ceviche','empanadas':'empanadas','empanada':'empanadas','tamales':'tamales','tamale':'tamales',
'dolma':'dolma','dolmas':'dolma','sarma':'dolma','stuffed vine leaves':'dolma',
'kebab':'kebab','shish kebab':'kebab','couscous':'couscous','harees':'harees','haleem':'harees',
}
# T8cn: near-duplicate fold (plural/singular, 'fresh', word order) so overlapping foods and drinks share ONE jpg
import json,os,collections
_STOP={'fresh','traditional','local','homemade','hot','cold','the','of','de','la','le','el','a','and','style','typical','classic','sweet','spicy'}
def _sing(t): return t[:-1] if len(t)>3 and t.endswith('s') and not t.endswith('ss') else t
def foldkey(n): return ' '.join(sorted(_sing(x) for x in norm(n).split() if x not in _STOP))
_FM=None
def _fm():
    global _FM
    if _FM is None:
        _FM={}
        p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'food-slots.json')
        if os.path.exists(p):
            d=json.load(open(p,encoding='utf8'))
            for g in d:
                cl=collections.defaultdict(list)
                for sl,v in d[g].items(): cl[foldkey(v['name'])].append((-len(v['countries']),len(v['name']),norm(v['name'])))
                for k,v in cl.items():
                    if len(v)>1:
                        best=sorted(v)[0][2]
                        for _,_,nm in v: _FM[nm]=best
    return _FM
def canon(name):
    n=norm(name)
    n=ALIAS.get(n,n)
    return _fm().get(n,n)
