/* The real buildings behind the three terminals modelled one by one (Changi, Heathrow, Haneda). Every line carries its source; read 25 December 2026.
   Where two sources give different figures, both are shown. */
window.LLL_AIRPORT_HALLS = {
  SIN: { title: 'Jewel Changi Airport', place: 'JEWEL', mark: 'The Rain Vortex',
    lead: 'The hall you are walking through follows Jewel, the glass garden joined to Changi’s terminals: a doughnut-shaped dome that dips in the middle, where the Rain Vortex falls through the opening.',
    say: 'Rain Vortex. Water falls 40 metres through the round opening at the lowest point of the glass roof.',
    facts: [
      ['Shape', 'The building’s geometry is a torus: a glass and steel dome that curves down to an oculus, the opening the water falls through.', 'safdie'],
      ['Waterfall', 'The Rain Vortex drops 40 metres, and Safdie Architects gives its peak flow as more than 10,000 gallons a minute. It becomes part of a light and sound show in the evening.', 'safdie wjewel'],
      ['Garden', 'A five-storey terraced garden fills the middle. Four gateway gardens stand on the cardinal axes and lead visitors in.', 'safdie'],
      ['Planting', 'About 3,000 trees and 60,000 shrubs.', 'wjewel'],
      ['Roof', 'More than 9,000 pieces of glass over a dome about 200 metres long and 150 metres wide.', 'wjewel'],
      ['Size', '135,700 square metres.', 'safdie'],
      ['Trains', 'The train between terminals runs through the garden, and bridges lead to Terminals 2 and 3.', 'safdie']
    ],
    src: { safdie: ['Safdie Architects: Jewel Changi Airport', 'https://www.safdiearchitects.com/projects/jewel-changi-airport'], wjewel: ['Wikipedia: Jewel Changi Airport', 'https://en.wikipedia.org/wiki/Jewel_Changi_Airport'] } },
  LHR: { title: 'Heathrow Terminal 5', place: 'TERMINAL 5', mark: 'One bay of the Terminal 5 roof',
    lead: 'The hall follows the main building of Terminal 5: one curved roof from wall to wall, held up at the edges by pairs of steel legs, with nothing standing in the middle.',
    say: 'A cutaway of one roof bay. The legs carry the roof at its edges; the floors inside stand on their own and never touch it.',
    facts: [
      ['Architect and engineer', 'Rogers Stirk Harbour + Partners with Arup. The practice won the competition in 1989.', 'rshp ing'],
      ['Opened', '27 March 2008.', 'wt5'],
      ['Roof', 'A single curved span on slim columns at the perimeter. It is 396 metres long and rises to 37 metres above the ground.', 'rshp ing'],
      ['Legs', '22 pairs of steel legs, each 914 millimetres across, reach down to the level of the aircraft just inside the glass.', 'ing'],
      ['Floors', 'The three-storey building inside is completely separate from the roof and the façades.', 'ing'],
      ['Façades', 'More than 5,500 glass panels, leaning outwards 6.5 degrees from vertical.', 'ing wt5'],
      ['Control tower', 'A four-storey cab on a steel shaft, about 87 metres above the apron. It went live in February 2007.', 'ing']
    ],
    differ: 'The width of the roof span is given as 156 metres by Arup’s engineer in Ingenia, and as 165 metres by the architect.',
    src: { rshp: ['RSHP: Terminal 5, Heathrow Airport', 'https://rshp.com/projects/transport/terminal-5-heathrow-airport/'], ing: ['Ingenia, Royal Academy of Engineering: T5 goes live', 'https://www.ingenia.org.uk/articles/t5-goes-live/'], wt5: ['Wikipedia: Heathrow Terminal 5', 'https://en.wikipedia.org/wiki/Heathrow_Terminal_5'] } },
  HND: { title: 'Haneda Airport Terminal 3', place: 'TERMINAL 3', mark: 'Haneda Nihonbashi Bridge',
    lead: 'The hall follows the departure lobby of Terminal 3: a white roof that hangs in one long curve like a high autumn cloud, over a cobalt blue floor crossed by a line of sunlight.',
    say: 'Haneda Nihonbashi. A smaller replica, in Yoshino cypress, of the bridge that stood at the centre of old Edo and marked the first step of a journey.',
    facts: [
      ['Architects', 'A joint venture of Azusa Sekkei, Pelli Clarke Pelli Architects Japan and Yasui Architects & Engineers.', 'yasui'],
      ['Theme', 'Terminal 1 was designed around “land” and Terminal 2 around “sea”. Terminal 3 takes “air”.', 'yasui'],
      ['Roof', 'A catenary, the curve of a hanging chain. It pictures autumn cirrus clouds and the slope at the foot of Mount Fuji.', 'jma azusa'],
      ['Floor', 'Sunlight from the roof draws a bright line across the cobalt floor, which the architects compare to a lightning strike.', 'jma'],
      ['Size', '224,148 square metres on five floors, completed in July 2010 and later extended.', 'azusa yasui'],
      ['Bridge', 'Haneda Nihonbashi is a scaled-down replica in Yoshino cypress. Folding-screen scenes of early Edo stand beside it, on porcelain panels.', 'tiat'],
      ['Edo Koji', 'A shopping street modelled after a typical street of the Edo period.', 'tiat']
    ],
    src: { yasui: ['Yasui Architects & Engineers: Terminal 3', 'https://www.yasui-archi.co.jp/en/works/detail/2010_tokyoairport/index.html'], jma: ['Jun Mitsui & Associates: Terminal 3', 'https://www.jma.co.jp/en/works/new-haneda-airport-international-passenger-terminal/'], azusa: ['Azusa Sekkei: Passenger Terminal Building', 'https://www.azusasekkei.co.jp/en/work/view/104'], tiat: ['Tokyo International Air Terminal: Haneda Nihonbashi', 'https://www.tiat.co.jp/en/terminal/haneda_nihonbashi.html'] } }
};
