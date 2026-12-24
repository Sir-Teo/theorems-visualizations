// Models for ECOL 7.6, 7.8 and 7.10. No drawing here.
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const quantile = (xs, q) => { const s = Float64Array.from(xs).sort(), k = (s.length - 1) * q, i = Math.floor(k); return s[i] + (k - i) * ((s[i + 1] ?? s[i]) - s[i]); };
export const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
/** Least-squares line y = a + b x with the standard error of b. */
export function fit(xs, ys) {
  const n = xs.length, mx = mean(xs), my = mean(ys); let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { const x = xs[i] - mx, y = ys[i] - my; sxx += x * x; sxy += x * y; syy += y * y; }
  const b = sxy / sxx, rss = syy - b * sxy; return { n, a: my - b * mx, b, r2: (sxy * sxy) / (sxx * syy), se: Math.sqrt(rss / (n - 2) / sxx), rms: Math.sqrt(rss / n), flat: Math.sqrt(syy / n), mx, my };
}
/** Least squares y = c0 + c1 x + c2 z, with standard errors. */
export function fit2(xs, zs, ys) {
  const n = xs.length, mx = mean(xs), mz = mean(zs), my = mean(ys); let xx = 0, zz = 0, xz = 0, xy = 0, zy = 0;
  for (let i = 0; i < n; i++) { const x = xs[i] - mx, z = zs[i] - mz, y = ys[i] - my; xx += x * x; zz += z * z; xz += x * z; xy += x * y; zy += z * y; }
  const D = xx * zz - xz * xz, bx = (xy * zz - zy * xz) / D, bz = (zy * xx - xy * xz) / D; let rss = 0;
  for (let i = 0; i < n; i++) rss += (ys[i] - my - bx * (xs[i] - mx) - bz * (zs[i] - mz)) ** 2;
  const s2 = rss / (n - 3); return { n, bx, bz, mx, mz, my, sex: Math.sqrt((s2 * zz) / D), sez: Math.sqrt((s2 * xx) / D) };
}

/* ── 7.6 a grazer that keeps its own composition ── */
export const GRAZER = { AC: 0.6, AN: 0.8, AP: 0.8, R: 0.18, foodCN: 6.6, bodyCN: 6 }; // shares taken up, respiration per full ration, C:N by atoms
/** Everything is per unit of carbon eaten. f: C:P of the food, Q: C:P of the body, amount: food eaten against a full ration, h: how far the body follows its food (0 fixed, 1 fully). */
export function graze(f, { Q = 100, amount = 1, h = 0 } = {}) {
  const g = GRAZER, body = Q * (f / Q) ** h, capC = g.AC - g.R / amount, capN = (g.AN * g.bodyCN) / g.foodCN, capP = (g.AP * body) / f, growth = Math.min(capC, capN, capP);
  const eaten = { C: 1, N: 1 / g.foodCN, P: 1 / f }, kept = { C: growth, N: growth / g.bodyCN, P: growth / body }, out = { C: 1 - kept.C, N: eaten.N - kept.N, P: eaten.P - kept.P };
  return { body, capC, capN, capP, growth, eaten, kept, out, foodNP: f / g.foodCN, outNP: out.N / out.P, bodyNP: body / g.bodyCN, limit: Math.abs(capC - capP) < 1e-9 * capC ? 'both' : capC < capP ? 'C' : 'P' };
}
/** Food C:P at which carbon and phosphorus allow the same growth; null when phosphorus never limits. */
export function threshold({ Q = 100, amount = 1, h = 0 } = {}) { const c = GRAZER.AC - GRAZER.R / amount, ratio = GRAZER.AP / c; return h >= 1 ? null : Q * ratio ** (1 / (1 - h)); }
export const within = (r, c, tol) => Math.abs(r / c - 1) <= tol + 1e-12;
/** The constant that has most values within the tolerance: the best window starts at a value. */
export function bestConstant(rs, tol) { let best = { n: 0, c: 0 }; for (const r of rs) for (const c of [r / (1 - tol), r / (1 + tol)]) { const n = rs.filter((x) => within(x, c, tol + 1e-9)).length; if (n > best.n) best = { n, c }; } return best; }

/* ── 7.8 energy, levels and a predator that eats two things ── */
/** Levels that receive at least `least`: the exact number, and whole levels. */
export function levels(E, e, least) { const x = 1 + Math.log(E / least) / Math.log(1 / e); return { x, n: Math.max(0, Math.floor(x + 1e-9)), at: (k) => E * e ** (k - 1) }; }
export const WEB = { r: 2, aCR: 1.1, mC: 0.7, mP: 0.7 }; // values of Ward and McCann 2017, Fig. 1; every conversion efficiency 1
/** Steady state of resource R, consumer C and predator P that eats C (rate a) and R (rate b), at carrying capacity K. */
export function web(K, a, b) {
  const { r, aCR, mC, mP } = WEB, alone = mC / aCR; if (K <= alone) return { R: K, C: 0, P: 0, top: 1 };
  // three straight lines: aCR R − a P = mC,  b R + a C = mP,  (r/K) R + aCR C + b P = r; the terms in R of the last two cancel
  const R = ((r - (aCR * mP) / a + (b * mC) / a) * K) / r, C = (mP - b * R) / a, Pp = (aCR * R - mC) / a;
  if (R > 0 && C > 0 && Pp > 0) { const share = (a * C) / (a * C + b * R); return { R, C, P: Pp, share, top: 2 + share }; }
  if (b > 0 && C <= 0 && K > mP / b) { const R1 = mP / b, P1 = (r * (1 - R1 / K)) / b; return { R: R1, C: 0, P: P1, share: 0, top: 2 }; }
  return { R: alone, C: (r * (1 - alone / K)) / aCR, P: 0, top: 2 };
}
/** The same web followed in time, to check that the steady state is the one reached. */
export function runWeb(K, a, b, T = 400, dt = 0.01) {
  const { r, aCR, mC, mP } = WEB; let s = [Math.min(K, 1), 0.3, 0.1];
  const F = ([R, C, P]) => [R * (r * (1 - R / K) - aCR * C - b * P), C * (aCR * R - mC - a * P), P * (a * C + b * R - mP)];
  for (let i = 0; i < T / dt; i++) { const k1 = F(s), k2 = F(s.map((x, j) => x + (dt / 2) * k1[j])), k3 = F(s.map((x, j) => x + (dt / 2) * k2[j])), k4 = F(s.map((x, j) => x + dt * k3[j])); s = s.map((x, j) => Math.max(1e-9, x + (dt / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]))); }
  return s;
}

/* ── 7.10 a shallow lake after Scheffer and colleagues 1993, Box 1, with r = h_N = h_A = 1 ── */
export const LAKE = { c: 0.1, top: 6 };
export const plants = (A, p) => 1 / (1 + A ** p);
/** Growth minus loss of the algae, divided by the amount of algae. */
export const push = (A, N, p, h) => ((N / (N + 1)) * h) / (h + plants(A, p)) - LAKE.c * A;
/** Nutrient level at which A algae are in balance (Infinity when no level is enough). */
export function levelFor(A, p, h) { const q = (LAKE.c * A * (h + plants(A, p))) / h; return q < 1 ? q / (1 - q) : Infinity; }
const root = (f, a, b) => { let fa = f(a); for (let i = 0; i < 60; i++) { const m = (a + b) / 2, y = f(m); if (y === 0) return m; if (y > 0 === fa > 0) { a = m; fa = y; } else b = m; } return (a + b) / 2; };
/** Balances at nutrient level N, from few algae to many; `stable` when the push falls through zero. */
export function balances(N, p, h) {
  const f = (A) => push(A, N, p, h), out = []; let a = 0, y = f(0); if (y <= 0) return [{ A: 0, stable: true }];
  for (let i = 1; i <= 600; i++) { const b = (10.5 * i) / 600, z = f(b); if (y > 0 !== z > 0) out.push({ A: root(f, a, b), stable: y > 0 }); a = b; y = z; }
  return out;
}
/** Where the algae end when they start at A0 and the nutrient level is held. */
export function settle(A0, N, p, h) { const b = balances(N, p, h); let lo = -1, hi = Infinity; for (const q of b) if (!q.stable) { if (q.A < A0) lo = q.A; else hi = Math.min(hi, q.A); } return b.find((q) => q.stable && q.A > lo && q.A < hi)?.A ?? b[b.length - 1].A; }
/** The two folds of the balance curve as nutrient levels {back, lost}, or null when the curve has none. */
export function folds(p, h) {
  const g = (A) => levelFor(A, p, h), d = (A) => { const e = 1e-5 * A; const x = g(A + e), y = g(A - e); return Number.isFinite(x) && Number.isFinite(y) ? (x - y) / (2 * e) : 1; }, turns = [];
  let a = 0.02, y = d(a); for (let i = 1; i <= 900; i++) { const b = 0.02 * (400 ** (i / 900)), z = d(b); if (y > 0 !== z > 0) { const A = root(d, a, b); turns.push([A, g(A)]); } a = b; y = z; }
  return turns.length < 2 ? null : { lost: turns[0][1], at: turns[0][0], back: turns[1][1], from: turns[1][0] };
}
/** A load that rises from lo to hi in `ramp` years, falls at the same pace to `stop`, and is held for `wait` years. */
export const PLAN = { lo: 0.2, hi: 0.8 };
export function program(ramp, stop, wait) { const down = (ramp * (PLAN.hi - stop)) / (PLAN.hi - PLAN.lo), end = ramp + down + wait; return { down, end, load: (t) => (t < ramp ? PLAN.lo + ((PLAN.hi - PLAN.lo) * t) / ramp : t < ramp + down ? PLAN.hi - ((PLAN.hi - PLAN.lo) * (t - ramp)) / ramp : stop) }; }
export const MUD = { share: 0.7, years: 15, p: 1 }, TWO = { share: 0, years: 15, p: 4 }, SPEED = 20; // SPEED: algae growth rate r per year
/** One lake through the program: rows [year, load, algae, nutrient in the water]. Part `share` of the nutrient comes from a mud store that follows the load. */
export function follow(kind, plan, h = 0.2, fine = 1) {
  const n = Math.max(1200, Math.ceil((plan.end / 0.04) * fine)), dt = plan.end / n, keep = Math.max(1, Math.floor(n / 1200)), out = []; let S = plan.load(0), A = settle(0.1, S, kind.p, h);
  const water = (L, M) => (1 - kind.share) * L + kind.share * M, F = (a, N) => SPEED * a * push(a, N, kind.p, h), decay = Math.exp(-dt / kind.years);
  for (let i = 0; i <= n; i++) {
    const t = i * dt, L = plan.load(t), N = water(L, S); if (i % keep === 0 || i === n) out.push([t, L, A, N]);
    const L1 = plan.load(t + dt), S1 = (L + L1) / 2 + (S - (L + L1) / 2) * decay, N1 = water(L1, S1), k1 = F(A, N), k2 = F(A + dt * k1, N1); A += (dt / 2) * (k1 + k2); S = S1;
  }
  return out;
}

/* ── 7.10 survey lakes ── */
export const lg = Math.log10;
/** Standard normal numbers from a small repeatable generator (Box and Muller). */
export function normals(n, seed = 7) { let s = seed >>> 0; const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u())); }
/** Mean and standard deviation of the distance from the line near a phosphorus level x = lg P: normal weights of width `w`, read off a table of steps 0.05. The scatter of the survey grows with phosphorus. */
export function localScatter(rows, line, w = 0.15) {
  const xs = rows.map((r) => lg(r[0])), ds = rows.map((r, i) => lg(r[1]) - line.a - line.b * xs[i]), lo = Math.min(...xs), n = Math.ceil((Math.max(...xs) - lo) / 0.05) + 1;
  const table = Array.from({ length: n + 1 }, (_, k) => { let s = 0, m = 0, q = 0; for (let i = 0; i < xs.length; i++) { const g = Math.exp(-(((xs[i] - lo - 0.05 * k) / w) ** 2) / 2); s += g; m += g * ds[i]; q += g * ds[i] * ds[i]; } return [m / s, Math.sqrt(q / s - (m / s) ** 2)]; });
  return (x) => { const t = clamp((x - lo) / 0.05, 0, n), k = Math.min(n - 1, Math.floor(t)), f = t - k; return { mean: table[k][0] * (1 - f) + table[k + 1][0] * f, sd: table[k][1] * (1 - f) + table[k + 1][1] * f }; };
}
/** Made lakes: the measured phosphorus, and near each phosphorus level the measured mean and scatter, but every second lake is in the other of two states that differ `times`-fold. Where half the gap alone exceeds the scatter, nothing is left for any other cause. */
export function madeLakes(rows, line, near, times, seed = 7) { const half = lg(times) / 2, z = normals(rows.length, seed); return rows.map(([p], i) => { const x = lg(p), { mean: m, sd } = near(x); return [p, 10 ** (line.a + line.b * x + m + (i % 2 ? half : -half) + Math.sqrt(Math.max(0, sd * sd - half * half)) * z[i])]; }); }
/** Smooth density of xs on a grid, with a normal kernel of width w. */
export function density(xs, grid, w = 0.1) { return grid.map((g) => { let s = 0; for (const x of xs) { const u = (x - g) / w; if (u < 5 && u > -5) s += Math.exp(-u * u / 2); } return s / (xs.length * w * Math.sqrt(2 * Math.PI)); }); }
/** Depth of the deepest valley between two humps, as a share of the lower hump; 0 with one hump. Humps below 15% of the highest are left out as noise. */
export function valley(d) { let best = 0; const n = d.length, left = new Array(n), right = new Array(n); left[0] = d[0]; for (let i = 1; i < n; i++) left[i] = Math.max(left[i - 1], d[i]); right[n - 1] = d[n - 1]; for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i + 1], d[i]); for (let i = 0; i < n; i++) { const lower = Math.min(left[i], right[i]); if (lower > 0.15 * left[n - 1]) best = Math.max(best, 1 - d[i] / lower); } return best; }
