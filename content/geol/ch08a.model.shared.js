// Models for GEOL 8.1 (travel times and their inversion), 8.2 (the Mohorovičić discontinuity) and 8.3 (the shadow of the core).
import { CROATIA } from './ch07b.data.shared.js';
import { AK135_FULL as AK135, G14_CORE, G14_MANTLE, G14_RAYS } from './ch08.data.shared.js';

export const RAD = Math.PI / 180, R = 6371, BASE = 2891.5;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const root = (x) => Math.sqrt(Math.max(0, x)), bend = (c) => Math.acos(Math.min(1, c));
export function bisect(f, a, b, n = 60) { const s = f(a) < 0; for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) < 0 === s) a = m; else b = m; } return (a + b) / 2; }

/* ── Rays in a round Earth. A shell runs from radius r1 down to r2; in it η = r/v = e1·(r/r1)^k, so v is a power of r and distance and time are exact. ── */
export const shell = (r1, r2, v1, v2) => { const e1 = r1 / v1, e2 = r2 / v2, k = Math.log(e1 / e2) / Math.log(r1 / r2); return { r1, r2, e1, e2, k: Math.abs(k) < 1e-6 ? 0 : k }; };
/** Shells from rows [depth, speed]; two rows at one depth are a jump. The very centre is replaced by a radius of 1 m. */
export const shells = (rows) => { const out = []; for (let i = 1; i < rows.length; i++) { const r1 = R - rows[i - 1][0], r2 = Math.max(1e-3, R - rows[i][0]); if (r1 - r2 > 1e-9) out.push(shell(r1, r2, rows[i - 1][1], rows[i][1])); } return out; };
/** One ray from the top of the shells: p in s per radian. `through`: it leaves at the bottom, and angle and time are those of the way down only; else both ways. */
export function shoot(S, p, keep = false) {
  let D = 0, T = 0; const path = keep ? [[0, S[0].r1]] : null;
  for (const s of S) {
    if (s.e1 <= p) return { delta: 2 * D, time: 2 * T, radius: s.r1, path, mirrored: true };
    const L = Math.log(s.r1 / s.r2), a1 = bend(p / s.e1);
    if (s.k === 0) { const q = root(s.e1 * s.e1 - p * p); if (keep) for (let j = 1; j <= 4; j++) path.push([D + ((p / q) * L * j) / 4, s.r1 * Math.exp((-L * j) / 4)]); D += (p / q) * L; T += ((s.e1 * s.e1) / q) * L; continue; }
    const turn = s.e2 < p, a2 = turn ? 0 : bend(p / s.e2), low = turn ? s.r1 * (p / s.e1) ** (1 / s.k) : s.r2;
    if (keep) { const n = clamp(Math.ceil((s.r1 - low) / 45), 2, 60); for (let j = 1; j <= n; j++) { const r = s.r1 + ((low - s.r1) * (1 - (1 - j / n) ** 2)); path.push([D + (a1 - bend(p / (s.e1 * (r / s.r1) ** s.k))) / s.k, r]); } }
    D += (a1 - a2) / s.k; T += (root(s.e1 * s.e1 - p * p) - (turn ? 0 : root(s.e2 * s.e2 - p * p))) / s.k;
    if (turn) return { delta: 2 * D, time: 2 * T, radius: low, path };
  }
  return { delta: D, time: T, radius: S[S.length - 1].r2, path, through: true };
}
/** The way down followed by its mirror image. */
export const both = (t) => (t.path ? [...t.path, ...t.path.slice(0, -1).reverse().map(([a, r]) => [t.delta - a, r])] : []);

/* ── 8.1 ── */
/**
 * The whole time curve of rays that turn inside the shells, in order of falling slope p, every branch included.
 * Points { D (radians), T (s), p (s per radian), r (turning radius) }; `jump` marks the first point after a slow layer.
 */
export function timeCurve(S, n = Math.max(12, Math.ceil(700 / S.length))) {
  const out = []; let low = S[0].e1, jump = false; out.push({ D: 0, T: 0, p: low, r: S[0].r1 });
  const span = (from, to, r) => { if (from - to < 1e-9 * from) return; const m = r > R - 100 ? Math.max(n, 40) : n; for (let i = 0; i <= m; i++) { const u = (1 - Math.cos((Math.PI * i) / m)) / 2, p = from + (to - from) * clamp(u, 1e-9, 1 - 1e-9), q = shoot(S, p); if (q.through) continue; out.push({ D: q.delta, T: q.time, p, r: q.radius, jump }); jump = false; } };
  for (const s of S) { if (s.e1 < low) { span(low, s.e1, s.r1); low = s.e1; } if (s.e2 < low) { span(low, s.e2, s.r1); low = s.e2; } else if (Math.max(s.e1, s.e2) > low * (1 + 1e-9)) jump = true; }
  return out;
}
/** Hidden depths: stretches of radius in which η is above the smallest value met so far, so that no ray turns there. */
export function hidden(S) {
  const out = []; let low = S[0].e1, from = null;
  for (const s of S) { if (s.e1 < low) low = s.e1; if (from === null && Math.max(s.e1, s.e2) > low * (1 + 1e-9)) from = s.e1 > low ? s.r1 : s.r1; if (from !== null && s.e2 <= low) { out.push([from, s.k ? s.r1 * Math.min(1, low / s.e1) ** (1 / s.k) : s.r1]); from = null; } low = Math.min(low, s.e2); }
  if (from !== null) out.push([from, S[S.length - 1].r2]); return out;
}
/** Herglotz–Wiechert: the area ∫ arcosh(p/p1) dΔ along the curve up to point i, and from it radius and speed. Uses only distances and slopes. */
export function invert(C, i) { const p1 = C[i].p; let area = 0, q0 = Math.acosh(Math.max(1, C[0].p / p1)); for (let j = 1; j <= i; j++) { const q = Math.acosh(Math.max(1, C[j].p / p1)); area += ((q + q0) / 2) * (C[j].D - C[j - 1].D); q0 = q; } const r = R * Math.exp(-area / Math.PI); return { area, r, v: r / p1 }; }
/** The curve of first arrivals only: on a grid of distances the earliest branch, as a curve of the same kind. */
export function firstOnly(C, step = 0.1) {
  const n = Math.floor(C.reduce((m, c) => Math.max(m, c.D), 0) / RAD / step), T = new Float64Array(n + 1).fill(Infinity), P = new Float64Array(n + 1);
  for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i]; if (b.jump || a.D === b.D) continue; const lo = Math.min(a.D, b.D), hi = Math.max(a.D, b.D); for (let k = Math.max(0, Math.ceil(lo / RAD / step)); k <= n && k * step * RAD <= hi; k++) { const f = (k * step * RAD - a.D) / (b.D - a.D), t = a.T + f * (b.T - a.T); if (t < T[k]) { T[k] = t; P[k] = a.p + f * (b.p - a.p); } } }
  const out = []; for (let k = 0; k <= n; k++) if (T[k] < Infinity) out.push({ D: k * step * RAD, T: T[k], p: P[k] }); return out;
}
/** Earliest time (s) on a curve at a distance (degrees); NaN where nothing arrives. */
export function earliest(C, deg) { const x = deg * RAD; let t = NaN; for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i]; if (b.jump || a.D === b.D || (a.D - x) * (b.D - x) > 0) continue; const w = a.T + ((x - a.D) / (b.D - a.D)) * (b.T - a.T); if (!(w > t)) t = w; } return t; }
export const MANTLE = AK135.slice(0, AK135.findIndex(([z]) => z === BASE) + 1); 
const mantleOf = (col) => MANTLE.map((x) => [x[0], x[col]]);
/** The law of Wiechert and Zoeppritz (1907), v = a − b r²: every ray is an arc of a circle. 8 km/s at the surface, 13.7 at the core. */
export const ARC = (() => { const b = 5.7 / (R * R - (R - BASE) ** 2); return { a: 8 + b * R * R, b }; })();
export const EARTHS = { ak135: mantleOf(1), arcs: seq(0, BASE, 60, (z) => [z, ARC.a - ARC.b * (R - z) ** 2]), one: [[0, 10], [BASE, 10]] };
/** Knots of the drawn mantle (km) and two starting drawings (km/s). */
export const KNOTS = [0, 400, 800, 1300, 2000, BASE], SMOOTH = [8, 9.4, 10.7, 11.7, 12.7, 13.7], SLOW = [8, 9.4, 8.2, 11.7, 12.7, 13.7];
/** True steepness test between knots: does speed fall with depth faster than v/r? */
export const speedAt = (S, r) => { const s = S.find((q) => r <= q.r1 + 1e-9 && r >= q.r2 - 1e-9) ?? S[S.length - 1]; return r / (s.e1 * (r / s.r1) ** s.k); };

/* 8.1: ten thin shells that no ray turns in, 300 to 600 km deep */
export const ZONE = { top: 300, bottom: 600, count: 10 };
const smooth = (z) => 7 + 6.6 * (z / 2900) ** 0.6, above = seq(0, ZONE.top, 12, (z) => [z, smooth(z)]), below = seq(ZONE.bottom, BASE, 50, (z) => [z, smooth(z)]);
/** Order in which the ten shells lie, from the top: `start` as built, 'slow' slowest on top, 'fast' fastest on top, 'mixed' by the seed. */
export function orderOf(kind, seed = 1) { const list = Array.from({ length: ZONE.count }, (_, i) => i); if (kind === 'slow') return list.sort((a, b) => hump(b) - hump(a)); if (kind === 'fast') return list.sort((a, b) => hump(a) - hump(b)); if (kind === 'mixed') { let a = (seed * 2654435761) >>> 0; for (let i = list.length - 1; i > 0; i--) { a = (Math.imul(a ^ (a >>> 15), 2246822519) + 1013904223) >>> 0; const j = a % (i + 1); [list[i], list[j]] = [list[j], list[i]]; } } return list; }
const hump = (i) => Math.sin((Math.PI * (i + 0.6)) / (ZONE.count + 0.7)); // no two shells alike
/** Mantle with the slow zone. `drop`: how far (share) the slowest shell lies below the limit; `keep` 'eta': each shell keeps r/v and its share of radius; 'speed': it keeps its speed and its thickness in km. */
export function zoned(drop, order, keep = 'eta') {
  const rt = R - ZONE.top, rb = R - ZONE.bottom, limit = rt / smooth(ZONE.top), n = ZONE.count, ratio = (rb / rt) ** (1 / n), was = (i) => ({ top: rt * ratio ** i, eta: limit * (1 + 0.004 + drop * hump(i)) }), out = shells(above); let r = rt;
  for (const i of order) { const w = was(i), wide = w.top * (1 - ratio), r2 = keep === 'eta' ? r * ratio : r - wide, v = (w.top * Math.sqrt(ratio)) / w.eta, eta = keep === 'eta' ? w.eta : Math.sqrt(r * r2) / v; out.push({ r1: r, r2, e1: eta, e2: eta, k: 0, id: i }); r = r2; }
  out[out.length - 1].r2 = rb; return [...out, ...shells(below)];
}

/* ── 8.2 ── flat layer (speed v1, thickness H) on faster rock (v2), shock at depth h; km, km/s, seconds after the origin */
export const MOHO = { v1: 5.6, v2: 7.747, H: 50, h: 25 };
export function twoWays({ v1, v2, H, h }) {
  const direct = (x) => Math.hypot(x, h) / v1; if (!(v2 > v1)) return { direct, lower: () => NaN, start: null, cross: null };
  const c = Math.sqrt(1 / (v1 * v1) - 1 / (v2 * v2)), start = ((2 * H - h) * v1) / Math.sqrt(v2 * v2 - v1 * v1), lower = (x) => (x >= start ? x / v2 + (2 * H - h) * c : NaN), line = (x) => x / v2 + (2 * H - h) * c, cross = bisect((x) => direct(x) - line(x), start, 1e6, 90);
  return { direct, lower, start, cross };
}
/** Station means of 1909 (seconds after the wave reached the epicentre): the wave in the upper layer, and the wave from below. Below 200 km the first onset is the upper wave. */
export const UPPER = CROATIA.flatMap(([name, x, a, b]) => (x < 300 ? [[name, x, a]] : b !== null ? [[name, x, b]] : [])), LOWER = CROATIA.filter(([, x, a]) => x >= 300 && x <= 1000 && a !== null).map(([name, x, a]) => [name, x, a]);
/** Typical (rms) miss, in seconds, of the wave from below against the 13 onsets; the model's clock is moved by h/v1 because the readings count from the epicentre. */
export function missOf(H, v2, h, v1 = MOHO.v1) { const k = (2 * H - h) * Math.sqrt(1 / (v1 * v1) - 1 / (v2 * v2)) - h / v1; let s = 0; for (const [, x, t] of LOWER) s += (t - x / v2 - k) ** 2; return Math.sqrt(s / LOWER.length); }
/** The speed that fits best for a given thickness. */
export function bestSpeed(H, h) { let a = 6.5, b = 9.5; for (let i = 0; i < 60; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (missOf(H, x, h) < missOf(H, y, h)) b = y; else a = x; } return (a + b) / 2; }
/** Fronts at time t in the cut: lists of [x, depth]. */
export function fronts({ v1, v2, H, h }, t, far = 800) {
  const up = [], down = [], head = [], ring = v1 * t; for (let j = 0; j <= 60; j++) { const z = (H * j) / 60, d = ring * ring - (z - h) ** 2; if (d >= 0) up.push([Math.sqrt(d), z]); }
  if (ring < H) { up.length = 0; for (let j = 0; j <= 60; j++) { const a = (Math.PI * j) / 60, z = h - ring * Math.cos(a); if (z >= 0 && z <= H) up.push([ring * Math.sin(a), z]); } }
  const limit = v2 > v1 ? Math.asin(v1 / v2) : Math.PI / 2 - 1e-4; for (let j = 0; j <= 120; j++) { const i = limit * (1 - (1 - j / 120) ** 2), s = v2 * (t - (H - h) / (v1 * Math.cos(i))); if (s < 0) continue; const q = Math.asin(Math.min(1, (v2 / v1) * Math.sin(i))); down.push([(H - h) * Math.tan(i) + s * Math.sin(q), H + s * Math.cos(q)]); }
  if (v2 > v1) { const ic = limit, x0 = (H - h) * Math.tan(ic), lead = v2 * (t - (H - h) / (v1 * Math.cos(ic))); if (lead > 0) for (let j = 0; j <= 20; j++) { const s = ((Math.min(lead, (H * v2) / (v1 * Math.cos(ic))) * j) / 20) * (v1 / v2); head.push([x0 + lead - (s * v2) / v1 + s * Math.sin(ic), H - s * Math.cos(ic)]); } }
  return { up: up.filter((q) => q[0] <= far), down: down.filter((q) => q[0] <= far * 1.2), head };
}
/** Mohorovičić's upper layer: speed 5.6 km/s at the focus and proportional to r^−k; `growth` in m/s per km at the focus. K = k + 1 is the power in r/v. */
const powerK = (growth, h, v = MOHO.v1) => 1 + (growth * (R - h)) / (1000 * v);
/** Distance (km along the surface) of the ray from the focus at depth h whose deepest point is at depth H ≥ h. */
export function endOf(H, growth, h = MOHO.h) { const K = powerK(growth, h), g = (z) => bend(((R - H) / (R - z)) ** K); return (R * (g(0) + g(h))) / K; }
/** And back: the depth of the boundary if the upper wave ends at distance x; null if x is reached by a ray that never goes below the focus. */
export const depthOfEnd = (x, growth, h = MOHO.h) => (x < endOf(h, growth, h) ? null : bisect((H) => endOf(H, growth, h) - x, h, 400));
/** Path of that ray, as [distance, depth] pairs. */
export function upperRay(H, growth, h = MOHO.h, n = 40) { const K = powerK(growth, h), x = (z) => (R * bend(((R - H) / (R - z)) ** K)) / K, down = seq(0, 1, n, (u) => H - (H - h) * (1 - u) ** 2), x0 = x(h); return [...down.map((z) => [x0 - x(z), z]), ...seq(0, 1, n, (u) => H * (1 - u * u)).map((z) => [x0 + x(z), z])]; }
/** Distance of a ray by the angle at the focus, measured from the upward vertical (his table, p. 33). */
export function byAngle(deg, growth, h = MOHO.h) { const K = powerK(growth, h), s = Math.sin(deg * RAD), top = Math.asin(s * ((R - h) / R) ** K), at = deg * RAD; return (R * (at - top)) / K; }
/** Flat angles deep: speed in that layer at depth z. */
export const upperSpeed = (z, growth, h = MOHO.h) => MOHO.v1 * ((R - z) / (R - h)) ** (1 - powerK(growth, h));

/* ── 8.3 ── */
export const CORE_TOP = 8, CORE = 3480;
const mantleTo = (rows, rc) => { const out = rows.filter(([z]) => z < R - rc), i = rows.findIndex(([z]) => z >= R - rc), last = rows[rows.length - 1]; if (i < 0) return [...out, [R - rc, last[1]]]; const [z0, v0] = rows[i - 1], [z1, v1] = rows[i]; return [...out, [R - rc, z1 > z0 ? v0 + ((v1 - v0) * (R - rc - z0)) / (z1 - z0) : v0]]; };
const OUTER = AK135.filter(([z, , s]) => z >= BASE && !(s > 0)).map(([z, v]) => [(R - z) / (R - BASE), v / CORE_TOP]).concat([[0, 10.289 / CORE_TOP]]); // [share of the core radius, speed ÷ speed at the top], no inner core
/** Mantle of ak135 over a core of radius rc (km) with P speed `top` (km/s) at its surface; the core's own speed curve is that of ak135's outer core, stretched and scaled. */
export function planet(rc, top) { const m = mantleTo(EARTHS.ak135, rc), core = OUTER.map(([x, f]) => [R - x * rc, f * top]); return { rc, top, mantle: shells(m), core: shells(core), whole: [...shells(m), ...shells(core)], wall: m[m.length - 1][1] }; }
const fold = (d) => (d > Math.PI ? 2 * Math.PI - d : d);
/** Paths of rays through the core, from the one that just enters to one that almost meets the centre. The last slope must stay well above r/v at the innermost radius of 1 m, or the ray would leave through the bottom of the shells. */
export const corePaths = (P, n = 13) => { const pc = Math.min(P.rc / P.wall, P.rc / P.top) * (1 - 1e-6); return seq(0, 1, n, (u) => both(shoot(P.whole, pc * (1 - u) + 0.05 * u, true))); };
/** Edges of the shadow, in degrees: the farthest direct ray through the mantle, and the nearest place that a ray through the core reaches (one that goes more than half-way round is counted at 360° minus its distance). */
export function edges(P, n = 160) {
  const pm = P.rc / P.wall, last = shoot(P.whole, pm * (1 + 1e-9)).delta / RAD, p0 = Math.min(pm, P.rc / P.top) * (1 - 1e-9), D = (p) => fold(shoot(P.whole, Math.max(p, p0 * 1e-4)).delta); let best = p0, d = Infinity; const h = 1 / n;
  for (let i = 0; i < n; i++) { const p = p0 * (1 - i * h), q = D(p); if (q < d) { d = q; best = p; } } let a = Math.max(0, best - p0 * h), b = Math.min(p0, best + p0 * h); for (let i = 0; i < 30; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (D(x) < D(y)) b = y; else a = x; }
  const p = (a + b) / 2, near = shoot(P.whole, p); return fold(near.delta) < d ? { last, first: fold(near.delta) / RAD, p, time: near.time } : { last, first: d / RAD, p: best, time: shoot(P.whole, best).time };
}
/** Energy per area at the surface against distance, one value per degree, 1 = mean from 50 to 70 degrees: `mantle` for rays that stay in the mantle, `core` for rays that entered the core. Rays leave evenly in all directions; only their spreading counts, no loss at boundaries. */
export function light(P, n = 2600) {
  const mantle = new Float64Array(180), core = new Float64Array(180), at = (i) => shoot(P.whole, P.whole[0].e1 * Math.sin(i)); let old = null;
  for (let j = 0; j <= n; j++) { const i = (Math.PI / 2) * (0.0005 + 0.9985 * (j / n) ** 1.5), q = at(i); const now = { i, d: q.delta / RAD, inside: q.radius < P.rc - 1e-6 }; if (old && old.inside === now.inside) { const bins = now.inside ? core : mantle, w = Math.cos(old.i) - Math.cos(i), lo = Math.min(old.d, now.d), hi = Math.max(old.d, now.d), wide = Math.max(hi - lo, 1e-9); for (let k = Math.floor(lo); k <= hi; k++) { const part = Math.min(hi, k + 1) - Math.max(lo, k), b = k < 180 ? k : 359 - k; if (part > 0 && b >= 0) bins[b] += (w * part) / wide; else if (hi - lo < 1e-9 && b >= 0 && b < 180) bins[b] += w; } } old = now; }
  for (let k = 0; k < 180; k++) { const area = Math.cos(k * RAD) - Math.cos((k + 1) * RAD); mantle[k] /= area; core[k] /= area; } let s = 0; for (let k = 50; k < 70; k++) s += (mantle[k] + core[k]) / 20; return { mantle: mantle.map((x) => x / s), core: core.map((x) => x / s) };
}
const DEEP = Object.fromEntries([['ak135', EARTHS.ak135], ['g14', G14_MANTLE]].map(([k, rows]) => [k, shells([...rows, [R - 1500, rows[rows.length - 1][1]]])])); // the speed at the bottom of the mantle goes on, as if there were no core
export const G14_SURFACE = { r0: 6370, v0: 7.17 };
/** Gutenberg's formula (7), radius = speed × slope. The ray that comes up at `deg`: slope p (s per radian), speed at its deepest point (km/s), radius (km). 'ak135': traced. 'g14': angle at the surface from table 8b, interpolated, p = r0·sin(i0)/v0. */
export function lastRay(which, deg) {
  if (which === 'g14') { const j = clamp(G14_RAYS.findIndex((q) => q[0] >= deg), 1, G14_RAYS.length - 1), a = G14_RAYS[j - 1], b = G14_RAYS[j], f = (deg - a[0]) / (b[0] - a[0]), s = Math.sin(a[1] * RAD) * (1 - f) + Math.sin(b[1] * RAD) * f, p = (G14_SURFACE.r0 / G14_SURFACE.v0) * s; return { p, v: 13.3, r: 13.3 * p }; }
  const p = bisect((q) => shoot(DEEP.ak135, q).delta / RAD - deg, 230, 285), t = shoot(DEEP.ak135, p); return { p, v: t.radius / p, r: t.radius };
}
/** Its path, for the picture. */
export const lastPath = (which, deg) => { const S = DEEP[which], p = bisect((q) => shoot(S, q).delta / RAD - deg, 230, which === 'g14' ? 295 : 285); return both(shoot(S, p, true)); };

/* 8.3: S waves */
const S_MANTLE = shells(mantleTo(mantleOf(2), CORE)), P_CORE = shells(OUTER.map(([x, f]) => [R - x * CORE, f * CORE_TOP])), S_WALL = 7.2811;
/** Core shells with S speed `top` at the surface of the core; deeper it grows as in Gutenberg's table. */
export const slowCore = (top) => shells(G14_CORE.map(([r, , s]) => [R - r, (s / 4.72) * top]));
/** Waves that go down and come up as S in the mantle and cross the core in the way given by `core`: points { d, t, p } from the grazing ray to the centre. */
export function across(core, n = 240) { const p0 = Math.min(CORE / S_WALL, core[0].e1) * (1 - 1e-7); return Array.from({ length: n + 1 }, (_, i) => { const p = p0 * (1 - (i / n) ** 1.6), a = shoot(S_MANTLE, p), b = shoot(core, p), c = b.through ? 2 : 1, d = 2 * a.delta + (b.through ? Math.PI : b.delta); return { d: fold(d) / RAD, t: 2 * a.time + c * b.time, p, over: d > Math.PI }; }); }
export const converted = () => across(P_CORE);
/** Direct S: distance (degrees) and time, from the surface to the ray that grazes the core. */
export const directS = () => timeCurve(S_MANTLE, 24).map((c) => ({ d: c.D / RAD, t: c.T, p: c.p }));
/** Paths for the cut, as [angle, radius]. `core` null: mantle only. */
export function pathS(p, core) { const a = shoot(S_MANTLE, p, true); if (!a.through || !core) return a.through ? { path: a.path, stops: true, delta: a.delta } : { path: both(a), delta: a.delta }; const b = shoot(core, p, true); const inner = b.through ? [...b.path, ...b.path.slice(0, -1).reverse().map(([x, r]) => [Math.PI - x, r])] : both(b), wide = b.through ? Math.PI : b.delta, total = 2 * a.delta + wide; return { down: a.path, inner: inner.map(([x, r]) => [a.delta + x, r]), up: a.path.slice().reverse().map(([x, r]) => [total - x, r]), delta: total }; }
export { S_MANTLE, P_CORE };
