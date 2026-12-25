// Models for HIST 1.1–1.4: loss of traces, labels of sources, two axes for evidence, counts from the Geniza catalogue. No drawing here.
import { GENIZA } from './ch01.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const shares = (xs) => { const t = sum(xs); return xs.map((x) => (t ? x / t : 0)); };
/** Repeatable random numbers in [0, 1). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 1.1 From what happened to what is written ── */
export const KINDS = ['house and field', 'trade', 'council'], DAY = [140, 40, 20], CLERK = [0.02, 0.3, 0.9], ALIKE = [0.2, 0.2, 0.2];
/** One day: every event keeps its own luck, so moving a slider only adds or removes traces. stage: 0 never written, 1 written but destroyed, 2 survives but not read, 3 read. */
export function day(seed, write, s, l, counts = DAY) {
  const r = rng(seed), list = []; counts.forEach((n, k) => { for (let i = 0; i < n; i++) list.push({ k, u: [r(), r(), r()], place: r() }); });
  list.sort((a, b) => a.place - b.place); return list.map(({ k, u }) => ({ k, stage: u[0] >= write[k] ? 0 : u[1] >= s ? 1 : u[2] >= l ? 2 : 3 }));
}
export const tally = (events, stage) => KINDS.map((_, k) => events.filter((e) => e.k === k && e.stage >= stage).length);
export const expected = (counts, write, s, l) => counts.map((n, k) => n * write[k] * s * l);
/** An invented village with hidden shares; 200 events a day. */
export function hidden(seed) { const r = rng(seed + 500), w = [0.6 + 1.6 * r(), 0.25 + 0.9 * r(), 0.1 + 0.5 * r()], p = shares(w), a = Math.round(200 * p[0]), b = Math.round(200 * p[1]); return [a, b, 200 - a - b]; }
export const DAYS = 200;
/** Running totals of the traces, by kind, after 1 … DAYS days. */
export function pooled(seed, write, s) { const counts = hidden(seed), r = rng(seed + 9000), run = [0, 0, 0], out = [[0, 0, 0]]; for (let d = 0; d < DAYS; d++) { counts.forEach((n, k) => { for (let i = 0; i < n; i++) if (r() < write[k] * s) run[k]++; }); out.push([...run]); } return out; }
/** Divide each count by its chance of being written. */
export const corrected = (traces, write) => shares(traces.map((n, k) => n / write[k]));
/** Half the sum of the gaps: the share of the day put under a wrong heading. */
export const gap = (p, q) => sum(p.map((x, k) => Math.abs(x - q[k]))) / 2;

/** Tales of chivalry and heroism, Kestemont et al. 2022, Table 1: works known, in one copy, in two copies. */
export const TALES = { dutch: ['Dutch', 75, 45, 13], english: ['English', 69, 42, 8], french: ['French', 222, 90, 21], german: ['German', 128, 36, 19], icelandic: ['Icelandic', 117, 44, 28], irish: ['Irish', 188, 69, 54], all: ['all six languages', 799, 326, 143] };
/** Chao1: works that have no copy left, from those with one and with two. */
export const unseen = (f1, f2) => (f2 ? (f1 * f1) / (2 * f2) : (f1 * (f1 - 1)) / 2);
/** 100 invented texts, c copies each, chance s per copy. Together: one archive for each text, which burns or not as a whole. */
export function library(seed, c, s, together) { const r = rng(seed + 77); return Array.from({ length: 100 }, () => { if (together) { const u = r(); for (let i = 1; i < 40; i++) r(); return u < s ? c : 0; } let n = 0; for (let i = 0; i < 40; i++) { const u = r(); if (i < c && u < s) n++; } return n; }); }
export const alive = (c, s, together) => (together ? s : 1 - (1 - s) ** c);

/* ── 1.2 Primary or secondary ── */
export const PASSAGES = {
  happy: { where: 'Volume 1, chapter III (1776)', text: '“If a man were called to fix the period in the history of the world, during which the condition of the human race was most happy and prosperous, he would, without hesitation, name that which elapsed from the death of Domitian to the accession of Commodus. The vast extent of the Roman empire was governed by absolute power, under the guidance of virtue and wisdom.”' },
  boast: { where: 'Volume 1, chapter I (1776), text and note 1', text: '“… he obtained, by an honorable treaty, the restitution of the standards and prisoners which had been taken in the defeat of Crassus.” Note 1: “Dion Cassius … The marble of Ancyra, on which Augustus recorded his own exploits, asserted that he compelled the Parthians to restore the ensigns of Crassus.”' },
  faith: { where: 'Volume 3 (1781), General Observations', text: '“As the happiness of a future life is the great object of religion, we may hear without surprise or scandal, that the introduction or at least the abuse, of Christianity had some influence on the decline and fall of the Roman empire.”' },
  end: { where: 'Last lines of the last volume', text: '“It was among the ruins of the Capitol that I first conceived the idea of a work which has amused and exercised near twenty years of my life, and which, however inadequate to my own wishes, I finally deliver to the curiosity and candor of the public. Lausanne, June 27 1787”' },
};
/** about: 'rome' = the thing asked about reaches the book through others; 'book' = the book, or its author, is itself part of it. mark: words that answer the question. */
export const QUESTIONS = [
  { ask: 'Were people under the emperors of 96–180 happy?', at: [96, 180], about: 'rome', via: 'ancient writers', pass: 'happy', mark: ['most happy and prosperous', 'from the death of Domitian to the accession of Commodus'], why: 'Gibbon was not there. The judgement rests on ancient writers, and they must be checked.' },
  { ask: 'What did this Briton of 1776 count as happiness?', at: [1776, 1776], about: 'book', pass: 'happy', mark: ['without hesitation', 'governed by absolute power, under the guidance of virtue and wisdom'], why: 'The sentence itself is the evidence: good rule from above counts, and nobody else is asked.' },
  { ask: 'How did the standards lost to the Parthians come home?', at: [-30, 14], about: 'rome', via: 'Cassius Dio; the marble of Ancyra', pass: 'boast', mark: ['by an honorable treaty'], why: 'Gibbon cites Cassius Dio, sets the emperor’s own inscription beside him, and decides.' },
  { ask: 'How did a historian of 1776 treat an emperor’s boast?', at: [1776, 1776], about: 'book', pass: 'boast', mark: ['asserted that he compelled'], why: 'The note shows the author at work: the claim is reported, not believed.' },
  { ask: 'Did Christianity help to bring Rome down?', at: [313, 476], about: 'rome', via: 'ancient writers', pass: 'faith', mark: ['had some influence on the decline and fall'], why: 'This is a thesis about the fourth and fifth centuries, made some 1,300 years later. It has to be tested.' },
  { ask: 'What could be printed about Christianity in 1781?', at: [1781, 1781], about: 'book', pass: 'faith', mark: ['without surprise or scandal', 'or at least the abuse'], why: 'The careful wording is a direct trace of what the author dared, or cared, to print.' },
  { ask: 'How did the idea for the book arise?', at: [1764, 1764], about: 'book', pass: 'end', mark: ['among the ruins of the Capitol that I first conceived the idea'], why: 'The only witness speaks, but over twenty years later. Direct does not mean exact.' },
  { ask: 'When did Gibbon finish the work?', at: [1787, 1787], about: 'book', pass: 'end', mark: ['Lausanne, June 27 1787'], why: 'The author signs and dates the text.' },
];
/** Our definition: primary for a question if the source is itself a trace of what the question asks about. */
export const labelOf = (q) => (q.about === 'book' ? 'P' : 'S');
/** Suppose the book is wrong about Rome: does the question keep its answer? */
export const survivesError = (q) => q.about === 'book';

export const SOURCES = [
  { name: 'Augustus, Res Gestae', tiny: 'Deeds', short: ['Augustus’', 'Deeds'], made: [14, 14] },
  { name: 'Gibbon, Decline and Fall', tiny: 'Decline', short: ['Decline', 'and Fall'], made: [1776, 1788] },
  { name: 'Gibbon, Memoirs', tiny: 'Memoirs', short: ['Gibbon’s', 'Memoirs'], made: [1788, 1789] },
  { name: 'OpenStax textbook, §1.2', tiny: 'Textbook', short: ['OpenStax', 'textbook'], made: [2023, 2023] },
];
/** hops[j]: how many other tellers stand between the thing asked about and source j; null = the parts read here are silent. */
export const GRID = [
  { ask: 'How did the Parthian standards come home?', at: [-30, 14], hops: [0, 1, null, null], say: { 0: 'Chapter 29: “I compelled the Parthians”. A party to the affair speaks, and boasts.', 1: 'Chapter I: “by an honorable treaty”, after Cassius Dio.' } },
  { ask: 'How far did the army march into Ethiopia?', at: [-30, 14], hops: [1, 1, null, null], say: { 0: 'Chapter 26: two armies were led “by my order” and got as far as Nabata. The text passes on what others reported.', 1: 'Chapter I: the generals marched “near a thousand miles to the south of the tropic”.' } },
  { ask: 'How did Gibbon judge the age of 96–180?', at: [1776, 1788], hops: [null, 0, null, null], say: { 1: 'Chapter III: “most happy and prosperous”.' } },
  { ask: 'How did the idea for that book arise?', at: [1764, 1764], hops: [null, 0, 0, null], say: { 1: 'Last lines, 1787: “among the ruins of the Capitol”.', 2: 'The Memoirs add a day, 15 October 1764, and singing friars.' } },
  { ask: 'How was its first volume received in 1776?', at: [1776, 1776], hops: [null, 0, 0, null], say: { 1: 'Only in general, in the preface of 1782: an author “easily persuades himself that the public opinion is still favorable to his labors”.', 2: '“My book was on every table”; a letter from David Hume of 18 March 1776 is copied in.' } },
  { ask: 'What are students told about sources today?', at: [2023, 2026], hops: [null, null, null, 0], say: { 3: 'The section itself is what students are given to read.' } },
];
/** The date rule: made in the time the question asks about. */
export const dateRule = (i, j) => (GRID[i].hops[j] === null ? '' : SOURCES[j].made[0] <= GRID[i].at[1] && SOURCES[j].made[1] >= GRID[i].at[0] ? 'P' : 'S');
/** The trace rule: no other teller in between. */
export const traceRule = (i, j) => (GRID[i].hops[j] === null ? '' : GRID[i].hops[j] === 0 ? 'P' : 'S');

/* ── 1.3 On purpose, by accident ── */
/** ours: our own reading, [aimed at later readers, meant to last], 0–10. line: the single line of the first idea. */
export const THINGS = [
  { id: 'deeds', name: 'Deeds of Augustus', short: 'Deeds', ours: [10, 10], line: 10, why: 'Written to be set up in public on bronze; the last line gives the author’s age, 76.' },
  { id: 'wall', name: 'temple wall at Ankara', short: 'wall', ours: [1, 10], line: 7, why: 'Built to stand. Nobody built it to tell us how walls were built.' },
  { id: 'memoirs', name: 'Gibbon’s Memoirs', short: 'Memoirs', ours: [9, 6], line: 6, why: 'Kept “from the public eye till the author shall be removed beyond the reach of criticism”.' },
  { id: 'receipt', name: 'tax receipt, 1014', short: 'receipt', ours: [0, 5], line: 4, why: 'Made to be kept and shown, but to officials. The catalogue thinks that some were filed for over a century.' },
  { id: 'letter', name: 'birthday invitation', short: 'letter', ours: [0, 2], line: 2, why: 'Written for one reader. It had done its work by 11 September.' },
  { id: 'heap', name: 'town rubbish heap', short: 'heap', ours: [0, 0], line: 0, why: 'Thrown away. Dry ground kept it.' },
];
/** Place on one line when "meant to last" has weight w and "aimed at later readers" 1 − w. */
export const onLine = ([aim, last], w) => (1 - w) * aim + w * last;
/** Pairs whose order on the line depends on the weight: one leads on one axis, the other on the other. */
export function crossings(points) { const out = []; for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) { const a = points[i][0] - points[j][0], b = points[i][1] - points[j][1]; if (a * b < 0) out.push({ i, j, w: a / (a - b) }); } return out; }

export const WITNESSES = [
  { id: 'deeds', name: ['Deeds of', 'Augustus'], full: 'the Deeds of Augustus' }, { id: 'letter', name: ['birthday', 'invitation'], full: 'the birthday invitation' }, { id: 'receipt', name: ['tax', 'receipt'], full: 'the tax receipt' }, { id: 'heap', name: ['rubbish', 'heap'], full: 'the rubbish heap' },
];
/** how: 'told' = the maker wanted to say it; 'slip' = it shows without being meant; 'claim' = told, and the maker gains if we believe it. */
export const ASKS = [
  { ask: ['How did Augustus', 'wish to be seen?'], links: [[0, 'told', 'Chapter 35 reports that the senate, the knights and the whole people called Augustus “father of the country”. The text puts this honour before the reader on purpose.']] },
  { ask: ['Was the emperor’s', 'power no greater?'], links: [[0, 'claim', 'Chapter 34: “I had no greater power than the others who were colleagues with me”. The author gains if we believe it.']] },
  { ask: ['Which words sounded', 'good in politics?'], links: [[0, 'slip', 'Chapter 1: “set free the state”, “the domination of a faction”. The text uses these words to win approval, and so shows which words won it.']] },
  { ask: ['When was Claudia', 'Severa’s birthday?'], links: [[1, 'told', 'On 11 September, says the invitation. The guest had to know the day.']] },
  { ask: ['Could a woman near', 'the frontier write?'], links: [[1, 'slip', 'The closing greeting is in a second hand, and the editors take it for Severa’s own. The letter never says so.']] },
  { ask: ['Did tax officials', 'check one another?'], links: [[2, 'slip', 'Two bureaus registered the receipt, and three officials are named as supervising. It needed the marks to be valid; that we learn how the offices worked is a by-product.']] },
  { ask: ['Was the tax on', 'dyeing paid?'], links: [[2, 'told', 'Yes: issued to Abū l-Ḥasan ibn Wahb for dyeing in Madīnat al-Fayyūm, 6 September 1014. To prove the payment was the purpose of the sheet.']] },
  { ask: ['What did an Egyptian', 'town throw away?'], links: [[3, 'slip', 'Papers, in such numbers that turning the soil with a boot “would frequently disclose a layer”. Nobody was telling anybody anything.']] },
];
export const HOW = { told: 'said on purpose', slip: 'shown without meaning to', claim: 'claimed, with a stake in it' };

/* ── 1.4 The shelf ── */
export const KIND = [['any', 'every kind', 'documents', 'document'], ['1', 'letters', 'letters', 'letter'], ['2', 'legal documents', 'legal documents', 'legal document'], ['3', 'lists and tables', 'lists and tables', 'list or table'], ['4', 'state documents', 'state documents', 'state document'], ['5', 'receipts and credit notes', 'receipts and credit notes', 'receipt or credit note'], ['6', 'literary texts', 'literary texts', 'literary text']];
export const WORDS = [['any', ''], ['marriage', 'marriage'], ['ketubba', 'a ketubba (marriage contract)'], ['divorce', 'divorce'], ['debt', 'debt'], ['tax', 'tax'], ['illness', 'illness'], ['price', 'prices']];
const cells = Object.fromEntries(Object.entries(GENIZA).map(([k, s]) => { let d = 0; return [k, s.split(' ').map((x) => { const [, step, b, n] = /^(\d+)([a-d])(\d+)$/.exec(x); d += Number(step); const c = 'abcd'.indexOf(b); return { d, place: c > 1, text: c % 2 === 1, n: Number(n) }; })]; }));
/** Number of records. kind '1'–'6' or 'any'; word index 0–7; from, to: years written on the document, whole decades, `to` not included. */
export function count({ kind = 'any', word = 0, place = false, from = null, to = null, text = false, dated = false } = {}) {
  const ks = kind === 'any' ? [1, 2, 3, 4, 5, 6, 7] : [kind]; let n = 0;
  for (const k of ks) for (const c of cells[`${k}${word}`] ?? []) if ((!place || c.place) && (!text || c.text) && (from === null || (c.d * 10 >= from && c.d * 10 < to)) && (!dated || c.d > 0)) n += c.n;
  return n;
}
/** Margin of a share in percentage points: 95%, worst case (a share near one half), as if the documents were a random draw. */
export const margin = (n) => 98 / Math.sqrt(n);
export const needed = (m) => Math.ceil((98 / m) ** 2 - 1e-9);
/** Smallest change between two periods that stands out from the scatter of two such draws. */
export const change = (n1, n2) => 98 * Math.sqrt(1 / n1 + 1 / n2);
