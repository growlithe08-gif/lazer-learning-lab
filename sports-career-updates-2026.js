/* Lazer Learning Lab — career field guide. Labels are editorial, not fabricated statistics.
   Careers show all-time totals only when reported by a trusted athlete source. */
(()=>{'use strict';
const groups={
 f1:['Grand Prix victories','Driver world titles','Podiums','Pole positions','Fastest laps','Career points','Race starts','DNFs / DNSs','Penalty record','Car numbers & former constructors'],
 moto:['Grand Prix victories','Premier-class world titles','Podiums','Pole positions','Fastest laps','Career points','Race starts','DNFs / DNSs','Racing numbers','Former race teams'],
 pl:['Goals','Assists','Shots attempted','Shots on target','Shot accuracy','Passes attempted','Passes completed','Pass completion rate','Hat-tricks','Appearances','Yellow / red cards','Former clubs'],
 nba:['Games played','Career points','Points per game','Two-point / three-point field goals','Free throws','Rebounds','Assists','Steals','Blocks','Field-goal accuracy','Former teams'],
 mlb:['Games played','Hits','Home runs','Runs batted in','Batting average','On-base / slugging percentage','Pitcher wins','ERA','Strikeouts','WHIP','Former clubs'],
 nfl:['Games played','Games started','Passing / rushing / receiving yards','Touchdowns','Interceptions','Sacks / tackles','Completion rate','Former teams'],
 chess:['World championships','Official FIDE rating','Peak rating','Tournament victories','Classical wins / draws / losses','Career title and federation history']
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function attach(){
 const root=document.getElementById('sports-tabs');if(!root||document.getElementById('sports-career-reference'))return;
 const el=document.createElement('details');el.id='sports-career-reference';el.className='sports-career-reference';
 el.innerHTML='<summary>What each athlete career profile records · by sport</summary><p>All-time statistics are separate from team-specific contributions and 2026 season snapshots. An absent statistic means <strong>not yet indexed</strong>, never zero. Team affiliation and position must be source-linked.</p>'+Object.entries(groups).map(([sport,items])=>'<section><h3>'+esc(({f1:'Formula 1',moto:'MotoGP',pl:'Football',nba:'NBA',mlb:'MLB',nfl:'NFL',chess:'Chess'})[sport])+'</h3><p>'+items.map(esc).join(' · ')+'</p></section>').join('');
 root.closest('main')?.appendChild(el);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
window.LLL_SPORTS_CAREER_FIELDS=groups;
})();
