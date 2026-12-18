// Why each 2026 Formula 1 driver races with their numbers. Researched October 2026 (sources: Wikipedia "List of Formula One driver numbers" and 2000-2013 season articles; formula1.com "From childhood number plates to karting titles - why each driver picked their F1 race number" and "7 iconic driver numbers in F1"; PlanetF1 "F1 driver numbers explained" (2026); Gulf News on Verstappen's #3; The Race; gpracingstats.com 2012 standings; ESPN, Flashscore, Bluewin and PlanetF1 reports on 2023-24 stand-in drives).
const F1_NUMBER_REASONS = {
  "Antonio Giovinazzi": {
    "summary": "Permanent career numbers began in 2014 (before that, numbers followed the previous season's championship order). Giovinazzi chose #99, avoiding #13, which is not allocated, and #17, which was retired.",
    "numbers": [
      {"num": "99", "why": "It is the number he used when he won the 2006 Italian karting championship, so he kept it as his permanent F1 number."}
    ]
  },
  "Lando Norris": {
    "summary": "Norris raced with #4 from his 2019 debut, then swapped to #1 for 2026 after winning the 2025 world championship.",
    "numbers": [
      {"num": "4", "why": "He wanted #11 or #31 but both were taken, so he picked 4 because it fitted nicely into his personal logo."},
      {"num": "1", "why": "He is the reigning 2025 world champion, so he chose to race with #1 in 2026. It is optional: Hamilton kept #44 after his titles."}
    ]
  },
  "Oscar Piastri": {
    "summary": "Piastri has used #81 since his 2023 debut, a number that grew out of a kart-shop mix-up.",
    "numbers": [
      {"num": "81", "why": "The kart shop only had 1s in stock, so he ran #11; when 11 was taken at a later event he changed the first digit to 8."}
    ]
  },
  "George Russell": {
    "summary": "Russell has carried #63 throughout his F1 career because it is a family number.",
    "numbers": [
      {"num": "63", "why": "It was his older brother Benjy's karting number, so it became the Russell family number."}
    ]
  },
  "Kimi Antonelli": {
    "summary": "Antonelli races with #12 as a nod to his idol Ayrton Senna.",
    "numbers": [
      {"num": "12", "why": "His idol Ayrton Senna raced with #12 early in his F1 career, and Antonelli has used it since Formula 4."}
    ]
  },
  "Max Verstappen": {
    "summary": "Verstappen used #33 from 2015, ran #1 as champion from 2022 to 2025, and switched to his favourite number 3 for 2026.",
    "numbers": [
      {"num": "33", "why": "He wanted #3 but Daniel Ricciardo already had it, so he chose 33 to add double the luck."},
      {"num": "1", "why": "As reigning world champion he raced with #1 from 2022 to 2025 after winning four titles in a row."},
      {"num": "3", "why": "After losing #1 to Norris, he took his favourite number 3, freed up by the retired Ricciardo, under a new 2026 rule allowing number changes."}
    ]
  },
  "Isack Hadjar": {
    "summary": "Hadjar races with #6, the number he used in karting.",
    "numbers": [
      {"num": "6", "why": "He used #6 in his karting days and shared a childhood photo of it on his kart."}
    ]
  },
  "Charles Leclerc": {
    "summary": "Leclerc has used #16 since his 2018 debut, linked to both his favourite number and his birthday.",
    "numbers": [
      {"num": "16", "why": "He wanted 7 or 10 but could not have them; 1 + 6 makes 7, and he was born on 16 October."}
    ]
  },
  "Lewis Hamilton": {
    "summary": "Hamilton raced with team-allocated numbers (and #1 as champion) until 2013, then chose #44 from his karting childhood.",
    "numbers": [
      {"num": "2", "why": "Pre-2014 rule: the reigning champion's team took #1 and #2, and his teammate held #1 both times: Fernando Alonso (2006 champion) in 2007, Jenson Button (2009 champion) in 2010."},
      {"num": "22", "why": "Pre-2014 numbers followed constructors' order; McLaren lost all its 2007 points in the spying scandal, so it was numbered last for 2008."},
      {"num": "1", "why": "He carried #1 in 2009 as the reigning world champion after winning the 2008 title."},
      {"num": "3", "why": "Pre-2014 allocation: McLaren finished second in the 2010 constructors' championship, so its drivers got #3 and #4; Red Bull's Sebastian Vettel held #1."},
      {"num": "4", "why": "Pre-2014 allocation: McLaren were second in the 2011 constructors' championship, so teammate Jenson Button took #3 and Hamilton #4."},
      {"num": "10", "why": "Pre-2014 allocation: Mercedes finished fifth in the 2012 constructors' championship, so teammate Nico Rosberg got #9 and Hamilton #10."},
      {"num": "44", "why": "At age eight his dad entered his first kart race with the number from their car plate, F44. He has kept it ever since, even after his titles, rather than take #1."}
    ]
  },
  "Alexander Albon": {
    "summary": "Albon has used #23 throughout his F1 career, halving the karting number he ran in tribute to Valentino Rossi.",
    "numbers": [
      {"num": "23", "why": "He raced #46 in karting as a tribute to Valentino Rossi and halved it for F1; his birthday is also 23 March."}
    ]
  },
  "Carlos Sainz Jr.": {
    "summary": "Sainz has raced with #55 since his 2015 debut, a doubled version of the number he really wanted.",
    "numbers": [
      {"num": "55", "why": "He wanted #5 but Sebastian Vettel had it, so he doubled it; he also says each S in his name looks like a 5."}
    ]
  },
  "Liam Lawson": {
    "summary": "Lawson wore a temporary #40 as a 2023 stand-in, then chose #30 as his permanent number.",
    "numbers": [
      {"num": "40", "why": "A temporary number he used for five races in 2023 as reserve driver standing in for the injured Daniel Ricciardo at AlphaTauri."},
      {"num": "30", "why": "He picked #30 because his karting mentor, who became his idol, raced with that number."}
    ]
  },
  "Arvid Lindblad": {
    "summary": "Rookie Lindblad chose #41, a number never raced before in F1, for 2026.",
    "numbers": [
      {"num": "41", "why": "Offered 41, 45 or 51, he picked 41 for its marketing appeal and because it looks like his initials, AL."}
    ]
  },
  "Fernando Alonso": {
    "summary": "Alonso raced with team-allocated numbers and #1 as champion until 2013, then chose #14 from his karting world title.",
    "numbers": [
      {"num": "21", "why": "Pre-2014 allocation: Minardi finished tenth in the 2000 constructors' championship, so its 2001 cars were #20 and #21."},
      {"num": "8", "why": "Pre-2014 allocation: Renault were fourth in 2002 and 2003 (teammate Jarno Trulli #7), and Ferrari fourth in 2009 (Felipe Massa #7)."},
      {"num": "5", "why": "Pre-2014 allocation: Renault were third in 2004 and 2007, and Ferrari third in 2010 and 2011, giving the team #5 and #6."},
      {"num": "1", "why": "He carried #1 in 2006 and 2007 as reigning world champion after winning the 2005 and 2006 titles."},
      {"num": "7", "why": "Pre-2014 allocation: Renault finished fourth in the 2008 constructors' championship, so its 2009 drivers got #7 and #8."},
      {"num": "3", "why": "Pre-2014 allocation: Ferrari finished second in the 2012 constructors' championship, so Alonso got #3 behind Red Bull's #1 and #2."},
      {"num": "14", "why": "He won a karting world title aged 14, on 14 July, driving a kart numbered 14."}
    ]
  },
  "Lance Stroll": {
    "summary": "Stroll has raced with #18 since 2017 because of his junior championship wins.",
    "numbers": [
      {"num": "18", "why": "He won his Formula 4 and Formula 3 championships with #18, so he kept it as a lucky number."}
    ]
  },
  "Esteban Ocon": {
    "summary": "Ocon has used #31 since 2016, the number from his best karting year.",
    "numbers": [
      {"num": "31", "why": "He raced #31 when he won the 2007 French karting championship, his most successful junior season."}
    ]
  },
  "Oliver Bearman": {
    "summary": "Bearman wore temporary numbers as a 2024 stand-in for Ferrari and Haas, then took his family number #87 full time.",
    "numbers": [
      {"num": "38", "why": "A temporary number for his 2024 Saudi Arabian GP debut as Ferrari reserve, replacing Carlos Sainz who had appendicitis."},
      {"num": "50", "why": "A temporary number for his 2024 Haas stand-in drives, replacing Kevin Magnussen when banned in Baku and when ill in Brazil."},
      {"num": "87", "why": "His dad raced with #87, it links to family birthdays, and he has used it since he started racing."}
    ]
  },
  "Nico Hülkenberg": {
    "summary": "Hülkenberg raced with team-allocated numbers until 2013, then chose #27 based on his birthday.",
    "numbers": [
      {"num": "10", "why": "Pre-2014 allocation by Williams's 2009 constructors' position; teammate Rubens Barrichello took #9 and Hülkenberg #10."},
      {"num": "12", "why": "Pre-2014 allocation: Force India finished sixth in the 2011 constructors' championship, so teammate Paul di Resta got #11 and Hülkenberg #12."},
      {"num": "11", "why": "Pre-2014 allocation: Sauber finished sixth in the 2012 constructors' championship, giving Hülkenberg #11 and teammate Esteban Gutiérrez #12."},
      {"num": "27", "why": "His birthday is 19 August, and adding the day and month together (19 + 8) makes 27."}
    ]
  },
  "Gabriel Bortoleto": {
    "summary": "Bortoleto took #5, once Sebastian Vettel's number, when he joined F1 in 2025.",
    "numbers": [
      {"num": "5", "why": "He won the 2022 Formula 3 title with #5 as a rookie, and it comes from the #85 he used in karting."}
    ]
  },
  "Pierre Gasly": {
    "summary": "Gasly has used #10 since 2017, a number tied to junior success and a football hero.",
    "numbers": [
      {"num": "10", "why": "He won the 2013 Formula Renault Eurocup with #10 and admires Zinedine Zidane, who wore 10 for France."}
    ]
  },
  "Franco Colapinto": {
    "summary": "Colapinto has raced with #43 since his 2024 debut, a number from his junior career and family.",
    "numbers": [
      {"num": "43", "why": "He used #43 in karting, Formula 4 and Toyota Racing Series, and it was also his father's number."}
    ]
  },
  "Sergio Pérez": {
    "summary": "Pérez raced with team-allocated numbers until 2013, then chose #11 after a childhood football hero.",
    "numbers": [
      {"num": "17", "why": "Pre-2014 allocation: Sauber finished eighth in the 2010 constructors' championship, so teammate Kamui Kobayashi got #16 and Pérez #17."},
      {"num": "15", "why": "Pre-2014 allocation: Sauber finished seventh in the 2011 constructors' championship, so Kobayashi got #14 and Pérez #15."},
      {"num": "6", "why": "Pre-2014 allocation: McLaren finished third in the 2012 constructors' championship, so teammate Jenson Button got #5 and Pérez #6."},
      {"num": "11", "why": "He picked #11 as a child after his football hero Iván Zamorano, who wore it for Club América."}
    ]
  },
  "Valtteri Bottas": {
    "summary": "Bottas had a team-allocated number as a 2013 rookie, then chose #77 simply because he liked it.",
    "numbers": [
      {"num": "17", "why": "Pre-2014 allocation: Williams finished eighth in the 2012 constructors' championship, so teammate Pastor Maldonado got #16 and Bottas #17."},
      {"num": "77", "why": "He first thought of #7 but preferred 77, simply because he liked the number."}
    ]
  }
};
