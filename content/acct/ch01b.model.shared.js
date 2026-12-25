// Models for ACCT 1.5 (Greek numerals with gaps), 1.6 (tally cuts and tampering), 1.8 (four columns) and 1.9 (settlement).
import { SIGN, PARTHENON, EDITIONS, COINS, JINGTU, NAHRAY } from './ch01b.data.shared.js';
const sum = (l) => l.reduce((a, b) => a + b, 0);

/* ── 1.5 Greek numerals ── */
const ORDER = 'MWXFHLDPdo', LIMIT = { M: 9, W: 1, X: 4, F: 1, H: 4, L: 1, D: 4, P: 1, d: 4, o: 5 };
/** Value in obols of a run of signs (brackets and gaps are skipped). */
export const value = (signs) => sum([...signs].map((c) => SIGN[c] ?? 0));
/** The rule of the numerals: large before small, no more signs of a kind than needed. */
export const wellFormed = (signs) => [...signs].every((c, i) => !i || ORDER.indexOf(signs[i - 1]) <= ORDER.indexOf(c)) && [...ORDER].every((c) => [...signs].filter((x) => x === c).length <= LIMIT[c]);
export const numeral = (obols) => { let r = obols, s = ''; for (const c of ORDER) while (r >= SIGN[c]) { s += c; r -= SIGN[c]; } return s; };
/** Every way to fill n lost signs between two preserved pieces, smallest first. */
export function fills(before, n, after, use = ORDER) {
  const out = []; const go = (s) => { if (s.length === n) { if (wellFormed(before + s + after)) out.push(s); return; } for (const c of use) go(s + c); }; go('');
  return out.sort((a, b) => value(a) - value(b));
}
/** Purchases: three signs lost before HH, two before ddo. We take the hundreds as finished at the dividing mark.
 *  LEADS stops at the first filling that spends more than came in; the larger ones are impossible too. */
export const LEADS = fills('', 3, 'HH').filter((s) => value(s) <= 10200 * 6), TAILS = fills('', 2, 'ddo', 'LDPd'), WAGE = fills('FHHH', 2, 'Ddoo'), FIRST = fills('', 1, 'FHHH').filter((s) => value(s) <= 5000 * 6).reverse().sort((a, b) => value(a) - value(b));
const fixed = Object.fromEntries(PARTHENON.map((r) => [r.key, r.amount]));
export const INCOME = sum(PARTHENON.filter((r) => r.side === 'in').map((r) => r.amount));
export function reading(a, b, c, first = 'X') {
  const purchases = value(`${LEADS[a]}HH${TAILS[b]}ddo`), wages = value(`${first}FHHH${WAGE[c]}Ddoo`), spent = purchases + wages + fixed.pentele + fixed.sculptors;
  return { purchases, wages, spent, surplus: INCOME - spent, signs: { purchases: `${LEADS[a]}HH${TAILS[b]}ddo`, wages: `${first}FHHH${WAGE[c]}Ddoo` } };
}
export const readings = (firsts) => firsts.flatMap((f) => LEADS.flatMap((_, a) => TAILS.flatMap((_, b) => WAGE.map((_, c) => reading(a, b, c, f).surplus))));
/** Largest possible surplus when the broken figures are taken at the least that each edition prints, or at the signs still on the stone. */
export function ceiling(who) {
  const kept = (r) => value(r.signs.replace(/\[.*?\]/g, '')), out = PARTHENON.filter((r) => r.side === 'out');
  return INCOME - sum(out.map((r) => (who === 'stone' ? kept(r) : r.amount ?? EDITIONS[who][r.key])));
}
/** Which whole numbers of coins agree with what is left of one figure? Gaps may have any length. */
export function agrees(n, place) {
  if (place.word) return true; if (place.exact) return n === place.exact;
  const s = numeral(n * 6); return place.begins ? s.startsWith(place.begins) : s.endsWith(place.ends);
}
export const survivors = (coin, skip = false) => { const { places, max } = COINS[coin]; return Array.from({ length: max }, (_, i) => i + 1).filter((n) => places.every((p) => (skip && p.exact) || agrees(n, p))); };
/** One carved number changed by d obols; `chest`: the money in the chest and the carved surplus are changed to match. */
export function forge(key, d, chest) {
  const base = Object.fromEntries(PARTHENON.map((r) => [r.key, r.amount ?? EDITIONS.ao[r.key]])); base.surplus = ceiling('ao');
  const side = PARTHENON.find((r) => r.key === key)?.side, s = { ...base, [key]: base[key] + d }; let cash = base.surplus;
  if (chest) { if (side) { s.surplus = base.surplus + (side === 'in' ? d : -d); cash = s.surplus; } else cash = base.surplus + d; }
  const into = sum(PARTHENON.filter((r) => r.side === 'in').map((r) => s[r.key])), out = sum(PARTHENON.filter((r) => r.side === 'out').map((r) => s[r.key]));
  return { stone: s, base, cash, into, out, fires: { sum: into - out !== s.surplus, last: s.left !== base.left, goddess: s.goddess !== base.goddess, next: cash !== s.surplus } };
}

/* ── 1.6 tally ── */
export const PENCE = { pound: 240, shilling: 12 };
/** Widths in mm are our choice; the Dialogue names the palm, the thumb, the little finger and a ripe barleycorn. */
export const UNITS = [
  { key: '1000', worth: 240000, name: '£1,000', cut: 'palm of the hand', mm: 76, half: true }, { key: '100', worth: 24000, name: '£100', cut: 'thumb', mm: 25, half: true },
  { key: '20', worth: 4800, name: '£20', cut: 'little finger', mm: 15, half: true }, { key: '1', worth: 240, name: '£1', cut: 'ripe barleycorn', mm: 5.5, half: true },
  { key: 's', worth: 12, name: '1s', cut: 'less than a barleycorn', mm: 3, half: false }, { key: 'd', worth: 1, name: '1d', cut: 'a single cut, no wood removed', mm: 0, half: false },
];
export const SPAN = 200, GAP = 2, TOP = 5;
/** Cut a sum in pence: the largest unit (and its half) alone on the main edge, everything smaller on the other.
 *  A half cut stands only beside a whole one of its kind; so £90 is four and a half score and £10 is ten single cuts, as on Jenkinson's nos. 16 and 13. */
export function cuts(pence, halves = true) {
  const pick = (r, k) => { // fewest cuts: at each kind try it with and without the half cut
    if (k === UNITS.length) return []; const u = UNITS[k], n = Math.floor(r / u.worth), rest = r - n * u.worth, whole = Array.from({ length: n }, () => ({ u: u.key, half: false, worth: u.worth, mm: u.mm })), plain = pick(rest, k + 1);
    const half = halves && n > 0 && u.half && rest >= u.worth / 2 ? [{ u: u.key, half: true, worth: u.worth / 2, mm: u.mm / 2 }, ...pick(rest - u.worth / 2, k + 1)] : null;
    return [...whole, ...(half && half.length < plain.length ? half : plain)];
  };
  const list = pick(pence, 0), top = list[0]?.u; return lay(list.map((c) => ({ ...c, edge: c.u === top ? 'main' : 'other' })));
}
/** Give every cut a place, counted in mm from the top end of the stick. */
export function lay(list) { const at = { main: TOP, other: TOP }; return list.map((c) => { const x = at[c.edge]; at[c.edge] += c.mm + GAP + (c.u === 'd' ? 1.4 : 0); return { ...c, x }; }); }
export const worth = (list) => sum(list.map((c) => c.worth));
export const lengthOf = (list) => Math.max(0, ...list.map((c) => c.x + c.mm));
export const split = (pence) => [Math.floor(pence / 240), Math.floor((pence % 240) / 12), pence % 12];
export const BROCHOSE = 800; // 5 marks = 66s 8d = £3 6s 8d
/** What a cheat does to one half (or to the only stick). */
export function tamper(list, act, n) {
  if (act === 'add') { const w = UNITS[3]; return [...list, ...Array.from({ length: n }, () => ({ u: '1', half: false, worth: 240, mm: w.mm, edge: 'main', cheat: true }))].reduce((o, c) => { const end = Math.max(TOP - GAP, ...o.filter((k) => k.edge === c.edge).map((k) => k.x + k.mm)); o.push(c.cheat ? { ...c, x: end + GAP } : c); return o; }, []); }
  if (act === 'widen') { const last = list.filter((c) => c.u === '1' && !c.half).at(-1); return list.map((c) => (c === last ? { ...c, u: '20', worth: 4800, mm: UNITS[2].mm, cheat: true } : c)); }
  if (act === 'shave') return list.filter((c) => c.u !== 'd');
  return list;
}
/** The audit: lay the halves together and compare cut by cut, edge by edge, then the grain. */
export function audit(arrangement, act, n) {
  const true_ = cuts(BROCHOSE), forged = act === 'forge', bad = forged ? lay([...cuts(BROCHOSE), ...Array.from({ length: n }, () => ({ u: '1', half: false, worth: 240, mm: UNITS[3].mm, edge: 'main' }))].sort((a, b) => b.worth - a.worth)) : tamper(true_, act, n);
  const byClerk = act === 'shave', both = arrangement === 'league', one = arrangement === 'single';
  const stock = both || one || !byClerk ? bad : true_, foil = one ? null : both || byClerk ? bad : true_;
  const grain = { stock: forged ? 2 : 1, foil: one ? null : forged && both ? 2 : 1 };
  const key = (c) => `${c.edge}|${c.x.toFixed(2)}|${c.mm}`, odd = (a, b) => (b ? a.filter((c) => !b.some((k) => key(k) === key(c))) : []);
  const shaved = { stock: act === 'shave' && (both || one), foil: act === 'shave' && !one };
  const mismatch = { stock: odd(stock, foil), foil: foil ? odd(foil, stock) : [], grain: foil ? grain.stock !== grain.foil : false, width: foil ? shaved.stock !== shaved.foil : false };
  return { stock, foil, grain, shaved, mismatch, reads: worth(stock), foilReads: foil ? worth(foil) : null, caught: mismatch.stock.length + mismatch.foil.length > 0 || mismatch.grain || mismatch.width };
}

/* ── 1.8 four columns ── */
/** Swap digit k (1 = last) with its left neighbour, or write digit w in place k. */
export function slip(x, kind, k, w = 0) {
  const p = 10 ** (k - 1), a = Math.floor(x / p) % 10, b = Math.floor(x / (10 * p)) % 10;
  return kind === 'swap' ? x + (a - b) * 9 * p : kind === 'digit' ? x + (w - a) * p : x;
}
export const digit = (x, k) => Math.floor(x / 10 ** (k - 1)) % 10;
export const gapOf = (t) => t.old + t.new - t.out - t.now;
export const jingtu = () => ({ old: JINGTU.old, new: JINGTU.new, out: JINGTU.out, now: JINGTU.now });
/** Invented slips of a small grain store, in shi. home: the column where each belongs; none = nothing moved. */
export const SLIPS = [
  ['grain counted at the last New Year', 120, 'old'], ['harvest share from the east field', 46, 'new'], ['seed grain for spring', 14, 'out'], ['gift from a donor', 9, 'new'], ['meals for the wall builders', 17, 'out'],
  ['interest on grain lent', 6, 'new'], ['paid for lamp oil', 5, 'out'], ['gift promised for next year', 12, 'none'], ['moved from the east bin to the west bin', 30, 'none'], ['spoiled by damp, thrown away', 4, 'out'],
].map(([name, amount, home], i) => ({ id: i, name, amount, home }));
export const TRUE_STORE = 141;
export function sorted(where) { const t = { old: 0, new: 0, out: 0, none: 0, pile: 0 }; SLIPS.forEach((s, i) => { t[where[i]] += s.amount; }); return { ...t, now: t.old + t.new - t.out }; }
export const CHECKS = [['sum', 'column sum'], ['last', 'last year’s closing'], ['count', 'count of the store'], ['donors', 'donors’ list'], ['payees', 'payees’ receipts']];
export const TRICKS = [
  ['unpaid', 'a payment is left out of the book'], ['mice', 'mice eat grain, nobody writes it'], ['opening', 'old balance copied too low'], ['pocket', 'a receipt is pocketed, never written'],
  ['padded', 'a payment is written too high'], ['twin', 'receipt and payment both too high'], ['rigged', 'grain taken, present balance rigged'],
];
/** True year: 1,000 + 400 − 300. a: size of the trick. Returns the book, the store and which checks fire. */
export function trick(id, a) {
  const b = { old: 1000, new: 400, out: 300 }; let store = 1100, given = 400, paid = 300;
  if (id === 'unpaid') b.out -= a; if (id === 'mice') store -= a; if (id === 'opening') b.old -= a; if (id === 'pocket') b.new -= a; // the pocketed receipt is written neither in nor put in the store
  if (id === 'pocket') store -= a; if (id === 'padded') { b.out += a; store -= a; } if (id === 'twin') { b.new += a; b.out += a; } if (id === 'rigged') store -= a;
  b.now = b.old + b.new - b.out; if (id === 'rigged') b.now = store;
  const fires = { sum: b.now !== b.old + b.new - b.out, last: b.old !== 1000, count: b.now !== store, donors: b.new !== given, payees: b.out !== paid };
  return { book: b, store, fires };
}

/* ── 1.9 settlement ── */
export const settle = (allow = {}) => { const a = sum(NAHRAY.filter((r) => r[0] === 'a').map((r) => r[2])), b = sum(NAHRAY.map((r, i) => (r[0] === 'b' ? r[2] * (allow[i] ?? 1) : 0))); return { a, b, balance: b - a }; };
/** Cheat once and gain c (in fees per trip) against honest dealing. d: chance of one more trip each time, q: chance the cheat is known, lost: share of later work lost, court: chance that a known cheat must pay the gain back. */
export const honesty = ({ c, d, q, lost, court }) => { const future = d / (1 - d), pays = q * (court * c + lost * future); return { future, gain: c, loss: pays, honest: pays >= c - 1e-12 }; };
/** Smallest share of later work lost that keeps the agent honest, for a chance q; Infinity if none does. */
export const neededLoss = ({ c, d, q, court }) => { const f = d / (1 - d), r = (c * (1 - q * court)) / (q * f); return r > 0 ? r : 0; };
