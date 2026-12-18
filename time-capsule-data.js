/* T8dj: Time Machine data. THINK = the people you can meet in each era: [name, dates, what they did, how it changed the modern world].
   ITEMS = the plaques (inventions, discoveries, dinosaurs): [title, when, who, how it changed the modern world, sprite id].
   FACE = look overrides for the universal avatar renderer: [skin 0-5, hair, hairColor 0-7, beard colour or 0].
   Dates are documented milestones and are indicative; where attribution is disputed the plaque says so. */
(function () {
  'use strict';
  var THINK = {
    dinosaurs: [
      ['Mary Anning', '1799–1847', 'Collected fossils on the cliffs at Lyme Regis, including an early complete ichthyosaur skeleton (1811–12) and the first plesiosaur skeleton (1823).', 'Her finds showed that whole groups of animals had gone extinct, helping to establish the idea of deep time.'],
      ['Richard Owen', '1804–1892', 'Anatomist who coined the word Dinosauria in 1842 and led the campaign for the Natural History Museum in London.', 'He named the group and created the public natural-history museum that still draws millions of visitors.'],
      ['Gideon Mantell', '1790–1852', 'Doctor and fossil collector who described Iguanodon (named 1825), one of the first dinosaurs recognised.', 'His work helped show that giant reptiles had once ruled the land.'],
      ['Barnum Brown', '1873–1963', 'American Museum of Natural History fossil hunter who found the first Tyrannosaurus rex bones in Montana in 1902.', 'He supplied the museum skeletons that made dinosaurs a worldwide public fascination.'],
      ['Luis and Walter Alvarez', 'Luis 1911–1988, Walter born 1940', 'Father and son who proposed in 1980 that an asteroid impact caused the end-Cretaceous mass extinction.', 'The impact theory, later tied to the Chicxulub crater, changed how scientists think about sudden global catastrophes.']
    ],
    ancient: [
      ['Imhotep', 'c. 2650 BCE', 'Egyptian official traditionally credited as architect of the Step Pyramid of Djoser at Saqqara.', 'The first large stone building in Egypt opened the way to the pyramids and monumental stone architecture.'],
      ['Hammurabi', 'king of Babylon, c. 1792–1750 BCE', 'His law code, carved on a stone stele (c. 1754 BCE), is among the earliest written legal codes.', 'Public, written law is a root of the idea that rules should be known to everyone.'],
      ['Enheduanna', 'c. 2300 BCE', 'High priestess of Ur and the earliest author known by name.', 'She shows that authorship and literature are as old as writing itself.'],
      ['Sumerian scribes', 'c. 3300 BCE onward', 'Developed cuneiform writing on clay and base-60 counting.', 'Writing, accounts and our 60-minute hour trace back to them.']
    ],
    classical: [
      ['Aristotle', '384–322 BCE', 'Systematised logic and natural history; tutor of Alexander the Great.', 'His methods of classification and argument shaped science and philosophy for two thousand years.'],
      ['Euclid', 'c. 300 BCE', 'His Elements set out geometry as proofs built from axioms.', 'Proof from first principles is the model for mathematics and for much of modern science.'],
      ['Archimedes', 'c. 287–212 BCE', 'Worked out the law of the lever and buoyancy and bounded the value of pi.', 'His results underpin engineering, shipbuilding and the idea of mathematical physics.'],
      ['Eratosthenes', 'c. 276–194 BCE', 'Estimated the circumference of the Earth using shadows at two Egyptian cities.', 'A model of measuring the world with geometry and observation.']
    ],
    islamic: [
      ['Al-Khwarizmi', 'c. 780–850', 'Scholar at Baghdad’s House of Wisdom whose book on al-jabr gave us the word algebra; “algorithm” comes from his name.', 'Algebra and algorithms are foundations of mathematics and computing.'],
      ['Ibn al-Haytham', 'c. 965–1040', 'His Book of Optics tested how light and vision work by experiment.', 'Experiment-led optics anticipated modern scientific method and informed cameras and lenses.'],
      ['Ibn Sina (Avicenna)', '980–1037', 'The Canon of Medicine was a standard medical textbook in Europe and Asia for centuries.', 'It organised medical knowledge into a system taught in universities for hundreds of years.'],
      ['Fatima al-Fihri', '9th century', 'Founded the al-Qarawiyyin mosque and school in Fez in 859, often called the oldest continually operating university.', 'An early model of the university as a lasting institution of learning.']
    ],
    renaissance: [
      ['Leonardo da Vinci', '1452–1519', 'Painter and engineer whose notebooks joined anatomy, flight and machines.', 'He showed how art, observation and engineering can reinforce one another.'],
      ['Johannes Gutenberg', 'c. 1400–1468', 'Introduced movable-type printing in Mainz around 1450.', 'Cheap printed books spread literacy, science and debate across Europe.'],
      ['Filippo Brunelleschi', '1377–1446', 'Engineered the great dome of Florence Cathedral and codified linear perspective.', 'Perspective changed painting and design; his dome set a benchmark for large structures.'],
      ['Nicolaus Copernicus', '1473–1543', 'Placed the Sun at the centre of the planetary system in De revolutionibus (1543).', 'Opened the way to modern astronomy and to questioning inherited authority.'],
      ['Galileo Galilei', '1564–1642', 'Turned the telescope on the sky in 1609–10 and found Jupiter’s four large moons.', 'Observation with instruments became the standard for settling questions about nature.']
    ],
    '1666': [
      ['Isaac Newton', '1642–1727', 'Working at Woolsthorpe during the plague years (1665–67) he laid foundations for calculus, optics and gravitation; the Principia followed in 1687.', 'His laws are the toolkit for engineering, orbits and satellites.'],
      ['Robert Hooke', '1635–1703', 'Published Micrographia (1665), the first best-selling book of microscope drawings, and was the Royal Society’s curator of experiments.', 'He gave biology the word “cell” and made the microscope a public science.'],
      ['The Royal Society', 'founded 1660', 'London’s society for experimental science, which later published Newton’s Principia.', 'A model for scientific societies, peer discussion and published results.'],
      ['Christopher Wren', '1632–1723', 'Designed St Paul’s Cathedral and many churches after the Great Fire of London in September 1666.', 'Modern city rebuilding, with planning and fire-resistant stone, started in earnest.']
    ],
    industrial: [
      ['James Watt', '1736–1819', 'His separate-condenser steam engine (patented 1769) made steam power efficient enough for factories.', 'Steam power freed industry from rivers and muscle and drove the factory age.'],
      ['Richard Arkwright', '1732–1792', 'Patented the water frame (1769) and organised the factory system for spinning cotton.', 'The factory model of mass production spread worldwide.'],
      ['George Stephenson', '1781–1848', 'Built the Rocket (1829) and engineered the Liverpool and Manchester Railway, opened 1830.', 'Railways created fast land travel and linked national markets.'],
      ['Michael Faraday', '1791–1867', 'Discovered electromagnetic induction in 1831, the principle of the generator and transformer.', 'Every power station and electric motor rests on his discovery.']
    ],
    electric: [
      ['Thomas Edison', '1847–1931', 'Led the Menlo Park laboratory team that produced a practical, long-lasting incandescent lamp (1879) and the Pearl Street power station (1882).', 'Electric light and central power stations turned night into usable time.'],
      ['Alexander Graham Bell', '1847–1922', 'Received the US telephone patent on 7 March 1876; his assistant Thomas Watson helped build the first working sets.', 'Voice networks grew into the global telephone system and, later, mobile phones.'],
      ['Nikola Tesla', '1856–1943', 'Inventor of the polyphase alternating-current induction motor (patents 1888), developed with Westinghouse.', 'Alternating current made long-distance power grids practical.'],
      ['Guglielmo Marconi', '1874–1937', 'Developed wireless telegraphy and received a transatlantic radio signal in December 1901.', 'Radio and broadcasting opened wireless communication.'],
      ['Lewis Latimer', '1848–1928', 'Draftsman and inventor who patented an improved carbon-filament process (1881) and drew the patent drawings for Bell’s telephone.', 'His work made electric lamps cheaper and longer lasting, spreading electric light.']
    ],
    space: [
      ['Wilbur and Orville Wright', 'Wilbur 1867–1912, Orville 1871–1948', 'Bicycle makers from Ohio who built and flew the first controlled, powered aeroplane at Kitty Hawk on 17 December 1903.', 'They gave the world controllable powered flight and the foundations of aviation.'],
      ['Alexander Fleming', '1881–1955', 'Noticed in September 1928 that Penicillium mould killed bacteria; shared the 1945 Nobel Prize with Florey and Chain.', 'Antibiotics made surgery and infectious disease far safer.'],
      ['Neil Armstrong', '1930–2012', 'Commander of Apollo 11 and first person to walk on the Moon, 20 July 1969.', 'A symbol of what international-scale engineering can do.'],
      ['Katherine Johnson', '1918–2020', 'NASA mathematician whose trajectory calculations supported the Mercury and Apollo missions.', 'Her work shows how careful mathematics keeps spacecraft, and people, safe.'],
      ['Yuri Gagarin', '1934–1968', 'First human in space, orbiting the Earth on 12 April 1961.', 'He opened human spaceflight.'],
      ['Sergei Korolev', '1907–1966', 'Chief designer of the Soviet programme behind Sputnik (1957) and Vostok.', 'His rockets started the Space Age.']
    ],
    digital: [
      ['Alan Turing', '1912–1954', 'Described the universal computing machine in 1936 and asked whether machines can think.', 'The theory of computation and the modern debate on artificial intelligence start here.'],
      ['Grace Hopper', '1906–1992', 'Built an early compiler in the 1950s and championed programming in English-like language.', 'Programming languages let ordinary people instruct computers.'],
      ['Claude Shannon', '1916–2001', 'Founded information theory in 1948 and the idea of the bit.', 'All digital communication and data compression build on it.'],
      ['Tim Berners-Lee', 'born 1955', 'Proposed the World Wide Web in 1989; the first website went live in 1991.', 'He made the Internet usable as an open web of linked pages.'],
      ['Vint Cerf and Bob Kahn', 'born 1943 and 1938', 'Co-designed TCP/IP, the networking protocols of the Internet, in the 1970s.', 'Their protocols let separate networks join into one Internet.']
    ]
  };

  /* plaques: [title, when, who, how it changed the modern world, sprite] */
  var ITEMS = {
    dinosaurs: [
      ['Tyrannosaurus rex', 'Lived about 68–66 million years ago (Late Cretaceous). First bones found in 1902; named in 1905.', 'Found by Barnum Brown; named by Henry Fairfield Osborn of the American Museum of Natural History.', 'T. rex skeletons became the centrepiece of natural-history museums and a major draw for public interest in palaeontology.', 'trex'],
      ['Triceratops', 'Lived about 68–66 million years ago (Late Cretaceous). Named in 1889.', 'Named by Othniel Charles Marsh of Yale during the “Bone Wars” rivalry with Edward Drinker Cope.', 'The Bone Wars produced dozens of new species and showed how competition and field collecting drove 19th-century science.', 'tric'],
      ['Brachiosaurus', 'Lived about 154–150 million years ago (Late Jurassic). Named in 1903.', 'Described by Elmer Riggs of the Field Museum from fossils found in Colorado.', 'Giant sauropods help scientists study how body size, plants and climate shaped ancient ecosystems.', 'brach'],
      ['Pteranodon (a pterosaur)', 'Lived about 86–84 million years ago (Late Cretaceous). Named in 1876.', 'Named by Othniel Charles Marsh from fossils in Kansas. It was a flying reptile, not a dinosaur.', 'Pterosaurs were the first vertebrates known to evolve powered flight; their light, hollow bones are studied in biomechanics and aerodynamics.', 'ptero'],
      ['Cycads, ferns and ginkgo', 'Cycads and conifers dominate Triassic and Jurassic forests; flowering plants appear in the Early Cretaceous (about 130 million years ago).', 'Not one discoverer: palaeobotanists piece the picture together from fossil leaves, wood and pollen.', 'The remains of ancient plants and plankton from many geological ages became coal, oil and gas, and the rise of flowering plants reshaped food webs.', 'cycad']
    ],
    ancient: [
      ['The Great Pyramid', 'Built for the pharaoh Khufu around 2560 BCE at Giza.', 'Commissioned by Khufu; the vizier Hemiunu is traditionally named as its architect.', 'It shows organised labour, surveying and geometry on a vast scale and remains the best-known monument of the ancient world.'],
      ['Cuneiform tablet', 'Writing appears in Uruk, Mesopotamia, about 3400–3300 BCE.', 'Sumerian scribes; no single inventor is known.', 'Writing made records, contracts, laws and literature possible, and with them cities, trade and history.'],
      ['Code of Hammurabi', 'About 1754 BCE, Babylon.', 'King Hammurabi of Babylon.', 'A public written law code is an early example of the idea that rules should be fixed and known.'],
      ['Indus city drains', 'About 2600–1900 BCE at Mohenjo-daro and Harappa.', 'Anonymous city planners of the Indus Valley civilisation.', 'Planned streets and drains are early examples of urban sanitation, still central to public health.'],
      ['The wheel', 'Evidence of wheeled vehicles from about 3500 BCE in Mesopotamia and Europe.', 'Inventor unknown.', 'Wheeled transport and the potter’s wheel changed trade, farming and craft.']
    ],
    classical: [
      ['The Parthenon', 'Built 447–432 BCE on the Athenian Acropolis.', 'Architects Iktinos and Kallikrates; sculptures supervised by Phidias.', 'Its proportions defined classical architecture, which still shapes civic buildings around the world.'],
      ['The Olympic Games', 'Traditionally dated from 776 BCE at Olympia.', 'City-states of ancient Greece.', 'The modern Olympic Games, revived in 1896, take their name and ideals from these festivals.'],
      ['Euclid’s Elements', 'About 300 BCE, Alexandria.', 'Euclid.', 'Proof from axioms became the template for mathematics and for logical argument generally.'],
      ['Roman concrete and aqueducts', 'Aqueducts from the 4th century BCE; the Pantheon dome about 126 CE.', 'Roman engineers; the Pantheon was completed under Emperor Hadrian.', 'Arches, concrete and piped water show how engineering supports big cities, and Roman concrete is still studied today.'],
      ['Antikythera mechanism', 'Made around the 2nd–1st century BCE; found in a shipwreck in 1901.', 'Maker unknown.', 'This geared device modelled the movements of the Sun, Moon and calendars, an astonishing ancient analogue computer.']
    ],
    islamic: [
      ['The House of Wisdom', 'Baghdad, 9th century.', 'Patronised by Abbasid caliphs such as al-Ma’mun (reigned 813–833); scholars of many backgrounds.', 'The translation movement preserved and extended Greek, Persian and Indian science and passed it on to Europe.'],
      ['Algebra', 'About 820, Baghdad.', 'Muhammad ibn Musa al-Khwarizmi.', 'Algebra and algorithms underpin modern mathematics, engineering and computing.'],
      ['Book of Optics', 'About 1011–1021, Cairo.', 'Ibn al-Haytham (Alhazen).', 'Testing ideas by experiment helped to shape the scientific method, and the book informed later work on lenses and cameras.'],
      ['The astrolabe', 'Refined from the 8th century onward; Mariam al-Ijliya (al-Astrulabi) built them in Aleppo in the 10th century.', 'Astronomers and instrument makers across the Islamic world.', 'It told time and position from the stars and supported navigation and observation.'],
      ['The Canon of Medicine', 'Completed in 1025.', 'Ibn Sina (Avicenna).', 'It was a standard medical text in Europe and Asia for centuries and a model for systematic medicine.']
    ],
    renaissance: [
      ['The printing press', 'About 1450 in Mainz; the Gutenberg Bible followed about 1455.', 'Johannes Gutenberg.', 'Printing made books cheap, spread literacy and science, and fuelled the Reformation and the Scientific Revolution.'],
      ['The dome of Florence', 'Built 1420–1436.', 'Filippo Brunelleschi.', 'A feat of engineering that revived large-scale dome building and set a model for later domes.'],
      ['Vitruvian Man', 'About 1490, Milan.', 'Leonardo da Vinci.', 'It joins art, anatomy and mathematics, the Renaissance ideal of studying nature to understand people.'],
      ['De revolutionibus and De fabrica', 'Both published in 1543.', 'Nicolaus Copernicus (astronomy) and Andreas Vesalius (anatomy).', 'They opened modern astronomy and modern anatomy by trusting evidence over inherited authority.'],
      ['Galileo’s telescope', '1609–1610; Sidereus Nuncius published in March 1610.', 'Galileo Galilei, improving a Dutch invention.', 'Telescope observations of the Moon and Jupiter’s moons helped overturn the old picture of the heavens.']
    ],
    '1666': [
      ['The apple tree', 'Newton’s thinking on gravity dates to about 1665–1666 at Woolsthorpe.', 'Isaac Newton. He later recalled watching an apple fall; the story of an apple hitting his head is not supported.', 'The idea that one law of gravitation governs both falling apples and the Moon began here.'],
      ['The prism experiments', 'About 1666; published in 1672 and in Opticks (1704).', 'Isaac Newton.', 'Showing that white light is made of colours founded modern optics, spectroscopy and colour science.'],
      ['The Principia', 'Published in 1687.', 'Isaac Newton, prompted and funded in print by Edmond Halley.', 'It set out the laws of motion and universal gravitation, the basis of classical mechanics.'],
      ['Micrographia', 'Published in 1665.', 'Robert Hooke.', 'Its microscope drawings gave biology the word “cell” and made the microscopic world public.'],
      ['The reflecting telescope', 'Built in 1668 and shown to the Royal Society in 1671.', 'Isaac Newton.', 'Mirror telescopes avoid colour errors and are the basis of most large research telescopes today.']
    ],
    industrial: [
      ['Watt’s steam engine', 'Separate-condenser patent of 1769.', 'James Watt, in partnership with Matthew Boulton.', 'Efficient steam power moved industry away from rivers and muscle and drove the factory age.'],
      ['The spinning jenny', 'About 1764; patented in 1770.', 'James Hargreaves.', 'Mechanised spinning started the shift of textile work from homes into factories.'],
      ['The Rocket and the railway', 'Rainhill trials in 1829; the Liverpool and Manchester Railway opened on 15 September 1830.', 'George and Robert Stephenson.', 'Steam railways created fast, scheduled land travel and joined national economies.'],
      ['The Iron Bridge', 'Opened in 1781 at Coalbrookdale, England.', 'Designed by Thomas Farnolls Pritchard and built by Abraham Darby III.', 'The first major iron bridge showed that iron could be used as a structural material, preparing the way for modern engineering.'],
      ['Electromagnetic induction', 'August 1831.', 'Michael Faraday.', 'Moving a magnet near a coil generates current, the principle of every generator and transformer.']
    ],
    electric: [
      ['Edison’s electric lamp', 'Long-lasting carbon-filament test in October 1879 at Menlo Park; the Pearl Street power station opened in 1882.', 'Thomas Edison and his team; Joseph Swan developed a lamp in Britain at the same time; Lewis Latimer later improved the filament.', 'Safe electric light and central power stations lit homes and cities and extended the working day.', 'bulb'],
      ['The telephone', 'Patent granted on 7 March 1876; first words transmitted on 10 March.', 'Alexander Graham Bell with Thomas Watson. Elisha Gray filed a related caveat the same day and Antonio Meucci had built earlier devices, so priority is still discussed.', 'Voice networks grew into the telephone system and then into mobile phones and voice over the Internet.', 'phone'],
      ['The telegraph', 'First public message, “What hath God wrought”, on 24 May 1844 between Washington and Baltimore.', 'Samuel Morse and Alfred Vail.', 'Instant long-distance messages changed news, business and war; undersea cables later linked continents.'],
      ['Alternating-current power', 'Tesla’s AC motor patents of 1888; Niagara Falls power reached Buffalo in 1896.', 'Nikola Tesla and George Westinghouse.', 'AC lets electricity travel long distances at high voltage, which is how today’s grids work.'],
      ['Radio across the Atlantic', 'Signal received at Signal Hill, Newfoundland, on 12 December 1901.', 'Guglielmo Marconi.', 'Wireless transmission led to radio, television broadcasting and mobile networks.']
    ],
    space: [
      ['The Wright Flyer', '17 December 1903, Kitty Hawk, North Carolina; four flights, the longest 59 seconds.', 'Orville and Wilbur Wright.', 'Controlled, powered flight began modern aviation, air travel and air freight.', 'flyer'],
      ['Penicillin', 'September 1928 at St Mary’s Hospital, London; developed into a medicine in the 1940s.', 'Alexander Fleming noticed the effect; Howard Florey, Ernst Chain and colleagues made it a drug. All three shared the 1945 Nobel Prize.', 'The first widely used antibiotic made surgery, childbirth and infectious disease far safer.', 'petri'],
      ['Apollo 11 lunar module Eagle', '20 July 1969, Sea of Tranquility; the crew returned about 21.5 kg of lunar samples.', 'Neil Armstrong and Buzz Aldrin on the surface, Michael Collins in lunar orbit.', 'Apollo pushed advances in computing, materials and project management and gave humanity its first view of Earth from another world.', 'lander'],
      ['Sputnik 1 and Vostok 1', 'Sputnik 1 launched on 4 October 1957; Yuri Gagarin orbited the Earth on 12 April 1961.', 'The Soviet programme led by chief designer Sergei Korolev.', 'The first satellites led to weather forecasting, satellite communications and navigation such as GPS.'],
      ['The jet airliner', 'The de Havilland Comet entered service on 2 May 1952; the Boeing 707 followed in 1958.', 'Engineers at de Havilland and Boeing, building on Frank Whittle’s and Hans von Ohain’s jet engines.', 'Jets made long-distance travel fast and affordable and tied the world’s economies together. See the Hangar for the aircraft.']
    ],
    digital: [
      ['The transistor', 'December 1947 at Bell Laboratories.', 'John Bardeen, Walter Brattain and William Shockley; Nobel Prize 1956.', 'Transistors are the building block of every modern chip, phone and computer.'],
      ['The microprocessor', 'Intel 4004, released in 1971.', 'Federico Faggin, Ted Hoff, Stanley Mazor and Masatoshi Shima.', 'A whole processor on one chip made personal computers and embedded electronics possible.'],
      ['ARPANET', 'First message sent on 29 October 1969 between UCLA and Stanford Research Institute.', 'Researchers including Leonard Kleinrock and Charley Kline, funded by ARPA.', 'The first packet-switched network grew into the Internet.'],
      ['The World Wide Web', 'Proposed in March 1989; the first website was live in 1991.', 'Tim Berners-Lee at CERN.', 'A free, open system of linked pages made the Internet usable by everyone.'],
      ['The smartphone', 'Apple announced the iPhone in January 2007 and it went on sale in June 2007.', 'Apple and many earlier mobile-phone and touch-screen pioneers.', 'A networked computer in every pocket changed communication, maps, banking and learning.']
    ]
  };

  /* look overrides for the universal avatar: [skin, hair, hairColor, beardColour or 0] */
  var FACE = {
    'Mary Anning': [1, 'long', 1, 0], 'Richard Owen': [0, 'short', 4, 0], 'Gideon Mantell': [0, 'short', 1, 0], 'Barnum Brown': [1, 'short', 1, 0], 'Luis and Walter Alvarez': [1, 'short', 4, 0],
    'Imhotep': [3, 'none', 0, 0], 'Hammurabi': [3, 'none', 0, '#2a1b12'], 'Enheduanna': [3, 'long', 0, 0], 'Sumerian scribes': [3, 'short', 0, 0],
    'Aristotle': [1, 'short', 4, '#d9d9e0'], 'Euclid': [1, 'short', 4, '#d9d9e0'], 'Archimedes': [1, 'none', 4, '#d9d9e0'], 'Eratosthenes': [2, 'short', 1, 0],
    'Al-Khwarizmi': [3, 'none', 0, '#2a1b12'], 'Ibn al-Haytham': [2, 'none', 0, '#2a1b12'], 'Ibn Sina (Avicenna)': [3, 'none', 0, '#5b3a22'], 'Fatima al-Fihri': [3, 'long', 0, 0],
    'Leonardo da Vinci': [1, 'long', 4, '#d9d9e0'], 'Johannes Gutenberg': [1, 'short', 1, '#5b3a22'], 'Filippo Brunelleschi': [1, 'short', 1, 0], 'Nicolaus Copernicus': [1, 'short', 1, 0], 'Galileo Galilei': [1, 'short', 1, '#8a5a3a'],
    'Isaac Newton': [0, 'none', 4, 0], 'Robert Hooke': [0, 'none', 4, 0], 'The Royal Society': [1, 'none', 4, 0], 'Christopher Wren': [0, 'none', 4, 0],
    'James Watt': [0, 'short', 4, 0], 'Richard Arkwright': [0, 'short', 3, 0], 'George Stephenson': [0, 'short', 1, 0], 'Michael Faraday': [0, 'short', 1, 0],
    'Thomas Edison': [0, 'short', 4, 0], 'Alexander Graham Bell': [0, 'short', 1, '#5b3a22'], 'Nikola Tesla': [1, 'short', 0, 0], 'Guglielmo Marconi': [1, 'short', 0, 0], 'Lewis Latimer': [4, 'short', 0, 0],
    'Wilbur and Orville Wright': [0, 'short', 1, 0], 'Alexander Fleming': [0, 'short', 4, 0], 'Neil Armstrong': [0, 'short', 3, 0], 'Katherine Johnson': [4, 'short', 0, 0], 'Yuri Gagarin': [0, 'short', 1, 0], 'Sergei Korolev': [0, 'short', 1, 0],
    'Alan Turing': [0, 'short', 1, 0], 'Grace Hopper': [0, 'bun', 4, 0], 'Claude Shannon': [0, 'short', 4, 0], 'Tim Berners-Lee': [0, 'short', 4, 0], 'Vint Cerf and Bob Kahn': [1, 'short', 4, '#d9d9e0']
  };
  var SUITS = { 'Neil Armstrong': 'suit', 'Yuri Gagarin': 'suit', 'Katherine Johnson': 'none', 'Grace Hopper': 'none', 'Alan Turing': 'none', 'Claude Shannon': 'none' };

  window.LLL_TC_DATA = { THINK: THINK, ITEMS: ITEMS, FACE: FACE, SUITS: SUITS };
})();
