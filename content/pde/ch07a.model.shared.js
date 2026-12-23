// Models for PDE 7.1–7.4: a struck membrane, harmonics on a sphere, a cooling and a sounding ball, nodal lines of a square. Plain functions, no drawing.
export const PI = Math.PI, TAU = 2 * PI, RAD = PI / 180;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function bisect(f, a, b, n = 60) { let fa = f(a); for (let i = 0; i < n; i++) { const c = (a + b) / 2, fc = f(c); if (fa * fc <= 0) b = c; else { a = c; fa = fc; } } return (a + b) / 2; }

/* ── Bessel functions ── The series in ode/ch04.shared.js loses its digits above x ≈ 25; here downward recurrence serves all orders at once. */
/** J₀(x) … J_M(x), Miller's recurrence, normalised by J₀ + 2J₂ + 2J₄ + … = 1. */
export function besselRow(x, M) {
  const out = new Float64Array(M + 1); if (x === 0) { out[0] = 1; return out; }
  const start = 2 * Math.ceil((Math.max(M, x) + 18 + 4 * Math.cbrt(Math.max(M, x))) / 2); let up = 0, now = 1e-30, sum = 0;
  for (let k = start; k > 0; k--) { const down = ((2 * k) / x) * now - up; up = now; now = down; if (k - 1 <= M) out[k - 1] = now; if ((k - 1) % 2 === 0) sum += k === 1 ? now : 2 * now; if (Math.abs(now) > 1e200) { up *= 1e-200; now *= 1e-200; sum *= 1e-200; for (let q = k - 1; q <= M; q++) out[q] *= 1e-200; } }
  return out.map((y) => y / sum);
}
export const J = (m, x) => besselRow(x, m)[m];
const STEP = 0.02; let table = null;
/** Table of J_m on a grid, for quick reading by interpolation (error below 1e-4). */
function besselTable(top = 80, M = 80) { if (table) return table; const n = Math.round(top / STEP) + 2, T = Array.from({ length: M + 2 }, () => new Float64Array(n + 1)); for (let i = 0; i <= n; i++) besselRow(i * STEP, M + 1).forEach((y, m) => { T[m][i] = y; }); return (table = T); }
export function quickJ(m, x) { const T = besselTable()[m], u = x / STEP, i = Math.floor(u); return T[i] + (u - i) * (T[i + 1] - T[i]); }

/* ── 7.1 the drum ── radius 1, wave speed 1: the angular frequency of mode (m, n) is j_mn. */
export const KMAX = 80; let allModes = null;
/** Every mode with j_mn < 80, lowest first: { m, n, j, next: J_{m+1}(j), top: largest |J_m| on [0, j] }. */
export function drumModes() {
  if (allModes) return allModes; const T = besselTable(), out = [];
  for (let m = 0; m <= KMAX; m++) { let n = 0, top = m === 0 ? 1 : 0; const t = T[m]; for (let i = Math.max(1, Math.floor((m * 0.9) / STEP)); (i + 1) * STEP <= KMAX; i++) { top = Math.max(top, Math.abs(t[i])); if (t[i] * t[i + 1] < 0) { let x = (i + t[i] / (t[i] - t[i + 1])) * STEP; for (let k = 0; k < 2; k++) { const r = besselRow(x, m + 1); x -= r[m] / ((m / x) * r[m] - r[m + 1]); } out.push({ m, n: ++n, j: x, next: besselRow(x, m + 1)[m + 1], top }); } } }
  return (allModes = out.sort((a, b) => a.j - b.j));
}
/** Share of a uniform disc of radius b that a plane wave of wave number j keeps: 2 J₁(jb)/(jb). */
export const patchFactor = (j, b) => (j * b < 1e-6 ? 1 : (2 * quickJ(1, j * b)) / (j * b));
/** A push of total momentum 1 spread evenly over a disc of radius b round distance r0 (b = 0: a point). v = coefficient of J_m(jr) cos mθ in the velocity, energy = ∫v² of the mode. */
export function strike(r0, b, K = KMAX) {
  return drumModes().filter((q) => q.j < K).map((q) => { const e = q.m ? 2 : 1, at = quickJ(q.m, q.j * r0), f = patchFactor(q.j, b), v = (e * at * f) / (PI * q.next ** 2); return { ...q, v, u: v / q.j, move: (Math.abs(v) / q.j) * q.top, energy: (e * (at * f) ** 2) / (PI * q.next ** 2) }; });
}
/** Reader for the deflection (or, with t = null, the velocity just after the push) of the whole drum: (r, angle) → value. */
export function drumField(list, t, NR = 90, NA = 180) {
  const M = Math.max(...list.map((q) => q.m)), A = Array.from({ length: M + 1 }, () => new Float64Array(NR + 1));
  for (const q of list) { const a = t === null ? q.v : q.u * Math.sin(q.j * t); if (a) for (let i = 0; i < NR; i++) A[q.m][i] += a * quickJ(q.m, (q.j * i) / NR); }
  const H = NA / 2, cos = Float64Array.from({ length: NA }, (_, k) => Math.cos((TAU * k) / NA)), G = new Float64Array((NR + 1) * (H + 1));
  for (let i = 0; i <= NR; i++) for (let k = 0; k <= H; k++) { let s = 0; for (let m = 0; m <= M; m++) s += A[m][i] * cos[(m * k) % NA]; G[i * (H + 1) + k] = s; }
  return (r, angle) => { const x = Math.min(r, 1) * NR, y = (Math.abs(angle) / PI) * H, i = Math.min(NR - 1, Math.floor(x)), k = Math.min(H - 1, Math.floor(y)), p = x - i, q = y - k, w = H + 1; return (1 - p) * ((1 - q) * G[i * w + k] + q * G[i * w + k + 1]) + p * ((1 - q) * G[(i + 1) * w + k] + q * G[(i + 1) * w + k + 1]); };
}
/** Velocity just after the push along the diameter through the struck place, from the modes in the list. */
export function cut(list, n = 400) { return Array.from({ length: n + 1 }, (_, i) => { const x = -1 + (2 * i) / n, r = Math.abs(x); let s = 0; for (const q of list) s += q.v * quickJ(q.m, q.j * r) * (x < 0 && q.m % 2 ? -1 : 1); return [x, s]; }); }
/** Running energy sum against the wave number: one point after each mode. */
export function energyCurve(list) { let s = 0; return list.map((q) => [q.j, (s += q.energy)]); }

/** Extra mass of still, incompressible air on both sides of a mode in a rigid wall, as a multiple of 2ρa per unit area (vacuum mode shape). */
export function airMass(m, n) {
  const q = drumModes().find((o) => o.m === m && o.n === n), h = STEP / 2; let s = 0;
  for (let i = 1; i * h < 79; i++) { const x = i * h, d = q.j * q.j - x * x, H = Math.abs(x - q.j) < 0.004 ? (q.next * q.next) / 2 : (q.j * q.next * quickJ(m, x)) / d; s += H * H * h; }
  return s / (q.next ** 2 / 2);
}
/** Frequencies relative to (0,1) when air loads the membrane; x = 2ρa/σ. */
export function airRatios(modes, x) { const one = (m, n) => drumModes().find((o) => o.m === m && o.n === n).j / Math.sqrt(1 + x * mass(m, n)); const base = one(0, 1); return modes.map(([m, n]) => one(m, n) / base); }
const masses = new Map(), mass = (m, n) => { const k = `${m},${n}`; if (!masses.has(k)) masses.set(k, airMass(m, n)); return masses.get(k); };

/* ── 7.2 harmonics ── real, 4π-normalised (mean square 1 over the sphere), no factor (−1)^m; x = sin(latitude). */
export const at = (l, m) => (l * (l + 1)) / 2 + m;
/** All P̄_lm(x) for l ≤ L in triangular order. */
export function legendreAll(L, x) {
  const P = new Float64Array(at(L, L) + 1), u = Math.sqrt(Math.max(0, 1 - x * x)); P[0] = 1;
  for (let m = 1; m <= L; m++) P[at(m, m)] = u * Math.sqrt(m > 1 ? (2 * m + 1) / (2 * m) : 3) * P[at(m - 1, m - 1)];
  for (let m = 0; m < L; m++) { P[at(m + 1, m)] = Math.sqrt(2 * m + 3) * x * P[at(m, m)]; for (let l = m + 2; l <= L; l++) { const d = (l - m) * (l + m); P[at(l, m)] = Math.sqrt(((2 * l + 1) * (2 * l - 1)) / d) * x * P[at(l - 1, m)] - Math.sqrt(((2 * l + 1) * (l + m - 1) * (l - m - 1)) / ((2 * l - 3) * d)) * P[at(l - 2, m)]; } }
  return P;
}
/** Sum of the harmonics of degrees lo…hi at one latitude, for longitudes given in degrees. */
export function alongParallel(C, S, lo, hi, lat, lons) {
  const P = legendreAll(hi, Math.sin(lat * RAD)), a = new Float64Array(hi + 1), b = new Float64Array(hi + 1);
  for (let l = lo; l <= hi; l++) for (let m = 0; m <= l; m++) { a[m] += C[at(l, m)] * P[at(l, m)]; b[m] += S[at(l, m)] * P[at(l, m)]; }
  return Float64Array.from(lons, (lon) => { const c1 = Math.cos(lon * RAD), s1 = Math.sin(lon * RAD); let c = 1, s = 0, z = 0; for (let m = 0; m <= hi; m++) { z += a[m] * c + b[m] * s; [c, s] = [c * c1 - s * s1, s * c1 + c * s1]; } return z; });
}
/** The same on a grid of cells of d degrees; returns a bilinear reader (latitude, longitude in degrees). */
export function synth(C, S, lo, hi, d = 1.5) {
  const NX = 360 / d, NY = 180 / d, lons = Array.from({ length: NX }, (_, i) => -180 + i * d), rows = Array.from({ length: NY + 1 }, (_, j) => alongParallel(C, S, lo, hi, -90 + j * d, lons));
  return (lat, lon) => { const x = (lon + 180) / d, y = clamp((lat + 90) / d, 0, NY), j = Math.min(NY - 1, Math.floor(y)), i = Math.floor(x), p = x - i, q = y - j, a = ((i % NX) + NX) % NX, b = (a + 1) % NX; return (1 - q) * ((1 - p) * rows[j][a] + p * rows[j][b]) + q * ((1 - p) * rows[j + 1][a] + p * rows[j + 1][b]); };
}
/** Σ of the squares of the coefficients of degree l: the mean square of that degree over the sphere. */
export function degreePower(C, S, l) { let s = 0; for (let m = 0; m <= l; m++) s += C[at(l, m)] ** 2 + S[at(l, m)] ** 2; return s; }
/** Mollweide's equal-area map, half width 2√2. */
export function mollweide(lat, lon) { const f = PI * Math.sin(lat * RAD); let t = lat * RAD; if (Math.abs(lat) > 89.99) t = (Math.sign(lat) * PI) / 2; else for (let i = 0; i < 30; i++) { const d = (2 * t + Math.sin(2 * t) - f) / (2 + 2 * Math.cos(2 * t)); t -= d; if (Math.abs(d) < 1e-9) break; } return [((2 * Math.SQRT2) / 180) * lon * Math.cos(t), Math.SQRT2 * Math.sin(t)]; }
let rowY = NaN, rowLat = 0, rowCos = 0; // a map is painted row by row: the latitude is worked out once per row
export function unmollweide(x, y) { if (y !== rowY) { const s = y / Math.SQRT2, t = Math.asin(clamp(s, -1, 1)); rowY = y; rowCos = Math.abs(s) >= 1 ? 0 : Math.cos(t); rowLat = Math.asin(clamp((2 * t + Math.sin(2 * t)) / PI, -1, 1)) / RAD; } if (!rowCos) return null; const lon = (180 * x) / (2 * Math.SQRT2 * rowCos); return Math.abs(lon) > 180 ? null : [rowLat, lon]; }

/** The solution in colatitude that is smooth at the north pole, for any real degree nu ≥ 0 and order m: table of [colatitude in degrees, value], largest size 1 on the northern half.
 *  With t = ln tan(θ/2) the equation is Θ″ = (m² − ν(ν+1) sin²θ) Θ; Runge–Kutta from the pole. A whole number ν ≥ m is taken from the exact polynomial. */
export function polar(nu, m) {
  const h = 0.01, T0 = -9, n = 2350, whole = Number.isInteger(nu) && nu >= m, lam = nu * (nu + 1), w = (t) => m * m - lam / Math.cosh(t) ** 2, th = (t) => (2 * Math.atan(Math.exp(t))) / RAD, out = [];
  let y = 1, z = m; if (m === 0) { const e = Math.exp(T0) ** 2; y = 1 - lam * e; z = -2 * lam * e; } else z = m;
  for (let i = 0; i <= n; i++) {
    const t = T0 + i * h; out.push([th(t), whole ? legendreAll(nu, -Math.tanh(t))[at(nu, m)] : y]); if (whole) continue;
    const a = w(t), b = w(t + h / 2), c = w(t + h), k1 = z, l1 = a * y, k2 = z + (h / 2) * l1, l2 = b * (y + (h / 2) * k1), k3 = z + (h / 2) * l2, l3 = b * (y + (h / 2) * k2), k4 = z + h * l3, l4 = c * (y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4); z += (h / 6) * (l1 + 2 * l2 + 2 * l3 + l4);
  }
  let top = 0; for (const [q, x] of out) if (q <= 90) top = Math.max(top, Math.abs(x)); return out.map(([q, x]) => [q, x / top]);
}
export function readTable(tab, x) { let a = 0, b = tab.length - 1; if (x <= tab[0][0]) return tab[0][1]; if (x >= tab[b][0]) return tab[b][1]; while (b - a > 1) { const c = (a + b) >> 1; if (tab[c][0] <= x) a = c; else b = c; } return tab[a][1] + ((x - tab[a][0]) / (tab[b][0] - tab[a][0])) * (tab[b][1] - tab[a][1]); }
export function tableZeros(tab) { const out = []; for (let i = 1; i < tab.length; i++) { const [a, p] = tab[i - 1], [b, q] = tab[i]; if (p * q < 0) out.push(a + ((b - a) * p) / (p - q)); else if (q === 0 && b > 1 && b < 179) out.push(b); } return out; }
/** Mean over the sphere of the product of two cosine harmonics, taken only north of each latitude: [latitude, value] from the north pole down. */
export function overlap(l1, m1, l2, m2, n = 720) { const out = [[90, 0]]; let s = 0; const f = (lat) => { if (m1 !== m2) return 0; const x = Math.sin(lat * RAD), c = Math.cos(lat * RAD) * RAD; return (legendreAll(l1, x)[at(l1, m1)] * legendreAll(l2, x)[at(l2, m2)] * c) / (m1 ? 4 : 2); }, h = 180 / n; for (let i = 0; i < n; i++) { const a = 90 - i * h; s += (h / 6) * (f(a) + 4 * f(a - h / 2) + f(a - h)); out.push([a - h, s]); } return out; }

/** The part of the same running mean that comes from the places where the product is positive (the negative places give the rest). */
export function overlapPlus(l1, m1, l2, m2, n = 720) {
  let up = 0, down = 0; for (let k = 0; k < 3600; k++) { const z = Math.cos((TAU * m1 * k) / 3600) * Math.cos((TAU * m2 * k) / 3600); if (z > 0) up += z / 3600; else down -= z / 3600; }
  const f = (lat) => { const x = Math.sin(lat * RAD), z = legendreAll(l1, x)[at(l1, m1)] * legendreAll(l2, x)[at(l2, m2)]; return (z > 0 ? z * up : -z * down) * Math.cos(lat * RAD) * RAD / 2; }, h = 180 / n, out = [[90, 0]]; let s = 0, old = f(90); for (let i = 1; i <= n; i++) { const now = f(90 - i * h); s += (h / 2) * (old + now); old = now; out.push([90 - i * h, s]); } return out;
}

/* ── 7.3 the ball ── radius 1, diffusivity 1, start excess 1. */
/** Roots of α cot α = 1 − Bi, one in each interval (kπ, (k+1)π), and the coefficients of the series for an even start. */
export function ballSeries(Bi, n) { return Array.from({ length: n }, (_, k) => { const f = (a) => (1 - Bi) * Math.sin(a) - a * Math.cos(a), a = bisect(f, k * PI + 1e-9, (k + 1) * PI - 1e-12, 52), s = Math.sin(a), c = Math.cos(a); return { a, c: (2 * (s - a * c)) / (a - s * c) }; }); }
export const j0 = (x) => (Math.abs(x) < 1e-4 ? 1 - (x * x) / 6 : Math.sin(x) / x);
export const ballAt = (terms, r, t) => { let s = 0; for (const q of terms) s += q.c * j0(q.a * r) * Math.exp(-q.a * q.a * t); return s; };
/** The same ball without any series: heat passed between N shells of equal thickness, second-order implicit steps of growing length. */
export function shells(Bi, tEnd = 32, N = 80, perDecade = 90) {
  const h = 1 / N, V = Array.from({ length: N }, (_, i) => ((i + 1) ** 3 - i ** 3) * h ** 3 / 3), F = Array.from({ length: N }, (_, i) => (i ? (i * h) ** 2 / h : 0)), out = 1 / (h / 2 + 1 / Bi), g = 1 - Math.SQRT1_2;
  const rate = (u) => u.map((x, i) => ((i ? F[i] * (u[i - 1] - x) : 0) + (i < N - 1 ? F[i + 1] * (u[i + 1] - x) : -out * x)) / V[i]);
  const solve = (rhs, dt) => { const c = new Float64Array(N), d = new Float64Array(N); for (let i = 0; i < N; i++) { const lo = i ? -F[i] * dt : 0, hi = i < N - 1 ? -F[i + 1] * dt : 0, di = V[i] - lo - (i < N - 1 ? hi : -out * dt), w = di - (i ? lo * c[i - 1] : 0); c[i] = hi / w; d[i] = (V[i] * rhs[i] - (i ? lo * d[i - 1] : 0)) / w; } for (let i = N - 2; i >= 0; i--) d[i] -= c[i] * d[i + 1]; return d; };
  let u = new Float64Array(N).fill(1), t = 0; const film = [[0, u]]; const first = 1e-5;
  while (t < tEnd) { const dt = Math.max(first, t * (10 ** (1 / perDecade) - 1)), a = solve(u, g * dt), k = rate(a), b = solve(u.map((x, i) => x + (1 - g) * dt * k[i]), g * dt); u = b; t += dt; film.push([t, u]); }
  /** Temperatures of the shells at time t (linear in log time between steps); the surface value follows from the heat passing out. */
  const when = (s) => { let i = film.findIndex((q) => q[0] >= s); if (i < 0) i = film.length - 1; if (i === 0) return film[0][1]; const [a, A] = film[i - 1], [b, B] = film[i], p = clamp((s - a) / (b - a), 0, 1); return A.map((x, k) => x + p * (B[k] - x)); };
  return { N, h, film, when, centre: (s) => { const w = when(s); return w[0] + 0.2917 * (w[0] - w[1]); } /* parabola through the means of the two inner shells */, surface: (s) => { const w = when(s); return (w[N - 1] * out) / Bi; } };
}
/** Centre of a real ball whose bath follows straight lines between the points bath = [[t, x], …] (Duhamel's sum, exact for straight pieces). Length R in m, k in W/(m K), heat capacity C in J/(m³ K), Bi = hR/k. */
export function realBall({ R, T0, k, Bi, C, bath, times, terms = 24, Q = ballSeries(Bi, terms) }) {
  terms = Q.length; const lam = Q.map((q) => (q.a * q.a * k) / (C * R * R)), y = Q.map((q) => q.c * (T0 - bath[0][1])), stops = [...bath.map((p) => p[0]), ...times].sort((a, b) => a - b).filter((x, i, a) => !i || x > a[i - 1]), water = (t) => { let i = bath.findIndex((p) => p[0] >= t); if (i < 0) return bath.at(-1)[1]; if (i === 0) return bath[0][1]; const [a, A] = bath[i - 1], [b, B] = bath[i]; return A + ((t - a) / (b - a)) * (B - A); }, got = new Map([[stops[0], T0]]);
  for (let i = 1; i < stops.length; i++) { const dt = stops[i] - stops[i - 1], x = water(stops[i]), s = (x - water(stops[i - 1])) / dt; let sum = 0; for (let n = 0; n < terms; n++) { const e = Math.exp(-lam[n] * dt); y[n] = y[n] * e - (Q[n].c * s * (1 - e)) / lam[n]; sum += y[n]; } got.set(stops[i], x + sum); }
  return times.map((t) => got.get(t));
}
/** Misfit to the readings over a grid of Bi (even steps of its logarithm) and k; reading number `doubt` is left out. `patch` bounds the settings whose misfit is below `close`. */
export function misfitMap(B, C, [b0, b1], [k0, k1], close = 0.15, N = 48) { const Z = [], miss = (k, Q) => rms(realBall({ ...B, k, C, Q }).map((x, i) => x - B.read[i]).filter((_, i) => i !== B.doubt)); for (let i = 0; i <= N; i++) { const Bi = b0 * (b1 / b0) ** (i / N), Q = ballSeries(Bi, 10); Z.push(Float64Array.from({ length: N + 1 }, (_, j) => miss(k0 + ((k1 - k0) * j) / N, Q))); } let best = [Infinity]; const low = [], high = []; for (let i = 0; i <= 100; i++) { const Bi = b0 * (b1 / b0) ** (i / 100), Q = ballSeries(Bi, 10); let a = k0, b = k1; for (let s = 0; s < 16; s++) { const c = a + 0.382 * (b - a), d = a + 0.618 * (b - a); if (miss(c, Q) < miss(d, Q)) b = d; else a = c; } const k = (a + b) / 2, r = miss(k, Q); if (r < best[0]) best = [r, Bi, k]; if (r < close) { const f = (x) => miss(x, Q) - close; low.push([Bi, f(k0) > 0 ? bisect(f, k0, k, 10) : k0]); high.push([Bi, f(k1) > 0 ? bisect(f, k, k1, 10) : k1]); } } return { patch: [...low, ...high.reverse()], at: (Bi, k) => { /* squares are smooth across the valley, the misfit itself has a crease */ const x = clamp((Math.log(Math.max(Bi, b0) / b0) / Math.log(b1 / b0)) * N, 0, N), y = clamp(((k - k0) / (k1 - k0)) * N, 0, N), i = Math.min(N - 1, Math.floor(x)), j = Math.min(N - 1, Math.floor(y)), p = x - i, q = y - j; const z = (a, b) => Z[a][b] ** 2; return Math.sqrt((1 - p) * ((1 - q) * z(i, j) + q * z(i, j + 1)) + p * ((1 - q) * z(i + 1, j) + q * z(i + 1, j + 1))); }, best: { rms: best[0], Bi: best[1], k: best[2] } }; }
export const rms = (a) => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);

/** Spherical Bessel function j_l(x): upward where that is stable, otherwise downward. */
export function sphJ(l, x) { if (x < 1e-6) return l ? 0 : 1; if (x > l + 1) { let a = Math.sin(x) / x, b = a / x - Math.cos(x) / x; if (!l) return a; for (let k = 1; k < l; k++) [a, b] = [b, ((2 * k + 1) / x) * b - a]; return b; } let up = 0, now = 1e-30, keep = 0; for (let k = l + 30; k > 0; k--) { const down = ((2 * k + 1) / x) * now - up; up = now; now = down; if (k - 1 === l) keep = now; } return (keep / now) * (Math.sin(x) / x); }
export const sphJd = (l, x) => (l ? sphJ(l - 1, x) - ((l + 1) / x) * sphJ(l, x) : -sphJ(1, x));
/** The first n positive roots of j_l (surface held still) or of its derivative (rigid wall). */
export function ballTones(l, wall, n) { const f = wall === 'rigid' ? (x) => sphJd(l, x) : (x) => sphJ(l, x), out = []; let a = Math.max(0.3, 0.8 * l), fa = f(a); while (out.length < n) { const b = a + 0.05, fb = f(b); if (fa * fb < 0) out.push(bisect(f, a, b, 50)); a = b; fa = fb; } return out; }

/* ── 7.4 the square ── side π, edge held still: φ = cos θ · sin mx sin ny + sin θ · sin nx sin my, eigenvalue m² + n². */
export const mixAt = (m, n, deg) => { const c = deg === 90 ? 0 : deg === 0 || deg === 180 ? 1 : Math.cos(deg * RAD), s = deg === 0 || deg === 180 ? 0 : deg === 45 ? c : deg === 135 ? -c : Math.sin(deg * RAD); let row = NaN, p = 0, q = 0; /* maps are painted row by row */ return (x, y) => { if (y !== row) { row = y; p = c * Math.sin(n * y); q = s * Math.sin(m * y); } return p * Math.sin(m * x) + q * Math.sin(n * x); }; };
/** Angles at which the nodal lines cross or touch the edge. Because φ_mn/φ_nm = g(x)/g(y) with g = sin(mx)/sin(nx), this happens only where g′(x) = g′(y) = 0
 *  (the ends 0 and π count, with g = ± m/n), or at 0° and 90°, where φ is a product. Needs m, n without common factor. */
export function specialAngles(m, n) {
  const g = (x) => Math.sin(m * x) / Math.sin(n * x), d = (x) => m * Math.cos(m * x) * Math.sin(n * x) - n * Math.sin(m * x) * Math.cos(n * x), xs = [[0, m / n]], N = 4001;
  for (let i = 1; i < N - 1; i++) { const a = (PI * i) / N, b = (PI * (i + 1)) / N; if (d(a) * d(b) < 0) { const x = bisect(d, a, b); if (Math.abs(Math.sin(n * x)) > 1e-6) xs.push([x, g(x)]); } }
  xs.push([PI, ((m + n) % 2 ? -1 : 1) * (m / n)]);
  const out = [{ deg: 0, points: [] }, { deg: 90, points: [] }, { deg: 180, points: [] }], inside = (p) => p[0] > 0 && p[0] < PI && p[1] > 0 && p[1] < PI;
  for (const [x, a] of xs) for (const [y, b] of xs) { let deg = Math.atan2(-a, b) / RAD; if (deg < 0) deg += 180; for (const q of [45, 135]) if (Math.abs(deg - q) < 1e-7) deg = q; const p = [x, y], old = out.find((o) => Math.abs(o.deg - deg) < 1e-6); if (old) old.points.push(p); else out.push({ deg, points: [p] }); }
  for (const o of out) { const seen = []; o.points = o.points.filter((p) => { if (seen.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6)) return false; seen.push(p); return true; }).sort((p, q) => inside(q) - inside(p)); o.inner = o.points.filter(inside).length; }
  return out.sort((a, b) => a.deg - b.deg);
}
/** Where to hold the magnifying glass (shares of the side): on the point where lines cross or touch at the nearest special angle, or, once the still line has left it, so far towards the line that the line stays in the window. */
export function closeUp(m, n, deg, half) {
  const list = specialAngles(m, n).filter((a) => a.points.length), near = list.reduce((a, b) => (Math.abs(b.deg - deg) < Math.abs(a.deg - deg) ? b : a)), [X, Y] = near.points[0].map((x) => x / PI), g = mixAt(m, n, deg), f = (x, y) => g(PI * x, PI * y);
  const search = (x0, x1, y0, y1, N) => { let best = [Infinity, X, Y], row = null; for (let j = 0; j <= N; j++) { const y = y0 + ((y1 - y0) * j) / N, now = new Float64Array(N + 1); for (let i = 0; i <= N; i++) { const x = x0 + ((x1 - x0) * i) / N; now[i] = f(x, y); const left = i && now[i] * now[i - 1] <= 0, below = row && now[i] * row[i] <= 0; if (left || below) { const p = left ? x - (((x1 - x0) / N) * now[i]) / (now[i] - now[i - 1] || 1) : x, q = left ? y : y - (((y1 - y0) / N) * now[i]) / (now[i] - row[i] || 1), d = Math.hypot(p - X, q - Y); if (d < best[0]) best = [d, p, q]; } } row = now; } return best; };
  const e = 1e-4, lim = (x) => clamp(x, e, 1 - e); let [, x, y] = search(e, 1 - e, e, 1 - e, 80); const [d, p, q] = search(lim(x - 0.02), lim(x + 0.02), lim(y - 0.02), lim(y + 0.02), 24), go = d > 0.7 * half ? 1 - (0.7 * half) / d : 0; return [X + go * (p - X), Y + go * (q - Y)].map((c) => clamp(c, half, 1 - half));
}
/** Number of regions of one sign on a grid of N × N points. Neighbours are joined only if the sign also holds between them. Known crossing points are closed off: regions that only touch there do not count as one. */
export function countDomains(f, N = 300, closed = [], side = PI) {
  const h = side / N, z = new Float64Array(N * N), mark = new Int32Array(N * N), stack = new Int32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) z[j * N + i] = closed.some(([x, y]) => Math.hypot((i + 0.5) * h - x, (j + 0.5) * h - y) < 3.5 * h) ? 0 : f((i + 0.5) * h, (j + 0.5) * h);
  const link = (p, q) => { if (!(z[p] * z[q] > 0)) return false; const x = (p % N) + 0.5, y = Math.floor(p / N) + 0.5, dx = (q % N) + 0.5 - x, dy = Math.floor(q / N) + 0.5 - y; if (Math.min(Math.abs(z[p]), Math.abs(z[q])) > 0.02) return true; for (let k = 1; k < 8; k++) if (!(f((x + (dx * k) / 8) * h, (y + (dy * k) / 8) * h) * z[p] > 0)) return false; return true; };
  let count = 0; for (let s = 0; s < N * N; s++) { if (mark[s] || Math.abs(z[s]) < 1e-12) continue; let size = 0, top = 0; count++; mark[s] = count; stack[top++] = s; while (top) { const p = stack[--top], i = p % N, j = (p - i) / N; size++; for (const q of [i > 0 ? p - 1 : -1, i < N - 1 ? p + 1 : -1, j > 0 ? p - N : -1, j < N - 1 ? p + N : -1]) if (q >= 0 && !mark[q] && link(p, q)) { mark[q] = count; stack[top++] = q; } } if (size < 2) count--; }
  return count;
}
/** A function on [−1, 1]² read from a table, largest size 1. */
export function gridded(f, G = 90) { const w = G + 1, a = new Float64Array(w * w); let top = 0, edge = 0; for (let i = 0; i <= G; i++) for (let j = 0; j <= G; j++) { const z = f((2 * i) / G - 1, (2 * j) / G - 1); a[i * w + j] = z; top = Math.max(top, Math.abs(z)); if (!i || !j || i === G || j === G) edge = Math.max(edge, Math.abs(z)); } for (let i = 0; i < a.length; i++) a[i] /= top; return { edge: edge / top, at: (x, y) => { const X = clamp((x + 1) / 2, 0, 1) * G, Y = clamp((y + 1) / 2, 0, 1) * G, i = Math.min(G - 1, Math.floor(X)), j = Math.min(G - 1, Math.floor(Y)), p = X - i, q = Y - j; return (1 - p) * ((1 - q) * a[i * w + j] + q * a[i * w + j + 1]) + p * ((1 - q) * a[(i + 1) * w + j] + q * a[(i + 1) * w + j + 1]); } }; }
export function seeded(seed) { let a = (seed * 2654435761 + 1013904223) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const DIRS = 1024, COS = Float64Array.from({ length: DIRS }, (_, i) => Math.cos((TAU * i) / DIRS)), SIN = Float64Array.from({ length: DIRS }, (_, i) => Math.sin((TAU * i) / DIRS));
/** Our rule for sand: at each shake a grain jumps in a random direction, on average farther where the surface moves more. A free edge loses the grains that jump over it; a frame returns them.
 *  Returns a reader: number of shakes (a multiple of `every`) → places of the grains still on. All grains are shaken together, so more shakes carry on from fewer. */
export function sand(at, free, { n = 600, seed = 7, reach = 0.22, every = 25 } = {}) {
  const r = seeded(seed), X = Float64Array.from({ length: n }, () => 2 * r() - 1), Y = Float64Array.from({ length: n }, () => 2 * r() - 1), on = new Uint8Array(n).fill(1), film = [], keep = () => { const out = []; for (let g = 0; g < n; g++) if (on[g]) out.push([X[g], Y[g]]); film.push(out); }, back = (x) => (x > 1 ? 2 - x : x < -1 ? -2 - x : x); keep();
  return (shakes) => { while (film.length <= shakes / every) { for (let k = 0; k < every; k++) for (let g = 0; g < n; g++) { const u = r() * DIRS, a = Math.floor(u); if (!on[g]) continue; const d = reach * Math.abs(at(X[g], Y[g])) * r(), x = X[g] + d * COS[a], y = Y[g] + d * SIN[a]; if (Math.abs(x) > 1 || Math.abs(y) > 1) { if (free) { on[g] = 0; continue; } } X[g] = back(x); Y[g] = back(y); } keep(); } return film[Math.round(shakes / every)]; };
}
/** Numbers of regions for the offered pairs (m, n): at each special angle and in each gap between, from 0° to 180°. Counted with countDomains on 300² and 500² points, which agree. */
export const DOMAINS = {
  '1,2': [2, 2, 2, 2, 2, 2, 2, 2, 2], '1,3': [3, 3, 3, 2, 3, 3, 3, 3, 4, 3, 3], '2,3': [6, 4, 4, 4, 6, 4, 4, 4, 6], '1,4': [4, 4, 4, 2, 4, 2, 4, 4, 4, 4, 4, 2, 4, 2, 4, 4, 4],
  '1,6': [6, 6, 6, 4, 4, 2, 4, 2, 6, 2, 4, 2, 4, 4, 6, 6, 6, 6, 6, 4, 4, 2, 4, 2, 6, 2, 4, 2, 4, 4, 6, 6, 6],
  '1,8': [8, 8, 8, 6, 6, 4, 4, 2, 4, 2, 4, 2, 4, 2, 8, 2, 4, 2, 4, 2, 4, 2, 4, 4, 6, 6, 8, 8, 8, 8, 8, 6, 6, 4, 4, 2, 4, 2, 4, 2, 4, 2, 8, 2, 4, 2, 4, 2, 4, 2, 4, 4, 6, 6, 8, 8, 8],
};
