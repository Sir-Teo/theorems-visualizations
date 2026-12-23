// Models for GEOG 9.9 (rank and size of cities) and 9.10 (random proportionate growth). No drawing here.

/* ── reading the data files ── */
/** Undo the packing of ch09d.data.shared.js: sizes in falling order, multiplied by `unit`. */
export function unpack(text, unit = 1) {
  const out = []; let at = 0;
  for (const part of text.split(',')) { const [d, k] = part.split('*'), step = parseInt(d, 36); for (let n = k ? parseInt(k, 36) : 1; n > 0; n--) { at += step; out.push(at * unit); } }
  return Float64Array.from(out.reverse());
}
/** Starting sizes and growth ln(end/start), both in rising order of size; `lost`: starting sizes of the places without a partner at the end, in falling order. */
export function unpackGrowth([sizes, growth, lost, unit]) {
  const size = unpack(sizes, unit).reverse(), g = new Float64Array(size.length);
  for (let i = 0; i < g.length; i++) g[i] = (parseInt(growth.slice(3 * i, 3 * i + 3), 36) - 23328) / 1000;
  return { size, g, lost: unpack(lost, unit) };
}

/* ── two estimators of the exponent of P(size > S) = a/S^ζ, for sizes in falling order ── */
/** Both estimates for the n largest, for every n = 1…N, in one pass. rank: slope of ln(rank − 1/2) on ln(size); hill: Hill's estimator without its small-sample bias. */
export function tailFits(sizes) {
  const N = sizes.length, rank = new Float64Array(N + 1).fill(NaN), hill = new Float64Array(N + 1).fill(NaN), level = new Float64Array(N + 1).fill(NaN);
  const x0 = Math.log(sizes[0]); let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (let n = 1; n <= N; n++) {
    const x = Math.log(sizes[n - 1]) - x0, y = Math.log(n - 0.5); sx += x; sy += y; sxx += x * x; sxy += x * y;
    if (n < 4) continue;
    const den = n * sxx - sx * sx; if (den > 1e-9) { rank[n] = -(n * sxy - sx * sy) / den; level[n] = (sy + rank[n] * sx) / n + rank[n] * x0; }
    const s = sx - n * x; if (s > 1e-9) hill[n] = (n - 2) / s;
  }
  return { rank, hill, level };
}
export const rankError = (z, n) => z * Math.sqrt(2 / n);
export const hillError = (z, n) => z / Math.sqrt(n - 3);
/** How many of the sizes (falling order) are at least c. */
export function countAbove(sizes, c) { let a = 0, b = sizes.length; while (a < b) { const m = (a + b) >> 1; if (sizes[m] >= c) a = m + 1; else b = m; } return a; }
/** Both fits of the n largest, with standard errors. Fewer than MIN_CITIES are not fitted. */
export const MIN_CITIES = 15;
export function fitTop(fits, n) {
  if (n < MIN_CITIES) return null;
  const rank = fits.rank[n], hill = fits.hill[n];
  return { n, rank, rankSe: rankError(rank, n), hill, hillSe: hillError(hill, n), level: fits.level[n] };
}
/** Does the 95% interval z ± 1.96 se contain the target? */
export const covers = (z, se, target = 1) => Math.abs(z - target) <= 1.96 * se;
/** Slope when software fits ln(rank) on ln(size), with the standard error it prints. */
export function naiveFit(sizes, n) {
  let sx = 0, sy = 0; for (let i = 0; i < n; i++) { sx += Math.log(sizes[i]); sy += Math.log(i + 1); }
  let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const x = Math.log(sizes[i]) - sx / n, y = Math.log(i + 1) - sy / n; a += x * x; b += x * y; c += y * y; }
  const slope = b / a; return { slope: -slope, se: Math.sqrt((c - b * slope) / (n - 2) / a) };
}

/* ── the lognormal as a rival ── */
/** ln[exp(x²) erfc(x)]: series for small |x|, continued fraction for large x. */
export function lnErfcx(x) {
  if (x < 0) { const e = Math.exp(-x * x); return x < -5 ? x * x + Math.LN2 : x * x + Math.log(2 - Math.exp(lnErfcx(-x)) * e); }
  if (x < 2) { let t = x, s = x; for (let k = 1; k < 80; k++) { t *= (-x * x) / k; s += t / (2 * k + 1); } return x * x + Math.log(1 - (2 / Math.sqrt(Math.PI)) * s); }
  let f = 0; for (let k = 120; k > 0; k--) f = (k / 2) / (x + f); return -Math.log((x + f) * Math.sqrt(Math.PI));
}
/** Upper tail of the standard normal law. */
export const upper = (z) => 0.5 * Math.exp(lnErfcx(z / Math.SQRT2) - (z * z) / 2);
export function logMoments(sizes) { let m = 0, s = 0; for (const x of sizes) m += Math.log(x); m /= sizes.length; for (const x of sizes) s += (Math.log(x) - m) ** 2; return { mean: m, sd: Math.sqrt(s / sizes.length) }; }
/** ln ∫₀^∞ exp(−ax − bx²) dx */
export function lnZ(a, b) { if (b < 1e-12) return a > 0 ? -Math.log(a) : Infinity; const r = Math.sqrt(b); return Math.log(Math.sqrt(Math.PI) / (2 * r)) + lnErfcx(a / (2 * r)); }
/** x = ln(size/smallest) in a tail of n sizes with mean m and mean square q. A power law is exp(−ax), a cut lognormal exp(−ax − bx²), b ≥ 0.
 *  Returns the best a and b and `gain`, the rise of the log-likelihood over the best power law. */
export function bend(n, m, q) {
  const line = -1 - Math.log(m); if (q >= 2 * m * m) return { a: 1 / m, b: 0, gain: 0 };
  // for each b the best a solves mean(a, b) = m; ln L is concave in (a, b)
  const f = (a, b) => -a * m - b * q - lnZ(a, b);
  const best = (b) => { let lo = -40 * b * m - 2 / m, hi = 1.0001 / m; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2, Z = lnZ(c, b), mean = (Math.exp(-Z) - c) / (2 * b); if (mean > m) lo = c; else hi = c; } return (lo + hi) / 2; };
  let lo = -14 - 2 * Math.log(m), hi = 6 - 2 * Math.log(m); const g = 0.6180339887498949, F = (u) => { const b = Math.exp(u); return f(best(b), b); };
  let c = hi - g * (hi - lo), d = lo + g * (hi - lo), fc = F(c), fd = F(d);
  for (let i = 0; i < 34; i++) if (fc > fd) { hi = d; d = c; fd = fc; c = hi - g * (hi - lo); fc = F(c); } else { lo = c; c = d; fc = fd; d = lo + g * (hi - lo); fd = F(d); }
  const b = Math.exp((lo + hi) / 2), a = best(b); return { a, b, gain: Math.max(0, n * (f(a, b) - line)) };
}
/** bend() for the n largest of a list in falling order. */
export function bendTop(sizes, n) { const x0 = Math.log(sizes[n - 1]); let m = 0, q = 0; for (let i = 0; i < n; i++) { const x = Math.log(sizes[i]) - x0; m += x; q += x * x; } return bend(n, m / n, q / n); }

/* ── random proportionate growth ── */
export function rng32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** The exponent of the balanced state with a floor at the share f of the mean size (Gabaix 1999, Proposition 1). */
export const floorExponent = (f) => 1 / (1 - f);
/** The same for a country of only n cities, where the largest cannot exceed the whole: the ζ for which a power law cut at f and at n (in units of the mean) has mean 1. Computed here, not from Gabaix. */
export function finiteExponent(f, n) {
  const r = Math.log(n / f), mean = (z) => { const w = (k) => (Math.abs(k) < 1e-6 ? r : -Math.expm1(-k * r) / k); return (f * w(z - 1)) / w(z); };
  let lo = 0.01, hi = 60; for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; if (mean(z) > 1) lo = z; else hi = z; } return (lo + hi) / 2;
}
/** The total variance σ²t after which 2,400 cities that start equal have settled: before it nearly every run, or many, still lie above the balance (counted over seeds; see the test file). A low floor takes longer. */
export const settled = (f) => (f < 0.05 ? 9 : f < 0.1 ? 7 : 5);
/** The luck of n cities: for every step a standard normal number z and a uniform number u for each city, and the running sums of z. */
export function cityLuck({ n = 2400, steps = 160, seed = 1 }) {
  const R = rng32(seed), z = new Float32Array(n * steps), u = new Float32Array(n * steps), walk = [new Float32Array(n)];
  for (let i = 0; i < z.length; i += 2) { let a, b, q; do { a = 2 * R() - 1; b = 2 * R() - 1; q = a * a + b * b; } while (q >= 1 || q === 0); const k = Math.sqrt((-2 * Math.log(q)) / q); z[i] = a * k; if (i + 1 < z.length) z[i + 1] = b * k; }
  for (let i = 0; i < u.length; i++) u[i] = Math.log(1 - R());
  for (let t = 0; t < steps; t++) { const W = new Float32Array(n); for (let i = 0; i < n; i++) W[i] = walk[t][i] + z[t * n + i]; walk.push(W); }
  return { n, steps, z, u, walk };
}
/** Without a floor: log sizes after t steps of variance s². All start equal, and the expected size stays. */
export const freeCities = (luck, s, t) => luck.walk[t].map((w) => s * w - (s * s * t) / 2);
/** With a floor at the share f of the mean size: log sizes relative to the mean, for every step. The reflection inside a step is exact; the growth of the mean is taken out during and after each step. */
export function heldCities({ n, steps, z, u }, s, f) {
  const b = Math.log(f), near = b + 6 * s, half = (s * s) / 2, held = [new Float32Array(n)]; let rise = 0;
  for (let t = 1; t <= steps; t++) {
    const H = held[t - 1], N = new Float32Array(n), at = (t - 1) * n; let sum = 0;
    for (let i = 0; i < n; i++) {
      const X = s * z[at + i] - half - rise, h0 = H[i]; let h = h0 + X;
      if (h0 < near) { const low = h0 + (X - Math.sqrt(X * X - 4 * half * u[at + i])) / 2; if (low < b) h += b - low; } // lowest point of the path inside the step
      N[i] = h; sum += Math.exp(h);
    }
    const m = Math.log(sum / n); rise += 0.3 * m; for (let i = 0; i < n; i++) N[i] = Math.max(b, N[i] - m); held.push(N);
  }
  return held;
}
/** The rank − 1/2 slope of the k largest of log sizes; `sorted` in falling order. */
export function topSlope(sorted, k) { let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < k; i++) { const x = sorted[i], y = Math.log(i + 0.5); sx += x; sy += y; sxx += x * x; sxy += x * y; } const den = k * sxx - sx * sx; return den > 1e-12 ? -(k * sxy - sx * sy) / den : Infinity; }
/** Slope the largest share p of a lognormal shows, for log variance V: least squares of ln(rank) on the quantiles. */
export function normalSlope(V, p = 0.1, n = 3000) { const k = Math.round(p * n), xs = Float64Array.from({ length: k }, (_, i) => normalQuantile((i + 0.5) / n)); return topSlope(xs, k) / Math.sqrt(V); }
/** z with upper tail p, by bisection. */
export function normalQuantile(p) { let a = -9, b = 9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (upper(m) > p) a = m; else b = m; } return (a + b) / 2; }

/* ── doubling and halving ── */
/** Shares of cities on the sizes 1, 2, 4, … after t steps, when half of them start at size 4 and half at size 8: in each step a city doubles with chance p, else halves; at the floor it stays instead of halving. */
export function ladder(p, t, levels = 100) {
  let a = new Float64Array(levels); a[2] = a[3] = 0.5;
  for (let k = 0; k < t; k++) { const b = new Float64Array(levels); for (let i = 0; i < levels; i++) { b[Math.min(levels - 1, i + 1)] += p * a[i]; b[Math.max(0, i - 1)] += (1 - p) * a[i]; } a = b; }
  return a;
}
export const ladderExponent = (p) => Math.log2((1 - p) / p);
/** Share of the cities that stand on another step than in the balanced state: half the sum of the absolute differences. */
export function ladderDistance(a, p) { const q = p / (1 - p); if (q >= 1) return 1; let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - (1 - q) * q ** i); return d / 2; }

/* ── growth against size ── */
/** Least squares of y on x over [from, end): slope with the ordinary and the robust (HC1) standard error, r². */
export function regress(x, y, from = 0, to = x.length) {
  const n = to - from; let mx = 0, my = 0; for (let i = from; i < to; i++) { mx += x[i]; my += y[i]; } mx /= n; my /= n;
  let a = 0, b = 0, c = 0; for (let i = from; i < to; i++) { const u = x[i] - mx, w = y[i] - my; a += u * u; b += u * w; c += w * w; }
  const slope = b / a, rss = c - slope * b; let r = 0; for (let i = from; i < to; i++) { const u = x[i] - mx, e = y[i] - my - slope * u; r += u * u * e * e; }
  return { n, slope, mx, my, se: Math.sqrt(rss / (n - 2) / a), robust: Math.sqrt((r / (a * a)) * (n / (n - 2))), r2: c ? (slope * b) / c : 0 };
}
/** Equal groups in order of size: mean x, mean y, error of the mean, spread. */
export function groups(x, y, k, from = 0) {
  const n = x.length - from; return Array.from({ length: k }, (_, g) => { const a = from + Math.floor((g * n) / k), b = from + Math.floor(((g + 1) * n) / k), m = b - a; let mx = 0, my = 0, v = 0; for (let i = a; i < b; i++) { mx += x[i]; my += y[i]; } mx /= m; my /= m; for (let i = a; i < b; i++) v += (y[i] - my) ** 2; const sd = Math.sqrt(v / (m - 1)); return { x: mx, y: my, sd, se: sd / Math.sqrt(m), n: m, lo: x[a], hi: x[b - 1] }; });
}
