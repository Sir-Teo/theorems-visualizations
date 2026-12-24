// Models for WAVES 7.5 (slit), 7.6 (circular opening), 7.7 (two stars), 7.8 (two finite slits). Scalar far field, normal incidence.
import { AIRY, FRAUNHOFER, FRESNEL, PARIS_INCH } from './ch07b.data.shared.js';

export const TAU = 2 * Math.PI, RAD = Math.PI / 180, ARC = (180 * 3600) / Math.PI; // ARC: arcseconds in a radian
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** sin(πx)/(πx); exactly 0 at whole numbers other than 0. */
export const sinc = (x) => (Math.abs(x) < 1e-8 ? 1 : Number.isInteger(x) ? 0 : Math.sin(Math.PI * x) / (Math.PI * x));
export const bisect = (f, a, b, n = 60) => { let fa = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; };
/** Bessel's integral by the trapezoid rule, which converges faster than any power for a periodic integrand. */
const bessel = (k) => (x) => { const n = Math.ceil(30 + 1.3 * Math.abs(x)); let s = 0; for (let i = 0; i < n; i++) { const t = (TAU * i) / n; s += Math.cos(k * t - x * Math.sin(t)); } return s / n; };
export const J0 = bessel(0), J1 = bessel(1);
/** A smooth function on [0, max] by cubic interpolation in a table. */
export function table(f, max, n) { const h = max / n, T = Float64Array.from({ length: n + 4 }, (_, i) => f(Math.abs(i - 1) * h)); return (x) => { const u = Math.min(Math.abs(x) / h, n - 1e-9), i = Math.floor(u), t = u - i, a = T[i], b = T[i + 1], c = T[i + 2], d = T[i + 3]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }; }

/* ── 7.5 one slit; q = a sin θ / λ ── */
export const slitI = (q) => sinc(q) ** 2;
export const edgeI = (q) => Math.cos(Math.PI * q) ** 2; // the rule that only the two edge rays count
export const HALF = bisect((q) => slitI(q) - 0.5, 0.2, 0.8); // 0.44295
/** The chain of n little arrows from equal pieces of the slit; the phase grows evenly from one edge to the other. */
export function chain(q, n) { const p = [[0, 0]]; for (let i = 0; i < n; i++) { const f = TAU * q * ((i + 0.5) / n), [x, y] = p[i]; p.push([x + Math.cos(f) / n, y + Math.sin(f) / n]); } return p; }
/** Direction of dark band number m in degrees, or null. */
export const darkAngle = (a, m) => (m > a ? null : m === a ? 90 : Math.asin(m / a) / RAD);
/** Measurements as rows { w: width in mm, y: sine of the angle per band, m }. */
export const SLITS = {
  fraunhofer: FRAUNHOFER.flatMap(([w, ...t]) => t.map((s, i) => ({ w: w * PARIS_INCH, y: Math.sin(s / ARC) / (i + 1), m: i + 1 }))),
  fresnel: FRESNEL.map(([b, w, n, s]) => ({ w, y: s / (n * b), m: n })),
};
export const PIVOT = { fraunhofer: 0.3, fresnel: 3 }; // mm: where a law with another power keeps the chosen wavelength
/** The law y = (λ/w0) (w0/w)^p; lam in nm. */
export const powerLaw = (w, lam, p, w0) => ((lam * 1e-6) / w0) * (w0 / w) ** p;
export function misfit(rows, lam, p, w0) { let s = 0, m = 0; for (const r of rows) { const e = r.y / powerLaw(r.w, lam, p, w0) - 1; s += e * e; m += e; } return { rms: Math.sqrt(s / rows.length), mean: m / rows.length }; }

/* ── 7.6 circular opening; x = π D sin θ / λ, e = share of the diameter that is covered ── */
export const jinc = (x) => { x = Math.abs(x); return x < 1e-3 ? 1 - (x * x) / 8 : (2 * J1(x)) / x; };
/** The same from a fine table, for pictures (0 to 80; the error is below 1e-7). */
let JT; export const jincFast = (x) => (JT ??= table(jinc, 80, 6400))(x);
export const ringAmp = (x, e = 0) => (e ? (jincFast(x) - e * e * jincFast(e * x)) / (1 - e * e) : jincFast(x));
/** Dark rings (x) up to max. */
export function darkRings(e = 0, max = 14) { const f = (x) => ringAmp(x, e), out = []; let a = 0.5, fa = f(a); for (let x = 0.55; x <= max; x += 0.05) { const b = f(x); if (fa * b < 0) out.push(bisect(f, a, x, 50)); a = x; fa = b; } return out; }
/** Brightest place between two radii: { x, I }. */
export function crest(e, a, b) { const f = (x) => ringAmp(x, e) ** 2, g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 60; i++) { const p = b - g * (b - a), q = a + g * (b - a); if (f(p) > f(q)) b = q; else a = p; } const x = (a + b) / 2; return { x, I: f(x) }; }
/** Share of all the light inside radius x. Without a cover this is 1 − J0² − J1². */
export function insideTable(e, max = 14, n = 700) { const h = max / n, out = [0]; let s = 0; const f = (x) => ringAmp(x, e) ** 2 * x; for (let i = 0; i < n; i++) { const a = i * h; s += (h / 6) * (f(a) + 4 * f(a + h / 2) + f(a + h)); out.push((s * (1 - e * e)) / 2); } return (x) => { const u = clamp(x / h, 0, n - 1e-9), i = Math.floor(u); return out[i] + (u - i) * (out[i + 1] - out[i]); }; }
/** Airy's table read at n by a straight line between two entries. */
export function airyRead(n) { const u = clamp(n / 0.2, 0, AIRY.length - 1), i = Math.min(AIRY.length - 2, Math.floor(u + 1e-9)); return AIRY[i] + (u - i) * (AIRY[i + 1] - AIRY[i]); }
/** Zeros of Airy's table by a straight line where the sign changes. */
export const airyZeros = () => AIRY.flatMap((a, i) => (i && AIRY[i - 1] * a < 0 ? [0.2 * (i - 1 + AIRY[i - 1] / (AIRY[i - 1] - a))] : []));
let ALL; const allRings = () => (ALL ??= ((d) => d.slice(0, -1).map((a, i) => ({ dark: a, next: d[i + 1], top: crest(0, a, d[i + 1]) })))(darkRings(0, 60)));
/** Largest radius x at which a star of brightness B (threshold of the eye = 1) is seen, 0 if only as a point, null if not at all; and the number of rings seen. */
export function seen(B) {
  if (B < 1) return { x: null, disc: null, rings: 0 }; const R = allRings(), f = (x) => B * jincFast(x) ** 2 - 1, disc = B === 1 ? 0 : bisect(f, 1e-6, R[0].dark);
  let x = disc, rings = 0; for (const { top, next } of R) { if (B * top.I < 1) break; rings++; x = bisect(f, top.x, next); } return { x, disc, rings };
}

/* ── 7.7 two stars; distances in units of λ/D ── */
const UNIT = table((r) => jinc(Math.PI * r), 12, 2400);
export const spot = UNIT; // amplitude of one star
/** Light at (x, y): main star at −s/2, companion of strength r at +s/2. */
export function pairI(x, y, s, r, light) { const a = UNIT(Math.hypot(x + s / 2, y)), b = UNIT(Math.hypot(x - s / 2, y)); if (light === 'apart') return a * a + r * b * b; const e = a + (light === 'same' ? 1 : -1) * Math.sqrt(r) * b; return e * e; }
/** Along the line through both stars: the two peaks and the darkest place between them. f(x) is the light. The companion's peak may lie up to inn (towards the main star) or out (away from it) from the companion's place; a maximum farther off belongs to a ring of the main star. */
export function peaks(f, s, { inn = 0.6, out = 0.2, step = 0.01 } = {}) {
  const near = Math.max(inn, out), a = -s / 2 - near, n = Math.ceil((s + 2 * near) / step), h = (s + 2 * near) / n, y = Array.from({ length: n + 1 }, (_, i) => f(a + i * h)), M = [];
  const fine = (i, sign) => { let l = a + (i - 1) * h, r = a + (i + 1) * h; const g = 0.6180339887; for (let k = 0; k < 24; k++) { const p = r - g * (r - l), q = l + g * (r - l); if (sign * f(p) > sign * f(q)) r = q; else l = p; } const x = (l + r) / 2; return { x, y: f(x) }; };
  for (let i = 1; i < n; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1]) M.push(i); if (!M.length) return null;
  const g = M.reduce((p, i) => (y[i] > y[p] + 1e-12 ? i : p), M[0]), right = M.filter((i) => i > g && a + i * h > s / 2 - inn && a + i * h < s / 2 + out), main = fine(g, 1); if (!right.length) return { main, second: null, low: null, ratio: 1 };
  const k = right.reduce((p, i) => (y[i] > y[p] ? i : p), right[0]); let l = g; for (let i = g; i <= k; i++) if (y[i] < y[l]) l = i; const second = fine(k, 1), low = fine(l, -1); return { main, second, low, ratio: Math.max(0, low.y) / second.y };
}
/** Smallest separation with a dip for two equal points: where the curvature in the middle changes sign. */
const curv = (f, x, h = 1e-3) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
const A = (r) => jinc(Math.PI * r);
export const LIMIT = { sparrow: 2 * bisect((r) => curv((x) => A(x) ** 2, r), 0.3, 0.6), dawes: 1.02, rayleigh: darkRings()[0] / Math.PI, inStep: 2 * bisect((r) => curv(A, r), 0.4, 0.9) };
/** Transfer function of a round opening; u from 0 to 1 in units of D/λ. */
export const otf = (u) => (u >= 1 ? 0 : (2 / Math.PI) * (Math.acos(u) - u * Math.sqrt(1 - u * u)));
/** One star blurred by unsteady air: a Gaussian with full width at half height w (in λ/D). Centre of the unblurred star = 1; the total light is kept. */
export function blurred(w, max = 14, n = 280) {
  if (w < 0.02) return (r) => UNIT(r) ** 2; const K = 160, c = (Math.PI * w) ** 2 / (4 * Math.LN2), u = Array.from({ length: K }, (_, i) => (i + 0.5) / K), g = u.map((x) => otf(x) * Math.exp(-c * x * x) * x), j = table(J0, TAU * (max + 0.2), 3000);
  const at = (r) => { let s = 0; for (let i = 0; i < K; i++) s += g[i] * j(TAU * u[i] * r); return (s * 8) / K; }; // 8 ∫ otf u du = 1
  return table(at, max, n);
}
/** Light added up across the line that joins the stars: profile along the line, area 1. */
export const strip = table((x) => { const n = 400; let s = 0; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; s += otf(u) * Math.cos(TAU * u * x); } return (2 * s) / n; }, 8, 800);
export const NIGHT = { half: 3, bin: 0.1, bins: 60, step: 0.02, steps: 151, nights: 200 };
/** For every separation on the grid, the share of the photons in each bin (two equal stars, middle at 0, only photons inside the window). */
let shares; export function shareTable() { if (shares) return shares; const { half, bin, bins, step, steps } = NIGHT; shares = Array.from({ length: steps }, (_, k) => pairShares(k * step)); return shares; }
export function pairShares(s) { const { half, bin, bins } = NIGHT, p = new Float64Array(bins); let t = 0; for (let i = 0; i < bins; i++) { const x = -half + (i + 0.5) * bin; for (const d of [-0.0387298, 0, 0.0387298]) p[i] += (d ? 5 : 8) * (strip(x + d - s / 2) + strip(x + d + s / 2)); t += p[i]; } for (let i = 0; i < bins; i++) p[i] /= t; return p; } // three-point Gauss in the bin
/** Many nights with N photons each on average: every bin gets a Poisson number; the best separation is the one of greatest likelihood. rng: object with () uniform and normal(). */
export function nights(s, N, rng, count = NIGHT.nights) {
  const T = shareTable(), { bins, step, steps } = NIGHT, L = T.map((p) => p.map(Math.log)), p = pairShares(s), fits = [], gain = []; let first;
  const poisson = (m) => { if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * rng.normal())); let k = 0, q = Math.exp(-m), u = rng(), c = q; while (u > c && k < 400) { k++; q *= m / k; c += q; } return k; };
  for (let n = 0; n < count; n++) { const c = new Float64Array(bins); for (let i = 0; i < bins; i++) c[i] = poisson(N * p[i]); first ??= c; const l = new Float64Array(steps); let b = 0; for (let k = 0; k < steps; k++) { let t = 0; const q = L[k]; for (let i = 0; i < bins; i++) t += c[i] * q[i]; l[k] = t; if (t > l[b]) b = k; }
    let x = b; if (b > 0 && b < steps - 1) { const d = l[b - 1] - 2 * l[b] + l[b + 1]; if (d < 0) x = b + (0.5 * (l[b - 1] - l[b + 1])) / d; } fits.push(x * step); gain.push(2 * (l[b] - l[0])); }
  return { first, fits, gain };
}
export const DOUBLE = 2.71; // twice the gain in log-likelihood that a single star exceeds in about 5% of nights

/* ── 7.8 two slits of width a, centres d apart; q = d sin θ / λ counts orders ── */
export const twoSlits = (q, a, d) => sinc((q * a) / d) ** 2 * Math.cos(Math.PI * q) ** 2;
/** a and d whole numbers (µm): order m is missing when m a / d is a whole number other than 0. */
export const missing = (m, a, d) => m !== 0 && (m * a) % d === 0;
export const strength = (m, a, d) => (missing(m, a, d) ? 0 : sinc((m * a) / d) ** 2);
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Real peaks between m − ½ and m + ½: [{ q, I }]. */
export function realPeaks(m, a, d) {
  if (m === 0) return [{ q: 0, I: 1 }]; const f = (q) => twoSlits(q, a, d), n = 400, y = Array.from({ length: n + 1 }, (_, i) => f(m - 0.5 + i / n)), out = [];
  for (let i = 1; i < n; i++) if (y[i] > y[i - 1] && y[i] >= y[i + 1]) { let l = m - 0.5 + (i - 1) / n, r = l + 2 / n; const g = 0.6180339887; for (let k = 0; k < 40; k++) { const p = r - g * (r - l), q = l + g * (r - l); if (f(p) > f(q)) r = q; else l = p; } const q = (l + r) / 2; out.push({ q, I: f(q) }); } return out;
}
/** Field of the openings by adding n wavelets per slit, each with its own phase; both slits full = 1. u = sin θ / λ in 1/µm. */
export function byWavelets(u, a, d, n = 200) { let re = 0, im = 0; for (const c of [-d / 2, d / 2]) for (let i = 0; i < n; i++) { const f = TAU * u * (c - a / 2 + ((i + 0.5) * a) / n); re += Math.cos(f); im += Math.sin(f); } return (re * re + im * im) / (2 * n) ** 2; }
/** Screen for a lamp of angular width b (radians) made of independent points: { on: with cross term, off: the two slits without it }. s = sin θ, lam and a, d in µm. */
export function wideLamp(s, a, d, lam, b, n = 48) { let on = 0, off = 0; if (!b) n = 1; for (let i = 0; i < n; i++) { const t = s - b * ((i + 0.5) / n - 0.5), e = sinc((a * t) / lam) ** 2; off += e / 2; on += e * Math.cos((Math.PI * d * t) / lam) ** 2; } return { on: on / n, off: off / n }; }
