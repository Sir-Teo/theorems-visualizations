// Models for MATHBIO 7.11–7.13: malaria between people and mosquitoes, measles with school terms, epidemics on networks.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
/** Small seeded generator (mulberry32) with a scrambled seed. */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 7.11 malaria ── */
/** Chances per bite (mosquito to person b, person to mosquito c) and recovery rate per day: Smith & McKenzie 2004, Fig. 2. */
export const B = 0.5, C = 0.5, R = 0.01;
/** The round trip of the parasite. m mosquitoes per person, a bites on people per mosquito and day, life = 1/g and n in days. */
export function trip({ m, a, life, n }) {
  const g = 1 / life, bites = (m * a) / R, carriers = bites * C, survive = Math.exp(-g * n), ready = carriers * survive, later = ready * a * life, R0 = later * B;
  return { bites, carriers, survive, ready, later, R0, each: a * B * life * survive, gn: g * n };
}
/** Settings after a measure that divides one quantity by z. 'life': the numbers are kept up; 'gone': dead mosquitoes are not replaced. */
export function after(p, what, z) { return { ...p, m: what === 'numbers' || what === 'gone' ? p.m / z : p.m, a: what === 'biting' ? p.a / z : p.a, life: what === 'life' || what === 'gone' ? p.life / z : p.life }; }
/** By how much the measure divides R0, from the closed formulas (z = 2: halving). */
export const divides = (what, z, gn) => ({ numbers: z, biting: z * z, life: z * Math.exp(gn * (z - 1)), gone: z * z * Math.exp(gn * (z - 1)) })[what];
/** Above this g·n a shorter life (numbers kept up) beats fewer bites. Tends to 1 for small changes. */
export const crossing = (z) => (Math.abs(z - 1) < 1e-9 ? 1 : Math.log(z) / (z - 1));
/** Long-run share of people infected: (R0 − 1)/(R0 + ac/g), or 0. */
export function level(p) { const { R0 } = trip(p); return R0 <= 1 ? 0 : (R0 - 1) / (R0 + p.a * C * p.life); }
/** Infected people X (share), infected mosquitoes Y and infective mosquitoes Z (per person), with the parasite's delay of n days.
 *  Starts at the balance of p; from day 0 on the settings q hold. kept: the number of mosquitoes is held. Steps of h days. */
export function village(p, q, days, kept, h = 0.25) {
  const N = Math.round(days / h), lag = Math.round(p.n / h), g0 = 1 / p.life, g = 1 / q.life, x0 = level(p), u0 = (p.a * C * x0) / (g0 + p.a * C * x0);
  const X = new Float64Array(N + 1), M = new Float64Array(N + 1), Y = new Float64Array(N + 1), Z = new Float64Array(N + 1), inflow = new Float64Array(N + 1);
  // numbers cut directly jump at day 0; a shorter life without replacement lets the number sink at the new death rate
  const cut = q.life === p.life ? q.m / p.m : 1; X[0] = x0; M[0] = p.m * cut; Y[0] = u0 * M[0]; Z[0] = Y[0] * Math.exp(-g0 * p.n); const old = p.a * C * x0 * p.m * (1 - u0) * cut; inflow[0] = q.a * C * x0 * (M[0] - Y[0]);
  const ripe = (k) => { const s = k * h, i = k - lag; return i >= 0 ? inflow[i] * Math.exp(-g * p.n) : old * Math.exp(-g0 * (p.n - s) - g * s); };
  // u' = p − q u solved exactly over h with fixed p, q; the second pass uses the mean of p and q at both ends. Stable at every setting.
  const go = (u, p1, q1) => p1 / q1 + (u - p1 / q1) * Math.exp(-q1 * h), fade = Math.exp(-g * h);
  for (let k = 0; k < N; k++) {
    M[k + 1] = kept ? M[k] : q.m + (M[k] - q.m) * fade;
    const w = (ripe(k) + (k + 1 === lag ? old * Math.exp(-g * p.n) : ripe(k + 1))) / 2, z = go(Z[k], w, g), f0 = q.a * B * Z[k], f = (f0 + q.a * B * z) / 2, x = go(X[k], f, f + R), c = (q.a * C * (X[k] + x)) / 2, y = go(Y[k], (c * (M[k] + M[k + 1])) / 2, c + g);
    X[k + 1] = x; Y[k + 1] = y; Z[k + 1] = z; inflow[k + 1] = q.a * C * x * (M[k + 1] - y);
  }
  return { h, X, M, Y, Z };
}
/** Lives of `count` mosquitoes that have just taken up the parasite: length of life and the days of the bites that infect a person. */
export function lives({ a, life, n }, count, seed) {
  const r = rng(seed * 7919 + 3); return Array.from({ length: count }, () => { const end = -life * Math.log(1 - r()), hits = []; let bites = 0; for (let t = n; ;) { t -= Math.log(1 - r()) / a; if (t > end) break; bites++; if (r() < B) hits.push(t); } return { end, bites, hits }; }).sort((p, q) => q.end - p.end);
}

/* ── 7.12 measles ── */
/** Days of the year (1–365) in school term, England and Wales, as coded in the SBIED course notes. */
export const TERMS = [[7, 100], [115, 199], [252, 300], [308, 356]];
const TERM = new Uint8Array(365); for (const [a, b] of TERMS) for (let d = a; d <= b; d++) TERM[d - 1] = 1;
export const inTerm = (day) => TERM[day - 1] === 1, SCHOOL = 277 / 365;
/** Rates per year: latent 8 days, infectious 5 days, births = deaths = 20 per 1,000 people. */
const SIG = 365 / 8, GAM = 73; export const MU = 0.02;
/** The four starting points: share susceptible and share infectious on 1 January. */
export const STARTS = [[0.045, 1e-5], [0.05, 1e-3], [0.06, 1e-4], [0.08, 1e-3]];
/** SEIR with school terms. births: relative recruitment of every year (1 = 20 per 1,000). RK4 with one-day steps, which end at the term dates.
 *  Returns yearly infections divided by 20 per 1,000 people, and for the last `keep` years the share infectious every day and new infections per day. */
export function measles({ R0, alpha, s0, i0, births, years, keep = 0, steps = 1 }) {
  const n = births ? births.length : years, h = 1 / 365 / steps, K = SIG + MU, G = GAM + MU, beta = (R0 * G * K) / SIG, hi = beta * (1 + 2 * (1 - SCHOOL) * alpha), lo = beta * (1 - 2 * SCHOOL * alpha), total = new Float64Array(n), daily = new Float64Array(365 * keep), ill = new Float64Array(365 * keep);
  let s = s0, e = i0 * (GAM / SIG), i = i0; const first = n - keep;
  for (let y = 0; y < n; y++) {
    const m = MU * (births ? births[y] : 1); let c = 0;
    for (let d = 0; d < 365; d++) {
      const b = TERM[d] ? hi : lo; let was = c; if (y >= first) ill[365 * (y - first) + d] = i;
      for (let q = 0; q < steps; q++) {
        const n1 = b * s * i, s1 = m - n1 - MU * s, e1 = n1 - K * e, i1 = SIG * e - G * i, sa = s + (h / 2) * s1, ea = e + (h / 2) * e1, ia = i + (h / 2) * i1;
        const n2 = b * sa * ia, s2 = m - n2 - MU * sa, e2 = n2 - K * ea, i2 = SIG * ea - G * ia, sb = s + (h / 2) * s2, eb = e + (h / 2) * e2, ib = i + (h / 2) * i2;
        const n3 = b * sb * ib, s3 = m - n3 - MU * sb, e3 = n3 - K * eb, i3 = SIG * eb - G * ib, sc = s + h * s3, ec = e + h * e3, ic = i + h * i3;
        const n4 = b * sc * ic, s4 = m - n4 - MU * sc, e4 = n4 - K * ec, i4 = SIG * ec - G * ic;
        s += (h / 6) * (s1 + 2 * s2 + 2 * s3 + s4); e += (h / 6) * (e1 + 2 * e2 + 2 * e3 + e4); i += (h / 6) * (i1 + 2 * i2 + 2 * i3 + i4); c += (h / 6) * (n1 + 2 * n2 + 2 * n3 + n4);
      }
      if (y >= first) daily[365 * (y - first) + d] = c - was;
    }
    total[y] = c / MU;
  }
  return { total, daily, ill };
}
/** Shortest repeat (1 to 8 years) of the last 16 yearly totals, or 0. */
export function cycle(total, tol = 0.01) { const x = Array.from(total).slice(-16), top = Math.max(...x); for (let p = 1; p <= 8; p++) if (x.every((v, k) => k < p || Math.abs(v - x[k - p]) <= tol * top)) return p; return 0; }
export function correlation(x, y) { const a = mean(x), b = mean(y); let u = 0, v = 0, w = 0; for (let k = 0; k < x.length; k++) { u += (x[k] - a) * (y[k] - b); v += (x[k] - a) ** 2; w += (y[k] - b) ** 2; } return u / Math.sqrt(v * w); }

/* ── 7.13 networks ── */
export const MEAN = 4;
/** Chances of 0, 1, 2 ... contacts, always with mean 4. spread: k of the negative binomial; cap: largest number allowed for 'hubs'. */
export function degreeLaw(kind, { spread = 1, cap = 100 } = {}) {
  if (kind === 'equal') return [0, 0, 0, 0, 1];
  if (kind === 'poisson') { const p = [Math.exp(-MEAN)]; for (let k = 1; k <= 40; k++) p.push((p[k - 1] * MEAN) / k); return p; }
  if (kind === 'uneven') { const q = MEAN / (MEAN + spread), p = [(1 - q) ** spread]; for (let k = 1; k <= 2000; k++) { p.push((p[k - 1] * q * (k - 1 + spread)) / k); if (k > 40 && p[k] < 1e-13) break; } return p; }
  const g = exponent(cap), p = [0, 0]; let s = 0; for (let k = 2; k <= cap; k++) { p.push(k ** -g); s += p[k]; } return p.map((x) => x / s);
}
/** Exponent of P(k) ~ k^-g on 2..cap that gives mean 4. */
export function exponent(cap) { let lo = -1, hi = 6; for (let j = 0; j < 60; j++) { const g = (lo + hi) / 2; let s = 0, t = 0; for (let k = 2; k <= cap; k++) { const w = k ** -g; s += w; t += k * w; } if (t / s > MEAN) lo = g; else hi = g; } return (lo + hi) / 2; }
/** Degrees of N people, one draw from each of N equal slices of the law; one contact end is added if their number is odd. */
export function degrees(p, N, seed) { const r = rng(seed * 104729 + 7), out = new Int32Array(N); let k = 0, c = p[0], sum = 0; for (let i = 0; i < N; i++) { const u = (i + r()) / N; while (c < u && k < p.length - 1) c += p[++k]; out[i] = k; sum += k; } for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = out[i]; out[i] = out[j]; out[j] = t; } if (sum % 2) out[0]++; return out; }
/** Mean, mean square and the ratios built from them. contact: mean degree of a person reached along a contact. T, mf: exact and mean-field threshold. */
export function moments(deg) { let a = 0, b = 0, top = 0; for (const k of deg) { a += k; b += k * k; if (k > top) top = k; } const N = deg.length, k1 = a / N, k2 = b / N; return { k1, k2, top, contact: k2 / k1, onward: k2 / k1 - 1, T: k1 / (k2 - k1), mf: k1 / k2 }; }
/** Joins the contact ends in random pairs. sorted: people meet others with a similar number of contacts. */
export function wire(deg, seed, sorted = false) {
  const r = rng(seed * 15485863 + 11), E2 = deg.reduce((s, k) => s + k, 0), ends = new Int32Array(E2); let c = 0;
  if (sorted) { const by = Array.from(deg.keys()).sort((i, j) => deg[i] - deg[j]), key = new Float64Array(E2), raw = new Int32Array(E2); for (const i of by) for (let q = 0; q < deg[i]; q++) { raw[c] = i; key[c] = c / E2 + 0.1 * r(); c++; } const o = Array.from(key.keys()).sort((i, j) => key[i] - key[j]); o.forEach((i, j) => { ends[j] = raw[i]; }); }
  else { deg.forEach((k, i) => { for (let q = 0; q < k; q++) ends[c++] = i; }); for (let i = E2 - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = ends[i]; ends[i] = ends[j]; ends[j] = t; } }
  return ends; // contact j joins ends[2j] and ends[2j + 1]
}
/** Opens the contacts one by one in random order (Newman and Ziff) and returns the largest group reached, as a share of N, at bins + 1 values of T. */
export function sweepT(N, ends, seed, bins = 200, rounds = 4) {
  const E = ends.length / 2, out = new Float64Array(bins + 1), r = rng(seed * 32452843 + 5), order = Int32Array.from({ length: E }, (_, i) => i), up = new Int32Array(N);
  const root = (x) => { while (up[x] >= 0) { if (up[up[x]] >= 0) up[x] = up[up[x]]; x = up[x]; } return x; };
  for (let q = 0; q < rounds; q++) {
    for (let i = E - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; } up.fill(-1); let best = 1, bin = 0;
    for (let m = 0; m <= E; m++) { while (bin <= bins && Math.round((bin * E) / bins) === m) out[bin++] += best / N / rounds; if (m === E) break; let a = root(ends[2 * order[m]]), b = root(ends[2 * order[m] + 1]); if (a !== b) { if (up[a] > up[b]) [a, b] = [b, a]; up[a] += up[b]; up[b] = a; if (-up[a] > best) best = -up[a]; } }
  }
  return out;
}
/** Share reached by a large outbreak in the limit of a very large random network with these degrees. */
export function giant(deg, T) { const n = [], N = deg.length; for (const k of deg) n[k] = (n[k] ?? 0) + 1; const list = Object.entries(n).map(([k, c]) => [+k, c / N]), k1 = list.reduce((s, [k, p]) => s + k * p, 0), k2 = list.reduce((s, [k, p]) => s + k * (k - 1) * p, 0); if ((T * k2) / k1 <= 1) return 0; let u = 0; for (let j = 0; j < 4000; j++) { const v = 1 - T + T * u, w = list.reduce((s, [k, p]) => s + (k ? k * p * v ** (k - 1) : 0), 0) / k1; if (Math.abs(w - u) < 1e-12) { u = w; break; } u = w; } const v = 1 - T + T * u; return 1 - list.reduce((s, [k, p]) => s + p * v ** k, 0); }
/** Who has contact with whom, as flat lists. */
export function neighbours(N, ends) { const at = new Int32Array(N + 1); for (const i of ends) at[i + 1]++; for (let i = 0; i < N; i++) at[i + 1] += at[i]; const fill = at.slice(0, N), to = new Int32Array(ends.length); for (let j = 0; j < ends.length; j += 2) { to[fill[ends[j]]++] = ends[j + 1]; to[fill[ends[j + 1]]++] = ends[j]; } return { at, to }; }
/** One outbreak in generations: every infected person passes the infection along each contact with chance T. from[i]: who infected i. */
export function outbreak(N, net, T, seed, first = -1) { const r = rng(seed * 49979687 + 1), gen = new Int16Array(N).fill(-1), from = new Int32Array(N).fill(-1), who = [first >= 0 ? first : Math.floor(r() * N)]; gen[who[0]] = 0; for (let q = 0; q < who.length; q++) { const i = who[q]; for (let j = net.at[i]; j < net.at[i + 1]; j++) { const k = net.to[j]; if (k !== from[i] && gen[k] < 0 && r() < T) { gen[k] = gen[i] + 1; from[k] = i; who.push(k); } } } return { gen, from, who }; }
/** Mean degree of all people infected in generation 0, 1, 2 ..., over many outbreaks from random first cases; count: how many people that is. */
export function waves(N, deg, net, T, runs, seed, most = 40) { const sum = new Float64Array(most + 1), count = new Float64Array(most + 1); for (let q = 0; q < runs; q++) { const z = outbreak(N, net, T, seed * 1000 + q); for (const i of z.who) if (z.gen[i] <= most) { sum[z.gen[i]] += deg[i]; count[z.gen[i]]++; } } return { mean: Array.from(sum, (s, g) => (count[g] ? s / count[g] : NaN)), count: Array.from(count) }; }
/** Places for a drawing: springs along contacts, repulsion between all, in the unit disc. */
export function place(N, ends, seed, rounds = 160) {
  const r = rng(seed * 31 + 9), x = new Float64Array(N), y = new Float64Array(N), fx = new Float64Array(N), fy = new Float64Array(N), k = Math.sqrt(3 / N), linked = new Uint8Array(N); for (const i of ends) linked[i] = 1; for (let i = 0; i < N; i++) { const a = 2 * Math.PI * r(), b = Math.sqrt(r()); x[i] = b * Math.cos(a); y[i] = b * Math.sin(a); }
  for (let q = 0; q < rounds; q++) {
    fx.fill(0); fy.fill(0); for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) { const dx = x[i] - x[j], dy = y[i] - y[j], d2 = dx * dx + dy * dy + 1e-4, f = (k * k) / d2; fx[i] += f * dx; fy[i] += f * dy; fx[j] -= f * dx; fy[j] -= f * dy; }
    for (let j = 0; j < ends.length; j += 2) { const a = ends[j], b = ends[j + 1], dx = x[a] - x[b], dy = y[a] - y[b], d = Math.hypot(dx, dy), f = (0.25 * d) / k; fx[a] -= f * dx; fy[a] -= f * dy; fx[b] += f * dx; fy[b] += f * dy; }
    const hot = 0.12 * (1 - q / rounds) + 0.002; for (let i = 0; i < N; i++) { const pull = linked[i] ? 1.2 : 2.2; fx[i] -= pull * x[i]; fy[i] -= pull * y[i]; const d = Math.hypot(fx[i], fy[i]) + 1e-12, s = Math.min(d, hot) / d; x[i] += s * fx[i]; y[i] += s * fy[i]; }
  }
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, Math.hypot(x[i], y[i])); return Array.from(x, (v, i) => [v / top, y[i] / top]);
}
