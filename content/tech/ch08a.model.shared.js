// Models for TECH 8.1–8.4. Every rule that is ours rather than a source's is marked "assumed" here and in the lesson's scope.
import { CALICO, RATES, JENNY } from './ch08.data.shared.js';
const sum = (a) => a.reduce((x, y) => x + y, 0);
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 8.1 ── */
export const PPI = 50; // picks in an inch of cloth; Allen's calico implies 50.2
export const calicoPicks = () => (CALICO.picks * 60 * CALICO.hours) / (CALICO.pieces * CALICO.yards * 36);
/** Square yards of cloth an hour while the loom runs: picks a minute × width (in) ÷ picks per inch. */
export const cloth = (picks, width) => (((picks * width) / PPI) * 60) / 1296;
/** People needed to throw a shuttle by hand across the cloth. */
export const throwers = (width, reach) => (width > reach ? 2 : 1);
/** Hanks of yarn a good full-time weaver with a fly shuttle uses in a day (Allen's calico). */
export const loomNeed = () => (CALICO.pieces * (CALICO.warp[0] * CALICO.warp[1] + CALICO.weft[0] * CALICO.weft[1])) / CALICO.days;
export const GENERAL = 1783; // Ogden: used in Manchester 'generally even on narrow goods'
/** Assumed straight-line spread of the shuttle among cotton looms from `start` to 1783. */
export const spread = (year, start) => clamp((year - start) / (GENERAL - start), 0, 1);
/** Yarn wanted compared with 1733: [through the shuttle alone, through growth of the trade alone, both]. */
export const want = (year, { start, gain, growth }) => { const a = 1 + spread(year, start) * (gain - 1), b = (1 + growth / 100) ** (year - 1733); return [a, b, a * b]; };

/* ── 8.2 ── */
export const perWorker = (m) => (m.spindles * m.hanks) / m.workers;
export const timesWheel = (m) => perWorker(m) / perWorker(RATES.wheel);
/** Yearly return r on a jenny whose price is `days` day-wages: price = Σ (saving − upkeep)/(1+r)^t, t = 1…10.
 *  P = output against the wheel, D = share of a full day worked. Fixed output saves labour (1 − 1/P); fixed labour sells more yarn (P − 1).
 *  null when the yearly gain does not even cover the upkeep. */
export function rate(days, P, D, fixed) {
  const flow = (JENNY.days * D * (fixed === 'output' ? 1 - 1 / P : P - 1)) / days - JENNY.upkeep; if (flow <= 0) return null;
  const worth = (r) => { let s = 0, q = 1; for (let t = 0; t < JENNY.years; t++) { q /= 1 + r; s += q; } return s * flow; };
  let a = -0.95, b = 60; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (worth(m) > 1) a = m; else b = m; } return (a + b) / 2;
}
export const priceDays = (c) => JENNY[c].price / JENNY[c].wage;

/* ── 8.3 ── */
const hash = (i, k) => { let h = Math.imul(i | 0, 374761393) ^ Math.imul(k, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const FEED = 40; // fibres started per staple length of the feed
/** Fibre i of an even feed. Lengths in staples; back nip at 0, front nip at `gap`. A fibre moves at the back speed until its head has reached `turn`,
 *  then at the front speed. A fibre too short to reach from nip to nip floats, and is carried off at a random point of the gap (assumed). */
export function fibre(i, gap, spreadL) {
  const len = 1 + spreadL * (2 * hash(i, 1) - 1), floats = len < gap, turn = floats ? len + hash(i, 2) * (gap - len) : gap;
  return { len, floats, turn, lane: hash(i, 3) };
}
/** Head of fibre i at time t (time in staples of feed). */
export const head = (f, i, t, draft) => { const x = t - i / FEED; return x < f.turn ? x : f.turn + draft * (x - f.turn); };
/** Thickness of the drawn sliver, divided by that of the feed, along `L` staples; shares of fibres held by both pairs and by neither; unevenness. */
export function drawn(draft, gap, spreadL, L = 60, bins = 20) {
  const lead = 3 * draft + 6, n = Math.ceil(((L + 2 * lead) / draft) * FEED), y = new Float64Array(L * bins); let both = 0, floats = 0, mass = 0;
  for (let i = 0; i < n; i++) {
    const f = fibre(i, gap, spreadL), h = lead + L - (draft * i) / FEED - (draft - 1) * (f.turn - gap); if (f.len > gap) both++; if (f.floats) floats++; mass += f.len;
    for (let k = Math.max(0, Math.ceil((h - f.len) * bins)); k < Math.min(y.length, h * bins); k++) y[k]++;
  }
  const feed = (FEED * mass) / n; for (let k = 0; k < y.length; k++) y[k] /= feed;
  const mean = sum(Array.from(y)) / y.length, cv = Math.sqrt(sum(Array.from(y, (q) => (q - mean) ** 2)) / y.length) / mean;
  return { y, mean, cv, both: both / n, floats: floats / n, bins };
}
export const ROLL = Math.PI, NORMAL = (RATES.frame.hanks * 840 * 36) / (12 * 60); // in per turn of a 1 in front roller; in per minute that gives 1.6 hanks in 12 h
export const needTwist = (count) => 4 * Math.sqrt(count); // later trade rule (Nasmith §387), turns per inch
/** Twist along the thread as the wheel's speed swings: points [inches, turns per inch]. Geared: both follow the wheel. Free: the flyer keeps its own speed. */
export function twistAlong({ speed, swing, gear, geared }, inches = 36) {
  const out = [], dt = 0.05, rev = (NORMAL / ROLL) * gear; let x = 0, t = 0;
  while (x <= inches && out.length < 20000) { const s = wheel(t, speed, swing), v = NORMAL * s, turns = geared ? (v / ROLL) * gear : rev; out.push([x, turns / v]); x += (v * dt) / 60; t += dt; }
  return out;
}
/** Speed of the wheel against normal; one swing takes 8 s (assumed). */
export const wheel = (t, speed, swing) => speed * (1 + swing * Math.sin((2 * Math.PI * t) / 8));

/* ── 8.4 ── */
export const RUN = 54, CELLS = 216, YIELD = 6; // inches of outward run; pieces of thread; how sharply stretch goes to the weaker places (assumed)
/** An uneven thread as it leaves the rollers: mean thickness 1, smooth random waves, coefficient of variation 0.18 (assumed). */
export function rove(seed) {
  const m = Array.from({ length: CELLS }, (_, i) => sum([3, 5, 8, 11, 15, 19].map((k, j) => Math.sin((2 * Math.PI * k * i) / CELLS + 6.2832 * hash(seed, 10 + j)) * (0.6 + 0.8 * hash(seed, 20 + j)))));
  const mu = sum(m) / CELLS, sd = Math.sqrt(sum(m.map((x) => (x - mu) ** 2)) / CELLS); return m.map((x) => 1 + (0.18 * (x - mu)) / sd);
}
export const uneven = (m, len) => { const L = sum(len), mu = sum(m.map((x, i) => x * len[i])) / L; return Math.sqrt(sum(m.map((x, i) => len[i] * (x - mu) ** 2)) / L) / mu; };
/** Twist (relative to its mean) that settles as thickness^−p. */
export const settle = (m, len, p) => { const t = m.map((x) => x ** -p), a = sum(t.map((x, i) => x * len[i])) / sum(len); return t.map((x) => x / a); };
/** Stretch the thread by `extra` inches after the rollers stop. Strength of a place = thickness × twist; each step gives most stretch to the weakest. Stops if a place falls below 0.35 (assumed: it parts). */
export function jack(start, p, extra, steps = 48, sharp = YIELD) {
  const m = Float64Array.from(start), len = new Float64Array(CELLS).fill(RUN / CELLS), w = new Float64Array(CELLS), snap = () => ({ m: Array.from(m), len: Array.from(len) }), frames = [snap()]; let parted = -1, stop = steps;
  for (let k = 1; k <= steps; k++) {
    if (extra > 0) for (let sub = 0; sub < 3 && parted < 0; sub++) {
      let S = 0; for (let i = 0; i < CELLS; i++) { w[i] = m[i] ** (sharp * (p - 1)); S += w[i] * len[i]; } // strength = m × m^−p
      for (let i = 0; i < CELLS; i++) { const e = 1 + ((extra / steps / 3) * w[i]) / S; len[i] *= e; m[i] /= e; if (m[i] < 0.35 && parted < 0) { parted = i; stop = k; } }
    }
    frames.push(snap());
  }
  return { frames, parted, stop };
}
/** Hours of work for a pound of yarn: a pound holds `count` hanks. */
export const hours = (count, hanksPerWorkerDay) => (12 * count) / hanksPerWorkerDay;
export const miles = (count) => (count * 840) / 1760;
