/* T8cz: merges airlines-directory-data.js into LLL_AVIATION (airlines, aircraft, derived fields). Load after aviation-data.js. */
(function () {
  'use strict';
  var D = window.LLL_AVIATION, X = window.LLL_AIR_X; if (!D || !X || D._merged) return; D._merged = true;
  var YEAR = 2026;
  var HUBN = { YYZ:'Toronto Pearson',YUL:'Montréal–Trudeau',YVR:'Vancouver',PEK:'Beijing Capital',PKX:'Beijing Daxing',CTU:'Chengdu Shuangliu',DEL:'Delhi',BOM:'Mumbai',AKL:'Auckland',HND:'Tokyo Haneda',NRT:'Tokyo Narita',ITM:'Osaka Itami',KIX:'Osaka Kansai',VIE:'Vienna',BOG:'Bogotá',BRU:'Brussels',PTY:'Panama City Tocumen',CAI:'Cairo',ADD:'Addis Ababa Bole',TPE:'Taipei Taoyuan',WAW:'Warsaw Chopin',FRA:'Frankfurt',MUC:'Munich',SIN:'Singapore Changi',ZRH:'Zürich',GVA:'Geneva',LIS:'Lisbon',BKK:'Bangkok Suvarnabhumi',IST:'Istanbul',SAW:'Istanbul Sabiha Gökçen',ORD:'Chicago O’Hare',EWR:'Newark',IAH:'Houston Intercontinental',SFO:'San Francisco',DEN:'Denver',IAD:'Washington Dulles',LAX:'Los Angeles',MEX:'Mexico City',CDG:'Paris Charles de Gaulle',ORY:'Paris Orly',ATL:'Atlanta',DTW:'Detroit',MSP:'Minneapolis–Saint Paul',JFK:'New York JFK',SEA:'Seattle–Tacoma',SLC:'Salt Lake City',BOS:'Boston',AMS:'Amsterdam Schiphol',ICN:'Seoul Incheon',JED:'Jeddah',RUH:'Riyadh',HAN:'Hanoi',SGN:'Ho Chi Minh City',CGK:'Jakarta',BEY:'Beirut',NBO:'Nairobi',EZE:'Buenos Aires Ezeiza',AEP:'Buenos Aires Aeroparque',LHR:'London Heathrow',LGW:'London Gatwick',CPH:'Copenhagen',ARN:'Stockholm Arlanda',OSL:'Oslo',DFW:'Dallas/Fort Worth',CLT:'Charlotte',MIA:'Miami',PHL:'Philadelphia',PHX:'Phoenix',DCA:'Washington National',HKG:'Hong Kong',HEL:'Helsinki',MAD:'Madrid',KUL:'Kuala Lumpur',SYD:'Sydney',MEL:'Melbourne',BNE:'Brisbane',DOH:'Doha Hamad',CMN:'Casablanca',AMM:'Amman',CMB:'Colombo',SCL:'Santiago',LIM:'Lima',GRU:'São Paulo Guarulhos',DXB:'Dubai',AUH:'Abu Dhabi',DAL:'Dallas Love Field',MDW:'Chicago Midway',LAS:'Las Vegas',BWI:'Baltimore/Washington',FLL:'Fort Lauderdale',MCO:'Orlando',DUB:'Dublin',STN:'London Stansted',LTN:'London Luton',BUD:'Budapest',BCN:'Barcelona',RIX:'Riga',KEF:'Reykjavik Keflavík',SVO:'Moscow Sheremetyevo',BLR:'Bengaluru',MNL:'Manila',GMP:'Seoul Gimpo',USM:'Koh Samui',CAN:'Guangzhou',HAK:'Haikou',SZX:'Shenzhen',SHJ:'Sharjah',BAH:'Bahrain',KWI:'Kuwait',KHI:'Karachi',LHE:'Lahore',ISB:'Islamabad',DAC:'Dhaka',ALG:'Algiers',TUN:'Tunis',KGL:'Kigali',VCP:'Campinas Viracopos',CNF:'Belo Horizonte Confins',BSB:'Brasília',GIG:'Rio de Janeiro Galeão',TIJ:'Tijuana',YYC:'Calgary',YTZ:'Toronto Billy Bishop',PVG:'Shanghai Pudong',SHA:'Shanghai Hongqiao',PDX:'Portland',ANC:'Anchorage',HNL:'Honolulu',YEG:'Edmonton',MTY:'Monterrey',GDL:'Guadalajara',DUS:'Düsseldorf',CGN:'Cologne Bonn',HAM:'Hamburg',MAN:'Manchester',LBA:'Leeds Bradford',EMA:'East Midlands',FCO:'Rome Fiumicino',LIN:'Milan Linate',ATH:'Athens',ZAG:'Zagreb',BEG:'Belgrade',LUX:'Luxembourg',OTP:'Bucharest',GYD:'Baku',ALA:'Almaty',NQZ:'Astana',TAS:'Tashkent',BOO:'Bodø',TOS:'Tromsø',LPA:'Gran Canaria',TFN:'Tenerife North',AYT:'Antalya',ADB:'İzmir',PRG:'Prague',EDI:'Edinburgh',GLA:'Glasgow',MCT:'Muscat',TLV:'Tel Aviv',JNB:'Johannesburg',MRU:'Mauritius',DAR:'Dar es Salaam',LOS:'Lagos',CCJ:'Kozhikode',COK:'Kochi',BWN:'Bandar Seri Begawan',POM:'Port Moresby',NAN:'Nadi',TAO:'Qingdao',JNG:'Jining',XMN:'Xiamen',FOC:'Fuzhou',PPT:'Papeete' };
  var HUBS = (window.LLL_HUBS || []).reduce(function (m, h) { m[h.iata] = h; return m; }, {});
  var CYC = { L: 1.4, F: 2.7, N: 3.6, C: 4.6, R: 4.8, T: 5.0 };
  X.aircraft.forEach(function (a) { D.aircraft.push(a); });
  var byAc = {}; D.aircraft.forEach(function (a) { byAc[a.id] = a; });
  var byAl = {}; D.airlines.forEach(function (a) { byAl[a.id] = a; });
  X.fresh.forEach(function (f) { var a = { id: f.id, name: f.name, iata: f.iata, icao: f.icao, country: f.country, hub: '', fleet: f.fleet, alliance: f.alliance, founded: f.founded, aircraft: [] }; D.airlines.push(a); byAl[a.id] = a; });
  var all = X.fresh.map(function (f) { return Object.assign({}, f); });
  Object.keys(X.ext).forEach(function (id) { all.push(Object.assign({ id: id }, X.ext[id])); });
  all.forEach(function (x) {
    var a = byAl[x.id]; if (!a) return;
    a.callsign = x.callsign || null; a.cc = x.cc; a.dest = x.dest || null; a.ctry = x.ctry || null; a.rev = (x.rev === null || x.rev === undefined) ? null : x.rev; a.prof = x.prof; a.hubs = x.hubs || [];
    var seen = {}; a.aircraft = (a.aircraft || []).concat(x.types || []).filter(function (t) { if (seen[t] || !byAc[t]) return false; seen[t] = 1; return true; });
    if (a.hubs.length) a.hub = a.hubs.map(function (h) { return HUBN[h] || h; }).slice(0, 3).join(', ');
    a.cur = (x.types || []).filter(function (t) { return byAc[t]; }); a.years = a.founded ? YEAR - a.founded : null;
    a.flights = (a.fleet && CYC[x.prof]) ? Math.round(a.fleet * CYC[x.prof] * 365 * 0.9 / 1000) * 1000 : null;
    var V = (X.ver || {})[a.id];
    if (V) { a.fleet = V.fleet; a.dest = V.dest; a.ctry = V.ctry; a.rev = V.rev; a.revNative = V.revNative; a.verified = true; a.flights = (a.fleet && CYC[x.prof]) ? Math.round(a.fleet * CYC[x.prof] * 365 * 0.9 / 1000) * 1000 : null; }
    a.photo = 'airline-tail-' + a.id + '.jpg';
    a.terms = {}; var T = X.terminals;
    Object.keys(T).forEach(function (h) { T[h].forEach(function (t) { if (t.c.indexOf(a.id) >= 0) (a.terms[h] = a.terms[h] || []).push(t); }); });
  });
  /* airlines that flew each aircraft: union of existing ops and airline fleet lists */
  D.aircraft.forEach(function (a) { a.ops = (a.ops || []).slice(); });
  D.airlines.forEach(function (al) { (al.aircraft || []).forEach(function (t) { var a = byAc[t]; if (a && a.ops.indexOf(al.id) < 0) a.ops.push(al.id); }); });
  D.aircraft.forEach(function (a) { a.operators = a.ops.map(function (i) { return byAl[i] && byAl[i].name; }).filter(Boolean).slice(0, 12).join(', '); a.inHangar = ['a380-800','747-400','787-9','a350-900','777-300er','737-800','concorde','tu-144'].indexOf(a.id) >= 0; });
  D.hubName = function (i) { return HUBN[i] || i; };
  D.hubs = HUBS;
  D.flag = function (cc) { return '<img class="cat-flag" src="flags/' + cc + '.png" alt="" width="20" height="14" loading="lazy">'; };
})();
