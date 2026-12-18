/* Premier League 2026/27: official league membership; partial roster snapshot.
   Empty fields mean verification pending, never an invented player or sponsor. */
const PL_CLUBS = [
 ['Arsenal','arsenal'],['Aston Villa','aston-villa'],['AFC Bournemouth','bournemouth'],['Brentford','brentford'],['Brighton & Hove Albion','brighton'],['Chelsea','chelsea'],['Coventry City','coventry'],['Crystal Palace','crystal-palace'],['Everton','everton'],['Fulham','fulham'],['Hull City','hull'],['Ipswich Town','ipswich'],['Leeds United','leeds'],['Liverpool','liverpool'],['Manchester City','manchester-city'],['Manchester United','manchester-united'],['Newcastle United','newcastle'],['Nottingham Forest','nottingham-forest'],['Sunderland','sunderland'],['Tottenham Hotspur','tottenham']
].map(([name,id])=>({name,id,captain:'',titleSponsor:'',sponsors:[],players:[]}));
const PL_ROSTERS = {
 "arsenal": ["Kepa Arrizabalaga", "Riccardo Calafiori", "Gabriel Magalhaes", "Eberechi Eze", "Bruno Guimaraes", "Viktor Gyokeres", "Kai Havertz", "Piero Hincapie", "Ezri Konsa", "Noni Madueke", "Mikel Merino", "Illan Meslier", "Cristhian Mosquera", "Martin Odegaard", "David Raya", "Declan Rice", "Bukayo Saka", "William Saliba", "Jurrien Timber", "Christos Tzolis", "Ben White", "Myles Lewis-Skelly"],
 "aston-villa": ["Tammy Abraham", "Ross Barkley", "Marco Bizot", "Lamare Bogarde", "Emiliano Buendia", "Matty Cash", "Pau Torres", "Alejandro Garnacho", "Joao Gomes", "Leon Goretzka", "Taylor Harwood-Bellis", "Nicolas Jackson", "Boubacar Kamara", "Ian Maatsen", "John McGinn", "Tyrone Mings", "Amadou Onana", "Victor Lindelof", "Matteo Ruggeri", "Zion Suzuki", "Aaron Wan-Bissaka"],
 "brighton": ["Yasin Ayari", "Olivier Boscagli", "Promise David", "Maxim De Cuyper", "Lewis Dunk", "Evan Ferguson", "Diego Gomez", "Pascal Gross", "Ferdi Kadioglu", "Joao Pedro", "Yankuba Minteh", "Kaoru Mitoma", "Matt O’Riley", "Georginio Rutter", "Jason Steele", "Pascal Struijk", "Bart Verbruggen", "Mats Wieffer"],
 "chelsea": ["Emiliano Martinez", "Teddy Sharman-Lowe", "Mike Penders", "Gabriel Slonina", "Marco Palestra", "Wesley Fofana", "Maxence Lacroix", "Levi Colwill", "Jorrel Hato", "Reece James", "Malo Gusto", "Pep Chavarria", "Aaron Anselmino", "Josh Acheampong", "Valentin Barco", "Cole Palmer", "Jordan Henderson", "Morgan Rogers", "Geovany Quenda", "Moises Caicedo", "Romeo Lavia", "Pedro Neto", "Joao Pedro", "Jamie Gittens", "Danny Welbeck", "Emmanuel Emegha", "Estevao"],
 "liverpool": ["Alisson Becker", "Giorgi Mamardashvili", "Freddie Woodman", "Vitezslav Jaros", "Joe Gomez", "Virgil van Dijk", "Jeremy Jacquet", "Milos Kerkez", "Conor Bradley", "Giovanni Leoni", "Kostas Tsimikas", "Jeremie Frimpong", "Ronald Araujo", "Wataru Endo", "Florian Wirtz", "Dominik Szoboszlai", "Alexis Mac Allister", "Ryan Gravenberch", "Trey Nyoni", "Alexander Isak", "Federico Chiesa", "Cody Gakpo", "Hugo Ekitike", "Victor Munoz", "Bradley Barcola", "Rio Ngumoha", "Louie Koumas"],
 "tottenham": ["Martin Dubravka", "Antonin Kinsky", "Brandon Austin", "Tosin Adarabioyo", "Ben Davies", "Marcos Senesi", "Jan Paul van Hecke", "Destiny Udogie", "Pedro Porro", "Micky van de Ven", "Andy Robertson", "Rodrigo Bentancur", "Conor Gallagher", "James Maddison", "Mateus Fernandes", "Sandro Tonali", "Xavi Simons", "Mohammed Kudus", "Dejan Kulusevski", "Omar Marmoush", "Savio", "Dominic Solanke", "Wilson Odobert", "Mykhailo Mudryk", "Mathys Tel", "Archie Gray", "Lucas Bergvall"],
 "bournemouth": ["Djordje Petrovic", "Julian Araujo", "Adrien Truffert", "Lewis Cook", "David Brooks", "Alex Scott", "Evanilson", "Ryan Christie", "Tyler Adams", "Justin Kluivert", "Antoine Semenyo"],
 "brentford": ["Caoimhin Kelleher", "Aaron Hickey", "Rico Henry", "Sepp van den Berg", "Kevin Schade", "Mathias Jensen", "Igor Thiago", "Dango Ouattara", "Fabio Carvalho", "Nathan Collins", "Mikkel Damsgaard"]
};

// Additional 2026/27 squads transcribed from Premier League official squad-number announcement, 22 Sep 2026.
const PL_ADDITIONAL_ROSTERS = {"coventry": "Ethan Pinnock,Jay Dasilva,Bobby Thomas,Jack Rudoni,Matt Grimes,Tatsuhiro Sakamoto,Caleb Yirenkyi,Ellis Simms,Ephron Mason-Clark,Haji Wright,Stephen Mfuni,Ben Wilson,Taiwo Awoniyi,Frank Onyeka,Loum Tchaouna,Carl Rushworth,Kaine Kesler-Hayden,Jake Bidwell,Joel Latibeaudiere,Brandon Thomas-Asante,Aurele Amenda,Dan Bentley,Luke Woolfenden,Milan van Ewijk,Josh Eccles,Victor Torp,Yann Gboho,Gustavo Hamer,Sidiki Cherif", "crystal-palace": "Dean Henderson,Tyrick Mitchell,Chadi Riad,Axel Disasi,Jaydee Canvot,Ismaila Sarr,Jefferson Lerma,Eddie Nketiah,Yeremy Pino,Dwight McNeil,Zavier Gozo,Jean-Philippe Mateta,Takehiro Tomiyasu,Daichi Kamada,Will Hughes,Adam Wharton,Honest Ahanor,Jorgen Strand Larsen,Quinten Timber,Dario Osorio,Anan Khalaili,Chris Richards,Matheus Franca,Cheick Doucoure,Evann Guessand,Oscar Mingueza,Remi Matthews,Ben Chilwell,Walter Benitez", "everton": "Jordan Pickford,Ainsley Maitland-Niles,Jarrad Branthwaite,Michael Keane,James Tarkowski,Kiernan Dewsbury-Hall,Jack Grealish,Thierno Barry,Mark Travers,Jake O’Brien,Vitalii Mykolenko,Tyrique George,Tyler Dibling,Brennan Johnson,Christian Norgaard,Charly Alcaraz,Hayden Hackney,Tom King,Merlin Rohl,James Garner,Harrison Armstrong,Fraser Barnsley", "fulham": "Bernd Leno,Kenny Tete,Calvin Bassey,Jorge Cuenca,Joachim Andersen,Harrison Reed,Gonzalo Garcia,Cesar Palacios,Rodrigo Muniz,Tom Cairney,Kevin,Oscar Bobb,Hugo Larsson,Sander Berge,Alex Iwobi,Jonah Kusi-Asare,Shea Charles,Manuel Angel,Timothy Castagne,David Affengruber,Benjamin Lecomte,Josh King,Ryan Sessegnon,Emile Smith Rowe,Antonee Robinson,Macaulay Zepa,Alex Borto,Michael Allen,Luc De Fougerolles", "hull": "Jack Butland,Lewie Coyle,Ryan Giles,Charlie Hughes,Hidemasa Morita,Semi Ajayi,Sorba Thomas,Eliot Matazo,Oliver McBurnie,Mohamed Belloumi,Joe Gelhardt,Dillon Phillips,Jens Hjerto-Dahl,John Egan,Paddy McNair,Brooke Norton-Cuffy,Konstantinos Tzolakis,Elliot Stroud,Lucas Herrington,Matt Targett,Matt Crooks,Regan Slater,Ilyas Ansah,Lucas Gourna-Douath,Nobel Mendy,Abdulkadir Omur,Tim Iroegbunam,Mohamed-Ali Cho", "ipswich": "Alex Palmer,Darnell Furlong,Leif Davis,Cedric Kipre,Azor Matusiwa,Issa Diop,Abdul Fatawu,Sindre Egeli,Zian Flemming,Julio Enciso,Jaden Philogene,Florentino,Jack Taylor,Emersonn,Kasey McAteer,Sasa Lukic,Jacob Greaves,Exequiel Palacios,Dara O’Shea,David Button,Christian Walton,Chuba Akpom,Marcelino Nunez,Anis Mehmeti,Kjell Scherpen,Daizen Maeda,Abdoul Ouattara,Jack Clarke", "leeds": "James Trafford,Jayden Bogle,Gabriel Gudmundsson,Ethan Ampadu,Tarik Muharemovic,Joe Rodon,Daniel James,Sean Longstaff,Dominic Calvert-Lewin,Harry Wilson,Brenden Aaronson,Lukas Nmecha,Jaka Bijol,Michael Zetterer,Anton Stach,Noah Okafor,Alex Cairns,Ao Tanaka,Jean-Matteo Bahoya,James Justin,Melvin Bard,Nico Elvedi,Ilia Gruev,Rory Mahady,Alfie Cresswell,Jayden Lienou,Callum Mills", "manchester-city": "Gianluigi Donnarumma,Ruben Dias,Elliot Anderson,Marc Guehi,Iliman Ndiaye,Mateo Kovacic,Erling Haaland,Rayan Cherki,Jeremy Doku,Marcus Bettinelli,Enzo Fernandez,Rayan Ait-Nouri,Vitor Reis,Josko Gvardiol,Matheus Nunes,Geronimo Rulli,Claudio Echeverri,Ayyoub Bouaddi,Nico O’Reilly,Allan,Antoine Semenyo,Abdukodir Khusanov,Phil Foden,Ryan McAidoo,Kaden Braithwaite,Rico Lewis", "manchester-united": "Senne Lammens,Diogo Dalot,Noussair Mazraoui,Matthijs de Ligt,Harry Maguire,Lisandro Martinez,Mason Mount,Bruno Fernandes,Marcus Rashford,Matheus Cunha,Joshua Zirkzee,Karl Darlow,Patrick Dorgu,Leny Yoro,Amad Diallo,Andrey Santos,Youri Tielemans,Bryan Mbeumo,Carlos Baleba,Tom Heaton,Luke Shaw,Manuel Ugarte,Ayden Heaven,Benjamin Sesko,Shea Lacey,Kobbie Mainoo,Jack Fletcher,Tyler Fletcher,Harry Amass,Dermot Mee", "newcastle": "Nick Pope,Tino Livramento,Lewis Hall,Sven Botman,Fabian Schar,Nico Gonzalez,Joelinton,Aladji Bamba,Yoane Wissa,William Osula,Harvey Barnes,Malick Thiaw,Sean Steur,Bazoumana Toure,Anthony Elanga,Matias Fernandez-Pardo,Lukas Hornicek,Jacob Murphy,Ewen Jaouen,Joe Willock,Mark Gillespie,Aidan Harris,Dan Burn,Amar Dedic,Jacob Ramsey,Leo Shahar,Lewis Miley", "nottingham-forest": "Ousmane Diomande,Neco Williams,Morato,Murillo,Ibrahim Sangare,Callum Hudson-Odoi,Nicolas Dominguez,Chris Wood,Morgan Gibbs-White,Igor Jesus,John Victor,Dan Ndoye,Arnaud Kalimuendo,Liam Delap,Xaver Schlager,Ryan Yates,Jair Cunha,James McAtee,Luca Netz,Matz Sels,Daniel Munoz,Nikola Milenkovic,Steven Benda,Ola Aina,Nicolo Savona,Zach Abbott,Aaron Bott", "sunderland": "Kevin Danso,Dan Ballard,Dayann Methalie,Chemsdine Talbi,Alan Browne,Brian Brobbey,Nilson Angulo,Chris Rigg,Thomas Meunier,Luke O’Nien,Romaine Mundle,Omar Alderete,Reinildo Mandava,Wilson Isidor,Habib Diarra,Nordi Mukiele,Simon Moore,Robin Roefs,Noah Sadiki,Enzo Le Fee,Jules Ahoka,Melker Ellborg,Trai Hume,Granit Xhaka,Jocelin Ta Bi,Malick Fofana,Tymur Tutierov"};
for(const [id, names] of Object.entries(PL_ADDITIONAL_ROSTERS)) PL_ROSTERS[id] = names.split(",");

PL_CLUBS.forEach(c=>{c.players=PL_ROSTERS[c.id]||[];});
const plById = id=>PL_CLUBS.find(c=>c.id===id);
plById('liverpool').captain='Virgil van Dijk';
plById('tottenham').captain='Verification pending';
plById('arsenal').captain='Martin Odegaard';
plById('liverpool').sponsors=['Standard Chartered','adidas','AXA','Expedia'];
plById('liverpool').titleSponsor='Standard Chartered (shirt front)';
const PL_SOURCES = ['https://www.premierleague.com/en/news/4673099/the-202627-premier-league-season-officially-starts/','https://www.premierleague.com/en/news/4725682/all-20-premier-league-clubs-squad-numbers-for-202627-season'];
function plEscape(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function plImage(filename,label){return `<div class="pl-photo"><img src="${filename}" alt="${plEscape(label)}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div hidden class="pl-placeholder">📷 Portrait coming soon</div></div>`;}
function plPlayerFilename(club,player){return club.id+'-'+player.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.jpg';}
function plPlayerCard(club,player){
 return window.SPORTS_FIELD_NOTES.footballPlayer(club,player,plImage);
}

// Verified match-specific formation, not an assumed permanent starting XI.
const PL_VERIFIED_LINEUPS = {
  'hull': {
    formation:'5-4-1', fixture:'Hull City 2–2 Everton', date:'11 October 2026',
    source:'https://www.premierleague.com/en/match/2645250/hull-city-vs-everton/lineups',
    rows:[['Oliver McBurnie'],['Joe Gelhardt','Matt Crooks','Regan Slater','Sorba Thomas'],['Lewie Coyle','Semi Ajayi','John Egan','Nobel Mendy','Ryan Giles'],['Konstantinos Tzolakis']]
  },
  'everton': {
    formation:'4-2-3-1', fixture:'Hull City 2–2 Everton', date:'11 October 2026',
    source:'https://www.premierleague.com/en/match/2645250/hull-city-vs-everton/lineups',
    rows:[['Thierno Barry'],['Brennan Johnson','Kiernan Dewsbury-Hall','Jack Grealish'],['James Garner','Harrison Armstrong'],['Ainsley Maitland-Niles','James Tarkowski','Michael Keane','Jarrad Branthwaite'],['Jordan Pickford']]
  },
  'liverpool': {
    formation:'4-2-3-1', fixture:'Liverpool 0–3 Manchester City', date:'11 October 2026',
    source:null,
    rows:[['Louie Koumas'],['Victor Munoz','Florian Wirtz','Bradley Barcola'],['Ryan Gravenberch','Alexis Mac Allister'],['Ronald Araujo','Jeremy Jacquet','Virgil van Dijk','Milos Kerkez'],['Alisson Becker']]
  },
  'manchester-city': {
    formation:'4-2-3-1 (illustrative arrangement of confirmed XI)', fixture:'Liverpool 0–3 Manchester City', date:'11 October 2026',
    source:null,
    rows:[['Erling Haaland'],['Iliman Ndiaye','Rayan Cherki','Antoine Semenyo'],['Elliot Anderson','Enzo Fernandez'],['Matheus Nunes','Ruben Dias','Marc Guehi','Nico O’Reilly'],['Gianluigi Donnarumma']]
  },
  'arsenal': {
    formation:'4-2-3-1', fixture:'Arsenal 2–1 Leeds United', date:'10 October 2026',
    source:null,
    rows:[['Kai Havertz'],['Bukayo Saka','Martin Odegaard','Noni Madueke'],['Declan Rice','Myles Lewis-Skelly'],['Ben White','Ezri Konsa','Gabriel Magalhaes','Riccardo Calafiori'],['David Raya']]
  }
};
function plFormationCard(c){
 const l=PL_VERIFIED_LINEUPS[c.id];
 if(!l)return typeof window.plPositionGuide==='function' ? window.plPositionGuide() : '<section class="pl-formation"><h4>Formation</h4><p>Match-specific lineup not yet verified.</p></section>';
 return `<section class="pl-formation"><h4>Match starting XI · ${plEscape(l.formation)}</h4><p>${plEscape(l.fixture)} · ${plEscape(l.date)} · ${l.source ? `<a href="${plEscape(l.source)}" target="_blank" rel="noopener noreferrer">Match lineup source</a>` : 'Source for the pictured XI needs independent verification'}</p><div class="pl-pitch" aria-label="${plEscape(c.name)} ${plEscape(l.formation)} formation">${l.rows.map((row,i)=>`<div class="pl-pitch-row">${row.map(player=>`<button type="button" class="pl-pitch-player" data-player-club="${plEscape(c.id)}" data-player-name="${plEscape(player)}">${plEscape(player)}</button>`).join('')}</div>`).join('')}</div><p class="fossil-note">Match-specific roster notes are archival snapshots and may require further verification; they are not a prediction of a new fixture. Where a source does not explicitly give a tactical formation, pitch arrangement is illustrative. Select a player to view their profile.</p></section>`;
}
function renderPremierLeague(root){
 root.innerHTML=`<div id="pl-championship-history"></div><p>2026/27 Premier League · 20 clubs. Click a club to open its profile. Rosters use the official league squad-number list (22 September 2026) for newly populated clubs and existing selected squad snapshots for earlier clubs; they may omit eligible youth players; missing information is clearly labelled rather than guessed.</p><div class="pl-club-grid">${PL_CLUBS.map(c=>`<button type="button" class="pl-club-button" data-club="${c.id}">${plImage(c.id+'-logo.jpg',c.name+' badge')}<strong>${plEscape(c.name)}</strong></button>`).join('')}</div><div id="pl-detail" aria-live="polite"></div><p class="fossil-note">Sources: <a href="${PL_SOURCES[0]}" target="_blank" rel="noopener noreferrer">Premier League club membership</a> · <a href="${PL_SOURCES[1]}" target="_blank" rel="noopener noreferrer">official 2026/27 squad list</a>. Data is a dated snapshot, not a live feed.</p>`;
 if (typeof window.mountPremierLeagueHistory === 'function') window.mountPremierLeagueHistory(root, root.querySelector('#pl-championship-history'));
 root.addEventListener('click',e=>{
 const close=e.target.closest('[data-player-close]');if(close){const card=root.querySelector('#pl-player-detail');if(card)card.remove();return;}
 const player=e.target.closest('[data-player-name]');if(player){const club=plById(player.dataset.playerClub);if(!club)return;if(typeof openAthlete==='function'){openAthlete('pl',player.dataset.playerName,club.id);return;}const xi=PL_VERIFIED_LINEUPS[club.id];const inXI=!!(xi&&xi.rows.some(row=>row.includes(player.dataset.playerName)));if(!club.players.includes(player.dataset.playerName)&&!inXI)return;const detail=root.querySelector('#pl-detail');let card=detail.querySelector('#pl-player-detail');if(!card){card=document.createElement('div');card.id='pl-player-detail';detail.appendChild(card);}card.innerHTML=plPlayerCard(club,player.dataset.playerName);card.scrollIntoView({behavior:'smooth',block:'nearest'});return;}
 const b=e.target.closest('[data-club]');if(!b)return;const c=plById(b.dataset.club);if(!c)return;
 const detail=root.querySelector('#pl-detail');
 detail.innerHTML=window.SPORTS_FIELD_NOTES.footballClub(c,plImage,plFormationCard,plPlayerFilename,p=>{
   return `<button type="button" class="pl-player" data-player-club="${plEscape(c.id)}" data-player-name="${plEscape(p)}">${plImage(plPlayerFilename(c,p),p)}<span>${plEscape(p)}</span>${(window.PL_SQUAD_NUMBERS&&PL_SQUAD_NUMBERS[c.id]&&PL_SQUAD_NUMBERS[c.id][p])?`<small class="pl-squad-no">#${plEscape(PL_SQUAD_NUMBERS[c.id][p])}</small>`:''}</button>`;
 });
 detail.scrollIntoView({behavior:'smooth',block:'nearest'});
 });
}
