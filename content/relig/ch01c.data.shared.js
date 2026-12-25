// Data for Religions and Worldviews 1.8 to 1.10. Contents lists, counts of our own and short quotations; sources beside each block. Read on 24 December 2026.

/* 1.8. Contents pages and lists. Müller 1870, lecture 1 (the eight “religions” with sacred books); Tiele, Outlines, 4th edition 1888 (the three “universal religions”); C. C. Bonney’s opening address in Barrows (ed.) 1893, pp. 70–71;
   FSCJ World Religions, World Religions I (both LibreTexts copies), Ondich and Cory 2024, Burke, Scriptures of the World’s Religions; Pew Research Center 2025, groups with a figure of their own. */
export const LISTS = [
  { id: 'mul', short: 'Mü', name: 'Müller, 1870', era: 'old', what: 'religions with sacred books' },
  { id: 'tie', short: 'Ti', name: 'Tiele, 1877', era: 'old', what: '“universal religions”' },
  { id: 'bon', short: 'Bo', name: 'Bonney, Chicago 1893', era: 'old', what: 'an opening address' },
  { id: 'fsc', short: 'FS', name: 'FSCJ textbook', era: 'book', what: 'chapters' },
  { id: 'lum', short: 'Lu', name: 'Lumen textbook', era: 'book', what: 'chapters' },
  { id: 'ond', short: 'On', name: 'Ondich and Cory, 2024', era: 'book', what: 'parts' },
  { id: 'bur', short: 'Bu', name: 'Burke, scriptures', era: 'book', what: 'chapters' },
  { id: 'pew', short: 'Pw', name: 'Pew, 2020 figures', era: 'count', what: 'groups with their own figure' },
];
/** Named in which lists. people: millions, own: true if the count is a world estimate of its own (Pew, 2020), floor: only a national count (census of India, 2011). reach: [largest share of any one of six world regions in %, where].
   other: Pew names it among its “other religions”, so it has at most their 172 million. */
export const ROWS = [
  { id: 'chr', name: 'Christianity', in: 'mul tie bon fsc lum ond bur pew', people: 2300, own: true, reach: [85, 'Latin America and the Caribbean'], book: true },
  { id: 'isl', name: 'Islam', in: 'mul tie bon fsc lum ond bur pew', people: 2000, own: true, reach: [94, 'the Middle East and North Africa'], book: true },
  { id: 'bud', name: 'Buddhism', in: 'mul tie bon fsc lum ond bur pew', people: 324, own: true, reach: [7, 'Asia and the Pacific'], book: true },
  { id: 'hin', name: 'Hinduism', in: 'mul bon fsc lum ond bur pew', people: 1200, own: true, reach: [26, 'Asia and the Pacific'], book: true },
  { id: 'jew', name: 'Judaism', in: 'mul bon fsc lum ond bur pew', people: 14.8, own: true, reach: [1.6, 'the Middle East and North Africa'], book: true },
  { id: 'con', name: 'Confucianism', in: 'mul bon fsc lum ond', book: true },
  { id: 'dao', name: 'Daoism', in: 'mul bon fsc lum ond', book: true, other: true },
  { id: 'shi', name: 'Shinto', in: 'bon fsc lum ond', other: true },
  { id: 'zor', name: 'Zoroastrianism', in: 'mul bon lum bur', book: true, other: true },
  { id: 'sik', name: 'Sikhism', in: 'lum ond', people: 20.8, floor: true, other: true },
  { id: 'jai', name: 'Jainism', in: 'lum ond', people: 4.5, floor: true, other: true },
  { id: 'bah', name: 'Baha’i Faith', in: 'ond', other: true },
  { id: 'ind', name: 'Indigenous traditions', in: 'ond', other: true },
  { id: 'pag', name: 'Pagan and Wiccan paths', in: 'ond', other: true },
  { id: 'syn', name: 'Syncretic traditions', in: 'ond' },
  { id: 'the', name: 'Theism', in: 'bon' },
  { id: 'non', name: 'No religion', in: 'pew', people: 1900, own: true, reach: [33, 'Asia and the Pacific'] },
].map((r) => ({ ...r, in: r.in.split(' ') }));
export const OTHER = { people: 172, share: 2.2 }; // millions in Pew’s “other religions”, 2020
/** Words in the tradition chapters of the FSCJ book (LibreTexts copy), counted by machine on 24 December 2026 without the credit lists at the page ends. Our count, no text of the book. */
export const WORDS = { chr: 8287, jew: 7320, cd: 6882, hin: 5291, isl: 4718, bud: 4581, shi: 3396 };

/* 1.9. Passages: The Rule of St Benedict, tr. L. J. Doyle 1948 (Project Gutenberg 50040); W. James, The Varieties of Religious Experience, 1902 (Project Gutenberg 621).
   part and power are our own reading. part: 1 symbols, 2 moods and motivations, 3 order of existence, 4 why it seems real (Geertz’s parts 4 and 5), 0 none. power: 0 nobody, 1 an authority is accepted, 2 someone commands or can punish. */
export const PASSAGES = [
  { book: 'rule', at: 'Prologue', text: 'And so we are going to establish a school for the service of the Lord.', part: 0, power: 2, why: 'a school has teachers and pupils; the Prologue goes on to speak of strictness' },
  { book: 'rule', at: 'chapter 2', text: 'he is believed to hold the place of Christ in the monastery', part: 1, power: 1, why: 'the abbot stands for Christ, and is accepted as such' },
  { book: 'rule', at: 'chapter 5', text: 'as soon as anything has been ordered by the Superior, receive it as a divine command', part: 4, power: 2, why: 'an order is heard as God’s own word' },
  { book: 'rule', at: 'chapter 5', text: 'if the disciple obeys with an ill will … his work will not be acceptable to God', part: 2, power: 2, why: 'the will inside counts, and a punishment is named in the same chapter' },
  { book: 'rule', at: 'chapter 7', text: 'No longer will his motive be the fear of hell, but rather the love of Christ, good habit and delight in the virtues', part: 2, power: 0, why: 'a lasting motive that has grown out of practice' },
  { book: 'rule', at: 'chapter 20', text: 'not in saying a great deal that we shall be heard, but in purity of heart and in tears of compunction', part: 2, power: 0, why: 'the feeling of the person who prays' },
  { book: 'rule', at: 'chapter 23', text: 'let him be placed under excommunication, provided that he understands the seriousness of that penalty', part: 0, power: 2, why: 'a penalty, after three warnings' },
  { book: 'rule', at: 'chapter 58', text: 'let him be divested of his own clothes which he is wearing and dressed in the clothes of the monastery', part: 1, power: 1, why: 'the clothes are a sign, and the house gives them' },
  { book: 'james', at: 'lecture II', text: 'the individual transacts the business by himself alone', part: 0, power: 0, why: 'it says who acts, and that nobody stands between' },
  { book: 'james', at: 'lecture II', text: 'The relation goes direct from heart to heart, from soul to soul, between man and his maker.', part: 2, power: 0, why: 'an inward bond without a go-between' },
  { book: 'james', at: 'lecture III', text: 'the belief that there is an unseen order, and that our supreme good lies in harmoniously adjusting ourselves thereto', part: 3, power: 0, why: 'it names an order of existence' },
  { book: 'james', at: 'lecture III', text: 'a sense of reality, a feeling of objective presence', part: 4, power: 0, why: 'it is about how the unseen comes to seem real' },
  { book: 'james', at: 'lecture XX', text: 'in the solitude of his room or of the fields he still feels the divine presence', part: 4, power: 0, why: 'presence is felt, alone' },
  { book: 'james', at: 'lectures XI–XIII', text: 'in Catholic discipline, we obey our superior not as mere man, but as the representative of Christ', part: 1, power: 2, why: 'James reports a rule of obedience of their own time' },
];
/** Our word counts by form, not by sense, 24 December 2026. n: words in all. power and inner follow FAMILIES. Texts: Project Gutenberg 50040 (from the Prologue on), 1653 (from the first book on), 621, 66484; Geertz’s essay from a scanned course copy, so a few words may be misread. */
export const FAMILIES = [
  { side: 'power', name: 'authority' }, { side: 'power', name: 'obey, obedience' }, { side: 'power', name: 'command' }, { side: 'power', name: 'punish, correct, expel' }, { side: 'power', name: 'rule, discipline' }, { side: 'power', name: 'abbot, bishop, elder …' },
  { side: 'inner', name: 'feeling, mood' }, { side: 'inner', name: 'heart, soul' }, { side: 'inner', name: 'experience' }, { side: 'inner', name: 'belief, faith' }, { side: 'inner', name: 'desire, love' }, { side: 'inner', name: 'joy, peace, fear' },
];
export const TEXTS = [
  { id: 'rule', name: 'Rule of Benedict', when: '6th century', kind: 'rules', n: 20976, power: [5, 38, 26, 57, 56, 168], inner: [3, 52, 2, 16, 49, 40] },
  { id: 'imit', name: 'Imitation of Christ', when: '15th century', kind: 'inward', n: 60917, power: [7, 23, 27, 20, 20, 35], inner: [50, 282, 9, 103, 424, 313] },
  { id: 'james', name: 'James, lectures', when: '1902', kind: 'inward', n: 186573, power: [35, 43, 15, 22, 47, 82], inner: [685, 391, 336, 357, 286, 271] },
  { id: 'cme', name: 'Methodist Discipline', when: '1918', kind: 'rules', n: 54377, power: [37, 13, 16, 48, 127, 703], inner: [1, 33, 3, 95, 84, 26] },
  { id: 'geertz', name: 'Geertz’s essay', when: '1966', kind: 'theory', n: 17511, power: [15, 0, 0, 5, 2, 9], inner: [62, 6, 38, 47, 4, 10] },
];

/* 1.10. Nine dated Christian texts on pictures, each counted as one voice; two are by Gregory I. Translations in the public domain, named in the lesson’s links. yes: the highest step the passage allows, no: the lowest step it refuses (0 or 9: not said there). Our reading.
   Steps: 1 may be made, 2 may be in a church, 3 may be honoured, 4 may be worshipped as God is. */
export const VOICES = [
  { short: 'Elvira', year: 'c. 305', who: 'Synod of bishops at Elvira, Spain', role: 'bishops', area: 'west', text: 'no pictures be had in the churches', at: 'canon 36, as translated in Allen’s Calvin', yes: 0, no: 2, note: 'Its purpose is disputed: some read a fear that pagans might insult the pictures.' },
  { short: 'Epiphanius', year: '394', who: 'Epiphanius, bishop in Cyprus', role: 'bishop', area: 'east', text: 'being loth that an image of a man should be hung up in Christ’s church … I tore it asunder', at: 'letter to John of Jerusalem, 9', yes: 0, no: 2, note: 'The people of the place grumbled, and Epiphanius sent them a new curtain.' },
  { short: 'Gregory', year: '599', who: 'Gregory I, bishop of Rome', role: 'bishop', area: 'west', text: 'such as are ignorant of letters may at least read by looking at the walls what they cannot read in books', at: 'letter IX.105 to Serenus', yes: 2, no: 4, note: 'Gregory forbids “adoration”. If you take the word to cover bowing too, move the red mark to step 3.' },
  { short: 'Gregory', year: '600', who: 'Gregory I, bishop of Rome', role: 'bishop', area: 'west', text: 'to adore a picture is one thing, but to learn through the story of a picture what is to be adored is another', at: 'letter XI.13 to Serenus', yes: 2, no: 4, note: 'A second letter to the same bishop, who had broken pictures in Marseilles.' },
  { short: 'John', year: 'c. 730', who: 'John of Damascus, monk near Jerusalem', role: 'monk', area: 'east', text: 'I do not worship matter, I worship the God of matter … I venerate it, though not as God', at: 'On Holy Images, first treatise', yes: 3, no: 4, note: 'John argues that God, once seen in the flesh, can be shown.' },
  { short: 'Hieria', year: '754', who: 'Council of 338 bishops at Hieria', role: 'bishops', area: 'east', text: 'Whoever in future dares to make such a thing, or to venerate it, or set it up in a church, or in a private house', at: 'definition, read out in 787', yes: 0, no: 1, note: 'Known only through the acts of the council that refuted it.' },
  { short: 'Nicaea', year: '787', who: 'Second Council of Nicaea', role: 'bishops', area: 'east', text: 'due salutation and honourable reverence … not indeed that true worship of faith which pertains alone to the divine nature', at: 'decree', yes: 3, no: 4, note: 'It answers the council of 754.' },
  { short: 'Calvin', year: '1559', who: 'John Calvin, reformer in Geneva', role: 'pastor', area: 'west', text: 'I am not so scrupulous as to think that no images ought ever to be permitted', at: 'Institutes I.11.12; for churches 13', yes: 1, no: 2, note: 'Allowed are pictures of things we can see. A picture of God is refused outright.' },
  { short: 'Trent', year: '1563', who: 'Council of Trent, session 25', role: 'bishops', area: 'west', text: 'due honour and veneration are to be given them; not that any divinity, or virtue, is believed to be in them', at: 'decree on images', yes: 3, no: 4, note: 'It cites the council of 787.' },
];
/** Later voice, earlier voice, what links them; as far as the texts linked in the lesson show it. John: first treatise (“If, again, you object that the great Epiphanius …”). Hieria: its closing acclamations (“Anathema to Mansur”, John) and its list of Fathers.
   Calvin: Institutes I.11.6 (Elvira), I.11.5 (Gregory), I.11.14 onwards (Nicaea); the preface to the king, with a note to the letter of Epiphanius. */
export const LINKS = [[3, 2, 'same writer'], [4, 1, 'answers those who quote'], [5, 1, 'quotes words under the name of'], [5, 4, 'condemns'], [6, 5, 'refutes'], [7, 0, 'quotes'], [7, 1, 'appeals to'], [7, 2, 'rejects'], [7, 6, 'rejects'], [8, 6, 'cites']];
