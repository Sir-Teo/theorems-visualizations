// Models for VCALC 7.9 to 7.11: fluxes across paths, complex potentials, integrals between complex limits.
export const TAU = 2 * Math.PI;

/** Simpson’s rule with n (even) steps. */
export function simpson(f, a, b, n = 200) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; }

/* ── 7.9 stream function ── */
/** Rows of eddies, ψ = sin x sin y, so that u = ψ_y and v = −ψ_x; the leak a adds the divergence a. */
export const eddyPsi = (x, y) => Math.sin(x) * Math.sin(y);
export const eddyFlow = (a) => (x, y) => [Math.sin(x) * Math.cos(y) + a * x, -Math.cos(x) * Math.sin(y)];
/** The path from P to Q pushed sideways by d·sin πt, to the left of the walker if d > 0: place and derivative. */
export function bentPath(P, Q, d) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  return { at: (t) => { const s = d * Math.sin(Math.PI * t); return [P[0] + dx * t + nx * s, P[1] + dy * t + ny * s]; }, der: (t) => { const c = d * Math.PI * Math.cos(Math.PI * t); return [dx + nx * c, dy + ny * c]; } };
}
/** Flux ∫ u dy − v dx across a path from the walker’s left to the right, added up along the way: n + 1 values, Simpson on each piece. */
export function fluxAlong(flow, path, n = 120) {
  const g = (t) => { const [x, y] = path.at(t), [dx, dy] = path.der(t), [u, v] = flow(x, y); return u * dy - v * dx; }, out = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; out[i + 1] = out[i] + ((b - a) / 6) * (g(a) + 4 * g((a + b) / 2) + g(b)); }
  return out;
}
/** Signed area between two paths with the same ends, from many-sided polygons (shoelace), path `one` first and `two` back. */
export function areaBetween(one, two, n = 2000) {
  const p = []; for (let i = 0; i <= n; i++) p.push(one.at(i / n)); for (let i = n - 1; i > 0; i--) p.push(two.at(i / n));
  let s = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s += a[0] * b[1] - a[1] * b[0]; }); return s / 2;
}

/** A channel with walls y = ±h(x), h = 1 − c·exp(−(x/0.9)²), and ψ = y/h(x): ψ = ±1 on the walls. */
export const half = (c) => (x) => 1 - c * Math.exp(-((x / 0.9) ** 2));
export const channelFlow = (c) => (x, y) => { const e = c * Math.exp(-((x / 0.9) ** 2)), h = 1 - e, dh = (2 * x * e) / 0.81; return [1 / h, (y * dh) / (h * h)]; };
/** A gate inside the tube lo ≤ ψ ≤ hi, from its lower edge at x − s to its upper edge at x + s, ψ and x growing evenly: curve, length, flux (left to right), mean speed through it. */
export function gate(c, lo, hi, x, s) {
  const h = half(c), f = channelFlow(c), at = (t) => { const X = x + s * (2 * t - 1); return [X, (lo + (hi - lo) * t) * h(X)]; }, der = (t) => { const X = x + s * (2 * t - 1), e = c * Math.exp(-((X / 0.9) ** 2)); return [2 * s, (hi - lo) * h(X) + ((lo + (hi - lo) * t) * 2 * s * 2 * X * e) / 0.81]; };
  const length = simpson((t) => Math.hypot(...der(t)), 0, 1, 40), flux = simpson((t) => { const [u, v] = f(...at(t)), [dx, dy] = der(t); return u * dy - v * dx; }, 0, 1, 40);
  return { at, a: at(0), b: at(1), length, flux, speed: flux / length };
}

/** Source of strength m and counterclockwise vortex of circulation g, both at 0. */
export const hole = (m, g) => (x, y) => { const r2 = TAU * (x * x + y * y); return [(m * x - g * y) / r2, (m * y + g * x) / r2]; };
/** Flux (outwards) and circulation collected on a counterclockwise walk round the circle of radius 1 about (c, 0), from its right end, every degree up to `deg`. */
export function walkRound(m, g, c, deg) {
  const f = hole(m, g), flux = new Float64Array(deg + 1), circ = new Float64Array(deg + 1), K = 24, d = TAU / 360 / K;
  for (let i = 0; i < deg; i++) { let a = 0, b = 0; for (let k = 0; k < K; k++) { const t = (i * K + k + 0.5) * d, n = [Math.cos(t), Math.sin(t)], [u, v] = f(c + n[0], n[1]); a += u * n[0] + v * n[1]; b += v * n[0] - u * n[1]; } flux[i + 1] = flux[i] + a * d; circ[i + 1] = circ[i] + b * d; }
  return { flux, circ };
}

/* ── 7.10 complex potentials ── */
const C = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  exp: (a) => { const r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; }, log: (a) => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])],
  sqrt: (a) => { const r = Math.sqrt(Math.hypot(a[0], a[1])), t = Math.atan2(a[1], a[0]) / 2; return [r * Math.cos(t), r * Math.sin(t)]; },
  sin: (a) => [Math.sin(a[0]) * Math.cosh(a[1]), Math.cos(a[0]) * Math.sinh(a[1])], cos: (a) => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])],
  conj: (a) => [a[0], -a[1]], abs: (a) => [Math.hypot(a[0], a[1]), 0], re: (a) => [a[0], 0], im: (a) => [a[1], 0],
};
C.pow = (a, b) => { if (b[1] === 0 && Number.isInteger(b[0]) && Math.abs(b[0]) <= 12) { let r = [1, 0]; for (let k = 0; k < Math.abs(b[0]); k++) r = C.mul(r, a); return b[0] < 0 ? C.div([1, 0], r) : r; } return a[0] === 0 && a[1] === 0 ? [b[0] > 0 ? 0 : NaN, 0] : C.exp(C.mul(b, C.log(a))); };
const ZERO = [0, 0], ONE = [1, 0], scale = (a, t) => [a[0] * t, a[1] * t];
/** Derivatives of the holomorphic functions. */
const SLOPE = { exp: C.exp, log: (a) => C.div(ONE, a), sqrt: (a) => C.div([0.5, 0], C.sqrt(a)), sin: C.cos, cos: (a) => scale(C.sin(a), -1) };
/** The other four, from the derivatives d (by z) and b (by z̄) of their argument a: the new pair. */
const MIXED = {
  conj: (a, d, b) => [C.conj(b), C.conj(d)], re: (a, d, b) => { const q = scale(C.add(d, C.conj(b)), 0.5); return [q, C.conj(q)]; }, im: (a, d, b) => { const q = C.mul([0, -0.5], C.sub(d, C.conj(b))); return [q, C.conj(q)]; },
  abs: (a, d, b) => { const q = scale(C.add(C.mul(C.conj(a), d), C.mul(a, C.conj(b))), 0.5 / Math.hypot(a[0], a[1])); return [q, C.conj(q)]; },
};
/** A formula: z ↦ w, with `jet`: z ↦ [w, ∂w/∂z, ∂w/∂z̄] by the rules of differentiation. w is holomorphic where the last one is 0. */
const node = (value, jet) => Object.assign(value, { jet });
const fixedNode = (c) => node(() => c, () => [c, ZERO, ZERO]);
const chain = (g, f, slope) => node((z) => f(g(z)), (z) => { const [a, d, b] = g.jet(z), s = slope(a); return [f(a), C.mul(s, d), C.mul(s, b)]; });
const PAIR = {
  '+': (f, g) => node((z) => C.add(f(z), g(z)), (z) => { const a = f.jet(z), b = g.jet(z); return a.map((x, i) => C.add(x, b[i])); }), '-': (f, g) => node((z) => C.sub(f(z), g(z)), (z) => { const a = f.jet(z), b = g.jet(z); return a.map((x, i) => C.sub(x, b[i])); }),
  '*': (f, g) => node((z) => C.mul(f(z), g(z)), (z) => { const a = f.jet(z), b = g.jet(z), d = (i) => C.add(C.mul(a[i], b[0]), C.mul(a[0], b[i])); return [C.mul(a[0], b[0]), d(1), d(2)]; }),
  '/': (f, g) => node((z) => C.div(f(z), g(z)), (z) => { const a = f.jet(z), b = g.jet(z), q = C.div(a[0], b[0]), d = (i) => C.div(C.sub(a[i], C.mul(q, b[i])), b[0]); return [q, d(1), d(2)]; }),
  '^': (f, g) => node((z) => C.pow(f(z), g(z)), (z) => { const a = f.jet(z), b = g.jet(z), v = C.pow(a[0], b[0]), l = C.log(a[0]), d = (i) => C.mul(v, C.add(C.mul(b[i], l), C.div(C.mul(b[0], a[i]), a[0]))); return [v, d(1), d(2)]; }),
};
const CALLS = ['exp', 'log', 'sqrt', 'sin', 'cos', 'conj', 'abs', 're', 'im'];
/** Reads a formula in z with + − * / ^, brackets, i, e, pi and the functions above; returns z ↦ w on pairs, or throws an Error with a plain message. */
export function parseComplex(text) {
  const src = String(text).toLowerCase().replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/\*\*/g, '^').replace(/\bln\b/g, 'log').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3');
  if (src.length > 80) throw new Error('the formula is too long');
  const tok = src.match(/\d+\.?\d*|\.\d+|[a-z]+|[-+*/^()]|\S/g) ?? []; let k = 0;
  const words = tok.flatMap((t) => { if (!/^[a-z]+$/.test(t) || CALLS.includes(t) || ['z', 'i', 'e', 'pi'].includes(t)) return [t]; const m = t.match(/^(?:z|i|pi)+$/); if (m) return t.match(/pi|z|i/g); throw new Error(`“${t}” is not known here`); });
  if (words.some((t, j) => j && /^[\d.]/.test(t) && /^[\d.]/.test(words[j - 1]))) throw new Error('two numbers stand side by side');
  const starts = (t) => t !== undefined && (/^[\d.]/.test(t) || t === '(' || /^[a-z]/.test(t));
  const atom = () => {
    const t = words[k++]; if (t === undefined) throw new Error('something is missing at the end');
    if (/^[\d.]/.test(t)) { const c = [Number(t), 0]; if (!Number.isFinite(c[0])) throw new Error('a number is not readable'); return fixedNode(c); }
    if (t === 'z') return node((z) => z, (z) => [z, ONE, ZERO]); if (t === 'i') return fixedNode([0, 1]); if (t === 'e') return fixedNode([Math.E, 0]); if (t === 'pi') return fixedNode([Math.PI, 0]);
    if (t === '(') { const f = sum(); if (words[k++] !== ')') throw new Error('a bracket is not closed'); return f; }
    if (CALLS.includes(t)) { if (words[k++] !== '(') throw new Error(`write ${t}( … ) with brackets`); const f = sum(), g = C[t]; if (words[k++] !== ')') throw new Error('a bracket is not closed'); return SLOPE[t] ? chain(f, g, SLOPE[t]) : node((z) => g(f(z)), (z) => { const [a, d, b] = f.jet(z); return [g(a), ...MIXED[t](a, d, b)]; }); }
    throw new Error(`“${t}” is not expected here`);
  };
  const power = () => { const a = atom(); if (words[k] !== '^') return a; const from = ++k, b = sign(); if (words.slice(from, k).includes('z')) return PAIR['^'](a, b); const c = b(ZERO); return chain(a, (x) => C.pow(x, c), (x) => C.mul(c, C.pow(x, C.sub(c, ONE)))); };
  const sign = () => { if (words[k] === '-') { k++; return chain(sign(), (w) => [-w[0], -w[1]], () => [-1, 0]); } if (words[k] === '+') { k++; return sign(); } return power(); };
  const product = () => { let f = sign(); for (;;) { const t = words[k]; if (t === '*' || t === '/') { k++; f = PAIR[t](f, sign()); } else if (starts(t)) f = PAIR['*'](f, power()); else return f; } };
  const sum = () => { let f = product(); while (words[k] === '+' || words[k] === '-') f = PAIR[words[k++]](f, product()); return f; };
  const f = sum(); if (k < words.length) throw new Error(`“${words[k]}” is not expected here`); return f;
}
const finite = (w) => Number.isFinite(w[0]) && Number.isFinite(w[1]);
/** Do the Cauchy–Riemann equations fail? φ_x − ψ_y + i(φ_y + ψ_x) = 2 ∂w/∂z̄; 1e−9 of the slopes is left for rounding. */
const fails = ([, d, b]) => Math.hypot(b[0], b[1]) > 1e-9 * Math.hypot(d[0], d[1], b[0], b[1]);
/** Is there a jump of part p of w between two points? The interval is halved towards the larger difference: across a jump the difference stays. Where w grows without bound, or its slope explains the difference, that is no jump. */
function jumps(w, a, b, p) {
  let A = w(a)[p], B = w(b)[p]; const first = Math.abs(B - A);
  for (let k = 0; k < 22; k++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], M = w(m)[p]; if (!Number.isFinite(M)) return false; if (Math.abs(M - A) > Math.abs(B - M)) { b = m; B = M; } else { a = m; A = M; } }
  const left = Math.abs(B - A); if (!(left > 0.3 * first)) return false; if (!w.jet) return true; const [, d, c] = w.jet(a), rise = 4 * (Math.hypot(...d) + Math.hypot(...c)) * Math.hypot(b[0] - a[0], b[1] - a[1]); return !(rise > left);
}
/**
 * Contours of both parts of w at base + k·step on a grid of n × m cells, by marching squares. Cells through which a part jumps carry no contour of it
 * and are listed in `cut`; cells with more than three levels are left empty and listed in `dense`. `bad` lists cells in whose middle the Cauchy–Riemann
 * equations fail (for typed formulas, which carry their derivatives).
 */
export function net(w, [X0, x1], [Y0, y1], n, m, step, base = [0, 0]) {
  const hx = (x1 - X0) / (n - 0.37), hy = (y1 - Y0) / (m - 0.41), x0 = X0 - 0.37 * hx, y0 = Y0 - 0.41 * hy, // set off a little, so that no row or column falls on an axis
    V = [new Float64Array((n + 1) * (m + 1)), new Float64Array((n + 1) * (m + 1))], at = (i, j) => [x0 + i * hx, y0 + j * hy];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = w(at(i, j)); V[0][j * (n + 1) + i] = q[0]; V[1][j * (n + 1) + i] = q[1]; }
  const out = [[], []], cut = [], dense = [], bad = []; let cells = 0;
  const edges = [0, 1].map((p) => { const D = V[p], N = n + 1, test = (k, d, inside, a, b) => { const c = Math.abs(D[k + d] - D[k]); if (!(c > 1e-9)) return false; const l = inside[0] ? Math.abs(D[k] - D[k - d]) : Infinity, r = inside[1] ? Math.abs(D[k + 2 * d] - D[k + d]) : Infinity; return c > 3 * Math.min(l, r) && jumps(w, a, b, p); }, H = new Uint8Array(N * (m + 1)), U = new Uint8Array(N * (m + 1));
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const k = j * N + i; if (i < n) H[k] = test(k, 1, [i > 0, i < n - 1], at(i, j), at(i + 1, j)) ? 1 : 0; if (j < m) U[k] = test(k, N, [j > 0, j < m - 1], at(i, j), at(i, j + 1)) ? 1 : 0; } return { H, U }; });
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const k = j * (n + 1) + i, id = [k, k + 1, k + n + 2, k + n + 1], P = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], q = [0, 1].map((p) => id.map((s) => V[p][s])); if (!q.flat().every(Number.isFinite)) continue; cells++;
    for (const p of [0, 1]) {
      const f = q[p], E = edges[p]; if (E.H[k] || E.H[k + n + 1] || E.U[k] || E.U[k + 1]) { cut.push([(P[0][0] + P[1][0]) / 2, (P[0][1] + P[3][1]) / 2, p]); continue; }
      const lo = Math.ceil((Math.min(...f) - base[p]) / step), hi = Math.floor((Math.max(...f) - base[p]) / step); if (hi - lo > 2) { dense.push([P[0][0], P[0][1]]); continue; }
      for (let l = lo; l <= hi; l++) { const L = base[p] + l * step, hit = []; for (let e = 0; e < 4; e++) { const a = f[e], b = f[(e + 1) % 4]; if (a > L !== b > L) { const t = (L - a) / (b - a), A = P[e], B = P[(e + 1) % 4]; hit.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); } } if (hit.length === 4 && Math.abs(L - (f[0] * f[2] - f[1] * f[3]) / (f[0] + f[2] - f[1] - f[3])) < 0.05 * (Math.max(...f) - Math.min(...f))) hit.splice(1, 2, hit[2], hit[1]); else if (hit.length === 4 && (f[0] + f[1] + f[2] + f[3]) / 4 > L !== f[0] > L) hit.push(hit.shift()); for (let s = 0; s + 1 < hit.length; s += 2) out[p].push([hit[s], hit[s + 1], l]); }
    }
    if (w.jet && fails(w.jet([P[0][0] + hx / 2, P[0][1] + hy / 2]))) bad.push([P[0][0], P[0][1]]);
  }
  return { phi: out[0], psi: out[1], cut, dense, bad, cells, hx, hy };
}
/** Slopes of φ and ψ from the derivatives by z and z̄: w_x = d + b, w_y = i(d − b). */
function fromJet([o, d, b]) {
  const px = d[0] + b[0], qx = d[1] + b[1], py = b[1] - d[1], qy = d[0] - b[0], p = Math.hypot(px, py), q = Math.hypot(qx, qy), size = Math.hypot(p, q);
  return { w: o, px, py, qx, qy, speed: p, size, miss: 2 * Math.hypot(b[0], b[1]), angle: Math.min(p, q) > 1e-9 * size ? (Math.acos(Math.min(1, Math.abs((px / p) * (qx / q) + (py / p) * (qy / q)))) * 180) / Math.PI : null };
}
/** Slopes of φ and ψ at z: from the rules of differentiation for a typed formula, by central differences for any other w; null where w is not finite, `jump` where a part jumps across a small cross. */
export function slopes(w, z, h = 1e-4) {
  const a = w([z[0] + h, z[1]]), b = w([z[0] - h, z[1]]), c = w([z[0], z[1] + h]), d = w([z[0], z[1] - h]), o = w(z); if (!finite(o) || (!w.jet && ![a, b, c, d].every(finite))) return null;
  const x = [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], y = [(c[0] - d[0]) / (2 * h), (c[1] - d[1]) / (2 * h)], q = fromJet(w.jet ? w.jet(z) : [o, [(x[0] + y[1]) / 2, (x[1] - y[0]) / 2], [(x[0] - y[1]) / 2, (x[1] + y[0]) / 2]]);
  const floor = 1e-12 * (1 + Math.hypot(...o)) + (w.jet ? 6 * h * q.size : 0.01), far = (r, s, p) => Math.abs(r[p] - s[p]) > floor;
  return { ...q, jump: [0, 1].some((p) => (far(a, b, p) && jumps(w, [z[0] - h, z[1]], [z[0] + h, z[1]], p)) || (far(c, d, p) && jumps(w, [z[0], z[1] - h], [z[0], z[1] + h], p))) };
}
/** Slopes of a typed formula on a circle round z: all jets, the largest size, and the mean of its logarithm (which grows exactly like m·ln r round a zero of order m of w′). */
function ring(w, z, r) { const N = 24, jets = Array.from({ length: N }, (_, j) => { const t = (TAU * (j + 0.3)) / N; return w.jet([z[0] + r * Math.cos(t), z[1] + r * Math.sin(t)]); }), l = jets.map(([, d, b]) => Math.hypot(...d, ...b)); return { jets, max: Math.max(...l), log: l.reduce((s, x) => s + Math.log(x), 0) / N }; }
/**
 * What a typed formula does at z. `state`: 'none' no finite value; 'steep' slopes grow without bound; 'kink' no derivative; 'jump' on a cut; 'flat' w does not change;
 * 'still' all slopes 0 at this point only, with `k` if w − w(z) starts with the power k and is holomorphic round z; 'moves' otherwise. `around`: the equations hold round z too.
 */
export function look(w, z) {
  const o = w(z); if (!finite(o)) return { state: 'none' };
  const R = ring(w, z, 1e-3), half = ring(w, z, 5e-4), p = (R.log - half.log) / Math.LN2, wide = ring(w, z, 0.5); let jet = w.jet(z);
  if (R.max === 0 || wide.max < 1e-13 * (1 + Math.hypot(...o))) return { ...fromJet([o, ZERO, ZERO]), state: 'flat', around: true };
  if (!jet.every(finite)) { // a rule gave 0·∞ or 1/0: the limit decides
    if (p < -0.05) return { w: o, state: 'steep' }; const mean = (l, i) => scale(l.reduce((t, q) => C.add(t, q[i]), ZERO), 1 / l.length), near = ring(w, z, 1e-7);
    if (p > 0.05) jet = [o, ZERO, ZERO]; else { jet = [o, mean(near.jets, 1), mean(near.jets, 2)]; if (!near.jets.every((q) => Math.hypot(...C.sub(q[1], jet[1]), ...C.sub(q[2], jet[2])) < 1e-3 * near.max)) return { w: o, state: 'kink' }; }
  }
  const q = fromJet(jet), around = !R.jets.some(fails), cross = slopes(w, z); if (cross.jump) return { ...q, state: 'jump' };
  if (q.size > 1e-9 * R.max) return { ...q, state: 'moves', around, holds: !fails(jet) };
  const m = Math.round(p); return { ...q, state: 'still', around, holds: true, k: around && m >= 1 && Math.abs(p - m) < 0.02 ? m + 1 : null };
}
/** A round step: 1, 2 or 5 times a power of ten, nearest on a log scale. */
export const roundStep = (x) => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * 10 ** e; };
/** Middle size of the speed |∇φ| over the window, from a fixed spread of points. */
export function middleSpeed(w, [x0, x1], [y0, y1]) { const s = []; for (let k = 1; k <= 150; k++) { const q = slopes(w, [x0 + (x1 - x0) * ((k * 0.754877666) % 1), y0 + (y1 - y0) * ((k * 0.569840291) % 1)]); if (q && !q.jump) s.push(Math.max(q.speed, Math.hypot(q.qx, q.qy))); } s.sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; }

/** Corner of angle α (degrees), w = z^n with n = 180/α. Point with potential φ + iψ, ψ ≥ 0, turned so that the bisector points up. */
export const power = (alpha) => 180 / alpha;
export function cornerPoint(alpha, phi, psi) { const n = power(alpha), r = Math.hypot(phi, psi) ** (1 / n), t = Math.atan2(psi, phi) / n + Math.PI / 2 - (alpha * Math.PI) / 360; return [r * Math.cos(t), r * Math.sin(t)]; }
export const cornerSpeed = (alpha, r) => power(alpha) * r ** (power(alpha) - 1);

/** Circle of radius 1 in a stream of speed 1 to the right with CLOCKWISE circulation G: w = z + 1/z + iG/(2π) log z, the cut of φ on the positive axis. */
export const cylinder = (G, inner = 1) => ([x, y]) => { const r2 = x * x + y * y; if (r2 < inner * inner) return [NaN, NaN]; const t = Math.atan2(y, x), a = t < 0 ? t + TAU : t; return [x + x / r2 - (G * a) / TAU, y - y / r2 + (G * Math.log(r2)) / (2 * TAU)]; };
/** (Speed)² on the circle at polar angle t. */
export const skin = (G, t) => (2 * Math.sin(t) + G / TAU) ** 2;
/** Force on the circle from Bernoulli’s pressure −½|w′|² (density 1), added up at N points: along and across the stream. */
export function force(G, N = 720) { let x = 0, y = 0; for (let k = 0; k < N; k++) { const t = (TAU * (k + 0.5)) / N, s = skin(G, t); x += s * Math.cos(t); y += s * Math.sin(t); } return [(x * Math.PI) / N, (y * Math.PI) / N]; }
/** Stagnation points that lie on or outside the circle. */
export function stagnation(G) { const g = G / (2 * TAU); if (Math.abs(g) < 1) { const c = Math.sqrt(1 - g * g); return [[-c, -g], [c, -g]]; } if (Math.abs(g) === 1) return [[0, -g]]; return [[0, -Math.sign(g) * (Math.abs(g) + Math.sqrt(g * g - 1))]]; }
/** S = 1 − Cp = (speed)² read from NACA TN 2463 (1951), Fig. 3(a) and 3(b), lowest curves, by eye: [degrees from the front, S]. */
export const NACA = {
  low: { re: '200,000', rows: [[0, 0], [10, 0.1], [20, 0.38], [30, 0.79], [40, 1.29], [50, 1.76], [60, 2.14], [65, 2.25], [70, 2.26], [77, 2.12], [80, 2.08], [90, 2.05], [100, 2.05], [110, 2.06], [120, 2.07], [130, 2.08], [140, 2.11], [150, 2.15], [160, 2.19], [170, 2.21], [180, 2.24]] },
  high: { re: '377,000', rows: [[0, 0], [10, 0.13], [20, 0.46], [30, 0.95], [40, 1.55], [50, 2.19], [60, 2.8], [70, 3.26], [80, 3.54], [85, 3.58], [90, 3.58], [95, 3.46], [100, 3.28], [105, 3.17], [110, 3.03], [115, 2.08], [120, 1.82], [130, 1.29], [140, 1.25], [150, 1.24], [160, 1.24], [170, 1.25], [180, 1.25]] },
};
/** Root-mean-square distance in S between readings and 4 sin²θ over a range of angles. */
export function misfit(rows, a, b) { const l = rows.filter(([t]) => t >= a && t <= b); return Math.sqrt(l.reduce((s, [t, S]) => s + (S - 4 * Math.sin((t * Math.PI) / 180) ** 2) ** 2, 0) / l.length); }
/** Drag coefficient −∫ S cos θ dθ from 0 to 180°, straight between the readings. */
export function dragOf(rows) { let s = 0; for (let i = 1; i < rows.length; i++) { const [a, A] = rows[i - 1], [b, B] = rows[i], q = Math.PI / 180; s -= ((b - a) * q * (A * Math.cos(a * q) + B * Math.cos(b * q))) / 2; } return s; }

/* ── 7.11 integrals between complex limits ── */
const lg = (p, q) => C.log(C.div(q, p)); // ∫ dz/z along the straight piece from p to q that misses 0
const I = [0, 1], shift = (z, a) => [z[0] - a[0], z[1] - a[1]];
const over1 = (a) => (p, q) => lg(shift(p, a), shift(q, a));
const quad1 = (p, q) => { const d = C.sub(over1(I)(p, q), over1([0, -1])(p, q)); return [d[1] / 2, -d[0] / 2]; }; // 1/(1+z²) = (1/2i)(1/(z−i) − 1/(z+i))
const over2 = (p, q) => C.sub(C.div([1, 0], p), C.div([1, 0], q));
const LOWER = [-1, -1], UPPER = [1, 1];
/** Functions with their ends, poles (place, residue, order; `s` is the path position that meets it), values, and exact integrals over a straight piece. */
export const CASES = {
  inv: { tex: '1/z', from: LOWER, to: UPPER, poles: [{ at: [0, 0], res: [1, 0], order: 1, s: 0 }], f: (z) => C.div([1, 0], z), piece: over1([0, 0]) },
  quad: { tex: '1/(1+z^2)', from: [-1, 0], to: [1, 2], poles: [{ at: [0, 1], res: [0, -0.5], order: 1, s: 0 }], f: (z) => C.div([1, 0], C.add([1, 0], C.mul(z, z))), piece: quad1 },
  sq: { tex: '1/z^2', from: LOWER, to: UPPER, poles: [{ at: [0, 0], res: [0, 0], order: 2, s: 0 }], f: (z) => C.div([1, 0], C.mul(z, z)), piece: over2 },
  own: { tex: '1/(z^2(1+z^2))', from: LOWER, to: UPPER, poles: [{ at: [0, -1], res: [0, -0.5], order: 1, s: -1 }, { at: [0, 0], res: [0, 0], order: 2, s: 0 }, { at: [0, 1], res: [0, 0.5], order: 1, s: 1 }], f: (z) => { const s = C.mul(z, z); return C.div([1, 0], C.mul(s, C.add([1, 0], s))); }, piece: (p, q) => C.sub(over2(p, q), quad1(p, q)) },
  exp: { tex: 'e^z', from: LOWER, to: UPPER, poles: [], f: C.exp, piece: (p, q) => C.sub(C.exp(q), C.exp(p)) },
  bar: { tex: '\\bar z', from: LOWER, to: UPPER, poles: [], f: C.conj, piece: (p, q) => { const d = C.sub(q, p), m = [(p[0] + q[0]) / 2, -(p[1] + q[1]) / 2]; return C.mul(d, m); } },
};
/** The path with position s: from → corner → to, the corner being the middle moved by s·(−1, 1). s = −1 and s = 1 are the two edges of Cauchy’s rectangle. */
export const corner = (K, s) => [(K.from[0] + K.to[0]) / 2 - s, (K.from[1] + K.to[1]) / 2 + s];
/** Exact integral along that path; null if it runs through a pole. */
export function along(K, s) { if (K.poles.some((p) => Math.abs(p.s - s) < 1e-9)) return null; const W = corner(K, s); return C.add(K.piece(K.from, W), K.piece(W, K.to)); }
/** 2πi times the residues between the paths a (lower) and b (upper): integral along a minus integral along b. */
export function between(K, a, b) { const s = a < b ? 1 : -1, l = Math.min(a, b), h = Math.max(a, b); return K.poles.filter((p) => p.s > l && p.s < h).reduce((t, p) => C.add(t, [-TAU * p.res[1] * s, TAU * p.res[0] * s]), [0, 0]); }
/** Cauchy’s sums Σ (z_{k+1} − z_k) f(z_k) with n equal steps on each of the two straight pieces: points and partial sums; `hit` if a point is a pole. */
export function sums(K, s, n) { const W = corner(K, s), pts = []; for (let k = 0; k < n; k++) pts.push([K.from[0] + ((W[0] - K.from[0]) * k) / n, K.from[1] + ((W[1] - K.from[1]) * k) / n]); for (let k = 0; k <= n; k++) pts.push([W[0] + ((K.to[0] - W[0]) * k) / n, W[1] + ((K.to[1] - W[1]) * k) / n]); const walk = [[0, 0]]; let hit = false; for (let k = 0; k < 2 * n; k++) { if (K.poles.some((p) => Math.hypot(pts[k][0] - p.at[0], pts[k][1] - p.at[1]) < 1e-9)) { hit = true; break; } walk.push(C.add(walk[k], C.mul(C.sub(pts[k + 1], pts[k]), K.f(pts[k])))); } return { pts, walk, hit }; }
/** The straight path with a gap: it stops e before its middle and starts again e·ratio behind it. */
export function gapped(K, e, ratio) { const M = corner(K, 0), d = C.sub(K.to, K.from), l = Math.hypot(...d), u = [d[0] / l, d[1] / l], a = [M[0] - e * u[0], M[1] - e * u[1]], b = [M[0] + e * ratio * u[0], M[1] + e * ratio * u[1]]; return { a, b, value: C.add(K.piece(K.from, a), K.piece(b, K.to)) }; }
/** Where the gap value goes as e → 0: the principal value less residue × ln ratio; null if it grows without bound. */
export function gapLimit(K, ratio) { const p = K.poles.find((q) => q.s === 0); if (!p) return along(K, 0); if (p.order > 1) return null; const a = along(K, -0.5), b = along(K, 0.5); return [(a[0] + b[0]) / 2 - p.res[0] * Math.log(ratio), (a[1] + b[1]) / 2 - p.res[1] * Math.log(ratio)]; }
