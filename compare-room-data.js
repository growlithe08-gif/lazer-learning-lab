/* The Atlas Comparison Lab (Wing 05). Read on 29 December 2026; the tables behind atlas-data.js on 22 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['co', 'Coastline_paradox'], ['ar', 'List_of_countries_and_dependencies_by_area'], ['ri', 'Lewis_Fry_Richardson'], ['ma', 'Benoit_Mandelbrot'], ['po', 'List_of_countries_and_dependencies_by_population'], ['gd', 'List_of_countries_by_GDP_(nominal)'], ['pp', 'Purchasing_power_parity'], ['el', 'List_of_elevation_extremes_by_country'], ['we', 'Web_Mercator_projection']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + s[1].replace(/_/g, ' '), W + s[1]]; });
  src.at = ['Our own tables of borders, capitals, heights and time zones', 'world-land-borders.html'];
  window.LLL_COMPAREROOM = {
    read: '29 December 2026', src: src,
    items: [
      { id: 'coast', name: 'How long is a coast?', g: 'mea', cls: 'A question without an answer', k: 'coastline paradox richardson mandelbrot fractal britain', lead: ['Measure with a long ruler, and you skip the bays. Take a shorter one, and the coast grows. It never stops growing.', 'co'], rows: [['Britain, in steps of 100 km', 'about 2,800 km', 'co'], ['In steps of 50 km', 'about 3,400 km', 'co']], how: [['Portugal and Spain once gave different lengths for their common border: 987 and 1,214 kilometres.', 'co']] },
      { id: 'area', name: 'Land or land and water?', g: 'mea', cls: 'Area', k: 'area inland water land total', lead: ['With lakes or without? Some countries change places in the list, depending on what is counted.', 'ar'], how: [['Our numbers are the total, lakes and rivers included, as far as the source gives that.']] },
      { id: 'people', name: 'People are rounded', g: 'mea', cls: 'Population', k: 'population estimate census', lead: ['Nobody can count a country in one night. Between two censuses it is estimated, and that is why we round.', 'po'] },
      { id: 'money', name: 'What a number of money hides', g: 'mea', cls: 'Economic output', k: 'gdp nominal ppp purchasing power', lead: ['Turned into dollars, the same thing can seem much dearer in one country than in another. For everyday life there is a second way of reckoning, by what money can buy.', 'pp'], how: [['The old desk below fetches both from the World Bank when you are online.']] },
      { id: 'high', name: 'From the bottom to the top', g: 'mea', cls: 'Heights', k: 'highest lowest point elevation', lead: ['A two-storey house would look down on the highest point of Tuvalu. From that of Nepal you look down on everything.', 'el at'] },
      { id: 'size', name: 'Same scale, or it is a lie', g: 'fair', cls: 'Why the light table', k: 'same scale overlay light table web mercator', lead: ['On the map in your phone countries near the poles look far too large. Here both lie on the table with their true area.', 'we'] },
      { id: 'better', name: 'Larger is not better', g: 'fair', cls: 'What the star means', k: 'fair comparison star higher neutral', lead: ['A star marks the larger number. It does not say that a country is better, more beautiful or more important.'] },
      { id: 'pairs', name: 'Pairs worth a look', g: 'fair', cls: 'To begin with', k: 'pairs ideas chile norway bangladesh iceland', lead: ['Chile and Norway: two long, thin coasts. Bangladesh and Iceland: one crowded, one almost empty. Lesotho and Switzerland: both high up, neither with a sea.', 'at'] }],
    people: [
      { name: 'Benoit Mandelbrot', role: 'Mathematician, how long is the coast of Britain?', life: '1924–2010', s: 'ma', text: 'Born in Warsaw.' },
      { name: 'Lewis Fry Richardson', role: 'Physicist, measured borders with dividers', life: '1881–1953', s: 'ri', text: 'Born in Newcastle upon Tyne.' }],
    history: [['1967', 'Benoit Mandelbrot asks how long the coast of Britain is.', 'co']],
    debates: [['Should one compare countries at all?', 'Yes. Only beside another number does a number begin to speak.', 'at', 'With care. What can be counted is never the whole of a country.', 'at']]
  };
})();
