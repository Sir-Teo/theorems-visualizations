// Models of MACRO 7.12 to 7.15. No drawing here.

/* ── 7.12: a firm with adjustment costs ── */
export const RATE = 0.05, WEAR = 0.1; // interest rate and depreciation, per year
/** Marginal profit per unit of capital that keeps the firm at its steady size: (r+δ)(1+aδ) − aδ²/2. */
export const steadyProfit = (a) => (RATE + WEAR) * (1 + a * WEAR) - (a * WEAR * WEAR) / 2;
/** Marginal q at which gross investment just replaces wear. */
export const breakEven = (a) => 1 + a * WEAR;
/** Gross investment per year as a share of capital, from the first-order condition q = 1 + a·i. */
export const investment = (q, a) => (q - 1) / a;

/**
 * The firm maximises the present value of  P·K^θ − I − (a/2)(I/K)²K  with K' = I − δK. Capital is measured in units of its steady size.
 * Returns marginal q(k) on the stable path, the value of the firm V(k), and average q = V/k. For θ = 1 nothing pulls the firm to a size and q is the same at every k.
 */
export function firm(a, theta, { lo = 0.25, hi = 2, n = 700 } = {}) {
  const m = steadyProfit(a), P = m / theta, qs = breakEven(a), dq = (k, q) => {
    const i = (q - 1) / a, down = (RATE + WEAR) * q - m * k ** (theta - 1) - (a / 2) * i * i, move = (i - WEAR) * k; return down / move;
  };
  const c = m * (1 - theta), slope = theta >= 1 ? 0 : (a * (RATE - Math.sqrt(RATE * RATE + (4 * c) / a))) / 2;
  // the path is integrated away from the steady point, in log k, starting with its exact slope there
  const side = (end) => {
    const ks = [1], v = [qs], h = Math.log(end) / n; let x = 0, q = qs; const f = (z, y) => dq(Math.exp(z), y) * Math.exp(z);
    for (let j = 0; j < n; j++) {
      if (theta >= 1) q = qs; else if (j === 0) q = qs + slope * (Math.exp(h) - 1);
      else { const a1 = f(x, q), a2 = f(x + h / 2, q + (h / 2) * a1), a3 = f(x + h / 2, q + (h / 2) * a2), a4 = f(x + h, q + h * a3); q += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4); }
      x += h; ks.push(Math.exp(x)); v.push(q);
    }
    return [ks, v];
  };
  const [kl, ql] = side(lo), [kh, qh] = side(hi), ks = [...kl.reverse(), ...kh.slice(1)], q = [...ql.reverse(), ...qh.slice(1)];
  const at = (k) => { let i = 0, j = ks.length - 1; if (k <= ks[0]) return q[0]; if (k >= ks[j]) return q[j]; while (j - i > 1) { const g = (i + j) >> 1; if (ks[g] <= k) i = g; else j = g; } return q[i] + ((q[j] - q[i]) * (k - ks[i])) / (ks[j] - ks[i]); };
  /** Value from the equation r·V = profit − spending + q·K'. */
  const value = (k) => { const y = at(k), i = (y - 1) / a; return (P * k ** theta - i * k - (a / 2) * i * i * k + y * (i - WEAR) * k) / RATE; };
  return { a, theta, q: at, value, average: (k) => value(k) / k, breakEven: qs };
}
/** After a lasting change of profitability by the factor s the steady size is s^(1/(1−θ)) times the old one. Follows capital for `years`. */
export function response(a, theta, s, years = 30, dt = 0.05) {
  const goal = s ** (1 / (1 - theta)), f = firm(a, theta, { lo: Math.min(0.5, 0.9 / goal), hi: Math.max(1.8, 1.1 / goal) }), out = []; let k = 1 / goal;
  const g = (x) => (investment(f.q(x), a) - WEAR) * x;
  for (let j = 0; j <= Math.round(years / dt); j++) { const q = f.q(k); out.push({ t: j * dt, k: k * goal, q, i: investment(q, a) }); const a1 = g(k), a2 = g(k + (dt / 2) * a1); k += dt * a2; }
  return { goal, path: out, half: goal === 1 ? 0 : out.find((p) => (p.k - 1) / (goal - 1) >= 0.5)?.t ?? null };
}
/** Straight line through points [x, y]; null when there are fewer than three points. */
export function line(points) {
  const n = points.length; if (n < 3) return null; const mx = points.reduce((s, p) => s + p[0], 0) / n, my = points.reduce((s, p) => s + p[1], 0) / n;
  let xx = 0, xy = 0, yy = 0; for (const [x, y] of points) { xx += (x - mx) ** 2; xy += (x - mx) * (y - my); yy += (y - my) ** 2; }
  return { n, slope: xy / xx, at: (x) => my + (xy / xx) * (x - mx), r2: (xy * xy) / (xx * yy) };
}
/** Rough 95% interval of the slope: Newey–West errors with 3 lags (neighbouring years are alike) and Student's factor for n − 2. With 20 points it is probably still too narrow. */
export function slopeRange(points, lags = 3) {
  const f = line(points), n = points.length, mx = points.reduce((s, p) => s + p[0], 0) / n, xx = points.reduce((s, p) => s + (p[0] - mx) ** 2, 0), u = points.map((p) => (p[0] - mx) * (p[1] - f.at(p[0])));
  let sum = u.reduce((s, x) => s + x * x, 0); for (let l = 1; l <= lags; l++) for (let i = l; i < n; i++) sum += 2 * (1 - l / (lags + 1)) * u[i] * u[i - l];
  const df = n - 2, half = ((1.96 + 2.37 / df + 2.8 / df ** 2) * Math.sqrt((Math.max(0, sum) * n) / df)) / xx; return [f.slope - half, f.slope + half];
}
/** Pairs [Q at the end of the year before, investment / capital] for the investment years from…to; with `changes`, year-on-year changes of both. */
export function pairs(data, from, to, changes = false) {
  const q = new Map(data.map((d) => [d[0], d[1]])), inv = new Map(data.filter((d) => d[2] !== null).map((d) => [d[0] + 1, d[2]])), out = [];
  for (let y = from; y <= to; y++) { if (!inv.has(y) || !q.has(y - 1)) continue; if (!changes) out.push([q.get(y - 1), inv.get(y), y]); else if (inv.has(y - 1) && q.has(y - 2)) out.push([q.get(y - 1) - q.get(y - 2), inv.get(y) - inv.get(y - 1), y]); }
  return out;
}

/* ── 7.13: two definitions of one multiplier ── */
/** After quarter h (1, 2, …): largest output so far over the first quarter's spending, and all output over all spending. */
export function twoWays({ y, g, m }, h) {
  let top = 0; for (let j = 1; j < h; j++) if (y[j] > y[top]) top = j; return { peak: y[top] / g[0], when: top + 1, sum: m[h - 1] };
}
/** Estimate with its normal 95% interval. */
export const interval = ([e, se]) => [e - 1.96 * se, e + 1.96 * se];

/* ── 7.14: three explanations as arithmetic on the record ── */
/** Parts of nominal GDP divided by the GDP deflator, so that they add up exactly; billions of 2017 dollars. */
export function parts(US) { return US.year.map((year, j) => { const d = 100 / US.deflator[j], y = US.gdp[j] * d, c = US.c[j] * d, i = US.i[j] * d, g = US.g[j] * d; return { year, y, c, i, g, x: y - c - i - g }; }); }
/** Output if consumption had only followed income with the share c, given the spending on everything else. */
export function spending(US, c) { const p = parts(US), a = (q) => q.y - q.c, fit = p.map((q) => p[0].y + (a(q) - a(p[0])) / (1 - c)); return { parts: p, fit, miss: Math.sqrt(p.reduce((s, q, j) => s + (q.y - fit[j]) ** 2, 0) / (p.length - 1)) }; }
/** Money and nominal GDP, 1929 = 100, and their ratio, the velocity. */
export function money(US, stock) { const m = US[stock].map((x) => (100 * x) / US[stock][0]), y = US.gdp.map((x) => (100 * x) / US.gdp[0]); return { m, y, v: y.map((x, j) => (100 * x) / m[j]), cash: US.cash.map((x, j) => (100 * x) / US.moneyJune[j]) }; }
/** A debt of 100 fixed in 1929 dollars: what is left when a share x is paid off each year, and what that is worth in goods; then the true cost of a loan at rate i. */
export function debt(US, x, i, index) {
  const p = US[index], left = p.map((_, j) => 100 * (1 - x) ** j), real = left.map((d, j) => (d * p[0]) / p[j]);
  // even: pace at which the weight never passes 100; steady: pace at which it grows in no single year
  return { left, real, steady: 1 - Math.min(...p.map((q, j) => (j ? q / p[j - 1] : 1))), cost: p.map((q, j) => (j ? 100 * ((1 + i) * (p[j - 1] / q) - 1) : null)), even: 1 - Math.min(...p.map((q, j) => (j ? (q / p[0]) ** (1 / j) : 1))) };
}
/** Pairs of countries from different exit groups: how often does the one that left gold earlier stand higher? Values as index numbers of the base year. */
export function goldPairs(world, year, base = 1929, out = []) {
  const rank = { early: 0, middle: 1, late: 2 }, list = world.filter((c) => c.group in rank && !out.includes(c.name)).map((c) => ({ ...c, x: (100 * c.perHead[year - 1929]) / c.perHead[base - 1929] })); let all = 0, higher = 0, tie = 0;
  for (const a of list) for (const b of list) if (rank[a.group] < rank[b.group]) { all++; if (a.x > b.x) higher++; else if (a.x === b.x) tie++; }
  return { all, higher, tie, list };
}

/** Moves label heights apart so that neighbours are at least `gap` away and all stay in [lo, hi]; keeps their order. */
export function spread(ys, gap, lo, hi) {
  const order = ys.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0]), out = [], low = order.map(([y]) => y);
  for (let pass = 0; pass < 60; pass++) for (let k = 1; k < low.length; k++) { const miss = gap - (low[k] - low[k - 1]); if (miss > 0) { low[k - 1] -= miss / 2; low[k] += miss / 2; } }
  for (let k = 0; k < low.length; k++) low[k] = Math.max(low[k], lo + k * gap, k ? low[k - 1] + gap : lo); for (let k = low.length - 1, top = hi; k >= 0; k--) { low[k] = Math.min(low[k], top); top = low[k] - gap; }
  order.forEach(([, i], k) => { out[i] = low[k]; }); return out;
}

/* ── 7.15: effective demand ── */
/** Proceeds firms need for N workers: 1.5 wage-units a worker. Consumption 15 + c·income. N counts workers out of 100 who want work at this wage. */
export const NEED = 1.5, FLOOR = 15, FULL = 100;
export const Z = (n) => NEED * n, D1 = (n, c) => FLOOR + c * Z(n);
/** The crossing of Z with D1 + D2; `free` is where it would lie without the limit of full employment (Infinity if the curves never meet). */
export function effective(c, d2) { const free = c >= 1 ? Infinity : (FLOOR + d2) / ((1 - c) * NEED), n = Math.min(FULL, free); return { free, n, demand: Z(n), capped: free > FULL }; }
/** Liquidity preference → interest → investment → employment. L1 = 0.3·income, L2 = 72·λ/(r − 1), r in % a year; investment = 5·max(0, e − r) with e = `yields`, the yield in % a year of the best new project; c = 0.75. `pull` false: the money used for payments stays at its first amount. */
export const START = { liking: 1, stock: 60, yields: 7 }, C = 0.75, PAY = 0.3, FIRST_PAY = 36;
export function chain({ liking, stock, yields, pull = true }) {
  const inv = (r) => 5 * Math.max(0, yields - r), work = (r) => effective(C, inv(r)), l1 = (r) => (pull ? PAY * work(r).demand : FIRST_PAY), want = (r) => l1(r) + (72 * liking) / (r - 1);
  let lo = 1 + 1e-9, hi = 200; for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (want(m) > stock) lo = m; else hi = m; }
  const r = (lo + hi) / 2, w = work(r); return { r, investment: inv(r), n: w.n, free: w.free, capped: w.capped, pay: l1(r), hoard: (72 * liking) / (r - 1), wantAt: (x) => l1(r) + (72 * liking) / (x - 1), plan: inv };
}
