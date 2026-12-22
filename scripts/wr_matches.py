"""Match Types & Stipulations encyclopedia and the wrestling styles table, for scripts/build_wrestling.py.

Rules, win conditions and setup are written for the museum from the Wikipedia articles named in `src`.
Every notable match below was checked on 22 December 2026 against the results table of the event's English
Wikipedia article (event, date, the match's own stipulation wording, participants and the winner as listed).
Promotion is the company's name on that date (WWF until May 2002, then WWE). Nothing here is from memory alone.
"""

def M(event, date, promo, who, winner, note, src):
    return {'ev': event, 'd': date, 'p': promo, 'who': who, 'win': winner, 'note': note, 'src': src}

W = 'https://en.wikipedia.org/wiki/'
CATEGORIES = [
 {'id': 'standard', 'name': 'Standard & Team', 'types': [
  {'n': 'Singles match', 'rules': 'One wrestler against one other under standard rules: fights inside the ring, a ten count when a wrestler stays outside, and a disqualification for illegal weapons, low blows or ignoring the referee.',
   'win': 'Pinfall (shoulders down for a three count), submission, count-out or disqualification.', 'setup': 'A standard ring with one referee.', 'origin': 'The basic form of the sport, older than any promotion.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania III', '29 March 1987', 'WWF', 'Hulk Hogan (c) vs. André the Giant', 'Hulk Hogan, by pinfall', 'For the WWF World Heavyweight Championship; 12:01.', W + 'WrestleMania_III')]},
  {'n': 'Tag team match', 'rules': 'Teams of two or more; one member of each team is legal in the ring at a time and partners change places by tagging hands while touching the corner.',
   'win': 'Pinfall or submission on the legal opponent, or a disqualification or count-out against a team.', 'setup': 'Standard ring; partners wait on the ring apron in their corner.', 'origin': 'A standard form across every promotion.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania XL, Night 1', '6 April 2024', 'WWE', 'The Bloodline (The Rock and Roman Reigns) vs. Cody Rhodes and Seth "Freakin" Rollins', 'The Bloodline, by pinfall', 'Because Rock and Reigns won, the next night\'s Undisputed WWE Universal Championship match was held under Bloodline Rules.', W + 'WrestleMania_XL')]},
  {'n': 'Tornado tag team match', 'rules': 'A tag match under hardcore rules where every wrestler may be in the ring, and anywhere else, at the same time; no tags are needed.',
   'win': 'Pinfall or submission by any wrestler on any opponent.', 'setup': 'Standard ring, no legal-man rule.', 'origin': 'Originally called the Texas Tornado; the first recorded one was held in Houston on 2 October 1937: Milo Steinborn and Whiskers Savage against Tiger Daula and Fazul Mohammed.',
   'src': W + 'Professional_wrestling_match_types', 'm': []},
  {'n': 'Triple threat match', 'rules': 'Three wrestlers at once, no tags, usually no disqualifications for the third person breaking up a pin.',
   'win': 'The first pinfall or submission ends it, so a champion can lose without being pinned.', 'setup': 'Standard ring.', 'origin': 'A standard multi-competitor form.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania 31', '29 March 2015', 'WWE', 'Brock Lesnar (c) vs. Roman Reigns vs. Seth Rollins', 'Seth Rollins, by pinfall', 'Rollins cashed in his Money in the Bank contract mid-match, turning a singles title match into a triple threat; 16:43.', W + 'WrestleMania_31')]},
  {'n': 'Tournament', 'rules': 'A knockout bracket of standard matches in one night or across several shows; each winner advances.',
   'win': 'Winning every round, including the final.', 'setup': 'A bracket announced in advance.', 'origin': 'Used for vacant titles and annual events such as King of the Ring and the G1 Climax.',
   'src': W + 'WrestleMania_IV', 'm': [
     M('WrestleMania IV', '27 March 1988', 'WWF', 'Randy Savage vs. Ted DiBiase (final)', 'Randy Savage', '14-man tournament for the vacant WWF World Heavyweight Championship; Savage beat Butch Reed, Greg Valentine and One Man Gang (by disqualification) before the final; 9:27.', W + 'WrestleMania_IV')]},
  {'n': 'Submission match', 'rules': 'Pinfalls do not count; the only way to win is to make the opponent give up or be unable to continue in a hold.',
   'win': 'Submission, or a referee stoppage (technical submission) when the wrestler cannot answer.', 'setup': 'Standard ring; often combined with no disqualification.', 'origin': 'Rooted in catch wrestling.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania 13', '23 March 1997', 'WWF', 'Bret Hart vs. "Stone Cold" Steve Austin', 'Bret Hart, by technical submission', 'No Disqualification Submission match; Ken Shamrock was the special guest referee; 22:05.', W + 'WrestleMania_13')]},
  {'n': 'Two-out-of-three falls match', 'rules': 'The first wrestler to score two falls wins; each fall can carry its own rules.',
   'win': 'Two falls by pinfall, submission, count-out or disqualification under that fall\'s rules.', 'setup': 'Standard ring; for themed versions the structure changes between falls.', 'origin': 'A classic form; WWE\'s Three Stages of Hell is a variation with a different stipulation for each fall.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('No Way Out', '25 February 2001', 'WWF', 'Triple H vs. "Stone Cold" Steve Austin', 'Triple H, 2–1', 'Fall 1 singles match (Austin), fall 2 street fight (Triple H), fall 3 steel cage match (Triple H); 39:26.', W + 'No_Way_Out_(2001)')]},
  {'n': 'Iron Man match', 'rules': 'A set time limit; wrestlers score as many falls as they can, and the match does not stop after the first.',
   'win': 'The most falls when time runs out; a tie can go to sudden-death overtime.', 'setup': 'Standard ring and a visible clock.', 'origin': 'Named for the stamina it demands; 30- and 60-minute versions are the most common.',
   'src': W + 'Iron_Man_match', 'm': [
     M('WrestleMania XII', '31 March 1996', 'WWF', 'Bret Hart (c) vs. Shawn Michaels', 'Shawn Michaels, 1–0 in sudden-death overtime', '60-minute Iron Man match for the WWF Championship, 0–0 at the bell; 1:01:56.', W + 'WrestleMania_XII')]},
  {'n': 'Special guest referee or enforcer', 'rules': 'A standard match where a celebrity or a wrestler officiates, or stands at ringside as an enforcer to keep order.',
   'win': 'As in a standard match.', 'setup': 'A named official in or by the ring.', 'origin': 'A long-standing storyline device.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania XIV', '29 March 1998', 'WWF', '"Stone Cold" Steve Austin vs. Shawn Michaels (c)', '"Stone Cold" Steve Austin', 'Singles match for the WWF Championship; boxer Mike Tyson was the special ring enforcer; 20:08.', W + 'WrestleMania_XIV')]},
 ]},
 {'id': 'multi', 'name': 'Multi-Competitor & Elimination', 'types': [
  {'n': 'Royal Rumble match', 'rules': 'Two wrestlers start and another enters at a fixed interval until the field is full; elimination is only by going over the top rope with both feet touching the floor.',
   'win': 'The last wrestler left in the ring. Since 1993 the winner earns a world championship match at WrestleMania.', 'setup': '30 entrants is the standard field; 20 in 1988, 40 in 2011, 50 at the Greatest Royal Rumble in 2018. The first women\'s Royal Rumble match was held in 2018.',
   'origin': 'Created by Pat Patterson and first staged at a house show in October 1987; first televised in 1988 with 20 men over 33 minutes.',
   'src': W + 'Royal_Rumble_match', 'm': [
     M('Royal Rumble', '24 January 1988', 'WWF', '20 men', 'Jim Duggan, last eliminating One Man Gang', 'The first televised Royal Rumble match; 33:00.', W + 'Royal_Rumble_(1988)'),
     M('Royal Rumble', '30 January 2011', 'WWE', '40 men', 'Alberto Del Rio, last eliminating Santino Marella', 'The only 40-man edition, for a world championship match at WrestleMania XXVII; 1:09:53.', W + 'Royal_Rumble_(2011)'),
     M('Royal Rumble', '28 January 2018', 'WWE', '30 women', 'Asuka, last eliminating Nikki Bella', 'The first women\'s Royal Rumble match; 58:57. The men\'s match that night was won by Shinsuke Nakamura, last eliminating Roman Reigns (1:05:27).', W + 'Royal_Rumble_(2018)'),
     M('Greatest Royal Rumble', '27 April 2018', 'WWE', '50 men', 'Braun Strowman, last eliminating Big Cass', 'A special 50-man edition held in Jeddah for the Greatest Royal Rumble Trophy and Championship; 1:17:20.', W + 'Greatest_Royal_Rumble')]},
  {'n': 'Battle royal', 'rules': 'All entrants start in the ring together; elimination is over the top rope to the floor.',
   'win': 'The last wrestler left.', 'setup': 'Standard ring; variations add more rings (World War 3 had three rings and 60 wrestlers in 1995).', 'origin': 'One of the oldest multi-man forms.',
   'src': W + 'Battle_royal_(professional_wrestling)', 'm': [
     M('WrestleMania XXX', '6 April 2014', 'WWE', '31 men', 'Cesaro, last eliminating Big Show', 'The first André the Giant Memorial Battle Royal, for the André the Giant Memorial Trophy; 13:25.', W + 'WrestleMania_XXX')]},
  {'n': 'Elimination Chamber', 'rules': 'Six wrestlers: two start in the ring and four wait in enclosed pods that open at timed intervals; wrestlers are eliminated by pinfall or submission.',
   'win': 'The last wrestler not eliminated.', 'setup': 'A steel and chain structure around the ring; the original chamber (2002–2016) was round, the 2017 redesign is square.',
   'origin': 'Created by Triple H, announced by Eric Bischoff on Raw on 21 October 2002 and first held at Survivor Series 2002.',
   'src': W + 'Elimination_Chamber', 'm': [
     M('Survivor Series', '17 November 2002', 'WWE', 'Triple H (c), Shawn Michaels, Chris Jericho, Kane, Booker T, Rob Van Dam', 'Shawn Michaels', 'The first Elimination Chamber, for the World Heavyweight Championship; 39:20.', W + 'Survivor_Series_(2002)')]},
  {'n': 'Money in the Bank ladder match', 'rules': 'A ladder match for a briefcase hung above the ring; the briefcase holds a contract for a championship match at any time within a year.',
   'win': 'Unhooking the briefcase.', 'setup': 'Ladders around the ring, usually six to eight entrants.', 'origin': 'Invented by Chris Jericho and first held at WrestleMania 21 in 2005; its own event began in 2010.',
   'src': W + 'Money_in_the_Bank_ladder_match', 'm': [
     M('WrestleMania 21', '3 April 2005', 'WWE', 'Edge, Chris Jericho, Shelton Benjamin, Chris Benoit, Christian, Kane', 'Edge, retrieving the briefcase', 'The first Money in the Bank ladder match; 15:17.', W + 'WrestleMania_21')]},
 ]},
 {'id': 'hardcore', 'name': 'Hardcore, Weapons & Stipulation', 'types': [
  {'n': 'Street fight', 'rules': 'No disqualifications or count-outs, falls count anywhere and weapons are legal; wrestlers often wear street clothes.',
   'win': 'Pinfall or submission anywhere.', 'setup': 'Standard ring and the whole arena.', 'origin': 'A hardcore variation popularised in the 1990s.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('Royal Rumble', '23 January 2000', 'WWF', 'Triple H (c) vs. Cactus Jack', 'Triple H, by pinfall', 'Street Fight for the WWF Championship; 26:55.', W + 'Royal_Rumble_(2000)')]},
  {'n': 'Falls Count Anywhere match', 'rules': 'Pinfalls and submissions count anywhere in the building, not only inside the ring.',
   'win': 'Pinfall or submission wherever it happens.', 'setup': 'Usually no disqualifications.', 'origin': 'A long-running stipulation across promotions.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania X', '20 March 1994', 'WWF', 'Randy Savage vs. Crush', 'Randy Savage', 'Falls Count Anywhere match; 9:49.', W + 'WrestleMania_X')]},
  {'n': 'Last Man Standing match', 'rules': 'No pinfalls or submissions; after a wrestler goes down the referee counts to ten.',
   'win': 'The opponent cannot get to their feet before the count of ten.', 'setup': 'No disqualifications; weapons usually legal.', 'origin': 'Also held as Last Woman Standing.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('Royal Rumble', '28 January 2007', 'WWE', 'John Cena (c) vs. Umaga', 'John Cena', 'Last Man Standing match for the WWE Championship; Umaga could not stand before the count of ten; 23:12.', W + 'Royal_Rumble_(2007)')]},
  {'n': '"I Quit" match', 'rules': 'The only way to win is to make the opponent say "I quit" into a microphone held by the referee.',
   'win': 'A spoken surrender.', 'setup': 'No disqualifications in most versions.', 'origin': 'First held in Jim Crockett Promotions (NWA) at Starrcade on 28 November 1985.',
   'src': W + 'I_Quit_match', 'm': [
     M('Over the Limit', '23 May 2010', 'WWE', 'John Cena (c) vs. Batista', 'John Cena, making Batista say "I quit"', '"I Quit" match for the WWE Championship; 20:33.', W + 'Over_the_Limit_(2010)')]},
  {'n': 'Ladder match', 'rules': 'An object such as a title belt, contract or briefcase hangs above the ring; ladders are legal and there are no disqualifications.',
   'win': 'Climbing a ladder and retrieving the object.', 'setup': 'Ladders placed at ringside.', 'origin': 'Stampede Wrestling held the first in September 1972 (Dan Kroffat against Tor Kamata, for a wad of money); the WWF\'s first was Bret Hart against Shawn Michaels in Portland, Maine, on 21 July 1992.',
   'src': W + 'Ladder_match', 'm': [
     M('WrestleMania X', '20 March 1994', 'WWF', 'Razor Ramon (c) vs. Shawn Michaels', 'Razor Ramon, retrieving the championship belts', 'Ladder match for the Undisputed WWF Intercontinental Championship; 18:47.', W + 'WrestleMania_X')]},
  {'n': 'Tables, Ladders, and Chairs match', 'rules': 'A ladder match in which tables and chairs are also legal weapons.',
   'win': 'Retrieving the hanging object.', 'setup': 'Tables, ladders and chairs at ringside.', 'origin': 'The first official TLC match was contested at SummerSlam 2000 by the three teams who had made those weapons famous.',
   'src': W + 'Tables,_ladders,_and_chairs_match', 'm': [
     M('SummerSlam', '27 August 2000', 'WWF', 'Edge and Christian (c) vs. The Dudley Boyz vs. The Hardy Boyz', 'Edge and Christian, retrieving the belts', 'TLC match for the WWF Tag Team Championship; 15:28.', W + 'SummerSlam_(2000)')]},
  {'n': 'Blindfold match', 'rules': 'Both wrestlers wear blindfolds for the whole match.',
   'win': 'Pinfall or submission.', 'setup': 'Standard ring; the crowd often guides the wrestlers.', 'origin': 'A rare novelty stipulation.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania VII', '24 March 1991', 'WWF', 'Jake Roberts vs. Rick Martel', 'Jake Roberts, by pinfall', 'Blindfold match; 8:34.', W + 'WrestleMania_VII')]},
  {'n': 'Custom rules match (Bloodline Rules)', 'rules': 'A one-off set of rules agreed for a feud; Bloodline Rules meant no disqualifications and no count-outs, with interference allowed.',
   'win': 'Pinfall or submission.', 'setup': 'Set by the storyline that leads to it.', 'origin': 'Made possible by the result of the previous night\'s tag match at the same WrestleMania.',
   'src': W + 'WrestleMania_XL', 'm': [
     M('WrestleMania XL, Night 2', '7 April 2024', 'WWE', 'Roman Reigns (c) vs. Cody Rhodes', 'Cody Rhodes, by pinfall', 'Bloodline Rules match for the Undisputed WWE Universal Championship; 33:25.', W + 'WrestleMania_XL')]},
 ]},
 {'id': 'cages', 'name': 'Cages & Enclosures', 'types': [
  {'n': 'Steel cage match', 'rules': 'The ring is surrounded by a steel cage so neither wrestler can leave and no one can interfere.',
   'win': 'Escaping the cage, over the top or through the door, or by pinfall or submission where the promotion allows it.', 'setup': 'A cage of steel mesh or bars around the ring.', 'origin': 'One of the oldest forms of enclosure in professional wrestling.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('SummerSlam', '29 August 1994', 'WWF', 'Bret Hart (c) vs. Owen Hart', 'Bret Hart, escaping the cage', 'Steel Cage match for the WWF Championship between brothers; 32:22.', W + 'SummerSlam_(1994)')]},
  {'n': 'Hell in a Cell', 'rules': 'A roofed cell surrounds the ring and the ringside area; no disqualifications and no count-outs.',
   'win': 'Pinfall or submission.', 'setup': 'A roofed steel structure taller than the ring posts, with a door.', 'origin': 'First held at Badd Blood: In Your House on 5 October 1997 at the Kiel Center in St. Louis.',
   'src': W + 'Hell_in_a_Cell', 'm': [
     M('Badd Blood: In Your House', '5 October 1997', 'WWF', 'Shawn Michaels vs. The Undertaker', 'Shawn Michaels, by pinfall', 'The first Hell in a Cell, for the number-one contendership to the WWF Championship; Kane debuted during it; 30:00.', W + 'Badd_Blood:_In_Your_House')]},
  {'n': 'WarGames', 'rules': 'Two teams in two rings inside one roofed cage; members enter at timed intervals until all are in, then the match can end.',
   'win': 'Submission or surrender (later versions also allow pinfall).', 'setup': 'Two rings side by side under one cage.', 'origin': 'Created by Dusty Rhodes in 1987 for Jim Crockett Promotions; WCW kept it, and WWE revived it in 2017.',
   'src': W + 'WarGames_match', 'm': [
     M('The Great American Bash', '4 July 1987', 'Jim Crockett Promotions (NWA)', 'The Road Warriors (Animal and Hawk), Nikita Koloff, Dusty Rhodes and Paul Ellering vs. The Four Horsemen (Ric Flair, Arn Anderson, Lex Luger, Tully Blanchard and J. J. Dillon)', 'Rhodes\'s team', 'The first WarGames match, at the Omni in Atlanta.', W + 'The_Great_American_Bash_(1987)')]},
  {'n': 'Punjabi Prison', 'rules': 'Two cages of steel-reinforced bamboo, one inside the other; doors on the inner cage open for a short time when asked.',
   'win': 'Escaping both structures.', 'setup': 'A four-sided inner cage inside an eight-sided outer cage.', 'origin': 'Named after Punjab, the home billed for The Great Khali, who devised it.',
   'src': W + 'Punjabi_Prison_match', 'm': [
     M('The Great American Bash', '23 July 2006', 'WWE', 'The Undertaker vs. Big Show', 'The Undertaker, escaping the structure', 'The first Punjabi Prison match; 21:35.', W + 'The_Great_American_Bash_(2006)')]},
  {'n': 'Inferno match', 'rules': 'No pinfalls, submissions or count-outs; the ring is ringed by flames once both wrestlers are in.',
   'win': 'Setting the opponent on fire.', 'setup': 'Gas jets around the ring.', 'origin': 'First held in 1987 in Ponce, Puerto Rico, with gasoline-soaked ropes; the WWF\'s first, with stage pyrotechnics, was at Unforgiven 1998.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('Unforgiven', '26 April 1998', 'WWF', 'The Undertaker vs. Kane', 'The Undertaker, setting Kane on fire', 'Inferno match; 16:00.', W + 'Unforgiven_(1998)')]},
 ]},
 {'id': 'containers', 'name': 'Containers, Cinematic & Rare', 'types': [
  {'n': 'Casket (coffin) match', 'rules': 'A casket stands by the ring; there are no pinfalls.',
   'win': 'Trapping the opponent inside and shutting the lid.', 'setup': 'An open casket at ringside.', 'origin': 'Associated with The Undertaker; WWE\'s first women\'s casket match was on NXT on 29 October 2024 (Tatum Paxley beat Wendy Choo).',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('Survivor Series', '25 November 1992', 'WWF', 'The Undertaker vs. Kamala', 'The Undertaker, putting Kamala in the coffin', 'Listed by the event as a Coffin match; 5:27.', W + 'Survivor_Series_(1992)')]},
  {'n': 'Buried Alive match', 'rules': 'A grave is dug in a mound of soil outside the ring.',
   'win': 'Throwing the opponent into the grave and covering them with dirt.', 'setup': 'A mound of earth beside the ring.', 'origin': 'Introduced at the WWF event named after it.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('In Your House 11: Buried Alive', '20 October 1996', 'WWF', 'The Undertaker vs. Mankind', 'The Undertaker, burying Mankind alive', 'Buried Alive match; 18:25.', W + 'In_Your_House_11:_Buried_Alive')]},
  {'n': 'Ambulance match', 'rules': 'Hardcore rules with no pinfalls, submissions, disqualifications or count-outs.',
   'win': 'Forcing the opponent into the back of an ambulance and closing the doors.', 'setup': 'An ambulance parked near the entrance.', 'origin': 'WWE\'s first was at Survivor Series 2003.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('Survivor Series', '16 November 2003', 'WWE', 'Kane vs. Shane McMahon', 'Kane, shutting Shane inside the ambulance', 'Ambulance match; 13:34.', W + 'Survivor_Series_(2003)')]},
  {'n': 'Dumpster match', 'rules': 'No disqualifications, submissions, count-outs or falls.',
   'win': 'Forcing the opponent into a dumpster and closing the lid.', 'setup': 'A dumpster at ringside.', 'origin': 'A container match first seen in the WWF in the 1990s.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('WrestleMania XIV', '29 March 1998', 'WWF', 'Cactus Jack and Chainsaw Charlie vs. The New Age Outlaws (c)', 'Cactus Jack and Chainsaw Charlie', 'Dumpster match for the WWF Tag Team Championship; 10:01.', W + 'WrestleMania_XIV')]},
  {'n': 'Boiler Room Brawl', 'rules': 'Starts in a boiler room backstage; no disqualifications, falls or count-outs.',
   'win': 'Escaping the boiler room first (in 1996 the winner also had to reach the ring and take Paul Bearer\'s urn).', 'setup': 'A backstage boiler room filmed as a scene.', 'origin': 'The first was at SummerSlam 1996.',
   'src': W + 'Professional_wrestling_match_types', 'm': [
     M('SummerSlam', '18 August 1996', 'WWF', 'Mankind vs. The Undertaker', 'Mankind', 'The first Boiler Room Brawl; 26:40.', W + 'SummerSlam_(1996)')]},
 ]},
]

# Styles: the user's own examples; descriptions written for the museum. `a` = Wikipedia article used for the profile card.
STYLES = [
 {'name': 'Technical', 'd': 'Holds, counters, reversals and submissions; the match is won on the mat with chain wrestling.', 'ex': [{'n': 'Daniel Bryan', 'a': 'Bryan_Danielson'}, {'n': 'Bret Hart', 'a': 'Bret_Hart'}]},
 {'name': 'Brawler', 'd': 'Punches, stomps and fighting all over the arena rather than holds.', 'ex': [{'n': '"Stone Cold" Steve Austin', 'a': 'Stone_Cold_Steve_Austin'}]},
 {'name': 'High-flyer / Luchador', 'd': 'Speed and aerial moves from the ropes; lucha libre adds masks and fast exchanges.', 'ex': [{'n': 'Rey Mysterio', 'a': 'Rey_Mysterio'}, {'n': 'Rob Van Dam', 'a': 'Rob_Van_Dam'}]},
 {'name': 'Powerhouse / Giant', 'd': 'Size and strength: lifts, slams and short, overwhelming matches.', 'ex': [{'n': 'Batista', 'a': ''}, {'n': 'Goldberg', 'a': 'Bill_Goldberg'}, {'n': 'Big Show', 'a': 'Big_Show'}, {'n': 'Omos', 'a': 'Omos'}]},
 {'name': 'Strong style / Shooter', 'd': 'Stiff, realistic striking and legitimate grappling, from Japanese puresu and amateur or MMA backgrounds.', 'ex': [{'n': 'Kenta Kobashi', 'a': 'Kenta_Kobashi'}, {'n': 'Brock Lesnar', 'a': 'Brock_Lesnar'}]},
 {'name': 'All-rounder', 'd': 'Equally at home on the mat, in a brawl or at speed.', 'ex': [{'n': 'Kurt Angle', 'a': 'Kurt_Angle'}]},
 {'name': 'Garbage / Deathmatch', 'd': 'Extreme weapons such as light tubes, barbed wire and thumbtacks; the home of promotions like Combat Zone Wrestling (CZW).', 'ex': [{'n': 'CZW roster', 'a': 'Combat_Zone_Wrestling'}]},
]
