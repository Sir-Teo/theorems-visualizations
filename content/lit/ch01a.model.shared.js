// Models for LIT 1.1–1.4: wordings of “London”, cards on “My Last Duchess”, two styles and their reading times, stops in “A Modest Proposal”.
import { DUCHESS, SWIFT_WORDS, STOPS } from './ch01.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((x, y) => x + y, 0);
const tokens = (t) => t.toLowerCase().replace(/[^a-z’\- ]/g, ' ').split(/\s+/).filter((w) => /[a-z]/.test(w));

/* ── 1.1 ── Blake, London (Songs of Experience, 1794). Engraved text and notebook readings: J. Sampson (ed.), Oxford 1905, pp. 131–132. */
export const PLATE = [
  'I wander thro’ each charter’d street,', 'Near where the charter’d Thames does flow,', 'And mark in every face I meet', 'Marks of weakness, marks of woe.',
  'In every cry of every Man,', 'In every Infant’s cry of fear,', 'In every voice, in every ban,', 'The mind-forg’d manacles I hear.',
  'How the Chimney sweeper’s cry', 'Every black’ning Church appalls;', 'And the hapless Soldier’s sigh', 'Runs in blood down Palace walls.',
  'But most thro’ midnight streets I hear', 'How the youthful Harlot’s curse', 'Blasts the new born Infant’s tear,', 'And blights with plagues the Marriage hearse.',
];
/** Places where the reader can change the wording. by: p = the engraved plate, n = the notebook, i = invented for this page. set: line → text. hot: the words that change. */
export const PLACES = [
  { id: 'chartered', name: 'charter’d street, charter’d Thames', options: [
    { by: 'p', label: 'charter’d', set: {}, hot: ['charter’d'] },
    { by: 'n', label: 'dirty', set: { 1: 'I wander thro’ each dirty street,', 2: 'Near where the dirty Thames does flow,' }, hot: ['dirty'] },
    { by: 'i', label: 'crowded', set: { 1: 'I wander thro’ each crowded street,', 2: 'Near where the crowded Thames does flow,' }, hot: ['crowded'] }],
    picture: '“Dirty” and “crowded” name what an eye sees. “Charter’d” names what a document grants.',
    charge: 'A king in Blake’s early play boasts of “Liberty, the charter’d right of Englishmen”. A notebook poem has “the cheating waves of charter’d streams”. Praise there, blame here.' },
  { id: 'mark', name: 'And mark in every face', options: [
    { by: 'p', label: 'mark', set: {}, hot: ['mark'] }, { by: 'n', label: 'see', set: { 3: 'And see in every face I meet' }, hot: ['see'] }, { by: 'i', label: 'read', set: { 3: 'And read in every face I meet' }, hot: ['read'] }],
    picture: '“Mark” can mean to notice and to leave a sign. “See” has only the first.',
    charge: 'Nothing we read shows Blake using the verb “mark” as a charge. This claim would need another source.' },
  { id: 'infant', name: 'every Infant’s cry of fear', options: [
    { by: 'p', label: 'Infant’s cry of fear', set: {}, hot: ['infant’s', 'cry', 'of', 'fear'] }, { by: 'n', label: 'voice of every child', set: { 6: 'In every voice of every child' }, hot: ['voice', 'of', 'every', 'child'] }],
    picture: 'A cry of fear can be heard. A voice may say anything.',
    charge: 'The word “fear” is new. Who is feared is not said, here or elsewhere in the poem.' },
  { id: 'manacles', name: 'the mind-forg’d manacles', options: [
    { by: 'p', label: 'mind-forg’d manacles', set: {}, hot: ['mind-forg’d', 'manacles'] }, { by: 'n', label: 'german forged links', set: { 8: 'The german forged links I hear' }, hot: ['german', 'forged', 'links'] }, { by: 'i', label: 'heavy iron manacles', set: { 8: 'The heavy iron manacles I hear.' }, hot: ['heavy', 'iron', 'manacles'] }],
    picture: 'Iron can be seen and heard. Chains made by a mind cannot be seen.',
    charge: 'In Blake’s early play the enemy “fight in chains, invisible chains”, and “Their minds are fetter’d”. So the thought is older than this poem.' },
  { id: 'how', name: 'How the Chimney sweeper’s cry', options: [
    { by: 'p', label: 'How', set: {}, hot: ['how'] }, { by: 'n', label: 'But most', set: { 9: 'But most the Chimney sweeper’s cry' }, hot: ['but', 'most'] }],
    picture: '“How” only links the lines. “But most” ranks this cry above the others.',
    charge: 'The words “But most” now open the last stanza. The editor Sampson infers that Blake first meant to end the poem here.' },
  { id: 'church', name: 'Every black’ning Church appalls', options: [
    { by: 'p', label: 'Every … Church appalls', set: {}, hot: ['every', 'black’ning', 'church', 'appalls'] }, { by: 'n', label: 'Blackens … walls', set: { 10: 'Blackens o’er the churches walls' }, hot: ['blackens', 'o’er', 'the', 'churches', 'walls'] }],
    picture: 'In the first wording the cry blackens a wall. In the second the church itself is “black’ning”.',
    charge: 'A quatrain, twice in the notebook, asks to “Remove away that black’ning church” and “that marriage hearse”.' },
  { id: 'last', name: 'blights with plagues', options: [
    { by: 'p', label: 'blights', set: {}, hot: ['blights'] }, { by: 'n', label: 'smites', set: { 16: 'And smites with plagues the Marriage hearse.' }, hot: ['smites'] }, { by: 'n', label: 'hangs', set: { 16: 'And hangs with plagues the Marriage hearse.' }, hot: ['hangs'] },
    { by: 'n', label: 'first draft, all four lines', set: { 13: 'But most the midnight harlot’s curse', 14: 'From every dismal street I hear,', 15: 'Weaves around the marriage hearse,', 16: 'And blasts the new born infant’s tear.' }, hot: ['weaves', 'dismal'] }],
    picture: '“Weaves” and “hangs” decorate the hearse. “Smites” strikes it. “Blights” is a disease of plants.',
    charge: 'The “marriage hearse” also stands in the notebook quatrain: take away the black’ning church, the marriage hearse and the man of blood, and “You’ll quite remove the ancient curse”.' },
];
/** The poem for one option index per place. */
export function london(pick) {
  const at = PLATE.map((text, i) => ({ n: i + 1, text, place: -1, by: 'p' }));
  PLACES.forEach((p, k) => { const o = p.options[pick[k]]; for (const n in o.set) at[n - 1] = { n: +n, text: o.set[n], place: k, by: o.by }; });
  return at;
}
export const AS_PLATE = PLACES.map(() => 0), FIRST_DRAFT = [1, 1, 1, 1, 1, 1, 3];
/** Words without an echo of their own: small words, and names of single things are kept. */
const SMALL = new Set('i in of the and each near where how thro’ with but most from does down o’er around a'.split(' '));
const STEM = { marks: 'mark', streets: 'street', 'infant’s': 'infant', 'harlot’s': 'harlot', churches: 'church', forged: 'forg’d', 'mind-forg’d': 'forg’d', blackens: 'black’ning', 'sweeper’s': 'sweeper', 'soldier’s': 'soldier' };
export const stem = (w) => STEM[w] ?? w;
/** Words that stand at least twice: stem → the lines, one entry per use. */
export function echoes(lines) {
  const at = {}; for (const l of lines) for (const w of tokens(l.text)) if (!SMALL.has(w)) (at[stem(w)] ??= []).push(l.n);
  return Object.fromEntries(Object.entries(at).filter(([, a]) => a.length > 1));
}
export const useCount = (lines, word) => lines.reduce((s, l) => s + tokens(l.text).filter((w) => stem(w) === word).length, 0);
export const wordCount = (lines) => lines.reduce((s, l) => s + l.text.trim().split(/\s+/).length, 0);
/** Sounds of the line ends, written by hand. */
const END = { street: 'eet', meet: 'eet', flow: 'oh', woe: 'oh', man: 'an', ban: 'an', child: 'ild', fear: 'eer', hear: 'eer', tear: 'eer', cry: 'y', sigh: 'y', appalls: 'alls', walls: 'alls', curse: 'erse', hearse: 'erse' };
/** The eight pairs of lines that should rhyme (1–3, 2–4 in each stanza), and whether they do. */
export function rhymes(lines) { const last = (n) => tokens(lines[n - 1].text).at(-1); return [1, 5, 9, 13].flatMap((s) => [[s, s + 2], [s + 1, s + 3]]).map(([a, b]) => ({ a, b, words: [last(a), last(b)], ok: END[last(a)] === END[last(b)] })); }
export const initials = (lines) => lines.slice(8, 12).map((l) => l.text[0]).join('');
/** What can be counted when place k takes option o instead of the plate’s, all else as chosen. */
export function countable(pick, k, o) {
  const base = pick.map((x, i) => (i === k ? 0 : x)), other = pick.map((x, i) => (i === k ? o : x)), A = london(base), B = london(other), ea = echoes(A), eb = echoes(B);
  const repeat = [...new Set([...Object.keys(ea), ...Object.keys(eb)])].map((w) => ({ w, was: useCount(A, w), now: useCount(B, w) })).filter((q) => q.was !== q.now), ra = rhymes(A), rb = rhymes(B);
  return { A, B, repeat, lost: ra.filter((r, i) => r.ok && !rb[i].ok), gained: rb.filter((r, i) => r.ok && !ra[i].ok), changed: B.filter((l, i) => l.text !== A[i].text).map((l) => l.n) };
}

/* ── 1.2 ── */
/** Sorting cards. says: lines in which the Duke says it (page’s reading); shows: lines the poem sets against each other or lets speak; out: who speaks to it outside the poem. */
export const CARDS = [
  { t: 'Everyone got the same smile', says: [43, 44, 45], shows: [], why: 'The Duke complains of it in so many words.' },
  { t: 'My gift ranked with anybody’s', says: [32, 33, 34], shows: [], why: 'The Duke says it, with a guess in it: “as if she ranked”.' },
  { t: 'I have no skill in speech', says: [35, 36], shows: [], why: 'The Duke says it, between brackets.' },
  { t: 'I chose never to stoop', says: [42, 43], shows: [], why: 'The Duke says it, as something to be proud of.' },
  { t: 'I gave commands, and the smiles stopped', says: [45, 46], shows: [], why: 'The Duke says this much, and no more.' },
  { t: 'The daughter, not the dowry, is my aim', says: [49, 50, 51, 52, 53], shows: [], why: 'The Duke says it, just after speaking of the dowry.' },
  { t: 'The Duke has never told her what was wrong', says: [], shows: [37, 38, 39, 42, 43], why: 'An inference. “Just this or that in you disgusts me” is what the Duke would have had to stoop to say.' },
  { t: 'The Duke speaks very well', says: [], shows: [35, 36, 37, 38, 39], why: 'The denial of skill stands inside a long and well-built sentence.' },
  { t: 'Now the Duke decides who looks at her', says: [9, 10], shows: [9, 10, 5], why: 'The Duke states the fact about the curtain. That it matters is for the reader to see.' },
  { t: 'The Duchess is dead', says: [], shows: [2, 45, 46, 47], why: '“As if she were alive” is said twice over. “She is dead” is never said.' },
  { t: 'Browning condemns the Duke', says: [], shows: [], why: 'Many readers do. In the poem Browning says nothing in their own voice.' },
  { t: 'By “commands” Browning meant her death', says: [], shows: [], out: true, why: 'Corson reports two answers by Browning in Venice, 47 years after the poem appeared: first yes, and after a pause “Or he might have had her shut up in a convent.”' },
];
export const BOXES = { a: 'the Duke says it', b: 'the poem shows it', c: 'Browning thinks it' };
/** What the page can say about a card in a box, pinned to a line (0 = the heading). Returns { tie, text }; tie: held | open | loose. */
export function pinned(k, box, line, corson) {
  const c = CARDS[k], at = line ? `line ${line}` : 'the heading', range = (a) => { const s = [...a].sort((x, y) => x - y); return s.length > 1 ? `lines ${s[0]} to ${s.at(-1)}` : `line ${s[0]}`; };
  if (box === 'c') return c.out && corson ? { tie: 'open', text: `No line carries it, but a witness speaks to it. ${c.why}` } : { tie: 'loose', text: 'No line can carry a card in this box, for every line is spoken by the Duke. It needs evidence from outside the poem.' };
  if (box === 'a') {
    if (c.says.includes(line)) return { tie: 'held', text: `The words are there, at ${at}. ${c.why}` };
    return { tie: 'loose', text: c.says.length ? `The page does not find it in the Duke’s words at ${at}. Try ${range(c.says)}.` : `The page finds no line where the Duke says this. ${c.why}` };
  }
  if (c.shows.includes(line)) return { tie: 'held', text: `At ${at} there is something to argue from. ${c.why}` };
  return { tie: 'loose', text: c.shows.length ? `The page would argue it from other lines, for example ${line === c.shows[0] ? c.shows[1] : c.shows[0]}. Can you defend ${at}?` : c.says.length ? `The page has this as said outright, in ${range(c.says)}. To say more, name what the poem adds.` : `The page finds no line that shows it. ${c.why}` };
}
const words = (l) => l.replace(/—/g, ' ').toLowerCase().replace(/[^a-z’\- ]/g, ' ').split(/\s+/).filter(Boolean);
export const VERSE = DUCHESS.map((text, i) => { const w = words(text); return { n: i + 1, text, end: text.at(-1), I: w.filter((x) => ['i', 'me', 'my', 'myself'].includes(x)).length, you: w.filter((x) => ['you', 'your', 'sir'].includes(x)).length }; });
/** Does the voice run on past the end of this line? loose: only . ? ! ; count as a stop. A quotation mark is looked through. */
export const runsOn = (l, loose) => { const e = l.text.replace(/[”"]$/, '').at(-1); return loose ? !/[.?!;]/.test(e) : /[a-z]/i.test(e); };
/** Four texts that say I. side: part = speaks against taking speaker and author for one person, join = speaks for it. */
export const EYES = [
  { id: 'horse', name: 'the horse', by: 'Leo Tolstoy, Kholstomer, tr. N. H. Dole, 1887', text: '“I was threefold unhappy: I was piebald; I was a gelding; and men imagined that I did not belong to God and myself”', signs: [
    { in: true, side: 'part', t: 'The speaker is a horse.' }, { in: false, side: 'part', t: 'The title page names Leo Tolstoy as the author.' }] },
  { id: 'duke', name: 'the Duke', by: 'Robert Browning, My Last Duchess, 1842', text: '“That’s my last Duchess painted on the wall, / Looking as if she were alive.”', signs: [
    { in: true, side: 'part', t: 'The speaker boasts of a “nine-hundred-years-old name” and speaks of a dowry to a count’s envoy.' }, { in: true, side: 'part', t: 'Over the first line stands FERRARA. The Duke does not speak that word: someone else set it there.' }, { in: false, side: 'part', t: 'Browning’s editor Baker calls both artists in the poem imaginary.' }] },
  { id: 'lyric', name: 'the wanderer', by: 'William Wordsworth, printed 1807', text: '“I wandered lonely as a cloud / That floats on high o’er vales and hills”', signs: [
    { in: true, side: 'join', t: 'Line 15 says “A poet could not but be gay”: the speaker seems to be a poet.' }, { in: false, side: 'join', t: 'The poet’s sister describes the same shore and dancing daffodils in a diary.' }, { in: false, side: 'part', t: 'The diary has company: “we saw a few daffodils close to the water-side” (15 April 1802).' }] },
  { id: 'diary', name: 'the diarist', by: 'Dorothy Wordsworth, journal, 15 April 1802', text: '“I never saw daffodils so beautiful. They grew among the mossy stones about and above them”', signs: [
    { in: true, side: 'join', t: 'The text is a dated day in a private journal and offers itself as a report.' }, { in: false, side: 'join', t: 'The journal was printed as Dorothy Wordsworth’s own.' }] },
];

/* ── 1.3 ── */
/** Sentences from Tolstoy’s Kholstomer (tr. N. H. Dole, 1887; cuts marked …) and plain ones written for this page. gone: what the plain sentence leaves out. */
export const OWN = [
  { h: 'To say my horse in reference to me, a live horse, seemed to me as strange as to say, my earth, my atmosphere, my water.', p: 'The equerry was my owner.', gone: 'the comparison with earth, atmosphere and water' },
  { h: 'In regard to any particular thing, they agree that only one person shall say ‘It is mine.’', p: 'Each thing has one owner.', gone: 'that owning is an agreement about who may say a word' },
  { h: '… he who in this play, which they engage in, can say mine in regard to the greatest number of things, is considered the most fortunate among them.', p: 'People envy the one who owns most.', gone: 'the word “play”' },
  { h: 'Many of the men who, for instance, called me their horse, did not ride on me, but entirely different men rode on me.', p: 'Many of my owners did not ride me.', gone: 'the men who did ride' },
  { h: 'Man says, my house, and never lives in it, but is only cumbered with the building and maintenance of it.', p: 'Some owners do not live in their houses.', gone: 'the gap between saying “my house” and living there' },
  { h: 'The merchant says, my shop,—my clothing-shop, for example,—and he does not even wear clothes made of the best cloth in the shop.', p: 'The merchant owns a clothing shop.', gone: 'that the merchant does not wear the best cloth' },
  { h: 'There are people who call land theirs, and have never seen their land, and have never been on it.', p: 'Some landowners live far from their property.', gone: '“never”, said twice' },
  { h: 'There are men who call other people theirs, but have never seen these people; and the whole relationship of these owners, to these people, consists in doing them harm.', p: 'Some men own other people.', gone: 'the harm' },
];
const own = /\b(own|owns|owned|owner|owners|ownership|landowners|property)\b/gi, mine = /\b(my|mine|theirs)\b/gi, hits = (t, r) => (t.match(r) ?? []).length;
export const count = (t) => t.replace(/—/g, ' ').split(/\s+/).filter((w) => /\w/.test(w)).length;
/** state: one letter per sentence, h = the horse’s, p = plain. */
export function ownText(state) { const list = OWN.map((s, i) => s[state[i]]), t = list.join(' '); return { list, words: list.map(count), total: count(t), owner: hits(t, own), mine: hits(t, mine), plain: [...state].filter((c) => c === 'p').length }; }
/** Four passages in two styles with the same number of syllables (counted by hand). */
export const PASSAGES = [
  { name: 'riding', syl: 29, h: 'Many of the men who, for instance, called me their horse, did not ride on me, but entirely different men rode on me.', p: 'The gentlemen who were my owners did not usually ride me themselves, and that was left to the grooms and coachmen.' },
  { name: 'the house', syl: 26, h: 'Man says, my house, and never lives in it, but is only cumbered with the building and maintenance of it.', p: 'Some owners of houses do not live in them, although they have to pay for the building and for the repairs.' },
  { name: 'the land', syl: 22, h: 'There are people who call land theirs, and have never seen their land, and have never been on it.', p: 'Some landowners live far away and have never visited their estates in the country.' },
  { name: 'my horse', syl: 30, h: 'To say my horse in reference to me, a live horse, seemed to me as strange as to say, my earth, my atmosphere, my water.', p: 'At first I did not understand that the equerry owned me, because I was young and knew so little about property.' },
];
/** Order of a trial run: 'once' reads each passage once, two in each style; 'twice' reads one passage in both styles. rnd() in [0, 1). */
export function schedule(design, rnd) {
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  if (design === 'twice') { const p = Math.floor(rnd() * 4); return mix(['h', 'p']).map((s) => ({ p, s })); }
  const s = mix(['h', 'h', 'p', 'p']); return mix([0, 1, 2, 3]).map((p, i) => ({ p, s: s[i] }));
}
export const perSyllable = (t) => t.ms / PASSAGES[t.p].syl;
export const mean = (a) => sum(a) / a.length;
/** An invented reader: 200 ms per syllable, slower by `strange` for the horse’s style, faster by `practice` at the second reading. order: h first, p first, or half of the readers each way. */
export function timed({ strange, practice, order }) {
  const H = 200 * (1 + strange), P = 200, again = 1 - practice, f = order === 'both' ? (1 + again) / 2 : null;
  const h = order === 'both' ? H * f : order === 'h' ? H : H * again, p = order === 'both' ? P * f : order === 'p' ? P : P * again;
  return { h, p, seen: h / p - 1 };
}
/** n made-up points whose correlation is exactly r, both axes with mean 0 and variance 1. */
export function cloud(n, r, rng) {
  const g = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng()), z = (a) => { const m = mean(a), s = Math.sqrt(mean(a.map((x) => (x - m) ** 2))); return a.map((x) => (x - m) / s); };
  const x = z(Array.from({ length: n }, g)), e0 = z(Array.from({ length: n }, g)), b = mean(x.map((q, i) => q * e0[i])), e = z(e0.map((q, i) => q - b * x[i])); return x.map((q, i) => [q, r * q + Math.sqrt(1 - r * r) * e[i]]);
}

/* ── 1.4 ── */
export const SWIFT_TOTAL = sum(SWIFT_WORDS);
export const EDGES = SWIFT_WORDS.reduce((a, n) => [...a, a.at(-1) + n], [0]);
/** Kinds of clue that can be struck out; the proposal itself (kind food) cannot, or no pamphlet is left. */
export const CLUES = { cattle: 'cattle and market words', menu: 'the menu sentence', landlords: 'the landlords', anger: 'the dying poor', remedies: 'the ten other remedies', last: 'the last sentence' };
export const left = (cut) => STOPS.map((s, i) => ({ ...s, i })).filter((s) => s.kind !== 'plain' && !cut.has(s.kind));
/** Three rules for an invented reader. Returns the index of the place where the reader stops believing, or −1. */
export const RULES = { norm: 'children are not food', clues: 'counts the odd places', sums: 'checks only the subtractions and the money' }; /* these all agree in the pamphlet (see the test of sums), so the third reader never stops; the ratio of boys to girls does not, and is left out */
export function stopsAt(rule, cut, need) { const l = left(cut); if (rule === 'norm') return l.find((s) => s.kind === 'menu' || s.kind === 'food')?.i ?? -1; if (rule === 'clues') return l[need - 1]?.i ?? -1; return -1; }
/** The voice’s sums with other numbers in them. Thousands of heads; shillings; 20 shillings to the pound. */
export function sums({ couples = 200, able = 30, lost = 50, kept = 20, price = 10, upkeep = 10, nursing = 2 }) {
  const poor = couples - able, born = poor - lost, sold = born - kept; return { poor, born, sold, kept, males: kept / 4, females: kept - kept / 4, sale: (sold * price) / 20, saved: (sold * upkeep) / 20, profit: price - nursing, rest: sold - 20 };
}
