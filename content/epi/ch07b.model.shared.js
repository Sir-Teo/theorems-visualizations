// Models for EPI 7.3 (Mantel-Haenszel), 7.4 (logistic regression) and 7.8 (what a significant finding is worth). Pure functions, no drawing.
// A 2x2 table is [a, b, c, d]: exposed with the outcome, exposed without, unexposed with, unexposed without; so OR = ad/(bc).
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), sum = (xs) => xs.reduce((s, x) => s + x, 0), Z = 1.959964;
export const logistic = (x) => 1 / (1 + Math.exp(-x)), odds = (p) => p / (1 - p), orOf = ([a, b, c, d]) => (a * d) / (b * c);
export const addTables = (T) => T.reduce((s, t) => s.map((x, i) => x + t[i]), [0, 0, 0, 0]);

/* ── normal and chi-squared ── */
export const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
/** Regularised upper incomplete gamma Q(s, x): series below s + 1, continued fraction above. */
const lgam = (x) => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log((2.5066282746310005 * s) / x); };
export function gammaQ(s, x) {
  if (x <= 0) return 1; const f = Math.exp(-x + s * Math.log(x) - lgam(s));
  if (x < s + 1) { let t = 1 / s, u = t; for (let n = 1; n < 500; n++) { t *= x / (s + n); u += t; if (t < u * 1e-15) break; } return 1 - u * f; }
  let b = x + 1 - s, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 500; i++) { const an = -i * (i - s); b += 2; d = an * d + b; d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d); c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-14) break; } return f * h;
}
export const chiTail = (x, df) => gammaQ(df / 2, x / 2);
/** P(N > z), accurate in both tails. */
export const upper = (z) => (z >= 0 ? 0.5 * gammaQ(0.5, z * z / 2) : 1 - 0.5 * gammaQ(0.5, z * z / 2));
const solveUp = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
/** z whose two-sided p-value is p. */
export const zOf = (p) => solveUp((z) => p - 2 * upper(z), 0, 40);
export const chiLimit = (df, p = 0.05) => solveUp((x) => p - chiTail(x, df), 0, 200);

/* ── 7.3 ── */
/** Join neighbouring strata: `cuts` lists the borders that are kept (0 = between the first two strata). */
export function joinStrata(T, cuts) { const out = [[]]; T.forEach((t, i) => { out.at(-1).push(i); if (cuts.includes(i) && i < T.length - 1) out.push([]); }); return out.map((g) => ({ members: g, t: addTables(g.map((i) => T[i])) })); }
/** Mantel-Haenszel odds ratio, Robins-Breslow-Greenland 95% limits and the (T - 1) test without continuity correction. */
export function mantelHaenszel(T) {
  let R = 0, S = 0, PR = 0, mix = 0, QS = 0, gap = 0, V = 0; const parts = [];
  for (const [a, b, c, d] of T) {
    const n = a + b + c + d, r = (a * d) / n, s = (b * c) / n, P = (a + d) / n, Q = (b + c) / n; R += r; S += s; PR += P * r; mix += P * s + Q * r; QS += Q * s; parts.push({ r, s, or: b * c ? (a * d) / (b * c) : a * d ? Infinity : NaN });
    gap += a - ((a + b) * (a + c)) / n; if (n > 1) V += ((a + b) * (c + d) * (a + c) * (b + d)) / (n * n * (n - 1));
  }
  const or = R / S, se = Math.sqrt(PR / (2 * R * R) + mix / (2 * R * S) + QS / (2 * S * S));
  return { or, se, lo: or * Math.exp(-Z * se), hi: or * Math.exp(Z * se), chi: (gap * gap) / V, parts: parts.map((p) => ({ ...p, w: p.s / S })) };
}
/** One table: odds ratio with Woolf limits (no limits if a cell is 0). */
export function woolf(t) { const or = orOf(t), se = Math.sqrt(sum(t.map((x) => 1 / x))); return { or, se, lo: or * Math.exp(-Z * se), hi: or * Math.exp(Z * se), ok: t.every((x) => x > 0) }; }
/** Expected exposed cases, and their large-sample variance, in a table with these margins and odds ratio psi. null if a margin is 0. */
export function expected([a, b, c, d], psi) {
  const n1 = a + b, n0 = c + d, m = a + c, n = n1 + n0; if (!n1 || !n0 || !m || m === n) return null;
  let x = (n1 * m) / n; if (Math.abs(psi - 1) > 1e-9) { const q = (n1 + m) * psi + n0 - m, D = Math.sqrt(q * q - 4 * (psi - 1) * psi * n1 * m); x = (2 * psi * n1 * m) / (q + D); }
  return { x, v: 1 / (1 / x + 1 / (n1 - x) + 1 / (m - x) + 1 / (n0 - m + x)) };
}
/** Pulls (seen - expected)/sd of every stratum under one common odds ratio, and their sum of squares. */
export function homogeneity(T, psi, size = 1) { const rows = T.map((t) => { const e = expected(t, psi); return e && { seen: t[0] * size, exp: e.x * size, z: ((t[0] - e.x) / Math.sqrt(e.v)) * Math.sqrt(size) }; }), used = rows.filter(Boolean); return { rows, chi: sum(used.map((r) => r.z * r.z)), df: used.length - 1 }; }
/** Risks if everybody, or nobody, were exposed, with the stratum risks as observed and the whole group as standard. */
export function standardise(T) { const N = sum(T.flat()), on = sum(T.map(([a, b, c, d]) => ((a + b + c + d) / N) * (a / (a + b)))), off = sum(T.map(([a, b, c, d]) => ((a + b + c + d) / N) * (c / (c + d)))); return { on, off, or: odds(on) / odds(off), rr: on / off }; }
/** Two groups A and B with baseline risks ra, rb and one common odds ratio; e1, e0: share of group B among exposed and unexposed (equally many of each). */
export function mixing(or, ra, rb, e1, e0) {
  const up = (r) => { const o = or * odds(r); return o / (1 + o); }, on = (s) => (1 - s) * up(ra) + s * up(rb), off = (s) => (1 - s) * ra + s * rb, at = (s1, s0) => odds(on(s1)) / odds(off(s0)), mean = (e1 + e0) / 2;
  return { up, on, off, mean, crude: at(e1, e0), std: at(mean, mean), same: (s) => at(s, s), rd: { a: up(ra) - ra, b: up(rb) - rb, crude: on(e1) - off(e0), std: on(mean) - off(mean) } };
}

/* ── 7.4 ── */
/** Solve A x = b for a small symmetric system (Gaussian elimination with pivoting). */
export function solve(A, b) { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (!(Math.abs(M[i][i]) > 1e-300)) return null; for (let r = 0; r < n; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c]; } } return M.map((r, i) => r[n] / r[i]); }
const softplus = (x) => (x > 0 ? x + Math.log1p(Math.exp(-x)) : Math.log1p(Math.exp(x)));
/** Grouped rows { x: [1, ...], y: events, m: people }: log-likelihood at beta. */
export const logLik = (rows, b) => sum(rows.map((r) => { const e = sum(r.x.map((x, i) => x * b[i])); return r.y * e - r.m * softplus(e); }));
/** Gradient (seen minus expected counts) and information matrix. */
export function scoreInfo(rows, b) { const k = b.length, g = Array(k).fill(0), H = Array.from({ length: k }, () => Array(k).fill(0)); for (const r of rows) { const p = logistic(sum(r.x.map((x, i) => x * b[i]))), w = r.m * p * (1 - p); for (let i = 0; i < k; i++) { g[i] += r.x[i] * (r.y - r.m * p); for (let j = 0; j < k; j++) H[i][j] += r.x[i] * r.x[j] * w; } } return { g, H }; }
/** Newton steps from b0. With `halve`, a step is halved until it gains at least a quarter of what the slope at its start promises, which cannot fail on a concave hill. Stops early (`lost`) if the numbers run away. */
export function newton(rows, b0, steps, halve = false) {
  const path = [{ b: b0, l: logLik(rows, b0) }]; let lost = false;
  for (let s = 0; s < steps; s++) { const { b, l } = path.at(-1), { g, H } = scoreInfo(rows, b), d = solve(H, g); if (!d || d.some((x) => !Number.isFinite(x) || (!halve && Math.abs(x) > 1e6))) { lost = true; break; } let t = 1, c = b.map((x, i) => x + d[i]), m = logLik(rows, c); const slope = sum(d.map((x, i) => x * g[i])); while (halve && m - l < 0.25 * t * slope - 1e-10 && t > 1e-9) { t /= 2; c = b.map((x, i) => x + t * d[i]); m = logLik(rows, c); } path.push({ b: c, l: m, t }); }
  return { path, lost };
}
export function fit(rows) { const b0 = rows[0].x.map(() => 0), b = newton(rows, b0, 30, true).path.at(-1).b, { H } = scoreInfo(rows, b), se = b.map((_, i) => Math.sqrt(solve(H, b.map((__, j) => (i === j ? 1 : 0)))[i])); return { b, se, l: logLik(rows, b) }; }
/** Rows for the model outcome ~ exposure (one table), after adding `extra` to every cell. */
export const plainRows = ([a, b, c, d], extra = 0) => [{ x: [1, 1], y: a + extra, m: a + b + 2 * extra }, { x: [1, 0], y: c + extra, m: c + d + 2 * extra }];
/** Rows for exposure (first) plus one intercept per stratum; with `own`, every stratum also has its own exposure effect. */
export const strataRows = (T) => T.flatMap(([a, b, c, d], i) => { const s = T.map((_, j) => (i === j ? 1 : 0)); return [{ x: [1, ...s], y: a, m: a + b }, { x: [0, ...s], y: c, m: c + d }]; });
/** Risks per stratum and standardised over all, with everybody and nobody exposed, after moving every baseline by `shift` log-odds. */
export function modelRisks(T, b, shift = 0) { const n = T.map((t) => sum(t)), N = sum(n), off = b.slice(1).map((a) => logistic(a + shift)), on = b.slice(1).map((a) => logistic(a + shift + b[0])), m1 = sum(on.map((p, i) => (p * n[i]) / N)), m0 = sum(off.map((p, i) => (p * n[i]) / N)); return { n, on, off, m1, m0, rr: m1 / m0, or: odds(m1) / odds(m0) }; }

/* ── 7.8 ── */
export const EDGE = zOf(0.05);
/** Chance that a two-sided z-test of a true effect of d standard errors gives p below alpha. */
export const powerOf = (d, alpha) => { const z = zOf(alpha); return upper(z - d) + upper(z + d); };
/** True effect (in standard errors) that has this power at 0.05. */
export const effectFor = (power) => solveUp((d) => powerOf(d, 0.05) - power, 0, 12);
/** Ioannidis (2005), Table 2: chance that a claimed finding is true. */
export const ppv = (R, power, alpha, u = 0) => { const t = R * (power + u * (1 - power)); return t / (t + alpha + u * (1 - alpha)); };
/** How often a study with exactly this p-value occurs when the effect is d, against when there is none. */
export const likelihoodRatio = (p, d) => { const z = zOf(p); return (Math.exp(z * d - d * d / 2) + Math.exp(-z * d - d * d / 2)) / 2; };
export const exactChance = (R, p, d) => { const o = R * likelihoodRatio(p, d); return o / (1 + o); };
/** At least r of n independent unbiased studies significant (Moonesinghe et al. 2007). */
export function ppvReplicated(R, power, alpha, r, n) { const tail = (q) => { let s = 0, c = 1; for (let k = 0; k <= n; k++) { if (k >= r) s += c * q ** k * (1 - q) ** (n - k); c = (c * (n - k)) / (k + 1); } return s; }; return (R * tail(power)) / (R * tail(power) + tail(alpha)); }

/** p-values below 0.05 in `BINS` equal bins. */
export const BINS = 100; const W = 0.05 / BINS, EDGES = Array.from({ length: BINS + 1 }, (_, i) => zOf(Math.max(1e-300, i * W)));
/** Share of the significant p-values that fall into each bin, when z is normal with mean d and s.d. s and the smallest p of k independent analyses is reported. */
export function pShares(d, s = 1, k = 1) { const F = EDGES.map((z, i) => (i ? upper((z - d) / s) + upper((z + d) / s) : 0)), G = F.map((x) => -Math.expm1(k * Math.log1p(-Math.min(x, 1 - 1e-16)))), T = G[BINS]; return Array.from({ length: BINS }, (_, i) => (G[i + 1] - G[i]) / T); }
/** Shares of p^(a-1), a Beta(a, 1) cut off at 0.05: the assumed shape for real effects. */
export const betaShares = (a) => Array.from({ length: BINS }, (_, i) => ((i + 1) / BINS) ** a - (i / BINS) ** a);
/** Best flat weight f for one shape q, by Newton steps on the concave log-likelihood; h is its curvature. */
function bestFlat(share, q, f = 0.3) { const c = 1 / BINS; let h = 0; for (let it = 0; it < 40; it++) { let s = 0; h = 0; for (let i = 0; i < BINS; i++) { const r = (c - q[i]) / (f * c + (1 - f) * q[i]); s += share[i] * r; h += share[i] * r * r; } const n = clamp(f + s / h, 0, 1), d = Math.abs(n - f); f = n; if (d < 1e-10) break; } let l = 0; for (let i = 0; i < BINS; i++) l += share[i] * Math.log(f * c + (1 - f) * q[i]); return { f, l, q }; }
let shapes; const TOP = 0.95; // a stays below 0.95: at 1 the "true" part would be flat too and nothing could be told apart
/** A one-parameter version of Jager & Leek's mixture, fitted by maximum likelihood to shares of p-values below 0.05: a flat part (weight f, counted as false)
 *  and a part p^(a-1) (counted as true). */
export function fitMixture(share) {
  shapes ??= Array.from({ length: 32 }, (_, i) => { const a = 0.01 + (TOP - 0.01) * (i / 31); return { a, q: betaShares(a) }; });
  let k = 0, top = -Infinity; shapes.forEach((g, i) => { const { l } = bestFlat(share, g.q); if (l > top) { top = l; k = i; } });
  let lo = shapes[Math.max(0, k - 1)].a, hi = shapes[Math.min(31, k + 1)].a; const G = 0.381966, at = (a) => bestFlat(share, betaShares(a)).l; let x = lo + G * (hi - lo), y = hi - G * (hi - lo), fx = at(x), fy = at(y);
  for (let i = 0; i < 22; i++) if (fx > fy) { hi = y; y = x; fy = fx; x = lo + G * (hi - lo); fx = at(x); } else { lo = x; x = y; fx = fy; y = hi - G * (hi - lo); fy = at(y); }
  const a = (lo + hi) / 2; return { a, ...bestFlat(share, betaShares(a)) };
}
/** Sampling standard deviation of the fitted f with n p-values, from the information matrix of (f, a). */
export function mixtureError(m, n) { const c = 1 / BINS, e = 1e-4, q1 = betaShares(m.a + e), q0 = betaShares(m.a - e); let A = 0, B = 0, C = 0; for (let i = 0; i < BINS; i++) { const w = m.f * c + (1 - m.f) * m.q[i], u = c - m.q[i], v = ((1 - m.f) * (q1[i] - q0[i])) / (2 * e); A += (u * u) / w; B += (u * v) / w; C += (v * v) / w; } return Math.sqrt(C / (A * C - B * B) / n); }

/** Ways to call a repeated study a success. A pair is [r first, r again, s.e. of Fisher z first, s.e. again]. */
export const CRITERIA = [
  { key: 'direction', label: 'same direction', test: (p) => p.r0 * p.r1 > 0 },
  { key: 'significant', label: 'significant in the repeat', test: (p) => p.r0 * p.r1 > 0 && Math.abs(p.z1) > Z * p.s1 },
  { key: 'oldinnew', label: 'old value in new interval', test: (p) => Math.abs(p.z1 - p.z0) < Z * p.s1 },
  { key: 'newinold', label: 'new value in old interval', test: (p) => Math.abs(p.z1 - p.z0) < Z * p.s0 },
  { key: 'predicted', label: 'new value in predicted range', test: (p) => Math.abs(p.z1 - p.z0) < Z * Math.hypot(p.s0, p.s1) },
  { key: 'together', label: 'both together significant', test: (p) => { const w0 = p.s0 ** -2, w1 = p.s1 ** -2; return ((p.z0 * w0 + p.z1 * w1) * Math.sign(p.r0)) / Math.sqrt(w0 + w1) > Z; } },
  { key: 'larger', label: 'at least as large', test: (p) => p.r1 * Math.sign(p.r0) >= Math.abs(p.r0) },
];
/** Was the first study itself below 0.05, by its Fisher z and standard error? */
export const firstSignificant = (p) => Math.abs(p.z0) > Z * p.s0;
export const asPair = ([r0, r1, s0, s1]) => ({ r0, r1, s0, s1, z0: Math.atanh(r0), z1: Math.atanh(r1) });
