// Models and texts for HIST 1.5, 1.6, 1.7 and 1.12. No drawing here.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((x, y) => x + y, 0);

/* ── 1.5 · Tab. Vindol. 291 and what rests on it ── */
export const SOURCES = [
  { id: 'letter', name: 'the letter itself', short: 'the letter, tablet 291', what: 'Ink on wood, found at Vindolanda in 1985: a birthday invitation in two handwritings.' },
  { id: 'soil', name: 'where it lay', short: 'the layer it lay in', what: 'The phase of the fort in which the tablet lay. The editors date it by this context.' },
  { id: 't292', name: 'tablet 292', short: 'tablet 292', what: 'A second letter from Severa to Lepidina. The closing lines are in the same second hand.' },
  { id: 't293', name: 'tablet 293', short: 'tablet 293', what: 'A scrap with little more than a farewell in the same second hand.' },
  { id: 't635', name: 'tablet 635', short: 'tablet 635', what: 'A scrap published in a later volume. It has the same family greeting, and there the word “te”, you, can be read.' },
  { id: 'rest', name: 'other early Latin', short: 'all other early Latin', what: 'What else is known of early Latin written by women. A claim about “the earliest” is a claim about all of it.' },
];
export const KINDS = { a: 'attested', i: 'inferred', j: 'judged', n: 'without support' };
export const CLAIMS = [
  { id: 'invite', text: 'Severa asks Lepidina to come to her birthday on 11 September.', kind: 'a', from: ['letter'], why: 'The letter says so in words that can be read. Whether Severa meant it warmly or politely is another question: attested is not the same as true.' },
  { id: 'greet', text: 'Severa’s husband and little son greet Lepidina herself, not her husband.', kind: 'i', from: ['letter', 't635'], why: 'The small word is lost from this tablet. Its editors first preferred “you”, then “him”, and went back to “you” when tablet 635 turned up.' },
  { id: 'date', text: 'The letter was written between about 97 and 105.', kind: 'i', from: ['letter', 'soil'], why: 'The letter gives a day but no year. The years come from the place in the ground and a rule: things lost together are of about the same time.' },
  { id: 'hand', text: 'The last lines are in Severa’s own hand.', kind: 'i', from: ['letter', 't292', 't293', 't635'], why: 'No line says “I write this myself”. The editors call it quite certain: the hand changes at the farewell, and does so again in her other letters.' },
  { id: 'first', text: 'These lines are among the earliest known Latin in a woman’s hand.', kind: 'i', from: ['date', 'hand', 'rest'], why: 'This rests on two other inferences, the date and the hand, and on a survey of everything else that is known.' },
  { id: 'close', text: 'Severa and Lepidina were close friends.', kind: 'j', from: ['letter', 't292', 't293', 't635'], why: 'The words are there: “sister”, “my dearest soul”. How much closeness they mean, and how much was good manners, has to be weighed.' },
  { id: 'came', text: 'Lepidina went to the party.', kind: 'n', from: [], why: 'No source on this list says it and nothing follows. It may well be true. As it stands it is a guess.' },
];
/** Support of every sentence: 2 stands, 1 weaker, 0 falls. `on` maps source ids to booleans. The rules are ours. */
export function support(on) {
  const L = !!on.letter, others = ['t292', 't293', 't635'].filter((k) => on[k]).length, full = (L ? 1 : 0) + (on.t292 ? 1 : 0), scraps = (on.t293 ? 1 : 0) + (on.t635 ? 1 : 0);
  const s = { invite: L ? 2 : 0, greet: L && on.t635 ? 2 : 0, date: L && on.soil ? 2 : 0, hand: L ? (others ? 2 : 1) : 0, close: full === 2 ? 2 : full + scraps ? 1 : 0, came: 0 };
  s.first = on.rest ? Math.min(s.date, s.hand) : 0; return s;
}
/** Chance of a sentence after n clues, each `k` times as likely if it is true as if it is not; `copies` of them repeat another. */
export const separate = (n, copies) => (n ? Math.max(1, n - copies) : 0);
export function chance(prior, k, n, copies = 0) { const o = (prior / (1 - prior)) * k ** separate(n, copies); return o / (1 + o); }

/* ── 1.6 · reasons for not bleeding ── */
export const HELMONT = 1643;
export const REASONS = [
  { id: 'humour', key: 'no humours', text: 'there are no humours in the body to be put right', stamp: 'before 1600', year: 0, who: 'h', src: 'Van Helmont denied the four humours. Paracelsus had attacked that system in the 16th century.', now: 'yes', say: 'still held today' },
  { id: 'hot', key: 'hot blood', text: 'a fever is too much hot blood, and some must come out', stamp: 'before 1600', year: 0, who: 'g', src: 'This was the aim of bleeding in fevers in the learned medicine that went back to Galen.', now: 'no', say: 'a belief of the time' },
  { id: 'circ', key: 'blood circles', text: 'the heart drives the blood round in a circle', stamp: '1628', year: 1628, who: null, src: 'Printed by William Harvey in 1628 and disputed for years after.', now: 'yes', say: 'still held today' },
  { id: 'oxygen', key: 'oxygen', text: 'losing blood starves the body of oxygen', stamp: '1777', year: 1777, who: null, src: 'The gas was made and described in the 1770s; Lavoisier gave it the name in 1777.', now: 'yes', say: 'still held today' },
  { id: 'fail', key: 'cures fail', text: 'the usual cures fail too often', stamp: 'at any time', year: 0, who: 'h', src: 'Van Helmont turned against the old medicine partly because its cures did so little.', now: 'open', say: 'needs figures, and we have none from the 1640s' },
  { id: 'microbe', key: 'tiny life', text: 'living things too small to see cause the disease', stamp: '1658', year: 1658, who: null, src: 'Proposed by Athanasius Kircher in 1658. It won general belief only after Pasteur and Koch, late in the 19th century.', now: 'yes', say: 'held today for infectious fevers' },
  { id: 'relapse', key: 'foul matter', text: 'if foul matter stays inside, the fever comes back worse', stamp: 'before 1600', year: 0, who: 'g', src: 'Van Helmont puts this answer into the mouths of the physicians who bled and purged.', now: 'no', say: 'a belief of the time' },
  { id: 'signif', key: 'significance', text: 'the difference in deaths is statistically significant', stamp: '1925', year: 1925, who: null, src: 'Ronald Fisher’s “tests of significance” date from 1925.', now: 'open', say: 'needs a trial, and there was none' },
  { id: 'archeus', key: 'the archeus', text: 'the archeus, the ruler inside the body, is upset and must be calmed', stamp: 'no limit set', year: 0, who: 'h', src: 'The centre of van Helmont’s account of disease. The book appeared in 1648, after the author’s death.', now: 'no', say: 'a belief of the time' },
  { id: 'reason', key: 'learned reason', text: 'one should treat by learned reason, not by lucky trials', stamp: 'before 1600', year: 0, who: 'g', src: 'Van Helmont lets the opponents say that they follow rational methods and keep away from mere triers.', now: 'no', say: 'a rule of the time' },
  { id: 'count', key: 'count deaths', text: 'let us count the funerals on both sides', stamp: 'at any time', year: 0, who: 'h', src: 'The challenge in van Helmont’s book: two halves of 200 or 500 sick, and a count of the dead.', now: 'yes', say: 'still a good question' },
  { id: 'trial', key: 'modern trial', text: 'this calls for a randomised controlled trial', stamp: '1948', year: 1948, who: null, src: 'The first one published in medicine, on streptomycin, dates from 1948.', now: 'yes', say: 'still a good question' },
];
export const PEOPLE = { h: { name: 'van Helmont', act: 'Van Helmont does not bleed the sick, because' }, g: { name: 'the physicians', act: 'The physicians bleed the sick, because' } };
/** Where a reason stands. why: own, other, known, later. now: ours, open, theirs. */
export function standing(r, person, year, ask) {
  if (ask === 'now') return r.now === 'yes' ? 'ours' : r.now === 'open' ? 'open' : 'theirs';
  if (r.year > year) return 'later';
  if (year !== HELMONT || !r.who) return 'known';
  return r.who === person ? 'own' : 'other';
}
export const PASSAGE = 'Let us take from the itinerants’ hospitals, from the camps or from elsewhere 200 or 500 poor people with fevers, pleurisy etc. and divide them in two: let us cast lots so that one half of them fall to me and the other half to you. [...] we shall see how many funerals each of us will have: the outcome of the contest shall be the reward of 300 florins deposited by each of us.';
export const READ = { s: 'it says so', o: 'it leaves this open', n: 'not there' };
export const READINGS = [
  { text: 'The sick are divided into two halves.', ours: 's', mark: ['divide them in two'], why: 'It stands there in plain words.' },
  { text: 'Each sick person’s treatment is decided by lot.', ours: 'o', mark: ['let us cast lots so that one half of them fall to me and the other half to you.'], why: 'The lots may only decide who gets which ready-made half. The translator finds that reading the more probable.' },
  { text: 'The lots are there to keep out bias.', ours: 'o', mark: ['cast lots'], why: 'No reason is given. The translator also considers an appeal to divine judgement.' },
  { text: 'The result is a number: the dead on each side.', ours: 's', mark: ['how many funerals each of us will have'], why: 'Funerals are to be counted. This part does look like a modern test.' },
  { text: 'The count ends on a fixed day.', ours: 'n', mark: ['we shall see'], why: 'We shall see, but when? No time is named.' },
  { text: 'Someone works out whether luck could explain the difference.', ours: 'n', mark: ['the outcome of the contest'], why: 'The larger number of funerals simply loses the stake.' },
  { text: 'Both sides put in the same money.', ours: 's', mark: ['300 florins deposited by each of us'], why: 'A wager, with 300 florins from each.' },
  { text: 'The contest took place.', ours: 'n', mark: ['Let us take'], why: 'This is a challenge, not a report. The translator argues that no such trial was ever held.' },
];

/* ── 1.7 · dates and sentences ── */
/** Decimal year of a day. */
export function at(y, m = 1, d = 1) { const t = Date.UTC(2000, m - 1, d); const a = new Date(t); a.setUTCFullYear(y, m - 1, d); const b = Date.UTC(2000, 0, 1), c = new Date(b); c.setUTCFullYear(y, 0, 1); const e = new Date(b); e.setUTCFullYear(y + 1, 0, 1); return y + (a - c) / (e - c); }
export const PRAGUE = at(1618, 5, 23), SWEDEN = at(1630, 6, 30), LUTZEN = at(1632, 11, 16), NEWTON = at(1642, 12, 25), PEACE = at(1648, 10, 24), BOOK = at(1687, 7, 31), CROSSING = at(1631, 11, 7), KEPLER = at(1629, 12, 31);
/** Whole days between two dates. */
export const days = (a, b) => Math.round((Date.UTC(...b) - Date.UTC(...a)) / 864e5);
export const ROWS = [
  { id: 'window', text: 'On 23 May 1618 men were thrown from a window in Prague.', key: 'thrown from a window', first: PRAGUE, need: PRAGUE },
  { id: 'long', text: 'This will be a long war.', key: 'this will be a long war', first: PRAGUE, need: PEACE, kind: 'guess' },
  { id: 'sweden', text: 'The war that Sweden joined in 1630 began in 1618.', key: 'the war Sweden joined', first: PRAGUE, need: SWEDEN },
  { id: 'thirty', text: 'The Thirty Years’ War began in 1618.', key: 'the Thirty Years’ War', first: PRAGUE, need: PEACE },
  { id: 'ten', text: 'The war has now lasted ten years.', key: 'now it has lasted ten years', first: at(1628, 5, 23), need: at(1628, 5, 23), until: at(1629, 5, 23) },
  { id: 'mercury', text: 'On 7 November 1631 Mercury crosses the Sun.', key: 'Mercury crosses the Sun', first: CROSSING, need: CROSSING, calc: KEPLER },
  { id: 'author', text: 'The author of the Principia was born at Christmas 1642.', key: 'the Principia’s author is born', first: NEWTON, need: BOOK },
];
/** What a person writing at time t can do with row r, when news needs `lag` years: before, news (it has happened, or is in print, but word of it has not arrived), blind, guess, calc, know, past. */
export function status(r, t, lag = 0) {
  if (r.until) return t < r.first ? 'before' : t < r.until ? 'know' : 'past';
  if (r.calc && t >= r.calc + lag && t < r.need + lag) return 'calc';
  if (t >= r.need + lag) return 'know';
  if (t < (r.calc ?? r.first)) return 'before';
  if (r.calc || t < r.first + lag) return 'news';
  if (r.kind === 'guess') return 'guess';
  return t >= r.need ? 'news' : 'blind';
}
export const EVENTS = [
  { t: PRAGUE, label: 'window, 1618', tell: 'In Prague, on 23 May 1618, men were thrown from a window', noun: 'the men fell from the window in Prague' },
  { t: SWEDEN, label: 'Sweden, 1630', tell: 'In June 1630 a Swedish army landed in Pomerania', noun: 'Sweden landed in Pomerania' },
  { t: LUTZEN, label: 'Lützen, 1632', tell: 'In November 1632 the king of Sweden fell at Lützen', noun: 'the king of Sweden fell at Lützen' },
  { t: NEWTON, label: 'Newton, 1642', tell: 'At Christmas 1642, by the English calendar, Isaac Newton was born', noun: 'Isaac Newton was born' },
  { t: PEACE, label: 'peace, 1648', tell: 'In October 1648 the peace of Westphalia was signed', noun: 'the peace of Westphalia was signed' },
  { t: BOOK, label: 'Principia, 1687', tell: 'In July 1687 the Principia came out', noun: 'the Principia came out' },
];
export const LIVES = [
  { name: 'Vilém Slavata', note: 'thrown from the window, and lived', from: at(1572, 12, 1), to: at(1652, 1, 19) },
  { name: 'Ferdinand II', note: 'emperor from 1619', from: at(1578, 7, 9), to: at(1637, 2, 15) },
  { name: 'Gustavus Adolphus', note: 'king of Sweden', from: at(1594, 12, 19), to: LUTZEN },
  { name: 'Isaac Newton', note: 'author of the Principia', from: NEWTON, to: at(1727, 3, 31) },
];
export const yearsText = (x) => { const m = Math.round(12 * x); if (m < 24) return `${m} month${m === 1 ? '' : 's'}`; return `${Math.round(x)} years`; };
/** The sentence that describes event i by event j, and when it can first be known. */
export function telling(i, j) { const a = EVENTS[i], b = EVENTS[j]; return j > i ? { text: `${a.tell}, about ${yearsText(b.t - a.t)} before ${b.noun}.`, known: b.t, narrative: true } : { text: `${a.tell}.`, known: a.t, narrative: false }; }
/** Can this person know the sentence? unborn: not alive at the first event. */
export function witness(p, i, j) { const a = EVENTS[i].t, k = telling(i, j).known; return { sawTime: p.from < a && p.to >= a, know: p.to > k + 1e-9, bornLater: p.from >= a }; }
export const BINS = { k: 'can be known today', g: 'a guess today', l: 'needs a later event' };
export const SAYINGS = [
  { text: 'Two governors and their secretary have been thrown from a window.', ours: 'k', why: 'A plain report. Whoever stood in the room could write it.' },
  { text: 'This will lead to a long war.', ours: 'g', why: 'It says openly that it speaks of the future. It turned out true, but nobody could know it that day.' },
  { text: 'A war of thirty years began today.', ours: 'l', why: 'It speaks of today, but in words that need 1648.' },
  { text: 'Men were thrown from a window in Prague before this.', ours: 'k', why: 'It also joins two events, 1419 and today. But the other event lies in the past, so it can be known.' },
  { text: 'The future Baron of Highfall was thrown out too.', ours: 'l', why: 'The secretary, Philip Fabricius, was given that title later. On the day the man could be seen, not the baron.' },
  { text: 'No war will come of this.', ours: 'g', why: 'A guess of the same kind as “this will lead to a long war”. It turned out false.' },
  { text: 'Tomorrow is Ascension Day.', ours: 'k', why: 'About the future, and yet known: the calendar fixes it. A rule can do what a witness cannot.' },
  { text: 'A gardener is planting roses.', ours: 'k', why: 'A hard case. “Roses” looks ahead to flowers that may never come, and yet we can say it today. Danto saw that talk of actions often looks ahead.' },
];

/* ── 1.12 · an invented strike in thirty facts ── */
/** side: 1 helps the owner, -1 helps the strikers, 0 neither, by our own sorting. `bent` is a false version of the same fact. */
export const FACTS = [
  { key: 'pay cut', side: -1, text: 'Pay was cut by a tenth on 1 March.', bent: 'Pay was cut by a third on 1 March.' },
  { key: 'orders', side: 1, text: 'Orders had fallen by a fifth since autumn.', bent: 'Orders had fallen by two thirds since autumn.' },
  { key: 'goods', side: 0, text: 'The mill made blankets.', bent: 'The mill made sails.' },
  { key: 'no notice', side: 1, text: 'The strikers gave no notice; the agreement asked for 14 days.', bent: 'The strikers gave no notice; the agreement asked for 60 days.' },
  { key: '22 days', side: 0, text: 'The strike lasted 22 days.', bent: 'The strike lasted 52 days.' },
  { key: 'eve', side: -1, text: 'The cut was announced the evening before; the agreement asked for 14 days.', bent: 'The cut was announced the evening before; the agreement asked for 60 days.' },
  { key: 'window', side: 1, text: 'A stone broke an office window on day 5.', bent: 'Stones broke every office window on day 5.' },
  { key: 'food', side: -1, text: 'Food cost 8% more than a year before.', bent: 'Food cost 40% more than a year before.' },
  { key: 'snow', side: 0, text: 'It snowed on day 4.', bent: 'It snowed on all the days.' },
  { key: 'loss', side: 1, text: 'The mill made a loss in the last quarter.', bent: 'The mill made a loss in each of the last ten years.' },
  { key: 'the vote', side: -1, text: '324 of the 400 workers voted for the strike.', bent: 'All 400 workers voted for the strike.' },
  { key: 'mayor', side: 0, text: 'The mayor led the talks, in the school.', bent: 'A judge led the talks, in the school.' },
  { key: 'shoved', side: 1, text: 'Strikers knocked down a man who went in to work.', bent: 'Strikers knocked down nine men who went in to work.' },
  { key: 'three fired', side: -1, text: 'Three of the workers’ speakers were dismissed on day 2.', bent: 'Thirty workers were dismissed on day 2.' },
  { key: 'the town', side: 0, text: 'The town had 6,000 inhabitants.', bent: 'The town had 60,000 inhabitants.' },
  { key: 'talks', side: 1, text: 'The owner offered talks on day 3.', bent: 'The owner offered talks every day.' },
  { key: 'profits', side: -1, text: 'The mill had paid its owners well in the three years before.', bent: 'The mill had paid its owners a fortune in the month before.' },
  { key: 'shops', side: 0, text: 'The shops sold a third less that month.', bent: 'All the shops shut for good.' },
  { key: 'lost client', side: 1, text: 'A large customer left during the strike and did not return.', bent: 'All large customers left during the strike.' },
  { key: 'boiler', side: -1, text: 'Strikers kept the boiler going so that no pipe froze.', bent: 'Strikers rebuilt the boiler at their own cost.' },
  { key: 'papers', side: 0, text: 'Two newspapers wrote about it.', bent: 'No newspaper wrote about it.' },
  { key: 'pay level', side: 1, text: 'Pay was still higher than at the two nearest mills.', bent: 'Pay was still twice as high as at the two nearest mills.' },
  { key: 'the guard', side: -1, text: 'A guard of the mill broke a striker’s arm on day 6.', bent: 'Guards of the mill shot a striker on day 6.' },
  { key: 'school', side: 0, text: 'The school was shut for three days of talks.', bent: 'The school was shut for a year.' },
  { key: 'none fired', side: 1, text: 'Before the strike no worker had been dismissed that winter.', bent: 'No worker had ever been dismissed.' },
  { key: 'bosses’ pay', side: -1, text: 'The managers’ pay was not cut.', bent: 'The managers’ pay was doubled.' },
  { key: 'half back', side: -1, text: 'In the end the mill gave back half of the cut, and stayed open.', bent: 'In the end the mill gave back the whole cut, and stayed open.' },
  { key: 'signed', side: 0, text: 'Both sides signed the new agreement.', bent: 'Neither side signed a new agreement.' },
  { key: 'owner’s cut', side: 1, text: 'The owner took no salary that winter.', bent: 'The owner took no salary for ten years.' },
  { key: 'river', side: 0, text: 'The mill stood by the river.', bent: 'The mill stood on a hill.' },
];
export const F = Object.fromEntries(FACTS.map((f, i) => [f.key, i]));
/** `for`: facts that speak for the conclusion. `turn`: the fact on the list that turns it round. */
export const POINTS = [
  { text: 'The strike did the mill harm.', for: ['lost client'], turn: null },
  { text: 'The workers had reasons to be angry.', for: ['pay cut', 'eve', 'food', 'bosses’ pay', 'profits', 'three fired'], turn: null },
  { text: 'The strike was hard on the whole town.', for: ['shops', 'school'], turn: null },
  { text: 'Only the strikers broke the agreement.', for: ['no notice'], turn: 'eve' },
  { text: 'Only the owner broke the agreement.', for: ['eve'], turn: 'no notice' },
  { text: 'Only the strikers used force.', for: ['shoved'], turn: 'the guard' },
  { text: 'Only the mill used force.', for: ['the guard'], turn: 'shoved' },
  { text: 'The mill could not pay a penny more.', for: ['loss', 'orders'], turn: 'half back' },
  { text: 'The mill had no money trouble at all.', for: ['profits', 'half back'], turn: 'loss' },
];
const pick = (...k) => k.map((x) => F[x]).sort((a, b) => a - b);
export const TELLERS = {
  owner: { name: 'the owner', rule: 'what the strike cost the mill', six: pick('orders', 'loss', 'no notice', 'window', 'lost client', 'talks'), point: 0 },
  striker: { name: 'a striker', rule: 'why we walked out', six: pick('pay cut', 'eve', 'food', 'profits', 'bosses’ pay', 'the vote'), point: 1 },
  neighbour: { name: 'a neighbour', rule: 'what the town saw', six: pick('22 days', 'shops', 'school', 'mayor', 'pay cut', 'lost client'), point: 2 },
  even: { name: 'the even teller', rule: 'two for each side, two for neither', six: pick('loss', 'no notice', 'food', 'the vote', '22 days', 'mayor'), point: 3 },
};
export const lean = (six) => ({ owner: six.filter((i) => FACTS[i].side === 1).length, striker: six.filter((i) => FACTS[i].side === -1).length, neither: six.filter((i) => FACTS[i].side === 0).length });
export const shared = (a, b) => a.filter((i) => b.includes(i)).length;
/** Our four checks on a telling. */
export function checks(six, point, bent = -1, stated = true) { const P = POINTS[point], t = P.turn === null ? -1 : F[P.turn]; return { true: !six.includes(bent), backed: P.for.some((k) => six.includes(F[k]) && F[k] !== bent), whole: t < 0 || six.includes(t), stated, turn: t }; }
export function choose(n, k) { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= Math.min(k, n - k); i++) c = (c * (n - i + 1)) / i; return Math.round(c); }
/** Chance that exactly k of `size` facts, drawn blindly from `all`, come from a group of `group`. */
export const blind = (k, size, group, all = 30) => (choose(group, k) * choose(all - group, size - k)) / choose(all, size);
export const atLeast = (k, size, group) => { let s = 0; for (let i = k; i <= size; i++) s += blind(i, size, group); return s; };
