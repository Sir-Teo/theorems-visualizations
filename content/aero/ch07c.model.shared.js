// Models for AERO 7.7–7.9: an air-breathing engine without moving parts, specific impulse, and rocket nozzles against height.
export const G0 = 9.80665, RU = 8314.46, R = 287.05, LBF = 4.4482216, PSI = 6894.757, ATM = 101325, IN2 = 6.4516e-4;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Root of a rising or falling f between a and b by bisection. */
export function root(f, a, b, n = 60) { const up = f(b) > f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (f(m) > 0 === up) b = m; else a = m; } return (a + b) / 2; }

/* ── 7.7 Air whose molecules may vibrate ── */
/** Gas with p = ρRT. theta: temperature of the vibration (K); 0 = heat capacity constant. No dissociation. NACA Report 1135 uses 5500 °R = 3056 K for air. */
export function gas(theta = 5500 / 1.8) {
  const h = theta ? (T) => R * (3.5 * T + theta / Math.expm1(theta / T)) : (T) => R * 3.5 * T;
  const s = theta ? (T) => { const x = theta / T, e = Math.expm1(x); return 3.5 * Math.log(T) + x / e + x - Math.log(e); } : (T) => 3.5 * Math.log(T); // entropy ÷ R at pressure 1
  const cp = theta ? (T) => { const x = theta / T, e = Math.expm1(x); return R * (3.5 + (x * x * (e + 1)) / (e * e)); } : () => 3.5 * R;
  const a = (T) => { const c = cp(T); return Math.sqrt((c / (c - R)) * R * T); };
  const ofH = (H) => { let T = H / (4 * R); for (let i = 0; i < 12; i++) { const d = (h(T) - H) / cp(T); T -= d; if (Math.abs(d) < 1e-9 * T) break; } return T; };
  const ofS = (S) => { let x = S / 4; if (!theta) return Math.exp(S / 3.5); for (let i = 0; i < 30; i++) { const T = Math.exp(x), d = ((s(T) - S) * R) / cp(T); x -= d; if (Math.abs(d) < 1e-12) break; } return Math.exp(x); };
  return { theta, h, s, cp, a, ofH, ofS };
}
export const AIR = gas(), PLAIN = gas(0);
/** A shock whose normal Mach number is Mn, crossed by a stream {T, p, V}. Mass, momentum and energy are kept; the speed along the shock does not change. */
export function shock(g, q, Mn) {
  const a = g.a(q.T), u = Mn * a, along = Math.sqrt(Math.max(0, q.V * q.V - u * u)), rho = q.p / (R * q.T), h1 = g.h(q.T); if (Mn <= 1) return { ...q, turn: 0, angle: Math.asin(Math.min(1, a / q.V)) };
  const f = (e) => g.h((q.p + rho * u * u * (1 - e)) * e / (rho * R)) - h1 - (u * u * (1 - e * e)) / 2;
  const m = Mn * Mn; let e0 = (0.4 * m + 2) / (2.4 * m), e1 = e0 * 0.98, f0 = f(e0), f1 = f(e1); for (let i = 0; i < 25 && Math.abs(e1 - e0) > 1e-13 && f1 !== f0; i++) { const e = e1 - (f1 * (e1 - e0)) / (f1 - f0); e0 = e1; f0 = f1; e1 = e; f1 = f(e); }
  const p = q.p + rho * u * u * (1 - e1), T = (p * e1) / (rho * R), un = u * e1; return { T, p, V: Math.hypot(un, along), angle: Math.atan2(u, along), turn: Math.atan2(u, along) - Math.atan2(un, along) };
}
export const mach = (g, q) => q.V / g.a(q.T);
export const total = (g, q) => g.ofH(g.h(q.T) + (q.V * q.V) / 2);
/** Isentropic change of a stream to Mach number M. */
export function toMach(g, q, M) { const H = g.h(q.T) + (q.V * q.V) / 2, S = g.s(q.T) - Math.log(q.p); let T = q.T; T = root((x) => g.h(x) + (M * M * g.a(x) ** 2) / 2 - H, 10, g.ofH(H) + 1e-6, 50); return { T, p: Math.exp(g.s(T) - S), V: M * g.a(T) }; }
export const RAMPS = 3;
const ramps = (g, q, Mn) => { const list = [q]; for (let i = 0; i < RAMPS; i++) list.push(shock(g, list[i], Math.min(Mn, mach(g, list[i])))); return list; };
/** Inlet: three ramps whose shocks are equally strong, then, for slow air, a normal shock and a widening duct. M3: Mach number wanted at the burner. p in units of the outside pressure. */
export function inlet(g, M0, T0, M3) {
  const q = { T: T0, p: 1, V: M0 * g.a(T0) }, S = g.s(T0), done = (states, end, normal) => ({ states, end, normal, recovery: Math.exp(S - g.s(end.T) + Math.log(end.p)) });
  if (M0 <= 1) return done([q], toMach(g, q, M3), null);
  if (M3 >= 1) { if (M3 >= M0) return null; const f = (n) => mach(g, ramps(g, q, n)[RAMPS]) - M3; let a = 1, b = Math.min(M0, 1.4); while (f(b) > 0 && b < M0) b += 0.4; const n = root(f, a, b, 26), st = ramps(g, q, n); return done(st, st[RAMPS], null); }
  // slow burner: the ramp strength that loses the least total pressure
  const loss = (n) => { const st = ramps(g, q, n), M = mach(g, st[RAMPS]), z = M > 1 ? shock(g, st[RAMPS], M) : st[RAMPS]; return [g.s(z.T) - Math.log(z.p), st, z]; };
  let a = 1, b = Math.min(M0, 1 + 0.45 * (M0 - 1)); const k = 0.618034; let x = b - k * (b - a), y = a + k * (b - a), fx = loss(x)[0], fy = loss(y)[0];
  for (let i = 0; i < 16; i++) { if (fx < fy) { b = y; y = x; fy = fx; x = b - k * (b - a); fx = loss(x)[0]; } else { a = x; x = y; fx = fy; y = a + k * (b - a); fy = loss(y)[0]; } }
  const [, st, z] = loss((a + b) / 2); return done(st, toMach(g, z, M3), z);
}
/** Hydrogen: heat of burning (J per kg) and the fuel–air ratio that uses all the oxygen (oxygen is 23.2% of air by mass; 4 kg of hydrogen take 32 kg). */
export const FUEL = { heat: 120e6, all: 0.232 / 8 };
/** One flight condition. limit: hottest gas allowed in the burner (K). loss: share of the exhaust speed lost to friction. Burning at constant pressure, so the gas keeps its speed in the burner. */
export function engine(g, M0, M3, limit, loss = 0, T0 = 222, ready = null) {
  if (M3 >= M0) return null; const i = ready || inlet(g, M0, T0, M3); if (!i) return null; const e = i.end, V0 = M0 * g.a(T0), h3 = g.h(e.T), most = FUEL.all * FUEL.heat, room = Math.max(0, g.h(limit) - h3), q = Math.min(most, room), f = q / FUEL.heat, T4 = q ? g.ofH(h3 + q) : e.T;
  const Te = g.ofS(g.s(T4) - Math.log(e.p)), Ve = Math.sqrt(Math.max(0, e.V * e.V + 2 * (g.h(T4) - g.h(Te)))) * (1 - loss);
  return { ...i, M0, M3, V0, T3: e.T, p3: e.p, V3: e.V, T4, M4: e.V / g.a(T4), q, f, fuel: f / FUEL.all, hot: room < most, none: room <= 0, Te, Ve, thrust: (1 + f) * Ve - V0, Tt: total(g, { T: T0, V: V0 }) };
}
/** Burner Mach number of a supersonic burner whose air is slowed until it is √(T0 × limit) hot, or to Mach 1.1 if that comes first. Null when there is nothing to slow. */
export function quick(g, M0, limit, T0 = 222) { const V0 = M0 * g.a(T0), H = g.h(T0) + (V0 * V0) / 2, T = Math.sqrt(T0 * limit), k = 2 * (H - g.h(T)), M = k > 0 ? Math.sqrt(k) / g.a(T) : 0, m = Math.max(1.1, M); return m < M0 - 0.05 ? m : null; }
/** Shape of a round engine: [station 0–12, radius ÷ that of the captured stream, temperature, speed]. Radii follow from mass flow; lengths, and the even slope of each ramp, are free. */
export function stream(g, e, T0 = 222) {
  const A = (T, p, V) => Math.sqrt((T * e.V0) / (T0 * p * V)), out = [], put = (x, T, p, V) => out.push([x, A(T, p, V), T, V]), st = e.states;
  put(0, T0, 1, e.V0); let x = 1.2; const hold = (z, r, q) => out.push([z, r, q.T, q.V]); // behind each shock the state is even while the walls close to the new width
  st.forEach((q, i) => { if (!i) { put(x, T0, 1, e.V0); return; } const was = out[out.length - 1][1]; hold(x + 1e-3, was, q); x += 0.9; put(x, q.T, q.p, q.V); });
  const last = st[st.length - 1], n = e.normal || last; if (e.normal) put(x + 1e-3, n.T, n.p, n.V); const x3 = e.normal || st.length === 1 ? 5.2 : Math.max(x + 0.3, 4.6);
  for (let i = 1; i <= 8; i++) { const w = i / 8, V = n.V + w * (e.V3 - n.V), T = g.ofH(g.h(n.T) + (n.V * n.V - V * V) / 2), p = n.p * Math.exp(g.s(T) - g.s(n.T)); put(x + 0.01 + w * (x3 - x - 0.01), T, p, V); }
  for (let i = 1; i <= 10; i++) { const w = i / 10, T = g.ofH(g.h(e.T3) + w * e.q); put(x3 + w * (7.6 - x3), T, e.p3, e.V3); }
  const h4 = g.h(e.T4), S = g.s(e.T4) - Math.log(e.p3); for (let i = 1; i <= 24; i++) { const w = i / 24, T = e.T4 + (e.Te - e.T4) * w * w, p = Math.exp(g.s(T) - S), V = Math.sqrt(e.V3 * e.V3 + 2 * (h4 - g.h(T))); put(7.6 + 3 * w, T, p, V); } put(12, out.at(-1)[2], 1, out.at(-1)[3]);
  return { pts: out, shocks: st.slice(1).map((_, i) => 1.2 + 0.9 * i).concat(e.normal ? [x] : []), burner: [x3, 7.6] };
}
/** Heat added to a stream in a duct of constant area: pressure ratio reached, or null if the stream chokes first. */
export function duct(g, T, M, q) {
  const V = M * g.a(T), rho = 1 / (R * T), m = rho * V, P = 1 + m * V, H = g.h(T) + (V * V) / 2 + q, f = (u) => g.h(((P - m * u) * u) / (m * R)) + (u * u) / 2 - H; // p = 1 at the entrance
  // f(u) falls from the supersonic side to a lowest value at Mach 1
  let lo = V * 0.2, hi = V; const top = (u) => f(u); let a = lo, b = hi; for (let i = 0; i < 60; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (top(x) < top(y)) a = x; else b = y; } const peak = (a + b) / 2; if (f(peak) < 0) return null;
  const u = root(f, peak, hi, 50), p = P - m * u, T2 = (p * u) / (m * R); return { p, T: T2, M: u / g.a(T2), V: u };
}
/** Total-pressure recovery of the U.S. military specification, as given by NASA Glenn; used here up to Mach 5. */
export const milSpec = (M) => (M <= 1 ? 1 : 1 - 0.075 * (M - 1) ** 1.35);

/* ── 7.8 Specific impulse ── */
/** Speed (m/s) of a gas let out from pressure ratio r = chamber ÷ exit. T in K, m in g/mol, constant heat capacity. r = Infinity gives the limit. */
export const jet = (T, m, g, r) => Math.sqrt(((2 * g) / (g - 1)) * ((RU * T) / m) * (1 - r ** (-(g - 1) / g)));
export const kelvin = (F) => (F + 459.67) / 1.8;
/** Root-mean-square relative miss of the law with one γ over a table of [T in °F, molar mass, impulse in s]. */
export const miss = (rows, g, r = 1000 / 14.7) => Math.sqrt(rows.reduce((s, [F, m, I]) => s + (jet(kelvin(F), m, g, r) / G0 / I - 1) ** 2, 0) / rows.length);
/** Speed gained by a stage with propellant volume V (m³) per tonne of everything else, or with propellant mass w per tonne. d in g/cm³ = t/m³. */
export const gain = (I, w) => I * G0 * Math.log(1 + w);
/** Thrust (N) that a jet power P (W) can give at impulse I (s). */
export const push = (P, I) => (2 * P) / (I * G0);

/* ── 7.9 Rocket nozzles ── */
export const areaOf = (M, g) => (1 / M) * ((2 / (g + 1)) * (1 + ((g - 1) / 2) * M * M)) ** ((g + 1) / (2 * (g - 1)));
export const pressureOf = (M, g) => (1 + ((g - 1) / 2) * M * M) ** (-g / (g - 1));
/** Tables for one γ, stepped evenly in exit Mach number: area ratio, exit ÷ chamber pressure, thrust coefficient in a vacuum. */
export function bell(g, top = 300, n = 1200) {
  const Mt = root((M) => areaOf(M, g) - top, 1, 60), eps = new Float64Array(n + 1), p = new Float64Array(n + 1), cv = new Float64Array(n + 1), M = new Float64Array(n + 1), K = (2 * g * g) / (g - 1) * (2 / (g + 1)) ** ((g + 1) / (g - 1));
  for (let i = 0; i <= n; i++) { M[i] = 1 + ((Mt - 1) * i) / n; eps[i] = areaOf(M[i], g); p[i] = pressureOf(M[i], g); cv[i] = Math.sqrt(K * (1 - p[i] ** ((g - 1) / g))) + p[i] * eps[i]; }
  const find = (T, x, up) => { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= x === up) a = m; else b = m; } return [a, clamp((x - T[a]) / (T[b] - T[a]), 0, 1)]; }, mix = (T, [i, w]) => T[i] + w * (T[i + 1] - T[i]);
  return { g, top, at: (e) => { const k = find(eps, e, true); return { eps: e, M: mix(M, k), p: mix(p, k), cv: mix(cv, k) }; }, atPressure: (q) => { const k = find(p, q, false); return { eps: mix(eps, k), M: mix(M, k), p: q, cv: mix(cv, k) }; } };
}
/** Wall pressure ÷ outside pressure at which the flow leaves the wall: the fit in NASA SP-8120 for short contoured nozzles. b = outside ÷ chamber pressure. */
export const leaves = (b) => 0.583 * b ** 0.195;
/** Thrust coefficient (thrust ÷ chamber pressure × throat area) with outside pressure b (÷ chamber). When the rule says so the flow leaves the wall and the rest of the bell feels the outside pressure on both sides. */
export function coefficient(B, e, b, rule = true) {
  const x = B.at(e), wall = leaves(b) * b, off = rule && b > 0 && x.p < wall; if (!off) return { ...x, cf: x.cv - b * e, off: false, from: e };
  const y = B.atPressure(wall); return { ...x, cf: y.cv - b * y.eps, off: true, from: y.eps, Ms: y.M };
}
/** U.S. Standard Atmosphere 1976: pressure (Pa) at geometric height z (m) up to 86 km. */
const LAYERS = [[0, 288.15, -6.5], [11, 216.65, 0], [20, 216.65, 1], [32, 228.65, 2.8], [47, 270.65, 0], [51, 270.65, -2.8], [71, 214.65, -2]];
export function outside(z) {
  const H = (6356.766 * z) / 1000 / (6356.766 + z / 1000), k = 34.16319; let p = ATM;
  for (let i = 0; i < LAYERS.length; i++) { const [h0, T0, L] = LAYERS[i], h1 = Math.min(H, LAYERS[i + 1]?.[0] ?? 1e9), d = h1 - h0; if (d <= 0) break; p *= L ? (T0 / (T0 + L * d)) ** (k / L) : Math.exp((-k * d) / T0); } return p;
}
/** A burn that starts at rest at height a (km) with constant acceleration and ends at height b: outside pressure at n even moments, and their mean. */
export function climb(a, b, n = 60) { const p = Array.from({ length: n }, (_, i) => outside(1000 * (a + (b - a) * ((i + 0.5) / n) ** 2))); return { p, mean: p.reduce((s, x) => s + x, 0) / n }; }
export const flightMean = (B, e, pc, run, rule = true) => run.p.reduce((s, x) => s + coefficient(B, e, x / pc, rule).cf, 0) / run.p.length;

/* Jet a little above or below the outside pressure: linear theory of a round jet with a sharp edge. x and r in exit radii. */
const bessel = (n) => (x) => { let s = 0; const N = 48; for (let i = 0; i < N; i++) { const a = (Math.PI * (i + 0.5)) / N; s += Math.cos(n * a - x * Math.sin(a)); } return s / N; };
export const J0 = bessel(0), J1 = bessel(1);
export const ZEROS = Array.from({ length: 24 }, (_, i) => { const x = Math.PI * (i + 0.75); return root(J0, x - 0.4, x + 0.4, 50); });
/** Pressure in the jet as (p − outside) ÷ (exit − outside), and outward shift of the edge in exit radii per unit of (exit − outside) ÷ outside. Sums smoothed to avoid false ripples. */
export function cells(M, g) {
  const beta = Math.sqrt(M * M - 1), N = ZEROS.length, w = ZEROS.map((z, i) => { const s = (Math.PI * (i + 1)) / (N + 1); return Math.sin(s) / s; }), c = ZEROS.map((z, i) => (2 * w[i]) / (z * J1(z)));
  return { beta, at: (x, r) => { let s = 0; for (let i = 0; i < N; i++) s += c[i] * J0(ZEROS[i] * r) * Math.cos((ZEROS[i] * x) / beta); return s; }, table: (nr) => Array.from({ length: nr + 1 }, (_, j) => ZEROS.map((z, i) => c[i] * J0((z * j) / nr))), edge: (x) => { let s = 0; for (let i = 0; i < N; i++) s += ((2 * w[i]) / ZEROS[i] ** 2) * (1 - Math.cos((ZEROS[i] * x) / beta)); return (s * beta * beta) / (g * M * M); } };
}
/** Length of the first cell in exit diameters for exit ÷ outside pressure q ≥ 1: formulas (1) and (2) of NASA TR R-6 (air jets, measured from Mach 1 to 3). */
export function cellLength(M, q) { const b = Math.sqrt(M * M - 1); return q <= 2 ? 1.55 * Math.sqrt(M * M * q - 1) - 0.55 * b : 1.52 * q ** 0.437 + 1.55 * (Math.sqrt(2 * M * M - 1) - 1) - 0.55 * b + 0.5 * (Math.sqrt((q - 2) * b) / 1.55 - 1); }
export const spread = (M, g) => { const k = Math.sqrt((g + 1) / (g - 1)), b = Math.sqrt(Math.max(0, M * M - 1)); return k * Math.atan(b / k) - Math.atan(b); };
