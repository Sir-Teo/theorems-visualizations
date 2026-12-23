// Data for LING 7.5.
/** Greek words that survive in each of the 54 lines of the Rosetta Stone, editors' partial restorations included. Counted by script on the text at Greek Wikisource (https://el.wikisource.org/wiki/Στήλη_της_Ροζέττας, page text CC BY-SA 4.0); only the counts are kept here. */
export const GREEK = [21, 21, 31, 26, 19, 27, 28, 27, 27, 36, 26, 31, 32, 28, 31, 32, 28, 27, 28, 28, 30, 30, 25, 25, 26, 32, 23, 29, 32, 30, 30, 30, 27, 26, 28, 25, 28, 26, 23, 33, 24, 27, 24, 27, 22, 26, 30, 27, 23, 23, 24, 21, 21, 21];
/** The ring of Ptolemy as Young read it in 1819 (Encyclopaedia Britannica, "Egypt", art. 56, in Miscellaneous Works III, 1855, pp. 156–157) and Champollion in 1822 (Lettre à M. Dacier, pp. 6–9). A sign has a second entry where Young gave an alternative (“either MA, or simply M”). */
export const READINGS = { young: [['P'], ['T'], ['–'], ['OLE'], ['MA', 'M'], ['I', 'E'], ['OSH', 'OS']], champollion: ['P', 'T', 'O', 'L', 'M', 'AI', 'S'] };
/** Who did what and when. rows: 0 de Sacy, 1 Åkerblad, 2 Young, 3 Champollion. */
export const PEOPLE = ['de Sacy', 'Åkerblad', 'Young', 'Champollion'];
export const STEPS = [
  [1802, 0, 'De Sacy finds the places of Ptolemy, Alexander and Arsinoe in the demotic text, and says that hieroglyphs might spell foreign words by sound.'],
  [1802, 1, 'Åkerblad reads more demotic signs in the same names and proposes 29 letters; about half were later confirmed.'],
  [1811, 0, 'De Sacy suggests that a ring marks a word written by sound, such as a foreign king’s name.'],
  [1815, 2, 'Young writes to de Sacy that demotic signs come from hieroglyphs, so demotic cannot be purely alphabetic.'],
  [1819, 2, 'Young prints sound values for the ring of Ptolemy, the first for hieroglyphs. He tries Berenice too.'],
  [1821, 3, 'Champollion still holds that none of the scripts writes sounds.'],
  [1822, 3, 'Champollion’s Letter to Dacier: the alphabet of the Greek and Roman names.'],
  [1823, 3, 'In April Champollion presents a wider system to the Academy.'],
  [1823, 2, 'Young’s Account claims nine letters for himself, not the four that Champollion granted.'],
  [1824, 3, 'Champollion’s Précis prints the readings of Ramesses and Thutmose and the count of signs against words.'],
];
