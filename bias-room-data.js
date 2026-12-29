/* Sampling Bias (Wing 05). Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['sa', 'Sampling_bias'], ['su', 'Survivorship_bias'], ['wd', 'Abraham_Wald'], ['st', 'Streetlight_effect'], ['ld', 'The_Literary_Digest'], ['ga', 'Global_Biodiversity_Information_Facility'], ['sy', 'Gender_bias_on_Wikipedia'], ['wk', 'Wikipedia'], ['ta', 'Taphonomy'], ['se', 'Selection_bias'], ['sc', 'Citizen_science'], ['gg', 'George_Gallup']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + s[1].replace(/_/g, ' '), W + s[1]]; });
  window.LLL_BIASROOM = {
    read: '29 December 2026', src: src,
    items: [
      { id: 'what', name: 'The crooked spoon', g: 'idea', cls: 'What sampling bias is', k: 'sampling bias soup spoon random', lead: ['One spoonful tells you how the whole soup tastes. But only if you have stirred. If some have a better chance of getting onto the spoon, you taste wrong.', 'sa'] },
      { id: 'lamp', name: 'Under the street lamp', g: 'idea', cls: 'An old joke', k: 'streetlight effect drunk keys', lead: ['Somebody looks for his keys under a lamp. Did you lose them here? No, in the park. But here there is light.', 'st'], how: [['Science often does the same: it looks where looking is easy.', 'st']] },
      { id: 'plane', name: 'The holes that are missing', g: 'case', cls: 'Abraham Wald, Second World War', k: 'survivorship bias wald bomber armour holes', lead: ['The aeroplanes that came back had holes in wings and tail. Put the armour there? No, said Abraham Wald: where there are none. Those that were hit there did not come back.', 'su wd'] },
      { id: 'digest', name: 'Two million wrong answers', g: 'case', cls: 'The Literary Digest, 1936', k: 'literary digest 1936 landon roosevelt gallup poll', lead: ['More than two million people answered, and the magazine foretold victory for Alf Landon. Franklin Roosevelt won by a landslide. Those asked had been found through telephones and cars, and in those years not everybody had one.', 'sa ld'], how: [['George Gallup asked far fewer people, but better chosen ones, and was right.', 'gg']] },
      { id: 'road', name: 'Birds live by the road', g: 'case', cls: 'Observers', k: 'citizen science roadside observation effort gbif', lead: ['On maps of sightings roads and towns stand out like a net. That is where the people walk who report what they see.', 'sc ga'], how: [['Whoever notes how long he looked, and where he saw nothing, gives the figures back their worth.']] },
      { id: 'cliff', name: 'No cliff, no fossil', g: 'case', cls: 'Bones in the rock', k: 'fossil record bias outcrop taphonomy', lead: ['Most dead animals leave nothing. Of the rest we find only those in rock that lies open to the day, and where somebody goes to look.', 'ta'] },
      { id: 'words', name: 'What the encyclopedia forgets', g: 'case', cls: 'Languages', k: 'wikipedia language editions coverage', lead: ['Most of what this museum has read is written in English. What stands only in Swahili or Khmer has escaped us.', 'wk'], how: [['Every language edition knows things that the others do not.', 'wk']] },
      { id: 'weigh', name: 'Making it good again', g: 'fix', cls: 'Weighting', k: 'weighting correction factor', lead: ['If 80 women and only 20 men have answered, each man counts two and a half times, each woman a little less than two thirds. That helps, but it conjures up nobody who was never asked.', 'sa'] },
      { id: 'rand', name: 'Let chance choose', g: 'fix', cls: 'The best remedy', k: 'random sample lottery', lead: ['A small sample drawn by lot beats a huge one that came by itself. Size does not cure a crooked choice.', 'sa se'] }],
    people: [
      { name: 'Abraham Wald', role: 'Statistician, the missing holes', life: '1902–1950', s: 'wd', text: 'Born in Kolozsvár, today Cluj-Napoca.' },
      { name: 'George Gallup', role: 'Pollster, small but well chosen', life: '1901–1984', s: 'gg', text: 'Born in Jefferson, Iowa.' }],
    history: [['1936', 'Two million wrong answers.', 'sa'], ['1943', 'The holes that are missing.', 'su']],
    debates: [['Is a crooked collection worthless?', 'No, if you know how it is crooked. Then you can reckon it out, or at least say so.', 'sa', 'For questions about the whole world, yes. What was never collected cannot be reckoned back.', 'sa']]
  };
})();
