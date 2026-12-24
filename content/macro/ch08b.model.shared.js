// Models of MACRO 8.5 to 8.8. No drawing here.
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const mean = (xs) => { let s = 0; for (const x of xs) s += x; return s / xs.length; };
export const sd = (xs) => { const m = mean(xs); let s = 0; for (const x of xs) s += (x - m) ** 2; return Math.sqrt(s / xs.length); };
/** Correlation; null when one of the two does not vary. */
export function corr(xs, ys) { const a = mean(xs), b = mean(ys); let p = 0, q = 0, r = 0; for (let i = 0; i < xs.length; i++) { const u = xs[i] - a, w = ys[i] - b; p += u * w; q += u * u; r += w * w; } return q < 1e-24 || r < 1e-24 ? null : p / Math.sqrt(q * r); }
/** Seeded standard normal numbers (mulberry32 with Box and Muller's transform). */
export function normals(seed, n) {
  let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, out = new Float64Array(n);
  for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - u())), a = 2 * Math.PI * u(); out[i] = r * Math.cos(a); if (i + 1 < n) out[i + 1] = r * Math.sin(a); } return out;
}

/* ── 8.5: one demand shock, one supply shock ── */
/** Logs in percent, measured from the start. Demand: y + p = d. Supply: p = expected + k·y + s. Returns the crossing. */
export const cross = (d, s, k, expected = 0) => { const y = (d - expected - s) / (1 + k); return { y, p: d - y }; };
/** Year 1 with both shocks, and year 2, when people expect the prices of year 1 and no new shock comes. */
export const twoYears = (d, s, k) => { const one = cross(d, s, k), two = cross(d, 0, k, one.p); return { one, two }; };
/** What the signs of the two changes say. Changes smaller than `tol` count as none. */
export const signs = (dy, dp, tol = 1e-9) => (Math.abs(dy) < tol || Math.abs(dp) < tol ? 'none' : dy * dp > 0 ? 'demand' : 'supply');

/** The record. Windows of `len` quarters from quarter i: growth and inflation at a yearly rate (log points), each less its own rate over the `base` quarters before. */
export function windowOf(us, i, len, base) {
  if (i - base < 0 || i + len >= us.gdp.length) return null;
  const rate = (xs, a, b) => (400 * Math.log(xs[b] / xs[a])) / (b - a), g = rate(us.gdp, i, i + len), f = rate(us.deflator, i, i + len), g0 = rate(us.gdp, i - base, i), f0 = rate(us.deflator, i - base, i);
  return { i, growth: g, inflation: f, growthBefore: g0, inflationBefore: f0, x: g - g0, y: f - f0 };
}
/** The label of a window. Changes are rounded to 0.01 points, as the page prints them; one below 0.1 points gives no sign. */
export const windowSign = (w) => signs(Number(w.x.toFixed(2)), Number(w.y.toFixed(2)), 0.1);
export const windows = (us, len, base) => us.gdp.map((_, i) => windowOf(us, i, len, base)).filter(Boolean);
export const quarterName = (us, i) => `${us.start + Math.floor(i / 4)}Q${(i % 4) + 1}`;
export const quarterIndex = (us, name) => 4 * (Number(name.slice(0, 4)) - us.start) + Number(name[5]) - 1;
export const ERAS = [['1950–69', 1950, 1970], ['1970–82', 1970, 1983], ['1983–2019', 1983, 2020], ['since 2020', 2020, 2100]];
/** Share of windows in which output and prices left their paths in the same direction, among those with a clear sign; a window belongs to the era of its first quarter of change. */
export const shares = (us, all) => ERAS.map(([name, a, b]) => { const w = all.filter((q) => { const t = us.start + (q.i + 1) / 4; return t >= a && t < b && windowSign(q) !== 'none'; }), same = w.filter((q) => windowSign(q) === 'demand').length; return { name, n: w.length, same, share: w.length ? same / w.length : null }; });

/* ── 8.6: scattered markets (Lucas 1973) ── */
/** Effect π of one point of surprise spending on output: the root of π = t²g / ((1−π)²v + t²(1+g)). v and t2 are variances of spending growth and of local prices. */
export function piOf(v, t2, g) { let lo = 0, hi = 1; for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if ((t2 * g) / ((1 - m) ** 2 * v + t2 * (1 + g)) > m) lo = m; else hi = m; } return (lo + hi) / 2; }
/** Everything about one economy: demand noise sx, local noise st (same units), supply response g. */
export function islands(sx, st, g) { const pi = piOf(sx * sx, st * st, g), s = sx * (1 - pi), q = (st * st) / (s * s + st * st); return { pi, s, q, general: 1 - q }; }
/** Mean squared error of the guess “share w of the price surprise is general”. */
export const guessError = (w, s, st) => ((1 - w) * s) ** 2 + (w * st) ** 2;
/** Prices as n suppliers met them: general surprise P − P̄ and local shock z. */
export function encounters(n, seed, s, st) { const r = normals(seed, 2 * n); return Array.from({ length: n }, (_, i) => ({ general: s * r[2 * i], local: st * r[2 * i + 1] })); }
/** n local shocks that add up to nothing, in a fixed mixed order: the averages below are then those of very many markets. */
export function balanced(n) { const r = normals(41, n), half = Array.from({ length: n / 2 }, (_, i) => Math.abs(r[i]) + 0.05), all = [...half, ...half.map((x) => -x)], f = Math.sqrt(all.reduce((s, x) => s + x * x, 0) / n), order = normals(7, n); return all.map((x, i) => [x / f, order[i]]).sort((a, b) => a[1] - b[1]).map((q) => q[0]); }
/** The best parameters of the formula for given countries, by a search on a grid that is refined. */
export function fitLucas(rows) {
  const loss = (st, g) => rows.reduce((s, r) => s + (r[3] - piOf(r[2], st * st, g)) ** 2, 0); let st = 0.02, g = 2, best = loss(st, g), a = 1.5, b = 1.5;
  for (let j = 0; j < 60; j++) { let moved = false; for (const [x, y] of [[st * a, g], [st / a, g], [st, g * b], [st, g / b], [st * a, g / b], [st / a, g * b]]) { if (y > 20) continue; const f = loss(x, y); if (f < best - 1e-12) { best = f; st = x; g = y; moved = true; } } if (!moved) { a = Math.sqrt(a); b = Math.sqrt(b); } } return { st, g, loss: best };
}

/* ── 8.7: one price setter among many ── */
/** Real income less effort: demand (p)^(−e)·m at the relative price p and real money m, one hour for one unit, effort L^b/b. */
export const gain = (p, m, e, b) => p ** (1 - e) * m - (p ** -e * m) ** b / b;
/** The best relative price at real money m. */
export const bestPrice = (m, e, b) => ((e / (e - 1)) * m ** (b - 1)) ** (1 / (1 + e * (b - 1)));
/** Output when all prices are free: below 1, the best level, because of market power. */
export const freeOutput = (e, b) => ((e - 1) / e) ** (1 / (b - 1));
/** Losses in % of normal output after money changes by the share x and nobody reprices. own: what one firm forgoes; social: what everybody loses (negative in a boom). */
export function losses(x, e, b) { const m0 = freeOutput(e, b), m = m0 * (1 + x), own = gain(bestPrice(m, e, b), m, e, b) - gain(1, m, e, b), social = gain(1, m0, e, b) - gain(1, m, e, b); return { own: (100 * own) / m0, social: (100 * social) / m0, move: 100 * (bestPrice(m, e, b) - 1) }; }
/** Leading terms for a small x: own ≈ A·x², social ≈ −x/e. */
export const ownCoefficient = (e, b) => ((e - 1) * (b - 1) ** 2) / (2 * (1 + e * (b - 1)));
/** The smallest fall of money (share) at which one firm's loss reaches the menu cost, in % of output; null if none up to `max`. */
export function breakPoint(cost, e, b, max = 0.6) { if (losses(-max, e, b).own < cost) return null; let lo = 0, hi = max; for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if (losses(-m, e, b).own < cost) lo = m; else hi = m; } return hi; }
/** Money falls by the share x; a share f of the others have already set the price that is best for them. Returns the price level, their price, and what one more firm gains by moving (% of normal output). */
export function crowd(f, x, e, b) {
  const m0 = freeOutput(e, b), M = m0 * (1 + x); let P = 1, q = 1; const level = (z) => ((1 - f) + f * z ** (1 - e)) ** (1 / (1 - e));
  // the price of the movers solves q = P·best(M/P): bisection on q, on which the difference is monotone
  let lo = Math.min(1, 1 + x) * 0.98, hi = Math.max(1, 1 + x) * 1.02; for (let j = 0; j < 50; j++) { q = (lo + hi) / 2; P = level(q); if (P * bestPrice(M / P, e, b) > q) lo = q; else hi = q; }
  const m = M / P; return { P, q, m, output: m / m0, gain: (100 * (gain(q / P, m, e, b) - gain(1 / P, m, e, b))) / m0 };
}

/* ── 8.8: the real-business-cycle model, solved by linearisation in logs ── */
export const CAL = { a: 0.36, beta: 0.99, wear: 0.025, hours: 1 / 3 };
/** Every variable is x̂ = X[0]·k̂ + X[1]·z (log deviations). lab: labour-supply elasticity at given consumption (0 = hours fixed, Infinity = indivisible labour). */
export function solveRBC(rho, lab, { a: al, beta, wear } = CAL) {
  const r = 1 / beta - 1 + wear, ky = al / r, iy = wear * ky, cy = 1 - iy, R = beta * r, q = lab === 0 ? 0 : 1 / (1 / lab + al), H = [al * q, q, -q], Y = [al + (1 - al) * H[0], 1 + (1 - al) * H[1], (1 - al) * H[2]], w = wear / iy;
  const p0 = 1 - wear + w * Y[0], p1 = w * (Y[2] - cy), A = p1 * (1 - R * Y[2]), B = p0 - 1 - R * ((Y[0] - 1) * p1 + Y[2] * p0), C = -R * (Y[0] - 1) * p0, D = Math.sqrt(B * B - 4 * A * C), roots = [(-B + D) / (2 * A), (-B - D) / (2 * A)], c0 = roots.find((x) => Math.abs(p0 + p1 * x) < 1) /* the stable path */, P = p0 + p1 * c0;
  // the coefficient of z in consumption: linear equation
  const f = (b) => { const Q = w * (Y[1] + (Y[2] - cy) * b); return c0 * Q + b * rho - b - R * ((Y[0] + Y[2] * c0) * Q + (Y[1] + Y[2] * b) * rho - Q); }, c1 = -f(0) / (f(1) - f(0)), c = [c0, c1], h = [H[0] + H[2] * c0, H[1] + H[2] * c1], y = [Y[0] + Y[2] * c0, Y[1] + Y[2] * c1], i = [(y[0] - cy * c0) / iy, (y[1] - cy * c1) / iy];
  return { P, Q: w * (y[1] - cy * c1), c, h, y, i, cy, iy, ky, rho, lab };
}
/** Path after one shock of size z0 (in %), n quarters: rows of y, c, i, h, productivity, technology, capital in %. */
export function response(M, z0, n = 60) { let k = 0, z = z0; const out = []; for (let t = 0; t <= n; t++) { const g = (X) => X[0] * k + X[1] * z, y = g(M.y), h = g(M.h); out.push({ y, c: g(M.c), i: g(M.i), h, w: y - h, z, k }); k = M.P * k + M.Q * z; z *= M.rho; } return out; }

/** Hodrick–Prescott filter: the cycle x − trend, where the trend solves (I + λK'K)·trend = x. Factorised once for every length. */
const factors = new Map();
function factor(n, lam) {
  const key = n * 1e7 + lam, kept = factors.get(key); if (kept) return kept; const d = new Float64Array(n), e = new Float64Array(n), f = new Float64Array(n);
  const diag = new Float64Array(n).fill(1), one = new Float64Array(n), two = new Float64Array(n); for (let i = 0; i < n - 2; i++) { const c = [1, -2, 1]; for (let p = 0; p < 3; p++) { diag[i + p] += lam * c[p] * c[p]; } one[i] += lam * -2; one[i + 1] += lam * -2; two[i] += lam; }
  for (let i = 0; i < n; i++) { let D = diag[i]; if (i > 0) D -= e[i - 1] ** 2 * d[i - 1]; if (i > 1) D -= f[i - 2] ** 2 * d[i - 2]; d[i] = D; if (i < n - 1) e[i] = (one[i] - (i > 0 ? e[i - 1] * f[i - 1] * d[i - 1] : 0)) / D; if (i < n - 2) f[i] = two[i] / D; }
  const F = { d, e, f }; factors.set(key, F); return F;
}
export function hp(x, lam = 1600) {
  const n = x.length, { d, e, f } = factor(n, lam), t = Float64Array.from(x); for (let i = 0; i < n; i++) { if (i > 0) t[i] -= e[i - 1] * t[i - 1]; if (i > 1) t[i] -= f[i - 2] * t[i - 2]; } for (let i = 0; i < n; i++) t[i] /= d[i]; for (let i = n - 2; i >= 0; i--) { t[i] -= e[i] * t[i + 1]; if (i < n - 2) t[i] -= f[i] * t[i + 2]; } for (let i = 0; i < n; i++) t[i] = x[i] - t[i]; return t;
}
/** Five standard deviations, the correlations with output, and output's first autocorrelation, from five filtered series (output, consumption, investment, hours, output per hour). */
export const moments = (S) => ({ sd: S.map(sd), corr: S.map((s) => corr(S[0], s)), auto: corr(S[0].slice(1), S[0].slice(0, -1)) });
const LEAD = 100;
/** One made history of n quarters, in % and filtered; sigma in %. */
export function history(M, sigma, n, eps, from = 0) {
  const S = Array.from({ length: 5 }, () => new Float64Array(n)); let k = 0, z = 0;
  for (let t = 0; t < n + LEAD; t++) { z = M.rho * z + sigma * eps[from + t]; if (t >= LEAD) { const j = t - LEAD, y = M.y[0] * k + M.y[1] * z, h = M.h[0] * k + M.h[1] * z; S[0][j] = y; S[1][j] = M.c[0] * k + M.c[1] * z; S[2][j] = M.i[0] * k + M.i[1] * z; S[3][j] = h; S[4][j] = y - h; } k = M.P * k + M.Q * z; } return S.map((s) => hp(s));
}
let EPS;
/** Means over `runs` made histories; always the same random numbers, so that a change comes from the setting. */
export function average(M, sigma, n = 150, runs = 100) {
  const N = n + LEAD; if (!EPS || EPS.length < N * runs) EPS = normals(88, N * runs); const all = Array.from({ length: runs }, (_, r) => moments(history(M, sigma, n, EPS, r * N))), m = (f) => { const xs = all.map(f); return xs.some((x) => x === null) ? null : mean(xs); };
  return { sd: seq(0, 4, 4).map((j) => m((q) => q.sd[j])), corr: seq(0, 4, 4).map((j) => m((q) => q.corr[j])), auto: m((q) => q.auto) };
}
/** The US rows: five filtered series in % for the quarters from year a to the end of year b. gdp starts in 1947. */
export function usCycle(gdp, C, from, count) { const cut = (xs, off = 0) => hp(xs.slice(off + from, off + from + count).map((x) => 100 * Math.log(x))); return [cut(gdp, 28), cut(C.consumption), cut(C.investment), cut(C.hours), cut(C.productivity)]; }

/** Welfare of holding hours back. One technology shock (in %); capital and investment follow the model's path; in each quarter hours and consumption are chosen by the market when a wedge `tau` stands between
 *  the wage and what a worker keeps, or are pulled by a policy towards normal by the share s. Utility log c + ψ·log(1 − h). Returns the market's hours in % of normal, hours(s), and loss(s): what the policy costs against no policy, in % of one quarter's consumption. */
export function smoothing(rho, shock, tau, n = 400) {
  const { a, beta, wear, hours: H0 } = CAL, M = solveRBC(rho, (1 - H0) / H0), K0 = M.ky ** (1 / (1 - a)) * H0, Y0 = K0 ** a * H0 ** (1 - a), C0 = Y0 - wear * K0, psi = ((1 - tau) * (1 - a) * Y0 * (1 - H0)) / (H0 * C0), J = [], S = [], L = [], U = []; let k = 0, z = shock;
  const u = (j, save, x) => Math.log(j * Math.exp((1 - a) * x) - save) + psi * Math.log(1 - H0 * Math.exp(x)); // x = log(h/H0)
  for (let t = 0; t <= n; t++) {
    const K = K0 * Math.exp(k / 100), next = M.P * k + M.Q * z, save = K0 * Math.exp(next / 100) - (1 - wear) * K, j = Math.exp(z / 100) * K ** a * H0 ** (1 - a); let x = M.h[0] * k / 100 + M.h[1] * z / 100;
    const foc = (q) => { const y = j * Math.exp((1 - a) * q), h = H0 * Math.exp(q); return Math.log(((1 - tau) * (1 - a) * y * (1 - h)) / (h * (y - save) * psi)); };
    for (let m = 0; m < 6; m++) { const f = foc(x), d = (foc(x + 1e-5) - f) / 1e-5; x -= f / d; }
    J.push(j); S.push(save); L.push(x); U.push(u(j, save, x)); k = next; z *= rho;
  }
  return { free: L.slice(0, 41).map((x) => 100 * x), hours: (s) => L.slice(0, 41).map((x) => 100 * x * (1 - s)), loss: (s) => { let sum = 0, d = 1; for (let t = 0; t <= n; t++) { sum += d * (U[t] - u(J[t], S[t], L[t] * (1 - s))); d *= beta; } return 100 * sum; } };
}
