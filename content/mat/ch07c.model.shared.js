// Models for MAT 7.9 to 7.11. No drawing here; every function can be run without a browser.
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
/** Straight-line reading of a table [[x, y], …] with rising x; the end values beyond it. */
export const interp = (tab, x) => { if (x <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, p] = tab[i - 1], [b, q] = tab[i]; return p + ((q - p) * (x - a)) / (b - a || 1); } return tab[tab.length - 1][1]; };

/* ── 7.9: a wire bent while martensitic ── */
/** Wire radius in mm, length shown in mm, and the most strain (%) that heating can take back. The last is assumed, from "6 to 8 percent" in NASA SP-5110. */
export const WIRE = { r: 0.25, length: 12, limit: 7 };
/** Strain (%) that stays when a fibre pulled cold to `e` is let go, from the measured pull. `pull` is the loading branch; `out` the measured return. */
export function letGo(pull, e) { const top = pull.reduce((i, p, k) => (p[0] > pull[i][0] ? k : i), 0), load = pull.slice(0, top + 1), back = pull[top][0] - pull[pull.length - 1][0], stiff = pull[top][1] / back, a = Math.abs(e), elastic = Math.min(a, a >= pull[top][0] ? back : interp(load, a) / stiff); return Math.sign(e) * (a - elastic); }
/** Strain (%) left after heating that returns the share `back` of the martensite. What lies beyond `limit` is slip and stays. */
export const heated = (rest, back, limit = WIRE.limit) => { const a = Math.abs(rest), slip = Math.max(0, a - limit); return Math.sign(rest) * (slip + (a - slip) * (1 - back)); };
/** A round wire free of bending moment: the surface strain (%) that matches the locked-in strain `stay(y)` of its fibres, y in −1…1 from the axis. */
export function freeBend(stay, n = 120) { let up = 0, down = 0; for (let i = 0; i < n; i++) { const y = (i + 0.5) / n, w = Math.sqrt(1 - y * y); up += stay(y) * y * w; down += y * y * w; } return up / down; }
/** Points of a wire of length L whose curvature (1/mm) along it is `kappa(s)`. */
export function wireShape(kappa, L = WIRE.length, n = 160) { let x = 0, y = 0, a = 0; const pts = [[0, 0, 0]], h = L / n; for (let i = 0; i < n; i++) { const k = kappa((i + 0.5) * h); x += h * Math.cos(a + (k * h) / 2); y += h * Math.sin(a + (k * h) / 2); a += k * h; pts.push([x, y, a]); } const m = Math.atan2(y, x) || 0, close = Math.hypot(x, y) < 0.05 * L, turn = close ? -a / 2 : -m; const rot = pts.map(([p, q, t]) => [p * Math.cos(turn) - q * Math.sin(turn), p * Math.sin(turn) + q * Math.cos(turn), t + turn]); const lo = [0, 1].map((j) => Math.min(...rot.map((p) => p[j]))), hi = [0, 1].map((j) => Math.max(...rot.map((p) => p[j]))); return rot.map(([p, q, t]) => [p - (lo[0] + hi[0]) / 2, q - (lo[1] + hi[1]) / 2, t]); }
/** Lines of start of the change in the stress–temperature plane, laid through the pulls at 23 and 80 °C only (stress at 4% strain). */
export const PULLS = { 23: [528, 232], 40: [604, 340], 80: [823, 599] };
const along = (j) => { const a = PULLS[23][j], b = PULLS[80][j], m = (b - a) / 57; return { slope: m, at: (T) => a + m * (T - 23), zero: 23 - a / m, when: (s) => 23 + (s - a) / m }; };
export const FORTH = along(0), BACK = along(1);
/** A loop with flat plateaus: pull to `top` % at temperature T, let go. `stay` is what remains without heating. */
export const LOOP = { stiff: 48, stiffM: 26, change: 5.6 };
export function pullLoop(T, top) {
  const up = FORTH.at(T), dn = BACK.at(T), e1 = up / (10 * LOOP.stiff), pts = [[0, 0]]; let s, e = top, share;
  if (top <= e1) { pts.push([top, top * 10 * LOOP.stiff]); return { up, dn, share: 0, stay: 0, pts: [...pts, [0, 0]] }; }
  pts.push([e1, up]); if (top <= e1 + LOOP.change) { s = up; share = (top - e1) / LOOP.change; } else { s = up + (top - e1 - LOOP.change) * 10 * LOOP.stiffM; share = 1; pts.push([e1 + LOOP.change, up]); }
  pts.push([e, s]); const E = 10 / (share / LOOP.stiffM + (1 - share) / LOOP.stiff); // elastic slope of the mixture, MPa per %
  if (dn <= 0) { const stay = e - s / E; pts.push([stay, 0]); return { up, dn, share, stay, pts }; }
  pts.push([e - (s - dn) / E, dn], [dn / (10 * LOOP.stiff), dn], [0, 0]); return { up, dn, share, stay: 0, pts };
}
/** Temperature at which a branch [[T, strain], …] passes half its change. */
export function halfway(branch) { const es = branch.map((p) => p[1]), m = (Math.min(...es) + Math.max(...es)) / 2; for (let i = 1; i < branch.length; i++) { const [a, p] = branch[i - 1], [b, q] = branch[i]; if ((p - m) * (q - m) <= 0 && p !== q) return a + ((m - p) * (b - a)) / (q - p); } return NaN; }

/* ── 7.10: ripening in scaled units; radii start with mean 1 ── */
const erfinv = (y) => { let lo = -6, hi = 6; const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)), r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - r : r - 1; }; for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (erf(m) < y) lo = m; else hi = m; } return (lo + hi) / 2; };
export const START = {
  narrow: (z) => 1 + 0.08 * z,
  broad: (z) => Math.exp(0.3 * z),
  two: null,
};
/** n sorted radii with mean 1, equally spaced in probability (no luck of the draw). */
export function startRadii(kind, n) {
  const r = new Float64Array(n), q = (u) => Math.SQRT2 * erfinv(2 * u - 1);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; r[i] = kind === 'two' ? (u < 0.8 ? 0.8 * (1 + 0.06 * q(u / 0.8)) : 1.8 * (1 + 0.06 * q((u - 0.8) / 0.2))) : START[kind](q(u)); }
  let s = 0; for (const x of r) s += x; for (let i = 0; i < n; i++) r[i] *= n / s; return r;
}
/**
 * Ripening of many particles in one matrix. law 'diffusion': dR/dt = (1/Rc − 1/R)/R with Rc = <R>;
 * law 'interface': dR/dt = 1/Rc − 1/R with Rc = <R²>/<R>. Both Rc keep the total volume fixed.
 * Integrated in R³ (diffusion) or R² (interface), in which a vanishing particle is a smooth case.
 */
export function ripening(kind, law, n = 12000, step = 0.02) {
  const dif = law === 'diffusion', r0 = startRadii(kind, n), w0 = r0.map((x) => (dif ? x ** 3 : x * x)); let vol0 = 0; for (const x of r0) vol0 += x ** 3;
  const radius = dif ? Math.cbrt : Math.sqrt, snaps = [{ t: 0, w: w0, from: 0 }], log = [];
  const critical = (w, from) => { let a = 0, b = 0; for (let i = from; i < n; i++) { if (w[i] <= 0) continue; const x = radius(w[i]); a += x; b += dif ? 1 : x * x; } return dif ? a / b : b / a; };
  // d(R³)/dt = 3(R/Rc − 1); d(R²)/dt = 2(R/Rc − 1): the same form.
  const k = dif ? 3 : 2, slope = (w, rc) => (w > 0 ? k * (radius(w) / rc - 1) : -k);
  const go = (s, t1) => { const w = Float64Array.from(s.w); let { t, from } = s; const mid = new Float64Array(n);
    while (t < t1 - 1e-12) { const rc = critical(w, from), h = Math.min(t1 - t, step * rc ** (dif ? 3 : 2)); for (let i = from; i < n; i++) mid[i] = w[i] + (h / 2) * slope(w[i], rc); const rm = critical(mid, from); for (let i = from; i < n; i++) w[i] += h * slope(mid[i], rm); while (from < n - 1 && w[from] <= 0) { w[from] = 0; from++; } t += h; }
    return { t, w, from }; };
  const facts = (s) => { let a = 0, b = 0, c = 0; for (let i = s.from; i < n; i++) { const x = radius(s.w[i]); a += x; b += x * x; c += x ** 3; } const N = n - s.from, m = a / N; return { t: s.t, N, mean: m, critical: dif ? m : b / a, width: Math.sqrt(Math.max(0, b / N - m * m)) / m, top: radius(s.w[n - 1]) / m, volume: c / vol0 }; };
  let made = 0;
  return {
    n, law, kind, radius,
    /** Work until time tEnd in stages; `more()` says whether to go on. True when finished. */
    build(tEnd, more = () => true) { while (made < 60) { if (!more()) return false; const t = 0.1 * (tEnd / 0.1) ** (made / 59); snaps.push(go(snaps[snaps.length - 1], t)); log.push(facts(snaps[snaps.length - 1])); made++; } return true; },
    get log() { return log; }, get reached() { return snaps[snaps.length - 1].t; }, start: facts(snaps[0]),
    at(t) { let s = snaps[0]; for (const q of snaps) if (q.t <= t + 1e-9) s = q; const e = s.t < t - 1e-9 ? go(s, t) : s; return { ...facts(e), radii: (() => { const o = new Float64Array(n); for (let i = e.from; i < n; i++) o[i] = radius(e.w[i]); return o; })() }; },
  };
}
/** Late-time laws in the same units: <R>³ grows by 4/9 per unit time; <R>² by 32/81. */
export const LATE = { diffusion: { power: 3, slope: 4 / 9, cut: 1.5 }, interface: { power: 2, slope: 32 / 81, cut: 2.25 } };
/** The size distribution of Lifshitz, Slyozov and Wagner for x = R/<R>; for the interface law found by the same argument (critical radius = 9/8 of the mean, cut-off twice the critical). */
export function lateShape(law, x) {
  if (law === 'diffusion') return x <= 0 || x >= 1.5 ? 0 : (4 / 9) * x * x * (3 / (3 + x)) ** (7 / 3) * (1.5 / (1.5 - x)) ** (11 / 3) * Math.exp(-x / (1.5 - x));
  const c = 8 / 9, u = c * x; return u <= 0 || u >= 2 ? 0 : c * 24 * u * (2 - u) ** -5 * Math.exp((-3 * u) / (2 - u));
}
/** Radius (nm) by the rule R^m = R0^m + K t; and the typical miss for a table [[h, nm, sd], …]. */
export const coarse = (t, R0, K, m) => (R0 ** m + K * t) ** (1 / m);
export const miss = (rows, R0, K, m) => Math.sqrt(rows.reduce((s, [t, r]) => s + (coarse(t, R0, K, m) - r) ** 2, 0) / rows.length);
export function bestCoarse(rows, m) { let best = { miss: Infinity }; const top = Math.min(...rows.map((r) => r[1])) * 1.2, kMax = (Math.max(...rows.map((r) => r[1])) ** m) / 100, tryAt = (R0, K) => { if (R0 < 0 || K <= 0) return; const e = miss(rows, R0, K, m); if (e < best.miss) best = { R0, K, miss: e }; }; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 120; j++) tryAt((top * i) / 60, kMax * 10 ** (-3 * (1 - j / 120))); for (let w = 0.05; w > 1e-5; w /= 1.6) { const { R0, K } = best; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) tryAt(Math.max(0, R0 + top * w * i), K * (1 + w * j)); } return best; }

/* ── 7.11: a front that freezes at speed V into melt with gradient G. Units: µm, s, K; C in the unit of the alloy ── */
export const ALLOY = {
  scn: { D: 1270, k: 0.103, m: -2.45, gamma: 0.06525 }, // succinonitrile with acetone, mol%; Melendez & Beckermann 2012, Table 1
  alcu: { D: 3000, k: 0.14, m: -2.6, gamma: 0.24 }, // aluminium with copper, wt%; Table 1 of arXiv 2210.15123
};
/** Difference between the liquidus temperatures at the front and far away, K. */
export const freezingRange = (a, C) => (Math.abs(a.m) * C * (1 - a.k)) / a.k;
/** r = V ΔT0/(D G): above 1 the melt just ahead is below its own liquidus. */
export function pileUp(a, { V, G, C }) {
  const dT = freezingRange(a, C), len = a.D / V, r = dT / (G * len), at = (z) => ({ conc: C * (1 + ((1 - a.k) / a.k) * Math.exp(-z / len)), liquidus: -Math.abs(a.m) * C * (1 - a.k) / a.k * Math.exp(-z / len), melt: -dT + G * z, under: dT * -Math.expm1(-z / len) - G * z });
  let end = 0, most = 0, where = 0; if (r > 1) { where = len * Math.log(r); most = at(where).under; let lo = where, hi = len * r; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; if (at(q).under > 0) lo = q; else hi = q; } end = lo; }
  return { dT, len, r, at, where, most, end, vCrit: (a.D * G) / dT, gCrit: (dT * V) / a.D };
}
/**
 * Growth rate (1/s) of a ripple with wave number q (1/µm) on a flat front in steady growth (Mullins and Sekerka's problem with a
 * fixed temperature gradient: equal conductivities, no latent heat, no flow). The time change of the melt is kept.
 * Two rates can join into a complex pair; then the height goes as exp(rate·t)·cos(swing·t), with swing in 1/s.
 */
export function rippleMode(a, { V, G, C, gamma = a.gamma }, q) {
  const { D, k, m } = a, CL = C / k, Gc = (-V * (1 - k) * CL) / D, S = (1 - k) * CL, b = (G + gamma * q * q) / m - Gc;
  // S·D(p² − (V/D)p − q²) = V k Gc + b(D p − V(1 − k)), take the larger root p
  const A = S * D, B = -(S * V + b * D), E = -S * D * q * q - V * k * Gc + b * V * (1 - k), disc = B * B - 4 * A * E, r = -B / (2 * A), w = Math.sqrt(Math.abs(disc)) / (2 * A);
  if (disc < 0) return { rate: D * (r * r - w * w - (V / D) * r - q * q), swing: D * w * (2 * r - V / D) };
  const p = r + w; return { rate: D * (p * p - (V / D) * p - q * q), swing: 0 };
}
export const growthRate = (a, s, q) => rippleMode(a, s, q).rate;
/** Fastest ripple and the edges of the growing band, wavelengths in µm. */
export function ripples(a, s) {
  const lams = seq(-1.5, 6, 750, (e) => 10 ** e), w = lams.map((l) => growthRate(a, s, (2 * Math.PI) / l)); let i = 0; w.forEach((x, j) => { if (x > w[i]) i = j; });
  const f = (l) => growthRate(a, s, (2 * Math.PI) / l); let lo = lams[Math.max(0, i - 1)], hi = lams[Math.min(750, i + 1)]; for (let j = 0; j < 40; j++) { const u = lo * (hi / lo) ** 0.382, x = lo * (hi / lo) ** 0.618; if (f(u) > f(x)) hi = x; else lo = u; } const best = Math.sqrt(lo * hi), rate = f(best);
  const edge = (inside, outside) => { let p = inside, q = outside; for (let j = 0; j < 50; j++) { const c = Math.sqrt(p * q); if (f(c) > 0) p = c; else q = c; } return p; };
  return rate > 0 ? { grows: true, best, rate, short: edge(best, lams[0]), long: edge(best, 1e9) } : { grows: false, best, rate };
}
/** Speed at which the first ripple begins to grow. */
export function firstSpeed(a, { G, C }) { const v0 = pileUp(a, { V: 1, G, C }).vCrit; let lo = v0 * 0.5, hi = v0 * 8; if (!ripples(a, { V: hi, G, C }).grows) return NaN; for (let i = 0; i < 26; i++) { const c = Math.sqrt(lo * hi); if (ripples(a, { V: c, G, C }).grows) hi = c; else lo = c; } return hi; }

/** Ivantsov: Δ = P e^P E1(P). */
export function E1(x) { if (x < 1) { let s = -0.5772156649015329 - Math.log(x), t = 1; for (let i = 1; i < 40; i++) { t *= -x / i; s -= t / i; } return s; } let b = x + 1, c = 1e300, d = 1 / b, h = d; for (let i = 1; i < 100; i++) { const a = -i * i; b += 2; d = 1 / (a * d + b); c = b + a / c; h *= c * d; } return h * Math.exp(-x); }
/** Tip of a dendrite in pure succinonitrile: speed µm/s, radius µm, for an undercooling in K and a selection constant. */
export function tip(dT, sigma = 0.02) { const alpha = 1.134e5, d0 = 2.821e-3, want = dT / 23.13; let lo = 1e-9, hi = 1; for (let i = 0; i < 80; i++) { const P = Math.sqrt(lo * hi); if (P * Math.exp(P) * E1(P) < want) lo = P; else hi = P; } const P = Math.sqrt(lo * hi), R = d0 / (sigma * P); return { P, R, V: (2 * alpha * P) / R }; }

/**
 * Kobayashi's phase field for a pure melt, in scaled units. A quarter of the box is computed; mirrors give the rest.
 * heat = latent heat over the heat that would warm the cold melt to its melting point; aniso = strength of the preferred directions.
 */
export function crystal({ heat, aniso, arms, n = 100, dx = 0.03, dt = 2e-4, steps = 1000, every = 20 }) {
  const N = n + 2, size = N * N, p = new Float64Array(size), T = new Float64Array(size), gx = new Float64Array(size), gy = new Float64Array(size), e2 = new Float64Array(size), ed = new Float64Array(size), next = new Float64Array(size), Tn = new Float64Array(size), eps = 0.01, tau = 3e-4, frames = []; let done = 0, hit = false;
  for (let j = 1; j <= n; j++) for (let i = 1; i <= n; i++) if (Math.hypot(i - 0.5, j - 0.5) * dx < 0.15) p[j * N + i] = 1;
  const mirror = (f) => { for (let i = 1; i <= n; i++) { f[i] = f[N + i]; f[(n + 1) * N + i] = f[n * N + i]; f[i * N] = f[i * N + 1]; f[i * N + n + 1] = f[i * N + n]; } f[0] = f[N + 1]; f[n + 1] = f[N + n]; f[(n + 1) * N] = f[n * N + 1]; f[size - 1] = f[n * N + n]; };
  /** Where the solid ends along a ray from the centre, by straight reading between cells. */
  const reach = (deg) => { const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), val = (r) => { const x = clamp((r * c) / dx + 0.5, 0, n), y = clamp((r * s) / dx + 0.5, 0, n), i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, q = j * N + i; return (1 - b) * ((1 - a) * p[q] + a * p[q + 1]) + b * ((1 - a) * p[q + N] + a * p[q + N + 1]); }; const end = (n * dx) / Math.max(c, s); for (let r = end; r > 0; r -= dx / 4) if (val(r) >= 0.5) return Math.min(end, r + dx / 8); return 0; };
  const store = () => { const P = new Uint8Array(n * n), Q = new Uint8Array(n * n); let solid = 0, warm = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (j + 1) * N + i + 1; P[j * n + i] = Math.round(255 * clamp(p[q], 0, 1)); Q[j * n + i] = Math.round(127 * clamp(T[q], 0, 2)); solid += p[q]; warm += T[q]; } frames.push({ t: done * dt, P, T: Q, along: reach(0), between: reach(180 / arms), solid: solid / n / n, warm: warm / n / n }); };
  /** Nine-point minus five-point Laplacian: takes away the leading directional error of the square grid. */
  const nine = (f, q) => (f[q + N + 1] + f[q + N - 1] + f[q - N + 1] + f[q - N - 1] - 2 * (f[q + 1] + f[q - 1] + f[q + N] + f[q - N]) + 4 * f[q]) / 6;
  const stepOnce = () => {
    for (let q = N; q < size - N; q++) { gx[q] = (p[q + 1] - p[q - 1]) / (2 * dx); gy[q] = (p[q + N] - p[q - N]) / (2 * dx); }
    for (let j = 1; j <= n; j++) for (let i = 1; i <= n; i++) { const q = j * N + i, x = gx[q], y = gy[q]; const g2 = x * x + y * y; if (g2 < 1e-10) { e2[q] = (eps * (1 + aniso)) ** 2; ed[q] = 0; continue; }
      const u = (x * x - y * y) / g2, w = (2 * x * y) / g2, c = arms === 4 ? u * u - w * w : u * (4 * u * u - 3), z = arms === 4 ? 2 * u * w : w * (3 - 4 * w * w), e = eps * (1 + aniso * c); e2[q] = e * e; ed[q] = -e * eps * aniso * arms * z; // u, w: cos 2θ and sin 2θ; c, z: cos and sin of arms·θ
    }
    mirror(e2); // the products below change sign across a mirror with gx or gy, and ed changes sign too: e·e′·p_y is even across x = 0
    for (let i = 1; i <= n; i++) { ed[i] = -ed[N + i]; ed[(n + 1) * N + i] = -ed[n * N + i]; ed[i * N] = -ed[i * N + 1]; ed[i * N + n + 1] = -ed[i * N + n]; gx[i] = gx[N + i]; gx[(n + 1) * N + i] = gx[n * N + i]; gy[i] = -gy[N + i]; gy[(n + 1) * N + i] = -gy[n * N + i]; gy[i * N] = gy[i * N + 1]; gy[i * N + n + 1] = gy[i * N + n]; gx[i * N] = -gx[i * N + 1]; gx[i * N + n + 1] = -gx[i * N + n]; }
    const h2 = dx * dx;
    for (let j = 1; j <= n; j++) for (let i = 1; i <= n; i++) { const q = j * N + i, u = p[q], c = e2[q];
      const div = ((e2[q + 1] + c) * (p[q + 1] - u) - (c + e2[q - 1]) * (u - p[q - 1]) + (e2[q + N] + c) * (p[q + N] - u) - (c + e2[q - N]) * (u - p[q - N])) / (2 * h2) + (c * nine(p, q)) / h2;
      const turn = (-(ed[q + 1] * gy[q + 1] - ed[q - 1] * gy[q - 1]) + (ed[q + N] * gx[q + N] - ed[q - N] * gx[q - N])) / (2 * dx), w = u * (1 - u), dp = (dt / tau) * (div + turn + (Math.abs(w) < 1e-12 ? 0 : w * (u - 0.5 + (0.9 / Math.PI) * Math.atan(10 * (1 - T[q])))));
      next[q] = u + dp; const lap = (T[q + 1] + T[q - 1] + T[q + N] + T[q - N] - 4 * T[q] + nine(T, q)) / h2; Tn[q] = T[q] + dt * lap + heat * dp; }
    p.set(next); T.set(Tn); mirror(p); mirror(T); done++;
  };
  mirror(p); mirror(T); store();
  return { frames, n, dx, get ready() { return hit || done >= steps; }, build(more = () => true) { while (!hit && done < steps) { if (!more()) return false; stepOnce(); if (done % every === 0) { store(); if (frames[frames.length - 1].along > (n - 7) * dx || frames[frames.length - 1].between * Math.cos(Math.PI / arms) > (n - 7) * dx) hit = true; } } return true; } };
}
