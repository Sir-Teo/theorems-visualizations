// Models for QM 10.8 (helium), 10.9 (periodic table), 10.10 (hydrogen molecule ion). Atomic units unless a name says eV. Tables: ch10c.data.shared.js.
import { HE_LEVELS, PAIR, H2P, ATOMS, FIELD } from './ch10c.data.shared.js';

export const HARTREE = 27.211386245988, BOHR = 0.529177210544; // eV, Å
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/** Cubic Hermite interpolation in a table with uneven steps (slopes from the parabola through three points). */
export function smooth(xs, ys) {
  const n = xs.length, d = new Float64Array(n), s = (i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  for (let i = 1; i < n - 1; i++) { const a = xs[i] - xs[i - 1], b = xs[i + 1] - xs[i]; d[i] = (b * s(i - 1) + a * s(i)) / (a + b); }
  d[0] = 2 * s(0) - d[1]; d[n - 1] = 2 * s(n - 2) - d[n - 2];
  return (x) => {
    let i = 0, j = n - 1; while (j - i > 1) { const m = (i + j) >> 1; if (xs[m] > x) j = m; else i = m; }
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, u = 1 - t;
    return ys[i] * u * u * (1 + 2 * t) + ys[i + 1] * t * t * (3 - 2 * t) + h * t * u * (d[i] * u - d[i + 1] * t);
  };
}
/** Smallest value of f on [a, b]: grid first, then golden section. */
export function least(f, a, b, n = 60) {
  let k = 0, best = Infinity; for (let i = 0; i <= n; i++) { const y = f(a + ((b - a) * i) / n); if (y < best) { best = y; k = i; } }
  let lo = a + ((b - a) * Math.max(0, k - 1)) / n, hi = a + ((b - a) * Math.min(n, k + 1)) / n; const g = (Math.sqrt(5) - 1) / 2;
  while (hi - lo > 1e-7) { const p = hi - g * (hi - lo), q = lo + g * (hi - lo); if (f(p) < f(q)) hi = q; else lo = p; }
  return (lo + hi) / 2;
}

/* ── 10.8 helium ── */
const LIMIT = HE_LEVELS.limit;
/** The nine measured pairs: energies in eV below the limit He+ + e (negative) and the splitting singlet − triplet in eV. */
export const PAIRS = HE_LEVELS.rows.map(([n, l, t, s]) => ({ n, l, name: `1s${n}${'spd'[l]}`, triplet: t / HE_LEVELS.perEV - LIMIT, singlet: s / HE_LEVELS.perEV - LIMIT, split: (s - t) / HE_LEVELS.perEV }));
// log grid for radial integrals
const NR = 900, X0 = Math.log(1e-4), DX = (Math.log(110) - X0) / (NR - 1), GR = Float64Array.from({ length: NR }, (_, i) => Math.exp(X0 + i * DX));
/** Reduced radial function P = rR of a hydrogen-like orbital with charge z, on the grid. */
export function orbital(n, l, z) {
  const P = new Float64Array(NR); let norm = 0;
  for (let i = 0; i < NR; i++) { const x = (2 * z * GR[i]) / n, a = 2 * l + 1, k = n - l - 1; let L0 = 1, L1 = 1 + a - x, L = k === 0 ? 1 : L1; for (let j = 1; j < k; j++) { L = ((2 * j + 1 + a - x) * L1 - (j + a) * L0) / (j + 1); L0 = L1; L1 = L; } P[i] = GR[i] * x ** l * Math.exp(-x / 2) * L; norm += P[i] * P[i] * GR[i]; }
  norm = 1 / Math.sqrt(norm * DX); for (let i = 0; i < NR; i++) P[i] *= norm; return P;
}
/** Slater integral of two charge clouds f, g with multipole k. */
export function slaterInt(f, g, k) {
  const inn = new Float64Array(NR); let a = 0, prev = 0; for (let i = 0; i < NR; i++) { const w = f[i] * GR[i] ** (k + 1) * DX; a += (w + prev) / 2; prev = w; inn[i] = a / GR[i] ** (k + 1); }
  let b = 0, sum = 0; prev = 0; for (let i = NR - 1; i >= 0; i--) { const w = (f[i] * DX) / GR[i] ** k; b += (w + prev) / 2; prev = w; sum += (inn[i] + b * GR[i] ** k) * g[i] * GR[i] * DX; } return sum;
}
const S1 = orbital(1, 0, 2), S1S1 = S1.map((x) => x * x), jk = new Map();
/** 1s orbital of charge 2 and an nl orbital of charge z (made orthogonal to the 1s when l = 0): one-electron parts, J and K in hartree. */
export function heOrbitals(n, l, z) {
  const key = `${n}${l}${z}`; if (jk.has(key)) return jk.get(key);
  let P = orbital(n, l, z), S = 0; if (l === 0) for (let i = 0; i < NR; i++) S += S1[i] * P[i] * GR[i] * DX; if (Math.abs(S) < 1e-9) S = 0;
  const t = (z * z) / (2 * n * n), v = (-2 * z) / (n * n), h = (t + v + 2 * S * S) / (1 - S * S); // 1s is an eigenfunction of T − 2/r with energy −2
  if (S) P = P.map((x, i) => (x - S * S1[i]) / Math.sqrt(1 - S * S));
  const J = slaterInt(S1S1, P.map((x) => x * x), 0), Q = P.map((x, i) => x * S1[i]), K = slaterInt(Q, Q, l) / (2 * l + 1), out = { t, v, h, J, K, S };
  if (jk.size > 600) jk.clear(); jk.set(key, out); return out;
}
/** Model levels of a pair in eV from the limit He+ + e; charge z for the outer orbital. */
export function heModel(n, l, z) { const { h, J, K } = heOrbitals(n, l, z); return { triplet: (h + J - K) * HARTREE, singlet: (h + J + K) * HARTREE, twoK: 2 * K * HARTREE, J: J * HARTREE, K: K * HARTREE }; }
/** 1s2p with outer charge z and spin ('triplet' | 'singlet'): the three parts of the energy, in hartree. */
export function parts2p(z, spin) { const { t, v, J, K } = heOrbitals(2, 1, z), T = 2 + t, Vn = -4 + v, Ve = J + (spin === 'triplet' ? -K : K); return { T, Vn, Ve, E: T + Vn + Ve }; }
export const best2p = (spin) => least((z) => parts2p(z, spin).E, 0.7, 1.6, 40);
/** Share of the distribution (table over PAIR.u) below d, for every table point and between. */
export function shareBelow(name, which, d) { const f = smooth(PAIR.u, PAIR[name][which]), n = 200; if (d <= 0) return 0; let s = 0; for (let i = 0; i < n; i++) s += Math.max(0, f(((i + 0.5) * d) / n)); return (s * d) / n; }
export function meanOf(name, which) { const f = smooth(PAIR.u, PAIR[name][which]); let s = 0, m = 0; for (let i = 0; i < 2000; i++) { const x = (i + 0.5) / 100, y = Math.max(0, f(x)); s += y; m += x * y; } return m / s; }

/* ── 10.9 the table ── */
export const SUBS = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
export const HYDROGEN = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f', '5s', '5p', '5d', '5f', '6s', '6p', '6d', '7s', '7p'];
const LQ = { s: 0, p: 1, d: 2, f: 3 };
export const room = (s) => 4 * LQ[s[1]] + 2;
export function fill(order, Z) { const o = {}; for (const s of order) { const k = Math.min(Z, room(s)); if (k <= 0) break; o[s] = k; Z -= k; } return o; }
const CORE = { '': 0, He: 2, Ne: 10, Ar: 18, Kr: 36, Xe: 54, Rn: 86 };
export const parse = (text) => { const m = /^(?:\[(\w+)\])?\s*(.*)$/.exec(text), o = fill(SUBS, CORE[m[1] ?? '']); for (const t of m[2].split(' ').filter(Boolean)) o[t.slice(0, 2)] = Number(t.slice(2) || 1); return o; };
export const TABLE = ATOMS.map(([symbol, config, level], i) => ({ Z: i + 1, symbol, config, level, occ: parse(config) }));
export const same = (a, b) => { const k = new Set([...Object.keys(a), ...Object.keys(b)]); for (const s of k) if ((a[s] ?? 0) !== (b[s] ?? 0)) return false; return true; };
/** Place in the 18-column table: column 0–17, row 0–6, or rows 7.3 and 8.3 for the f block. */
export function cell(Z) {
  if (Z === 1) return [0, 0]; if (Z === 2) return [17, 0]; if (Z <= 10) return Z <= 4 ? [Z - 3, 1] : [Z + 7, 1]; if (Z <= 18) return Z <= 12 ? [Z - 11, 2] : [Z - 1, 2]; if (Z <= 36) return [Z - 19, 3]; if (Z <= 54) return [Z - 37, 4];
  const r = Z <= 86 ? 0 : 1, k = Z - (r ? 87 : 55); return k < 2 ? [k, 5 + r] : k < 17 ? [k, 7.3 + r] : [k - 14, 5 + r];
}
const SPIN = 'SPDFGHIKLMNOQRTUV';
/** Every choice of k of the orbitals m = l … −l, as lists of m. */
const choices = (l, k) => { const out = [], go = (m, left, acc) => { if (!left) { out.push(acc); return; } for (let q = m; q - left + 1 >= -l; q--) go(q - 1, left - 1, [...acc, q]); }; go(l, k, []); return out; };
/** Values of L that occur together with the largest spin of a shell with k electrons. */
const spinTerms = (l, k) => { const n = k > 2 * l + 1 ? k - 2 * l - 1 : k, w = {}; for (const c of choices(l, n)) { const M = c.reduce((a, b) => a + b, 0); w[M] = (w[M] ?? 0) + 1; } const out = []; for (let L = 0; w[L]; L++) if (w[L] > (w[L + 1] ?? 0)) out.push(L); return out; };
/** Hund's rules: largest S, then largest L, then J (only for one open subshell). broken = 1, 2 or 3 turns that rule round: smallest S; smallest L; the other J. boxes: electrons drawn for each open subshell as {s, l, up: [m …], down: [m …]}. */
export function hund(occ, broken = 0) {
  const open = Object.entries(occ).filter(([s, k]) => k > 0 && k < room(s)).map(([s, k]) => ({ s, k, l: LQ[s[1]] })); let S2, L, boxes;
  if (broken === 1) {
    boxes = open.map(({ s, k, l }) => { const row = (n) => Array.from({ length: n }, (_, i) => l - i); return { s, l, up: row(Math.ceil(k / 2)), down: row(Math.floor(k / 2)) }; });
    let flip = false; for (const b of boxes) if (b.up.length > b.down.length) { if (flip) [b.up, b.down] = [b.down, b.up]; flip = !flip; } S2 = flip ? 1 : 0;
  } else {
    const full = (l) => Array.from({ length: 2 * l + 1 }, (_, i) => l - i), parts = open.map(({ k, l }) => ({ k, l, over: k > 2 * l + 1, n: k > 2 * l + 1 ? k - 2 * l - 1 : k }));
    S2 = parts.reduce((a, p) => a + (p.over ? 2 * p.l + 1 - p.n : p.n), 0);
    let picks = parts.map((p) => Array.from({ length: p.n }, (_, i) => p.l - i));
    if (broken === 2) { const lists = parts.map((p) => spinTerms(p.l, p.k)); let low = [0, 0]; for (const t of lists) { const next = []; for (const x of t) next.push(Math.max(0, low[0] - x, x - low[1]), low[1] + x); low = [Math.min(...next.filter((_, i) => i % 2 === 0)), Math.max(...next.filter((_, i) => i % 2))]; } const goal = low[0], all = parts.map((p) => choices(p.l, p.n)), sum = (c) => c.reduce((a, b) => a + b, 0); outer: for (const a of all[0] ?? [[]]) for (const b of all[1] ?? [[]]) if (sum(a) + sum(b) === goal) { picks = all[1] ? [a, b] : [a]; break outer; } }
    boxes = parts.map((p, i) => ({ s: open[i].s, l: p.l, up: p.over ? full(p.l) : picks[i], down: p.over ? picks[i] : [] }));
  }
  L = Math.abs(boxes.reduce((a, b) => a + [...b.up, ...b.down].reduce((x, y) => x + y, 0), 0));
  const more = open.length === 1 && open[0].k > room(open[0].s) / 2, J2 = open.length > 1 ? null : more !== (broken === 3) ? 2 * L + S2 : Math.abs(2 * L - S2);
  return { S2, L, J2, open, boxes, term: `${S2 + 1}${SPIN[L]}` };
}
export const halfText = (n2) => (n2 % 2 ? `${n2}/2` : `${n2 / 2}`);
/** Compare the rules with the listed ground level, e.g. '3P0', '2D3/2'. */
export function hundTest(a, broken = 0) { const h = hund(a.occ, broken), m = /^(\d)([A-Z])(.*)$/.exec(a.level); if (!m) return { ...h, ok: null }; const term = m[1] + m[2]; return { ...h, ok: term === h.term && (h.J2 === null || halfText(h.J2) === m[3]) }; }
// Slater's rules with two adjustable constants
const NSTAR = { 1: 1, 2: 2, 3: 3, 4: 3.7 }, group = (s) => (LQ[s[1]] < 2 ? s[0] + 'sp' : s);
export function slaterTotal(occ, Z, own = 0.35, below = 0.85) {
  let E = 0; const keys = Object.keys(occ).filter((k) => occ[k] > 0);
  for (const a of keys) { const n = +a[0], l = LQ[a[1]]; let s = 0; for (const b of keys) { const m = +b[0], k = LQ[b[1]]; if (group(a) === group(b)) s += (occ[b] - (a === b ? 1 : 0)) * (n === 1 ? 0.3 : own); else if (l < 2) s += occ[b] * (m > n || (m === n && k >= 2) ? 0 : m === n - 1 ? below : 1); else s += occ[b] * (m < n || (m === n && k < l) ? 1 : 0); } E -= occ[a] * ((Z - s) / NSTAR[n]) ** 2; }
  return (E * HARTREE) / 2;
}
export function slaterIon(Z, own, below) { const occ = TABLE[Z - 1].occ, E = slaterTotal(occ, Z, own, below); let best = Infinity; for (const k in occ) best = Math.min(best, slaterTotal({ ...occ, [k]: occ[k] - 1 }, Z, own, below) - E); return best; }
export const MEASURED = ATOMS.slice(0, 36).map((a) => a[3]);
export function ionCurve(model, own = 0.35, below = 0.85) { return model === 'slater' ? MEASURED.map((_, i) => slaterIon(i + 1, own, below)) : model === 'mean' ? FIELD.mean : FIELD.spin; }
export const meanError = (a) => a.reduce((s, x, i) => s + Math.abs(x - MEASURED[i]), 0) / a.length;
export const falls = (a) => a.slice(1).flatMap((x, i) => (x < a[i] ? [i + 1] : [])); // Z after which the energy falls

/* ── 10.10 the ion ── */
/** Two 1s orbitals of charge z at distance R. sign +1, −1, or 0 for an electron that stays on one proton. All in hartree. */
export function lcao(R, z, sign) {
  const w = z * R, e = Math.exp(-w), S = e * (1 + w + (w * w) / 3), J = 1 / w - e * e * (1 + 1 / w), K = e * (1 + w), d = 1 + sign * S, T = (z * z * (0.5 + sign * (K - S / 2))) / d, V = (z * (-1 - J - 2 * sign * K)) / d + 1 / R; return { T, V, E: T + V, S };
}
export const bestZ = (R, sign) => least((z) => lcao(R, z, sign).E, 0.4, 2.2, 36);
export const bestR = (z, sign = 1) => least((R) => lcao(R, z, sign).E, 0.5, 8, 150);
const gE = smooth(H2P.R, H2P.g), uE = smooth(H2P.R, H2P.u), gT = smooth(H2P.R, H2P.Tg), uT = smooth(H2P.R, H2P.Tu);
/** Exact electron energy for fixed protons, 0.4 ≤ R ≤ 20. */
export function exact(R, sign) { const E = (sign < 0 ? uE : gE)(R) + 1 / R, T = (sign < 0 ? uT : gT)(R); return { E, T, V: E - T }; }
/** Electron density at (x along the axis, y across), protons at ±R/2. */
export function density(x, y, R, z, sign) { const a = Math.exp(-z * Math.hypot(x + R / 2, y)), b = Math.exp(-z * Math.hypot(x - R / 2, y)), c = z ** 3 / Math.PI; if (!sign) return (c * (a * a + b * b)) / 2; const w = z * R, S = Math.exp(-w) * (1 + w + (w * w) / 3); return (c * (a + sign * b) ** 2) / (2 + 2 * sign * S); }
/** Share of the electron between the two planes through the protons. */
export function between(R, z, sign) { const w = z * R, own = (1 - Math.exp(-2 * w) * (1 + w)) / 2; if (!sign) return own; const n = 48; let ab = 0; // overlap part: ∫∫ a b 2πρ dρ dx in elliptic coordinates over |x| < R/2, i.e. |ξη| < 1
  for (let i = 0; i < n; i++) { const eta = (i + 0.5) / n, top = 1 / eta, F = (x) => -Math.exp(-w * x) * ((x * x - eta * eta) / w + (2 * x) / w ** 2 + 2 / w ** 3); ab += (F(top) - F(1)) / n; }
  ab *= 2 * (w ** 3 / 8) * 2; /* 2π·z³/π·(R/2)³, both signs of η */ const S = Math.exp(-w) * (1 + w + (w * w) / 3); return (own + sign * ab) / (1 + sign * S); }
export const FAR = (R) => -2.25 / R ** 4; // hydrogen atom (polarisability 4.5) in the field of a proton far away
