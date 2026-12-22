W='https://en.wikipedia.org/wiki/'
# Theme park operators: every current park with location and opening year (Wikipedia, read 22 Dec 2026)
CHAINS=[
 dict(id='sixflags',name='Six Flags',hq='Charlotte, North Carolina, US',note='Merged with Cedar Fair in July 2024; the table lists the main amusement parks Six Flags counts as properties, plus the licensed park in Saudi Arabia.',wiki=W+'Six_Flags',site='https://www.sixflags.com/',parks=[
  ["California's Great America","Santa Clara, California, US",1976],["Canada's Wonderland","Vaughan, Ontario, Canada",1981],["Carowinds","Charlotte, North Carolina, US",1973],["Cedar Point","Sandusky, Ohio, US",1870],["Dorney Park","Allentown, Pennsylvania, US",1884],["Frontier City","Oklahoma City, Oklahoma, US",1958],["Kings Dominion","Doswell, Virginia, US",1975],["Kings Island","Mason, Ohio, US",1972],["Knott's Berry Farm","Buena Park, California, US",1920],["Six Flags Darien Lake","Darien, New York, US",1981],["Six Flags Discovery Kingdom","Vallejo, California, US",1968],["Six Flags Fiesta Texas","San Antonio, Texas, US",1992],["Six Flags Great Adventure","Jackson, New Jersey, US",1974],["Six Flags Great America","Gurnee, Illinois, US",1976],["Six Flags Magic Mountain","Valencia, California, US",1971],["Six Flags México","Mexico City, Mexico",1982],["Six Flags New England","Agawam, Massachusetts, US",1870],["Six Flags Over Georgia","Austell, Georgia, US",1967],["Six Flags Over Texas","Arlington, Texas, US",1961],["Six Flags Qiddiya City (licensed)","Qiddiya City, Saudi Arabia",2025]]),
 dict(id='disney',name='Disney Parks',hq='Celebration, Florida, US (Disney Experiences)',note='Twelve theme parks in six resorts. Tokyo Disney Resort is owned and run by The Oriental Land Company under licence; Hong Kong and Shanghai are joint ventures.',wiki=W+'Disney_Experiences',site='https://disneyparks.disney.go.com/',parks=[
  ["Disneyland Park","Anaheim, California, US",1955],["Magic Kingdom","Lake Buena Vista, Florida, US",1971],["Epcot","Lake Buena Vista, Florida, US",1982],["Tokyo Disneyland","Urayasu, Chiba, Japan",1983],["Disney's Hollywood Studios","Lake Buena Vista, Florida, US",1989],["Disneyland Park (Paris)","Marne-la-Vallée, France",1992],["Disney's Animal Kingdom","Lake Buena Vista, Florida, US",1998],["Disney California Adventure","Anaheim, California, US",2001],["Tokyo DisneySea","Urayasu, Chiba, Japan",2001],["Disney Adventure World (opened as Walt Disney Studios Park)","Marne-la-Vallée, France",2002],["Hong Kong Disneyland","Penny's Bay, Lantau Island, Hong Kong",2005],["Shanghai Disneyland","Pudong, Shanghai, China",2016]]),
 dict(id='universal',name='Universal Parks',hq='Orlando, Florida, US (Universal Destinations & Experiences)',note='Universal Studios Singapore is owned and run by Genting under licence; Universal Beijing Resort is a joint venture. Volcano Bay is a water park that Universal counts as a theme park.',wiki=W+'Universal_Destinations_%26_Experiences',site='https://www.universalparks.com/',parks=[
  ["Universal Studios Hollywood","Universal City, California, US",1964],["Universal Studios Florida","Orlando, Florida, US",1990],["Universal Islands of Adventure","Orlando, Florida, US",1999],["Universal Studios Japan","Osaka, Japan",2001],["Universal Studios Singapore (soft opening 2010)","Sentosa, Singapore",2010],["Universal Volcano Bay","Orlando, Florida, US",2017],["Universal Studios Beijing","Tongzhou, Beijing, China",2021],["Universal Epic Universe","Orlando, Florida, US",2025],["Universal Kids Resort","Frisco, Texas, US",2026]]),
 dict(id='legoland',name='LEGOLAND',hq='Poole, England (Merlin Entertainments)',note='Eleven LEGOLAND theme parks are open: the tenth was New York in 2021, then Korea in 2022 and Shanghai in 2025. Shenzhen (2027) and Beijing (2028) are planned. A LEGOLAND Water Park also opened at Gardaland, Italy, in 2021.',wiki=W+'Legoland',site='https://www.legoland.com/',parks=[
  ["LEGOLAND Billund","Billund, Denmark",1968],["LEGOLAND Windsor","Windsor, England",1996],["LEGOLAND California","Carlsbad, California, US",1999],["LEGOLAND Deutschland","Günzburg, Germany",2002],["LEGOLAND Florida","Winter Haven, Florida, US",2011],["LEGOLAND Malaysia","Iskandar Puteri, Johor, Malaysia",2012],["LEGOLAND Dubai","Dubai, United Arab Emirates",2016],["LEGOLAND Japan","Nagoya, Japan",2017],["LEGOLAND New York","Goshen, New York, US",2021],["LEGOLAND Korea","Chuncheon, South Korea",2022],["LEGOLAND Shanghai","Jinshan, Shanghai, China",2025]]),
 dict(id='seaworld',name='SeaWorld',hq='Orlando, Florida, US (United Parks & Resorts)',note='SeaWorld Abu Dhabi is owned by Miral under licence. Sea World on the Gold Coast, Australia, is a separate park owned by Village Roadshow.',wiki=W+'SeaWorld',site='https://seaworld.com/',parks=[
  ["SeaWorld San Diego","San Diego, California, US",1964],["SeaWorld Orlando","Orlando, Florida, US",1973],["SeaWorld San Antonio","San Antonio, Texas, US",1988],["SeaWorld Abu Dhabi","Yas Island, Abu Dhabi, UAE",2023]]),
]
# Single parks: comparable metrics (rides, coasters, attendance in millions with year)
PARKS=[
 dict(id='cedarpoint',name='Cedar Point',place='Sandusky, Ohio, US',opened=1870,owner='Six Flags',rides=70,coasters=18,att=3.78,attY='2024',area_ha=147.3,wiki=W+'Cedar_Point',site='https://www.cedarpoint.com/'),
 dict(id='kingsisland',name='Kings Island',place='Mason, Ohio, US',opened=1972,owner='Six Flags',rides=49,coasters=15,att=3.465,attY='2024',area_ha=147.3,wiki=W+'Kings_Island',site='https://www.visitkingsisland.com/'),
 dict(id='carowinds',name='Carowinds',place='Charlotte, North Carolina, US',opened=1973,owner='Six Flags',rides=42,coasters=14,att=2.3,attY='',area_ha=164.7,wiki=W+'Carowinds',site='https://www.carowinds.com/'),
 dict(id='europapark',name='Europa-Park',place='Rust, Germany',opened=1975,owner='Mack family',rides=100,coasters=14,att=5.4,attY='2022',area_ha=95,wiki=W+'Europa-Park',site='https://www.europapark.de/en'),
 dict(id='efteling',name='Efteling',place='Kaatsheuvel, Netherlands',opened=1952,owner='Efteling Nature Park Foundation',rides=62,coasters=6,att=5.78,attY='2025',area_ha=72,wiki=W+'Efteling',site='https://www.efteling.com/en',extra='Opened as a nature park in 1951; the Fairytale Forest opened on 31 May 1952.'),
 dict(id='tivoli',name='Tivoli Gardens',place='Copenhagen, Denmark',opened=1843,owner='Tivoli A/S',rides=25,coasters=4,att=4.25,attY='2024',area_ha=None,wiki=W+'Tivoli_Gardens',site='https://www.tivoli.dk/en'),
 dict(id='lotteworld',name='Lotte World',place='Seoul, South Korea',opened=1989,owner='Lotte Corporation',rides=None,coasters=None,att=7.3,attY='2015',area_ha=12.8,wiki=W+'Lotte_World',site='https://adventure.lotteworld.com/eng/'),
 dict(id='everland',name='Everland',place='Yongin, South Korea',opened=1976,owner='Samsung C&T',rides=None,coasters=4,att=5.85,attY='2018',area_ha=101.2,wiki=W+'Everland',site='https://www.everland.com/web/multi/english/'),
 dict(id='dreamworld',name='Dreamworld',place='Coomera, Queensland, Australia',opened=1981,owner='Coast Entertainment',rides=52,coasters=6,att=None,attY='',area_ha=55.3,wiki=W+'Dreamworld_(Australia)',site='https://www.dreamworld.com.au/',extra='The ride count includes WhiteWater World.'),
 dict(id='movieworld',name='Warner Bros. Movie World',place='Oxenford, Queensland, Australia',opened=1991,owner='Village Roadshow Theme Parks',rides=24,coasters=8,att=1.4,attY='2016',area_ha=None,wiki=W+'Warner_Bros._Movie_World',site='https://movieworld.com.au/'),
 dict(id='epic',name='Universal Epic Universe',place='Orlando, Florida, US',opened=2025,owner='NBCUniversal',rides=16,coasters=4,att=None,attY='',area_ha=44.5,wiki=W+'Universal_Epic_Universe',site='https://www.universalorlando.com/web/en/us/theme-parks/epic-universe'),
]
# Aquariums: total water volume and largest tank, litres (List of largest aquariums; US gal × 3.78541)
AQUA=[
 dict(id='chimelongspaceship',name='Chimelong Spaceship',place='Hengqin, China',vol=75350969,tank=56450136,note='Guinness World Record holder since 2023 for the largest aquarium and the largest aquarium tank.'),
 dict(id='chimelongocean',name='Chimelong Ocean Kingdom',place='Hengqin, China',vol=48750000,tank=22700000,note='Held the record for largest aquarium from 2014 to 2023.'),
 dict(id='sea',name='S.E.A. Aquarium',place='Sentosa, Singapore',vol=45200000,tank=18170000,note='Held the record for largest aquarium from 2012 to 2014.'),
 dict(id='georgia',name='Georgia Aquarium',place='Atlanta, Georgia, US',vol=round(11000000*3.78541),tank=round(6300000*3.78541),note='Held the record for largest aquarium from 2005 to 2012. Figures published in US gallons: 11 million and 6.3 million.'),
 dict(id='oceanografic',name="L'Oceanogràfic",place='Valencia, Spain',vol=41600000,tank=7000000,note=''),
 dict(id='nagoya',name='Port of Nagoya Public Aquarium',place='Nagoya, Japan',vol=27000000,tank=13400000,note=''),
 dict(id='moscow',name='Moscow Oceanarium',place='Moscow, Russia',vol=25000000,tank=1490000,note=''),
 dict(id='jeju',name='Aqua Planet Jeju',place='Jeju Island, South Korea',vol=20000000,tank=10800000,note=''),
 dict(id='shedd',name='Shedd Aquarium',place='Chicago, Illinois, US',vol=18900000,tank=7600000,note=''),
 dict(id='nausicaa',name='Nausicaá',place='Boulogne-sur-Mer, France',vol=17000000,tank=10000000,note=''),
 dict(id='dubai',name='Dubai Aquarium and Underwater Zoo',place='Dubai, UAE',vol=10500000,tank=10000000,note=''),
 dict(id='kaiyukan',name='Osaka Aquarium Kaiyukan',place='Osaka, Japan',vol=10000000,tank=7500000,note=''),
 dict(id='churaumi',name='Okinawa Churaumi Aquarium',place='Motobu, Okinawa, Japan',vol=9800000,tank=7500000,note=''),
 dict(id='lisbon',name='Lisbon Oceanarium',place='Lisbon, Portugal',vol=7000000,tank=5000000,note=''),
]
ZOOS=[
 dict(id='schonbrunn',name='Schönbrunn Zoo',place='Vienna, Austria',opened=1752,area_ha=17,animals=6239,species=502,yr='2026',wiki=W+'Sch%C3%B6nbrunn_Zoo',note='The oldest zoo still operating.'),
 dict(id='london',name='London Zoo',place="Regent's Park, London, UK",opened=1828,area_ha=14.6,animals=8469,species=383,yr='2026',wiki=W+'London_Zoo'),
 dict(id='berlin',name='Berlin Zoological Garden',place='Berlin, Germany',opened=1844,area_ha=35,animals=20219,species=1373,yr='2017',wiki=W+'Berlin_Zoological_Garden'),
 dict(id='leipzig',name='Zoo Leipzig',place='Leipzig, Germany',opened=1878,area_ha=27,animals=8077,species=850,yr='2019',wiki=W+'Zoo_Leipzig'),
 dict(id='ueno',name='Ueno Zoo',place='Tokyo, Japan',opened=1882,area_ha=14.3,animals=2600,species=464,yr='',wiki=W+'Ueno_Zoo'),
 dict(id='henrydoorly',name='Henry Doorly Zoo and Aquarium',place='Omaha, Nebraska, US',opened=1894,area_ha=52.6,animals=9000,species=962,yr='',wiki=W+'Henry_Doorly_Zoo_and_Aquarium'),
 dict(id='bronx',name='Bronx Zoo',place='New York City, US',opened=1899,area_ha=107,animals=4000,species=650,yr='2010',wiki=W+'Bronx_Zoo'),
 dict(id='pretoria',name='National Zoological Garden',place='Pretoria, South Africa',opened=1899,area_ha=85,animals=9000,species=700,yr='',wiki=W+'National_Zoological_Garden_of_South_Africa'),
 dict(id='beijing',name='Beijing Zoo',place='Beijing, China',opened=1906,area_ha=89,animals=5000,species=500,yr='',wiki=W+'Beijing_Zoo'),
 dict(id='taronga',name='Taronga Zoo',place='Mosman, Sydney, Australia',opened=1916,area_ha=28,animals=5000,species=350,yr='',wiki=W+'Taronga_Zoo_Sydney'),
 dict(id='columbus',name='Columbus Zoo and Aquarium',place='Powell, Ohio, US',opened=1927,area_ha=234,animals=10000,species=800,yr='',wiki=W+'Columbus_Zoo_and_Aquarium'),
 dict(id='chester',name='Chester Zoo',place='Upton-by-Chester, England',opened=1931,area_ha=51,animals=35000,species=500,yr='',wiki=W+'Chester_Zoo'),
 dict(id='singapore',name='Singapore Zoo',place='Mandai, Singapore',opened=1973,area_ha=28,animals=2530,species=315,yr='',wiki=W+'Singapore_Zoo'),
 dict(id='toronto',name='Toronto Zoo',place='Toronto, Canada',opened=1974,area_ha=287,animals=5000,species=300,yr='',wiki=W+'Toronto_Zoo'),
 dict(id='sandiego',name='San Diego Zoo',place='Balboa Park, San Diego, US',opened=1916,area_ha=40,animals=3700,species=650,yr='',wiki=W+'San_Diego_Zoo'),
]
CRUISE=[
 dict(id='royalcaribbean',name='Royal Caribbean International',founded=1969,parent='Royal Caribbean Group',ships=30,shipsAsOf='August 2026',wiki=W+'Royal_Caribbean_International',site='https://www.royalcaribbean.com/'),
 dict(id='carnival',name='Carnival Cruise Line',founded=1972,parent='Carnival Corporation & plc',ships=29,shipsAsOf='March 2025',wiki=W+'Carnival_Cruise_Line',site='https://www.carnival.com/'),
 dict(id='ncl',name='Norwegian Cruise Line',founded=1966,parent='Norwegian Cruise Line Holdings',ships=21,shipsAsOf='March 2026',wiki=W+'Norwegian_Cruise_Line',site='https://www.ncl.com/'),
 dict(id='princess',name='Princess Cruises',founded=1965,parent='Carnival Corporation & plc',ships=17,shipsAsOf='',wiki=W+'Princess_Cruises',site='https://www.princess.com/'),
 dict(id='costa',name='Costa Cruises',founded=1948,parent='Carnival Corporation & plc',ships=10,shipsAsOf='',wiki=W+'Costa_Cruises',site='https://www.costacruises.com/'),
 dict(id='disneycruise',name='Disney Cruise Line',founded=1996,parent='Disney Signature Experiences',ships=8,shipsAsOf='2026',wiki=W+'Disney_Cruise_Line',site='https://disneycruise.disney.go.com/'),
 dict(id='viking',name='Viking',founded=1997,parent='Viking Holdings',ships=103,shipsAsOf='31 December 2025 (river, ocean and expedition)',wiki=W+'Viking_Ocean_Cruises',site='https://www.vikingcruises.com/'),
 dict(id='msc',name='MSC Cruises',founded=1988,parent='Mediterranean Shipping Company',ships=None,shipsAsOf='',wiki=W+'MSC_Cruises',site='https://www.msccruises.com/'),
 dict(id='celebrity',name='Celebrity Cruises',founded=1988,parent='Royal Caribbean Group',ships=None,shipsAsOf='',wiki=W+'Celebrity_Cruises',site='https://www.celebritycruises.com/'),
 dict(id='hal',name='Holland America Line',founded=1873,parent='Carnival Corporation & plc',ships=None,shipsAsOf='',wiki=W+'Holland_America_Line',site='https://www.hollandamerica.com/'),
]
