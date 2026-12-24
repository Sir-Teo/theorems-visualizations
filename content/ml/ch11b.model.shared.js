// Models for UML 11.2c, 11.2d and 11.2e: three parts of one data set, a public score, the interval learner with a true split, and exact learning curves.

/** Whole random numbers of 32 bits (mulberry32), so that every picture and test can be repeated. */
export function bits32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; }; }
/** Half-width of Theorem 11.1 (r = 1) and 11.2 (r candidates) for a loss in [0, 1]. */
export const halfWidth = (n, r = 1, delta = 0.05) => Math.sqrt(Math.log((2 * r) / delta) / (2 * n));

/* ── 11.2c: one data set, three parts ──
   An example has 40 yes/no features. Feature j agrees with the label with chance AGREE[j], independently of the others.
   Candidate c is the vote of the 2c + 1 features that look best on the training part, each turned the way it looked there. */
export const FEATURES = 40, AGREE = Array.from({ length: FEATURES }, (_, j) => [0.7, 0.68, 0.66, 0.64, 0.62, 0.6][j] ?? 0.5), MAXN = 200, REPEATS = 300, CANDIDATES = 20;
let tables = null;
/** agree[rep * MAXN * 40 + i * 40 + j] = 1 when feature j of example i agrees with its label. Made once. */
export function worlds() { if (tables) return tables; const g = bits32(20), a = new Uint8Array(REPEATS * MAXN * FEATURES), cut = AGREE.slice(0, 6).map((q) => q * 2 ** 32); for (let k = 0, i = 0; i < REPEATS * MAXN; i++) { for (let j = 0; j < 6; j++) a[k++] = g() < cut[j] ? 1 : 0; for (let j = 6; j < FEATURES; j += 17) { const w = g(); for (let b = 0; b < 17; b++) a[k++] = (w >>> b) & 1; } } tables = a; return a; }
/** Chance that fewer than half of k independent voters are right, after each new pair: exact, by adding one voter at a time. */
export function voteRisks(p, count) { const w = new Float64Array(2 * count + 1), out = []; w[0] = 1; for (let k = 1; k <= 2 * count - 1; k++) { const q = p[k - 1]; for (let s = k; s > 0; s--) w[s] = w[s] * (1 - q) + w[s - 1] * q; w[0] *= 1 - q; if (k % 2) { let e = 0; for (let s = 0; s <= (k - 1) / 2; s++) e += w[s]; out.push(e); } } return out; }
/** One repeat: errors of all candidates on the three parts, and their exact true errors. */
export function trial(rep, n1, n2, n3, r) {
  const a = worlds(), base = rep * MAXN * FEATURES, good = new Int32Array(FEATURES); for (let i = 0; i < n1; i++) for (let j = 0, k = base + i * FEATURES; j < FEATURES; j++) good[j] += a[k + j];
  const order = Array.from(good, (_, j) => j).sort((p, q) => Math.abs(2 * good[q] - n1) - Math.abs(2 * good[p] - n1) || p - q), turn = order.map((j) => 2 * good[j] < n1), K = 2 * r - 1, wrong = [new Int32Array(r), new Int32Array(r), new Int32Array(r)];
  for (let i = 0; i < n1 + n2 + n3; i++) { const part = wrong[i < n1 ? 0 : i < n1 + n2 ? 1 : 2], k0 = base + i * FEATURES; let s = 0; for (let k = 0; k < K; k++) { s += (a[k0 + order[k]] ^ turn[k]) ? 1 : -1; if (!(k & 1) && s < 0) part[k >> 1]++; } }
  return { order, turn, risk: voteRisks(order.map((j, k) => (turn[k] ? 1 - AGREE[j] : AGREE[j])), r), err: wrong.map((w, p) => Array.from(w, (x) => x / [n1, n2, n3][p])) };
}
export const argmin = (a) => { let b = 0; for (let i = 1; i < a.length; i++) if (a[i] < a[b]) b = i; return b; };
/** All repeats. `by`: 0, 1, 2 = the part that chooses. Returns for each part the list (shown error − true error) of the winner. */
export function repeats(n1, n2, n3, r, by) { const gap = [0, 1, 2].map(() => new Float64Array(REPEATS)); let risk = 0, best = 0; for (let t = 0; t < REPEATS; t++) { const q = trial(t, n1, n2, n3, r), c = argmin(q.err[by]); for (let p = 0; p < 3; p++) gap[p][t] = q.err[p][c] - q.risk[c]; risk += q.risk[c]; best += Math.min(...q.risk); } return { gap, risk: risk / REPEATS, best: best / REPEATS, stats: gap.map(meanSe) }; }
export function meanSe(x) { let m = 0, s = 0; for (const q of x) m += q; m /= x.length; for (const q of x) s += (q - m) ** 2; return { mean: m, se: Math.sqrt(s / (x.length - 1) / x.length) }; }

/* ── 11.2c: a public score on pure noise (Blum and Hardt 2015, section 5) ── */
/** K random answer sheets for n public and n sealed coin labels. right[k] packs, bit by bit, where sheet k is right (public first). */
export function sheets(seed, n, K = 1000) {
  const g = bits32(seed), N = 2 * n, words = Math.ceil(N / 32), w = new Uint32Array(K * words), tally = new Int16Array(N), coin = new Uint8Array(N); for (let i = 0; i < N; i++) coin[i] = g() >>> 31;
  const score = new Float64Array(K + 1), sealedOf = new Float64Array(K + 1), best = new Float64Array(K + 1), bestAt = new Int32Array(K + 1), pub = new Float64Array(K + 1), sea = new Float64Array(K + 1); best[0] = 1;
  for (let k = 1; k <= K; k++) { const o = (k - 1) * words; for (let q = 0; q < words; q++) w[o + q] = g(); let a = 0, b = 0; for (let i = 0; i < N; i++) if (!((w[o + (i >> 5)] >>> (i & 31)) & 1)) { if (i < n) a++; else b++; } score[k] = a / n; sealedOf[k] = b / n; const keep = 2 * a <= n;
    best[k] = best[k - 1]; bestAt[k] = bestAt[k - 1]; if (score[k] < best[k]) { best[k] = score[k]; bestAt[k] = k; }
    if (keep) { let e = 0, f = 0; for (let i = 0; i < N; i++) { tally[i] += (w[o + (i >> 5)] >>> (i & 31)) & 1 ? 1 : -1; if (tally[i] < 0 || (tally[i] === 0 && !coin[i])) { if (i < n) e++; else f++; } } pub[k] = e / n; sea[k] = f / n; } else if (k === 1) { let e = 0, f = 0; for (let i = 0; i < N; i++) if (!coin[i]) { if (i < n) e++; else f++; } pub[k] = e / n; sea[k] = f / n; } else { pub[k] = pub[k - 1]; sea[k] = sea[k - 1]; } }
  return { n, K, words, w, coin, score, sealedOf, best, bestAt, pub, sea };
}
/** Which of the 2n answers are right after k sheets: the majority of the sheets kept, or the best single sheet. */
export function answers(S, k, how) { const { n, words, w, coin } = S, N = 2 * n, out = new Uint8Array(N), bit = (q, i) => (w[(q - 1) * words + (i >> 5)] >>> (i & 31)) & 1; if (how === 'best') { for (let i = 0; i < N; i++) out[i] = bit(S.bestAt[k], i); return out; } const t = new Int16Array(N); let kept = 0; for (let q = 1; q <= k; q++) if (2 * S.score[q] <= 1) { kept++; for (let i = 0; i < N; i++) t[i] += bit(q, i) ? 1 : -1; } for (let i = 0; i < N; i++) out[i] = t[i] > 0 || (t[i] === 0 && coin[i]) ? 1 : 0; return Object.assign(out, { kept }); }

/** Pairs [i, j] of models whose order is strict on both test sets and differs. rows: [name, old, new]. */
export function swaps(rows) { const out = []; for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) if ((rows[i].rankOld - rows[j].rankOld) * (rows[i].rankNew - rows[j].rankNew) < 0) out.push([i, j]); return out; }

/* ── 11.2d: rules on [0, 1] with at most d changes; the truth has s equal pieces with labels 0, 1, 0, ... and each label is turned with chance eta ── */
export const truth = (x, s) => Math.min(s - 1, Math.floor(x * s)) & 1;
/** A second random number that belongs to a place, so that sorting the places keeps its label. */
const scramble = (b) => { let t = (b ^ 0x5bd1e995) >>> 0; t = Math.imul(t ^ (t >>> 16), 0x85ebca6b); t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35); return (t ^ (t >>> 16)) >>> 0; };
const PLACES = new Map(); function places(seed, m) { const k = `${seed}/${m}`; if (!PLACES.has(k)) { const g = bits32(seed), x = new Float64Array(m); for (let i = 0; i < m; i++) x[i] = g() / 2 ** 32; if (PLACES.size > 400) PLACES.clear(); PLACES.set(k, x.sort()); } return PLACES.get(k); }
/** m examples; a larger m only adds examples, and another eta uses the same draws. */
export function draw(seed, m, s, eta) { const x = places(seed, m), y = new Uint8Array(m), cut = eta * 2 ** 32; for (let i = 0; i < m; i++) y[i] = truth(x[i], s) ^ (scramble(x[i] * 2 ** 32) < cut ? 1 : 0); return { x, y }; }
const rule = (x, h) => { const cuts = []; for (let i = 1; i < h.length; i++) if (h[i] !== h[i - 1]) cuts.push((x[i] + x[i - 1]) / 2); return { first: h[0], cuts }; };
/** Exact minimiser of the training error over rules with at most d changes (dynamic programme over the sorted examples). */
export function erm({ x, y }, d) {
  const m = y.length, ends = [0]; for (let i = 1; i < m; i++) if (y[i] !== y[i - 1]) ends.push(i); const B = ends.length, D = Math.min(d, B - 1), W = 2 * D + 2, c = new Int32Array(W), from = new Uint8Array(B * W); ends.push(m); // runs of equal labels: a best rule never cuts inside one
  for (let r = 0; r < B; r++) { const o = r * W, one = y[ends[r]], len = ends[r + 1] - ends[r], w0 = one ? len : 0, w1 = one ? 0 : len; for (let k = r ? D : -1; k >= 0; k--) { let a = c[2 * k], b = c[2 * k + 1]; if (k) { const p = c[2 * k - 2], q = c[2 * k - 1]; if (q < a) { a = q; from[o + 2 * k] = 1; } if (p < b) { b = p; from[o + 2 * k + 1] = 1; } } c[2 * k] = a + w0; c[2 * k + 1] = b + w1; } if (!r) for (let k = 0; k <= D; k++) { c[2 * k] = w0; c[2 * k + 1] = w1; } }
  let k = D, l = c[2 * D] <= c[2 * D + 1] ? 0 : 1; const wrong = c[2 * D + l], cuts = []; for (let r = B - 1; r > 0; r--) if (from[r * W + 2 * k + l]) { cuts.push((x[ends[r]] + x[ends[r] - 1]) / 2); k--; l = 1 - l; } return { first: l, cuts: cuts.reverse(), train: wrong / m };
}
/** A weak search: d cuts start side by side at the left end; one cut at a time moves to its best place between its neighbours, until no move helps. */
export function stuck({ x, y }, d) {
  const m = y.length, D = Math.min(d, m - 1), S = new Int32Array(m + 1); for (let i = 0; i < m; i++) S[i + 1] = S[i] + y[i]; const cost = (a, b, l) => (l ? b - a - (S[b] - S[a]) : S[b] - S[a]); let best = null;
  for (const first of [0, 1]) { const c = [0, ...Array.from({ length: D }, (_, i) => i + 1), m], total = () => { let e = 0; for (let i = 0; i <= D; i++) e += cost(c[i], c[i + 1], (first + i) & 1); return e; }; for (let moved = true, n = 0; moved && n < 200; n++) { moved = false; for (let i = 1; i <= D; i++) { const l = (first + i) & 1, f = (q) => cost(c[i - 1], q, 1 - l) + cost(q, c[i + 1], l); let b = c[i], v = f(b); for (let q = c[i - 1]; q <= c[i + 1]; q++) if (f(q) < v) { v = f(q); b = q; } if (b !== c[i]) { c[i] = b; moved = true; } } } const e = total(); if (!best || e < best.e) best = { e, c: c.slice(), first }; }
  const h = new Uint8Array(m); for (let i = 0; i <= D; i++) h.fill((best.first + i) & 1, best.c[i], best.c[i + 1]); return { ...rule(x, h), train: best.e / m };
}
export const answer = (r, x) => { let n = 0; for (const c of r.cuts) if (x > c) n++; return (r.first + n) & 1; };
export const errorOn = (r, { x, y }) => { let k = 0, w = 0; for (let i = 0; i < x.length; i++) { while (k < r.cuts.length && x[i] > r.cuts[k]) k++; if (((r.first + k) & 1) !== y[i]) w++; } return w / x.length; };
/** Exact length on which the rule differs from the truth. */
export function differs(r, s) { const p = [...new Set([0, 1, ...r.cuts, ...Array.from({ length: s - 1 }, (_, i) => (i + 1) / s)])].sort((a, b) => a - b); let t = 0; for (let i = 1; i < p.length; i++) { const q = (p[i] + p[i - 1]) / 2; if (answer(r, q) !== truth(q, s)) t += p[i] - p[i - 1]; } return t; }
export const noisy = (len, eta) => eta + (1 - 2 * eta) * len;
export const trueError = (r, s, eta) => noisy(differs(r, s), eta);
/** Least true error of a rule with at most d changes: every wrong piece saves two changes, a wrong end piece one. */
export const approximation = (d, s, eta) => noisy(Math.ceil(Math.max(0, s - 1 - d) / 2) / s, eta);
/** One visit: everything the two decompositions need. */
export function visit({ seed, m, d, s, eta, mv, weak }) { const S = draw(seed, m, s, eta), V = draw(seed + 7919, mv, s, eta), exact = erm(S, d), h = weak ? stuck(S, d) : exact, LS = h.train, LV = errorOn(h, V), LD = trueError(h, s, eta), approx = approximation(d, s, eta), LE = trueError(exact, s, eta); return { S, h, exact, LS, LV, LD, approx, bayes: eta, LE, floor: LS - Math.sqrt(Math.log(20) / (2 * m)) }; }

/* ── 11.2e: exact expected learning curves ── */
let LG = [0, 0]; const lgf = (n) => { for (let i = LG.length; i <= n; i++) LG[i] = LG[i - 1] + Math.log(i); return LG[n]; };
export const binom = (n, k, p) => (k < 0 || k > n ? 0 : p <= 0 ? (k === 0 ? 1 : 0) : p >= 1 ? (k === n ? 1 : 0) : Math.exp(lgf(n) - lgf(k) - lgf(n - k) + k * Math.log(p) + (n - k) * Math.log1p(-p)));
/** For a point seen c times with labels turned with chance eta: chance that the stored majority is the turned label, and the expected number of its own wrong examples. */
export function cells(eta, C) { const wrong = new Float64Array(C + 1), own = new Float64Array(C + 1); wrong[0] = 0.5; for (let c = 1; c <= C; c++) for (let j = 0; j <= c; j++) { const w = binom(c, j, eta); wrong[c] += w * (2 * j > c ? 1 : 2 * j === c ? 0.5 : 0); own[c] += w * Math.min(j, c - j); } return { wrong, own }; }
/** The memorising rule on N equally likely points (VC dimension N): majority label of the point, coin for ties and unseen points. */
export function memoriser(N, eta, m, T) { let te = 0, tr = 0; for (let c = 0; c <= m; c++) { const w = binom(m, c, 1 / N); if (c > m / N && w < 1e-14) break; te += w * (eta + (1 - 2 * eta) * T.wrong[c]); tr += w * T.own[c]; } return { test: te, train: m ? (tr * N) / m : 0 }; }
/** Two rules only, "always 0" and "always 1" (VC dimension 1); P(y = 1) = p; ties go to 0. */
export function constants(p, m) { let one = 0, tr = 0; for (let k = 0; k <= m; k++) { const w = binom(m, k, p); if (2 * k > m) one += w; tr += w * Math.min(k, m - k); } return { test: one * (1 - p) + (1 - one) * p, train: m ? tr / m : 0 }; }
/** One point of mass .4 with label 1, 20 points sharing .6 with label 0; every labelling allowed (VC dimension 21). Unseen points get the majority label of the sample, ties 1. No training error. */
export function heavy(m) { let e = 0; for (let k = 0; k <= m; k++) { const w = binom(m, k, 0.4), zeros = m - k; if (2 * k >= m) e += w * 0.6 * (1 - 1 / 20) ** zeros; else if (k === 0) e += w * 0.4; } return { test: e, train: 0 }; }

/** Cortes and others 1993: test = a + (D/2) m^(-alpha), train = a − (D/2) m^(-alpha), fitted to rows [m, train, test]. */
export function powerFit(rows) { const n = rows.length, x = rows.map((r) => Math.log(r[0])), y = rows.map((r) => Math.log(r[2] - r[1])), mx = x.reduce((a, b) => a + b) / n, my = y.reduce((a, b) => a + b) / n; let sxx = 0, sxy = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); } const alpha = -sxy / sxx, D = Math.exp(my + alpha * mx), a = rows.reduce((q, r) => q + (r[1] + r[2]) / 2, 0) / n; return { a, D, alpha, test: (m) => a + (D / 2) * m ** -alpha, train: (m) => a - (D / 2) * m ** -alpha, gap: (m) => D * m ** -alpha }; }
