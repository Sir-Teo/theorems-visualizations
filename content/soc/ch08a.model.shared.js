// Models for SOC 8.1–8.3: who pays for a shared good, the n-person dilemma, herders on a regrowing pasture, and a catch-only fish stock.

/* ── numbers ── */
/** Standard normal distribution function (Abramowitz & Stegun 26.2.17 is too coarse in the tail; this is the W. J. Cody style continued fraction beyond 3). */
export function phiTail(z) { // P(Z > z)
  if (z < 0) return 1 - phiTail(-z);
  if (z < 3) { let term = z, sum = z; for (let k = 1; k < 200 && Math.abs(term) > 1e-17 * sum; k++) { term *= (z * z) / (2 * k + 1); sum += term; } return 0.5 - (sum * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI); }
  let f = z; for (let k = 60; k >= 1; k--) f = z + k / f; return Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI) / f;
}
/** z with P(Z > z) = p, by bisection. */
export function zFor(p) { let a = -8, b = 8; for (let i = 0; i < 70; i++) { const m = (a + b) / 2; if (phiTail(m) > p) a = m; else b = m; } return (a + b) / 2; }
export const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/* ── 8.1 ── */
export const WORTH = 1000; // what the good is worth when nothing is lost by sharing
/** What one person gets from the good in a group of n; J = 0 divides it, J = 1 leaves it whole. */
export const ownShare = (n, J) => WORTH * n ** (J - 1);
/** 1 if one person who pays the whole cost comes out ahead, 0 if level, −1 if behind. Exact for J = 0 and 1. */
export function paysAlone(n, J, cost, reward = 0) { const net = J === 0 ? WORTH - (cost - reward) * n : ownShare(n, J) - (cost - reward); return Math.abs(net) < 1e-9 * WORTH ? 0 : Math.sign(net); }
/** Largest group in which one person still gains by paying alone; Infinity if every size works; 0 if none. */
export function largestGroup(J, cost, reward = 0) {
  const need = cost - reward; if (need <= 0) return Infinity; if (J >= 1) return WORTH > need ? Infinity : 0;
  const x = (WORTH / need) ** (1 / (1 - J)); if (!(x < 1e9)) return x; let n = Math.max(0, Math.floor(x) + 2); while (n > 0 && paysAlone(n, J, cost, reward) <= 0) n--; return n;
}
/** Share of people willing to pay the whole cost alone in a group of n, if a share p would do so for an undiluted good and gains are lognormal with spread 1. */
export const willing = (n, J, p) => (J === 1 ? p : phiTail(zFor(p) + (1 - J) * Math.log(n)));
/** Chance that each person volunteers in the symmetric mixed equilibrium; ratio = cost / benefit. */
export const volunteer = (n, ratio) => 1 - ratio ** (1 / (n - 1));
/** Chance that at least one of n independent people pays. */
export const someone = (n, q) => -Math.expm1(n * Math.log1p(-q));
export const GROUPS = 100, BIGGEST = 1000;
export function people(seed) { const R = rng(9001 + seed), u = new Float32Array(GROUPS * BIGGEST); for (let i = 0; i < u.length; i++) u[i] = R(); return u; }
/** Payers in each of the 100 groups, when each of the first n people pays with chance q. */
export function payers(u, n, q) { const k = new Uint16Array(GROUPS); for (let g = 0; g < GROUPS; g++) for (let i = g * BIGGEST, e = i + n; i < e; i++) if (u[i] < q) k[g]++; return k; }

/* ── 8.2: two payoff lines; x = number of others who cooperate, 0 … n − 1 ── */
export const PEOPLE = 20;
export const line = (a, b, x, n = PEOPLE) => a + ((b - a) * x) / (n - 1);
/** Sign of D(x) − C(x); exact when the four end values are multiples of 1/2. */
export const temptation = (g, x, n = PEOPLE) => Math.sign(Math.round(2 * ((g.d0 - g.c0) * (n - 1 - x) + (g.d1 - g.c1) * x)));
/** Payoffs of everybody added, when j cooperate (times n − 1 and 2, so whole numbers). */
export const totalScaled = (g, j, n = PEOPLE) => Math.round(2 * ((j ? j * (g.c0 * (n - j) + g.c1 * (j - 1)) : 0) + (j < n ? (n - j) * (g.d0 * (n - 1 - j) + g.d1 * j) : 0)));
export const total = (g, j, n = PEOPLE) => totalScaled(g, j, n) / (2 * (n - 1));
/** Numbers of cooperators at which nobody gains by changing alone. */
export function restPoints(g, n = PEOPLE) { const out = []; for (let j = 0; j <= n; j++) if ((j === 0 || temptation(g, j - 1, n) <= 0) && (j === n || temptation(g, j, n) >= 0)) out.push(j); return out; }
export function judge(g, n = PEOPLE) {
  const s = Array.from({ length: n }, (_, x) => temptation(g, x, n)), pos = s.filter((k) => k > 0).length, neg = s.filter((k) => k < 0).length, level = n - pos - neg;
  const kind = pos === n ? (g.c1 > g.d0 ? 'dilemma' : 'defect') : neg === n ? (g.c1 < g.d0 ? 'reverse' : 'cooperate') : level === n ? 'same' : pos && neg ? (s[0] > 0 ? 'tipping' : 'mixture') : pos ? 'weakD' : 'weakC';
  let top = -Infinity, best = []; for (let j = 0; j <= n; j++) { const t = totalScaled(g, j, n); if (t > top) { top = t; best = [j]; } else if (t === top) best.push(j); }
  let k = null; for (let j = 1; j <= n && k === null; j++) if (Math.round(2 * (g.c0 * (n - j) + g.c1 * (j - 1))) > Math.round(2 * g.d0 * (n - 1))) k = j;
  return { kind, rest: restPoints(g, n), best, top: top / (2 * (n - 1)), smallest: k };
}
export const GAMES = { dilemma: { c0: -6, c1: 13, d0: 0, d1: 19 }, mix: { c0: -2, c1: 7.5, d0: 0, d1: 19 }, stable: { c0: 4, c1: 8, d0: 0, d1: 14 }, tip: { c0: -6, c1: 14, d0: 0, d1: 8 }, easy: { c0: 3, c1: 13, d0: 0, d1: 8 } };
/** One person thinks again, given what all others do now. Changes only for a strict gain. */
export function reconsider(who, i, g) { const others = who.reduce((s, a, k) => s + (k !== i && a ? 1 : 0), 0), t = temptation(g, others, who.length); return who[i] ? (t > 0 ? 0 : 1) : t < 0 ? 1 : 0; }
/** The group account: giving 1 returns m to each of n people. m in hundredths, so equality is exact. */
export const account = (n, hundredths) => ({ own: Math.sign(hundredths - 100), group: Math.sign(n * hundredths - 100) });

/* ── 8.3: animals E on grass x; x′ = growth − q E x ── */
export const P = { r: 0.5, K: 1000, q: 0.01, p: 2 };
/** Regrowth per year. With a threshold A the grass shrinks by itself below A; A = 0 is the logistic law. */
export const growth = (x, A = 0) => P.r * (1 - x / P.K) * (x - A);
/** Animals that just balance the regrowth at grass x, and the most that any grass can bear. */
export const balance = (x, A = 0) => growth(x, A) / (P.q * x);
export const mostHerd = (A) => (P.r / P.q) * (1 - Math.sqrt(A / P.K)) ** 2;
export const longStock = (E) => Math.max(0, P.K * (1 - (P.q * E) / P.r));
/** Long-run gain of a herd e on a pasture with E animals in all, cost c per animal. */
export const gain = (e, E, c) => e * (P.p * P.q * longStock(E) - c);
export const openHerd = (c) => (P.r / P.q) * (1 - c / (P.p * P.q * P.K));
/** Herd that gains most, when the others keep `rest` animals. */
export const bestHerd = (rest, c) => Math.max(0, (openHerd(c) - rest) / 2);
/** Everybody in turn takes the best answer to the herds as they are at that moment. */
export function round(herds, c) { const h = [...herds]; let sum = h.reduce((a, b) => a + b, 0); h.forEach((e, i) => { const b = bestHerd(sum - e, c); sum += b - e; h[i] = b; }); return h; }
export const equalHerds = (N, c) => (openHerd(c) * N) / (N + 1);
/** Grass and animals over time: animals are added while they pay. Exponential midpoint steps keep both positive; below the threshold the grass runs out in finite time. */
export function pasture({ c, A, speed, cap, years = 300, dt = 0.05, keep = 10, E0 = 5 }) {
  let x = P.K, E = Math.min(E0, cap), low = x, lost = null, gone = null; const track = [[0, x, E]], n = Math.round(years / dt);
  const fx = (X, H) => P.r * (1 - X / P.K) * (1 - A / X) - P.q * H, fE = (X) => speed * (P.p * P.q * X - c);
  for (let i = 1; i <= n; i++) {
    if (gone === null) {
      const xm = x * Math.exp((dt / 2) * fx(x, E)), Em = Math.min(cap, E * Math.exp((dt / 2) * fE(x))); x *= Math.exp(dt * fx(xm, Em)); E = Math.min(cap, E * Math.exp(dt * fE(xm)));
      if (A && x < A) { lost ??= i * dt; if (x < 0.5) { x = 0; gone = i * dt; } }
    } else E *= Math.exp(-speed * c * dt);
    if (x < low) low = x; if (i % keep === 0) track.push([i * dt, x, E]);
  }
  return { track, low, lost, gone, x, E };
}
/** What becomes of the pasture in the end. Without a threshold the resting point attracts every start; with one, it is computed.
 *  settled: last year in which the grass is still off the final value or range by more than 1 unit and 2%; Infinity if that is so after 3,000 years. */
export function fate(o) {
  const a = pasture({ ...o, years: 3000, keep: 20 }), settled = (lo, hi) => { let t = a.track.length - 1; const off = ([, x]) => x < lo - Math.max(1, 0.02 * lo) || x > hi + Math.max(1, 0.02 * hi); if (off(a.track[t])) return Infinity; while (t >= 0 && !off(a.track[t])) t--; return t < 0 ? 0 : a.track[t][0]; };
  if (!o.A) { const at = Math.max(o.c / (P.p * P.q), longStock(o.cap)); return { kind: 'rest', at, settled: settled(at, at) }; }
  if (a.lost !== null) return { kind: 'lost', when: a.lost, gone: a.gone };
  const tail = a.track.filter(([t]) => t > 2700).map((q) => q[1]), lo = Math.min(...tail), hi = Math.max(...tail); return hi - lo < 1 ? { kind: 'rest', at: a.x, settled: settled(a.x, a.x) } : { kind: 'swing', lo, hi, settled: settled(lo, hi) };
}
/** Stock with the greatest lasting harvest, and with the greatest lasting gain. */
export function marks(c, A) { let m = 0, g = 0, mv = -1, gv = -Infinity; for (let x = Math.max(1, A); x <= P.K; x++) { const y = growth(x, A), v = P.p * y - (c * y) / (P.q * x); if (y > mv) { mv = y; m = x; } if (v > gv) { gv = v; g = x; } } return { catch: m, gain: g, most: mv, best: gv }; }
/** Levhari–Mirman type game, regrowth s ↦ s^a, log utility, discount d: share of the stock that N equal users leave. */
export const left = (N, a = 0.5, d = 0.9) => (a * d) / (N - (N - 1) * a * d);

/* ── 8.3: a stock from which the reported landings are taken away ── */
/** x ↦ x + r x (1 − x/K) − landings, in million tonnes; `start`: share of K present in 1954; `loss`: share of the stock lost beside the landings in each of 1991, 1992 and 1993. */
export function stock(landings, K, r, start = 1, loss = 0, out) {
  let x = K * start, empty = 0; if (out) out[0] = x;
  for (let i = 0; i < landings.length; i++) { const year = 1954 + i; x += r * x * (1 - x / K) - landings[i] / 1e6; if (year >= 1991) x *= 1 - loss; if (x <= 0) { x = 0; empty ||= year; } if (out) out[i + 1] = x; }
  return { share: x / K, empty };
}
/** 0: empty before 1990, so the later landings could not have been made; 1: lasts until 1990, but empty or below a tenth of K at the end of 1993; 2: above a tenth. */
export const verdict = (q) => (q.empty && q.empty < 1990 ? 0 : q.share < 0.1 ? 1 : 2);
/** Verdicts on a grid of pairs, K from 1 to 12 and r from 0.05 to 0.6. */
export const FIELD = { K: [1, 12], r: [0.05, 0.6], nx: 66, ny: 55 };
export function survey(landings, start, loss) { const { K, r, nx, ny } = FIELD, cells = new Uint8Array(nx * ny), count = [0, 0, 0]; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const w = verdict(stock(landings, K[0] + ((K[1] - K[0]) * (i + 0.5)) / nx, r[0] + ((r[1] - r[0]) * (j + 0.5)) / ny, start, loss)); cells[j * nx + i] = w; count[w]++; } return { cells, count, all: nx * ny }; }
