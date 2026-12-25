// Models for CRAFT 1.7 (skeuomorphs), 1.8 (maker unknown) and 1.9 (the textility of making). No drawing here.

/** Small seeded generator: numbers in [0, 1). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const sum = (l) => l.reduce((a, b) => a + b, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 1.7 ── */
/** Section of the bell: two circular arcs that meet at (±A, 0); half-depth B. All in mm. */
export const BELL = { A: 45, B: 25 };
const ARC = (() => { const { A, B } = BELL, r = (A * A + B * B) / (2 * B); return { r, c: B - r, half: Math.asin(A / r) }; })();
/** Point of the upper arc, u from -1 to 1. */
export const arc = (u) => [ARC.r * Math.sin(u * ARC.half), ARC.c + ARC.r * Math.cos(u * ARC.half)];
/** Second moments of area (mm⁴) of the thin wall t with two side ridges of width h and thickness 2t. wide: bending in the long direction of the section; thin: across it. */
export function section(h, t) {
  const n = 2000, ds = (2 * ARC.r * ARC.half) / n; let wide = 0, thin = 0; for (let i = 0; i < n; i++) { const [x, y] = arc((2 * (i + 0.5)) / n - 1); wide += 2 * x * x * ds * t; thin += 2 * y * y * ds * t; }
  const A = BELL.A; return { wide: wide + 2 * 2 * t * (((A + h) ** 3 - A ** 3) / 3), thin: thin + 2 * (h * (2 * t) ** 3) / 12, area: 2 * n * ds * t + 2 * h * 2 * t, bare: wide, bareThin: thin, bareArea: 2 * n * ds * t };
}
export const SHEAR = 1 / Math.sqrt(3); // shear strength of a ductile metal against its tensile strength (von Mises)
/** Strength of the forged side joint, as a share of the sheet’s own strength: overlap h, sheet t, quality q of the weld (0 to 1). */
export const joint = (h, t, q) => Math.min(1, (h * q * SHEAR) / t);
/** Overlap at which the joint is as strong as the sheet. */
export const enough = (t, q) => t / (q * SHEAR);

/** Chance that the oldest find is the copy (clay) and not the model (metal). Finds of each come at random in time, m and c per century, from the start of each craft on; metal starts `lead` years before clay (negative: after). */
export function wrongFirst(lead, m, c) { return lead >= 0 ? (Math.exp((-m * lead) / 100) * c) / (m + c) : 1 - (Math.exp((c * lead) / 100) * m) / (m + c); }
/** n searches: year of the oldest metal and the oldest clay find; year 0 = the earlier of the two starts. */
export function searches(n, lead, m, c, seed) { const r = rng(seed), out = [], s = [Math.max(0, -lead), Math.max(0, lead)]; for (let i = 0; i < n; i++) { const a = -Math.log(1 - r()), b = -Math.log(1 - r()); out.push([s[0] + (100 * a) / m, s[1] + (100 * b) / c]); } return out; }

/* ── 1.8 ── */
/** Add the rows of one group table. paper: count the departments of prints, drawings and photographs too. */
export const row = (two, paper) => two[0].map((x, i) => x + (paper ? two[1][i] : 0));
export const total = (table, paper) => Object.values(table).map((g) => row(g, paper)).reduce((a, b) => a.map((x, i) => x + b[i]));
/** Records counted as named: kind 5 always, kinds 1 to 4 if the rule says so (four booleans). */
export const named = (r, rule) => r[5] + sum(rule.map((on, i) => (on ? r[i + 1] : 0)));
export const RULES = Array.from({ length: 16 }, (_, k) => [1, 2, 4, 8].map((b) => !!(k & b)));
/** Wilson 95% interval for k of n. */
export function wilson(k, n, z = 1.959964) { if (!n) return [0, 1]; const p = k / n, d = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / d, h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [k ? Math.max(0, c - h) : 0, k < n ? Math.min(1, c + h) : 1]; }
/** Share of women among the named: true share f, chance of a recorded name for men a and for women b. */
export const shown = (f, a, b) => (f * b) / (f * b + (1 - f) * a);
/** True share that would give the shown share s, if women are named r times as often as men. */
export const truth = (s, r) => s / (s + r * (1 - s));

/* ── 1.9 ── */
export const BASKET = { n: 21, rounds: 24, base: 80, step: 2.5, low: -2, high: 4 }; // stakes, rounds, base radius (mm), drawn flare per round (mm), least and greatest force (planned push = 1)
/** The rods of one basket. even: largest difference in thickness from the mean (share), thick: mean thickness against the plan’s rod (share). Stiffness goes with d⁴. */
export function rods(seed, even, thick) { const r = rng(seed + 11); return Array.from({ length: BASKET.n }, () => { const d = (1 + thick) * (1 + even * (2 * r() - 1)); return { d, k: d ** 4 }; }); }
/** Weave. way: 'plan' (same push on every rod), 'drawing' (put right a share g of the seen distance from the drawing), 'rim' (the same, but from the rim’s own mean). eye: error of the look (mm, sd).
 *  Returns the radius of every stake after every round, rounds 0 to 24. */
export function weave(way, list, g, eye, seed) {
  const { step, base, rounds, low, high } = BASKET, r = rng(seed + 503), out = [list.map(() => base)];
  for (let k = 0; k < rounds; k++) {
    const x = out[k], mean = sum(x) / x.length, aim = way === 'drawing' ? base + step * k : mean;
    out.push(x.map((y, i) => { const z = normal(r); const push = way === 'plan' ? 1 : clamp(1 - (g * (y - aim + eye * z)) / step, low, high); return y + (push * step) / list[i].k; }));
  }
  return out;
}
/** Index of the thinnest rod, and the signed distance of rod i from the drawing after every round (mm, outside is positive). */
export const thinnest = (list) => list.reduce((b, z, i) => (z.d < list[b].d ? i : b), 0), offset = (x, i) => x.map((r, k) => r[i] - drawn(k));
export const drawn = (k) => BASKET.base + BASKET.step * k;
/** Root-mean-square distance of the rim from the drawing, and from its own mean (mm); mean radius. */
export function judge(x, k) { const m = sum(x) / x.length, D = drawn(k); return { mean: m, miss: Math.sqrt(sum(x.map((y) => (y - D) ** 2)) / x.length), uneven: Math.sqrt(sum(x.map((y) => (y - m) ** 2)) / x.length) }; }

/** Weaving over one, under one: grid[course][stake] = 1 if the strand passes in front. way: 'one' strand, 'skip' (one strand that passes behind two stakes once in each course, as in Turner’s Figure 4), 'two' strands in turn. */
export function lay(n, courses, way) {
  if (way === 'two') return Array.from({ length: courses }, (_, r) => Array.from({ length: n }, (_, s) => 1 - ((((r >> 1) * n + s + (r % 2)) % 2))));
  const seq = []; let side = 1, next = n; for (let t = 0; seq.length < n * courses; t++) { seq.push(side); if (way === 'skip' && t >= next && side === 0) { seq.push(0); t++; next = t + n; } side = 1 - side; }
  return Array.from({ length: courses }, (_, r) => seq.slice(r * n, r * n + n));
}
/** Share of the crossings (from the second course on) where the strand has changed sides against the course below. */
export function locked(grid) { let good = 0, all = 0; for (let r = 1; r < grid.length; r++) grid[r].forEach((x, s) => { all++; if (x !== grid[r - 1][s]) good++; }); return { good, all, share: good / all }; }
