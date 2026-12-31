# Mythology and folklore briefs received 31 December 2026, to start only after the weekly reset

The user's wording, unchanged.

---

Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the existing Mythology room files in full before editing. Keep all 12 existing traditions (Greek, Roman, Norse, Egyptian, Hindu, Chinese, Japanese, Mesopotamian, Celtic, Arthurian, Polynesian, Southeast Asian) and all existing cards (including Dullahan, Minotaur, Medusa, Oni, Ammit, huli jing, and kitsune) intact, and expand the creature catalogue with the 10 missing requested entries plus verified regional additions across Korea, Slavic Europe, the Himalayas, Persia, France, the Americas, Africa, the Middle East, Finnic/Baltic, Germanic/Alpine, Central Asia, South Asia, Oceania, and the Caribbean. Do not create any new wings and do not add any "bonus" or "+1" labels anywhere. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Required Entries & Expanded Regional Roster (Lazy-Loaded Regional Shards)
Tag every card explicitly by classification ("Myth", "Folktale", "Modern Folklore / Cryptid", or "Historical Predation / Folklore"), include original script and romanization, region, earliest attested source, attributed descriptions ("traditions describe", "accounts vary", "historians record"), and omit blank fields cleanly. Verify via Wikidata SPARQL (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent):
- Korea: Kumiho / Gumiho (구미호, cross-linked as sibling fox-spirit cards to existing huli jing and kitsune), Dokkaebi (도깨비), Haetae / Haechi (해태 / 해치), Bulgasari (불가사리).
- Slavic Europe: Baba Yaga (Баба-Яга), Koschei the Deathless (Кощей Бессмертный), Leshy (Леший), Rusalka (Русалка), Vodyanoy (Водяной), Domovoy (Домовой), Zhar-ptitsa / Firebird (Жар-птица).
- Himalayas (Tibet, Nepal, Bhutan, Ladakh): Yeti / Migoi (tagged regional folklore / cryptid), Khyung / Himalayan Garuda, Sengge (Snow Lion), Druk (Bhutan thunder dragon).
- Persia / Greater Iran: Manticore (Ctesias / Pliny accounts), Simurgh (سیمرغ), Huma (هما), Peri (پری), Div (دیو).
- France & Western European regional lore: Beast of Gevaudan (1764-1767; tagged explicitly as documented historical predation / folklore accounts), Melusine, Tarasque, Lutin.
- Americas: Camazotz (Maya, Popol Vuh), Chupacabra (Puerto Rico / Americas, first reported 1995; tagged modern folklore / cryptid), Quetzalcoatl (Aztec / Mesoamerica), Amaru (Andean), Saci-Perere, Curupira, and Boto (Brazil).
- Ancient Mediterranean addition: Strix (Roman / ancient Mediterranean tradition; keep entity ID and search tag strictly distinct from the biological owl genus Strix) plus Draugr (Old Norse draugr / aptrgangr, added alongside existing Norse cards).
- Sub-Saharan Africa, Arabic/North Africa, Finnic/Baltic, Germanic/Alpine, Central Asia, South Asia, Australia & Caribbean: Anansi (Akan), Mami Wata, Grootslang, Jinn, Ghul, Roc (Rukh), Bahamut, Aitvaras (Baltic), Krampus and Wolpertinger (Alpine), Tulpar (Turkic-Mongolic), Vetala (South Asian frame tales), public non-restricted Rainbow Serpent accounts (respecting closed/initiated Indigenous boundaries), Soucouyant (Trinidad and Tobago), and Rolling Calf (Jamaica).

2. UI, Contrast & Verification Gate
- Keep new regional shards lazy-loaded on demand so initial 375px load stays light. Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid cell text in <span> so glossary links never break lines, and keep the plain-language toy-style notice on plaques and footers.
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on the modified pages, verify search/filtering across all new creatures at 1280px and 375px (0 JS errors, 0 horizontal overflow, intact .ss-fig .hg-plate frames), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the exact brief for Brief Wing 07 Room 09 (Folklore & Fairy Tales Around the World) in qa/briefs/ in full before editing. Build Folklore & Fairy Tales Around the World inside Wing 07 in unbroken ascending order with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Global Tale Collections & Oral Cycles (Original-Prose Summaries Only)
Summarize every tale in concise original prose (never copying modern copyrighted translations or illustrations) via Wikidata SPARQL (mul + en labels; wait 62-65 s on HTTP 429 and never change the user agent) and public scholarly indexes:
- Korea: Dangun and Jumong foundation accounts, Jeoseung Saja underworld tales, and classic Joseon folktales.
- Slavic Europe: Afanasyev-collected Baba Yaga, Koschei, and Firebird cycles.
- France & Germanic/Alpine: Charles Perrault (1697) and Brothers Grimm (1812-1857) tale comparisons (tracking variant endings neutrally).
- Americas & Caribbean: Popol Vuh Hero Twins, Haudenosaunee and Plains Coyote/Raven trickster cycles, Brazilian forest/river tales, and Caribbean Anansi / Soucouyant oral stories.
- Africa, Arabic/North Africa, Finnic/Baltic, Central Asia, South Asia & Australia: One Thousand and One Nights frame cycle (Scheherazade, Sinbad), Kalevala (Vainamoinen, Louhi, Sampo), Alpamysh, Manas, and Nasreddin Hodja tales, Panchatantra and Baital Pachisi (Vetala) riddle cycles, Bengali Bonbibi forest-guardian lore, and public non-restricted Aboriginal Australian Tiddalik / Dreaming narratives (never reproducing restricted or initiated lore).
- Enforce the eight-rule profile naming standard on all real collectors, editors, and translators (public or pen name as headline; hide middle-name-only legal names while keeping them searchable; omit birth names of transgender and non-binary people on purpose). Omit blank fields cleanly.

2. 3D Story-Archive Hall & Verification Gate
- Build a warm oiled-oak, honed-limestone, and brushed-brass folklore reading hall (regional folio shelves, oral-circle bench, variant-comparison desk, and lantern alcove) using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs. Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
- Render cast/banner art (preserving RGBA alpha transparency on assets/t16/room/<page>.webp) using only supported guide badges (backpack, compass, goggles, scarf, star), run python3 scripts/rebuild_all.py alone, qa/check-no-public-slots-dom.js 8798, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, and room_accept.js at 375px, inspect 1280px and 375px screenshots (contrast >= 4.5:1 with !important paper ink, grid text wrapped in <span>), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the newly built Folklore & Fairy Tales Around the World files in full before editing. Build its ordinary sequential companion room (Tale-Type Indexing [ATU], Motif Numbers & Oral Transmission Drift) right after Room 09 in Wing 07, numbered in one unbroken ascending run with zero "bonus" or "+1" labels anywhere on the site and zero new wings. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Classification Systems & Oral Drift Mechanics
- Cover Antti Aarne (1910), Stith Thompson (1928/1961, plus the Motif-Index of Folk-Literature), and Hans-Jorg Uther (2004, ATU revision) under the eight-rule profile naming standard (Wikidata mul + en labels; wait 62-65 s on HTTP 429 and never change the user agent).
- Explain major ATU bands (Animal Tales, Tales of Magic, Religious Tales, Realistic Tales, Tales of the Stupid Ogre, Anecdotes and Jokes, Formula Tales) alongside scholarly debates over Eurocentric index bias and phylogenetic vs. historic-geographic ("Finnish school") tracking of oral variants, presented neutrally without picking a side.
- Build an interactive Tale-Variant Comparison & ATU Band Explorer letting visitors compare parallel plots (such as Cinderella-type, Flood-type, and Clever-Trickster variants) across regions and trace how settings, helpers, and endings shift during retelling.

2. 3D Index Hall & Verification Gate
- Build a matching oiled-oak, honed-limestone, and brushed-brass card-catalogue hall using scene3d(k), solids3, bounds3, mood, camPitch, camDist, camBox, start, and k.occluders on overhead roofs. Anchor horizontal cyl() rods with y - length / 2, keep shader uniform lists outside mesh.material.userData, set userData.outlineParameters = { visible: false } on any custom ShaderMaterial, and draw both sides with ink lines off on open models.
- Render cast/banner art (preserving RGBA alpha transparency on assets/t16/room/<page>.webp) using only supported guide badges (backpack, compass, goggles, scarf, star), run python3 scripts/rebuild_all.py alone, qa/check-no-public-slots-dom.js 8798, reach.js alone with ?gl=force&gfx=low&season=off#<canvasId>, and room_accept.js at 375px, inspect 1280px and 375px screenshots (contrast >= 4.5:1 with !important paper ink, grid text wrapped in <span>, plain-language toy-style notice on plaques and footers), update handoff.md, and report.
Move Vetala out of the grouped South Asia bullet and create a dedicated lazy-loaded South Asia / India folklore shard inside the Mythology creature archive (zero "bonus" or "+1" labels, zero new wings, Week of December 30, 2026 stamp in data.js PATCH_NOTES):
- Rakshasa (राक्षस — Sanskrit epic, Puranic, and folk accounts; noting how portrayals range from fierce antagonists to righteous figures such as Vibhishana)
- Vetala / Baital (वेताल — frame-tale riddle spirit of the Vetala Panchavimshati / Baital Pachisi)
- Pishacha (पिशाच — Sanskrit epic, Puranic, and regional folk accounts)
- Yaksha and Yakshi (यक्ष / यक्षी — nature and treasure guardians across Hindu, Buddhist, and Jain traditions)
- Gandharva and Apsara (गन्धर्व / अप्सरा — celestial musicians and dancers in classical literature and temple sculpture)
- Naga (नाग — serpent beings across South and Southeast Asian lore, cross-linked to existing Hindu and Southeast Asian entries without duplicating cards)
- Bhoot / Preta (भूत / प्रेत — regional ghost and restless-spirit folklore across North and South India)
Verify via Wikidata SPARQL (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent), include original script and romanization, tag each card accurately ("Myth" or "Folktale"), use attributed phrasing ("traditions describe", "texts portray"), and omit blank fields cleanly.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, the Mythology room creature shards, and the Folklore & Fairy Tales Around the World files (Brief Wing 07 Room 09) in full before editing. Add all eight regional folklore clusters below into their lazy-loaded regional shards without overwriting any existing entries, without creating any new wings, and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Complete Eight-Cluster Folklore & Creature Addition (Lazy-Loaded Shards)
Summarize every entry in concise original prose (never copying modern copyrighted translations or illustrations). Tag each entry accurately ("Myth", "Folktale", "Modern Folklore / Cryptid", or "Oral Epic"), include original script and romanization where applicable, cross-link World Religions entries cleanly, and verify via Wikidata SPARQL (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent). Omit blank fields cleanly:
- Sub-Saharan Africa: Anansi (Akan spider trickster), Yoruba Orisha and Ifa tale cycles (cross-linked to World Religions), Mami Wata water spirits, Tokoloshe (Southern Africa), Grootslang (Southern Africa), and Kongamato (Central Africa; tagged regional folklore / cryptid).
- Arabic, Levantine & North African Folklore: Jinn, Ghul, Roc (Rukh), Bahamut, One Thousand and One Nights frame-tale cycles (Scheherazade, Sinbad), and Berber / Amazigh oral tales.
- Finnic, Baltic & Uralic: Kalevala cycle (Vainamoinen, Louhi, the Sampo), Hiisi sacred-grove spirits, Baltic Laima (fate), and Aitvaras (household dragon-spirit).
- Germanic & Alpine (kept distinct from Norse myth): Krampus, Perchta, Kobold, Nix / Lorelei, Wolpertinger, and the Brothers Grimm folktale collection indexed by Aarne-Thompson-Uther (ATU) tale-type numbers.
- Turkic, Mongolic & Central Asian: Alpamysh and Manas oral epics, Tulpar (winged horse), Erlik (underworld ruler), and Nasreddin Hodja teaching jokes.
- South Asian Regional Folklore (distinct from pan-Hindu epic canon): Tamil Sangam landscape lore (tinai poetic landscapes), Bengali Bonbibi (Sundarbans forest guardian revered across communities), Vetala riddle tales (Baital Pachisi, cross-linked to the Vetala creature card without duplicating IDs), and Panchatantra animal fables.
- Aboriginal Australian & Torres Strait Islander: Public, non-restricted Dreaming (Tjukurpa) accounts shared openly by communities (including the Rainbow Serpent and Tiddalik the frog), strictly respecting closed and initiated boundaries without claiming to reveal restricted lore.
- Caribbean & Afro-Diasporic (cross-linked to Afro-diasporic heritage notes in World Religions): Soucouyant (Trinidad and Tobago), La Diablesse, Papa Bois, Duppy (Jamaica), and Rolling Calf (Jamaica).

2. Naming, Contrast & Verification Gate
- Enforce the eight-rule profile naming standard on all real collectors, compilers, and translators (public or pen name as headline; hide middle-name-only legal names while keeping them searchable; omit birth names of transgender and non-binary people on purpose).
- Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid-cell text in <span> so glossary links never break lines, and keep the plain-language toy-style notice on plaques and footers.
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on the modified pages, verify search/filter hits for every single entry above at 1280px and 375px (0 JS errors, 0 horizontal overflow, intact .ss-fig .hg-plate frames), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, the Mythology room creature shards, and the Folklore & Fairy Tales Around the World files (Brief Wing 07 Room 09) in full before editing. Expand the existing lazy-loaded regional shards with additional notable folklore, oral epics, and legendary beings that you identify from verifiable traditions across underrepresented regions—without duplicating or overwriting any existing card, without creating any new wings, and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Selection & Verification Gate (Zero Unverified Additions)
- Prioritize regions and traditions with the fewest current entries across Africa, the Americas, Oceania, Central/North/South/Southeast Asia, the Middle East, and regional Europe.
- Add an entry only when it has both a confirmed Wikidata item (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent) and at least one readable primary literary, folkloric, or historical source. Skip any candidate whose details are unclear or unattested rather than guessing.
- Check existing entity IDs, original scripts, romanizations, and aliases before adding so sibling traditions are cross-linked instead of duplicated (for example, keeping mythological creatures distinct from biological genera that share a Latin name).
- Respect closed, sacred, or initiated Indigenous and religious boundaries: include only public, openly shared accounts and never claim to reveal restricted teachings.

2. Card Schema & Naming Rules
- Tag every added card accurately ("Myth", "Folktale", "Oral Epic", "Modern Folklore / Cryptid", or "Historical Predation / Folklore"), include original script and romanization where applicable, earliest attested source, and concise original-prose summaries using attributed wording ("traditions describe", "accounts vary", "historians record"). Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" strings).
- Apply the eight-rule profile naming standard to any real collectors, compilers, or translators (public or pen name as headline; hide middle-name-only legal names while keeping them searchable; show "Birth / legal name: ..." only when substantially different; omit birth names of transgender and non-binary people on purpose).

3. UI, Contrast & Verification Gate
- Keep every new entry inside the existing on-demand regional shards so initial 375px mobile payload stays light. Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid-cell text in <span> so glossary links never break lines, and keep the plain-language notice ("models and animations are toy-style interpretations and not 1:1 with real life") on plaques and footers.
- Serve locally on 127.0.0.1:8798, run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on the modified pages, verify search and filter hits at 1280px and 375px (0 JS errors, 0 horizontal overflow, intact .ss-fig .hg-plate frames), log the exact list of added entries by region in handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, photo-folder-scan.js, scripts/build-photo-manifest.py, scripts/t54/stage_open_photos.py, room-dossiers.js, and the Mythology room creature shards in full before editing. Wire a clean picture placeholder slot onto every creature card (and every newly added deity, hero, legendary mortal, and spirit card) without creating any new wings and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

1. Picture Placeholder Slot on Every Creature & Figure Card
- Give every creature card (existing and newly added) a deterministic lowercase slot path under assets/myth/<slug>.jpg (keeping entity IDs distinct where a mythological being shares a Latin name with a biological genus, e.g., strix-myth.jpg rather than colliding with owl slots).
- Register every slot inside the expected slot manifest (keeping scripts/build-photo-manifest.py deduplicated to one row per path) and add its verified Wikidata Q-ID to qa/slot-qids.json so both photo-folder-scan.js (local folder check) and scripts/t54/stage_open_photos.py (strict P18 open-licence staging: Public domain, CC0, CC BY, CC BY-SA only) pick up every card automatically.
- Render each frame using .ss-fig .hg-plate sized to the inline width managed by lll-smart-fit.js so no frame ever collapses at 1280px or 375px. When no promoted .jpg file is present yet, display a clean, non-leaking illustrated silhouette/emblem plate (passing qa/check-no-public-slots-dom.js with 0 public placeholder-text leaks and 0 broken <img> 404s).

2. Shared Four-Category Figure Schema (Lazy-Loaded Regional Shards)
Extend the on-demand regional shards so every culture supports four distinct classification tags alongside creatures:
- Deity (primordial, creator, sky/earth/sea/underworld, craft, wisdom, healing, or household deity)
- Hero (demigod, quest hero, dragon/monster slayer, culture hero, or epic champion)
- Legendary Mortal (semi-historical ruler, poet-sage, prophet/oracle figure in literary myth, trickster elder, or folkloric chronicler — noting plainly where historians treat the figure as legendary, composite, or tied to a documented historical person)
- Spirit (nature/forest/river/mountain spirit, ancestor or household guardian, psychopomp, fate spirit, or fairy/otherworld being)

Every entry must include:
- Headline name, original-language script, romanization, and alternate titles/epithets.
- Culture / tradition, sub-region, and classification badge (Deity, Hero, Legendary Mortal, Spirit, or Creature subtype).
- Domain / role, kinship and sibling/cross-tradition links (linking without duplicating cards, e.g., Greek/Roman parallels or Kumiho / huli jing / kitsune).
- Earliest attested literary, epigraphic, or oral source with approximate era and attributed phrasing ("traditions describe", "texts portray", "historians note").
- Concise original-prose summary and key episodes (never copying modern copyrighted translations or illustrations).
- Deterministic picture slot (assets/myth/<slug>.jpg) and Wikidata Q-ID (reading both mul and en labels; wait 62-65 s on HTTP 429 and never change the user agent). Omit blank fields cleanly (zero "Not yet verified", "Not yet established", or "Not on record" strings).

3. Verification Gate
- Keep light paper cards and pressed buttons at >= 4.5:1 contrast with explicit classes and !important paper ink, wrap grid-cell text in <span> so glossary links never break lines, and keep the plain-language toy-style notice on plaques and footers.
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on modified pages, inspect .ss-fig .hg-plate frame dimensions at 1280px and 375px (0 JS errors, 0 horizontal overflow, 0 non-photo 404s), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the updated Mythology room shards in full before editing. Populate complete, balanced entries for Deities, Heroes, Legendary Mortals, and Spirits across all 12 core traditions inside the lazy-loaded regional shards without overwriting existing creature cards, without creating any new wings, and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

Populate every listed figure with verified Wikidata Q-ID (mul + en labels; wait 62-65 s on HTTP 429 and never change the user agent), original script, romanization, classification tag (Deity / Hero / Legendary Mortal / Spirit), earliest attested source, concise original prose, and deterministic slot assets/myth/<slug>.jpg (omitting blank fields cleanly):

1. Greek:
- Deities: Zeus, Hera, Poseidon, Demeter, Athena, Apollo, Artemis, Ares, Aphrodite, Hephaestus, Hermes, Hestia, Dionysus, Hades, Persephone, Hecate, Nyx, Kronos, Rhea, Gaia, Uranus.
- Heroes: Heracles, Perseus, Theseus, Achilles, Odysseus, Jason, Atalanta, Bellerophon, Orpheus.
- Legendary Mortals: Helen of Troy, Cassandra, Tiresias, Daedalus, Icarus, Midas, Penelope, Hector, Ariadne.
- Spirits: Nymphs (Dryads, Naiads, Nereids), Satyrs, Muses (collective entry listing all nine), Furies (Erinyes), Moirai (Fates), Thanatos, Hypnos, Charon.

2. Roman (cross-linked to Greek parallels without conflating distinct Roman origins):
- Deities: Jupiter, Juno, Neptune, Minerva, Mars, Venus, Apollo, Diana, Vulcan, Mercury, Vesta, Ceres, Bacchus, Pluto, Janus, Saturn, Quirinus, Bellona, Fortuna.
- Heroes: Aeneas, Romulus and Remus, Horatius Cocles, Camilla.
- Legendary Mortals: Numa Pompilius, Lucretia, Mucius Scaevola, Cloelia, Sibyl of Cumae.
- Spirits: Lares, Penates, Genius, Manes, Lemures, Faunus.

3. Norse:
- Deities: Odin, Frigg, Thor, Sif, Freyr, Freyja, Njord, Tyr, Heimdall, Baldr, Loki, Hel, Skadi, Idunn, Bragi, Forseti, Ran, Aegir.
- Heroes: Sigurd (Siegfried), Brynhildr, Beowulf (cross-linked to Old English epic context), Starkad, Hervor.
- Legendary Mortals: Ragnar Lothbrok, Lagertha, Egill Skallagrimsson (noted as historical skald with legendary saga layers), Volund (Wayland the Smith).
- Spirits: Valkyries, Norns (Urd, Verdandi, Skuld), Disir, Landvaettir, Light Elves (Ljosalfar), Dwarves (Dvergar), Huginn and Muninn.

4. Egyptian:
- Deities: Ra, Amun, Osiris, Isis, Horus, Set, Nephthys, Anubis, Thoth, Hathor, Sekhmet, Bastet, Ptah, Sobek, Khnum, Maat, Nut, Geb, Shu, Tefnut, Taweret, Bes.
- Heroes: Horus the Younger (cross-linked to Deity card without duplicating ID), Setna Khaemweset (literary prince-magician cycle).
- Legendary Mortals: Imhotep (historical architect later deified — tagged clearly), Sinuhe, Djedi, Merikare.
- Spirits: Ka, Ba, Akh (soul aspects), Shemsu Hor, Four Sons of Horus, Aker.

5. Hindu (respecting living devotional reverence with attributed, respectful wording):
- Deities: Brahma, Vishnu, Shiva, Devi / Mahadevi, Lakshmi, Saraswati, Parvati, Durga, Kali, Ganesha, Kartikeya (Murugan), Indra, Agni, Varuna, Surya, Chandra, Yama, Hanuman.
- Heroes: Rama, Krishna (cross-linked to Vishnu avatar lineage), Arjuna, Bhima, Yudhishthira, Karna, Abhimanyu, Lakshmana, Savitri.
- Legendary Mortals: Sita, Draupadi, Vyasa, Valmiki, Narada, Harishchandra, Markandeya, Gargi Vachaknavi.
- Spirits: Yaksha, Yakshi, Gandharva, Apsara, Kinnara, Vidyadhara, Maruts, Pitrs (ancestral spirits; cross-linked cleanly to existing South Asia creature cards without duplicate IDs).

6. Chinese:
- Deities: Jade Emperor (Yuhuang Dadi), Queen Mother of the West (Xiwangmu), Guanyin, Mazu, Guan Yu (historical general later deified — noted plainly), Caishen, Zao Jun (Kitchen God), Chenghuang (City God), Fuxi, Nuwa, Shennong, Chang'e, Hou Yi, Erlang Shen, Nezha.
- Heroes: Yu the Great, Sun Wukong, Hua Mulan, Yue Fei (historical general with folkloric layers), Wu Song.
- Legendary Mortals: Yellow Emperor (Huangdi), Cangjie, Qu Yuan (historical poet tied to Duanwu lore), Meng Jiangnu, Liang Shanbo and Zhu Yingtai (Butterfly Lovers).
- Spirits: Tudi Gong (Earth God), Menshen (Door Gods), Tudipo, Mountain and River Spirits (Shanshen / Heshen), Fox Spirits (cross-linked to existing huli jing card).

7. Japanese:
- Deities (Kami): Amaterasu, Tsukuyomi, Susanoo, Izanagi, Izanami, Inari, Hachiman, Tenjin (Sugawara no Michizane — historical scholar deified), Raijin, Fujin, Benzaiten, Ebisu, Daikokuten, Ame-no-Uzume, Sarutahiko.
- Heroes: Yamato Takeru, Momotaro, Kintaro, Minamoto no Yoshitsune (historical figure with legend cycle), Tomoe Gozen.
- Legendary Mortals: Abe no Seimei (historical onmyoji with folkloric tales), Urashima Taro, Princess Kaguya (Taketori Monogatari), Ono no Komachi, Musashibo Benkei.
- Spirits: Yokai families (cross-linked to existing Oni and kitsune cards), Kodama, Yuki-onna, Zashiki-warashi, Tsukumogami, Yurei.

8. Mesopotamian (Sumerian, Akkadian, Babylonian, Assyrian):
- Deities: An (Anu), Enlil, Enki (Ea), Inanna (Ishtar), Utu (Shamash), Nanna (Sin), Ninhursag, Marduk, Ashur, Ereshkigal, Nergal, Ninurta, Dumuzid (Tammuz), Tiamat, Apsu.
- Heroes: Gilgamesh, Enkidu, Lugalbanda, Enmerkar, Etana.
- Legendary Mortals: Utnapishtim (Ziusudra / Atrahasis), Adapa, Enheduanna (earliest named author — historical priestess-poet), Shiduri.
- Spirits: Apkallu (seven sages), Lamassu / Shedu, Igigi, Anunnaki, Utukku, Gallu.

9. Celtic (Irish, Welsh, Scottish, Gaulish, Breton):
- Deities: The Dagda, The Morrigan, Lugh, Brigid, Danu, Manannan mac Lir, Nuada, Aengus, Cernunnos, Belenus, Epona, Rhiannon, Arawn, Taranis.
- Heroes: Cu Chulainn, Fionn mac Cumhaill, Oisin, Diarmuid Ua Duibhne, Pwyll, Culhwch, Lleu Llaw Gyffes.
- Legendary Mortals: Deirdre, Grainne, Emer, Taliesin, Amergin Gluingel, Medb, Conchobar mac Nessa.
- Spirits: Aos Si (Sidhe), Banshee (Bean Si), Puca, Selkie, Kelpie, Brownie, Tylwyth Teg (cross-linked to existing Dullahan card).

10. Arthurian:
- Deities / Otherworld Rulers: Gwyn ap Nudd, Morgan le Fay (evolving from Otherworld healer/sorceress to medieval court figure — noted across texts).
- Heroes: King Arthur, Lancelot, Gawain, Perceval, Galahad, Tristan, Bedivere, Kay, Gareth, Yvain.
- Legendary Mortals: Guinevere, Merlin (Myrddin), Iseult (Isolde), Uther Pendragon, Gorlois, Elaine of Astolat, Viviane / Nimue (Lady of the Lake).
- Spirits: Lady of the Lake (cross-linked where distinct), Green Knight (Bertilak de Hautdesert), Questing Beast (cross-linked to creature entries).

11. Polynesian (Hawaiian, Maori, Samoan, Tahitian, Tongan):
- Deities: Tangaroa (Kanaloa / Ta'aroa), Tane (Kane), Tu (Ku), Rongo (Lono), Pele, Hina, Papa (Papatuanuku), Rangi (Ranginui), Haumia-tiketike, Tawhirimatea, Poli'ahu, Kamapua'a.
- Heroes: Maui, Rata, Tawhaki, Wahieroa, Hi'iakaikapoliopele.
- Legendary Mortals: Kupe, Paikea, Hotu Matu'a, Mo'ikeha, Lohi'au.
- Spirits: Tiki, Aumakua (ancestral family guardians), Menehune, Patupaiarehe, Taniwha, Tipua.

12. Southeast Asian (covering Singapore, Malaysia, Indonesia, Thailand, Vietnam, Philippines, Myanmar, Cambodia, Laos):
- Deities: Bathala, Mayari, Apolaki, Bakunawa (Philippines); Dewi Sri, Nyai Roro Kidul, Batara Guru (Indonesia); Phra Mae Thorani, Nang Kwak (Thailand/mainland SEA); Lac Long Quan and Au Co (Vietnam); Nat pantheon heads such as Min Mahagiri (Myanmar); Neak Ta territorial deities (Cambodia).
- Heroes: Hang Tuah (Malaysia/Singapore Malay Sejarah Melayu tradition), Badang (classic Singapura strongman account in the Malay Annals), Thanh Giong and Le Loi (Vietnam), Lam-Ang (Ilocano Biag ni Lam-ang, Philippines), Panji (Java), Phra Aphai Mani (Thailand).
- Legendary Mortals: Sang Nila Utama (founder narrative of Singapura), Tun Perak, Princess Raden Galuh, Putri Gunung Ledang, Lady Trieu (historical leader with folkloric cycle), Nang Nak (Mae Nak Phra Khanong, Thailand).
- Spirits: Orang Bunian, Pontianak / Kuntilanak, Toyol, Penanggalan (Malaysia/Singapore/Indonesia), Phi spirits and Nang Tani (Thailand/Laos), Diwata and Anito (Philippines), Thirty-Seven Nats (Myanmar), Ma da (Vietnam).

Verification Gate:
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on modified pages, verify search/filter across Deity, Hero, Legendary Mortal, and Spirit at 1280px and 375px (contrast >= 4.5:1 with !important paper ink, grid text wrapped in <span>, intact .ss-fig .hg-plate frames, 0 JS errors, 0 horizontal overflow), update handoff.md, and report.
Only run when the 30 December 2026 pause is lifted. Read handoff.md, CLAUDE.md, PRODUCT.md, DESIGN.md, and the updated Mythology and Folklore (Brief Wing 07 Room 09) shards in full before editing. Populate complete, balanced entries for Deities, Heroes, Legendary Mortals, and Spirits across all 14 expanded regional traditions inside the lazy-loaded shards without overwriting existing cards, without creating any new wings, and without adding any "bonus" or "+1" labels anywhere on the site. Stamp updates under Week of December 30, 2026 (30 December 2026 / 2026-12-30) in data.js (PATCH_NOTES), and leave terms, privacy, cookies, "names read 9 December 2026", the Dec 9 changelog order, "Republic of Singapore", the 195-country research, and "Read 23 December 2026" source dates untouched.

Populate every listed figure with verified Wikidata Q-ID (mul + en labels; wait 62-65 s on HTTP 429 and never change the user agent), original script, romanization, classification tag (Deity / Hero / Legendary Mortal / Spirit), earliest attested source, concise original prose, and deterministic slot assets/myth/<slug>.jpg (respecting closed/initiated Indigenous and religious boundaries strictly and omitting blank fields cleanly):

1. Korea:
- Deities: Hwanin, Hwanung, Samshin Halmeoni, Jowangsin (kitchen deity), Yongwang (dragon king), Sansin (mountain deity), Chilseong.
- Heroes: Jumong (Dongmyeong of Goguryeo), Onjo, Bak Hyeokgeose, Hong Gildong (Joseon literary hero).
- Legendary Mortals: Dangun Wanggeom, Ungnyeo, Princess Bari (Bari Gongju), Shim Cheong, Heungbu and Nolbu.
- Spirits: Jeoseung Saja, Dokkaebi (cross-linked to creature card), Gwishin, Teoju (site guardian), Seongju (household guardian).

2. Slavic Europe:
- Deities: Perun, Veles, Svarog, Dazhbog, Mokosh, Stribog, Lada, Morana (Marzanna), Chernobog and Belobog (explicitly noting scholarly debate over late attestation).
- Heroes: Ilya Muromets, Dobrynya Nikitich, Alyosha Popovich (bogatyri), Prince Ivan, Vasilisa the Beautiful, Sadko.
- Legendary Mortals: Svyatogor, Mikula Selyaninovich, Princess Olga (historical ruler with chronicle legend cycle), Janosik (Carpathian folk hero).
- Spirits: Domovoy, Leshy, Vodyanoy, Rusalka, Kikimora, Bannik, Poludnitsa, Bereginya (cross-linked without duplicating existing creature cards).

3. The Himalayas (Tibet, Nepal, Bhutan, Ladakh):
- Deities: Gesar's heavenly patrons, Nyatri Tsenpo's sky-cord lineage, Machig Labdron (historical yogini revered in tradition), Kumari (living-goddess institution in Nepal), Macchindranath / Bunga Dyah.
- Heroes: King Gesar of Ling, Pema Lingpa (historical terton with folkloric cycle).
- Legendary Mortals: Milarepa (historical poet-yogi with biographical tales), Songtsen Gampo and Princess Wencheng / Bhrikuti (historical figures with legend layers), Padmasambhava (Guru Rinpoche).
- Spirits: Lu (subterranean/water spirits), Tsen, Gyalpo, Mamo, Drala, Lakhey (Nepal masked dance tradition).

4. Persia / Greater Iran:
- Deities: Ahura Mazda, Mithra, Anahita, Verethragna, Tishtrya, Vayu, Rashnu, Sraosha (described respectfully alongside World Religions Zoroastrianism cross-links).
- Heroes: Rostam, Sohrab, Esfandiyar, Siavash, Arash the Archer, Zal, Garshasp.
- Legendary Mortals: Jamshid, Fereydun, Kaveh the Blacksmith, Kay Khosrow, Tahmina, Gordafarid, Scheherazade (cross-linked with One Thousand and One Nights).
- Spirits: Fravashi, Amesha Spenta (immortal benefactors), Peri, Div (cross-linked without duplicating creature cards).

5. France & Western European Regional Lore:
- Deities: Sequana, Sulis (cross-linked Romano-Celtic), Matronae, Abnoba.
- Heroes: Roland (Song of Roland), Olivier, Ogier the Dane, Renaud de Montauban, El Cid (Iberian Cantar de Mio Cid).
- Legendary Mortals: Charlemagne (historical ruler with chanson de geste legend cycle), Melusine (cross-linked), Joan of Arc (historical figure noted separately from legend motifs), Bluebeard and Puss in Boots (Charles Perrault literary archive).
- Spirits: Lutin, Fee (Morgane / Viviane / Melusine lineages), Drac, Korrigans (Brittany), Dame Blanche.

6. Germanic & Alpine (distinct from Norse myth):
- Deities: Frau Holle (Holda), Perchta, Ostara (noting Bede's sole early attestation neutrally), Nehalennia.
- Heroes: Siegfried (cross-linked to Norse Sigurd), Dietrich von Bern, Hildebrand, Parzival (Wolfram von Eschenbach).
- Legendary Mortals: Doctor Faustus (historical alchemist figure turned legend), Till Eulenspiegel, Pied Piper of Hamelin, William Tell (Swiss legend cycle), Baron Munchausen.
- Spirits: Kobold, Nix / Nixe, Lorelei, Erlkonig, Krampus, Bergmannlein (mine spirits), Moosweiblein.

7. Finnic, Baltic & Uralic:
- Deities: Ukko, Tapio, Mielikki, Ahti, Vellamo, Tuoni, Dievas, Perkunas, Saule, Laima, Zemyna.
- Heroes: Vainamoinen, Ilmarinen, Lemminkainen, Kalevipoeg (Estonia), Lacplesis (Latvia).
- Legendary Mortals: Louhi, Aino, Kullervo, Joukahainen.
- Spirits: Hiisi, Haltija (site/sauna/forest guardians), Aitvaras, Kaukas, Laume.

8. Sub-Saharan Africa:
- Deities: Olodumare, Obatala, Ogun, Shango, Oshun, Yemoja, Oya, Eshu (Yoruba); Nyame, Asase Yaa (Akan); Chukwu, Ala, Amadioha (Igbo); Mawu-Lisa (Fon/Vodun); Unkulunkulu (Zulu); Kaggen (San).
- Heroes: Sundiata Keita (Epic of Sundiata, Mali), Mwindo (Nyanga epic), Ozidi (Ijaw saga), Lianja (Mongo epic), Anansi (Akan trickster hero).
- Legendary Mortals: Moremi Ajasoro (Ife), Queen Amina (historical ruler with oral legend layers), Bayajidda (Hausa legend), Shaka (historical king distinguished from praise-poem motifs).
- Spirits: Orisha and Abiku (Yoruba), Chi and Ogbanje (Igbo), Mami Wata, Tokoloshe, Sangoma ancestral spirits (amadlozi).

9. Arabic, Levantine & North African Folklore:
- Deities (pre-Islamic Arabian & ancient Levantine): Baal (Hadad), Anat, Asherah, Mot, Yam, El, Allat, Al-Uzza, Manat (framed strictly as historical ancient inscriptions and literature).
- Heroes: Antarah ibn Shaddad (pre-Islamic poet-warrior), Abu Zayd al-Hilali (Taghribat Bani Hilal), Sayf ibn Dhi Yazan, Sinbad the Sailor.
- Legendary Mortals: Scheherazade, Hatim al-Tai, Majnun and Layla (Qays ibn al-Mulawwah), Juha (cross-linked with Nasreddin Hodja), Al-Khidr (revered figure in regional lore).
- Spirits: Jinn, Marid, Ifrit, Qarin, Ghul (cross-linked without duplicate IDs).

10. Turkic, Mongolic & Central Asian:
- Deities: Tengri, Umay, Erlik, Ulgen, Kayra Khan, Otuken.
- Heroes: Manas (Kyrgyz epic), Alpamysh, Koroghlu (Gorogly), Geser (Mongolic cycle cross-linked to Tibetan Gesar), Er Tostik.
- Legendary Mortals: Korkyt Ata (Dede Korkut), Nasreddin Hodja (Afandi), Oghuz Khagan, Alan Gua.
- Spirits: Albasty, Shurale, Peri (Central Asian variants), Ongon (ancestral spirits), Ezen (master spirits of mountains and rivers).

11. South Asian Regional Folklore (distinct from pan-Hindu epic canon):
- Deities: Bonbibi (Sundarbans forest guardian), Manasa (Bengal serpent deity), Mariamman and Ayyanar (Tamil village traditions), Muthappan (Kerala), Khandoba (Maharashtra).
- Heroes: Raja Vikramaditya (Vetala frame-tale king), Pabuji (Rajasthani phad epic), Alha and Udal, Silappatikaram's Kannagi (Tamil epic, later revered as Pattini).
- Legendary Mortals: Tenali Rama, Birbal (historical courtier with folkloric wit cycle), Gopal Bhar, Kovalan and Madhavi, Heer and Ranjha, Sohni and Mahiwal.
- Spirits: Rakshasa, Vetala, Pishacha, Bhoot / Preta (cross-linked to existing South Asia creature shard without duplicating IDs), Dakini (regional folk sense distinct from Vajrayana usage), Theyyam ancestral/guardian spirits.

12. The Americas (Mesoamerican, Andean, North American & Brazilian — public accounts only):
- Deities: Quetzalcoatl, Tezcatlipoca, Tlaloc, Huitzilopochtli, Coatlicue, Chalchiuhtlicue (Aztec); Kukulkan, Chaac, Ixchel (Maya); Inti, Viracocha, Pachamama, Mama Quilla (Inca/Andean); Sedna (Inuit, public accounts).
- Heroes: Hunahpu and Xbalanque (Maya Hero Twins, Popol Vuh), Raven and Coyote (public trickster cycles), Glooscap (Wabenaki), Hiawatha and Deganawidah (Haudenosaunee tradition).
- Legendary Mortals: Nezahualcoyotl (historical poet-ruler with legend layers), La Llorona (colonial/modern folklore motif), John Henry and Paul Bunyan (North American folklore), Zumbi dos Palmares (historical leader distinguished from folkloric memory).
- Spirits: Chaneque and Alux (Mesoamerica), Apu (Andean mountain spirits), Ekeko, Saci-Perere, Curupira, Boto, Iara (Brazil, cross-linked without duplicating creature IDs).

13. Aboriginal Australian & Torres Strait Islander (strictly public, non-restricted accounts):
- Deities / Ancestral Beings: Rainbow Serpent (public regional variants), Baiame (public southeastern accounts), Bunjil (Woiwurrung/Kulin public accounts), Wandjina (noting cultural stewardship and non-restricted public summary only).
- Heroes: Public non-restricted culture-hero accounts only (never reproducing initiated or gender-restricted knowledge).
- Legendary Mortals: Tiddalik (public flood-and-laughter story), historical figures noted strictly from documented colonial-era records separate from Dreaming law.
- Spirits: Mimi spirits (public Arnhem Land rock-art accounts), Yara-ma-yha-who (public folklore accounts).

14. Caribbean & Afro-Diasporic (cross-linked to World Religions heritage notes):
- Deities / Lwa / Orisha: Papa Legba, Erzulie Freda, Ogou, Baron Samedi (Haitian Vodou); Oxala, Iemanja, Xango, Oxum (Candomble / Umbanda; cross-linked cleanly to Yoruba counterparts without duplicate IDs).
- Heroes: Anansi / Anancy (Caribbean oral trickster cycle), Mackandal (historical leader with oral legend layers), Nanny of the Maroons (historical leader distinguished from legend motifs).
- Legendary Mortals: Ti Jean (Caribbean folktale cycle), Compere Lapin (Creole trickster cycle).
- Spirits: Soucouyant, La Diablesse, Papa Bois, Duppy, Rolling Calf, Caboclo and Preto Velho spirits (Umbanda; cross-linked without duplicating creature cards).

Verification Gate:
- Run python3 scripts/rebuild_all.py alone, run qa/check-no-public-slots-dom.js 8798 on modified pages, verify every card carries a valid assets/myth/<slug>.jpg slot in the manifest and qa/slot-qids.json with 0 public placeholder leaks, test search and category filters (Deity, Hero, Legendary Mortal, Spirit, Creature) at 1280px and 375px (contrast >= 4.5:1 with !important paper ink, grid text wrapped in <span>, intact .ss-fig .hg-plate frames, 0 JS errors, 0 horizontal overflow), update handoff.md, and report.
