// Models for LING 9.4 (lexicostatistics), 9.5 (glottochronology), 9.6 (rates vary) and 9.12 (Swadesh 1952). No drawing here.
import { LANGS, LIVING, NORSE, TEN, WORDS } from './ch09b.data.shared.js';

const sum = (a, f = (x) => x) => a.reduce((s, x, i) => s + f(x, i), 0);
export const rng = (seed) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };

/* ── shares and their errors ── */
const G = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
export function lgamma(x) { if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x); let a = 0.9999999999998099; const t = x + 6.5; G.forEach((g, i) => { a += g / (x + i); }); return 0.9189385332046727 + (x - 0.5) * Math.log(t) - t + Math.log(a); }
/** Regularised incomplete beta function (continued fraction). */
export function betaI(a, b, x) {
  if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - betaI(b, a, 1 - x);
  let c = 1, d = 1 / (1 - ((a + b) * x) / (a + 1)), h = d;
  for (let m = 1; m < 400; m++) { let q = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + q * d); c = 1 + q / c; h *= d * c; q = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + q * d); c = 1 + q / c; h *= d * c; if (Math.abs(d * c - 1) < 1e-14) break; }
  return (h * Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x))) / a;
}
const cache = new Map();
/** Exact 95% interval (Clopper and Pearson) for k successes in n independent trials. */
export function exact(k, n) {
  const key = `${k}/${n}`; if (cache.has(key)) return cache.get(key);
  const solve = (f) => { let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; };
  const r = [k === 0 ? 0 : solve((p) => betaI(k, n - k + 1, p) < 0.025), k === n ? 1 : k === 0 ? 1 - 0.025 ** (1 / n) : solve((p) => betaI(k + 1, n - k, p) < 0.975)];
  cache.set(key, r); return r;
}
/** Upper tail of the chi-squared law with whole d degrees of freedom. */
export function chiTail(x, d) {
  if (x <= 0) return 1; const h = x / 2;
  if (d % 2 === 0) { let t = 1, s = 1; for (let i = 1; i < d / 2; i++) { t *= h / i; s += t; } return Math.exp(-h) * s; }
  let t = Math.sqrt(h) / Math.exp(lgamma(1.5)), s = 0; for (let i = 1; i <= (d - 1) / 2; i++) { s += t; t *= h / (i + 0.5); } return erfc(Math.sqrt(h)) + Math.exp(-h) * s;
}
function erfc(x) { if (x < 2.5) { let t = x, s = x; for (let n = 1; n < 80; n++) { t *= (-x * x) / n; s += t / (2 * n + 1); } return 1 - (2 / Math.sqrt(Math.PI)) * s; } let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (x + f); return Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f); }

/* ── the law ── */
/** Share that two languages still have in common t millennia after the split; one language keeps r^t. */
export const shared = (r, t) => r ** (2 * t), kept = (r, t) => r ** t;
/** Years since the split read from the share c. */
export const date = (c, r) => (c <= 0 ? Infinity : c >= 1 ? 0 : (1000 * Math.log(c)) / (2 * Math.log(r)));
/** The date with the 95% range that comes from the number of words alone. */
export function dated(k, n, r) { const [lo, hi] = exact(k, n); return { t: date(k / n, r), lo: date(hi, r), hi: date(lo, r) }; }
export const halfLife = (r) => (1000 * Math.LN2) / -Math.log(r);

/* ── 9.4: the word table ── */
export const TABLE = WORDS.split('\n').map((line) => {
  const [gloss, list, sets, cells] = line.split(';');
  return { gloss, list: Number(list), sets: Number(sets), words: cells.split('|').map((c) => c.split('/').filter(Boolean).map((w) => { const [form, tag] = w.split('#'), [id, from] = tag.split('*'); return { form, set: Number(id), loan: from !== undefined, from: from ? Number(from) : null }; })) };
});
const source = (w) => w.from ?? w.set;
/** 1 shared, 0 not, −1 no word recorded. With loans = true a borrowed word counts as one with the word it was taken from. */
export function cognate(row, a, b, loans = false) { const x = row.words[a], y = row.words[b]; if (!x.length || !y.length) return -1; return x.some((p) => y.some((q) => (loans ? source(p) === source(q) : p.set === q.set))) ? 1 : 0; }
/** Do the two words count as one set only because both languages borrowed them from the same source? Then they are a loan, not a cognate. */
export const bothBorrowed = (row, a, b) => { const same = row.words[a].flatMap((p) => row.words[b].filter((q) => q.set === p.set).map((q) => p.loan && q.loan && p.from !== null && p.from === q.from)); return same.length > 0 && same.every(Boolean); };
const initial = (f) => f.normalize('NFD').replace(/[^\p{L}]/gu, '')[0]?.toLowerCase();
/** The reader’s quick rule: do the first words begin with the same letter (accents ignored)? */
export const sameLetter = (row, a, b) => initial(row.words[a][0].form) === initial(row.words[b][0].form);
const bySets = TABLE.map((r, i) => [r.sets, i]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map((x) => x[1]), all = TABLE.map((_, i) => i);
/** Word lists: indices into TABLE. */
export const LISTS = { all, s52: all.filter((i) => TABLE[i].list & 1), s55: all.filter((i) => TABLE[i].list & 2), steady: bySets.slice(0, 40).sort((a, b) => a - b), fast: bySets.slice(-40).sort((a, b) => a - b) };
/** The eleven languages in the order of the table; answers of `cognate` for every pair and meaning, kept once. */
const marks = {};
function marksFor(loans) { return (marks[loans] ??= LANGS.map((_, a) => LANGS.map((__, b) => Int8Array.from(TABLE, (row) => cognate(row, a, b, loans))))); }
/** Shares for all pairs over a list of rows (rows may repeat). → { k, n, s } as square tables. */
export function shares(rows, loans = false) {
  const m = marksFor(loans), L = LANGS.length, k = [], n = [], s = []; for (let a = 0; a < L; a++) { k.push([]); n.push([]); s.push([]); }
  for (let a = 0; a < L; a++) for (let b = 0; b <= a; b++) { const v = m[a][b]; let x = 0, y = 0; for (let i = 0; i < rows.length; i++) { const q = v[rows[i]]; if (q >= 0) { y++; x += q; } } k[a][b] = k[b][a] = x; n[a][b] = n[b][a] = y; s[a][b] = s[b][a] = y ? x / y : 0; }
  return { k, n, s };
}
export const redraw = (rows, seed) => { const r = rng(7919 * seed + 13); return rows.map(() => rows[Math.floor(r() * rows.length)]); };

/** Join the most similar groups first; similarity of two groups = mean over their pairs (UPGMA). Node: { members, at: share at the join, kids }. */
export function average(s) {
  let nodes = s.map((_, i) => ({ members: [i], at: 1, kids: null }));
  while (nodes.length > 1) {
    let best = -1, I = 0, J = 1;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { let q = 0; for (const a of nodes[i].members) for (const b of nodes[j].members) q += s[a][b]; q /= nodes[i].members.length * nodes[j].members.length; if (q > best + 1e-12) { best = q; I = i; J = j; } }
    const joined = { members: [...nodes[I].members, ...nodes[J].members], at: Math.min(best, nodes[I].at, nodes[J].at), kids: [nodes[I], nodes[J]] }; nodes = nodes.filter((_, i) => i !== I && i !== J); nodes.splice(I, 0, joined);
  }
  return nodes[0];
}
/** Neighbour joining (Saitou and Nei) on the distances −ln share, rooted on the branch to the last language. Node: { members, len: length of the branch above, kids }. A share of 0 is counted as half a word. */
export function neighbour(s, words = 170) {
  const L = s.length, D = s.map((row, i) => row.map((q, j) => (i === j ? 0 : -Math.log(Math.max(q, 0.5 / words)))));
  let nodes = s.map((_, i) => ({ members: [i], len: 0, kids: null })), d = D;
  while (nodes.length > 3) {
    const n = nodes.length, R = d.map((row) => sum(row)); let best = Infinity, I = 0, J = 1;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const q = (n - 2) * d[i][j] - R[i] - R[j]; if (q < best - 1e-12) { best = q; I = i; J = j; } }
    const li = d[I][J] / 2 + (R[I] - R[J]) / (2 * (n - 2)), lj = d[I][J] - li; nodes[I].len = li; nodes[J].len = lj;
    const rest = nodes.map((_, i) => i).filter((i) => i !== I && i !== J), to = rest.map((k) => (d[I][k] + d[J][k] - d[I][J]) / 2), joined = { members: [...nodes[I].members, ...nodes[J].members], len: 0, kids: [nodes[I], nodes[J]] };
    d = [[0, ...to], ...rest.map((i, a) => [to[a], ...rest.map((j) => d[i][j])])]; nodes = [joined, ...rest.map((i) => nodes[i])];
  }
  const [a, b, c] = nodes; a.len = (d[0][1] + d[0][2] - d[1][2]) / 2; b.len = (d[0][1] + d[1][2] - d[0][2]) / 2; c.len = (d[0][2] + d[1][2] - d[0][1]) / 2;
  // Root on the branch to the last language: walk down to it and turn the tree round.
  const out = L - 1; let ring = [a, b, c];
  for (;;) { const i = ring.findIndex((x) => x.members.includes(out)), t = ring[i]; if (!t.kids) { const others = ring.filter((_, j) => j !== i), inner = { members: others.flatMap((x) => x.members), len: t.len / 2, kids: others }; t.len /= 2; return { members: [...inner.members, out], len: 0, kids: [inner, t] }; } const others = ring.filter((_, j) => j !== i); ring = [{ members: others.flatMap((x) => x.members), len: t.len, kids: others }, ...t.kids]; }
}
const name = (members) => members.slice().sort((x, y) => x - y).join(',');
export function clades(tree, out = new Set()) { if (tree.kids) { out.add(name(tree.members)); tree.kids.forEach((q) => clades(q, out)); } return out; }
export const hasClade = (tree, members) => clades(tree).has(name(members));
export const grow = (s, how) => (how === 'nj' ? neighbour(s) : average(s));
/** In how many of `rounds` redrawn lists does each group of the tree come back? → Map from the group’s name to a share. */
export function support(rows, loans, how, rounds = 200) { const c = new Map(); for (let i = 1; i <= rounds; i++) for (const q of clades(grow(shares(redraw(rows, i), loans).s, how))) c.set(q, (c.get(q) ?? 0) + 1); return { of: (members) => (c.get(name(members)) ?? 0) / rounds }; }
export const WEST = [0, 1, 2]; // English, German, Dutch

/* 9.4, one fast language. The true tree is (((A, B), C), D): A and B part tau millennia ago, C at 3, D at 4.5. B, C and D lose words at RATE, A at m times RATE from its split on. */
export const RATE = 0.15, SPLIT_C = 3, SPLIT_D = 4.5;
export function expectedShares(m, tau) { const e = (x) => Math.exp(-RATE * x), a = m * tau, AB = e(a + tau), AC = e(a + SPLIT_C - tau + SPLIT_C), BC = e(2 * SPLIT_C), AD = e(a + SPLIT_D - tau + SPLIT_D), BD = e(2 * SPLIT_D); return [[1, AB, AC, AD], [AB, 1, BC, BD], [AC, BC, 1, BD], [AD, BD, BD, 1]]; }
/** A must lose words this many times as fast as B before B looks closer to C than to A. */
export const flip = (tau) => (2 * SPLIT_C) / tau - 1;
/** How often do lists of n words lead each method to the true pair A + B? A word kept nowhere on a path is never shared. */
export function trials(m, tau, n, rounds, seed = 1) {
  const r = rng(seed * 101 + n), e = (x) => Math.exp(-RATE * x), stem = SPLIT_C - tau, p = [e(m * tau), e(tau), e(stem), e(SPLIT_C), e(SPLIT_D - SPLIT_C), e(SPLIT_D)]; let u = 0, j = 0, first = null;
  for (let t = 0; t < rounds; t++) {
    const c = [0, 0, 0, 0, 0, 0]; // AB AC BC AD BD CD
    for (let i = 0; i < n; i++) { const a = r() < p[0], b = r() < p[1], ab = r() < p[2], x = r() < p[3], abc = r() < p[4], d = r() < p[5]; if (a && b) c[0]++; if (a && ab && x) c[1]++; if (b && ab && x) c[2]++; if (d && abc) { if (a && ab) c[3]++; if (b && ab) c[4]++; if (x) c[5]++; } }
    const q = c.map((x) => x / n), s = [[1, q[0], q[1], q[3]], [q[0], 1, q[2], q[4]], [q[1], q[2], 1, q[5]], [q[3], q[4], q[5], 1]]; first ??= s;
    if (q[0] > Math.max(q[1], q[2], q[3], q[4], q[5])) u++; if (hasClade(neighbour(s, n), [0, 1])) j++;
  }
  return { average: u / rounds, neighbour: j / rounds, first };
}

/* ── 9.5: two lists that drift apart ── */
/** For each of n words the moments (in units of 1/λ) at which language A and language B replace it. */
export function lifetimes(n, seed) { const r = rng(seed * 31 + 5); return Array.from({ length: n }, () => [-Math.log(1 - r()), -Math.log(1 - r())]); }
export function tally(life, r, t) { const x = -Math.log(r) * t; let a = 0, b = 0, both = 0; for (const [p, q] of life) { const i = p > x, j = q > x; a += i; b += j; both += i && j; } return { a, b, both, n: life.length }; }
/** Share in common when, besides, a differing word becomes common again: a fraction q of the differing words per millennium is taken over from the neighbour and not recognised as a loan. */
export function withContact(r, t, q) { const l = -2 * Math.log(r), m = -Math.log(1 - q), end = m / (l + m || 1); return end + (1 - end) * Math.exp(-(l + m) * t); }
export const contactFloor = (r, q) => { const l = -2 * Math.log(r), m = -Math.log(1 - q); return m / (l + m); };
/** Binomial probabilities for k = 0 … n. */
export function binomial(n, p) { if (p <= 0) return Array.from({ length: n + 1 }, (_, k) => (k ? 0 : 1)); if (p >= 1) return Array.from({ length: n + 1 }, (_, k) => (k === n ? 1 : 0)); const c = lgamma(n + 1); return Array.from({ length: n + 1 }, (_, k) => Math.exp(c - lgamma(k + 1) - lgamma(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p))); }
/** Long-run share of the 95% ranges that contain the true age. */
export function coverage(n, r, t, q) { const years = 1000 * t; return sum(binomial(n, withContact(r, t, q)), (w, k) => { const d = dated(k, n, r); return w > 1e-12 && d.lo <= years && years <= d.hi ? w : 0; }); }
export function drawPairs(n, r, t, q, count, seed) { const u = rng(seed * 17 + 3), p = withContact(r, t, q); return Array.from({ length: count }, () => { let k = 0; for (let i = 0; i < n; i++) k += u() < p; return { k, ...dated(k, n, r) }; }); }

/* ── 9.6: languages with a record ── */
/** Kept and compared words of one line; with drop = true the meanings whose word is now a known loan are left out. */
export function record(i, drop = false, vedic = 3150) { const [old, now, age, code] = TEN[i], c = (ch) => code.split(ch).length - 1, one = c('1'), zero = c('0'), k = c('k'), l = c('l'); return { i, old, now, years: old === 'Vedic' ? vedic : age, kept: one + (drop ? 0 : k), n: one + zero + (drop ? 0 : k + l), lost: zero + l, loans: l }; }
export const rateOf = (x) => (x.kept / x.n) ** (1000 / x.years);
/** One retention rate for all lines: the most likely r, the chi-squared sum and its tail probability. */
export function common(rows) {
  const slope = (r) => sum(rows, (x) => { const t = x.years / 1000, p = r ** t; return t * (x.kept - (x.n - x.kept) * (p / (1 - p))); }); let lo = 0.3, hi = 0.999; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (slope(m) > 0) lo = m; else hi = m; }
  const r = (lo + hi) / 2, c = misfit(rows, r); return { r, chi: c, d: rows.length - 1, p: chiTail(c, rows.length - 1) };
}
export const misfit = (rows, r) => sum(rows, (x) => { const p = r ** (x.years / 1000), e = x.n * p; return (x.kept - e) ** 2 / (e * (1 - p)); });
/** Age of the old text computed from the share kept: one line of descent, so without the factor 2. */
export function ageFrom(x, r) { const f = (c) => (c <= 0 ? Infinity : (1000 * Math.log(c)) / Math.log(r)), [lo, hi] = exact(x.kept, x.n); return { t: f(x.kept / x.n), lo: f(hi), hi: f(lo) }; }

export const NORSE_ROWS = NORSE.split('\n').map((line, i) => ({ gloss: TABLE[i].gloss, cells: line.split('|').map((c, j) => (!c ? null : j === 0 ? { form: c } : { form: c.slice(0, -1), kept: c.endsWith('+'), loan: c.endsWith('*') })) }));
export const norse = (l) => { const c = NORSE_ROWS.map((r) => r.cells[l]).filter(Boolean); return { kept: c.filter((x) => x.kept).length, n: c.length, loans: c.filter((x) => x.loan).length }; };

/* Words with their own pace. Half of the words lose at λ(1 − d), half at λ(1 + d). */
const FULL = TABLE.map((_, i) => i).filter((i) => TEN.every((p) => p[3][i] !== '.'));
export const WORD_SCORES = FULL.map((i) => ({ i, score: TEN.reduce((s, p) => s + ('1k'.includes(p[3][i]) ? 1 : 0), 0) }));
export const SCORES = Array.from({ length: 11 }, (_, k) => WORD_SCORES.filter((w) => w.score === k).length);
const pairShare = TEN.map((p) => sum(FULL, (i) => ('1k'.includes(p[3][i]) ? 1 : 0)) / FULL.length);
/** Loss x = λt that gives the mean share c when the two halves lose at (1 ∓ d) x. */
function loss(c, d) { let lo = 0, hi = 60; for (let i = 0; i < 60; i++) { const x = (lo + hi) / 2; if ((Math.exp(-x * (1 - d)) + Math.exp(-x * (1 + d))) / 2 > c) lo = x; else hi = x; } return (lo + hi) / 2; }
/** Expected number of meanings kept in 0 … 10 of the ten lines; every line keeps its own share. */
export function expectedScores(d) { const out = Array(11).fill(0); for (const s of [1 - d, 1 + d]) { let p = [1]; for (const c of pairShare) { const q = Math.exp(-loss(c, d) * s), z = Array(p.length + 1).fill(0); p.forEach((w, k) => { z[k] += w * (1 - q); z[k + 1] += w * q; }); p = z; } p.forEach((w, k) => { out[k] += (w * FULL.length) / 2; }); } return out; }
export const scoreLikelihood = (d) => { const e = expectedScores(d); return sum(SCORES, (n, k) => (n ? n * Math.log(e[k] / FULL.length) : 0)); };
/** Share of two living languages t millennia after the split when the words lose at λ(1 ∓ d), λ = −ln r. */
export const mixed = (r, d, t) => { const l = -2 * Math.log(r) * t; return (Math.exp(-l * (1 - d)) + Math.exp(-l * (1 + d))) / 2; };
/** One rate fitted at age t0, then used to read the age of a split t millennia old. */
export const readAge = (r, d, t0, t) => (t0 * Math.log(mixed(r, d, t))) / Math.log(mixed(r, d, t0));

/* ── 9.12: calibrate on one pair, date another ── */
export const pairName = (i) => `${LIVING[i][0]}–${LIVING[i][1]}`;
/** Counts over the first m meanings of the list. */
export function counted(code, m) { let k = 0, n = 0; for (let i = 0; i < m; i++) { const c = code[i]; if (c === '.') continue; n++; if (c === '1' || c === 'k') k++; } return { k, n }; }
/** t = T · ln c / (2 ln s): the known age times a ratio of logarithms, with a 95% range from both counts (normal range for ln t; the two counts treated as independent). Null while a count is empty or full. */
export function calibrated(cal, target, m = 170, vedic = 3150) {
  const a = counted(TEN[cal][3], m), b = counted(LIVING[target][2], m), T = TEN[cal][0] === 'Vedic' ? vedic : TEN[cal][2]; if (a.k === 0 || a.k === a.n || b.k === 0 || b.k === b.n) return { a, b, T, t: null };
  const s = a.k / a.n, c = b.k / b.n, t = (T * Math.log(c)) / (2 * Math.log(s)), v = (p, n) => (1 - p) / (p * n) / Math.log(p) ** 2, w = 1.96 * Math.sqrt(v(s, a.n) + v(c, b.n)); return { a, b, T, s, c, r: s ** (1000 / T), t, lo: t * Math.exp(-w), hi: t * Math.exp(w) };
}
/** Loss rates of the ten lines: mean, and the scatter as a fraction of the mean once the scatter from counting is taken off. */
export const SPREAD = (() => { const x = TEN.map((_, i) => { const q = record(i), c = q.kept / q.n, t = q.years / 1000; return { l: -Math.log(c) / t, v: (1 - c) / (c * q.n) / t ** 2 }; }), mean = sum(x, (q) => q.l) / x.length, scatter = sum(x, (q) => (q.l - mean) ** 2) / (x.length - 1), noise = sum(x, (q) => q.v) / x.length; return { mean, sd: Math.sqrt(scatter - noise), rel: Math.sqrt(scatter - noise) / mean }; })();
/** 95% error of a date as a fraction of the date, for n independent units of which the share c is left; rate = extra error of the rate (one standard deviation, as a fraction). */
export const relative = (c, n, rate = 0) => 1.96 * Math.sqrt((1 - c) / (c * n) / Math.log(c) ** 2 + rate * rate);
