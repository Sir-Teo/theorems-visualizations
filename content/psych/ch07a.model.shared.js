// Models for PSYCH 7.1–7.3: sorting rules for apparent motion, the correlation detector, and a two-channel aftereffect.
import { HERSHENSON, KORTE, LATTICE, WERTHEIMER } from './ch07.data.shared.js';

const TAU = 2 * Math.PI;

/* ── 7.1 ── */
export const CM = 96 / 2.54; // CSS pixels per nominal centimetre
/** Visual angle in degrees of a gap seen from a distance (both in cm). */
export const angle = (gap, distance) => (2 * Math.atan(gap / (2 * distance)) * 180) / Math.PI;
/** The time a rule looks at: the blank alone, or from onset to onset. */
export const clock = (row, kind) => (kind === 'onset' ? row.t + row.a : row.t);
export const settings = (who) => WERTHEIMER.filter((r) => who === 'all' || r.who === who);
export const sorted = (row, kind, low, high) => { const x = clock(row, kind); return x < low ? 0 : x > high ? 3 : 2; };
/** Rows with a clear report that the two-cut rule gets wrong. Rows of part motion are not counted. */
export function misfits(kind, low, high, who = 'all') { return settings(who).filter((r) => r.kind !== 1 && sorted(r, kind, low, high) !== r.kind); }
/** Fewest errors any pair of whole-number cuts can reach. */
export function fewest(kind, who = 'all', lows = [25, 100], highs = [100, 250]) { let best = Infinity; for (let l = lows[0]; l <= lows[1]; l++) for (let h = highs[0]; h <= highs[1]; h++) best = Math.min(best, misfits(kind, l, h, who).length); return best; }
/** Best-rated gap at each blank interval, with the place it has among the gaps tested. */
export function bestGaps(who) { return KORTE.rating[who].map((row, i) => { let k = -1; row.forEach((r, j) => { if (r !== null && (k < 0 || r > row[k])) k = j; }); return { blank: KORTE.blanks[i], gap: KORTE.gaps[k], rating: row[k], last: row.slice(k + 1).every((r) => r === null) }; }); }
/** Partner path that takes twice the time and is seen as often: gap in degrees, speeds in degrees per second. */
export function partner(s1, t1) { const s3 = LATTICE.a * s1 - LATTICE.b * t1; return { s3, t3: 2 * t1, v1: s1 / t1, v3: s3 / (2 * t1), ratio: s3 / s1 }; }
export const TURN = LATTICE.b / (LATTICE.a - 1); // speed at which the partner gap equals the first gap

/* ── 7.2 ── */
export const SPACING = 5; // degrees between the two inputs
/** Phase lag and gain of the delay stage at frequency f (Hz), tau in seconds. */
export function lag(kind, f, tau) { const w = TAU * f * tau; return kind === 'pure' ? { phase: w, gain: 1 } : { phase: Math.atan(w), gain: 1 / Math.hypot(1, w) }; }
/** Published steady-state mean for a grating of wavelength lambda moving from A to B (van Santen & Sperling 1984). */
export function formula(kind, f, lambda, tau, contrast = 1, spacing = SPACING) { const { phase, gain } = lag(kind, f, tau); return contrast ** 2 * gain * Math.sin(phase) * Math.sin((TAU * spacing) / lambda); }
/** Runs the detector on a drifting grating until it has settled, then keeps one full period. dir = 1: from A to B. */
export function detector({ kind, f, lambda, tau, contrast = 1, dir = 1, spacing = SPACING, least = 100 }) {
  const place = (TAU * spacing) / lambda;
  if (!(f > 0)) { const b = contrast * Math.sin(-place), z = Float64Array.of(0), B = Float64Array.of(b); return { n: 1, period: 1, a: z, b: B, a1: z, b1: B, up: z, down: z, diff: z, energy: z, mean: 0 }; }
  const period = 1 / f, n = Math.max(least, Math.ceil(period / 0.002)), dt = period / n, warm = kind === 'pure' ? 0 : Math.ceil((12 * tau) / dt / n) * n;
  const A = new Float64Array(n), B = new Float64Array(n), A1 = new Float64Array(n), B1 = new Float64Array(n), up = new Float64Array(n), down = new Float64Array(n), diff = new Float64Array(n), energy = new Float64Array(n);
  const inA = (i, late = 0) => contrast * Math.sin(TAU * (i / n - f * late)), inB = (i, late = 0) => contrast * Math.sin(TAU * (i / n - f * late) - dir * place);
  for (let i = 0; i < n; i++) { A[i] = inA(i); B[i] = inB(i); }
  if (kind === 'pure') for (let i = 0; i < n; i++) { A1[i] = inA(i, tau); B1[i] = inB(i, tau); }
  else { // exact step of a first-order low pass for an input that is straight between samples
    const E = Math.exp(-dt / tau), q = (tau / dt) * (1 - E), c0 = q - E, c1 = 1 - q; let a = 0, b = 0;
    for (let i = 1; i <= warm + n - 1; i++) { const j = i % n, k = (i - 1) % n; a = E * a + c0 * A[k] + c1 * A[j]; b = E * b + c0 * B[k] + c1 * B[j]; if (i >= warm) { A1[j] = a; B1[j] = b; } }
  }
  let sum = 0;
  for (let i = 0; i < n; i++) {
    up[i] = A1[i] * B[i]; down[i] = A[i] * B1[i]; diff[i] = up[i] - down[i]; sum += diff[i];
    energy[i] = ((A[i] - B1[i]) ** 2 + (A1[i] + B[i]) ** 2 - (A[i] + B1[i]) ** 2 - (A1[i] - B[i]) ** 2) / 4; // opponent motion energy of the same four signals
  }
  return { n, period, a: A, b: B, a1: A1, b1: B1, up, down, diff, energy, mean: sum / n };
}
export const bestFrequency = (kind, tau) => (kind === 'pure' ? 1 / (4 * tau) : 1 / (TAU * tau));

export const FLASH = 0.05, STEP = 0.002, DEPTH = 0.8;
/** Two flashes on a steady light of 1. gap = onset of B minus onset of A (s); a, b = +1 bright, −1 dark, 0 no flash. */
export function flashes({ gap, tau, cell, a = 1, b = 1, keep = false }) {
  const start = 0.1 + Math.max(0, -gap), n = Math.ceil(Math.max(0.1 + Math.abs(gap) + FLASH + 9 * tau, keep ? start + 1.05 : 0) / STEP), E = Math.exp(-STEP / tau); let a1 = 1, b1 = 1, sum = 0;
  const T = keep ? { a: new Float64Array(n), b: new Float64Array(n), a1: new Float64Array(n), b1: new Float64Array(n), out: new Float64Array(n) } : null, still = cell === 'full' ? 0 : 1;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) * STEP, x = 1 + (t >= start && t < start + FLASH ? DEPTH * a : 0), y = 1 + (t >= start + gap && t < start + gap + FLASH ? DEPTH * b : 0);
    const a0 = a1, b0 = b1; a1 = x + (a1 - x) * E; b1 = y + (b1 - y) * E; const am = (a0 + a1) / 2, bm = (b0 + b1) / 2;
    const out = cell === 'full' ? am * y - x * bm : cell === 'enhance' ? am * y : x / bm; sum += (out - still) * STEP;
    if (T) { T.a[i] = x; T.b[i] = y; T.a1[i] = am; T.b1[i] = bm; T.out[i] = out - still; }
  }
  return { sum: 1000 * sum, start, n, trace: T };
}
/** What the pair adds to the two single flashes (light units × ms). */
export function pairPart({ gap, tau, cell, b = 1 }) { return flashes({ gap, tau, cell, b }).sum - flashes({ gap, tau, cell, b: 0 }).sum - flashes({ gap, tau, cell, a: 0, b }).sum; }

/* ── 7.3 ── */
export const SEEN = 0.05; // smallest drift counted as seen in the model
/** State of one channel (0 fresh … 1 fully adapted) at time s after the stop, watched for `watched` seconds with drive x, time constant T. */
export const adapted = (x, watched, s, T) => (s <= 0 ? x * (1 - Math.exp(-Math.max(0, watched + s) / T)) : x * (1 - Math.exp(-watched / T)) * Math.exp(-s / T));
/** Two channels: response to a still picture, and up minus down. */
export function channels({ down, up, watched, k, T }, s) { const d = 1 - k * adapted(down, watched, s, T), u = 1 - k * adapted(up, watched, s, T); return { down: d, up: u, net: u - d }; }
/** Seconds until the model's drift falls below SEEN. */
export function lasting(m) { const n = Math.abs(channels(m, 0).net); return n <= SEEN ? 0 : m.T * Math.log(n / SEEN); }

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Law fitted to one of Hershenson's curves by least squares in the logarithm (a store's time constant is p itself, nothing is fitted); miss = typical miss as a ratio − 1. */
export function fitted(measure, law, p) {
  const I = HERSHENSON.watched, y = HERSHENSON[measure].map(Math.log); let f;
  if (law === 'store') {
    if (measure === 'tau') { f = () => p; } // a single store has one time constant, however long it was filled
    else {
      const make = (L) => (x) => p * (L + Math.log(1 - Math.exp(-x / p))), cost = (L) => mean(I.map((x, i) => { const q = make(L)(x); return q > 0 ? (Math.log(q) - y[i]) ** 2 : 1e6 - q; }));
      let lo = 1e-6 - Math.log(1 - Math.exp(-I[0] / p)), hi = lo + 40; for (let k = 0; k < 120; k++) { const a = lo + 0.382 * (hi - lo), b = lo + 0.618 * (hi - lo); if (cost(a) < cost(b)) hi = b; else lo = a; } f = make((lo + hi) / 2);
    }
  } else {
    const [e1, e2] = law === 'two' ? HERSHENSON.slopes[measure] : [p, p], shape = (x) => Math.log(x / 180) * (x < 180 ? e1 : e2), c = mean(I.map((x, i) => y[i] - shape(x))); f = (x) => Math.exp(c + shape(x));
  }
  return { f, miss: Math.exp(Math.sqrt(mean(I.map((x, i) => (Math.log(f(x)) - y[i]) ** 2)))) - 1 };
}
export function bestExponent(measure) { const x = HERSHENSON.watched.map(Math.log), y = HERSHENSON[measure].map(Math.log), a = mean(x), b = mean(y); return x.reduce((s, q, i) => s + (q - a) * (y[i] - b), 0) / x.reduce((s, q) => s + (q - a) ** 2, 0); }

/** Random soft texture for the try-out, repeating after TILE pixels. No component is shorter than SHORTEST pixels along the drift. */
export const TILE = 240, SHORTEST = 30, DRIFT = 42;
export function texture(rng) { // rng(): numbers in 0…1; returns values in −1…1
  const waves = []; for (let ky = 4; ky <= TILE / SHORTEST; ky++) for (let kx = -5; kx <= 5; kx++) waves.push([kx, ky, TAU * rng()]);
  const g = new Float32Array(TILE * TILE), cx = (k, x) => (TAU * k * x) / TILE; let top = 0;
  for (const [kx, ky, p] of waves) { const cX = Array.from({ length: TILE }, (_, x) => Math.cos(cx(kx, x) + p)), sX = Array.from({ length: TILE }, (_, x) => Math.sin(cx(kx, x) + p)); for (let y = 0; y < TILE; y++) { const c = Math.cos(cx(ky, y)), s = Math.sin(cx(ky, y)); for (let x = 0; x < TILE; x++) g[y * TILE + x] += cX[x] * c - sX[x] * s; } }
  for (const q of g) top = Math.max(top, Math.abs(q)); return g.map((q) => Math.max(-1, Math.min(1, (1.6 * q) / top)));
}
