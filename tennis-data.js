/* Tennis room data: the four Grand Slam tournaments and Grand Slam singles titles by player, through the 2026 US Open.
   Sources checked in the T8ay pass: the tournaments' own histories as summarised on Wikipedia (Australian Open, French Open, Wimbledon Championships, US Open),
   and the 2022-2026 champion tables on landoftennis.com. Player totals are Grand Slam singles titles; ranking weeks, match records and
   head-to-head match results are not held here and show "Not yet sourced". */
window.LLL_TENNIS = {
  asOf: '2026 US Open',
  /* Checked 1 Dec 2026: atptour.com (ATP Finals result, year-end No. 1), wtatennis.com (year-end top 10), Times Live/AP (WTA Finals). ATP year-end ranks below No. 1 are Not yet sourced. */
  yearEnd2026: { atpFinals: ['Carlos Alcaraz', 'Alexander Zverev', '6-2, 7-6(7)', 'Turin'], wtaFinals: ['Mirra Andreeva', 'Elina Svitolina', '7-5, 6-3', 'Riyadh'], atpNo1: 'Alexander Zverev', wtaTop10: ['Elena Rybakina','Mirra Andreeva','Aryna Sabalenka','Coco Gauff','Jessica Pegula','Elina Svitolina','Linda Nosková','Karolína Muchová','Iga Świątek','Marta Kostyuk'] },
  slams: [
    { id: 'ao', name: 'Australian Open', city: 'Melbourne, Australia', founded: 1905, foundedNote: 'Began as the Australasian Championships (renamed Australian Championships in 1927 and Australian Open in 1969).',
      surface: 'Hard court', surfaceNote: 'Grass until 1987, Rebound Ace 1988–2007, Plexicushion 2008–2019, GreenSet since 2020.', venue: 'Melbourne Park (since 1988)',
      menLeader: 'Novak Djokovic, 10 titles (all-time and Open Era)', womenLeader: 'Margaret Court, 11 titles (Serena Williams holds the Open Era record with 7)',
      champ2026: ['Carlos Alcaraz', 'Elena Rybakina'] },
    { id: 'rg', name: 'French Open (Roland Garros)', city: 'Paris, France', founded: 1891, foundedNote: 'Opened to international amateur players in 1925, when it also became a major.',
      surface: 'Clay', surfaceNote: 'Outdoor red clay.', venue: 'Stade Roland Garros (since 1928)',
      menLeader: 'Rafael Nadal, 14 titles', womenLeader: 'Chris Evert, 7 titles',
      champ2026: ['Alexander Zverev', 'Mirra Andreeva'] },
    { id: 'wim', name: 'Wimbledon', city: 'London, England', founded: 1877, foundedNote: 'The oldest of the four.',
      surface: 'Grass', surfaceNote: 'Outdoor grass courts.', venue: 'All England Lawn Tennis and Croquet Club, Church Road (since 1922)',
      menLeader: 'Roger Federer, 8 titles in the Open Era (William Renshaw won 7 in the amateur era)', womenLeader: 'Martina Navratilova, 9 titles in the Open Era (Helen Wills won 8 in the amateur era)',
      champ2026: ['Jannik Sinner', 'Linda Nosková'] },
    { id: 'uso', name: 'US Open', city: 'New York, United States', founded: 1881, foundedNote: 'First held at Newport, Rhode Island, as the U.S. National Championships.',
      surface: 'Hard court', surfaceNote: 'Grass 1881–1974, clay 1975–1977, hard since 1978 (Laykold since 2020).', venue: 'USTA Billie Jean King National Tennis Center, Flushing Meadows (since 1978)',
      menLeader: '7 titles all-time (Richard Sears, William Larned, Bill Tilden); 5 in the Open Era (Jimmy Connors, Pete Sampras, Roger Federer)', womenLeader: 'Molla Mallory, 8 titles all-time; Chris Evert and Serena Williams hold the Open Era record with 6',
      champ2026: ['Alexander Zverev', 'Elena Rybakina'] }
  ],
  /* [name, tour, country, AO, RG, Wimbledon, USO] */
  players: [
    ['Novak Djokovic', 'Men', 'Serbia', 10, 3, 7, 4], ['Rafael Nadal', 'Men', 'Spain', 2, 14, 2, 4], ['Roger Federer', 'Men', 'Switzerland', 6, 1, 8, 5],
    ['Pete Sampras', 'Men', 'United States', 2, 0, 7, 5], ['Roy Emerson', 'Men', 'Australia', 6, 2, 2, 2], ['Rod Laver', 'Men', 'Australia', 3, 2, 4, 2],
    ['Björn Borg', 'Men', 'Sweden', 0, 6, 5, 0], ['Bill Tilden', 'Men', 'United States', 0, 0, 3, 7], ['Andre Agassi', 'Men', 'United States', 4, 1, 1, 2],
    ['Andy Murray', 'Men', 'United Kingdom', 0, 0, 2, 1], ['Carlos Alcaraz', 'Men', 'Spain', 1, 2, 2, 2], ['Jannik Sinner', 'Men', 'Italy', 2, 0, 2, 1], ['Alexander Zverev', 'Men', 'Germany', 0, 1, 0, 1],
    ['Margaret Court', 'Women', 'Australia', 11, 5, 3, 5], ['Serena Williams', 'Women', 'United States', 7, 3, 7, 6], ['Steffi Graf', 'Women', 'Germany', 4, 6, 7, 5],
    ['Helen Wills Moody', 'Women', 'United States', 0, 4, 8, 7], ['Martina Navratilova', 'Women', 'United States', 3, 2, 9, 4], ['Chris Evert', 'Women', 'United States', 2, 7, 3, 6],
    ['Billie Jean King', 'Women', 'United States', 1, 1, 6, 4], ['Monica Seles', 'Women', 'Yugoslavia / United States', 4, 3, 0, 2], ['Venus Williams', 'Women', 'United States', 0, 0, 5, 2],
    ['Iga Świątek', 'Women', 'Poland', 0, 4, 1, 1], ['Aryna Sabalenka', 'Women', 'Belarus', 2, 0, 0, 2], ['Naomi Osaka', 'Women', 'Japan', 2, 0, 0, 2], ['Elena Rybakina', 'Women', 'Kazakhstan', 1, 0, 1, 1], ['Mirra Andreeva', 'Women', 'Russia', 0, 1, 0, 0], ['Linda Nosková', 'Women', 'Czech Republic', 0, 0, 1, 0]
  ]
};
