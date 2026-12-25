// Models for ETHICS 1.9 to 1.11: the table of 60 societies, a coder’s notes, meanings of “bad”, and distance in feeling.
import { REGIONS, PRAISE } from './ch01c.data.shared.js';

/* ── 1.9 the table ── */
export const VALUES = ['helping kin', 'helping the group', 'returning favours', 'bravery', 'respect for superiors', 'dividing fairly', 'respect for property'];
export const SHORT = ['kin', 'group', 'return', 'brave', 'respect', 'divide', 'property'];
export const SOCIETIES = REGIONS.flatMap(([region, list]) => list.split(', ').map((s) => ({ region, name: s.slice(0, -8), seen: [...s.slice(-7)].map(Number) })));
SOCIETIES.forEach((s) => { s.count = s.seen.reduce((a, b) => a + b, 0); });
export const TOTALS = VALUES.map((_, j) => SOCIETIES.reduce((a, s) => a + s.seen[j], 0));
/** Societies in which 0, 1, … 7 of the values were found. */
export const FOUND = Array.from({ length: 8 }, (_, k) => SOCIETIES.filter((s) => s.count === k).length);
/** If n randomly drawn societies show no case, the share of cases can still be this large (exact 95% limit). */
export const upperLimit = (n) => 1 - 0.05 ** (1 / n);

/** Points and weights for a gamma law with shape k and mean 1. */
export function coverage(k, n = 1500) {
  const lo = -40 / Math.max(k, 0.3), hi = Math.log(11 + 60 / k), out = []; let sum = 0;
  for (let i = 0; i < n; i++) { const t = lo + ((hi - lo) * (i + 0.5)) / n, x = Math.exp(t), w = Math.exp(k * (t - x + 1)); if (w > 1e-14) { out.push([x, w]); sum += w; } }
  return out.map(([x, w]) => [x, w / sum]);
}
/** Share of all notes that falls to the best-covered tenth of the societies. */
export function topTenth(k) { let left = 0.1, got = 0; for (const [x, w] of coverage(k).reverse()) { const t = Math.min(left, w); got += t * x; left -= t; if (left <= 0) break; } return got; }
/**
 * A world in which each society holds each value with chance q, independently, and nobody disapproves. Praise of value j is written down at the
 * paper’s average rate (PRAISE[j] paragraphs, times the share of notes kept), spread over the societies that hold it in proportion to how well a
 * society is covered (gamma, shape k, one factor for all its
 * values); within a society the seven subjects are unevenly covered too (gamma, shape `topics`; Infinity = evenly).
 */
export function world(k, q, kept = 1, topics = 3) {
  const none = (mu) => (topics === Infinity ? Math.exp(-mu) : (1 + mu / topics) ** -topics); // chance of no paragraph
  const found = VALUES.map(() => 0), hist = Array(8).fill(0);
  for (const [g, w] of coverage(k)) {
    let d = [1];
    for (let j = 0; j < 7; j++) { const p = q * (1 - none((PRAISE[j] / 60 / q) * kept * g)), e = Array(d.length + 1).fill(0); found[j] += w * p; d.forEach((x, i) => { e[i] += x * (1 - p); e[i + 1] += x * p; }); d = e; }
    d.forEach((x, i) => { hist[i] += w * x; });
  }
  return { found: found.map((p) => 60 * p), sd: found.map((p) => Math.sqrt(60 * p * (1 - p))), hist: hist.map((p) => 60 * p), mean: found.reduce((a, b) => a + b, 0) };
}
export const agrees = (m) => TOTALS.map((n, j) => Math.abs(n - m.found[j]) <= 2 * m.sd[j]);
/** Societies that would have to move to another bar to turn the model’s histogram into the paper’s. */
export const misplaced = (m) => m.hist.reduce((a, x, i) => a + Math.abs(x - FOUND[i]), 0) / 2;

/* ── 1.9 the coder ── */
/** Twelve invented notes. code: our reading of the printed code book, as [behaviour, +1 praised | −1 blamed]; other: judged, but none of the seven. */
export const NOTES = [
  { text: 'A son who feeds his old mother is spoken of as a good man.', code: [[0, 1]] },
  { text: 'Whoever does not pay back borrowed grain is called shameless.', code: [[2, 1]], why: 'blame for not doing it counts as praise for doing it' },
  { text: 'In quarrels over tools they speak of property rights.', code: [[6, 1]], why: 'the mere words “property rights” were enough' },
  { text: 'A hunter gives meat to whoever asks. Stingy people are despised.', code: [], other: 1, why: 'general sharing was left out: the authors could not tell whom it served' },
  { text: 'It is a duty to avenge a brother who was killed.', code: [[0, 1], [2, 1]], why: 'the code book lists revenge under kin and under reciprocity' },
  { text: 'A woman hid her nephew from the village watch. Some praise her loyalty, others say she failed the village.', code: [[0, 1], [1, 1]], why: 'two values in conflict are both coded as good; who wins is not coded' },
  { text: 'A man who takes goats in broad daylight is admired: nobody dares to stop him.', code: [[6, -1]], why: 'admired theft is the one kind of minus in the paper' },
  { text: 'To leave a dead person unwashed is shameful.', code: [], other: 1, why: 'a strong judgement, but none of the seven' },
  { text: 'Two villages split the disputed field in half, and this is called just.', code: [[5, 1]] },
  { text: 'The market opens at dawn. The chief owns the largest stall.', code: [], why: 'no judgement at all' },
  { text: 'Those who run from a fight are mocked, and those who stand are honoured.', code: [[3, 1]] },
  { text: 'It is wrong for children to eat before the old people are served.', code: [[4, 1]] },
];
/** Eight cells per note, −1, 0 or 1; the eighth is “another judgement”, which the paper did not count. */
export const oursFor = (n) => { const r = Array(8).fill(0); for (const [j, s] of NOTES[n].code) r[j] = s; if (NOTES[n].other) r[7] = NOTES[n].other; return r; };
/** Agreement of two lists of codes, and Cohen’s kappa (null when chance agreement is complete). */
export function kappa(a, b) {
  const n = a.length; if (!n) return { same: 0, n, share: null, kappa: null }; const same = a.filter((x, i) => x === b[i]).length;
  let chance = 0; for (const c of [-1, 0, 1]) chance += a.filter((x) => x === c).length * b.filter((x) => x === c).length;
  return { same, n, share: same / n, kappa: chance === n * n ? null : (same / n - chance / n / n) / (1 - chance / n / n) };
}

/* ── 1.10 one word, several meanings ── */
/** The 16 ways things could be: is a (tormenting the cat) or b (getting the little brother to do it) bad in fact, and by a standard we endorse? */
export const WORLDS = Array.from({ length: 16 }, (_, i) => ({ F: [i & 8, i & 4].map(Boolean), E: [i & 2, i & 1].map(Boolean) }));
/**
 * The cat argument. m = [meaning in line 1, in line 2, in the conclusion]: 'F' a fact, 'E' what we endorse, 'V' a voiced attitude (no truth value).
 * Validity asks about every world; with empty = true (error theory) only worlds in which nothing is bad in fact can be ours, the others get out = true.
 * Returns null if some line cannot be true or false, else one entry per world that differs for these meanings.
 */
export function argument(m, empty = false) {
  if (m.includes('V')) return null;
  const F = m.includes('F'), E = m.includes('E');
  return WORLDS.filter((w) => (F || !(w.F[0] || w.F[1])) && (E || !(w.E[0] || w.E[1]))).map((w) => { const out = empty && (w.F[0] || w.F[1]), one = !w[m[0]][0] || w[m[0]][1], two = w[m[1]][0], end = w[m[2]][1]; return { ...w, out, one, two, end, breaks: one && two && !end, sound: !out && one && two && end }; });
}
/** Attitudes instead of truths (after Blackburn 1984): who disapproves of a, of b? Line 1 disapproves of disapproving of a without disapproving of b. */
export const ATTITUDES = [[true, true], [true, false], [false, true], [false, false]].map(([a, b]) => ({ a, b, clash: a && !b }));
/**
 * Ann: “lying to spare a friend is wrong.” Ben: “it is not wrong” or, with permitted = true, “it is permitted.” facts: is it wrong in fact, permitted in fact,
 * or is there no such fact; ann, ben: does their own standard forbid it. Meanings 'F' and 'O' (the speaker’s own standard).
 */
export function quarrel({ ann, ben, permitted = false, empty = false, shared = false }) {
  if (ann === 'V' || ben === 'V') return null; const out = [];
  const F = ann === 'F' || ben === 'F', two = ann === 'O' && ben === 'O';
  for (const fact of F ? ['wrong', 'permitted', 'none'] : [null]) for (const a of ann === 'O' ? [true, false] : [null]) for (const b of ben === 'O' ? [true, false] : [null]) {
    const off = (F && (empty ? fact !== 'none' : fact === 'none')) || (two && shared && a !== b);
    const A = ann === 'F' ? fact === 'wrong' : a, B = ben === 'F' ? (permitted ? fact === 'permitted' : fact !== 'wrong') : !b; out.push({ fact, a, b, off, ann: A, ben: B });
  }
  return out;
}
export const THEORIES = ['realism', 'error theory', 'expressivism', 'constructivism'];
/** What a plain version of each theory does with seven everyday claims: 'keeps', 'owes' an explanation, or 'gives up'. */
export const BILL = [
  { claim: '“Cruelty is wrong” can be true.', short: 'can be true', cells: [['keeps', 'It reports a fact, and the fact makes it true.'], ['gives up', 'It aims at truth and misses: nothing has the property. Cruelty is not thereby permitted; that would be a moral property too.'], ['gives up', 'It voices an attitude and is neither true nor false. Blackburn’s “quasi-realism” tries to earn the right to say “true”.'], ['keeps', 'It is true because of what we endorse, or would endorse under set conditions.']] },
  { claim: 'It would still be wrong if everybody approved.', short: 'wrong whoever approves', cells: [['keeps', 'The fact does not depend on our attitudes.'], ['gives up', 'Nothing is wrong now, and nothing would be then.'], ['owes', 'What can “would still be” voice? Quasi-realists answer from inside our present attitudes. Has the theory then become realism?'], ['gives up', 'In a plain version our approval would settle it. Versions with set conditions reply: approval under poor conditions does not count.']] },
  { claim: 'When two people dispute it, at most one is right.', short: 'one side at most is right', cells: [['keeps', 'They hold two beliefs that cannot both be true. Why such disputes last needs a further story.'], ['keeps', 'Two claims that contradict each other are never both true.'], ['owes', 'There is no belief to be right about. The dispute is a clash of attitudes: both cannot have their way.'], ['owes', 'So it is if both use one standard. Whose standard, and what if theirs differ?']] },
  { claim: '“Wrong” keeps its meaning inside an “if”.', short: 'one meaning in an “if”', cells: [['keeps', 'The same property is named, asserted or not.'], ['keeps', 'The same property is named; it is just never there.'], ['owes', 'Who says “if” condemns nothing. Expressivists have offered several accounts; whether one works is open.'], ['keeps', 'Wrong by our standard, in both places.']] },
  { claim: 'There are no moral facts beyond our attitudes.', short: 'no facts beyond attitudes', cells: [['gives up', 'There are facts that hold whatever we feel. Then: what are they, and how do we come to know them?'], ['keeps', 'There are none, although our moral talk supposes them: that is the error.'], ['keeps', 'Attitudes are all there is.'], ['keeps', 'What we endorse, or would endorse, makes the facts.']] },
  { claim: 'Evolved feelings pose no riddle of how we got it right.', short: 'evolution poses no riddle', cells: [['owes', 'Why should feelings that helped our ancestors to have children track facts of another kind? See Street’s dilemma, 1.12.'], ['keeps', 'We did not get it right, so there is nothing to explain.'], ['keeps', 'There is no independent fact to hit or miss.'], ['keeps', 'The standard starts from attitudes, evolved or not. Street argues for a view of this family.']] },
  { claim: 'To judge it wrong is already to be moved against it.', short: 'judging moves us', cells: [['owes', 'Why should a belief about a fact move anybody? Perhaps the link is only usual, not necessary.'], ['owes', 'A mistaken belief is still a belief: the same question.'], ['keeps', 'The judgement is the attitude. Non-cognitivists often argue from here; whether the link is necessary is disputed.'], ['owes', 'One can see what a standard demands and stay cold. Does one then endorse it?']] },
];
/** For the claims held: what each theory gives up and what it still owes. */
export const settle = (held) => THEORIES.map((name, t) => ({ name, gives: held.filter((i) => BILL[i].cells[t][0] === 'gives up'), owes: held.filter((i) => BILL[i].cells[t][0] === 'owes') }));

/* ── 1.11 near and far ── */
export const weight = (d, a) => (1 + d) ** -a;
/** An act harms one person at xa by ha and helps another at xb by hb; how strongly each pulls on a judge at y. */
export const pulls = (y, { xa, xb, ha, hb }, a) => [ha * weight(Math.abs(y - xa), a), hb * weight(Math.abs(y - xb), a)];
/** 1 for the act, −1 against, 0 for a tie (pulls equal to one part in 10⁹). */
export const verdict = ([harm, help]) => (Math.abs(help - harm) <= 1e-9 * Math.max(help, harm) ? 0 : help > harm ? 1 : -1);
const van = (i, b) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };
/** Random cases without chance: places 0 to 10, harms 0 to 1, spread evenly (Halton points). */
export const cases = (n) => Array.from({ length: n }, (_, i) => { const q = [2, 3, 5, 7, 11, 13].map((b) => van(i + 20, b)); return { xa: 10 * q[0], xb: 10 * q[1], y: 10 * q[2], z: 10 * q[3], ha: q[4], hb: q[5] }; });
/** Shares of cases in which two judges clash, and in which one judge departs from weighing both alike. */
export function clash(a, list) { let two = 0, one = 0; for (const c of list) { const v = verdict(pulls(c.y, c, a)); if (v !== verdict(pulls(c.z, c, a))) two++; if (v !== verdict([c.ha, c.hb])) one++; } return [two / list.length, one / list.length]; }
/** Feeling for n people at distance d if one life counts as much as `life` fingers and feeling grows as nᵇ. The finger is 1, at distance 0. */
export const feeling = (n, { life, d, b }) => (life * n ** b) / (1 + d);
/** The exponent at which n people weigh exactly as much as the finger; null for n = 1. */
export const evenExponent = (n, { life, d }) => (n > 1 ? Math.log((1 + d) / life) / Math.log(n) : null);

export const CHANGES = ['as told', 'far away', 'a rival', 'only counted'];
/** Five invented scenes, each as told and with one thing changed. */
export const SCENES = [
  { name: 'the canal', texts: ['A friend’s child has slipped into the canal beside you. You see it happen. To pull the child out you must cut your new rope.', 'A friend’s child has slipped into a canal in a distant city. You see it on a screen. A call that costs as much as a new rope would send help.', 'The child of somebody who has wronged you has slipped into the canal beside you. You see it happen. To pull the child out you must cut your new rope.', 'A list says that one child in your town, a friend’s, was in the canal and waits for help. You see nobody. Help costs as much as a new rope.'] },
  { name: 'the empty shelf', texts: ['A friend next door has lost a month’s wages. You stand in the kitchen and see the empty shelf. You could share your food for a week.', 'A friend who lives a continent away has lost a month’s wages. You see the empty shelf on a call. You could pay for a week of food.', 'A neighbour who once cheated you has lost a month’s wages. You stand in the kitchen and see the empty shelf. You could share your food for a week.', 'A form says that one household next door, a friend’s, has no food this week. You see nobody. You could share your food for a week.'] },
  { name: 'your mistake', texts: ['A friend at work is being told off, in front of you, for a mistake that you made. You could speak up and take the blame.', 'A friend in the office abroad is told off, on your screen, for a mistake that you made. You could speak up and take the blame.', 'The colleague who wants your job is being told off, in front of you, for a mistake that you made. You could speak up and take the blame.', 'A message says that one member of staff, a friend, lost a day’s pay over an error. It was yours. You could write back and take the blame.'] },
  { name: 'the pipe', texts: ['Your street needs a water pipe. It would dry up the garden of a friend, who stands in front of you among the plants. A longer route costs you a day’s pay.', 'Your street needs a water pipe. It would dry up the garden of a friend three valleys away, who shows it to you on a call. A longer route costs you a day’s pay.', 'Your street needs a water pipe. It would dry up the garden of an old opponent, who stands in front of you among the plants. A longer route costs you a day’s pay.', 'Your street needs a water pipe. The plan says “one garden lost”; it is a friend’s. You have not seen it. A longer route costs you a day’s pay.'] },
  { name: 'the witness', texts: ['A friend is accused of a theft here in town, and weeps beside you. You know that it was somebody else. Speaking up will cost you a day in court.', 'A friend is accused of a theft in a distant country, and weeps on the phone. You know that it was somebody else. Speaking up will cost you a day in a court.', 'Somebody who spreads tales about you is accused of a theft, and weeps beside you. You know that it was somebody else. Speaking up will cost you a day in court.', 'A notice asks for witnesses in “case 41”, a theft. The accused is a friend; you have not seen them. You know that it was somebody else. Speaking up will cost you a day in court.'] },
];
