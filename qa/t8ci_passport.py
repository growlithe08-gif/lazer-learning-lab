# -*- coding: utf-8 -*-
# Replace the "Not yet sourced: passport design and ranking notes" intros with the Henley Passport Index (9 Jan 2026) rank and score.
import re,json,glob
RAW="""1|Singapore:192
2|Japan,South Korea:188
3|Denmark,Luxembourg,Spain,Sweden,Switzerland:186
4|Austria,Belgium,Finland,France,Germany,Greece,Ireland,Italy,Netherlands,Norway:185
5|Hungary,Portugal,Slovakia,Slovenia,United Arab Emirates:184
6|Croatia,Czechia,Estonia,Malta,New Zealand,Poland:183
7|Australia,Latvia,Liechtenstein,United Kingdom:182
8|Canada,Iceland,Lithuania:181
9|Malaysia:180
10|United States:179
11|Bulgaria,Romania:178
12|Monaco:177
13|Chile:175
14|Cyprus:174
15|Andorra,Hong Kong:171
16|Argentina,Brazil:169
17|San Marino:168
18|Israel:165
19|Barbados,Brunei:162
20|Bahamas:158
21|Mexico:157
22|Saint Vincent and the Grenadines,Uruguay:156
23|Saint Kitts and Nevis:155
24|Antigua and Barbuda,Seychelles:154
25|Vatican City:152
26|Costa Rica,Panama:148
27|Grenada,Mauritius:147
28|Trinidad and Tobago:146
29|Dominica,Paraguay,Saint Lucia:145
30|Ukraine:143
31|Peru:142
32|Macao:141
33|Taiwan:139
34|Serbia:136
35|El Salvador,Guatemala:132
36|Solomon Islands:131
37|Colombia,Honduras:130
38|Marshall Islands,Montenegro,North Macedonia,Samoa:128
39|Tonga:127
40|Nicaragua:125
41|Tuvalu:124
42|Bosnia and Herzegovina,Georgia,Kiribati:122
43|Albania,Micronesia,Palau:121
44|Moldova:120
45|Venezuela:118
46|Russia,Turkey:113
47|Qatar:111
48|South Africa:101
49|Belize:99
50|Kuwait:96
51|Ecuador,Timor-Leste:94
52|Maldives:92
53|Vanuatu:89
54|Fiji,Guyana,Saudi Arabia:88
55|Bahrain:87
56|Jamaica:86
57|Nauru,Oman:85
58|Papua New Guinea:83
59|Botswana,China,Kosovo:81
60|Belarus,Thailand:79
61|Bolivia,Kazakhstan,Suriname:78
62|Namibia:76
63|Lesotho:74
64|Indonesia:73
65|Dominican Republic,Morocco,Eswatini:72
66|Malawi:71
67|Azerbaijan:70
68|Kenya,Gambia:69
69|Ghana,Tanzania:68
70|Benin,Rwanda,Tunisia:67
71|Armenia,Uganda:66
72|Cape Verde,Zambia:65
73|Mongolia,Philippines:64
74|Sierra Leone,Zimbabwe:62
75|Kyrgyzstan,Uzbekistan:61
76|Mozambique,Sao Tome and Principe:60
77|Cuba,Togo:58
78|Burkina Faso,Ivory Coast,Gabon,Madagascar,Senegal:57
79|Mauritania:56
80|Algeria,India,Niger:55
81|Equatorial Guinea,Guinea,Tajikistan:54
82|Mali:53
83|Chad,Guinea-Bissau:52
84|Comoros,Jordan:51
85|Bhutan,Cambodia,Egypt,Haiti:50
86|Angola,Burundi,Central African Republic,Liberia,Vietnam:49
87|Cameroon,Republic of the Congo,Laos,Turkmenistan:47
88|Djibouti:46
89|Myanmar,Nigeria:44
90|Democratic Republic of the Congo,Ethiopia,Lebanon:43
91|South Sudan,Sudan:41
92|Iran:40
93|Libya,Sri Lanka:39
94|Eritrea,North Korea,Palestine:38
95|Bangladesh:37
96|Nepal:35
97|Somalia:33
98|Pakistan,Yemen:31
99|Iraq:29
100|Syria:26
101|Afghanistan:24"""
R={}
for l in RAW.split('\n'):
    rk,rest=l.split('|'); names,score=rest.rsplit(':',1)
    for n in names.split(','): R[n.strip().lower()]=(int(rk),int(score))
ALIAS={'czech republic':'czechia','czechia (czech republic)':'czechia','türkiye':'turkey','cabo verde':'cape verde','côte d’ivoire':'ivory coast',"côte d'ivoire":'ivory coast','são tomé and príncipe':'sao tome and principe','the gambia':'gambia','the bahamas':'bahamas','swaziland':'eswatini','east timor':'timor-leste','congo':'republic of the congo','dr congo':'democratic republic of the congo','russian federation':'russia','state of palestine':'palestine','palestinian territories':'palestine','hong kong sar':'hong kong','macau':'macao','myanmar (burma)':'myanmar','burma':'myanmar','north macedonia':'north macedonia','micronesia':'micronesia','united states of america':'united states','st. kitts and nevis':'saint kitts and nevis','st. lucia':'saint lucia','st. vincent and the grenadines':'saint vincent and the grenadines','vatican':'vatican city','holy see':'vatican city'}
miss=[];n=0
for p in sorted(glob.glob('notes-*.js')):
    t=open(p,encoding='utf8').read()
    m=re.search(r'"intro": "Not yet sourced: passport design and ranking notes for ([^.]*)\. (The explorer below[^"]*)"',t)
    if not m: continue
    name=m.group(1); k=name.lower(); k=ALIAS.get(k,k)
    if k not in R: miss.append((p,name)); continue
    rk,sc=R[k]
    new=("The Henley Passport Index of 9 January 2026 ranks the passport of %s at No. %d in the world, with visa-free or visa-on-arrival access to %d destinations. The index is a snapshot that changes through the year, and passport design is not described here. "%(name,rk,sc))+m.group(2)
    t=t.replace(m.group(0),'"intro": "%s"'%new.replace('"','\\"')); open(p,'w',encoding='utf8').write(t); n+=1
print('updated',n,'missing',miss)
