// Models for Agriculture 1.8 to 1.10: trials laid over a real field, three simple curves for national yields, and agreement between two sortings.
import { FIRST, GRAIN } from './ch01c.data.shared.js';

/* ── small tools ── */
export const mean = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
/** Standard deviation with n − 1. */
export const sd = (a) => { const m = mean(a); let s = 0; for (const x of a) s += (x - m) ** 2; return Math.sqrt(s / (a.length - 1)); };
export const quantile = (sorted, q) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))];
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function shuffle(list, r) { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** The first k members of a random order. */
function draw(n, k, r) { const a = Array.from({ length: n }, (_, i) => i); for (let i = 0; i < k; i++) { const j = i + Math.floor(r() * (n - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); }

/* ── 1.8: the field ── */
export const ROWS = 20, COLS = 25, ACRES = 500;
/** Sides of one plot in feet: along the drills (west to east) and across them. */
export const SIDE = [10.82, 8.05];
export const REAL = GRAIN.flat().map((x) => x / 100);
/** The same 500 yields, put on the plots by lot. One fixed shuffle. */
export const MIXED = shuffle(REAL, rng(7));
export const HEIGHTS = [1, 2, 4, 5, 10, 20], WIDTHS = [1, 5, 25];
/** Mean yields of blocks of h rows by w columns, in reading order from the north-west corner. */
export function blocks(field, h, w) { const out = []; for (let r = 0; r < ROWS; r += h) for (let c = 0; c < COLS; c += w) { let s = 0; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) s += field[(r + i) * COLS + c + j]; out.push(s / (h * w)); } return out; }
export function spread(field, h, w) { const b = blocks(field, h, w), m = mean(b); return { n: h * w, count: b.length, cv: b.length > 1 ? (100 * sd(b)) / m : null, b }; }
/** The law for unrelated plots: the standard deviation of a mean of n falls as 1/√n. */
export const alone = (cv1, n) => cv1 / Math.sqrt(n);
/** Correlation of plots dr rows and dc columns apart, about the mean of the whole field. */
export function likeness(field, dr, dc) { const m = mean(field); let s = 0, k = 0, v = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const x = field[r * COLS + c] - m; v += x * x; if (r + dr < ROWS && c + dc < COLS) { s += x * (field[(r + dr) * COLS + c + dc] - m); k++; } } return s / k / (v / field.length); }
/** Printed on pages 124–126 of the paper: plots joined and standard deviation in per cent; one block, then five scattered plots each. */
export const PRINTED = { block: [[1, 11.6], [2, 10], [4, 8.9], [10, 6.3], [20, 5.7], [50, 5.1]], scattered: [[5, 4.6], [10, 3.6], [50, 2.4], [100, 1.97]] };

/** Where the plots of five varieties lie: five lists of plot numbers. reps plots each, all of the smallest size. */
export function layout(kind, reps, r) {
  const at = (row, col) => row * COLS + col;
  if (kind === 'random') { const p = draw(500, 5 * reps, r); return [0, 1, 2, 3, 4].map((k) => p.slice(k * reps, (k + 1) * reps)); }
  if (kind === 'together') { const across = Math.floor(COLS / reps); return draw(ROWS * across, 5, r).map((s) => Array.from({ length: reps }, (_, i) => at(Math.floor(s / across), (s % across) * reps + i))); }
  const out = [[], [], [], [], []];
  if (kind === 'blocks') draw(ROWS * 5, reps, r).forEach((s) => shuffle([0, 1, 2, 3, 4], r).forEach((k, i) => out[k].push(at(Math.floor(s / 5), (s % 5) * 5 + i))));
  else { // systematic: strips at even distances from north to south, the order moved by two places from strip to strip
    const top = Math.floor((r() * ROWS) / reps), left = Math.floor(r() * 5), turn = Math.floor(r() * 5);
    for (let j = 0; j < reps; j++) for (let k = 0; k < 5; k++) { const again = Math.floor(j / 5); out[k].push(at(top + Math.floor((j * ROWS) / reps), ((left + 2 * j + again) % 5) * 5 + ((k + turn + 2 * j + 3 * again) % 5))); }
  }
  return out;
}
/** Means of the five lists in per cent of the field mean. */
export const results = (field, plan, m = mean(field)) => plan.map((p) => { let s = 0; for (const i of p) s += field[i]; return (100 * s) / p.length / m; });
export const gap = (x) => Math.max(...x) - Math.min(...x);
/** n trials with five varieties that are the same wheat: sorted gaps between the best and the worst. */
export function falseGaps(field, kind, reps, n = 4000) { const m = mean(field), out = new Float64Array(n); for (let t = 0; t < n; t++) out[t] = gap(results(field, layout(kind, reps, rng(t + 1)), m)); return out.sort(); }

/* two varieties on twenty tiles of 5 × 5 plots; tile number = 5 × row + column */
export const TILES = 20;
export const tileMeans = (field) => blocks(field, 5, 5);
/** Lead of A over B in per cent of the field mean; null while one of them has no land. */
export function lead(tiles, isA) { let a = 0, na = 0, all = 0; tiles.forEach((x, i) => { all += x; if (isA[i]) { a += x; na++; } }); return na && na < TILES ? (100 * (a / na - (all - a) / (TILES - na))) / (all / TILES) : null; }
/** Leads of all 184,756 ways to give ten tiles to A and ten to B. */
export function everySplit(tiles) {
  const all = tiles.reduce((s, x) => s + x, 0), out = new Float64Array(184756), low = Array.from({ length: 11 }, () => []), high = Array.from({ length: 11 }, () => []);
  for (const [half, from] of [[low, 0], [high, 10]]) for (let b = 0; b < 1024; b++) { let s = 0, k = 0; for (let i = 0; i < 10; i++) if ((b >> i) & 1) { s += tiles[from + i]; k++; } half[k].push(s); }
  let n = 0; for (let k = 0; k <= 10; k++) for (const x of low[k]) for (const y of high[10 - k]) out[n++] = (100 * (2 * (x + y) - all) / 10) / (all / TILES);
  return out;
}
/** Ten pairs of tiles, each a tile and the one south of it; and the leads of all 1,024 ways to give A one tile of every pair. */
export const PAIRS = [0, 1, 2, 3, 4, 10, 11, 12, 13, 14].map((i) => [i, i + 5]);
export function pairSplits(tiles) { const all = tiles.reduce((s, x) => s + x, 0), out = new Float64Array(1024); for (let b = 0; b < 1024; b++) { let s = 0; PAIRS.forEach(([x, y], i) => { s += (b >> i) & 1 ? tiles[x] - tiles[y] : tiles[y] - tiles[x]; }); out[b] = (100 * s) / 10 / (all / TILES); } return out; }
export const inPairs = (isA) => PAIRS.every(([x, y]) => isA[x] !== isA[y]);

/* ── 1.9: line, constant growth, rise then level ── */
export const LAST = 2024;
/** Least squares: y = a + b x. */
export function line(x, y) { const mx = mean(x), my = mean(y); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { p += (x[i] - mx) * (y[i] - my); q += (x[i] - mx) ** 2; } const b = p / q; return { a: my - b * mx, b }; }
const rss = (f, x, y) => x.reduce((s, t, i) => s + (y[i] - f(t)) ** 2, 0);
/** Akaike's score up to a constant: n ln(RSS/n) + 2k, k counting the curve's constants. */
const score = (r, n, k) => n * Math.log(r / n) + 2 * k;
/** Fits the three curves to y(FIRST … today). y in t/ha. */
export function fit(y, today, from = FIRST) {
  const x = [], z = []; for (let t = from; t <= today; t++) { x.push(t); z.push(y[t - FIRST]); } const n = x.length;
  const L = line(x, z), straight = (t) => L.a + L.b * t, G = line(x, z.map(Math.log)), growth = (t) => Math.exp(G.a + G.b * t);
  const tries = []; for (let c = x[0] + 10; c <= today - 4; c++) { const l = line(x.map((t) => Math.min(t, c)), z), f = (t) => l.a + l.b * Math.min(t, c); if (l.b > 0) tries.push({ c, level: f(c), f, r: rss(f, x, z) }); }
  const P = tries.reduce((p, q) => (!p || q.r < p.r ? q : p), null), rl = rss(straight, x, z), near = P ? tries.filter((q) => n * Math.log(q.r / P.r) <= 3.84).map((q) => q.c) : [];
  return { n, x, z, straight, slope: L.b, growth, rate: Math.exp(G.b) - 1, level: P?.f, bend: P?.c, height: P?.level, bends: near.length ? [near[0], near[near.length - 1]] : null, diff: P ? score(P.r, n, 3) - score(rl, n, 2) : null };
}
/** Root-mean-square miss of f over the years from … to, in t/ha. */
export function miss(f, y, from, to) { let s = 0, n = 0; for (let t = from; t <= to; t++, n++) s += (y[t - FIRST] - f(t)) ** 2; return Math.sqrt(s / n); }
/** The reader's straight forecast: from the mean of the last five years seen to a guess for 2024. */
export function guessLine(y, seen, guess) { const start = mean([0, 1, 2, 3, 4].map((k) => y[seen - k - FIRST])); return (t) => start + ((guess - start) * (t - (seen - 2))) / (LAST - (seen - 2)); }
/** Crop output in 2050 against 2008, in per cent more, when yields follow f and the harvested area changes by area per cent. */
export const more = (f, area) => 100 * ((f(2050) / f(2008)) * (1 + area / 100) - 1);
/** Constant yearly growth of yield in per cent that brings want per cent more output over the 42 years after 2008. */
export const needed = (want, area) => 100 * (((1 + want / 100) / (1 + area / 100)) ** (1 / 42) - 1);

/* ── 1.10: two sortings, three trials ── */
export const CODES = ['soil', 'seed', 'time', 'sign', 'ritual'];
/** Agreement of two sortings (null = not sorted yet), and Cohen's kappa: agreement beyond what the two sets of totals give by chance. */
export function agree(a, b) {
  const both = a.map((x, i) => [x, b[i]]).filter(([x, y]) => x && y), n = both.length; if (!n) return { n, same: 0, kappa: null, chance: null };
  const same = both.filter(([x, y]) => x === y).length, chance = CODES.reduce((s, c) => s + both.filter(([x]) => x === c).length * both.filter(([, y]) => y === c).length, 0) / (n * n);
  return { n, same, chance, kappa: chance < 1 ? (same / n - chance) / (1 - chance) : null };
}
/** n pairs of plots, one of each pair with the treatment; field of 1.8. Returns the pairs [treated, untreated]. */
export function pairPlan(kind, n, r) {
  if (kind === 'anywhere') { const p = draw(500, 2 * n, r); return Array.from({ length: n }, (_, i) => [p[2 * i], p[2 * i + 1]]); }
  return draw(250, n, r).map((k) => { const top = Math.floor(k / COLS) * 2 * COLS + (k % COLS), p = [top, top + COLS]; return r() < 0.5 ? p : [p[1], p[0]]; });
}
export const pairGain = (field, plan, m = mean(field)) => (100 * plan.reduce((s, [a, b]) => s + field[a] - field[b], 0)) / plan.length / m;
/** Differences found when the treatment does nothing; and the size that only one such trial in 20 reaches, either way. */
export function noise(field, kind, n, trials = 4000) { const m = mean(field), out = new Float64Array(trials); for (let t = 0; t < trials; t++) out[t] = pairGain(field, pairPlan(kind, n, rng(t + 1)), m); return { all: out, limit: quantile(Float64Array.from(out, Math.abs).sort(), 0.95), sd: Math.sqrt(mean(Array.from(out, (x) => x * x))) }; }
export const power = (N, gain) => { let k = 0; for (const x of N.all) if (Math.abs(x + gain) > N.limit) k++; return k / N.all.length; };

/** Half a moon in days: the shortest time between a sowing under a growing moon and one at the same point of the shrinking moon. */
export const HALF = 29.53 / 2;
/** Two sowings a year, half a moon apart. Which moon comes first: always the growing one, or by turns. Yields in per cent of an early sowing with no moon effect. */
export function moonTrial(years, turns, loss, moon) {
  const rows = Array.from({ length: years }, (_, i) => { const first = !(turns && i % 2 === 1), grow = first ? 0 : HALF, wane = first ? HALF : 0; return { first, grow, wane, yGrow: 100 - loss * grow + moon, yWane: 100 - loss * wane }; });
  const diff = mean(rows.map((q) => q.yGrow - q.yWane)); return { rows, diff, wrong: diff - moon };
}
/** A diary of 100 evenings: rain within a day on rain of them; frogs heard before hit % of the rainy ones and false % of the dry ones. Whole days. */
export function diary(rain, hit, wrong) { const a = Math.round((rain * hit) / 100), b = rain - a, c = Math.round(((100 - rain) * wrong) / 100), d = 100 - rain - c; return { a, b, c, d, heard: a + c, quiet: b + d, after: a + c ? a / (a + c) : null, without: b + d ? b / (b + d) : null }; }
