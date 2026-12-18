# -*- coding: utf-8 -*-
import re,json
exec(open('qa/t8ci_awards.py',encoding='utf8').read().split("SRC={")[0])
DD={2000:("Michael Frayn","Copenhagen"),2001:("David Auburn","Proof"),2002:("Edward Albee","The Goat, or Who Is Sylvia?"),2003:("Richard Greenberg","Take Me Out"),2004:("Doug Wright","I Am My Own Wife"),2005:("John Patrick Shanley","Doubt"),2006:("Alan Bennett","The History Boys"),2007:("Tom Stoppard","The Coast of Utopia"),2008:("Tracy Letts","August: Osage County"),2009:("Lynn Nottage","Ruined"),2010:("John Logan","Red"),2011:("Nick Stafford","War Horse"),2012:("Nina Raine","Tribes"),2013:("Christopher Durang","Vanya and Sonia and Masha and Spike"),2014:("Robert Schenkkan","All the Way"),2015:("Simon Stephens","The Curious Incident of the Dog in the Night-Time"),2016:("Stephen Karam","The Humans"),2017:("J. T. Rogers","Oslo"),2018:("Joshua Harmon","Admissions"),2019:("Jez Butterworth","The Ferryman"),2020:("Matthew Lopez","The Inheritance"),2022:("Joshua Harmon","Prayer for the French Republic")}
ST={2000:("R. Kelly","R."),2001:("Dr. Dre","Dr. Dre 2001"),2002:("Jay Z","The Blueprint"),2003:("Nelly","Nellyville"),2004:("OutKast","Speakerboxxx/The Love Below"),2009:("Beyoncé","I Am... Sasha Fierce"),2010:("Usher","Raymond vs. Raymond"),2011:("Chris Brown","F.A.M.E."),2012:("Frank Ocean","Channel Orange"),2013:("Kendrick Lamar","Good Kid, M.A.A.D City"),2014:("Beyoncé","Beyoncé"),2015:("The Weeknd","Beauty Behind the Madness"),2016:("Beyoncé","Lemonade"),2017:("Bruno Mars","24K Magic"),2018:("H.E.R.","H.E.R."),2019:("Lizzo","Cuz I Love You"),2020:("Summer Walker","Over It"),2021:("Jazmine Sullivan","Heaux Tales"),2022:("Beyoncé","Renaissance"),2023:("SZA","SOS")}
GJ={2002:("Grand Theft Auto III","Awarded as Game of the Year that year"),2003:("Grand Theft Auto: Vice City",""),2004:("Doom 3",""),2005:("Grand Theft Auto: San Andreas",""),2006:("The Elder Scrolls IV: Oblivion",""),2007:("Gears of War",""),2008:("Call of Duty 4: Modern Warfare",""),2009:("Fallout 3",""),2010:("Mass Effect 2",""),2011:("Portal 2",""),2012:("The Elder Scrolls V: Skyrim",""),2013:("Grand Theft Auto V","Awarded as Game of the Year that year"),2014:("Dark Souls II","Awarded as Game of the Year that year"),2015:("The Witcher 3: Wild Hunt",""),2016:("Dark Souls III",""),2017:("The Legend of Zelda: Breath of the Wild",""),2018:("Fortnite Battle Royale",""),2019:("Resident Evil 2",""),2020:("The Last of Us Part II",""),2021:("Resident Evil Village",""),2022:("Elden Ring","")}
PLAN={'drama-desk':(DD,{2021:"No award given: New York theatres were closed due to COVID-19"}),
 'soul-train':(ST,{y:"No Album of the Year award: the category was split into separate female, male and group awards in 2005–2008" for y in range(2005,2009)}),
 'golden-joystick':(GJ,{2000:"No ceremony: the Golden Joystick Awards were on hiatus from 1997 to 2002",2001:"No ceremony: the Golden Joystick Awards were on hiatus from 1997 to 2002"}),
 'american-comedy':({},{y:"No ceremony: the American Comedy Awards ceased after 2001 and were revived once, in 2014" for y in list(range(2002,2014))+list(range(2015,2027))})}
for k,(d,na) in PLAN.items():
    f='winners-%s.js'%k; t,m,arr=load(f); n=0
    for a in arr:
        for r in a['rows']:
            if r[2]!='Not yet sourced': continue
            y=r[0]
            if y in d: r[2]=d[y][0]; r[3]=(d[y][1]+'. ' if isinstance(d[y],tuple) and d[y][1] and k=='golden-joystick' else (d[y][1] if k!='golden-joystick' else '')); n+=1
            if y in d and k=='golden-joystick': r[2]=d[y][0]; r[3]=d[y][1] or ''
            elif y in na: r[2]='No award given'; r[3]=na[y]; n+=1
    save(f,t,m,arr); print(k,n)
