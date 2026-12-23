// Models of SOLID 7.5–7.8. Signs of chapter 6: x right, v up, loads down positive, sagging moment positive, so EI v'' = +M.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.5: a beam clamped at x = 0, with a prop at x = a ── */
/** Deflection and slope at x of a cantilever with stiffness EI under a downward force P at s. */
export const cantForce = (x, s, P, EI) => (x < s ? { v: (-P * x * x * (3 * s - x)) / (6 * EI), t: (-P * x * (2 * s - x)) / (2 * EI) } : { v: (-P * s * s * (3 * x - s)) / (6 * EI), t: (-P * s * s) / (2 * EI) });
/** The same under a load q (N/m) spread over the whole length L. */
export const cantSpread = (x, L, q, EI) => ({ v: (-q * x * x * (6 * L * L - 4 * L * x + x * x)) / (24 * EI), t: (-q * x * (3 * L * L - 3 * L * x + x * x)) / (6 * EI) });
/** One propped cantilever. load: 'spread' (W over L) or 'force' (W at s). sink: how far the prop's top lies below the beam's first position. */
export function propped({ L, EI, W, load, s, a, sink = 0 }) {
  const free = (x) => (load === 'spread' ? cantSpread(x, L, W / L, EI) : cantForce(x, s, W, EI)), flex = a ** 3 / (3 * EI);
  const need = (-free(a).v - sink) / flex; // force that brings the beam exactly to the top of the prop
  const at = (x, R) => { const f = free(x), p = cantForce(x, a, -R, EI); return { v: f.v + p.v, t: f.t + p.t }; };
  const M = (x, R) => (load === 'spread' ? (-W * (L - x) ** 2) / (2 * L) : -W * Math.max(0, s - x)) + R * Math.max(0, a - x);
  return { need, flex, at, M, gap: (R) => at(a, R).v + sink, free };
}
/** Clamped left, supported right at x = L; spread load q; the support sinks by D. One-way support unless hold. */
export function sinking({ L, EI, q, D, hold }) {
  const R0 = (3 * q * L) / 8 - (3 * EI * D) / L ** 3, lost = !hold && R0 < 0, R = lost ? 0 : R0;
  return { R, lost, M0: R * L - (q * L * L) / 2, M: (x) => R * (L - x) - (q * (L - x) ** 2) / 2, v: (x) => cantSpread(x, L, q, EI).v + cantForce(x, L, -R, EI).v };
}
/** Beam on two simple supports, the right one sunk by D. */
export const simpleSinking = ({ L, EI, q, D }) => ({ M: (x) => (q * x * (L - x)) / 2, v: (x) => (-q * x * (L ** 3 - 2 * L * x * x + x ** 3)) / (24 * EI) - (D * x) / L });
/** Free curvature kT = −α ΔT / h (top warmer by ΔT) and three kinds of support. Returns M(x) and v(x); no other load. */
export function warmed({ L, EI, kT, support }) {
  if (support === 'both') return { M: () => -EI * kT, v: () => 0 };
  if (support === 'prop') { const M0 = -1.5 * EI * kT; return { M: (x) => M0 * (1 - x / L), v: (x) => (kT * x * x) / 2 + (M0 / EI) * (x * x / 2 - x ** 3 / (6 * L)) }; }
  return { M: () => 0, v: (x) => (kT * x * (x - L)) / 2 };
}

/* ── 7.6: brackets ── */
/** ⟨x − a⟩ⁿ. For n < 0 the symbol is a spike: zero away from a. */
export const bracket = (x, a, n) => (n < 0 || x < a ? 0 : (x - a) ** n);
const FACT = [1, 1, 2, 6, 24, 120];
/** One term c⟨x − a⟩ⁿ of the load, after k integrations. Below zero the exponent only rises; from zero on the usual factor appears. */
export const raised = (t, k) => { const n = t.n + k; return { c: t.c / (n > 0 ? FACT[n] : 1), a: t.a, n }; };
/** End of a patch, freed of rounding (0.6 + 2.7 is not 3.3 in binary), so that it can coincide with another load or with x. */
export const patchEnd = (l, L) => Math.min(L, Math.round((l.a + l.b) * 1e9) / 1e9);
/** Loads of a beam on two supports → terms of EI v''''. kinds: force (kN, down), patch (kN/m, down, from a over b), couple (kN m, clockwise). */
export function terms(loads, L) {
  const list = []; let RA = 0;
  loads.forEach((l, i) => {
    if (l.kind === 'force') { list.push({ i, c: -l.size, a: l.a, n: -1 }); RA += (l.size * (L - l.a)) / L; }
    if (l.kind === 'patch') { const e = patchEnd(l, L); list.push({ i, c: -l.size, a: l.a, n: 0 }); if (e < L) list.push({ i, c: l.size, a: e, n: 0, off: true }); RA += (l.size * ((L - l.a) ** 2 - (L - e) ** 2)) / (2 * L); }
    if (l.kind === 'couple') { list.push({ i, c: l.size, a: l.a, n: -2 }); RA -= l.size / L; }
  });
  if (Math.abs(RA) < 1e-9) RA = 0; // rounding
  return { RA, list: [{ i: -1, c: RA, a: 0, n: -1 }, ...list] };
}
/** Value at x of the sum of the terms after k integrations (k = 4: EI v without C₁x + C₂). */
export const total = (list, x, k) => list.reduce((s, t) => { const r = raised(t, k); return s + r.c * bracket(x, r.a, r.n); }, 0);
/** The whole beam from the single line: C₂ = 0 and C₁ from v(L) = 0. */
export function oneLine(loads, L) {
  const { RA, list } = terms(loads, L), raw = -total(list, L, 4) / L, C1 = Math.abs(raw) < 1e-9 ? 0 : raw;
  return { RA, list, C1, at: (x, k) => total(list, x, k) + (k === 3 ? C1 : k === 4 ? C1 * x : 0) };
}
/** Gaussian elimination with row exchange. */
export function solve(A, b) {
  const n = b.length, m = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r; [m[c], m[p]] = [m[p], m[c]]; for (let r = c + 1; r < n; r++) { const f = m[r][c] / m[c][c]; if (f) for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; } }
  const x = Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = m[r][n]; for (let k = r + 1; k < n; k++) s -= m[r][k] * x[k]; x[r] = s / m[r][r]; } return x;
}
/** Independent of the brackets: each piece has its own cubic plus the load on it, four unknown constants; joints and ends give the equations. */
export function piecewise(loads, L) {
  const live = loads.filter((l) => l.kind !== 'none' && l.size), cuts = [...new Set([0, L, ...live.flatMap((l) => (l.kind === 'patch' ? [l.a, patchEnd(l, L)] : [l.a]))])].sort((p, q) => p - q), n = cuts.length - 1, A = [], b = [];
  const q = cuts.slice(0, n).map((c, i) => { const mid = (c + cuts[i + 1]) / 2; return live.reduce((s, l) => s + (l.kind === 'patch' && mid > l.a && mid < patchEnd(l, L) ? l.size : 0), 0); });
  // EIv = c0 + c1 u + c2 u²/2 + c3 u³/6 − q u⁴/24, with u from the start of the piece
  const row = (u, d) => [[1, u, (u * u) / 2, u ** 3 / 6], [0, 1, u, (u * u) / 2], [0, 0, 1, u], [0, 0, 0, 1]][d], part = (i, u, d) => -q[i] * [u ** 4 / 24, u ** 3 / 6, (u * u) / 2, u][d];
  const add = (i, u, d, value, j = -1) => { const r = Array(4 * n).fill(0); row(u, d).forEach((x, k) => { r[4 * i + k] += x; }); let v = value - part(i, u, d); if (j >= 0) { row(0, d).forEach((x, k) => { r[4 * j + k] -= x; }); v += part(j, 0, d); } A.push(r); b.push(v); };
  add(0, 0, 0, 0); add(0, 0, 2, 0); add(n - 1, L - cuts[n - 1], 0, 0); add(n - 1, L - cuts[n - 1], 2, 0);
  for (let i = 0; i + 1 < n; i++) { const x = cuts[i + 1], u = x - cuts[i], here = live.filter((l) => l.a === x), P = here.reduce((s, l) => s + (l.kind === 'force' ? l.size : 0), 0), C = here.reduce((s, l) => s + (l.kind === 'couple' ? l.size : 0), 0); add(i, u, 0, 0, i + 1); add(i, u, 1, 0, i + 1); add(i, u, 2, -C, i + 1); add(i, u, 3, P, i + 1); }
  const c = solve(A, b);
  return { pieces: n, constants: 4 * n, cuts, at: (x, k) => { let i = n - 1; while (i > 0 && x < cuts[i]) i--; const u = x - cuts[i], d = 4 - k; return row(u, d).reduce((s, y, j) => s + y * c[4 * i + j], 0) + part(i, u, d); } };
}
/** Mistake 1: open the brackets of M before integrating (∫(x − a) dx taken as x²/2 − ax). Two constants, fitted to v(0) = v(L) = 0. */
export function opened(loads, L) {
  const { list } = terms(loads, L), raw = (x, k) => list.reduce((s, t) => {
    const r = raised(t, 2), a = r.a; if (x < a) return s; // moment term r.c (x − a)^n, opened into powers of x
    const p = [[1], [-a, 1], [a * a, -2 * a, 1]][r.n]; return s + r.c * p.reduce((q, c, j) => q + c * (k === 3 ? x ** (j + 1) / (j + 1) : x ** (j + 2) / ((j + 1) * (j + 2))), 0);
  }, 0), C1 = -raw(L, 4) / L;
  return { at: (x, k) => (k < 3 ? total(list, x, k) : raw(x, k) + (k === 3 ? C1 : C1 * x)), C1 };
}
/** Mistake 2: the patch is never switched off. The reactions are the right ones; two constants from v(0) = v(L) = 0. */
export function runsOn(loads, L) { const list = terms(loads, L).list.filter((t) => !t.off), C1 = -total(list, L, 4) / L; return { at: (x, k) => total(list, x, k) + (k === 3 ? C1 : k === 4 ? C1 * x : 0), C1 }; }
/** A force P spread over a width w about a, or a couple C made of two opposite forces w apart. */
export const spread = (kind, size, a, w) => (kind === 'force' ? [{ kind: 'patch', size: size / w, a: a - w / 2, b: w }] : [{ kind: 'force', size: -size / w, a: a - w / 2 }, { kind: 'force', size: size / w, a: a + w / 2 }]);

/* ── 7.7: rail on a bed; k is force per length of rail per deflection (N/m²) ── */
export const railLength = (EI, k) => (4 * EI / k) ** 0.25;
/** Endless rail, one wheel F: downward deflection w, moment M (sagging positive), at distance x. */
export function railAt(x, F, EI, k) { const l = railLength(EI, k), u = Math.abs(x) / l, e = Math.exp(-u); return { w: ((F / (2 * k * l)) * e) * (Math.cos(u) + Math.sin(u)), M: ((F * l) / 4) * e * (Math.cos(u) - Math.sin(u)) }; }
/** Bed modulus from one load and the deflection under it: u = (P⁴ / (64 EI y⁴))^(1/3). */
export const bedModulus = (P, y, EI) => (P ** 4 / (64 * EI * y ** 4)) ** (1 / 3);
export const underWheel = (P, EI, k) => P / (64 * EI * k ** 3) ** 0.25;
/** Rail as beam elements on springs at the nodes. weight: N/m. pull: whether a spring can also pull. Downward deflection w at the nodes. */
export function bedRail({ EI, k, weight, wheels, pull, x0, x1, n }) {
  const h = (x1 - x0) / n, N = 2 * (n + 1), W = 4, on = new Uint8Array(n + 1).fill(1), base = new Float64Array(N * W), f = new Float64Array(N), add = (i, j, x) => { if (j <= i) base[i * W + W - 1 - (i - j)] += x; };
  const c = EI / h ** 3, K = [[12, 6 * h, -12, 6 * h], [6 * h, 4 * h * h, -6 * h, 2 * h * h], [-12, -6 * h, 12, -6 * h], [6 * h, 2 * h * h, -6 * h, 4 * h * h]];
  for (let e = 0; e < n; e++) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) add(2 * e + i, 2 * e + j, c * K[i][j]); f[2 * e] += (weight * h) / 2; f[2 * e + 2] += (weight * h) / 2; f[2 * e + 1] += (weight * h * h) / 12; f[2 * e + 3] -= (weight * h * h) / 12; }
  for (const [x, F] of wheels) { const e = clamp(Math.floor((x - x0) / h), 0, n - 1), s = (x - x0) / h - e; f[2 * e] += F * (1 - 3 * s * s + 2 * s ** 3); f[2 * e + 1] += F * h * (s - 2 * s * s + s ** 3); f[2 * e + 2] += F * (3 * s * s - 2 * s ** 3); f[2 * e + 3] += F * h * (s ** 3 - s * s); }
  let u, rounds = 0;
  for (;;) {
    const A = base.slice(); u = f.slice(); for (let i = 0; i <= n; i++) if (on[i]) A[2 * i * W + W - 1] += k * h * (i && i < n ? 1 : 0.5);
    for (let i = 0; i < N; i++) { const lo = Math.max(0, i - W + 1); for (let j = lo; j <= i; j++) { let s = A[i * W + W - 1 - (i - j)]; for (let q = Math.max(lo, j - W + 1); q < j; q++) s -= A[i * W + W - 1 - (i - q)] * A[j * W + W - 1 - (j - q)]; A[i * W + W - 1 - (i - j)] = i === j ? Math.sqrt(s) : s / A[j * W + W - 1]; } let s = u[i]; for (let q = lo; q < i; q++) s -= A[i * W + W - 1 - (i - q)] * u[q]; u[i] = s / A[i * W + W - 1]; }
    for (let i = N - 1; i >= 0; i--) { u[i] /= A[i * W + W - 1]; for (let q = Math.max(0, i - W + 1); q < i; q++) u[q] -= A[i * W + W - 1 - (i - q)] * u[i]; }
    let changed = 0; if (!pull) for (let i = 0; i <= n; i++) { const now = u[2 * i] > 0 ? 1 : 0; if (now !== on[i]) { on[i] = now; changed++; } }
    if (!changed || ++rounds > 60) break;
  }
  const w = seq(0, n, n, (i) => u[2 * i]), x = seq(x0, x1, n), M = x.map((_, i) => { const e = Math.min(i, n - 1), s = i === e ? 0 : 1, d = [6 * (2 * s - 1), h * (6 * s - 4), 6 * (1 - 2 * s), h * (6 * s - 2)]; return (-EI * (d[0] * u[2 * e] + d[1] * u[2 * e + 1] + d[2] * u[2 * e + 2] + d[3] * u[2 * e + 3])) / (h * h); });
  return { x, w, M, h, rounds, settled: rounds <= 60, press: w.map((y, i) => (pull || on[i] ? k * y : 0)) };
}
/** Fit y = s + P / (64 EI k³)^¼ to points [N, m]; slack false forces s = 0. Least squares in y. */
export function fitBed(points, EI, slack) {
  const n = points.length, sx = points.reduce((s, p) => s + p[0], 0), sy = points.reduce((s, p) => s + p[1], 0), xx = points.reduce((s, p) => s + p[0] ** 2, 0), xy = points.reduce((s, p) => s + p[0] * p[1], 0), c = slack ? (n * xy - sx * sy) / (n * xx - sx * sx) : xy / xx;
  return { s: slack ? (sy - c * sx) / n : 0, k: (1 / (c ** 4 * 64 * EI)) ** (1 / 3) };
}
export const missBed = (points, EI, k, s) => Math.sqrt(points.reduce((t, [P, y]) => t + (y - s - underWheel(P, EI, k)) ** 2, 0) / points.length);

/* ── 7.8: shear ── */
/** Tip deflection ÷ PL³/3EI of a cantilever of rectangular section, slenderness r = L/h, stiffness ratio e = E/G, coefficient κ on GA. */
export const shearRatio = (r, e, kappa) => 1 + e / (4 * kappa * r * r);
/** Exact plane-stress cantilever, depth 1, thickness 1, E = 1, P = 1 (down at x = L). turn: added rigid rotation (anticlockwise). */
export function planeField(x, y, L, nu, root) {
  const c = 2, ux = c * y * ((6 * L - 3 * x) * x + (2 + nu) * (y * y - 0.25)), uy = -c * (3 * nu * y * y * (L - x) + ((4 + 5 * nu) * x) / 4 + (3 * L - x) * x * x), turn = root === 'axis' ? (c * (4 + 5 * nu)) / 4 : root === 'upright' ? (-c * (2 + nu)) / 4 : 0;
  return [ux - turn * y, uy + turn * x];
}
export const rootRatio = (r, nu, root) => (root === 'axis' ? 1 : root === 'upright' ? 1 + (3 * (1 + nu)) / (4 * r * r) : 1 + (4 + 5 * nu) / (8 * r * r));
/** Lowest symmetric mode of a free bar with rectangular section. Returns ω²L²ρ/E for depth ÷ length d; s = E/(κG) (0: no shear), turning: whether the sections' turning inertia counts. */
export function freeBar(d, s, turning = true) {
  const r2 = (d * d) / 12, BE = 4.730040744862704 ** 4 * r2, j = turning ? 1 : 0;
  const det = (p) => { // y = cosh(ax) or cos(bx); φ' = y'' + p s y; moment φ' = 0 and shear φ'' + pφ = 0 at x = ½
    const B = p * (j + s), C = j * p * p * s - p / r2, q = Math.sqrt(B * B - 4 * C), a = Math.sqrt((q - B) / 2), b = Math.sqrt((q + B) / 2), fa = a + (p * s) / a, fb = b - (p * s) / b;
    return fa * a * -fb * (j * p - b * b) * Math.sin(b / 2) - -fb * b * Math.cos(b / 2) * fa * (a * a + j * p) * Math.tanh(a / 2);
  };
  let lo = BE * 1e-3, hi = BE * 1.0001; const sign = Math.sign(det(hi)); // the root nearest below the simple value
  for (let i = 1; i <= 400; i++) { const x = BE * 1.0001 * (1 - i / 401); if (Math.sign(det(x)) !== sign) { lo = x; break; } hi = x; }
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sign(det(m)) === sign) hi = m; else lo = m; } return (lo + hi) / 2;
}
export const hertz = (p, L, E, rho) => (Math.sqrt((p * E) / rho) / (2 * Math.PI * L));
/** Best single E for frequencies f0 computed with E0: least squares of the relative misses. */
export const bestE = (f0, measured, E0) => { let a = 0, b = 0; f0.forEach((f, i) => { const r = f / measured[i]; a += r; b += r * r; }); return E0 * (a / b) ** 2; };
export const rms = (list) => Math.sqrt(list.reduce((s, x) => s + x * x, 0) / list.length);
