// Models for PSYCH 7.7–7.10: two ways of joining eye and ear, tone sequences, and masking. No drawing here.

/* ── small tools ── */
/** A repeatable generator of numbers in (0, 1). */
export function chance(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }
/** Inverse of the normal distribution function (Acklam’s rational approximation, relative error about 1e-9). */
export function normalQuantile(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572], c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const tail = (q) => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  if (p < 0.02425) return tail(Math.sqrt(-2 * Math.log(p))); if (p > 0.97575) return -tail(Math.sqrt(-2 * Math.log(1 - p)));
  const q = p - 0.5, r = q * q; return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
export const mean = (x) => x.reduce((s, y) => s + y, 0) / x.length;
export const spread = (x) => { const m = mean(x); return Math.sqrt(x.reduce((s, y) => s + (y - m) ** 2, 0) / (x.length - 1)); };
export function correlation(x, y) { const a = mean(x), b = mean(y); let p = 0, q = 0, r = 0; x.forEach((u, i) => { p += (u - a) * (y[i] - b); q += (u - a) ** 2; r += (y[i] - b) ** 2; }); return p / Math.sqrt(q * r); }
/** 95% interval of a correlation r seen in n people (Fisher’s z). */
export const correlationRange = (r, n) => { const z = Math.atanh(r), e = 1.959964 / Math.sqrt(n - 3); return [Math.tanh(z - e), Math.tanh(z + e)]; };
const logs = [0]; const logFactorial = (n) => { while (logs.length <= n) logs.push(logs.at(-1) + Math.log(logs.length)); return logs[n]; };
const logChoose = (n, k) => logFactorial(n) - logFactorial(k) - logFactorial(n - k);
export const binomial = (n, k, p) => (p <= 0 ? +(k === 0) : p >= 1 ? +(k === n) : Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p)));
/** Exact 95% interval (Clopper and Pearson) of a share seen as k of n. */
export function shareRange(k, n) {
  const tail = (p, up) => { let s = 0; for (let i = up ? k : 0; i <= (up ? n : k); i++) s += binomial(n, i, p); return s; }, solve = (f) => { let a = 0, b = 1; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return (a + b) / 2; };
  return [k === 0 ? 0 : solve((p) => tail(p, true) < 0.025), k === n ? 1 : solve((p) => tail(p, false) > 0.025)];
}
/** Fisher’s exact test for a of n against b of m: two-sided probability of a table no more likely than this one. */
export function fisher(a, n, b, m) { const k = a + b, all = logChoose(n + m, k), at = (i) => Math.exp(logChoose(n, i) + logChoose(m, k - i) - all), own = at(a) * (1 + 1e-7); let p = 0; for (let i = Math.max(0, k - m); i <= Math.min(n, k); i++) { const q = at(i); if (q <= own) p += q; } return Math.min(1, p); }
const verdicts = new Map();
/** Chance that two groups of n, with true shares p and q, give a Fisher test below 0.05. */
export function power(p, q, n) { if (!verdicts.has(n)) { const t = new Uint8Array((n + 1) ** 2); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) t[i * (n + 1) + j] = fisher(i, n, j, n) < 0.05 ? 1 : 0; verdicts.set(n, t); } const t = verdicts.get(n), b = Array.from({ length: n + 1 }, (_, j) => binomial(n, j, q)); let s = 0; for (let i = 0; i <= n; i++) { const w = binomial(n, i, p); for (let j = 0; j <= n; j++) if (t[i * (n + 1) + j]) s += w * b[j]; } return s; }

/* ── 7.7 seen and heard syllables ── */
export const NAMES = ['ba', 'da', 'ga'], PLACES = { ba: [0, 12], da: [5, 5], ga: [12, 0] }, EAR = [2, 4.5], EYE = [4.5, 2]; // places and variances from the authors’ code
/** Evenly spread normal draws in four dimensions (additive recurrence), the same for every setting. */
const drawsOf = (() => { const memo = new Map(); return (n) => { if (!memo.has(n)) { let g = 1.2; for (let i = 0; i < 40; i++) g = (1 + g) ** (1 / 5); const z = new Float64Array(4 * n); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) z[4 * i + k] = normalQuantile(Math.min(1 - 1e-9, Math.max(1e-9, (0.5 + (i + 1) * g ** -(k + 1)) % 1))); memo.set(n, z); } return memo.get(n); }; })();
const nearest = (x, y) => { let b = 0, d = Infinity; for (let i = 0; i < 3; i++) { const c = PLACES[NAMES[i]], e = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (e < d) { d = e; b = i; } } return b; };
/**
 * The causal inference model of Magnotti and Beauchamp for one voice and one pair of lips (`lips` null: eyes closed).
 * `one`: prior chance that both come from one talker; `ear`, `eye`: how many times the noise (standard deviation) is the authors’.
 * Returns shares of the answers ba, da, ga, the mean chance of one talker, and `keep` points of the cloud.
 */
export function hear(voice, lips, { one = 0.5, ear = 1, eye = 1, n = 4096, keep = 0 } = {}) {
  const z = drawsOf(n), A = EAR.map((x) => x * ear * ear), V = EYE.map((x) => x * eye * eye), count = [0, 0, 0], cloud = []; let sum = 0;
  if (!lips) { for (let i = 0; i < n; i++) { const x = PLACES[voice][0] + z[4 * i] * Math.sqrt(A[0]), y = PLACES[voice][1] + z[4 * i + 1] * Math.sqrt(A[1]), k = nearest(x, y); count[k]++; if (i < keep) cloud.push([x, y, k]); } return { share: count.map((c) => c / n), together: null, cloud }; }
  const J = [0, 1].map((k) => (A[k] * V[k]) / (A[k] + V[k])), g = [0, 1].map((k) => V[k] / (A[k] + V[k])), S1 = J.map((x) => 1 + x), a = A.map((x) => 1 + x), b = V.map((x) => 1 + x), S2 = [0, 1].map((k) => (a[k] * b[k]) / (a[k] + b[k])), h = [0, 1].map((k) => b[k] / (a[k] + b[k]));
  const two = []; for (const s of NAMES) for (const t of NAMES) if (s !== t) two.push([0, 1].map((k) => h[k] * PLACES[s][k] + (1 - h[k]) * PLACES[t][k])); const c1 = one / 3 / Math.sqrt(S1[0] * S1[1]), c2 = (1 - one) / 6 / Math.sqrt(S2[0] * S2[1]);
  const [vx, vy] = PLACES[voice], [ex, ey] = PLACES[lips], [ax, ay] = A.map(Math.sqrt), [bx, by] = V.map(Math.sqrt), kx = g[0], ky = g[1], one3 = NAMES.map((s) => PLACES[s]), wx = -0.5 / S1[0], wy = -0.5 / S1[1], ux = -0.5 / S2[0], uy = -0.5 / S2[1];
  for (let i = 0; i < n; i++) {
    const px = vx + z[4 * i] * ax, py = vy + z[4 * i + 1] * ay, x = kx * px + (1 - kx) * (ex + z[4 * i + 2] * bx), y = ky * py + (1 - ky) * (ey + z[4 * i + 3] * by); let l1 = 0, l2 = 0;
    for (const m of one3) l1 += Math.exp((x - m[0]) ** 2 * wx + (y - m[1]) ** 2 * wy); for (const m of two) l2 += Math.exp((x - m[0]) ** 2 * ux + (y - m[1]) ** 2 * uy);
    l1 *= c1; l2 *= c2; const w = l1 + l2 > 0 ? l1 / (l1 + l2) : one, u = w * x + (1 - w) * px, t = w * y + (1 - w) * py, k = nearest(u, t); count[k]++; sum += w; if (i < keep) cloud.push([u, t, k]);
  }
  return { share: count.map((c) => c / n), together: sum / n, cloud };
}
/** The mean share of fusions a study would report with these rows (people) and columns (recordings). */
export const studyMean = (T, rows, cols) => { let s = 0; for (const i of rows) for (const j of cols) s += T[i][j]; return s / rows.length / cols.length; };
/** Pick k of 0 … n − 1 without putting back. */
export function pick(n, k, r) { const a = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < k; i++) { const j = i + Math.floor(r() * (n - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); }
export function manyStudies(T, people, recordings, times = 2000, seed = 5) { const r = chance(seed); return Array.from({ length: times }, () => studyMean(T, pick(T.length, people, r), pick(T[0].length, recordings, r))).sort((a, b) => a - b); }

/* ── 7.8 light and sound in one place ── */
/** Weight of the light and width of the joint estimate, for independent normal noise. */
export const weigh = (sV, sA) => ({ light: (sA * sA) / (sA * sA + sV * sV), width: (sA * sV) / Math.hypot(sA, sV) });
/** Causal inference (Körding and colleagues): light impression v, sound impression a, prior centred straight ahead. Closed form. */
export function infer(v, a, { sV, sA, sP, one }) {
  const V = sV * sV, A = sA * sA, P = sP * sP, D = V * A + V * P + A * P, L1 = Math.exp(-((v - a) ** 2 * P + v * v * A + a * a * V) / (2 * D)) / Math.sqrt(D), L2 = Math.exp(-(v * v / (V + P) + a * a / (A + P)) / 2) / Math.sqrt((V + P) * (A + P)), up = L1 * one, down = L2 * (1 - one), p = up + down > 0 ? up / (up + down) : 0;
  const joint = (v / V + a / A) / (1 / V + 1 / A + 1 / P), own = (a * P) / (A + P), light = (v * P) / (V + P); return { p, joint, own, light, sound: p * joint + (1 - p) * own, chosen: p > 0.5 ? joint : own };
}
const NODES = Array.from({ length: 49 }, (_, i) => (i - 24) / 6), LOADS = (() => { const w = NODES.map((x) => Math.exp(-x * x / 2)), s = w.reduce((a, b) => a + b); return w.map((x) => x / s); })();
/** Mean shift of the sound answer, light at `v` and sound at `a` (degrees), against the mean answer to the sound alone. Also split by the verdict “one event”. */
export function shiftOf(v, a, q) {
  const alone = (a * q.sP * q.sP) / (q.sA * q.sA + q.sP * q.sP); let sound = 0, chosen = 0, light = 0, one = 0, sOne = 0, sTwo = 0;
  for (let i = 0; i < 49; i++) for (let j = 0; j < 49; j++) { const w = LOADS[i] * LOADS[j], e = infer(v + q.sV * NODES[i], a + q.sA * NODES[j], q); sound += w * e.sound; chosen += w * e.chosen; light += w * e.light; if (e.p > 0.5) { one += w; sOne += w * e.joint; } else sTwo += w * e.own; }
  return { sound: sound - alone, chosen: chosen - alone, one, ifOne: one > 1e-9 ? sOne / one - alone : null, ifTwo: one < 1 - 1e-9 ? sTwo / (1 - one) - alone : null };
}
/** The four places of the loudspeakers and lights, and every pair with a given distance light − sound. */
export const SPOTS = [-15, -5, 5, 15], pairsAt = (d) => SPOTS.filter((a) => SPOTS.includes(a + d)).map((a) => [a + d, a]);
export const shiftAt = (d, q, how = 'sound') => mean(pairsAt(d).map(([v, a]) => shiftOf(v, a, q)[how]));

/* ── 7.9 one stream or two ── */
/** Straight-line reading of a list of [T, semitones]; null outside the measured range. */
export function readEdge(pts, T) { if (T < pts[0][0] || T > pts.at(-1)[0]) return null; for (let i = 1; i < pts.length; i++) if (T <= pts[i][0]) { const [a, b] = pts[i - 1], [c, d] = pts[i]; return b + ((d - b) * (T - a)) / (c - a); } return null; }
/** van Noorden’s rule for the steep part of the coherence boundary. */
export const steepRule = (T) => 0.15 * (T - 100);
export const TONE = { long: 40, ramp: 5, high: 1000 }; // ms, ms, Hz
export const lowTone = (gap) => TONE.high / 2 ** (gap / 12);
/** Onsets (ms) of the tones A B A – A B A –, up to `end`: [onset, isB]. */
export function gallop(T, end) { const out = []; for (let k = 0; ; k++) { if (k % 4 === 3) continue; const t = k * T; if (t + TONE.long > end) return out; out.push([t, k % 4 === 1]); } }
/** The sound itself: 40 ms tones with 5 ms ramps, true silence between them. */
export function gallopSound(T, gap, seconds, rate = 22050) {
  const y = new Float32Array(Math.round(seconds * rate)), n = Math.round((TONE.long / 1000) * rate), r = (TONE.ramp / 1000) * rate;
  for (const [t, b] of gallop(T, seconds * 1000)) { const at = Math.round((t / 1000) * rate), w = (2 * Math.PI * (b ? TONE.high : lowTone(gap))) / rate; for (let i = 0; i < n && at + i < y.length; i++) y[at + i] = Math.sin(w * i) * Math.min(1, i / r, (n - i) / r); } return y;
}
/** Durations of the two states with mean 1. Gamma: shapes of Steele and colleagues. Log-normal: same mean and same relative spread. */
export const SHAPES = [1.45, 2.08]; const STEPS = 4000, REACH = 16;
const gammaOf = (a) => { let s = 1, x = a; while (x < 12) { s *= x; x += 1; } return (Math.sqrt((2 * Math.PI) / x) * (x / Math.E) ** x * Math.exp(1 / (12 * x) - 1 / (360 * x ** 3))) / s; };
const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)), y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x < 0 ? -y : y; };
export const normalShare = (z) => (1 + erf(z / Math.SQRT2)) / 2;
const shares = new Map();
/** Table of P(duration ≤ t) for a mean of 1, on STEPS cells up to REACH. */
export function shareTable(kind, state) {
  const key = kind + state; if (shares.has(key)) return shares.get(key); const a = SHAPES[state], F = new Float64Array(STEPS + 1), h = REACH / STEPS;
  if (kind === 'gamma') { const g = gammaOf(a), f = (t) => (a / g) * (a * t) ** (a - 1) * Math.exp(-a * t); for (let i = 0; i < STEPS; i++) { let s = 0; for (let j = 0; j < 8; j++) s += f((i + (j + 0.5) / 8) * h); F[i + 1] = F[i] + (s * h) / 8; } }
  else { const v = Math.log(1 + 1 / a); for (let i = 1; i <= STEPS; i++) F[i] = normalShare((Math.log(i * h) + v / 2) / Math.sqrt(v)); }
  for (let i = 0; i <= STEPS; i++) F[i] /= F[STEPS]; shares.set(key, F); return F;
}
const lookup = (F, t) => { const x = (t / REACH) * STEPS; if (x >= STEPS) return 1; const i = Math.floor(x); return F[i] + (x - i) * (F[i + 1] - F[i]); };
const drawFrom = (F, u) => { let a = 0, b = STEPS; while (b - a > 1) { const m = (a + b) >> 1; if (F[m] < u) a = m; else b = m; } return ((a + (u - F[a]) / Math.max(1e-300, F[b] - F[a])) * REACH) / STEPS; };
/** Chance of hearing two streams at times 0, 0.1, 0.2 … s in a process that starts as one stream and only switches. Solved, not simulated:
 *  durations are rounded to whole steps of 0.05 s, and every switch is followed by the next (a renewal equation). */
export function buildUp(kind, means, end = 30) {
  const h = 0.05, n = Math.round(end / h), upTo = [0, 1].map((s) => { const F = shareTable(kind, s); return Float64Array.from({ length: n + 1 }, (_, k) => (k ? lookup(F, ((k + 0.5) * h) / means[s]) : 0)); }), toTwo = new Float64Array(n + 1), toOne = new Float64Array(n + 1), out = [0]; let before = 0;
  const cell = upTo.map((F) => F.map((x, k) => (k ? x - F[k - 1] : 0)));
  for (let i = 1; i <= n; i++) { let a = cell[0][i], b = 0; for (let j = 1; j < i; j++) { a += toOne[j] * cell[0][i - j]; b += toTwo[j] * cell[1][i - j]; } toTwo[i] = a; toOne[i] = b; let p = 0; for (let j = 1; j <= i; j++) p += toTwo[j] * (1 - upTo[1][i - j]); if (i % 2 === 0) out.push((p + before) / 2); before = p; }
  return out;
}
/** One listener: the times at which the percept switches, starting as one stream. */
export function oneRun(kind, means, end, r) { const out = []; let t = 0, s = 0; while (t < end) { t += means[s] * drawFrom(shareTable(kind, s), r()); if (t < end) out.push(t); s = 1 - s; } return out; }
export const hearsTwo = (switches, t) => { let k = 0; while (k < switches.length && switches[k] <= t) k++; return k % 2 === 1; };

/* ── 7.10 voices around a listener ── */
/** Pressure on a rigid sphere (Rayleigh’s series as used in the atlas lesson on localisation): size relative to the free field, at angle `th` from the source, for mu = 2πfa/c. */
export function onSphere(mu, th) {
  if (mu < 1e-4) return 1; const c = Math.cos(th), N = Math.ceil(mu + 18), cs = Math.cos(mu), sn = Math.sin(mu), hr = new Float64Array(N + 2), hi = new Float64Array(N + 2);
  hr[0] = sn / mu; hi[0] = -cs / mu; hr[1] = (-cs * mu + sn) / (mu * mu); hi[1] = (-sn * mu - cs) / (mu * mu); for (let m = 1; m <= N; m++) { hr[m + 1] = ((2 * m + 1) / mu) * hr[m] - hr[m - 1]; hi[m + 1] = ((2 * m + 1) / mu) * hi[m] - hi[m - 1]; }
  let P0 = 1, P1 = c, sr = 0, si = 0, pr = 0, pi = 1;
  for (let m = 0; m <= N; m++) { const dr = m === 0 ? -hr[1] : hr[m - 1] - ((m + 1) / mu) * hr[m], di = m === 0 ? -hi[1] : hi[m - 1] - ((m + 1) / mu) * hi[m], Pm = m === 0 ? 1 : P1, d2 = dr * dr + di * di; sr += ((2 * m + 1) * Pm * (pr * dr + pi * di)) / d2; si += ((2 * m + 1) * Pm * (pi * dr - pr * di)) / d2; if (m >= 1) { const P2 = ((2 * m + 1) * c * P1 - m * P0) / (m + 1); P0 = P1; P1 = P2; } const t = pr; pr = pi; pi = -t; }
  return Math.hypot(sr, si) / (mu * mu);
}
export const HEAD = 0.0875, SOUND = 343, BANDS = Array.from({ length: 21 }, (_, i) => 250 * 2 ** (i / 4)); // m, m/s, 250–8000 Hz
const rad = (d) => (d * Math.PI) / 180, power10 = new Map();
/** Sound power at an ear (side 1 right, −1 left) from a talker at `deg` (0 ahead, + right), relative to no head, for every band. */
export function atEar(deg, side) { const key = deg * side; if (!power10.has(key)) { const lat = Math.asin(Math.max(-1, Math.min(1, Math.sin(rad(deg)) * side))); power10.set(key, BANDS.map((f) => onSphere((2 * Math.PI * f * HEAD) / SOUND, Math.PI / 2 - lat) ** 2)); } return power10.get(key); }
/** Signal-to-noise ratio (dB) at each ear and band: one talker ahead, equally loud and equally far maskers at the given angles. */
export const earLevels = (angles) => [-1, 1].map((side) => BANDS.map((_, i) => 10 * Math.log10(atEar(0, side)[i] / angles.reduce((s, a) => s + atEar(a, side)[i], 0))));
/** Jones and Litovsky’s formula: decibels gained by moving the maskers from the talker’s place to these angles (−90 … 90°). */
export const RELEASE = { speech: { apart: 0.6, lean: 0.41, scale: [[5, 7], [12, 12], [10, 10]] }, noise: { apart: 0.23, lean: 0.75, scale: [[7, 9], [7, 9], [7, 9]] } };
export function release(kind, angles, scale) {
  const { apart, lean, scale: S } = RELEASE[kind], N = angles.length, here = angles.filter((a) => a === 0).length, D = here ? 10 * Math.log10(N / here) : scale ?? mean(S[N - 1]);
  return { D, here, apart: D * apart * mean(angles.map((a) => Math.tanh(3 * rad(Math.abs(a))))), lean: D * lean * Math.abs(mean(angles.map((a) => Math.sin(rad(a))))) };
}
/** Width of the ear’s filter at f (Glasberg and Moore’s formula, Hz). */
export const filterWidth = (f) => 24.7 * (0.00437 * f + 1);
/** Two steady hums, the second `semis` higher: its first n partials, and how far each lies from the nearest partial of the first, in filter widths. */
export function partialGaps(semis, low = 110, n = 10) { const high = low * 2 ** (semis / 12); return Array.from({ length: n }, (_, i) => { const f = high * (i + 1), k = Math.max(1, Math.round(f / low)); return { f, gap: Math.abs(f - k * low) / filterWidth(f) }; }); }
