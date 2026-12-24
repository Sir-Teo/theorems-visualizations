// Models for EM 8.9–8.12: moments with coupling and stray field, stripes in a plate, loops and Steinmetz's fit, a ring with a gap, the cylinder magnet and its twin coil.
import { MU0, TAU, simpson, loop } from './ch07d.model.shared.js';
export { MU0, TAU, simpson, loop };

/* ── 8.9 and 8.10 ── up/down moments on an L × L square grid whose edges are joined. Energies in units of the coupling J.
   E = −J Σ s s' (neighbours) + (g/2) Σ s s'/r³ (every pair, with periodic images) − Σ (H + r_i) s. The moments stand across the plane, so parallel ones repel. */
/** Strength of the 1/r³ sum between two sites (dx, dy) apart, with all periodic images: a direct sum over a disc, the rest by an integral. */
export function dipoleTable(L, reach = 6) {
  const T = new Float64Array(L * L), R = reach * L, tail = TAU / R / (L * L); // ∫ from R to ∞ of 2πr dr / r³ / L²
  for (let y = 0; y <= L / 2; y++) for (let x = 0; x <= y; x++) { let s = 0; for (let j = -reach - 1; j <= reach + 1; j++) for (let i = -reach - 1; i <= reach + 1; i++) { const u = x + i * L, w = y + j * L, q = u * u + w * w; if (q > 0 && q <= R * R) s += 1 / (q * Math.sqrt(q)); } s += tail; for (const [a, b] of [[x, y], [y, x]]) for (const p of [a, (L - a) % L]) for (const q of [b, (L - b) % L]) T[q * L + p] = s; }
  return T;
}
const tables = new Map(); const kernel = (L) => { if (!tables.has(L)) tables.set(L, dipoleTable(L)); return tables.get(L); };
/** A grid with its local fields h_i = J Σ s + (−g) Σ s/r³ kept up to date. */
export class Grid {
  constructor(L, g, spins) { this.L = L; this.g = g; this.K = kernel(L); this.s = Int8Array.from(spins); const n = L * L; this.h = new Float64Array(n); this.W = new Float64Array(4 * n); // the kernel twice in each direction, so that no index wraps
    for (let y = 0; y < 2 * L; y++) for (let x = 0; x < 2 * L; x++) this.W[y * 2 * L + x] = -g * this.K[(y % L) * L + (x % L)]; this.W[0] = this.W[L] = this.W[2 * L * L] = this.W[2 * L * L + L] = 0;
    for (const [x, y] of [[1, 0], [L - 1, 0], [0, 1], [0, L - 1]]) for (const a of [0, L]) for (const b of [0, L]) this.W[(y + b) * 2 * L + x + a] += 1; for (let i = 0; i < n; i++) this.add(i, this.s[i]); }
  /** Change of all local fields if moment i grows by c. */
  add(i, c) { const { L, W, h } = this, x = i % L, y = (i - x) / L; for (let b = 0, k = 0; b < L; b++) { let o = (b - y + L) * 2 * L + L - x; for (let a = 0; a < L; a++) h[k++] += c * W[o++]; } }
  flip(i) { this.s[i] = -this.s[i]; this.add(i, 2 * this.s[i]); }
  /** Energy without outer field and pinning: −½ Σ h s, less the constant self-term of the periodic images. */
  energy() { let e = 0; for (let i = 0; i < this.s.length; i++) e -= 0.5 * this.h[i] * this.s[i]; return e; }
  sum() { let m = 0; for (const q of this.s) m += q; return m; }
}
/** Mean length of a run of equal moments along rows and columns; Infinity if there is no wall at all. */
export function runLength(s, L) { let cut = 0; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const q = s[y * L + x]; if (q !== s[y * L + ((x + 1) % L)]) cut++; if (q !== s[((y + 1) % L) * L + x]) cut++; } return cut ? (2 * L * L) / cut : Infinity; }
/** Energy per moment of straight stripes of width w, less that of one uniform domain, on an endless grid. */
export function stripeGain(w, g, reach = 4000) {
  // a column of moments acts on a site a columns away with Σ_y 1/(a² + y²)^{3/2}; for a ≥ 6 this is 2/a² to better than 1e-12
  const col = (a) => { if (a >= 6) return 2 / (a * a); let s = 1 / a ** 3; for (let y = 1; y <= 3000; y++) s += 2 / (a * a + y * y) ** 1.5; return s + 1 / 3000.5 ** 2; };
  let e = 0; const N = Math.max(reach, 60 * w), c = Array.from({ length: 6 }, (_, a) => (a ? col(a) : 0));
  for (let a = 1; a <= N; a++) { const p = a % (2 * w), t = p <= w ? 1 - (2 * p) / w : (2 * p) / w - 3; e += (t - 1) * (a < 6 ? c[a] : 2 / (a * a)); } // t = mean of s(x)s(x+a) over the stripes
  e -= 2 / (N + 0.5); return 2 / w + g * e; // walls cost 2J per cut bond, one per w sites; the pair sum counts each column pair once
}
/** Heat-bath run from a random start. Returns the grid after each listed number of sweeps. */
export function quench({ L, g, T, times, random }) {
  const n = L * L, G = new Grid(L, g, Array.from({ length: n }, () => (random() < 0.5 ? 1 : -1))), out = [Int8Array.from(G.s)]; let done = 0;
  for (const t of times.slice(1)) { for (; done < t; done++) for (let k = 0; k < n; k++) { const i = Math.floor(random() * n), up = random() < 1 / (1 + Math.exp((-2 * G.h[i]) / T)); if (up !== G.s[i] > 0) G.flip(i); } out.push(Int8Array.from(G.s)); }
  return out;
}
/** Slow drive without thermal kicks: the field goes from one turning point to the next. Only when a moment has become unstable does the field wait, while the most unstable moment turns, one after the other, until all are at rest.
    Each jump is one event: { H, turned (number of flips), m (sum of moments after it), heat, list (sites in order) }. A flip releases the energy −2 s (h + r + H) ≥ 0 as heat. */
export function drive(G, r, turns, H0 = 0) {
  const { s, h, W, L } = G, n = s.length, f = new Float64Array(n), z = Float64Array.from(s), legs = []; let H = H0, m = G.sum(); for (let i = 0; i < n; i++) f[i] = h[i] + r[i]; // f: field on each site from the others and the pinning; z: the moments as plain numbers, which is faster
  let k = -1, push = 0; const scan = () => { k = -1; push = 1e-9; for (let i = 0; i < n; i++) { const a = -z[i] * (f[i] + H); if (a > push) { push = a; k = i; } } };
  const turn = () => { const x = k % L, y = (k - x) / L, c = -2 * z[k]; z[k] = -z[k]; m += c; let at = -1, most = 1e-9; const w = L - x, field = H; for (let b = 0, i = 0; b < L; b++) { let o = (b - y + L) * 2 * L + w; for (const end = i + L; i < end; i++, o++) { const v = f[i] + c * W[o], q = -z[i] * (v + field); f[i] = v; if (q > most) { most = q; at = i; } } } k = at; push = most; };
  for (const end of turns) {
    const up = end >= H, events = [], from = H, jump = (site) => { const e = { H, turned: 0, m, heat: 0, list: [] }; if (site >= 0) { k = site; push = 0; } else scan(); while (k >= 0) { if (e.turned > 50 * n) throw new Error('no rest'); e.heat += 2 * push; e.list.push(k); e.turned++; turn(); } if (e.turned) { e.m = m; events.push(e); } };
    jump(-1);
    for (;;) { let next = Infinity, site = -1; if (up) { for (let i = 0; i < n; i++) if (z[i] < 0 && -f[i] < next) { next = -f[i]; site = i; } } else { for (let i = 0; i < n; i++) if (z[i] > 0 && f[i] < next) { next = f[i]; site = i; } next = -next; } if (site < 0 || (up ? next > end : next < end)) break; H = up ? Math.max(H, next) : Math.min(H, next); jump(site); }
    H = end; legs.push({ from, to: end, events, m });
  }
  for (let i = 0; i < n; i++) { h[i] = f[i] - r[i]; s[i] = z[i]; } return legs;
}
/** Seeded generator (mulberry32), so that the page, the stored runs and the tests use the same numbers. */
export const seeded = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Random pinning fields: normal with standard deviation p. */
export const pinning = (n, p, random) => Float64Array.from({ length: n }, () => p * Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random()));
let resting; /** A copy of the grid with the moments `start`; its fields are worked out only once. */
const rested = (L, g, start) => { if (resting?.start !== start || resting.G.L !== L || resting.G.g !== g) resting = { start, G: new Grid(L, g, start) }; const { G } = resting; return Object.assign(Object.create(Grid.prototype), G, { s: G.s.slice(), h: G.h.slice() }); };
/** One setting of the cycled grid: from the resting pattern up to +top, then cycles −top, +top. until(c) computes as many cycles as are asked for and returns the list; it ends early once a cycle has brought every moment back. */
export function cycled({ L, g, start, r, top }) {
  const G = rested(L, g, start), n = L * L, list = []; drive(G, r, [0]); const m0 = G.sum() / n, stored = () => { let e = G.energy(); for (let i = 0; i < n; i++) e -= r[i] * G.s[i]; return e / n; }, [virgin] = drive(G, r, [top], 0);
  const next = () => { const before = Int8Array.from(G.s), u0 = stored(), start0 = G.sum(), legs = drive(G, r, [-top, top], top); let m = start0, work = 0, heat = 0, moved = 0; const path = [{ H: top, m: m / n, work, heat }];
    legs.forEach((leg, k) => { for (const e of leg.events) { path.push({ H: e.H, m: m / n, work, heat }); work += (e.H * (e.m - m)) / n; heat += e.heat / n; m = e.m; path.push({ H: e.H, m: m / n, work, heat, list: e.list }); } path.push({ H: k ? top : -top, m: m / n, work, heat }); });
    for (let i = 0; i < n; i++) moved += before[i] !== G.s[i]; list.push({ before, path, work, heat, kept: stored() - u0, moved }); };
  return { m0, virgin, until: (c) => { while (list.length < c && list.at(-1)?.moved !== 0) next(); return list; } };
}

/* ── 8.10 ── */
/** Work ∮ H dJ done along a closed list of points [H in A/m, J in T], running total in J/m³ (trapezium rule); the last entry closes the loop. */
export function workAlong(P) { const out = [0]; for (let i = 1; i <= P.length; i++) { const a = P[i - 1], b = P[i % P.length]; out.push(out[i - 1] + ((a[0] + b[0]) / 2) * (b[1] - a[1])); } return out; }
/** Where a closed loop crosses H = 0 (gives the remanence) and J = 0 (gives the coercive field): mean size of the crossings. */
export function crossings(P) { const at = (k) => { const v = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if (a[k] <= 0 !== b[k] <= 0) v.push(Math.abs(a[1 - k] + ((0 - a[k]) / (b[k] - a[k])) * (b[1 - k] - a[1 - k]))); } return v.reduce((x, y) => x + y, 0) / v.length; }; return { Jr: at(0), Hc: at(1) }; }
/** Best factor for a fixed power n, and the free fit; both by least squares in the logarithms. miss = root of the mean square of ln(measured/law). */
export function power(points, n) { const x = points.map((p) => Math.log(p[0])), y = points.map((p) => Math.log(p[1])), N = x.length, mx = x.reduce((a, b) => a + b, 0) / N, my = y.reduce((a, b) => a + b, 0) / N; let sxy = 0, sxx = 0; for (let i = 0; i < N; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; } const k = n ?? sxy / sxx, c = Math.exp(my - k * mx), miss = Math.sqrt(x.reduce((s, q, i) => s + (y[i] - Math.log(c) - k * q) ** 2, 0) / N); return { n: k, c, miss, at: (b) => c * b ** k }; }

/* ── 8.11 ── ring of iron with a gap; SI units */
export const RING = { l: 0.5, side: 0.02 }; // length of the middle line of the whole ring (m); side of the square pole faces (m)
export const OERSTED = 1000 / (4 * Math.PI); // A/m; 1 gauss = 1e-4 T
/** Iron curve from a table of [H in Oe, B in gauss], straight between the points and from the origin to the first one. */
export function iron(table) {
  const H = [0, ...table.map((p) => p[0] * OERSTED)], B = [0, ...table.map((p) => p[1] * 1e-4)], n = B.length, find = (X, x) => { let i = 1; while (i < n - 1 && X[i] < x) i++; return i; }, read = (X, Y) => (x) => { const i = find(X, x); return Y[i - 1] + ((x - X[i - 1]) / (X[i] - X[i - 1])) * (Y[i] - Y[i - 1]); };
  return { H: read(B, H), B: read(H, B), Hmax: H[n - 1], Bmax: B[n - 1], points: H.map((h, i) => [h, B[i]]) };
}
/** Solves NI = H l_iron + n B g/µ0 for the field B in the gap. share: part of the full section left in the iron; fringe: the flux is spread over (side + g)² instead of side²; gaps: number of equal gaps. */
export function ring(I, { NI, g, share = 1, fringe = false, gaps = 1 }) {
  const { l, side } = RING, len = l - gaps * g, area = fringe ? (side + g) ** 2 / side ** 2 : 1, k = area / share, f = (B) => I.H(B * k) * len + (gaps * B * g) / MU0 - NI; let a = 0, b = I.Bmax / k; if (f(b) < 0) return null;
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } const B = (a + b) / 2, H = I.H(B * k);
  return { B, Biron: B * k, Hiron: H, dropIron: H * len, dropGap: (gaps * B * g) / MU0, k, len, flux: B * area * side * side, mu: H ? (B * k) / (MU0 * H) : NaN };
}
/** Pull on the keeper of a horseshoe with two faces of the full section, gaps of width g: 2 · B²A/2µ0, without fringing. */
export const pullOf = (B) => (B * B * RING.side ** 2) / MU0;
/** Ampere-turns needed for a pull F at the gap g, or null if the iron table ends before. */
export function needed(I, F, g) { const B = Math.sqrt((F * MU0) / RING.side ** 2); return B > I.Bmax ? null : I.H(B) * (RING.l - 2 * g) + (2 * B * g) / MU0; }
/* The edge of a gap between two thick blocks of very permeable iron (flat problem, exact by a conformal map). Lengths in units of the gap; x > 0 lies between the faces, y = 0 is the middle plane.
   t runs over the upper half plane: z = i c [2√(t−1) − 2 atan √(t−1)] + i/2, c = 1/2π; field between the faces far from the edge = 1. */
const C1 = 1 / TAU;
/** Middle plane: place x and field B/B0 = 1/q for the parameter q > 1. */
export const edgeX = (q) => C1 * (Math.log((q + 1) / (q - 1)) - 2 * q);
/** Field on the middle plane at x (in gaps; negative = outside). */
export function edgeB(x) { if (x > 3) return 1; let a = 1 + 1e-9, b = Math.max(3, 4 - 4 * x); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (edgeX(m) > x) a = m; else b = m; } return 2 / (a + b); }
const Q0 = 1.1996786402577338; // root of ln((q+1)/(q−1)) = 2q: the value of q at the point just under the edge
/** Flux through the middle plane outside the edge, out to `reach` gaps, less what is missing between the faces; in units of B0 × gap, for each edge. */
export function edgeFlux(reach) { const q = 1 / edgeB(-reach); return C1 * (Math.log((q * q - 1) / (Q0 * Q0 - 1)) - 2 * (Q0 - 1 - Math.log((Q0 + 1) / 2))); }
/** A field line: points for a fixed |t| = e^s, from the middle plane up to the iron. */
export function edgeLine(s, n = 24) { const R = Math.exp(s), out = []; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n), tx = R * Math.cos(a), ty = R * Math.sin(a) + (i === n || i === 0 ? 1e-12 : 0); // √(t−1) in the upper right quarter
    const u = tx - 1, r = Math.hypot(u, ty), p = Math.sqrt((r + u) / 2), q = ty >= 0 ? Math.sqrt((r - u) / 2) : -Math.sqrt((r - u) / 2); // w = p + i q
    // atan w = (i/2)[ln(1 − i w) − ln(1 + i w)]
    const l1 = [Math.log(Math.hypot(1 + q, p)), Math.atan2(-p, 1 + q)], l2 = [Math.log(Math.hypot(1 - q, p)), Math.atan2(p, 1 - q)], at = [-(l1[1] - l2[1]) / 2, (l1[0] - l2[0]) / 2]; out.push([-2 * C1 * (q - at[1]), 2 * C1 * (p - at[0]) + 0.5]); } return out; }

/* ── 8.12 ── cylinder of radius 1 along z, magnetised along +z with M = 1, faces at z = ±L/2. B in units of µ0 M, H in units of M. */
/** Bulirsch's complete elliptic integral cel(kc, p, c, s) for p > 0, as printed by Derby and Olbert. */
export function cel(kc, p, c, s) { let k = Math.abs(kc), em = 1, pp = Math.sqrt(p), cc = c, ss = s / pp, f = cc, g = k / pp, kk = k; cc += ss / pp; ss = 2 * (ss + f * g); pp += g; g = em; em += k; while (Math.abs(g - k) > g * 1e-8) { k = 2 * Math.sqrt(kk); kk = k * em; f = cc; cc += ss / pp; g = kk / pp; ss = 2 * (ss + f * g); pp += g; g = em; em += k; } return ((Math.PI / 2) * (ss + cc * em)) / (em * (em + pp)); }
/** Exact field [B_r, B_z] of the current sheet with n I = 1, which is also B of the magnet. */
export function sheetB(r, z, L) { const g = (1 - r) / (1 + r); let br = 0, bz = 0; for (const [q, w] of [[z + L / 2, 1], [z - L / 2, -1]]) { const root = Math.hypot(q, 1 + r), kc = Math.max(1e-9, Math.hypot(q, 1 - r) / root); br += (w / root) * cel(kc, 1, 1, -1); bz += (w * (q / root) * cel(kc, Math.max(g * g, 1e-18), 1, g)) / (1 + r); } return [br / Math.PI, bz / Math.PI]; }
export const axisB = (z, L) => 0.5 * ((z + L / 2) / Math.hypot(1, z + L / 2) - (z - L / 2) / Math.hypot(1, z - L / 2));
export const within = (r, z, L) => r < 1 && Math.abs(z) < L / 2;
export const magnetH = (r, z, L) => { const [a, b] = sheetB(r, z, L); return [a, within(r, z, L) ? b - 1 : b]; };
/** Flux of B through a disc of radius r at the height z, divided by 2π µ0 M: r A. The sum over the winding is split at the height z and its steps are made finer there, because the ring nearest to the point counts most. */
export function flux(r, z, L) { if (r <= 0) return 0; const q = Math.min(L / 2, Math.max(-L / 2, z)); let s = 0; for (const e of [-L / 2, L / 2]) { const w = e - q; if (Math.abs(w) > 1e-12) s += Math.abs(w) * simpson((u) => (u ? 3 * u * u * loop(r, z - q - w * u ** 3)[2] : 0), 0, 1, 24 + 2 * Math.ceil(3 * Math.abs(w))); } return r * s; }
/** Follows a field from p = [r, z] in steps of the length step(q); stops where stop(p) says so, and puts the last point on that border by halving. */
export function follow(F, p, step, stop, max = 4000) { const out = [p]; const go = (q, h) => { const d = (u) => { const f = F(Math.abs(u[0]), u[1]), m = Math.hypot(...f) || 1; return [f[0] / m, f[1] / m]; }, a = d(q), b = d([q[0] + (h * a[0]) / 2, q[1] + (h * a[1]) / 2]); return [q[0] + h * b[0], q[1] + h * b[1]]; };
  for (let i = 0; i < max; i++) { const q = out[out.length - 1], h = step(q), n = go(q, h); if (stop(n)) { let a = 0, b = h; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; if (stop(go(q, m))) b = m; else a = m; } out.push(go(q, a)); break; } out.push(n); } return out; }
const bisect = (f, a, b) => { const up = f(b) > f(a); for (let i = 0; i < 34; i++) { const m = (a + b) / 2; if (f(m) > 0 === up) b = m; else a = m; } return (a + b) / 2; };
/** Field lines of the upper right quarter (r ≥ 0, z ≥ 0), equal flux between neighbours: `count` lines pass between the axis and radius 1 for a field of size µ0 M.
    out: the part outside the cylinder (the same for B, H and the coil); inB and inH: the parts inside. The other quarters are mirror images. */
export function lines(L, count, box) {
  const half = L / 2, d = 0.5 / count, wall = 1 - 1e-6, face = half - 1e-9, B = (r, z) => sheetB(r, z, L), top = flux(wall, half, L), mid = flux(wall, 0, L), far = Math.min(0.05, L / 40), step = (q) => Math.min(far, Math.max(0.004, 0.15 * Math.hypot(q[0] - 1, q[1] - half))), res = { out: [], inB: [], inH: [] };
  const gone = (p) => p[0] > box[0] || p[1] > box[1] || p[1] < 0;
  for (let k = 1; k * d < mid; k++) { const c = k * d, r0 = bisect((r) => flux(r, 0, L) - c, 0, wall), inside = follow(B, [r0, 0], step, (p) => p[0] >= wall || p[1] >= half); res.inB.push(inside); const e = inside.at(-1); res.out.push(follow(B, e[0] >= wall - 1e-4 && e[1] < half - 1e-6 ? [1 + 1e-6, e[1]] : [e[0], half + 1e-6], step, gone)); }
  const seen = (r) => r * r / 2 - flux(r, half, L), H = (r, z) => { const [a, b] = sheetB(r, Math.min(z, face), L); return [a, b - 1]; }, total = 0.5 - top; // flux that runs back into the magnet from the face
  for (let k = count - 1; k >= 0; k--) { const want = 0.5 - k * d; if (want >= total) break; const r = bisect((q) => seen(q) - want, 0, wall); res.inH.push(follow(H, [r, face], (q) => step(q) / 2, (p) => p[0] >= wall || p[1] <= 0)); }
  return res;
}
/** N equal thin rings at even spacing on the length L with the same total current as the sheet: [B_r, B_z]. */
export function ringsB(N, r, z, L) { let a = 0, b = 0; for (let i = 0; i < N; i++) { const q = loop(r, z - (-L / 2 + ((i + 0.5) * L) / N)); a += q[1]; b += q[0]; } return [(a * L) / N, (b * L) / N]; }
/** Largest difference between N rings and the sheet on a rounded wrapping at the distance s from the cylinder, as a share of the sheet's field there. */
export function worst(N, L, s, n = 60) { let w = 0; const half = L / 2, parts = [half, (Math.PI / 2) * s, 1], sum = parts[0] + parts[1] + parts[2]; for (let i = 0; i <= n; i++) { let u = (i / n) * sum, r, z; if (u <= parts[0]) { r = 1 + s; z = u; } else if ((u -= parts[0]) <= parts[1]) { r = 1 + s * Math.cos(u / s); z = half + s * Math.sin(u / s); } else { r = 1 - (u - parts[1]); z = half + s; } r = Math.max(0, r); const a = ringsB(N, r, z, L), b = sheetB(r, z, L); w = Math.max(w, Math.hypot(a[0] - b[0], a[1] - b[1]) / Math.hypot(...b)); } return w; }
/* ── 8.9 ── stripes of width d in a plate of thickness h, moments across the plate: energies per area of the plate in J/m² (SI) */
export const FESN = { Ms: 566e3, A: 14e-12, K: 30e3 }; // Fe3Sn2, values that the authors of arXiv:2106.08791 fitted with their simulation
export const WALL = 4 * Math.sqrt(FESN.A * FESN.K); // 4√(AK), wall energy of the textbook wall
export const PRESS = MU0 * FESN.Ms ** 2; // µ0 Ms², J/m³
/** Stray-field energy: exact Fourier sum for a square wave of ±Ms on both faces, their interaction included. */
export function strayPlate(d, h) { const x = (Math.PI * h) / d, q = Math.exp(-2 * x); let e = Math.exp(-x), s = 0; for (let n = 1; n < 1500; n += 2) { s += (1 - e) / (n * n * n); e *= q; } return ((4 * PRESS * d) / Math.PI ** 3) * s; }
export const plateEnergy = (d, h, sigma) => strayPlate(d, h) + (sigma * h) / d;
export const kittel = (h, sigma) => Math.sqrt((sigma * h) / (0.13569 * PRESS));
/** Width of least energy, by golden section in ln d; limit: the end of the search. */
export function bestWidth(h, sigma, limit = 1e-3) { let a = Math.log(1e-9), b = Math.log(limit); const q = (Math.sqrt(5) - 1) / 2, f = (u) => plateEnergy(Math.exp(u), h, sigma); for (let i = 0; i < 50; i++) { const c = b - q * (b - a), d = a + q * (b - a); if (f(c) < f(d)) b = d; else a = c; } return Math.exp((a + b) / 2); }
