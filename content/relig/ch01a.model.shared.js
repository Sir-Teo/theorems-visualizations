// Models for RELIG 1.1–1.4: definitions as rules on features, words as sets of senses, dated uses of “Hindu”, agreement of two coders.
import { PASSAGES, TAGS, TESTS, CENSUS } from './ch01.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 1.1 ── answers: y yes, n no, d depends on the person, or the source does not say */
export const FEATURES = [
  { id: 'spirits', name: 'spiritual beings', ask: 'belief in spiritual beings' },
  { id: 'sacred', name: 'sacred things', ask: 'things set apart and forbidden' },
  { id: 'group', name: 'one community', ask: 'a lasting moral community' },
  { id: 'moods', name: 'lasting moods', ask: 'symbols that stir lasting moods' },
  { id: 'order', name: 'order of existence', ask: 'a picture of how the world is at bottom' },
  { id: 'ultimate', name: 'ultimate concern', ask: 'a concern above all others' },
  { id: 'alone', name: 'alone with the divine', ask: 'alone before what one holds divine' },
];
export const DEFS = {
  tylor: { name: 'Tylor', year: '1871', needs: [0], says: '“the belief in Spiritual Beings”' },
  durkheim: { name: 'Durkheim', year: '1912', needs: [1, 2], drop: 2, says: 'beliefs and practices about sacred things, which unite people “into one single moral community called a Church”' },
  james: { name: 'James', year: '1902', needs: [6], says: '“the feelings, acts, and experiences of individual men in their solitude”, in relation to “whatever they may consider the divine”' },
  geertz: { name: 'Geertz', year: '1966', needs: [3, 4], drop: 4, says: 'symbols that set up strong, lasting moods by picturing a general order of existence, so that the moods seem real (our summary)' },
  tillich: { name: 'Tillich', year: '1963', needs: [5], quasi: true, says: '“the state of being grasped by an ultimate concern”' },
};
export const DEF_IDS = Object.keys(DEFS);
/** a: one answer for each of the seven features. secular: the highest concern has a worldly object. */
export const CASES = [
  { id: 'quaker', name: 'Quaker meeting', where: 'Britain, from their book of 1994', a: 'ydyyydd', text: 'Friends wait together in silence, “the stillness of God”. Speaking and silence are both ministry.', note: 'The page we read does not say whether any place or thing is set apart.' },
  { id: 'monk', name: 'monk against spirit cults', where: 'Thailand, interviews printed in 1993', a: 'dyyyyyd', text: 'A Theravāda monk speaks strongly against spirit cults that have grown up around the Buddha’s teaching.', note: 'To oppose spirit cults is not to deny that spirits exist. The report leaves that open.' },
  { id: 'temple', name: 'temple and spirits', where: 'Theravāda households, paper of 1993', a: 'yyyyydd', text: 'A household supports its monks and also keeps up relations with spiritual beings.', note: 'The paper says that many Theravāda Buddhists do this and many do not.' },
  { id: 'jongmyo', name: 'royal ancestral rite', where: 'Jongmyo shrine, Seoul, every May', a: 'dydddnn', text: 'Descendants of the Joseon kings offer food and wine and pray for the peace of the ancestors’ spirits.', note: 'UNESCO adds that the rite is now often thought to be empty of meaning. Much depends on who takes part.' },
  { id: 'hermit', name: 'the hermit', where: 'Rule of Benedict, Italy, 6th century', a: 'yydyyyy', text: 'After long years in a monastery a monk goes out to live alone, “with no help save from God”.', note: 'Durkheim could answer that the hermit still belongs to a Church. James needs no such answer.' },
  { id: 'walker', name: 'alone in the woods', where: 'invented', a: 'dnnydny', text: 'She belongs to no group. On walks alone she feels a presence, and she calls it divine.', note: 'Is a presence a spiritual being? She does not say.' },
  { id: 'healer', name: 'healer with clients', where: 'invented, after Durkheim’s magician', a: 'yyndynn', text: 'He calls on spirits for people who come once, pay, and do not know one another.', note: 'Durkheim: “The magician has a clientele and not a Church.”' },
  { id: 'golfer', name: 'the keen golfer', where: 'from an example by Geertz', a: 'nnnynnn', text: 'He plays every Sunday, and with passion.', note: 'Geertz says that passion and Sundays are not enough.' },
  { id: 'golftruth', name: 'golf as a symbol', where: 'from an example by Geertz', a: 'nnnyydd', text: 'For this player the game stands for a truth that goes beyond the game.', note: 'Geertz: one can be religious about golf, but only if one sees it as “symbolic of some transcendent truths”.' },
  { id: 'fans', name: 'supporters’ club', where: 'invented, one English town', a: 'ndyyndn', text: 'Songs, colours, a stand where no rival may set foot, and friends for life.', note: 'Is the stand “set apart and forbidden”? That is a fair question, not a joke.' },
  { id: 'cause', name: 'the party above all', where: 'invented, Communist party, 1961', a: 'ndyyyyn', secular: true, text: 'For this member the cause ranks above family, work and life, and it explains where history is going.', note: 'Tillich calls this a quasi-religion: a real likeness, with a worldly object.' },
  { id: 'card', name: 'the party card', where: 'invented, the same party, 1961', a: 'nndndnn', text: 'He pays his dues, votes and goes home. His family comes first.', note: 'One party, two members, two answers. A movement is not one case.' },
  { id: 'objector', name: 'an objector to war', where: 'United States, court case of 1970', a: 'dnnydyd', secular: true, text: 'He refuses to fight on moral grounds and strikes the word “religious” from the form.', note: 'He won. Four of the eight justices who took part counted his belief as religious for the draft law, as it filled the same place in his life. A fifth agreed only with the result.' },
  { id: 'newyear', name: 'New Year at the shrine', where: 'invented, Japan', a: 'dyndnnn', text: 'She tells a survey that she has no religion. Every New Year she goes to a shrine and prays.', note: 'In a Pew report of 2024 on East Asia and Vietnam, half or more of those with “no religion” leave offerings for ancestors.' },
  { id: 'orisha', name: 'worship of the òrìṣà', where: 'Nigeria and Brazil, today', a: 'yyyyydd', text: 'People worship Yoruba deities, in West Africa and across the Atlantic.', note: 'Ayodeji Ogunnaike argues that this began as forms of worship, not as “a religion” in the modern sense.' },
  { id: 'yoga', name: 'weekly yoga class', where: 'invented, Berlin', a: 'nnnynnn', text: 'She goes for her back, never misses a Thursday, and feels calm for days.', note: 'On these seven questions she looks exactly like the keen golfer.' },
  { id: 'parish', name: 'Sunday in a parish', where: 'invented, Manila', a: 'yyyyydd', text: 'Mass every Sunday, baptisms, funerals, a choir, and the same people for forty years.', note: 'Whether this is their highest concern differs from one person to the next.' },
  { id: 'sabbath', name: 'Sabbath without belief', where: 'invented, Buenos Aires', a: 'nyyydnn', text: 'He does not believe in God. He has kept the Sabbath with the same congregation for thirty years.', note: 'Tylor and Durkheim part here.' },
  { id: 'silence', name: 'two minutes’ silence', where: 'invented town in Britain', a: 'nyyyddn', text: 'Every November the town stands still for its war dead, at the same hour, at the same stone.', note: 'What it says about the world differs from person to person.' },
  { id: 'funeral', name: 'a humanist funeral', where: 'invented, Scotland', a: 'nnnyynn', text: 'No prayer and no afterlife. Friends tell what the dead woman loved and how she thought we should live.', note: 'A picture of the world, and strong moods, without gods.' },
];
/** Verdict of a definition: y in, n out, d depends, q quasi-religion (only Tillich). `whole` false leaves out the second condition. */
export function verdict(id, c, whole = true) {
  const d = DEFS[id], needs = d.needs.filter((k) => whole || k !== d.drop), r = needs.map((k) => c.a[k]);
  const out = r.includes('n') ? 'n' : r.includes('d') ? 'd' : 'y';
  return out === 'y' && d.quasi && c.secular ? 'q' : out;
}
/** Sortings: i in, o out, - no view. */
export const N_CASES = CASES.length, NONE = '-'.repeat(CASES.length);
const sorting = (ins, outs) => CASES.map((c) => (ins.includes(c.id) ? 'i' : outs.includes(c.id) ? 'o' : '-')).join('');
export const READERS = {
  one: sorting(['quaker', 'monk', 'temple', 'jongmyo', 'hermit', 'orisha', 'parish', 'sabbath'], ['golfer', 'golftruth', 'fans', 'cause', 'card', 'yoga', 'silence', 'funeral']),
  two: sorting(['quaker', 'monk', 'temple', 'jongmyo', 'hermit', 'walker', 'objector', 'newyear', 'orisha', 'yoga', 'parish', 'sabbath', 'funeral'], ['golfer', 'fans', 'cause', 'card']),
};
export const isSorting = (s) => typeof s === 'string' && s.length === CASES.length && /^[io-]+$/.test(s);
/** Cases that the chosen features cannot tell apart, with the fewest clashes that any rule on those features must leave. */
export function pigeonholes(used, list) {
  const m = new Map(); CASES.forEach((c, i) => { const k = used.map((f) => c.a[f]).join(''); if (!m.has(k)) m.set(k, []); m.get(k).push(i); });
  const holes = [...m].map(([key, at]) => { const i = at.filter((x) => list[x] === 'i').length, o = at.filter((x) => list[x] === 'o').length; return { key, at, i, o, clash: Math.min(i, o) }; });
  return { holes, clash: holes.reduce((s, h) => s + h.clash, 0) };
}
/** How a definition stands to a list: lets in what the list leaves out, shuts out what it takes in, or gives no plain answer. */
export function against(id, list, whole = true) {
  const t = { letsIn: 0, shutsOut: 0, open: 0, agree: 0 };
  CASES.forEach((c, i) => { if (list[i] === '-') return; const r = verdict(id, c, whole); if (r === 'd' || r === 'q') t.open++; else if ((r === 'y') === (list[i] === 'i')) t.agree++; else if (r === 'y') t.letsIn++; else t.shutsOut++; });
  t.clash = t.letsIn + t.shutsOut; return t;
}

/* ── 1.2 ── */
export const SENSES = [
  ['worship', 'worship and rites'], ['bond', 'a bond with God'], ['truth', 'worship of the true'], ['belief', 'belief or creed'],
  ['teach', 'teaching'], ['many', 'one religion of several'], ['obey', 'obedience'], ['judge', 'reckoning'],
  ['law', 'law'], ['custom', 'custom or way of life'], ['duty', 'duty'], ['serve', 'service or work'],
];
/** The same senses in one or two words, for narrow tables. */
export const SHORT = { worship: 'rites', bond: 'bond', truth: 'truth', belief: 'belief', teach: 'teaching', many: 'one of several', obey: 'obedience', judge: 'reckoning', law: 'law', custom: 'custom', duty: 'duty', serve: 'service' };
export const SENSE = Object.fromEntries(SENSES);
/** senses: each with the source that gives it. */
export const WORDS = [
  { id: 'religio', name: 'religio', lang: 'Latin', senses: { worship: 'Cicero: going over again all that belongs to the worship of the gods', bond: 'Lactantius: a chain that ties us to God', truth: 'Lactantius: religion is worship of what is true, superstition of what is false' } },
  { id: 'din', name: 'dīn', lang: 'Arabic', senses: { worship: 'Lane: that whereby one serves God', belief: 'Lane: includes belief, as in the unity of God', many: 'Qur’an 109:6; Lane gives a plural, adyān', obey: 'Lane: the primary meaning, according to some', judge: 'Qur’an 1:4, in Rodwell “day of reckoning”', law: 'Qur’an 12:76, in Rodwell “the King’s law”', custom: 'Lane: custom, habit; inherited usages' } },
  { id: 'dharma', name: 'dharma', lang: 'Sanskrit', senses: { many: 'Apte: “Religion”; Vidyāpati, about 1405: Hindus and Turks each have a dhamma', law: 'Apte: law, usage, ordinance', custom: 'Apte: customary observances; census of 1911: “conduct more than creed”', duty: 'Apte: duty, prescribed course of conduct', worship: 'Apte: also piety, devotion, a sacrifice' } },
  { id: 'zongjiao', name: 'zōngjiào', lang: 'Chinese', senses: { teach: 'Li and Chen: the Buddha’s ultimate truth and his teaching', many: 'Li and Chen: for “religion”, by way of Japan, from about 1895', belief: 'Li and Chen on Liang Qichao, 1902: faith, exclusive, about another world' } },
  { id: 'shukyo', name: 'shūkyō', lang: 'Japanese', senses: { teach: 'Krämer: “sectarian teachings” in Shimaji Mokurai, 1874', many: 'Li and Chen: stands for “religion” in a treaty of 1869', belief: 'Isomae’s reading: a matter of inner belief (reported by Krämer)' } },
  { id: 'esin', name: 'ẹ̀sìn', lang: 'Yoruba', senses: { worship: 'Ogunnaike: closer to “form of worship” (publisher’s summary)', serve: 'Crowther 1852: serving another; tending cattle', many: 'Crowther 1852: “religion”, the last of three senses' } },
  { id: 'religion', name: 'religion', lang: 'English today', senses: { worship: 'our own reading of everyday English', belief: 'our own reading of everyday English', many: 'our own reading of everyday English' } },
];
export const WORD = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const has = (w, s) => s in WORD[w].senses;
export const LINES = [
  { w: 'din', s: 'judge', pre: '“King on the day of', post: '!”', src: 'Qur’an 1:4, Rodwell: “day of reckoning”' },
  { w: 'din', s: 'many', pre: '“To you be your', post: '; to me my …”', src: 'Qur’an 109:6, Rodwell: “religion”' },
  { w: 'din', s: 'law', pre: '“By the King’s', post: 'he had no power to seize his brother”', src: 'Qur’an 12:76, Rodwell: “law”' },
  { w: 'dharma', s: 'many', pre: '“Hindus and Turks live together. One’s', post: 'funny to the other”', src: 'Vidyāpati, about 1405, tr. Truschke; he writes dhamma' },
  { w: 'dharma', s: 'duty', pre: 'To protect is the', post: 'of a king.', src: 'our own sentence, for a sense in Apte' },
  { w: 'religio', s: 'worship', pre: 'Going over all the duties of worship again and again: that is', post: '.', src: 'our own sentence, after Cicero' },
  { w: 'religio', s: 'bond', pre: '“We are bound and tied to God by this chain of piety”: this is', post: '.', src: 'Lactantius, with our own ending' },
  { w: 'shukyo', s: 'teach', pre: '“Although different', post: 'really exist …”', src: 'Shimaji Mokurai, 1874, Krämer: “sectarian teachings”' },
  { w: 'esin', s: 'serve', pre: 'His', post: 'is with the cattle.', src: 'our own sentence, for a sense in Crowther' },
  { w: 'religion', s: 'many', pre: 'What is your', post: '?', src: 'our own sentence' },
];
/** Send a line through word t and back. mid: what t can mean. back: senses that both words have, from which the way back must choose. */
export function roundTrip(line, t, context = false) {
  const { w, s } = line, mid = Object.keys(WORD[t].senses), back = mid.filter((x) => has(w, x)), kept = has(t, s);
  return { mid, back, kept, extra: mid.filter((x) => x !== s), result: t === w ? 'same' : !kept ? 'lost' : context || back.length === 1 ? 'sure' : 'among' };
}
/** Four uses of dīn in the Qur’an, and English words for them. */
export const USES = [['1:4', 'King on the day of dīn', 'reckoning'], ['109:6', 'to me my dīn', 'religion'], ['12:76', 'by the King’s dīn', 'law'], ['2:256', 'no compulsion in dīn', 'religion']];
export const ENGLISH = ['religion', 'law', 'reckoning', 'obedience'];
/** One English word for each use. certain: uses that alone hold their word. best: the most that a guesser who sees only the word can expect to place, one use for each word. */
export function dictionary(pick) { const n = {}; pick.forEach((e) => { n[e] = (n[e] ?? 0) + 1; }); return { certain: pick.filter((e) => n[e] === 1).length, best: Object.keys(n).length }; }

/* ── 1.3 ── who: in = Hindu in today’s sense, near = another Indian tradition or claimed by several, out = outsider */
export const CARDS = [
  { y: -520, when: '6th century BCE', name: 'Persian inscriptions', who: 'out', word: true, says: 'The Achaemenid kings list hindush among their lands: a region in the north-west.', kind: 'a place' },
  { y: 1010, when: '1010', name: 'Firdawsī', who: 'out', word: true, says: 'The Persian Book of Kings speaks of an “Indian ruler”, with a plural of hindu.', kind: 'a people' },
  { y: 1030, when: 'about 1030', name: 'al-Bīrūnī', who: 'out', word: false, group: true, says: 'He describes the beliefs of the people of al-hind and sets them against Muslims. He does not use the word “hindu”.', kind: 'a religion, unnamed' },
  { y: 1332, when: '1330–1333', name: 'Jain pilgrim book', who: 'near', word: true, says: 'Two Jain authors set earlier hindu rulers against later miccha (Muslim) rulers.', kind: 'rulers' },
  { y: 1347, when: '1347', name: 'Vijayanagara title', who: 'in', word: true, says: 'A founder is called “Sultan over Hindu kings”. Truschke warns that it may set him above such kings.', kind: 'rulers' },
  { y: 1405, when: 'about 1405', name: 'Vidyāpati', who: 'in', word: true, group: true, says: '“Hindus and Turks live together”: one recites the Vedas, the other calls to prayer; some do puja, others namaz. The longer passage turns against the Turks.', kind: 'two communities with rites' },
  { y: 1459, when: '1459–1486', name: 'Kashmiri chronicles', who: 'in', word: true, group: true, says: 'Jonarāja and Śrīvara set hinduka beside Muslims, but often mean upper castes or Brahmins only.', kind: 'a narrow community' },
  { y: 1485, when: 'about 1450–1520', name: 'Kabīr', who: 'near', word: true, group: true, says: '“Nobody is Hindu, nobody Turk”: he knows both names and refuses both. The poems survive in later collections.', kind: 'two communities, both refused' },
  { y: 1600, when: 'about 1600', name: 'Devavimala', who: 'near', word: true, group: true, says: 'A Jain author writes of “all Hindu classes” and Muslims, and says that both worship comparable deities.', kind: 'a community with worship' },
  { y: 1650, when: 'about 1650', name: 'School of Doctrines', who: 'out', word: true, group: true, says: 'A Persian book compares a dozen traditions, with a long chapter on Hindus. It draws the border elsewhere than most people do today.', kind: 'a religion among others' },
  { y: 1721, when: '1721', name: 'Lakṣmīpati', who: 'in', word: true, group: true, says: 'Kashi is to Hindus what Mecca is to Muslims, he writes in Sanskrit.', kind: 'a community with a holy city' },
  { y: 1787, when: '1787', name: 'Charles Grant', who: 'out', word: true, group: true, noun: true, says: 'A letter from Calcutta has “Hindooism”, the first use scholars have found so far. Grant hoped for converts.', kind: 'an English “-ism”' },
  { y: 1816, when: '1816–1817', name: 'Rammohun Roy', who: 'in', word: true, group: true, noun: true, says: '“The doctrines of the unity of God are real Hindooism, as that religion was practised by our ancestors.”', kind: 'an English “-ism”' },
  { y: 1881, when: '1881', name: 'census of Madras', who: 'out', word: true, group: true, state: true, says: 'The report calls “Hindu” as a religious class “more liberal than accurate”, but fair as a social and political one.', kind: 'a row in a state table' },
  { y: 1911, when: '1911', name: 'census of India', who: 'out', word: true, group: true, noun: true, state: true, says: 'Officers find no uniform standard for the row “Hindu”. They are told to list castes that miss any of ten tests.', kind: 'a row in a state table' },
];
export const QUESTIONS = { word: 'is the word used?', group: 'a named community with a religion?', noun: 'the English “-ism”?', state: 'a row in a state’s table?' };
/** Does card c count as evidence for question q? */
export const counts = (c, q, insiders = false) => (q === 'word' ? c.word : q === 'group' ? !!(c.word && c.group) : !!c[q]) && (!insiders || c.who === 'in');
/** Earliest card that counts, and the counting cards that lie before a chosen year. */
export function dating(q, insiders, year) { const yes = CARDS.filter((c) => counts(c, q, insiders)); return { yes, first: yes[0] ?? null, before: yes.filter((c) => c.y < year), after: yes.filter((c) => c.y >= year) }; }
/** Share of the population in the row “Hindu” when the chosen other rows are joined to the Brahmanic one. */
export const rowShare = (on) => { const n = CENSUS.base + CENSUS.rows.reduce((s, [, x], i) => s + (on[i] ? x : 0), 0); return { n, share: n / CENSUS.total }; };
/** Several tests at once, when only the single shares are known. The share that misses at least one lies in [lo, hi]. */
export function missAny(ticked) { const t = TESTS.filter((_, i) => ticked[i]); if (!t.length) return { lo: 0, hi: 0, over: false }; const lo = Math.max(...t.map((x) => x.share)), over = t.some((x) => x.over); return { lo, hi: over ? 1 : t.length === 1 ? lo : Math.min(1, t.reduce((s, x) => s + x.share, 0)), over }; }

/* ── 1.4 ── tags are indices into TAGS; −1 not tagged */
export const OURS = PASSAGES.map((p) => TAGS.indexOf(p.tag)), UNTAGGED = PASSAGES.map(() => -1);
/** An invented second reader: hears more judgement than we do and takes the first promises for reports. */
export const INVENTED = (() => { const t = [...OURS], set = (name, tag) => { t[PASSAGES.findIndex((p) => p.name === name)] = TAGS.indexOf(tag); }; set('if readers object', 'judgement'); set('Maḥmūd’s raids', 'judgement'); set('Greeks and Hindus', 'judgement'); set('common to all nations', 'explanation'); set('pupil and master', 'report'); return t; })();
export const isTagging = (t) => Array.isArray(t) && t.length === PASSAGES.length && t.every((x) => Number.isInteger(x) && x >= -1 && x < TAGS.length);
const MERGE = { none: (x) => x, compare: (x) => (x === 3 ? 2 : x), voice: (x) => (x === 4 ? 1 : 0) };
/** Cohen’s kappa over the passages both have tagged. merge: none; compare (comparison = explanation); voice (own judgement against all the rest). */
export function kappa(a, b, merge = 'none') {
  const f = MERGE[merge], pairs = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x >= 0 && y >= 0).map(([x, y]) => [f(x), f(y)]), n = pairs.length;
  if (!n) return { n: 0, same: 0, po: null, pe: null, k: null };
  const ra = {}, rb = {}; let same = 0; for (const [x, y] of pairs) { ra[x] = (ra[x] ?? 0) + 1; rb[y] = (rb[y] ?? 0) + 1; same += x === y; }
  let e = 0; for (const x in ra) e += ra[x] * (rb[x] ?? 0); // e / n² is the agreement expected by chance
  return { n, same, po: same / n, pe: e / (n * n), k: e === n * n ? null : (same * n - e) / (n * n - e) };
}
export const table = (a, b) => { const t = TAGS.map(() => TAGS.map(() => 0)); a.forEach((x, i) => { if (x >= 0 && b[i] >= 0) t[x][b[i]]++; }); return t; };
export const READINGS = { strict: 'no judgement at all', reason: 'judge only with a reason', theory: 'theories only' };
/** Does a passage that somebody tagged as judgement go against the promise, under one reading of it? */
export const breaks = (i, reading, reason = PASSAGES[i].reason) => (reading === 'strict' ? true : reading === 'reason' ? !reason : PASSAGES[i].about === 'theory');
