// Models for GEOL 7.3 (Snell's law, scattering at a boundary, rays in a round Earth), 7.4 (refraction survey) and 7.5 (reflection survey).
import { AK135, CROATIA, KOENIG, KENTLAND, KENTLAND_CODE } from './ch07b.data.shared.js';

export const RAD = Math.PI / 180, TAU = 2 * Math.PI, EARTH = 6371;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sq = (x) => x * x, root = (x) => Math.sqrt(Math.max(0, x));
/** Seeded normal numbers (mulberry32 and Box–Muller), so every reader sees the same noise. */
export function normals(n, seed) {
  let a = seed >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const out = new Float32Array(n); for (let i = 0; i < n; i += 2) { const r = Math.sqrt(-2 * Math.log(1 - u())), q = TAU * u(); out[i] = r * Math.cos(q); if (i + 1 < n) out[i + 1] = r * Math.sin(q); } return out;
}
/** Least-squares line through [x, y] pairs; `origin` forces it through zero. */
export function line(pts, origin = false) {
  const n = pts.length; if (origin) { let a = 0, b = 0; for (const [x, y] of pts) { a += x * y; b += x * x; } return { slope: a / b, start: 0, sse: pts.reduce((s, [x, y]) => s + sq(y - (a / b) * x), 0) }; }
  let mx = 0, my = 0, xx = 0, xy = 0; for (const [x, y] of pts) { mx += x / n; my += y / n; } for (const [x, y] of pts) { xx += sq(x - mx); xy += (x - mx) * (y - my); }
  const slope = xx > 0 ? xy / xx : 0, start = my - slope * mx; return { slope, start, sse: pts.reduce((s, [x, y]) => s + sq(y - start - slope * x), 0) };
}

/* ── 7.3 a: a path through flat layers ── */
/** Broken line from (0, 0) down through layers h (km) of speed v (km/s), crossing the boundaries at xs and ending at xs[last]. */
export function brokenPath(xs, v, h) { let x0 = 0, time = 0; const legs = v.map((c, i) => { const dx = xs[i] - x0, L = Math.hypot(dx, h[i]); x0 = xs[i]; time += L / c; return { sin: dx / L, p: dx / L / c, L }; }); return { time, legs }; }
/** The ray with one p in all layers that covers the distance X. */
export function ray(X, v, h) { let a = 0, b = (1 - 1e-12) / Math.max(...v); const span = (p) => v.reduce((s, c, i) => s + (h[i] * p * c) / Math.sqrt(1 - sq(p * c)), 0); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (span(m) < X) a = m; else b = m; } let x = 0; const xs = v.map((c, i) => (x += (h[i] * a * c) / Math.sqrt(1 - sq(a * c)))); xs[xs.length - 1] = X; return { p: a, xs }; }

/* ── 7.3 b: all waves made at a plane boundary between two solids, or a solid and a fluid ── */
const cx = (r, i = 0) => [r, i], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], times = (a, k) => [a[0] * k, a[1] * k], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, size = (a) => Math.hypot(a[0], a[1]);
function solve(M, y) { // Gauss with pivoting, complex
  const n = y.length, A = M.map((r, i) => [...r.map((z) => [...z]), [...y[i]]]);
  for (let c = 0; c < n; c++) { let q = c; for (let r = c + 1; r < n; r++) if (size(A[r][c]) > size(A[q][c])) q = r; [A[c], A[q]] = [A[q], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = div(A[r][c], A[c][c]); for (let k = c; k <= n; k++) A[r][k] = sub(A[r][k], mul(f, A[c][k])); } }
  return A.map((r, i) => div(r[n], r[i]));
}
/** Displacement and stress (ux, uz, σxz, σzz; z away from the first medium) of a plane wave of unit displacement; sg = +1 onward, −1 back. */
function plane(m, kind, p, sg) {
  const c = kind === 'P' ? m.a : m.b, d = 1 / (c * c) - p * p, q = times(d >= 0 ? cx(Math.sqrt(d)) : cx(0, Math.sqrt(-d)), sg), mu = m.rho * m.b * m.b, la = m.rho * m.a * m.a - 2 * mu;
  const u = kind === 'P' ? [cx(p * c), times(q, c)] : [times(q, c), cx(-p * c)], div2 = add(times(u[0], p), mul(u[1], q));
  return { row: [u[0], u[1], times(add(mul(u[0], q), times(u[1], p)), mu), add(times(div2, la), times(mul(u[1], q), 2 * mu))], flux: d > 0 ? Math.sqrt(d) * c * c * m.rho : 0, travels: d > 0, sin: p * c };
}
/** Media { a, b, rho } (km/s, km/s, g/cm³; b = 0 in a fluid). `wave` 'P' or 'S' comes from medium 1 at the angle (degrees). Returns the scattered waves with amplitude (displacement), energy share and angle (null if it cannot travel). */
export function scatter(one, two, wave, degrees) {
  const p = Math.sin(degrees * RAD) / (wave === 'P' ? one.a : one.b), I = plane(one, wave, p, 1);
  const out = [['reflected P', one, 'P', -1], ['reflected S', one, 'S', -1], ['transmitted P', two, 'P', 1], ['transmitted S', two, 'S', 1]].filter(([, m, k]) => k === 'P' || m.b > 0).map(([name, m, k, sg]) => ({ name, kind: k, back: sg < 0, ...plane(m, k, p, sg) }));
  const rows = two.b > 0 && one.b > 0 ? [0, 1, 2, 3] : [1, 2, 3], x = solve(rows.map((r) => out.map((w) => times(w.row[r], w.back ? 1 : -1))), rows.map((r) => times(I.row[r], -1)));
  return { p, waves: out.map((w, i) => ({ name: w.name, kind: w.kind, back: w.back, amplitude: size(x[i]), energy: I.flux > 0 ? (sq(size(x[i])) * w.flux) / I.flux : w.back && w.kind === wave ? 1 : 0, angle: w.sin < 1 ? Math.asin(w.sin) / RAD : null })) };
}
export const critical = (from, to) => (from < to ? Math.asin(from / to) / RAD : null);
/** Lower crust and upper mantle of PREM at 24.4 km (as stored with ObsPy); the rock and water of Knott's table of 1899. */
export const CRUST = { a: 6.8, b: 3.9, rho: 2.9 }, MANTLE = { a: 8.1106, b: 4.4909, rho: 3.3808 }, WATER = { a: Math.sqrt(2.2), b: 0, rho: 1 }, ROCK = { a: Math.sqrt(15), b: Math.sqrt(5), rho: 3 };

/* ── 7.3 c: rays in a round Earth. Between two table rows v = A r^B, for which distance and time are exact. ── */
export const CMB = 2891.5, ICB = 5153.5;
export function earth(kind) { // 'ak135', 'no inner core', 'fast core' (the core as fast as the rock just above it)
  const mantle = AK135.filter(([z], i) => z < CMB || (z === CMB && AK135[i + 1][0] === CMB)), last = mantle[mantle.length - 1];
  if (kind === 'ak135') return AK135;
  if (kind === 'fast core') return [...mantle, [EARTH, last[1], last[2]]];
  const outer = AK135.filter(([z, , s]) => z >= CMB && !(s > 0)); return [...mantle, ...outer, [EARTH, outer[outer.length - 1][1], 0]];
}
/** One ray from the surface and back; p in s per radian; wave 1 = P, 2 = S. `path` holds [angle in radians, radius] of the way down. */
export function trace(model, wave, p, keep = false) {
  let D = 0, T = 0; const path = [[0, EARTH]];
  for (let i = 0; i < model.length - 1; i++) {
    const r1 = EARTH - model[i][0], r2 = Math.max(1e-3, EARTH - model[i + 1][0]), v1 = model[i][wave], v2 = model[i + 1][wave]; if (r1 <= r2 + 1e-9) continue;
    if (!(v1 > 0 && v2 > 0)) return { blocked: true, delta: D, time: T, radius: r1, path }; // no such wave below: it ends here
    const B = Math.log(v1 / v2) / Math.log(r1 / r2), k = 1 - B, e1 = r1 / v1, e2 = r2 / v2; if (e1 <= p) return { delta: 2 * D, time: 2 * T, radius: r1, path, mirrored: true };
    const a1 = Math.acos(p / e1), turn = e2 < p, a2 = turn ? 0 : Math.acos(Math.min(1, p / e2)), low = turn ? r1 * (p / e1) ** (1 / k) : r2;
    if (keep) { const n = clamp(Math.ceil((r1 - low) / 40), 2, 60); for (let j = 1; j <= n; j++) { const r = r1 + ((low - r1) * j) / n, e = e1 * (r / r1) ** k; path.push([D + (a1 - Math.acos(Math.min(1, p / e))) / k, r]); } }
    D += (a1 - a2) / k; T += (root(e1 * e1 - p * p) - root(e2 * e2 - p * p) * (turn ? 0 : 1)) / k; if (turn) return { delta: 2 * D, time: 2 * T, radius: low, path };
  }
  if (keep) path.push([Math.PI / 2, 0]); return { delta: Math.PI, time: 2 * T, radius: 0, path }; // straight through the centre (p = 0): out on the far side
}
export const region = (r) => (r > EARTH - CMB ? 'mantle' : r > EARTH - ICB ? 'outer' : 'inner');
/** Travel times: rows [distance in degrees, minutes, region of the deepest point, p] for take-off angles 0.02 to 60 degrees; null where the ray family breaks. */
export function curve(model, wave, n = 1500) {
  const out = [], v0 = model[0][wave]; let old = null;
  for (let i = 0; i <= n; i++) { const p = (EARTH / v0) * Math.sin((0.02 + (59.98 * i) / n) * RAD), t = trace(model, wave, p); if (t.blocked) { out.push(null); old = null; continue; } const where = region(t.radius), far = t.delta / RAD, row = [far > 180 ? 360 - far : far, t.time / 60, where, p]; if (old && (old[2] !== where || Math.abs(old[0] - row[0]) > 3)) out.push(null); out.push(row); old = row; }
  return out;
}
/** Widest stretch of distances between 40 and 180 degrees that no direct ray reaches; null if none is wider than 1 degree. */
export function gap(rows) { const bins = new Uint8Array(1801); let a = null; for (const r of rows) { if (r && a) for (let k = Math.ceil(Math.min(a[0], r[0]) * 10); k <= Math.max(a[0], r[0]) * 10; k++) if (k <= 1800) bins[k] = 1; if (r && r[0] <= 180) bins[Math.round(r[0] * 10)] = 1; a = r; } let best = null, s = null; for (let k = 400; k <= 1801; k++) { const hit = k > 1800 || bins[k]; if (!hit && s === null) s = k; if (hit && s !== null) { if (!best || k - s > best[1] - best[0]) best = [s, k]; s = null; } } return best && best[1] - best[0] > 10 ? [(best[0] - 1) / 10, best[1] / 10] : null; }

/* ── 7.4: first arrivals over layers (metres, seconds) ── */
/** Head waves: [critical distance, intercept, speed] of the wave along the top of layer n, or null when a layer above is as fast. */
export function head(v, h, n) { let ti = 0, xc = 0; for (let i = 0; i < n; i++) { if (v[i] >= v[n]) return null; const s = v[i] / v[n], c = Math.sqrt(1 - s * s); ti += (2 * h[i] * c) / v[i]; xc += (2 * h[i] * s) / c; } return { xc, ti, v: v[n], at: (x) => (x >= xc - 1e-9 ? ti + x / v[n] : Infinity) }; }
export const crossover = (v1, v2, h) => (v2 > v1 ? 2 * h * Math.sqrt((v2 + v1) / (v2 - v1)) : Infinity);
/** Two-layer reading: thickness from the two speeds and the time at which the far line meets the axis. */
export const depthFrom = (v1, v2, ti) => (v2 > v1 ? (ti * v1 * v2) / (2 * Math.sqrt(v2 * v2 - v1 * v1)) : NaN);
/** Tilted boundary at the perpendicular depth d (m) below the left shot, going down to the right by `dip` degrees; spread of length X. Forward = shot at the left, reverse = shot at the right. */
export function tilted(v1, v2, d, dip, X) {
  const ic = Math.asin(v1 / v2), e = dip * RAD, far = d + X * Math.sin(e), side = (depth, sign) => ({ apparent: v1 / Math.sin(ic + sign * e), ti: (2 * depth * Math.cos(ic)) / v1 });
  const F = side(d, 1), R = side(far, -1); return { F, R, far, ends: [F.ti + X / F.apparent, R.ti + X / R.apparent], read: (() => { const a = Math.asin(v1 / F.apparent), b = Math.asin(clamp(v1 / R.apparent, -1, 1)); return { dip: (a - b) / 2 / RAD, v2: v1 / Math.sin((a + b) / 2) }; })() };
}
/** Where the head wave of layer 1 (the middle one) is the first of all: { from, to } in m and its largest lead in s; null if it never is. */
export function leads(v, h) { const A = head(v, h, 1), B = head(v, h, 2); if (!A || !B) return null; const from = A.ti / (1 / v[0] - 1 / v[1]), to = (B.ti - A.ti) / (1 / v[1] - 1 / v[2]), x = B.ti / (1 / v[0] - 1 / v[2]), lead = x / v[0] - A.ti - x / v[1]; return to > from && lead > 0 ? { from, to, lead } : null; }
export const PHONES = 24, GAP = 2.5, STEP = 0.0005, SAMPLES = 280; // a made-up survey: 24 geophones 2.5 m apart, 140 ms at 0.5 ms
/** Synthetic record: direct, reflected and head wave as short trains that start at the ray-theory time, plus smoothed noise. Amplitudes are chosen by us. */
export function record(v1, v2, h, noise) {
  const data = new Float32Array(PHONES * SAMPLES), H = head([v1, v2], [h], 1), R = Math.abs((v2 - v1) / (v2 + v1)), raw = normals(PHONES * SAMPLES, 7);
  const put = (i, t, a) => { for (let j = Math.max(0, Math.ceil(t / STEP)); j < SAMPLES; j++) { const s = j * STEP - t; if (s > 0.03) break; data[i * SAMPLES + j] += a * Math.exp(-s / 0.006) * Math.sin(TAU * 80 * s) * 1.6; } };
  for (let i = 0; i < PHONES; i++) { const x = GAP * (i + 1); put(i, x / v1, 1); put(i, Math.hypot(x, 2 * h) / v1, 0.7 * R); if (H && x >= H.xc) put(i, H.at(x), 0.45); }
  if (noise > 0) for (let i = 0; i < PHONES; i++) for (let j = 1; j < SAMPLES - 1; j++) { const k = i * SAMPLES + j; data[k] += noise * 0.82 * (raw[k - 1] + raw[k] * 1 + raw[k + 1]) * 0.7; }
  return data;
}
/** Machine picks: the first sample beyond four times the noise (0.03 without noise) that stays part of a swing; null if none. Seconds. */
export function autoPicks(data, noise) { const level = Math.max(0.05, 4 * noise), out = []; for (let i = 0; i < PHONES; i++) { let t = null; for (let j = 0; j < SAMPLES - 1; j++) if (Math.abs(data[i * SAMPLES + j]) > level) { t = Math.max(0, j - 1) * STEP; break; } out.push(t); } return out; }
/** Best split of [x, t] (sorted, metres and seconds) into a line through the shot and a free line; `corner` fixes the split. */
export function twoLines(pts, corner = null) {
  let best = null; const tryAt = (xc) => { const a = pts.filter((p) => p[0] <= xc), b = pts.filter((p) => p[0] > xc); if (a.length < 3 || b.length < 3) return; const A = line(a, true), B = line(b); if (!(A.slope > 0 && B.slope > 0)) return; const sse = A.sse + B.sse; if (!best || sse < best.sse) best = { corner: xc, v1: 1 / A.slope, v2: 1 / B.slope, ti: B.start, sse, rms: Math.sqrt(sse / pts.length), near: a.length, far: b.length }; };
  if (corner !== null) tryAt(corner); else for (let i = 2; i < pts.length - 3; i++) tryAt((pts[i][0] + pts[i + 1][0]) / 2);
  if (best) { best.depth = best.v2 > best.v1 && best.ti > 0 ? depthFrom(best.v1, best.v2, best.ti) : NaN; const one = line(pts, true); best.single = Math.sqrt(one.sse / pts.length); best.vOnly = 1 / one.slope; } return best;
}
/** Königssee shot s to one side (+1 right, −1 left): [distance, time in s, position]. */
export function shot(s, side) { const [at, list] = KOENIG.shots[s], x0 = KOENIG.x[at], out = []; for (let i = 0; i < list.length; i += 2) { const d = (KOENIG.x[list[i]] - x0) * side; if (d > 0) out.push([d, list[i + 1] * 1e-5, KOENIG.x[list[i]]]); } return out.sort((a, b) => a[0] - b[0]); }
export const shotAt = (s) => KOENIG.x[KOENIG.shots[s][0]];
/** Time from shot a to the position of shot b, read between the two geophones around it (at most 1 m apart); null if there are none. */
export function between(a, b) { const x = shotAt(b), side = Math.sign(x - shotAt(a)); if (!side) return null; const list = shot(a, side); for (let i = 0; i < list.length; i++) { if (list[i][2] === x) return list[i][1]; const p = list[i], q = list[i + 1]; if (q && (p[2] - x) * (q[2] - x) < 0 && Math.abs(q[2] - p[2]) <= 1) return p[1] + ((q[1] - p[1]) * (x - p[2])) / (q[2] - p[2]); } return null; }
/** Croatia 1909: thickness of the upper layer from the mean delay of the first onsets at 300–1100 km, for a focus at depth z (km) and a speed v2 below; v1 = 5.6 km/s at the focus, from the paper. */
export const V1 = 5.6, FIRST = CROATIA.filter((r) => r[2] !== null && r[1] > 300 && r[1] < 1100).map((r) => [r[1], r[2]]), NEAR = [...CROATIA.filter((r) => r[2] !== null && r[1] < 300).map((r) => [r[1], r[2]]), ...CROATIA.filter((r) => r[3] !== null).map((r) => [r[1], r[3]])];
export function croatia(v2, z, ends = null) {
  const mean = FIRST.reduce((s, [x, t]) => s + t - x / v2, 0) / FIRST.length, start = ends ?? mean, c = Math.sqrt(1 - sq(V1 / v2)), lead = z / V1, way = ((start + lead) * V1) / c, H = (way + z) / 2;
  const direct = (x) => Math.hypot(x, z) / V1 - lead, below = (x) => start + x / v2, tan = V1 / v2 / c, xc = (2 * H - z) * tan; let cross = null; for (let x = 1; x < 1000; x++) if (x >= xc && below(x) < direct(x)) { cross = x; break; }
  return { H, start, direct, below, xc, cross, rms: Math.sqrt(FIRST.reduce((s, [x, t]) => s + sq(t - below(x)), 0) / FIRST.length) };
}

/* ── 7.5: reflections ── */
export const SEA = { v: [1500, 2000, 3000, 4200], h: [450, 500, 690], rho: [1000, 2000, 2300, 2500] }; // a made-up sea floor: m/s, m, kg/m³
export const reflect = (z1, z2) => (z2 - z1) / (z2 + z1);
/** Two-way vertical times, root-mean-square speeds and strengths of the three primaries. */
export const LAYERS = (() => { let t = 0, s = 0, through = 1; const out = []; for (let i = 0; i < 3; i++) { const dt = (2 * SEA.h[i]) / SEA.v[i]; t += dt; s += SEA.v[i] ** 2 * dt; const R = reflect(SEA.v[i] * SEA.rho[i], SEA.v[i + 1] * SEA.rho[i + 1]); out.push({ t0: t, rms: Math.sqrt(s / t), R, strength: R * through, v: SEA.v[i], dt }); through *= 1 - R * R; } return out; })();
/** Exact ray time at offset x (m) of a wave that goes down and up through the layers listed (indices into SEA; an index may come twice). */
export function rayTime(list, x) { const v = list.map((i) => SEA.v[i]), h = list.map((i) => SEA.h[i]), { p } = ray(x / 2, v, h); return 2 * v.reduce((s, c, i) => s + h[i] / (c * Math.sqrt(1 - sq(p * c))), 0); }
/** The same for primary n (1–3). */
export const echo = (n, x) => rayTime([0, 1, 2].slice(0, n), x);
export const nmo = (t0, x, V) => Math.sqrt(t0 * t0 + sq(x / V));
export const DT = 0.004, NT = 525, TRACES = 80, DX = 25, FREQ = 25, STRETCH = 1.5; // 2.1 s at 4 ms; offsets 25–2000 m; Ricker pulse of 25 Hz; samples stretched more than 1.5 times are left out
export const ricker = (t, f = FREQ) => { const q = sq(Math.PI * f * t); return (1 - 2 * q) * Math.exp(-q); };
/** The waves of the gather: three echoes, and the three strongest false ones made by the water (its surface turns the pulse over at every bounce). `rms` is the speed that flattens them near the shot. */
export const EVENTS = (() => { const [A, B] = LAYERS, w = A.t0; return [...LAYERS.map((L, i) => ({ name: `echo ${i + 1}`, t0: L.t0, a: L.strength, rms: L.rms, at: (x) => echo(i + 1, x) })),
  { name: 'first sea-floor multiple', trips: 'one more trip through the water', t0: 2 * w, a: -(A.R ** 2), rms: SEA.v[0], at: (x) => nmo(2 * w, x, SEA.v[0]) }, { name: 'second sea-floor multiple', trips: 'two more trips through the water', t0: 3 * w, a: A.R ** 3, rms: SEA.v[0], at: (x) => nmo(3 * w, x, SEA.v[0]) },
  { name: 'mixed multiple', trips: 'one trip through the water and one down to the second boundary', t0: w + B.t0, a: -2 * A.R * B.strength, rms: Math.sqrt((w * A.rms ** 2 + B.t0 * B.rms ** 2) / (w + B.t0)), at: (x) => rayTime([0, 0, 1], x) }]; })();
/** How far from flat an event is after correction with V: spread in s over the traces that are kept, positive when the far ones come late (V too high). */
export function bend(e, V) { let lo = 0, hi = 0, last = 0; for (let i = 1; i <= TRACES; i++) { const t = nmo(e.t0, i * DX, V); if (t > STRETCH * e.t0) break; last = e.at(i * DX) - t; lo = Math.min(lo, last); hi = Math.max(hi, last); } return (last < 0 ? -1 : 1) * (hi - lo); }
export const FLAT = 0.01, NEARLY = 0.02; // a quarter and a half of the period of a 25 Hz pulse
export function gather(noise, multiples = true) {
  const d = new Float32Array(TRACES * NT), z = noise > 0 ? normals(TRACES * NT, 11) : null;
  for (const e of multiples ? EVENTS : EVENTS.slice(0, 3)) for (let i = 0; i < TRACES; i++) { const t = e.at(DX * (i + 1)); for (let j = Math.max(0, Math.floor((t - 0.05) / DT)); j <= Math.min(NT - 1, (t + 0.05) / DT); j++) d[i * NT + j] += e.a * ricker(j * DT - t); }
  if (z) for (let k = 0; k < d.length; k++) d[k] += noise * z[k]; return d;
}
const sample = (d, i, t) => { const q = t / DT, j = q | 0; return q < 0 || j >= NT - 1 ? NaN : d[i * NT + j] * (1 - q + j) + d[i * NT + j + 1] * (q - j); };
/** Moveout correction with one speed V for all times; NaN where muted. Also the stack (mean of what is left). */
export function correct(d, V) { const out = new Float32Array(d.length).fill(NaN), stack = new Float32Array(NT); for (let j = 1; j < NT; j++) { const t0 = j * DT; let s = 0, n = 0; for (let i = 0; i < TRACES; i++) { const t = nmo(t0, DX * (i + 1), V); if (t > STRETCH * t0) break; const a = sample(d, i, t); if (a === a) { out[i * NT + j] = a; s += a; n++; } } stack[j] = n ? s / n : 0; } return { out, stack }; }
export const SCAN = { v0: 1300, dv: 40, nv: 51, t0: 0.4, dt: 0.012, nt: 118 }; // 1300–3300 m/s, 0.4–1.8 s; every second trace is enough
/** Semblance: energy of the sum over the sum of energies in a window of 28 ms; 1 = all traces alike. */
export function semblance(d, t0, V) { let a = 0, b = 0, n = 0, m = 0; for (let i = 0; i < TRACES; i++) if (nmo(t0, DX * (i + 1), V) <= STRETCH * t0) n = i + 1; if (n < 5) return 0; for (let k = -3; k <= 3; k++) { let s = 0; for (let i = 0; i < n; i += 2) { const q = sample(d, i, nmo(t0, DX * (i + 1), V) + k * DT); if (q === q) { s += q; b += q * q; if (!k) m++; } } a += s * s; } return b > 0 && m > 2 ? Math.min(1, a / (m * b)) : 0; }
export function scan(d) { const out = new Float32Array(SCAN.nv * SCAN.nt); for (let i = 0; i < SCAN.nt; i++) for (let j = 0; j < SCAN.nv; j++) out[i * SCAN.nv + j] = semblance(d, SCAN.t0 + i * SCAN.dt, SCAN.v0 + j * SCAN.dv); return out; }
/** Layer speeds from picks [t0, V] by Dix's formula; NaN where the square is negative. */
export function dix(picks) { let t = 0, s = 0; return picks.map(([t0, V]) => { const q = (V * V * t0 - s) / (t0 - t), r = { from: t, to: t0, v: q > 0 ? Math.sqrt(q) : NaN }; t = t0; s = V * V * t0; return r; }); }
/** Gain in signal to noise from averaging N traces whose noise has the correlation rho between any two. */
export const gain = (N, rho) => Math.sqrt(N / (1 + (N - 1) * rho));
export const DRAWS = 64, LONG = 525;
let bank = null; export const noiseBank = () => (bank ??= { own: normals(DRAWS * LONG, 23), shared: normals(LONG, 24) });
/** Mean of the first N noise traces (unit size, correlation rho). */
export function meanNoise(N, rho) { const { own, shared } = noiseBank(), a = Math.sqrt(1 - rho) / N, b = Math.sqrt(rho), out = new Float32Array(LONG); for (let i = 0; i < N; i++) for (let j = 0; j < LONG; j++) out[j] += a * own[i * LONG + j]; for (let j = 0; j < LONG; j++) out[j] += b * shared[j]; return out; }
export const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
/** One layer between two rocks: Z above, layer, below; strengths of the echoes from its top and bottom and their delay. `at` also adds the bounces inside the layer, each weaker by −a·b and later by one delay. */
export const ABOVE = { v: 2000, rho: 2100 }, BELOW = { v: 2600, rho: 2250 }, TOP = 500;
export function sandwich(v, rho, thick) { const z = [ABOVE.v * ABOVE.rho, v * rho, BELOW.v * BELOW.rho], a = reflect(z[0], z[1]), b = reflect(z[1], z[2]), t = (2 * TOP) / ABOVE.v, delay = (2 * thick) / v, second = b * (1 - a * a); return { z, a, b, t, delay, second, at: (s) => { let y = a * ricker(s - t), k = second; for (let i = 1; i <= 12; i++, k *= -a * b) y += k * ricker(s - t - i * delay); return y; } }; }
let shades = null; /** Kentland sections as grey levels 0–63. */
export function kentland() { if (!shades) { const code = new Uint8Array(128); [...KENTLAND_CODE].forEach((c, i) => { code[c.charCodeAt(0)] = i; }); const read = (s) => Uint8Array.from(s, (c) => code[c.charCodeAt(0)]); shades = { stack: read(KENTLAND.stack), migrated: read(KENTLAND.migrated) }; } return shades; }
