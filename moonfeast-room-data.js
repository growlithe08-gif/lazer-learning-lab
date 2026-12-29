/* Mid-Autumn Festival (Wing 05): cards of the hall. Read on 29 December 2026. */
(function () {
  'use strict'; var W = 'https://en.wikipedia.org/wiki/', src = {}; [['ma', 'Mid-Autumn_Festival'], ['ce', 'Chang%27e'], ['hy', 'Hou_Yi'], ['mc', 'Mooncake'], ['mr', 'Moon_rabbit'], ['ts', 'Tsukimi'], ['ck', 'Chuseok'], ['so', 'Songpyeon'], ['su', 'Shuidiao_Getou'], ['ss', 'Su_Shi']].forEach(function (s) { src[s[0]] = ['Wikipedia: ' + decodeURIComponent(s[1]).replace(/_/g, ' '), W + s[1]]; });
  window.LLL_MOONFEASTROOM = { read: '29 December 2026', src: src,
    lands: [
      ['China', '中秋節', 'Zhōngqiū Jié', 'The family comes together and looks at the Moon.', 'Mooncakes, and wine with cassia', 'Chang’e, who lives up there', 'ma'],
      ['Vietnam', 'Tết Trung Thu', 'Middle of autumn', 'Children walk through the streets with lanterns.', 'Mooncakes, baked or from sticky rice', 'Cuội, who flew off with his tree', 'ma'],
      ['Korea', '추석', 'Chuseok', 'Families travel home, remember their ancestors and tidy the graves.', 'Songpyeon, little half moons of rice dough', 'Two teams of weavers in old Silla', 'ck'],
      ['Japan', '月見', 'Tsukimi', 'People put up pampas grass and look at the Moon in peace.', 'White rice dumplings, sweet potatoes', 'A rabbit that pounds rice cakes', 'ts'],
      ['Taiwan', '中秋節', 'Zhōngqiū Jié', 'Friends and families have a barbecue outdoors.', 'Grilled food and pomelos', 'Whoever wears a pomelo hat is seen by Chang’e', 'ma'],
      ['Hong Kong', '中秋節', '', 'A dragon of fire dances; more than 300 people carry it in turns.', 'Mooncakes, some of them ice-cold', 'The dragon takes bad luck with it', 'ma']],
    tales: [
      ['She took it for herself', 'An old telling', ['Hou Yi has a drink that makes you immortal.', 'Chang’e steals it and drinks it.', 'She flies to the Moon, where he cannot follow.'], 'ce'],
      ['She had to', 'Told most often today', ['Ten suns burn the Earth. Hou Yi shoots down nine.', 'He is given the drink, but does not want to live for ever without his wife.', 'While he is out hunting, his pupil Peng Meng breaks in and demands it.', 'So she drinks it herself, and chooses the Moon, to stay near him.'], 'ma'],
      ['She saved the people', 'Hou Yi as a tyrant', ['Hou Yi becomes king, and a cruel one.', 'He wants to live for ever.', 'Chang’e drinks it so that he cannot.', 'He shoots at her as she flies away, and misses.'], 'ma']],
    items: [
      { id: 'when', name: 'Fifteenth day, eighth month', g: 'sky', cls: 'September or early October', k: 'date rule eighth lunar month fifteenth day full moon', lead: ['The date goes by the Moon. So the feast wanders between the beginning of September and the beginning of October.', 'ma'] },
      { id: 'change', name: 'The woman in the Moon', g: 'tale', cls: 'Chang’e', k: 'change heng e goddess moon elixir', lead: ['She used to be called Heng’e. Then an emperor had the same sign in his name, and it had to be avoided.', 'ce'], rows: [['Written', '嫦娥', 'ce']] },
      { id: 'hare', name: 'What is the rabbit doing?', g: 'tale', cls: 'Depends on where you ask', k: 'moon rabbit jade yutu mortar elixir mochi', lead: ['In China and Vietnam it pounds a drink that makes you immortal, in Japan and Korea dough for rice cakes. In one of the oldest texts it is a hare.', 'mr'] },
      { id: 'cuoi', name: 'The tree that flew away', g: 'tale', cls: 'Vietnam', k: 'cuoi banyan tree vietnam moon lanterns', lead: ['Cuội had a magic banyan tree. One day it rose into the air. He held on tight, and so he has been sitting on the Moon ever since. The children’s lanterns are to show him the way home.', 'ma'] },
      { id: 'cake', name: 'Small, round and heavy', g: 'food', cls: 'Mooncake', k: 'mooncake lotus seed paste egg yolk cantonese', lead: ['The best-known kind comes from Guangdong: about ten centimetres across, with a thin crust and lotus paste inside. A salted egg yolk is the Moon.', 'mc'] },
      { id: 'message', name: 'A note in the cake?', g: 'food', cls: 'A folk tale', k: 'yuan dynasty mongol revolt message hidden mooncake', lead: ['They say that a revolt against the Mongols was arranged with notes hidden in mooncakes. It is a good story, handed down as a folk tale.', 'mc'] },
      { id: 'pine', name: 'Steamed on pine needles', g: 'food', cls: 'Songpyeon, Korea', k: 'songpyeon pine needles rice cake chuseok', lead: ['The rice cakes lie on pine needles in the steam. Then they smell of the forest and do not stick together.', 'so'], rows: [['Written', '송편', 'so']] },
      { id: 'thirteen', name: 'One more look', g: 'sky', cls: 'The thirteenth night, Japan', k: 'jusanya thirteenth night second moon viewing japan', lead: ['A month later Japan looks at the Moon once more, two days before it is full. This time there are beans or chestnuts.', 'ts'] },
      { id: 'burger', name: 'An egg like the Moon', g: 'food', cls: 'Tsukimi soba', k: 'tsukimi soba udon burger egg', lead: ['In Japan noodles with a raw egg on top are called “moon-viewing”. In autumn there are burgers of that name, too.', 'ts'] },
      { id: 'rover', name: 'She really is up there now', g: 'sky', cls: 'Chang’e and Yutu', k: 'change lunar programme yutu rover apollo', lead: ['China’s Moon probes are called Chang’e. The first rover was called Yutu, the jade rabbit, and landed in 2013.', 'ce mr'] }],
    people: [{ name: 'Su Shi', role: 'Wrote the poem everybody knows', life: '1037–1101', s: 'ss', alias: 'Su Dongpo', text: 'In 1076 he was far away from his brother. So he wished that both of them might look at the same Moon.' }],
    history: [['618–907', 'Under the Tang it becomes a great feast.', 'ma'], ['1076', 'Su Shi writes his poem to the Moon.', 'su'], ['1969', 'Houston asks Apollo 11 to look out for Chang’e and her rabbit.', 'ce'], ['2013', 'Yutu drives on the Moon.', 'mr']],
    debates: [['Thief or heroine?', 'In the older tellings Chang’e steals the drink.', 'ce', 'In others she saves it from a thief, or people from a tyrant.', 'ma']] };
})();
