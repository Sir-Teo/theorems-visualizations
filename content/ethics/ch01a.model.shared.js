// Models and readouts for ETHICS 1.1–1.4. Pure functions, no drawing. All arguments, deeds and speakers here are invented for these pages.
export const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
export const num = (n) => WORDS[n] ?? String(n);

/* ── 1.1 ── */
/** F: stated premise. C: conclusion. wide: a sweeping bridge "if F, C". G: an extra condition; narrow: "if F and G, C". second: the bridge is already stated. */
export const ARGUMENTS = [
  { name: 'the advert', F: 'This drink has less sugar than the others.', C: 'You ought to buy it.', wide: 'If a drink has less sugar than the others, you ought to buy it.', G: 'You want a drink.', narrow: 'If you want a drink and this one has less sugar, you ought to buy it.' },
  { name: 'the custom', F: 'Our grandparents always did it this way.', C: 'We ought to do it this way.', wide: 'What our grandparents always did, we ought to do.', G: 'It still works well.', narrow: 'What our grandparents always did, and still works well, we ought to do.' },
  { name: 'the road', F: 'The new road would save drivers 20 minutes a day.', C: 'The city ought to build the road.', wide: 'If a road saves drivers time, the city ought to build it.', G: 'Nobody would lose their home.', narrow: 'If a road saves time and nobody loses their home, the city ought to build it.' },
  { name: 'the maker', F: 'God made us.', C: 'We ought to obey God.', wide: 'We ought to obey whoever made us.', G: 'God is good.', narrow: 'If someone made us and is good, we ought to obey them.' },
  { name: 'the pigs', F: 'Pigs can feel pain.', C: 'We ought not to eat pigs.', wide: 'We ought not to eat anything that can feel pain.', G: 'We can live well on other food.', narrow: 'If an animal feels pain and we can live well on other food, we ought not to eat it.' },
  { name: 'the lions', F: 'Lions eat other animals.', C: 'It is right for us to eat animals.', wide: 'What other animals do is right for us too.', G: 'We are animals like them.', narrow: 'What animals like us do is right for us too.' },
  { name: 'the promise', F: 'You promised to come.', C: 'You ought to come.', wide: 'If you promised to come, you ought to come.', second: true },
  { name: 'the swimmer', F: 'You cannot swim.', C: 'It is not your duty to swim out to the boat.', wide: 'Nobody has a duty to do what they cannot do.', G: 'It is not your own fault that you cannot.', narrow: 'Nobody has a duty to do what they cannot do through no fault of their own.' },
  { name: 'the remark', F: 'The remark gave offence by showing a lack of respect.', C: 'The remark was rude.', wide: 'What gives offence by showing a lack of respect is rude.', G: 'The speaker knew it would.', narrow: 'What gives offence by showing a lack of respect, knowingly, is rude.' },
  { name: 'the wet street', F: 'The street is wet.', C: 'It has rained.', wide: 'If the street is wet, it has rained.', G: 'Nobody has washed the street.', narrow: 'If the street is wet and nobody has washed it, it has rained.' },
];
export const BRIDGES = ['none', 'wide', 'narrow', 'narrowG'];
/** The premises in use, each { id, text, letters, holds(world) }, and the truth table. */
export function argue(i, bridge) {
  const a = ARGUMENTS[i], b = a.second ? 'none' : bridge, prem = [{ id: 'F', text: a.F, holds: (w) => w.F }];
  if (a.second) prem.push({ id: 'second', text: a.wide, holds: (w) => !w.F || w.C });
  if (b === 'wide') prem.push({ id: 'step', text: a.wide, holds: (w) => !w.F || w.C });
  if (b === 'narrow' || b === 'narrowG') prem.push({ id: 'step', text: a.narrow, holds: (w) => !(w.F && w.G) || w.C });
  if (b === 'narrowG') prem.push({ id: 'G', text: a.G, holds: (w) => w.G });
  const useG = b === 'narrow' || b === 'narrowG', rows = [];
  for (const F of [true, false]) for (const G of useG ? [true, false] : [true]) for (const C of [true, false]) { const w = { F, G, C }, holds = prem.map((p) => p.holds(w)), open = holds.every(Boolean); rows.push({ ...w, holds, open, bad: open && !C }); }
  return { a, bridge: b, prem, useG, rows, valid: !rows.some((r) => r.bad) };
}
export const MARKS = ['not marked', 'fact', 'ought', 'both or disputed'];
/** marks: { F, step, G, C } as indices into MARKS; yes: { F, step, G }: does the reader accept the stated premises, the added step and its condition? */
export const acceptsAll = (z, yes) => !!(yes.F && (z.bridge === 'none' || yes.step) && (z.bridge !== 'narrowG' || yes.G));
export function sayArgument(i, bridge, marks, yes) {
  const z = argue(i, bridge), added = z.bridge !== 'none', hasStep = added || z.a.second, hasG = z.bridge === 'narrowG';
  const first = z.valid ? `**Valid:** no row has true premises and a false conclusion.${acceptsAll(z, yes) ? ' You accept every premise: so accept the conclusion, or give up a premise.' : ' That binds only someone who accepts every premise, and so far you do not.'}`
    : `**Not valid:** in the red row the premises are true and the conclusion is false.${z.bridge === 'narrow' ? ' The narrow step still waits for its extra condition.' : ' A step is missing.'}`;
  const need = ['F', ...(hasStep ? ['step'] : []), ...(hasG ? ['G'] : []), 'C'].filter((k) => !marks[k]).length; let second;
  if (need) second = `${need === 1 ? 'One sentence is' : `${need[0] ?? num(need)[0].toUpperCase() + num(need).slice(1)} sentences are`} not marked yet: fact, ought, or both?`;
  else {
    const judge = marks.F > 1 || (hasStep && marks.step > 1) || (hasG && marks.G > 1), c = marks.C;
    if (c === 1) second = z.valid ? 'By your marks the conclusion is a plain fact. Here too a step was needed.' : 'By your marks the conclusion is a plain fact. Even so, it does not follow without a further step.';
    else if (!judge) second = z.valid ? 'By your marks a judgement follows from facts alone. Look at the step again: is it a fact, a judgement, or true by the meaning of words?' : 'By your marks the premises are facts and the conclusion judges. The premises leave the conclusion open.';
    else second = z.valid ? 'By your marks the judgement in the conclusion came in through a premise that already judges.' : 'You mark a premise as judging, but it does not judge this case yet.';
  }
  return `${first}\n${second}`;
}

/** The law about idle oughts: facts T, U and one ought S, all taken as unanalysed sentences. */
export const LAW_A = [{ value: 'none', label: 'none' }, { value: 'T', label: 'T' }, { value: 'nT', label: 'not T' }, { value: 'TS', label: 'T or S' }, { value: 'TiS', label: 'if T then S' }];
export const LAW_B = [{ value: 'none', label: 'none' }, { value: 'T', label: 'T' }, { value: 'nT', label: 'not T' }, { value: 'TiU', label: 'if T then U' }, { value: 'S', label: 'S' }];
export const LAW_C = [{ value: 'S', label: 'S' }, { value: 'nS', label: 'not S' }, { value: 'TS', label: 'T or S' }, { value: 'SnS', label: 'S or not S' }];
const F = { none: () => true, T: (w) => w.T, nT: (w) => !w.T, TS: (w) => w.T || w.S, TiS: (w) => !w.T || w.S, TiU: (w) => !w.T || w.U, S: (w) => w.S, nS: (w) => !w.S, SnS: () => true };
const OUGHT = new Set(['TS', 'TiS', 'S']);
export function law(a, b, c) {
  const worlds = []; for (const T of [true, false]) for (const U of [true, false]) for (const S of [true, false]) { const w = { T, U, S }, flip = { T, U, S: !S }, open = F[a](w) && F[b](w); worlds.push({ ...w, open, asSaid: F[c](w), swapped: F[c](flip) }); }
  const left = worlds.filter((w) => w.open), valid = left.every((w) => w.asSaid), validSwapped = left.every((w) => w.swapped);
  return { worlds, open: left.length, valid, validSwapped, idle: valid && validSwapped, facts: !OUGHT.has(a) && !OUGHT.has(b), consistent: left.length > 0 };
}
export function sayLaw(a, b, c) {
  const z = law(a, b, c), v = z.valid ? '**Valid as written' : '**Not valid as written', w = z.valid === z.validSwapped ? (z.valid ? ', and still valid with the ought reversed.**' : ', nor with the ought reversed.**') : z.validSwapped ? ', but valid with the ought reversed.**' : ', but not with the ought reversed.**';
  let why;
  if (!z.consistent) why = 'The premises cannot be true together, so no world is open. Then every conclusion follows, and so does its opposite.';
  else if (z.facts) why = z.valid ? 'The premises are facts only. The conclusion follows, but the ought in it does no work: any other sentence could stand in its place.' : 'The premises are facts only, so each open world has an open twin in which the ought is reversed. They cannot settle S.';
  else if (z.valid && !z.validSwapped) why = 'The ought does real work, and a premise already contains S. Only if you call that premise a fact do you get an ought from facts.';
  else if (z.valid) why = 'A premise contains S, yet the ought in the conclusion does no work here.';
  else why = 'A premise contains S, so the law makes no promise here. This conclusion does not follow.';
  return `${v}${w}\n${why}`;
}

/* ── 1.2 ── */
export const PRINCIPLES = {
  word: { says: 'Every breaking of a promise is wrong.', short: 'break the promise', features: ['a life is at stake', 'the promise was forced by threats', 'the other person has let you off', 'keeping it would harm a third person', 'keeping it would cost you dearly'] },
  lie: { says: 'Every lie is wrong.', short: 'tell the lie', features: ['a life is at stake', 'the one who asks means harm', 'both know that it is a game', 'the truth would hurt the listener', 'the truth would cost you dearly'] },
};
export const CELLS = 32;
export const has = (cell, f) => ((cell >> f) & 1) === 1;
/** An exception is a cell number 0–31 (one exact case) or 100 + feature (a whole condition). */
export const covers = (e, cell) => (e >= 100 ? has(cell, e - 100) : e === cell);
export const ruleSays = (list, cell) => (list.some((e) => covers(e, cell)) ? 'fine' : 'wrong');
export function audit(list, verdicts) {
  const let_off = Array.from({ length: CELLS }, (_, c) => ruleSays(list, c) === 'fine'), judged = Object.keys(verdicts).map(Number), clash = judged.filter((c) => verdicts[c] !== ruleSays(list, c));
  return { letOff: let_off, covered: let_off.filter(Boolean).length, judged, clash };
}
const VERDICT = { wrong: 'wrong', fine: 'not wrong' };
export function sayCase(cell, list, verdicts) {
  const z = audit(list, verdicts), r = ruleSays(list, cell), y = verdicts[cell], exact = list.filter((e) => e < 100).length;
  const here = !y ? `The rule says **${VERDICT[r]}** in this case. What do you say?` : y === r ? `The rule and you agree on this case: **${VERDICT[r]}**.` : `**Conflict:** the rule says ${VERDICT[r]}, you say ${VERDICT[y]}. Change the rule, or give up your verdict. Logic says only that both cannot stay.`;
  const sum = `${list.length ? `${many(list.length, 'exception')}: ${z.covered} of 32 kinds of case let off.` : 'No exception: the rule condemns all 32 kinds of case.'}${z.judged.length ? ` Your ${many(z.judged.length, 'verdict')}: ${z.clash.length ? (z.judged.length === 1 ? 'in conflict' : `${num(z.clash.length)} in conflict`) : 'no conflict'}.` : ''}`;
  return `${here}\n${sum}${exact && exact === list.length ? ' An exception for one exact case says nothing about any other case.' : ''}`;
}
/** Mencius 4A17 and three invented neighbours of the case. */
export const SCENES = [
  { name: 'Your sister-in-law is drowning', from: 'Mencius 4A17', drown: 1, hand: 1, kin: 1, stake: 1, mencius: 'aside' },
  { name: 'You pass your sister-in-law a cup at table', from: 'after 4A17', drown: 0, hand: 0, kin: 1, stake: 0, mencius: 'keep' },
  { name: 'A woman you do not know is drowning', from: 'invented', drown: 1, hand: 1, kin: 0, stake: 1 },
  { name: 'Your sister-in-law hangs from a cliff', from: 'invented', drown: 0, hand: 1, kin: 1, stake: 1 },
  { name: 'The whole Empire is “drowning” in disorder', from: 'Mencius 4A17', drown: 1, hand: 0, kin: 0, stake: 1, mencius: 'keep' },
];
export const WORDINGS = { none: () => false, drown: (s) => !!s.drown, stake: (s) => !!s.stake, hand: (s) => !!s.hand, exact: (s) => !!(s.kin && s.drown) };
export function stretch(wording, mine) {
  const rule = SCENES.map((s) => (WORDINGS[wording](s) ? 'aside' : 'keep')), text = SCENES.map((s, i) => i).filter((i) => SCENES[i].mencius && SCENES[i].mencius !== rule[i]), me = mine.map((m, i) => i).filter((i) => mine[i] && mine[i] !== rule[i]);
  return { rule, text, me, judged: mine.filter(Boolean).length };
}
export function sayStretch(wording, mine) {
  const z = stretch(wording, mine), t = z.text.length;
  const one = t ? `**This wording parts from the text on ${t === 1 ? `scene ${z.text[0] + 1}` : `scenes ${z.text.map((i) => i + 1).join(' and ')}`}.**${z.text.includes(4) ? ' The Empire can only be saved by the Way, which includes ritual, not by a hand.' : ' Without an exception the rule forbids the rescue.'}` : '**This wording agrees with all three scenes that the text settles.** Scenes 3 and 4 are invented, and the text is silent on them.';
  return `${one}\n${z.judged === 1 ? `Your one verdict ${z.me.length ? 'conflicts' : 'does not conflict'} with this wording.` : z.judged ? `Of your ${many(z.judged, 'verdict')}, ${z.me.length ? `${num(z.me.length)} ${z.me.length === 1 ? 'conflicts' : 'conflict'}` : 'none conflicts'} with this wording.` : 'Now give your own verdict on the scenes.'}`;
}
const choose = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return Math.round(x); };
/** Verdict lists that a bare rule with at most k one-case exceptions can fit, over 32 kinds of case. */
export function fits(k) { let s = 0; for (let j = 0; j <= k; j++) s += choose(CELLS, j); return s; }
export const share = (k) => fits(k) / 2 ** CELLS;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Eleven simple rules: no exception, "unless f", "unless not f". Right answers on the cases not yet judged, averaged over many invented readers. */
const SIMPLE = Array.from({ length: 11 }, (_, r) => Array.from({ length: CELLS }, (_, c) => (r === 0 ? false : has(c, (r - 1) >> 1) === ((r - 1) % 2 === 0))));
export function newCases(noise, draws = 800, seed = 7) {
  const g = rng(seed), rule = new Float64Array(CELLS), list = new Float64Array(CELLS);
  for (let d = 0; d < draws; d++) {
    const fine = Array.from({ length: CELLS }, (_, c) => has(c, 0) !== (g() < noise)), order = Array.from({ length: CELLS }, (_, i) => i); for (let i = CELLS - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const all = SIMPLE.map((R) => R.reduce((s, x, c) => s + (x !== fine[c]), 0)), seen = SIMPLE.map(() => 0);
    for (let m = 0; m < CELLS; m++) { // m cases judged so far; ties between rules are averaged
      const best = Math.min(...seen); let s = 0, n = 0; for (let r = 0; r < 11; r++) if (seen[r] === best) { s += all[r] - seen[r]; n++; } rule[m] += 1 - s / n / (CELLS - m); list[m] += 1 - (all[0] - seen[0]) / (CELLS - m);
      const c = order[m]; for (let r = 0; r < 11; r++) if (SIMPLE[r][c] !== fine[c]) seen[r]++;
    }
  }
  return { rule: [...rule].map((x) => x / draws), list: [...list].map((x) => x / draws) };
}
const pc = (x) => `${Math.round(100 * x)}%`;
/** A share that is never rounded to 0% or 100% unless it is exactly that. */
export const pcs = (x) => (x === 0 ? '0%' : x === 1 ? '100%' : x < 0.000001 ? 'less than 0.0001%' : x < 0.001 ? `${(100 * x).toFixed(4)}%` : x > 0.999 ? 'more than 99.9%' : `${(100 * x).toFixed(1)}%`);
export function sayNew(z, m, noise, k) {
  const a = z.rule[m], b = z.list[m], gap = Math.round(100 * a) - Math.round(100 * b);
  return `${m ? `After ${many(m, 'judged case')}` : 'Before any case is judged'}, one general exception answers **${pc(a)}** of the other cases as the reader would, and a list of single cases **${pc(b)}**. ${noise >= 0.45 ? 'These verdicts have (almost) no pattern, so neither helps.' : m >= 5 && (noise >= 0.4 || (noise >= 0.3 && gap < 5)) ? 'The reader breaks the pattern so often that the condition helps only a little.' : gap >= 5 ? 'The condition carries over to new cases; the list does not.' : 'Too little has been judged to tell them apart.'}\nWith ${k ? `up to ${many(k, 'single exception')}` : 'no exception'}, the rule can be made to fit ${pcs(share(k))} of all ${(2 ** CELLS).toLocaleString('en-US')} verdict lists.`;
}

/* ── 1.3 ── */
const deed = (text, t, one, two) => ({ text, t: [...t].map(Number), use: [one, two].map(Boolean) });
/** Eight known deeds, then four new ones; t: ticks for the five plain features; then whether speaker 1 and speaker 2 use the word. */
export const THICK = {
  cruel: {
    features: ['causes pain', 'knows it', 'meant to help the one in pain', 'the one in pain agreed', 'enjoys the pain'], says: ['cruel', 'cruel'], sign: [-1, -1],
    points: ['Speaker 1 blames pain that is given for no good reason, and counts a meal or a sport as a good reason.', 'Speaker 2 finds neither a meal nor a sport a good enough reason for pain.'],
    deeds: [deed('Pulls the wings off a fly, for fun', '11001', 1, 1), deed('Drills a tooth, as a dentist', '11110', 0, 0), deed('Mocks a child who is crying', '11001', 1, 1), deed('Steps on a cat’s tail by accident', '10000', 0, 0), deed('Leaves a dog out in the frost', '11000', 1, 1), deed('Hits an opponent in a boxing match', '11010', 0, 1), deed('Gives a dog a painful injection, as a vet', '11100', 0, 0), deed('Calls off a picnic because of rain', '01000', 0, 0),
      deed('Drops a live lobster into boiling water for dinner', '11000', 0, 1), deed('Grins when a rival trips on the stairs', '01001', 0, 0), deed('Pulls a splinter out of a friend’s hand', '11110', 0, 0), deed('Ignores a friend for a week, to hurt them', '11000', 1, 1)],
  },
  brave: {
    features: ['faces danger', 'knows the danger', 'is afraid', 'acts for someone else', 'breaks a law'], says: ['brave', 'brave'], sign: [1, 1],
    points: ['Speaker 1 calls a deed brave only if its aim is worth the danger.', 'Speaker 2 calls it brave to face any known danger, whatever the aim.'],
    deeds: [deed('Pulls a stranger out of a burning car', '11110', 1, 1), deed('Swims to a drowning friend', '11110', 1, 1), deed('Walks onto thin ice without knowing it', '10000', 0, 0), deed('Robs an armed guard', '11101', 0, 1), deed('Drives too fast on a wet road, for a thrill', '11001', 0, 1), deed('Climbs a hard cliff that nobody has climbed', '11100', 1, 1), deed('Hides from a storm in a cellar', '01100', 0, 0), deed('Brings soup to a sick neighbour', '00010', 0, 0),
      deed('Speaks up against a violent ruler', '11111', 1, 1), deed('Balances on a roof edge for a photograph', '11100', 0, 1), deed('Runs to a crash, not knowing that fuel is leaking', '10010', 0, 0), deed('Smuggles stolen goods past guards for a friend', '11111', 0, 1)],
  },
  thrifty: {
    features: ['spends little', 'on purpose', 'could afford more', 'uses old things again', 'someone else pays for it'], says: ['thrifty', 'mean'], sign: [1, -1],
    points: ['Speaker 1 admires people who hold on to their money.', 'Speaker 2 looks down on people who hold on to their money.'],
    deeds: [deed('Mends an old coat instead of buying one', '11110', 1, 1), deed('Always buys the cheapest bread', '11100', 1, 1), deed('Spends nothing, because the purse is lost', '10000', 0, 0), deed('Pays for everybody’s dinner', '01100', 0, 0), deed('Saves half of every wage for years', '11100', 1, 1), deed('Orders the dearest dish', '01100', 0, 0), deed('Washes and keeps empty jars', '11110', 1, 1), deed('Wins a free holiday', '10101', 0, 0),
      deed('Walks home to save the fare', '11100', 1, 1), deed('Leaves no tip, to save money', '11100', 1, 1), deed('Buys costly tools to mend old bicycles', '01110', 0, 0), deed('Has no money for the bus', '10000', 0, 0)],
  },
};
export const KNOWN = 8;
/** test: five entries, 0 any, 1 must be so, 2 must not be so. */
export const applies = (test, t) => test.every((x, i) => x === 0 || (x === 1) === (t[i] === 1));
export const ALL_TESTS = Array.from({ length: 243 }, (_, n) => { const r = []; for (let i = 0; i < 5; i++) { r.push(n % 3); n = Math.floor(n / 3); } return r; });
export function misses(word, who, test, from = 0, to = 12) { return THICK[word].deeds.slice(from, to).filter((d) => applies(test, d.t) !== d.use[who]).length; }
export function survey(word, who) {
  const all = ALL_TESTS.map((t) => ({ t, old: misses(word, who, t, 0, KNOWN), fresh: misses(word, who, t, KNOWN, 12) })), least = Math.min(...all.map((x) => x.old)), top = all.filter((x) => x.old === least);
  const D = THICK[word].deeds, twins = []; D.forEach((a, i) => D.slice(i + 1).forEach((b, k) => { if (a.use[who] !== b.use[who] && a.t.join() === b.t.join()) twins.push([i, i + 1 + k]); }));
  const simplest = [...top].sort((a, b) => a.t.filter(Boolean).length - b.t.filter(Boolean).length)[0].t;
  return { least, top: top.length, lo: Math.min(...top.map((x) => x.fresh)), hi: Math.max(...top.map((x) => x.fresh)), whole: Math.min(...all.map((x) => x.old + x.fresh)), twins, simplest };
}
export const SIGN = { '-1': 'blame', 0: 'neither', 1: 'praise' };
export function sayThick(word, who, test, fresh, sign) {
  const W = THICK[word], z = survey(word, who), a = misses(word, who, test, 0, KNOWN), b = misses(word, who, test, KNOWN, 12), said = `“${W.says[who]}”`, blank = test.every((x) => !x);
  const tail = !fresh ? (a === z.least ? ` No test of this kind does better on these eight${z.top > 1 ? `, though ${num(z.top - 1)} other${z.top > 2 ? 's do' : ' does'} as well` : ''}. Now show the new deeds.` : ' Change the test, or let the page find a best one.') : z.twins.length ? ` Deeds ${z.twins[0][0] + 1} and ${z.twins[0][1] + 1} have the same ticks, but only one is called ${said}: no test on these features gets both right.` : z.whole ? ` The best test for all twelve still misses ${num(z.whole)}.` : ` A test that fits all twelve exists.`;
  const s = sign === W.sign[who] ? `Your sign (${SIGN[sign]}) is this speaker’s.` : `Your sign is ${SIGN[sign]}; this speaker uses the word to ${SIGN[W.sign[who]]}.`;
  return `${blank ? 'An empty test takes in every deed. ' : ''}Your test and speaker ${who + 1} part on **${a} of 8** known deeds${fresh ? ` and on **${b} of 4** new ones` : ''}.${tail}\n${s}`;
}
/** “Onipa”: three uses of the word (after K. Gyekye) and what follows from each sense. */
export const USES = {
  hunter: { akan: 'oye onipa', gloss: 'he is a person', scene: 'Two hunters in a forest. One is about to shoot at a shape. The other calls this out.' },
  praise: { akan: 'oye onipa paa', gloss: 'he is truly a person', scene: 'Said of someone whose conduct has long been generous and peaceful.' },
  blame: { akan: 'onnye onipa', gloss: 'he is not a person', scene: 'Said of someone whose conduct has very often been cruel and selfish.' },
};
export const FOLLOWS = ['is a human being', 'conduct is praised', 'conduct is blamed', 'has human rights or basic respect', 'has earned full standing'];
export function onipa(use, sense, who) {
  const bio = sense === 'human';
  if (bio) return { fits: use === 'hunter', rows: use === 'blame' ? ['denied', 'open', 'open', 'open', 'open'] : ['yes', 'open', 'open', 'yes', 'open'] };
  return { fits: use !== 'hunter', rows: ['yes', use === 'blame' ? 'no' : 'yes', use === 'blame' ? 'yes' : 'no', 'yes', use === 'blame' ? (who === 'wiredu' ? 'no' : 'beside') : who === 'wiredu' ? 'yes' : 'beside'] };
}
export const STATUS = { yes: 'yes', no: 'no', denied: 'denied', open: 'not said', beside: 'not what makes a person' };
export function sayOnipa(use, sense, who) {
  const z = onipa(use, sense, who);
  if (sense === 'human') return `${use === 'hunter' ? '**This sense fits.** The word only tells a human being from an animal. It judges nobody.' : use === 'praise' ? '**This sense misses the point.** It would say only that a human being is a human being, and the praise is lost.' : '**This sense cannot be meant.** The sentence would deny that a human being is one, and Gyekye says that the speakers do not deny it.'}\nThe word can be used alone in this sense, without praise or blame.`;
  return `${use === 'hunter' ? '**This sense misses the point.** The hunter has seen nothing of the other’s conduct, and need not have.' : use === 'praise' ? '**This sense fits.** The sentence praises conduct that comes up to what a person should be.' : '**This sense fits.** The sentence blames conduct. Gyekye: the individual keeps human rights, and the community still owes moral concern.'}\n${who === 'wiredu' ? 'Wiredu, as reported: personhood is achieved, by degrees; a minimum of respect is due to every human being.' : 'Gyekye: status and character are acquired, personhood is not. All have equal worth from their common humanity and reason.'}`;
}

/* ── 1.4 ── */
export const DEEDS = ['Return a lost wallet', 'Hold the door for someone', 'Give a kidney to a stranger', 'Throw yourself on a grenade to save others', 'Turn up when you said you would', 'Pay back a loan', 'Take food from a shop without paying', 'Lie to spare someone’s feelings', 'Forgive someone who hurt you', 'Let a poor debtor off a debt', 'Give money to someone who begs', 'Sit on in a full café while others wait', 'Take a walk', 'Read someone’s diary', 'Call an ambulance for an injured person', 'Visit a sick neighbour', 'Boast about your gifts', 'Throw away good food', 'Jump a queue', 'Thank someone for their help'];
/** The fourth box takes only “good to do, but not bad not to do” out of the optional box; adding a box leaves no deed without one.
 * A cell is [value of doing, value of leaving undone], each 1, 0 or −1; stored as 3 * (1 − doing) + (1 − leaving). */
export const cellOf = (a, b) => 3 * (1 - a) + (1 - b);
export const ofCell = (c) => [1 - Math.floor(c / 3), 1 - (c % 3)];
export const SCHEMES = {
  boxes: { label: 'three boxes', of: (a, b) => (a === -1 && b === -1 ? 'clash' : b === -1 ? 'required' : a === -1 ? 'forbidden' : 'optional') },
  urmson: { label: 'three boxes and a fourth', of: (a, b) => (a === 1 && b !== -1 ? 'beyond' : SCHEMES.boxes.of(a, b)) },
  five: { label: 'five classes', of: (a, b) => (a === 1 && b === -1 ? 'required' : a === 1 && b === 0 ? 'recommended' : a === 0 && b === 0 ? 'neutral' : a === 0 && b === 1 ? 'disliked' : a === -1 && b === 1 ? 'forbidden' : 'none') },
};
export const CLASS = { required: 'required', forbidden: 'forbidden', optional: 'optional', neutral: 'neutral', beyond: 'beyond duty', recommended: 'recommended', disliked: 'disliked', none: 'no box', clash: 'excluded' };
export const classAt = (scheme, cell) => SCHEMES[scheme].of(...ofCell(cell));
/** placed: 20 entries, −1 or a cell. */
export function board(placed, scheme) {
  const on = placed.map((c, i) => i).filter((i) => placed[i] >= 0), cls = placed.map((c) => (c < 0 ? null : classAt(scheme, c))), out = on.filter((i) => ['none', 'clash'].includes(cls[i])); let merged = 0; on.forEach((i, x) => on.slice(x + 1).forEach((j) => { if (cls[i] === cls[j] && placed[i] !== placed[j] && !out.includes(i)) merged++; }));
  return { on, cls, out, merged };
}
/** Two invented readers; neither is the page’s opinion. */
export const READERS = { first: [1, 1, 1, 1, 1, 1, 6, 4, 1, 1, 1, 7, 4, 6, 1, 1, 3, 6, 6, 1].map((c, i) => ([0, 4, 5, 14].includes(i) ? 2 : c)), second: [2, 4, 1, 1, 2, 2, 6, 6, 2, 1, 2, 3, 4, 6, 2, 2, 3, 6, 6, 5] };
export function sayBoard(placed, scheme, at) {
  const z = board(placed, scheme), c = z.cls[at], S = SCHEMES[scheme].label, name = `Deed ${at + 1} (${DEEDS[at][0].toLowerCase()}${DEEDS[at].slice(1)})`; let one;
  if (!c) one = `${name} is not placed yet. Ask two questions: is it good to do, and is it bad to leave undone?`;
  else if (c === 'clash') one = `**${name}: bad to do and bad to leave.** This scheme excludes that: nothing may be both required and forbidden.`;
  else if (c === 'none') one = `**${name} falls into no box** of the five classes, as we read it.`;
  else { const same = z.on.filter((i) => i !== at && z.cls[i] === c).length; one = `${name} is **${CLASS[c]}** in this scheme${same ? `, together with ${many(same, 'other deed')} of yours` : ''}.`; }
  const n = z.on.length; if (!n) return `${one}\nThe page places nothing for you. The buttons load two invented readers.`;
  const hero = placed[3], small = placed[1], pair = hero >= 0 && small >= 0 && !z.out.includes(3) && !z.out.includes(1) ? (z.cls[3] === z.cls[1] ? ` The grenade and the held door share the class “${CLASS[z.cls[3]]}”.` : ' The grenade and the held door get different classes.') : '';
  return `${one}\n${n} of 20 placed${z.out.length ? `, ${num(z.out.length)} without a box` : ''}. ${z.merged ? `The ${S} join ${many(z.merged, 'pair')} of deeds that you judged differently.` : 'This scheme joins no deeds that you judged differently.'}${pair}`;
}
/** Is anything beyond duty? A deed brings good g to others at cost c to the doer; the only other option is to do nothing. */
export const SAMPLE = [{ name: 'hold the door', g: 1, c: 0.2 }, { name: 'call an ambulance', g: 8, c: 0.6 }, { name: 'give a day’s pay', g: 4, c: 2 }, { name: 'give a kidney', g: 7, c: 5 }, { name: 'the grenade', g: 9.5, c: 9 }, { name: 'into the fire for a picture', g: 2, c: 8 }];
/** Tenths decide, so a tie is exact. */
export function due(view, g, c, limit) {
  const G = Math.round(10 * g), C = Math.round(10 * c), K = Math.round(10 * limit);
  if (view === 'best') return G > C ? 'required' : G === C ? 'optional' : 'against';
  return G > C ? (C <= K ? 'required' : 'beyond') : 'optional';
}
export function sayDue(view, g, c, limit) {
  const d = due(view, g, c, limit), all = SAMPLE.map((s) => due(view, s.g, s.c, limit)), n = (k) => all.filter((x) => x === k).length, cnt = (k) => (n(k) === 0 ? 'none is' : n(k) === 1 ? 'one is' : `${num(n(k))} are`), bal = Math.abs(Math.round(10 * g) - Math.round(10 * c)) / 10;
  const one = { required: `Your deed is **required**: it does more good than it costs${view === 'best' ? '' : ', and the cost is within the limit'}.`, beyond: 'Your deed is **beyond duty**: it does more good than it costs, but costs more than can be demanded.', optional: view === 'best' ? 'Your deed is **optional**: good and cost are exactly equal.' : 'Your deed is **optional**: it does no more good than it costs you.', against: `Your deed **ought not to be done**: doing nothing is better by ${bal.toFixed(1)}.` }[d];
  return `${one}\nOf the six sample deeds, ${cnt('required')} required${view === 'best' ? ` and ${cnt('against')} better left undone. Nothing is left beyond duty.` : `, ${cnt('beyond')} beyond duty and ${cnt('optional')} optional.${n('beyond') ? '' : ' With this limit no sample deed is beyond duty.'}`}`;
}
