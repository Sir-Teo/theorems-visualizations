// Models for FILM 1.5 (two thresholds of a film projector, lingering pictures), 1.6 (cutting a stream into events) and 1.7 (agreement of two coders). No browser needed.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const memo = (make) => { let key, value; return (k, ...args) => { if (k !== key) { value = make(...args); key = k; } return value; }; };
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const logistic = (z) => 1 / (1 + Math.exp(-z));

/* ── 1.5 Flicker and frames ── */
export const WINDOW = 200; // length of the time strip, ms
/** Light on the retina in trolands: luminance (cd/m²) × area of the pupil (mm²). */
export const trolands = (cd, pupil) => cd * Math.PI * (pupil / 2) ** 2;
/** Fernandez-Alonso, Innes and Read 2023, Table 2: flicker limit (Hz) for light 35° to the side; x = log10 trolands. Fitted for x from about 3 to 6.5. */
export const CFF = { small: (x) => -26.05 + 39.86 * x - 3.57 * x * x, large: (x) => -70.52 + 80.8 * x - 9.59 * x * x };
export const PUPILS = [4, 6], CENTRE = [50, 60];
/** Lowest and highest of the four limits: two sizes of the light, two widths of the pupil. */
export function sideLimit(cd) { const xs = PUPILS.map((d) => Math.log10(trolands(cd, d))), all = xs.flatMap((x) => [CFF.small(x), CFF.large(x)]); return { lo: Math.min(...all), hi: Math.max(...all), extrapolated: xs[0] < 3 }; }
/** Watson, Ahumada and Farrell 1983: pictures a second above which a moving line could not be told from a smooth one, two observers; r in degrees a second. */
export const SMOOTH = [[33, 13], [30, 6]], smoothRate = (r) => SMOOTH.map(([w, u]) => w + u * r).sort((a, b) => a - b);
export const SHORT = 0.25; // degrees: spatial limit quoted by the Andersons from Braddick
/** All flashes in the window: [start, end, number of the picture], ms; the shutter is open for half of each cycle. */
export function flashes(f, b, T = WINDOW) { const d = 1000 / (f * b), out = []; for (let i = 0; i * d < T - 1e-9; i++) out.push([i * d, Math.min(T, (i + 0.5) * d), Math.floor(i / b)]); return out; }
export function projected(f, b, t) { const c = (t * f * b) / 1000 + 1e-9, i = Math.floor(c); return { on: c - i < 0.5, picture: Math.floor(i / b), flash: i }; }
/** Pictures that still linger just after a new one has come: ages in ms, newest first. */
export function lingering(f, L, trace) { const d = 1000 / f, out = [{ age: 0, w: 1 }]; for (let k = 1; k * d < L - 1e-9; k++) out.push({ age: k * d, w: trace === 'fade' ? 1 - (k * d) / L : 1 }); return out; }
/** Forwards the newest picture is the last of the group; backwards it is the first. Returns the strength of pictures 0 … n − 1. */
export function pile(f, L, trace, back) { const w = lingering(f, L, trace).map((q) => q.w); return back ? w : w.slice().reverse(); }

/* ── 1.6 Events ── */
export const LENGTH = 40, NEAR = [-0.5, 1.5]; // s; a mark belongs to a moment if it comes 0.5 s before to 1.5 s after it
/** The invented scene “The letter”: every change of the action, with the kinds of thing that change. */
export const CHANGES = [
  { t: 2, what: 'comes in', dims: ['person', 'object', 'goal'] }, { t: 5, what: 'hangs up the hat', dims: ['object'] }, { t: 8, what: 'goes to the table', dims: ['place', 'goal'] },
  { t: 10.5, what: 'picks up the letter', dims: ['object'] }, { t: 13, what: 'sits down and reads', dims: ['place', 'goal'] }, { t: 22, what: 'throws the letter away', dims: ['object', 'goal'] },
  { t: 24, what: 'stands up', dims: ['place'] }, { t: 26.5, what: 'puts out the lamp', dims: ['object', 'light'] }, { t: 29, what: 'goes to the hook', dims: ['place', 'goal'] },
  { t: 31, what: 'takes the hat', dims: ['object'] }, { t: 33, what: 'walks out', dims: ['person', 'place', 'goal'] },
];
export const P_SMALL = [0.03, 0.45, 0.7, 0.9], P_LARGE = [0.01, 0.06, 0.35, 0.8], P_CUT = { small: 0.75, large: 0.5 }, VIEWERS = 24;
const DRAWS = (() => { const r = rng(1607); return Array.from({ length: VIEWERS }, () => ({ u: CHANGES.map(() => [r(), clamp(0.4 + 0.25 * normal(r), -0.2, 1.1)]), cut: [r(), clamp(0.4 + 0.25 * normal(r), -0.2, 1.1)], stray: [r(), r() * LENGTH] })); })();
/** Marks of the 24 invented viewers. kind: 'action' (only changes of the action count), 'cut' (only cuts), 'both'. cut: seconds, or null for no cut. */
export function audience(kind, size, cut) {
  const P = size === 'large' ? P_LARGE : P_SMALL;
  return DRAWS.map((d) => { const m = []; if (kind !== 'cut') CHANGES.forEach((c, i) => { if (d.u[i][0] < P[c.dims.length]) m.push(c.t + d.u[i][1]); }); if (kind !== 'action' && cut != null && d.cut[0] < P_CUT[size]) m.push(cut + d.cut[1]); if (d.stray[0] < (size === 'large' ? 0.1 : 0.5)) m.push(d.stray[1]); m.sort((a, b) => a - b); return m.filter((t, i) => t >= 0 && t <= LENGTH && (!i || t - m[i - 1] >= 0.6)); });
}
export const hits = (marks, t) => marks.some((m) => m - t >= NEAR[0] && m - t <= NEAR[1]);
export const shareNear = (all, t) => all.filter((m) => hits(m, t)).length / all.length;
export const nearestChange = (t) => CHANGES.reduce((a, c) => (Math.abs(c.t - t) < Math.abs(a.t - t) ? c : a));
/** Large marks with a small mark within 1 s, and how many of them would have one if they lay anywhere in the scene. */
export function nesting(small, large) { const s = [...small].sort((a, b) => a - b); let cover = 0, end = 0; for (const m of s) { const lo = Math.max(end, m - 1, 0), hi = Math.min(LENGTH, m + 1); if (hi > lo) { cover += hi - lo; end = hi; } } return { found: large.filter((l) => s.some((m) => Math.abs(m - l) <= 1)).length, chance: (large.length * cover) / LENGTH }; }
/** Zacks and others 2010: number of 5-second bins of The Red Balloon with 0 … 5 changes. */
export const BINS = [121, 76, 85, 56, 42, 18];
/** Magliano and Zacks 2011, Fig. 2, read by eye (± 0.01): share of bins marked. */
export const MEASURED = { small: [0.37, 0.425, 0.45, 0.525], large: [0.135, 0.15, 0.12, 0.245], names: ['no cut', 'smooth', 'jump', 'action'] };
export const PAIRS = { small: { own: 0.87, raw: 1.42 }, large: { own: 0.7, raw: 1.18 } }; // odds ratios of Zacks and others 2010
const LINE = { small: [-1.3, 0.6], large: [-2.9, 0.6] }, CUTS = 0.4;
const slope = (z, own, size) => logistic(LINE[size][0] + LINE[size][1] * z.k + Math.log(own) * z.c);
/** Expected counts: cuts take 40% of the bins and prefer changes by `pull`; a cut multiplies the odds of a mark by `own`. */
export function confound(pull, own, size) {
  const N = sum(BINS); let lo = -30, hi = 30; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2, s = sum(BINS.map((n, k) => n * logistic(c + pull * k))) / N; if (s < CUTS) lo = c; else hi = c; }
  const rows = BINS.map((n, k) => { const q = logistic(lo + pull * k); return { k, cut: n * q, none: n * (1 - q), pCut: slope({ k, c: 1 }, own, size), pNone: slope({ k, c: 0 }, own, size) }; });
  const pc = sum(rows.map((r) => r.cut * r.pCut)) / sum(rows.map((r) => r.cut)), pn = sum(rows.map((r) => r.none * r.pNone)) / sum(rows.map((r) => r.none));
  return { rows, pc, pn, raw: pc / (1 - pc) / (pn / (1 - pn)) };
}

/* ── 1.7 Agreement ── */
export const KINDS = ['point', 'beat', 'shape'];
/** 24 invented gestures. bend: degrees through which the path of the hand turns; strokes: how often it is made; finger: index finger out; reach: 0 … 1; dir: degrees. */
export const GESTURES = [
  [0, 1, 1, 0.9, 20], [0, 3, 0, 0.3, -50], [0, 1, 0, 0.9, 40], [0, 2, 1, 0.6, -20], [360, 1, 0, 0.6, 0], [0, 4, 0, 0.4, -40], [40, 1, 1, 0.8, 10], [0, 1, 1, 1, -30],
  [0, 3, 1, 0.5, 0], [40, 1, 0, 0.7, 30], [0, 2, 0, 0.5, -45], [0, 1, 0, 0.3, -45], [180, 1, 1, 0.7, 40], [0, 1, 1, 0.8, 50], [40, 3, 0, 0.4, -35], [0, 2, 1, 0.9, 30],
  [0, 1, 0, 0.8, -10], [180, 2, 0, 0.5, 20], [0, 3, 0, 0.3, 60], [40, 2, 1, 0.6, 40], [0, 1, 1, 0.7, 0], [360, 1, 1, 0.8, 45], [0, 1, 0, 0.35, -25], [0, 4, 0, 0.6, -50],
].map(([bend, strokes, finger, reach, dir]) => ({ bend, strokes, finger: !!finger, reach, dir }));
const RULE = (g) => (g.bend >= 90 ? 2 : g.strokes >= 2 ? 1 : 0);
const LOOSE = { A: (g, s) => (g.finger ? 0 : s && g.bend > 0 ? 2 : g.strokes >= 2 ? 1 : g.reach > 0.6 ? 0 : 1), B: (g, s) => (g.strokes >= 2 ? 1 : s && g.bend >= 90 ? 2 : g.finger ? 0 : g.reach > 0.75 ? 0 : 1) };
const SLIP = { A: { 16: 1 }, B: { 6: 2, 19: 0 } }; // the invented coders slip where the drawing is near a border
/** Codes (0 point, 1 beat, 2 shape) of an invented coder under a codebook. */
export function codes(who, book) { return GESTURES.map((g, i) => (book === 'sharp' ? (SLIP[who][i] ?? RULE(g)) : book === 'one' ? (g.bend >= 90 ? 2 : LOOSE[who](g, false)) : LOOSE[who](g, true))); }
export function tableOf(a, b, K = 3) { const t = Array.from({ length: K }, () => Array(K).fill(0)); a.forEach((x, i) => { if (x != null && b[i] != null) t[x][b[i]]++; }); return t; }
/** po, pe and Cohen's kappa of a square table; exact integer test for the undefined case. */
export function agreement(t) {
  const n = sum(t.map(sum)), rows = t.map(sum), cols = t[0].map((_, j) => sum(t.map((r) => r[j]))), d = sum(t.map((r, i) => r[i])), e = sum(rows.map((x, i) => x * cols[i]));
  const po = n ? d / n : NaN, pe = n ? e / (n * n) : NaN, each = t.map((r, i) => ({ both: r[i], any: rows[i] + cols[i] - r[i] }));
  return { n, rows, cols, po, pe, each, d, kappa: n && e !== n * n ? (d * n - e) / (n * n - e) : null };
}
export const VAGUE = [[40, 8, 2], [8, 30, 2], [3, 3, 4]];
const ORDER = (() => { const u = []; VAGUE.forEach((r, i) => r.forEach((n, j) => { if (i !== j) for (let k = 0; k < n; k++) u.push([i, j]); })); const r = rng(5); for (let i = u.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [u[i], u[j]] = [u[j], u[i]]; } return u; })();
export const DISPUTED = ORDER.length;
/** The vague table after the first k disputed units got the first coder's code from both. */
export function settled(k) { const t = VAGUE.map((r) => r.slice()); for (const [i, j] of ORDER.slice(0, k)) { t[i][j]--; t[i][i]++; } return t; }
export const NAMES = { keep: ['point', 'beat', 'shape'], drop: ['point', 'beat'], common: ['point + beat', 'shape'], rare: ['point', 'beat + shape'] };
/** Keep the book, drop the rare category, merge the two common ones, or put the rare one into “beat”. */
export function revise(t, how) { if (how === 'drop') return [[t[0][0], t[0][1]], [t[1][0], t[1][1]]]; const g = { common: [0, 0, 1], rare: [0, 1, 1] }[how]; if (!g) return t; const u = [[0, 0], [0, 0]]; t.forEach((r, i) => r.forEach((n, j) => { u[g[i]][g[j]] += n; })); return u; }
/** Bootstrap of kappa: `size` units drawn again from the table, B times. Sorted; undefined tables are left out. */
export function resample(t, size, B, seed) { const K = t.length, cells = t.flat(), n = sum(cells), pick = new Uint8Array(n); let a = 0; cells.forEach((c, i) => { pick.fill(i, a, a + c); a += c; }); const r = rng(seed), out = [], c = new Int32Array(K * K); for (let b = 0; b < B; b++) { c.fill(0); for (let i = 0; i < size; i++) c[pick[(r() * n) | 0]]++; const q = agreement(t.map((_, i) => Array.from(c.subarray(i * K, i * K + K)))).kappa; if (q != null) out.push(q); } return out.sort((x, y) => x - y); }
export const interval = (s) => [s[Math.floor(0.025 * s.length)], s[Math.min(s.length - 1, Math.ceil(0.975 * s.length) - 1)]];
/** 95% intervals of resample(VAGUE, 100 m, 2000, 11) for m = 1 … 10 bins a gesture; the test computes them again. */
export const BIN_INTERVALS = [[0.3998, 0.6856], [0.4392, 0.6488], [0.4582, 0.6317], [0.4734, 0.6188], [0.4807, 0.6109], [0.4846, 0.603], [0.4895, 0.602], [0.4932, 0.5961], [0.4982, 0.5914], [0.499, 0.5904]];
