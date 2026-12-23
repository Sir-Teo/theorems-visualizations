// Models for EM 7.1–7.4: motion of charges in given fields. SI units unless a function says otherwise.
/** CODATA 2022: e and c are exact; masses in kg. mH2 is the ion H₂⁺: two hydrogen atoms (1.00782503 u each) less one electron. */
export const K = { e: 1.602176634e-19, c: 299792458, me: 9.1093837139e-31, mp: 1.67262192595e-27, u: 1.66053906892e-27, g: 9.80665 };
K.mH2 = 2 * 1.00782503 * K.u - K.me;
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a) => Math.hypot(a[0], a[1], a[2]);
export const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

/* ── 7.1 ── */
/** Both parts of the force on a charge q (C, N/C, m/s, T → N). */
export function force(q, E, v, B) { const e = scale(E, q), b = scale(cross(v, B), q); return { e, b, sum: add(e, b) }; }
/** Velocity after the angle θ from B (along z) and the angle φ around it, counted from x. Radians. */
export const aim = (speed, theta, phi) => [speed * Math.sin(theta) * Math.cos(phi), speed * Math.sin(theta) * Math.sin(phi), speed * Math.cos(theta)];
/** Boris step for d(γv)/dt = (q/m)(E + v×B). `w` is the momentum per mass γv, `c` = Infinity gives Newton. In a pure magnetic field |w| does not change. */
export function boris(x, w, E, B, k, dt, c = Infinity) {
  const h = (k * dt) / 2, a = add(w, E, h), g = Math.sqrt(1 + dot(a, a) / (c * c)), t = scale(B, h / g), s = 2 / (1 + dot(t, t)), b = add(a, cross(add(a, cross(a, t)), t), s), out = add(b, E, h);
  return { x: add(x, out, dt / Math.sqrt(1 + dot(out, out) / (c * c))), w: out };
}
/** Flight in uniform fields, n steps of dt; velocities belong to the same times as the positions (half step at each end). */
export function flight(q, m, E, B, v0, T, n) {
  const dt = T / n, k = q / m, xs = [[0, 0, 0]], vs = [v0], ts = [0]; let x = xs[0], w = v0;
  for (let i = 1; i <= n; i++) { const half = add(x, w, dt / 2), r = boris(half, w, E, B, k, dt); w = r.w; x = add(half, w, dt / 2); xs.push(x); vs.push(w); ts.push(i * dt); }
  return { xs, vs, ts };
}
/** The same push seen by an observer who moves along x at βu (units of c). In the lab: B points into the page (cB = −1 along z), E = e along y, charge +1 moving along x at βv.
 *  Forces along y in units of qcB. Field transformation as in Tong (5.17)–(5.18). */
export function observed(bv, bu, e) {
  const g = 1 / Math.sqrt(1 - bu * bu), v = (bv - bu) / (1 - bu * bv), E = g * (e + bu), B = -g * (1 + bu * e), electric = E, magnetic = -v * B;
  return { v, E, B, electric, magnetic, sum: electric + magnetic, own: (electric + magnetic) / Math.sqrt(1 - v * v) }; // own: momentum gained per second of the charge's own clock
}

/* ── 7.2 ── */
export const gammaOf = (beta) => 1 / Math.sqrt(1 - beta * beta);
/** Revolutions per second of a charge in a field B, and the radius for a speed across the field. */
export const turns = (q, m, B, beta = 0) => (Math.abs(q) * B) / (2 * Math.PI * m * gammaOf(beta));
export const radius = (q, m, B, beta) => (gammaOf(beta) * m * beta * K.c) / (Math.abs(q) * B);
/** Period measured on an integrated orbit: time between upward passages of the starting direction, relativistic Boris steps. Units: m/(qB) = 1, c = 1. */
export function measuredPeriod(beta, n = 720) {
  const g = gammaOf(beta), dt = (2 * Math.PI * g) / n; let x = [0, 0, 0], w = [0, g * beta, 0];
  for (let i = 1; i <= 2 * n; i++) { const before = w[0], r = boris(x, w, [0, 0, 0], [0, 0, 1], 1, dt, 1); x = r.x; w = r.w; if (i > n / 2 && before < 0 && w[0] >= -1e-13) return dt * (i - w[0] / (w[0] - before)); }
  return NaN;
}
export const CAP = 1000; // gap crossings, that is 500 turns
/** One ion in a small cyclotron. It starts at rest in the middle when the voltage has the phase φ (0 = peak), is pushed at every crossing of the gap, and turns half a circle in the dees.
 *  field B (T), wavelength λ (m), peak voltage V, collector radius R (m). */
export function climb(B, lambda, V, R, phi, m = K.mH2, path = null) {
  const mc2 = (m * K.c * K.c) / K.e, w = (2 * Math.PI * K.c) / lambda, wc = (K.e * B) / m; let T = 0, a = phi, sign = 1, y = 0;
  for (let k = 1; k <= CAP; k++) {
    T += V * sign * Math.cos(a); if (T <= 0) return { T: 0, k, end: 'lost' };
    const g = 1 + T / mc2, r = (Math.sqrt(T * (T + 2 * mc2)) * K.e) / (K.c * K.e * B); if (path) { path.push([y, r, sign, T]); y -= sign * 2 * r; }
    if (r >= R) return { T, k, end: 'out', r }; a += (Math.PI * g * w) / wc; sign = -sign;
  }
  return { T, k: CAP, end: 'inside' };
}
export const PHASES = Array.from({ length: 33 }, (_, i) => ((-80 + 5 * i) * Math.PI) / 180);
/** Share of the starting phases (−80° to 80° in steps of 5°) whose ion reaches the collector. */
export const arriving = (B, lambda, V, R, m) => { let n = 0; for (const p of PHASES) if (climb(B, lambda, V, R, p, m).end === 'out') n++; return n / PHASES.length; };
export const resonantField = (lambda, m = K.mH2) => (2 * Math.PI * K.c * m) / (lambda * K.e);
/** Energy (eV) of an ion that turns in step with a radio wave of length λ at the radius r: relativistic. */
export const stepEnergy = (r, lambda, m = K.mH2) => { const b = (2 * Math.PI * r) / lambda; return ((gammaOf(b) - 1) * m * K.c * K.c) / K.e; };
export const radiusFor = (E, lambda, m = K.mH2) => { const g = 1 + (E * K.e) / (m * K.c * K.c); return (lambda * Math.sqrt(1 - 1 / (g * g))) / (2 * Math.PI); };

/* ── 7.3 ── */
/** A tangled static field without sources: the sum of three waves at right angles (Arnold, Beltrami, Childress), cell a metres. */
export function tangle(x, B0, a = 1) { const k = (2 * Math.PI) / a, [X, Y, Z] = [x[0] * k, x[1] * k, x[2] * k]; return [B0 * (Math.sin(Z) + 0.7 * Math.cos(Y)), B0 * (0.8 * Math.sin(X) + Math.cos(Z)), B0 * (0.7 * Math.sin(Y) + 0.8 * Math.cos(X))]; }
const third = 1 / (2 - Math.cbrt(2)), PARTS = [third, 1 - 2 * third, third];
/** Flight of a proton through the tangle with a uniform electric field along x. Returns positions, kinetic energy (eV), work of the electric field (eV) and the turn of the direction (degrees).
 *  Each of the n steps is made of three Boris steps (forward, back, forward), which cancels the largest error of the path and still keeps the speed in a pure magnetic field. */
export function wander(B0, E, v0, T, n, x0 = [0, 0, 0]) {
  const dt = T / n, k = K.e / K.mp, F = [E, 0, 0], xs = [x0], T_ = [], W = [0], turn = [0], half = K.mp / (2 * K.e), s0 = norm(v0); let x = x0, v = v0; T_.push(half * dot(v, v));
  for (let i = 1; i <= n; i++) { for (const p of PARTS) { const h = p * dt, mid = add(x, v, h / 2); v = boris(mid, v, F, tangle(mid, B0), k, h).w; x = add(mid, v, h / 2); } xs.push(x); T_.push(half * dot(v, v)); W.push(E * (x[0] - x0[0])); turn.push((Math.acos(Math.max(-1, Math.min(1, dot(v, v0) / (s0 * norm(v))))) * 180) / Math.PI); }
  return { xs, T: T_, W, turn };
}
/** A circle computed with three recipes, N steps per turn, for a number of turns; speed 1, radius 1, period 2π. The orbit starts at (1, 0) and runs clockwise. */
export function recipes(N, laps) {
  const h = (2 * Math.PI) / N, n = Math.round(N * laps), f = ([x, y, u, v]) => [u, v, v, -u], plus = (s, d, k) => s.map((q, i) => q + k * d[i]), out = {};
  const step = { euler: (s) => plus(s, f(s), h), rk4: (s) => { const a = f(s), b = f(plus(s, a, h / 2)), c = f(plus(s, b, h / 2)), d = f(plus(s, c, h)); return s.map((q, i) => q + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); }, boris: (s) => { const t = h / 2, k = 2 / (1 + t * t), x = s[0] + (h / 2) * s[2], y = s[1] + (h / 2) * s[3], p = s[2] + s[3] * t, q = s[3] - s[2] * t, u = s[2] + k * t * q, v = s[3] - k * t * p; return [x + (h / 2) * u, y + (h / 2) * v, u, v]; } };
  for (const name of Object.keys(step)) { let s = [0, 1, 1, 0]; const path = [[0, 1]], energy = [0]; for (let i = 0; i < n; i++) { s = step[name](s); path.push([s[0], s[1]]); energy.push(s[2] * s[2] + s[3] * s[3] - 1); } out[name] = { path, energy }; }
  return out;
}
/** A rod of length L across two upright rails, field B across both, battery of voltage V behind a resistance R. Switched on at t = 0; the rod rests on stops until the push beats its weight.
 *  Self-inductance and friction are left out. Energies in J, powers in W. */
export function lift({ V, B, L, m, R }, t) {
  const bl = B * L, need = (m * K.g) / bl, vInf = (V - need * R) / bl, tau = (m * R) / (bl * bl);
  if (vInf <= 0) { const I = V / R; return { up: false, I, v: 0, h: 0, need, vInf, tau, battery: V * I * t, heat: I * I * R * t, height: 0, motion: 0, P: { battery: V * I, heat: I * I * R, height: 0, motion: 0, across: 0 } }; }
  const x = Math.exp(-t / tau), v = -vInf * Math.expm1(-t / tau), h = vInf * (t + tau * Math.expm1(-t / tau)), I = (V - bl * v) / R, i0 = need, i1 = (V / R) - need; // I = need + i1 e^(−t/τ)
  const charge = i0 * t - i1 * tau * Math.expm1(-t / tau), heat = R * (i0 * i0 * t - 2 * i0 * i1 * tau * Math.expm1(-t / tau) - (i1 * i1 * tau * Math.expm1((-2 * t) / tau)) / 2);
  return { up: true, I, v, h, need, vInf, tau, battery: V * charge, heat, height: m * K.g * h, motion: (m * v * v) / 2, P: { battery: V * I, heat: I * I * R, height: m * K.g * v, motion: (bl * I - m * K.g) * v, across: bl * I * v }, x };
}

/* ── 7.4 ── */
/** Exact motion in E = e·cB along y, B along z, for a positive charge with starting momentum (ux, uy = 0). Units c = 1, m/(qB) = 1; s is the charge's own time.
 *  dγ/ds = e·uy, dux/ds = uy, duy/ds = eγ − ux, so uy solves uy″ = −(1 − e²)uy: a sine below e = 1, a parabola's slope at 1, a growing exponential above. */
export function crossed(e, s, ux0 = 0) {
  const k2 = 1 - e * e, z = k2 * s * s, g0 = Math.sqrt(1 + ux0 * ux0), a = e * g0 - ux0; let S, C2, C3;
  if (Math.abs(z) < 1e-3) { S = s * (1 - z / 6 + (z * z) / 120); C2 = s * s * (1 / 2 - z / 24 + (z * z) / 720); C3 = s ** 3 * (1 / 6 - z / 120 + (z * z) / 5040); } else if (k2 > 0) { const k = Math.sqrt(k2); S = Math.sin(k * s) / k; C2 = (2 * Math.sin((k * s) / 2) ** 2) / k2; C3 = (s - S) / k2; } else { const k = Math.sqrt(-k2); S = Math.sinh(k * s) / k; C2 = (2 * Math.sinh((k * s) / 2) ** 2) / -k2; C3 = (s - S) / k2; }
  return { t: g0 * s + e * a * C3, x: ux0 * s + a * C3, y: a * C2, ux: ux0 + a * C2, uy: a * S, g: g0 + e * a * C2 };
}
/** Own time at which the laboratory clock shows t (the clock only runs forward). */
export function ownTime(e, t, ux0 = 0) { let lo = 0, hi = t; for (let i = 0; i < 60; i++) { const s = (lo + hi) / 2; if (crossed(e, s, ux0).t < t) lo = s; else hi = s; } return (lo + hi) / 2; }
/** Length of one cycle on the laboratory clock, for a start at rest: 2πγd³ in units of m/(qB). */
export const cycle = (e) => 2 * Math.PI * (1 - e * e) ** -1.5;
/** Newton's motion of a slow charge q of mass m in E (along y) and B (out of the page, z), start velocity v0 along x. Drift +x for either sign. */
export function cycloid(q, m, E, B, v0, t) { const w = (q * B) / m, d = E / B, a = v0 - d; return [d * t + (a * Math.sin(w * t)) / w, (a * (Math.cos(w * t) - 1)) / w]; }
/** Deflection y (m) of a charge that enters a selector of length L along x with speed v (m/s): exact, relativistic. NaN if it never reaches the end. */
export function deflection(q, m, E, B, L, v) {
  const l = (m * K.c) / (Math.abs(q) * B), e = E / (K.c * B), b = v / K.c, u = b * gammaOf(b), goal = L / l; let lo = 0, hi = goal / u, prev = 0; const at = (s) => crossed(e, s, u).x;
  for (let i = 0; at(hi) < goal; i++) { if (i > 40) return NaN; prev = hi; hi *= 1.3; } lo = prev;
  for (let i = 0; i < 50; i++) { const s = (lo + hi) / 2; if (at(s) < goal) lo = s; else hi = s; } return Math.sign(q) * l * crossed(e, lo, u).y;
}
/** Speeds around E/B that pass a slit of half-width h (m) at the end. The search stops at 0.2 and 3 times E/B, and at 0.95 c if that comes first; `open` tells that an end was not found inside that range. */
export function passBand(q, m, E, B, L, h) {
  const v0 = E / B, out = (v) => !(Math.abs(deflection(q, m, E, B, L, v)) <= h), edge = (limit) => { const top = Math.min(limit * v0, 0.95 * K.c); let good = v0; for (let i = 1; i <= 40; i++) { const v = v0 + ((top - v0) * i) / 40; if (out(v)) { let a = good, b = v; for (let j = 0; j < 40; j++) { const c = (a + b) / 2; if (out(c)) b = c; else a = c; } return { v: a, open: false }; } good = v; } return { v: top, open: true }; };
  return { v0, low: edge(0.2), high: edge(3) };
}
/** J. J. Thomson 1897, equal deflections by the electric and the magnetic field: gas, θ × 110, H (gauss), F (1e10 emu), printed m/e (1e-7 g/emu) and v (1e9 cm/s); l = 5 cm. From an HTML transcription. */
export const THOMSON = [['air', 8, 5.5, 1.5, 1.3, 2.8], ['air', 9.5, 5.4, 1.5, 1.1, 2.8], ['air', 13, 6.6, 1.5, 1.2, 2.3], ['hydrogen', 9, 6.3, 1.5, 1.5, 2.5], ['carbonic acid', 11, 6.9, 1.5, 1.5, 2.2], ['air', 6, 5, 1.8, 1.3, 3.6], ['air', 7, 3.6, 1, 1.1, 2.8]].map(([gas, a, H, F, me, v]) => ({ gas, theta: a / 110, H, F, me, v }));
export const MODERN = ((K.me / K.e) * 1e4) / 1e-7; // m/e of the electron in 1e-7 g per emu
/** Thomson's formulas v = F/H, m/e = H²l/(Fθ), with the field multiplied by `f`. In the units of the table. */
export const reckon = (r, f = 1) => ({ v: (10 * r.F) / (r.H * f), me: ((r.H * f) ** 2 * 5) / (r.F * 1e10 * r.theta) / 1e-7 });
