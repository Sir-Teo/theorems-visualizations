// Models for EDUC 1.5–1.8: a card grid and an index of alignment, a moving plan, an evidence machine, and guesses of area. No drawing here.

/* ── small tools ── */
/** A repeatable generator of numbers in (0, 1). */
export function chance(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296; }; }
export const gauss = (r) => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const mean = (a) => sum(a) / a.length;
export const geoMean = (a) => Math.exp(mean(a.map(Math.log)));
/** Normal distribution function (Taylor series near 0, continued fraction in the tails). */
export function normalCdf(x) {
  const z = Math.abs(x), d = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI); let p;
  if (z < 3) { let t = z, s = z; for (let k = 1; k < 80; k++) { t *= (z * z) / (2 * k + 1); s += t; } p = 0.5 - d * s; } else { let f = 0; for (let k = 60; k > 0; k--) f = k / (z + f); p = d / (z + f); }
  return x > 0 ? 1 - p : p;
}

/* ── 1.5 alignment ── */
/** An invented unit for pupils of about eleven. `topic` = the aim whose words are on the card; `does` = the aim the pupils practise or show (−1: none of the four). */
export const AIMS = ['measure a day’s rain with a gauge', 'draw a graph of a week’s rain', 'explain why the river rises late', 'place a bridge and defend the choice'];
export const LESSONS = [
  { text: 'Pupils copy the parts of a rain gauge from the board.', topic: 0, does: -1 },
  { text: 'In pairs, pupils read the water level in six gauges.', topic: 0, does: 0 },
  { text: 'Pupils empty and read the school gauge for a week.', topic: 0, does: 0 },
  { text: 'Pupils colour in a printed graph of rain.', topic: 1, does: -1 },
  { text: 'Pupils watch a film about a river in flood.', topic: 2, does: -1 },
  { text: 'The teacher shows on a map where the bridge stands.', topic: 3, does: -1 },
];
export const TASKS = [
  { text: 'Name the parts of a rain gauge.', topic: 0, does: -1 },
  { text: 'How much rain is in the gauge in this picture?', topic: 0, does: 0 },
  { text: 'Which day in this graph had most rain?', topic: 1, does: -1 },
  { text: 'It rained at noon. Why was the river highest at night?', topic: 2, does: 2 },
  { text: 'True or false: a bridge must be strong.', topic: 3, does: -1 },
];
export const CARDS = [...LESSONS.map((c, i) => ({ ...c, kind: 'lesson', tag: `L${i + 1}` })), ...TASKS.map((c, i) => ({ ...c, kind: 'task', tag: `T${i + 1}` }))];
export const NEW_LESSON = ['Pupils set up a gauge, read it and note the depth.', 'Pupils draw a graph from their own week of readings.', 'Pupils pour water on sand and on stone, time the run-off and explain it.', 'Groups choose a place for the bridge and answer objections.'];
export const NEW_TASK = ['Read this gauge and write the depth with its unit.', 'Draw a graph of these seven readings.', 'Explain why the river was highest at night after rain at noon.', 'Where on this map would you build? Give two reasons.'];
/** Counts per row: four aims and, last, "none of the four". */
export function gridOf(places) { const g = Array.from({ length: 5 }, () => [0, 0]); places.forEach((p, i) => { g[p < 0 ? 4 : p][CARDS[i].kind === 'lesson' ? 0 : 1]++; }); return g; }
/** Aims with an empty cell: never practised, never checked. */
export const holes = (g) => ({ unpractised: [0, 1, 2, 3].filter((a) => !g[a][0]), unchecked: [0, 1, 2, 3].filter((a) => !g[a][1]) });
/** Fewest cards to replace so that each aim has a lesson and a task: every empty cell needs one new card, and with six lessons and five tasks for four aims a spare card is always there. */
export const fewest = (g) => { const h = holes(g); return h.unpractised.length + h.unchecked.length; };
/** Porter’s index of two profiles of content: 1 − ½ Σ|x − y| of the shares; null if one profile is empty. */
export function porter(a, b) { const A = sum(a), B = sum(b); return A && B ? 1 - sum(a.map((x, i) => Math.abs(x * B - b[i] * A))) / (2 * A * B) : null; }
/** Index of n pairs of random profiles with k cells, every split equally likely. */
export function randomIndex(k, n, seed = 11) { const r = chance(seed), one = () => Array.from({ length: k }, () => -Math.log(r())); return Array.from({ length: n }, () => porter(one(), one())); }

/* ── 1.6 three layers, and a plan that moves on ── */
/** Shares (0–1): taught of the text, learned of what was taught, learned elsewhere of what was not taught. */
export const layers = (t, l, o) => { const both = t * l, lost = t * (1 - l), else_ = (1 - t) * o, none = (1 - t) * (1 - o); return { both, lost, elsewhere: else_, none, attained: both + else_ }; };
/** Learned share of the taught part above which pupils know at least as much as was taught; may lie below 0. */
export const evenLine = (t, o) => 1 - (o * (1 - t)) / t;
const N = 2001, U = Array.from({ length: N }, (_, i) => -5 + (10 * i) / (N - 1)), W0 = U.map((u) => Math.exp((-u * u) / 2)), TOTAL = sum(W0); export const WEIGHT = W0.map((w) => w / TOTAL);
export const TOP = 66, HALF = 165;
/**
 * The simulation of Pritchett and Beatty (2012): a year adds 66 points to a pupil at the level taught, less in a straight line,
 * nothing at `half` points away. The level taught is 100 + pace·(grade − 1); a plan that waits never passes the class mean.
 * Returns for grades 1–8: the level taught, the skills on entering, their mean, the share that learns nothing in that year.
 */
export function pace(cp, half = HALF, waits = false) {
  let x = U.map((u) => 100 + 20 * u); const out = [];
  for (let g = 1; g <= 8; g++) { const m = sum(x.map((s, i) => s * WEIGHT[i])), plan = 100 + cp * (g - 1), centre = waits ? Math.min(plan, m) : plan, gain = x.map((s) => Math.max(0, TOP * (1 - Math.abs(s - centre) / half))); out.push({ grade: g, plan, centre, skill: x, mean: m, idle: sum(gain.map((q, i) => (q === 0 ? WEIGHT[i] : 0))), gain: sum(gain.map((q, i) => q * WEIGHT[i])) }); x = x.map((s, i) => s + gain[i]); }
  return out;
}
/** Share of pupils in bins of the given width from lo to hi. */
export function bins(skill, lo, hi, width) { const h = new Array(Math.round((hi - lo) / width)).fill(0); skill.forEach((s, i) => { const k = Math.floor((s - lo) / width); if (h[k] !== undefined) h[k] += WEIGHT[i]; }); return h; }

/* ── 1.7 the evidence machine ── */
export const CLASS = 25, ICC = 0.15, CUT = 1.959964;
/** Standard error of a difference of two means in standard deviations; whole classes count for less than their pupils. */
export const errorOf = (n, classes) => Math.sqrt((2 / n) * (classes ? 1 + (CLASS - 1) * ICC : 1));
/** What a study is expected to show when only clear gains (z above 1.96) are published; `power` is the chance of a clear gain. */
export function filtered(mu, se) { const a = CUT - mu / se, power = 1 - normalCdf(a); return { power, published: mu + (se * Math.exp((-a * a) / 2)) / Math.sqrt(2 * Math.PI) / power }; }
/** Learners per group for a chance of 80% to find a true effect d (two-sided 5%). */
export const needed = (d, classes) => Math.ceil(2 * ((CUT + 0.841621) / d) ** 2 * (classes ? 1 + (CLASS - 1) * ICC : 1));
export const studies = (mu, se, z) => z.map((q) => mu + se * q);

/* ── 1.8 guesses of area ── */
export const SHAPES = ['triangle', 'circle', 'diamond', 'ell']; export const PARTS = { before: 8, train: 12, after: 8 }, TOTAL_TRIALS = 28;
/** The 28 cards of one run: 4 rectangles and 4 other shapes, then 12 rectangles with the answer shown, then the first eight again in a new order. Areas in small squares. */
export function cards(seed) {
  const r = chance(seed), int = (a, b) => a + Math.floor(r() * (b - a + 1)), mix = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }, bands = [[20, 36], [38, 54], [56, 72], [74, 90]];
  const test = [...bands.map(([a, b]) => ({ shape: 'rectangle', area: int(a, b) })), ...mix(bands).map(([a, b], i) => ({ shape: SHAPES[i], area: int(a, b) }))];
  const train = mix(Array.from({ length: 12 }, (_, i) => ({ shape: 'rectangle', area: int(10 + Math.round(7.6 * i), 16 + Math.round(7.6 * i)) })));
  return [...mix(test).map((c) => ({ ...c, part: 'before' })), ...train.map((c) => ({ ...c, part: 'train' })), ...mix(test).map((c) => ({ ...c, part: 'after' }))];
}
/** Corners of a shape of the given area around (0, 0). */
export function outline({ shape, area }) {
  const s = Math.sqrt(area);
  if (shape === 'rectangle') { const h = s / Math.sqrt(1.4), w = 1.4 * h; return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; }
  if (shape === 'triangle') { const b = 1.45 * s, h = (2 * area) / b; return [[-b / 2, -h / 2], [b / 2, -h / 2], [-b / 5, h / 2]]; }
  if (shape === 'diamond') { const p = 1.6 * s, q = (2 * area) / p; return [[-p / 2, 0], [0, -q / 2], [p / 2, 0], [0, q / 2]]; }
  if (shape === 'ell') { const u = s / Math.sqrt(5); return [[-1.5, -1.5], [1.5, -1.5], [1.5, -0.5], [-0.5, -0.5], [-0.5, 1.5], [-1.5, 1.5]].map(([a, b]) => [a * u, b * u]); }
  const n = 72, R = Math.sqrt((2 * area) / (n * Math.sin((2 * Math.PI) / n))); return Array.from({ length: n }, (_, i) => [R * Math.cos((2 * Math.PI * i) / n), R * Math.sin((2 * Math.PI * i) / n)]);
}
export const polygonArea = (p) => Math.abs(sum(p.map(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return x * b - a * y; }))) / 2;
/**
 * An invented observer. At first every guess is too low by the factor 0.65. A part `shared` of that habit serves all shapes, the rest belongs to one kind
 * of shape. Practice with rectangles wears off the shared part and the part that belongs to rectangles; the part of the other shapes stays. Each guess also scatters by 10%.
 */
export const HABIT = Math.log(0.65), SCATTER = 0.1, WEAR = 0.8;
export function observer(list, shared, seed) {
  const r = chance(seed); let left = 1;
  return list.map((c) => { const own = c.shape === 'rectangle' ? left : 1, g = c.area * Math.exp(HABIT * (shared * left + (1 - shared) * own) + SCATTER * gauss(r)); if (c.part === 'train') left *= WEAR; return Math.min(150, Math.max(1, Math.round(g))); });
}
/** Mean errors by set; a value is null until all its guesses are in. */
export function score(list, guess) {
  const off = (f) => { const k = list.map((c, i) => [c, i]).filter(([c, i]) => f(c, i)); return k.every(([, i]) => Number.isFinite(guess[i])) ? mean(k.map(([c, i]) => Math.abs(guess[i] - c.area))) : null; }, rect = (c) => c.shape === 'rectangle';
  const out = { same: [off((c) => c.part === 'before' && rect(c)), off((c) => c.part === 'after' && rect(c))], other: [off((c) => c.part === 'before' && !rect(c)), off((c) => c.part === 'after' && !rect(c))], trained: [off((c, i) => i >= 8 && i < 12), off((c, i) => i >= 16 && i < 20)] };
  return { ...out, ratio: Object.fromEntries(Object.entries(out).map(([k, [a, b]]) => [k, a && b !== null ? b / a : null])) };
}
/** Table I and III of 1901: average errors, and the printed ratios after/before (J.W. printed 1.75; 21.0/12.7 is 1.65). */
export const PEOPLE = [
  { who: 'T.', same: [9, 6], other: [15.8, 11.1], ratio: { same: 0.67, other: 0.7, trained: 0.31 } }, { who: 'Be.', same: [21.9, 6.4], other: [28, 5.2], ratio: { same: 0.29, other: 0.19, trained: 0.45 } },
  { who: 'Br.', same: [24.2, 14.7], other: [22.5, 18.7], ratio: { same: 0.61, other: 0.83, trained: 0.37 } }, { who: 'J.W.', same: [7.7, 8.6], other: [12.7, 21], ratio: { same: 1.11, other: 1.75, trained: 0.77 } },
  { who: 'W.', same: [11.6, 3.3], other: [17, 20], ratio: { same: 0.28, other: 1.18, trained: 0.83 } }, { who: 'E.B.', same: [9.8, 4.1], other: [10.5, 7.9], ratio: { same: 0.42, other: 0.75, trained: 0.08 } },
];
/** The one-number law "a share k of the training gain passes on": ratio on other shapes = (training ratio)^k. */
export const passed = (trained, k) => trained ** k;
export const ownShare = (p) => Math.log(p.other) / Math.log(p.trained);
/** Typical factor by which the law misses the rows (1 = no miss). */
export const missOf = (rows, k) => Math.exp(mean(rows.map((p) => Math.abs(Math.log(p.other) - k * Math.log(p.trained)))));
