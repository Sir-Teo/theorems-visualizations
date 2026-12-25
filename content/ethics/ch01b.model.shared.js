// Models and sentences for Ethics 1.5 to 1.8. Pure functions: no drawing, so that every readout can be tested without a browser.
import { TEXTS, LINES, FAIRNESS } from './ch01b.data.shared.js';

export const signed = (x, d = 2) => { const s = Math.abs(x).toFixed(d); return (x < 0 && Number(s) ? '−' : '') + s; };
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* ── 1.5 The golden rule ── */
export const KINDS = { do: '“do”', not: '“do not”', love: 'love', like: 'likeness' };
export const WORDINGS = { do: '“Do”', not: '“Do not”', both: 'both', their: 'their wish' };
export const LONG = { do: '“Do what you would want”', not: '“Do not do what you would not want”', both: 'Both wordings together', their: '“Do as they wish”' };
/** What a wording tells you. mine, their: 1 want it, 0 do not mind, −1 do not want it. Result: 'do', 'leave' or 'silent'. */
export function told(rule, mine, their) {
  if (rule === 'their') return their > 0 ? 'do' : their < 0 ? 'leave' : 'silent';
  if (mine > 0 && rule !== 'not') return 'do';
  if (mine < 0 && rule !== 'do') return 'leave';
  return 'silent';
}
/** How that fits the other person's wish: 'fits', 'forced' (an unwanted act), 'withheld' (a wanted act kept back), 'silent' (no advice though they have a wish). */
export function outcome(rule, mine, their) {
  const t = told(rule, mine, their); if (their === 0) return 'fits';
  return t === 'silent' ? 'silent' : t === 'do' ? (their > 0 ? 'fits' : 'forced') : their < 0 ? 'fits' : 'withheld';
}
const RESULTS = ['fits', 'silent', 'withheld', 'forced'];
/** Shares of meetings, for a giver and a receiver drawn independently. want, mind: whole per cent; mind is taken of those who do not want the act. Exact in millionths. */
export function meetings(rule, want, mind) {
  const p = { 1: want * 100, 0: (100 - want) * mind }; p[-1] = 10000 - p[1] - p[0];
  const out = Object.fromEntries(RESULTS.map((r) => [r, 0]));
  for (const a of [1, 0, -1]) for (const b of [1, 0, -1]) out[outcome(rule, a, b)] += p[a] * p[b];
  return Object.fromEntries(RESULTS.map((r) => [r, out[r] / 1e8]));
}
const pct = (x) => `${signed(x, x > 0 && x < 1 ? 1 : 0)}%`;
export const percent = (x) => (x > 0 && x < 0.05 ? 'under 0.1%' : x < 100 && x > 99.5 ? `${signed(x, 1)}%` : pct(x));
const MINE = { 1: 'You would want it', 0: 'You would not mind it', '-1': 'You would not want it' }, THEIRS = { 1: 'they want it', 0: 'they do not mind', '-1': 'they do not want it' };
const TELL = { do: 'to throw it', leave: 'not to throw it', silent: 'nothing' };
export function tasteRead(rule, mine, their, want, mind) {
  const t = told(rule, mine, their), o = outcome(rule, mine, their), m = meetings(rule, want, mind);
  const end = { fits: their === 0 ? 'Nothing goes against a wish.' : 'That goes with their wish.', forced: 'They get what they do not want.', withheld: 'They miss what they want.', silent: 'They have a wish, and get no answer.' }[o];
  return `**A surprise party.** ${MINE[mine]}; ${THEIRS[their]}. ${LONG[rule]} ${rule === 'both' ? 'tell' : 'tells'} you ${TELL[t]}. ${end}\nOver all meetings: unwanted act **${percent(m.forced * 100)}**, wanted act kept back **${percent(m.withheld * 100)}**, no advice **${percent(m.silent * 100)}**.`;
}
export function sortRead(i, sorts) {
  const t = TEXTS[i], mine = sorts[i], n = sorts.filter((s) => s !== 'none').length, same = sorts.filter((s, j) => s !== 'none' && s === TEXTS[j].kind).length;
  if (mine === 'none') return `**${t.id}:** read it, then choose a sort. Our own sorting appears after yours.\n${n ? `${many(n, 'text')} of ${TEXTS.length} sorted.` : 'Nothing is sorted yet.'} Whose wish or view is the starting point: your own, or the other person’s?`;
  return `**${t.id}:** you say ${KINDS[mine]}; we say ${KINDS[t.kind]}${mine === t.kind ? ' too' : ''}. ${t.why}\n${n} of ${TEXTS.length} sorted, ${same} as we did. Neither sorting is a ranking.`;
}
/** 1.5, third view. mine: your wish if you were in their place; their: their own wish; third: the wish of others whom the deed touches (null: nobody). */
export const CASES = [
  { short: 'A cake', name: 'A cake for a neighbour', deed: 'bring it', mine: 1, their: 1, third: null, why: 'Invented. You both like cake.' },
  { short: 'Sea-bird', name: 'A feast for a sea-bird', deed: 'serve it', mine: 1, their: -1, third: null, why: 'Zhuangzi: the prince of Lu gives a sea-bird wine, music and a bullock. In three days it is dead.' },
  { short: 'Hard times', name: 'Help that you would refuse', deed: 'help', mine: -1, their: 1, third: null, why: 'After Kant: many would gladly go without help if that freed them from helping.' },
  { short: 'Sentence', name: 'The judge and the convicted', deed: 'pass sentence', mine: -1, their: -1, third: 1, who: 'the people harmed', why: 'After Kant: “the criminal might argue against the judge”.' },
  { short: 'False letter', name: 'A friend asks for a false reference', deed: 'write it', mine: 1, their: 1, third: -1, who: 'the employer', why: 'Invented. The letter would mislead a third person.' },
];
export const RULES = { do: '“Do”', not: '“Do not”', their: 'their wish', all: 'every place' };
const RULENAME = { do: 'the “do” wording', not: 'the “do not” wording', their: '“do as they wish”', all: 'seen from every place' };
/** 'all': a rule you could accept in the place of each person touched, with that person's own wishes. Where these pull apart, it names no act: 'weigh'. */
export function advice(rule, c) {
  if (rule !== 'all') return told(rule, c.mine, c.their);
  const w = [c.their, c.third].filter((x) => x); return w.every((x) => x > 0) ? 'do' : w.every((x) => x < 0) ? 'leave' : 'weigh';
}
export const SAY = { do: 'do it', leave: 'leave it', silent: 'silent', weigh: 'weigh' };
export const ruleKeys = Object.keys(RULES);
export function caseRead(i, rule, marks) {
  const c = CASES[i], a = advice(rule, c), col = CASES.map((_, k) => marks[k * 4 + ruleKeys.indexOf(rule)]), yes = col.filter((x) => x === 1).length, no = col.filter((x) => x === 2).length;
  const what = { do: `It tells you to ${c.deed}.`, leave: `It tells you not to ${c.deed}.`, silent: 'It is silent.', weigh: `The wishes pull apart: theirs, and those of ${c.who}. It tells you whom to think of, not who wins.` }[a];
  return `**${c.name}, ${RULENAME[rule]}:** ${what}\n${c.why}\nYour verdicts on this wording: ${yes} accepted, ${no} rejected, ${5 - yes - no} open.`;
}

/* ── 1.6 The fork ── */
/** Reasons in the Euthyphro. first: 'holy' (loved because holy), 'loved' (holy because loved) or 'open'. Returns the arrows cause → effect and whether they run in a circle. */
export function reasons({ first, second, same }) {
  const name = (x) => (same && x === 'god-loved' ? 'holy' : x), A = [];
  if (first === 'holy') A.push(['holy', 'loved', 'granted']); if (first === 'loved') A.push(['loved', 'holy', 'granted']); if (second) A.push(['loved', 'god-loved', 'granted']);
  const arrows = A.map(([a, b, k]) => [name(a), name(b), k]).filter(([a, b], i, all) => all.findIndex((q) => q[0] === a && q[1] === b) === i);
  return { arrows, circle: arrows.some(([a, b]) => arrows.some(([c, d]) => a === d && b === c)) }; // three things and these arrows allow no longer circle
}
export function stepRead(s) {
  const { circle } = reasons(s);
  if (circle && !s.loops) return '**These cannot all stand.** The love would be explained by the holiness, and the holiness by the love.\nGive up one: that the two are the same (Socrates), that the love comes second (a voluntarist), or that “because” cannot run in a circle.';
  if (circle) return '**A circle, and you allow it.** Then nothing clashes, but neither side explains the other from outside. The dialogue takes for granted that a reason comes first.';
  const tail = s.same ? 'Holy and god-loved are one thing here.' : 'They may still cover exactly the same things: two marks, one extension.';
  if (s.first === 'holy') return `**No clash.** The gods love it because it is holy. ${s.same ? 'You no longer say why a thing is god-loved, so no circle closes.' : 'Being loved is then something that happens to the holy, not what holiness is.'}\n${tail}`;
  if (s.first === 'loved') return `**No clash.** It is holy because the gods love it: the other branch of the fork, which Euthyphro did not choose.\n${tail} The next view lists what this branch must answer.`;
  if (s.same && s.second) return '**You left the first question open, but your other two answers settle it.** The god-loved is so because it is loved, and holy is the same thing: so it is holy because it is loved.';
  return `**No clash, and no answer.** You leave open which comes first, so the question of Socrates still stands.\n${tail}`;
}

export const WHO = [{ key: 'gods', name: 'many gods', short: 'many gods', many: true }, { key: 'god', name: 'one good God', short: 'one God', many: false }, { key: 'law', name: 'the law', short: 'the law', many: true }, { key: 'society', name: 'my society', short: 'society', many: true }];
export const ROADS = { all: 'the command makes all value', duty: 'the command makes only duty', sees: 'the command reports what is right' };
export const OBJECTIONS = ['no reason behind it', 'a cruel command', 'empty praise', 'commands that clash', 'what makes it right?'];
/** status: 'bites', 'reply' (a disputed reply is open), 'gone' (does not arise). Our own analysis, after SEP “Theological Voluntarism” § 3 and the Euthyphro. */
export function objection(road, who, k) {
  const w = WHO[who], god = w.key === 'god', the = w.name.startsWith('many') ? 'the gods' : god ? 'God' : w.name;
  if (road === 'sees') {
    if (k < 3) return ['gone', { 0: 'The act was right first, so the command has a reason.', 1: 'A cruel command would be a mistake, not a duty.', 2: 'The commander can be praised for following a standard.' }[k]];
    if (k === 3) return w.many ? ['gone', 'If commands clash, at least one is mistaken. No act becomes both right and wrong.'] : ['gone', 'One God whose commands agree gives no clash.'];
    return ['bites', god ? 'The standard does not come from God. Some believers find that too much; others accept God as the surest guide.' : `The standard does not come from ${the}. What makes it right still needs another account.`];
  }
  const all = road === 'all';
  if (k === 0) return all ? ['reply', `Before the command nothing is good, so no moral reason can guide it. Reply: ${god ? 'love is a reason' : 'use or order is a reason'}, though not a moral one.`] : god ? ['reply', 'Reply: God can choose by goodness, love or justice, which are not made by commands.'] : ['reply', `Reply: ${the} may choose by what is good, since only duty comes from the command.`];
  if (k === 1) return god ? ['reply', `Reply: a ${all ? 'loving' : 'perfectly good'} God could not command it. Answer to the reply: but if God did, would it bind?`] : ['bites', `Then it would be a duty. ${w.key === 'law' ? 'Laws have been cruel' : w.key === 'society' ? 'Societies have approved cruel things' : 'The gods of the stories do cruel things'}, so “it could never happen” is no reply here.`];
  if (k === 2) return all ? ['bites', `“${cap(the)} ${w.key === 'gods' ? 'are' : 'is'} good” only says that ${w.key === 'gods' ? 'they do' : god ? 'God does' : 'it does'} what ${w.key === 'gods' ? 'they' : god ? 'God' : 'it'} will${w.key === 'gods' ? '' : 's'}.`] : ['gone', 'Goodness is not made by commands on this road, so the praise says something.'];
  if (k === 3 && w.key === 'gods') return ['reply', 'Socrates: the gods quarrel, so one act would be both loved and hated. Reply, from the dialogue: count only what all of them love. Then an act on which they differ gets no clear verdict.'];
  if (k === 3) return w.many ? ['bites', { law: 'Two countries, two laws: one act is both required and forbidden, unless “right” only means “right there”.', society: 'Two societies, two verdicts: one act is both right and wrong, unless “right” only means “right there”.' }[w.key]] : ['gone', 'With one God whose commands agree, no act is both required and forbidden.'];
  return all ? ['gone', 'The command itself is the answer: nothing further makes it right.'] : god ? ['reply', 'Goodness still needs a source. Reply: God’s own nature. Then the fork returns: is that nature good because it is God’s?'] : ['bites', `Duty is explained, goodness is not. It must come from somewhere other than ${the}.`];
}
export const STATUS = { bites: 'bites', reply: 'a reply is open', gone: 'does not arise' };
export function forkRead(road, who, k) {
  const [s, text] = objection(road, who, k), n = (q) => OBJECTIONS.filter((_, j) => objection(road, who, j)[0] === q).length, bites = n('bites');
  return `**${cap(WHO[who].name)}, “${OBJECTIONS[k]}”: ${STATUS[s]}.** ${text}\nIn this column ${bites} of 5 ${bites === 1 ? 'bites' : 'bite'} and ${n('reply')} ${n('reply') === 1 ? 'has' : 'have'} a disputed reply.`;
}

const Y = 'yes', N = 'no', O = '?';
export const QUESTIONS = ['Does the command make it a duty?', 'Is anything good before a command?', 'Can reason find some of it alone?'];
export const VOICES = [
  { name: 'Socrates', where: 'Athens, in Plato’s Euthyphro', a: [N, Y, O], note: 'The topic there is the holy. How we come to know it is left open: the dialogue ends without a definition.' },
  { name: 'Mohists (SEP’s reading)', where: 'China, 5th to 3rd century BCE', a: [N, Y, O], note: 'Heaven intends the righteous because it is righteous, and is a reliable guide to it.' },
  { name: 'Mohists (Soles, 1999)', where: 'China, 5th to 3rd century BCE', a: [Y, N, O], note: 'Soles reads the same texts as a divine command view. The Stanford Encyclopedia argues against this.' },
  { name: 'Muʿtazila', where: 'Islamic theology', a: [N, Y, Y], note: 'Acts have real properties or aspects that make them good or bad. The school differed within itself on which.' },
  { name: 'Ashʿarites (al-Ījī)', where: 'Islamic theology, d. 1355', a: [Y, N, N], note: 'This is about what God praises and rewards. Good as perfection, or as serving an aim, can be known by reason.' },
  { name: 'al-Ghazālī, in law', where: 'Islamic law, d. 1111', a: [Y, O, N], note: 'We mistake benefit for moral value. Yet al-Ghazālī also uses logic and public benefit in jurisprudence.' },
  { name: 'Adams, Alston', where: 'USA, late 20th century', a: [Y, Y, O], note: 'Only obligation comes from commands. Goodness does not.' },
];
export const SENSES = [['perfection, not defect', Y], ['what serves an aim', Y], ['what God praises and rewards', N]];
export const agrees = (voice, you) => voice.a.every((x, i) => x === O || you[i] === 'any' || x === you[i]);
export function voiceRead(you, at) {
  const hits = VOICES.filter((q) => agrees(q, you)), q = VOICES[at], off = QUESTIONS.map((_, i) => i).filter((i) => you[i] !== 'any' && q.a[i] !== O && q.a[i] !== you[i]);
  return `**${you.every((x) => x === 'any') ? 'You have answered nothing yet, so all seven fit.' : hits.length ? `${hits.length === 1 ? 'One voice says' : `${hits.length} voices say`} nothing against your answers.` : 'None of these seven gives your set of answers.'}** Seven voices are a small choice.\n**${q.name}** ${off.length ? `part${/ites|ists|zila|Adams/.test(q.name) ? '' : 's'} from you on question${off.length > 1 ? 's' : ''} ${off.map((i) => i + 1).join(', ').replace(/, (\d)$/, ' and $1')}` : `fit${/ites|ists|zila|Adams/.test(q.name) ? '' : 's'}`}. ${q.note}`;
}

/* ── 1.7 Where do we disagree? ── */
export const CODES = { fact: 'fact', word: 'word', value: 'value', weight: 'weight' }, codeKeys = Object.keys(CODES);
/** A coder without understanding: it looks for words, in this order. */
export function machine(quote) { const q = quote.toLowerCase(); return /figures|statistic|deterrent|effect/.test(q) ? 'fact' : /punishment|retribution|vengeance|definition/.test(q) ? 'word' : /wrong|right|moral|justice/.test(q) ? 'value' : 'weight'; }
export const OURS = LINES.map((l) => l.code), MACHINE = LINES.map((l) => machine(l.quote));
/** Cohen's kappa for two lists of codes; pairs with 'none' are left out. Counted in whole numbers. */
export function agreement(a, b, keys = codeKeys) {
  const table = keys.map(() => keys.map(() => 0)); let n = 0; a.forEach((x, i) => { if (keys.includes(x) && keys.includes(b[i])) { table[keys.indexOf(x)][keys.indexOf(b[i])]++; n++; } });
  return { table, ...kappaOf(table), n };
}
export function kappaOf(table) {
  const n = table.flat().reduce((x, y) => x + y, 0), same = table.reduce((s, r, i) => s + r[i], 0), row = table.map((r) => r.reduce((x, y) => x + y, 0)), col = table[0].map((_, j) => table.reduce((s, r) => s + r[j], 0));
  const e = row.reduce((s, r, i) => s + r * col[i], 0); // expected agreement × n²
  return { n, same, po: n ? same / n : NaN, pe: n ? e / (n * n) : NaN, kappa: !n || e === n * n ? null : (same * n - e) / (n * n - e) };
}
const PAIRS = { you: ['You', 'we'], machine: ['The word machine', 'we'], both: ['You', 'the word machine'] };
export function pairOf(which, mine) { return which === 'you' ? [mine, OURS] : which === 'machine' ? [MACHINE, OURS] : [mine, MACHINE]; }
export function codeRead(i, mine, which) {
  const l = LINES[i], own = mine[i], [a, b] = pairOf(which, mine), g = agreement(a, b), [A, B] = PAIRS[which], open = l.side > 0 ? 'for' : 'against';
  const line = own === 'none' ? `**${l.who}**, who voted ${open} the Bill: what kind of claim is this line? Choose; our code appears after yours.` : `**${l.who}**, who voted ${open} the Bill. You: ${own}. We: ${l.code}, because it ${l.why}.`;
  const stat = !g.n ? 'You have coded no line yet, so there is nothing to compare.' : `${A} and ${B} agree on **${g.same} of ${many(g.n, 'line')}**${g.kappa === null ? '. Kappa is undefined: both used one and the same code throughout' : `; chance alone would give ${signed(g.pe * g.n, 1)}. Kappa **${signed(g.kappa)}**`}.`;
  return `${line}\n${stat}`;
}
const F = FAIRNESS; export const DISAGREE = F.onlyFirst + F.onlySecond, TOTAL = F.both + F.neither + DISAGREE, BOTHMAX = TOTAL - DISAGREE;
export const fair = (both) => kappaOf([[both, F.onlyFirst], [F.onlySecond, BOTHMAX - both]]);
const comma = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
export function rareRead(both) {
  const g = fair(both);
  return `**${both === F.both ? 'The real table' : 'A changed table'}:** both say yes to ${comma(both)} paragraphs, both say no to ${comma(BOTHMAX - both)}. Raw agreement stays at ${signed(100 * g.po, 1)}% of ${comma(TOTAL)}.\nTwo coders who guess at these rates would agree on ${signed(100 * g.pe, 1)}%. Kappa **${signed(g.kappa)}**${g.kappa < 0 ? ': worse than guessing' : ''}.`;
}
/** Third view. saved: how many innocent lives each believes are saved for one innocent person hanged; needs: how many would outweigh that one. All in tenths. */
export const DISPUTES = {
  fact: { label: 'about a fact', saved: [25, 5], needs: [15, 15], b: 'weighs' },
  weight: { label: 'about weight', saved: [15, 15], needs: [10, 30], b: 'weighs' },
  value: { label: 'about a principle', saved: [25, 25], needs: [15, 15], b: 'never' },
  word: { label: 'about a word', saved: [15, 15], needs: [20, 20], b: 'weighs' },
};
/** Belief after taking in a share (per cent) of the common evidence: exact in thousandths. */
export const belief = (saved, evidence, taken) => saved * (100 - taken) + evidence * taken;
export const side = (saved, need, evidence, taken) => Math.sign(belief(saved, evidence, taken) - need * 100);
export const TENTHS = (x) => signed(x / 10, 1);
export function settle(kind, evidence, taken, needA, needB) {
  const d = DISPUTES[kind], a = side(d.saved[0], needA, evidence, taken), b = d.b === 'never' ? -1 : side(d.saved[1], needB, evidence, taken); return { a, b, same: a === b, xa: belief(d.saved[0], evidence, taken) / 1000, xb: belief(d.saved[1], evidence, taken) / 1000 };
}
const VOTE = { 1: 'keep it', '-1': 'end it', 0: 'undecided' };
export function settleRead(kind, evidence, taken, needA, needB) {
  const s = settle(kind, evidence, taken, needA, needB), d = DISPUTES[kind], end = settle(kind, evidence, 100, needA, needB), num = (x) => signed(x, 2).replace(/0$/, '');
  const later = s.same && !end.same ? (d.b === 'never' ? 'They vote alike now. With all of the evidence A would part from B, whom no number can move.' : 'They vote alike now. If both took in all of the evidence, their votes would part: their weights differ.') : d.b === 'never' ? (end.same ? 'With all of the evidence A votes like B, but no number could move B.' : 'No number can move B: the dispute is not about the number.') : end.same ? (taken === 100 ? 'With one shared number and these weights they vote alike.' : 'If both took in all of the evidence, they would vote alike.') : taken === 100 ? 'They share one number now, and still differ: what is left is weight.' : 'Even if both took in all of the evidence, they would still vote differently: their weights differ.';
  const again = kind === 'word' ? 'A calls this number “a deterrent”; B keeps the word for more than that. ' : '';
  return `**Invented people.** A believes ${num(s.xa)} lives saved and needs more than ${TENTHS(needA)}: **${VOTE[s.a]}**. B ${d.b === 'never' ? 'rejects killing by the State on principle' : `believes ${num(s.xb)} and needs more than ${TENTHS(needB)}`}: **${VOTE[s.b]}**.\n${again}${later}`;
}

/* ── 1.8 Difference and relativity ── */
export const ASK = ['Guests are fed first', 'Elders decide', 'Interest may be taken', 'A promise binds heirs', 'Land may be sold', 'Young choose their work', 'Leave other peoples alone'];
const LEAVE = 6, bits = (n) => ASK.map((_, i) => !!(n & (1 << i)));
export const WORLDS = [
  { name: 'Many codes, one truth', hill: bits(0b0000111), shore: bits(0b0111001), one: bits(0b0000111), rel: false },
  { name: 'One code, relative truth', hill: bits(0b1010011), shore: bits(0b1010011), one: bits(0b0000111), rel: true },
  { name: 'Relative and meddling', hill: bits(0b0000111), shore: bits(0b0111001), one: bits(0b0000111), rel: true },
  { name: 'One truth, and it says: leave them', hill: bits(0b1010011), shore: bits(0b1010011), one: bits(0b1010011), rel: false },
];
/** D: the codes differ on more than half of the six everyday questions. M: truth goes by each society's own code. T: “leave other peoples alone” is true everywhere. */
export function claims(w) {
  const differ = ASK.slice(0, LEAVE).filter((_, i) => w.hill[i] !== w.shore[i]).length, here = w.rel ? w.hill[LEAVE] : w.one[LEAVE], there = w.rel ? w.shore[LEAVE] : w.one[LEAVE];
  return { differ, D: differ > LEAVE / 2, M: !!w.rel, T: here && there, here, there };
}
export const STEPS = [['D', 'M'], ['D', 'T'], ['M', 'D'], ['M', 'T'], ['T', 'D'], ['T', 'M']];
/** Which of the six steps fail in this world: premise true, conclusion false. */
export const broken = (w) => { const c = claims(w); return STEPS.map(([p, q]) => c[p] && !c[q]); };
export function worldRead(w, found) {
  const c = claims(w), now = STEPS.filter((_, i) => broken(w)[i]).map(([p, q]) => `${p} to ${q}`), n = found.filter(Boolean).length, tol = w.rel && c.here !== c.there ? `T is true in ${c.here ? 'Hill' : 'Shore'} only, so not everywhere` : `T is ${c.T ? 'true' : 'false'}${w.rel ? (c.T ? ' in both' : ' in both societies') : ''}`;
  return `**Codes differ on ${c.differ} of 6: D is ${c.D ? 'true' : 'false'}.** M is ${c.M ? 'true' : 'false'}; ${tol}.\n${now.length ? `This world breaks the step${now.length === 1 ? '' : 's'} ${now.join(', ')}.` : 'This world breaks no step.'} Broken so far: ${n} of 6${n === 6 ? '. None of the three follows from another alone' : ''}.`;
}
/** Truth of “the reform is right”: 1 true, −1 false, 0 no answer. share: of 100 people. */
export const reform = (share, deeper, standard) => ({ most: share > 50 ? 1 : -1, deeper: { for: 1, against: -1, silent: 0 }[deeper], one: standard ? 1 : -1 });
const TRUE = { 1: 'true', '-1': 'false', 0: 'open' };
export function reformRead(share, deeper, standard) {
  const r = reform(share, deeper, standard);
  return `**${share} of 100 approve.** “The reform is right” is **${TRUE[r.most]}** by majority, **${TRUE[r.deeper]}** by the town’s deeper standards, **${TRUE[r.one]}** by one standard for all.\n${share < 50 ? `By the first account the reformer is wrong until ${51 - share} more people agree.` : share === 50 ? 'By the first account one more vote would turn a false sentence into a true one.' : 'By the first account the reform is right because it has won, and its opponents are now in the wrong.'} The other two do not move with the count.`;
}
export const LEVELS = ['the deed', 'the belief behind it', 'the aim'];
/** 1 the same, 0 different, null not known. */
export const DEPTHS = [
  { name: 'Darius asks about the dead', src: 'Herodotus 3.38, 5th century BCE', a: ['Greeks: burn the dead', 'fire honours a father', 'honour the dead'], b: ['Callatians: eat the dead', 'eating honours a father', 'honour the dead'], same: [0, 0, 1], note: 'The aim is our reading: Herodotus tells only that each side is horrified by the other’s custom.' },
  { name: 'Watering at noon', src: 'invented', a: ['Dry valley: forbidden', 'the wells run low', 'fair shares for all'], b: ['Wet valley: allowed', 'the wells are full', 'fair shares for all'], same: [0, 0, 1], note: 'Give both the same wells and the rules might agree.' },
  { name: 'Feeding the stranger', src: 'invented', a: ['Hill: feed them', 'the stranger is hungry', 'every guest has a claim'], b: ['Shore: feed them', 'the stranger is hungry', 'guests bring trade'], same: [1, 1, 0], note: 'One deed, two aims: the difference shows when the guest is poor.' },
  { name: 'One seat in the boat', src: 'invented', a: ['Hill: save your kin', 'all are in equal danger', 'kin come first'], b: ['Shore: draw lots', 'all are in equal danger', 'every life counts alike'], same: [0, 1, 0], note: 'The facts are agreed and the difference stays.' },
  { name: 'Trolley cases in 42 countries', src: 'Awad and others, 2020', a: ['One country: more accept', 'beliefs not reported here', 'reasons not asked'], b: ['Another: fewer accept', 'beliefs not reported here', 'reasons not asked'], same: [0, null, null], note: 'All were shown the same three stories. In every country more accept Switch than Loop, and Loop than Footbridge.' },
];
export const depthCount = (level) => { const known = DEPTHS.filter((d) => d.same[level] !== null); return { differ: known.filter((d) => !d.same[level]).length, known: known.length }; };
export function depthRead(i, level) {
  const d = DEPTHS[i], s = d.same[level], n = depthCount(level);
  return `**${d.name}:** at the level of ${LEVELS[level]} the two sides ${s === null ? 'cannot be compared' : s ? 'are alike' : 'differ'}. ${d.note}\nCounted at this level, ${n.differ} of ${n.known} cases show a difference${n.known < 5 ? ' (one is not known)' : ''}.`;
}
