// Models for ASTRO 7.11, 7.13 and 7.14. Data and sources: ch07d.data.shared.js.
import { CLUSTERS, FATE_MASSES, FATES, HUBBLE_1925, ISOCHRONES, LIGHT, LMC, NEUTRON, NUCLEI, SHELLS, SMC, STAGES } from './ch07d.data.shared.js';

/* ── 7.11 cluster ages ── */
/** Extinction in G and reddening of BP−RP per magnitude of E(B−V); Babusiaux et al. (2018), eq. 1, near the colour of the turn-off stars. */
export const DUST = { G: 2.72, color: 1.53 };
/** Two equal stars seen as one: 2.5 log10 2 magnitudes brighter. */
export const PAIR = 2.5 * Math.log10(2);
/** Measured distance modulus, published reddening, faintest turn-off star used (absolute G), and ages found in the literature (Gyr). */
export const FACTS = {
  pleiades: { name: 'Pleiades', modulus: 5.667, dust: 0.045, faint: 2.5, ages: [0.11, 0.125], view: [2.6, 17] },
  hyades: { name: 'Hyades', modulus: 3.389, dust: 0.001, faint: 3.2, ages: [0.65, 0.8], view: [2.4, 14.5] },
  praesepe: { name: 'Praesepe', modulus: 6.35, dust: 0.027, faint: 3.2, ages: [0.71, 0.8], view: [5.4, 17.3] },
  m67: { name: 'M67', modulus: 9.614, dust: 0.037, faint: 4.2, ages: [3.47, 3.95], view: [7.4, 18] },
};
export const CURVES = ISOCHRONES.map((q) => ({ ...q, points: Array.from({ length: q.p.length / 3 }, (_, i) => [q.p[3 * i], q.p[3 * i + 1], q.p[3 * i + 2]]) }));
export const parsecs = (modulus) => 10 ** (modulus / 5 + 1);
/** Life on the main sequence by the simple rule of lesson 7.7: 10 billion years times M^−2.5, turned round. */
export const simpleTurn = (age) => (age / 10) ** -0.4;
/** Point of a curve at a mass, by straight lines between the points; null above the last mass (the star has left the curve). */
export function starAt(curve, mass) {
  const p = curve.points; if (mass > p[p.length - 1][2] || mass < p[0][2]) return null;
  let a = 0, b = p.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (p[m][2] <= mass) a = m; else b = m; }
  const f = p[b][2] > p[a][2] ? (mass - p[a][2]) / (p[b][2] - p[a][2]) : 0; return [p[a][0] + f * (p[b][0] - p[a][0]), p[a][1] + f * (p[b][1] - p[a][1])];
}
/** A pair seen as one point: add the light in G. The colour is the mean weighted by light, a fair stand-in for adding two filters. */
export function blend(a, b) { const fa = 10 ** (-0.4 * a[1]), fb = 10 ** (-0.4 * b[1]); return [(a[0] * fa + b[0] * fb) / (fa + fb), -2.5 * Math.log10(fa + fb)]; }
/** Masses from the power law N(M) ∝ M^−slope between two limits, one uniform number each. */
export const drawMass = (u, slope = 2.35, lo = 0.5, hi = 20) => { const e = 1 - slope; return (lo ** e + u * (hi ** e - lo ** e)) ** (1 / e); };
/** A made cluster: mass, a number that decides whether the star has a partner, and the partner's mass. */
export function makeCluster(n, uniform) { return Array.from({ length: n }, () => { const mass = drawMass(uniform()), pick = uniform(), q = uniform(); return { mass, pick, second: Math.max(0.3, mass * q) }; }); }
/** The same cluster at the age of a curve. Stars above the last mass of the curve have ended this part of their life. */
export function ageCluster(stars, curve, share) {
  const single = [], double = []; let gone = 0;
  for (const s of stars) { const a = starAt(curve, s.mass); if (!a) { gone++; continue; } if (s.pick < share) double.push(blend(a, starAt(curve, s.second) ?? a)); else single.push(a); }
  return { single, double, gone };
}
const PIECES = new WeakMap(); // straight pieces of each curve in units of the score, worked out once
/** Distance of a point from a curve, in units of 0.05 mag of colour = 0.25 mag of brightness. */
export function missOf(points, color, mag) {
  let g = PIECES.get(points); if (!g) PIECES.set(points, (g = Float64Array.from(points.slice(1).flatMap(([c, m], i) => { const ax = points[i][0] / 0.05, ay = points[i][1] / 0.25, dx = c / 0.05 - ax, dy = m / 0.25 - ay, l = dx * dx + dy * dy; return [ax, ay, dx, dy, l ? 1 / l : 0]; }))));
  let best = Infinity; const x = color / 0.05, y = mag / 0.25;
  for (let i = 0; i < g.length; i += 5) { const px = x - g[i], py = y - g[i + 1], dx = g[i + 2], dy = g[i + 3]; let t = (px * dx + py * dy) * g[i + 4]; if (t < 0) t = 0; else if (t > 1) t = 1; const ex = px - t * dx, ey = py - t * dy, d = ex * ex + ey * ey; if (d < best) best = d; }
  return Math.sqrt(best);
}
/** Stars used for the score: those brighter than `faint` at the published distance and reddening, at most about 110 of them. The choice does not move with the sliders. */
export const turnStars = (key) => { const f = FACTS[key], all = CLUSTERS[key].filter(([, G]) => G - f.modulus - DUST.G * f.dust < f.faint), k = Math.ceil(all.length / 110); return all.filter((_, i) => i % k === 0); };
export const middle = (a) => { const s = Float64Array.from(a).sort(), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** Is a setting close to the published distance and dust? Only there does a good score say anything about the age. */
export const nearPublished = (key, shift, dust) => Math.abs(shift) <= 0.1 + 1e-9 && Math.abs(dust - FACTS[key].dust) <= 0.02 + 1e-9;
/** Median miss of the turn-off stars for one curve at a distance modulus and a reddening. */
export const score = (stars, curve, modulus, dust) => middle(stars.map(([c, G]) => missOf(curve.points, c - DUST.color * dust, G - modulus - DUST.G * dust)));
export const scores = (stars, modulus, dust) => CURVES.map((q) => score(stars, q, modulus, dust));
export const least = (a) => { let k = 0; for (let i = 1; i < a.length; i++) if (a[i] < a[k]) k = i; return k; };
/** Steps of the map: change of the modulus. */
export const SHIFTS = Array.from({ length: 21 }, (_, i) => Math.round((-0.5 + 0.05 * i) * 100) / 100);

/* ── 7.13 Cepheids ── */
export const STARS = LIGHT.map((s) => ({ ...s, t: s.d.filter((_, i) => i % 2 === 0), m: s.d.filter((_, i) => i % 2 === 1) }));
export const phase = (t, P) => { const x = t / P; return x - Math.floor(x); };
/** What folding leaves over: variance inside ten slices of phase, over the variance of all measurements. Near 1 for a wrong period, near 0 for a right one. */
export function leftover(t, m, P) {
  const n = new Float64Array(10), s = new Float64Array(10), q = new Float64Array(10); let S = 0, Q = 0; const m0 = m[0];
  for (let i = 0; i < t.length; i++) { const x = t[i] / P, k = Math.min(9, Math.floor(10 * (x - Math.floor(x)))), y = m[i] - m0; n[k]++; s[k] += y; q[k] += y * y; S += y; Q += y * y; }
  let inside = 0, used = 0; for (let k = 0; k < 10; k++) if (n[k] > 1) { inside += q[k] - (s[k] * s[k]) / n[k]; used += n[k] - 1; }
  return inside / used / ((Q - (S * S) / t.length) / (t.length - 1));
}
/** Trial periods from 2 to 30 days, each longer than the last by 1 part in 4000: fine enough for 2228 days of data. */
export const TRIALS = Float64Array.from({ length: Math.ceil(Math.log(15) * 4000) + 1 }, (_, i) => 2 * Math.exp(i / 4000));
export const stars = (a) => Array.from({ length: a.length / 3 }, (_, i) => ({ P: a[3 * i], I: a[3 * i + 1], V: a[3 * i + 2] }));
export const CLOUDS = { lmc: stars(LMC), smc: stars(SMC) };
export const BANDS = { V: (s) => s.V, I: (s) => s.I, W: (s) => s.I - 1.55 * (s.V - s.I) };
/** Straight line m = zero + slope (log P − 1), leaving out stars further than three times the scatter, for periods above 2.5 days. */
export function lineOf(list, value, from = 0.4) {
  let q = list.map((s) => [Math.log10(s.P) - 1, value(s)]).filter(([x]) => x > from - 1), out;
  for (let r = 0; r < 30; r++) {
    const n = q.length, X = q.reduce((a, p) => a + p[0], 0) / n, Y = q.reduce((a, p) => a + p[1], 0) / n, sxx = q.reduce((a, p) => a + (p[0] - X) ** 2, 0), slope = q.reduce((a, p) => a + (p[0] - X) * (p[1] - Y), 0) / sxx, zero = Y - slope * X, sd = Math.sqrt(q.reduce((a, p) => a + (p[1] - zero - slope * p[0]) ** 2, 0) / n);
    out = { zero, slope, sd, n }; const keep = q.filter(([x, y]) => Math.abs(y - zero - slope * x) < 3 * sd); if (keep.length === n) break; q = keep;
  }
  return out;
}
/** Straight-line fit without leaving anything out. */
export const plainLine = (list) => lineOf(list.map(([P, m]) => ({ P, m })).concat(), (s) => s.m, -9);
/** Results of the same fit on the full OGLE tables (2000 and 937 stars for W). */
export const FULL = { slope: -3.32, lmc: 12.572, smc: 13.058, offset: 0.486, sd: { lmc: 0.075, smc: 0.149 } };
/** Distances from eclipsing binaries, kpc: value, statistical and systematic error (as quoted by Breuval et al. 2024). Mean iron content of Cepheids: same paper. */
export const BINARIES = { lmc: [49.59, 0.09, 0.54], smc: [62.44, 0.47, 0.81] }, IRON = { lmc: -0.409, smc: -0.785 };
export const modulusGap = 5 * Math.log10(BINARIES.smc[0] / BINARIES.lmc[0]);
/** Error of that gap, taking all errors as independent. */
export const modulusError = (5 / Math.LN10) * Math.hypot(...['lmc', 'smc'].map((k) => Math.hypot(BINARIES[k][1], BINARIES[k][2]) / BINARIES[k][0]));
/** Difference of distance modulus implied by a shift in brightness, if metal-rich Cepheids are brighter by −gamma magnitudes per tenfold iron. */
export const impliedGap = (shift, gamma) => shift - gamma * (IRON.smc - IRON.lmc);
/** The metal term for which the Cepheids agree exactly with the binaries. */
export const gammaFor = (shift) => (shift - modulusGap) / (IRON.smc - IRON.lmc);
/** Published metal terms for W(V,I), mag per dex. */
export const METAL = [{ name: 'Madore & Freedman', at: -0.022, e: 0.015 }, { name: 'Breuval et al.', at: -0.264, e: 0.058 }, { name: 'Trentin et al.', at: -0.45, e: 0.05 }];
export const HUBBLE = { kpc: 285, M31: plainLine(HUBBLE_1925.M31), M33: plainLine(HUBBLE_1925.M33) };
export const TODAY = { kpc: 761, e: 11 };
/** Hubble's distance if the classical Cepheids are brighter than Shapley's curve said by x magnitudes. */
export const andromeda = (x) => HUBBLE.kpc * 10 ** (x / 5);

/* ── 7.14 burning stages ── */
export const YEAR = 365.25;
/** Time left before the collapse at which each stage begins, in years: the sum of its own and all later stages. */
export const begins = (mass) => { const s = STAGES[mass]; return s.map((_, i) => s.slice(i).reduce((a, q) => a + q[2], 0)); };
/** Index of the stage that is on at a time before the collapse; −1 before the star's birth. */
export const stageAt = (mass, left) => { const b = begins(mass); if (left > b[0]) return -1; let k = 0; while (k < 5 && left <= b[k + 1]) k++; return k; };
/** Slope of duration against temperature between carbon and silicon burning, from the two ends. */
export const rush = (mass) => { const s = STAGES[mass]; return Math.log(s[2][2] / s[5][2]) / Math.log(s[5][0] / s[2][0]); };
export const nucleus = (Z, A) => { const q = NUCLEI.find((n) => n[1] === Z && n[2] === A); return { name: `${q[0]}-${A}`, Z, A, excess: q[3], binding: q[4] / 1000 }; };
export const HYDROGEN = nucleus(1, 1), LADDER = [[2, 4], [6, 12], [8, 16], [10, 20], [12, 24], [14, 28], [16, 32], [18, 36], [20, 40], [22, 44], [24, 48], [26, 52], [28, 56], [30, 60], [32, 64]].map(([Z, A]) => nucleus(Z, A)), SETTLED = [[26, 54], [27, 56], [26, 56], [26, 58], [28, 60], [28, 62]].map(([Z, A]) => nucleus(Z, A));
/** Energy given out per nucleon, in MeV, when hydrogen atoms end up as this atom (neutrinos not taken off). */
export const released = (n) => HYDROGEN.excess / 1000 - n.excess / 1000 / n.A;
/** Energy of a reaction in MeV: lists of [count, nucleus]. Positive if energy is given out. */
export const energyOf = (from, to) => { const sum = (l) => l.reduce((a, [k, n]) => a + k * n.excess, 0); return (sum(from) - sum(to)) / 1000; };
/** The step of the quick chain that ends at rung i, as [from, to]: four hydrogen atoms, then three helium nuclei for carbon, then one helium at a time. */
export const reaction = (i) => [i === 0 ? [[4, HYDROGEN]] : i === 1 ? [[3, LADDER[0]]] : [[1, LADDER[i - 1]], [1, LADDER[0]]], [[1, LADDER[i]]]];
export const FREE_NEUTRON = { excess: NEUTRON, A: 1 };
/** Edges of the mass range that each model star stands for. */
export const EDGES = [(12 + FATE_MASSES[0]) / 2, ...FATE_MASSES.slice(1).map((m, i) => (m + FATE_MASSES[i]) / 2), 120];
const HEAVY = [9, 120], bin = (a, b, s) => a ** (1 - s) - b ** (1 - s);
/** Share of all stars of 9 to 120 solar masses, by number, that explode, with the mass law M^−slope. `above`: count only explosions above this mass. */
export function explode(fate, slope = 2.35, above = 9) { const w = (a, b) => (b > above ? bin(Math.max(a, above), b, slope) : 0); let s = w(HEAVY[0], EDGES[0]); for (let i = 0; i < fate.length; i++) if (fate[i] !== 'k') s += w(EDGES[i], EDGES[i + 1]); return s / bin(...HEAVY, slope); }
/** Share that explodes if every star below one mass does and none above. */
export const belowOnly = (limit, slope = 2.35) => bin(HEAVY[0], limit, slope) / bin(...HEAVY, slope);
/** Share of the heavy stars that one dividing mass puts on the wrong side. */
export function wrongSide(fate, limit, slope = 2.35) { let s = 0; const add = (a, b, bang) => { const lo = bin(a, Math.max(a, Math.min(b, limit)), slope), hi = bin(Math.min(b, Math.max(a, limit)), b, slope); s += bang ? hi : lo; }; add(HEAVY[0], EDGES[0], true); for (let i = 0; i < fate.length; i++) add(EDGES[i], EDGES[i + 1], fate[i] !== 'k'); return s / bin(...HEAVY, slope); }
/** The dividing mass with the fewest stars on the wrong side. */
export function bestLimit(fate, slope = 2.35) { let best = [9, wrongSide(fate, 9, slope)]; for (const e of EDGES) { const w = wrongSide(fate, e, slope); if (w < best[1] - 1e-12) best = [e, w]; } return best; }
/** Runs of equal fate, joined for drawing: [from, to, fate]. */
export const runs = (fate) => { const out = [[HEAVY[0], EDGES[0], 'g']]; for (let i = 0; i < fate.length; i++) { const l = out[out.length - 1]; if (l[2] === fate[i]) l[1] = EDGES[i + 1]; else out.push([EDGES[i], EDGES[i + 1], fate[i]]); } return out; };
export { FATES, SHELLS, STAGES };
