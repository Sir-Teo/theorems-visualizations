// Models for ACCT 1.1–1.4: what a keeper can hide, the stock identity, money of account, the Ur III labour account.
import { DEBITS, DEBITS_TOTAL, CREDITS_TOTAL, DEFICIT, COLUMNS, RATES } from './ch01.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 1.1 An invented flock. `slack`: how far the keeper’s bare word can stray before the owner stops believing it. ── */
export const FLOCK = [
  { key: 'open', name: 'handed over in spring', short: 'in spring', truth: 100, sign: 1, slack: 6, proof: 'a count both men saw', brief: 'both counted', cost: 1 },
  { key: 'born', name: 'lambs born', short: 'born', truth: 40, sign: 1, slack: 15, proof: 'a neighbour at the lambing', brief: 'a neighbour saw', cost: 4 },
  { key: 'bought', name: 'bought', short: 'bought', truth: 10, sign: 1, slack: 6, proof: 'the seller’s receipt', brief: 'seller’s receipt', cost: 1 },
  { key: 'died', name: 'died', short: 'died', truth: 15, sign: -1, slack: 12, proof: 'the hides', brief: 'the hides', cost: 2 },
  { key: 'sold', name: 'sold', short: 'sold', truth: 20, sign: -1, slack: 8, proof: 'the buyer’s receipt', brief: 'buyer’s receipt', cost: 1 },
  { key: 'eaten', name: 'sent to the owner’s table', short: 'to the table', truth: 12, sign: -1, slack: 5, proof: 'the cook’s tally', brief: 'cook’s tally', cost: 1 },
  { key: 'close', name: 'there in autumn', short: 'in autumn', truth: 103, sign: 0, slack: Infinity, proof: 'a count both men saw', brief: 'both counted', cost: 2 },
];
/** The most animals that can vanish while the report adds up, is believed, and agrees with every honest witness. */
export const hideable = (seen) => (seen[6] ? sum(FLOCK.slice(0, 6).map((l, i) => (seen[i] ? 0 : l.slack))) : FLOCK[6].truth);
export const price = (seen) => sum(FLOCK.map((l, i) => (seen[i] ? l.cost : 0)));
/** The keeper has taken `took`: the report he then gives, and the part he cannot hide. */
export function report(took, seen) {
  const says = FLOCK.map((l) => l.truth); let left = took;
  if (!seen[6]) return { says, open: 0 };
  says[6] = FLOCK[6].truth - took;
  FLOCK.slice(0, 6).forEach((l, i) => { const lie = seen[i] ? 0 : Math.min(left, l.slack); says[i] -= l.sign * lie; left -= lie; });
  return { says, open: left };
}
export const PLANS = Array.from({ length: 128 }, (_, b) => { const seen = FLOCK.map((_, i) => ((b >> i) & 1) === 1); return { seen, cost: price(seen), loss: hideable(seen) }; });
/** Hammurabi, sections 265–267: who bears lost sheep. Unproved causes are sworn to be the lion’s. */
export const lossRule = (lion, careless, sold, proved) => (proved ? { owner: lion, paid: careless + 10 * sold } : { owner: lion + careless + sold, paid: 0 });
/** Mean gain of a keeper who takes 1, is caught with chance q, then pays m times (at most `purse`). */
export const stealGain = (q, m, purse) => 1 - q * Math.min(m, purse);

/* ── 1.2 ── */
const IN = [0, 0, 0, 0.25, 0.4, 0.25, 0.1, 0, 0, 0, 0, 0], OUT = [0.1, 0.1, 0.1, 0.05, 0.05, 0.05, 0.05, 0.1, 0.1, 0.1, 0.1, 0.1];
export const LOSS_MONTH = 8;
/** The store after `month` months: totals so far, the book figure and what is really there. */
export function store({ opening, inn, out, loss }, month) { const i = Math.round(inn * sum(IN.slice(0, month))), o = Math.round(out * sum(OUT.slice(0, month))), book = opening + i - o; return { opening, inn: i, out: o, book, real: book - (month >= LOSS_MONTH ? loss : 0) }; }
/** The hidden number, worked out from the other three. */
export const solve = (hidden, { opening, inn, out, closing }) => ({ opening: closing - inn + out, inn: closing - opening + out, out: opening + inn - closing, closing: opening + inn - out })[hidden];
export const YARD = { opening: 1000, inn: 400, out: 300, through: 1400, waste: 0.02, spread: 0.007 };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const STORES = 4000;
const NOISE = (() => { const r = rng(152), n = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Array.from({ length: STORES }, () => [n(), n(), n(), n(), r()]); })();
/** Gap (book − count) of store i; `err` is the relative error of each measuring, `theft` what was taken. */
export function gapOf(i, err, theft, counted = true) {
  if (!counted) return 0; const [a, b, c, d] = NOISE[i], Y = YARD, lost = Y.through * Math.max(0, Y.waste + Y.spread * a) + theft, real = Y.opening + Y.inn - Y.out - lost;
  return Y.opening + Y.inn * (1 + err * b) - Y.out * (1 + err * c) - real * (1 + err * d);
}
export const robbed = (i) => NOISE[i][4] < 0.5;
export function trial(err, theft, allowance, counted = true) { const honest = [], thief = []; let alarms = 0, misses = 0; for (let i = 0; i < STORES; i++) { const g = gapOf(i, err, 0, counted), t = gapOf(i, err, theft, counted); honest.push(g); thief.push(t); if (g > allowance) alarms++; if (t <= allowance) misses++; } return { honest, thief, alarms: alarms / STORES, misses: misses / STORES }; }
/** Walter of Henley: n heaped measures of a large bushel hold n + 1 true bushels; the reeve books n. */
export const reeve = (grain, n) => (n ? { booked: (grain * n) / (n + 1), hidden: grain / (n + 1), share: 1 / (n + 1) } : { booked: grain, hidden: 0, share: 0 });

/* ── 1.3 ── */
export const CHESTS = { A: { barley: 6000, silver: 5 }, B: { barley: 2000, silver: 20 } };
/** Units of account: what one of them is worth in shekels of silver when r sila go for a shekel. */
export const UNITS = { shekel: () => 1, mina: () => 60, sila: (r) => 1 / r, gur: (r) => 300 / r };
export const worth = ({ barley, silver }, r, unit = 'shekel') => (barley / r + silver) / UNITS[unit](r);
/** The rate at which both chests are worth the same (null if there is none). */
export const tie = (A, B) => { const r = (A.barley - B.barley) / (B.silver - A.silver); return Number.isFinite(r) && r > 0 ? r : null; };
export const ahead = (r, A, B) => Math.sign(A.barley - B.barley - r * (B.silver - A.silver)); // exact for whole numbers
/** Counting systems: units from the largest to the smallest, each with its size in the smallest. */
export const SYSTEMS = {
  england: { units: [['pound', 240], ['shilling', 12], ['penny', 1]], top: 2399 },
  yoruba: { units: [['bag', 20000], ['head', 2000], ['string', 40], ['cowrie', 1]], top: 79999 },
  egypt: { units: [['dinar', 24], ['qirat', 1]], top: 479 },
};
export function split(n, key) { let left = n; return SYSTEMS[key].units.map(([, size]) => { const k = Math.floor(left / size); left -= k * size; return k; }); }
/** Add column by column from the right, carrying when a pile is full. */
export function carry(a, b, key) { const units = SYSTEMS[key].units, x = split(a, key), y = split(b, key), raw = [], out = [], carried = []; let c = 0; for (let i = units.length - 1; i >= 0; i--) { const full = i ? units[i - 1][1] / units[i][1] : Infinity; carried[i] = c; raw[i] = x[i] + y[i] + c; c = raw[i] >= full ? Math.floor(raw[i] / full) : 0; out[i] = raw[i] - (c ? c * full : 0); } return { x, y, raw, out, carried }; }
/** Three pence of silver → cowries → copper pence → silver again. `silver`, `copper`: cowries for 3 pence in each metal; `swap`: silver pence for a copper penny. */
export const loopFactor = (silver, copper, swap, back = false) => { const f = (silver / copper) * swap; return back ? 1 / f : f; };

/* ── 1.4 All amounts in sixtieths of a day ── */
export { DEBITS, DEBITS_TOTAL, CREDITS_TOTAL, DEFICIT, COLUMNS, RATES };
export const ENTRIES = COLUMNS.flatMap((c, col) => c.lines.map(([days, kind, what, seal, found = '', state = 0, note = ''], line) => ({ days, kind, what, seal, found, state, note, col, line })));
/** `marks[i]`: 0 as written, 1 left out, 2 counted twice, 3 copied wrongly (as `slip.days`). */
export const filed = (marks, slip) => ENTRIES.map((e, i) => (marks[i] === 1 ? 0 : marks[i] === 2 ? 2 * e.days : marks[i] === 3 ? slip.days : e.days));
export const columnSums = (values) => COLUMNS.map((_, c) => sum(ENTRIES.map((e, i) => (e.col === c ? values[i] : 0))));
/** The n-th copying slip: one entry, wrong by 10 or 60 days. */
export function slipOf(n) { const r = rng(9001 + 77 * n), whole = ENTRIES.map((e, i) => i).filter((i) => ENTRIES[i].days % 60 === 0), i = whole[Math.floor(r() * whole.length)], d = ENTRIES[i].days, tries = [3600, -3600, 600, -600].filter((x) => d + x >= 300); return { i, days: d + tries[Math.floor(r() * tries.length)] }; }
/** 5.45;30 is 5 × 60 + 45 + 30/60: base sixty, a stop between places and a semicolon before the sixtieths. */
export function sexagesimal(u) { const f = u % 60; let n = (u - f) / 60; const d = []; do { d.unshift(n % 60); n = Math.floor(n / 60); } while (n); return d.map((x, i) => (i ? String(x).padStart(2, '0') : x)).join('.') + (f ? `;${String(f).padStart(2, '0')}` : ''); }
export const CREW = 7320, EXTRA = 444, FREE = 540, WORK = CREDITS_TOTAL / 60 - FREE, START = DEBITS[0][1] / 60;
/** One year of the model: `norm` scales the 7,320 days asked of the crew, `work` the 5,978 days they worked. */
export const newDebt = (norm, work, follow) => CREW * norm + EXTRA - WORK * work - FREE * (follow ? norm : 1);
export const debts = (norm, work, follow, years = 5) => { const out = [START]; for (let y = 0; y < years; y++) out.push(out[y] + newDebt(norm, work, follow)); return out; };
export const levelNorm = (work, follow) => (WORK * work + (follow ? 0 : FREE) - EXTRA) / (CREW - (follow ? FREE : 0));
export const DITCH = 48 * 60 + 15 + 1 / 3; // volume shekels; 60 to the sar
