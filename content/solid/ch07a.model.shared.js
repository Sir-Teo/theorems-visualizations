// Models for Solid Mechanics 7.1–7.4.
// Units: kN, m, kN m²; v in m. Signs as in chapter 6: x right, y and v up, loads P and q positive DOWN, sagging M positive,
// dV/dx = −q, dM/dx = V, so EI v″ = +M and (EI v″)″ = −q.

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Gaussian elimination with partial pivoting; A and b are overwritten. */
function solveLinear(A, b) {
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
    [A[k], A[p]] = [A[p], A[k]]; [b[k], b[p]] = [b[p], b[k]];
    for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; if (!f) continue; for (let j = k; j < n; j++) A[i][j] -= f * A[k][j]; b[i] -= f * b[k]; }
  }
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) b[i] -= A[i][j] * b[j]; b[i] /= A[i][i]; }
  return b;
}

/**
 * The fourth-order equation (EI v″)″ = −q, solved piece by piece. Between nodes (loads, supports, steps of EI) v is a polynomial of
 * degree 4; the pieces are joined by the conditions that v and v′ are continuous and that force and moment balance at every node.
 * spec = { L, EI: number | [[xEnd, EI], …], q, P: [[x, P], …], supports: [{ x, v: true, th: true }, …], hinge: x }
 */
export function solveBeam({ L, EI, q = 0, P = [], supports, hinge = null }) {
  const steps = typeof EI === 'number' ? [[L, EI]] : EI, tiny = 1e-9 * L, xs = [];
  for (const x of [0, L, ...steps.map((s) => s[0]), ...P.map((p) => p[0]), ...supports.map((s) => s.x), ...(hinge === null ? [] : [hinge])].sort((a, b) => a - b)) if (!xs.length || x - xs[xs.length - 1] > tiny) xs.push(x);
  const node = (x) => xs.findIndex((t) => Math.abs(t - x) <= tiny), free = hinge === null ? -1 : node(hinge), n = xs.length, stiff = (x) => steps.find((s) => x < s[0])[1];
  // unknowns: v at each node, rotation to its left and to its right (one unknown unless there is a hinge)
  let count = 0; const dof = xs.map((_, i) => { const v = count++, l = count++, r = i === free ? count++ : l; return { v, l, r }; });
  const K = Array.from({ length: count }, () => new Array(count).fill(0)), F = new Array(count).fill(0), pieces = [];
  for (let i = 0; i + 1 < n; i++) {
    const l = xs[i + 1] - xs[i], D = stiff((xs[i] + xs[i + 1]) / 2), c = D / l ** 3, d = [dof[i].v, dof[i].r, dof[i + 1].v, dof[i + 1].l];
    const k = [[12, 6 * l, -12, 6 * l], [6 * l, 4 * l * l, -6 * l, 2 * l * l], [-12, -6 * l, 12, -6 * l], [6 * l, 2 * l * l, -6 * l, 4 * l * l]], f = [-q * l / 2, -q * l * l / 12, -q * l / 2, q * l * l / 12];
    for (let a = 0; a < 4; a++) { F[d[a]] += f[a]; for (let b = 0; b < 4; b++) K[d[a]][d[b]] += c * k[a][b]; }
    pieces.push({ x0: xs[i], x1: xs[i + 1], l, D, d });
  }
  for (const [x, p] of P) F[dof[node(x)].v] -= p;
  const K0 = K.map((r) => r.slice()), F0 = F.slice(), held = [];
  for (const s of supports) { const d = dof[node(s.x)]; if (s.v) held.push(d.v); if (s.th) held.push(d.l); }
  for (const h of held) { for (let j = 0; j < count; j++) { K[h][j] = 0; K[j][h] = 0; } K[h][h] = 1; F[h] = 0; }
  const u = solveLinear(K, F);
  for (const e of pieces) { const [v1, t1, v2, t2] = e.d.map((j) => u[j]), { l, D } = e, w = q / (24 * D); e.a = [v1, t1, 3 * (v2 - v1) / l ** 2 - (2 * t1 + t2) / l - w * l * l, 2 * (v1 - v2) / l ** 3 + (t1 + t2) / l ** 2 + 2 * w * l, -w]; }
  const react = (dofs) => dofs.map((h) => K0[h].reduce((s, k, j) => s + k * u[j], -F0[h]));
  /** side 'left' gives the value just before x where something jumps. */
  const at = (x, side = 'right') => {
    const e = pieces.find((p) => (side === 'left' ? x <= p.x1 + tiny : x < p.x1 - tiny)) ?? pieces[pieces.length - 1], s = clamp(x - e.x0, 0, e.l), [a, b, c, d, g] = e.a;
    const k = 2 * c + s * (6 * d + 12 * g * s);
    return { v: a + s * (b + s * (c + s * (d + s * g))), th: b + s * (2 * c + s * (3 * d + 4 * g * s)), k, M: e.D * k, V: e.D * (6 * d + 24 * g * s), EI: e.D };
  };
  /** the point of largest |v|: ends of pieces and the zeros of the slope inside them */
  const extreme = () => {
    let best = { x: 0, v: at(0).v }; const look = (x) => { const v = at(x).v; if (Math.abs(v) > Math.abs(best.v) + 1e-15) best = { x, v }; };
    for (const e of pieces) { look(e.x1); const N = 24, th = (s) => at(e.x0 + s, s > e.l / 2 ? 'left' : 'right').th; for (let i = 0; i < N; i++) { let a = (e.l * i) / N, b = (e.l * (i + 1)) / N; const fa = th(a); if (fa * th(b) >= 0) continue; for (let j = 0; j < 50; j++) { const m = (a + b) / 2; if (fa * th(m) > 0) a = m; else b = m; } look(e.x0 + a); } }
    return best;
  };
  return { L, nodes: xs, pieces, at, extreme, reactions: supports.map((s) => { const d = dof[node(s.x)]; return { x: s.x, R: s.v ? react([d.v])[0] : 0, C: s.th ? react([d.l])[0] : 0 }; }) };
}

export const HOLD = {
  simple: (L) => [{ x: 0, v: true }, { x: L, v: true }], left: (L) => [{ x: 0, v: true, th: true }], right: (L) => [{ x: L, v: true, th: true }], propped: (L) => [{ x: 0, v: true, th: true }, { x: L, v: true }],
};

/** Bending moment and shear from the balance of forces alone, without any stiffness. Only for beams that statics can solve. */
export function statics(kind, L, q, P, x, side = 'right') {
  const on = (a) => (side === 'right' ? x >= a : x > a), W = q * L + P.reduce((s, p) => s + p[1], 0), first = (q * L * L) / 2 + P.reduce((s, p) => s + p[0] * p[1], 0);
  let V, M; // just right of x = 0, before any load there
  if (kind === 'simple') { V = W - first / L; M = 0; } else if (kind === 'left') { V = W; M = -first; } else if (kind === 'right') { V = 0; M = 0; } else throw Error('statics cannot solve ' + kind);
  return { V: V - q * x - P.reduce((s, p) => s + (on(p[0]) ? p[1] : 0), 0), M: M + V * x - (q * x * x) / 2 - P.reduce((s, p) => s + (x > p[0] ? p[1] * (x - p[0]) : 0), 0) };
}

/** The same for a beam clamped at 0, supported at L and cut by a hinge at h: the moment is zero at the hinge, which gives the reaction at L. */
export function staticsHinge(L, h, P, x) { const R = P.reduce((s, p) => s + p[1] * Math.max(0, p[0] - h), 0) / (L - h); return { M: R * (L - x) - P.reduce((s, p) => s + p[1] * Math.max(0, p[0] - x), 0) }; }

/** A gauge with three feet, c wide, set on the line: bow of the middle foot below the chord, and the curvature of the circle through the feet for small slopes. */
export function gauge(line, x, c) { const h = c / 2, bow = (line(x - h) + line(x + h)) / 2 - line(x); return { bow, k: (2 * bow) / (h * h) }; }

/** Simpson's rule for a smooth function, with n (even) strips. */
export function simpson(f, a, b, n = 200) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; }
/** Integral of f(x, side) over [a, b], split at the given jump points. */
export function pieceIntegral(f, a, b, cuts, n = 40) {
  if (b === a) return 0; if (b < a) return -pieceIntegral(f, b, a, cuts, n);
  const xs = [a, ...cuts.filter((c) => c > a + 1e-12 && c < b - 1e-12).sort((p, q) => p - q), b]; let s = 0;
  for (let i = 0; i + 1 < xs.length; i++) { const p = xs[i], q = xs[i + 1]; s += simpson((x) => f(x, x > (p + q) / 2 ? 'left' : 'right'), p, q, n); }
  return s;
}

/* ── textbook solutions for one load on two supports (7.3) ── */
export function onePoint(P, a, L, EI, x) { const b = L - a, f = (u, d) => (P * d * u * (L * L - d * d - u * u)) / (6 * L * EI); return -(x <= a ? f(x, b) : f(L - x, a)); }
export const spread = (q, L, EI, x) => -(q * x * (L ** 3 - 2 * L * x * x + x ** 3)) / (24 * EI);

/* ── a stop below the beam with a gap (7.3): it can push up, never pull down ── */
export function onStop({ L, EI, q = 0, P, stop, gap }) {
  const free = solveBeam({ L, EI, q, P, supports: HOLD.simple(L) }), v0 = free.at(stop).v; if (v0 >= -gap) return { R: 0, touch: v0 === -gap, at: free.at };
  const R = (-gap - v0) / -onePoint(1, stop, L, EI, stop); return { R, touch: true, at: solveBeam({ L, EI, q, P: [...P, [stop, -R]], supports: HOLD.simple(L) }).at };
}

/* ── past first yield (7.1): rectangular section, elastic then perfectly plastic ── */
/** Curvature ÷ curvature at first yield, for the moment m = M / M_yield; infinite at 1.5. */
export const bend = (m) => { const s = Math.sign(m), a = Math.abs(m); return a <= 1 ? m : a < 1.5 ? s / Math.sqrt(3 - 2 * a) : s * Infinity; };
/** Two supports, one load in the middle, peak moment m times the yield moment. The deflection is integrated twice from the curvature on n strips. */
export function yielded(m, L, ky, n = 800) {
  const h = L / n, k = Float64Array.from({ length: n + 1 }, (_, i) => ky * bend(m * (1 - Math.abs(1 - (2 * i) / n)))), v = new Float64Array(n + 1); let slope = 0, y = 0;
  for (let i = 0; i < n; i++) { y += slope * h + (h * h * (2 * k[i] + k[i + 1])) / 6; slope += (h * (k[i] + k[i + 1])) / 2; v[i + 1] = y; }
  for (let i = 0; i <= n; i++) v[i] -= (y * i) / n;
  return { v, k, h, line: (x) => { const t = clamp(x / h, 0, n), i = Math.min(n - 1, Math.floor(t)); return v[i] + (t - i) * (v[i + 1] - v[i]); } };
}

/* ── the exact curve of a thin cantilever with a load that stays vertical (7.2) ── */
/** φ″ = −α cos φ along the arc (length 1), φ = angle below the horizontal, φ(0) = 0, φ′(1) = 0, α = P L²/EI. The tip angle is found by bisection. */
export function elastica(alpha, n = 200) {
  const h = 1 / n, march = (tip, keep) => { // from the tip back to the clamp
    let p = tip, w = 0, x = 0, y = 0; const pts = keep ? [[0, 0]] : null;
    const g = (a) => alpha * Math.cos(a);
    for (let i = 0; i < n; i++) { const k1 = w, l1 = -g(p), k2 = w + (h / 2) * l1, l2 = -g(p + (h / 2) * k1), k3 = w + (h / 2) * l2, l3 = -g(p + (h / 2) * k2), k4 = w + h * l3, l4 = -g(p + h * k3); const q = p + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4), m = (p + q) / 2 + (h / 8) * (w - (w + (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4))); x += (h / 6) * (Math.cos(p) + 4 * Math.cos(m) + Math.cos(q)); y += (h / 6) * (Math.sin(p) + 4 * Math.sin(m) + Math.sin(q)); w += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4); p = q; if (keep) pts.push([x, y]); }
    return keep ? { x, y, pts } : p;
  };
  let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 46; i++) { const m = (lo + hi) / 2; if (march(m) > 0) hi = m; else lo = m; }
  const tip = (lo + hi) / 2, r = march(tip, true), pts = r.pts.map(([x, y]) => [r.x - x, y - r.y]).reverse(); // from the clamp at (0, 0), y up
  return { alpha, tip, drop: r.y, back: 1 - r.x, pts };
}
