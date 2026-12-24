// Models for FLUID 7.8 (lubrication), 7.9 (Hele-Shaw cell) and 7.10 (Darcy's law). Pure functions, no drawing.
export const TAU = 2 * Math.PI, RAD = Math.PI / 180;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 7.8 thin films. Wall at the bottom slides at +U; gap h falls from k (inlet, x = 0) to 1 (outlet, x = 1). ── */
/** Load of the flat pad in units of µUc²/h₁². Series near k = 1, where the closed form loses digits. */
export const flatLoad = (k) => { const e = k - 1; return Math.abs(e) < 0.02 ? e / 2 - (3 * e * e) / 4 + (33 * e ** 3) / 40 - (13 * e ** 4) / 16 : (6 * (Math.log(k) - (2 * e) / (k + 1))) / (e * e); };
/** Pressure of the flat pad in units of µUc/h₁². From dp/dx = 6(h − H)/h³ with H = 2k/(k+1). */
export const flatPressure = (k, x) => { const h = k - (k - 1) * x; return (6 * (k - 1) * x * (1 - x)) / ((k + 1) * h * h); };
/** Gap where the pressure is greatest, in units of h₁, and the place. */
export const flatPeak = (k) => ({ H: (2 * k) / (k + 1), x: k / (k + 1) });
/** Distance of the centre of pressure from the outlet, as a share of the length. */
export const flatCentre = (k, n = 400) => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n, p = flatPressure(k, x); a += p; b += p * (1 - x); } return a ? b / a : 0.5; };
/** Drag on the moving wall in units of µUc/h₁. */
export const flatDrag = (k) => { const e = k - 1; return Math.abs(e) < 1e-4 ? 1 - e / 2 : (4 * Math.log(k)) / e - 6 / (k + 1); };
/** Speed (÷ U) at the share s of the gap above the moving wall, where the gap is h and the pressure is greatest at H. */
export const filmSpeed = (s, h, H) => 1 - s - 3 * (1 - H / h) * s * (1 - s);
/** A pad made of equal level blocks: exact pressure at the edges of the blocks and load. */
export function blocks(h) {
  const n = h.length; let a = 0, b = 0; for (const x of h) { a += 1 / (x * x); b += 1 / x ** 3; }
  const H = a / b, p = [0]; let load = 0; for (const x of h) { const q = p.at(-1) + (6 * (x - H)) / x ** 3 / n; load += (p.at(-1) + q) / 2 / n; p.push(q); } p[n] = 0;
  return { H, p, load };
}
export const RAYLEIGH = { k: 1 + Math.sqrt(3) / 2, load: (4 / 9) * (2 * Math.sqrt(3) - 3) };
export const BEST_K = (() => { let a = 1.5, b = 3; for (let i = 0; i < 80; i++) { const c = a + (b - a) / 3, d = b - (b - a) / 3; if (flatLoad(c) < flatLoad(d)) a = c; else b = d; } return (a + b) / 2; })();
/** Goes once through the blocks and gives each the height between 1 and top that carries most. */
export function improve(start, top = 4) {
  const h = start.slice();
  for (let i = 0; i < h.length; i++) {
    const at = (x) => { h[i] = x; return blocks(h).load; }; let x0 = start[i], best = at(x0);
    for (let j = 0; j <= 60; j++) { const x = 1 + ((top - 1) * j) / 60, w = at(x); if (w > best + 1e-12) { best = w; x0 = x; } }
    for (let d = (top - 1) / 60; d > 1e-5; d /= 2) for (const x of [x0 - d, x0 + d]) if (x >= 1 && x <= top) { const w = at(x); if (w > best + 1e-12) { best = w; x0 = x; } }
    h[i] = x0;
  }
  return h;
}

/** Journal under a brass of half-angle arc (Reynolds 1886): gap 1 + c sin(t − t0), film pressure up to a scale. t is counted from the line of load, positive on the side where oil enters. */
export const ARC = 78.525 * RAD;
export function journal(c, t0, n = 720) {
  const d = (2 * ARC) / n, gap = (t) => 1 + c * Math.sin(t - t0); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const h = gap(-ARC + (i + 0.5) * d); a += 1 / (h * h); b += 1 / h ** 3; }
  const H = a / b, p = [0]; for (let i = 0; i < n; i++) { const h = gap(-ARC + (i + 0.5) * d); p.push(p[i] + (d * (H - h)) / h ** 3); } p[n] = 0;
  let side = 0, up = 0; for (let i = 0; i <= n; i++) { const t = -ARC + i * d; side += p[i] * Math.sin(t) * d; up += p[i] * Math.cos(t) * d; }
  const at = (t) => { const u = clamp((t + ARC) / d, 0, n - 1e-9), i = Math.floor(u); return p[i] + (u - i) * (p[i + 1] - p[i]); };
  return { p, at, gap, side, up, angle: (i) => -ARC + i * d, n };
}
/** The attitude for which the film pushes straight against the load. */
export function balanced(c, n = 720) { let a = 0.02, b = 1.1; const sign = journal(c, a, 180).side < 0; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (journal(c, m, 180).side < 0 === sign) a = m; else b = m; } return { t0: (a + b) / 2, ...journal(c, (a + b) / 2, n) }; }

/* ── 7.9 the cell ── */
/** exp(x)·K₀(x) and exp(x)·K₁(x): Abramowitz & Stegun 9.8.5–9.8.8. */
export function bessel(x) {
  if (x > 2) { const t = 2 / x, r = 1 / Math.sqrt(x), P = (c) => c.reduceRight((s, q) => s * t + q, 0); return [r * P([1.25331414, -0.07832358, 0.02189568, -0.01062446, 0.00587872, -0.0025154, 0.00053208]), r * P([1.25331414, 0.23498619, -0.0365562, 0.01504268, -0.00780353, 0.00325614, -0.00068245])]; }
  const y = (x * x) / 4, u = (x / 3.75) ** 2, l = Math.log(x / 2), e = Math.exp(x), Q = (z, c) => c.reduceRight((s, q) => s * z + q, 0);
  const i0 = Q(u, [1, 3.5156229, 3.0899424, 1.2067492, 0.2659732, 0.0360768, 0.0045813]), i1 = x * Q(u, [0.5, 0.87890594, 0.51498869, 0.15084934, 0.02658733, 0.00301532, 0.00032411]);
  return [e * (-l * i0 + Q(y, [-0.57721566, 0.4227842, 0.23069756, 0.0348859, 0.00262698, 0.0001075, 0.0000074])), (e / x) * (x * l * i1 + Q(y, [1, 0.15443144, -0.67278579, -0.18156897, -0.01919402, -0.00110404, -0.00004686]))];
}
/** Gap-averaged flow round a cylinder of radius 1 in a cell of gap g, with no slip (Brinkman's equation). psi = f(r) sin θ; side speed = f′(r). */
export function brinkman(g) {
  const k = Math.sqrt(12) / g, [K0, K1] = bessel(k), dK = -k * K0 - K1, B = -2 / (K1 + dK), A = -1 - B * K1;
  const f = (r) => r + A / r + B * bessel(k * r)[1] * Math.exp(-k * (r - 1));
  const side = (r) => { const [a, b] = bessel(k * r); return 1 - A / (r * r) + B * (-k * a - b / r) * Math.exp(-k * (r - 1)); };
  let top = 0, where = 1; for (let i = 0; i <= 600; i++) { const r = 1 + (i / 600) * Math.min(8, 6 * g + 1), u = side(r); if (u > top) { top = u; where = r; } }
  return { f, side, top, where, A };
}
export const idealSide = (r) => 1 + 1 / (r * r);

/** Closed body from its corner points: flow with speed 1 along x, outside, with the given circulation (counter-clockwise), or with a smooth trailing edge (kutta; the edge is point 0). Straight vortex sheets; the stream function is constant on the body. */
export function flowPast(pts, { kutta = false } = {}) {
  const n = pts.length, S = pts.map((p, i) => { const q = pts[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { x: p[0], y: p[1], cx: (q[0] - p[0]) / L, cy: (q[1] - p[1]) / L, L, mx: (p[0] + q[0]) / 2, my: (p[1] + q[1]) / 2 }; });
  const logs = (s, x, y) => { const u = (x - s.x) * s.cx + (y - s.y) * s.cy, w = -(x - s.x) * s.cy + (y - s.y) * s.cx, a = u, b = u - s.L, v = Math.abs(w), F = (z) => (z || w ? (z / 2) * Math.log(z * z + w * w) : 0); return F(a) - F(b) - s.L + v * (Math.atan2(a, v) - Math.atan2(b, v)); }; // ∫ ln ρ along the panel
  const m = n + 1, A = Array.from({ length: m }, () => new Float64Array(m + 1));
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = -logs(S[j], S[i].mx, S[i].my) / TAU; A[i][n] = -1; A[i][m] = -S[i].my; }
  if (kutta) { A[n][0] = 1; A[n][n - 1] = 1; } else for (let j = 0; j < n; j++) A[n][j] = S[j].L;
  for (let c = 0; c < m; c++) { let p = c; for (let i = c + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i; [A[c], A[p]] = [A[p], A[c]]; const R = A[c]; for (let i = c + 1; i < m; i++) { const q = A[i][c] / R[c]; if (q) for (let j = c; j <= m; j++) A[i][j] -= q * R[j]; } }
  const g = new Float64Array(m); for (let i = m - 1; i >= 0; i--) { let s = A[i][m]; for (let j = i + 1; j < m; j++) s -= A[i][j] * g[j]; g[i] = s / A[i][i]; }
  const level = g[n], round = S.reduce((s, q, j) => s + g[j] * q.L, 0);
  const psi = (x, y) => { let s = y; for (let j = 0; j < n; j++) s -= (g[j] * logs(S[j], x, y)) / TAU; return s - level; };
  const vel = (x, y) => { let u = 1, v = 0; for (let j = 0; j < n; j++) { const s = S[j], a = (x - s.x) * s.cx + (y - s.y) * s.cy, w = -(x - s.x) * s.cy + (y - s.y) * s.cx, b = a - s.L, t = Math.atan2(w, b) - Math.atan2(w, a), l = Math.log((a * a + w * w) / (b * b + w * w)) / 2, ut = -t, un = l, q = g[j] / TAU; u += q * (ut * s.cx - un * s.cy); v += q * (ut * s.cy + un * s.cx); } return [u, v]; };
  // potential on the skin: the sheet strength is the slip speed along it
  let phi = 0; const skin = S.map((s, j) => { const half = (g[j] * s.L) / 2, at = phi + half; phi += 2 * half; return { x: s.mx, y: s.my, nx: s.cy, ny: -s.cx, L: s.L, speed: Math.abs(g[j]), phi: at }; });
  const mean = skin.reduce((s, q) => s + q.phi * q.L, 0) / skin.reduce((s, q) => s + q.L, 0); for (const q of skin) q.phi -= mean;
  /** Potential outside the body (needs zero circulation): Green's formula with the values on the skin. */
  const pot = (x, y) => { let s = x; for (let j = 0; j < n; j++) { const q = S[j], a = (x - q.x) * q.cx + (y - q.y) * q.cy, w = -(x - q.x) * q.cy + (y - q.y) * q.cx; s -= ((Math.atan2(w, a - q.L) - Math.atan2(w, a)) * skin[j].phi) / TAU; } return s; };
  return { psi, vel, pot, skin, round, jump: phi };
}
/** Forces on the body in the cell and in the ideal flow (outward normal for counter-clockwise points). Cell: pressure −φ, unit 12µU/h² × length² ; ideal: pressure (1 − u²)/2, unit ρU² × length. */
export function forces(F) { let a = 0, b = 0, c = 0, d = 0; for (const s of F.skin) { a += s.phi * s.nx * s.L; b += s.phi * s.ny * s.L; const p = (s.speed ** 2 - 1) / 2; c += p * s.nx * s.L; d += p * s.ny * s.L; } return { drag: a, side: b, idealDrag: c, idealLift: d }; }

export const SPOKES = 8;
/** Smooth closed curve through eight points on spokes, counter-clockwise (periodic trigonometric interpolation of the radius, kept above 0.12). */
export function spokeBody(R, turn = 0, n = 96) {
  const c = Array.from({ length: SPOKES / 2 + 1 }, (_, k) => { let a = 0, b = 0; R.forEach((r, j) => { a += r * Math.cos((TAU * k * j) / SPOKES); b += r * Math.sin((TAU * k * j) / SPOKES); }); const w = (k === 0 || k === SPOKES / 2 ? 1 : 2) / SPOKES; return [a * w, b * w]; });
  return Array.from({ length: n }, (_, i) => { const t = (TAU * i) / n, r = Math.max(0.12, c.reduce((s, [a, b], k) => s + a * Math.cos(k * t) + b * Math.sin(k * t), 0)); return [r * Math.cos(t + turn), r * Math.sin(t + turn)]; });
}
/** A wing section (Joukowski, cusped tail), tail = point 0 at the right, chord 2.6. */
export function wing(turn = 0, n = 110) { const ox = -0.09, oy = 0.07, R = Math.hypot(1 - ox, oy), t0 = Math.atan2(-oy, 1 - ox); return Array.from({ length: n }, (_, i) => { const t = t0 + (TAU * i) / n, x = ox + R * Math.cos(t), y = oy + R * Math.sin(t), q = x * x + y * y, X = 0.65 * (x + x / q), Y = 0.65 * (y - y / q); return [X * Math.cos(turn) - Y * Math.sin(turn), X * Math.sin(turn) + Y * Math.cos(turn)]; }); }
export const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [p, q] = pts[j]; if (b > y !== q > y && x < ((p - a) * (y - b)) / (q - b) + a) c = !c; } return c; };

/** Flow along a gap that widens as (distance y from the edge)^m, round a "ball" of radius 1: conductance ∝ y^w with w = 3m. psi = y^(w+1) (1 − 1/r^(w+2)): w = 0 parallel plates, 1 ideal flow round a solid of revolution, 3 wedge. */
export const wedgePsi = (w, x, y) => { const r2 = x * x + y * y; return r2 <= 1 ? 0 : y ** (w + 1) * (1 - r2 ** (-(w + 2) / 2)); };
/** Height at place x of the line that starts at height b far upstream. */
export function wedgeLine(w, b, x) { let lo = Math.sqrt(Math.max(0, 1 - x * x)), hi = Math.max(3, 3 * b + 2); const goal = b ** (w + 1); for (let i = 0; i < 60; i++) { const y = (lo + hi) / 2; if (wedgePsi(w, x, y) < goal) lo = y; else hi = y; } return (lo + hi) / 2; }

/* ── 7.10 porous beds ── */
export const AREA = (Math.PI * 0.35 ** 2) / 4; // Darcy's column, m²
export const fluxOf = (litres) => litres / 6e4 / AREA; // litres per minute → m/s
/** Head per thickness needed for flux q, and back: i = q/K + b q². */
export const fluxAt = (i, K, b = 0) => { const s = 1 / K; return b * i < 1e-14 * s * s ? i * K : (2 * i) / (s + Math.sqrt(s * s + 4 * b * i)); };
/** Best K through the origin (the one with the least relative misfit, see misfit), that misfit, best power of the head. */
export function fitRuns(rows, L) {
  let a = 0, b = 0; for (const [Q, H] of rows) { const r = (fluxOf(Q) * L) / H; a += r * r; b += r; } const K = a / b, n = rows.length;
  const X = rows.map(([, H]) => Math.log(H)), Y = rows.map(([Q]) => Math.log(Q)), mx = X.reduce((s, q) => s + q, 0) / n, my = Y.reduce((s, q) => s + q, 0) / n;
  return { K, miss: misfit(rows, L, K), power: X.reduce((s, q, i) => s + (q - mx) * (Y[i] - my), 0) / X.reduce((s, q) => s + (q - mx) ** 2, 0) };
}
/** Root mean square of (measured flux ÷ flux of the law − 1). */
export const misfit = (rows, L, K, b = 0) => Math.sqrt(rows.reduce((s, [Q, H]) => s + (fluxOf(Q) / fluxAt(H / L, K, b) - 1) ** 2, 0) / rows.length);
/** Permeability (µm²) of a bed of grains d (µm) with void share e; C = 72 for straight tubes, about 180 for packed beads. */
export const bed = (d, e, C) => (d * d * e ** 3) / (C * (1 - e) ** 2);
/** Tubes with the same void and the same wall area as the grains: diameter, and spacing in a square pattern. */
export const tubes = (d, e) => { const D = ((2 / 3) * d * e) / (1 - e); return { D, gap: D * Math.sqrt(Math.PI / (4 * e)) }; };
