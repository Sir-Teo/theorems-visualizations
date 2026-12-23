// Models for CLIMATE 8.9 (Paleocene–Eocene Thermal Maximum) and 8.10 (habitable zone). No DOM, no v. Tested in tests/wave-climate8d.test.mjs.
import { EDGE_CURVES, ZONE14 } from './ch08d.data.shared.js';

/* ── 8.9: air + four layers of sea + a sea floor that holds lime ──────────────────────────────────────────────────────
   Units: PgC, years, µmol/kg, K. Rate laws and most numbers: Zeebe 2012 (LOSCAR), Paleocene set-up. Ours: one sea instead of
   four basins, even mixing (as in 7.8), the shape of the floor, the clay rain, the depth of the lime line before the event.
   No land plants, no change of ocean currents. */
const SEA = 1.33e21, KG = 1.2e-14 * 1e-6 * SEA; // sea water, kg; KG = PgC in the whole sea per µmol/kg
export const SHARE = [0.03, 0.12, 0.3, 0.55]; // parts of the volume: to about 110, 550, 1650 m, and the rest
const MIX = [138, 25, 337].map((m) => m * 1e-4); // exchange per year, in 10⁻⁴ of the sea, between neighbouring layers
export const PETM = { p0: 900, Ts: 25, Td: 12, S2: 3, ppm: 2.2, lime: 16, rock: 6, nLime: 0.4, nRock: 0.2, line: 4500, k: 20.36e10, order: 2.4, clay: 3.5e-3, layer: 60, tFast: 20, tDeep: 1000, sea13: 1.5, air13: -8 };
const S = 34.7, BORON = 416, CA = 20, MG = 30;

/** Equilibrium constants at t °C for Paleocene sea water (Ca 20, Mg 30 mmol/kg; corrections as in LOSCAR): K0 Weiss, K1 and K2 Lueker, KB Dickson, calcite Mucci. */
export function constants(t) {
  const T = t + 273.15, L = Math.log(T), q = Math.sqrt(S), mg = MG / 53 - 1, ca = CA / 10 - 1;
  const k0 = Math.exp(-60.2409 + 9345.17 / T + 23.3585 * Math.log(T / 100) + S * (0.023517 - 0.00023656 * T + 4.7036e-7 * T * T));
  const k1 = 10 ** -(3633.86 / T - 61.2172 + 9.6777 * L - 0.011555 * S + 0.0001152 * S * S), k2 = 10 ** -(471.78 / T + 25.929 - 3.16967 * L - 0.01781 * S + 0.0001122 * S * S);
  const kb = Math.exp((-8966.9 - 2890.53 * q - 77.942 * S + 1.728 * S * q - 0.0996 * S * S) / T + 148.0248 + 137.1942 * q + 1.62142 * S - (24.4344 + 25.085 * q + 0.2474 * S) * L + 0.053105 * q * T);
  const ksp = 10 ** (-171.9065 - 0.077993 * T + 2839.319 / T + 71.595 * Math.log10(T) + (-0.77712 + 0.0028426 * T + 178.34 / T) * q - 0.07711 * S + 0.0041249 * S * q);
  return [k0, k1 * (1 + 0.155 * mg + 0.03373 * ca), k2 * (1 + 0.442 * mg + 0.03885 * ca), kb, ksp * (1 - 0.0833 * (53 / 10 - MG / CA))];
}
/** Dissolved carbon D and alkalinity A (µmol/kg) → CO2 (µatm), carbonate ion (µmol/kg), pH, and dp/dD. */
export function carbonate(D, A, k, guess = 1e-8) {
  const [k0, k1, k2, kb] = k; let h = guess;
  for (let i = 0; i < 40; i++) {
    const den = h * h + k1 * h + k1 * k2, f = (D * (k1 * h + 2 * k1 * k2)) / den + (BORON * kb) / (kb + h) - A, d = -(D * k1 * h * (h * h + 4 * k2 * h + k1 * k2)) / (den * den) - (BORON * kb * h) / ((kb + h) * (kb + h));
    const s = Math.max(-1, Math.min(1, -f / d)); h *= Math.exp(s); if (Math.abs(s) < 1e-10) break;
  }
  const den = h * h + k1 * h + k1 * k2; return { p: (D * h * h) / den / k0, c: (D * k1 * k2) / den, pH: -Math.log10(h), h };
}
/** Carbonate ion (µmol/kg) at which calcite neither grows nor dissolves, at depth z (m) in water of t °C; pressure terms of Millero. */
export function saturation(z, t, ksp = constants(t)[4]) {
  const P = (z * 1.025 * 9.81) / 1e2, R = 83.131, T = t + 273.15, dV = -48.76 + 0.5304 * t, dK = (-11.76 + 0.3692 * t) * 1e-3; // P in bar
  return (ksp * Math.exp((-dV * P) / (R * T) + (0.5 * dK * P * P) / (R * T))) / (CA * 1e-3) * 1e6;
}
/* Sea floor: share of its area shallower than each depth (km), the modern ocean in round numbers. */
const FLOOR = [[0, 0], [0.2, 0.075], [1, 0.12], [2, 0.165], [3, 0.25], [4, 0.46], [5, 0.775], [6, 0.985], [7, 1]];
export function shallower(z) { const x = z / 1000; for (let i = 1; i < FLOOR.length; i++) if (x <= FLOOR[i][0]) { const [a, A] = FLOOR[i - 1], [b, B] = FLOOR[i]; return A + ((x - a) / (b - a)) * (B - A); } return 1; }
const STEP = 200, DEPTHS = Array.from({ length: 32 }, (_, i) => 200 + STEP * (i + 0.5)), AREA = DEPTHS.map((z) => (shallower(z + STEP / 2) - shallower(z - STEP / 2)) * 3.6e14); // m², 200 to 6600 m
const MOL = 0.1; // kg of lime per mol
const SCALE = CA / 10 / (1 - 0.0833 * (53 / 10 - MG / CA)); // 2.9: calcite dissolves with less carbonate ion in this sea, so the same degree of undersaturation is a smaller shortfall
const eats = (def, f, o) => (def > 0 && f > 0 ? Math.sqrt(f) * o.k * (SCALE * def * 1e-6) ** o.order : 0); // LOSCAR eq. 33 written for the degree of undersaturation, mol/m²/yr

/** Steady lime content at one depth for a given shortfall of carbonate ion and lime rain (mol/m²/yr). */
function steadyLime(def, rain, o) {
  let a = 0, b = 1; const g = (f) => { const W = rain * MOL + o.clay - eats(def, f, o) * MOL; return rain * MOL - eats(def, f, o) * MOL - f * W; };
  for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (g(m) > 0) a = m; else b = m; } return (a + b) / 2;
}
/** Balanced state before the event: lime line (10% lime) at o.line, burial = river input. */
export function before(o = PETM) {
  const kS = constants(o.Ts), kD = constants(o.Td), input = (o.lime + o.rock) * 1e12; let lo = 0.02, hi = 2, c = 0, rain = 0;
  const at = (r) => { // the shortfall at which a mud with rain r has 10% lime fixes the carbonate ion of the deep sea
    let a = 0, b = 60; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; if (steadyLime(m, r, o) > 0.1) a = m; else b = m; } c = saturation(o.line, o.Td, kD[4]) - (a + b) / 2;
    const f = DEPTHS.map((z) => steadyLime(saturation(z, o.Td, kD[4]) - c, r, o)); let bury = 0; f.forEach((x, i) => { bury += AREA[i] * x * ((r - eats(saturation(DEPTHS[i], o.Td, kD[4]) - c, x, o)) * MOL + o.clay) / MOL; }); return { f, bury };
  };
  let s; for (let i = 0; i < 40; i++) { rain = Math.sqrt(lo * hi); s = at(rain); if (s.bury < input) lo = rain; else hi = rain; }
  // surface: CO2 fixed at p0; deep: 200 µmol/kg more carbon and 80 more alkalinity (settling remains); the level of alkalinity follows from the deep carbonate ion
  const surf = (A) => { let a = 500, b = 5000; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (carbonate(m, A, kS).p < o.p0) a = m; else b = m; } return (a + b) / 2; };
  let a = 800, b = 4500, D = 0; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; D = surf(m); if (carbonate(D + 200, m + 80, kD).c < c) a = m; else b = m; }
  const A0 = (a + b) / 2; D = surf(A0); const D0 = [D, D + 100, D + 200, D + 200], A = [A0, A0 + 40, A0 + 80, A0 + 80], sea = D0.reduce((q, d, i) => q + d * SHARE[i] * KG, 0);
  return { f: s.f, rain, c, D0, A0: A, sea, air: o.p0 * o.ppm, all: sea + o.p0 * o.ppm, pH: carbonate(D, A0, kS).pH, stock: s.f.reduce((q, x, i) => q + (x * o.layer / MOL) * AREA[i] * 1.2e-14, 0), melt: DEPTHS.reduce((q, z, i) => q + AREA[i] * eats(saturation(z, o.Td, kD[4]) - c, s.f[i], o), 0) };
}
let kept, keptKey; const base = (o) => { const k = JSON.stringify(o); if (k !== keptKey) { keptKey = k; kept = before(o); } return kept; };
export const BEFORE = base(PETM);

/** Solve (1 + dt·mixing) x = r for the four layers with extra weight e on the first; returns the elimination so that the first layer can stay nonlinear. */
function layers(dt, r) { // from the bottom up: x[i] = u[i] + w[i]·x[i−1]
  const u = [0, 0, 0, 0], w = [0, 0, 0, 0]; let d = SHARE[3] + dt * MIX[2]; u[3] = r[3] / d; w[3] = (dt * MIX[2]) / d;
  for (let i = 2; i >= 1; i--) { d = SHARE[i] + dt * MIX[i - 1] + dt * MIX[i] * (1 - w[i + 1]); u[i] = (r[i] + dt * MIX[i] * u[i + 1]) / d; w[i] = (dt * MIX[i - 1]) / d; }
  return { u, w, a: SHARE[0] + dt * MIX[0] * (1 - w[1]), b: r[0] + dt * MIX[0] * u[1] };
}
const back = (L, x0) => { const x = [x0, 0, 0, 0]; for (let i = 1; i < 4; i++) x[i] = L.u[i] + L.w[i] * x[i - 1]; return x; };

/**
 * Release `mass` PgC of δ13C `source` (‰) at an even rate over `years`, from t = 0. Returns rows until `end`:
 * t, ppm, T (surface warming), Tdeep, pH, d13 (surface change, ‰), deep13, c (deep carbonate ion), line (depth of 10% lime, m), sites (lime share at `at` depths), out (released so far).
 */
export function release({ mass = 3000, source = -50, years = 5000, end = 2e5, S2 = 3, at = [], fine = 1, par = {} } = {}) {
  const o = { ...PETM, ...par }, B = base(o), out = [], f = Float64Array.from(B.f), kS0 = constants(o.Ts), kD0 = constants(o.Td);
  let D = [0, 0, 0, 0], A = [0, 0, 0, 0], q = [0, 0, 0, 0], t = 0, given = 0, air = B.air, Ts = 0, Td = 0, h = 1e-8, hd = 1e-8, x = [0, 0, 0, 0], melted = 0, lime = 0, volc = 0; // D, A: change (µmol/kg); x: change of δ13C (‰); q: 13C content relative to the start (PgC·‰)
  const vol = SHARE.map((s) => s * KG); let kS = kS0, kD = kD0, p = o.p0, s0 = carbonate(B.D0[0], B.A0[0], kS0); const pH0 = s0.pH;
  const push = () => {
    let line = 6600; for (let i = 0; i < f.length; i++) if (f[i] < 0.1) { line = i ? DEPTHS[i - 1] + (STEP * (f[i - 1] - 0.1)) / (f[i - 1] - f[i]) : DEPTHS[0]; break; }
    out.push({ t, ppm: p, T: S2 * Math.log2(p / o.p0), Ts, Tdeep: Td, pH: s0.pH, d13: x[0], deep13: x[3], c: B.c, line, out: given, sites: at.map((z) => { const y = Math.max(0, Math.min(f.length - 1.001, (z - DEPTHS[0]) / STEP)), i = Math.floor(y); return f[i] + (y - i) * (f[i + 1] - f[i]); }) });
  };
  push(); let c = B.c, k = 0;
  while (t < end - 1e-6) {
    let dt = t < years ? Math.min(years / 24, 15 + t / 60, 60) : Math.min(150, 12 + (t - years) / 25); dt = Math.min(dt / fine, end - t); if (t < years && t + dt > years - 1e-6) dt = years - t;
    const add = Math.min(dt, Math.max(0, years - t)) * (mass / years); given += add; if (t < years && given > mass - 1e-6 * mass) given = mass;
    // sea floor: every depth band on its own, 60 kg/m² of stirred mud; old mud comes up when more dissolves than falls
    let gone = 0, eaten13 = 0; for (let i = 0; i < f.length; i++) {
      const sat = saturation(DEPTHS[i], o.Td + Td, kD[4]); let e = eats(sat - c, f[i], o); const most = B.rain + (f[i] * o.layer) / MOL / dt; if (e > most) e = most;
      const W = (B.rain - e) * MOL + o.clay, df = (dt / o.layer) * ((B.rain - e) * MOL - (W > 0 ? f[i] : B.f[i]) * W); f[i] = Math.max(0, Math.min(1, f[i] + df)); gone += e * AREA[i]; eaten13 += Math.min(e, B.rain) * AREA[i];
    }
    const extra = (gone - B.melt) * 1.2e-14 * dt, wl = (o.lime * ((p / o.p0) ** o.nLime - 1)) * 0.012 * dt, wr = (o.rock * ((p / o.p0) ** o.nRock - 1)) * 0.012 * dt; melted += extra; lime += wl; volc += wr; // PgC of lime
    // alkalinity: linear
    const La = layers(dt, [SHARE[0] * A[0] + (2 * (wl + wr)) / KG, SHARE[1] * A[1], SHARE[2] * A[2], SHARE[3] * A[3] + (2 * extra) / KG]); A = back(La, La.b / La.a);
    // carbon: air and surface water share what the surface has; Newton for the surface value
    const L = layers(dt, [SHARE[0] * D[0] + (air - B.air + add + wl) / KG, SHARE[1] * D[1], SHARE[2] * D[2], SHARE[3] * D[3] + extra / KG]); kS = constants(o.Ts + Ts);
    let d = D[0]; for (let i = 0; i < 12; i++) { const z = carbonate(B.D0[0] + d, B.A0[0] + A[0], kS, h); h = z.h; const z2 = carbonate(B.D0[0] + d + 0.5, B.A0[0] + A[0], kS, h), F = L.a * d + ((z.p - o.p0) * o.ppm) / KG - L.b, dF = L.a + ((z2.p - z.p) * o.ppm) / 0.5 / KG, s = -F / dF; d += s; if (Math.abs(s) < 1e-7) break; }
    D = back(L, d); s0 = carbonate(B.D0[0] + D[0], B.A0[0] + A[0], kS, h); p = s0.p; air = p * o.ppm;
    // 13C, as amount × change: rain of lime leaves the surface with its present value, rivers and volcanoes bring the old value
    const fall = o.lime * 0.012 + o.rock * 0.012 + B.melt * 1.2e-14, up = eaten13 * 1.2e-14; const con = SHARE.map((s, i) => B.D0[i] + D[i]);
    const r = [q[0] + add * (source - o.sea13), q[1], q[2], q[3]]; // implicit mixing of (concentration × change)
    const m = con.map((v, i) => v * vol[i]), g = MIX.map((k2) => k2 * dt * KG); // exchange of water between neighbours carries con·x
    // unknown x_i: m_i x_i + g_i(con_i x_i − con_{i+1} x_{i+1}) …; the air has x_0 + air13
    const di = [m[0] + air + g[0] * con[0] + fall * dt, m[1] + (g[0] + g[1]) * con[1], m[2] + (g[1] + g[2]) * con[2], m[3] + g[2] * con[3]], rr = [r[0] - (air - B.air) * o.air13, r[1], r[2], r[3]];
    const lowIn = up * dt; // lime that dissolves again gives the deep sea the surface value: put on the right with the old x_0
    rr[3] += lowIn * x[0]; for (let i = 2; i >= 0; i--) { const w = (g[i] * con[i]) / di[i + 1]; di[i] -= w * g[i] * con[i + 1]; rr[i] += (g[i] * con[i + 1] * rr[i + 1]) / di[i + 1]; }
    x = [rr[0] / di[0], 0, 0, 0]; for (let i = 1; i < 4; i++) x[i] = (rr[i] + g[i - 1] * con[i - 1] * x[i - 1]) / di[i];
    q = [m[0] * x[0] + air * x[0] + (air - B.air) * o.air13, m[1] * x[1], m[2] * x[2], m[3] * x[3]];
    const Teq = S2 * Math.log2(p / o.p0); Ts += (Teq - Ts) * (1 - Math.exp(-dt / o.tFast)); Td += (Teq - Td) * (1 - Math.exp(-dt / o.tDeep)); kD = constants(o.Td + Td); const dz = carbonate(B.D0[3] + D[3], B.A0[3] + A[3], kD, hd); hd = dz.h; c = dz.c;
    t += dt; k++; push(); out[out.length - 1].c = c;
  }
  const total = air - B.air + D.reduce((s, d2, i) => s + d2 * vol[i], 0); out.check = { given, held: total, melted, lime, volc, steps: k }; return out;
}
/** Extremes of a run. */
export function summary(run) {
  const a = run[0]; let ppm = a.ppm, T = 0, pH = a.pH, d13 = 0, deep13 = 0, line = a.line, tLine = 0; for (const r of run) { ppm = Math.max(ppm, r.ppm); T = Math.max(T, r.Ts); pH = Math.min(pH, r.pH); d13 = Math.min(d13, r.d13); deep13 = Math.min(deep13, r.deep13); if (r.line < line) { line = r.line; tLine = r.t; } }
  return { ppm, T, dpH: a.pH - pH, d13, deep13, line, rise: a.line - line, tLine };
}
/** Mass (PgC) that shifts a well-mixed store of `store` PgC by −cie ‰ from `start`, for a source of δ13C `source`. */
export const massFor = (source, cie, store = BEFORE.all, start = PETM.sea13) => { const end = start - cie; return source < end ? (store * cie) / (end - source) : Infinity; };
/** Share of the original lime that is gone when mud that held a share c0 now holds c, if the clay stays. */
export const lost = (c, c0) => (c0 > 0 && c0 < 1 ? 1 - c / (1 - c) / (c0 / (1 - c0)) : NaN);
/** What a core keeps: mud stirred over `depth` cm, gathering at `rate` cm per 1000 years. Exponential memory of depth/rate. */
export function stirred(rows, key, depth, rate) { const tau = (depth / rate) * 1000; let y = rows[0][key]; const out = [[rows[0].t, y]]; for (let i = 1; i < rows.length; i++) { const dt = rows[i].t - rows[i - 1].t, a = Math.exp(-dt / tau), m = (rows[i][key] + rows[i - 1][key]) / 2; y = m + (y - m) * a; out.push([rows[i].t, y]); } return out; }

/* ── 8.10: edges of the habitable zone ── */
const poly = (k, T) => { const x = T - 5780; return k.reduceRight((s, a) => s * x + a, 0); };
/** Starlight (today's sunlight at the Earth = 1) at an edge: 'venus', 'runaway', 'max', 'mars', 'runaway5', 'runaway01'. Fitted for stars of 2600 to 7200 K. */
export const edge = (name, T) => poly(ZONE14[name], T);
/** Published inner edges for the Sun (AU), and who gives them. Other stars: the 2014 curve moved by the same factor, as Kopparapu and colleagues did with Leconte's value. */
export const INNER = { kasting93: 0.84, kopparapu13: 0.97, leconte13: 0.95, wolf13: 0.93, yang13: 0.95 };
export function inner(who, T, mass = '1') {
  const own = edge(mass === '5' ? 'runaway5' : mass === '0.1' ? 'runaway01' : 'runaway', T); if (who === 'leconte13') return own;
  if (who === 'yang13') return T <= 4500 ? (2 * own) / 1.107 / INNER.kopparapu13 ** 2 : own; // about twice the column-model flux, for slowly turning planets of cool stars
  return own / 1.107 / INNER[who] ** 2;
}
export const flux = (L, d) => L / (d * d), distance = (L, S) => Math.sqrt(L / S);
/** Read a curve given as two lists. */
export function along(xs, ys, x) { let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; const w = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + Math.max(0, Math.min(1, w)) * (ys[i] - ys[i - 1]); }
/** First place where a curve reaches the level S coming from its start, or null. */
function meets(xs, ys, S) { for (let i = 1; i < xs.length; i++) { const a = ys[i - 1] - S, b = ys[i] - S; if (a === 0) return xs[i - 1]; if (a * b <= 0) return xs[i - 1] + (a / (a - b)) * (xs[i] - xs[i - 1]); } return null; }
/** Cloud-free column at the hot edge: surface temperature in balance with starlight S; 'cold' below 220 K, 'runaway' when the heat loss cannot keep up. */
export function hotBalance(S, mass = '1') { const [, , need] = EDGE_CURVES[mass].hot, T = EDGE_CURVES.hotT, top = Math.max(...need.slice(0, 8)); if (S < need[0]) return { state: 'cold' }; if (S > top) return { state: 'runaway', top }; return { state: 'balance', T: meets(T, need, S), top }; }
/** CO2 (bar) that keeps the surface at 273 K under starlight S; 'little' under 1 bar, 'none' when no amount is enough. */
export function coldBalance(S, mass = '1') { const [, , need] = EDGE_CURVES[mass].cold, P = EDGE_CURVES.coldP, low = Math.min(...need); if (S > need[0]) return { state: 'little', low }; if (S < low) return { state: 'none', low, best: P[need.indexOf(low)] }; return { state: 'balance', p: Math.exp(meets(P.map(Math.log), need, S)), low }; }
/** 0.25 × sunlight at the Earth, as the curves imply (W/m²). */
export const QUARTER = 341.9;
/** 'in', 'edge' (only by the generous limits), 'hot' or 'cold'. */
export function placeOf(S, T, who = 'leconte13', mass = '1') { const a = inner(who, T, mass), b = Math.max(a, edge('venus', T)); return S <= a && S >= edge('max', T) ? 'in' : S <= b && S >= edge('mars', T) ? 'edge' : S > b ? 'hot' : 'cold'; }
