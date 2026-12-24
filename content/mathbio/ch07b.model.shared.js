// Models for MATHBIO 7.5–7.8: the peak and the overshoot of SIR, SIS in small towns, SIR with births. Views: ch07b.viz.js.
// In 7.5–7.7 time is counted in mean infectious periods (γ = 1); in 7.8 in years. All sizes are shares of the population.

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Seeded uniform numbers in (0, 1). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }

/** One Runge–Kutta step for a list of numbers. */
function rk4(f, y, h) { const k1 = f(y), k2 = f(y.map((v, j) => v + (h / 2) * k1[j])), k3 = f(y.map((v, j) => v + (h / 2) * k2[j])), k4 = f(y.map((v, j) => v + h * k3[j])); return y.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); }
/** Straight interpolation in a record with equal steps z.h. */
export function at(z, a, t) { const x = clamp(t / z.h, 0, a.length - 1), k = Math.min(a.length - 2, Math.floor(x)); return a[k] + (x - k) * (a[k + 1] - a[k]); }
/** The highest point of a record: the index of the top sample, refined by a parabola through its neighbours; 0 if the record starts at its top. */
export function top(z, a) { let k = 0; for (let j = 1; j < a.length; j++) if (a[j] > a[k]) k = j; if (k === 0 || k === a.length - 1) return { t: k * z.h, y: a[k] }; const u = a[k - 1], m = a[k], w = a[k + 1], d = (0.5 * (u - w)) / (u - 2 * m + w); return { t: (k + d) * z.h, y: m - 0.25 * (u - w) * d }; }

/* ── 7.5 and 7.6: one epidemic ── */
/** S' = −R(t)si, I' = R(t)si − i with step h; R(t) = R0 outside the brake and R0(1 − strength) from day `from` to `to`. */
export function sir(R0, s0, i0, T, h = 0.02, brake = null) {
  const n = Math.round(T / h), S = new Float64Array(n + 1), I = new Float64Array(n + 1); let s = s0, i = i0; S[0] = s; I[0] = i;
  for (let k = 1; k <= n; k++) {
    const mid = (k - 0.5) * h, R = brake && mid > brake.from && mid < brake.to ? R0 * (1 - brake.strength) : R0;
    const f1 = R * s * i, g1 = f1 - i, s2 = s - (h / 2) * f1, i2 = i + (h / 2) * g1, f2 = R * s2 * i2, g2 = f2 - i2, s3 = s - (h / 2) * f2, i3 = i + (h / 2) * g2, f3 = R * s3 * i3, g3 = f3 - i3, s4 = s - h * f3, i4 = i + h * g3, f4 = R * s4 * i4, g4 = f4 - i4;
    s -= (h / 6) * (f1 + 2 * f2 + 2 * f3 + f4); i += (h / 6) * (g1 + 2 * g2 + 2 * g3 + g4); S[k] = s; I[k] = i;
  }
  return { h, S, I };
}
/** Highest share infected at one time: exact from the conserved quantity; the start itself if R0·s0 ≤ 1. */
export const peakHeight = (R0, s0, i0) => (R0 * s0 <= 1 ? i0 : i0 + s0 - (1 + Math.log(R0 * s0)) / R0);
/** Susceptible share left at the end: the smaller root of s = s0·exp(−R0(s0 + i0 − s)). For i0 = 0 and R0·s0 ≤ 1 nothing happens. */
export function left(R0, s0, i0 = 0) {
  if (i0 <= 0 && R0 * s0 <= 1 + 1e-12) return s0; let s = 0;
  for (let k = 0; k < 200; k++) { const e = s0 * Math.exp(-R0 * (s0 + i0 - s)), next = s - (e - s) / (R0 * e - 1); if (!(Math.abs(next - s) > 1e-15)) return next; s = next; } return s; // Newton from the left: the difference is convex
}
/** How far the susceptible share ends below 1/R0; null if it did not start above. */
export const overshoot = (R0, s0, i0 = 0) => (R0 * s0 <= 1 ? null : 1 / R0 - left(R0, s0, i0));
/** With latent time L (in infectious periods): S' = −R0si, E' = R0si − E/L, I' = E/L − i, all start in E. L = 0 gives SIR. */
export function seir(R0, L, seed, T, h = 0.02) {
  const n = Math.round(T / h), S = new Float64Array(n + 1), I = new Float64Array(n + 1), X = new Float64Array(n + 1), N = new Float64Array(n + 1); // X = E + I, N = new infections per infectious period
  if (L === 0) { const z = sir(R0, 1 - seed, seed, T, h); for (let k = 0; k <= n; k++) { S[k] = z.S[k]; I[k] = X[k] = z.I[k]; N[k] = R0 * S[k] * I[k]; } return { h, S, I, X, N }; }
  let s = 1 - seed, e = seed, i = 0; const c = 1 / L;
  for (let k = 0; k <= n; k++) {
    S[k] = s; I[k] = i; X[k] = e + i; N[k] = R0 * s * i;
    const a1 = R0 * s * i, b1 = c * e, s2 = s - (h / 2) * a1, e2 = e + (h / 2) * (a1 - b1), i2 = i + (h / 2) * (b1 - i), a2 = R0 * s2 * i2, b2 = c * e2, s3 = s - (h / 2) * a2, e3 = e + (h / 2) * (a2 - b2), i3 = i + (h / 2) * (b2 - i2), a3 = R0 * s3 * i3, b3 = c * e3, s4 = s - h * a3, e4 = e + h * (a3 - b3), i4 = i + h * (b3 - i3), a4 = R0 * s4 * i4, b4 = c * e4;
    const a = (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4), g = (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4), r = (h / 6) * (i + 2 * i2 + 2 * i3 + i4); s -= a; e += a - g; i += g - r;
  }
  return { h, S, I, X, N };
}
/** Early growth rate with latent time L: the positive root of (1 + rL)(1 + r) = R0. */
export const growth = (R0, L) => (L === 0 ? R0 - 1 : (-(1 + L) + Math.sqrt((1 + L) ** 2 + 4 * L * (R0 - 1))) / (2 * L));
/** Susceptible share at the moment when new infections, all infected, and the infectious are most numerous. */
export function threePeaks(R0, L, seed = 1e-4) { const T = Math.min(400, (Math.log(1 / seed) + 7) / growth(R0, L) + 6 * (1 + L)), z = seir(R0, L, seed, T), n = top(z, z.N), x = top(z, z.X), i = top(z, z.I); return { T, z, n, x, i, sn: at(z, z.S, n.t), sx: at(z, z.S, x.t), si: at(z, z.S, i.t) }; }

/* ── 7.7: SIS ── */
/** i' = R0·i(1 − i) − i by Runge–Kutta, n + 1 samples on [0, T]. */
export function sis(R0, i0, T, n = 600) { const h = T / n, f = ([i]) => [R0 * i * (1 - i) - i], out = new Float64Array(n + 1); let y = [i0]; for (let k = 0; k <= n; k++) { out[k] = y[0]; y = rk4(f, y, h); } return { h, I: out }; }
/** Logistic growth x' = r·x(1 − x/K) in closed form. */
export const logistic = (r, K, x0, t) => K / (1 + (K / x0 - 1) * Math.exp(-r * t));
/** SIS in closed form for every R0, also at 1, where it falls like 1/t. */
export const sisExact = (R0, i0, t) => { const r = R0 - 1; return r === 0 ? i0 / (1 + i0 * t) : (r * i0 * Math.exp(r * t)) / (r + R0 * i0 * (Math.exp(r * t) - 1)); };
/** A town of N people, each step one infection or one recovery at a random time. Keeps the infected spells of the first `rows` people. */
export function town({ R0, N, start, T, seed, rows = 0, film = 300 }) {
  const r = rng(seed), who = Int32Array.from({ length: N }, (_, k) => k); // the first n entries of `who` are infected
  for (let k = N - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)), x = who[k]; who[k] = who[j]; who[j] = x; }
  let n = start, t = 0, area = 0, end = null; const since = new Float64Array(N).fill(-1), spells = [], shots = new Float64Array(film + 1), half = T / 2; let shot = 0;
  for (let k = 0; k < n; k++) since[who[k]] = 0;
  for (;;) {
    const up = R0 * n * (1 - n / N), dt = n ? -Math.log(r()) / (up + n) : Infinity, next = Math.min(T, t + dt);
    while (shot <= film && (shot * T) / film <= next) shots[shot++] = n / N; area += n * Math.max(0, next - Math.max(half, t)); t += dt; if (t >= T) break;
    if (r() * (up + n) < up) { const j = n + Math.floor(r() * (N - n)), p = who[j]; who[j] = who[n]; who[n] = p; n++; since[p] = t; }
    else { const j = Math.floor(r() * n), p = who[j]; n--; who[j] = who[n]; who[n] = p; if (p < rows) spells.push([p, since[p], t]); since[p] = -1; if (!n) end = t; }
  }
  for (let p = 0; p < rows; p++) if (since[p] >= 0) spells.push([p, since[p], T]);
  return { spells, shots, end, mean: area / (N * half), last: n };
}
/** Quasi-stationary law q[1…N] of the number infected, given that the infection is still there, and the mean time to its end (infectious periods). */
export function lasting(R0, N) {
  let q = new Float64Array(N + 1).fill(1 / N), end = q[1]; q[0] = 0;
  for (let it = 0; it < 4000; it++) { // net flow over each step of the ladder = end rate × share above the step
    const tail = new Float64Array(N + 2), p = new Float64Array(N + 1); for (let n = N; n > 0; n--) tail[n] = tail[n + 1] + q[n];
    let sum = 0; for (let n = 1; n <= N; n++) { p[n] = ((n > 1 ? R0 * (n - 1) * (1 - (n - 1) / N) * p[n - 1] : 0) + end * tail[n]) / n; sum += p[n]; if (sum > 1e250) { for (let k = 1; k <= n; k++) p[k] /= sum; end /= sum; sum = 1; } }
    for (let n = 1; n <= N; n++) p[n] /= sum; const old = end; end = p[1]; q = p; if (Math.abs(end / old - 1) < 1e-11) break;
  }
  return { q, mean: 1 / end };
}
/** The formula for large N, R0 > 1 (infectious periods). */
export const lastingLarge = (R0, N) => (Math.sqrt((2 * Math.PI) / N) * R0 * Math.exp(N * (1 / R0 - 1 + Math.log(R0)))) / (R0 - 1) ** 2;
/** `count` towns, each started from the quasi-stationary law and watched for time T: numbers infected over time and the time of the end, or null. */
export function towns({ R0, N, T, count, seed, law, film = 200 }) { const r = rng(seed * 7919 + 13); return Array.from({ length: count }, (_, j) => { let u = r(), n = 1; while (n < N && u > law.q[n]) { u -= law.q[n]; n++; } return town({ R0, N, start: n, T, seed: seed * 1000 + j + 1, film }); }); }

/* ── 7.8: SIR with births ── */
/** Rates per year from R0, the mean time infected in days, and the mean length of life in years. */
export const rates = (R0, days, life) => { const m = 1 / life, g = 365.25 / days; return { R0, m, g, b: R0 * (g + m), s: 1 / R0, i: (m * (1 - 1 / R0)) / (g + m) }; };
/** Near the resting point: roots of Λ² + mR0Λ + m(R0 − 1)(g + m) = 0. Times in years; period null if there is no spiral. */
export function spiral({ R0, m, g }) { const half = (m * R0) / 2, w2 = m * (R0 - 1) * (g + m) - half * half; return { fade: 1 / half, period: w2 > 0 ? (2 * Math.PI) / Math.sqrt(w2) : null, slow: w2 > 0 ? null : 1 / (half - Math.sqrt(-w2)), rough: 2 * Math.PI * Math.sqrt(1 / (m * (R0 - 1)) / (g + m)), age: 1 / (m * (R0 - 1)) }; }
/** s' = m − bsi − ms, i' = bsi − (g + m)i, followed as (s, ln i) from s = push·s*, i = i*. Returns the record and the tops of i. The run lasts for time T, and longer (at most `limit`) until it has shown `need` tops. */
export function waves(k, push, T, need = 0, limit = T) {
  const most = (k.g + k.m) * Math.max(0.25, k.R0 * Math.min(1, push * k.s) - 1) + k.m * k.R0 * 3, n = clamp(Math.ceil((T * most) / 0.04), 3000, 40000), h = T / n, end = Math.floor(limit / h + 1e-9), { b, m } = k, d = k.g + k.m, tops = [], rest = Math.log(k.i); let S = new Float64Array(end + 1), L = new Float64Array(end + 1), last = end;
  let s = Math.min(1, push * k.s), l = rest; S[0] = s; L[0] = l;
  for (let j = 1; j <= last; j++) {
    const a1 = m * (1 - s) - b * s * Math.exp(l), c1 = b * s - d, s2 = s + (h / 2) * a1, l2 = l + (h / 2) * c1, a2 = m * (1 - s2) - b * s2 * Math.exp(l2), c2 = b * s2 - d, s3 = s + (h / 2) * a2, l3 = l + (h / 2) * c2, a3 = m * (1 - s3) - b * s3 * Math.exp(l3), c3 = b * s3 - d, s4 = s + h * a3, l4 = l + h * c3, a4 = m * (1 - s4) - b * s4 * Math.exp(l4), c4 = b * s4 - d;
    s += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); l += (h / 6) * (c1 + 2 * c2 + 2 * c3 + c4); S[j] = s; L[j] = l;
    const u = L[j - 2], c = L[j - 1]; if (j > 1 && c > u && c >= l && c - rest > 1e-7) { const e = (0.5 * (u - l)) / (u - 2 * c + l); tops.push({ t: (j - 1 + e) * h, l: c - 0.25 * (u - l) * e }); }
    if (last === end && j >= n && tops.length >= need) last = j > n ? Math.min(end, Math.ceil(1.04 * j)) : j; // a longer run gets a little room after its last top
  }
  if (last < end) { S = S.slice(0, last + 1); L = L.slice(0, last + 1); } return { h, S, L, tops, T: last * h };
}
/** Same model with whole people and chance, one day after another; `guests` infected visitors a year each give one infection. `chance: false` takes every number at its mean. */
export function chanceWaves({ k, N, years, push, seed, guests = 12, chance = true, dt = 1, every = 10 }) {
  const r = rng(seed), h = dt / 365.25, out = (k.g + k.m) * h, die = k.m * h, steps = Math.round(years / h), rec = new Float64Array(Math.floor(steps / every) + 1); let spare = null, s = push * k.s * N, i = k.i * N, empty = 0; if (chance) { s = Math.round(s); i = Math.round(i); }
  const normal = () => { if (spare !== null) { const x = spare; spare = null; return x; } const a = Math.sqrt(-2 * Math.log(r())), c = 2 * Math.PI * r(); spare = a * Math.sin(c); return a * Math.cos(c); };
  const draw = (m, cap) => { if (!chance) return Math.min(m, cap); if (m <= 0) return 0; if (m > 12) return clamp(Math.round(m + Math.sqrt(m) * normal()), 0, cap); let p = Math.exp(-m), u = r(), n = 0; while (u > p && n < 80) { u -= p; n++; p *= m / n; } return Math.min(n, cap); };
  for (let j = 0; j <= steps; j++) {
    if (j % every === 0) rec[j / every] = i; if (i < 0.5) empty++;
    s += draw(k.m * N * h, 1e12) - draw(die * s, s); const fresh = draw(s * (1 - Math.exp((-k.b * i * h) / N)) + guests * h * (s / N) * k.R0, s); s -= fresh; i += fresh - draw(out * i, i);
  }
  return { rec, h: h * every, empty: empty / (steps + 1) };
}
/** Strength of each rhythm in a record: mean over stretches of `span` years with half overlap, Hann window; periods in years. */
export function rhythm(rec, h, span, periods) {
  const n = Math.round(span / h), hop = Math.floor(n / 2), sum = new Float64Array(periods.length), win = Float64Array.from({ length: n }, (_, j) => 0.5 - 0.5 * Math.cos((2 * Math.PI * j) / n)); let used = 0;
  for (let a = 0; a + n <= rec.length; a += hop) { let mean = 0; for (let j = 0; j < n; j++) mean += rec[a + j] / n; used++; periods.forEach((P, q) => { const c = 2 * Math.cos((2 * Math.PI * h) / P); let x = 0, y = 0; for (let j = 0; j < n; j++) { const z = win[j] * (rec[a + j] - mean) + c * x - y; y = x; x = z; } sum[q] += x * x + y * y - c * x * y; }); }
  const scale = h / win.reduce((s, w) => s + w * w, 0); return Array.from(sum, (x) => (x / used) * scale);
}
/** The same strengths for small random waves, from the equations made linear at the resting point, in a population of N. */
export function rhythmLaw(k, N, periods) {
  const a = k.m * k.R0, c = k.m * (k.R0 - 1), d = k.g + k.m, F = d * k.i * N, D1 = F + k.m * (1 + k.s) * N, D2 = 2 * F; // random parts: infections move people from s to i; births, deaths and recoveries act on one of them
  return periods.map((P) => { const w = (2 * Math.PI) / P, w2 = w * w; return (c * c * D1 + (w2 + a * a) * D2 - 2 * a * c * F) / ((c * d - w2) ** 2 + a * a * w2); });
}
