/* Highest and Lowest Points (Wing 05). Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['el', 'List_of_elevation_extremes_by_country'], ['ev', 'Mount_Everest'], ['ds', 'Dead_Sea'], ['la', 'Lake_Assal_(Djibouti)'], ['qa', 'Qattara_Depression'], ['tp', 'Turpan_Depression'], ['lc', 'Laguna_del_Carb%C3%B3n'], ['mv', 'Maldives'], ['ls', 'Lesotho'], ['pr', 'Topographic_prominence']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + decodeURIComponent(s[1]).replace(/_/g, ' '), W + s[1]]; });
  window.LLL_HEIGHTROOM = { read: '29 December 2026', src: src,
    items: [
      { id: 'span', name: 'Nine kilometres in one country', g: 'top', cls: 'China', k: 'china largest span everest ayding turpan', lead: ['From Lake Ayding, 154 metres below the sea, to the top of Mount Everest: that is 9,003 metres of difference, more than anywhere else.', 'el tp'] },
      { id: 'everest', name: 'Shared at the top', g: 'top', cls: 'Mount Everest', k: 'everest nepal china border summit', lead: ['The border between Nepal and China runs across the summit. So both have the same highest point: 8,848.86 metres.', 'ev'] },
      { id: 'low', name: 'The lowest shore', g: 'low', cls: 'The Dead Sea', k: 'dead sea lowest point shore falling', lead: ['439 metres below the oceans, and falling by about a metre a year. The water that should run in is used before it gets there.', 'ds'], rows: [['1930', '390 m below', 'ds'], ['2025', '439 m below', 'ds']] },
      { id: 'assal', name: 'White rim, blue water', g: 'low', cls: 'Lake Assal, Djibouti', k: 'lake assal djibouti salt lowest africa', lead: ['155 metres below the sea and very salty: the lowest place in Africa.', 'la'] },
      { id: 'qatt', name: 'A hollow in the desert', g: 'low', cls: 'Qattara, Egypt', k: 'qattara depression egypt', lead: ['133 metres deep and larger than some countries. Nobody had measured it before 1917.', 'qa'] },
      { id: 'carb', name: 'The lowest in the Americas', g: 'low', cls: 'Laguna del Carbón, Argentina', k: 'laguna del carbon patagonia argentina', lead: ['A salt lake in Patagonia, 105 metres below the sea, only some fifty kilometres from the coast.', 'lc'] },
      { id: 'flat', name: 'Hardly higher than a house', g: 'flat', cls: 'Maldives and Tuvalu', k: 'maldives tuvalu flattest lowest highest point', lead: ['The highest point of the Maldives lies at about five metres, or at 2.4 if you count only what nature made. In Tuvalu it is a few metres, too.', 'el mv'] },
      { id: 'high', name: 'Its lowest is high up', g: 'flat', cls: 'Lesotho', k: 'lesotho highest lowest point 1400', lead: ['The lowest point of Lesotho lies at 1,400 metres. No other country starts so high.', 'el ls'] },
      { id: 'prom', name: 'High, but only a bump', g: 'top', cls: 'Prominence', k: 'prominence key col south summit k2', lead: ['Everest has a second peak of 8,749 metres. You have to go down only 11 metres in between. So it does not count as a mountain of its own.', 'pr'] }],
    people: [], history: [],
    debates: [['How high is the highest point of Tuvalu?', 'About 7 metres, says the table of heights.', 'el', '5 metres, says the text above the same table. On sand that waves move about, both may once have been right.', 'el']] };
})();
