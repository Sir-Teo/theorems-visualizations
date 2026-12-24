// Models for QM 10.11 (electron gas), 10.13 (bands) and 10.14 (exchange). No drawing here.
import { kronig } from './ch09.shared.js';
import { LEVELS, GROUND } from './ch10d.data.shared.js';

export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n, i));
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PI = Math.PI;
/** ħ²/2m for an electron, in eV Å²; k_B in eV/K; one eV/Å³ in GPa. */
export const HALF = 3.80998212, KB = 8.617333262e-5, GPA = 160.2176634;

/* ── 10.11: free particles in a cube ── */
export const N_MAX = 2000;
/** Shells of a box: [n², number of orbital states], lowest first. Periodic walls: k = 2πn/L, n any integers. Hard walls: k = πn/L, n ≥ 1. */
function shells(walls) {
  const count = new Map(), lo = walls === 'hard' ? 1 : -9, hi = walls === 'hard' ? 20 : 9, cap = walls === 'hard' ? 20 * 20 + 2 : 81;
  for (let x = lo; x <= hi; x++) for (let y = lo; y <= hi; y++) for (let z = lo; z <= hi; z++) { const s = x * x + y * y + z * z; if (s <= cap) count.set(s, (count.get(s) ?? 0) + 1); }
  return [...count].sort((a, b) => a[0] - b[0]);
}
export const SHELLS = { ring: shells('ring'), hard: shells('hard') };
export const KINDS = { electron: { g: 2 }, spinless: { g: 1 }, boson: { g: Infinity } };
/** Lowest total of n² for 0 … N_MAX particles, by walls and kind. */
const totals = {};
export function total(walls, kind) {
  const id = walls + kind; if (totals[id]) return totals[id];
  const out = new Float64Array(N_MAX + 1), g = KINDS[kind].g, S = SHELLS[walls]; let s = 0, left = S[0][1] * g;
  for (let n = 1; n <= N_MAX; n++) { while (left <= 0) left = S[++s][1] * g; out[n] = out[n - 1] + S[s][0]; left--; }
  return (totals[id] = out);
}
/** Top of the filling: highest shell in use and the share of it that is filled. */
export function top(walls, kind, N) {
  const g = KINDS[kind].g, S = SHELLS[walls]; if (g === Infinity) return { shell: S[0][0], share: 1 };
  let left = N, i = 0; while (left > S[i][1] * g) left -= S[i++][1] * g; return { shell: S[i][0], share: left / (S[i][1] * g) };
}
/** Step of k (1/Å) between neighbouring states in a cube of volume N·v. */
export const kStep = (walls, N, v) => (walls === 'hard' ? 1 : 2) * PI / Math.cbrt(N * v);
/** Mean energy (eV) and pressure (GPa) of N particles at volume v (Å³) each, all in the lowest state. P is found by a real squeeze, −ΔE/ΔV. */
export function gas(walls, kind, N, v) {
  const E = (w) => (HALF * kStep(walls, N, w) ** 2 * total(walls, kind)[N]) / N, d = 1e-4 * v;
  return { energy: E(v), pressure: ((E(v - d) - E(v + d)) / (2 * d)) * GPA };
}
/** The law for many fermions. g = 2 with spin, 1 without. */
export function law(v, g = 2) { const kF = Math.cbrt((6 * PI * PI) / (g * v)), EF = HALF * kF * kF; return { kF, EF, TF: EF / KB, energy: 0.6 * EF, pressure: (0.4 * EF * GPA) / v, modulus: ((2 / 3) * EF * GPA) / v }; }

/** Fermi integrals ∫ x^p/(e^((x−μ)/t)+1) dx, x in units of E_F, by the substitution x = y² (smooth at 0). */
export function fermiInt(p, mu, t) { const end = Math.sqrt(Math.max(mu, 0) + 45 * t), n = 1200, h = end / n; let s = 0; for (let i = 0; i <= n; i++) { const y = i * h, x = y * y, f = 1 / (Math.exp((x - mu) / t) + 1); s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * (y ? 2 * y ** (2 * p + 1) : 0) * f; } return (s * h) / 3; }
export function chemical(t) { let a = -8 * t - 4 * t * Math.log(1 + t), b = 1.0001; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (fermiInt(0.5, m, t) > 2 / 3) b = m; else a = m; } return (a + b) / 2; }
/** Pressure at t = T/T_F, divided by the pressure of the Fermi gas at T = 0: fermions with spin ½. */
export function warmFermi(t) { if (t < 1e-3) return { mu: 1, ratio: 1 + (5 * PI * PI * t * t) / 12 }; const mu = chemical(t); return { mu, ratio: fermiInt(1.5, mu, t) * 2.5 }; }
export const warmClassical = (t) => 2.5 * t;
const ZETA32 = 2.6123753486854883, ZETA52 = 1.3414872572509171;
/** Bose functions g_3/2 and g_5/2 of z = e^(−a): direct sum, or the expansion about a = 0, where the sum is slow. */
const bose32 = (a) => (a > 0.6 ? direct(1.5, a) : -2 * Math.sqrt(PI * a) + ZETA32 + 1.4603545088 * a - 0.1039431126 * a * a + 0.0042475337 * a ** 3 + 0.0003639167 * a ** 4), bose52 = (a) => (a > 0.6 ? direct(2.5, a) : (4 / 3) * Math.sqrt(PI) * a ** 1.5 + ZETA52 - ZETA32 * a - 0.7301772544 * a * a + 0.0346477042 * a ** 3 - 0.0010618834 * a ** 4);
const direct = (s, a) => { let t = 0; for (let k = 1; k < 80; k++) { const q = Math.exp(-a * k) / k ** s; t += q; if (q < 1e-14) break; } return t; };
/** Spin-0 bosons of the same mass and density: phase-space density nλ³ = 8/(3√π) t^(−3/2). */
export const T_BOSE = (8 / (3 * Math.sqrt(PI)) / ZETA32) ** (2 / 3);
export function warmBose(t) { if (t === 0) return 0; const d = (8 / (3 * Math.sqrt(PI))) * t ** -1.5; if (t <= T_BOSE) return (2.5 * t * ZETA52) / d; let a = 0, b = 20; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (bose32(m) > d) a = m; else b = m; } return (2.5 * t * bose52((a + b) / 2)) / d; }

/** Lattice constant (Å), atoms per cube, electrons given per atom, measured bulk modulus (GPa). */
export const METALS = [['Li', 'lithium', 3.5093, 2, 1, 11], ['Na', 'sodium', 4.2874, 2, 1, 6.3], ['K', 'potassium', 5.3269, 2, 1, 3.1], ['Rb', 'rubidium', 5.699, 2, 1, 2.5], ['Cs', 'caesium', 6.162, 2, 1, 1.6], ['Cu', 'copper', 3.597, 4, 1, 140], ['Al', 'aluminium', 4.046, 4, 3, 76]]
  .map(([id, name, a, atoms, valence, modulus]) => ({ id, name, atom: a ** 3 / atoms, valence, modulus }));

/* ── 10.13: bands of the Kronig–Penney chain of 9.8 (barrier width 0.3, ħ²/2m = 1, cell = 1) ── */
export const WIDTH = 0.3, UNIT_EV = HALF / 9; // cell of 3 Å
const trace = (E, V0) => kronig(E, V0, WIDTH, 0).trace;
const cut = (f, a, b) => { const up = f(b) > f(a); for (let i = 0; i < 46; i++) { const m = (a + b) / 2; if (f(m) > 0 === up) b = m; else a = m; } return (a + b) / 2; };
/** Edges of the three lowest bands: [[bottom, top], …]. The top of |trace| is found first, so that a narrow gap is not stepped over. */
export function edges(V0, bands = 3) {
  if (V0 === 0) return seq(0, bands - 1, bands - 1, (n) => [(n * PI) ** 2, ((n + 1) * PI) ** 2]);
  const e = [cut((E) => trace(E, V0) - 1, 1e-9, V0 * WIDTH + 1e-6)], h = 0.5; let E = e[0] + h;
  for (let n = 1; n <= bands; n++) {
    const s = n % 2 ? -1 : 1, f = (x) => s * trace(x, V0); while (!(f(E) >= f(E - h) && f(E) >= f(E + h) && f(E) > 0.5)) E += h;
    let a = E - h, b = E + h; for (let i = 0; i < 40; i++) { const p = a + 0.382 * (b - a), q = a + 0.618 * (b - a); if (f(p) < f(q)) a = p; else b = q; }
    const peak = (a + b) / 2, lo = e.at(-1) + 1e-9; e.push(cut((x) => f(x) - 1, lo, peak)); if (n < bands) { let far = peak; do far += h; while (f(far) > 1); e.push(cut((x) => f(x) - 1, peak, far)); } E = peak + h;
  }
  return seq(0, bands - 1, bands - 1, (n) => [e[2 * n], e[2 * n + 1]]);
}
export const FINE = 72;
/** Energies of the chain in the extended scheme: at q = 0 … 3π in steps π/FINE. Two values at every face: band below, band above. */
export function chainBands(V0) {
  const e = edges(V0), rows = e.map(([lo, hi], n) => seq(0, FINE, FINE, (i) => { const q = (n + i / FINE) * PI; if (V0 === 0) return q * q; if (i === 0) return lo; if (i === FINE) return hi; const s = n % 2 ? -1 : 1; return cut((E) => Math.cos(q) * s - s * trace(E, V0), lo, hi); }));
  /** Energy of band n (0, 1, 2) at crystal momentum k, any real k. Quadratic interpolation between table points. */
  const at = (n, k) => { let x = Math.abs(k) / PI; x -= 2 * Math.floor(x / 2); if (x > 1) x = 2 - x; if (n % 2) x = 1 - x; if (V0 === 0) return ((n + x) * PI) ** 2; const u = x * FINE, i = clamp(Math.round(u), 1, FINE - 1), d = u - i, [a, b, c] = [rows[n][i - 1], rows[n][i], rows[n][i + 1]]; return b + (d * (c - a)) / 2 + (d * d * (a + c - 2 * b)) / 2; };
  return { V0, edges: e, gaps: [e[1][0] - e[0][1], e[2][0] - e[1][1]], rows, at, extended: (q) => { const x = Math.abs(q) / PI, n = Math.min(2, Math.floor(x)); return at(n, n % 2 ? (n + 1 - x) * PI : (x - n) * PI); } };
}
/** How Z electrons per cell fill the chain's bands: number in each band (0 … 2). */
export const filling = (Z) => [0, 1, 2].map((n) => clamp(Z - 2 * n, 0, 2));
/** Current after every k has been pushed on by δ. Sum of 2·dE/dk over the filled states, per cell; exact for a long chain. */
export function current(chain, Z, push) {
  if (chain.V0 === 0) return 2 * Z * push; // no gap: electrons run on into the next band
  return filling(Z).reduce((s, f, n) => { if (f === 0 || f === 2) return s; const c = n % 2 ? PI : 0, w = (f * PI) / 2; return s + (chain.at(n, c + w + push) - chain.at(n, c - w + push)) / PI; }, 0);
}
/** Square crystal with V(x) + V(y): energies add. Gap above Z electrons per cell (negative: bands overlap); Z even, up to 6. */
export function planeGap(e, Z) { if (Z === 2) return e[0][0] + e[1][0] - 2 * e[0][1]; if (Z === 6) return Math.min(2 * e[1][0], e[0][0] + e[2][0]) - e[0][1] - e[1][1]; return -Infinity; }
/** Fermi level of the square crystal and the share of electrons outside the first zone. The states are the pairs of n energies per band along each
    direction; they are counted with a pointer, not listed, so that n can be large: a small share just before the gap opens needs a fine grid. */
export function plane(chain, Z, n = 400) {
  const line = Float64Array.from({ length: 3 * n }, (_, i) => chain.extended(((i + 0.5) * PI) / n)), need = (Z * n * n) / 2;
  const below = (E, size) => { let c = 0, j = size; for (let i = 0; i < size && j; i++) { while (j && line[i] + line[j - 1] > E) j--; c += j; } return c; };
  const state = (k) => { let a = 0, b = 2 * line[3 * n - 1] + 1; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (below(m, 3 * n) >= k) b = m; else a = m; } return b; }; // the k-th lowest sum
  const last = state(need), gap = Z % 2 ? null : planeGap(chain.edges, Z);
  return { level: (last + state(need + 1)) / 2, gap, metal: gap === null || gap <= 0, outside: Math.max(0, 1 - below(last, n) / need) };
}
/** Intrinsic carriers per cm³. N: √(N_c N_v) at 300 K, or the temperature law of the archive. */
export const MATTER = {
  ge: { name: 'germanium', gap: (T) => 0.742 - (4.8e-4 * T * T) / (T + 235), root: (T) => Math.sqrt(1.98e15 * 9.6e14) * T ** 1.5 },
  si: { name: 'silicon', gap: (T) => 1.17 - (4.73e-4 * T * T) / (T + 636), root: (T) => Math.sqrt(6.2e15 * 3.5e15) * T ** 1.5 },
  gaas: { name: 'gallium arsenide', gap: (T) => 1.519 - (5.405e-4 * T * T) / (T + 204), root: (T) => Math.sqrt(4.7e17 * 9e18) * (T / 300) ** 1.5 },
  diamond: { name: 'diamond', gap: () => 5.5, root: (T) => Math.sqrt(1e20 * 1e19) * (T / 300) ** 1.5 },
};
/** √(N_c N_v) for carriers that weigh as much as a free electron: 2.51·10¹⁹ per cm³ at 300 K. */
export const ROOT_FREE = (T) => 2.5094e19 * (T / 300) ** 1.5;
export const pairs10 = (T, gap, root) => Math.log10(root) - gap / (2 * KB * T) / Math.LN10;
/** Electrons when D donors per cm³ have all given one: n·p = n_i², n − p = D. */
export const doped = (ni, D) => D / 2 + Math.hypot(D / 2, ni);

/* ── 10.14: two electrons on a line of sites ── */
export const SITES = 17, BOX = 6, STEP = BOX / (SITES + 1), HOP = HALF / (STEP * STEP), CORE = 0.5;
/** Repulsion (eV) at distance r Å, softened within CORE. */
export const repel = (r) => 14.39964 / Math.hypot(r, CORE);
/** Lowest levels (eV) with both electrons in a box with a wall in the middle: symmetric (singlet) or antisymmetric (triplet) in the two places. */
export function twoElectrons({ wall, strength, tilt = 0 }, count = 3) {
  const x = seq(1, SITES, SITES - 1, (i) => i * STEP - BOX / 2), V = x.map((q) => wall * Math.exp(-((q / 0.6) ** 2)) + (tilt * q) / BOX), solve = (sym) => {
    const id = new Int32Array(SITES * SITES).fill(-1), list = []; for (let a = 0; a < SITES; a++) for (let b = sym ? a : a + 1; b < SITES; b++) { id[a * SITES + b] = id[b * SITES + a] = list.length; list.push([a, b]); }
    const n = list.length, diag = list.map(([a, b]) => 4 * HOP + V[a] + V[b] + strength * repel(x[a] - x[b])), from = [], to = [], val = [];
    list.forEach(([a, b], i) => { for (const [c, d] of [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]]) { if (c < 0 || d < 0 || c >= SITES || d >= SITES || (!sym && c === d)) continue; const j = id[c * SITES + d], flip = !sym && c > d ? -1 : 1; from.push(i); to.push(j); val.push(-HOP * flip * (sym ? weight(a, b) / weight(c, d) : 1)); } });
    const mul = (u) => { const w = new Float64Array(n); for (let i = 0; i < n; i++) w[i] = diag[i] * u[i]; for (let k = 0; k < from.length; k++) w[from[k]] += val[k] * u[to[k]]; return w; };
    const r = lanczos(mul, n, count), rho = r.vectors.map((u) => { const d = new Float64Array(SITES); list.forEach(([a, b], i) => { d[a] += u[i] ** 2; d[b] += u[i] ** 2; }); return d; }); return { values: r.values, rho, list, vectors: r.vectors };
  };
  return { x, V, singlet: solve(true), triplet: solve(false) };
}
/** Basis |a,b⟩ symmetric is (|ab⟩+|ba⟩)/√2, but |aa⟩ itself for a = b. */
const weight = (a, b) => (a === b ? 1 : Math.SQRT2);
/** Lowest eigenpairs of a real symmetric map, Lanczos with full reorthogonalisation. */
function lanczos(mul, n, count) {
  const m = Math.min(n, 84), Q = [], al = [], be = []; let q = Float64Array.from({ length: n }, (_, i) => 1 + 0.37 * Math.sin(1.7 * i + 0.3) + 0.01 * i), s = Math.hypot(...q); q = q.map((x) => x / s);
  for (let j = 0; j < m; j++) {
    Q.push(q); const w = mul(q); let a = 0; for (let i = 0; i < n; i++) a += w[i] * q[i]; al.push(a);
    for (let pass = 0; pass < 2; pass++) for (const u of Q) { let c = 0; for (let i = 0; i < n; i++) c += w[i] * u[i]; for (let i = 0; i < n; i++) w[i] -= c * u[i]; }
    s = 0; for (let i = 0; i < n; i++) s += w[i] * w[i]; s = Math.sqrt(s); if (s < 1e-9 || j === m - 1) break; be.push(s); q = w.map((x) => x / s);
  }
  const k = al.length, below = (E) => { let c = 0, d = 1; for (let i = 0; i < k; i++) { d = al[i] - E - (i ? (be[i - 1] ** 2) / d : 0); if (d === 0) d = 1e-300; if (d < 0) c++; } return c; };
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < k; i++) { const r = Math.abs(be[i - 1] ?? 0) + Math.abs(be[i] ?? 0); lo = Math.min(lo, al[i] - r); hi = Math.max(hi, al[i] + r); }
  const values = seq(0, count - 1, count - 1, (c) => { let a = lo, b = hi; for (let i = 0; i < 70; i++) { const mid = (a + b) / 2; if (below(mid) > c) b = mid; else a = mid; } return (a + b) / 2; });
  const vectors = values.map((E) => { // inverse iteration on the small matrix
    let y = new Float64Array(k).fill(1); for (let pass = 0; pass < 3; pass++) y = tri(al, be, E + 1e-9 * Math.max(1, Math.abs(E)), y); const v = new Float64Array(n); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) v[i] += y[j] * Q[j][i]; const r = Math.hypot(...v); return v.map((x) => x / r); });
  return { values, vectors };
}
/** Solves (T − E) y = r for tridiagonal T with row exchanges, and normalises. */
function tri(al, be, E, r) {
  const n = al.length, a = al.map((x) => x - E), b = [...be, 0], c = new Float64Array(n), l = [...be, 0], y = Float64Array.from(r);
  for (let i = 0; i < n - 1; i++) { if (Math.abs(l[i]) > Math.abs(a[i])) { const p = a[i], q = b[i]; a[i] = l[i]; b[i] = a[i + 1]; c[i] = b[i + 1]; const f = p / a[i]; a[i + 1] = q - f * b[i]; b[i + 1] = -f * c[i]; const t = y[i]; y[i] = y[i + 1]; y[i + 1] = t - f * y[i]; } else { const f = l[i] / a[i]; a[i + 1] -= f * b[i]; y[i + 1] -= f * y[i]; } }
  for (let i = n - 1; i >= 0; i--) y[i] = (y[i] - (i < n - 1 ? b[i] * y[i + 1] : 0) - (i < n - 2 ? c[i] * y[i + 2] : 0)) / (a[i] || 1e-300);
  const s = Math.hypot(...y); return y.map((x) => x / s);
}

/* ── 10.14: rings of spins ── */
export const RINGS = [4, 6, 8, 10, 12], SIZES = Object.keys(GROUND).map(Number), LIMIT = 0.25 - Math.log(2);
/** Mean S₀·S_j (j = 1 … N/2) of a ring at temperature t = kT/|J|; sign +1: H = −|J|ΣS·S (parallel), −1: H = +|J|ΣS·S. */
export function ring(N, sign, t) {
  const rows = LEVELS[N], E = rows.map((r) => -sign * r[0]), min = Math.min(...E), out = new Array(N / 2).fill(0); let Z = 0;
  rows.forEach((r, i) => { const p = r[1] * (t === 0 ? (E[i] - min < 1e-7 ? 1 : 0) : Math.exp(-(E[i] - min) / t)); Z += p; for (let j = 0; j < N / 2; j++) out[j] += p * r[2 + j]; });
  return out.map((x) => x / Z);
}
/** The same for any distance on the ring; distance 0 is S² = 3/4. */
export const across = (c, N, j) => { const d = Math.min(j, N - j); return d ? c[d - 1] : 0.75; };
/** Trial state for J < 0: neighbouring pairs in √(1−f)|↑↓⟩ − √f|↓↑⟩. Energy per spin and mean S₀·S_j in units of |J|. */
export function trial(f) { const s = 2 * Math.sqrt(f * (1 - f)), m2 = (1 - 2 * f) ** 2 / 4, inside = -0.25 - s / 2; return { energy: (inside - m2) / 2, at: (j) => (j === 1 ? (inside - m2) / 2 : j % 2 ? -m2 : m2) }; }
