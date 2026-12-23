// REL 7.9, 7.12, 7.13, 7.14: models. Signature (+,−,−,−), units with G = c = 1 unless a name says otherwise.
// Curvature: R^r_{smn} = d_m Γ^r_{ns} − d_n Γ^r_{ms} + ΓΓ − ΓΓ and R_{sn} = R^r_{srn}.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const R4 = [0, 1, 2, 3];

/* ── truncated Taylor series in four variables: exact derivatives, no finite differences ── */
const MONO = []; for (let d = 0; d <= 4; d++) for (let a = d; a >= 0; a--) for (let b = d - a; b >= 0; b--) for (let c = d - a - b; c >= 0; c--) MONO.push([a, b, c, d - a - b - c]);
const key = (m) => m.join(''), AT = new Map(MONO.map((m, i) => [key(m), i])), SIZE = [1, 5, 15, 35, 70];
const PAIRS = SIZE.map((n, d) => { const t = []; MONO.forEach((p, i) => MONO.forEach((q, j) => { const s = p.map((x, k) => x + q[k]); if (s.reduce((x, y) => x + y) <= d) t.push(i, j, AT.get(key(s))); })); return Uint8Array.from(t); });
const SHIFT = R4.map((k) => { const up = MONO.filter((m) => m.reduce((a, b) => a + b) < 4).map((m) => { const q = m.slice(); q[k]++; return [AT.get(key(q)), q[k]]; }); return { from: Uint8Array.from(up, (u) => u[0]), times: Float64Array.from(up, (u) => u[1]) }; });
const order = (a) => { const n = a.length; return n === 35 ? 3 : n === 15 ? 2 : n === 5 ? 1 : n === 70 ? 4 : 0; };
const addTo = (out, a, b, s = 1) => { const T = PAIRS[order(out)]; for (let i = 0; i < T.length; i += 3) out[T[i + 2]] += s * a[T[i]] * b[T[i + 1]]; return out; };
export const J = {
  con: (x, d) => { const a = new Float64Array(SIZE[d]); a[0] = x; return a; },
  coord: (x, k, d) => { const a = J.con(x, d); if (d) a[AT.get(key(R4.map((i) => +(i === k))))] = 1; return a; },
  add: (a, b, s = 1) => { const c = new Float64Array(a.length); for (let i = 0; i < c.length; i++) c[i] = a[i] + s * b[i]; return c; }, scale: (a, s) => { const c = new Float64Array(a.length); for (let i = 0; i < c.length; i++) c[i] = a[i] * s; return c; }, shift: (a, s) => { const c = a.slice(); c[0] += s; return c; },
  mul: (a, b) => addTo(new Float64Array(a.length), a, b),
  diff: (a, k) => { const c = new Float64Array(SIZE[order(a) - 1]), I = SHIFT[k].from, W = SHIFT[k].times; for (let i = 0; i < c.length; i++) c[i] = a[I[i]] * W[i]; return c; },
  cut: (a, d) => { const c = new Float64Array(SIZE[d]); for (let i = 0; i < c.length; i++) c[i] = a[i]; return c; },
  // f(a) from the Taylor coefficients of f at a[0]
  of: (a, c) => { const h = a.slice(); h[0] = 0; const d = order(a); let s = J.con(c[d], d); for (let k = d - 1; k >= 0; k--) { s = J.mul(s, h); s[0] += c[k]; } return s; },
  pow: (a, p) => { const c = [a[0] ** p]; for (let k = 1; k <= 4; k++) c.push((c[k - 1] * (p - k + 1)) / k / a[0]); return J.of(a, c); },
  exp: (a) => { const e = Math.exp(a[0]); return J.of(a, [e, e, e / 2, e / 6, e / 24]); },
  log: (a) => { const x = a[0]; return J.of(a, [Math.log(x), 1 / x, -1 / (2 * x * x), 1 / (3 * x ** 3), -1 / (4 * x ** 4)]); },
  sin: (a) => { const s = Math.sin(a[0]), c = Math.cos(a[0]); return J.of(a, [s, c, -s / 2, -c / 6, s / 24]); },
  cos: (a) => { const s = Math.sin(a[0]), c = Math.cos(a[0]); return J.of(a, [c, -s, -c / 2, s / 6, c / 24]); },
};
/** Geometry of a metric at a point. metric(X, d) takes four coordinate series and returns the 4 × 4 array of series g_ab. */
export function geometry(metric, point, d = 3, full = false) {
  const X = point.map((x, k) => J.coord(x, k, d)), g = metric(X, d), dg = g.map((row) => row.map((e) => R4.map((k) => J.diff(e, k)))), g0 = g.map((row) => row.map((e) => e[0]));
  const zero = (e) => new Float64Array(SIZE[e]), table = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // inverse metric: numbers first, then Newton's X ← X(2 − gX), which doubles the correct order each time
  let inv = inverse(g0).map((r) => r.map((x) => J.con(x, d - 1))); const gc = g.map((r) => r.map((e) => J.cut(e, d - 1)));
  for (let n = 1; n < d; n *= 2) { const P = R4.map((a) => R4.map((b) => { const s = zero(d - 1); for (const c of R4) addTo(s, gc[a][c], inv[c][b], -1); if (a === b) s[0] += 2; return s; })); inv = R4.map((a) => R4.map((b) => { const s = zero(d - 1); for (const c of R4) addTo(s, inv[a][c], P[c][b]); return s; })); }
  const low = table(4, (e) => table(4, (b) => table(4, (c) => (c < b ? null : J.scale(J.add(J.add(dg[e][b][c], dg[e][c][b]), dg[b][c][e], -1), 0.5)))));
  const G = table(4, (a) => { const m = table(4, (b) => table(4, (c) => { if (c < b) return null; const s = zero(d - 1); for (const e of R4) addTo(s, inv[a][e], low[e][b][c]); return s; })); for (const b of R4) for (let c = 0; c < b; c++) m[b][c] = m[c][b]; return m; });
  const Gc = G.map((m) => m.map((r) => r.map((e) => J.cut(e, d - 2)))), Ric = R4.map(() => []);
  for (const s of R4) for (let n = s; n < 4; n++) { const o = zero(d - 2); for (const r of R4) { const p = J.diff(G[r][n][s], r), q = J.diff(G[r][r][s], n); for (let i = 0; i < o.length; i++) o[i] += p[i] - q[i]; for (const l of R4) { addTo(o, Gc[r][r][l], Gc[l][n][s]); addTo(o, Gc[r][n][l], Gc[l][r][s], -1); } } Ric[s][n] = Ric[n][s] = o; }
  const iv = inv.map((r) => r.map((e) => J.cut(e, d - 2))), R = zero(d - 2); for (const a of R4) for (const b of R4) addTo(R, iv[a][b], Ric[a][b]);
  const out = { g: g0, inv: inv.map((r) => r.map((e) => e[0])), Gam: G.map((m) => m.map((r) => r.map((e) => e[0]))), Ric, R };
  if (full) out.Rm = R4.map((r) => R4.map((s) => { const m = R4.map(() => R4.map(() => zero(d - 2))); for (const a of R4) for (let b = a + 1; b < 4; b++) { const p = J.diff(G[r][b][s], a), q = J.diff(G[r][a][s], b), o = p.map((x, i) => x - q[i]); for (const l of R4) { addTo(o, Gc[r][a][l], Gc[l][b][s]); addTo(o, Gc[r][b][l], Gc[l][a][s], -1); } m[a][b] = o; m[b][a] = o.map((x) => -x); } return m; }));
  out.Gjet = G; return out;
}
export function inverse(A) { const n = A.length, m = A.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]); for (let k = 0; k < n; k++) { let p = k; for (let i = k; i < n; i++) if (Math.abs(m[i][k]) > Math.abs(m[p][k])) p = i; [m[k], m[p]] = [m[p], m[k]]; const q = m[k][k]; for (let j = 0; j < 2 * n; j++) m[k][j] /= q; for (let i = 0; i < n; i++) if (i !== k) { const f = m[i][k]; if (f) for (let j = 0; j < 2 * n; j++) m[i][j] -= f * m[k][j]; } } return m.map((r) => r.slice(n)); }

/** Divergence of Ricci (four numbers), gradient of R, and the size of the largest term in the sums when they are written out in Γ and its derivatives. */
export function divergence(metric, point) {
  const G = geometry(metric, point, 3), ric = R4.map((a) => R4.map((b) => G.Ric[a][b][0])), dR = R4.map((k) => G.R[1 + k]), div = [0, 0, 0, 0], top = [0, 0, 0]; let most = 0;
  // sizes of Γ, ∂Γ and ∂∂Γ: what the sums are made of before anything cancels
  for (const m of G.Gjet) for (const row of m) for (const e of row) for (let i = 0; i < 15; i++) { const k = i ? (i < 5 ? 1 : 2) : 0; top[k] = Math.max(top[k], Math.abs(e[i])); }
  for (const n of R4) for (const a of R4) for (const b of R4) { const w = G.inv[a][b]; if (!w) continue; const add = (x) => { div[n] += x; most = Math.max(most, Math.abs(x)); }; add(w * G.Ric[b][n][1 + a]); for (const l of R4) { add(-w * G.Gam[l][a][b] * ric[l][n]); add(-w * G.Gam[l][a][n] * ric[b][l]); } }
  return { div, dR, R: G.R[0], ric, most: Math.max(most, top[2], top[0] * top[1], top[0] ** 3), g: G.g, inv: G.inv };
}
export const trial = (q, c) => q.div.map((x, i) => x - c * q.dR[i]); // ∇^a(R_ab − c R g_ab)

/* ── metrics as functions of series ── */
const diagonal = (d, ...e) => R4.map((a) => R4.map((b) => (a === b ? e[a] : J.con(0, d))));
const sym = (m) => { for (const a of R4) for (let b = 0; b < a; b++) m[a][b] = m[b][a]; return m; };
const radius = (x, d) => { const s = J.con(0, d); for (const k of [1, 2, 3]) addTo(s, x[k], x[k]); return J.pow(s, 0.5); };
/** A mass in Kerr–Schild coordinates: g = η − (2M/r) l l with l = (1, x/r, y/r, z/r). */
export const massMetric = (M = 1) => (x, d) => { const r = radius(x, d), i = J.pow(r, -1), l = [J.con(1, d), ...[1, 2, 3].map((k) => J.mul(x[k], i))]; return R4.map((a) => R4.map((b) => { const e = J.scale(J.mul(i, J.mul(l[a], l[b])), -2 * M); if (a === b) e[0] += a ? -1 : 1; return e; })); };
export const powerMetric = (n) => (x, d) => { const s = J.scale(J.pow(x[0], 2 * n), -1); return diagonal(d, J.con(1, d), s, s, s); };
export const deSitterMetric = (H = 1) => (x, d) => { const s = J.scale(J.exp(J.scale(x[0], 2 * H)), -1); return diagonal(d, J.con(1, d), s, s, s); };
export const flatMetric = (x, d) => diagonal(d, J.con(1, d), J.con(-1, d), J.con(-1, d), J.con(-1, d));
/** A lump without any symmetry built in; w is its size. */
export const lump = (w) => (x, d) => { const at = (a, b, c, e, f) => J.scale(J.sin(x.reduce((s, xi, i) => J.add(s, xi, [a, b, c, e][i]), J.con(f, d))), w); return sym([
  [at(0.7, 0.9, 0.3, -0.5, 0.2), at(0.4, -0.6, 0.8, 0.1, 1), at(0, 0.5, 0.3, 0.7, 2), at(-0.3, 0.2, 0.6, 0.4, 0.6)], [0, at(0.5, 0.2, 1.1, 0.3, 0.4), at(0.3, 0.7, -0.4, 0.5, 1.4), at(0.2, 0.6, 0.5, -0.7, 2.2)],
  [0, 0, at(-0.6, 0.8, 0.3, 0.9, 1.7), at(0.5, -0.3, 0.7, 0.2, 0.9)], [0, 0, 0, at(0.3, 0.6, -0.8, 0.4, 2.6)]]); };
/** A lump that is steady in the time coordinate and round about the z-axis: spatial part and g_tt only. */
export const ring = (w) => (x, d) => { const s = J.add(J.mul(x[1], x[1]), J.mul(x[2], x[2])), z2 = J.mul(x[3], x[3]), h = J.scale(J.exp(J.scale(J.add(s, z2, 2.5), -0.25)), w), k = J.scale(J.mul(h, J.shift(z2, 0.5)), -0.8); return diagonal(d, h, k, k, J.scale(h, 0.6)); };
export const plus = (A, B) => (x, d) => { const a = A(x, d), b = B(x, d); return a.map((r, i) => r.map((e, j) => J.add(e, b[i][j]))); };

/** The reader's metric ds² = A dt² + 2B dt dx − C (dx² + dy² + dz²): formulas in t, x, y, z, evaluated on series. */
export const formulaMetric = (A, B, C) => (x, d) => { const b = B(x), c = J.scale(C(x), -1), o = () => J.con(0, d); return [[A(x), b, o(), o()], [b, c, o(), o()], [o(), o(), c, o()], [o(), o(), o(), c]]; };
const FN = { sin: J.sin, cos: J.cos, exp: J.exp, ln: J.log, log: J.log, sqrt: (a) => J.pow(a, 0.5) };
/** Same grammar as M.compileExpr for + − * / ^, brackets, implicit products and the functions in FN. Returns { f, error }. */
export function compileSeries(src) {
  const s = String(src).replace(/\*\*/g, '^').replace(/[−–]/g, '-').replace(/[·×]/g, '*'); let i = 0; const fail = (m) => { throw new Error(m); }, peek = () => { while (/\s/.test(s[i] ?? '')) i++; return s[i]; }, isNum = (f) => f.num !== undefined;
  const con = (num) => Object.assign((x) => J.con(num, order(x[0])), { num });
  const atom = () => {
    const c = peek(); if (c === '(') { i++; const e = sum(); if (peek() !== ')') fail('a bracket is not closed'); i++; return e; }
    const n = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(s.slice(i)); if (n) { i += n[0].length; return con(+n[0]); }
    const w = /^(sin|cos|exp|sqrt|log|ln|pi|[txyz])/.exec(s.slice(i)); if (!w) fail(c === undefined ? 'the formula ends too early' : `cannot read “${s.slice(i, i + 6)}”`); i += w[0].length;
    if (w[0] === 'pi') return con(Math.PI); const k = 'txyz'.indexOf(w[0]); if (w[0].length === 1) return (x) => x[k];
    const a = peek() === '(' ? atom() : power(); return (x) => FN[w[0]](a(x)); };
  const power = () => { const b = atom(); if (peek() !== '^') return b; i++; const e = sign(); if (!isNum(e)) fail('a power must be a plain number'); const p = e.num; if (isNum(b)) return con(b.num ** p); return (x) => { if (Number.isInteger(p) && p >= 0 && p <= 12) { const v = b(x); let r = J.con(1, order(v)); for (let q = 0; q < p; q++) r = J.mul(r, v); return r; } return J.pow(b(x), p); }; };
  const sign = () => { const c = peek(); if (c === '-') { i++; const a = sign(); return isNum(a) ? con(-a.num) : (x) => J.scale(a(x), -1); } if (c === '+') { i++; return sign(); } return power(); };
  const prod = () => { let a = sign(); for (;;) { const c = peek(), l = a; if (c === '*') { i++; const b = sign(); a = (x) => J.mul(l(x), b(x)); } else if (c === '/') { i++; const b = sign(); if (isNum(l) && isNum(b)) a = con(l.num / b.num); else a = (x) => J.mul(l(x), J.pow(b(x), -1)); } else if (c !== undefined && /[0-9.(a-z]/.test(c)) { const b = power(); a = (x) => J.mul(l(x), b(x)); } else return a; } };
  const sum = () => { let a = prod(); for (;;) { const c = peek(), l = a; if (c !== '+' && c !== '-') return a; i++; const b = prod(), k = c === '+' ? 1 : -1; a = (x) => J.add(l(x), b(x), k); } };
  try { if (!s.trim()) fail('empty formula'); const f = sum(); if (peek() !== undefined) fail(`cannot read “${s.slice(i, i + 6)}”`); return { f, error: null }; } catch (e) { return { f: null, error: e.message }; }
}
/** One time and three space directions? All roots of det(g − x) are real, so its sign changes count the positive ones exactly. */
export const lorentz = (g) => { let M = R4.map(() => [0, 0, 0, 0]), c = 1, signs = [1]; for (let k = 1; k <= 4; k++) { M = R4.map((a) => R4.map((b) => R4.reduce((t, e) => t + g[a][e] * M[e][b], 0) + (a === b ? c : 0))); c = -R4.reduce((t, a) => t + R4.reduce((q, e) => q + g[a][e] * M[e][a], 0), 0) / k; if (Math.abs(c) > 1e-14) signs.push(Math.sign(c)); else if (k === 4) return false; } return signs.slice(1).filter((x, i) => x !== signs[i]).length === 1; };

/* ── 7.9: a flat chart built by carrying a frame. Metrics dq² ± f(q)² ds² ── */
/** Surfaces dq² + f² dφ²: f, f′ and K = −f″/f; place(q, φ) in space. half is the half-angle of the cone. */
export const SURFACES = {
  plane: () => ({ f: (q) => q, df: () => 1, K: () => 0, start: 1, place: (q, p) => [q * Math.sin(p), -q * Math.cos(p), 0] }),
  cylinder: () => ({ f: () => 1, df: () => 0, K: () => 0, start: 0, place: (q, p) => [Math.sin(p), -Math.cos(p), 0.8 - q] }),
  cone: (half) => { const s = Math.sin(half), c = Math.cos(half); return { f: (q) => q * s, df: () => s, K: () => 0, start: 0.8, place: (q, p) => [q * s * Math.sin(p), -q * s * Math.cos(p), 1.3 * c - q * c] }; },
  sphere: () => ({ f: Math.sin, df: Math.cos, K: () => 1, start: 0.6, place: (q, p) => [Math.sin(q) * Math.sin(p), -Math.sin(q) * Math.cos(p), Math.cos(q)] }),
};
const arc = (f, df, s) => { const a = df * s; return Math.abs(a) < 1e-9 ? [f * s, (f * df * s * s) / 2] : [(f / df) * Math.sin(a), (f / df) * (1 - Math.cos(a))]; };
/** End of the two routes in the flat chart. A: first along s, then along q. B: first along q, then along s. The frame starts as (right, down). */
export function unroll(S, q0, dq, s, route) {
  if (route === 'A') { const [x, y] = arc(S.f(q0), S.df(q0), s), a = S.df(q0) * s; return { x: x + dq * Math.sin(a), y: y - dq * Math.cos(a), turn: a }; }
  const [x, y] = arc(S.f(q0 + dq), S.df(q0 + dq), s); return { x, y: y - dq, turn: S.df(q0 + dq) * s };
}
/** Spacetimes with |g_qq| = 1 and |g_ss| = f². q is a distance (time runs along s), or for Milne a time (s is a distance). */
export const SPACES = {
  rindler: () => ({ f: (q) => q / 4, df: () => 1 / 4, metric: (x, d) => diagonal(d, J.scale(J.mul(x[1], x[1]), 1 / 16), J.con(-1, d), J.con(-1, d), J.con(-1, d)), at: (q) => [0, q, 0, 0] }),
  milne: () => ({ timelike: true, f: (q) => q / 4, df: () => 1 / 4, metric: (x, d) => diagonal(d, J.con(1, d), J.scale(J.mul(x[0], x[0]), -1 / 16), J.con(-1, d), J.con(-1, d)), at: (q) => [q, 0, 0, 0] }),
  // proper distance from r = 4 outwards; dN/dl = M/r² exactly
  mass: (M) => { const r = (q) => radiusAt(M, q - 4); return { r, f: (q) => Math.sqrt(1 - (2 * M) / r(q)), df: (q) => M / r(q) ** 2, metric: (x, d) => { const n = J.shift(J.scale(J.pow(x[1], -1), -2 * M), 1), s = J.sin(x[2]), r2 = J.mul(x[1], x[1]); return diagonal(d, n, J.scale(J.pow(n, -1), -1), J.scale(r2, -1), J.scale(J.mul(r2, J.mul(s, s)), -1)); }, at: (q) => [0, r(q), Math.PI / 2, 0] }; },
  desitter: () => ({ f: (q) => Math.cos(q / 8), df: (q) => -Math.sin(q / 8) / 8, metric: (x, d) => { const c = J.cos(J.scale(x[1], 1 / 8)), k = J.scale(J.sin(J.scale(x[1], 1 / 8)), 8), s = J.sin(x[2]), k2 = J.mul(k, k); return diagonal(d, J.mul(c, c), J.con(-1, d), J.scale(k2, -1), J.scale(J.mul(k2, J.mul(s, s)), -1)); }, at: (q) => [0, q, Math.PI / 2, 0] }),
};
/** Proper distance from r = 4 to r, and its inverse. */
export const distanceTo = (M, r) => { const F = (u) => Math.sqrt(u * (u - 2 * M)) + 2 * M * Math.log((Math.sqrt(u) + Math.sqrt(u - 2 * M)) / Math.sqrt(2 * Math.max(M, 1e-300))); return M < 1e-9 ? r - 4 : F(r) - F(4); };
export function radiusAt(M, l) { if (M < 1e-9) return 4 + l; let r = 4 + l * Math.sqrt(1 - M / 2); for (let i = 0; i < 40; i++) { const h = (distanceTo(M, r) - l) * Math.sqrt(1 - (2 * M) / r); r -= h; if (Math.abs(h) < 1e-13) break; } return r; }
const boost = (f, df, s) => { const a = df * s; return Math.abs(a) < 1e-9 ? [f * s, (f * df * s * s) / 2] : [(f / df) * Math.sinh(a), (f / df) * (Math.cosh(a) - 1)]; };
/** Same two routes in flat spacetime; returns [T, X] and the rapidity of the carried frame. */
export function unrollSpacetime(S, q0, dq, s, route) {
  const q = route === 'A' ? q0 : q0 + dq, [along, out] = boost(S.f(q), S.df(q), s), a = S.df(q) * s, u = route === 'A' ? along + dq * Math.sinh(a) : along, w = route === 'A' ? out + dq * Math.cosh(a) : out + dq;
  return S.timelike ? { T: w, X: u, turn: a } : { T: u, X: w, turn: a };
}
/** Largest components in an orthonormal frame along the axes of a diagonal metric. */
export function sizes(metric, point) {
  const G = geometry(metric, point, 3, true), e = R4.map((a) => Math.sqrt(Math.abs(G.g[a][a]))); let gam = 0, ric = 0, rm = 0, square = 0;
  for (const a of R4) for (const b of R4) { ric = Math.max(ric, Math.abs(G.Ric[a][b][0]) / e[a] / e[b]); for (const c of R4) { gam = Math.max(gam, (Math.abs(G.Gam[a][b][c]) * e[a]) / e[b] / e[c]); for (const f of R4) { const x = (G.Rm[a][b][c][f][0] * e[a]) / e[b] / e[c] / e[f]; rm = Math.max(rm, Math.abs(x)); square += x * x * Math.sign(G.g[a][a] * G.g[b][b] * G.g[c][c] * G.g[f][f]); } } }
  return { gam, ric, R: G.R[0], rm, square };
}

/* ── 7.12: a falling ball, and a still one ── */
const step4 = (F, y, h) => { const k1 = F(y), k2 = F(y.map((v, i) => v + (h / 2) * k1[i])), k3 = F(y.map((v, i) => v + (h / 2) * k2[i])), k4 = F(y.map((v, i) => v + h * k3[i])); return y.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); };
/** Small ball dropped from rest above a mass. Time in units of √(r³/GM) at release. Axes: along the fall, across. h0: rate at which it already swells.
 *  Along a radial fall from rest r″ = −M/r² in proper time, with along″ = 2M/r³ along and across″ = −M/r³ across: exact in general relativity too. */
export function ballNearMass(h0, tEnd, n = 240) { const F = ([r, u, a, da, b, db]) => { const k = r ** -3; return [u, -(r ** -2), da, 2 * k * a, db, -k * b]; }; let y = [1, 0, 1, h0, 1, h0]; const out = [{ t: 0, a: 1, b: 1, r: 1 }]; for (let i = 1; i <= n; i++) { y = step4(F, y, tEnd / n); out.push({ t: (i * tEnd) / n, a: y[2], b: y[4], r: y[0] }); } return out; }
/** Ball inside uniform matter with pressure p = wρc² that is at rest at the moment of release. Time in units of 1/√(4πGρ). */
export function ballInMatter(w, h0, tEnd, n = 240) { const F = ([s, ds, a, da]) => { const k = ((1 + 3 * w) / 3) * s ** (-3 * (1 + w)); return [ds, -k * s, da, -k * a]; }; let y = [1, 0, 1, h0]; const out = [{ t: 0, a: 1, b: 1, r: 1 }]; for (let i = 1; i <= n; i++) { y = step4(F, y, tEnd / n); if (!(y[0] > 0.02 && y[2] > 0)) break; out.push({ t: (i * tEnd) / n, a: y[2], b: y[2], r: y[0] }); } return out; }
/** R_ab u^a u^b in units of 4πGρ for matter p = wρ streaming at speed v past the ball, and its split into along and across. */
export const ricciSeen = (w, v) => { const g2 = 1 / (1 - v * v), along = (1 + 3 * w) / 3, across = along + (1 + w) * (g2 - 1); return { along, across, total: along + 2 * across, density: (1 + w) * g2 - w }; };
/** Area of the geodesic disc about the origin of z = (a x² + b y²)/2: geodesics and Jacobi fields j″ = −K j, integrated outwards. */
export function disc(a, b, rMax, { rays = 32, steps = 60 } = {}) {
  const h = rMax / steps, K = (x, y) => (a * b) / (1 + a * a * x * x + b * b * y * y) ** 2, F = ([x, y, u, v, j, dj]) => { const q = (a * u * u + b * v * v) / (1 + a * a * x * x + b * b * y * y); return [u, v, -a * x * q, -b * y * q, dj, -K(x, y) * j]; };
  const Y = Array.from({ length: rays }, (_, i) => { const p = (2 * Math.PI * i) / rays; return [0, 0, Math.cos(p), Math.sin(p), 0, 1]; }), rings = [Y.map(() => [0, 0])], girth = [0], area = [0];
  for (let s = 1; s <= steps; s++) { let mid = 0; Y.forEach((y, i) => { const m = step4(F, y, h / 2); mid += Math.max(0, m[4]); Y[i] = step4(F, m, h / 2); }); girth.push((Y.reduce((t, y) => t + Math.max(0, y[4]), 0) * 2 * Math.PI) / rays); area.push(area[s - 1] + (h / 6) * (girth[s - 1] + (4 * mid * 2 * Math.PI) / rays + girth[s])); rings.push(Y.map((y) => [y[0], y[1]])); }
  return { rings, area, girth, r: girth.map((_, i) => i * h), K: a * b, focus: Y.some((y) => y[4] <= 0) };
}

/* ── 7.13: any expansion a = exp(q(t)), q the cubic through four points at t = 0, 1, 2, 3 ── */
export function expansion(values) {
  const [y0, y1, y2, y3] = values.map(Math.log), d1 = y1 - y0, d2 = y2 - 2 * y1 + y0, d3 = y3 - 3 * y2 + 3 * y1 - y0; // Newton's forward form
  const c0 = y0, c1 = d1 - d2 / 2 + d3 / 3, c2 = d2 / 2 - d3 / 2, c3 = d3 / 6;
  return (t) => { const H = c1 + 2 * c2 * t + 3 * c3 * t * t, dH = 2 * c2 + 6 * c3 * t, a = Math.exp(c0 + t * (c1 + t * (c2 + t * c3))); return { a, H, dH, ddH: 6 * c3 }; };
}
/** Trial law R_ab − cR g_ab = 8πG T_ab in the universe a(t). ρ and p in units of 1/(8πG); energy of a comoving cube and the work of its pressure, per unit time. */
export function budget({ a, H, dH, ddH }, c) {
  const b = dH + H * H, db = ddH + 2 * H * dH, R = -6 * (b + H * H), dR = -6 * (db + 2 * H * dH), rho = -3 * b - c * R, drho = -3 * db - c * dR, p = b + 2 * H * H + c * R, v = a ** 3;
  return { rho, p, gain: v * (drho + 3 * H * rho), work: -3 * H * p * v, R };
}

/* ── 7.14 ── */
/** Orbit in the equatorial plane of Schwarzschild, M = 1, by the second-order equations u̇ + Γuu = a, so that E and L are not put in by hand. */
export function flight({ r0 = 12, v = 0.3, thrust = 0, from = 300, last = 60, end = 1200, n = 2400 }) {
  const f0 = 1 - 2 / r0, g = 1 / Math.sqrt(1 - v * v), h = end / n; let y = [0, r0, 0, g / Math.sqrt(f0), 0, (g * v) / r0], tau = 0, work = 0, push = 0; const out = [];
  const rate = ([, r, , ut, ur, up], burn) => { const f = 1 - 2 / r, N = Math.sqrt(f), G = N * ut, P = Math.hypot(ur / N, r * up), e = burn && P > 1e-9 ? thrust : 0, at = (e * P) / N, ar = (e * G * ur) / P || 0, ap = (e * G * up) / P || 0; return [ut, ur, up, -(2 / (r * r * f)) * ut * ur + at, -(f / (r * r)) * ut * ut + (ur * ur) / (r * r * f) + r * f * up * up + ar, (-2 / r) * ur * up + ap, f * at, r * r * ap]; };
  const save = () => { const [t, r, p, ut, ur, up] = y, f = 1 - 2 / r; out.push({ tau, t, r, p, E: f * ut, L: r * r * up, local: Math.sqrt(f) * ut, work, push, norm: f * ut * ut - (ur * ur) / f - r * r * up * up }); }; save();
  for (let i = 0; i < n; i++) { const burn = thrust !== 0 && tau >= from - 1e-9 && tau < from + last - 1e-9; let z = [...y, 0, 0]; const m = Math.max(1, Math.ceil(40 * h * (Math.abs(y[4]) / y[1] + (2 * (Math.abs(y[4]) + y[3])) / (y[1] * (y[1] - 2))))); for (let k = 0; k < m; k++) { z = step4((q) => rate(q, burn), z, h / m); if (!(z[1] > 2.05)) break; } if (!(z[1] > 2.05) || !z.every(Number.isFinite)) return { rows: out, fate: 'in' }; y = z.slice(0, 6); work += z[6]; push += z[7]; tau += h; save(); if (y[1] > 80) return { rows: out, fate: 'out' }; }
  return { rows: out, fate: 'orbit' };
}
export const UNIVERSES = { still: () => ({ a: 1, H: 0 }), matter: (t) => ({ a: (1 + 1.5 * t) ** (2 / 3), H: 1 / (1 + 1.5 * t) }), desitter: (t) => ({ a: Math.exp(t), H: 1 }) };
/** Free particle leaving us at t = 0 with speed v0. Momentum p per mass against the local galaxies from dp/dt = −Hp, not from p ∝ 1/a. Time in units of 1/H at the start. */
export function drift(kind, v0, tEnd = 3, n = 300) {
  const U = UNIVERSES[kind]; let p = v0 / Math.sqrt(1 - v0 * v0), x = 0; const h = tEnd / n, F = (t, q) => { const { a, H } = U(t); return [-H * q, q / Math.sqrt(1 + q * q) / a]; }, out = [];
  for (let i = 0; i <= n; i++) { const t = i * h, { a, H } = U(t), g = Math.sqrt(1 + p * p), R = a * x; out.push({ t, a, H, x, R, p, energy: g, comoving: p * a, fixed: g + H * R * p, clock: 1 - (H * R) ** 2 }); const k1 = F(t, p), k2 = F(t + h / 2, p + (h / 2) * k1[0]), k3 = F(t + h / 2, p + (h / 2) * k2[0]), k4 = F(t + h, p + h * k3[0]); p += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); x += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); }
  return out;
}
/** Conditions L_K Riem = 0 and L_K ∇Riem = 0 on the ten numbers (K^a, ∇_a K_b) at one point: rows of a matrix with ten columns. */
export function killingRows(metric, point) {
  const G = geometry(metric, point, 4, true), Gm = G.Gam, g1 = G.Gjet.map((m) => m.map((r) => r.map((e) => J.cut(e, 1)))), T0 = new Float64Array(256), T1 = new Float64Array(1024), T2 = new Float64Array(4096), id = (r, s, m, n) => ((r * 4 + s) * 4 + m) * 4 + n;
  // ∇_e R^r_smn as series of order 1
  const D = []; for (const r of R4) for (const s of R4) for (const m of R4) for (const n of R4) { T0[id(r, s, m, n)] = G.Rm[r][s][m][n][0]; for (const e of R4) { const o = J.diff(G.Rm[r][s][m][n], e).slice(); for (const l of R4) { addTo(o, g1[r][e][l], J.cut(G.Rm[l][s][m][n], 1)); addTo(o, g1[l][e][s], J.cut(G.Rm[r][l][m][n], 1), -1); addTo(o, g1[l][e][m], J.cut(G.Rm[r][s][l][n], 1), -1); addTo(o, g1[l][e][n], J.cut(G.Rm[r][s][m][l], 1), -1); } const k = id(r, s, m, n) * 4 + e; D[k] = o; T1[k] = o[0]; } }
  const pos = [1024, 256, 64, 16, 4], five = (i) => [i >> 8, (i >> 6) & 3, (i >> 4) & 3, (i >> 2) & 3, i & 3];
  for (let i = 0; i < 1024; i++) { const q = five(i); for (const f of R4) { let v = D[i][1 + f]; q.forEach((c, k) => { const w = pos[k] / 4, base = i - c * w; for (const l of R4) v += k ? -Gm[l][f][c] * T1[base + l * w] : Gm[c][f][l] * T1[base + l * w]; }); T2[i * 4 + f] = v; } }
  const rows = [], PL = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], up = PL.map(([a, b]) => R4.map((e) => R4.map((c) => (e === a ? G.inv[b][c] : 0) - (e === b ? G.inv[a][c] : 0)))); // ∇_e K^c for each unit antisymmetric ∇K
  const lie = (T, dT, rank) => { const N = 4 ** rank; for (let i = 0; i < N; i++) { const row = new Float64Array(10); for (const e of R4) row[e] = dT[i * 4 + e]; for (let k = 0; k < rank; k++) { const w = 4 ** (rank - 1 - k), c = Math.floor(i / w) % 4, base = i - c * w; for (const l of R4) { const t = T[base + l * w]; if (t) up.forEach((U, j) => { row[4 + j] += k ? U[c][l] * t : -U[l][c] * t; }); } } if (row.some((x) => x)) rows.push(row); } };
  lie(T0, T1, 4); lie(T1, T2, 5); return rows;
}
/** Singular values of a matrix given by rows, largest first (one-sided Jacobi on the ten columns, after a QR step). */
export function singular(rows, n = 10) {
  const C = Array.from({ length: n }, (_, j) => Float64Array.from(rows, (r) => r[j])), dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
  // Householder reduction to a 10 × 10 triangle keeps small values accurate
  const m = rows.length; if (m > n) for (let k = 0; k < n; k++) { let s = 0; for (let i = k; i < m; i++) s += C[k][i] ** 2; s = Math.sqrt(s); if (!s) continue; const v = C[k].slice(k); v[0] += v[0] < 0 ? -s : s; const vv = dot(v, v); for (let j = k; j < n; j++) { const c = C[j].subarray(k), q = (2 * dot(v, c)) / vv; for (let i = 0; i < v.length; i++) c[i] -= q * v[i]; } }
  const A = C.map((c) => Float64Array.from({ length: n }, (_, i) => c[i] ?? 0));
  for (let sweep = 0; sweep < 30; sweep++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { const a = dot(A[p], A[p]), b = dot(A[q], A[q]), c = dot(A[p], A[q]); if (Math.abs(c) <= 1e-15 * Math.sqrt(a * b) || !c) continue; off = 1; const z = (b - a) / (2 * c), t = (Math.sign(z) || 1) / (Math.abs(z) + Math.hypot(1, z)), cs = 1 / Math.hypot(1, t), sn = cs * t; for (let i = 0; i < n; i++) { const x = A[p][i], y = A[q][i]; A[p][i] = cs * x - sn * y; A[q][i] = sn * x + cs * y; } } if (!off) break; }
  return A.map((c) => Math.sqrt(dot(c, c))).sort((a, b) => b - a);
}
