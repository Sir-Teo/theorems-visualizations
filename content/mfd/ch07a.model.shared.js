// Models for MFD 7.1–7.4: closed 1-forms on punctured planes, the ray primitive, winding numbers, the homotopy operator.
export const TAU = 2 * Math.PI, DEG = Math.PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** The angle x moved by whole turns into [-π, π). */
export const wrap = (x) => x - TAU * Math.floor((x + Math.PI) / TAU);
/** Signed angle that the segment from p to q sweeps, seen from c. Exact for the integral of the angle form along the segment. */
export const sweep = (p, q, c = [0, 0]) => { const a = p[0] - c[0], b = p[1] - c[1], x = q[0] - c[0], y = q[1] - c[1]; return Math.atan2(a * y - b * x, a * x + b * y); };
export const distSeg = (p, q, c = [0, 0]) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = dx * dx + dy * dy, t = L ? clamp(((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / L, 0, 1) : 0; return Math.hypot(p[0] + t * dx - c[0], p[1] + t * dy - c[1]); };
/** A small generator with a seed (mulberry32). */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** Gauss–Legendre nodes and weights on [0, 1]. */
export const gauss = (n) => { const out = []; for (let i = 1; i <= n; i++) { let x = Math.cos((Math.PI * (i - 0.25)) / (n + 0.5)), d = 1; for (let k = 0; k < 60; k++) { let a = 1, b = x; for (let j = 2; j <= n; j++) [a, b] = [b, ((2 * j - 1) * x * b - (j - 1) * a) / j]; d = (n * (x * b - a)) / (x * x - 1); const h = b / d; x -= h; if (Math.abs(h) < 1e-15) break; } out.push([(1 + x) / 2, 1 / ((1 - x * x) * d * d)]); } return out; };
const G32 = gauss(32);

/* ── 7.1 closed forms on the plane without P1 = (-1, 0) and P2 = (1, 0) ── */
export const HOLES = [[-1, 0], [1, 0]];
/** Three functions and their differentials: the exact parts. */
export const EXACT = {
  wave: { f: (x, y) => y * Math.sin(x), d: (x, y) => [y * Math.cos(x), Math.sin(x)] },
  saddle: { f: (x, y) => (x * x - y * y) / 2, d: (x, y) => [x, -y] },
  tilt: { f: (x, y) => Math.sin(y) - 0.6 * x, d: (x, y) => [-0.6, Math.cos(y)] },
};
/** a A1 + b A2 + c dφ + e x dy, where A_i is the angle form about P_i. Closed exactly when e = 0. */
export const makeForm = ({ a = 0, b = 0, c = 0, e = 0, phi = 'wave' }) => (x, y) => { const p = (x + 1) ** 2 + y * y, q = (x - 1) ** 2 + y * y, d = EXACT[phi].d(x, y); return [-(a * y) / p - (b * y) / q + c * d[0], (a * (x + 1)) / p + (b * (x - 1)) / q + c * d[1] + e * x]; };
/** Least distance from the circle to a hole. */
export const clearance = (cx, cy, r) => Math.min(...HOLES.map(([x, y]) => Math.abs(Math.hypot(x - cx, y - cy) - r)));
/** Integral once round a circle, anticlockwise, by the trapezium rule; it converges like exp(-n · clearance / r). */
export function circleIntegral(w, cx, cy, r, n) { const m = n ?? clamp(Math.ceil((40 * r) / Math.max(clearance(cx, cy, r), 1e-3)), 64, 120000); let s = 0; for (let i = 0; i < m; i++) { const t = (TAU * i) / m, c = Math.cos(t), q = Math.sin(t), [P, Q] = w(cx + r * c, cy + r * q); s += (Q * c - P * q) * r; } return (s * TAU) / m; }
/** Integral over circles of every radius up to R about one centre: rows [r, integral], broken at the holes. */
export function radiusCurve(w, cx, cy, R, n = 220) { const ds = HOLES.map(([x, y]) => Math.hypot(x - cx, y - cy)), out = []; let last = 0; for (let i = 1; i <= n; i++) { const r = (R * i) / n; if (ds.some((d) => d > last && d <= r)) out.push(null); last = r; if (ds.every((d) => Math.abs(d - r) > 0.012)) out.push([r, circleIntegral(w, cx, cy, r)]); } return out; }

/** The walk of the second view: from the base point round P1 and back, then round P2 and back. */
export const BASE = [0, -1.9];
export function walk(r) { const line = (p, q, n) => seq(0, 1, n, (t) => [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]), pts = [], ends = []; for (const [x, y] of HOLES) { const foot = [x, y - r], loop = [...line(BASE, foot, 60), ...seq(0, TAU, 240, (t) => [x + r * Math.sin(t), y - r * Math.cos(t)]).slice(1), ...line(foot, BASE, 60).slice(1)]; pts.push(...(pts.length ? loop.slice(1) : loop)); ends.push(pts.length - 1); } return { pts, ends }; }
/** Running integral along a polyline, with three Gauss points on each piece. */
const G3 = gauss(3);
export function running(w, pts) { let s = 0; return pts.map((q, i) => { if (!i) return 0; const p = pts[i - 1], dx = q[0] - p[0], dy = q[1] - p[1]; for (const [t, h] of G3) { const [P, Q] = w(p[0] + t * dx, p[1] + t * dy); s += h * (P * dx + Q * dy); } return s; }); }
/** Nine cards: three exact forms, two more classes with three and two members, one form that is not closed. */
export function deal(seed) {
  const r = random(seed * 7919 + 13), pick = (n) => Math.floor(r() * n), pool = [[1, 0], [0, 1], [1, -1], [1, 1], [-1, 1], [2, -1], [-1, 0], [0, -1], [1, 2]], A = pool.splice(pick(pool.length), 1)[0], B = pool.splice(pick(pool.length), 1)[0], kinds = ['wave', 'saddle', 'tilt'], amount = () => (r() < 0.5 ? -1 : 1) * (0.5 + 0.1 * pick(5));
  const cards = [...kinds.map((phi) => ({ a: 0, b: 0, c: amount(), phi, e: 0 })), ...kinds.map((phi, i) => ({ a: A[0], b: A[1], c: i ? amount() : 0, phi, e: 0 })), ...kinds.slice(0, 2).map((phi) => ({ a: B[0], b: B[1], c: amount(), phi, e: 0 })), { a: 1, b: 0, c: 0, phi: 'wave', e: 1 }];
  for (let i = 8; i > 0; i--) { const j = pick(i + 1); [cards[i], cards[j]] = [cards[j], cards[i]]; } return cards;
}
export const periods = (card, r) => HOLES.map(([x, y]) => circleIntegral(makeForm(card), x, y, r) / TAU);

/* ── 7.2 the ray primitive in the plane ── */
export const FORMS = {
  poly: { w: (x, y) => [2 * x * y + 1, x * x + 3 * y * y], f: (x, y) => x * x * y + x + y ** 3 },
  angle: { w: (x, y) => { const q = x * x + y * y; return [-y / q, x / q]; } },
  pole: { w: (x, y) => { const q = (x * x + y * y) ** 2; return [(-2 * x) / q, (-2 * y) / q]; }, f: (x, y) => 1 / (x * x + y * y) },
  open: { w: (x, y) => [0, x] },
};
export const GAP = 0.45, SHOE = [0.5, 2.1];
export const inside = (domain, x, y) => { const r = Math.hypot(x, y); if (domain === 'shoe') return r >= SHOE[0] && r <= SHOE[1] && Math.abs(Math.atan2(y, x)) <= Math.PI - GAP; if (domain === 'slit') return !(y === 0 && x <= 0); return r > 0; };
/** Does the whole segment from c to x stay inside the domain? Exact for all three domains. */
export function sees(domain, c, x) {
  if (!inside(domain, c[0], c[1]) || !inside(domain, x[0], x[1])) return false;
  const cross = c[0] * x[1] - c[1] * x[0];
  if (domain === 'hole') return !(cross === 0 && c[0] * x[0] + c[1] * x[1] < 0);
  if (domain === 'slit') { if (c[1] * x[1] > 0) return true; if (c[1] === x[1]) return true; return c[0] + (c[1] / (c[1] - x[1])) * (x[0] - c[0]) > 0; }
  if (distSeg(c, x) < SHOE[0]) return false;
  for (const s of [1, -1]) { const a = s * (Math.PI - GAP), u = [Math.cos(a), Math.sin(a)], p = c[0] * u[1] - c[1] * u[0], q = x[0] * u[1] - x[1] * u[0]; if (p * q < 0) { const t = p / (p - q); if ((c[0] + t * (x[0] - c[0])) * u[0] + (c[1] + t * (x[1] - c[1])) * u[1] > 0) return false; } } return true;
}
/** Integral of a form along the straight segment from c to x. */
export function alongRay(form, c, x) { if (form === 'angle') return sweep(c, x); if (form === 'open') return ((c[0] + x[0]) / 2) * (x[1] - c[1]); const f = FORMS[form].f; return f(x[0], x[1]) - f(c[0], c[1]); }
/** Integral along a bent path in the horseshoe: first the arc at the radius of c, then straight outwards or inwards. */
export function alongArc(form, c, x) { const a = Math.atan2(c[1], c[0]), b = Math.atan2(x[1], x[0]), r = Math.hypot(...c), R = Math.hypot(...x); if (form === 'angle') return b - a; if (form === 'open') return r * r * ((b - a) / 2 + (Math.sin(2 * b) - Math.sin(2 * a)) / 4) + (Math.sin(b) * Math.cos(b) * (R * R - r * r)) / 2; const f = FORMS[form].f; return f(x[0], x[1]) - f(c[0], c[1]); }
/** Gradient of a function by a five-point difference. */
export function slope(g, x, y, h = 1e-3) { const d = (a, b) => (8 * (g(x + a, y + b) - g(x - a, y - b)) - (g(x + 2 * a, y + 2 * b) - g(x - 2 * a, y - 2 * b))) / 12 / h; return [d(h, 0), d(0, h)]; }
/** Gauss–Legendre check of the exact segment integrals. */
export const byQuadrature = (w, c, x, m = 40) => { let s = 0; const dx = x[0] - c[0], dy = x[1] - c[1]; for (let i = 0; i < m; i++) for (const [t, h] of G3) { const u = (i + t) / m, [P, Q] = w(c[0] + u * dx, c[1] + u * dy); s += (h * (P * dx + Q * dy)) / m; } return s; };

/* ── 7.2 the ray operator in space: A(x) = ∫ t B(c + t(x - c)) × (x - c) dt ── */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const FIELDS = {
  uniform: { B: () => [0, 0, 1], centre: [0, 0, 0], axis: [0, 0, 1], div: 0 },
  saddle: { B: (x, y, z) => [y * z, x * z, x * y], centre: [0, 0, 0], axis: [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)], div: 0 },
  point: { B: (x, y, z) => { const r = Math.hypot(x, y, z) ** 3; return [x / r, y / r, z / r]; }, centre: [0, 0, 0.5], axis: [0, 0, 1], div: 0 },
  spread: { B: (x, y, z) => [x, y, z], centre: [0, 0, 0], axis: [0, 0, 1], div: 3 },
};
/** The nodes crowd together where the ray passes nearest to the origin, so that a ray close to the missing point is still integrated well. */
export function rayOperator(B, c, x) {
  const u = [x[0] - c[0], x[1] - c[1], x[2] - c[2]], L = Math.hypot(...u), A = [0, 0, 0]; if (L === 0) return A;
  const t0 = clamp(-dot(c, u) / (L * L), 0, 1), d = Math.max(Math.hypot(c[0] + t0 * u[0], c[1] + t0 * u[1], c[2] + t0 * u[2]) / L, 1e-9);
  for (const [s, end] of [[-1, t0], [1, 1 - t0]]) { if (end <= 0) continue; const top = Math.asinh(end / d); for (const [q, h] of G32) { const v = q * top, t = t0 + s * d * Math.sinh(v), w = h * top * d * Math.cosh(v) * t, b = B(c[0] + t * u[0], c[1] + t * u[1], c[2] + t * u[2]), k = cross(b, u); A[0] += w * k[0]; A[1] += w * k[1]; A[2] += w * k[2]; } }
  return A;
}
/** Two unit vectors that make a right-handed frame with the axis. */
export const frame = (n) => { const e = Math.abs(n[2]) < 0.9 ? cross([0, 0, 1], n) : [1, 0, 0], l = Math.hypot(...e), p = e.map((x) => x / l); return [p, cross(n, p)]; };
export const onSphere = (n, [p, q], alpha, phi) => { const s = Math.sin(alpha), c = Math.cos(alpha), a = s * Math.cos(phi), b = s * Math.sin(phi); return [0, 1, 2].map((i) => c * n[i] + a * p[i] + b * q[i]); };
/** Circulation of A round the rim of the cap of half-angle alpha on the unit sphere. */
export function circulation(name, alpha, n = 24) { const F = FIELDS[name], fr = frame(F.axis); let s = 0; for (let i = 0; i < n; i++) { const phi = (TAU * i) / n, x = onSphere(F.axis, fr, alpha, phi), A = rayOperator(F.B, F.centre, x), c = Math.cos(phi), q = Math.sin(phi), t = [0, 1, 2].map((k) => Math.sin(alpha) * (-q * fr[0][k] + c * fr[1][k])); s += dot(A, t); } return (s * TAU) / n; }
/** Flux of B through the same cap, outwards. */
export function capFlux(name, alpha, n = 24) { const F = FIELDS[name], fr = frame(F.axis), top = 1 - Math.cos(alpha); let s = 0; for (const [q, h] of G32) { const a = Math.acos(clamp(1 - q * top, -1, 1)); for (let i = 0; i < n; i++) { const x = onSphere(F.axis, fr, a, (TAU * i) / n); s += h * dot(F.B(...x), x); } } return (s * top * TAU) / n; }

/* ── 7.3 winding numbers ── */
/** Loops as closed polygons: the last point joins the first. */
export const LOOPS = {
  circle: () => seq(0, TAU * (199 / 200), 199, (t) => [1.2 * Math.cos(t), 1.2 * Math.sin(t)]),
  eight: () => seq(0, TAU * (239 / 240), 239, (t) => [1.6 * Math.sin(t), 0.9 * Math.sin(2 * t)]),
  /** Two unit circles centred at (±0.5, 0), run in opposite directions and joined at (0, √3/2). */
  overlap: () => [...seq(0, 0.995, 199, (u) => { const t = (2 * Math.PI) / 3 + TAU * u; return [0.5 + Math.cos(t), Math.sin(t)]; }), ...seq(0, 0.995, 199, (u) => { const t = Math.PI / 3 - TAU * u; return [-0.5 + Math.cos(t), Math.sin(t)]; })],
  twice: () => seq(0, TAU * (299 / 300), 299, (t) => { const r = 0.6 + 1.4 * Math.cos(t); return [r * Math.cos(t) - 0.7, r * Math.sin(t)]; }),
};
export const loopDistance = (pts, c) => pts.reduce((m, p, i) => Math.min(m, distSeg(p, pts[(i + 1) % pts.length], c)), Infinity);
/** Running angle in turns, seen from c, at every corner and back at the start. */
export function turns(pts, c) { let s = 0; const out = [0]; for (let i = 0; i < pts.length; i++) { s += sweep(pts[i], pts[(i + 1) % pts.length], c) / TAU; out.push(s); } return out; }
/** Winding number by counting signed crossings of the ray to the right: whole numbers only, no angles. */
export function winding(pts, x, y) { let w = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[j], [p, q] = pts[i]; if (b <= y !== q <= y) { const at = a + ((y - b) / (q - b)) * (p - a); if (at > x) w += q > b ? 1 : -1; } } return w; }
/** Winding numbers on a grid of N × N cells over [-R, R]², and for each region of fair size the cell farthest from its edge. */
export function regions(pts, R, N = 100) {
  const W = new Int8Array(N * N), at = (i) => -R + (2 * R * (i + 0.5)) / N; for (let j = 0; j < N; j++) { const y = at(j), hits = []; for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) { const [a, b] = pts[k], [p, q] = pts[i]; if (b <= y !== q <= y) hits.push([a + ((y - b) / (q - b)) * (p - a), q > b ? 1 : -1]); } for (let i = 0; i < N; i++) { const x = at(i); let w = 0; for (const h of hits) if (h[0] > x) w += h[1]; W[j * N + i] = w; } }
  const D = new Int16Array(N * N).fill(9999), edge = (i, j) => { const w = W[j * N + i]; return (i && W[j * N + i - 1] !== w) || (j && W[(j - 1) * N + i] !== w) || (i < N - 1 && W[j * N + i + 1] !== w) || (j < N - 1 && W[(j + 1) * N + i] !== w) || !i || !j || i === N - 1 || j === N - 1; };
  let line = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (edge(i, j)) { D[j * N + i] = 0; line.push(j * N + i); } for (let d = 1; line.length; d++) { const next = []; for (const k of line) for (const m of [k % N ? k - 1 : -1, k % N < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < N * N && D[m] === 9999) { D[m] = d; next.push(m); } line = next; }
  const seen = new Uint8Array(N * N), labels = []; for (let s = 0; s < N * N; s++) { if (seen[s]) continue; const stack = [s]; seen[s] = 1; let best = s, n = 0; while (stack.length) { const k = stack.pop(); n++; if (D[k] > D[best]) best = k; for (const m of [k % N ? k - 1 : -1, k % N < N - 1 ? k + 1 : -1, k - N, k + N]) if (m >= 0 && m < N * N && !seen[m] && W[m] === W[s]) { seen[m] = 1; stack.push(m); } } if (D[best] >= 4) labels.push({ x: at(best % N), y: at(Math.floor(best / N)), w: W[s], cells: n }); }
  return { W, N, R, labels };
}

/* Words in two loops: a, b run anticlockwise round the two holes; A, B are the same loops run backwards. */
export const inverse = (l) => (l === l.toLowerCase() ? l.toUpperCase() : l.toLowerCase());
/** Which letters cancel against a neighbour, again and again: an empty rest means that the loop can be shrunk to a point. */
export function reduce(word) { const stack = []; [...word].forEach((l, i) => { if (stack.length && word[stack.at(-1)] === inverse(l)) stack.pop(); else stack.push(i); }); return stack; }
export const steps = (word) => { let x = 0, y = 0; return [[0, 0], ...[...word].map((l) => { if (l === 'a') x++; else if (l === 'A') x--; else if (l === 'b') y++; else y--; return [x, y]; })]; };
export const FOOT = [0, -1.7];
/** The drawn lap for letter number k of the word: out from the base point, round the hole on a circle of radius r, and back beside it. */
export function lap(letter, r) { const right = letter.toLowerCase() === 'b', c = right ? HOLES[1] : HOLES[0], a = Math.atan2(FOOT[1] - c[1], FOOT[0] - c[0]), d = 0.3, arc = seq(a + d, a + TAU - d, 72, (t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]), pts = [FOOT, ...arc, FOOT]; return letter === letter.toLowerCase() ? pts : pts.reverse(); }

/* The tide: phase lags on a ring of gauges. */
export const M2_HOURS = 1 / 0.0805114;
export const shorter = (from, to) => { const d = (((to - from) % 360) + 540) % 360 - 180; return d; };
/** Steps taken the shorter way round, their sum, and the largest; `rows` are phase lags in degrees in ring order. */
export function ringSum(rows) { const step = rows.map((g, i) => shorter(g, rows[(i + 1) % rows.length])), total = []; let s = 0; for (const d of step) total.push((s += d)); return { step, total, turns: Math.round(s / 360) + 0, sum: s, largest: Math.max(...step.map(Math.abs)) }; }
export const RINGS = {
  both: ['Riverton', 'Dog Island', 'Green Island', 'Timaru', 'Sumner Head', 'Wellington', 'Napier', 'Gisborne', 'Moturiki', 'Whitianga', 'Opua', 'Whangaroa', 'Opononi', 'Manu Bay', 'Port Taranaki', 'Nelson', 'Westport', 'Jackson Bay', 'Freshwater Basin'],
  south: ['Riverton', 'Dog Island', 'Green Island', 'Timaru', 'Sumner Head', 'Wellington', 'Mana', 'Nelson', 'Westport', 'Jackson Bay', 'Freshwater Basin'],
  north: ['Wellington', 'Napier', 'Gisborne', 'Moturiki', 'Whitianga', 'Opua', 'Whangaroa', 'Opononi', 'Manu Bay', 'Port Taranaki', 'Mana'],
};
export const everyNth = (list, k, start) => list.filter((_, i) => i % k === start % k);
/** Height of the M2 part of the tide (cm) for amplitude A and lag G, `hours` after its high water at the lag `zero`. */
export const tideHeight = (A, G, zero, hours) => A * Math.cos(((360 * hours) / M2_HOURS - (G - zero)) * DEG);

/* ── 7.4 the homotopy operator ── */
const wavy = (t) => { const r = 1.5 + 0.45 * Math.cos(3 * t), d = -1.35 * Math.sin(3 * t), c = Math.cos(t), s = Math.sin(t); return { p: [r * c, r * s], v: [d * c - r * s, d * s + r * c], u: [c, s], n: [-s, c] }; };
/** Families of loops F(s, t). Every track s ↦ F(s, t) is straight: `from` and `to` give its ends and `d…` their derivatives in t. */
export const FAMILIES = {
  stretch: (t) => ({ from: [Math.cos(t), Math.sin(t)], dfrom: [-Math.sin(t), Math.cos(t)], to: [2 * Math.cos(t) + 0.5, Math.sin(t)], dto: [-2 * Math.sin(t), Math.cos(t)] }),
  slide: (t) => ({ from: [Math.cos(t), Math.sin(t)], dfrom: [-Math.sin(t), Math.cos(t)], to: [Math.cos(t) + 2, Math.sin(t)], dto: [-Math.sin(t), Math.cos(t)] }),
  squeeze: (t) => { const w = wavy(t); return { from: w.p, dfrom: w.v, to: w.u, dto: w.n }; },
};
const mix = (a, b, s) => [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])];
export const loopAt = (name, s, t) => { const F = FAMILIES[name](t); return { p: mix(F.from, F.to, s), v: mix(F.dfrom, F.dto, s) }; };
/** ω = angle form + c d(y sin x) + e x dy. */
export const plainForm = (c, e) => (x, y) => { const q = x * x + y * y; return [-y / q + c * y * Math.cos(x), x / q + c * Math.sin(x) + e * x]; };
export const pulled = (name, w, s, t) => { const { p, v } = loopAt(name, s, t), [P, Q] = w(...p); return P * v[0] + Q * v[1]; };
/** hω(t): the integral of ω along the track of t from stage 0 to stage S, in closed form because the tracks are straight. */
export function hOf(name, c, e, S, t) { const p = loopAt(name, 0, t).p, q = loopAt(name, S, t).p, f = EXACT.wave.f; return sweep(p, q) + c * (f(...q) - f(...p)) + e * ((p[0] + q[0]) / 2) * (q[1] - p[1]); }
/** The other term, h(dω), for dω = e dx∧dy: the signed area that the track sweeps out per unit of t. */
export function hOfD(name, e, S, t) { const F = FAMILIES[name](t), d = [F.to[0] - F.from[0], F.to[1] - F.from[1]], v = mix(F.dfrom, F.dto, S / 2); return e * S * (d[0] * v[1] - d[1] * v[0]); }
export const dhOf = (name, c, e, S, t, k = 1e-3) => { const near = (x) => { const d = hOf(name, c, e, S, t + x) - hOf(name, c, e, S, t - x); return wrap(d); }; return (8 * near(k) - near(2 * k)) / (12 * k); };
/** Least distance from the hole to the loop at stage S, and whether some stage up to S met the hole. */
export const stageClear = (name, S) => (name === 'slide' ? Math.abs(1 - 2 * S) : Infinity);
export const family = (name, c, e, S, n = 360) => { const w = plainForm(c, e), rows = seq(0, TAU, n, (t) => { const diff = pulled(name, w, S, t) - pulled(name, w, 0, t); return { t, diff, h: hOf(name, c, e, S, t), dh: dhOf(name, c, e, S, t), rest: hOfD(name, e, S, t) }; }); return rows; };
export const period = (name, c, e, s, n = 6000) => { const w = plainForm(c, e); let q = 0; for (let i = 0; i < n; i++) q += pulled(name, w, s, (TAU * i) / n); return (q * TAU) / n; };

/** The straight homotopy between two loops with winding numbers m and k: F(s,t) = (1-s) e^{imt} + s(1.2 e^{i(kt+δ)} + d). */
export const between = ({ m, k, delta, d }) => (s, t) => [(1 - s) * Math.cos(m * t) + s * (1.2 * Math.cos(k * t + delta) + d), (1 - s) * Math.sin(m * t) + s * 1.2 * Math.sin(k * t + delta)];
/** Least distance from the hole to the loop at stage s: the best of n points, then a search between their neighbours. */
export function nearest(F, s, n = 240) {
  const f = (t) => Math.hypot(...F(s, t)), h = TAU / n; let best = Infinity;
  for (let i = 0; i < n; i++) { const y = f(i * h); if (y > f((i - 1) * h) || y > f((i + 1) * h)) continue; let a = (i - 1) * h, b = (i + 1) * h; for (let k = 0; k < 60; k++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (f(u) < f(v)) b = v; else a = u; } best = Math.min(best, f((a + b) / 2)); }
  return best;
}
/** Winding number of the loop at stage s about the hole, by adding up angles; more points when the loop passes close to the hole. */
export const turnsAt = (F, s, gap) => Math.round(turns(seq(0, TAU, gap < 0.02 ? 4800 : 240, (t) => F(s, t)).slice(0, -1), [0, 0]).at(-1)) + 0;
/** Cells of the (t, s) strip round which F turns: there F hits the hole. Each with its place and sign. */
export function hits(F, nt = 240, ns = 160) {
  const eps = 0.137 / nt, at = (i, j) => { const p = F(clamp((j + 0.31) / (ns + 0.62), 0, 1), TAU * (i / nt + eps)); return Math.atan2(p[1], p[0]); }, A = []; for (let j = 0; j <= ns; j++) { const row = new Float64Array(nt + 1); for (let i = 0; i <= nt; i++) row[i] = at(i, j); A.push(row); }
  const out = []; for (let j = 0; j < ns; j++) for (let i = 0; i < nt; i++) { const a = A[j][i], b = A[j][i + 1], c = A[j + 1][i + 1], d = A[j + 1][i], w = Math.round((wrap(b - a) + wrap(c - b) + wrap(d - c) + wrap(a - d)) / TAU); if (w) out.push({ t: TAU * ((i + 0.5) / nt + eps), s: (j + 0.81) / (ns + 0.62), sign: -w }); }
  return out.map((z) => { let { s, t } = z; for (let n = 0; n < 12; n++) { const h = 1e-6, p = F(s, t), a = F(s + h, t), b = F(s, t + h), J = [(a[0] - p[0]) / h, (b[0] - p[0]) / h, (a[1] - p[1]) / h, (b[1] - p[1]) / h], D = J[0] * J[3] - J[1] * J[2]; if (Math.abs(D) < 1e-9) break; s -= (J[3] * p[0] - J[1] * p[1]) / D; t -= (J[0] * p[1] - J[2] * p[0]) / D; } return Math.hypot(...F(s, t)) < 1e-6 && Math.abs(s - z.s) < 0.05 ? { ...z, s, t: ((t % TAU) + TAU) % TAU } : z; }).sort((a, b) => a.s - b.s);
}
