// Models for CRAFT 1.1–1.3: weighing traces, one cup made in four ways, errors of the hand and of a guide.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rng = (seed) => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/* ── 1.1 Traces. All chances are invented for the lesson; only their order follows the trials of Caloi and Bernardini (2024). ── */
export const WAYS = ['thrown', 'pinched', 'coiled', 'hand'];
export const TRACES = ['rings', 'dents', 'joint', 'even'];
/** Per cent of the cups of each way that show the trace. 0: this way cannot leave it. */
export const LEAVES = {
  rings: { thrown: 90, pinched: 60, coiled: 60, hand: 0 },
  dents: { thrown: 5, pinched: 80, coiled: 10, hand: 30 },
  joint: { thrown: 2, pinched: 2, coiled: 50, hand: 60 },
  even: { thrown: 95, pinched: 20, coiled: 20, hand: 20 },
};
/** Traces a finger can smooth away; the other two are read in the cut wall. */
export const SURFACE = ['rings', 'dents'];
/** Chances of the four ways after the marks {trace: 'y' | 'n' | '?'}; equal chances before, traces taken as independent within a way. */
export function weigh(marks, table = LEAVES) {
  const w = WAYS.map((k) => TRACES.reduce((p, t) => p * (marks[t] === 'y' ? table[t][k] / 100 : marks[t] === 'n' ? 1 - table[t][k] / 100 : 1), 1)), sum = w.reduce((a, b) => a + b, 0);
  return sum > 0 ? w.map((x) => x / sum) : null;
}
/** All ways that share the highest chance (none stands out if there are several). */
export const leaders = (p) => WAYS.filter((_, i) => p[i] > Math.max(...p) - 1e-9);
/** How often the most likely way is the right one, over all cups, when these traces are looked at. */
export function hitRate(traces) {
  let hit = 0;
  for (let k = 0; k < 1 << traces.length; k++) hit += Math.max(...WAYS.map((w) => traces.reduce((p, t, i) => p * (k >> i & 1 ? LEAVES[t][w] / 100 : 1 - LEAVES[t][w] / 100), 0.25)));
  return hit;
}
/** Eight invented cups. has: the traces that the drawing shows (before any smoothing). */
export const CUPS = [
  { way: 'coiled', has: { rings: 'y', dents: 'n', joint: 'y', even: 'n' }, seed: 11 },
  { way: 'thrown', has: { rings: 'y', dents: 'n', joint: 'n', even: 'y' }, seed: 5 },
  { way: 'pinched', has: { rings: 'y', dents: 'y', joint: 'n', even: 'n' }, seed: 23 },
  { way: 'hand', has: { rings: 'n', dents: 'n', joint: 'y', even: 'n' }, seed: 8 },
  { way: 'coiled', has: { rings: 'y', dents: 'n', joint: 'n', even: 'n' }, seed: 31 },
  { way: 'thrown', has: { rings: 'n', dents: 'n', joint: 'n', even: 'y' }, seed: 17 },
  { way: 'pinched', has: { rings: 'y', dents: 'n', joint: 'n', even: 'y' }, seed: 41 },
  { way: 'hand', has: { rings: 'n', dents: 'y', joint: 'n', even: 'n' }, seed: 52 },
];
/** The drawn cup, in mm: 70 high, outer radius from 24 at the foot to 41 at the rim. */
export const TALL = 70, FLOOR = 6, outer = (z) => { const u = clamp(z / TALL); return 24 + 19 * Math.sin(u * 1.75) - 1.7 * u * u; };
/** Wall thickness at height z (mm). Even walls: thickest near 15 mm, then thinning steadily to 2.5 mm at the rim. */
export function wall(cup, z) {
  const u = clamp((z - 15) / (TALL - 15)); if (cup.has.even === 'y') return z < 15 ? 5.6 + 0.9 * (z / 15) : 6.5 - 4 * u;
  const r = rng(cup.seed), a = r() * 6.3, b = r() * 6.3; return 4.1 + 1.25 * Math.sin(z / 7.3 + a) + 0.75 * Math.sin(z / 3.9 + b) - 0.6 * u;
}
/** Heights at which the joints between coils meet the outside of the wall (mm). */
export const joints = (cup) => (cup.has.joint === 'y' ? [9, 23, 38, 53].map((z, i) => z + 3 * Math.sin(cup.seed + i)) : []);
/** Two ways, one trace: a and b are the shares (0–1) that show it, prior the chance of A before looking. null: no such cup. */
export function oneTrace(a, b, prior) {
  const see = prior * a + (1 - prior) * b, none = 1 - see, f = (x, all) => (all < 1e-12 ? null : clamp(x / all));
  return { see, seen: f(prior * a, see), unseen: f(prior * (1 - a), none) };
}

/* ── 1.2 One cup, four ways. Lengths in mm, volumes in mm³; R outer radius, H height, t wall and floor. ── */
export const R = 40;
export const cupVolume = (H, t) => Math.PI * (R * R * H - (R - t) ** 2 * (H - t));
export function takeOff(H, t, square = false) { const start = square ? 4 * R * R * H : Math.PI * R * R * H, cup = cupVolume(H, t); return { start, cup, waste: 1 - cup / start, joint: 0 }; }
/** Coils 6 mm thicker than the wall, squeezed to the wall without loss: turns, rise of a turn and length of the seam under the wall coil. */
export function add(H, t) {
  const cup = cupVolume(H, t), coil = (t + 6) / 2, area = Math.PI * coil * coil, rise = area / t, turns = (H - t) / rise, round = 2 * Math.PI * (R - t / 2);
  return { start: cup, cup, waste: 0, joint: turns * round, turns, rise, round, coil: 2 * coil };
}
/** A flat disc of the same thickness and the same volume as the cup. */
export function move(H, t) { const cup = cupVolume(H, t), disc = 2 * Math.sqrt(cup / (Math.PI * t)); return { start: cup, cup, waste: 0, joint: 0, disc }; }
/** Bent up to an angle (0 flat, π/2 upright): slant length of the side, its middle radius being R − t/2, for unchanged area. */
export function slant(H, t, angle) { const D = move(H, t).disc, c = Math.cos(angle), b = 2 * (R - t / 2), q = D * D / 4 - R * R; return c < 1e-9 ? q / b : (2 * q) / (b + Math.sqrt(b * b + 4 * c * q)); }
/** Smallest rectangle round an n-sided floor of inner radius r, one side along its edge: width and height. */
export const floorBoard = (n, r) => { const a = Math.PI / n, long = r / Math.cos(a); return n % 2 ? [2 * long * Math.cos(a / 2), r + long] : [n % 4 ? 2 * long : 2 * r, 2 * r]; };
/** n flat staves from planks t thick, edges bevelled 180°/n, round an n-sided floor. The cup stays n-sided. */
export function joinUp(H, t, n) {
  const g = Math.tan(Math.PI / n), wide = 2 * R * g, planks = n * wide * t * H, bevel = n * t * t * g * H, inner = R - t, [bw, bh] = floorBoard(n, inner), board = bw * bh * t, floor = n * inner * inner * g * t, start = planks + board, cup = planks - bevel + floor;
  return { start, cup, waste: 1 - cup / start, joint: n * H, wide, bevel: 180 / n };
}
/** Opening left in the ring (degrees) when every edge is cut e degrees too flat; negative: the last stave does not go in. */
export const opening = (n, e) => 2 * n * e;

/** Share of the bending strength left at an angle between load and grain (degrees): Wood Handbook eq. 5–2 with Q/P = 0.1, n = 1.5. */
export const ACROSS = 0.1, strength = (deg) => { const a = (Math.min(90, Math.abs(deg)) * Math.PI) / 180; return ACROSS / (Math.sin(a) ** 1.5 + ACROSS * Math.cos(a) ** 1.5); };
/** Wood Handbook, Table 5–12: slope of grain 1 in … and modulus of rupture left (%). */
export const SLOPES = [[20, 93], [10, 81], [5, 55]].map(([k, left]) => ({ k, left, deg: (Math.atan(1 / k) * 180) / Math.PI }));
const fold = (d) => { const x = ((d % 180) + 180) % 180; return Math.min(x, 180 - x); };
/** Angle between edge and grain at a place u (0–1) of a handle that turns through `arc` degrees. The edge runs from −arc/2 to arc/2. */
export function grainAngle(way, u, { arc, turn = 0, pieces = 1 }) {
  const edge = arc * (u - 0.5); if (way === 'bent') return 0; if (way === 'sawn') return fold(edge - turn);
  const i = Math.min(pieces - 1, Math.floor(u * pieces)); return fold(edge - arc * ((i + 0.5) / pieces - 0.5));
}
export function worst(way, o) {
  if (way === 'bent') return 0; if (way === 'glued') return o.arc / (2 * o.pieces);
  const a = -o.arc / 2 - o.turn, b = o.arc / 2 - o.turn; for (const x of [-270, -90, 90, 270]) if (a <= x && x <= b) return 90; return Math.max(fold(a), fold(b));
}

/* ── 1.3 The hand and the guide. ── */
/** Scripture and Lyman 1893, p. 94: mean greatest deviation, both sides together (mm), lines of 100 mm, ten boys; the four conditions drawn in one go. */
export const LINES1893 = { 'across': [1.96, 1.61, 1.99, 1.65], 'down': [1.75, 2.35, 2.03, 1.77], 'at 45°': [2.36, 2.65, 2.82, 1.97], 'at 325°': [3.52, 2.7, 2.51, 2.97] };
export const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length;
export const GRID = 50, MODES = 6;
/** Size (mm) that gives our smooth random line a mean width of 1.80 mm; one constant, fitted to the lines drawn across. */
export const SWAY = 2.254;
/** Spread of the model hand in the middle of the line (mm). */
export const MID = SWAY * Math.sqrt([1, 3, 5].reduce((a, k) => a + 2 / (Math.PI * k) ** 2, 0));
/** A model line from (0, 0) to (100, 0): 51 heights in mm. */
export function handLine(r) {
  const c = Array.from({ length: MODES }, (_, k) => (gauss(r) * Math.SQRT2 * SWAY) / (Math.PI * (k + 1)));
  return Array.from({ length: GRID + 1 }, (_, j) => (j === 0 || j === GRID ? 0 : c.reduce((y, a, k) => y + a * Math.sin((Math.PI * (k + 1) * j) / GRID), 0)));
}
/** What a guide lets through: a ruler stops one side at b, a slot both sides, with 0.1 mm of play. */
export const PLAY = 0.1, guided = (guide, y, b) => (guide === 'ruler' ? Math.max(b, y) : guide === 'jig' ? clamp(y, b - PLAY, b + PLAY) : y);
export const width = (y) => Math.max(...y, 0) - Math.min(...y, 0);
/** A drawn path [[x, y], …] as heights on the grid (last crossing counts); null if it does not run from dot to dot. */
export function onGrid(path) {
  const y = Array(GRID + 1).fill(null);
  for (let i = 1; i < path.length; i++) { const [a, p] = path[i - 1], [b, q] = path[i], lo = Math.min(a, b), hi = Math.max(a, b); for (let j = Math.max(0, Math.ceil(lo / 2 - 1e-9)); j <= Math.min(GRID, Math.floor(hi / 2 + 1e-9)); j++) y[j] = hi - lo < 1e-9 ? q : p + ((q - p) * (2 * j - a)) / (b - a); }
  const first = y.findIndex((x) => x !== null), last = y.findLastIndex((x) => x !== null); if (first < 0 || first > 2 || last < GRID - 2) return null;
  for (let j = 0; j < first; j++) y[j] = y[first]; for (let j = last + 1; j <= GRID; j++) y[j] = y[last]; return y.some((x) => x === null) ? null : y;
}
/** Does a stored line (rounded to 0.01 mm) lie on the edge b anywhere? */
export const touches = (y, b) => y.some((h) => Math.abs(h - b) < 0.05);
/** The knot on the line: centre (60, 0), radius 4 mm. Does the line touch it? */
export const KNOT = { x: 60, r: 4 }, hitsKnot = (y) => { for (let j = 1; j <= GRID; j++) for (let k = 0; k <= 8; k++) { const u = k / 8, x = 2 * (j - 1 + u), h = y[j - 1] + u * (y[j] - y[j - 1]); if (Math.hypot(x - KNOT.x, h) < KNOT.r) return true; } return false; };
/** The model hand steers round the knot. */
export const steer = (y) => y.map((h, j) => h + 6.8 * Math.exp(-(((2 * j - KNOT.x) / 9) ** 4)));

const erf = (x) => { const s = x < 0 ? -1 : 1; x = Math.abs(x); if (x > 6) return s; if (x < 2.5) { let t = x, sum = x; for (let n = 1; n < 80; n++) { t *= (-x * x) / n; sum += t / (2 * n + 1); } return (s * 2 * sum) / Math.sqrt(Math.PI); } let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (x + f); return s * (1 - Math.exp(-x * x) / ((x + f) * Math.sqrt(Math.PI))); };
export const Phi = (z) => (1 + erf(z / Math.SQRT2)) / 2;
/** Invented: against a ruler only a quarter of the sway is left, all on the free side. */
export const REST = 0.25;
export const piece = (guide, b, hand, r) => (guide === 'free' ? hand * gauss(r) : guide === 'ruler' ? b + REST * hand * Math.abs(gauss(r)) : b + PLAY * (2 * r() - 1));
/** Chance that one piece lies within ±tol. */
export function good(guide, b, hand, tol) {
  if (guide === 'free') return 2 * Phi(tol / hand) - 1; if (guide === 'ruler') { const s = REST * hand, half = (x) => (x <= 0 ? 0 : 2 * Phi(x / s) - 1); return half(tol - b) - half(-tol - b); }
  return clamp((Math.min(tol, b + PLAY) - Math.max(-tol, b - PLAY)) / (2 * PLAY));
}
const LOGF = [0]; for (let i = 1; i <= 100; i++) LOGF[i] = LOGF[i - 1] + Math.log(i);
export const binom = (k, p) => (p <= 0 ? +(k === 0) : p >= 1 ? +(k === 100) : Math.exp(LOGF[100] - LOGF[k] - LOGF[100 - k] + k * Math.log(p) + (100 - k) * Math.log1p(-p)));
/** Chances of 0 … 100 good pieces in a batch of 100, over workshops whose guides are set with spread `set` (mm). */
export function batches(guide, hand, tol, set, n = 1200) {
  const out = new Float64Array(101); if (guide === 'free' || set < 1e-9) { const p = good(guide, 0, hand, tol); for (let k = 0; k <= 100; k++) out[k] = binom(k, p); return out; }
  for (let i = 0; i < n; i++) { const z = -5 + (10 * (i + 0.5)) / n, w = Phi(z + 5 / n) - Phi(z - 5 / n), p = good(guide, z * set, hand, tol); for (let k = 0; k <= 100; k++) out[k] += w * binom(k, p); } return out;
}

/** Twelve tools. fixed: our first reading of what the set-up settles before the work starts (path, depth, angle, end). start: hand to motor. */
export const ASPECTS = ['path', 'depth', 'angle', 'end'];
export const TOOLS = [
  { name: 'axe', fixed: [], start: 5 }, { name: 'carving knife', fixed: [], start: 12 }, { name: 'sewing needle', fixed: [], start: 19 },
  { name: 'hand plane', fixed: ['depth'], start: 27 }, { name: 'plane on a shooting board', fixed: ['path', 'depth', 'angle'], start: 35 }, { name: 'saw in a mitre box', fixed: ['path', 'angle'], start: 43 },
  { name: 'plaster mould', fixed: ['path', 'depth', 'angle', 'end'], start: 51 }, { name: 'potter’s wheel', fixed: ['path'], start: 60 }, { name: 'sewing machine', fixed: ['depth', 'end'], start: 69 },
  { name: 'band saw, no fence', fixed: ['angle'], start: 78 }, { name: 'table saw with fence', fixed: ['path', 'depth', 'angle'], start: 87 }, { name: 'router with template', fixed: ['path', 'depth', 'angle', 'end'], start: 95 },
];
/** Pairs of tools: does the one with more things fixed also stand nearer to certainty? */
export function agree(places, counts) {
  let yes = 0, no = 0, tied = 0; for (let i = 0; i < places.length; i++) for (let j = i + 1; j < places.length; j++) { const s = Math.sign(places[i] - places[j]) * Math.sign(counts[i] - counts[j]); if (s > 0) yes++; else if (s < 0) no++; else tied++; } return { yes, no, tied };
}
