// Models for MEDIA 1.9 (works that are lost), 1.10 (reading or school?) and 1.11 (Forgotten books).

/** Deterministic uniform numbers in [0, 1). */
export function random(seed) { let a = (seed ^ 0x9e3779b9) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
export const quantile = (sorted, q) => { const i = q * (sorted.length - 1), k = Math.floor(i); return sorted[k] + (i - k) * ((sorted[k + 1] ?? sorted[k]) - sorted[k]); };

/* ── the estimator ── */
/** Chao1: works seen S in n documents, f1 of them in one document, f2 in two. */
export const chao = (S, n, f1, f2) => (n < 1 ? 0 : S + ((n - 1) / n) * (f2 > 0 ? (f1 * f1) / (2 * f2) : (f1 * (f1 - 1)) / 2));
/** Works, documents, singles and pairs in a list of numbers of surviving copies. */
export function tally(counts) { let S = 0, n = 0, f1 = 0, f2 = 0; for (let i = 0; i < counts.length; i++) { const c = counts[i]; if (c > 0) { S++; n += c; if (c === 1) f1++; else if (c === 2) f2++; } } return { S, n, f1, f2, est: chao(S, n, f1, f2) }; }
/** 95% interval for the number of works (log-normal form, after Chao); null when it is not defined. */
export function interval(S, n, f1, f2) { if (!(f1 > 0 && f2 > 0)) return null; const r = f1 / f2, k = (n - 1) / n, v = f2 * ((k / 2) * r * r + k * k * r ** 3 + (k * k * r ** 4) / 4), f0 = (k * f1 * f1) / 2 / f2, K = Math.exp(1.96 * Math.sqrt(Math.log(1 + v / (f0 * f0)))); return [S + f0 / K, S + f0 * K]; }
/** Least number of documents that would show every work once: 2 f1 (1 + x) = exp(2 x f2 / f1), total n (1 + x). */
export function leastDocuments(n, f1, f2) { if (!(f1 > 0 && f2 > 0)) return NaN; const g = (x) => (2 * f2 * x) / f1 - Math.log(2 * f1 * (1 + x)); let lo = 0, hi = 1; while (g(hi) < 0) hi *= 2; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } return n * (1 + hi); }

/* ── how often works were copied: every law has mean m and at least one copy ── */
export const SHAPES = { same: null, even: Infinity, uneven: 1, wild: 0.2 };
/** Chances of 0, 1, 2, ... for a negative binomial with shape k (k = Infinity: Poisson) and mean mu. */
export function spread(k, mu, size) { const p = new Float64Array(size); p[0] = k === Infinity ? Math.exp(-mu) : (k / (k + mu)) ** k; for (let j = 0; j + 1 < size; j++) p[j + 1] = (p[j] * (k === Infinity ? mu : ((j + k) * mu) / (mu + k))) / (j + 1); return p; }
/** Chance that a work has j surviving copies when every copy survives with chance p. Thinning keeps the family: one sure copy, and the rest with mean (m - 1) p. */
export function survivors(kind, m, p) {
  if (kind === 'same') { const q = new Float64Array(m + 1); q[0] = (1 - p) ** m; if (p === 1) { q[m] = 1; return q; } for (let j = 0; j < m; j++) q[j + 1] = (q[j] * (m - j) * p) / ((j + 1) * (1 - p)); return q; }
  const mu = (m - 1) * p, k = SHAPES[kind], size = Math.ceil(mu + 12 * Math.sqrt(mu + (mu * mu) / k) + (k < 1 ? 60 * mu : 0) + 12), b = spread(k, mu, size), q = new Float64Array(size + 1);
  for (let j = 0; j <= size; j++) q[j] = (j < size ? (1 - p) * b[j] : 0) + (j ? p * b[j - 1] : 0); return q;
}
/** What the estimate tends to, as a share of the truth, when there are very many works. e: share of surviving copies filed as a work of its own. */
export function target(kind, m, p, e = 0) { const q = survivors(kind, m, p * (1 - e)), alone = m * p * e, f1 = q[1] + alone, seen = 1 - q[0] + alone; return { seen, f1, f2: q[2], est: seen + (f1 * f1) / (2 * q[2]), lost: q[0] }; }
/** Many simulated traditions of W works. Returns the sorted estimates. */
export function manyRuns(kind, m, p, e, runs, seed, W = 200) {
  const q = survivors(kind, m, p), cdf = new Float64Array(q.length), r = random(seed), out = new Float64Array(runs); let a = 0, seen = 0; for (let i = 0; i < q.length; i++) cdf[i] = a += q[i];
  for (let t = 0; t < runs; t++) { let S = 0, n = 0, f1 = 0, f2 = 0; for (let w = 0; w < W; w++) { const u = r() * a; let c = 0; while (c < cdf.length - 1 && cdf[c] <= u) c++; if (e > 0) { let alone = 0; for (let j = 0; j < c; j++) if (r() < e) alone++; n += alone; S += alone; f1 += alone; c -= alone; } if (c) { S++; n += c; if (c === 1) f1++; else if (c === 2) f2++; } } out[t] = chao(S, n, f1, f2); seen += S; }
  out.sort(); return { est: out, seen: seen / runs };
}

/** One tradition: W works, each with its copies; a copy keeps one number u and survives while u < p, so burning more never brings a copy back. */
export function tradition(kind, m, W, seed) {
  const r = random(seed), size = kind === 'same' ? 0 : 4000, law = size ? spread(SHAPES[kind], m - 1, size) : null, works = [];
  for (let w = 0; w < W; w++) { let u = r(), c = m; if (law) { c = 1; while (c < size && u >= law[c - 1]) { u -= law[c - 1]; c++; } } const own = random(seed * 7919 + w), us = new Float64Array(c); for (let j = 0; j < c; j++) us[j] = own(); works.push(us); }
  return works;
}
export const left = (works, p) => works.map((us) => { let c = 0; for (const u of us) if (u < p) c++; return c; });

/* ── whole libraries burn ── */
export const LIBS = 20;
/** A row of 200 works per library: number of copies there. Work w belongs to library floor(w / 10); a copy is at home with chance h, otherwise anywhere. */
export function shelves(kind, m, h, seed, W = 200) { const works = tradition(kind, m, W, seed), M = new Uint16Array(LIBS * W); works.forEach((us, w) => { const r = random(seed * 104729 + w), home = Math.floor((w * LIBS) / W); for (let j = 0; j < us.length; j++) { const a = r(), b = r(); M[(a < h ? home : Math.floor(b * LIBS)) * W + w]++; } }); return M; }
/** Libraries in the order in which they burn. */
export function order(seed) { const r = random(seed * 31 + 5), a = Array.from({ length: LIBS }, (_, i) => i); for (let i = LIBS - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function rescued(M, kept, W = 200) { const c = new Uint16Array(W); for (const l of kept) for (let w = 0; w < W; w++) c[w] += M[l * W + w]; return c; }
/** Median and 5–95% range of the estimate when `keep` of the 20 libraries survive. */
export function fireRuns(kind, m, h, keep, runs, seed) { const est = new Float64Array(runs); for (let t = 0; t < runs; t++) est[t] = tally(rescued(shelves(kind, m, h, seed + 17 * t), order(seed + 17 * t).slice(LIBS - keep))).est; est.sort(); return { mid: quantile(est, 0.5), lo: quantile(est, 0.05), hi: quantile(est, 0.95) }; }

/* ── 1.11: the real catalogue ── */
/** rows: [copies in library 1, 2, 3, elsewhere, number of works]; burnt: which of the three libraries are taken away. */
export function without(rows, burnt = []) { const c = []; for (const r of rows) { let k = r[3]; for (let i = 0; i < 3; i++) if (!burnt[i]) k += r[i]; for (let j = 0; j < r[4]; j++) c.push(k); } return c; }
/** One random loss: `keep` documents remain. */
export function thin(counts, keep, seed) { const r = random(seed), owner = []; counts.forEach((c, w) => { for (let j = 0; j < c; j++) owner.push(w); }); const out = new Uint16Array(counts.length), n = owner.length; for (let i = 0; i < keep; i++) { const j = i + Math.floor(r() * (n - i)); [owner[i], owner[j]] = [owner[j], owner[i]]; out[owner[i]]++; } return out; }
export function thinRuns(counts, keep, runs, seed) { const est = new Float64Array(runs); for (let t = 0; t < runs; t++) est[t] = tally(thin(counts, keep, seed + t)).est; est.sort(); return { mid: quantile(est, 0.5), lo: quantile(est, 0.05), hi: quantile(est, 0.95) }; }
/** Expected numbers of works in 0, 1 and 2 documents after `keep` of n documents were drawn at random without replacement, and the estimate from them. */
export function expected(counts, keep) {
  const n = counts.reduce((a, b) => a + b, 0), by = new Map(); for (const c of counts) by.set(c, (by.get(c) ?? 0) + 1); let f0 = 0, f1 = 0, f2 = 0;
  for (const [j, w] of by) { let p0 = 1; for (let i = 0; i < j; i++) p0 *= Math.max(0, n - keep - i) / (n - i); // P(0); P(1) and P(2) in the same way
    const pk = (k) => { if (k > j || k > keep || j - k > n - keep) return 0; let p = 1; for (let i = 0; i < k; i++) p *= (keep - i) / (n - i); for (let i = 0; i < j - k; i++) p *= (n - keep - i) / (n - k - i); return p * (k === 1 ? j : (j * (j - 1)) / 2); }; f0 += w * p0; f1 += w * pk(1); f2 += w * pk(2); }
  const S = counts.length - f0; return { S, f1, f2, est: f2 > 0 ? S + ((keep - 1) / keep) * ((f1 * f1) / (2 * f2)) : S };
}

/* ── 1.10: reading or school? (invented scores) ── */
export const BASE = 30, SD = 12;
/** Three groups of `n` people: neither; the script but no school; school and reading. */
export function groups(school, reading, ahead, n, seed) { const r = random(seed), draw = (mean) => Array.from({ length: n }, () => mean + SD * normal(r)); return [draw(BASE), draw(BASE + reading + ahead), draw(BASE + school + reading)]; }
/** Difference b − a of two groups with its 95% range (known spread not assumed). */
export function gap(a, b) { const m = (x) => x.reduce((p, q) => p + q, 0) / x.length, s = (x) => { const u = m(x); return x.reduce((p, q) => p + (q - u) ** 2, 0) / (x.length - 1); }, d = m(b) - m(a), e = 1.96 * Math.sqrt(s(a) / a.length + s(b) / b.length); return { d, lo: d - e, hi: d + e, a: m(a), b: m(b) }; }
