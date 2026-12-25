// Texts for ANTHRO 1.5, 1.6, 1.7 and 1.12. Paraphrases are ours; words in quotation marks are exact.
// Malinowski, Argonauts of the Western Pacific (1922), Project Gutenberg 55822 (public domain in the USA); Radcliffe-Brown, The Andaman Islanders (1922), Project Gutenberg 78356 (public domain in the USA).
// Universal Declaration of Human Rights: official English text, United Nations. Court dress: Courts and Tribunals Judiciary, England and Wales.

export const CARDS = ['place', 'aims', 'alternatives', 'who pays, who speaks'];
/** first: the practice as a stranger might put it. cards: place, aims, alternatives, who pays and who speaks. */
export const PRACTICES = [
  { key: 'canoe', name: 'canoe magic', where: 'Trobriand Islands, 1915–18', first: 'Builders of a sea-going canoe stop the work again and again so that a specialist can speak spells over it.',
    cards: [
      'A coral island group, now in Papua New Guinea, then under Australian rule. The canoes carry people over open sea. Bronislaw Malinowski lived in the villages and wrote the account; it was printed in 1922.',
      'Speed and safety at sea. Malinowski adds what the builders gain besides: the rites put the work in order, give confidence, and make the magician a leader who fixes dates and shares out tasks.',
      'Skill is not replaced. A slow canoe that is badly built is called badly built; magic is named when two equally good canoes differ. We add: a foreman and a calendar might order the work too.',
      'Many hands work for one owner, a chief or headman. The builders’ own words about the worth of the magic are not given here. “By no means” a waste of time: that is Malinowski’s verdict, an outsider’s.',
    ] },
  { key: 'yams', name: 'yams left to rot', where: 'Trobriand Islands, 1915–18', first: 'Villagers grow about twice the yams they can eat, show them in open storehouses and let much of the crop rot.',
    cards: [
      'The same islands. Yams are the staple. Malinowski, who lived there, gives “perhaps twice as much as they can eat” for an average year. It is an estimate, not a count.',
      'A full storehouse brings renown to a good gardener. A large part of the crop is not the grower’s: it goes to the households of his sisters. The duty lasts for life.',
      'The surplus also feeds feasts and pays for services. Malinowski says that by his time Europeans bought it to feed plantation workers elsewhere in New Guinea.',
      'Chiefs, with many wives, received most. In earlier days a man of low rank who showed too fine a crop was in danger. The voices are those that Malinowski chose to write down.',
    ] },
  { key: 'sorcery', name: 'punishment by sorcery', where: 'Trobriand Islands, 1915–18', first: 'A chief who is offended pays a sorcerer to kill the offender by magic, and lets the victim know it.',
    cards: [
      'The same islands. Everyone, sorcerer and victim alike, held that such magic works. Malinowski thought that the fear alone could do a person great harm.',
      'It upheld the chief’s authority. Malinowski calls sorcery one of the means of carrying on the established order, and says that direct punishment by death was rare.',
      'Friends and relatives sat on guard with spears. Another sorcerer could be asked for counter-spells. The pages used here mention no trial.',
      'The person accused pays, and the chief is well protected. Insiders did not all agree: Malinowski says that a sorcerer and others described the craft differently.',
    ] },
  { key: 'home', name: 'the Andamanese Home', where: 'Port Blair, 1906–08', first: 'British officials keep a home and a hospital for the Andamanese beside a prison for convicts from India.',
    cards: [
      'The Andaman Islands in the Bay of Bengal. A British penal settlement was founded at Port Blair in 1858. A. R. Radcliffe-Brown did fieldwork there and describes the Home in a book of 1922.',
      'As the book tells it: treatment for the sick, a place to stay, and cloth, tools and food. In return the Andamanese were to track convicts who escaped.',
      'The pages used here name none. The people of Little Andaman were at the time hardly touched by these changes, and some came only now and then for iron.',
      'The same occupation brought new diseases. In 1877 measles killed 51 of 184 people treated in hospital. These pages give no Andamanese opinion of the Home.',
    ] },
  { key: 'wigs', name: 'wigs in court', where: 'England and Wales, today', first: 'Judges in criminal trials put on a wig of a kind that went out of fashion more than two hundred years ago.',
    cards: [
      'Criminal courts of England and Wales. The judges’ own website tells the history; no visiting scholar wrote it.',
      'At first there was none of its own: lawyers wore wigs because polite society did, from the 1680s. By about 1800 fashion had dropped them, and the courts had not.',
      'Since October 2008 most judges sit without a wig in civil and family cases. The robes changed as well. In criminal cases nothing changed for judges.',
      'Insiders differ in what they keep: circuit judges asked to retain their old gown. The page gives no word from a defendant, a witness or a taxpayer.',
    ] },
];

/** 1.6. The three texts. kind names what sort of text each is. */
export const TEXTS = [
  { year: '1947', name: 'Statement, American Anthropological Association', kind: 'an essay by one author, sent as comment on the draft; the members did not vote', by: 'known to us only as quoted by Harri Englund' },
  { year: '1948', name: 'Universal Declaration of Human Rights', kind: 'a resolution of the United Nations General Assembly, 10 December 1948', by: 'official English text' },
  { year: '1999', name: 'Declaration on Anthropology and Human Rights', kind: 'a declaration of the same Association', by: 'known to us only as quoted by Harri Englund' },
];
export const PASSAGES = [
  { t: 0, tag: 'whose values?', text: '“How can the proposed Declaration be applicable to all human beings, and not be a statement of rights conceived only in terms of the values prevalent in the countries of Western Europe and America?”' },
  { t: 0, tag: 'colonial rule', text: 'It speaks of a “process of demoralization begun by economic exploitation and the loss of political autonomy”.' },
  { t: 0, tag: 'slave owners', text: 'In Englund’s words, not a quotation: it calls the aim of earlier rights documents noble, and notes that men who owned slaves wrote them.' },
  { t: 0, tag: 'in common', text: 'Differences between cultures, says Englund, had become a means of colonial rule. The text: “the hard core of similarities between cultures” was “consistently overlooked”.' },
  { t: 1, tag: 'Art. 16(2)', text: '“Marriage shall be entered into only with the free and full consent of the intending spouses.”' },
  { t: 1, tag: 'Art. 18', text: '“Everyone has the right to freedom of thought, conscience and religion; this right includes freedom to change his religion or belief, …”' },
  { t: 1, tag: 'Art. 27(1)', text: '“Everyone has the right freely to participate in the cultural life of the community, …”' },
  { t: 1, tag: 'Art. 29(1)', text: '“Everyone has duties to the community in which alone the free and full development of his personality is possible.”' },
  { t: 1, tag: 'Art. 30', text: '“Nothing in this Declaration may be interpreted as implying for any State, group or person any right to engage in any activity … aimed at the destruction of any of the rights and freedoms set forth herein.”' },
  { t: 2, tag: 'base line', text: 'It declares “a commitment to human rights consistent with international principles”, with the Universal Declaration as “the base line”.' },
  { t: 2, tag: 'not static', text: '“Human rights is not a static concept.”' },
  { t: 2, tag: 'evolving', text: 'Our understanding of human rights “is constantly evolving as we come to know more about the human condition”.' },
];
/** Our own marks, open to dispute: [earlier passage, later passage, relation, reason]. */
export const OUR_MARKS = [
  [0, 4, 'against', 'The clause leaves the choice to two persons. Where families arrange marriages, that is one of the values in question.'],
  [0, 6, 'with', 'This clause protects cultural life itself.'],
  [1, 6, 'with', 'Taking part in a cultural life is what colonial rule had made hard.'],
  [0, 9, 'against', 'One text asks whether such a Declaration can hold for all. The other takes it as the base line.'],
  [0, 10, 'with', 'Both refuse to treat one list as finished.'],
  [4, 9, 'with', 'The later text accepts the clause together with the whole Declaration.'],
];
export const CASES = [
  { name: 'a marriage', a: 'the bride', b: 'the elders', text: 'Two families agree on a marriage. The bride says no. The elders say that a marriage joins families, not only two persons.', ours: ['a', 's', 'b', 'b', 'a'] },
  { name: 'a festival', a: 'the minority', b: 'the state', text: 'A state forbids a minority’s yearly religious festival. It says that one nation needs one culture.', ours: ['s', 'a', 'a', 'b', 'a'] },
  { name: 'a change of faith', a: 'the convert', b: 'the village', text: 'A villager changes faith. The village no longer lets this person join the common work and the harvest feast.', ours: ['s', 'a', 'a', 'b', 'a'] },
  { name: 'work days', a: 'the household', b: 'the village', text: 'Each household owes the village five days of work a year. One household refuses and is fined.', ours: ['s', 's', 's', 'b', 's'] },
];
export const CLAUSES = [4, 5, 6, 7, 8]; // indices into PASSAGES

/** 1.7. Details of one kula gift, after Malinowski 1922, chapters III, VI and XIV. pike, harris: our coding under each sense: i inside, o outside, b both. */
export const DETAILS = [
  { tag: 'opening gift', text: 'The first gift is a vaga, the return gift a yotile. They are two different things.', pike: 'i', harris: 'i', why: 'A distinction with its own words.' },
  { tag: 'thrown down', text: 'The giver throws the gift down. The receiver shows no interest, and someone else may pick it up.', pike: 'i', harris: 'o', why: 'Pike: a gesture that counts in this system. Harris: any observer can check it.' },
  { tag: 'a fair return?', text: 'The one who returns the gift decides what is equal to it. Nobody can force the matter.', pike: 'i', harris: 'i', why: 'What counts as equal is decided by the partners.' },
  { tag: 'the interval', text: 'The return comes after minutes, months, or more than a year.', pike: 'b', harris: 'o', why: 'Pike: the partners require a gap, the clock is ours. Harris: observers measure it.' },
  { tag: 'its own name', text: 'Each of the finest arm-shells and necklaces has a personal name and a history.', pike: 'i', harris: 'i', why: 'Only the partners can say which pair this is.' },
  { tag: '“like a gimwali”', text: 'Bad manners bring the reproach that a man conducts his kula as if it were gimwali, plain barter.', pike: 'i', harris: 'i', why: 'A contrast that the participants draw themselves.' },
  { tag: 'left and right', text: 'Each man passes arm-shells one way and necklaces the other way, always.', pike: 'i', harris: 'b', why: 'Harris: partners state the rule, and observers can check it.' },
  { tag: 'the whole ring', text: 'All the gifts together form a closed ring of islands. Malinowski held that no partner could describe the whole.', pike: 'i', harris: 'o', why: 'Pike: an order may be found that nobody states. Harris: observers establish it.' },
  { tag: 'class 6 of 7', text: 'It is “ceremonial barter with deferred payment”, one of seven classes from free gift to trade.', pike: 'o', harris: 'o', why: 'A class made by the observer.' },
  { tag: 'social ties', text: 'Repeated gifts make the ties between the partners closer.', pike: 'o', harris: 'o', why: 'A general claim about societies, for observers to test.' },
];
export const PLACES = { i: 'only inside', b: 'both', o: 'only outside', n: 'not placed' };

/** Fourteen exchanges after Malinowski 1922, chapter VI. cat: a class that he says the Trobrianders keep apart; word: the bare word; klass: his own class 1–7. Features are our coding of his text. */
export const EXCHANGES = [
  { s: 'shells (kula)', text: 'arm-shells for necklaces between kula partners', cat: 'kula', word: 'kula', klass: 6, what: 'goods', haggle: 0, link: 'partners', back: 'matched', shells: 1 },
  { s: 'fish: partners', text: 'yams for fish between partners in two villages', cat: 'wasi', word: 'wasi', klass: 6, what: 'goods', haggle: 0, link: 'partners', back: 'matched', shells: 0 },
  { s: 'fish: others', text: 'yams for fish between people without a partnership', cat: 'gimwali', word: 'gimwali', klass: 7, what: 'goods', haggle: 1, link: 'none', back: 'matched', shells: 0 },
  { s: 'dishes, nuts', text: 'wooden dishes hawked for coconuts', cat: 'gimwali', word: 'gimwali', klass: 7, what: 'goods', haggle: 1, link: 'none', back: 'matched', shells: 0 },
  { s: 'small pig', text: 'a small pig for food', cat: 'gimwali', word: 'gimwali', klass: 7, what: 'goods', haggle: 1, link: 'none', back: 'matched', shells: 0 },
  { s: 'big pig', text: 'a large pig for valuables', cat: 'laga', word: 'laga', klass: 5, what: 'goods', haggle: 0, link: 'none', back: 'open', shells: 0 },
  { s: 'garden plot', text: 'a garden plot, bought for a large payment', cat: 'laga', word: 'laga', klass: 5, what: 'right', haggle: 0, link: 'none', back: 'open', shells: 0 },
  { s: 'uncle’s magic', text: 'magic or land from a mother’s brother, paid for before it is inherited', cat: 'pokala, for an inheritance', word: 'pokala', klass: 5, what: 'right', haggle: 0, link: 'kin', back: 'open', shells: 0 },
  { s: 'canoe hire', text: 'the hire of a canoe', cat: 'toguna waga', word: 'toguna waga', klass: 5, what: 'right', haggle: 0, link: 'none', back: 'open', shells: 0 },
  { s: 'sister’s yams', text: 'harvest yams from a man to his sister’s household', cat: 'urigubu', word: 'urigubu', klass: 2, what: 'goods', haggle: 0, link: 'kin', back: 'smaller', shells: 0 },
  { s: 'chief’s tribute', text: 'tribute from a village to its chief', cat: 'pokala, tribute', word: 'pokala', klass: 2, what: 'goods', haggle: 0, link: 'chief', back: 'smaller', shells: 0 },
  { s: 'magician’s fee', text: 'gifts to the garden magician for the work', cat: 'pay for a specialist', word: 'mapula', klass: 3, what: 'service', haggle: 0, link: 'none', back: 'custom', shells: 0 },
  { s: 'builder’s fee', text: 'gifts to a canoe-builder for the work', cat: 'pay for a specialist', word: 'mapula', klass: 3, what: 'service', haggle: 0, link: 'none', back: 'custom', shells: 0 },
  { s: 'mourners’ food', text: 'food shared out to those who mourned', cat: 'sagali', word: 'mapula', klass: 3, what: 'service', haggle: 0, link: 'none', back: 'custom', shells: 0 },
];
export const FEATURES = [['what', 'what is paid for: goods, a service, a right'], ['haggle', 'is there bargaining?'], ['link', 'standing link between the two sides'], ['back', 'how the return is set'], ['shells', 'shell valuables on both sides?']];

/** 1.12. The invented village. serves: which of the three needs; costs: what each group bears. */
export const NEEDS = ['food in the lean months', 'quarrels settled', 'big work done together'];
export const NEED_SHORT = ['food', 'peace', 'work'];
export const GROUPS = ['the landed', 'the landless', 'the old'];
export const CUSTOMS = [
  { name: 'grain store', serves: [1, 0, 0], costs: [1, 1, 0] },
  { name: 'gifts of food', serves: [1, 0, 0], costs: [2, 0, 1] },
  { name: 'council', serves: [0, 1, 0], costs: [0, 1, 1] },
  { name: 'song evenings', serves: [0, 1, 0], costs: [0, 0, 1] },
  { name: 'field days', serves: [0, 0, 1], costs: [0, 4, 0] },
  { name: 'boat crews', serves: [0, 0, 1], costs: [1, 2, 0] },
];
export const WORTH = 2;
