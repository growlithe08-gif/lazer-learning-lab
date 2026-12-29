/* Global Breadth (Wing 05): the cards of the hall. The counts come from balance-data.js, made from the museum's own collections. Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['ge', 'United_Nations_geoscheme'], ['di', 'National_dish'], ['mi', 'Michelin_Guide'], ['bi', 'Biodiversity'], ['me', 'Middle_East'], ['wa', 'Western_Asia'], ['tc', 'List_of_transcontinental_countries'], ['fo', 'Taphonomy']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + s[1].replace(/_/g, ' '), W + s[1]]; });
  src.ow = ['Counted from our own collections on 29 December 2026', 'countries.html'];
  window.LLL_BREADTHROOM = {
    read: '29 December 2026', src: src,
    items: [
      { id: 'same', name: 'Where we are fair', g: 'own', cls: '195 logs', k: 'countries logs equal 195', lead: ['Every country has one research log, whether 1,400 million people live there or 800. Here the scales hang level, if you count by country.', 'ow'] },
      { id: 'bones', name: 'Where the bones are', g: 'own', cls: '269 fossils', k: 'fossils sites america empty', lead: ['Two in five of our fossils come from the Americas. For 156 countries we have none at all.', 'ow'], how: [['That does not mean that nothing lived there. It says where rock lies bare, where people dug, and which finds we knew of.', 'fo']] },
      { id: 'beasts', name: 'Where the animals are', g: 'own', cls: '2,226 with a range', k: 'animals ranges species', lead: ['Here Africa and Asia weigh most, as they do in life. But for a good number of small island states our list is empty.', 'ow'], how: [['An animal counts in every country that its range names.', 'ow']] },
      { id: 'stars', name: 'Where no star shines', g: 'own', cls: 'Restaurants', k: 'michelin restaurants africa none guide', lead: ['The guide we took over has no restaurant in the whole of Africa. People cook well there all the same.', 'ow'], how: [['A guide lists only the places its testers travel to.', 'mi']] },
      { id: 'dish', name: 'No dish for Vietnam?', g: 'own', cls: 'National dishes', k: 'national dish vietnam missing list', lead: ['The list we used has no entry for Vietnam, and none for Mozambique. That says something about the list, not about the kitchens.', 'ow di'] },
      { id: 'region', name: 'Five regions, 22 parts', g: 'how', cls: 'The scheme of the United Nations', k: 'm49 geoscheme region subregion', lead: ['Made for tables, not for politics. The United Nations itself says that it means nothing beyond that.', 'ge'] },
      { id: 'west', name: 'Middle of what?', g: 'how', cls: 'Middle East or Western Asia', k: 'middle east western asia eurocentric name', lead: ['The name Middle East comes from people who looked at the map from Europe. In the tables of the United Nations most of it is Western Asia.', 'me wa'] },
      { id: 'both', name: 'In two places at once', g: 'how', cls: 'Turkey, Russia, Egypt', k: 'transcontinental turkey russia egypt', lead: ['Some countries lie on two continents. In a table each can stand only once, so somebody has to decide.', 'tc'] },
      { id: 'per', name: 'Three ways to be fair', g: 'how', cls: 'By country, by head, by land', k: 'per capita per area normalise', lead: ['Asia is home to well over half of all people. By head it is therefore still short of almost everything here. By country it looks quite different.', 'ow'] }],
    people: [], history: [],
    debates: [['Should every region get the same space?', 'Yes. Otherwise those who already have much always get more.', 'ow', 'Not everywhere. Where more animals live, more may be told of them. But we must say why the scales hang askew.', 'ow']]
  };
})();
