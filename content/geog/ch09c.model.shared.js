// Models for GEOG 9.6, 9.7 and 9.8: gravity and radiation flows, the breaking point, Huff's shares, streams and counter-streams. No drawing here.
import { FLOW, FLOW_ERROR, STATES } from './ch09c.data.shared.js';

const RAD = Math.PI / 180, EARTH = 6371.0088;
/** Great-circle distance in km between [latitude, longitude] pairs. */
export const km = (a, b) => 2 * EARTH * Math.asin(Math.sqrt(Math.sin(((a[0] - b[0]) * RAD) / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(((a[1] - b[1]) * RAD) / 2) ** 2));

/* ── 9.6: the US matrix ── */
export const N = STATES.length, PEOPLE = Float64Array.from(STATES, (s) => s[2]);
const cells = (text) => Float64Array.from(text.trim().split(/\s+/), (x) => (x === 'x' ? -2 : x === 'N' ? -1 : Number(x)));
/** Movers from i to j at index i * N + j; −1 withheld, −2 the same state. */
export const MOVES = cells(FLOW), ERROR = cells(FLOW_ERROR);
export const KM = Float64Array.from({ length: N * N }, (_, k) => km([STATES[Math.floor(k / N)][3], STATES[Math.floor(k / N)][4]], [STATES[k % N][3], STATES[k % N][4]]));
export const SHOWN = Uint8Array.from(MOVES, (x) => (x >= 0 ? 1 : 0));
export const OUT = new Float64Array(N), IN = new Float64Array(N); let total = 0;
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (SHOWN[i * N + j]) { const x = MOVES[i * N + j]; OUT[i] += x; IN[j] += x; total += x; }
export const TOTAL = total;
/** People who live nearer to i than j does, without the two states themselves. */
export const BETWEEN = Float64Array.from({ length: N * N }, (_, k) => { const i = Math.floor(k / N), j = k % N; let s = 0; if (i !== j) for (let q = 0; q < N; q++) if (q !== i && q !== j && KM[i * N + q] < KM[k]) s += PEOPLE[q]; return s; });
/** The pull before any total is imposed: law 'power' (km^−β), 'exp' (e^(−β km/1000)) or 'radiation'. */
function pull(law, beta) {
  return Float64Array.from({ length: N * N }, (_, k) => { const i = Math.floor(k / N), j = k % N; if (i === j) return 0; const m = PEOPLE[i], n = PEOPLE[j]; if (law === 'radiation') return (m * m * n) / ((m + BETWEEN[k]) * (m + n + BETWEEN[k])); return m * n * (law === 'power' ? (KM[k] / 1000) ** -beta : Math.exp((-beta * KM[k]) / 1000)); });
}
/** Expected movers in every cell. totals: 'none' only the grand total is right, 'out' every row, 'both' every row and column (iterative balancing).
 *  Totals are sums of published cells, and the fit uses published cells only; withheld cells get the value the same factors give. */
export function predict(law, beta, totals) {
  const W = pull(law, beta), M = new Float64Array(N * N), a = new Float64Array(N).fill(1), b = new Float64Array(N).fill(1); let rounds = 0;
  if (totals === 'none') { let s = 0; for (let k = 0; k < N * N; k++) if (SHOWN[k]) s += W[k]; a.fill(TOTAL / s); } else {
    for (rounds = 1; rounds <= 400; rounds++) {
      let move = 0; for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < N; j++) if (SHOWN[i * N + j]) s += W[i * N + j] * b[j]; a[i] = OUT[i] / s; } if (totals === 'out') break;
      const s = new Float64Array(N); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (SHOWN[i * N + j]) s[j] += W[i * N + j] * a[i]; for (let j = 0; j < N; j++) { const next = IN[j] / s[j]; move = Math.max(move, Math.abs(next / b[j] - 1)); b[j] = next; } if (move < 1e-9) break;
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) M[i * N + j] = W[i * N + j] * a[i] * b[j]; return { M, rounds };
}
/** Share of movers placed in the right cell (common part of commuters), from 0 to 1. */
export function overlap(M) { let s = 0, m = 0; for (let k = 0; k < N * N; k++) if (SHOWN[k]) { s += Math.min(M[k], MOVES[k]); m += M[k]; } return (2 * s) / (m + TOTAL); }
/** Poisson deviance per mover over the published cells; a cell of zero movers counts too. */
export function deviance(M) { let s = 0; for (let k = 0; k < N * N; k++) if (SHOWN[k]) { const t = MOVES[k]; s += 2 * ((t ? t * Math.log(t / M[k]) : 0) - (t - M[k])); } return s / TOTAL; }
/** Mean distance of a move, km. */
export function meanKm(M) { let s = 0, m = 0; for (let k = 0; k < N * N; k++) if (SHOWN[k]) { s += M[k] * KM[k]; m += M[k]; } return s / m; }
/** β with the smallest deviance (golden section). */
export function bestBeta(law, totals) { const g = (Math.sqrt(5) - 1) / 2, f = (b) => deviance(predict(law, b, totals).M); let lo = 0, hi = 3, p = hi - g * hi, q = g * hi, fp = f(p), fq = f(q); while (hi - lo > 1e-4) if (fp < fq) { hi = q; q = p; fq = fp; p = hi - g * (hi - lo); fp = f(p); } else { lo = p; p = q; fp = fq; q = lo + g * (hi - lo); fq = f(q); } return (lo + hi) / 2; }
/** Exponent from a straight line through logarithms, one free factor per origin and per destination. zeros: 'drop' leaves those cells out, a number replaces them. */
export function logBeta(zeros) {
  const use = [], y = [], x = []; for (let k = 0; k < N * N; k++) if (SHOWN[k] && (MOVES[k] > 0 || zeros !== 'drop')) { use.push(k); y.push(Math.log(MOVES[k] || zeros)); x.push(Math.log(KM[k])); }
  const strip = (v) => { const r = Float64Array.from(v); for (let t = 0; t < 200; t++) for (const by of [(k) => Math.floor(k / N), (k) => k % N]) { const s = new Float64Array(N), n = new Float64Array(N); use.forEach((k, q) => { s[by(k)] += r[q]; n[by(k)]++; }); use.forEach((k, q) => { r[q] -= s[by(k)] / n[by(k)]; }); } return r; };
  const a = strip(x), b = strip(y); let u = 0, w = 0; for (let q = 0; q < a.length; q++) { u += a[q] * b[q]; w += a[q] * a[q]; } return -u / w;
}

/* ── 9.6: four towns on a plain ── */
export const LEAVE = 0.02; // share of a town that moves each year when the number of leavers is fixed
/** Yearly movers between towns {x, y, p} (km, thousand people). rule 'pair': k·P·P/d^β, with two towns of 100 thousand 50 km apart exchanging 1000 each way;
 *  'leavers': 2% leave each town and share themselves out by P/d^β; 'radiation': the same leavers by the radiation rule. Distances below 3 km count as 3. */
export function townFlows(rule, towns, beta) {
  const n = towns.length, d = (i, j) => Math.max(3, Math.hypot(towns[i].x - towns[j].x, towns[i].y - towns[j].y)), T = towns.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    const w = towns.map((q, j) => { if (j === i) return 0; if (rule !== 'radiation') return q.p * d(i, j) ** -beta; const m = towns[i].p, s = towns.reduce((z, o, k) => z + (k !== i && k !== j && d(i, k) < d(i, j) ? o.p : 0), 0); return (m * q.p) / ((m + s) * (m + q.p + s)); }), sum = w.reduce((a, b) => a + b, 0);
    for (let j = 0; j < n; j++) T[i][j] = rule === 'pair' ? (1000 * towns[i].p * w[j] * 50 ** beta) / 1e4 : sum ? (1000 * LEAVE * towns[i].p * w[j]) / sum : 0;
  }
  return T;
}

/* ── 9.7 ── */
/** Share of the trade that goes to A for a buyer dA from A and dB from B: Pa/dA^b against Pb/dB^b. */
export const shareA = (Pa, Pb, dA, dB, b) => { if (dA === 0) return dB === 0 ? 0.5 : 1; return 1 / (1 + Math.exp(Math.log(Pb / Pa) + b * Math.log(dA / dB))); };
/** Breaking point, measured from B on a road of length D. */
export const breakFromB = (Pa, Pb, D, b) => D / (1 + (Pa / Pb) ** (1 / b));
/** Where dA/dB = k, for A at 0 and B at D on the x axis: a circle {x, r}, or null for the straight line half-way. */
export const apollonius = (k, D) => (Math.abs(k - 1) < 1e-9 ? null : { x: (D * k * k) / (k * k - 1), r: (D * k) / Math.abs(k * k - 1) });
/** Huff's chances: size^γ / distance^λ over the sum. Distances below `near` count as `near`. */
export function huff(sizes, dists, gamma, lambda, near = 1e-6) { const l = sizes.map((s, i) => gamma * Math.log(s) - lambda * Math.log(Math.max(near, dists[i]))), top = Math.max(...l), u = l.map((x) => Math.exp(x - top)), sum = u.reduce((a, b) => a + b, 0); return u.map((x) => x / sum); }

/* ── 9.8 ── */
/** Everyone who moved into state j: one entry per other state, with movers per 10,000 people there (null if withheld). */
export function recruits(j) {
  const rows = STATES.map((s, i) => ({ i, code: s[0], name: s[1], km: KM[i * N + j], people: s[2], movers: MOVES[i * N + j], error: ERROR[i * N + j] })).filter((r) => r.i !== j), open = rows.filter((r) => r.movers >= 0);
  for (const r of rows) r.rate = r.movers >= 0 ? (1e4 * r.movers) / r.people : null; const movers = open.reduce((a, r) => a + r.movers, 0), people = open.reduce((a, r) => a + r.people, 0);
  return { rows, open, movers, people, mean: (1e4 * movers) / people, within: (d) => [open.reduce((a, r) => a + (r.km <= d ? r.movers : 0), 0) / movers, open.reduce((a, r) => a + (r.km <= d ? r.people : 0), 0) / people] };
}
/** Rank correlation (Spearman, ties share their mean rank). */
export function rankCorrelation(x, y) { const rank = (v) => { const o = v.map((a, i) => [a, i]).sort((p, q) => p[0] - q[0]), r = new Array(v.length); for (let i = 0; i < o.length;) { let k = i; while (k + 1 < o.length && o[k + 1][0] === o[i][0]) k++; for (let t = i; t <= k; t++) r[o[t][1]] = (i + k) / 2; i = k + 1; } return r; }, a = rank(x), b = rank(y), m = (x.length - 1) / 2; let u = 0, p = 0, q = 0; a.forEach((s, i) => { u += (s - m) * (b[i] - m); p += (s - m) ** 2; q += (b[i] - m) ** 2; }); return u / Math.sqrt(p * q); }
/** Pairs of opposite streams {i, j, main, back}: the larger stream first; US pairs also carry the 90% margin of the difference. */
export function streams(n, flow, error) { const out = []; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const a = flow(i, j), b = flow(j, i); if (a < 0 || b < 0 || a + b <= 0) continue; const big = a >= b; out.push({ i: big ? i : j, j: big ? j : i, main: Math.max(a, b), back: Math.min(a, b), margin: error ? Math.hypot(error(i, j), error(j, i)) : null }); } return out; }
export const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export const mean = (v) => v.reduce((a, x) => a + x, 0) / v.length;
