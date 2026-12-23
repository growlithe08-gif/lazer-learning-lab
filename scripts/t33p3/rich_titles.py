"""Titles for the T33-P3 rich-profile batch (23 December 2026): kept mythology dossiers, the roster, and the two Christmas rooms."""
import myth_roster
KEEP = {  # existing id -> Wikipedia title (epics, Sang Nila Utama, Badang and the duplicate SE Asian Garuda are dropped)
 'zeus':'Zeus','athena':'Athena','aphrodite':'Aphrodite','poseidon':'Poseidon','heracles':'Heracles','perseus':'Perseus','odysseus':'Odysseus',
 'medusa':'Medusa','the-minotaur':'Minotaur','jupiter':'Jupiter (god)','venus':'Venus (mythology)','aeneas':'Aeneas','romulus-and-remus':'Romulus and Remus',
 'odin':'Odin','thor':'Thor','fenrir':'Fenrir','j-rmungandr':'Jörmungandr','ra':'Ra','osiris':'Osiris','isis':'Isis','anubis':'Anubis',
 'vishnu':'Vishnu','shiva':'Shiva','ganesha':'Ganesha','rama':'Rama','arjuna':'Arjuna','the-jade-emperor':'Jade Emperor','sun-wukong':'Sun Wukong',
 'hou-yi':'Hou Yi','the-chinese-dragon':'Chinese dragon','amaterasu':'Amaterasu','susanoo':'Susanoo-no-Mikoto','kitsune':'Kitsune','gilgamesh':'Gilgamesh',
 'inanna-ishtar':'Inanna','lamassu':'Lamassu','c-chulainn':'Cú Chulainn','fionn-mac-cumhaill':'Fionn mac Cumhaill','the-dagda':'The Dagda',
 'king-arthur':'King Arthur','lancelot':'Lancelot','merlin':'Merlin','maui':'Māui','pele':'Pele (deity)','tangaroa':'Tangaroa',
 'hang-tuah':'Hang Tuah','the-naga':'Nāga',
}
DROP = ['the-iliad','the-odyssey','the-aeneid','ragnar-k','the-book-of-the-dead','the-ramayana','the-mahabharata','the-kojiki','the-epic-of-gilgamesh',
        'the-mabinogion','le-morte-darthur','kupe-and-the-voyage-to-aotearoa','the-ramakien','the-malay-annals','sang-nila-utama','badang','garuda']
# Christmas characters: (group, display name, title)
XCHAR = [
 ('folk','Santa Claus','Santa Claus'),('folk','Saint Nicholas','Saint Nicholas'),('folk','Father Christmas','Father Christmas'),('folk','Christmas elves','Christmas elf'),
 ('folk','Mrs. Claus','Mrs. Claus'),('folk','Krampus','Krampus'),('folk','Jack Frost','Jack Frost'),('folk','La Befana','Befana'),
 ('book','Ebenezer Scrooge','Ebenezer Scrooge'),('book','Rudolph the Red-Nosed Reindeer','Rudolph the Red-Nosed Reindeer'),('book','Frosty the Snowman','Frosty the Snowman'),
 ('book','The Grinch','Grinch'),('book','The Nutcracker Prince','The Nutcracker and the Mouse King'),
 ('film','Buddy the Elf','Elf (film)'),('film','Kevin McCallister','Home Alone (franchise)'),('film','Clark Griswold',"National Lampoon's Vacation (film series)"),
 ('film','George Bailey','George Bailey (It\'s a Wonderful Life)'),('film','Clarence Odbody','Clarence Odbody'),('film','Jack Skellington','Jack Skellington'),
 ('reindeer','Santa Claus\'s reindeer','Santa Claus\'s reindeer'),('reindeer','A Visit from St. Nicholas','A Visit from St. Nicholas'),
 ('reindeer','The Life and Adventures of Santa Claus','The Life and Adventures of Santa Claus'),
 ('source','A Christmas Carol','A Christmas Carol'),('source','How the Grinch Stole Christmas!','How the Grinch Stole Christmas!'),
 ('source','Home Alone','Home Alone'),('source','National Lampoon\'s Christmas Vacation','National Lampoon\'s Christmas Vacation'),
 ('source','It\'s a Wonderful Life','It\'s a Wonderful Life'),('source','The Nightmare Before Christmas','The Nightmare Before Christmas'),
 ('source','The Nutcracker','The Nutcracker'),
 ('source','Frosty the Snowman (song)','Frosty the Snowman'),
]
XSONG = [
 ('modern','All I Want for Christmas Is You'),('modern','Last Christmas'),('modern','Mistletoe (Justin Bieber song)'),('modern','Santa Tell Me'),
 ('mid','White Christmas (song)'),('mid','Rockin\' Around the Christmas Tree'),('mid','Jingle Bell Rock'),('mid','The Christmas Song'),
 ('mid','A Holly Jolly Christmas'),('mid','Christmas (Baby Please Come Home)'),
 ('rock','Fairytale of New York'),('rock','Feliz Navidad (song)'),('rock','Happy Xmas (War Is Over)'),('rock','Do They Know It\'s Christmas?'),
 ('rock','Christmas Eve/Sarajevo 12/24'),
 ('carol','Silent Night'),('carol','Jingle Bells'),('carol','We Wish You a Merry Christmas'),
 ('list','List of best-selling Christmas singles in the United States'),
]
def titles():
    t = list(KEEP.values()) + [r[3] for r in myth_roster.R] + [x[2] for x in XCHAR] + [x[1] for x in XSONG]
    seen = []; [seen.append(x) for x in t if x not in seen]
    return seen
