// Models for PCHEM 7.9 (van 't Hoff), 7.10 (coupling through ATP) and 7.16 (Ellingham). Energies in kJ/mol, temperatures in K.
import { REACTIONS, DENSITY, FORMATION, ELLINGHAM, IRON } from './ch07c.data.shared.js';

export const R = 8.314462618e-3, LN10 = Math.LN10, T0 = 298.15, CAL = 4.184;
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 7.9 ── */
export const NODES = REACTIONS.n2o4.map((r) => r[0]);
export const table = (key) => REACTIONS[key].map(([T, H, L]) => ({ T, H, lnK: L * LN10 }));
/** ln K at temperature T if the heat of reaction kept its value H from the temperature T1. */
export const straight = (T1, lnK1, H, T) => lnK1 - (H / R) * (1 / T - 1 / T1);
/** Integral of H/R over 1/T between two rows of the table (trapezia in 1/T): the change of ln K that the enthalpies alone predict. */
export function area(rows, i, j) { const a = Math.min(i, j), b = Math.max(i, j); let s = 0; for (let k = a; k < b; k++) s += ((rows[k].H + rows[k + 1].H) / 2 / R) * (1 / rows[k].T - 1 / rows[k + 1].T); return j >= i ? s : -s; }
/** An invented reaction with a constant heat-capacity difference; H0 in kJ/mol, S0 and C in J/(K mol), both at 298.15 K. */
export const ownH = (o, T) => o.H + (o.C / 1000) * (T - T0);
export const ownLnK = (o, T) => (-ownH(o, T) / T + (o.S + o.C * Math.log(T / T0)) / 1000) / R;
/** Temperature at which the heat of reaction changes sign, or null. */
export const turn = (o) => (o.C === 0 ? null : T0 - (1000 * o.H) / o.C);

/* van 't Hoff's example: x = share of N2O4 split, from the density D relative to air; y = ln[x²/(T(1−x²))] = ln Kc + constant. */
export const HEAVY = 3.179, KELVIN = 273; // both as printed in 1884
export const split = (D) => HEAVY / D - 1;
export const lnKc = (x, T) => Math.log((x * x) / (T * (1 - x * x)));
export const ROWS = DENSITY.map(([t, D]) => { const x = split(D), T = t + KELVIN; return { t, D, T, x, y: x < 1 ? lnKc(x, T) : null }; });
/** Heat q (in units of `gas`, 2 cal as printed) from two temperatures. */
export const heat = (a, b, gas = 2) => ((b.y - a.y) * gas) / (1 / a.T - 1 / b.T);
/** Smallest and largest q when both densities may be off by half of their last digit. */
export function heatRange(a, b, gas) { const v = []; for (const d of [-0.005, 0.005]) for (const e of [-0.005, 0.005]) v.push(heat({ T: a.T, y: lnKc(split(a.D + d), a.T) }, { T: b.T, y: lnKc(split(b.D + e), b.T) }, gas)); return [Math.min(...v), Math.max(...v)]; }
/** Density at temperature T if y runs along the line through the row `a` with the heat q in kJ/mol. */
export const densityOf = (y, T) => { const m = Math.exp(y) * T, x = Math.sqrt(m / (1 + m)); return HEAVY / (1 + x); };
export const lineY = (a, q, T) => a.y - (q / R) * (1 / T - 1 / a.T);
/** The same y from the modern tables, at one atmosphere: Kp = 4 x² p/(1 − x²). ln K between 298 and 500 K from the enthalpies. */
export function modernY(T) { const r = REACTIONS.n2o4, i = T < r[1][0] ? 0 : 1, [Ta, Ha, La] = r[i], [Tb, Hb] = r[i + 1], c = (Hb - Ha) / (Tb - Ta), lnK = La * LN10 + ((Ha - c * Ta) * (1 / Ta - 1 / T) + c * Math.log(T / Ta)) / R; return lnK - Math.log(4 * 1.01325 * T); }

/* ── 7.10 ── */
const f = FORMATION;
export const RT = R * T0;
export const HYD = { ATP: f.ADP + f.Pi - f.ATP - f.water, G6P: f.glucose + f.Pi - f.G6P - f.water, CrP: f.creatine + f.Pi - f.CrP - f.water };
export const KINASE = HYD.ATP - HYD.G6P;
export const constant = (dG) => Math.exp(-dG / RT);
export const K1 = constant(HYD.ATP), K2 = constant(-HYD.G6P), K3 = constant(KINASE);
/** Gibbs energies (kJ/mol) of the three reactions in a mixture of concentrations in mol/L. */
export function drives(c) { const a = HYD.ATP + RT * Math.log((c.ADP * c.Pi) / c.ATP), b = -HYD.G6P + RT * Math.log(c.G6P / (c.glucose * c.Pi)); return { hydrolysis: a, uphill: b, transfer: KINASE + RT * Math.log((c.ADP * c.G6P) / (c.ATP * c.glucose)) }; }
export const START = { glucose: 5e-3, G6P: 1e-7, ATP: 1e-2, ADP: 1e-4, Pi: 1e-2 };
export const mixture = (s, [a, b, c]) => ({ glucose: s.glucose - b - c, G6P: s.G6P + b + c, ATP: s.ATP - a - c, ADP: s.ADP + a + c, Pi: s.Pi + a - b });
/** One pot with chosen enzymes: reversible mass-action rates, each vanishing exactly at its own equilibrium. Implicit Euler on a logarithmic clock.
 *  Speeds are our choice: ATP splits at 1 per time unit, G6P splits at 1, the kinase works at 100 L/(mol unit). */
export function pot(on, start = START, { from = 1e-3, to = 1e4, n = 1120, keep = 8 } = {}) {
  const k = [on.hydrolysis ? 1 : 0, on.uphill ? K2 : 0, on.transfer ? 100 : 0], e = [0, 0, 0], out = [{ t: from, ...start }], g = (to / from) ** (1 / n); let t = 0;
  for (let i = 0; i <= n; i++) {
    const next = from * g ** i, h = next - t, z = [...e]; t = next;
    for (let it = 0; it < 12; it++) {
      const c = mixture(start, z), v = [k[0] * (c.ATP - (c.ADP * c.Pi) / K1), k[1] * (c.glucose * c.Pi - c.G6P / K2), k[2] * (c.ATP * c.glucose - (c.ADP * c.G6P) / K3)];
      const dA = [-k[0] * (1 + (c.Pi + c.ADP) / K1), (k[0] * c.ADP) / K1, -k[0] * (1 + c.Pi / K1)], dB = [k[1] * c.glucose, -k[1] * (c.Pi + c.glucose + 1 / K2), -k[1] * (c.Pi + 1 / K2)];
      const dC = [-k[2] * (c.glucose + c.G6P / K3), -k[2] * (c.ATP + c.ADP / K3), -k[2] * (c.glucose + c.ATP + (c.G6P + c.ADP) / K3)];
      const M = [dA, dB, dC].map((r, a) => r.map((x, b) => (a === b ? 1 : 0) - h * x)), F = z.map((x, a) => e[a] + h * v[a] - x);
      const step = solve3(M, F); let size = 0; for (let a = 0; a < 3; a++) { z[a] += step[a]; size = Math.max(size, Math.abs(step[a])); } if (size < 1e-14) break;
    }
    for (let a = 0; a < 3; a++) e[a] = z[a]; if (i % keep === 0) out.push({ t, ...mixture(start, e) });
  }
  out.shift(); return out;
}
function solve3(A, b) { const m = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 3; i++) { let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(m[r][i]) > Math.abs(m[p][i])) p = r; [m[i], m[p]] = [m[p], m[i]]; for (let r = i + 1; r < 3; r++) { const q = m[r][i] / m[i][i]; for (let c = i; c < 4; c++) m[r][c] -= q * m[i][c]; } } const x = [0, 0, 0]; for (let i = 2; i >= 0; i--) { let s = m[i][3]; for (let c = i + 1; c < 3; c++) s -= m[i][c] * x[c]; x[i] = s / m[i][i]; } return x; }
/** ATP hydrolysis in a cell: ratio ATP/ADP and phosphate in mol/L. */
export const cellDrive = (std, ratio, Pi) => std + RT * Math.log(Pi / ratio);
export const restRatio = (std, Pi) => Pi / constant(std);
export const PAIRS = { CrP: ['creatine phosphate', 'creatine'], ATP: ['ATP', 'ADP'], G6P: ['glucose phosphate', 'glucose'] };
/** Transfer potential of a pair (kJ/mol, phosphate at 1 mol/L): what splitting would release, at the given ratio of carrier with to carrier without phosphate. */
export const level = (pair, ratio) => -HYD[pair] + RT * Math.log(ratio);

/* ── 7.16 ── */
export const along = (pts, T) => { if (T < pts[0][0] || T > pts[pts.length - 1][0]) return null; let i = 1; while (T > pts[i][0]) i++; const [a, y] = pts[i - 1], [b, z] = pts[i]; return y + ((z - y) * (T - a)) / (b - a); };
/** Standard Gibbs energy of formation per mole of O2; p is the pressure of CO in bar. */
export function oxide(key, T, p = 1) {
  if (key === 'gas') { const a = along(ELLINGHAM.CO, T), b = along(ELLINGHAM.CO2, T); return 2 * b - a; } // 2 CO + O2 = 2 CO2
  const y = along(ELLINGHAM[key], T); return y === null ? null : key === 'CO' ? y + 2 * R * T * Math.log(p) : y;
}
export const reducer = (key, T) => (key === 'carbon' ? Math.min(oxide('CO', T), oxide('CO2', T)) : oxide(key, T));
export const LOW = 298.15, HIGH = 2400;
/** Every temperature at which the reducing line passes the oxide line, by bisection on a fine scan. */
export function crossings(gap, a = LOW, b = HIGH) { const out = [], n = 840; let x = a, y = gap(a); for (let i = 1; i <= n; i++) { const u = a + ((b - a) * i) / n, w = gap(u); if (y !== null && w !== null && Math.abs(y) > 1e-9 && y * w <= 0) { let lo = x, hi = u; for (let k = 0; k < 50; k++) { const m = (lo + hi) / 2; if (gap(m) * y > 0) lo = m; else hi = m; } out.push((lo + hi) / 2); } x = u; y = w; } return out; }
/** CO pressure (bar) at which carbon and the oxide are in balance. */
export const restCO = (key, T) => Math.exp((oxide(key, T) - oxide('CO', T)) / (2 * R * T));
export const vantage = (key, p) => crossings((T) => oxide('CO', T, p) - oxide(key, T))[0] ?? null;

const at = (key, T) => { const i = Math.min(IRON.T.length - 2, Math.max(0, Math.floor((T - 600) / 100))), a = IRON[key]; return a[i] + ((a[i + 1] - a[i]) * (T - IRON.T[i])) / 100; };
export const FORMS = { hematite: [2, 3, 'hematite'], magnetite: [3, 4, 'magnetite'], wustite: [0.947, 1, 'wustite'], iron: [1, 0, 'iron'] };
/** Oxygen potential (kJ per mole of O atoms) that a CO/CO2 gas imposes; share = CO as a part of CO + CO2. */
export const potential = (share, T) => at('CO2', T) - at('CO', T) + R * T * Math.log((1 - share) / share);
const cost = (form, T, mu) => { const [fe, o] = FORMS[form]; return ((form === 'iron' ? 0 : at(form, T)) - o * mu) / fe; };
/** The iron phase of lowest Gibbs energy per iron atom in the gas. */
export function ironIn(share, T) { const mu = potential(share, T); let best = 'iron'; for (const k of ['hematite', 'magnetite', 'wustite']) if (cost(k, T, mu) < cost(best, T, mu)) best = k; return best; }
/** Share of CO at which two phases are in balance. */
export function border(a, b, T) { const [f1, o1] = FORMS[a], [f2, o2] = FORMS[b], g = (k) => (k === 'iron' ? 0 : at(k, T)), mu = (g(a) / f1 - g(b) / f2) / (o1 / f1 - o2 / f2), q = Math.exp((mu - at('CO2', T) + at('CO', T)) / (R * T)); return 1 / (1 + q); }
/** Temperature below which wustite is not stable. */
export const TRIPLE = (() => { let lo = 700, hi = 1000; const d = (T) => border('magnetite', 'wustite', T) - border('wustite', 'iron', T); for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (d(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; })();
/** Share of CO in balance with carbon (C + CO2 = 2 CO) when CO and CO2 together make 1 bar. */
export function soot(T) { const K = Math.exp((at('CO2', T) - 2 * at('CO', T)) / (R * T)); return (-K + Math.sqrt(K * K + 4 * K)) / 2; }
