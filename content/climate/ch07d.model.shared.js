// Models for CLIMATE 7.8 (long tail), 7.9 (weathering thermostat) and 7.14 (permafrost carbon). Everything here is computed; published numbers are in ch07d.data.shared.js.

/* ── 7.8: air, land, four layers of sea with full carbonate chemistry, sea-floor CaCO3 and weathering ─────────────────
   Units: PgC, years, µmol/kg, K. The sea starts uniform and in balance with 280 ppm; only departures from the natural fluxes are followed. */
export const PGC_PER_PPM = 2.2; // LOSCAR: 2.2e15 g C per µatm
const SEA = 1.33e21, MOL = 1e15 / 12, UM = (MOL * 1e6) / SEA; // sea water (kg); mol per PgC; µmol/kg per PgC in the whole sea
export const SHARE = [0.03, 0.12, 0.3, 0.55]; // parts of the sea volume: top 110 m, down to 550 m, to 1650 m, and the rest
const T0 = 276, S = 35, BORON = 416, ALK0 = 2370;

/** Equilibrium constants of sea water at absolute temperature T: K0 (Weiss), K1 and K2 (Lueker), KB (Dickson), for salinity 35. */
export function constants(T) {
  const L = Math.log(T), q = Math.sqrt(S);
  return [Math.exp(-60.2409 + 9345.17 / T + 23.3585 * Math.log(T / 100) + S * (0.023517 - 0.00023656 * T + 4.7036e-7 * T * T)), 10 ** -(3633.86 / T - 61.2172 + 9.6777 * L - 0.011555 * S + 0.0001152 * S * S), 10 ** -(471.78 / T + 25.929 - 3.16967 * L - 0.01781 * S + 0.0001122 * S * S), Math.exp((-8966.9 - 2890.53 * q - 77.942 * S + 1.728 * S * q - 0.0996 * S * S) / T + 148.0248 + 137.1942 * q + 1.62142 * S - (24.4344 + 25.085 * q + 0.2474 * S) * L + 0.053105 * q * T)];
}
/** From dissolved carbon D and alkalinity A (µmol/kg): CO2 pressure (µatm), carbonate ion (µmol/kg) and pH. */
export function carbonate(D, A, k, guess = 1e-8) {
  const [k0, k1, k2, kb] = k; let h = guess; // Newton in ln h on the alkalinity balance
  for (let i = 0; i < 40; i++) {
    const den = h * h + k1 * h + k1 * k2, f = (D * (k1 * h + 2 * k1 * k2)) / den + (BORON * kb) / (kb + h) - A, d = -(D * k1 * h * (h * h + 4 * k2 * h + k1 * k2)) / (den * den) - (BORON * kb * h) / ((kb + h) * (kb + h));
    const s = Math.max(-1, Math.min(1, -f / d)); h *= Math.exp(s); if (Math.abs(s) < 1e-11) break;
  }
  const den = h * h + k1 * h + k1 * k2; return { p: (D * h * h) / den / k0, c: (D * k1 * k2) / den, pH: -Math.log10(h), h };
}
const K0 = constants(T0);
export const D0 = (() => { let a = 1800, b = 2400; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (carbonate(m, ALK0, K0).p < 280) a = m; else b = m; } return (a + b) / 2; })(); // sea in balance with 280 ppm
const CO3 = carbonate(D0, ALK0, K0).c;
export const SEA_CARBON = D0 / UM, REVELLE = (carbonate(D0 * 1.002, ALK0, K0).p / 280 - 1) / 0.002;

export const TAIL = { gas: 54, k: [138, 25, 337], land: 0.19, npp: 56.5, keep: 37, burial: 5000, lime: 12 * 0.012, rock: 5 * 0.012, nLime: 0.4, nRock: 0.2, warm: 3, fast: 0.6, tFast: 8, tSlow: 1000 };

/** Follow a pulse of P PgC released at once into air of 280 ppm; every sink can be switched off. Times are spaced evenly in log t. Implicit scheme of second order (SDIRK2). */
export function tail(P, { sea = true, land = true, floor = true, rock = true, warming = true, strength = 1, end = 1e6, per = 28, par = TAIL } = {}) {
  const Q = { ...TAIL, ...par }, n = 14, air0 = 280 * PGC_PER_PPM, vol = SHARE.map((s) => s / UM), kin = Q.k;
  // state: 0 air, 1 land, 2–5 carbon of the layers (excess, PgC), 6–9 alkalinity of the layers (excess, PgC-equivalents), 10 lime dissolved N, 11 silicate Si, 12–13 fast and slow warming
  const hs = [1e-8, 1e-8];
  const rate = (y, f) => {
    const p = Math.max(1, (air0 + y[0]) / PGC_PER_PPM), Teq = warming ? Q.warm * Math.log2(p / 280) : 0, Ts = Q.fast * y[12] + (1 - Q.fast) * y[13]; f.fill(0);
    if (sea) {
      const top = carbonate(D0 + y[2] / vol[0], ALK0 + y[6] / vol[0], warming ? constants(T0 + Ts) : K0, hs[0]); hs[0] = top.h; const g = (Q.gas * (p - top.p)) / 280; f[0] -= g; f[2] += g;
      for (let i = 0; i < 3; i++) for (const o of [2, 6]) { const m = kin[i] * (y[o + i] / SHARE[i] - y[o + i + 1] / SHARE[i + 1]) * 1e-4; f[o + i] -= m; f[o + i + 1] += m; }
      if (floor) { const deep = carbonate(D0 + y[5] / vol[3], ALK0 + y[9] / vol[3], warming ? constants(T0 + y[13]) : K0, hs[1]); hs[1] = deep.h; const less = (CO3 - deep.c) / UM / Q.burial, more = Q.lime * ((p / 280) ** (Q.nLime * strength) - 1); f[5] += less; f[9] += 2 * less; f[2] += more; f[6] += 2 * more; f[10] += less + more; }
      if (rock) { const more = Q.rock * ((p / 280) ** (Q.nRock * strength) - 1); f[6] += 2 * more; f[10] += more; f[11] += more; }
    }
    if (land) { const u = Q.land * Q.npp * Math.log(p / 280) - y[1] / Q.keep; f[1] += u; f[0] -= u; }
    if (warming) { f[12] = (Teq - y[12]) / Q.tFast; f[13] = (Teq - y[13]) / Q.tSlow; }
    return f;
  };
  let y = new Float64Array(n), t = 0; y[0] = P; const out = [{ t: 0, y: y.slice() }], J = Array.from({ length: n }, () => new Float64Array(n + 1)), f0 = new Float64Array(n), f1 = new Float64Array(n);
  // one step of the TR-free scheme SDIRK2 (gamma = 1 − 1/√2, L-stable): two implicit stages with the same matrix
  const G = 1 - Math.SQRT1_2, scale = (i) => (i >= 12 ? 1e-4 : 0.05);
  const stage = (base, h) => { // solve x = base + G h f(x)
    const x = base.slice(); for (let it = 0; it < 8; it++) {
      rate(x, f0); if (it < 2 || it % 2 === 0) { for (let j = 0; j < n; j++) { const d = scale(j), keep = x[j]; x[j] += d; rate(x, f1); x[j] = keep; for (let i = 0; i < n; i++) J[i][j] = (i === j ? 1 : 0) - (G * h * (f1[i] - f0[i])) / d; } }
      else break;
      for (let i = 0; i < n; i++) J[i][n] = base[i] + G * h * f0[i] - x[i]; solve(J, n); let big = 0; for (let i = 0; i < n; i++) { x[i] += J[i][n]; big = Math.max(big, Math.abs(J[i][n]) / (i >= 12 ? 1e-3 : 1)); } if (big < 1e-5) break;
    } return x; };
  const step = (h) => { const a = stage(y, h), b = new Float64Array(n); for (let i = 0; i < n; i++) b[i] = y[i] + ((1 - G) / G) * (a[i] - y[i]); y = stage(b, h); t += h; };
  step(0.05); step(0.05); let next = 0.1; const grow = 10 ** (1 / per); out.push({ t, y: y.slice() });
  while (t < end * 0.9999) { next = Math.min(end, t * grow); step(next - t); out.push({ t, y: y.slice() }); }
  return out.map(({ t: s, y: z }) => { const seaC = z[2] + z[3] + z[4] + z[5], N = z[10], Si = z[11]; return { t: s, air: z[0] / P, land: z[1] / P, sea: (seaC - 2 * N) / P, lime: N / P, rock: Si / P, ppm: (air0 + z[0]) / PGC_PER_PPM, T: Q.fast * z[12] + (1 - Q.fast) * z[13], pH: sea ? carbonate(D0 + z[2] / vol[0], ALK0 + z[6] / vol[0], constants(T0 + (warming ? Q.fast * z[12] + (1 - Q.fast) * z[13] : 0))).pH : NaN }; });
}
function solve(A, n) { for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; const t = A[c]; A[c] = A[p]; A[p] = t; for (let r = c + 1; r < n; r++) { const m = A[r][c] / A[c][c]; if (m) for (let k = c; k <= n; k++) A[r][k] -= m * A[c][k]; } } for (let c = n - 1; c >= 0; c--) { let s = A[c][n]; for (let k = c + 1; k < n; k++) s -= A[c][k] * A[k][n]; A[c][n] = s / A[c][c]; } }
/** Value of a column at time t, by interpolation in log t. */
export function atTime(run, key, t) { let i = 1; while (i < run.length - 1 && run[i].t < t) i++; const a = run[i - 1], b = run[i]; if (t >= b.t) return b[key]; const w = a.t > 0 ? Math.log(t / a.t) / Math.log(b.t / a.t) : t / b.t; return a[key] + w * (b[key] - a[key]); }

/* ── 7.9: the weathering thermostat ─────────────────────────────────────────────────────────────────────────────────
   Fluxes are multiples of today's natural CO2 release; p is CO2 ÷ 280 ppm; temperatures are changes in K. */
export const ROCKS = { alpha: 0.3, S2: 3, sun: (3 / 3.93) * (1361 / 4) * 0.7 * 0.01, F0: 5e12, C0: 38000 * MOL, soak: 0.5 };
const law = (o) => ({ V: 1, w: 1, sun: 0, Te: 13.7, alpha: ROCKS.alpha, S2: ROCKS.S2, max: Infinity, ...o });
export const warmth = (p, o) => { const q = law(o); return q.S2 * Math.log2(p) + q.sun * ROCKS.sun; };
/** Weathering ÷ today's. `Te` = Infinity: no temperature effect. `max`: the most that the supply of fresh rock allows (it grows with w). */
export function weathering(p, o) { const q = law(o), k = p ** q.alpha * Math.exp(warmth(p, q) / q.Te); return q.w * (Number.isFinite(q.max) ? (k * q.max) / (k + q.max - 1) : k); }
/** The CO2 level at which weathering equals the release, or null when there is none. */
export function balance(o) {
  const q = law(o); if (!(q.V / q.w < q.max)) return null; const slope = q.alpha + q.S2 / Math.LN2 / q.Te; if (slope < 1e-9) return null;
  const x = q.V / q.w, k = Number.isFinite(q.max) ? (x * (q.max - 1)) / (q.max - x) : x, p = Math.exp((Math.log(k) - (q.sun * ROCKS.sun) / q.Te) / slope); return { p, T: warmth(p, q) };
}
/** Time path after a sudden change, in Myr. The sea and air share the carbon; with the carbonate ion held by lime, their stock grows as the square root of p. */
export function settle(o, { end = 3, n = 300, p0 = 1 } = {}) {
  const f = (y, x = Math.max(-12, Math.min(8, y))) => ((law(o).V - weathering(Math.exp(x), o)) * ROCKS.F0 * 1e6) / (ROCKS.C0 * ROCKS.soak * Math.exp(ROCKS.soak * x)), sub = 4, h = end / n / sub; let x = Math.log(p0); const out = [];
  for (let i = 0; i <= n; i++) { const p = Math.exp(x); out.push({ t: (i * end) / n, p, T: warmth(p, o), W: weathering(p, o) }); for (let j = 0; j < sub; j++) { const a = f(x), b = f(x + (h * a) / 2), c = f(x + (h * b) / 2), d = f(x + h * c); x = Math.max(-12, Math.min(8, x + (h * (a + 2 * b + 2 * c + d)) / 6)); } }
  return out;
}
/** Linear recovery time (kyr) around the balance of `o`: the time in which a small departure shrinks to 1/e. */
export function recovery(o) { const b = balance(o), h = 1e-4; return b ? (ROCKS.C0 * ROCKS.soak * b.p ** ROCKS.soak * 2 * h) / (ROCKS.F0 * (weathering(b.p * Math.exp(h), o) - weathering(b.p * Math.exp(-h), o))) / 1000 : Infinity; }
/** Walker, Hays & Kasting (1981), eqs 2 and 6: sunlight as a share of today's, release V in multiples of theirs. */
export function whak(light, V = 1, feedback = true) {
  const Te = 2 * 253 * (light ** 0.25 - 1); if (!feedback) return { T: Te, p: 1, Te: Te / 2 };
  let a = -200, b = 200; const p = (T) => V ** (10 / 3) * Math.exp(-T / 4.11); for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (m - (Te + 4.6 * p(m) ** 0.364 - 4.6) > 0) b = m; else a = m; } return { T: a, p: p(a), Te: Te / 2 };
}
/** Years for a release of `mol` mol CO2 per year to build a CO2 pressure of `bar`, if nothing is removed. */
export const yearsToBar = (bar, mol) => (bar * 1e5 * 5.1e14) / 9.81 / 0.044 / mol;

/* ── 7.14: thaw and decay across the permafrost region ───────────────────────────────────────────────────────────── */
// Pools and default parameters after Schneider von Deimling et al. (2015), Table 1. Stocks in PgC.
export const FROST = { mineral: 540, organic: 120, deep: 325, fast: 0.025, slow: 0.45, turn: 25, q10: 2.5, thaw: 0.9, arctic: 2, season: 0.25, chill: 2, wet: 1, ch4: 1 / 50, lakes: 0.5 };
const BANDS = 11, PROFILE = [472, 355, 207].map((x) => x / 1034), POOLS = [['mineral', 3, 0.02, 0.3, 0.08], ['organic', 3, 0.6, 0.1, 0.16], ['deep', 15, 0.4, 0.1, 0.3]]; // name, depth (m), wet share today, most it can grow, share that lakes can reach
export const ground = (i) => -0.5 - (9.5 * i) / (BANDS - 1), bandCount = BANDS;
export const activeLayer = (g) => (g > -5 ? 0.7 * (2.5 / 0.7) ** ((g + 5) / 4.5) : 0.2 * (0.7 / 0.2) ** ((g + 10) / 5)); // m; published values 2.5, 0.7 and 0.2 m at −0.5, −5 and −10 °C
/** Global warming above 1850–1900 (°C): about 1.1 °C by 2015, then a smooth way to `W` in 2100, constant after that. Its first slope is limited so that it never rises above `W` and falls back. */
export function pathway(W) { return (t) => { const past = 1.09 * Math.max(0, (Math.min(t, 2015) - 1900) / 115) ** 2; if (t <= 2015) return past; const x = Math.min(1, (t - 2015) / 85), d = W - 1.09, s = Math.min(1.09 * 2 / 115 * 85, 3 * Math.max(0, d)); return 1.09 + s * x * (1 - x) ** 2 + d * (3 * x * x - 2 * x * x * x); }; }
const inside = (pool, z) => { if (pool[1] === 15) return Math.min(1, z / 15); let s = 0; for (let m = 0; m < 3; m++) s += PROFILE[m] * Math.max(0, Math.min(1, z - m)); return s; };
/** Run the region from 1900 to `end`. Returns yearly totals (PgC as CO2, PgC as CH4, thawed carbon) and the depth of thaw in each band. */
export function permafrost(warm, { abrupt = true, end = 2300, par = {}, every = 1 } = {}) {
  const Q = { ...FROST, ...par }, n = end - 1900, co2 = new Float64Array(n + 1), ch4 = new Float64Array(n + 1), thawed = new Float64Array(n + 1), depth = Array.from({ length: BANDS }, () => new Float64Array(n + 1)), pits = Array.from({ length: BANDS }, () => new Float64Array(n + 1));
  let frozen = 0;
  for (let b = 0; b < BANDS; b += every) {
    const g = ground(b), a0 = activeLayer(g); let z = a0, zp = a0, zw = a0; // dry gradual thaw, thaw under new lakes, thaw of wet ground
    const S = POOLS.map((p) => { const m = Q[p[0]] / Math.ceil(BANDS / every); frozen += m * (1 - inside(p, a0)); return { p, m, f: [0, 0, 0], s: [0, 0, 0], lake: 0 }; }); let C = 0, M = 0, H = 0; depth[b][0] = pits[b][0] = a0;
    for (let i = 1; i <= n; i++) {
      const t = 1900 + i, dG = warm(t), dT = Q.arctic * dG, now = Math.min(0, g + 0.5 * dT), r = 0.01 * Q.thaw * 10 ** (now / 10) * dT, z1 = z + r / (1 + z / 6), zw1 = zw + r / 3 / (1 + zw / 6), zp1 = t > 2000 ? zp + (9.3 * r) / (1 + zp / 6) / (1 + Math.max(0, zp - 3) / 3) : z1;
      const soil = Q.chill + 0.3 * dT - 5, season = Math.min(1, Q.season + 0.02 * dT), k = Q.q10 ** (soil / 10) * season, kw = 3 ** (soil / 10); // soil temperature against 5 °C; part of the year in which it is thawed
      for (const x of S) {
        const [, , wet0, grow, reach] = x.p, lake = abrupt ? Math.min(1, dT / 5) * reach * Q.lakes : 0, wet = Math.min(0.95, Q.wet * (wet0 + grow * Math.min(1, dT / 10))), part = [(1 - wet) * (1 - lake), wet * (1 - lake), lake], D = [z, zw, zp], D1 = [z1, zw1, zp1];
        // ground newly taken by a lake: the difference between lake thaw and gradual thaw is thawed at once within that share
        const jump = Math.max(0, lake - x.lake) * x.m * Math.max(0, inside(x.p, zp) - inside(x.p, z)); x.lake = Math.max(x.lake, lake);
        for (let j = 0; j < 3; j++) {
          const add = part[j] * x.m * (inside(x.p, D1[j]) - inside(x.p, D[j])) + (j === 2 ? jump : 0); H += add; x.f[j] += add * Q.fast; x.s[j] += add * Q.slow;
          const wetK = kw * Q.ch4, fa = x.f[j], sl = x.s[j];
          if (j === 0) { const a = fa * (1 - Math.exp(-k)), c = sl * (1 - Math.exp(-k / Q.turn)); x.f[j] -= a; x.s[j] -= c; C += a + c; }
          else { const year = j === 2 ? 1 : season, a = fa * (1 - Math.exp(-wetK * 2 * year)), c = sl * (1 - Math.exp((-wetK * 8 * year) / Q.turn)), out = 1 - (j === 2 ? 0.15 : 0.4); x.f[j] -= a; x.s[j] -= c; M += out * (a / 2 + c / 8); C += a + c - out * (a / 2 + c / 8); }
        }
      }
      z = z1; zw = zw1; zp = zp1; depth[b][i] = z; pits[b][i] = zp; co2[i] += C; ch4[i] += M; thawed[i] += H;
    }
  }
  return { co2, ch4, thawed, depth, pits, frozen, at: (a, t) => a[Math.max(0, Math.min(n, Math.round(t - 1900)))] };
}
