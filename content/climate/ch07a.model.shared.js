// Models for CLIMATE 7.1, 7.2 and 7.7: a five-box carbon cycle with tagged carbon, single tagged portions, least squares.
import { STOCK, FLUX } from './ch07.data.shared.js';
import { IRF } from './ch03.shared.js';

/** Boxes: air, plants, soils, surface sea, deep sea (PgC about 1750, IPCC AR6 Figure 5.12). */
export const BOXES = ['air', 'plants', 'soils', 'surface sea', 'deep sea'], REST = ['air', 'plants', 'soils', 'surface', 'deep'].map((k) => STOCK[k].nat);
/** Our choices: LAND = half of the gross photosynthesis of 113, the rest being breathed out again by the plants themselves; SEA from the figure; DEEP, FERT chosen (see tests); R = buffer factor. */
export const LAND = 56.5, SEA = 54, DEEP = 60, FERT = 0.4, BUFFER = 10;

/**
 * Excess carbon y[0..4] and tagged carbon y[5..9] of each box, y[10] = tagged carbon that never left the air.
 * pulse: added to the air at t = 0 and tagged; E(t): tagged emissions; push: PgC a year moved from box `from` to box `to` (from = -1: from outside, tagged).
 * swap ≥ 1 multiplies the pure exchange air–plants and air–surface sea, which moves tags but no net carbon.
 * oneWay: carbon leaves the air in proportion to its amount and never comes back; a constant source keeps 591 PgC.
 */
export function cycle({ pulse = 0, E = null, years = 100, dt = 0.25, R = BUFFER, swap = 1, oneWay = false, push = null, deep = DEEP, fert = FERT } = {}) {
  const [A0, V0, S0, O0, D0] = REST, more = swap - 1, n = Math.round(years / dt), W = 11, y = new Float64Array((n + 1) * W), k = [0, 1, 2, 3].map(() => new Float64Array(W)), x = new Float64Array(W);
  const f = (t, q, z) => {
    const e = E ? E(t) : 0, M = A0 + q[0], ta = q[5] / M;
    if (oneWay) { const out = (LAND + SEA) * swap / A0; z.fill(0); z[0] = e - out * q[0]; z[5] = e - out * q[5]; z[10] = e - out * q[10]; return; }
    const V = V0 + q[1], S = S0 + q[2], O = O0 + q[3], D = D0 + q[4];
    const up = LAND + LAND * fert * Math.log(M / A0), litter = LAND * V / V0, rot = LAND * S / S0, into = SEA * M / A0, back = SEA * (1 + R * q[3] / O0), down = deep * O / O0, rise = deep * D / D0;
    const tv = q[6] / V, ts = q[7] / S, to = q[8] / O, td = q[9] / D;
    z[0] = e - up + rot - into + back; z[1] = up - litter; z[2] = litter - rot; z[3] = into - back - down + rise; z[4] = down - rise;
    z[5] = e - (up + into) * ta + rot * ts + back * to - more * (LAND * (ta - tv) + SEA * (ta - to)); z[6] = up * ta - litter * tv + more * LAND * (ta - tv); z[7] = litter * tv - rot * ts; z[8] = into * ta - (back + down) * to + rise * td + more * SEA * (ta - to); z[9] = down * to - rise * td;
    z[10] = e - (up + into + more * (LAND + SEA)) * q[10] / M;
    if (push) { if (push.from >= 0) z[push.from] -= push.rate; else z[5] += push.rate; z[push.to] += push.rate; }
  };
  y[0] = y[5] = y[10] = pulse; let q = y.slice(0, W);
  for (let i = 0; i < n; i++) { const t = i * dt;
    f(t, q, k[0]); for (let j = 0; j < W; j++) x[j] = q[j] + dt / 2 * k[0][j]; f(t + dt / 2, x, k[1]); for (let j = 0; j < W; j++) x[j] = q[j] + dt / 2 * k[1][j]; f(t + dt / 2, x, k[2]); for (let j = 0; j < W; j++) x[j] = q[j] + dt * k[2][j]; f(t + dt * (1 - 1e-4), x, k[3]);
    for (let j = 0; j < W; j++) q[j] += dt / 6 * (k[0][j] + 2 * k[1][j] + 2 * k[2][j] + k[3][j]); y.set(q, (i + 1) * W); }
  const at = (t, j) => { const u = Math.min(n, Math.max(0, t / dt)), i = Math.min(n - 1, Math.floor(u)), g = u - i; return y[i * W + j] * (1 - g) + y[(i + 1) * W + j] * g; };
  return { y, n, dt, W, at, excess: (t) => at(t, 0), tagged: (t) => at(t, 5), first: (t) => at(t, 10), sum: (t, j) => [0, 1, 2, 3, 4].reduce((s, i) => s + at(t, j + i), 0) };
}

/** Carbon leaving the air (PgC a year) in `cycle` when the air holds A PgC, and the mean first stay (years) that follows. */
export const outflow = (A, swap = 1) => LAND * (1 + FERT * Math.log(A / REST[0])) + SEA * A / REST[0] + (swap - 1) * (LAND + SEA);
export const firstStay = (A, swap = 1) => A / outflow(A, swap);

/**
 * Follow `count` single portions of tagged carbon through a run of `cycle`: at every step each may jump with the chance (gross flux × dt) / (carbon in its box).
 * Returns the box (0–4; 5 = gone for good) of every portion at every step, and the step of its first departure.
 */
export function wander(run, count, r, { R = BUFFER, swap = 1, oneWay = false } = {}) {
  const { n, dt, W, y } = run, [A0, V0, S0, O0, D0] = REST, box = new Uint8Array(count * (n + 1)), left = new Int32Array(count).fill(n + 1), here = new Uint8Array(count), more = swap - 1, leave = new Float64Array(6), split = new Float64Array(6).fill(1), first = oneWay ? [5, 0, 0, 0, 0, 5] : [1, 2, 0, 4, 3, 5], second = [3, 0, 0, 0, 3, 5];
  for (let i = 0; i < n; i++) { const o = i * W, a = y[o], M = A0 + a;
    const up = LAND * (1 + FERT * Math.log(M / A0) + more), into = SEA * (M / A0 + more), V = V0 + y[o + 1], O = O0 + y[o + 3];
    // chance to leave each box in one step; which way: `first` with chance `split`, otherwise `second`
    const rate = oneWay ? [(LAND + SEA) * swap / A0, 0, 0, 0, 0, 0] : [(up + into) / M, LAND / V0 + LAND * more / V, LAND / S0, SEA * (1 + R * y[o + 3] / O0 + more) / O + DEEP / O0, DEEP / D0, 0];
    for (let b = 0; b < 6; b++) leave[b] = 1 - Math.exp(-rate[b] * dt);
    split[0] = oneWay ? 1 : up / (up + into); split[1] = LAND / V0 / rate[1]; split[3] = DEEP / O0 / rate[3];
    const row = (i + 1) * count;
    for (let w = 0; w < count; w++) { const b = here[w], u = r(); if (u < leave[b]) { here[w] = u < leave[b] * split[b] ? first[b] : second[b]; if (b === 0 && left[w] > n) left[w] = i + 1; } box[row + w] = here[w]; } }
  return { box, left, count, step: (t) => Math.min(n, Math.max(0, Math.round(t / dt))) };
}

/** Emissions as a function of years since 1850 from a yearly list, continued with the last value. */
export const yearly = (list) => (t) => list[Math.min(list.length - 1, Math.max(0, Math.floor(t + 1e-6)))];

/** Budget terms of IPCC Figure 5.12: gross flows into and out of a box. era: 'nat' (about 1750) or 'all' (natural plus human, 2010–2019). */
export function boxFlow(name, era, f = FLUX) {
  const v = (k) => f[k].nat + (era === 'all' ? f[k].hum : 0), s = STOCK[{ land: 'soils' }[name] ?? name], stock = name === 'land' ? STOCK.plants.nat + STOCK.soils.nat - (era === 'all' ? 25 : 0) : s.nat + (era === 'all' ? s.hum : 0);
  const out = { air: v('photo') + v('seaDown') + v('weathering'), land: v('resp') + v('soilRiver') + v('landuse'), surface: v('seaUp') + v('down') + v('sink'), deep: v('up') + v('burial'), life: v('lifeUp'), floor: v('burial') }[name];
  return { stock, out, stay: stock / out, into: name === 'air' ? v('resp') + v('seaUp') + v('volcano') + v('fresh') + v('landuse') + v('fossil') : null };
}

/** Straight line by least squares; slope with its standard error and degrees of freedom. */
export function trend(pts) { const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let xx = 0, xy = 0, e = 0; for (const [a, b] of pts) { xx += (a - mx) ** 2; xy += (a - mx) * (b - my); } const slope = xy / xx; for (const [a, b] of pts) e += (b - my - slope * (a - mx)) ** 2; return { slope, se: Math.sqrt(e / (n - 2) / xx), df: n - 2, mean: my, at: (x) => my + slope * (x - mx) }; }

/** Share of steadily growing emissions (rate g a year, for ever) that stays in the air when the air answers with the response IRF. */
export const steadyShare = (g) => IRF.a.reduce((s, a, i) => s + (i ? a * g * IRF.tau[i] / (1 + g * IRF.tau[i]) : a), 0);
/** Yearly emissions e[i] through IRF: extra carbon in the air at the end of each year. `growth`: the emissions grew at this rate for ever before. */
export function respond(e, growth = 0) { const keep = IRF.tau.map((t, i) => (i ? Math.exp(-1 / t) : 1)), gain = IRF.a.map((a, i) => a * (i ? IRF.tau[i] * (1 - keep[i]) : 1)), c = gain.map((q, i) => (growth ? e[0] * q / (Math.exp(growth) - keep[i]) : 0)); const start = c.reduce((s, x) => s + x, 0), out = []; for (const x of e) { for (let i = 0; i < 4; i++) c[i] = c[i] * keep[i] + x * gain[i]; out.push(c.reduce((s, q) => s + q, 0)); } return { air: out, start }; }
