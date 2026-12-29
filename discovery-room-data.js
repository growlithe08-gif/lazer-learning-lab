/* The World Discovery Challenge (Wing 05): cards. Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['is', 'ISO_4217'], ['cap', 'List_of_countries_with_multiple_capitals'], ['bo', 'List_of_countries_and_territories_by_number_of_land_borders'], ['ls', 'Lesotho'], ['ne', 'Natural_Earth'], ['ge', 'GeoGuessr'], ['te', 'Testing_effect']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + s[1].replace(/_/g, ' '), W + s[1]]; }); src.ow = ['Our own tables and research logs', 'countries.html']; delete src.ne; delete src.ge;
  window.LLL_DISCOVERYROOM = { read: '29 December 2026', src: src,
    items: [
      { id: 'fair', name: 'Every country equally often', g: 'rule', cls: 'A full pack of 195', k: 'fair equal probability shuffle', lead: ['The cards are shuffled and dealt to the last one before any country comes round again. Tuvalu has the same chance as China.', 'ow'] },
      { id: 'pts', name: 'Three, two, one', g: 'rule', cls: 'Points', k: 'points hints score', lead: ['Without a hint you get three points. Each hint costs one. A wrong answer costs nothing, but the card comes back.', 'ow te'] },
      { id: 'self', name: 'Only in your browser', g: 'rule', cls: 'What is stored', k: 'privacy local storage export import', lead: ['Your cards stay on this device. You can save them as a file and carry on elsewhere.'] },
      { id: 'twin', name: 'More than one capital', g: 'tip', cls: 'South Africa and Bolivia', k: 'capital split pretoria cape town bloemfontein la paz sucre', lead: ['South Africa shares its capital out among three cities. Bolivia has Sucre in its constitution, while the government sits in La Paz. Our cards name all of them.', 'cap ow'] },
      { id: 'cur', name: 'Three letters for money', g: 'tip', cls: 'Currency codes', k: 'iso 4217 currency code euro franc', lead: ['The first two letters are mostly the country, the third the money: JPY is Japan’s yen. With the euro or the CFA franc that does not help you, for many share them.', 'is'] },
      { id: 'tri', name: 'Who lies in between?', g: 'tip', cls: 'Neighbours', k: 'neighbours triangulation border', lead: ['Two neighbours are often enough to find a country on the map. With three there is mostly only one left.', 'bo'] },
      { id: 'one', name: 'Only one neighbour', g: 'tip', cls: 'Lesotho and others', k: 'single neighbour lesotho san marino vatican', lead: ['Lesotho has only South Africa round about, San Marino and Vatican City only Italy.', 'bo ls'] },
      { id: 'tiny', name: 'Too small to see', g: 'tip', cls: 'The smallest countries', k: 'microstate outline tiny', lead: ['An outline of Nauru looks like any old blot. With the smallest ones we therefore show the neighbourhood and a ring round the place.', 'ow'] }],
    people: [], history: [], debates: [] };
})();
