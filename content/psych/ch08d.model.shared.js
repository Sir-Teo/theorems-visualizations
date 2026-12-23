// Models for PSYCH 8.10–8.13: drawn scenes with one change, a counting task, a stream of characters, block figures. No browser in here.
import { rng } from '../../assets/js/viz/math.js';
import { normalQuantile, normalShare } from './ch07c.model.shared.js';
export { normalQuantile, normalShare };

export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 8.10: a street, 12 wide and 8 high, with zones of 3 × 8/3 ── */
export const WIDE = 12, HIGH = 8, ZONES = 12;
export const zoneAt = (x, y) => clamp(Math.floor(x / 3), 0, 3) + 4 * clamp(Math.floor((HIGH - y) / (HIGH / 3)), 0, 2);
export const zoneBox = (k) => { const c = k % 4, r = Math.floor(k / 4); return [3 * c, HIGH - ((r + 1) * HIGH) / 3, 3 * c + 3, HIGH - (r * HIGH) / 3]; };
/** Outline box [x0, y0, x1, y1] of one thing in the picture. */
export function boxOf(o) {
  const s = o.s ?? 1;
  switch (o.type) {
    case 'sun': return [o.x - 0.45, o.y - 0.45, o.x + 0.45, o.y + 0.45];
    case 'cloud': return [o.x - 0.9 * s, o.y - 0.3 * s, o.x + 0.9 * s, o.y + 0.5 * s];
    case 'bird': return [o.x - 0.3, o.y - 0.12, o.x + 0.3, o.y + 0.22];
    case 'roof': return [o.x - 0.12, o.y, o.x + o.w + 0.12, o.y + 0.9];
    case 'chimney': return [o.x, o.y, o.x + 0.3, o.y + 0.75];
    case 'window': return [o.x, o.y, o.x + 0.5, o.y + 0.6];
    case 'door': return [o.x, o.y, o.x + 0.52, o.y + 1];
    case 'tree': return [o.x - 0.62 * s, o.y, o.x + 0.62 * s, o.y + 2.1 * s];
    case 'lamp': return [o.x - 0.2, o.y, o.x + 0.55, o.y + 2.5];
    case 'bench': return [o.x - 0.7, o.y, o.x + 0.7, o.y + 0.7];
    case 'car': return [o.x - 1.1, o.y, o.x + 1.1, o.y + 0.95];
    case 'box': return [o.x - 0.24, o.y, o.x + 0.24, o.y + 1];
    default: return [o.x, o.y, o.x + (o.w ?? 1), o.y + (o.h ?? 1)];
  }
}
/** Share of a thing's box that later things, nearer to the viewer, may hide. */
export function hidden(list, i, o = list[i]) { const p = boxOf(o), size = (p[2] - p[0]) * (p[3] - p[1]); return list.slice(i + 1).filter((q) => q.can === 'front').reduce((s, q) => { const b = boxOf(q); return s + Math.max(0, Math.min(b[2], p[2]) - Math.max(b[0], p[0])) * Math.max(0, Math.min(b[3], p[3]) - Math.max(b[1], p[1])); }, 0) / size; }
/**
 * A street from a seed. `place` is 'front' (one of the few big things near the viewer), 'back' (one of many small things) or null (no change).
 * Returns { a, b, i, what, zones, box, count }: the lists of things in both pictures, in drawing order, and where they differ.
 */
export function street(seed, place) {
  const r = rng(seed), a = [], add = (o) => { a.push(o); return o; };
  add({ type: 'sun', x: r.uniform(0.8, 11.2), y: 7.2 });
  const sky = r.shuffle([1.2, 3.6, 6, 8.4, 10.8]);
  for (let k = 0; k < 3; k++) add({ type: 'cloud', x: sky[k] + r.uniform(-0.2, 0.2), y: r.uniform(6.35, 6.9), s: r.uniform(0.75, 1), can: 'back' });
  for (let k = 3; k < 5; k++) add({ type: 'bird', x: sky[k] + r.uniform(-0.5, 0.5), y: r.uniform(6.3, 7), can: 'back' });
  let x = 0.25; const widths = r.shuffle([2.05, 2.25, 2.35, 2.45, 2.4]);
  for (const w of widths) {
    const h = r.uniform(1.9, 2.7), y = 2.55, c = r.pick(['blue', 'teal', 'purple', 'gold', 'orange']);
    add({ type: 'wall', x, y, w, h, c }); add({ type: 'roof', x, y: y + h, w, form: r.pick(['peak', 'flat']), can: 'back' });
    add({ type: 'chimney', x: x + r.uniform(0.35, w - 0.7), y: y + h + 0.35, can: 'back', house: [x, w] });
    const left = r() < 0.5; add({ type: 'door', x: left ? x + 0.2 : x + w - 0.72, y, can: 'back', house: [x, w] });
    const cols = [x + w / 2 - 0.62, x + w / 2 + 0.12]; for (const q of cols) add({ type: 'window', x: q, y: y + 1.12, round: r() < 0.5, can: 'back' });
    x += w;
  }
  const spots = r.shuffle([1, 3.4, 5.9, 8.4, 10.9]);
  add({ type: 'tree', x: spots[0], y: 1.5, s: r.uniform(0.95, 1.1), fir: r() < 0.5, can: 'front' }); add({ type: 'tree', x: spots[1], y: 1.5, s: r.uniform(0.95, 1.1), fir: r() < 0.5, can: 'front' });
  add({ type: 'bench', x: spots[2], y: 1.5, can: 'front' }); add({ type: 'box', x: spots[3], y: 1.5, can: 'front' }); add({ type: 'lamp', x: spots[4], y: 1.5, can: 'front' });
  add({ type: 'car', x: r.uniform(1.6, 10.4), y: 0.35, right: r() < 0.5, can: 'front' });
  const seen = a.filter((o) => o.type !== 'wall').length; if (!place) return { a, b: a, i: -1, what: 'no change', zones: [], box: null, count: seen };
  const types = r.shuffle([...new Set(a.filter((o) => o.can === place).map((o) => o.type))]);
  for (const type of types) {
    const free = a.map((o, k) => (o.type === type && o.can === place && hidden(a, k) < 0.1 ? k : -1)).filter((k) => k >= 0); if (!free.length) continue;
    const i = r.pick(free), o = a[i], name = { box: 'post box', bird: 'bird', chimney: 'chimney' }[type] ?? type; let b = null, what = `the ${name} is gone`;
    if (type === 'window') { b = { ...o, round: !o.round }; what = 'the top of a window changes'; } else if (type === 'roof') { b = { ...o, form: o.form === 'peak' ? 'flat' : 'peak' }; what = 'a roof changes its form'; }
    else if (type === 'door') { const [hx, w] = o.house; b = { ...o, x: o.x < hx + w / 2 ? hx + w - 0.72 : hx + 0.2 }; what = 'a door moves to the other side of its house'; }
    else if (type === 'tree') { b = { ...o, fir: !o.fir }; what = 'a tree changes its shape'; } else if (type === 'car') { b = { ...o, right: !o.right }; what = 'the car faces the other way'; }
    if (b && hidden(a, i, b) >= 0.1) continue; const all = a.slice(); if (b) all[i] = b; else all.splice(i, 1);
    const p = boxOf(o), q = b ? boxOf(b) : p, box = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])];
    const zones = Array.from({ length: ZONES }, (_, k) => k).filter((k) => { const z = zoneBox(k); return Math.min(z[2], box[2]) - Math.max(z[0], box[0]) > 0.15 && Math.min(z[3], box[3]) - Math.max(z[1], box[1]) > 0.15; });
    return { a, b: all, i, what, zones, box, count: seen };
  }
  return null;
}
/** Does a tap { x, y } or a zone number point at the change? Taps may miss the outline by 0.45. */
export const pointsAt = (scene, p) => !!scene.box && (typeof p === 'number' ? scene.zones.includes(p) : p.x > scene.box[0] - 0.45 && p.x < scene.box[2] + 0.45 && p.y > scene.box[1] - 0.45 && p.y < scene.box[3] + 0.45);

export const PICTURE = 800, BLANK = 100, SHOWN = 32, LIMIT = SHOWN * (PICTURE + BLANK), FADE = [3000, 19000];
/** What is on the screen: part 0, 1, 2 ... of the sequence. blank: picture, grey, picture, grey ...; none: pictures only. */
export const partOf = (way, k) => (way === 'blank' ? { b: (k >> 1) % 2 === 1, grey: k % 2 === 1, ms: k % 2 ? BLANK : PICTURE } : { b: k % 2 === 1, grey: false, ms: PICTURE + BLANK });
/** Goes to the next part only when the current one has been shown for its time. A slow page can make a part longer, never shorter, and none is skipped. A clock that steps back by a frame changes nothing. */
export function advance(s, way, t, tol = 0) { return t - s.since >= partOf(way, s.k).ms - tol ? { k: s.k + 1, since: t } : s; }
export const faded = (t) => clamp((t - FADE[0]) / (FADE[1] - FADE[0]), 0, 1);
/** Most changes between picture and grey in any one second, and the most complete flashes (pairs). */
export function changes(picture, blank) {
  if (!(blank > 0)) return { most: 0, flashes: 0, rate: 0 }; const at = []; for (let t = 0, k = 0; t < 12000; k++) { t += k % 2 ? blank : picture; at.push(t); }
  let most = 0; for (let i = 0, j = 0; i < at.length; i++) { while (at[i] - at[j] >= 1000) j++; most = Math.max(most, i - j + 1); } return { most, flashes: Math.floor(most / 2), rate: 1000 / (picture + blank) };
}
/** Found by the end of cycle k when each later cycle finds it with chance p: without memory of what was checked, and with perfect memory. */
export const noMemory = (p, k) => 1 - (1 - p) ** Math.max(0, k - 1);
export const fullMemory = (p, k) => Math.min(1, p * Math.max(0, k - 1));

/* ── 8.11: two teams that pass a ball ── */
export const FILM = 25000, WARM = 9000, CROSSING = 5000;
/** A film from a seed: { count, frame(t) → { men: [{ team, x, y }], balls: [{ team, x, y }], thing } }, t in ms. Teams: 'light' and 'dark', three each. */
export function film(q) {
  const r = rng(q.seed), T = q.short ? WARM : FILM, sides = ['light', 'dark'];
  const men = sides.flatMap((team) => [0, 1, 2].map(() => ({ team, w: [r.uniform(0.35, 0.6), r.uniform(0.75, 1.1), r.uniform(0.4, 0.65), r.uniform(0.8, 1.2)], p: [0, 0, 0, 0].map(() => r.uniform(0, 6.283)), cx: r.uniform(4.4, 7.6), cy: r.uniform(3.3, 4.7) })));
  const at = (m, t) => { const s = t / 1000; return [m.cx + 2.7 * Math.sin(m.w[0] * s + m.p[0]) + 0.95 * Math.sin(m.w[1] * s + m.p[1]), m.cy + 1.9 * Math.sin(m.w[2] * s + m.p[2]) + 0.6 * Math.sin(m.w[3] * s + m.p[3])]; };
  const passes = {}; for (const team of sides) { const list = []; let t = r.uniform(700, 1300), who = r.int(0, 2); while (t + 750 < T - 300) { const to = (who + r.int(1, 2)) % 3; list.push({ from: who, to, start: t, end: t + 700 }); who = to; t += 700 + r.uniform(550, 1400); } passes[team] = list; }
  const pick = (team) => men.filter((m) => m.team === team), th = q.thing;
  return {
    T, count: passes[q.team ?? 'light'].length, counts: { light: passes.light.length, dark: passes.dark.length },
    frame(t) {
      const balls = sides.map((team) => { const g = pick(team), list = passes[team], now = list.find((p) => t >= p.start && t < p.end); if (now) { const u = (t - now.start) / 700, [a, b] = at(g[now.from], t), [c, d] = at(g[now.to], t); return { team, x: a + (c - a) * u, y: b + (d - b) * u, flying: true }; }
        const last = list.filter((p) => p.end <= t).pop(), [x, y] = at(g[last ? last.to : list[0]?.from ?? 0], t); return { team, x: x + 0.34, y: y - 0.3 }; });
      const u = th ? (t - th.start) / CROSSING : -1, thing = u >= 0 && u <= 1 ? { x: th.from === 'left' ? -0.6 + 13.2 * u : 12.6 - 13.2 * u, y: th.half === 'upper' ? 5.7 : 2.3, shape: th.shape, light: th.light } : null;
      return { men: men.map((m) => { const [x, y] = at(m, t); return { team: m.team, x, y }; }), balls, thing };
    },
  };
}
export const newThing = (r) => ({ start: r.uniform(9000, 14000), from: r.pick(['left', 'right']), half: r.pick(['upper', 'lower']), shape: r.pick(['cross', 'triangle']), light: r.pick(['light', 'dark']) });
/** Pearson chi-square without correction for noticed a of m against b of n. */
export const chi2 = (a, m, b, n) => { const p = (a + b) / (m + n), v = p * (1 - p) * (1 / m + 1 / n); return v > 0 ? (a / m - b / n) ** 2 / v : null; };
export const chiP = (x) => 2 * normalShare(-Math.sqrt(x));
/**
 * People asked "did you notice anything?" and then "on which side?". A share `lost` takes nothing in. For the others the side with the
 * thing gives evidence N(d, 1) and the other side N(0, 1); they say yes if either is above k, and name the side with more.
 * Returns the shares of yes with and without the thing, the share of right sides among those who said no, and its d′ (√2 z).
 */
export function askTwice(d, k, lost) {
  const F = normalShare, f = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI), quiet = F(k) ** 2, no = F(k - d) * F(k); let right = 0; const n = 400, lo = -8, h = (k - lo) / n;
  for (let i = 0; i < n; i++) { const x = lo + (i + 0.5) * h; right += f(x - d) * F(x) * h; } // the side with the thing has x < k, the other less than x
  const say = lost * quiet + (1 - lost) * no, share = (lost * quiet * 0.5 + (1 - lost) * right) / say; return { yes: 1 - say, false: 1 - quiet, no: say, share, d: Math.SQRT2 * normalQuantile(clamp(share, 1e-9, 1 - 1e-9)) };
}

/* ── 8.12: two targets and one slow step ── */
export const LETTERS = [...'ACDEFGHJKLMNPRTUVWXY'];
/** Stream of one trial: [{ show, target }], digits 2 to 9 without a repeat, two letters `lag` places apart, three digits after the last. */
export function stream(q) { const r = rng(q.seed), out = []; let last = 0; for (let i = 1; i <= q.first + q.lag + 3; i++) { let d; do d = r.int(2, 9); while (d === last); last = d; const target = i === q.first ? 1 : i === q.first + q.lag ? 2 : 0; if (target) last = 0; out.push({ show: target === 1 ? q.a : target === 2 ? q.b : `${d}`, target }); } return out; }
/** Weights of a gamma time with shape 4 and the given mean, in 160 steps up to four times the mean. */
const busyTimes = (m) => { const n = 160, h = 4 / n, w = Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * h; return x ** 3 * Math.exp(-4 * x); }), s = w.reduce((a, b) => a + b, 0); return w.map((q, i) => [(i + 0.5) * h * m, q / s]); };
/** Share of second targets that slip in together with the first, `slip` at 100 ms and less later. */
export const together = (t, slip) => slip * Math.min(1, Math.exp(-(t - 100) / 80));
/**
 * Second target right, given the first right, at a distance of t ms. The slow step is busy for a gamma time with mean `busy`; a masked
 * second target waits and fades with time constant `trace`; `best` is the score without any trouble and `guess` that of a pure guess.
 */
export function second(t, { busy = 400, trace = 100, slip = 0.6, best = 0.92, guess = 0.05 } = {}) {
  const j = together(t, slip); let wait = 1; if (busy > 0) { wait = 0; for (const [T, w] of busyTimes(busy)) wait += w * (T <= t ? 1 : trace > 0 ? Math.exp(-(T - t) / trace) : 0); }
  return guess + (best - guess) * (j + (1 - j) * wait);
}

/* ── 8.13: figures of ten blocks ── */
const AXES = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], step = (k) => { const s = k < 0 ? -1 : 1; return AXES[Math.abs(k) - 1].map((x) => s * x); };
/** Arms of 2, 3, 3 and 2 blocks along the directions ±1 (right), ±2 (up), ±3 (towards the viewer). */
export function blocks(dirs, mirror = false) {
  const out = []; let p = [0, 0, 0]; [2, 3, 3, 2].forEach((n, a) => { const d = step(dirs[a]); for (let i = 0; i < n; i++) { if (out.length) p = p.map((x, k) => x + d[k]); out.push(p); } });
  const c = [0, 1, 2].map((k) => (Math.min(...out.map((q) => q[k])) + Math.max(...out.map((q) => q[k]))) / 2); return out.map((q) => q.map((x, k) => (x - c[k]) * (mirror && k === 0 ? -1 : 1)));
}
export const SHAPES = [[2, 1, 2, 3], [-2, 1, 2, 3], [1, -2, 3, -2], [1, -2, 3, 2]];
/** The 24 turns of a cube as functions on points. */
export const TURNS = (() => { const out = []; for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (let s = 0; s < 8; s++) { const g = [s & 1 ? -1 : 1, s & 2 ? -1 : 1, s & 4 ? -1 : 1], odd = (p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2]); if (g[0] * g[1] * g[2] * (odd % 2 ? -1 : 1) === 1) out.push((q) => [g[0] * q[p[0]], g[1] * q[p[1]], g[2] * q[p[2]]]); } return out; })();
export const sameSet = (a, b) => { const k = (q) => q.map((x) => Math.round(2 * x)).join(), s = new Set(a.map(k)); return b.every((q) => s.has(k(q))); };
export const yaw = (p, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [c * p[0] + s * p[2], p[1], -s * p[0] + c * p[2]]; };
const PITCH = (22 * Math.PI) / 180;
/** Picture of a figure turned by `turn` about the upright axis, seen from a little above: blocks from far to near, each with its visible faces [[x, y] × 4] and their lightness. */
export function drawn(cubes, turn, roll = 0) {
  const c = Math.cos(PITCH), s = Math.sin(PITCH), a = (roll * Math.PI) / 180, view = (p) => { const [x, y, z] = yaw(p, turn), X = x, Y = c * y - s * z, Z = s * y + c * z; return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a), Z]; };
  const faces = []; for (let k = 0; k < 3; k++) for (const g of [-1, 1]) { const n = [0, 0, 0]; n[k] = g; const flat = yaw(n, turn), depth = s * flat[1] + c * flat[2]; if (depth > 1e-9) { const u = [0, 0, 0], v = [0, 0, 0]; u[(k + 1) % 3] = 0.5; v[(k + 2) % 3] = 0.5; faces.push({ corners: [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => n.map((x, m) => x / 2 + i * u[m] + j * v[m])), tone: k === 1 ? 1 : 0.42 + 0.33 * Math.abs(flat[2]) }); } }
  return cubes.map((p, id) => ({ id, depth: view(p)[2], faces: faces.map((f) => ({ tone: f.tone, pts: f.corners.map((q) => { const w = view(q.map((x, m) => x + p[m])); return [w[0], w[1]]; }) })) })).sort((x, y) => x.depth - y.depth);
}
/** Share of the least visible block that is not hidden, by a raster of the picture. */
export function leastVisible(cubes, turn, cell = 0.1) {
  const list = drawn(cubes, turn), n = Math.round(10 / cell), top = new Int16Array(n * n).fill(-1), own = new Array(cubes.length).fill(0), inside = (pts, x, y) => { let s = 0; for (let i = 0; i < 4; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % 4], z = (c - a) * (y - b) - (d - b) * (x - a); if (z && s && Math.sign(z) !== s) return false; if (z) s = Math.sign(z); } return true; };
  for (const q of list) for (const f of q.faces) { const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]); for (let i = Math.floor((Math.min(...xs) + 5) / cell); i <= (Math.max(...xs) + 5) / cell; i++) for (let j = Math.floor((Math.min(...ys) + 5) / cell); j <= (Math.max(...ys) + 5) / cell; j++) if (inside(f.pts, (i + 0.5) * cell - 5, (j + 0.5) * cell - 5)) { own[q.id]++; top[i * n + j] = q.id; } }
  const left = new Array(cubes.length).fill(0); for (const id of top) if (id >= 0) left[id]++; return Math.min(...left.map((x, i) => x / own[i]));
}
/** Largest distance from a block of one figure to the nearest block of the other, in block lengths: 0 if and only if the sets coincide. */
export function gap(a, b) { const one = (p, q) => Math.max(...p.map((x) => Math.min(...q.map((y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]))))); return Math.max(one(a, b), one(b, a)); }
/** Straight line y = a + b x by least squares with the root of the mean squared misfit. */
export function line(xs, ys) { const mx = mean(xs), my = mean(ys), b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0), a = my - b * mx; return { a, b, miss: misfit(xs, ys, a, b) }; }
export const misfit = (xs, ys, a, b) => Math.sqrt(mean(xs.map((x, i) => (ys[i] - a - b * x) ** 2)));
