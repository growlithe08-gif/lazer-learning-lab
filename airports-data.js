// AIRPORTS for the 📍 Take me there flight (flight.js).
// One line per place: code|IATA|airport name|city|latitude|longitude|time zone|note
// "code" is our country code (as in COUNTRIES) or a wonder id (as in WONDERS).
// Each country uses its main international airport. Five countries have no airport of their own, and a few
// airports are closed or limited by war; the note explains it on the landing screen. Coordinates are rounded.

// The made-up home airport, at the South Pole in Antarctica. Antarctica has no countries and no commercial airports,
// so LLL is pretend. From the South Pole every direction is north, so every LLL flight starts by heading north.
// The real Amundsen–Scott South Pole Station keeps New Zealand time (its supply flights come from Christchurch),
// so LLL does too. To move LLL, change lat/lon here (and city).
const HOME_AIRPORT_LLL = { iata: 'LLL', name: 'Lazer Learning Lab International', city: 'South Pole, Antarctica', lat: -90, lon: 0, tz: 'Pacific/Auckland', madeUp: true };

const AIRPORT_ROWS = `af|KBL|Kabul International|Kabul|34.566|69.212|Asia/Kabul|
al|TIA|Tirana International Airport Nënë Tereza|Tirana|41.415|19.721|Europe/Tirane|
dz|ALG|Houari Boumediene Airport|Algiers|36.691|3.215|Africa/Algiers|
ad|LEU|Andorra–La Seu d'Urgell Airport|La Seu d'Urgell, Spain|42.338|1.409|Europe/Madrid|Andorra has no airport of its own, so you land just over the border in Spain.
ao|LAD|Quatro de Fevereiro Airport|Luanda|-8.858|13.231|Africa/Luanda|
ag|ANU|V. C. Bird International|St. John's|17.137|-61.793|America/Antigua|
ar|EZE|Ministro Pistarini International (Ezeiza)|Buenos Aires|-34.822|-58.536|America/Argentina/Buenos_Aires|
am|EVN|Zvartnots International|Yerevan|40.147|44.396|Asia/Yerevan|
au|SYD|Sydney Kingsford Smith Airport|Sydney|-33.946|151.177|Australia/Sydney|
at|VIE|Vienna International Airport|Vienna|48.110|16.570|Europe/Vienna|
az|GYD|Heydar Aliyev International|Baku|40.467|50.047|Asia/Baku|
bs|NAS|Lynden Pindling International|Nassau|25.039|-77.466|America/Nassau|
bh|BAH|Bahrain International|Muharraq|26.271|50.634|Asia/Bahrain|
bd|DAC|Hazrat Shahjalal International|Dhaka|23.843|90.398|Asia/Dhaka|
bb|BGI|Grantley Adams International|Bridgetown|13.075|-59.493|America/Barbados|
by|MSQ|Minsk National Airport|Minsk|53.882|28.031|Europe/Minsk|
be|BRU|Brussels Airport|Brussels|50.901|4.484|Europe/Brussels|
bz|BZE|Philip S. W. Goldson International|Belize City|17.539|-88.308|America/Belize|
bj|COO|Cadjehoun Airport|Cotonou|6.357|2.384|Africa/Porto-Novo|
bt|PBH|Paro International|Paro|27.403|89.425|Asia/Thimphu|Only a handful of specially trained pilots are allowed to land in this narrow Himalayan valley.
bo|VVI|Viru Viru International|Santa Cruz|-17.645|-63.135|America/La_Paz|
ba|SJJ|Sarajevo International|Sarajevo|43.825|18.331|Europe/Sarajevo|
bw|GBE|Sir Seretse Khama International|Gaborone|-24.555|25.918|Africa/Gaborone|
br|GRU|São Paulo/Guarulhos International|São Paulo|-23.432|-46.469|America/Sao_Paulo|
bn|BWN|Brunei International|Bandar Seri Begawan|4.944|114.928|Asia/Brunei|
bg|SOF|Sofia Airport|Sofia|42.695|23.406|Europe/Sofia|
bf|OUA|Ouagadougou Airport|Ouagadougou|12.353|-1.512|Africa/Ouagadougou|
bi|BJM|Melchior Ndadaye International|Bujumbura|-3.324|29.318|Africa/Bujumbura|
cv|RAI|Nelson Mandela International|Praia|14.924|-23.494|Atlantic/Cape_Verde|
kh|KTI|Techo International|Phnom Penh|11.360|104.910|Asia/Phnom_Penh|
cm|DLA|Douala International|Douala|4.006|9.719|Africa/Douala|
ca|YYZ|Toronto Pearson International|Toronto|43.677|-79.630|America/Toronto|
cf|BGF|Bangui M'Poko International|Bangui|4.398|18.519|Africa/Bangui|
td|NDJ|N'Djamena International|N'Djamena|12.134|15.034|Africa/Ndjamena|
cl|SCL|Arturo Merino Benítez International|Santiago|-33.393|-70.786|America/Santiago|
cn|PEK|Beijing Capital International|Beijing|40.080|116.585|Asia/Shanghai|
co|BOG|El Dorado International|Bogotá|4.702|-74.147|America/Bogota|
km|HAH|Prince Said Ibrahim International|Moroni|-11.534|43.272|Indian/Comoro|
cg|BZV|Maya-Maya Airport|Brazzaville|-4.252|15.253|Africa/Brazzaville|
cd|FIH|N'djili International|Kinshasa|-4.386|15.444|Africa/Kinshasa|
cr|SJO|Juan Santamaría International|San José|9.994|-84.209|America/Costa_Rica|
ci|ABJ|Félix Houphouët-Boigny International|Abidjan|5.261|-3.926|Africa/Abidjan|
hr|ZAG|Franjo Tuđman Airport|Zagreb|45.743|16.069|Europe/Zagreb|
cu|HAV|José Martí International|Havana|22.989|-82.409|America/Havana|
cy|LCA|Larnaca International|Larnaca|34.875|33.625|Asia/Nicosia|
cz|PRG|Václav Havel Airport Prague|Prague|50.101|14.260|Europe/Prague|
dk|CPH|Copenhagen Airport|Copenhagen|55.618|12.656|Europe/Copenhagen|
dj|JIB|Djibouti–Ambouli International|Djibouti City|11.547|43.159|Africa/Djibouti|
dm|DOM|Douglas–Charles Airport|Marigot|15.547|-61.300|America/Dominica|
do|SDQ|Las Américas International|Santo Domingo|18.430|-69.669|America/Santo_Domingo|
ec|UIO|Mariscal Sucre International|Quito|-0.129|-78.358|America/Guayaquil|
eg|CAI|Cairo International|Cairo|30.122|31.406|Africa/Cairo|
sv|SAL|Monseñor Óscar Arnulfo Romero International|San Salvador|13.441|-89.056|America/El_Salvador|
gq|SSG|Malabo International|Malabo|3.755|8.709|Africa/Malabo|
er|ASM|Asmara International|Asmara|15.292|38.911|Africa/Asmara|
ee|TLL|Lennart Meri Tallinn Airport|Tallinn|59.413|24.833|Europe/Tallinn|
sz|SHO|King Mswati III International|Manzini|-26.359|31.717|Africa/Mbabane|
et|ADD|Addis Ababa Bole International|Addis Ababa|8.978|38.799|Africa/Addis_Ababa|
fj|NAN|Nadi International|Nadi|-17.755|177.443|Pacific/Fiji|
fi|HEL|Helsinki Airport|Vantaa|60.317|24.963|Europe/Helsinki|
fr|CDG|Paris Charles de Gaulle Airport|Paris|49.010|2.548|Europe/Paris|
ga|LBV|Léon M'ba International|Libreville|0.459|9.412|Africa/Libreville|
gm|BJL|Banjul International|Banjul|13.338|-16.652|Africa/Banjul|
ge|TBS|Tbilisi International|Tbilisi|41.669|44.955|Asia/Tbilisi|
de|FRA|Frankfurt Airport|Frankfurt|50.033|8.570|Europe/Berlin|
gh|ACC|Kotoka International|Accra|5.605|-0.167|Africa/Accra|
gr|ATH|Athens International|Athens|37.936|23.947|Europe/Athens|
gd|GND|Maurice Bishop International|St. George's|12.004|-61.786|America/Grenada|
gt|GUA|La Aurora International|Guatemala City|14.583|-90.528|America/Guatemala|
gn|CKY|Conakry International|Conakry|9.577|-13.612|Africa/Conakry|
gw|OXB|Osvaldo Vieira International|Bissau|11.895|-15.654|Africa/Bissau|
gy|GEO|Cheddi Jagan International|Georgetown|6.499|-58.254|America/Guyana|
ht|PAP|Toussaint Louverture International|Port-au-Prince|18.580|-72.293|America/Port-au-Prince|Flights here have often been suspended in recent years because of unrest in the capital.
hn|XPL|Palmerola International|Comayagua|14.383|-87.621|America/Tegucigalpa|
hu|BUD|Budapest Ferenc Liszt International|Budapest|47.437|19.256|Europe/Budapest|
is|KEF|Keflavík International|Keflavík|63.985|-22.606|Atlantic/Reykjavik|
in|DEL|Indira Gandhi International|New Delhi|28.556|77.100|Asia/Kolkata|
id|CGK|Soekarno–Hatta International|Jakarta|-6.126|106.656|Asia/Jakarta|
ir|IKA|Imam Khomeini International|Tehran|35.416|51.152|Asia/Tehran|
iq|BGW|Baghdad International|Baghdad|33.263|44.235|Asia/Baghdad|
ie|DUB|Dublin Airport|Dublin|53.421|-6.270|Europe/Dublin|
il|TLV|Ben Gurion Airport|Tel Aviv|32.011|34.887|Asia/Jerusalem|
it|FCO|Rome Fiumicino Airport|Rome|41.800|12.239|Europe/Rome|
jm|KIN|Norman Manley International|Kingston|17.936|-76.788|America/Jamaica|
jp|HND|Tokyo Haneda Airport|Tokyo|35.549|139.780|Asia/Tokyo|
jo|AMM|Queen Alia International|Amman|31.723|35.993|Asia/Amman|
kz|ALA|Almaty International|Almaty|43.352|77.040|Asia/Almaty|
ke|NBO|Jomo Kenyatta International|Nairobi|-1.319|36.928|Africa/Nairobi|
ki|TRW|Bonriki International|South Tarawa|1.381|173.147|Pacific/Tarawa|
kw|KWI|Kuwait International|Kuwait City|29.227|47.969|Asia/Kuwait|
kg|FRU|Manas International|Bishkek|43.061|74.478|Asia/Bishkek|
la|VTE|Wattay International|Vientiane|17.988|102.563|Asia/Vientiane|
lv|RIX|Riga International|Riga|56.924|23.971|Europe/Riga|
lb|BEY|Beirut–Rafic Hariri International|Beirut|33.821|35.488|Asia/Beirut|
ls|MSU|Moshoeshoe I International|Maseru|-29.462|27.552|Africa/Maseru|
lr|ROB|Roberts International|Monrovia|6.234|-10.362|Africa/Monrovia|
ly|MJI|Mitiga International|Tripoli|32.894|13.276|Africa/Tripoli|
li|ZRH|Zurich Airport|Zurich, Switzerland|47.458|8.548|Europe/Zurich|Liechtenstein has no airport, so you land in Zurich and take the train or bus about an hour east.
lt|VNO|Vilnius International|Vilnius|54.634|25.286|Europe/Vilnius|
lu|LUX|Luxembourg Airport|Luxembourg City|49.626|6.211|Europe/Luxembourg|
mg|TNR|Ivato International|Antananarivo|-18.797|47.479|Indian/Antananarivo|
mw|LLW|Kamuzu International|Lilongwe|-13.789|33.781|Africa/Blantyre|
my|KUL|Kuala Lumpur International|Sepang|2.746|101.710|Asia/Kuala_Lumpur|
mv|MLE|Velana International|Malé|4.192|73.529|Indian/Maldives|The airport covers almost an entire island of its own.
ml|BKO|Modibo Keita International|Bamako|12.534|-7.950|Africa/Bamako|
mt|MLA|Malta International|Luqa|35.857|14.478|Europe/Malta|
mh|MAJ|Amata Kabua International|Majuro|7.065|171.272|Pacific/Majuro|
mr|NKC|Nouakchott–Oumtounsy International|Nouakchott|18.310|-15.970|Africa/Nouakchott|
mu|MRU|Sir Seewoosagur Ramgoolam International|Plaine Magnien|-20.430|57.683|Indian/Mauritius|
mx|MEX|Mexico City International|Mexico City|19.436|-99.072|America/Mexico_City|
fm|PNI|Pohnpei International|Palikir|6.985|158.209|Pacific/Pohnpei|
md|RMO|Chișinău International|Chișinău|46.928|28.931|Europe/Chisinau|
mc|NCE|Nice Côte d'Azur Airport|Nice, France|43.658|7.216|Europe/Paris|Monaco has no airport (only a heliport), so you land in Nice, about 30 minutes away.
mn|UBN|Chinggis Khaan International|Ulaanbaatar|47.647|106.820|Asia/Ulaanbaatar|
me|TGD|Podgorica Airport|Podgorica|42.359|19.252|Europe/Podgorica|
ma|CMN|Mohammed V International|Casablanca|33.367|-7.590|Africa/Casablanca|
mz|MPM|Maputo International|Maputo|-25.921|32.573|Africa/Maputo|
mm|RGN|Yangon International|Yangon|16.907|96.133|Asia/Yangon|
na|WDH|Hosea Kutako International|Windhoek|-22.480|17.471|Africa/Windhoek|
nr|INU|Nauru International|Yaren|-0.547|166.919|Pacific/Nauru|The runway runs along most of the island's south coast.
np|KTM|Tribhuvan International|Kathmandu|27.697|85.359|Asia/Kathmandu|
nl|AMS|Amsterdam Airport Schiphol|Amsterdam|52.310|4.768|Europe/Amsterdam|Schiphol sits about 3 metres below sea level, on land that used to be a lake.
nz|AKL|Auckland Airport|Auckland|-37.008|174.792|Pacific/Auckland|
ni|MGA|Augusto C. Sandino International|Managua|12.141|-86.168|America/Managua|
ne|NIM|Diori Hamani International|Niamey|13.482|2.184|Africa/Niamey|
ng|LOS|Murtala Muhammed International|Lagos|6.577|3.321|Africa/Lagos|
kp|FNJ|Pyongyang Sunan International|Pyongyang|39.224|125.670|Asia/Pyongyang|
mk|SKP|Skopje International|Skopje|41.962|21.621|Europe/Skopje|
no|OSL|Oslo Airport Gardermoen|Oslo|60.194|11.100|Europe/Oslo|
om|MCT|Muscat International|Muscat|23.593|58.284|Asia/Muscat|
pk|ISB|Islamabad International|Islamabad|33.549|72.825|Asia/Karachi|
pw|ROR|Roman Tmetuchl International|Koror|7.367|134.544|Pacific/Palau|
ps|AMM|Queen Alia International|Amman, Jordan|31.723|35.993|Asia/Amman|Palestine has no working airport: Gaza's was destroyed in 2001, so most visitors fly into Amman and cross over by land.
pa|PTY|Tocumen International|Panama City|9.071|-79.383|America/Panama|
pg|POM|Jacksons International|Port Moresby|-9.443|147.220|Pacific/Port_Moresby|
py|ASU|Silvio Pettirossi International|Asunción|-25.240|-57.519|America/Asuncion|
pe|LIM|Jorge Chávez International|Lima|-12.022|-77.114|America/Lima|
ph|MNL|Ninoy Aquino International|Manila|14.509|121.020|Asia/Manila|
pl|WAW|Warsaw Chopin Airport|Warsaw|52.166|20.967|Europe/Warsaw|
pt|LIS|Lisbon Humberto Delgado Airport|Lisbon|38.774|-9.134|Europe/Lisbon|
qa|DOH|Hamad International|Doha|25.273|51.608|Asia/Qatar|
ro|OTP|Henri Coandă International|Bucharest|44.572|26.102|Europe/Bucharest|
ru|SVO|Moscow Sheremetyevo International|Moscow|55.973|37.415|Europe/Moscow|
rw|KGL|Kigali International|Kigali|-1.969|30.139|Africa/Kigali|
kn|SKB|Robert L. Bradshaw International|Basseterre|17.311|-62.719|America/St_Kitts|
lc|UVF|Hewanorra International|Vieux Fort|13.733|-60.953|America/St_Lucia|
vc|SVD|Argyle International|Kingstown|13.157|-61.150|America/St_Vincent|
ws|APW|Faleolo International|Apia|-13.830|-172.008|Pacific/Apia|
sm|RMI|Federico Fellini International|Rimini, Italy|44.020|12.612|Europe/Rome|San Marino has no airport, so you land in Rimini, Italy, about 25 km away.
st|TMS|São Tomé International|São Tomé|0.378|6.712|Africa/Sao_Tome|
sa|RUH|King Khalid International|Riyadh|24.958|46.699|Asia/Riyadh|
sn|DSS|Blaise Diagne International|Dakar|14.670|-17.073|Africa/Dakar|
rs|BEG|Belgrade Nikola Tesla Airport|Belgrade|44.818|20.309|Europe/Belgrade|
sc|SEZ|Seychelles International|Mahé|-4.674|55.522|Indian/Mahe|
sl|FNA|Freetown International (Lungi)|Lungi|8.617|-13.196|Africa/Freetown|The airport is across a wide river mouth from Freetown, so the last part of the trip is by boat.
sg|SIN|Singapore Changi Airport|Singapore|1.364|103.991|Asia/Singapore|
sk|BTS|M. R. Štefánik Airport|Bratislava|48.170|17.213|Europe/Bratislava|
si|LJU|Ljubljana Jože Pučnik Airport|Ljubljana|46.224|14.458|Europe/Ljubljana|
sb|HIR|Honiara International|Honiara|-9.428|160.055|Pacific/Guadalcanal|
so|MGQ|Aden Adde International|Mogadishu|2.014|45.305|Africa/Mogadishu|
za|JNB|O. R. Tambo International|Johannesburg|-26.139|28.246|Africa/Johannesburg|
kr|ICN|Incheon International|Seoul|37.460|126.441|Asia/Seoul|
ss|JUB|Juba International|Juba|4.872|31.601|Africa/Juba|
es|MAD|Adolfo Suárez Madrid–Barajas Airport|Madrid|40.472|-3.561|Europe/Madrid|
lk|CMB|Bandaranaike International|Colombo|7.181|79.884|Asia/Colombo|
sd|PZU|Port Sudan New International|Port Sudan|19.434|37.234|Africa/Khartoum|Khartoum's airport was badly damaged in the war that began in 2023, so Port Sudan on the Red Sea became the main way in.
sr|PBM|Johan Adolf Pengel International|Paramaribo|5.453|-55.188|America/Paramaribo|
se|ARN|Stockholm Arlanda Airport|Stockholm|59.652|17.919|Europe/Stockholm|
ch|ZRH|Zurich Airport|Zurich|47.458|8.548|Europe/Zurich|
sy|DAM|Damascus International|Damascus|33.411|36.516|Asia/Damascus|
tj|DYU|Dushanbe International|Dushanbe|38.543|68.825|Asia/Dushanbe|
tz|DAR|Julius Nyerere International|Dar es Salaam|-6.878|39.203|Africa/Dar_es_Salaam|
th|BKK|Suvarnabhumi Airport|Bangkok|13.690|100.750|Asia/Bangkok|
tl|DIL|Presidente Nicolau Lobato International|Dili|-8.546|125.525|Asia/Dili|
tg|LFW|Lomé–Tokoin International|Lomé|6.166|1.255|Africa/Lome|
to|TBU|Fuaʻamotu International|Nukuʻalofa|-21.241|-175.150|Pacific/Tongatapu|
tt|POS|Piarco International|Port of Spain|10.595|-61.337|America/Port_of_Spain|
tn|TUN|Tunis–Carthage International|Tunis|36.851|10.227|Africa/Tunis|
tr|IST|Istanbul Airport|Istanbul|41.262|28.742|Europe/Istanbul|
tm|ASB|Ashgabat International|Ashgabat|37.987|58.361|Asia/Ashgabat|
tv|FUN|Funafuti International|Funafuti|-8.525|179.196|Pacific/Funafuti|When no plane is due, people use the runway to play football and relax.
ug|EBB|Entebbe International|Entebbe|0.042|32.444|Africa/Kampala|
ua|KBP|Boryspil International|Kyiv|50.345|30.895|Europe/Kyiv|Ukraine's airports have been closed to passenger flights since Russia's full-scale invasion in 2022, so this flight is make-believe for now.
ae|DXB|Dubai International|Dubai|25.253|55.364|Asia/Dubai|
gb|LHR|London Heathrow Airport|London|51.470|-0.454|Europe/London|
us|ATL|Hartsfield–Jackson Atlanta International|Atlanta|33.637|-84.428|America/New_York|The busiest airport in the world by number of passengers.
uy|MVD|Carrasco International|Montevideo|-34.838|-56.031|America/Montevideo|
uz|TAS|Islam Karimov Tashkent International|Tashkent|41.258|69.281|Asia/Tashkent|
vu|VLI|Bauerfield International|Port Vila|-17.699|168.320|Pacific/Efate|
va|FCO|Rome Fiumicino Airport|Rome, Italy|41.800|12.239|Europe/Rome|Vatican City is far too small for an airport: you land in Rome and travel about 30 km into the city.
ve|CCS|Simón Bolívar International|Caracas|10.603|-66.991|America/Caracas|
vn|SGN|Tan Son Nhat International|Ho Chi Minh City|10.819|106.652|Asia/Ho_Chi_Minh|
ye|ADE|Aden International|Aden|12.830|45.029|Asia/Aden|Yemen's war has closed or limited its airports for years; Aden is the main one still taking flights.
zm|LUN|Kenneth Kaunda International|Lusaka|-15.331|28.453|Africa/Lusaka|
zw|HRE|Robert Gabriel Mugabe International|Harare|-17.932|31.093|Africa/Harare|
great-pyramid|CAI|Cairo International|Cairo|30.122|31.406|Africa/Cairo|The pyramids are about an hour's drive west of the airport, across Cairo.
hanging-gardens|BGW|Baghdad International|Baghdad|33.263|44.235|Asia/Baghdad|The ruins of Babylon are about 85 km south of Baghdad.
temple-of-artemis|ADB|İzmir Adnan Menderes Airport|İzmir|38.292|27.157|Europe/Istanbul|Ephesus, where the temple's last column stands, is about an hour south.
statue-of-zeus|KLX|Kalamata International|Kalamata|37.068|22.025|Europe/Athens|Ancient Olympia is about two hours north-west by road.
mausoleum|BJV|Milas–Bodrum Airport|Bodrum|37.251|27.664|Europe/Istanbul|Ancient Halicarnassus is modern Bodrum, about 35 km from the airport.
colossus-of-rhodes|RHO|Rhodes International Diagoras|Rhodes|36.405|28.086|Europe/Athens|
lighthouse-of-alexandria|HBE|Borg El Arab International|Alexandria|30.918|29.696|Africa/Cairo|The Citadel of Qaitbay now stands where the lighthouse once did.
great-wall|PEK|Beijing Capital International|Beijing|40.080|116.585|Asia/Shanghai|The Badaling and Mutianyu sections of the wall are about an hour or two by road.
petra|AQJ|King Hussein International|Aqaba|29.612|35.018|Asia/Amman|Petra is about two hours north by road.
christ-the-redeemer|GIG|Rio de Janeiro/Galeão International|Rio de Janeiro|-22.810|-43.250|America/Sao_Paulo|
machu-picchu|CUZ|Alejandro Velasco Astete International|Cusco|-13.536|-71.939|America/Lima|From Cusco it is a train ride and a bus up the mountain.
chichen-itza|CUN|Cancún International|Cancún|21.037|-86.877|America/Cancun|Chichén Itzá is about two and a half hours west by road.
colosseum|FCO|Rome Fiumicino Airport|Rome|41.800|12.239|Europe/Rome|
taj-mahal|AGR|Agra Airport|Agra|27.156|77.961|Asia/Kolkata|`;

const AIRPORTS = {};
AIRPORT_ROWS.split('\n').forEach(l => {
  const p = l.split('|');
  AIRPORTS[p[0]] = { iata: p[1], name: p[2], city: p[3], lat: +p[4], lon: +p[5], tz: p[6], note: p[7] || '' };
});
