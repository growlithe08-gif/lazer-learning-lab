/* Sports Field Notes • Country-history inspired profile system (Progress 83 sports hotfix).
   Profiles are derived from the verified site data where possible. Editorial narrative
   for F1 constructors is deliberately limited to established, non-live history.
   Do not invent absent player biographical facts or 2026 team performance. */
(function(){
'use strict';
const esc=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const P={
 'mclaren': ['Founded by New Zealand racing driver Bruce McLaren in 1963, McLaren grew from a racing venture into one of Formula 1’s best-known constructors. Its first Formula 1 Grand Prix appearance came in 1966.','The team built a long history with drivers including Emerson Fittipaldi, James Hunt, Niki Lauda, Alain Prost, Ayrton Senna, Mika Häkkinen and Lewis Hamilton. The Prost–Senna years became one of the sport’s defining rivalries.'],
 'mercedes':['Mercedes-Benz competed in the first years of the Formula 1 World Championship and won championships in the mid-1950s with Juan Manuel Fangio. The manufacturer later returned as a modern works team in 2010.','With Lewis Hamilton and Nico Rosberg, Mercedes became the dominant constructor of the first part of Formula 1’s turbo-hybrid era. The current team traces a different organizational history from the original 1950s works entry.'],
 'red-bull':['Red Bull Racing entered Formula 1 in 2005 after the purchase of Jaguar Racing. The team grew into a championship contender through technical development and the leadership of figures including Christian Horner and Adrian Newey.','Sebastian Vettel won four consecutive drivers’ championships from 2010 to 2013 with Red Bull. Max Verstappen later became another defining champion of the team’s history.'],
 'ferrari':['Scuderia Ferrari competed in motor racing before the Formula 1 World Championship was established. Ferrari has participated in the championship since 1950 and is the only constructor to have entered every Formula 1 season.','Its history includes celebrated eras associated with Alberto Ascari, Niki Lauda, Michael Schumacher and many other champions. The team’s identity is closely linked to Maranello and its red racing cars.'],
 'williams':['Frank Williams and Patrick Head established Williams Grand Prix Engineering in 1977. The team became a major Formula 1 force in the 1980s and 1990s, producing influential championship-winning cars.','Williams is associated with champions including Alan Jones, Keke Rosberg, Nigel Mansell, Alain Prost, Damon Hill and Jacques Villeneuve. It remains an independent name with a substantial technical heritage.'],
 'racing-bulls':['The team’s Formula 1 lineage dates to Minardi, which competed from 1985. Red Bull acquired the Italian team and relaunched it as Toro Rosso for 2006.','Later identities included AlphaTauri and Racing Bulls. The operation has developed several drivers who went on to race for Red Bull Racing, while its competitive record belongs to a sequence of renamed teams.'],
 'aston-martin':['The present Aston Martin Formula 1 operation traces its organizational roots through Jordan, Midland, Spyker, Force India and Racing Point. It began competing under the Aston Martin name in 2021.','This modern entry is separate from Aston Martin’s brief Formula 1 appearances in 1959 and 1960. The marque’s return brought a historic British automotive name back to the championship.'],
 'haas':['Haas F1 Team made its Formula 1 World Championship debut in 2016, becoming the first American-led Formula 1 constructor for several decades.','Founded by Gene Haas, the team developed a distinctive model using technical partnerships and supplied components. Its achievements and statistics should be read within the modern team’s short history.'],
 'audi':['Audi took over the Sauber Formula 1 entry as the foundation of its works Formula 1 programme for 2026. Sauber had competed in Formula 1 since 1993, including a period racing under the BMW Sauber name.','Audi’s new identity represents a manufacturer entry built on an established Swiss-based racing organization. Historic Sauber results and Audi-branded results must be distinguished where records combine them.'],
 'alpine':['Alpine entered Formula 1 as a constructor name in 2021, replacing the Renault works-team identity. The operation has a longer lineage through Toleman, Benetton, Renault and Lotus.','Its predecessor teams produced championship-winning seasons with Michael Schumacher and Fernando Alonso. The modern Alpine brand reflects Renault’s sports-car identity rather than the founding date of the earlier racing organizations.'],
 'cadillac':['Cadillac joined the Formula 1 grid as a new American-backed constructor in 2026, adding an eleventh team to the championship.','Unlike long-established teams with decades of Grand Prix victories, its constructor-era record begins with its new entry. Future milestones will need to be added as results are verified.']
};
const DRIVER_BACKGROUNDS={
 'Lando Norris':'Norris joined the Formula 1 grid with McLaren in 2019 after progressing through junior single-seater racing. His early F1 career was spent developing with the same constructor.',
 'Oscar Piastri':'Piastri won consecutive FIA Formula 3 and Formula 2 championships in 2020 and 2021 before making his Formula 1 debut with McLaren in 2023.',
 'George Russell':'Russell entered Formula 1 with Williams in 2019 and joined Mercedes as a full-time race driver in 2022, following his junior-category titles.',
 'Kimi Antonelli':'Antonelli progressed through Mercedes’ junior-driver programme and moved directly into the Formula 1 works-team lineup in 2025.',
 'Max Verstappen':'Verstappen made his Formula 1 debut with Toro Rosso in 2015 and won his first Grand Prix for Red Bull Racing at the 2016 Spanish Grand Prix.',
 'Isack Hadjar':'Hadjar progressed through the Red Bull junior system and made his Formula 1 debut with Racing Bulls in 2025.',
 'Charles Leclerc':'Leclerc made his Formula 1 debut at Sauber in 2018 before joining Ferrari for the 2019 season. His junior career included Formula 2 and GP3 championships.',
 'Lewis Hamilton':'Hamilton made his Formula 1 debut with McLaren in 2007 and became world champion in 2008. He later won multiple titles at Mercedes before joining Ferrari.',
 'Alexander Albon':'Albon made his Formula 1 debut in 2019, driving first for Toro Rosso before a mid-season move to Red Bull. He later continued his Formula 1 career at Williams.',
 'Carlos Sainz Jr.':'Sainz debuted in Formula 1 with Toro Rosso in 2015 and has raced for several constructors, including Renault, McLaren and Ferrari.',
 'Liam Lawson':'Lawson entered Formula 1 as a substitute driver with AlphaTauri in 2023 before taking on a larger racing role in the Red Bull team system.',
 'Arvid Lindblad':'Lindblad progressed through junior single-seater championships and Red Bull’s junior programme before reaching the Formula 1 grid.',
 'Fernando Alonso':'Alonso began his Formula 1 career with Minardi in 2001 and won consecutive world championships with Renault in 2005 and 2006. He also competed successfully in endurance racing.',
 'Lance Stroll':'Stroll arrived in Formula 1 with Williams in 2017 after winning the FIA European Formula 3 championship. His later career included Racing Point and Aston Martin.',
 'Esteban Ocon':'Ocon made his Formula 1 debut with Manor in 2016 and recorded his first Grand Prix victory at the 2021 Hungarian Grand Prix.',
 'Oliver Bearman':'Bearman made a high-profile Formula 1 debut as a stand-in Ferrari driver at the 2024 Saudi Arabian Grand Prix after competing in junior single-seater categories.',
 'Nico Hülkenberg':'Hülkenberg arrived in Formula 1 with Williams in 2010 after winning the GP2 championship. He took pole position at the 2010 Brazilian Grand Prix.',
 'Gabriel Bortoleto':'Bortoleto won the FIA Formula 3 championship in 2023 and FIA Formula 2 title in 2024 before making his Formula 1 debut in 2025.',
 'Pierre Gasly':'Gasly progressed through Red Bull’s driver programme and won his first Formula 1 Grand Prix at Monza in 2020 while racing for AlphaTauri.',
 'Franco Colapinto':'Colapinto joined the Formula 1 grid with Williams during the 2024 season after racing in Formula 2 and other junior categories.',
 'Sergio Pérez':'Pérez debuted in Formula 1 with Sauber in 2011 and took his first Grand Prix victory at the 2020 Sakhir Grand Prix for Racing Point.',
 'Valtteri Bottas':'Bottas made his Formula 1 debut with Williams in 2013 and later raced with Mercedes during the team’s championship-winning turbo-hybrid period.'
};
const FOOTBALL_CLUB_HISTORY={
 'arsenal':['Arsenal began in Woolwich in southeast London before relocating to Highbury in 1913. The club’s history includes the influential managerial eras of Herbert Chapman and Arsène Wenger.','Arsenal completed an unbeaten Premier League season in 2003/04, one of the most celebrated achievements of the league era.'],
 'aston-villa':['Aston Villa was founded in Birmingham in 1874 and was among the clubs that established the Football League in 1888. Villa Park has long been a landmark of the club’s identity.','Its earlier honours include the 1982 European Cup, placing its record in a longer history than Premier League titles alone.'],
 'bournemouth':['The club originated as Boscombe in Bournemouth and later adopted the AFC Bournemouth name. Dean Court, also known through sponsorship as the Vitality Stadium, is its traditional home.','Its modern history includes a rise through the divisions to the Premier League under Eddie Howe.'],
 'brentford':['Brentford was established in west London in 1889 and played at Griffin Park for many decades. The club moved to its new Brentford Community Stadium in 2020.','Its modern rise into the Premier League followed a period of data-informed recruitment and steady competitive development.'],
 'brighton':['Brighton & Hove Albion was founded in 1901 and is closely identified with England’s south coast. The club endured difficult stadium years before moving into Falmer Stadium in 2011.','Promotion to the Premier League in 2017 marked a major stage in Brighton’s modern development.'],
 'chelsea':['Chelsea was founded in 1905 and has played at Stamford Bridge throughout its history. The club became a major domestic and European contender in the twenty-first century.','Chelsea’s European successes include UEFA Champions League victories in 2012 and 2021.'],
 'coventry':['Coventry City grew from the club originally known as Singers FC. It became a top-flight team in 1967 and spent more than three decades in the highest division.','The club’s 1987 FA Cup victory over Tottenham remains one of the best-known moments in its history.'],
 'crystal-palace':['Crystal Palace established its modern football club in south London in 1905 and is closely associated with Selhurst Park.','Its story has included promotion campaigns, relegation battles and memorable cup runs that connect the club to its local community.'],
 'everton':['Everton was formed in Liverpool in 1878 and became a founding member of the Football League. Goodison Park served as its home for more than a century.','Its historic honours extend well beyond the Premier League era, including multiple top-flight championships and FA Cups.'],
 'fulham':['Fulham traces its roots to the nineteenth century and plays beside the River Thames at Craven Cottage. The stadium and west London setting are central to its identity.','The club reached the UEFA Europa League final in 2010 after a notable continental run.'],
 'hull':['Hull City was formed in 1904 and represents the city of Kingston upon Hull. Its rise to the Premier League marked a new phase after many years outside the top division.','Hull reached the FA Cup final in 2014, taking Arsenal to extra time.'],
 'ipswich':['Ipswich Town became English league champion in 1961/62 under Alf Ramsey. Later, Bobby Robson oversaw sustained success including victory in the 1981 UEFA Cup.','Portman Road has remained the club’s home and a key part of its football identity.'],
 'leeds':['Leeds United rose to prominence under Don Revie, winning English league titles and domestic cups during the late 1960s and 1970s.','Elland Road remains an important symbol of the club, whose history also includes high-profile European matches and later promotion campaigns.'],
 'liverpool':['Liverpool Football Club was founded in 1892 and has played at Anfield throughout its history. It developed into one of England’s most successful clubs under managers including Bill Shankly and Bob Paisley.','Its major domestic and European titles form a history stretching well before the Premier League began in 1992.'],
 'manchester-city':['Manchester City emerged from the club earlier known as Ardwick and took its present name in 1894. Its earlier history included major trophies before a period of dramatic rises and falls between divisions.','In 2023 City won the Premier League, FA Cup and UEFA Champions League in one season, completing a major treble.'],
 'manchester-united':['Manchester United began as Newton Heath before adopting its current name in 1902. The club’s history includes the rebuilding era following the 1958 Munich air disaster and the leadership of Matt Busby.','Under Alex Ferguson, United became a dominant force in the first decades of the Premier League, including its 1999 treble.'],
 'newcastle':['Newcastle United was formed in 1892 and plays at St James’ Park. Its earlier football history includes multiple English top-flight championships and FA Cup wins.','The club’s supporters and Tyneside identity remain important features of its long-standing football culture.'],
 'nottingham-forest':['Nottingham Forest was founded in 1865 and reached extraordinary heights under manager Brian Clough.','Forest won consecutive European Cups in 1979 and 1980, an achievement that makes its wider history much larger than its Premier League-era results alone.'],
 'sunderland':['Sunderland has a long history in north-east English football and won several top-flight championships before the Premier League era.','The club moved from Roker Park to the Stadium of Light in 1997; its rivalry with Newcastle United is one of the region’s defining sporting fixtures.'],
 'tottenham':['Tottenham Hotspur was founded in 1882 and became the first English club in the twentieth century to win the league-and-FA Cup double, in 1960/61.','The club has a long record in domestic cup football and was the first British club to win a major European trophy, the 1963 Cup Winners’ Cup.']
};
function section(title,html,sub){return `<section class="sport-note-section"><div class="sport-note-kicker">${esc(sub||'SPORTS FIELD NOTES')}</div><h4>${esc(title)}</h4><div class="sport-note-prose">${html}</div></section>`;}
const para=txt=>`<p>${esc(txt)}</p>`;
function f1Team(t,pic,athLink){
 const history=P[t.id]||[];
 const d=t.drivers||[],res=t.reserve||[];
 const stats=`<div class="sport-profile-metrics"><div><strong>${esc(t.wins)}</strong><span>Grand Prix wins*</span></div><div><strong>${esc(t.podiums)}</strong><span>Grand Prix podiums*</span></div><div><strong>${d.length}</strong><span>Listed drivers</span></div></div>`;
 const opener=`${esc(t.name)} is one of the ${11} teams listed for the 2026 Formula 1 season on this website. The current team principal is ${esc(t.principal||'not in the club file')}. ${d.length?`The published driver pairing in this snapshot is ${d.map(esc).join(' and ')}.`:''}`;
 return `<article class="sport-history-profile f1-team-detail" id="f1-team-profile-${esc(t.id)}">
 <header class="sport-profile-cover"><div class="sport-profile-eyebrow">Formula 1 / Constructor Field Notes / 2026 snapshot</div><h3>${esc(t.name)}</h3><p>${opener}</p><div class="sport-profile-gallery">${pic(t.id+'-logo.jpg',t.name+' team logo')}${pic(t.id+'-base-livery.jpg',t.name+' base car livery')}</div></header>
 <nav class="sport-profile-index" aria-label="${esc(t.name)} profile sections"><a href="#f1-team-history-${esc(t.id)}">History</a><a href="#f1-team-roster-${esc(t.id)}">Drivers</a><a href="#f1-team-records-${esc(t.id)}">Results</a><a href="#f1-team-partners-${esc(t.id)}">Partners</a></nav>
 <div id="f1-team-history-${esc(t.id)}">${section('History of '+t.name,(history.length?history.map(para).join(''):para('Historical background has not yet been independently researched. This section will be expanded without inventing a foundation date or achievements.')),'01 / THE TEAM')}</div>
 ${section('Team identity and leadership',`<div class="sport-profile-gallery">${pic(t.id+'-principal.jpg',t.name+' team principal portrait')}${pic(t.id+'-factory.jpg',t.name+' factory or headquarters')}</div><p>Team principal: <strong>${esc(t.principal||'Verification pending')}</strong>. The team competes under the ${esc(t.name)} name in the current roster snapshot. Team identities and predecessors can change over time; results are not automatically attributed to every historical name.</p>`,'02 / ORGANISATION')}
 <div id="f1-team-roster-${esc(t.id)}">${section('The drivers',`<p>These drivers are listed for the 2026 season. Open a driver to read a separate career-history dossier.</p><div class="f1-team-drivers">${d.map((n,i)=>`<div class="sport-person-teaser">${pic(t.id+'-driver-'+(i+1)+'.jpg',n+' portrait')}<strong>${athLink('f1',n,'')}</strong></div>`).join('')}</div><h5>Reserve drivers</h5>${res.length?`<div class="f1-team-drivers">${res.map((n,i)=>`<div class="sport-person-teaser">${pic(t.id+'-reserve-'+(i+1)+'.jpg',n+' reserve portrait')}<strong>${esc(n)}</strong></div>`).join('')}</div>`:'<p>No reserve drivers have been confirmed in the reviewed list.</p>'}`,'03 / PEOPLE')}</div>
 <div id="f1-team-records-${esc(t.id)}">${section('Racing record',`${stats}${window.F1_RESULT_LINKS?window.F1_RESULT_LINKS.teamResults(t,athLink):'<p>Individual result archive is unavailable.</p>'}<p>*Grand Prix wins and podiums are historical figures from the linked Formula1.com team summary, captured through the Mexico City Grand Prix on 1 November 2026. A summary may include predecessor identities and is not necessarily a record exclusively under the team’s current name. This is not a season-by-season result table.</p>`,'04 / RESULTS')}</div>
 <div id="f1-team-partners-${esc(t.id)}">${section('Sponsors and commercial partners',`<p><strong>Title or principal naming sponsor:</strong> ${esc(t.titleSponsor||t.titleSponsorStatus||'Not confirmed in the reviewed sources')}.</p><p><strong>Listed partners:</strong> ${t.sponsors&&t.sponsors.length?esc(t.sponsors.join(' · ')):'Further verification required'}.</p><p>These partners form a dated snapshot, not a claim of a complete or permanently current sponsorship roster.</p>`,'05 / PARTNERS')}</div>
 ${section('Sources and editorial status',`<p>Statistics: ${t.statsSource?`<a href="${esc(t.statsSource)}" target="_blank" rel="noopener noreferrer">Official F1 team summary ↗</a>`:'Source pending'}.</p><p>Partners: ${t.sponsorSource?`<a href="${esc(t.sponsorSource)}" target="_blank" rel="noopener noreferrer">Team partnership source ↗</a>`:'Source pending'}.</p><p>Historical introductions are editorial overviews. Full season-by-season results, engineering history and biographies require additional verification.</p>`,'06 / RESEARCH')}
 <button type="button" class="btn sport-profile-close" id="f1-team-close">← Close team dossier</button></article>`;
}
function athleteNarrativeBase(name,sections){
 const player=sections.find(x=>x.career);
 if(player){
  const hon=player.honours||[];
  return section('The career of '+name,`<p>${esc(player.career)}</p>`,'01 / CAREER')+
   (hon.length?section('Honours',`<div class="sport-profile-timeline">${hon.map(h=>{const m=String(h).match(/\(([^)]*\d{4}[^)]*)\)\s*$/)||String(h).match(/(\d{4}(?:–\d{2,4})?)/);return `<div><span>${esc(m?m[1]:'')}</span><strong>${esc(String(h).replace(/\s*\([^)]*\)\s*$/,''))}</strong></div>`}).join('')}</div>`,'02 / HONOURS'):'');
 }
 const d=typeof F1_DRIVERS!=='undefined'&&F1_DRIVERS&&F1_DRIVERS.drivers?F1_DRIVERS.drivers[name]:null;
 if(d){
  const debut=d.first?`The site records ${name}'s first Formula 1 Grand Prix as ${d.first}. `:'';
  const most=d.last?`The latest race listed in this dataset is ${d.last}. `:'';
  const teamText=d.teams&&d.teams.length?`Across the available career records, ${name} raced for ${d.teams.slice(0,6).map(t=>t[0]).join(', ')}${d.teams.length>6?' and other teams':''}. `:'';
  const champions=d.titles&&d.titles.length?`${name} secured ${d.titles.length} Formula 1 world ${d.titles.length===1?'championship':'championships'} in ${d.titles.join(', ')}. `:`No drivers’ world championship is recorded for ${name} in the dataset. `;
  const record=`The recorded Formula 1 figures include ${d.starts} starts, ${d.wins} Grand Prix wins and ${d.podiums} podium finishes. These are statistical records, not a judgement of the driver’s broader influence.`;
  return section('The career of '+name,`<p>${esc(DRIVER_BACKGROUNDS[name]||'This driver’s career is summarized below using verified championship and entry records; further biographical research is pending.')}</p><p>${esc(debut+most+teamText)}</p><p>${esc(champions+record)}</p>`,'01 / RACING HISTORY')+
   section('Career milestones',`<div class="sport-profile-timeline">${d.first?`<div><span>First Grand Prix</span><strong>${esc(d.first)}</strong></div>`:''}${(d.titles||[]).map(y=>`<div><span>${esc(y)}</span><strong>Drivers’ World Championship</strong></div>`).join('')}${d.last?`<div><span>Latest listed race</span><strong>${esc(d.last)}</strong></div>`:''}</div>`,'02 / TIMELINE');
 }
 const specialized={
 'Valentino Rossi':'Valentino Rossi developed through the lightweight world championship classes before becoming a dominant rider in the premier class. His career spanned both the 500cc and MotoGP eras, including world titles with Honda and Yamaha.',
 'Marc Márquez':'Marc Márquez won the 125cc and Moto2 world championships before entering the premier class in 2013. His first MotoGP title came in his rookie season with Honda.',
 'Giacomo Agostini':'Giacomo Agostini was a major force in Grand Prix motorcycle racing in the 1960s and 1970s, winning championships in the 350cc and 500cc categories.',
 'Magnus Carlsen':'Magnus Carlsen became World Chess Champion in 2013 by defeating Viswanathan Anand and successfully defended the classical title in subsequent championship matches.',
 'Viswanathan Anand':'Viswanathan Anand became a leading grandmaster from India and won the unified World Chess Championship in 2007. He defended the title against several challengers.',
 'Garry Kasparov':'Garry Kasparov defeated Anatoly Karpov in 1985 to become World Chess Champion. Their series of championship matches marked a defining period in modern chess history.',
 'Ding Liren':'Ding Liren won the 2023 World Chess Championship against Ian Nepomniachtchi, becoming the first Chinese holder of the open classical world title.',
 'Gukesh Dommaraju':'Gukesh Dommaraju won the 2024 World Chess Championship against Ding Liren, becoming the youngest undisputed open classical world chess champion.'
 };
 const profileImage='';   // MotoGP and chess now use the single portrait at the top of the card (athletes.js)
 const tag=sections.map(s=>({f1:'Formula 1',moto:'motorcycle racing',wrc:'rallying',tdf:'professional cycling',chess:'chess',oly:'Olympic sport'})[s.sport]).filter(Boolean).join(' and ');
 const claims=sections.map(s=>{const a=s.count;return a?`${a[0]} ${a[1]}`:''}).filter(Boolean).join('; ');
 const milestones=[];
 if(typeof MOTOGP_CHAMPIONS!=='undefined')MOTOGP_CHAMPIONS.filter(r=>r.rider===name).forEach(r=>milestones.push([r.year,`Motorcycle racing world title (${r.bike})`]));
 if(typeof WRC_CHAMPIONS!=='undefined')WRC_CHAMPIONS.filter(r=>r.driver===name).forEach(r=>milestones.push([r.year,'World Rally championship']));
 if(typeof TDF_WINNERS!=='undefined')TDF_WINNERS.filter(r=>r.rider===name).forEach(r=>milestones.push([r.year,'Tour de France overall victory']));
 if(typeof CHESS_MATCHES!=='undefined')CHESS_MATCHES.filter(r=>!r.upcoming&&r.champion===name).forEach(r=>milestones.push([r.year,'World chess championship retained or won']));
 milestones.sort((a,b)=>Number(a[0])-Number(b[0]));
 return section('Career and sporting record',`${profileImage}${specialized[name]?`<p>${esc(specialized[name])}</p>`:''}<p>${esc(name)} appears in the site's ${esc(tag||'sports')} records. ${claims?`The database currently associates this person with ${esc(claims)}.`:''}</p><p>Only competitions recorded on this website appear below. Early life, training and personal biography are not inferred from result tables.</p>`,'01 / BIOGRAPHY')+
 (milestones.length?section('Championship timeline',`<p>The following milestones are derived directly from the available results archive.</p><div class="sport-profile-timeline">${milestones.map(([y,t])=>`<div><span>${esc(y)}</span><strong>${esc(t)}</strong></div>`).join('')}</div>`,'02 / ACHIEVEMENTS'):'');
}

/* ---------- People who appear in more than one sport (John Surtees, Mike Hailwood) ----------
   The F1 and premier-class motorcycle lists come from the site's own data. The lower motorcycle classes are not in
   that data, so they are written here from published sources (Wikipedia, Britannica, formula1.com, Motor Sport
   magazine's database), checked October 2026. Hailwood: some sources count ten titles; the usual count is nine. */
const SPORT_LABEL={f1:['🏁','Formula 1'],moto:['🏍️','Motorcycle racing'],wrc:['🚙','World Rally'],tdf:['🚴','Tour de France'],chess:['♟️','Chess'],oly:['🏅','Olympic Games'],nba:['🏀','NBA'],mlb:['⚾','MLB'],nfl:['🏈','NFL'],pl:['⚽','Premier League']};
const DUAL={
 'John Surtees':{
  headline:'The only world champion on both two wheels and four',
  text:'John Surtees won seven motorcycle Grand Prix world titles for MV Agusta between 1956 and 1960, in the 350cc and 500cc classes. He then moved to cars and won the Formula 1 World Championship for Ferrari in 1964. No one else has been world champion in both.',
  moto:{classes:[['500cc (premier class)',[1956,1958,1959,1960]],['350cc',[1958,1959,1960]]],total:7},
  source:'Wikipedia, Britannica and the formula1.com Hall of Fame (checked October 2026).'},
 'Mike Hailwood':{
  headline:'Nine motorcycle world titles, then a Formula 1 career',
  text:'Mike Hailwood won nine motorcycle Grand Prix world titles between 1961 and 1967, four of them in the 500cc premier class with MV Agusta. He later raced in Formula 1, where his best finish was second at the 1972 Italian Grand Prix, and he never won a Formula 1 title. He was awarded the George Medal for pulling Clay Regazzoni from a burning car at the 1973 South African Grand Prix.',
  moto:{classes:[['500cc (premier class)',[1962,1963,1964,1965]],['350cc',[1966,1967]],['250cc',[1961,1966,1967]]],total:9},
  source:'Motor Sport magazine database and Formula 1 / MotoGP histories (checked October 2026). A few sources count ten titles; most count nine.'}
};
function dualNarrative(name,sections){
 const d=DUAL[name];
 const yrs=a=>a.join(', ');
 // One timeline, both sports, oldest first
 const ev=[];
 const f1=typeof F1_DRIVERS!=='undefined'&&F1_DRIVERS&&F1_DRIVERS.drivers?F1_DRIVERS.drivers[name]:null;
 if(d&&d.moto)d.moto.classes.forEach(c=>c[1].forEach(y=>ev.push([y,'moto',`World champion, ${c[0]}`])));
 else if(typeof MOTOGP_CHAMPIONS!=='undefined')MOTOGP_CHAMPIONS.filter(r=>r.rider===name).forEach(r=>ev.push([r.year,'moto',`World champion, premier class (${r.bike})`]));
 if(f1){if(f1.first)ev.push([parseInt(f1.first,10)||0,'f1',`First Formula 1 race: ${f1.first}`]);(f1.titles||[]).forEach(y=>ev.push([y,'f1','Formula 1 Drivers’ World Champion']));}
 if(typeof WRC_CHAMPIONS!=='undefined')WRC_CHAMPIONS.filter(r=>r.driver===name).forEach(r=>ev.push([r.year,'wrc','World Rally champion']));
 if(typeof TDF_WINNERS!=='undefined')TDF_WINNERS.filter(r=>r.rider===name).forEach(r=>ev.push([r.year,'tdf','Tour de France overall winner']));
 ev.sort((a,b)=>a[0]-b[0]||a[1].localeCompare(b[1]));
 const names=sections.map(x=>(SPORT_LABEL[x.sport]||['',x.sport])[1]);
 const intro=d?`<p class="ath-dual-lede"><strong>${esc(d.headline)}.</strong> ${esc(d.text)}</p>`:`<p class="ath-dual-lede">${esc(name)} appears in the site's records for ${esc(names.join(' and '))}. Each sport has its own section below, so the results are never mixed together.</p>`;
 const timeline=ev.length?`<div class="sport-profile-timeline ath-dual-timeline">${ev.map(([y,sp,t])=>{const L=SPORT_LABEL[sp]||['',sp];return `<div data-ath-sport="${esc(sp)}"><span>${esc(y)}</span><strong>${L[0]} ${esc(t)}</strong></div>`}).join('')}</div>`:'';
 return section(d?'Two sports, one career':'More than one sport',intro+timeline+(d?`<p class="ath-src">${esc(d.source)}</p>`:''),'00 / BOTH SPORTS');
}
function athleteNarrative(name,sections){
 const base=athleteNarrativeBase(name,sections);
 return (sections&&sections.length>1)?dualNarrative(name,sections)+base:base;
}
window.ATH_DUAL=DUAL;
function footballClub(c,photo,formation,playerFile,playerButton){
 const championship=typeof PL_TITLE_SEASONS!=='undefined'?PL_TITLE_SEASONS.filter(y=>y.champion===c.name).map(y=>`${y.season}/${String((y.season+1)%100).padStart(2,'0')}`):[];
 const lineup=typeof PL_VERIFIED_LINEUPS!=='undefined'?PL_VERIFIED_LINEUPS[c.id]:null;
 const titleClaim=championship.length?`The existing Premier League archive records ${championship.length} league ${championship.length===1?'title':'titles'} under this club name, in ${championship.join(', ')}.`:'No Premier League-era title is listed under this club name in the site’s champion index.';
 const intro=`${esc(c.name)} is listed as one of the 20 clubs in the 2026/27 Premier League snapshot. ${titleClaim} This page combines available historical championship records, a dated squad list and the club’s match-specific information where recorded.`;
 return `<article class="sport-history-profile pl-team-card"><header class="sport-profile-cover"><div class="sport-profile-eyebrow">Football / Premier League / Club Field Notes</div><h3>${esc(c.name)}</h3><p>${intro}</p><div class="sport-profile-gallery">${photo(c.id+'-logo.jpg',c.name+' badge')}${photo(c.id+'-home-kit.jpg',c.name+' home kit')}${photo(c.id+'-head-coach.jpg',c.name+' head coach')}</div></header>
 <nav class="sport-profile-index" aria-label="Club sections"><a href="#pl-club-history">History</a><a href="#pl-club-squad">Players</a><a href="#pl-club-tactics">Formation</a><a href="#pl-club-partners">Sponsors</a></nav>
 <div id="pl-club-history">${section('History and major honours',`${(FOOTBALL_CLUB_HISTORY[c.id]||[]).map(para).join('')}<p>${esc(titleClaim)}</p><p>League title counts here refer only to Premier League seasons beginning in 1992/93; older First Division championships, cups and continental honours are not automatically included in those counts.</p>${championship.length?`<div class="sport-profile-timeline">${championship.map(y=>`<div><span>${esc(y)}</span><strong>Premier League champion</strong></div>`).join('')}</div>`:''}`,'01 / HISTORY')}</div>
 ${section('Leadership and club identity',`<p><strong>Manager:</strong> ${c.manager?`<button type="button" class="pl-manager" data-player-club="${esc(c.id)}" data-player-name="${esc(c.manager)}">${esc(c.manager)}</button>`:'Not in the club file'}${c.managerNote?` <small>(${esc(c.managerNote)})</small>`:''}.</p><p><strong>Captain:</strong> ${esc(c.captain||'Not in the club file')}.</p><p>This is a dated 2026/27 squad snapshot, not a guarantee of the club’s current lineup on match day.</p>`,'02 / THE CLUB')}
 <div id="pl-club-squad">${section('The squad',`<p>${c.players.length} players are listed in this snapshot. Select a player for an individual Field Note with the information actually available.</p>${c.players.length?`<details class="pl-squad-drawer" open><summary>Full squad · ${c.players.length} players${c.squadAsOf?` · league list of ${esc(c.squadAsOf)}`:''}</summary><div class="pl-player-grid">${c.players.map(p=>playerButton(p)).join('')}</div></details>`:'<p>Player-by-player roster verification is pending.</p>'}`,'03 / PLAYERS')}</div>
 <div id="pl-club-tactics">${section('Formation and style of play',`<p>${lineup?`This section records the starting XI from ${esc(lineup.fixture)} (${esc(lineup.date)}). A lineup from one match should not be treated as the team’s permanent formation.`:'No verified match-specific starting XI is available for this club. The position guide below is educational, not a prediction.'}</p>${formation(c)}`,'04 / TACTICS')}</div>
 <div id="pl-club-partners">${section('Commercial partners',`<p><strong>Shirt or title sponsor:</strong> ${esc(c.titleSponsor||'Verification pending')}.</p><p><strong>Other listed partners:</strong> ${c.sponsors.length?esc(c.sponsors.join(' · ')):'Verification pending'}.</p>`,'05 / PARTNERS')}</div>
 ${section('Sources and what remains',`<p>Competition membership and roster information: <a href="https://www.premierleague.com/" target="_blank" rel="noopener noreferrer">Premier League official website ↗</a>. Historical league winners come from the site's championship tables.</p><p>A full club history, complete honours, verified player biography details and comprehensive season statistics remain editorial work.</p>`,'06 / RESEARCH')}</article>`;
}
function footballPlayer(club,player,photo){
 const lin=typeof PL_VERIFIED_LINEUPS!=='undefined'?PL_VERIFIED_LINEUPS[club.id]:null;
 const xi=lin&&lin.rows.some(r=>r.includes(player));
 return `<article class="sport-history-profile pl-player-detail" role="region" aria-label="${esc(player)} profile"><button type="button" data-player-close class="pl-back">← Back to ${esc(club.name)} dossier</button><header class="sport-profile-cover"><div class="sport-profile-eyebrow">Football / Player Field Notes / 2026–27</div><h3>${esc(player)}</h3><p>${esc(player)} appears ${club.players.includes(player)?`on the published ${esc(club.name)} squad snapshot`:`in a recorded match-specific lineup for ${esc(club.name)}`}. This profile deliberately separates confirmed squad or match information from biographical details still requiring sources.</p>${photo(''+club.id+'-'+player.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.jpg',player+' portrait')}</header>
 ${section('Playing career',`<p><strong>Club on this website:</strong> ${esc(club.name)}.</p><p>${xi?`The player appears in the recorded ${esc(lin.fixture)} starting XI (${esc(lin.date)}). This does not establish a permanent position or a full-season appearance total.`:'The player appears in a 2026/27 club squad snapshot. Career appearances and transfer history have not been verified.'}</p>`,'01 / CAREER')}
 ${section('Position and role',`<p>${xi?'The available source records involvement in one selected starting lineup.':'The position and role have not been verified in this profile.'} A team formation visual is available on the main club dossier, with source status shown there.</p>`,'02 / ON THE PITCH')}
 ${section('Personal details and honours',`<p>Birth date, nationality, shirt number, full transfer timeline, individual awards and international appearances need independent sources. These fields remain unfilled rather than displaying guesses.</p>`,'03 / BIOGRAPHY')}
 ${section('Image and editorial notes',`<p>Use the portrait slot above for a locally stored JPG. The squad data is a dated 2026/27 snapshot; it is not a live feed.</p>`,'04 / RESEARCH')}</article>`;
}
function nflTeam(team,teamYears,aliases,formations){
 const years=teamYears.length?teamYears.join(', '):'No Super Bowl victory recorded through the 2025 season';
 const h=window.SPORTS_FRANCHISES&&window.SPORTS_FRANCHISES.nflHistory&&window.SPORTS_FRANCHISES.nflHistory[team.id]||[];
 const pic=type=>{const f='nfl-'+team.id.toLowerCase()+'-'+type+'.jpg';return `<figure class="league-team-photo"><img src="${f}" alt="${esc(team.name)} ${type}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><figcaption hidden class="sport-image-placeholder">📷 Photo coming soon</figcaption></figure>`;};
 return `<article class="sport-history-profile pl-team-card nfl-team-profile"><button type="button" class="pl-back" data-nfl-close>← All NFL teams</button><header class="sport-profile-cover"><div class="sport-profile-eyebrow">American Football / Active NFL Franchise Field Notes / 2026</div><h3>${esc(team.name)}</h3><p>${esc(team.name)} plays in the ${esc(team.conference)} conference, ${esc(team.division)} division. Its Field Note follows the franchise history and Super Bowl achievements, with verified roster details reserved for later updates.</p><div class="sport-profile-gallery">${pic('logo')}${pic('stadium')}${pic('head-coach')}</div></header>
 <nav class="sport-profile-index" aria-label="Franchise chapters"><a href="#nfl-history">History</a><a href="#nfl-honours">Honours</a><a href="#nfl-formations">Formations</a><a href="#nfl-people">Players</a></nav>
 <div id="nfl-history">${section('History of '+team.name,`${h.length?`<p>${esc(h[0])}</p><p>${esc(h[1])}</p>`:'<p>The franchise’s establishment and historical milestones require further independent research.</p>'}${aliases?`<p><strong>Historical identities:</strong> ${esc(aliases)}.</p>`:''}<p>In NFL records, a franchise’s titles may follow it across changes of location and name.</p>`,'01 / HISTORY')}</div>
 <div id="nfl-honours">${section('Championships and milestones',`<div class="sport-profile-metrics"><div><strong>${teamYears.length}</strong><span>Super Bowl titles</span></div></div><p><strong>Winning seasons:</strong> ${esc(years)}.</p>${teamYears.length?`<div class="sport-profile-timeline">${teamYears.map(y=>`<div><span>${esc(y)} season</span><strong>Super Bowl champion (played the following year)</strong></div>`).join('')}</div>`:''}<p>These figures exclude championships from before the Super Bowl era.</p>`,'02 / RESULTS')}</div>
 <div id="nfl-formations">${section('Formation and player positions',`<p>American football teams field separate offensive and defensive units. The position diagrams below explain common alignments, not an attributed starting eleven or verified 2026 roster.</p>${formations}`,'03 / TACTICS')}</div>
 <div id="nfl-people">${section('The roster and team identity',`<p>A dated 2026 roster appears below only when independently checked against official club records. Coaches, venue details and sponsors remain unfilled where verification is outstanding. No player membership is inferred from a title season.</p>${window.LLL_VERIFIED_ROSTERS?window.LLL_VERIFIED_ROSTERS.render("nfl",team.name):""}`,'04 / PEOPLE')}</div>
 ${section('Sources and editorial status',`<p>Active team and division list: <a href="https://www.nfl.com/teams/" target="_blank" rel="noopener noreferrer">Official NFL team directory ↗</a>. Super Bowl historical title totals come from the website’s existing championship archive and can be independently checked against the <a href="https://www.profootballhof.com/" target="_blank" rel="noopener noreferrer">Pro Football Hall of Fame ↗</a>.</p><p>Roster and photography are local-file placeholders pending independent verification.</p>`,'05 / RESEARCH')}</article>`;
}

window.SPORTS_FIELD_NOTES={section,f1Team,athleteNarrative,footballClub,footballPlayer,nflTeam};
})();
