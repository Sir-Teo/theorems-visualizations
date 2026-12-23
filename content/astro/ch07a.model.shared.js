// Models for ASTRO 7.1–7.4 (Jeans waves, collapse, the stellar mass function, disks). No drawing here.
export const G = 6.6743e-8, KB = 1.380649e-16, MH = 1.6735575e-24, MSUN = 1.98847e33, RSUN = 6.957e10, PC = 3.0856776e18, AU = 1.495978707e13, YEAR = 3.15576e7; // CGS
export const MU = 2.33, PER_H2 = 2.8; // gas mass per particle, and per H₂ molecule, in hydrogen masses

/* ── 7.1 ── */
/** Sound speed (cm/s) at temperature T (K) and gas density (g/cm³) for n hydrogen molecules per cm³. */
export const sound = (T) => Math.sqrt((KB * T) / (MU * MH));
export const density = (n) => PER_H2 * MH * n;
export const jeansLength = (T, n) => Math.sqrt((Math.PI * sound(T) ** 2) / (G * density(n)));
export const freeFall = (rho) => Math.sqrt((3 * Math.PI) / (32 * G * rho));
/** Growth rate of a wave of length λ divided by √(4πGρ): positive if it grows, negative frequency if it oscillates, x = λ/λ_J. */
export const waveRate = (x) => { const w = 1 - 1 / (x * x); return w >= 0 ? Math.sqrt(w) : -Math.sqrt(-w); };
/** Bonnor–Ebert mass (g): the largest ball of even temperature that pressure can hold, for the density at its edge. */
export const bonnorEbert = (T, rho) => (1.18 * sound(T) ** 3) / (G ** 1.5 * Math.sqrt(rho));
/** Four masses that go by the name of "Jeans mass" (g). */
export function masses(T, n) { const l = jeansLength(T, n), r = density(n); return { cube: r * l ** 3, ball: (Math.PI / 6) * r * l ** 3, half: (r * l ** 3) / 8, edge: bonnorEbert(T, r) }; }

/**
 * Gas that moves in one direction only: the full equations, not the small-wave law. Units: ρ₀ = c_s = 4πGρ₀ = 1, so λ_J = 2π.
 * Each cell keeps its gas. In flat layers the pull on a gas sheet, after the even background is left out, is exactly its displacement ξ.
 * map: density per time row and place, averaged over each bin so that no gas is lost.
 * waves: [[number of waves in the box, height, phase], …]; size: box length in Jeans lengths; end: longest time.
 */
export function layers({ size, waves, end, N = 200, stop = 20, rows = 120, bins = 200 }) {
  const L = 2 * Math.PI * size, h = L / N, x = new Float64Array(N), u = new Float64Array(N), a = new Float64Array(N), d = new Float64Array(N), P = new Float64Array(N);
  for (let i = 0; i < N; i++) for (const [k, A, f] of waves) { const q = (2 * Math.PI * k) / L; x[i] -= (A / q) * Math.sin(q * i * h + f); }
  const push = () => { let top = 0; for (let i = 0; i < N; i++) { const j = i + 1 < N ? i + 1 : 0, r = 1 / (1 + (x[j] - x[i]) / h), v = u[j] - u[i]; d[i] = r; if (r > top) top = r; P[i] = r * (1 + (v < 0 ? 2 * v * v - 0.1 * v : 0)); } for (let i = 0; i < N; i++) a[i] = x[i] - (P[i] - P[i ? i - 1 : N - 1]) / h; return top; };
  const map = [], times = [], tops = [], amp = [], every = end / rows; let t = 0, top = push(), next = 0, ended = false;
  const save = () => { const row = new Float32Array(bins), at = (j) => j * h + x[j % N], base = at(0); let i = 0, before = 0; for (let b = 0; b <= bins; b++) { const y = base + (b * L) / bins; while (i < N - 1 && at(i + 1) <= y) i++; const gas = b === bins ? L : i * h + ((y - at(i)) / (at(i + 1) - at(i))) * h; if (b) row[b - 1] = ((gas - before) * bins) / L; before = gas; } const turn = (base / L) * bins, out = new Float32Array(bins), k0 = Math.floor(turn), g = turn - k0; for (let b = 0; b < bins; b++) { const q = ((b - k0) % bins + 2 * bins) % bins; out[b] = (1 - g) * row[q] + g * row[(q + bins - 1) % bins]; } map.push(out); times.push(t); tops.push(top); amp.push(waves.map(([k, , f]) => { let s = 0; const q = (2 * Math.PI * k) / L; for (let j = 0; j < N; j++) s -= x[j] * Math.sin(q * j * h + f); return (2 * q * s) / N; })); };
  while (true) { if (t >= next - 1e-12) { save(); next += every; if (map.length > rows) break; } if (top > stop) { ended = true; save(); break; } const dt = Math.min((0.35 * h) / top, next - t, 0.05); for (let i = 0; i < N; i++) { u[i] += 0.5 * dt * a[i]; x[i] += dt * u[i]; } t += dt; top = push(); for (let i = 0; i < N; i++) u[i] += 0.5 * dt * a[i]; }
  return { map, times, tops, amp, end: times.at(-1), ended, size };
}
/** Rate² of wave j read from a run while every crest is still low: least squares of A″ = r A. */
export function measuredRate(run, j = 0, low = 1.25) { let top = 0, bottom = 0; for (let i = 1; i < run.times.length - 1; i++) { const h = run.times[i] - run.times[i - 1], k = run.times[i + 1] - run.times[i]; if (run.tops[i + 1] > low || Math.abs(h - k) > 1e-6 * h) break; const A = run.amp.map((q) => q[j]), c = (A[i + 1] - 2 * A[i] + A[i - 1]) / h ** 2; const g = A[i]; top += c * g; bottom += g * g; } if (!bottom) return NaN; const r = top / bottom, h = run.times[1]; return r > 0 ? (2 / h) * Math.asinh((h * Math.sqrt(r)) / 2) : -(2 / h) * Math.asin(Math.min(1, (h * Math.sqrt(-r)) / 2)); }

/* ── 7.2 ── */
/** r/r₀ of a shell that falls without pressure, at time s in units of its own fall time. */
export function fallen(s) { if (s <= 0) return 1; if (s >= 1) return 0; let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (m + 0.5 * Math.sin(2 * m) < (s * Math.PI) / 2) lo = m; else hi = m; } return Math.cos((lo + hi) / 2) ** 2; }
/** Fall time of the shell that starts at x = r₀/R, over that of the outermost shell, for ρ ∝ r^−a. */
export const arrival = (x, a) => x ** (a / 2);
/** Larson's test cloud: R̄T = 3.36·10⁷ T erg/g, 1 solar mass, 1.63·10¹⁷ cm, wall that does not move. */
export const LARSON = { M: MSUN, R: 1.63e17, gas: 3.36e7, rho: MSUN / ((4 / 3) * Math.PI * 1.63e17 ** 3) };
/** Collapse of an even ball with pressure at constant temperature, wall fixed. Units G = M = R = 1. b = c_s²R/(GM). Stops at density ratio `stop`, or at time end (units of the free-fall time). */
export function ballRun(b, { N = 90, stop = 9e5, end = 3, rows = 160 } = {}) {
  const m = new Float64Array(N + 1), r = new Float64Array(N + 1), u = new Float64Array(N + 1), a = new Float64Array(N + 1), P = new Float64Array(N + 1), d = new Float64Array(N), tff = Math.PI / (2 * Math.SQRT2), rho0 = 3 / (4 * Math.PI);
  for (let i = 0; i <= N; i++) { const s = i / N; m[i] = s ** 3; r[i] = Math.cbrt(m[i]); }
  let top = 1, dt = 0;
  const push = () => { top = 0; dt = 1; for (let i = 0; i < N; i++) { const V = (4 / 3) * Math.PI * (r[i + 1] ** 3 - r[i] ** 3), rho = (m[i + 1] - m[i]) / V, v = u[i + 1] - u[i]; d[i] = rho / rho0; if (d[i] > top) top = d[i]; P[i] = rho * (b + (v < 0 ? 2 * v * v : 0)); dt = Math.min(dt, (0.3 * (r[i + 1] - r[i])) / (Math.sqrt(b) + 1e-9 + 2 * Math.abs(v)), 0.03 / Math.sqrt(rho)); } for (let i = 1; i < N; i++) a[i] = -m[i] / r[i] ** 2 - (4 * Math.PI * r[i] ** 2 * (P[i] - P[i - 1])) / (0.5 * (m[i + 1] - m[i - 1])); a[N] = b > 0 ? 0 : -1 / r[N] ** 2; };
  push(); const out = { t: [], r: [], d: [], m, tops: [] }; let t = 0, next = 0, seen = 1; const T = end * tff;
  const save = () => { out.t.push(t / tff); out.r.push(Float32Array.from(r)); out.d.push(Float32Array.from(d)); out.tops.push(d[0]); };
  for (let n = 0; n < 4e4; n++) { if (t >= next - 1e-12 || top > seen * 1.6) { save(); seen = Math.max(seen, top); while (next <= t + 1e-12) next += T / rows; } if (top >= stop || t >= T) { if (out.t.at(-1) !== t / tff) save(); break; } const h = Math.min(dt, next - t); for (let i = 1; i <= N; i++) { u[i] += 0.5 * h * a[i]; r[i] += h * u[i]; } t += h; push(); for (let i = 1; i <= N; i++) u[i] += 0.5 * h * a[i]; }
  out.collapsed = top >= stop; out.end = out.t.at(-1); return out;
}
/** Shu's inside-out collapse of a settled cloud ρ = c²/(2πGr²): table [x, α, −v, m] from the front x = 1 inwards, x = r/(ct). */
export const SHU = (() => {
  const e = 0.02, b = -0.5; let x = 1 - e, v = -e + b * e * e, al = 2 + 2 * e + 2 * e * e; const F = (X, V, A) => { const s = X - V, q = s * s - 1; return [((A * s - 2 / X) * s) / q, (A * (A - (2 / X) * s) * s) / q]; }, rows = [[1, 2, 0, 2]]; const push = () => rows.push([x, al, -v, x * x * al * (x - v)]); push();
  while (x > 0.0021) { const h = -Math.min(0.0025, 0.02 * x, 0.02 * (1 - x)), k1 = F(x, v, al), k2 = F(x + h / 2, v + (h / 2) * k1[0], al + (h / 2) * k1[1]), k3 = F(x + h / 2, v + (h / 2) * k2[0], al + (h / 2) * k2[1]), k4 = F(x + h, v + h * k3[0], al + h * k3[1]); v += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); al += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); x += h; push(); }
  return rows;
})();
/** Values of Shu's table at x (columns 1 α, 2 −v, 3 m); outside the front the cloud is at rest. */
export function shuAt(x) { if (x >= 1) return [x, 2 / (x * x), 0, 2 * x]; let lo = 0, hi = SHU.length - 1; if (x <= SHU[hi][0]) { const z = SHU[hi], q = z[0] / x; return [x, z[1] * q ** 1.5, z[2] * Math.sqrt(q), z[3]]; } while (hi - lo > 1) { const m = (lo + hi) >> 1; if (SHU[m][0] > x) lo = m; else hi = m; } const A = SHU[lo], B = SHU[hi], f = (A[0] - x) / (A[0] - B[0]); return A.map((q, i) => q + f * (B[i] - q)); }
export const SHU_RATE = 0.9755; // mass reaching the centre per time, in c_s³/G
/** Radius of a shell of Shu's cloud that starts at r₀, at time t: units c_s = 1. Zero once it has reached the centre. */
export function shuShell(r0, t) { if (t <= r0) return r0; const m = (2 * r0) / t; if (m <= SHU_RATE) return 0; let lo = 0, hi = SHU.length - 1; if (m <= SHU[hi][3]) return 0; while (hi - lo > 1) { const k = (lo + hi) >> 1; if (SHU[k][3] > m) lo = k; else hi = k; } const f = (SHU[lo][3] - m) / (SHU[lo][3] - SHU[hi][3]); return t * (SHU[lo][0] + f * (SHU[hi][0] - SHU[lo][0])); }
/** Share of the gas turned into stars after s free-fall times, if each one turns the share e of what is left. */
export const starShare = (e, s) => 1 - Math.exp(-e * s);

/* ── 7.3 ── */
/** Temperature (K) of the squeezed gas. law: 'steady' (10 K) or 'larson' (Larson 2005); above rhoOp it rises as ρ^g. */
export function gasTemperature(rho, { law = 'steady', rhoOp = 1e-13, g = 2 / 3 } = {}) { const base = (r) => (law === 'steady' ? 10 : 4.4 * (r / 1e-18) ** (r < 1e-18 ? -0.27 : 0.07)); return rho <= rhoOp ? base(rho) : base(rhoOp) * (rho / rhoOp) ** g; }
export const criticalMass = (rho, o) => bonnorEbert(gasTemperature(rho, o), rho) / MSUN;
/** Halving a cloud of `mass` suns as long as each half still holds a critical mass, while the density climbs from 1e-20 to rho. */
export function cascade(rho, o, mass = 1) { let least = Infinity, at = 1e-20; const n = 240; for (let i = 0; i <= n; i++) { const r = 1e-20 * (rho / 1e-20) ** (i / n), m = criticalMass(r, o); if (m < least) { least = m; at = r; } } if (o.rhoOp < rho) { const m = criticalMass(o.rhoOp, o); if (m < least) { least = m; at = o.rhoOp; } } const k = Math.max(0, Math.floor(Math.log2(mass / least) + 1e-9)); return { least, at, k, n: 2 ** k, piece: mass / 2 ** k, now: criticalMass(rho, o) }; }

/** Mass laws: number of stars per unit of mass, m in solar masses, any scale. */
export const chabrier = (m) => (m <= 1 ? 0.158 * Math.exp(-((Math.log10(m / 0.079)) ** 2) / (2 * 0.69 ** 2)) : 0.0443 * m ** -1.3) / (m * Math.LN10);
export const broken = (edges, slopes) => { const c = [1]; for (let i = 1; i < slopes.length; i++) c.push(c[i - 1] * edges[i - 1] ** (slopes[i] - slopes[i - 1])); return (m) => { let i = 0; while (i < edges.length && m > edges[i]) i++; return c[i] * m ** -slopes[i]; }; };
export const LAWS = { salpeter: (m) => m ** -2.35, kroupa: broken([0.08, 0.5], [0.3, 1.3, 2.3]), chabrier };
/** Integral of f(m)·m^p from a to b, even steps in log m. */
export function integral(f, a, b, p = 0, n = 200) { const h = Math.log(b / a) / n; let s = 0; for (let i = 0; i < n; i++) { const m = a * Math.exp((i + 0.5) * h); s += f(m) * m ** (p + 1); } return s * h; }
/** Counts expected per bin, scaled so that the law gives `count` stars between a and b. */
export function expected(f, bins, [a, b, count] = [0.5, 1, 589.6]) { const k = count / integral(f, a, b); return bins.map(([lo, hi]) => k * integral(f, lo, hi, 0, 40)); }

/** Inverse table for drawing stars from a law between a and b. */
export function sampler(f, a, b, n = 2000) { const c = [0], h = Math.log(b / a) / n; for (let i = 0; i < n; i++) { const m = a * Math.exp((i + 0.5) * h); c.push(c[i] + f(m) * m * h); } const total = c[n]; return (u) => { const q = u * total; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= q) lo = m; else hi = m; } return a * Math.exp((lo + (q - c[lo]) / (c[lo + 1] - c[lo])) * h); }; }
/** Best slope α of m^−α between 1 and `top`, from the mean of ln m (maximum likelihood), with its standard error. */
export function fitSlope(meanLog, n, top = 50) { const L = Math.log(top), mean = (g) => (Math.abs(g * L) < 1e-6 ? L / 2 : 1 / g - L / (Math.exp(g * L) - 1)), v = (g) => (Math.abs(g * L) < 1e-3 ? L * L / 12 : 1 / (g * g) - (L * L * Math.exp(g * L)) / (Math.exp(g * L) - 1) ** 2); let lo = -8, hi = 60; for (let i = 0; i < 60; i++) { const g = (lo + hi) / 2; if (mean(g) > meanLog) lo = g; else hi = g; } const g = (lo + hi) / 2; return { slope: g + 1, error: 1 / Math.sqrt(n * v(g)) }; }

/* ── 7.4 ── */
/** Circular orbit (au) of gas with j (cm²/s) around M suns, and closest approach of a parcel that fell from rest far away: half of it. */
export const circular = (j, M = 1) => (j * j) / (G * M * MSUN) / AU;
/** Most angular momentum per gram a star can hold before gas at its equator orbits (cm²/s). */
export const breakUp = (M = 1, R = 1) => Math.sqrt(G * M * MSUN * R * RSUN);
/** A parcel of an even, evenly turning ball, started at radius s·R and angle q from the axis. Lengths in R, time in free-fall times.
 *  It moves on a Kepler ellipse about the gas inside its shell. Returns [distance from axis, height, landed]. land: where it meets the plane; rest: the circular orbit for its own spin. */
export function parcel(s, q, beta, t) {
  const p = 3 * beta * Math.sin(q) ** 2, rest = s * p * Math.sin(q) ** 2, e = 1 - p; const c = Math.sqrt(p / (1 + e));
  const u90 = p > 0 ? 2 * Math.atan(Math.tan(Math.PI / 4) * Math.sqrt((1 + e) / (1 - e)) ** -1 * ((1 + e) / (1 - e))) : Math.PI; // eccentric angle from the far point at a true angle of 90°
  const n = (1 + e) ** 1.5, W = t * (Math.PI / (2 * Math.SQRT2)) * n, land = p > 0 ? (u90 + e * Math.sin(u90)) / (n * (Math.PI / (2 * Math.SQRT2))) : 1; if (t >= land) return { x: rest, z: 0, landed: true, rest: rest, meet: s * p, land };
  let u = Math.min(W / (1 + e), Math.PI); let lo = 0, hi = Math.PI; for (let i = 0; i < 40; i++) { if (u + e * Math.sin(u) < W) lo = u; else hi = u; const nu = u - (u + e * Math.sin(u) - W) / (1 + e * Math.cos(u) || 1e-9); u = nu > lo && nu < hi ? nu : (lo + hi) / 2; }
  const r = (s * (1 + e * Math.cos(u))) / (1 + e), f = 2 * Math.atan(Math.sqrt((1 - e) / (1 + e)) * Math.tan(u / 2)); void c;
  return { x: r * Math.sqrt(Math.cos(f) ** 2 * Math.sin(q) ** 2 + Math.sin(f) ** 2), z: r * Math.cos(f) * Math.cos(q), landed: false, rest, meet: s * p, land };
}
/** Share of the ball that settles inside radius y (in units of the disk's rim 3βR), and the share whose fall would pass closer than y (in the same unit). */
export const settled = (y) => { let s = 0; const n = 2000; for (let i = 0; i < n; i++) { const c = (i + 0.5) / n, w = 1 - c * c; s += Math.min(1, (y / (w * w)) ** 3); } return s / n; };
export const passes = (y) => { if (y >= 0.5) return 1; const w = 2 * y, c0 = Math.sqrt(1 - w); let s = 0; const n = 2000; for (let i = 0; i < n; i++) { const c = (c0 * (i + 0.5)) / n; s += (w / (1 - c * c)) ** 3; } return 1 - c0 + (c0 * s) / n; };

/** I_ν(z)·e^−z for ν = 1/4. */
export function bessel14(z) { if (z > 25) { let t = 1, s = 1; for (let k = 1; k < 8; k++) { t *= -(4 * 0.0625 - (2 * k - 1) ** 2) / (k * 8 * z); s += t; } return s / Math.sqrt(2 * Math.PI * z); } let t = (z / 2) ** 0.25 / 0.9064024770554771, s = t; for (let k = 1; k < 200; k++) { t *= (z * z) / 4 / (k * (k + 0.25)); s += t; if (t < 1e-17 * s) break; } return s * Math.exp(-z); }
/** Surface density (total mass 1, start radius 1) of the spreading ring with constant viscosity; T = 12νt/R₀². */
export const ringExact = (x, T) => (1 / (Math.PI * T)) * x ** -0.25 * Math.exp(-((1 - x) ** 2) / T) * bessel14((2 * x) / T);
/** The same ring computed step by step: rings that rub on their neighbours. Counts what reaches the star. */
export function ringRun({ N = 260, out = 14, inner = 1e-4, from = 0.02, to = 2, frames = 80, steps = 6 } = {}) {
  const s0 = Math.sqrt(inner), s1 = Math.sqrt(out), e = Array.from({ length: N + 1 }, (_, i) => (s0 + ((s1 - s0) * i) / N) ** 2), x = Array.from({ length: N }, (_, i) => ((Math.sqrt(e[i]) + Math.sqrt(e[i + 1])) / 2) ** 2), A = x.map((_, i) => Math.PI * (e[i + 1] ** 2 - e[i] ** 2)); let S = Float64Array.from(x, (q) => ringExact(q, from)); const total = S.reduce((a, q, i) => a + q * A[i], 0); S = S.map((q) => q / total);
  const g = new Float64Array(N + 1); for (let i = 1; i < N; i++) g[i] = ((Math.PI / 2) * Math.sqrt(e[i])) / (x[i] - x[i - 1]); g[0] = ((Math.PI / 2) * Math.sqrt(e[0])) / (x[0] - e[0]); // flux of mass = g·Δ(Σ√x)
  const list = [{ T: from, S: Array.from(S), star: 0, carried: 0 }], root = x.map(Math.sqrt); let star = 0, carried = 0, T = from; const ratio = (to / from) ** (1 / (frames * steps));
  for (let f = 0; f < frames; f++) { for (let k = 0; k < steps; k++) { const dt = T * (ratio - 1), c = new Float64Array(N), q = new Float64Array(N); for (let i = 0; i < N; i++) { const lo = (dt * g[i]) / A[i], hi = (dt * g[i + 1]) / A[i], b = 1 + (lo + hi) * root[i], l = i ? -lo * root[i - 1] : 0, w = b - l * (i ? c[i - 1] : 0); c[i] = i < N - 1 ? (-hi * root[i + 1]) / w : 0; q[i] = (S[i] - l * (i ? q[i - 1] : 0)) / w; } for (let i = N - 2; i >= 0; i--) q[i] -= c[i] * q[i + 1]; S = q; const F = dt * g[0] * root[0] * S[0]; star += F; carried += F * Math.sqrt(inner); T *= ratio; } list.push({ T, S: Array.from(S), star, carried }); }
  return { x, e, A, list, spin: (z) => z.S.reduce((a, q, i) => a + q * A[i] * spinOf(e[i], e[i + 1]), 0), mass: (z) => z.S.reduce((a, q, i) => a + q * A[i], 0) };
}
/** Mean √x over a ring from a to b, by area. */
export const spinOf = (a, b) => ((2 / 2.5) * (b ** 2.5 - a ** 2.5)) / (b ** 2 - a ** 2);
/** Years for one unit of T at radius R₀ (au) with ν = αh²Ωr² , h = thickness over radius. */
export const viscousYears = (R0, alpha, h, M = 1) => Math.sqrt((R0 * AU) ** 3 / (G * M * MSUN)) / (12 * alpha * h * h) / YEAR;
