/* The Research Desk (Wing 05): cards about how the 195 research logs are made and read. Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['ps', 'Primary_source'], ['ts', 'Tertiary_source'], ['wd', 'Wikidata'], ['ar', 'Archive'], ['en', 'Endonym_and_exonym'], ['is', 'ISO_3166-1_alpha-2']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + s[1].replace(/_/g, ' '), W + s[1]]; }); src.ow = ['Counted from our own 195 logs on 29 December 2026', 'countries.html'];
  window.LLL_DESKROOM = { read: '29 December 2026', src: src,
    items: [
      { id: 'one', name: 'One log for each', g: 'log', cls: '195 files', k: 'research log country file', lead: ['Every country has a file of its own with the same eleven chapters: history, land, flag, money, passport, people, ideas, animals, food, drinks and places.', 'ow'] },
      { id: 'short', name: 'Some are still thin', g: 'log', cls: 'An honest count', k: 'short logs unequal length', lead: ['The chapters are the same, their length is not. A good third of the files is still short. Below you can see which.', 'ow'] },
      { id: 'people', name: 'Almost three thousand names', g: 'log', cls: 'People', k: 'people names index', lead: ['The logs name almost 3,000 people in their lists and picture captions. The desk finds them by name, whatever country they are filed under.', 'ow'] },
      { id: 'self', name: 'What they call themselves', g: 'find', cls: 'Endonyms', k: 'endonym native name own language', lead: ['Suomi, Hrvatska, 日本: a country is often called something quite different at home. Both names lead to the same file.', 'en wd'] },
      { id: 'iso', name: 'Two letters are enough', g: 'find', cls: 'Country codes', k: 'iso 3166 code two letters', lead: ['CH stands for Switzerland, from its Latin name Confoederatio Helvetica. Such codes stay the same when languages change.', 'is'] },
      { id: 'near', name: 'How close was the witness?', g: 'src', cls: 'Three steps', k: 'primary secondary tertiary source', lead: ['A diary was there. A history book has read the diary. An encyclopedia has read the history book. The further away, the easier to read, and the easier to get wrong.', 'ps ts'] },
      { id: 'q', name: 'A number for everything', g: 'src', cls: 'Wikidata', k: 'wikidata qid identifier', lead: ['Two people may share a name, never a number. That is why we match by number where we can.', 'wd'], how: [['Wikidata began in October 2012 and has more than 120 million entries.', 'wd']] },
      { id: 'once', name: 'There is only one of it', g: 'src', cls: 'Archives', k: 'archive unique document', lead: ['A book exists many times over. What lies in an archive often exists only once. If it burns, it is gone.', 'ar'] }],
    people: [], history: [],
    debates: [['May a research log lean on an encyclopedia?', 'Yes, as a beginning. It says where to read on.', 'ts', 'Not as the end. What matters should be looked up as near to the witness as possible.', 'ps']] };
})();
