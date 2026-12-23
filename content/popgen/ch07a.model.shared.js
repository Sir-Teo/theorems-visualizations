// Models of POPGEN 7.1–7.5. One life cycle in the whole file: gametes migrate (infinite pools), then 2N of them are drawn for the N adults of each deme.
// m: share of a deme's gametes that comes from outside. "gametes" = identities just after migration; "adults" = after the draw.
import { binom, binomPmf } from './ch02.shared.js';
import { ALLELES, DIGITS, GENES, RATIO, SITES } from './ch07.data.shared.js';
import { rng } from '../../assets/js/viz/math.js';
export { rng, binom, binomPmf };
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const mean = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
export const quantile = (sorted, q) => { const k = (sorted.length - 1) * q, i = Math.floor(k), f = k - i; if (!f) return sorted[i]; const a = sorted[i], b = sorted[i + 1]; return a === b ? a : a + f * (b - a); };

/* ── 7.1: three levels of heterozygosity ── */
/** F-statistics from the three levels; NaN where there is no variation to share out. */
export const threeF = ({ HI, HS, HT }) => ({ HI, HS, HT, FIS: 1 - HI / HS, FST: 1 - HS / HT, FIT: 1 - HI / HT });
/** One locus. pops: arrays of genotypes [a, b], alleles numbered 0..k−1. Plug-in: sample frequencies as they stand, every deme with the same weight (Nei). */
export function plugIn(pops, k) {
  let HI = 0, HS = 0; const bar = new Float64Array(k), r = pops.length;
  for (const g of pops) { const p = new Float64Array(k); let het = 0; for (const [a, b] of g) { p[a]++; p[b]++; if (a !== b) het++; } let s = 0; for (let j = 0; j < k; j++) { p[j] /= 2 * g.length; s += p[j] ** 2; bar[j] += p[j] / r; } HI += het / g.length / r; HS += (1 - s) / r; }
  let t = 0; for (const x of bar) t += x * x; return { HI, HS, HT: 1 - t };
}
/** One locus after Weir & Cockerham: variance components a (among demes), b (among individuals in demes), c (inside individuals), summed over alleles. Same scale: HI = c, HS = b + c, HT = a + b + c. */
export function components(pops, k) {
  const r = pops.length, n = pops.map((g) => g.length), all = n.reduce((s, x) => s + x, 0), nb = all / r, nc = (all - n.reduce((s, x) => s + x * x, 0) / all) / (r - 1); let A = 0, B = 0, C = 0;
  const p = pops.map(() => new Float64Array(k)), h = pops.map(() => new Float64Array(k));
  pops.forEach((g, i) => { for (const [a, b] of g) { p[i][a] += 0.5; p[i][b] += 0.5; if (a !== b) { h[i][a]++; h[i][b]++; } } });
  for (let j = 0; j < k; j++) {
    let pb = 0, hb = 0, s2 = 0; for (let i = 0; i < r; i++) { pb += p[i][j] / all; hb += h[i][j] / all; } for (let i = 0; i < r; i++) s2 += (n[i] * (p[i][j] / n[i] - pb) ** 2) / ((r - 1) * nb);
    const q = pb * (1 - pb); A += (nb / nc) * (s2 - (q - ((r - 1) / r) * s2 - hb / 4) / (nb - 1)); B += (nb / (nb - 1)) * (q - ((r - 1) / r) * s2 - ((2 * nb - 1) / (4 * nb)) * hb); C += hb / 2;
  }
  return { HI: C, HS: B + C, HT: A + B + C };
}
/** The newts: genotypes of a locus, site by site; `least` leaves out sites with fewer animals. */
export function newtSites(locus, least = 1) { const s = GENES[locus], out = []; let i = 0; SITES.forEach((n, site) => { const g = []; for (let j = 0; j < n; j++, i++) g.push([DIGITS.indexOf(s[2 * i]), DIGITS.indexOf(s[2 * i + 1])]); if (n >= least) out.push(Object.assign(g, { site: site + 1 })); }); return out; }
/** Several loci: numerators and denominators averaged first (ratio of averages). */
export const pool = (list) => { const m = (k) => mean(list.map((x) => x[k])); return { HI: m('HI'), HS: m('HS'), HT: m('HT') }; };
export function newts(least = 1) { const loci = ALLELES.map((a, l) => { const pops = newtSites(l, least); return { plug: plugIn(pops, a.length), wc: components(pops, a.length) }; }); return { loci, plug: pool(loci.map((x) => x.plug)), wc: pool(loci.map((x) => x.wc)) }; }
/** Two alleles, equally common in the pool; demes drawn from the Beta law with the wanted F_ST; share f of the animals has two copies of one gene. */
export const trueLevels = (Fst, f) => ({ HI: (1 - f) * (1 - Fst) * 0.5, HS: (1 - Fst) * 0.5, HT: 0.5 });
export const demesOf = (r, Fst, d = 4) => Array.from({ length: d }, () => { if (Fst <= 0) return 0.5; const a = (0.5 * (1 - Fst)) / Fst, x = gammaDraw(r, a), y = gammaDraw(r, a); return x + y > 0 ? x / (x + y) : r() < 0.5 ? 0 : 1; });
export const sampleDemes = (r, ps, f, n) => ps.map((p) => Array.from({ length: n }, () => { const a = r() < p ? 0 : 1; return [a, r() < f ? a : r() < p ? 0 : 1]; }));
/** Many independent genes in the same kind of study: F_ST of each gene (left out if nothing varies in its sample) and the pooled value (ratio of averages), for both estimators. */
export function manyGenes(Fst, f, n, genes, seed) { const r = rng(seed), out = { plug: [], wc: [] }, all = { plug: [], wc: [] }; for (let i = 0; i < genes; i++) { const g = sampleDemes(r, demesOf(r, Fst), f, n), a = plugIn(g, 2), b = components(g, 2); all.plug.push(a); all.wc.push(b); if (a.HT > 0) { out.plug.push(1 - a.HS / a.HT); out.wc.push(1 - b.HS / b.HT); } } return { ...out, pooled: { plug: threeF(pool(all.plug)).FST, wc: threeF(pool(all.wc)).FST } }; }
/** Made-up demes: each has k equally common alleles of its own (share 1 − w) and k that all demes have in common (share w). */
export function madeUp(d, k, w) { const own = (1 - w) ** 2 / k, both = (w * w) / k, HS = 1 - own - both, HT = 1 - own / d - both; return { HS, HT, GST: HT > 1e-12 ? (own * (1 - 1 / d)) / HT : NaN, D: (own * (1 - 1 / d) * d) / ((own + both) * (d - 1)) }; }
/** Jost's D from the two levels and the number of demes. */
export const jostD = (HS, HT, d) => (((HT - HS) / (1 - HS)) * d) / (d - 1);

/* ── 7.2: demes tied to a pool ── */
/** n demes, all at p0 at first. The pool of a deme is the mean of the other n − 1 demes, or a source that never changes. Returns frequencies [generation][deme] and the means. */
export function archipelago({ N, m, n, p0 = 0.5, T, seed, fixed = false }) {
  const r = rng(seed), c = 2 * N, F = [new Float64Array(n).fill(Math.round(c * p0) / c)], bar = [F[0][0]];
  for (let t = 1; t <= T; t++) { const old = F[t - 1], sum = bar[t - 1] * n, now = new Float64Array(n); for (let i = 0; i < n; i++) { const pool = fixed ? p0 : (sum - old[i]) / (n - 1); now[i] = binom(r, c, clamp((1 - m) * old[i] + m * pool, 0, 1)) / c; } F.push(now); bar.push(mean(now)); }
  return { F, bar };
}
export const spreadOf = (row) => { const b = mean(row); return { mean: b, var: mean(Array.from(row, (x) => (x - b) ** 2)), FST: b > 0 && b < 1 ? mean(Array.from(row, (x) => (x - b) ** 2)) / (b * (1 - b)) : NaN }; };
/** Exact expected heterozygosity in this archipelago: (within, between) after t generations, both 1 at the start (share of the first value). Two different genes of one deme: within. Gametes. */
export function islandMatrix(N, m, n) { const a = (1 - m) ** 2 + (m * m) / (n - 1), c = (2 * (1 - m) * m) / (n - 1) + (m * m * (n - 2)) / (n - 1) ** 2, s = 1 - 1 / (2 * N); return [[a * s, 1 - a], [c * s, 1 - c]]; }
export function twoClocks(N, m, n) {
  const [[a, b], [c, d]] = islandMatrix(N, m, n), half = (a + d) / 2, root = Math.sqrt(((a - d) / 2) ** 2 + b * c), big = half + root, small = half - root;
  // loss of the slow part without cancellation: (1 − a)(1 − d) − bc over 1 − small
  const loss = ((1 - a) * (1 - d) - b * c) / (1 - small), at = (t) => { const P = Math.exp(t * Math.log1p(-loss)), Q = small === 0 ? (t === 0 ? 1 : 0) : small ** t, w = big - small, u = (a + b - small) / w, x = (c + d - small) / w, HW = u * P + (1 - u) * Q, HB = x * P + (1 - x) * Q, HT = (HW + (n - 1) * HB) / n; return { HS: HW, HT, GST: 1 - HW / HT }; };
  return { loss, fast: 1 - small, at };
}

/* ── 7.3 and 7.4: balance ── */
export const curve = (Nm) => 1 / (1 + 4 * Nm);
/** Balance in one island model with a pool that never changes (infinitely many demes): identity of two genes of a deme. */
export function balance(N, m, stage = 'adults') { const k = (1 - m) ** 2, F = k / (2 * N - (2 * N - 1) * k); return stage === 'adults' ? 1 / (2 * N) + (1 - 1 / (2 * N)) * F : F; }
/** The same with n demes (n = Infinity allowed) and mutation u to ever new alleles. */
export function balanceFinite(N, m, n, u, stage = 'adults') {
  const g = (1 - u) ** 2, s = 1 - 1 / (2 * N); let FW, FB, share;
  if (n === Infinity) { const k = (1 - m) ** 2 * g; FW = k / (2 * N) / (1 - k * s); FB = 0; share = 0; } else {
    const [[a, b], [c, d]] = islandMatrix(N, m, n), A = a * g, B = b * g, C = c * g, E = d * g, a0 = (a / s) * g / (2 * N), c0 = (c / s) * g / (2 * N), det = (1 - A) * (1 - E) - B * C; FW = (a0 * (1 - E) + B * c0) / det; FB = (c0 * (1 - A) + C * a0) / det; share = 1 / n;
  }
  if (stage === 'adults') FW = 1 / (2 * N) + s * FW; const FT = share * FW + (1 - share) * FB; return { HS: 1 - FW, HT: 1 - FT, FST: (FW - FT) / (1 - FT), D: ((FW - FB) / FW) || 0 };
}
/** The published approximation for n demes and mutation (Jost and others 2018). */
export const finiteCurve = (N, m, n, u) => { const q = n === Infinity ? 1 : n / (n - 1); return 1 / (q * q * 4 * N * m + q * 4 * N * u + 1); };
/** Identity after t generations from F0 (fixed pool). */
export const approach = (N, m, F0, t, stage = 'adults') => { const F = balance(N, m, stage); return F + (F0 - F) * ((1 - m) ** 2 * (1 - 1 / (2 * N))) ** t; };
/** Run demes tied to a fixed pool of frequency p0; every deme starts there. Returns the measured F_ST = variance / p0(1 − p0) among adults and just after migration, one value per generation. */
export function runDemes({ N, m, demes, T, seed, p0 = 0.5 }) {
  const r = rng(seed), c = 2 * N, k = new Float64Array(demes).fill(p0), adults = new Float64Array(T + 1), gametes = new Float64Array(T + 1), pq = p0 * (1 - p0);
  for (let t = 1; t <= T; t++) { let s = 0, g = 0; for (let i = 0; i < demes; i++) { const x = (1 - m) * k[i] + m * p0; g += (x - p0) ** 2; k[i] = binom(r, c, x) / c; s += (k[i] - p0) ** 2; } gametes[t] = g / demes / pq; adults[t] = s / demes / pq; }
  return { adults, gametes, last: k };
}
/** Weir & Cockerham's F_ST for gene copies (no genotypes): x copies of an allele among c in each of d demes, list over loci pooled. */
export function geneFst(rows, c) { let num = 0, den = 0; for (const x of rows) { const d = x.length; let s = 0; for (const k of x) s += k; const b = s / (d * c); let msp = 0, msg = 0; for (const k of x) { const p = k / c; msp += (c * (p - b) ** 2) / (d - 1); msg += (c * p * (1 - p)) / (d * (c - 1)); } num += msp - msg; den += msp + (c - 1) * msg; } return den > 0 ? num / den : NaN; }
const gammaDraw = (r, a) => { if (a < 1) return gammaDraw(r, a + 1) * (1 - r()) ** (1 / a); const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = r.normal(), t = (1 + c * x) ** 3; if (t > 0 && Math.log(1 - r()) < 0.5 * x * x + d - d * t + d * Math.log(t)) return d * t; } };
/** Studies: L genes with two alleles (pool frequency 1/2), d demes in balance (Beta law), n animals each. Returns the F_ST of every study. */
export function studies({ Nm, L, d, n, runs, seed }) { const r = rng(seed), a = 2 * Nm, out = new Float64Array(runs); for (let i = 0; i < runs; i++) { const rows = []; for (let l = 0; l < L; l++) { const x = new Float64Array(d); for (let j = 0; j < d; j++) { const u = gammaDraw(r, a), w = gammaDraw(r, a); x[j] = binom(r, 2 * n, u / (u + w)); } rows.push(x); } out[i] = geneFst(rows, 2 * n); } return out; }
/** Nm read off the curve; Infinity when F_ST is not above zero. */
export const readNm = (F) => (F > 0 ? (1 / F - 1) / 4 : Infinity);

/** Exact stationary law of one deme with a fixed pool: chance of k = 0..2N copies. State reduction (Grassmann, Taksar & Heyman), without subtractions; steps rarer than about 1e-13 are left out. */
export function stationary(N, m, p) {
  const c = 2 * N, lo = new Int32Array(c + 1), P = [];
  for (let k = 0; k <= c; k++) {
    const x = (1 - m) * (k / c) + m * p, mode = Math.min(c, Math.floor((c + 1) * x)), top = binomPmf(c, mode, x), odds = x / (1 - x); let a = mode, b = mode, q = top; const left = [], right = [top];
    while (a > 0) { q *= a / (c - a + 1) / odds; if (q < 1e-13) break; a--; left.push(q); } q = top; while (b < c) { q *= ((c - b) / (b + 1)) * odds; if (q < 1e-13) break; b++; right.push(q); }
    if (a >= k && k > 0) a = k - 1; lo[k] = a; const row = new Float64Array(Math.max(b, k) - a + 1); left.forEach((z, i) => { if (mode - 1 - i >= a) row[mode - 1 - i - a] = z; }); right.forEach((z, i) => { row[mode + i - a] = z; }); P.push(row);
  }
  const s = new Float64Array(c + 1), reach = new Int32Array(c + 1); // reach[k]: first row that can step to k from below
  for (let k = c; k > 0; k--) { const row = P[k], a = lo[k]; let S = 0; for (let j = a; j < k; j++) S += row[j - a]; s[k] = S; let i = k - 1; for (; i >= 0; i--) { const w = P[i], ai = lo[i], to = k - ai; if (to >= w.length || w[to] === 0) { if (to >= w.length) break; continue; } const f = (w[to] /= S); let R = w; if (a < ai) { R = new Float64Array(w.length + ai - a); R.set(w, ai - a); P[i] = R; lo[i] = a; } const o = lo[i]; for (let j = a; j < k; j++) R[j - o] += f * row[j - a]; } reach[k] = i + 1; }
  const x = new Float64Array(c + 1); x[0] = 1; let sum = 1; for (let k = 1; k <= c; k++) { let v = 0; for (let i = reach[k]; i < k; i++) { const to = k - lo[i]; if (to < P[i].length) v += x[i] * P[i][to]; } x[k] = v; sum += v; } for (let k = 0; k <= c; k++) x[k] /= sum; return x;
}
export const lawFst = (x, p) => { const c = x.length - 1; let v = 0; x.forEach((q, k) => { v += q * (k / c - p) ** 2; }); return v / (p * (1 - p)); };
/** Draws from a law on 0..c. */
export function drawFrom(x, count, seed) { const r = rng(seed); return Array.from({ length: count }, () => { let u = r(), k = 0; while (k < x.length - 1 && (u -= x[k]) > 0) k++; return k; }); }

/* ── 7.5: stepping stones ── */
/** Expected identity of two genes k demes apart on a ring of d demes, t generations after all genes of a gene pair were unlike (no mutation). `far`: migrants come from any other deme instead of the two neighbours. Returns rows for the times asked. */
export function ringIdentity(N, m, d, times, far = false) {
  let f = new Float64Array(d); const out = [], T = Math.max(...times), s = 1 / (2 * N), step = (x) => { const y = new Float64Array(d); if (far) { let S = 0; for (const z of x) S += z; for (let k = 0; k < d; k++) y[k] = (1 - m) * x[k] + (m * (S - x[k])) / (d - 1); } else for (let k = 0; k < d; k++) y[k] = (1 - m) * x[k] + (m / 2) * (x[k ? k - 1 : d - 1] + x[k < d - 1 ? k + 1 : 0]); return y; };
  for (let t = 0; t <= T; t++) { if (times.includes(t)) out[times.indexOf(t)] = f.slice(); const g = f.slice(); g[0] += (1 - g[0]) * s; f = step(step(g)); } return out;
}
/** The same on a square torus of L × L demes, m/4 to each of the four neighbours. */
export function torusIdentity(N, m, L, T, far = false) {
  let f = new Float64Array(L * L); const s = 1 / (2 * N), n = L * L, step = (x) => { const y = new Float64Array(n); if (far) { let S = 0; for (const z of x) S += z; for (let k = 0; k < n; k++) y[k] = (1 - m) * x[k] + (m * (S - x[k])) / (n - 1); return y; } for (let j = 0; j < L; j++) { const u = (j ? j - 1 : L - 1) * L, d = (j < L - 1 ? j + 1 : 0) * L, o = j * L; for (let i = 0; i < L; i++) y[o + i] = (1 - m) * x[o + i] + (m / 4) * (x[u + i] + x[d + i] + x[o + (i ? i - 1 : L - 1)] + x[o + (i < L - 1 ? i + 1 : 0)]); } return y; };
  for (let t = 0; t < T; t++) { f[0] += (1 - f[0]) * s; f = step(step(f)); } return f;
}
/** F_ST/(1 − F_ST) of a pair, from identities inside and between demes. */
export const ratio = (f, k) => (f[0] - f[k]) / (1 - f[0]);
/** One simulated gene on the ring (rows: generations) or on the torus (last state only). */
export function ringGene({ N, m, d, T, seed, p0 = 0.5, far = false }) { const r = rng(seed), c = 2 * N, F = new Float32Array((T + 1) * d).fill(p0); for (let t = 1; t <= T; t++) { const o = (t - 1) * d; let S = 0; if (far) for (let i = 0; i < d; i++) S += F[o + i]; for (let i = 0; i < d; i++) { const x = F[o + i], from = far ? (S - x) / (d - 1) : (F[o + (i ? i - 1 : d - 1)] + F[o + (i < d - 1 ? i + 1 : 0)]) / 2; F[o + d + i] = binom(r, c, clamp((1 - m) * x + m * from, 0, 1)) / c; } } return F; }
export function torusGene({ N, m, L, T, seed, p0 = 0.5, far = false }) { const r = rng(seed), c = 2 * N, n = L * L; let f = new Float64Array(n).fill(p0); for (let t = 0; t < T; t++) { const y = new Float64Array(n); let S = 0; if (far) for (const x of f) S += x; for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) { const o = j * L + i, x = f[o], from = far ? (S - x) / (n - 1) : (f[(j ? j - 1 : L - 1) * L + i] + f[(j < L - 1 ? j + 1 : 0) * L + i] + f[j * L + (i ? i - 1 : L - 1)] + f[j * L + (i < L - 1 ? i + 1 : 0)]) / 4; y[o] = binom(r, c, clamp((1 - m) * x + m * from, 0, 1)) / c; } f = y; } return f; }
/** Pairs of the snail samples: distance in metres and F_ST/(1 − F_ST); `order` puts sample order[i] at place i. */
export function snailLine(at, order) { let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0, n = 0; const pts = [], v = (i, j) => RATIO[(Math.max(i, j) * (Math.max(i, j) - 1)) / 2 + Math.min(i, j)] / 1e5; for (let i = 0; i < at.length; i++) for (let j = 0; j < i; j++) { const x = at[i] - at[j], y = v(order[i], order[j]); pts.push([x, y]); sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; n++; } const cx = sxx - (sx * sx) / n, cy = syy - (sy * sy) / n, cxy = sxy - (sx * sy) / n; return { pts, slope: cxy / cx, icept: (sy - (cxy / cx) * sx) / n, r: cxy / Math.sqrt(cx * cy) }; }
/** Slopes of `count` shuffled shores (only the sum of products changes when the places are shuffled). */
export function shuffles(at, count, seed) {
  const r = rng(seed), n = at.length, id = at.map((_, i) => i), out = new Float64Array(count), V = new Float64Array(n * n); let sx = 0, sy = 0, sxx = 0, k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const x = at[i] - at[j], y = RATIO[k++] / 1e5; V[i * n + j] = V[j * n + i] = y; sx += x; sy += y; sxx += x * x; }
  for (let q = 0; q < count; q++) { for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), e = id[i]; id[i] = id[j]; id[j] = e; } let s = 0; for (let i = 0; i < n; i++) { const o = id[i] * n; for (let j = 0; j < i; j++) s += (at[i] - at[j]) * V[o + id[j]]; } out[q] = (s - (sx * sy) / k) / (sxx - (sx * sx) / k); }
  return out;
}
