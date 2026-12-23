// Models for PSYCH 7.4 (aperture, plaids, barber pole), 7.5 (point-light walker) and 7.6 (sampled wheel). Pure functions, no drawing.
import { LIGHTS, PLAIDS, WALKER } from './ch07b.data.shared.js';
const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const unit = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
export const heading = ([x, y]) => Math.atan2(y, x) / RAD;
/** Small seeded generator (mulberry32), the same on every machine. */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── 7.4: one card of bars behind a round window ── */
export const HALF = 3.6; // the bars end this far from the middle of the card
/** Dots on bar k: places along the bar, uneven from bar to bar. */
const DOT = 1.7, frac = (x) => x - Math.floor(x), offset = (k) => DOT * frac(k * 0.61803 + 0.37);
export const dotsOn = (k) => { const out = []; for (let j = -3; j <= 3; j++) { const a = offset(k) + j * DOT; if (Math.abs(a) < HALF - 0.25) out.push(a); } return out; };
/** Brightness of the card at q (across the bars, one bar per unit) and a (along them). */
export function card(q, a, dots) {
  if (Math.abs(a) > HALF) return 0; let z = 0.5 + 0.5 * Math.cos(TAU * q);
  if (dots) { const k = Math.round(q), d = a - offset(k), m = d - DOT * Math.round(d / DOT); z += 1.5 * Math.exp(-((q - k) ** 2 + m * m) / 0.08); } return z;
}
export const CLIP = 4, TIMES = [0.27, 0.63, 0.9, 1.61, 2]; // the film lasts CLIP seconds; unevenly spaced seconds from its middle at which films are compared, so that no wrong speed matches by chance (for plain bars the first half is the second turned round)
/** How different is the film seen in the window (radius R) if the card moves with u instead of v? Both agree in the middle of the film. Root mean square over the window and
 *  the film, as a share of the difference between the card and an empty window. u and v are [across, along] the bars. */
export function filmMap(v, R, dots, us, n = 90) {
  const P = [], T = TIMES; for (let i = 0; i < n; i++) { const r = R * Math.sqrt((i + 0.5) / n), f = i * 2.39996; P.push([r * Math.cos(f), r * Math.sin(f)]); }
  const ref = new Float64Array(n * T.length); let size = 0, i = 0; for (const t of T) for (const [q, a] of P) { const z = card(q - v[0] * t, a - v[1] * t, dots); ref[i++] = z; size += z * z; }
  return Float64Array.from(us, ([p, s]) => { let sum = 0, j = 0; for (const t of T) for (const [q, a] of P) sum += (card(q - p * t, a - s * t, dots) - ref[j++]) ** 2; return Math.sqrt(sum / size); });
}
/** filmMap on a whole grid, speeds ps across by ss along (row by row), with the parts that depend on ps only worked out once. */
export function filmGrid(v, R, dots, ps, ss, n = 60) {
  const N = n * TIMES.length, a = new Float64Array(N), t = new Float64Array(N), q = new Float64Array(N), ref = new Float64Array(N), out = new Float64Array(ps.length * ss.length); let size = 0, k = 0;
  for (const T of TIMES) for (let i = 0; i < n; i++) { const r = R * Math.sqrt((i + 0.5) / n), f = i * 2.39996; q[k] = r * Math.cos(f); a[k] = r * Math.sin(f); t[k] = T; const z = card(q[k] - v[0] * T, a[k] - v[1] * T, dots); ref[k++] = z; size += z * z; }
  ps.forEach((p, col) => { for (let i = 0; i < N; i++) { const x = q[i] - p * t[i], c = 0.5 + 0.5 * Math.cos(TAU * x), bar = Math.round(x), o = offset(bar), e = dots ? 1.5 * Math.exp(-((x - bar) ** 2) / 0.08) : 0;
    for (let row = 0; row < ss.length; row++) { const b = a[i] - ss[row] * t[i]; let z = 0; if (Math.abs(b) <= HALF) { z = c; if (dots) { const d = b - o, m = d - DOT * Math.round(d / DOT); z += e * Math.exp(-(m * m) / 0.08); } } out[row * ps.length + col] += (z - ref[i]) ** 2; } } });
  return out.map((x) => Math.sqrt(x / size));
}
/** The same difference for plain bars with the right speed across them, for many speeds along them: only bar ends inside the window can tell. Fast, so n can be large. */
export function slips([p, q], R, list, n = 2000) {
  const N = n * TIMES.length, w = new Float64Array(N), a = new Float64Array(N), t = new Float64Array(N), here = new Uint8Array(N); let size = 0, k = 0;
  for (const T of TIMES) for (let i = 0; i < n; i++) { const r = R * Math.sqrt((i + 0.5) / n), f = i * 2.39996; a[k] = r * Math.sin(f); t[k] = T; w[k] = card(r * Math.cos(f) - p * T, 0, false) ** 2; here[k] = Math.abs(a[k] - q * T) <= HALF ? 1 : 0; if (here[k]) size += w[k]; k++; }
  return Float64Array.from(list, (s) => { let sum = 0; for (let i = 0; i < N; i++) if ((Math.abs(a[i] - s * t[i]) <= HALF ? 1 : 0) !== here[i]) sum += w[i]; return Math.sqrt(sum / size); });
}

/* ── 7.4: two gratings. A grating is { th: direction of its normal (deg), s: speed along it, c: contrast } ── */
/** Intersection of constraints: the one velocity with n1·v = s1 and n2·v = s2; null if the bars are parallel. */
export function crossing(a, b) { const [p, q] = unit(a.th), [r, s] = unit(b.th), D = p * s - q * r; return Math.abs(D) < 1e-6 ? null : [(a.s * s - b.s * q) / D, (p * b.s - r * a.s) / D]; }
export const average = (a, b) => { const n = unit(a.th), m = unit(b.th); return [(a.s * n[0] + b.s * m[0]) / 2, (a.s * n[1] + b.s * m[1]) / 2]; };
export const RATIO = 0.01; // sigma²/sigma_p² in our units: speed 1, contrast 1, one grating counted once. Chosen here, not measured.
/** Weiss, Simoncelli & Adelson 2002, equation 1, for gratings: gradient power goes with contrast squared. */
export function slow(list, r = RATIO) {
  let a = r, b = 0, d = r, e = 0, f = 0; for (const g of list) { const [x, y] = unit(g.th), w = g.c * g.c; a += w * x * x; b += w * x * y; d += w * y * y; e += w * g.s * x; f += w * g.s * y; }
  const D = a * d - b * b; return { v: [(d * e - b * f) / D, (a * f - b * e) / D], A: [a / r, b / r, d / r] }; // A: precision matrix of the belief when the prior has width 1
}
/** Belief about velocity, 1 at its peak. */
export const belief = ({ v, A }, x, y) => { const p = x - v[0], q = y - v[1]; return Math.exp(-0.5 * (A[0] * p * p + 2 * A[1] * p * q + A[2] * q * q)); };
/** The measured family: true motion 1 to the right, both normals on the same side, `apart` degrees from each other. */
export const family = (apart, c) => [-0.5, 0.5].map((k) => { const th = PLAIDS.middle + k * apart; return { th, s: Math.cos(th * RAD), c }; });
export const misfit = (rule) => Math.sqrt(PLAIDS.apart.reduce((s, x, i) => s + (rule(x) - PLAIDS.judged[i]) ** 2, 0) / PLAIDS.apart.length);
export const slowRule = (c) => (x) => heading(slow(family(x, c)).v);
export const averageRule = (x) => heading(average(...family(x, 1)));

/* ── 7.4: the barber pole. Window `a` times as long as wide, area 20; the grating's normal makes `th` degrees with the long side ── */
export function pole(a, th, s = 0.6) {
  const L = Math.sqrt(20 * a), W = L / a, c = Math.cos(th * RAD), q = Math.sin(th * RAD);
  return { L, W, long: 2 * L * c, short: 2 * W * q, ratio: (L * c) / (W * q), fast: [s / c, s / q], mean: heading([L, W]) }; // each end count times its speed: L s along, W s across
}

/* ── 7.5: the walker ── */
export const JOINTS = Object.keys(WALKER), PARTS = JOINTS.map((j) => j.slice(2));
const mid = JOINTS.reduce((s, j) => s + WALKER[j][1][0], 0) / 12, midX = JOINTS.reduce((s, j) => s + WALKER[j][0][0], 0) / 12;
/** Joint position in metres at time t (in cycles): forward, to the left, up. */
export function joint(j, t, harmonics = 4) { return WALKER[j].map((k, axis) => { let x = k[0]; for (let h = 1; h <= harmonics; h++) x += k[2 * h - 1] * Math.cos(TAU * h * t) + k[2 * h] * Math.sin(TAU * h * t); return (x - (axis === 1 ? mid : axis === 0 ? midX : 0)) / 1000; }); }
export const MIDDLE = 0.75; // metres: the picture is turned upside down about this height
/** The flat picture: turn 0 = walks to the right, 90 = towards the viewer, 180 = to the left. */
export const flat = ([x, y, z], turn) => { const [c, s] = unit(turn); return [x * c + y * s, z]; };
/** Random shifts for the two kinds of scrambling, each in −1..1 (places) and 0..1 (times). */
export const shifts = (seed) => { const r = random(seed); return JOINTS.map(() => ({ x: 2 * r() - 1, z: 2 * r() - 1, t: r() })); };
/** Place of dot i in the picture. o: { turn, down, places (m), times (cycles), mix } */
export function light(i, t, o) { const m = o.mix[i], p = flat(joint(JOINTS[i], t + o.times * m.t), o.turn), x = p[0] + o.places * m.x, z = p[1] + o.places * m.z; return [x, o.down ? 2 * MIDDLE - z : z]; }
export const LIMBS = [['L', 'shoulder', 'elbow'], ['L', 'elbow', 'wrist'], ['L', 'hip', 'knee'], ['L', 'knee', 'ankle'], ['R', 'shoulder', 'elbow'], ['R', 'elbow', 'wrist'], ['R', 'hip', 'knee'], ['R', 'knee', 'ankle']].map(([s, a, b]) => ({ name: `${s}_${a}_${b}`, i: JOINTS.indexOf(`${s}_${a}`), j: JOINTS.indexOf(`${s}_${b}`) }));
const STEPS = 60;
/** Distance between two dots in the picture through one cycle, and its spread (standard deviation as a share of the mean). */
export function length(limb, o) { const d = Array.from({ length: STEPS }, (_, k) => { const p = light(limb.i, k / STEPS, o), q = light(limb.j, k / STEPS, o); return Math.hypot(p[0] - q[0], p[1] - q[1]); }), m = d.reduce((s, x) => s + x, 0) / STEPS, sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / STEPS); return { d, mean: m, spread: sd / m }; }
export const stiffness = (o) => LIMBS.reduce((s, l) => s + length(l, o).spread, 0) / LIMBS.length;
/** Our own simple rule for the way a foot faces: mean height of the dot while it moves right minus while it moves left (cm), and its sideways range (cm). */
export function foot(i, o) { const P = Array.from({ length: STEPS }, (_, k) => light(i, k / STEPS, o)); let r = 0, nr = 0, l = 0, nl = 0; P.forEach((p, k) => { const dx = P[(k + 1) % STEPS][0] - P[(k + STEPS - 1) % STEPS][0]; if (dx > 0) { r += p[1]; nr++; } else { l += p[1]; nl++; } }); const x = P.map((p) => p[0]); return { path: P, lift: nr && nl ? 100 * (r / nr - l / nl) : 0, range: 100 * (Math.max(...x) - Math.min(...x)) }; }
export const ANKLES = [JOINTS.indexOf('L_ankle'), JOINTS.indexOf('R_ankle')];
export const SILENT = 4; // cm: a dot that moves less than this to the side gives no verdict; chosen here
export function facing(o) { const f = ANKLES.map((i) => foot(i, o)), lift = (f[0].lift + f[1].lift) / 2, range = Math.min(f[0].range, f[1].range); return { lift, range, says: range < SILENT ? 'none' : lift > 0 ? 'right' : 'left' }; }
export const lit = (set) => PARTS.map((p) => LIGHTS[set].show.includes(p));

/* ── 7.6: the sampled wheel ── */
const tidy = (x) => (Math.abs(x) < 1e-9 ? 0 : x);
/** N equal spokes, R turns per second, F frames per second. x: spoke gaps per frame; seen: turns per second if every spoke is joined to the nearest one in the next frame. */
export function alias(R, N, F) { const x = (R * N) / F, n = Math.round(x), left = tidy(x - n), tie = Math.abs(Math.abs(left) - 0.5) < 1e-9; return { x, left, tie, seen: tidy((left * F) / N), stop: F / N }; }
/** What is left of the spoke pattern's first harmonic after an exposure that lasts the share e of a frame. */
export const sharp = (x, e) => { const u = Math.PI * x * e; return Math.abs(u) < 1e-9 ? 1 : Math.abs(Math.sin(u) / u); };

/* ── 7.6: reversals in continuous light, made-up timelines ── */
const SHAPE = 3; // gamma shape of the length of every episode; chosen here
/** Timeline over T seconds: list of [from, to] reversed episodes. share: part of the time reversed; mean: mean length of a reversal (s). */
export function timeline(seed, share, mean = 2, T = 120) { const r = random(seed), draw = (m) => { let s = 0; for (let i = 0; i < SHAPE; i++) s -= Math.log(1 - r()); return (s * m) / SHAPE; }; const rest = (mean * (1 - share)) / share, out = []; let t = draw(rest) * r(); while (t < T) { const e = draw(mean); out.push([t, Math.min(T, t + e)]); t += e + draw(rest); } return out; }
export const total = (a) => a.reduce((s, [p, q]) => s + q - p, 0);
export const overlap = (a, b) => { let s = 0; for (const [p, q] of a) for (const [u, w] of b) s += Math.max(0, Math.min(q, w) - Math.max(p, u)); return s; };
/** Episodes of a during which b is never reversed. */
export const alone = (a, b) => a.filter(([p, q]) => !b.some(([u, w]) => Math.min(q, w) > Math.max(p, u))).length;
/** Rate at which a pattern that repeats f times a second seems to repeat to a sampler of rate F. */
export const seenRate = (f, F) => { const x = f / F, k = Math.round(x); return tidy((x - k) * F); };
