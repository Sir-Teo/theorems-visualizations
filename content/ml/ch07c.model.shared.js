// Models for ML 7.5b to 7.7b: prefix-free codes for hypotheses, the Kraft sum, and decision lists on the House votes of 1984.
import { HOUSE, VOTES } from './ch07c.data.shared.js';

/* ── codewords (strings of 0 and 1) ── */
export const weight = (word) => 2 ** -word.length;
export const kraftSum = (words) => words.reduce((a, w) => a + weight(w), 0);
/** Why `word` cannot join `words`: null if it can, otherwise [reason, the word it clashes with]. */
export function clash(word, words) {
  for (const w of words) if (w === word) return ['same', w];
  for (const w of words) { if (word.startsWith(w)) return ['after', w]; if (w.startsWith(word)) return ['before', w]; }
  return null;
}
export const prefixFree = (words) => words.every((w, i) => !clash(w, words.filter((_, j) => j !== i)));
/** Elias gamma code of n ≥ 1. */
export const gamma = (n) => { const b = n.toString(2); return '0'.repeat(b.length - 1) + b; };
/** Two ways to make any bit string x mark its own end: a flag before every bit, or the length in front. */
export const flagged = (x) => [...x].map((b) => '1' + b).join('') + '0';
export const headed = (x) => gamma(x.length + 1) + x;
/** Number of bits a reader of a stream takes for the first word; the reader sees only the stream. */
export function readFlagged(s) { let i = 0; while (s[i] === '1') i += 2; return s[i] === '0' ? i + 1 : null; }
export function readHeaded(s) { let z = 0; while (s[z] === '0') z++; if (s.length < 2 * z + 1) return null; const n = parseInt(s.slice(z, 2 * z + 1), 2) - 1; return s.length < 2 * z + 1 + n ? null : 2 * z + 1 + n; }

/** The stretch [from, to) of [0, 1] taken by all endless coin sequences that begin with `word`. */
export const stretch = (word) => { const a = word ? parseInt(word, 2) * weight(word) : 0; return [a, a + weight(word)]; };
/** How many words claim each of 2^depth equal cells of [0, 1]. */
export function claims(words, depth = 6) { const out = new Array(2 ** depth).fill(0); for (const w of words) { const [a, b] = stretch(w); for (let i = a * 2 ** depth; i < b * 2 ** depth; i++) out[i]++; } return out; }
/** Toss until a word of the code is spelt or no word can be spelt any more. Returns the tosses and the index of the word (−1: none, ever). */
export function toss(words, coin) { const max = Math.max(0, ...words.map((w) => w.length)); let s = ''; for (;;) { const i = words.indexOf(s); if (i >= 0) return [s, i]; if (s.length >= max || !words.some((w) => w.startsWith(s))) return [s, -1]; s += coin() < 0.5 ? '0' : '1'; } }
/** All free words of length l beside `words`. */
export function freeSlots(words, l) { const out = []; for (let i = 0; i < 2 ** l; i++) { const w = l ? i.toString(2).padStart(l, '0') : ''; if (!clash(w, words)) out.push(w); } return out; }
/** Shortest first, each in the leftmost free place; null when the next one has no place. Order of the answer = order of `lengths`. */
export function build(lengths) { const out = new Array(lengths.length).fill(null), order = lengths.map((_, i) => i).sort((a, b) => lengths[a] - lengths[b] || a - b); for (const i of order) { const f = freeSlots(out.filter((w) => w !== null), lengths[i]); if (!f.length) return null; out[i] = f[0]; } return out; }

/* ── the penalty ── */
/** sqrt((bits·ln 2 + ln(2/δ))/(2m)); with `book` the looser form sqrt((bits + ln(2/δ))/(2m)). */
export const penalty = (bits, m, delta, book = false) => Math.sqrt((bits * (book ? 1 : Math.LN2) + Math.log(2 / delta)) / (2 * m));
/** Sample size at which the penalty is at most eps. */
export const enough = (bits, eps, delta, book = false) => Math.ceil((bits * (book ? 1 : Math.LN2) + Math.log(2 / delta)) / (2 * eps * eps));
/** The same if the training error is zero: (bits·ln 2 + ln(1/δ))/eps. */
export const enoughClean = (bits, eps, delta) => Math.ceil((bits * Math.LN2 + Math.log(1 / delta)) / eps);
/** Chernoff's bound on the chance that m independent examples show a share of errors at least as far from `truth` as `seen` is, on the same side: exp(−m·KL(seen‖truth)). */
export const oddity = (seen, truth, m) => { const part = (a, b) => (a ? a * Math.log(a / b) : 0); return Math.exp(-m * (part(seen, truth) + part(1 - seen, 1 - truth))); };

/* ── decision lists: "if vote 4 = y say R, else if …, else say D" ── */
export const PARTY = ['D', 'R'], ANSWER = ['y', 'n', '?'], TESTS = 48, SIZE = HOUSE.length;
export const testName = (t) => `${VOTES[Math.floor(t / 3)]} = ${ANSWER[t % 3]}`;
const ROWS = HOUSE.map((w) => ({ side: w[0] === 'r' ? 1 : 0, tests: Uint8Array.from({ length: 16 }, (_, j) => 3 * j + ANSWER.indexOf(w[j + 1])) }));
/** Bits of a list with k rules: header, 7 bits a rule, 1 bit for the last answer. */
export const HEADERS = { gamma: (k) => gamma(k + 1), unary: (k) => '1'.repeat(k) + '0', fixed: (k) => (k < 16 ? k.toString(2).padStart(4, '0') : null) };
export const bitsOf = (k, header = 'gamma') => HEADERS[header](k).length + 7 * k + 1;
/** A list is { rules: [[test, side], …], last: side }. Its codeword, cut into its parts. */
export const spell = (list, header = 'gamma') => [HEADERS[header](list.rules.length), ...list.rules.map(([t, side]) => t.toString(2).padStart(6, '0') + side), String(list.last)];
export function unspell(s) { let z = 0; while (s[z] === '0') z++; const k = parseInt(s.slice(z, 2 * z + 1), 2) - 1; let i = 2 * z + 1; const rules = []; for (let j = 0; j < k; j++, i += 7) rules.push([parseInt(s.slice(i, i + 6), 2), Number(s[i + 6])]); return { rules, last: Number(s[i]), used: i + 1 }; }
/** Who is caught by which rule: for each rule and for the rest, [D, R] counts and the answer given. */
export function judge(list) { const out = [...list.rules.map(([, side]) => ({ n: [0, 0], side })), { n: [0, 0], side: list.last }]; for (const r of ROWS) { let i = list.rules.findIndex(([t]) => r.tests.includes(t)); if (i < 0) i = list.rules.length; out[i].n[r.side]++; } return out; }
export const errors = (list) => judge(list).reduce((a, g) => a + g.n[1 - g.side], 0);

/** Counts by party of all tests and pairs of tests among the drawn members (indices, repeats allowed). */
export function tally(draws) {
  const all = [0, 0], one = new Int32Array(2 * TESTS), two = new Int32Array(2 * TESTS * TESTS);
  for (const d of draws) { const { side, tests } = ROWS[d]; all[side]++; for (let i = 0; i < 16; i++) { const a = tests[i]; one[2 * a + side]++; const row = 2 * TESTS * a + side; for (let j = 0; j < 16; j++) two[row + 2 * tests[j]]++; } }
  return { all, one, two, m: draws.length };
}
export const EVERYONE = tally(ROWS.map((_, i) => i));
/** The list with fewest errors for k = 0, 1, 2 rules. Ties: the first in the order of the codewords. */
export function best(T, k) {
  const { all, one, two } = T, pick = (d, r) => (r > d ? 1 : 0);
  if (k === 0) { const side = pick(all[0], all[1]); return { e: all[1 - side], rules: [], last: side }; }
  let e = Infinity, A = 0, B = 0;
  for (let a = 0; a < TESTS; a++) {
    const ad = one[2 * a], ar = one[2 * a + 1], ea = Math.min(ad, ar);
    if (k === 1) { const x = ea + Math.min(all[0] - ad, all[1] - ar); if (x < e) { e = x; A = a; } continue; }
    if (ea >= e) continue;
    for (let b = 0; b < TESTS; b++) { const i = 2 * (TESTS * a + b), bd = one[2 * b] - two[i], br = one[2 * b + 1] - two[i + 1], x = ea + Math.min(bd, br) + Math.min(all[0] - ad - bd, all[1] - ar - br); if (x < e) { e = x; A = a; B = b; } }
  }
  const ad = one[2 * A], ar = one[2 * A + 1]; if (k === 1) return { e, rules: [[A, pick(ad, ar)]], last: pick(all[0] - ad, all[1] - ar) };
  const i = 2 * (TESTS * A + B), bd = one[2 * B] - two[i], br = one[2 * B + 1] - two[i + 1]; return { e, rules: [[A, pick(ad, ar)], [B, pick(bd, br)]], last: pick(all[0] - ad - bd, all[1] - ar - br) };
}
/** Errors of a list with at most two rules, from the counts. */
export function missed(T, { rules, last }) { const { all, one, two } = T, w = (d, r, side) => (side ? d : r); if (!rules.length) return w(all[0], all[1], last); const [a, sa] = rules[0], ad = one[2 * a], ar = one[2 * a + 1]; if (rules.length === 1) return w(ad, ar, sa) + w(all[0] - ad, all[1] - ar, last); const [b, sb] = rules[1], i = 2 * (TESTS * a + b), bd = one[2 * b] - two[i], br = one[2 * b + 1] - two[i + 1]; return w(ad, ar, sa) + w(bd, br, sb) + w(all[0] - ad - bd, all[1] - ar - br, last); }
/** Largest (share of errors in the whole House − share in the sample) over ALL lists with k rules. The three parts of a list add up, so each answer can be chosen apart. */
export function widest(T, k) {
  const p = 1 / SIZE, q = 1 / T.m, D = EVERYONE, part = (Dd, Dr, Sd, Sr) => Math.max(Dr * p - Sr * q, Dd * p - Sd * q);
  if (k === 0) return part(D.all[0], D.all[1], T.all[0], T.all[1]); let most = -Infinity;
  for (let a = 0; a < TESTS; a++) {
    const a0 = D.one[2 * a], a1 = D.one[2 * a + 1], s0 = T.one[2 * a], s1 = T.one[2 * a + 1], head = part(a0, a1, s0, s1);
    if (k === 1) { most = Math.max(most, head + part(D.all[0] - a0, D.all[1] - a1, T.all[0] - s0, T.all[1] - s1)); continue; }
    for (let b = 0; b < TESTS; b++) { const i = 2 * (TESTS * a + b), b0 = D.one[2 * b] - D.two[i], b1 = D.one[2 * b + 1] - D.two[i + 1], t0 = T.one[2 * b] - T.two[i], t1 = T.one[2 * b + 1] - T.two[i + 1]; most = Math.max(most, head + part(b0, b1, t0, t1) + part(D.all[0] - a0 - b0, D.all[1] - a1 - b1, T.all[0] - s0 - t0, T.all[1] - s1 - t1)); }
  }
  return most;
}
/** Counts of all triples of tests in the House; used for lists with three rules. */
function triples() { const N = TESTS, out = new Int32Array(2 * N * N * N); for (const { side, tests } of ROWS) for (const a of tests) for (const b of tests) for (const c of tests) out[2 * (N * (N * a + b) + c) + side]++; return out; }
/** For k = 0 … 3 the number of lists that make e errors in the whole House, e = 0 … 435. */
export function spread(k) {
  const { all, one, two } = EVERYONE, h = new Float64Array(SIZE + 1), N = TESTS; if (k === 0) { h[all[0]]++; h[all[1]]++; return h; }
  const three = k === 3 ? triples() : null, add = (parts) => { let sums = [0]; for (const [d, r] of parts) sums = sums.flatMap((s) => [s + d, s + r]); for (const s of sums) h[s]++; };
  for (let a = 0; a < N; a++) { const ad = one[2 * a], ar = one[2 * a + 1]; if (k === 1) { add([[ad, ar], [all[0] - ad, all[1] - ar]]); continue; }
    for (let b = 0; b < N; b++) { const i = 2 * (N * a + b), bd = one[2 * b] - two[i], br = one[2 * b + 1] - two[i + 1], rd = all[0] - ad - bd, rr = all[1] - ar - br; if (k === 2) { add([[ad, ar], [bd, br], [rd, rr]]); continue; }
      for (let c = 0; c < N; c++) { const j = 2 * (N * a + c), l = 2 * (N * b + c), t = 2 * (N * (N * a + b) + c), cd = one[2 * c] - two[j] - two[l] + three[t], cr = one[2 * c + 1] - two[j + 1] - two[l + 1] + three[t + 1], ed = rd - cd, er = rr - cr;
        const p = [ad, ar], q = [bd, br]; for (let s = 0; s < 4; s++) { const x = p[s & 1] + q[s >> 1]; h[x + cd + ed]++; h[x + cd + er]++; h[x + cr + ed]++; h[x + cr + er]++; } } } }
  return h;
}

/* ── repeated samples ── */
/** A small seeded generator (mulberry32). */
export function coin(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** One sample of m members: independent draws from the House, or (split) m different members. */
export function draw(m, r, split = false) { if (!split) return Array.from({ length: m }, () => Math.floor(r() * SIZE)); const a = Array.from({ length: SIZE }, (_, i) => i); for (let i = 0; i < m; i++) { const j = i + Math.floor(r() * (SIZE - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, m); }
/** `runs` samples; for k = 0, 1, 2 the best list of the sample, its error there and in the House, and the widest gap of all lists. */
export function trials(m, seed, runs = 100, split = false) {
  const r = coin(seed), out = []; for (let n = 0; n < runs; n++) { const T = tally(draw(m, r, split)); out.push([0, 1, 2].map((k) => { const h = best(T, k), wrong = missed(EVERYONE, h); return { k, seen: h.e / m, real: wrong / SIZE, rest: split ? (wrong - h.e) / (SIZE - m) : null, gap: widest(T, k) }; })); }
  return out;
}
/** The MDL choice among lists with at most two rules: least training error + penalty; ties go to the shorter list. */
export function choose(row, m, delta) { let c = row[0], v = Infinity; for (const q of row) { const x = q.seen + penalty(bitsOf(q.k), m, delta); if (x < v - 1e-12) { v = x; c = q; } } return c; }
/** Errors of the best list with k = 0 … 6 rules in the whole House: exhaustive searches; those for 4, 5 and 6 rules were run once outside the page. */
export const FEWEST = [168, 19, 19, 16, 13, 9, 9];
/** A list with the fewest errors for up to three rules. */
export const WINNER = [{ rules: [], last: 0 }, { rules: [[9, 1]], last: 0 }, { rules: [[8, 0], [9, 1]], last: 0 }, { rules: [[10, 0], [7, 1], [30, 0]], last: 1 }];
/** Lists that make those numbers of errors for 4 and 5 rules, as [test, …]; each group answers with its majority. */
export const LONGER = [[10, 31, 6, 24], [10, 31, 24, 7, 19]];
/** The winner of the search with its one rule written `extra` more times. The copies never fire: everybody they would catch has been caught. */
export const padded = (extra) => ({ rules: Array.from({ length: extra + 1 }, () => WINNER[1].rules[0]), last: 0 });

/* ── tables of coin labels (7.7b) ── */
/** Median number of mistakes of the best of 2^bits independent random tables on m coin labels: exact, from the binomial law. */
export function bestOfMany(bits, m) { let logp = -m * Math.LN2, F = 0; for (let e = 0; e <= m; e++) { F += Math.exp(logp); const l = F < 1e-12 ? F : -Math.log1p(-Math.min(F, 1 - 1e-16)); if (Math.log(l) + bits * Math.LN2 >= Math.log(Math.LN2)) return e; logp += Math.log((m - e) / (e + 1)); } return m; }
