/* T25: more writing systems and a greetings atlas for the Languages & Writing Systems Lab.
   Greetings are common everyday forms; spelling, formality and regional usage vary, and many languages have several greetings.
   New scripts carry no brand-name rendering (name: null): we only show renderings we made for the original ten. */
(function () {
  'use strict';
  var S = window.LLL_SCRIPTS = window.LLL_SCRIPTS || [];
  var T = window.LLL_SCRIPT_TYPES = window.LLL_SCRIPT_TYPES || {};
  if (!T.syllabary) T.syllabary = 'Syllabary: each symbol stands for a whole syllable, such as a consonant plus a vowel.';
  var more = [
    { id: 'hebrew', n: 'Hebrew', type: 'abjad', dir: 'rtl', lang: 'Hebrew', hello: 'שלום', say: 'sha-LOHM', how: 'An abjad written right to left: letters mainly stand for consonants, and vowel marks (points) are optional and usually left out in everyday text.', cn: ['il'] },
    { id: 'thai', n: 'Thai', type: 'abugida', dir: 'ltr', lang: 'Thai', hello: 'สวัสดี', say: 'sa-wat-dee', how: 'An abugida: consonant letters carry vowel signs written above, below, before or after them, and tone marks show pitch. Words are usually written without spaces between them.', cn: ['th'] },
    { id: 'bengali', n: 'Bengali–Assamese', type: 'abugida', dir: 'ltr', lang: 'Bengali', hello: 'নমস্কার', say: 'no-mosh-kar', how: 'An abugida from the Brahmic family: each consonant has a built-in vowel that other vowel signs replace, and letters hang from a headline.', cn: ['bd', 'in'] },
    { id: 'gurmukhi', n: 'Gurmukhi', type: 'abugida', dir: 'ltr', lang: 'Punjabi', hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', say: 'sat sree a-kaal', how: 'A Brahmic abugida used for Punjabi in India, with letters joined by a headline.', cn: ['in'] },
    { id: 'gujarati', n: 'Gujarati', type: 'abugida', dir: 'ltr', lang: 'Gujarati', hello: 'નમસ્તે', say: 'na-mas-te', how: 'A Brahmic abugida closely related to Devanagari but written without the continuous headline.', cn: ['in'] },
    { id: 'telugu', n: 'Telugu', type: 'abugida', dir: 'ltr', lang: 'Telugu', hello: 'నమస్కారం', say: 'na-mas-kaa-ram', how: 'A rounded Brahmic abugida from southern India; vowel signs attach to consonants and many letters carry a tick-shaped top.', cn: ['in'] },
    { id: 'kannada', n: 'Kannada', type: 'abugida', dir: 'ltr', lang: 'Kannada', hello: 'ನಮಸ್ಕಾರ', say: 'na-mas-kaa-ra', how: 'A Brahmic abugida closely related to Telugu, used for Kannada in southern India.', cn: ['in'] },
    { id: 'malayalam', n: 'Malayalam', type: 'abugida', dir: 'ltr', lang: 'Malayalam', hello: 'നമസ്കാരം', say: 'na-mas-kaa-ram', how: 'A rounded Brahmic abugida from Kerala with many conjunct letters for consonant clusters.', cn: ['in'] },
    { id: 'sinhala', n: 'Sinhala', type: 'abugida', dir: 'ltr', lang: 'Sinhala', hello: 'ආයුබෝවන්', say: 'aa-yu-boh-wan', how: 'A Brahmic abugida of curving letters, used for Sinhala in Sri Lanka.', cn: ['lk'] },
    { id: 'khmer', n: 'Khmer', type: 'abugida', dir: 'ltr', lang: 'Khmer', hello: 'សួស្តី', say: 'suor-s’dei', how: 'An abugida with one of the largest alphabets in the world; subscript consonant forms are written under the main letter to show clusters.', cn: ['kh'] },
    { id: 'lao', n: 'Lao', type: 'abugida', dir: 'ltr', lang: 'Lao', hello: 'ສະບາຍດີ', say: 'sa-bai-dee', how: 'An abugida closely related to Thai, with tone marks and vowel signs placed around consonants.', cn: ['la'] },
    { id: 'myanmar', n: 'Myanmar (Burmese)', type: 'abugida', dir: 'ltr', lang: 'Burmese', hello: 'မင်္ဂလာပါ', say: 'min-ga-la-ba', how: 'A Brahmic abugida built from circles and arcs, said to suit writing on palm leaves, where straight lines could split the leaf.', cn: ['mm'] },
    { id: 'tibetan', n: 'Tibetan', type: 'abugida', dir: 'ltr', lang: 'Tibetan', hello: 'བཀྲ་ཤིས་བདེ་ལེགས།', say: 'ta-shi de-lek', how: 'A Brahmic abugida in which a dot (tsheg) separates syllables, and letters may be stacked vertically.', cn: ['cn', 'in', 'np', 'bt'] },
    { id: 'armenian', n: 'Armenian', type: 'alphabet', dir: 'ltr', lang: 'Armenian', hello: 'Բարեւ', say: 'ba-rev', how: 'A true alphabet with separate letters for consonants and vowels, traditionally credited to Mesrop Mashtots in the early 5th century.', cn: ['am'] },
    { id: 'georgian', n: 'Georgian', type: 'alphabet', dir: 'ltr', lang: 'Georgian', hello: 'გამარჯობა', say: 'ga-mar-jo-ba', how: 'An alphabet with one letter per sound and no capital letters in everyday writing.', cn: ['ge'] },
    { id: 'tifinagh', n: 'Tifinagh', type: 'alphabet', dir: 'ltr', lang: 'Tamazight (Berber)', hello: 'ⴰⵣⵓⵍ', say: 'a-zul', how: 'The Neo-Tifinagh alphabet, used for Amazigh (Berber) languages, with geometric letters of circles, lines and dots.', cn: ['ma', 'dz'] },
    { id: 'cherokee', n: 'Cherokee syllabary', type: 'syllabary', dir: 'ltr', lang: 'Cherokee', hello: 'ᎣᏏᏲ', say: 'oh-see-yoh', how: 'A syllabary created by Sequoyah and completed around 1821: each of its characters stands for a syllable.', cn: ['us'] }
  ];
  var have = {}; S.forEach(function (s) { have[s.id] = 1; });
  more.forEach(function (m) { if (!have[m.id]) { m.name = null; m.note = ''; S.push(m); } });

  /* [language, script id, greeting, pronunciation guide] */
  window.LLL_GREETINGS = [
    ['English', 'latin', 'Hello', 'heh-LOH'], ['Spanish', 'latin', 'Hola', 'OH-la'], ['French', 'latin', 'Bonjour', 'bohn-ZHOOR'], ['German', 'latin', 'Guten Tag', 'GOO-ten tahk'],
    ['Italian', 'latin', 'Ciao', 'chow'], ['Portuguese', 'latin', 'Olá', 'oh-LAH'], ['Dutch', 'latin', 'Hallo', 'HAH-loh'], ['Swedish', 'latin', 'Hej', 'hay'],
    ['Norwegian', 'latin', 'Hei', 'hay'], ['Danish', 'latin', 'Hej', 'hai'], ['Finnish', 'latin', 'Hei', 'hay'], ['Icelandic', 'latin', 'Halló', 'HAL-loh'],
    ['Polish', 'latin', 'Dzień dobry', 'jen DOB-ri'], ['Czech', 'latin', 'Dobrý den', 'DOB-ree den'], ['Slovak', 'latin', 'Dobrý deň', 'DOB-ree den'], ['Hungarian', 'latin', 'Jó napot', 'yoh NAH-poht'],
    ['Romanian', 'latin', 'Bună ziua', 'BOO-nuh ZEE-wa'], ['Croatian', 'latin', 'Bok', 'bok'], ['Slovene', 'latin', 'Živjo', 'ZHEEV-yo'], ['Lithuanian', 'latin', 'Labas', 'LAH-bas'],
    ['Latvian', 'latin', 'Sveiki', 'SVAY-kee'], ['Estonian', 'latin', 'Tere', 'TEH-reh'], ['Turkish', 'latin', 'Merhaba', 'MEHR-ha-ba'], ['Azerbaijani', 'latin', 'Salam', 'sa-LAHM'],
    ['Uzbek', 'latin', 'Salom', 'sa-LOHM'], ['Vietnamese', 'latin', 'Xin chào', 'sin chow'], ['Indonesian', 'latin', 'Halo', 'HAH-loh'], ['Malay', 'latin', 'Selamat pagi (good morning)', 'se-LAH-mat PAH-gee'],
    ['Filipino (Tagalog)', 'latin', 'Kumusta', 'koo-MOOS-ta'], ['Swahili', 'latin', 'Habari', 'ha-BAH-ree'], ['Zulu', 'latin', 'Sawubona', 'sa-woo-BOH-na'], ['Xhosa', 'latin', 'Molo', 'MOH-loh'],
    ['Hausa', 'latin', 'Sannu', 'SAN-noo'], ['Igbo', 'latin', 'Ndewo', 'n-DEH-woh'], ['Afrikaans', 'latin', 'Hallo', 'HA-loh'], ['Malagasy', 'latin', 'Manao ahoana', 'ma-NOW a-OH-na'],
    ['Māori', 'latin', 'Kia ora', 'kee-a OH-ra'], ['Hawaiian', 'latin', 'Aloha', 'a-LOH-ha'], ['Samoan', 'latin', 'Talofa', 'ta-LOH-fa'], ['Fijian', 'latin', 'Bula', 'MBOO-la'],
    ['Welsh', 'latin', 'Shwmae', 'shoo-MY'], ['Irish', 'latin', 'Dia dhuit', 'DEE-a gwitch'], ['Scottish Gaelic', 'latin', 'Halò', 'HA-loh'], ['Basque', 'latin', 'Kaixo', 'KAI-sho'],
    ['Catalan', 'latin', 'Hola', 'OH-la'], ['Galician', 'latin', 'Ola', 'OH-la'], ['Albanian', 'latin', 'Përshëndetje', 'pur-shun-DET-yeh'], ['Maltese', 'latin', 'Bonġu', 'BON-joo'],
    ['Esperanto', 'latin', 'Saluton', 'sa-LOO-ton'], ['Latin', 'latin', 'Salve', 'SAL-weh'], ['Haitian Creole', 'latin', 'Bonjou', 'bon-ZHOO'], ['Guarani', 'latin', 'Mba’éichapa', 'mba-AY-sha-pa'],
    ['Kurdish (Kurmanji)', 'latin', 'Silav', 'see-LAHV'],
    ['Russian', 'cyrillic', 'Здравствуйте', 'ZDRAST-vooy-tyeh'], ['Ukrainian', 'cyrillic', 'Привіт', 'pry-VEET'], ['Belarusian', 'cyrillic', 'Прывітанне', 'pry-vee-TAN-nyeh'], ['Bulgarian', 'cyrillic', 'Здравей', 'zdra-VAY'],
    ['Serbian', 'cyrillic', 'Здраво', 'ZDRA-voh'], ['Macedonian', 'cyrillic', 'Здраво', 'ZDRA-voh'], ['Kazakh', 'cyrillic', 'Сәлем', 'sa-LEM'], ['Mongolian', 'cyrillic', 'Сайн байна уу', 'sain bain OO'],
    ['Kyrgyz', 'cyrillic', 'Салам', 'sa-LAM'], ['Tajik', 'cyrillic', 'Салом', 'sa-LOM'],
    ['Arabic', 'arabic', 'مرحبا', 'MAR-ha-ban'], ['Persian (Farsi)', 'arabic', 'سلام', 'sa-LAHM'], ['Urdu', 'arabic', 'السلام علیکم', 'as-sa-LAA-mu a-LAI-kum'], ['Pashto', 'arabic', 'سلام', 'sa-LAHM'],
    ['Hindi', 'devanagari', 'नमस्ते', 'na-mas-TAY'], ['Marathi', 'devanagari', 'नमस्कार', 'na-mas-KAR'], ['Nepali', 'devanagari', 'नमस्ते', 'na-mas-TAY'],
    ['Hebrew', 'hebrew', 'שלום', 'sha-LOHM'], ['Greek', 'greek', 'Γειά σου', 'YAH-soo'],
    ['Mandarin Chinese', 'hanzi', '你好', 'nǐ hǎo'], ['Cantonese', 'hanzi', '你好', 'néih hóu'], ['Japanese', 'kanji', 'こんにちは', 'kon-ni-chi-wa'], ['Korean', 'hangul', '안녕하세요', 'an-nyeong-ha-se-yo'],
    ['Amharic', 'geez', 'ሰላም', 'se-LAM'], ['Tigrinya', 'geez', 'ሰላም', 'se-LAM'],
    ['Tamil', 'tamil', 'வணக்கம்', 'va-NAK-kam'], ['Bengali', 'bengali', 'নমস্কার', 'no-mosh-kar'], ['Punjabi', 'gurmukhi', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'sat sree a-kaal'], ['Gujarati', 'gujarati', 'નમસ્તે', 'na-mas-te'],
    ['Telugu', 'telugu', 'నమస్కారం', 'na-mas-kaa-ram'], ['Kannada', 'kannada', 'ನಮಸ್ಕಾರ', 'na-mas-kaa-ra'], ['Malayalam', 'malayalam', 'നമസ്കാരം', 'na-mas-kaa-ram'], ['Sinhala', 'sinhala', 'ආයුබෝවන්', 'aa-yu-boh-wan'],
    ['Thai', 'thai', 'สวัสดี', 'sa-wat-dee'], ['Khmer', 'khmer', 'សួស្តី', 'suor-s’dei'], ['Lao', 'lao', 'ສະບາຍດີ', 'sa-bai-dee'], ['Burmese', 'myanmar', 'မင်္ဂလာပါ', 'min-ga-la-ba'],
    ['Tibetan', 'tibetan', 'བཀྲ་ཤིས་བདེ་ལེགས།', 'ta-shi de-lek'], ['Armenian', 'armenian', 'Բարեւ', 'ba-rev'], ['Georgian', 'georgian', 'გამარჯობა', 'ga-mar-jo-ba'],
    ['Tamazight (Berber)', 'tifinagh', 'ⴰⵣⵓⵍ', 'a-zul'], ['Cherokee', 'cherokee', 'ᎣᏏᏲ', 'oh-see-yoh']
  ];
})();
