/* 2026 status aligned through Abu Dhabi GP (round 23 / 23), 6 Dec 2026 (points/standings only). Rebuild Progress 5. Team Summary wins and podiums: Formula1.com, snapshot after Singapore GP, 11 Oct 2026. Source URL per team. */
const F1_TEAMS = [
  {
    "id": "mclaren",
    "name": "McLaren",
    "drivers": [
      "Lando Norris",
      "Oscar Piastri"
    ],
    "principal": "Andrea Stella",
    "titleSponsor": "Mastercard",
    "sponsorSource": "https://www.mclaren.com/racing/formula-1/2025/mastercard-official-naming-partner-mclaren-formula-1-team-from-2026/",
    "sponsors": [
      "OKX",
      "Google",
      "Google Cloud",
      "Chrome",
      "DP World",
      "Dell Technologies",
      "Etihad Airways",
      "PUMA",
      "Monster Energy",
      "Richard Mille",
      "Hilton",
      "Jack Daniel’s",
      "DeWalt",
      "Alpinestars",
      "Deloitte",
      "Salesforce",
      "Smartsheet",
      "Alteryx",
      "Workday",
      "FxPro",
      "Cisco"
    ],
    "reserve": [
      "Leonardo Fornaroli",
      "Pato O’Ward"
    ],
    "wins": 206,
    "podiums": 452,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/mclaren"
  },
  {
    "id": "mercedes",
    "name": "Mercedes",
    "drivers": [
      "George Russell",
      "Kimi Antonelli"
    ],
    "principal": "Toto Wolff",
    "titleSponsor": "Petronas",
    "sponsorSource": "https://www.formula1.com/en/teams/mercedes",
    "sponsors": [
      "INEOS",
      "adidas",
      "UBS",
      "Qualcomm",
      "CrowdStrike"
    ],
    "reserve": [
      "Frederik Vesti"
    ],
    "wins": 134,
    "podiums": 220,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/mercedes"
  },
  {
    "id": "red-bull",
    "name": "Red Bull Racing",
    "drivers": [
      "Max Verstappen",
      "Isack Hadjar"
    ],
    "principal": "Laurent Mekies",
    "titleSponsor": "Oracle",
    "sponsorSource": "https://www.formula1.com/en/teams/red-bull-racing",
    "sponsors": [
      "Mobil 1",
      "TAG Heuer",
      "PUMA",
      "Visa"
    ],
    "reserve": [
      "Yuki Tsunoda"
    ],
    "wins": 133,
    "podiums": 247,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/red-bull-racing"
  },
  {
    "id": "ferrari",
    "name": "Ferrari",
    "drivers": [
      "Charles Leclerc",
      "Lewis Hamilton"
    ],
    "principal": "Frédéric Vasseur",
    "titleSponsor": "HP",
    "sponsorSource": "https://www.formula1.com/en/teams/ferrari",
    "sponsors": [
      "Shell",
      "Puma",
      "UniCredit",
      "Richard Mille"
    ],
    "reserve": [
      "Antonio Giovinazzi"
    ],
    "wins": 251,
    "podiums": 651,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/ferrari"
  },
  {
    "id": "williams",
    "name": "Williams",
    "drivers": [
      "Alexander Albon",
      "Carlos Sainz"
    ],
    "principal": "James Vowles",
    "titleSponsor": "Atlassian",
    "sponsorSource": "https://www.formula1.com/en/teams/williams",
    "sponsors": [
      "Gulf",
      "Duracell",
      "Kraken"
    ],
    "reserve": [
      "Luke Browning"
    ],
    "wins": 114,
    "podiums": 245,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/williams"
  },
  {
    "id": "racing-bulls",
    "name": "Racing Bulls",
    "drivers": [
      "Liam Lawson",
      "Arvid Lindblad"
    ],
    "principal": "Alan Permane",
    "titleSponsor": "Visa Cash App",
    "sponsorSource": "https://www.formula1.com/en/teams/racing-bulls",
    "sponsors": [
      "Hugo",
      "PUMA"
    ],
    "reserve": [
      "Yuki Tsunoda",
      "Ayumu Iwasa"
    ],
    "wins": 2,
    "podiums": 6,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/racing-bulls"
  },
  {
    "id": "aston-martin",
    "name": "Aston Martin",
    "drivers": [
      "Fernando Alonso",
      "Lance Stroll"
    ],
    "principal": "Adrian Newey",
    "titleSponsor": "Aramco",
    "sponsorSource": "https://www.formula1.com/en/teams/aston-martin",
    "sponsors": [
      "Cognizant",
      "Valvoline",
      "Boss"
    ],
    "reserve": [
      "Jak Crawford",
      "Stoffel Vandoorne"
    ],
    "wins": 1,
    "podiums": 12,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/aston-martin"
  },
  {
    "id": "haas",
    "name": "Haas",
    "drivers": [
      "Esteban Ocon",
      "Oliver Bearman"
    ],
    "principal": "Ayao Komatsu",
    "titleSponsor": "Toyota Gazoo Racing",
    "sponsorSource": "https://www.formula1.com/en/teams/haas",
    "sponsors": [
      "Haas Automation",
      "MoneyGram"
    ],
    "reserve": [
      "Jack Doohan",
      "Ryo Hirakawa"
    ],
    "wins": 0,
    "podiums": 0,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/haas"
  },
  {
    "id": "audi",
    "name": "Audi",
    "drivers": [
      "Nico Hülkenberg",
      "Gabriel Bortoleto"
    ],
    "principal": "Mattia Binotto (Head of Audi F1 project and Team Principal); Allan McNish (Racing Director)",
    "titleSponsor": "Revolut",
    "sponsorSource": "https://www.formula1.com/en/teams/audi",
    "sponsors": [
      "bp",
      "Castrol",
      "adidas"
    ],
    "reserve": [],
    "wins": 0,
    "podiums": 0,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/audi"
  },
  {
    "id": "alpine",
    "name": "Alpine",
    "drivers": [
      "Pierre Gasly",
      "Franco Colapinto"
    ],
    "principal": "Flavio Briatore (Executive Advisor, in charge of the team since Oliver Oakes left in May 2025); Steve Nielsen (Managing Director, runs day-to-day operations and reports to Briatore)",
    "titleSponsor": "BWT",
    "sponsorSource": "https://www.formula1.com/en/teams/alpine",
    "sponsors": [
      "Eni",
      "H. Moser & Cie."
    ],
    "reserve": [
      "Paul Aron",
      "Kush Maini"
    ],
    "wins": 21,
    "podiums": 60,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/alpine"
  },
  {
    "id": "cadillac",
    "name": "Cadillac",
    "drivers": [
      "Sergio Pérez",
      "Valtteri Bottas"
    ],
    "principal": "Marcin Budkowski",
    "titleSponsor": "",
    "sponsors": ["TWG AI", "3M", "Claro", "Core Scientific", "IFS", "Tenneco", "Tommy Hilfiger", "Pirelli"],
    "sponsorSource": "https://www.cadillacf1team.com/partners",
    "titleSponsorStatus": "No title sponsor confirmed in reviewed 2026 sources",
    "reserve": [
      "Zhou Guanyu"
    ],
    "wins": 0,
    "podiums": 0,
    "statsScope": "Formula1.com Team Summary; its historical constructor lineage may include predecessor names",
    "statsStatus": "Verified snapshot after the 2026 Singapore Grand Prix (11 October 2026); not automatically updated",
    "statsSource": "https://www.formula1.com/en/teams/cadillac"
  }
];
