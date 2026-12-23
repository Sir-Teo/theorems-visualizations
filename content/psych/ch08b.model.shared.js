// Models for PSYCH 8.4, 8.5, 8.6 and 8.14: noisy evidence between two bounds, the ex-Gaussian, cut-offs on a histogram, practice curves.
// Times are in seconds in the two-bound model and in ms everywhere else, unless a comment says otherwise.
import { rng } from '../../assets/js/viz/math.js';

export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
export const quantile = (sorted, p) => { const h = p * (sorted.length - 1), k = Math.floor(h); return sorted[k] + (h - k) * ((sorted[k + 1] ?? sorted[k]) - sorted[k]); };
export const median = (a) => quantile(a.slice().sort((x, y) => x - y), 0.5);
export function pearson(xs, ys) { const a = mean(xs), b = mean(ys); return sum(xs.map((x, i) => (x - a) * (ys[i] - b))) / Math.sqrt(sum(xs.map((x) => (x - a) ** 2)) * sum(ys.map((y) => (y - b) ** 2))); }

/** Shape of a small sample: mean, SD (n − 1), skewness (third moment over the cube of the SD). */
export function shape(xs) { const m = mean(xs), v = sum(xs.map((x) => (x - m) ** 2)) / xs.length; return { n: xs.length, mean: m, median: median(xs), sd: Math.sqrt((v * xs.length) / Math.max(1, xs.length - 1)), skew: v > 0 ? sum(xs.map((x) => (x - m) ** 3)) / xs.length / v ** 1.5 : 0 }; }

/** 95% interval for a difference of two shares k1/n1 − k2/n2, built from the two Wilson intervals (Newcombe's method). */
export function shareDifference(k1, n1, k2, n2, wilson) {
  if (!n1 || !n2) return { value: null, lo: null, hi: null };
  const p = k1 / n1, q = k2 / n2, [a, b] = wilson(k1, n1), [c, d] = wilson(k2, n2); return { value: p - q, lo: p - q - Math.hypot(p - a, d - q), hi: p - q + Math.hypot(b - p, q - c) };
}

/* ── evidence between two bounds: dX = v dt + s dW, start w·a, bounds 0 and a, decision time t in seconds ── */
/** Chance of ending at the lower bound (an error, when v > 0). */
export function lowerShare({ v, a, s = 1, w = 0.5 }) {
  const k = (2 * v * a) / (s * s); if (Math.abs(k) < 1e-9) return 1 - w; return k > 0 ? (Math.exp(-k * w) - Math.exp(-k)) / -Math.expm1(-k) : Math.expm1(k * (1 - w)) / Math.expm1(k); // two ways to write the same fraction, each without overflow
}
/** Mean decision time over both bounds. */
export function meanTime({ v, a, s = 1, w = 0.5 }) { const k = (v * a) / (s * s); return Math.abs(k) < 1e-4 ? (a * a * w * (1 - w)) / (s * s) : (a * (1 - lowerShare({ v, a, s, w })) - a * w) / v; }
/** Density of the decision time at the lower bound, as the series for long or for short times (form: 'long' | 'short' | undefined = by time). */
export function lowerDensity(t, { v, a, s = 1, w = 0.5 }, form) {
  if (!(t > 0)) return 0; const A = a / s, V = v / s, u = t / (A * A); let f = 0;
  if ((form ?? (u > 0.25 ? 'long' : 'short')) === 'long') { for (let j = 1; j <= 60; j++) { const e = Math.exp((-j * j * Math.PI * Math.PI * u) / 2); f += j * Math.sin(j * w * Math.PI) * e; if (e < 1e-18) break; } f *= Math.PI / (A * A); }
  else { for (let j = -12; j <= 12; j++) { const z = w + 2 * j; f += z * Math.exp((-z * z) / (2 * u)); } f *= A / Math.sqrt(2 * Math.PI * t ** 3); }
  return Math.max(0, f * Math.exp(-V * A * w - (V * V * t) / 2));
}
export const upperDensity = (t, { v, a, s = 1, w = 0.5 }, form) => lowerDensity(t, { v: -v, a, s, w: 1 - w }, form);
/** Mean decision time of the runs that end at one bound, by integration. */
export function meanAt(density, p, n = 1500) { const T = 14 * Math.max(meanTime(p), 0.02 * (p.a / (p.s ?? 1)) ** 2); let m0 = 0, m1 = 0; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) ** 2 * T, dt = (2 * (i + 0.5)) / n / n * T, f = density(t, p) * dt; m0 += f; m1 += f * t; } return m1 / m0; }
/**
 * Steps across the gap: 40, and more for strong evidence. With k = drift · step / noise², the variance of the times comes out too small by 2k / sinh 2k,
 * so k stays at 0.2 or less (spread at most 1.3% too small). Always a multiple of 20: then every start in steps of 0.05 lies on the grid.
 */
export const cellsOf = ({ v, a, s = 1 }) => 20 * Math.ceil(Math.max(40, (5 * Math.abs(v) * a) / (s * s)) / 20 - 1e-9);
/**
 * Runs of the evidence as a random walk with equal steps up and down. The bounds lie on its grid, so no step overshoots them.
 * The chance of an upward step and the duration of a step are set so that the walk ends at each bound with the exact chance and has the
 * exact mean time; its spread and shape still carry a small error from the grid. `cells` = steps across the gap between the bounds.
 */
export function walkOf({ v, a, s = 1, w = 0.5 }, cells = cellsOf({ v, a, s })) {
  const h = a / cells, k = (v * h) / (s * s); return { h, up: 1 / (1 + Math.exp(-2 * k)), dt: Math.abs(k) < 1e-6 ? (h * h) / (s * s) : (h * Math.tanh(k)) / v, from: Math.round(w * cells), cells };
}
export function decide(r, walk) { let x = walk.from, n = 0; while (x > 0 && x < walk.cells) { x += r() < walk.up ? 1 : -1; n++; } return { up: x > 0, t: n * walk.dt }; }
export function runs(p, n, seed, { cells = cellsOf(p), paths = 0 } = {}) {
  const r = rng(seed), walk = walkOf(p, cells), up = [], down = [], drawn = [];
  for (let i = 0; i < n; i++) { if (i < paths) { const pts = [[0, walk.from * walk.h]]; let x = walk.from, k = 0; while (x > 0 && x < walk.cells) { x += r() < walk.up ? 1 : -1; k++; pts.push([k * walk.dt, x * walk.h]); } drawn.push({ up: x > 0, t: k * walk.dt, pts }); (x > 0 ? up : down).push(k * walk.dt); } else { const d = decide(r, walk); (d.up ? up : down).push(d.t); } }
  return { up, down, drawn };
}

/* ── three people judging brightness: drift rises with the strength of evidence and levels off ── */
/** Drift at a strength 0..32: slope k at the balance point x0, never beyond ±top. Noise is 1 throughout. */
export const driftAt = (x, { k, x0, top }) => top * Math.tanh((k * (x - x0)) / top);
/** Predicted share of “light” and mean time in seconds, for bounds `a` and time `ter` outside the decision. */
export function predict(x, q) { const v = driftAt(x, q); return { light: 1 - lowerShare({ v, a: q.a }), time: q.ter + meanTime({ v, a: q.a }) }; }
/** Typical miss (root mean square) of shares, in points of 100, and of mean times, in ms, over the rows [n, light, mean ms, error ms], one for each strength. */
export function misfit(rows, q) { let a = 0, b = 0, z = 0; rows.forEach(([n, light, ms, se], x) => { const p = predict(x, q), c = Math.min(1 - 1e-4, Math.max(1e-4, p.light)); a += (light / n - p.light) ** 2; b += (ms - 1000 * p.time) ** 2; z += (light - n * p.light) ** 2 / (n * c * (1 - c) + 0.25) + ((ms - 1000 * p.time) / se) ** 2; }); return { points: 100 * Math.sqrt(a / rows.length), ms: Math.sqrt(b / rows.length), chi2: z }; }

/* ── normal curve and ex-Gaussian ── */
/** exp(x²)·erfc(x) for x ≥ 0, and erfc by it (error under 1e-13 in relative terms, tested against integration). */
function erfcx(x) { if (x > 2) { let f = x; for (let k = x > 5 ? 20 : 70; k >= 1; k--) f = x + k / 2 / f; return 1 / (f * Math.sqrt(Math.PI)); } let term = x, s = x; for (let n = 1; n < 200; n++) { term *= (2 * x * x) / (2 * n + 1); s += term; if (term < s * 1e-17) break; } return Math.exp(x * x) - (2 / Math.sqrt(Math.PI)) * s; }
export const logTail = (z) => { const x = z / Math.SQRT2; return x >= 0 ? Math.log(erfcx(x) / 2) - x * x : Math.log1p(-0.5 * erfcx(-x) * Math.exp(-x * x)); }; // log of the normal area above z
let tails = null; // the same from a table with parabolas between the points (error under 1e-6), for the many evaluations of a fit
export function quickTail(z) { if (!(z > -9.9 && z < 49.9)) return logTail(z); tails ??= Float64Array.from({ length: 6001 }, (_, i) => logTail(i / 100 - 10)); const u = (z + 10) * 100, i = Math.round(u), d = u - i, a = tails[i - 1], b = tails[i], c = tails[i + 1]; return b + (d * (c - a)) / 2 + (d * d * (a + c - 2 * b)) / 2; }
export const normalCdf = (z) => Math.exp(logTail(-z));
export const normalPdf = (x, m, sd) => Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
/** Log density of normal(mu, sigma) plus an independent exponential of mean tau. */
export const exgLog = (x, mu, sigma, tau) => -Math.log(tau) + (sigma * sigma) / (2 * tau * tau) - (x - mu) / tau + logTail(sigma / tau - (x - mu) / sigma);
export const exgPdf = (x, mu, sigma, tau) => Math.exp(exgLog(x, mu, sigma, tau));
export const exgCdf = (x, mu, sigma, tau) => Math.max(0, normalCdf((x - mu) / sigma) - tau * exgPdf(x, mu, sigma, tau));
/** Median of an ex-Gaussian, by bisection. */
export function exgMedian(mu, sigma, tau) { let a = mu - 5 * sigma, b = mu + 5 * sigma + 2 * tau; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (exgCdf(m, mu, sigma, tau) < 0.5) a = m; else b = m; } return (a + b) / 2; }

/** Downhill simplex, small and quick; enough for two or three well-scaled numbers. */
export function simplex(f, x0, step, { most = 400, tol = 1e-7 } = {}) {
  const n = x0.length; let S = [x0, ...x0.map((_, i) => x0.map((x, j) => x + (i === j ? step[i] : 0)))].map((x) => [f(x), x]);
  for (let it = 0; it < most; it++) {
    S.sort((a, b) => a[0] - b[0]); if (S[n][0] - S[0][0] < tol * (1 + Math.abs(S[0][0]))) break; const c = x0.map((_, j) => sum(S.slice(0, n).map((q) => q[1][j])) / n), go = (k) => { const x = c.map((y, j) => y + k * (S[n][1][j] - y)); return [f(x), x]; };
    const r = go(-1); if (r[0] < S[0][0]) { const e = go(-2); S[n] = e[0] < r[0] ? e : r; } else if (r[0] < S[n - 1][0]) S[n] = r; else { const q = go(r[0] < S[n][0] ? -0.5 : 0.5); if (q[0] < Math.min(r[0], S[n][0])) S[n] = q; else S = S.map((p, i) => { if (!i) return p; const x = p[1].map((y, j) => (y + S[0][1][j]) / 2); return [f(x), x]; }); }
  }
  S.sort((a, b) => a[0] - b[0]); return { x: S[0][1], f: S[0][0] };
}
/** Maximum likelihood of the three numbers from single times (ms). Sigma and tau are kept at 1 ms or more. */
export function exgFit(xs, start, o = {}) {
  const q = shape(xs), g = start ?? [Math.max(q.mean - 0.8 * q.sd, 1), 0.5 * q.sd + 2, 0.8 * q.sd + 2], f = ([m, ls, lt]) => { const s = 1 + Math.exp(ls), t = 1 + Math.exp(lt); if (s > 1e5 || t > 1e5) return 1e12; let z = xs.length * (Math.log(t) - (s * s) / (2 * t * t)); for (const x of xs) z += (x - m) / t - quickTail(s / t - (x - m) / s); return Number.isFinite(z) ? z : 1e12; };
  const r = simplex(f, [g[0], Math.log(Math.max(g[1] - 1, 0.5)), Math.log(Math.max(g[2] - 1, 0.5))], [0.2 * q.sd + 1, 0.4, 0.4], o); return { mu: r.x[0], sigma: 1 + Math.exp(r.x[1]), tau: 1 + Math.exp(r.x[2]), logLik: -r.f };
}
/**
 * Intervals for the three numbers of a fit f = exgFit(xs), from the likelihood: all values that lose at most 2 in log likelihood when the other two numbers
 * are fitted again (about 95%). A lower end of null means that even the smallest value allowed, 1 ms, fits: the number is not bounded from below.
 */
export function exgRanges(xs, f, drop = 2) {
  const n = xs.length, sd = shape(xs).sd + 1, best = [f.mu, Math.log(f.sigma), Math.log(f.tau)], loss = (q) => { const s = Math.exp(Math.max(0, q[1])), t = Math.exp(Math.max(0, q[2])); let z = n * (q[2] > 0 ? q[2] : 0) - (n * s * s) / (2 * t * t); for (const x of xs) z += (x - q[0]) / t - quickTail(s / t - (x - q[0]) / s); return Number.isFinite(z) ? z : 1e12; };
  const at = (k, x, from) => { const o = [0, 1, 2].filter((j) => j !== k), put = (y) => { const q = [0, 0, 0]; q[k] = x; q[o[0]] = y[0]; q[o[1]] = y[1]; return q; }, r = simplex((y) => loss(put(y)), o.map((j) => from[j]), o.map((j) => (j ? 0.25 : 0.15 * sd)), { most: 60, tol: 1e-6 }); return { over: r.f + f.logLik - drop, q: put(r.x) }; };
  const side = (k, way) => {
    let a = best[k], b = a, from = best, step = k ? 0.35 : 0.25 * sd; for (let i = 0; i < 24; i++) { b = a + way * step; if (k && b < 0) b = 0; const r = at(k, b, from); if (r.over > 0) break; if (k && b === 0) return null; a = b; from = r.q; step *= 1.6; }
    for (let i = 0; i < 7; i++) { const m = (a + b) / 2, r = at(k, m, from); if (r.over > 0) b = m; else { a = m; from = r.q; } } return k ? Math.exp((a + b) / 2) : (a + b) / 2;
  };
  return ['mu', 'sigma', 'tau'].map((_, k) => ({ value: k ? Math.exp(best[k]) : best[k], lo: side(k, -1), hi: side(k, 1) }));
}
export const normalLogLik = (xs) => { const m = mean(xs), v = Math.max(1e-6, sum(xs.map((x) => (x - m) ** 2)) / xs.length); return (-xs.length / 2) * (Math.log(2 * Math.PI * v) + 1); };

/* ── histograms with equal bins: counts from `from` in steps of `bin` ms ── */
export const binShares = (cdf, h) => h.counts.map((_, i) => cdf(h.from + (i + 1) * h.bin) - cdf(h.from + i * h.bin));
/** Log likelihood of the counts, given that every time lies inside the histogram. */
export function binLogLik(counts, shares) { const all = sum(shares); let z = 0; counts.forEach((n, i) => { if (n) z += n * Math.log(Math.max(1e-300, shares[i] / all)); }); return z; }
/** Mean, median, SD, skew of the counts from bin i to bin j, each time taken at its place in the bin (evenly spread); n and the count left out. */
export function cut(h, lo, hi) {
  let n = 0, all = 0, m = 0; const at = (i) => h.from + (i + 0.5) * h.bin, inside = (i) => h.from + i * h.bin >= lo - 1e-9 && h.from + (i + 1) * h.bin <= hi + 1e-9; h.counts.forEach((c, i) => { all += c; if (inside(i)) { n += c; m += c * at(i); } });
  if (!n) return { n: 0, left: all, all, mean: null, median: null, sd: null, skew: null }; m /= n; let v = 0, k = 0, half = null, run = 0; h.counts.forEach((c, i) => { if (!inside(i)) return; v += c * ((at(i) - m) ** 2 + h.bin ** 2 / 12); k += c * ((at(i) - m) ** 3 + ((at(i) - m) * h.bin ** 2) / 4); if (half === null && c && run + c >= n / 2) half = h.from + (i + (n / 2 - run) / c) * h.bin; run += c; });
  v /= n; return { n, left: all - n, all, mean: m, median: half, sd: Math.sqrt(v), skew: k / n / v ** 1.5 };
}
/** Three numbers from a histogram, for trials between the cut-offs, by maximum likelihood. `honest`: the curve knows that times beyond the cut-offs were thrown away. */
export function exgFitBins(h, lo, hi, start, honest = false) {
  const a = Math.round((lo - h.from) / h.bin), b = Math.round((hi - h.from) / h.bin), counts = h.counts.slice(a, b), q = cut(h, lo, hi); if (q.n < 20) return null; const g = start ?? [q.mean - 0.8 * q.sd, 0.5 * q.sd, 0.8 * q.sd];
  const f = ([m, ls, lt]) => { const s = 1 + Math.exp(ls), t = 1 + Math.exp(lt); if (s > 5e3 || t > 5e3 || m < -2000 || m > 5000) return 1e12; let z = 0, all = 0, last = exgCdf(lo, m, s, t); for (let i = 0; i < counts.length; i++) { const c = exgCdf(lo + (i + 1) * h.bin, m, s, t), p = Math.max(1e-300, c - last); last = c; all += p; if (counts[i]) z -= counts[i] * Math.log(p); } if (honest) z += q.n * Math.log(all); return Number.isFinite(z) ? z : 1e12; };
  const r = simplex(f, [g[0], Math.log(g[1]), Math.log(g[2])], [0.2 * q.sd, 0.3, 0.3], { most: 160, tol: 1e-8 }); return { mu: r.x[0], sigma: 1 + Math.exp(r.x[1]), tau: 1 + Math.exp(r.x[2]) };
}
/** Running total of decision times at the upper bound for the diffusion curve: cdf in ms with non-decision time `ter` (ms), noise 1, start midway; only right answers. */
export function rightCdf({ v, a, ter }) {
  const p = { v, a }, share = 1 - lowerShare(p), T = 3.2, n = 1600, acc = new Float64Array(n + 1); let last = 0; for (let i = 1; i <= n; i++) { const f = upperDensity((i / n) * T, p); acc[i] = acc[i - 1] + ((f + last) / 2) * (T / n); last = f; }
  return (x) => { const u = ((x - ter) / 1000 / T) * n; if (u <= 0) return 0; if (u >= n) return acc[n] / share; const i = Math.floor(u); return (acc[i] + (u - i) * (acc[i + 1] - acc[i])) / share; };
}

/* ── practice: T = A + B·g(N), with g = N^−r (power law) or e^(−rN) (exponential), A ≥ 0 and B ≥ 0 ── */
export const LAWS = { power: (n, r) => n ** -r, exponential: (n, r) => Math.exp(-r * n) };
const RANGE = { power: [0.005, 6], exponential: [0.0005, 3] };
/** For given trial numbers: a fitter that is quick for many series on the same trials. A and B are solved exactly; the rate is found on a table of 481 rates, coarse steps first, and then between its neighbours by parabolas. */
export function practiceFitter(ns, law) {
  const g = LAWS[law], [r0, r1] = RANGE[law], N = ns.length, L = Math.log(r1 / r0), LAST = 480, table = [];
  const basis = (u) => { const r = r0 * Math.exp((L * u) / LAST), b = new Float64Array(N); let m = 0, q = 0; for (let i = 0; i < N; i++) { const x = g(ns[i], r); b[i] = x; m += x; q += x * x; } return { u, r, b, m, q }; }, at = (k) => (table[k] ??= basis(k));
  return (ys) => {
    let Y = 0, YY = 0, best = null; for (let i = 0; i < N; i++) { Y += ys[i]; YY += ys[i] * ys[i]; }
    const solve = (t) => { const { b, m, q } = t; let c = 0; for (let i = 0; i < N; i++) c += b[i] * ys[i]; const d = N * q - m * m; let B = d > 1e-12 * N * q ? (N * c - m * Y) / d : 0, A = (Y - B * m) / N; if (A < 0) { A = 0; B = c / q; } if (B < 0) { B = 0; A = Y / N; } const sse = YY + N * A * A + B * B * q - 2 * A * Y - 2 * B * c + 2 * A * B * m; if (!best || sse < best.sse) best = { A, B, r: t.r, u: t.u, sse }; return sse; };
    for (let k = 0; k <= LAST; k += 12) solve(at(k)); for (const step of [4, 1]) { const c = best.u; for (let k = c - 2 * step; k <= c + 2 * step; k += step) if (k !== c && k >= 0 && k <= LAST) solve(at(k)); }
    for (let h = 1, turn = 0; turn < 3; turn++, h /= 6) { const c = best.u; if (c - h < 0 || c + h > LAST) break; const f0 = best.sse, f1 = solve(h === 1 ? at(Math.round(c) - 1) : basis(c - h)), f2 = solve(h === 1 ? at(Math.round(c) + 1) : basis(c + h)), d = f1 + f2 - 2 * f0; if (d > 0) solve(basis(c + (h * (f1 - f2)) / (2 * d))); }
    let sse = 0; for (let i = 0; i < N; i++) sse += (ys[i] - best.A - best.B * g(ns[i], best.r)) ** 2; const total = Math.max(1e-300, YY - (Y * Y) / N), { A, B, r } = best; return { A, B, r, law, sse, r2: 1 - sse / total, curve: (n) => A + B * g(n, r) }; // the sum of squares once more, term by term: no cancellation
  };
}
/** Akaike's score with the correction for few trials; k counts the noise as well. Lower is better. */
export const score = (sse, n, k) => n * Math.log(sse / n) + 2 * k + (2 * k * (k + 1)) / (n - k - 1);
/**
 * Three descriptions of one series: no change, power law, exponential. `lead` = score of the power law minus score of the exponential (both have
 * three numbers). best: 'power' or 'exponential' when it leads the other by 2 and “no change” by 2; 'none' when no change has the lowest score by 2; otherwise 'cannot tell'.
 */
export function compare(ns, ys, fits = { power: practiceFitter(ns, 'power'), exponential: practiceFitter(ns, 'exponential') }) {
  const n = ys.length, m = mean(ys), power = fits.power(ys), exponential = fits.exponential(ys), flat = sum(ys.map((y) => (y - m) ** 2)), s = { flat: score(flat, n, 2), power: score(power.sse, n, 4), exponential: score(exponential.sse, n, 4) }, lead = s.power - s.exponential, top = Math.min(s.power, s.exponential);
  return { power, exponential, flat: { A: m, sse: flat }, scores: s, lead, gain: s.flat - top, learned: s.flat - top >= 2, best: s.flat - top <= -2 ? 'none' : s.flat - top < 2 ? 'cannot tell' : lead >= 2 ? 'exponential' : lead <= -2 ? 'power' : 'cannot tell' };
}
/** Learners who each follow an exact exponential 500 + 1000·e^(−rN) ms, with rates spread by exp(spread·normal) around `rate`. */
export function learners(count, trials, spread, rate, seed) { const r = rng(seed), rates = Array.from({ length: count }, () => rate * Math.exp(spread * r.normal())), curves = rates.map((q) => Float64Array.from({ length: trials }, (_, i) => 500 + 1000 * Math.exp(-q * (i + 1)))), average = Array.from({ length: trials }, (_, i) => { let z = 0; for (const c of curves) z += c[i]; return z / count; }); return { rates, curves, average }; }
