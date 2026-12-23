// REL 7.1–7.5: exact formulas for charts, metrics, connections and parallel transport. Signature (+,−,−,−) in spacetime, positive metric on plain surfaces.
// Units of the Schwarzschild parts: G = c = 1 and M = 1, so lengths and times are multiples of M.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const add3 = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
export const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit3 = (a) => { const n = Math.hypot(...a); return a.map((x) => x / n); };
export const simpson = (f, a, b, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

/* SI: length and time of one solar mass, from the nominal GM of the Sun (1.3271244e20 m³/s²). */
export const C = 299792458, GMSUN = 1.3271244e20, MSUN = { metre: GMSUN / C ** 2, second: GMSUN / C ** 3 };

/* ── Schwarzschild spacetime, radial part, in three charts with the same r. Each chart's time is t + shift(r). ── */
export const f = (r) => 1 - 2 / r;
export const CHARTS = {
  S: { name: 'Schwarzschild', time: 't', shift: () => 0, slope: () => 0, g: (r) => [f(r), 0, -1 / f(r)], dg: (r) => [2 / r ** 2, 0, 2 / (r * f(r)) ** 2] },
  EF: { name: 'Eddington–Finkelstein', time: 'v', shift: (r) => r + 2 * Math.log(Math.abs(r / 2 - 1)), slope: (r) => 1 / f(r), g: (r) => [f(r), -1, 0], dg: (r) => [2 / r ** 2, 0, 0] },
  PG: { name: 'Painlevé–Gullstrand', time: 'T', shift: (r) => { const u = Math.sqrt(r / 2); return 4 * u + 2 * Math.log(Math.abs((u - 1) / (u + 1))); }, slope: (r) => Math.sqrt(2 / r) / f(r), g: (r) => [f(r), -Math.sqrt(2 / r), -1], dg: (r) => [2 / r ** 2, Math.sqrt(2 / r) / (2 * r), 0] },
};
/** Christoffel symbols of a metric [g00, g01, g11] that depends on r only: G[a][b][c], index 0 = time, 1 = r. */
export function gamma2(g, d) {
  const [a, b, c] = g, det = a * c - b * b, inv = [[c / det, -b / det], [-b / det, a / det]], D = [[d[0], d[1]], [d[1], d[2]]];
  const low = (e, i, j) => 0.5 * ((i === 1 ? D[e][j] : 0) + (j === 1 ? D[e][i] : 0) - (e === 1 ? D[i][j] : 0));
  return [0, 1].map((s) => [0, 1].map((i) => [0, 1].map((j) => inv[s][0] * low(0, i, j) + inv[s][1] * low(1, i, j))));
}
/** A body falling from rest far away: r and both time coordinates after own time tau since r = START. T = t = 0 there. */
export const START = 8, FALL = (2 / 3) * START ** 1.5 / Math.SQRT2, CROSS = FALL - 4 / 3;
export function rain(tau) {
  const r = (1.5 * Math.SQRT2 * (FALL - tau)) ** (2 / 3);
  return { r, T: tau, t: r > 2 ? tau - CHARTS.PG.shift(r) + CHARTS.PG.shift(START) : null, tide: 2 / r ** 3, kretschmann: 48 / r ** 6 };
}
/** Radial light sent from r0 > 2, in Schwarzschild's t: [r, t] after 0…dt, dir = 1 out, −1 in. Along it r + 2 ln(r/2 − 1) changes by ±t, so r = 2 is never reached. */
export function raysS(r0, dir, dt, n = 40) {
  const star = (x) => 2 + 2 * Math.exp(x) + 2 * x, x0 = Math.log(r0 / 2 - 1), end = star(x0); // x = ln(r/2 − 1)
  return Array.from({ length: n + 1 }, (_, i) => { const t = (dt * i) / n, want = end + dir * t; let a = x0 - t / 2 - 1, b = x0 + t / 2 + 1; for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (star(m) < want) a = m; else b = m; } return [2 + 2 * Math.exp((a + b) / 2), t]; });
}
/** The same light in Painlevé–Gullstrand time: dr/dT = ±1 − √(2/r), stepped in y = r^1.5, which stays regular down to r = 0, where the ray ends. */
export function raysPG(r0, dir, dT, n = 200) {
  const F = (y) => 1.5 * (dir * Math.cbrt(Math.max(0, y)) - Math.SQRT2), h = dT / n, rows = [[r0, 0]]; let y = r0 ** 1.5;
  for (let i = 1; i <= n; i++) { const a = F(y), b = F(y + (h / 2) * a), c = F(y + (h / 2) * b), d = F(y + h * c), next = y + (h / 6) * (a + 2 * b + 2 * c + d); if (next <= 0) { rows.push([0, (i - 1 + y / (y - next)) * h]); break; } y = next; rows.push([y ** (2 / 3), i * h]); }
  return rows;
}
/** Tidal stretch in m/s² per metre for a mass of m Suns, at r in units of M. */
export const tideSI = (r, m) => (2 * C * C) / (r ** 3 * (m * MSUN.metre) ** 2);

/** One step of a path with rates dt/ds, dr/ds, written in a chart: the three products that add up to ds². wrong = keep the Schwarzschild components in every chart. */
export function step(chart, r, dt, dr, wrong = false) {
  const K = CHARTS[chart], d0 = dt + K.slope(r) * dr, g = (wrong ? CHARTS.S : K).g(r), terms = [g[0] * d0 * d0, 2 * g[1] * d0 * dr, g[2] * dr * dr];
  return { d0, dr, g, terms, sum: terms[0] + terms[1] + terms[2] };
}
/** Straight path in (t, r) from (0, r0) to (T, r1): running proper time in one chart as rows [share of the way, time], NaN from the first step that no clock can make.
 * An end as fast as light (ds² = 0 there) is allowed: atLight names it. With the right components all charts share one verdict, that of ds² in t, r, so rounding cannot split them.
 * The steps are closer together near both ends, s = sin²(πu/2), which makes the integrand smooth where ds² goes to 0. */
export function properTime(chart, r0, r1, T, wrong = false, n = 200) {
  const rate = (s, c = chart) => step(c, r0 + (r1 - r0) * s, T, r1 - r0, wrong).sum, judge = wrong ? chart : 'S', at = (i) => Math.sin((Math.PI * i) / (2 * n)) ** 2, root = (i) => Math.sqrt(Math.max(0, rate(at(i)))) * Math.PI * Math.sin((Math.PI * i) / n) / 2, bad = (i) => rate(at(i), judge) < -1e-9, rows = [[0, 0]]; let sum = 0, ok = true;
  for (let i = 0; i < n; i++) { if (ok && (bad(i) || bad(i + 0.5) || bad(i + 1))) { ok = false; sum = NaN; } sum += (root(i) + 4 * root(i + 0.5) + root(i + 1)) / (6 * n); rows.push([at(i + 1), sum]); }
  const still = (s) => Math.abs(rate(s, judge)) < 1e-9;
  return { rows, total: sum, ok, atLight: ok ? (still(0) ? 'start' : still(1) ? 'end' : null) : null };
}
/** Ruler length from r = 2M out to r along a radius at t = const, and its inverse. Flamm's surface has the same lengths. */
export const ruler = (r) => (r <= 2 ? 0 : Math.sqrt(r * (r - 2)) + 2 * Math.log((Math.sqrt(r) + Math.sqrt(r - 2)) / Math.SQRT2));
export function atRuler(l) { let a = 2, b = 2 + l + 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (ruler(m) < l) a = m; else b = m; } return (a + b) / 2; }
export const flamm = (r) => Math.sqrt(8 * Math.max(0, r - 2));

/* ── The unit sphere: latitude/longitude and two stereographic charts ── */
export const onSphere = (lat, lon) => [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
export const east = (lon) => [-Math.sin(lon), Math.cos(lon), 0], north = (lat, lon) => [-Math.sin(lat) * Math.cos(lon), -Math.sin(lat) * Math.sin(lon), Math.cos(lat)];
/** Great circle whose closest approach to the north pole is miss (radians); s = 0 there. */
export const route = (miss, s) => [Math.sin(s), Math.sin(miss) * Math.cos(s), Math.cos(miss) * Math.cos(s)];
/** Curve on the sphere: colatitude from 60° to th1 with a bulge, longitude from 0 to ph1. Lengths by both metrics, and what the bare coordinates would give. */
export function sphereCurve(th1, ph1, bulge, n = 400) {
  const at = (s) => [Math.PI / 3 + s * (th1 - Math.PI / 3) + bulge * Math.sin(Math.PI * s), ph1 * s], stereo = ([th, ph]) => { const q = 1 / Math.tan(th / 2); return [q * Math.cos(ph), q * Math.sin(ph)]; };
  const d = (s) => { const th = at(s)[0], a = th1 - Math.PI / 3 + bulge * Math.PI * Math.cos(Math.PI * s), q = 1 / Math.tan(th / 2), dq = -a / (2 * Math.sin(th / 2) ** 2); return { th, a, b: ph1, du: Math.hypot(dq, q * ph1), u2: q * q }; }; // |du| from u = q(cos φ, sin φ)
  return { at, stereo, polar: simpson((s) => { const q = d(s); return Math.hypot(q.a, Math.sin(q.th) * q.b); }, 0, 1, n), flat: simpson((s) => { const q = d(s); return (2 * q.du) / (1 + q.u2); }, 0, 1, n), barePolar: simpson((s) => { const q = d(s); return Math.hypot(q.a, q.b); }, 0, 1, n), bareFlat: simpson((s) => d(s).du, 0, 1, n),
    shortest: Math.acos(clamp(Math.cos(Math.PI / 3) * Math.cos(th1) + Math.sin(Math.PI / 3) * Math.sin(th1) * Math.cos(ph1), -1, 1)) };
}

/* ── 7.3 ── */
/** x = s, y = h + k s²/2 in polar coordinates: second derivatives, connection terms and their sums, as components along the unit vectors r and φ. */
export function polarPath(s, h, k = 0) {
  const x = s, y = h + (k * s * s) / 2, vx = 1, vy = k * s, r = Math.hypot(x, y), dr = (x * vx + y * vy) / r, dphi = (x * vy - y * vx) / (r * r);
  const ddr = (vx * vx + vy * vy + y * k - dr * dr) / r, ddphi = (x * k) / (r * r) - (2 * dr * dphi) / r;
  return { x, y, r, phi: Math.atan2(y, x), dr, dphi, ddr, ddphi, bare: [ddr, r * ddphi], extra: [-r * dphi * dphi, 2 * dr * dphi], sum: [ddr - r * dphi * dphi, r * ddphi + 2 * dr * dphi] };
}
/** A free body in the accelerated chart ds² = (1+x)²dt² − dx² (units c²/a and c/a), launched from x = 0 with speed v at own time 0. */
export function accelerated(tau, v = 0) {
  const g = 1 / Math.sqrt(1 - v * v), X = 1 + g * v * tau, T = g * tau, rho2 = 1 + 2 * g * v * tau - tau * tau, rho = Math.sqrt(rho2), dx = (g * v - tau) / rho, dt = g / rho2;
  return { X, T, x: rho - 1, t: Math.atanh(T / X), dx, dt, ddx: -(g * g) / rho ** 3, extra: rho * dt * dt };
}
export const leaves = (v) => Math.sqrt((1 + v) / (1 - v)); // own time at which it leaves the accelerated chart

/** Christoffel symbols at a point in four coordinate systems, order: 111, 112, 122, 211, 212, 222. K is the Gaussian curvature there. */
export const SYSTEMS = {
  straight: { at: () => [0, 0, 0, 0, 0, 0], K: 0 },
  polar: { at: (x, y) => { const r = Math.hypot(x, y); return [0, 0, -r, 0, 1 / r, 0]; }, K: 0 }, // 1 = r, 2 = φ
  globe: { at: (lon, lat) => [0, -Math.tan(lat), 0, Math.sin(lat) * Math.cos(lat), 0, 0], K: 1 }, // 1 = longitude, 2 = latitude
  centred: { at: (lon, lat, c) => { const u = centredChart(c, onSphere(lat, lon)), q = 1 + u[0] ** 2 + u[1] ** 2, a = (-2 * u[0]) / q, b = (-2 * u[1]) / q; return [a, b, -a, -b, a, b]; }, K: 1 },
};
/** Stereographic chart around the point c = [lon, lat]: axes east and north, metric 4|du|²/(1+|u|²)². */
export function centredChart([lon, lat], p) { const n = 1 + dot3(p, onSphere(lat, lon)); return [dot3(p, east(lon)) / n, dot3(p, north(lat, lon)) / n]; }
/** Root of the sum of squares of all eight symbols (112 and 121 both count). Its size depends on the units; only zero or not zero is meaningful. */
export const size = (G) => Math.sqrt(G[0] ** 2 + 2 * G[1] ** 2 + G[2] ** 2 + G[3] ** 2 + 2 * G[4] ** 2 + G[5] ** 2);

/* ── 7.4: derivative of a tangent field on the unit sphere ── */
export const FIELDS = {
  wind: (p) => unit3([-p[1], p[0], 0]), // one unit of wind to the east everywhere except at the poles
  tilt: (p) => cross3(unit3([1, 0, 1]), p), // solid turning about an axis tilted by 45°
  pull: (p) => add3([0.6, 0.8, 0], p, -dot3([0.6, 0.8, 0], p)), // toward the point (0.6, 0.8, 0) of the equator
};
/** Basis vectors e1, e2 of a chart at p, as vectors in space. */
export function basis(chart, p) {
  const [x, y, z] = p, q2 = x * x + y * y;
  if (chart === 'globe') return [[-y, x, 0], [(-z * x) / Math.sqrt(q2), (-z * y) / Math.sqrt(q2), Math.sqrt(q2)]]; // longitude, latitude (per radian)
  const s = chart === 'N' ? 1 : -1, w = 1 - s * z; // u = (x, y)/(1 ∓ z); inverse (2u, ±(|u|²−1))/(1+|u|²)
  return [[w - x * x, -x * y, s * w * x], [-x * y, w - y * y, s * w * y]];
}
export const components = (chart, p, V) => { const [a, b] = basis(chart, p); return [dot3(V, a) / dot3(a, a), dot3(V, b) / dot3(b, b)]; }; // all three charts have perpendicular axes
/** Derivative of the components of the field along the great circle through p with unit direction X, then read as an arrow (bare); the covariant derivative (full) by projection; the difference (extra). */
export function derivatives(chart, field, p, X, h = 1e-3) {
  const V = FIELDS[field], at = (s) => add3(p.map((a) => a * Math.cos(s)), X, Math.sin(s)), c = (s) => components(chart, at(s), V(at(s))), D = (g) => { const a = g(h), b = g(-h), e = g(2 * h), d = g(-2 * h); return a.map((_, i) => (8 * (a[i] - b[i]) - (e[i] - d[i])) / (12 * h)); };
  const dc = D(c), [e1, e2] = basis(chart, p), bare = add3(e1.map((a) => a * dc[0]), e2, dc[1]), dV = D((s) => V(at(s))), full = add3(dV, p, -dot3(dV, p));
  return { bare, full, extra: add3(full, bare, -1), rates: dc, numbers: components(chart, p, full) };
}
/** The Γ part from the symbols themselves, as a check: Γ^k_ij X^i V^j e_k. */
export function gammaPart(chart, field, p, X) {
  const V = FIELDS[field](p), x = components(chart, p, X), v = components(chart, p, V), [e1, e2] = basis(chart, p); let G;
  if (chart === 'globe') G = SYSTEMS.globe.at(Math.atan2(p[1], p[0]), Math.asin(p[2]));
  else { const w = 1 - (chart === 'N' ? 1 : -1) * p[2], u = [p[0] / w, p[1] / w], q = 1 + u[0] ** 2 + u[1] ** 2, a = (-2 * u[0]) / q, b = (-2 * u[1]) / q; G = [a, b, -a, -b, a, b]; }
  const k = [0, 3].map((o) => G[o] * x[0] * v[0] + G[o + 1] * (x[0] * v[1] + x[1] * v[0]) + G[o + 2] * x[1] * v[1]);
  return add3(e1.map((c) => c * k[0]), e2, k[1]);
}
/** A clock at r: 'hover' (rest) or 'fall' (from rest far away). Change of its velocity components with own time, the Γ part and the sum, [time, r]; size = proper acceleration. */
export function clock(kind, chart, r) {
  const K = CHARTS[chart], g = K.g(r), G = gamma2(g, K.dg(r)), w = Math.sqrt(2 / r), hover = kind === 'hover';
  const u = hover ? [1 / Math.sqrt(f(r)), 0] : [chart === 'S' ? 1 / f(r) : 1, -w], bare = hover ? [0, 0] : [chart === 'S' ? (w * 2) / (r * f(r)) ** 2 : 0, -1 / r ** 2]; // d/dτ = u^r d/dr
  const extra = [0, 1].map((a) => G[a][0][0] * u[0] ** 2 + 2 * G[a][0][1] * u[0] * u[1] + G[a][1][1] * u[1] ** 2), sum = bare.map((x, i) => x + extra[i]);
  return { u, bare, extra, sum, size: Math.sqrt(Math.max(0, -(g[0] * sum[0] ** 2 + 2 * g[1] * sum[0] * sum[1] + g[2] * sum[1] ** 2))), norm: g[0] * u[0] ** 2 + 2 * g[1] * u[0] * u[1] + g[2] * u[1] ** 2 };
}
export const hoverPush = (r) => 1 / (r * r * Math.sqrt(f(r)));

/* ── 7.5: surfaces of revolution. q = size of the loop, R(q) = its radius, z(q) = height, slope = dR/d(length along the profile). ── */
const HILL = 1.2; // height of the hill, in units of its width
export const SURFACES = {
  sphere: { R: Math.sin, z: Math.cos, dR: Math.cos, dz: (q) => -Math.sin(q), K: () => 1, min: 5 * RAD, max: 170 * RAD },
  hill: { R: (q) => q, z: (q) => HILL * Math.exp((-q * q) / 2), dR: () => 1, dz: (q) => -q * HILL * Math.exp((-q * q) / 2), K: (q) => { const e = HILL * Math.exp((-q * q) / 2), p = -q * e, s = (q * q - 1) * e; return (-e * s) / (1 + p * p) ** 2; }, min: 0.1, max: 3.5 },
  mass: { R: (q) => q, z: flamm, dR: () => 1, dz: (q) => Math.sqrt(2 / Math.max(1e-12, q - 2)), K: (q) => -1 / q ** 3, min: 2.2, max: 30 },
};
export const speed = (S, q) => Math.hypot(S.dR(q), S.dz(q)); // length along the profile per unit of q
export const lean = (S, q) => S.dR(q) / speed(S, q); // 1 on a flat plane: the vector turns by −lean·φ against the outward direction
/** ∫K dA between the circles a and b. */
export const curvature = (S, a, b, n = 400) => simpson((q) => (q === 0 ? 0 : S.K(q) * TAU * S.R(q) * speed(S, q)), a, b, n);
export const area = (S, b, n = 400) => simpson((q) => TAU * S.R(q) * speed(S, q), 0, b, n);
/** Carry the outward unit vector once round the circle q (seen from outside, region on the left), step by step: V' = −(V·n')n in space, by RK4. Returns the turn in radians, followed continuously against a direction that itself turns by 2π. */
export function transport(S, q, turns = 1, n = 720) {
  const w = speed(S, q), a = S.dR(q) / w, b = S.dz(q) / w, nrm = (p) => [-b * Math.cos(p), -b * Math.sin(p), a], dn = (p) => [b * Math.sin(p), -b * Math.cos(p), 0], F = (p, V) => { const k = -dot3(V, dn(p)); return nrm(p).map((x) => k * x); };
  let V = [a, 0, b], turn = 0, last = 0; const h = (TAU * turns) / n;
  for (let i = 0; i < n; i++) { const p = i * h, k1 = F(p, V), k2 = F(p + h / 2, add3(V, k1, h / 2)), k3 = F(p + h / 2, add3(V, k2, h / 2)), k4 = F(p + h, add3(V, k3, h)); V = V.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    const e = p + h, out = [a * Math.cos(e), a * Math.sin(e), b], along = [-Math.sin(e), Math.cos(e), 0], ang = Math.atan2(dot3(V, along), dot3(V, out)); turn += ang - last - TAU * Math.round((ang - last) / TAU); last = ang; }
  return { V, turn: TAU * turns + turn }; // against the outward direction it turned by `turn`; that direction went round by 2π
}
export const coneTurn = (half) => TAU * (1 - Math.sin(half));
export const SIDEREAL = 23.93447;
/** Foucault: turn of the swing plane against the ground in degrees, clockwise positive (seen from above), after some hours; and the solid angle cut off round the nearer pole. */
export const foucault = (lat, hours) => ({ ground: 360 * Math.sin(lat * RAD) * (hours / SIDEREAL), day: 360 * Math.sin(lat * RAD), solid: 360 * (1 - Math.sin(Math.abs(lat) * RAD)), full: lat === 0 ? Infinity : SIDEREAL / Math.sin(Math.abs(lat) * RAD) });
