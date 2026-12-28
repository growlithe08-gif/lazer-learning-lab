/* sports.html: script of this page only. It stands in a file so that the Content-Security-Policy can forbid inline scripts. */
(function(){var S={f1:'f1',moto:'motogp',motogp:'motogp',boxing:'boxing-championship',wbc:'boxing-championship',pl:'premier-league','premier-league':'premier-league',football:'premier-league',laliga:'la-liga','la-liga':'la-liga',bundesliga:'bundesliga',seriea:'serie-a','serie-a':'serie-a',ligue1:'ligue-1','ligue-1':'ligue-1',nba:'nba',basketball:'nba',mlb:'mlb',baseball:'mlb',nfl:'nfl',wrc:'world-rally',rally:'world-rally',tdf:'tour-de-france',olympics:'olympics',worldcup:'fifa-world-cup',cricket:'cricket',chess:'chess',tennis:'tennis',brackets:'boxing-championship'};
var p=new URLSearchParams(location.search),k=(p.get('sport')||p.get('tab')||location.hash.replace('#','')||'').toLowerCase(),to=S[k];
if(!to&&/^f1/.test(k))to='f1';
if(!to){location.replace('wing-experiences.html?wing=6');return}
p.delete('sport');p.delete('tab');var q=p.toString();
var h=location.hash&&!S[location.hash.slice(1).toLowerCase()]?location.hash:'';
var u=to+'.html'+(q?'?'+q:'')+h;document.getElementById('go').href=u;location.replace(u)})();
