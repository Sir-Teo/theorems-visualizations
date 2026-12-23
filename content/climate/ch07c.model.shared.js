// Models for CLIMATE 7.3–7.6: sea water in equilibrium (total hydrogen-ion scale, surface pressure) and the three-box ocean.
// Constants: CO2 solubility of Weiss (1974); K1, K2 of Mehrbach refitted by Lueker et al. (2000); boric acid of Dickson (1990); water of
// Millero (1995) shifted to the total scale; all as printed in the Guide to Best Practices (Dickson, Sabine & Christian 2007, ch. 5).
// Aragonite: Mucci (1983) as used in CO2SYS. Units throughout: µmol/kg, µatm, °C, practical salinity.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const { exp, log, log10, sqrt } = Math;

const kept = new Map();
export function constants(T, S) {
  const key = T * 4096 + S, old = kept.get(key); if (old) return old;
  const K = T + 273.15, l = log(K), h = K / 100, s = sqrt(S);
  const c = {
    K0: exp(93.4517 / h - 60.2409 + 23.3585 * log(h) + S * (0.023517 - 0.023656 * h + 0.0047036 * h * h)), // mol/kg/atm = µmol/kg/µatm
    K1: 1e6 * 10 ** (-3633.86 / K + 61.2172 - 9.6777 * l + 0.011555 * S - 0.0001152 * S * S),
    K2: 1e6 * 10 ** (-471.78 / K - 25.929 + 3.16967 * l + 0.01781 * S - 0.0001122 * S * S),
    KB: 1e6 * exp((-8966.9 - 2890.53 * s - 77.942 * S + 1.728 * S * s - 0.0996 * S * S) / K + 148.0248 + 137.1942 * s + 1.62142 * S - (24.4344 + 25.085 * s + 0.2474 * S) * l + 0.053105 * s * K),
    KW: 1e12 * exp(148.9652 - 13847.26 / K - 23.6521 * l + (118.67 / K - 5.977 + 1.0495 * l) * s - 0.01615 * S),
    KA: 1e12 * 10 ** (-171.945 - 0.077993 * K + 2903.293 / K + 71.595 * log10(K) + (-0.068393 + 0.0017276 * K + 88.135 / K) * s - 0.10018 * S + 0.0059415 * S * s),
    BT: (416 * S) / 35, Ca: (10280 * S) / 35 };
  if (kept.size > 6000) kept.clear(); kept.set(key, c); return c;
}

/** Every quantity of a water whose H⁺ (µmol/kg) and dissolved CO2 are known. */
function water(H, co2, c) {
  const hco3 = (co2 * c.K1) / H, co3 = (hco3 * c.K2) / H, boh = (c.BT * c.KB) / (c.KB + H), oh = c.KW / H;
  return { H, pH: 6 - log10(H), co2, hco3, co3, boh, oh, p: co2 / c.K0, DIC: co2 + hco3 + co3, TA: hco3 + 2 * co3 + boh + oh - H, omega: (c.Ca * co3) / c.KA };
}
/** Root of a decreasing function of x = ln H, by Newton steps kept inside a shrinking bracket. */
function rootH(f) {
  let a = log(1e-6), b = log(1e6), x = log(0.01);
  for (let i = 0; i < 80; i++) {
    const y = f(x); if (y > 0) a = x; else b = x; const e = 1e-5, d = (f(x + e) - f(x - e)) / (2 * e); let n = x - y / d;
    if (!(n > a && n < b)) n = (a + b) / 2; if (Math.abs(n - x) < 1e-11) return exp(n); x = n;
  }
  return exp(x);
}
/** Alkalinity that a water of this H⁺ needs, at fixed pressure p of CO2. */
export const charge = (H, p, c) => water(H, p * c.K0, c).TA;
export function fromP(p, TA, c) { const q = p * c.K0; return water(rootH((x) => charge(exp(x), p, c) - TA), q, c); }
export function fromC(DIC, TA, c) {
  const { K1, K2, KB, KW, BT } = c, part = (H) => H * H + K1 * H + K1 * K2;
  const H = rootH((x) => { const h = exp(x); return (DIC * (K1 * h + 2 * K1 * K2)) / part(h) + (BT * KB) / (KB + h) + KW / h - h - TA; });
  return water(H, (DIC * H * H) / part(H), c);
}
/** Revelle factor: relative rise of pCO2 over relative rise of dissolved carbon, at fixed T, S and alkalinity. */
export function revelle(DIC, TA, c) { const e = 1e-4; return (log(fromC(DIC * (1 + e), TA, c).p) - log(fromC(DIC * (1 - e), TA, c).p)) / (log(1 + e) - log(1 - e)); }
/** The same factor in closed form, for a water already solved. */
export function buffer(w, c) { const a = w.hco3 + 2 * w.co3, s = w.hco3 + 4 * w.co3 + (w.H * w.boh) / (c.KB + w.H) + w.H + w.oh; return w.DIC / (w.DIC - (a * a) / s); }
/** The pCO2 at which the aragonite saturation falls to `level`. */
export function pAt(level, TA, c) { let a = log(5), b = log(1e6); for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (fromP(exp(m), TA, c).omega > level) a = m; else b = m; } return exp((a + b) / 2); }

/** Water-vapour pressure over sea water (atm): Wagner & Pruß for pure water, lowered by the salt (1.9% at S = 35). */
export function vapour(T, S) {
  const K = T + 273.15, t = 1 - K / 647.096, p = 22.064e6 * exp((647.096 / K) * (-7.85951783 * t + 1.84408259 * t ** 1.5 - 11.7866497 * t ** 3 + 22.6807411 * t ** 3.5 - 15.9618719 * t ** 4 + 1.80122502 * t ** 7.5));
  return (p / 101325) * (1 - 0.00054 * S);
}
/** pCO2 (µatm) just above the sea for x ppm of dry air at a pressure of 1 atm, and back. */
export const wet = (ppm, T, S = 35) => ppm * (1 - vapour(T, S)), dry = (p, T, S = 35) => p / (1 - vapour(T, S));
/** Micromoles of CO2 in one litre of air at pressure p. */
export const inAir = (p, T) => p / (0.0820574 * (T + 273.15));

/* ── 7.3: a layer of water, suddenly warmed, under air that keeps its CO2 ── */
export const PISTON = 3; // m/day, Toggweiler (1999)
export function warmed({ T0, dT, depth, p = 400, S = 35, TA = 2300, days = 1500, steps = 300 }) {
  const c0 = constants(T0, S), c = constants(T0 + dT, S), w0 = fromP(p, TA, c0), jump = fromC(w0.DIC, TA, c), end = fromP(p, TA, c), k = (PISTON * c.K0) / depth; // per day, per µatm
  const slope = (fromC(end.DIC + 0.5, TA, c).p - fromC(end.DIC - 0.5, TA, c).p), tau = 1 / (k * slope), inert = depth / PISTON, dt = days / steps, rate = (D) => k * (p - fromC(D, TA, c).p), path = [w0.DIC];
  for (let i = 0, D = w0.DIC; i < steps; i++) { const a = rate(D), b = rate(D + (dt / 2) * a), e = rate(D + (dt / 2) * b), f = rate(D + dt * e); D += (dt / 6) * (a + 2 * b + 2 * e + f); path.push(D); }
  return { c0, c, w0, jump, end, tau, inert, days, dt, path, alone: p * (c0.K0 / c.K0), p, TA };
}

/* ── the three-box ocean of 1984, with the numbers of Toggweiler (1999) and Toggweiler et al. (2003) ── */
const AREA = 349e12, VOLUME = 1.292e18, RHO = 1025, YEAR = 3.156e7, GAS = 365.25; // m², m³, kg/m³, s, d
export const ATM = 1.773e20; // mol of air
export const BOX = { Tl: 21.5, Th: 2, over: 20, polar: 60, S: 34.7, P: 2.09, TA: 2371, Ph: 0.00615, piston: 3 };
const ml = AREA * 0.85 * 100 * RHO, mh = AREA * 0.15 * 250 * RHO, md = VOLUME * RHO - ml - mh, mass = ml + mh + md;
export const PG = 12.011e-15; // PgC per mol
/** 2×2 and 3×3 linear systems by elimination. */
export function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let q = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[q][i])) q = j; [M[i], M[q]] = [M[q], M[i]]; for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k]; } }
  const x = Array(n); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let k = i + 1; k < n; k++) s -= M[i][k] * x[k]; x[i] = s / M[i][i]; } return x;
}
/** Steady state. tissue, shells: the two biological pumps. Give `ppm` (air held fixed) or `total` (mol of carbon in air and sea held fixed).
 *  perP: alkalinity carried down with each phosphorus. If absent, as in the published runs: 65 for shells less 15 for nitrate, both switched with the shells.
 *  used: share of the phosphate brought to the polar surface that life removes; if absent, the polar export is `Ph` (mol P/m²/yr). */
export function threeBox({ tissue = true, shells = true, ppm = null, total = null, used = null, perP = null, start = null, ...o } = {}) {
  const z = { ...BOX, ...o }, q = z.over * 1e6 * RHO * YEAR, f = z.polar * 1e6 * RHO * YEAR, life = tissue || shells; // kg/yr
  let Pl = z.P, Pp = z.P, Pd = z.P, eh = 0;
  if (life) {
    if (used === null) { eh = z.Ph * AREA * 0.15 * 1e6; [Pp, Pd] = solve([[-(q + f), f], [mh, md]], [eh, z.P * mass]); } else { const r = (1 - used) * f / (q + f); Pd = (z.P * mass) / (md + mh * r); Pp = r * Pd; eh = used * f * Pd; }
    Pl = 0;
  }
  const el = life ? q * Pd : 0, rc = (tissue ? 130 : 0) + (shells ? 32.5 : 0), ra = perP ?? (shells ? 65 - 15 : 0); // µmol/yr; C and alkalinity per P
  const [Al, Ah, Ad] = solve([[-q, 0, q], [q, -(q + f), f], [ml, mh, md]], [el * ra, eh * ra, z.TA * mass]), cl = constants(z.Tl, z.S), ch = constants(z.Th, z.S);
  const gl = (z.piston * GAS * AREA * 0.85 * RHO * cl.K0) / q, gh = (z.piston * GAS * AREA * 0.15 * RHO * ch.K0) / q, sink = (rc * (el + eh)) / (q + f), carbon = (p, x, y) => (p * ATM + ml * x + mh * y + md * (y + sink)) * 1e-6;
  const F = ([x, y, lp]) => { const p = exp(lp), d = y + sink, r = [d - x - (rc * el) / q + gl * (p - fromC(x, Al, cl).p), x - y + (f / q) * (d - y) - (rc * eh) / q + gh * (p - fromC(y, Ah, ch).p)]; r.push(ppm === null ? (carbon(p, x, y) / total - 1) * 1e4 : (lp - log(ppm)) * 1e3); return r; };
  const p0 = ppm ?? 300; let u = start ?? [fromP(p0, Al, cl).DIC, fromP(p0, Ah, ch).DIC, log(p0)], miss = 1;
  for (let i = 0; i < 60 && miss > 1e-7; i++) { const r = F(u), e = [0.05, 0.05, 1e-4], J = [[], [], []]; for (let k = 0; k < 3; k++) { const w = u.slice(); w[k] += e[k]; F(w).forEach((a, j) => { J[j][k] = (a - r[j]) / e[k]; }); } const s = solve(J, r.map((a) => -a)), cut = Math.min(1, 150 / Math.max(Math.abs(s[0]), Math.abs(s[1]), 1e-9), 0.7 / Math.max(Math.abs(s[2]), 1e-9)); u = u.map((a, k) => a + cut * s[k]); miss = Math.max(...s.map(Math.abs)); }
  const p = exp(u[2]), d = u[1] + sink;
  return { ppm: p, C: [u[0], u[1], d], A: [Al, Ah, Ad], P: [Pl, Pp, Pd], gradient: d - u[0], total: carbon(p, u[0], u[1]), air: p * ATM * 1e-6 * PG, export: [el, eh].map((e) => e * rc * 1e-6 * PG), ok: miss < 1e-6, state: u };
}
export const REFERENCE = threeBox({ ppm: 280 });
/** The same carbon as the reference, other pumps. */
export const pumps = (o = {}) => threeBox({ total: REFERENCE.total, ...o });

/* ── trends ── */
/** y = a + b (t − mean) + yearly cycle. `err` is one standard error, widened for the memory from one sample to the next. */
export function trend(ts, ys, season = true) {
  const n = ts.length, m = ts.reduce((a, b) => a + b, 0) / n, k = season ? 4 : 2, w = 2 * Math.PI, X = ts.map((t) => (season ? [1, t - m, Math.cos(w * t), Math.sin(w * t)] : [1, t - m])), N = Array.from({ length: k }, () => Array(k).fill(0)), b = Array(k).fill(0);
  X.forEach((x, i) => { for (let p = 0; p < k; p++) { b[p] += x[p] * ys[i]; for (let q = 0; q < k; q++) N[p][q] += x[p] * x[q]; } });
  const c = solve(N, b), r = X.map((x, i) => ys[i] - x.reduce((s, z, j) => s + z * c[j], 0)), ss = r.reduce((s, z) => s + z * z, 0), inv = solve(N, Array.from({ length: k }, (_, i) => (i === 1 ? 1 : 0)))[1], lag = clamp(r.slice(1).reduce((s, z, i) => s + z * r[i], 0) / ss, 0, 0.9);
  return { slope: c[1], err: sqrt((ss / (n - k)) * inv * ((1 + lag) / (1 - lag))), at: (t) => c[0] + c[1] * (t - m), n, lag, mean: m };
}

/* ── 7.6: splitting a measured profile ── */
/** Carbon added below the surface, per 35 of salinity: soft tissue = ratio × phosphate gain; shells = half of (alkalinity gain + 16 × phosphate gain). */
export function split(rows, ratio = 117) {
  const n35 = (r) => { const k = 35 / r[6]; return { z: (r[0] + r[1]) / 2, C: r[3] * k, A: r[4] * k, P: r[5] * k, n: r[2] }; }, a = n35(rows[0]);
  return rows.map((r) => { const q = n35(r), dP = q.P - a.P, soft = ratio * dP, shell = (q.A - a.A + 16 * dP) / 2; return { z: q.z, C: q.C, base: a.C, gain: q.C - a.C, soft, shell, rest: q.C - a.C - soft - shell }; });
}
