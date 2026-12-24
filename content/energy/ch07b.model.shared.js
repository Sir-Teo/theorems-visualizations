// Models for ENERGY 7.4 to 7.6: a line between two voltages, the swing after a step, linear and full power flow, voltage at a loaded end.
export const DEG = 180 / Math.PI;
const { sin, cos, tan, asin, atan2, hypot, sqrt, abs, PI } = Math;

/* ── 7.4: two held voltages and a series impedance ── */
/** Powers at both ends of R + iX between V1 (at angle d) and V2 (at angle 0), taken from the current. Bus 1 sends P1 + iQ1, bus 2 receives P2 + iQ2. */
export function lineFlow(V1, V2, d, R, X) {
  const a = V1 * cos(d), b = V1 * sin(d), u = a - V2, z = R * R + X * X, ir = (u * R + b * X) / z, ii = (b * R - u * X) / z;
  return { a, b, ir, ii, P1: a * ir + b * ii, Q1: b * ir - a * ii, P2: V2 * ir, Q2: -V2 * ii, loss: R * (ir * ir + ii * ii), used: X * (ir * ir + ii * ii) };
}
export const sineLaw = (V1, V2, d, X) => (V1 * V2 * sin(d)) / X;
/** The angle at which the received power is greatest, and that power. */
export function topReceived(V1, V2, R, X) { const d = atan2(X, R); return { d, P: lineFlow(V1, V2, d, R, X).P2 }; }

/**
 * The swing of a machine against a stiff bus: δ'' = p − sin δ − c δ'. Power in units of the top power, time in units of 1/(natural frequency at no load).
 * It rests at power p0; then the driving power becomes p at once (ramp = 0) or rises evenly during `ramp`.
 * Lost: δ passes the unstable balance point of the final power (or 180° if there is none) while still moving outward.
 */
export function swing(p0, p, c = 0, { ramp = 0, end = 12 * PI, dt = 0.02, keep = 1 } = {}) {
  const drive = (t) => (ramp && t < ramp ? p0 + ((p - p0) * t) / ramp : p), f = (t, d, w) => drive(t) - sin(d) - c * w, edge = p < 1 ? PI - asin(p) : PI;
  let d = asin(p0), w = 0, top = d, lost = null; const rows = [[0, d, w]], n = Math.round(end / dt);
  for (let i = 0; i < n; i++) {
    const t = i * dt, h = dt / 2, a1 = f(t, d, w), a2 = f(t + h, d + h * w, w + h * a1), a3 = f(t + h, d + h * (w + h * a1), w + h * a2), a4 = f(t + dt, d + dt * (w + h * a2), w + dt * a3);
    d += (dt / 6) * (w + 2 * (w + h * a1) + 2 * (w + h * a2) + (w + dt * a3)); w += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    if (lost == null) { top = Math.max(top, d); if (d > edge && w > 0 && (!ramp || t >= ramp || d > PI)) lost = t + dt; }
    if ((i + 1) % keep === 0) rows.push([t + dt, d, w]); if (d > 5 * PI) break;
  }
  return { rows, top, lost };
}
/** Undamped: what is left of the braking area when the swing reaches the unstable balance point; positive = held. */
export const spare = (p0, p) => { const d0 = asin(p0); if (p >= 1) return -1; const m = PI - asin(p); return cos(d0) - cos(m) - p * (m - d0); };
/** The largest power that a step from p0 may reach. Undamped by equal areas, damped by trial runs. */
export function largestStep(p0, c = 0) {
  const ok = c === 0 ? (p) => spare(p0, p) >= 0 : (p) => swing(p0, p, c, { end: 80, dt: 0.04, keep: 1e9 }).lost == null;
  let a = p0, b = 1; for (let i = 0; i < (c ? 14 : 45); i++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; } return a;
}

/* ── the distributed line, no losses; power in units of the surge impedance loading ── */
export const WAVE = 294000; // km/s, assumed speed of the wave on an overhead line
export const theta = (km, hz) => (2 * PI * hz * km) / WAVE;
export const topLong = (km, hz = 60) => 1 / sin(theta(km, hz)), topLumped = (km, hz = 60) => 1 / theta(km, hz);

/* ── 7.5: linear power flow ── */
/** Solves A x = b for a dense symmetric positive definite or general matrix given as rows (Float64Array), with pivoting. A and b are overwritten. */
export function solve(A, b) {
  const n = b.length;
  for (let k = 0; k < n; k++) {
    let p = k; for (let i = k + 1; i < n; i++) if (abs(A[i][k]) > abs(A[p][k])) p = i; if (abs(A[p][k]) < 1e-11) return null;
    if (p !== k) { [A[p], A[k]] = [A[k], A[p]]; [b[p], b[k]] = [b[k], b[p]]; }
    const r = A[k]; for (let i = k + 1; i < n; i++) { const q = A[i], m = q[k] / r[k]; if (m) { for (let j = k + 1; j < n; j++) q[j] -= m * r[j]; b[i] -= m * b[k]; } }
  }
  for (let k = n - 1; k >= 0; k--) { let s = b[k]; const r = A[k]; for (let j = k + 1; j < n; j++) s -= r[j] * b[j]; b[k] = s / r[k]; } return b;
}
const square = (n) => Array.from({ length: n }, () => new Float64Array(n));
/** Connected parts: a label for each bus. */
export function parts(n, lines) { const c = Array.from({ length: n }, (_, i) => i), root = (a) => { while (c[a] !== a) a = c[a]; return a; }; for (const l of lines) c[root(l.f)] = root(l.t); return c.map((_, i) => root(i)); }
/**
 * Linear ("DC") power flow. lines: {f, t, w} with bus indices and w = 1/(x·tap) per unit; inj: MW at each bus. One bus of each part is the reference.
 * Returns angles in radians and flows in MW, or {ok: false, off: [...]} when the injections of a part do not add to zero.
 */
export function linearFlow(n, lines, inj) {
  const c = parts(n, lines), sum = {}; c.forEach((k, i) => { sum[k] = (sum[k] ?? 0) + inj[i]; }); const off = Object.entries(sum).filter(([, s]) => abs(s) > 1e-6).map(([k, s]) => ({ buses: c.flatMap((q, i) => (q === +k ? [i] : [])), sum: s })); if (off.length) return { ok: false, off, count: Object.keys(sum).length };
  const free = []; const at = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) if (c[i] !== i) { at[i] = free.length; free.push(i); }
  const L = square(free.length), b = new Float64Array(free.length); free.forEach((i, k) => { b[k] = inj[i] / 100; });
  for (const l of lines) { const i = at[l.f], j = at[l.t]; if (i >= 0) L[i][i] += l.w; if (j >= 0) L[j][j] += l.w; if (i >= 0 && j >= 0) { L[i][j] -= l.w; L[j][i] -= l.w; } }
  if (free.length) solve(L, b); const th = Array.from({ length: n }, (_, i) => (at[i] >= 0 ? b[at[i]] : 0)); return { ok: true, th, flow: lines.map((l) => 100 * l.w * (th[l.f] - th[l.t])), count: Object.keys(sum).length };
}
/** A grid of the data file in solver form. */
export function grid(D) {
  const ix = new Map(D.bus.map((b, i) => [b[0], i])), n = D.bus.length, gen = new Float64Array(n); D.pg.forEach(([b, p]) => { gen[ix.get(b)] += p; });
  const lines = D.line.map(([a, b, r, x, c, tap]) => ({ f: ix.get(a), t: ix.get(b), r, x, c, tap, w: 1 / (x * tap), name: `${a}–${b}` }));
  return { n, ids: D.bus.map((b) => b[0]), type: D.bus.map((b) => b[1]), lines, gen, held: D.bus.map((b) => b[1] >= 2), Pd: D.bus.map((b) => b[2]), Qd: D.bus.map((b) => b[3]), Gs: D.bus.map((b) => b[4]), Bs: D.bus.map((b) => b[5]), at: D.at.map(([x, y]) => [x / 1000, y / 1000]), load: D.bus.reduce((s, b) => s + b[2], 0) };
}
/** 100 MW in at bus a and out at bus b (indices): the flow on each line, which is the share in per cent. */
export function transfer(g, a, b) { const inj = new Float64Array(g.n); if (a !== b) { inj[a] = 100; inj[b] = -100; } return linearFlow(g.n, g.lines, inj); }
/** One path with the fewest lines from a to b: line indices. */
export function shortest(g, a, b) { const from = new Array(g.n).fill(null), seen = new Set([a]), q = [a]; while (q.length) { const u = q.shift(); g.lines.forEach((l, e) => { const w = l.f === u ? l.t : l.t === u ? l.f : -1; if (w >= 0 && !seen.has(w)) { seen.add(w); from[w] = [u, e]; q.push(w); } }); } const out = []; for (let u = b; u !== a; u = from[u][0]) out.push(from[u][1]); return out.reverse(); }
/** Lines whose loss would split the grid. */
export const bridges = (g) => g.lines.map((_, e) => new Set(parts(g.n, g.lines.filter((__, k) => k !== e))).size > 1);

/**
 * Full power flow by Newton's method from a flat start. All held voltages are 1 per unit; the reference bus covers the losses.
 * rk multiplies all resistances, load multiplies all loads and all planned generation. Flows in MW, mean of the two ends.
 */
export function fullFlow(g, { rk = 1, load = 1 } = {}) {
  const n = g.n, G = square(n), B = square(n), ys = g.lines.map((l) => { const r = l.r * rk, z = r * r + l.x * l.x; return [r / z, -l.x / z]; });
  g.lines.forEach((l, e) => { const [a, b] = ys[e], k = l.tap; G[l.f][l.f] += a / (k * k); B[l.f][l.f] += (b + l.c / 2) / (k * k); G[l.t][l.t] += a; B[l.t][l.t] += b + l.c / 2; G[l.f][l.t] -= a / k; B[l.f][l.t] -= b / k; G[l.t][l.f] -= a / k; B[l.t][l.f] -= b / k; });
  for (let i = 0; i < n; i++) { G[i][i] += g.Gs[i] / 100; B[i][i] += g.Bs[i] / 100; }
  const V = new Float64Array(n).fill(1), th = new Float64Array(n), A = [], Q = []; for (let i = 0; i < n; i++) { if (g.type[i] !== 3) A.push(i); if (!g.held[i]) Q.push(i); }
  const na = A.length, m = na + Q.length, P = new Float64Array(n), R = new Float64Array(n); let ok = false, steps = 0;
  for (; steps < 25; steps++) {
    P.fill(0); R.fill(0); const C = square(n), S = square(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (G[i][j] || B[i][j]) { const d = th[i] - th[j], c = cos(d), s = sin(d), v = V[i] * V[j]; C[i][j] = v * (G[i][j] * c + B[i][j] * s); S[i][j] = v * (G[i][j] * s - B[i][j] * c); P[i] += C[i][j]; R[i] += S[i][j]; }
    const b = new Float64Array(m); let worst = 0; A.forEach((i, k) => { b[k] = (load * (g.gen[i] - g.Pd[i])) / 100 - P[i]; }); Q.forEach((i, k) => { b[na + k] = (-load * g.Qd[i]) / 100 - R[i]; }); for (const x of b) worst = Math.max(worst, abs(x));
    if (!(worst < 1e6)) break; if (worst < 1e-9) { ok = true; break; }
    const J = Array.from({ length: m }, () => new Float64Array(m)); // unknowns: angles, then relative voltage changes
    A.forEach((i, k) => { A.forEach((j, q) => { J[k][q] = i === j ? -R[i] - B[i][i] * V[i] ** 2 : S[i][j]; }); Q.forEach((j, q) => { J[k][na + q] = i === j ? P[i] + G[i][i] * V[i] ** 2 : C[i][j]; }); });
    Q.forEach((i, k) => { A.forEach((j, q) => { J[na + k][q] = i === j ? P[i] - G[i][i] * V[i] ** 2 : -C[i][j]; }); Q.forEach((j, q) => { J[na + k][na + q] = i === j ? R[i] - B[i][i] * V[i] ** 2 : S[i][j]; }); });
    if (!solve(J, b)) break; A.forEach((i, k) => { th[i] += b[k]; }); Q.forEach((i, k) => { V[i] *= 1 + b[na + k]; });
  }
  if (!ok || V.some((x) => !(x > 0))) return { ok: false };
  let loss = 0; const flow = g.lines.map((l, e) => { const [a, b] = ys[e], k = l.tap, d = th[l.f] - th[l.t], c = cos(d), s = sin(d), v = (V[l.f] * V[l.t]) / k, p1 = (a * V[l.f] ** 2) / (k * k) - v * (a * c + b * s), p2 = a * V[l.t] ** 2 - v * (a * c - b * s); loss += p1 + p2; return 50 * (p1 - p2); });
  return { ok: true, V, th, flow, loss: 100 * loss, steps, angle: Math.max(...g.lines.map((l) => abs(th[l.f] - th[l.t]))), low: Math.min(...V) };
}
/** Linear against full flows on lines that carry more than a tenth of the largest full flow. */
export function compare(g, o = {}) {
  const inj = g.gen.map((p, i) => (o.load ?? 1) * (p - g.Pd[i])), lin = linearFlow(g.n, g.lines, inj), full = fullFlow(g, o); if (!full.ok) return { ok: false, lin };
  const top = Math.max(...full.flow.map(abs)), big = full.flow.map((p) => abs(p) > top / 10), err = full.flow.map((p, e) => abs((p - lin.flow[e]) / p)), list = err.filter((_, e) => big[e]).sort((a, b) => a - b), k = list.length;
  return { ok: true, lin, full, top, big, err, median: k % 2 ? list[(k - 1) / 2] : (list[k / 2 - 1] + list[k / 2]) / 2, worst: list[k - 1], at: err.reduce((b, x, e) => (big[e] && (b < 0 || x > err[b]) ? e : b), -1), count: k, loss: full.loss / ((o.load ?? 1) * g.load) };
}

/* ── 7.6: the voltage at a loaded end; the source is held at E ── */
/** Both voltages of a fixed load P + iQ behind R + iX, high one first, or null. */
export function loadVoltage(P, Q, R, X, E = 1) { const a = E * E / 2 - (R * P + X * Q), D = a * a - (R * R + X * X) * (P * P + Q * Q); if (D < -1e-14) return null; const s = sqrt(Math.max(0, D)); return [sqrt(Math.max(0, a + s)), sqrt(Math.max(0, a - s))]; }
/** The angle by which the source leads the load. */
export const loadAngle = (P, Q, R, X, V) => atan2(X * P - R * Q, V * V + R * P + X * Q);
/** Reactive power that a lossless line X brings to a load P whose voltage is V; NaN where that P cannot arrive. */
export const brought = (P, V, X, E = 1) => sqrt(((E * V) / X) ** 2 - P * P) - (V * V) / X;
/**
 * The end of a lossless line X with a load P(1 + i·tan) and a device of size S.
 * device 'cap': Q = S V²; 'auto': holds V = 1 with 0 (or `low`) … S and gives a constant S at its limit. load 'power': P is fixed; 'impedance': P V².
 * Returns {V, Vlow, state, Qs, P, Q}; state 'none' when there is no solution.
 */
export function loadedEnd({ P, ratio, X, E = 1, S = 0, device = 'cap', load = 'power', low = 0 }) {
  const Q = P * ratio, make = (V, state, Qs, Vlow = null) => { const k = load === 'power' ? 1 : V * V; return { V, Vlow, state, Qs, P: P * k, Q: Q * k }; };
  const fixedB = (B, state) => { if (load === 'impedance') { const V = E / hypot(1 + X * Q - X * B, X * P); return make(V, state, B * V * V); } const k = 1 - B * X; if (!(k > 1e-9)) return { state: 'resonance' }; const v = loadVoltage(P, Q, 0, X / k, E / k); return v ? make(v[0], state, B * v[0] ** 2, v[1]) : { state: 'none' }; };
  if (device === 'cap') return fixedB(S, 'fixed');
  const fixedQ = (q, state) => { if (load === 'power') { const v = loadVoltage(P, Q - q, 0, X, E); return v ? make(v[0], state, q, v[1]) : { state: 'none' }; } const a = 1 / X + Q, A = a * a + P * P, b = 2 * a * q + (E / X) ** 2, D = b * b - 4 * A * q * q; return D < 0 ? { state: 'none' } : make(sqrt((b + sqrt(D)) / (2 * A)), state, q); };
  const need = Q - brought(P, 1, X, E); if (Number.isFinite(need) && need >= low - 1e-12 && need <= S + 1e-12) return make(1, 'holding', need); return need < low ? fixedQ(low, 'low') : fixedQ(S, 'limit');
}
/** The largest fixed load, and its voltage: capacitor in closed form, constant reactive power from its quadratic. */
export function edge({ ratio, X, E = 1, S = 0, device = 'cap' }) {
  if (device === 'cap') { const k = 1 - S * X, e = E / k, x = X / k, h = sqrt(1 + ratio * ratio); return { P: (e * e) / (2 * x * (h + ratio)), V: e / sqrt(2 * (1 + ratio / h)) }; }
  const P = (E * E * (sqrt(1 + ratio * ratio + (4 * X * S) / (E * E)) - ratio)) / (2 * X), Vp = loadVoltage(P * (1 - 1e-12), P * ratio - S, 0, X, E); return { P, V: Vp ? Vp[0] : NaN };
}
/** Load P that a voltage V can carry on the curve of fixed ratio Q/P: the larger root, or null. */
export function noseAt(V, { ratio, X, E = 1, S = 0, device = 'cap' }) { const c = device === 'cap' ? V * V * (1 / X - S) : (V * V) / X - S, A = 1 + ratio * ratio, D = (c * ratio) ** 2 - A * (c * c - ((E * V) / X) ** 2); if (D < 0) return null; const P = (-c * ratio + sqrt(D)) / A; return P >= 0 ? P : null; }

/**
 * A long lossless line fed at 1 per unit, with a load at the far end and a device S (positive makes, negative takes reactive power).
 * Units: rated voltage and surge impedance loading. Returns the end state, the profile along the line and the reactive balance.
 */
export function longLine({ km, hz = 50, P, ratio, S, auto = false, limit = 0.8, n = 60 }) {
  const th = theta(km, hz), X = tan(th), E = 1 / cos(th), end = loadedEnd({ P, ratio, X, E, S: auto ? limit : S, device: auto ? 'auto' : 'cap', low: -limit }); if (end.V == null) return { ...end, th };
  const V2 = end.V, Q = end.Q - end.Qs, ir = end.P / V2, ii = -Q / V2, rows = []; let made = 0, used = 0; // V2 on the real axis; current I2 = conj(S)/V2
  for (let i = 0; i <= n; i++) { const y = (th * i) / n, c = cos(y), s = sin(y), a = V2 * c - ii * s, b = ir * s, p = ir * c, q = ii * c + V2 * s, v2 = a * a + b * b, i2 = p * p + q * q, k = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (th / n / 3); made += k * v2; used += k * i2; rows.push([km * (1 - i / n), sqrt(v2)]); if (i === n) end.Q1 = b * p - a * q; }
  return { ...end, th, rows: rows.reverse(), made, used, top: Math.max(...rows.map((r) => r[1])), open: E };
}
