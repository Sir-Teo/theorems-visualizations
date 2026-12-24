// Models for ARCH 7.8–7.10. Units: m, s, kg, N; angles in degrees where the name says so.
import { walkerDamping, S05, B21, seeded, normals } from '../solid/ch07c.model.shared.js';
export { S05, B21 };
export const TAU = 2 * Math.PI, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), MPH = 0.44704;
const interp = (rows, x, f = (u) => u) => { let i = 1; while (i < rows.length - 1 && rows[i][0] < x) i++; const [a, p] = rows[i - 1], [b, q] = rows[i]; return p + ((q - p) * (f(x) - f(a))) / (f(b) - f(a)); };

/* ── 7.8 vortex shedding ── */
export const NU = { air: 1.5e-5, water: 1.0e-6 }; // kinematic viscosity, m²/s, near 20 °C, rounded
/** Limits of what the sources read support for a smooth, long, fixed cylinder in smooth wind. */
export const HIGH = 3.5e6, S_HIGH = 0.27;
/** Roshko's two formulas of 1954; null outside the ranges given for them. */
export const roshko = (R) => (R > 50 && R < 150 ? 0.212 * (1 - 21.2 / R) : R > 300 && R < 2000 ? 0.212 * (1 - 12.7 / R) : null);
/** Strouhal number at Reynolds number R from the readings [R, S]: { S, why }, S = null where no source read gives one. */
export function strouhal(R, readings) {
  const last = readings.at(-1)[0];
  if (R < readings[0][0]) return { S: null, why: R < 40 ? 'steady' : 'onset' };
  if (R <= last) return { S: interp(readings, R, Math.log), why: 'read' };
  return R > HIGH ? { S: S_HIGH, why: 'high' } : { S: null, why: 'gap' };
}
/** How many of the readings lie within a share `tol` of one fixed number S. */
export const hits = (readings, S, tol = 0.05) => readings.filter(([, s]) => Math.abs(s - S) <= tol * s + 1e-12).length;
/** Wind at which a body of diameter D sheds at frequency f, by the smooth-wind readings and by the value for high R. */
export function criticalWind(D, f, readings, nu = NU.air) {
  const U2 = (f * D) / S_HIGH, R2 = (U2 * D) / nu, last = readings.at(-1)[0]; let low = null;
  const gap = (U) => { const s = strouhal((U * D) / nu, readings).S; return (s * U) / D - f; }, top = (last * nu) / D, bottom = (readings[0][0] * nu) / D;
  if (gap(bottom) < 0 && gap(top) >= 0) { let a = bottom, b = top; for (let k = 0; k < 80; k++) { const m = (a + b) / 2; if (gap(m) < 0) a = m; else b = m; } low = b; }
  return { low, high: R2 > HIGH ? U2 : null, U2, R2, U20: (f * D) / 0.2, R20: (f * D * D) / 0.2 / nu };
}
/** The wake model of Facchinetti, de Langre and Biolley with A and e as quoted by Han and coauthors; S, drag and lift are our choices. */
export const WAKE = { S: 0.2, A: 12, e: 0.3, drag: 2, lift: 0.3 };
const wakeTerms = (U, mu, zeta) => { const Om = WAKE.S * U; return { Om, damp: 2 * zeta + ((WAKE.drag / (4 * Math.PI * WAKE.S)) * Om) / mu, push: (WAKE.lift / (16 * Math.PI * Math.PI * WAKE.S * WAKE.S * mu)) * Om * Om }; };
/**
 * y″ + damp y′ + y = push q ;  q″ + e Om (q² − 1) q′ + Om² q = A y″. Time in 1/(own angular frequency), y in diameters.
 * U: wind / (own frequency × diameter); mu: mass per metre / (density of the fluid × D²). moving: starts with a swing of 0.4 D.
 * Returns the largest swing Y and the wake frequency w (in own frequencies) over the last quarter, and a trace if asked.
 */
export function wakeRun(U, mu, zeta, moving, { T = 3200, dt = 0.05, trace = 0 } = {}) {
  const { Om, damp, push } = wakeTerms(U, mu, zeta), { A, e } = WAKE, O2 = Om * Om, eO = e * Om, n = Math.round(T / dt), from = Math.round(0.75 * n), h = dt / 2, keep = [], every = 4, start = n - Math.round(trace / dt);
  let y = moving ? 0.4 : 0, v = 0, q = moving ? 2 : 0.1, p = 0, Y = 0, c = 0, a = 0, b = 0, Q = 0;
  for (let i = 0; i < n; i++) {
    if (trace && i >= start && (i - start) % every === 0) keep.push([((i - start) * dt) / TAU, y, q]);
    const a1 = push * q - damp * v - y, b1 = A * a1 - eO * (q * q - 1) * p - O2 * q; let v2 = v + h * a1, q2 = q + h * p, p2 = p + h * b1;
    const a2 = push * q2 - damp * v2 - (y + h * v), b2 = A * a2 - eO * (q2 * q2 - 1) * p2 - O2 * q2, v3 = v + h * a2, q3 = q + h * p2, p3 = p + h * b2;
    const a3 = push * q3 - damp * v3 - (y + h * v2), b3 = A * a3 - eO * (q3 * q3 - 1) * p3 - O2 * q3, v4 = v + dt * a3, q4 = q + dt * p3, p4 = p + dt * b3;
    const a4 = push * q4 - damp * v4 - (y + dt * v3), b4 = A * a4 - eO * (q4 * q4 - 1) * p4 - O2 * q4, old = q;
    y += (dt / 6) * (v + 2 * v2 + 2 * v3 + v4); v += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); q += (dt / 6) * (p + 2 * p2 + 2 * p3 + p4); p += (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    if (i >= from) { Y = Math.max(Y, Math.abs(y)); Q = Math.max(Q, Math.abs(q)); if (old < 0 && q >= 0) { const t = i + old / (old - q); if (!c) a = t; b = t; c++; } }
  }
  return { Y, Q, w: c > 1 ? ((c - 1) * TAU) / ((b - a) * dt) : 0, keep, Om };
}
/** The same steady motion by harmonic balance, used only to check the integration: for a frequency w, the wind and the swing. */
export function harmonic(w, mu, zeta) {
  let Om = w; for (let k = 0; k < 400; k++) { const { damp } = wakeTerms(Om / WAKE.S, mu, zeta), M = wakeTerms(1 / WAKE.S, mu, zeta).push, D = (1 - w * w) ** 2 + (damp * w) ** 2, G = 1 + (WAKE.A * w * w * M * (1 - w * w)) / D; if (G <= 0) return null; Om = 0.5 * Om + (0.5 * w) / Math.sqrt(G); }
  const { damp, push } = wakeTerms(Om / WAKE.S, mu, zeta), D = (1 - w * w) ** 2 + (damp * w) ** 2;
  return { U: Om / WAKE.S, Y: (push / Math.sqrt(D)) * 2 * Math.sqrt(1 + (WAKE.A * damp * w * w * push) / (WAKE.e * Om * D)) };
}
/** Reader for the computed wake (the sign ~ stands for the backslash): eight pictures of half a period; the other half is the mirror image. phase in periods; x, y in diameters. */
export function wakeField({ text, nx, ny, x0, y0, step, top }) {
  const code = new Float32Array(text.length); for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i), u = ((c === 126 ? 92 : c) - 48) / 31 - 1; code[i] = top * u * Math.abs(u); }
  const node = (k, i, j) => { const m = ((k % 16) + 16) % 16; return m < 8 ? code[(m * ny + j) * nx + i] : -code[((m - 8) * ny + (ny - 1 - j)) * nx + i]; };
  const flat = (k, x, y) => { const u = clamp((x - x0) / step, 0, nx - 1.001), w = clamp((y - y0) / step, 0, ny - 1.001), i = Math.floor(u), j = Math.floor(w), p = u - i, q = w - j; return (1 - q) * ((1 - p) * node(k, i, j) + p * node(k, i + 1, j)) + q * ((1 - p) * node(k, i, j + 1) + p * node(k, i + 1, j + 1)); };
  return (phase, x, y) => { const s = (phase - Math.floor(phase)) * 16, k = Math.floor(s), r = s - k; return (1 - r) * flat(k, x, y) + r * flat(k + 1, x, y); };
}

/* ── 7.9 Tacoma Narrows ── */
export const DECK = { b: 11.89, h: 2.44, L: 853.4, mu: 0.0207, wind: 18.78, S: 0.11 }; // 39 ft between the cables, 8 ft girders, 2800 ft span, density ratio, 42 mph; street of the deck
/** Smooth curve through the 25 readings of Fig. 27: logarithmic decrement / density ratio against Vr = V/(b n). Below 1.67 it is only drawn towards zero wind. */
const KNOTS = [[0, 0], [0.8, 1.2], [1.67, 2.4], [2.4, 2.85], [2.9, 2.75], [3.4, 2.1], [3.8, 1.2]];
export const VR_LIMIT = 4.18, VR_MAX = 11.01, VR_MIN = 1.67;
export const airDecrement = (Vr) => (Vr >= 3.8 ? 4 * (VR_LIMIT - Vr) - 0.32 * Math.max(0, 1 - (Vr - 3.8) / 0.38) : interp(KNOTS, Vr));
export const reduced = (V, b, n) => V / (b * n);
/** Density ratio if the weight per square metre of deck stays that of 1940. */
export const densityRatio = (b) => (DECK.mu * b) / DECK.b;
/** Total logarithmic decrement of the twist: structure + air. Negative: the twist grows. */
export const twistDecrement = (V, b, n, structure) => structure + densityRatio(b) * airDecrement(reduced(V, b, n));
/** Wind above which the twist grows, or null if the curve of the tests does not reach it. */
export function growthWind(b, n, structure) { const f = (Vr) => structure + densityRatio(b) * airDecrement(Vr); if (f(VR_MAX) > 0) return null; let a = 2.9, c = VR_MAX; for (let k = 0; k < 60; k++) { const m = (a + c) / 2; if (f(m) > 0) a = m; else c = m; } return c * b * n; }
/** Size of a free twist t seconds after a start of a0 degrees. */
export const twistSize = (a0, decrement, n, t) => a0 * Math.exp(-decrement * n * t);
/** Frequency at which a fixed deck of depth h sheds vortices. */
export const streetFrequency = (V, h = DECK.h) => (DECK.S * V) / h;
/** Steady twist (degrees) if the wind were a push from outside in the rhythm of the street. still: twist (°) that a steady push of the same size gives at 18.8 m/s. */
export function drivenTwist(V, n, structure, still = 0.05) { const r = streetFrequency(V) / n; return (still * (V / DECK.wind) ** 2) / Math.hypot(1 - r * r, (structure * r) / Math.PI); }
/** Height (m) of the deck's edge and its acceleration in g when the twist swings as top·sin(2π f t). */
export function edge(topDeg, f, t, half = DECK.b / 2) { const A = (topDeg * Math.PI) / 180, w = TAU * f, th = A * Math.sin(w * t), d1 = A * w * Math.cos(w * t), d2 = -w * w * th; return { z: half * Math.sin(th), g: (half * (Math.cos(th) * d2 - Math.sin(th) * d1 * d1)) / 9.81 }; }
export const edgePeak = (topDeg, f) => { let m = 0; for (let i = 0; i <= 200; i++) m = Math.max(m, Math.abs(edge(topDeg, f, i / 200 / f / 4).g)); return m; };

/* ── 7.10 the Millennium Bridge ── */
export const SPANS = { south: { name: 'south', L: 108, f: 0.77 }, centre: { name: 'centre', L: 144, f: 0.49 }, north: { name: 'north', L: 81, f: 1.05 } }, WIDTH = 4, PER_M = 2000; // Ingenia: lengths, first sideways frequencies, 2 t per metre
export const modalMass = (L) => (PER_M * L) / 2;
/** Places of n walkers along a span of length 1. */
export const places = (n, where) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return where === 'mid' ? 0.4 + 0.2 * u : where === 'ends' ? (u < 0.5 ? 0.3 * u : 1 - 0.3 * (1 - u)) : u; });
/** How many walkers at mid-span would do the same: Σ sin²(πx). */
export const counted = (n, where) => places(n, where).reduce((s, x) => s + Math.sin(Math.PI * x) ** 2, 0);
export const bridgeDamping = (span, zeta) => 2 * zeta * modalMass(span.L) * TAU * span.f;
/** Smallest crowd for which bridge + walkers have no damping left, k in N s/m per walker at mid-span. */
export function criticalOnSpan(span, zeta, k, where) { const c = bridgeDamping(span, zeta); let n = Math.max(1, Math.floor(c / k)); const share = counted(400, where) / 400; n = Math.max(n, Math.floor(c / k / share) - 4); while (counted(n, where) * k <= c) n++; return n; }
/** Our two estimates of the push for London: [frequency, every walker counts fully (as in the model of 2005), walkers spread evenly along the span]. 160 walkers on the north span; 20% damping for 2 people per square metre on the centre span. */
export const LONDON = [[1.03, S05.B, 160], [0.49, bridgeDamping(SPANS.centre, 0.2), 2 * WIDTH * SPANS.centre.L]].map(([f, c, n]) => [f, c / n, c / counted(n, 'even')]);
export const STEPS = 15, STAY = 30, RAIL = 0.08; // the crowd arrives in 15 equal groups, one a minute; the run lasts 30 min; the law is dropped at 80 mm
/** The sway while a crowd arrives. a: slowly changing swing (complex, m), fed by random sideways shoves (30 N a walker, assumed) and by the walkers' push k. */
export function fill(span, zeta, k, where, n, seed = 5) {
  const M = modalMass(span.L), w = TAU * span.f, c = bridgeDamping(span, zeta), g = normals(seeded(seed)), out = [[0, 0]], crowd = [0]; let x = 0, y = 0, end = null;
  const at = Array.from({ length: STEPS + 1 }, (_, i) => Math.round((n * i) / STEPS)), eff = at.map((m) => counted(m, where));
  for (let t = 1; t <= STAY * 60; t++) { const i = Math.min(STEPS, Math.floor((t - 1) / 60) + 1), e = eff[i], G = (c - k * e) / (2 * M), kick = (30 * Math.sqrt(0.1 * TAU * e)) / (2 * M * w), d = Math.exp(-G), s = kick * Math.sqrt(Math.abs(G) < 1e-9 ? 1 : (1 - d * d) / (2 * G)) * Math.SQRT1_2; x = x * d + s * g(); y = y * d + s * g(); const A = Math.hypot(x, y); if (A >= RAIL) { out.push([t / 60, RAIL]); end = t / 60; break; } out.push([t / 60, A]); }
  for (let t = 0; t <= STAY; t++) crowd.push(at[Math.min(STEPS, Math.max(0, Math.ceil(t)))]);
  return { rows: out, end, at };
}
export const peopleAt = (run, min) => run.at[Math.min(STEPS, Math.max(0, Math.ceil(min - 1e-9)))];
/** Push a walker feeds to a sway of frequency f (Hz), N s/m; negative: the walker calms the deck. */
export const feeds = {
  abs: (f) => -walkerDamping(TAU * f, B21.stride, 1), rel: (f) => -walkerDamping(TAU * f, B21.stride, 0),
  sync: (f) => { const w = TAU * f, P = Math.exp(-((w - S05.mean) ** 2) / (2 * S05.sd ** 2)) / (S05.sd * Math.sqrt(TAU)); return (Math.PI * S05.G * S05.C * P) / (2 * w); }, // from the critical crowd of Strogatz and coauthors, K = M w²
};
/** Critical crowd on a deck of modal mass M; Infinity if the walkers calm it. */
export const criticalAt = (kind, f, zeta, M = S05.M) => { const k = feeds[kind](f); return k > 0 ? (2 * zeta * M * TAU * f) / k : Infinity; };
/**
 * One walker on a deck that is moved as A sin Ωt. kind 'abs' / 'rel': an inverted pendulum whose foot goes to its place by absolute or relative speed;
 * 'sync': pushes with G sin Θ and shifts the beat Θ. Rows: one per step { t0, t1, J (work given to the deck), p }, and path [t, foot, body, deck] for the picture.
 */
export function oneWalker(kind, f, A, steps, fine = 24, own = S05.mean, from = 0.3, first = 1) {
  const W = TAU * f, deck = (t) => A * Math.sin(W * t), speed = (t) => A * W * Math.cos(W * t), rows = [], path = [];
  if (kind === 'sync') {
    const { G, C } = S05, mean = own, dt = Math.PI / mean / fine, n2 = B21.g / B21.L; let th = from, t = 0, J = 0, t0 = 0, side = 1, guard = 0; const rate = (u, q) => mean + C * A * Math.cos(W * u - q); // sin(Ψ − Θ + π/2)
    while (rows.length < steps && guard++ < steps * fine * 8) { const p = 0.055 * side; path.push([t, p, p - (G * Math.sin(th)) / (B21.m * n2), deck(t), rows.length]); const k1 = rate(t, th), k2 = rate(t + dt / 2, th + (dt / 2) * k1), k3 = rate(t + dt / 2, th + (dt / 2) * k2), k4 = rate(t + dt, th + dt * k3), nu = th + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4), m = (th + nu) / 2; J += G * Math.sin(m) * speed(t + dt / 2) * dt; if (Math.floor(nu / Math.PI) > Math.floor(th / Math.PI)) { rows.push({ t0, t1: t + dt, J, p }); J = 0; t0 = t + dt; side = -side; } th = nu; t += dt; }
    return { rows, path };
  }
  const n2 = B21.g / B21.L, n = Math.sqrt(n2), T = Math.PI / B21.stride, dt = T / fine, law = kind === 'abs' ? 1 : 0, half = B21.b * Math.exp((n * T) / 2); let side = first, p = side * half * Math.cosh((n * T) / 2), y = 0, v = side * half * n * Math.sinh((n * T) / 2);
  const acc = (t, u) => -n2 * (p - u) + W * W * deck(t);
  for (let s = 0; s < steps; s++) { const t0 = s * T; if (s) { side = -side; p = y + (v + law * speed(t0)) / n + side * B21.b; } let J = 0; for (let i = 0; i < fine; i++) { const t = t0 + i * dt; path.push([t, p, y, deck(t), s]); const a1 = acc(t, y), v2 = v + (dt / 2) * a1, a2 = acc(t + dt / 2, y + (dt / 2) * v), v3 = v + (dt / 2) * a2, a3 = acc(t + dt / 2, y + (dt / 2) * v2), v4 = v + dt * a3, a4 = acc(t + dt, y + dt * v3), Y = y + (dt / 6) * (v + 2 * v2 + 2 * v3 + v4), F = (u) => B21.m * n2 * (p - u); J += (dt / 6) * (F(y) * speed(t) + 4 * F((y + Y) / 2 + (dt * (v - (v + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4)))) / 8) * speed(t + dt / 2) + F(Y) * speed(t + dt)); v += (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4); y = Y; } rows.push({ t0, t1: t0 + T, J, p }); }
  return { rows, path };
}
/** Mean push fed over two long walks that start with the left and the right foot, as N s/m: work done ÷ (time × mean square speed). So the push of steps on a still deck cancels. Where deck and stride share one rhythm (0.90 Hz) the answer still depends on the start; feeds is the mean over all starts. */
export function longFeed(kind, f, A, steps = 4000) { const W = TAU * f, half = (from, first) => { const { rows } = oneWalker(kind, f, A, steps, 16, S05.mean, from, first); return rows.reduce((s, r) => s + r.J, 0) / (rows.at(-1).t1 * 0.5 * (A * W) ** 2); }; return (half(0.3, 1) + half(0.3 + Math.PI, -1)) / 2; }
