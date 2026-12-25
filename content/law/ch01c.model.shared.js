// Models for LAW 1.9 (an invented court to forecast), 1.10 (Hohfeld's eight words tested in 16 situations) and 1.11 (Hart's argument as claims and attacks). No browser code.

/* ── 1.9: the invented court ── */
/** Facts of a case as bits: 1 written contract, 2 complained within a month, 4 buyer from another town, 8 white hat. */
export const FACTS = [
  { bit: 1, id: 'written', yes: 'written contract', no: 'spoken only', chance: 7 },
  { bit: 2, id: 'time', yes: 'complained in time', no: 'complained late', chance: 7 },
  { bit: 4, id: 'town', yes: 'buyer from elsewhere', no: 'buyer from here', chance: 5 },
  { bit: 8, id: 'hat', yes: 'white hat', no: 'no white hat', chance: 5 },
];
/** What the town's written rule says: the buyer wins with a written contract and a complaint in time. */
export const ruleSays = (k) => (k & 3) === 3;
/** The court's real habit: chance (per cent) that the buyer wins. The hat counts for nothing; the town does, although no rule names it. */
export const habit = (k) => (ruleSays(k) ? (k & 4 ? 55 : 95) : k & 4 ? 5 : 15);
export const weight = (k) => FACTS.reduce((w, f) => w * (k & f.bit ? f.chance : 10 - f.chance), 1) / 10000;
export const KINDS = [...Array(16).keys()];
function dice(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** n cases drawn from the invented court: { k, won }. */
export function cases(seed, n) { const r = dice(seed); return Array.from({ length: n }, () => { const k = FACTS.reduce((s, f) => (r() * 10 < f.chance ? s | f.bit : s), 0); return { k, won: r() * 100 < habit(k) ? 1 : 0 }; }); }
/** Old cases sorted by the facts in mask: Map(group → [won, all]). */
export function sorted(list, mask) { const m = new Map(); for (const { k, won } of list) { const g = k & mask, a = m.get(g) ?? [0, 0]; a[0] += won; a[1]++; m.set(g, a); } return m; }
export const baseRate = (list) => list.reduce((s, c) => s + c.won, 0) / list.length;
/** The forecast that the sorted reports give for a case; the base rate where the group is empty. */
export const fromReports = (table, base, k, mask) => { const a = table.get(k & mask); return a ? a[0] / a[1] : base; };
export const penalty = (f, won) => (f - won) ** 2;
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
/** Expected penalty over endless cases of this court for a forecast rule f(k). */
export const expected = (f) => KINDS.reduce((s, k) => { const p = habit(k) / 100; return s + weight(k) * ((f(k) - p) ** 2 + p * (1 - p)); }, 0);
/** The court's true share of wins in a group. */
export const trueShare = (g, mask) => { let w = 0, s = 0; for (const k of KINDS) if ((k & mask) === g) { w += weight(k); s += (weight(k) * habit(k)) / 100; } return s / w; };

/** The bad man's sum: what he expects from breaking a promise, against keeping it. gain: what breaking brings; loss: what the court would make him pay; p: chance of being held; COST: costs of a lost case. */
export const COST = 10;
export const breaking = ({ gain, loss, p, remedy }) => (remedy === 'order' ? (1 - p) * gain - p * COST : gain - p * (loss + COST));
/** The gain at which breaking and keeping come out equal (Infinity when an order is certain). */
export const evenGain = ({ loss, p, remedy }) => (remedy === 'order' ? (p >= 1 ? Infinity : (p * COST) / (1 - p)) : p * (loss + COST));
/** Which remedy the other side can press for. unique: the thing is one of a kind. */
export const PLACES = {
  holmes: { name: 'Holmes, 1897', law: 'common law as Holmes told it', words: '“you must pay damages if you do not keep it—and nothing else”', from: 'Boston, 1897. Holmes sets apart the “relatively few” cases in which equity orders the act and may imprison whoever disobeys.', order: (unique) => unique },
  us: { name: 'USA, UCC', law: 'Uniform Commercial Code § 2-716(1)', words: '“Specific performance may be decreed where the goods are unique or in other proper circumstances.”', from: 'A model text for the states of the USA, read in December 2026. “May”: the judge has a choice.', order: (unique) => unique },
  germany: { name: 'Germany, BGB', law: 'Civil Code §§ 241(1), 275', words: 'The creditor is entitled to demand performance from the debtor (our translation).', from: 'Text read in December 2026. The claim falls away where performance is impossible.', order: () => true },
  china: { name: 'China, Civil Code', law: 'Civil Code of 2020, Arts 577, 580', words: '“the other party may request for such performance unless” it is impossible, unsuitable or excessively costly', from: 'People’s Republic of China, official translation of the text adopted on 28 May 2020.', order: () => true },
};

/** The judge's forecast: share a of cases ends with this judge, who would find for the buyer with chance p; the rest goes to a court that does so with chance q. */
export const forecast = (p, q, a) => a * p + (1 - a) * q;

/* ── 1.10: Hohfeld's eight words ── */
export const WORDS = ['right', 'no-right', 'privilege', 'duty', 'power', 'disability', 'immunity', 'liability'];
/** A situation s of 16: bit 1 Ann must keep off Ben's garden, 2 Ben must keep off Ann's, 4 Ann holds an open offer of Ben, 8 Ben holds an open offer of Ann. Person 0 is Ann, 1 is Ben. */
export const SITUATIONS = [...Array(16).keys()];
const bound = (s, who) => !!(s & (1 << who)), able = (s, who) => !!(s & (4 << who));
/** Does person `who` hold the position named by the word, towards the other person? */
export const holds = (word, s, who) => ({ right: bound(s, 1 - who), 'no-right': !bound(s, 1 - who), duty: bound(s, who), privilege: !bound(s, who), power: able(s, who), disability: !able(s, who), liability: able(s, 1 - who), immunity: !able(s, 1 - who) })[word];
/** In one table, a column claims: correlatives: Ann holds a exactly when Ben holds b; opposites: Ann holds a exactly when Ann does not hold b. */
export const agrees = (table, a, b, s) => (table === 'correlatives' ? holds(a, s, 0) === holds(b, s, 1) : holds(a, s, 0) !== holds(b, s, 0));
/** Situations that break the column, the plainest first (few changes from: both gardens closed, no offer; then those in which Ann holds a). */
export const breaks = (table, a, b) => SITUATIONS.filter((s) => !agrees(table, a, b, s)).sort((x, y) => { const d = (s) => [0, 1, 2, 3].filter((i) => ((s ^ 3) >> i) & 1).length; return d(x) - d(y) || holds(a, y, 0) - holds(a, x, 0) || x - y; });
export const fits = (table, a, b) => a !== b && breaks(table, a, b).length === 0;
export const RIGHT_LAYOUT = { correlatives: ['right', 'privilege', 'power', 'immunity', 'duty', 'no-right', 'liability', 'disability'], opposites: ['right', 'privilege', 'power', 'immunity', 'no-right', 'duty', 'disability', 'liability'] };
/** Put a word (index) into a slot of a layout of eight characters ('-' is empty); a word stands in one place only. */
export const place = (layout, slot, w) => [...layout].map((c, i) => (i === slot ? String(w) : c === String(w) ? '-' : c)).join('');
export const nextSlot = (layout, slot) => { for (let i = 1; i <= 8; i++) { const c = (order(slot) + i) % 8, t = c % 2 ? 4 + (c >> 1) : c >> 1; if (layout[t] === '-') return t; } return slot; };
const order = (slot) => (slot % 4) * 2 + (slot >= 4 ? 1 : 0); // down each column, then to the next
export const countRight = (table, layout) => [0, 1, 2, 3].filter((c) => layout[c] !== '-' && layout[c + 4] !== '-' && fits(table, WORDS[+layout[c]], WORDS[+layout[c + 4]])).length;

/** The walk. act: 'garden' or 'horse' (what the duty is about); c: 0 the act of the first sentence, 1 its contrary; yes: the relation is there; who: 0 Ann, 1 Ben; level: 0 duties, 1 powers. */
export const WALK = { level: 0, act: 'garden', c: 0, yes: true, who: 0 };
export const wordAt = ({ level, yes, who }) => (level ? (yes ? ['power', 'liability'] : ['disability', 'immunity']) : yes ? ['right', 'duty'] : ['no-right', 'privilege'])[who];
/** One move. 'other': the same relation from the other side. 'deny': the denial for the same person; careless keeps the act when duty becomes privilege or back. 'offer': Ben offers Ann a horse. 'use': Ann accepts. */
export function step(w, move, careless = false) {
  if (move === 'other') return { ...w, who: 1 - w.who };
  if (move === 'deny') return { ...w, yes: !w.yes, c: careless && !w.level && w.who === 1 ? 1 - w.c : w.c };
  if (move === 'offer') return { ...WALK, level: 1 };
  if (move === 'use') return { ...WALK, act: 'horse' };
  return w;
}
const ACT = { garden: ['keep off Ann’s garden', 'go into Ann’s garden'], horse: ['hand over the horse', 'keep the horse'] };
export function sentence({ level, act, c, yes, who }) {
  if (level) return [yes ? 'Ann has the power to bind Ben to the sale, by accepting.' : 'Ann cannot bind Ben to the sale: a disability.', yes ? 'Ben has a liability: Ann can bind him to the sale.' : 'Ben has an immunity: Ann cannot bind him to the sale.'][who].replace('bind him', 'bind Ben');
  const does = ACT[act][c], not = ACT[act][1 - c];
  return who ? (yes ? `Ben has a duty to ${does}.` : `Ben has the privilege to ${not}.`) : yes ? `Ann has a right that Ben ${does}.` : `Ann has no right that Ben ${does}.`;
}
/** If the first sentence is true, is the present one? true, false or null (not settled by it). */
export const follows = (first, now) => (first.level !== now.level || first.act !== now.act || first.c !== now.c ? null : first.yes === now.yes);

/** Lindley's three steps. first, second: 'privilege' or 'claim' as the reading of "liberty" and of "right"; rule: a separate rule forbids others to prevent it. */
export const steps = (first, second, rule) => [first === 'privilege' || rule, first === second, second === 'claim'];
/** Bowen's two rights over one act (the defendants' trade that harms the plaintiffs) and its mirror. Situations: d defendants owe a duty not to do it, e plaintiffs owe one not to do theirs. */
export const together = (plaintiffs, defendants) => [0, 1, 2, 3].filter((s) => { const d = !!(s & 1), e = !!(s & 2); return (plaintiffs === 'claim' ? d : !e) && (defendants === 'claim' ? e : !d); }).length;

/* ── 1.11: Hart's argument ── */
export const THESIS = 'A rule can be law and yet be wicked. A good rule may still not be law.';
/** Each row: an objection (against the thesis) and Hart's answer to it. needs: a premise without which the objection has no ground. */
export const ROWS = [
  { id: 'a1', name: 'command', against: 'Law is not a command, so this theory falls with it', answer: 'They are two separate doctrines', needs: 'notCommand', page: 'pp. 601–606', quote: 'A source of great confusion: the belief that “the falsity of any one of these three doctrines” showed the others false.', note: 'Hart himself rejects the command theory: “Law surely is not the gunman situation writ large”.' },
  { id: 'a2', name: 'ought', against: 'In hard cases judges ask what the law ought to be', answer: 'That “ought” need not be a moral one', page: 'pp. 607–614', quote: '“the baffled poisoner may say, ‘I ought to have given her a second dose.’”', note: 'A judge who serves a tyranny can also choose a sentence with skill and purpose.' },
  { id: 'a3', name: 'core', against: 'Then aims belong to every rule, even in clear cases', answer: 'No borderline without a settled core', page: 'pp. 614–615', quote: '“even if there are borderlines, there must first be lines”', note: 'He calls the wider use of “law” an invitation: it cannot be refuted, but it may be refused.' },
  { id: 'a4', name: 'obey', against: '“Law is law” left people helpless against tyranny', answer: 'Valid does not mean: it must be obeyed', page: 'pp. 615–621', quote: '“laws may be law but too evil to be obeyed”', note: 'His court case was reported wrongly: the court did not declare those statutes void (law-1.3).' },
  { id: 'a5', name: 'system', against: 'No legal system can do without some moral rules', answer: 'True, but it may still be hideously oppressive', needs: 'hurt', page: 'pp. 621–624', quote: 'Without rules against free violence “there would be no point in having any other rules at all”.', note: 'Here Hart limits his own thesis: this overlap is a “natural” necessity, and general rules bring some justice in administration.' },
  { id: 'a6', name: 'truth', against: 'Moral judgements can be proved, as facts can', answer: 'Then we can prove a law wicked; it is still law', page: 'pp. 624–626', quote: 'If moral judgements are as rational as any others, what follows about law? “Surely, from this alone, nothing.”', note: 'So the thesis does not need the view that morals are only feelings.' },
];
/** Two more boxes the reader can cut. */
export const EXTRA = [
  { id: 'command', name: 'Law is a command', text: 'Law is the command of a sovereign', page: 'pp. 602–606', quote: 'Austin’s theory. Hart calls it “threadbare”: it cannot explain rules that give powers, such as those for wills and contracts.', note: 'It never supported the thesis on this map.' },
  { id: 'hurt', name: 'People can be hurt', text: 'People can be hurt, need food and want to live on', page: 'pp. 622–623', quote: 'Suppose people were “clad perhaps like giant land crabs with an impenetrable carapace” and fed on air.', note: 'Then rules on violence and property would lose their necessary place, and this objection its ground.' },
];
/** Replies. hits: ids of the answers they attack, or 'thesis'. */
export const REPLIES = [
  { id: 'r1', name: 'the lorry', who: 'Fuller 1958, p. 663', text: 'Even “clear” cases are clear only because we see the rule’s aim', hits: ['a3'], counter: 'An aim need not be moral: a “hideously immoral code” has aims too', by: 'Hart 1958, p. 629', note: 'Some patriots want to put a wartime lorry “in perfect working order” on a pedestal in the park. Is it a vehicle?' },
  { id: 'r2', name: 'good aims', who: 'Fuller 1958, p. 636', text: 'Goodness fits together better than evil does', hits: ['a2'], counter: 'A tyrant’s judge can reason with skill as well', by: 'Hart 1958, pp. 613–614', note: 'Fuller calls it “a belief that may seem naive”: explaining a decision tends to pull it towards goodness.' },
  { id: 'r3', name: 'inner morality', who: 'Fuller 1958, pp. 645–646, 660', text: 'Without a morality of order there is no law at all, “even bad law”', hits: ['a5', 'thesis'], counter: 'Those are rules of skill: blackmail needs them too', by: 'Dworkin 1965, p. 676', note: 'He means single statutes too: the invalidity of those in the informer cases “could have been grounded” on it.' },
  { id: 'r4', name: 'principles', who: 'Dworkin 1978 and 1986, as told in the SEP', text: 'Nobody can say what the law is without judging what is right', hits: ['thesis'], counter: 'Courts may be told to apply morals; that alone does not make morals law', by: 'Raz and others, as told in the SEP', note: 'Positivists split here: “inclusive” ones let morals into law where the law’s own sources say so, “exclusive” ones never do.' },
  { id: 'r5', name: 'the unjust law', who: 'Finnis, in the SEP', text: 'An unjust law is law only in a distorted sense, not the central one', hits: [], counter: null, note: 'Finnis finds “an unjust law is not a law” essentially identical to Hart’s “law but too iniquitous”. The dispute is about what the word should stress.' },
];
/**
 * Which boxes stand? Attack chains without circles: a box stands when nothing that stands attacks it.
 * cut: Set of ids cut by the reader (answers and extras). added: { r1: 0 left out, 1 added, 2 added and answered }.
 */
export function judge(cut = new Set(), added = {}) {
  const hit = new Set(); for (const r of REPLIES) if (added[r.id] === 1 || (added[r.id] === 2 && !r.counter)) r.hits.forEach((h) => hit.add(h));
  const ground = { notCommand: cut.has('command'), hurt: !cut.has('hurt') };
  const rows = ROWS.map((r) => { const answer = !cut.has(r.id) && !hit.has(r.id), grounded = !r.needs || ground[r.needs]; return { answer, grounded, open: grounded && !answer }; });
  return { rows, direct: hit.has('thesis'), stands: rows.every((r) => !r.open) && !hit.has('thesis') };
}

/** The park: "no vehicles". land, carries, self: the three features of Hart's blind judge (p. 611). aims: 1 keep out, 0 let in, null open; our own judgement, not a source's. */
export const THINGS = [
  { id: 'car', name: 'car', by: 'Hart: plainly forbidden', land: 1, carries: 1, self: 1, quiet: 1, safe: 1, crowd: 1 },
  { id: 'bicycle', name: 'bicycle', by: 'Hart: debatable', land: 1, carries: 1, self: 0, quiet: 0, safe: 1, crowd: 1 },
  { id: 'skates', name: 'roller skates', by: 'Hart: debatable', land: 1, carries: 1, self: 0, quiet: null, safe: 1, crowd: 1 },
  { id: 'toy', name: 'electric toy car', by: 'Hart: debatable', land: 1, carries: 1, self: 1, quiet: 0, safe: null, crowd: 0 },
  { id: 'plane', name: 'aeroplane', by: 'Hart: debatable', land: 0, carries: 1, self: 1, quiet: 1, safe: 1, crowd: 1 },
  { id: 'tricycle', name: 'child’s tricycle', by: 'Fuller: debatable', land: 1, carries: 1, self: 0, quiet: 0, safe: 0, crowd: 0 },
  { id: 'lorry', name: 'lorry on a pedestal', by: 'Fuller’s counter-case', land: 1, carries: 1, self: 1, quiet: 0, safe: 0, crowd: 0 },
];
export const FEATURES = [['land', 'made for use on land'], ['carries', 'can carry a person'], ['self', 'drives itself']];
export const AIMS = [['quiet', 'quiet in the park'], ['safe', 'no walker is hurt'], ['crowd', 'a tyrant’s aim: people should not come together']];
/** The blind judge: every chosen feature is necessary, and together they are enough. */
export const byFeatures = (t, need) => (need.every((f) => t[f]) ? 1 : 0);
/** Compare the reader's decisions ('1' keep out, '0' let in, '-' undecided) with a column of 1, 0, null: [agree, compared]. */
export const agreement = (mine, column) => { let a = 0, n = 0; column.forEach((c, i) => { if (mine[i] !== '-' && c !== null) { n++; if (+mine[i] === c) a++; } }); return [a, n]; };
