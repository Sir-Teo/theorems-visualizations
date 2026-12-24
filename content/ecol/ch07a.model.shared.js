// Models for ECOL 7.1–7.3 and 7.11: energy ledgers, the Miami rule, transfer along a chain, pyramids of flow, stock and number, and Lindeman’s ratios. No drawing.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const median = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };

/* ── 7.1 ── */
/** Gross production, what the plants burn, what everything else burns → net production and what is left over. */
export const ledger = (gross, plants, others) => ({ gross, plants, others, net: gross - plants, left: gross - plants - others });
/** The Miami model (Lieth 1975, as given by Adams et al. 2004): g dry matter per m² per year. T in °C, P in mm per year. */
export const byWarmth = (T) => 3000 / (1 + Math.exp(1.315 - 0.119 * T)), byRain = (P) => 3000 * (1 - Math.exp(-0.000664 * P));
export const miami = (T, P) => Math.min(byWarmth(T), byRain(P));
/** Rainfall at which the two limits are equal for a temperature. */
export const switchRain = (T) => -Math.log(1 - byWarmth(T) / 3000) / 0.000664;

/* ── 7.2 ── */
/** One step: eaten, absorbed and built, as shares of the food produced below. */
export const step = (eU, eA, eP) => { const eaten = eU, absorbed = eU * eA, built = absorbed * eP; return { eaten, absorbed, built, uneaten: 1 - eaten, dung: eaten - absorbed, burnt: absorbed - built }; };
/** Net production of the levels of a chain; `extra` is food from outside for the first consumers, as a multiple of P0. */
export function chain(P0, shares, extra = 0) { const P = [P0]; shares.forEach((e, i) => P.push(e * (P[i] + (i === 0 ? extra * P0 : 0)))); return P; }
export const ratios = (P) => P.slice(1).map((x, i) => x / P[i]);
/** The four quotients that are all called “efficiency”. L is a list of { taken, net }. */
export const QUOTIENTS = {
  net: { top: 'net', under: 'net', below: true }, taken: { top: 'taken', under: 'taken', below: true }, used: { top: 'taken', under: 'net', below: true }, growth: { top: 'net', under: 'taken', below: false },
};
export const quotient = (L, kind) => { const q = QUOTIENTS[kind]; return q.below ? L.slice(1).map((x, i) => x[q.top] / L[i][q.under]) : L.map((x) => x[q.top] / x[q.under]); };

/* ── 7.3 ── */
/** Three levels. e: share passed on at each step; slow[i]: turnover time of a level ÷ that of the level below; big[i]: body mass ÷ that of the level below; extra: food from outside at the first step. */
export function pyramids({ e, slow, big, extra = 0 }) {
  const f = [e * (1 + extra), e], flow = [1, f[0], f[0] * f[1]], b = f.map((x, i) => x * slow[i]), n = b.map((x, i) => x / big[i]);
  return { flow, stock: [1, b[0], b[0] * b[1]], count: [1, n[0], n[0] * n[1]], steps: { flow: f, stock: b, count: n } };
}
/** 1, 0 or −1: does a level exceed the one below? Ratios within a billionth of 1 count as equal. */
export const versus = (x) => (Math.abs(x - 1) < 1e-9 ? 0 : x > 1 ? 1 : -1);
/** A year with one bloom. Production has mean 1 and the shape exp(k cos); each level loses stock/τ (τ in days), and the share e of what the producers lose becomes consumers.
 *  Solved exactly for production taken as straight between steps, in the state that repeats every year. */
export const BLOOM = 120, STEPS = 1460; // peak of production: day 120; four steps a day
export function year({ k, t1, t2, e }) {
  const N = STEPS, h = 365 / N, raw = Array.from({ length: N + 1 }, (_, i) => Math.exp(k * (Math.cos((2 * Math.PI * (i * h - BLOOM)) / 365) - 1))), m = sum(raw.slice(0, N)) / N, p = raw.map((x) => x / m / 365); // per day; the sum over a year is 1
  const level = (into, t) => { const q = Math.exp(-h / t), A = t * (1 - q), B = t - (t * t * (1 - q)) / h; let x = 0; const run = (out) => { for (let i = 0; i < N; i++) { x = x * q + into[i] * (A - B) + into[i + 1] * B; if (out) out.push(x); } }; run(); x /= 1 - Math.exp(-365 / t); const out = [x]; run(out); return out; };
  const b1 = level(p, t1), b2 = level(b1.map((x) => (e * x) / t1), t2), mean = (a) => sum(a.slice(0, N)) / N;
  return { p, b1, b2, mean1: mean(b1), mean2: mean(b2), upright: b1.slice(0, N).filter((x, i) => b2[i] < x).length / 4 };
}
/** Turnover times (stock ÷ net production) compared step by step, from stocks and net flows. */
export const slowness = (stock, net) => stock.slice(1).map((b, i) => b / net[i + 1] / (stock[i] / net[i]));

/* ── 7.11 ── */
/** Sum of the chosen parts of each row; `on` has one flag per part. */
export const totals = (parts, on) => parts.map((r) => sum(r.filter((_, i) => on[i])));
/** Seeded random numbers (mulberry32) and pairs of normal ones. */
export function normals(seed) { let a = seed >>> 0; const u = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let spare = null; return () => { if (spare !== null) { const s = spare; spare = null; return s; } const r = Math.sqrt(-2 * Math.log(1 - u())), w = 2 * Math.PI * u(); spare = r * Math.sin(w); return r * Math.cos(w); }; }
/** Random versions of Lindeman’s table: growth values are drawn with their errors (negative draws are drawn again).
 *  follow = false: the other parts stay as printed. follow = true: burnt and decomposed keep their share of growth, and “eaten” is the total of the level above, as in the printed table.
 *  burnt = false leaves respiration out of every total. Returns pairs [plant-eaters ÷ plants, meat-eaters ÷ plant-eaters]. */
export function shake(lake, { size = 1, follow = true, burnt = true, n = 2000, seed = 1 }) {
  const z = normals(seed), P = lake.parts, out = [];
  for (let k = 0; k < n; k++) {
    const g = P.map((r, i) => { let x; do x = r[0] + size * lake.error[i] * z(); while (x <= 0); return x; }), t = [];
    for (let i = P.length - 1; i >= 0; i--) { const [g0, b, eat, d] = P[i], c = follow ? g[i] / g0 : 1; t[i] = { all: g[i] + c * (b + d) + (follow ? (i + 1 < P.length ? t[i + 1].all : 0) : eat), burnt: c * b }; }
    const v = t.map((x) => x.all - (burnt ? 0 : x.burnt)); out.push([v[1] / v[0], v[2] / v[1]]);
  }
  return out;
}
export const risingShare = (pairs) => pairs.filter(([a, b]) => b > a).length / pairs.length;
