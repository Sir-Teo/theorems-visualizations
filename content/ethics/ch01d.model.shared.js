// Models for ETHICS 1.12 and 1.13. Everything here is an invented teaching model; nothing is measured.

/* ── 1.12 a belief that is passed on like a gene ── */
/** Share of holders after g generations: p' = p·a / (p·a + (1 − p)·b), worked on the odds so that it never rounds to 0 or 1. */
export const spread = (p0, a, b, g) => { const odds = (p0 / (1 - p0)) * (a / b) ** g; return odds > 1e12 ? 1 - 1e-12 : odds / (1 + odds); };

/** Fitness of holders (a) and of the others (b) for “that cliff is dangerous”. */
export const cliffPay = (truth, fall, detour) => (truth ? [1, 1 - fall] : [1 - detour, 1]);
/** “I ought to help my kin”: Hamilton’s rB − C with C = 1, plus or minus what truth itself pays. */
export const kinNet = (truth, r, B, pay) => r * B - 1 + (truth ? pay : -pay);
/** “I ought to return favours”: holders meet the same partner n times; the others take and never give. C = 1. */
export const favourPay = (truth, p, n, B, pay) => [p * n * (B - 1) - (1 - p) + (truth ? pay : -pay), p * B];
/** Share of holders above which returned favours spread, without a payment for truth; null if never. */
export const favourThreshold = (n, B) => (n > 1 && B > 1 ? (t => (t < 1 ? t : null))(1 / ((n - 1) * (B - 1))) : null);

/** Shares after generations 0…G in the village where the belief is true and in the one where it is false. */
export function villages(belief, o, G) {
  return [true, false].map((truth) => {
    const out = [o.start]; let p = o.start;
    for (let g = 1; g <= G; g++) {
      if (belief === 'favour') { const [a, b] = favourPay(truth, p, o.n, o.B, o.pay); p = spread(p, 1 + o.s * a, 1 + o.s * b, 1); } else {
        const [a, b] = belief === 'cliff' ? cliffPay(truth, o.fall, o.detour) : [1 + o.s * kinNet(truth, o.r, o.B, o.pay), 1]; p = spread(o.start, a, b, g); }
      out.push(p);
    }
    return out;
  });
}

/** Bayes: chance that the belief is true, given that somebody holds it. */
export const holdsSo = (prior, ifTrue, ifFalse) => (prior * ifTrue) / (prior * ifTrue + (1 - prior) * ifFalse);
/** A “third factor”: with chance q, what pays is also true; otherwise nothing changes. */
export const bridge = (p, q) => q + (1 - q) * p;
/** A separate check by reflection, passed by a true belief with chance h and by a false one with chance 1 − h. */
export const reflect = (p, h) => holdsSo(p, h, 1 - h);

/* ── 1.13 judgements and principles ── */
/** L: acting does more good; M: a person is used; B: word broken, or a lie; A: something is done at all. */
export const CASES = [
  { key: 'divert', name: 'divert the tram', L: 1, M: 0, B: 0, A: 1 },
  { key: 'push', name: 'push someone', L: 1, M: 1, B: 0, A: 1 },
  { key: 'lie', name: 'lie to save a life', L: 1, M: 0, B: 1, A: 1 },
  { key: 'date', name: 'break a date', L: 0, M: 0, B: 1, A: 1 },
  { key: 'organ', name: 'take an organ', L: 1, M: 1, B: 1, A: 1 },
  { key: 'help', name: 'help a stranger', L: 1, M: 0, B: 0, A: 1 },
  { key: 'friend', name: 'use a friend', L: 0, M: 1, B: 0, A: 1 },
  { key: 'leave', name: 'leave things be', L: 0, M: 0, B: 0, A: 0 },
];
/** Each principle: not held (0), strict (1), amended (2). True = the principle lets the act pass. */
export const PERMITS = [
  [null, (c) => !!c.L, (c) => !!c.L || !c.A],
  [null, (c) => !c.M, (c) => !c.M || !!c.L],
  [null, (c) => !c.B, (c) => !c.B || !!c.L],
];
/** What a set of principles says of each case: 1 may, 0 must not. */
export const verdicts = (set) => CASES.map((c) => (set.every((s, i) => !s || PERMITS[i][s](c)) ? 1 : 0));
export const misses = (a, b) => a.reduce((n, x, i) => n + (x !== b[i] ? 1 : 0), 0);
/** Red marks: [case, principle] where a held principle forbids what is judged allowed; [case, 3] where nothing forbids what is judged wrong. */
export function clashes(judged, set) {
  const out = [], any = set.some(Boolean); if (!any) return out;
  CASES.forEach((c, k) => { const against = [0, 1, 2].filter((i) => set[i] && !PERMITS[i][set[i]](c)); if (judged[k]) against.forEach((i) => out.push([k, i])); else if (!against.length) out.push([k, 3]); });
  return out;
}
const sets = (states) => { const out = []; for (const a of states) for (const b of states) for (const c of states) if (a || b || c) out.push([a, b, c]); return out; };
export const SETS = { strict: sets([0, 1]), amended: sets([0, 1, 2]) };
/** Different verdict lists, each with the sets of principles that give it. */
export const lists = (kind) => { const m = new Map(); for (const s of SETS[kind]) { const w = verdicts(s), k = w.join(''); if (!m.has(k)) m.set(k, { list: w, sets: [] }); m.get(k).sets.push(s); } return [...m.values()]; };

const bitsOf = (list) => list.reduce((n, x, i) => n | (x << i), 0);
const COUNT = Uint8Array.from({ length: 256 }, (_, n) => { let c = 0; for (let k = n; k; k &= k - 1) c++; return c; });
export const fromBits = (n) => CASES.map((_, i) => (n >> i) & 1);
export const toBits = bitsOf;
export const apart = (a, b) => COUNT[a ^ b];
/** End points for a start: the lists that overturn fewest judgements. The other person’s start counts with weight w quarters. */
export function endsOf(start, ends, other = 0, w = 0) { let best = Infinity, out = []; for (const e of ends) { const d = 4 * COUNT[start ^ e] + w * COUNT[other ^ e]; if (d < best) { best = d; out = [e]; } else if (d === best) out.push(e); } return out; }
/** Of two sets of equally good ends, the pair that lies nearest together, or farthest apart. */
export function pairOf(A, B, near = true) { let best = null; for (const a of A) for (const b of B) { const d = COUNT[a ^ b]; if (!best || (near ? d < best[2] : d > best[2])) best = [a, b, d]; } return best; }
/** How many of the 256 × 256 pairs of starts, and of ends, differ on 0…8 cases. */
export function allPairs(ends, w, near) {
  const before = new Array(9).fill(0), after = new Array(9).fill(0), alone = w ? null : Array.from({ length: 256 }, (_, s) => endsOf(s, ends));
  for (let a = 0; a < 256; a++) for (let b = 0; b < 256; b++) { before[COUNT[a ^ b]]++; after[pairOf(alone ? alone[a] : endsOf(a, ends, b, w), alone ? alone[b] : endsOf(b, ends, a, w), near)[2]]++; }
  return { before, after };
}
export const average = (h) => h.reduce((s, n, i) => s + n * i, 0) / h.reduce((s, n) => s + n, 0);

/** The 256 starts on a 16 × 16 board where neighbours differ by one judgement (Gray code), and a walk through all of them. */
const GRAY = Array.from({ length: 16 }, (_, i) => i ^ (i >> 1));
export const COLUMN_CASES = [0, 1, 2, 4], ROW_CASES = [3, 5, 6, 7];
const place = (g, cases) => cases.reduce((n, c, i) => n | (((g >> i) & 1) << c), 0);
export const startAt = (col, row) => place(GRAY[col], COLUMN_CASES) | place(GRAY[row], ROW_CASES);
export const walk = (step) => { const row = Math.floor(step / 16), k = step % 16; return [row % 2 ? 15 - k : k, row]; };
export const stepOf = (col, row) => 16 * row + (row % 2 ? 15 - col : col);
export const stepFor = (bits) => { for (let i = 0; i < 256; i++) if (startAt(...walk(i)) === bits) return i; return -1; };

/** Four judgements about outsiders (1 = may), a rule for one’s own group or for everyone, and two wider considerations. */
export function widened(may, everyone, swap, origin) {
  const clash = may.map((m) => (everyone ? m === 1 : m === 0)), weak = may.map((m) => origin && m === 1);
  return { clash, weak, counted: clash.filter((c, i) => c && !weak[i]).length, light: clash.filter((c, i) => c && weak[i]).length, rule: !everyone && swap ? 1 : 0 };
}
