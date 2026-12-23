// Models for BIGHIST 7.1, 7.2 and 7.5: population–state–war cycles, elite numbers and the stress index, two asabiyya models.
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ── 7.1 population N, state reserves S, internal war W ── */
/** Turchin & Korotayev's model, parameters of Turchin 2009 (fig. 7) with c from Niemeyer & Niemeyer 2015 (table 2). Time in years. */
export const NSW = { r: 0.015, rho: 1, beta: 0.25, k: 3, c: 2, delta: 0.1, a: 0.01, b: 0.05, alpha: 0.1 };
/** Turchin's two-variable demographic–fiscal model as restated by Wittmann & Kuehn 2024, eq. 1. */
export const DFM = { r: 0.02, rho: 1, beta: 0.25, k0: 1, c: 3, s0: 10 };
/** Their own two-variable demographic–wealth model, eq. 5; k0 = 1 is their stable case, 2.095 their Hopf point. */
export const DWM = { r: 0.02, g: 0.15, alpha: 0.05, beta: 0.1, c: 0.5, k0: 1, d: 1 };
const rates = {
  nsw: (p) => (N, S, W, o) => { const K = Math.max(p.k - p.c * W, 1e-6), g = 1 - N / K; o[0] = p.r * N * g - p.delta * N * W; o[1] = p.rho * N * g - p.beta * N; o[2] = p.a * N * N - p.b * W - p.alpha * S; },
  dfm: (p) => (N, S, W, o) => { const g = 1 - N / (p.k0 + (p.c * S) / (p.s0 + S)); o[0] = p.r * N * g; o[1] = p.rho * N * g - p.beta * N; o[2] = 0; },
  dwm: (p) => (N, S, W, o) => { o[0] = p.r * N * (1 - N / (p.k0 + p.c * S)) - (p.alpha * S * N) / (p.d + N); o[1] = p.g * S * N - p.beta * S; o[2] = 0; },
};
/** Heun steps with every variable held at zero or above. Returns samples every `keep` steps. `blow`: {t, share} removes a share of N once. */
export function run(kind, p, y0, T, { dt = 0.1, keep = 10, blow } = {}) {
  const f = rates[kind](p), n = Math.round(T / dt), m = Math.floor(n / keep) + 1, out = { t: new Float64Array(m), N: new Float64Array(m), S: new Float64Array(m), W: new Float64Array(m) }, u = [0, 0, 0], w = [0, 0, 0];
  let [N, S, W] = y0; const hit = blow ? Math.round(blow.t / dt) : -1;
  for (let i = 0; i <= n; i++) {
    if (i === hit) N *= 1 - blow.share;
    if (i % keep === 0) { const j = i / keep; out.t[j] = i * dt; out.N[j] = N; out.S[j] = S; out.W[j] = W; }
    f(N, S, W, u); f(Math.max(N + dt * u[0], 0), Math.max(S + dt * u[1], 0), Math.max(W + dt * u[2], 0), w);
    N = Math.max(N + (dt * (u[0] + w[0])) / 2, 0); S = Math.max(S + (dt * (u[1] + w[1])) / 2, 0); W = Math.max(W + (dt * (u[2] + w[2])) / 2, 0);
  }
  return out;
}
/** Times of the peaks and troughs of a series that swing by more than `swing`; the unfinished last swing is left out. */
export function turns(t, x, swing) {
  const out = []; let hi = 0, lo = 0, dir = 0;
  for (let i = 1; i < x.length; i++) {
    if (x[i] > x[hi]) hi = i; if (x[i] < x[lo]) lo = i;
    if (dir >= 0 && x[hi] - x[i] > swing) { out.push({ kind: 'peak', i: hi, t: t[hi], x: x[hi] }); dir = -1; lo = i; }
    else if (dir <= 0 && x[i] - x[lo] > swing) { out.push({ kind: 'trough', i: lo, t: t[lo], x: x[lo] }); dir = 1; hi = i; }
  }
  return out;
}
/** Time of a peak from the parabola through sample i and its neighbours. */
const crest = (q, i) => { const a = q.N[i - 1], b = q.N[i], c = q.N[i + 1], k = a - 2 * b + c; return q.t[i] + (k < 0 ? ((q.t[1] - q.t[0]) * (a - c)) / (2 * k) : 0); };
/** Period of a run from its last population peaks, or null if there is no lasting cycle. */
export function period(q, swing = 0.05) {
  const p = turns(q.t, q.N, swing), peaks = p.filter((z) => z.kind === 'peak'), end = q.t.at(-1); if (peaks.length < 3) return null;
  const [a, b, c] = peaks.slice(-3), P = c.t - b.t, before = b.t - a.t; if (end - c.t > 1.6 * P || Math.abs(P - before) > 0.02 * P + 2) return null;
  const all = peaks.slice(-Math.min(peaks.length, 4)); return (crest(q, c.i) - crest(q, all[0].i)) / (all.length - 1);
}
/** Resting point of the demographic–wealth model with a state (N = beta/g), and the growth rate of small swings around it: negative = they die out. */
export function wealthRest(p) {
  const N = p.beta / p.g, f = (S) => p.r * (1 - N / (p.k0 + p.c * S)) - (p.alpha * S) / (p.d + N); if (f(0) <= 0) return null;
  let a = 0, b = 100; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; }
  const S = a, K = p.k0 + p.c * S; return { N, S, growth: (p.r * (1 - (2 * N) / K) - (p.alpha * S * p.d) / (p.d + N) ** 2) / 2 };
}
/** Lasting swing of N (highest minus lowest) in the demographic–wealth model against k0; other parameters as in DWM. Computed once from runs of up to
 *  720,000 years, approached from inside and from outside the cycle; the swing is zero up to HOPF, where the resting point loses its stability. */
export const HOPF = 44 / 21, SWING = [[1, 0], [HOPF, 0], [2.098, 0.141], [2.1, 0.186], [2.105, 0.266], [2.11, 0.327], [2.12, 0.423], [2.13, 0.501], [2.15, 0.627], [2.2, 0.865], [2.25, 1.047], [2.3, 1.2], [2.35, 1.333], [2.4, 1.452], [2.45, 1.56], [2.5, 1.66], [2.55, 1.754], [2.6, 1.842]];
/** Year in which the reserves of the first state are gone in the demographic–fiscal model, or null if they last beyond T. */
export function lifetime(p, T = 1200, dt = 0.5) {
  const f = rates.dfm(p), u = [0, 0, 0], w = [0, 0, 0]; let N = 0.5, S = 0;
  for (let i = 1; i <= T / dt; i++) { f(N, S, 0, u); f(Math.max(N + dt * u[0], 0), Math.max(S + dt * u[1], 0), 0, w); const d = (dt * (u[1] + w[1])) / 2; if (S > 0 && S + d <= 0) return (i - 1) * dt - (dt * S) / d; N += (dt * (u[0] + w[0])) / 2; S = Math.max(S + d, 0); }
  return null;
}
/** Phases of a run, as [name, from, to]: growth (N and S rise), strain (N rises, S falls), crisis (N falls), or null where N or S rests. `slow` is a change of N per year counted as rest. */
export function phases(q, slow = 1e-4) {
  const out = [], dt = q.t[1] - q.t[0]; let from = 0, now;
  for (let i = 1; i < q.t.length; i++) { const g = (q.N[i] - q.N[i - 1]) / dt, s = q.S[i] - q.S[i - 1], k = g < -slow ? 'crisis' : g < slow || (s === 0 && q.S[i] === 0) ? null : s < 0 ? 'strain' : 'growth'; if (i === 1) now = k; if (k !== now) { out.push([now, from, i - 1]); from = i - 1; now = k; } }
  out.push([now, from, q.t.length - 1]); return out;
}
/** Pearson correlation of two equal-length lists. */
export function corr(x, y) {
  const n = x.length; let a = 0, b = 0, p = 0, q = 0, r = 0; for (let i = 0; i < n; i++) { a += x[i] / n; b += y[i] / n; }
  for (let i = 0; i < n; i++) { p += (x[i] - a) ** 2; q += (y[i] - b) ** 2; r += (x[i] - a) * (y[i] - b); } return p && q ? r / Math.sqrt(p * q) : 0;
}

/* ── 7.1 a null model of our own: unrest that never depends on population but costs people ── */
/** One simulated “cycle” of 30 decades: [events per decade before the population peak, after it, decade of the peak], or null if the peak leaves no two phases. */
export function nullCycle(rng, seed, loss) {
  const r = rng(seed), nor = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), pop = [], ev = []; let z = 0.7 * nor(), x = Math.log(0.5);
  for (let i = 0; i < 30; i++) {
    z = 0.7 * z + Math.sqrt(0.51) * 0.7 * nor(); const L = Math.exp(-1.5 * Math.exp(z - 0.245)); let k = 0, p = r(); while (p > L) { k++; p *= r(); }
    pop.push(Math.exp(x)); ev.push(k); x += 0.15 * (1 - Math.exp(x)) - loss * k + 0.03 * nor();
  }
  let k = 0; for (let i = 3; i < 28; i++) if (pop[i] > pop[k]) k = i; if (k < 5 || k > 26) return null;
  const m = (a) => a.reduce((s, q) => s + q, 0) / a.length; return [m(ev.slice(0, k)), m(ev.slice(k)), k, pop, ev];
}
/** Share of usable cycles with more unrest after the peak than before it, for a loss of 0, 1, … 6% per event; from 40,000 cycles each. */
export const NULL_MORE = [0.451, 0.626, 0.735, 0.804, 0.851, 0.884, 0.912];
/** The first n usable cycles. */
export function nullCycles(rng, loss, n) { const out = []; for (let s = 1; out.length < n && s < 40 * n; s++) { const c = nullCycle(rng, s, loss); if (c) out.push(c); } return out; }

/* ── 7.2 elite numbers and the stress index (Turchin & Korotayev 2020) ── */
export const ELITE = { mu: 0.1, w0: 1, lambda: 0.5 };
/** Straight lines between [year, wage] knots. */
export const wageAt = (knots, t) => { let i = 1; while (i < knots.length - 1 && t > knots[i][0]) i++; const [a, u] = knots[i - 1], [b, v] = knots[i]; return u + ((v - u) * clamp((t - a) / (b - a), 0, 1)); };
/** Yearly path of wage w, elite numbers e, posts s (both per head, 1 at the start), elite income eps and index psi, all but e/s relative to year 0. `hold`: 'none' | 'wage' | 'numbers' | 'income'. */
export function elitePath(knots, { posts = 0, hold = 'none', years = 60, sub = 20 } = {}, P = ELITE) {
  const w0 = wageAt(knots, 0), i0 = 1 - P.lambda * w0, rows = []; let e = 1;
  for (let y = 0; y <= years; y++) {
    const w = wageAt(knots, y), s = Math.exp(posts * y), eps = (1 - P.lambda * w) / e / i0, f = { wage: w0 / w, numbers: e / s, income: 1 / eps }; if (hold in f) f[hold] = 1;
    rows.push({ y, w, e, s, eps, full: ((w0 / w) * (e / s)) / eps, psi: f.wage * f.numbers * f.income });
    for (let k = 0; k < sub; k++) { const q = wageAt(knots, y + (k + 0.5) / sub); e += (P.mu * (P.w0 - q)) / q / sub; }
  }
  return rows;
}
/** The five factors of the US index in one row of the table; elites computed from the wage, or measured by incomes. */
export const usFactors = ([, w, urb, age, debt, dis, e, eps, rich, top], measured) => ({ wage: 1 / w, towns: urb * age, elites: measured ? rich / top : e / eps, debt, distrust: dis });
export const product = (f) => Object.values(f).reduce((a, b) => a * b, 1);

/* ── 7.5 two-variable asabiyya model (Cheon & Poghosyan's restatement) ── */
export const ASAB = { c: 1, h: 1, a: 0.03, r: 0.25, b: 0.2 };
/** Size A and solidarity S from a start; stops when A reaches 0. */
export function asabiya(p, A, S, T = 400, dt = 0.02, keep = 10) {
  const f = (A0, S0) => [p.c * S0 * A0 * (1 - A0 / p.h) - p.a, p.r * (1 - A0 / (2 * p.b)) * S0 * (1 - S0)], t = [0], As = [A], Ss = [S]; let end = null;
  for (let i = 1; i <= T / dt; i++) {
    const k1 = f(A, S), k2 = f(A + (dt / 2) * k1[0], S + (dt / 2) * k1[1]), k3 = f(A + (dt / 2) * k2[0], S + (dt / 2) * k2[1]), k4 = f(A + dt * k3[0], S + dt * k3[1]);
    const dA = (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); if (A + dA <= 0) { end = (i - 1) * dt + (dt * A) / -dA; t.push(end); As.push(0); Ss.push(S); break; }
    A += dA; S += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); if (i % keep === 0) { t.push(i * dt); As.push(A); Ss.push(S); }
  }
  return { t, A: As, S: Ss, end };
}
/** Resting point, and eigenvalues re ± i·im (im null when they are real). */
export function rest(p) {
  const A = 2 * p.b, S = p.a / (p.c * A * (1 - A / p.h)), a11 = p.c * S * (1 - (2 * A) / p.h), a12 = p.c * A * (1 - A / p.h), a21 = (-p.r / (2 * p.b)) * S * (1 - S), D = a11 * a11 / 4 + a12 * a21;
  return { A, S, re: a11 / 2, im: D < 0 ? Math.sqrt(-D) : null };
}

/* ── 7.5 frontier model on a grid: our own code, from the rules of Turchin 2003 as published by Smaldino 2020 ── */
export const FRONTIER = { n: 21, grow: 0.2, decay: 0.1, edge: 0.1, floor: 0.003, start: 0.01 };
/** A run that is computed step by step: call step() to add one map. Es holds the polity number of every cell (0 = none), Ss its solidarity. */
export function frontier(h, seed, rng, P = FRONTIER) {
  const { n } = P, M = n * n, r = rng(seed), E = new Uint16Array(M), S = new Float32Array(M).fill(P.start); let top = 1; for (const c of [0, 1, n, n + 1]) E[c] = 1;
  const Es = [E.slice()], Ss = [S.slice()], falls = [], order = Array.from({ length: M }, (_, i) => i), dirs = [0, 1, 2, 3], shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } };
  const pow = new Float64Array(M);
  const step = () => {
    const t = Es.length, X = S.slice();
    for (let i = 0; i < M; i++) {
      const x = i % n, y = (i / n) | 0; let border = false;
      for (let dy = -1; dy < 2 && !border; dy++) for (let dx = -1; dx < 2; dx++) { const u = x + dx, w = y + dy; if (u >= 0 && w >= 0 && u < n && w < n && E[w * n + u] !== E[i]) { border = true; break; } }
      S[i] = border ? X[i] + P.grow * X[i] * (1 - X[i]) : X[i] * (1 - P.decay);
    }
    const st = stats(E, S, n); for (let i = 0; i < M; i++) { const e = E[i], q = e && st.get(e); pow[i] = !e ? S[i] : q.size * q.S * (q.size > 1 ? Math.exp(-Math.hypot((i % n) - q.x, ((i / n) | 0) - q.y) / h) : 1); }
    shuffle(order);
    for (const i of order) {
      const e = E[i], s = S[i], x = i % n, y = (i / n) | 0; let made = 0; shuffle(dirs);
      for (const d of dirs) {
        const u = x + (d === 0) - (d === 1), w = y + (d === 2) - (d === 3); if (u < 0 || w < 0 || u >= n || w >= n) continue; const j = w * n + u;
        if ((E[j] === 0 || E[j] !== e) && pow[i] - pow[j] > P.edge) { if (!e) { made ||= ++top; E[i] = made; E[j] = made; } else E[j] = e; S[j] = (S[j] + s) / 2; }
      }
    }
    for (const [e, q] of stats(E, S, n)) if (q.size > 1 && q.S < P.floor) { falls.push({ e, t, size: q.size }); for (let i = 0; i < M; i++) if (E[i] === e) E[i] = 0; }
    Es.push(E.slice()); Ss.push(S.slice());
  };
  return { n, Es, Ss, falls, step };
}
/** Size, mean solidarity and centre of every polity on a map. */
export function stats(E, S, n) {
  const m = new Map(); for (let i = 0; i < E.length; i++) { const e = E[i]; if (!e) continue; let q = m.get(e); if (!q) m.set(e, (q = { size: 0, S: 0, x: 0, y: 0 })); q.size++; q.S += S[i]; q.x += i % n; q.y += (i / n) | 0; }
  for (const q of m.values()) { q.S /= q.size; q.x /= q.size; q.y /= q.size; } return m;
}
/** Fixed decimals with a real minus sign. */
export const fix = (x, d = 2) => x.toFixed(d).replace('-', '−');
