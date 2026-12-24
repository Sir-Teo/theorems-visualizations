// Models for GEO 8.7 (monsoons) and 8.8 (Walker circulation). No browser objects; every function can be tested in node.

const RAD = Math.PI / 180;

/* ── small statistics ── */
export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export function pearson(x, y) { const a = mean(x), b = mean(y); let p = 0, q = 0, r = 0; for (let i = 0; i < x.length; i++) { p += (x[i] - a) ** 2; q += (y[i] - b) ** 2; r += (x[i] - a) * (y[i] - b); } return p && q ? r / Math.sqrt(p * q) : NaN; }
/** Correlation of a yearly cycle x with a yearly cycle y that is read `lag` months later. */
export const laggedCycle = (x, y, lag) => pearson(x, x.map((_, i) => y[(i + lag + 12) % 12]));

/* ── 8.7: a ring-shaped planet with a slab of water ──
   C(φ) ∂T/∂t = Q(φ,t) − A − B T + (1/cos φ) ∂φ(D cos φ ∂φT).  The rule is linear and C does not change with time,
   so the yearly cycle is solved harmonic by harmonic: one tridiagonal system each, with no time step and no spin-up. */
export const EBM = { S0: 1361, tilt: 23.44, A: 203.3, B: 2.09, D: 0.6, air: 1e4 * 1004, water: 1000 * 4186, landDepth: 0.2, N: 180, H: 8, days: 365 };
const OMEGA = (2 * Math.PI) / (365 * 86400);
/** Latitude (degrees) at which the noon sun stands overhead, day 0 = 21 March, circular orbit. */
export const sunLatitude = (day) => Math.asin(Math.sin(EBM.tilt * RAD) * Math.sin((2 * Math.PI * day) / 365)) / RAD;
/** Daily mean sunlight on top of the air, W/m². */
export function sunlight(lat, day) { const p = lat * RAD, d = sunLatitude(day) * RAD, c = -Math.tan(p) * Math.tan(d), h = c <= -1 ? Math.PI : c >= 1 ? 0 : Math.acos(c); return (EBM.S0 / Math.PI) * (h * Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.sin(h)); }

/** Share of the sunlight that is taken up: 0.78 at the equator, 0.48 at the poles (our round choice, after common textbook forms). */
export const taken = (lat) => 0.78 - 0.3 * Math.sin(lat * RAD) ** 2;

const forcing = {};
function harmonics(N) {
  if (forcing[N]) return forcing[N]; const { H, days, A } = EBM, re = Array.from({ length: H + 1 }, () => new Float64Array(N)), im = Array.from({ length: H + 1 }, () => new Float64Array(N));
  for (let i = 0; i < N; i++) { const lat = -90 + (180 * (i + 0.5)) / N; for (let d = 0; d < days; d++) { const q = taken(lat) * sunlight(lat, d); for (let n = 0; n <= H; n++) { const w = (2 * Math.PI * n * d) / days; re[n][i] += (q * Math.cos(w) * (n ? 2 : 1)) / days; im[n][i] -= (q * Math.sin(w) * (n ? 2 : 1)) / days; } } re[0][i] -= A; }
  return (forcing[N] = { re, im });
}
/** Yearly cycle for a sea `depth` metres deep, with land (0.2 m) north of `edge` degrees, or no land if edge is null. T[day][i] in °C, for every `every`-th day. */
export function slabYear(depth, edge = null, N = EBM.N, every = 1) {
  const { H, B, D, air, water, landDepth, days } = EBM, Q = harmonics(N), h = Math.PI / N, lat = Float64Array.from({ length: N }, (_, i) => -90 + (180 * (i + 0.5)) / N), up = new Float64Array(N), lo = new Float64Array(N), C = new Float64Array(N);
  for (let i = 0; i < N; i++) { const c = Math.cos(lat[i] * RAD); up[i] = i < N - 1 ? (D * Math.cos((lat[i] + 90 / N) * RAD)) / (c * h * h) : 0; lo[i] = i ? (D * Math.cos((lat[i] - 90 / N) * RAD)) / (c * h * h) : 0; const f = edge === null ? 0 : Math.min(1, Math.max(0, (lat[i] + 90 / N - edge) / (180 / N))); C[i] = air + water * (f * landDepth + (1 - f) * depth); }
  const R = [], I = [];
  for (let n = 0; n <= H; n++) { // complex Thomas algorithm
    const cr = new Float64Array(N), ci = new Float64Array(N), dr = new Float64Array(N), di = new Float64Array(N);
    for (let i = 0; i < N; i++) { const ar = -lo[i]; let br = B + up[i] + lo[i], bi = n * OMEGA * C[i], xr = Q.re[n][i], xi = Q.im[n][i]; if (i) { br -= ar * cr[i - 1]; bi -= ar * ci[i - 1]; xr -= ar * dr[i - 1]; xi -= ar * di[i - 1]; } const m = br * br + bi * bi; cr[i] = (-up[i] * br) / m; ci[i] = (up[i] * bi) / m; dr[i] = (xr * br + xi * bi) / m; di[i] = (xi * br - xr * bi) / m; }
    for (let i = N - 2; i >= 0; i--) { const a = dr[i] - (cr[i] * dr[i + 1] - ci[i] * di[i + 1]), b = di[i] - (cr[i] * di[i + 1] + ci[i] * dr[i + 1]); dr[i] = a; di[i] = b; }
    R.push(dr); I.push(di);
  }
  const T = []; for (let d = 0; d < days; d += every) { const row = new Float64Array(N); for (let n = 0; n <= H; n++) { const w = (2 * Math.PI * n * d) / days, c = Math.cos(w), s = Math.sin(w), r = R[n], q = I[n]; for (let i = 0; i < N; i++) row[i] += r[i] * c - q[i] * s; } T.push(row); }
  return { lat, T, C, depth, edge, belt: T.map((r) => warmest(lat, r)) };
}
/** Latitude of the warmest place, refined by a parabola through three points. */
export function warmest(lat, row) { let k = 0; for (let i = 1; i < row.length; i++) if (row[i] > row[k]) k = i; if (!k || k === row.length - 1) return lat[k]; const a = row[k - 1], b = row[k], c = row[k + 1], q = a - 2 * b + c; return lat[k] + (q ? (0.5 * (a - c)) / q : 0) * (lat[1] - lat[0]); }
/** Largest move of the belt within 7 days, its largest move within one day with the day after it (`on`), and its northernmost place. `sun`: the same for the overhead sun. */
export function beltFacts(belt) { const n = belt.length; let top = 0, week = 0, jump = 0, from = 0, to = 0, on = 0; for (let i = 0; i < n; i++) { if (belt[i] > belt[top]) top = i; week = Math.max(week, Math.abs(belt[(i + 7) % n] - belt[i])); const j = belt[(i + 1) % n] - belt[i]; if (j > jump) { jump = j; from = belt[i]; to = belt[(i + 1) % n]; on = (i + 1) % n; } } return { top, north: belt[top], week, jump, from, to, on }; }

/* ── 8.8: the section ── */
/** Linear reading of values a at places x (degrees, evenly spaced round the circle); null where a neighbour is missing. */
export function around(x, a, lon) { const n = x.length, h = 360 / n, q = ((((lon - x[0]) / h) % n) + n) % n, i = Math.floor(q) % n, f = q - Math.floor(q), b = a[(i + 1) % n]; if (f < 1e-9) return a[i]; return a[i] === null || b === null ? null : a[i] * (1 - f) + b * f; }

/* ── 8.8: the loop between wind and sea ──
   τ dD/dt = D0 − D + G·max(D,0)·(1 − D/S), the bracket being 1 when the limit is switched off.
   wind: m/s per degree, so that 4.4 °C gives 5.5 m/s, the strongest 1000 hPa easterly of the section over the Pacific.
   D: contrast west minus east; D0: contrast the sun and the sea would keep without this wind; S: west minus the water below. */
export const LOOP = { west: 29.7, below: 20, tau: 0.5, wind: 1.25 };
export const DEEPEST = LOOP.west - LOOP.below;
export const loopRate = (D, D0, G, limit = true) => D0 - D + (D > 0 ? G * D * (limit ? 1 - D / DEEPEST : 1) : 0);
/** Every steady contrast with its kind; exact roots, no search. `stable` is null where a nudge neither grows nor fades (G = 1, D0 = 0, no limit: every D ≥ 0). */
export function steady(D0, G, limit = true) {
  const S = DEEPEST, out = []; if (D0 < 0) out.push({ D: D0, stable: true });
  if (!limit) { if (G < 1 && D0 >= 0) out.push({ D: D0 / (1 - G), stable: true }); else if (G > 1 && D0 <= 0) out.push({ D: D0 / (1 - G) + 0, stable: false }); else if (D0 === 0 && G === 1) out.push({ D: 0, stable: null }); return out.sort((a, b) => a.D - b.D); }
  if (G === 0) { if (D0 >= 0) out.push({ D: D0, stable: true }); return out; }
  const h = G - 1, q = h * h + (4 * G * D0) / S; if (D0 === 0) { out.push({ D: 0, stable: h <= 0 }); if (h > 0) out.push({ D: (S * h) / G, stable: true }); return out; }
  if (D0 > 0) out.push({ D: (S * (h + Math.sqrt(q))) / (2 * G), stable: true });
  else if (h > 0 && q > 0) { out.push({ D: (S * (h - Math.sqrt(q))) / (2 * G), stable: false }, { D: (S * (h + Math.sqrt(q))) / (2 * G), stable: true }); }
  return out;
}
/** Where a run from D ends: a steady contrast, or Infinity when nothing stops the growth. On an unsteady balance it stays. */
export function goal(D, D0, G, limit = true) { const s = steady(D0, G, limit), here = s.find((r) => Math.abs(r.D - D) < 1e-9); if (here) return here.D; const f = loopRate(D, D0, G, limit); if (Math.abs(f) < 1e-12) return D; const next = f > 0 ? s.filter((r) => r.D > D) : s.filter((r) => r.D < D).reverse(); return next.length ? next[0].D : f > 0 ? Infinity : -Infinity; }
/** The run in years, RK4 with 200 steps a year; stops when it leaves ±limit of the chart. */
export function loopRun(D, D0, G, limit = true, years = 6) { const dt = 1 / 200, k = dt / LOOP.tau, f = (x) => loopRate(x, D0, G, limit), out = [[0, D]]; for (let i = 1; i <= years * 200 && Math.abs(D) < 40; i++) { const a = f(D), b = f(D + (k * a) / 2), c = f(D + (k * b) / 2), d = f(D + k * c); D += (k * (a + 2 * b + 2 * c + d)) / 6; out.push([i * dt, D]); } return out; }

/* ── 8.8: the record ── */
/** Mean over the n months that begin at each month. */
export function running(a, n) { const out = []; let s = 0; for (let i = 0; i < a.length; i++) { s += a[i]; if (i >= n) s -= a[i - n]; if (i >= n - 1) out.push(s / n); } return out; }
/** Pairs (x now, y `lag` months later), with |x| < calm if calm is given. */
export function pairs(x, y, lag, calm = Infinity) { const out = []; for (let i = Math.max(0, -lag); i < x.length && i + lag < y.length; i++) if (Math.abs(x[i]) < calm) out.push([x[i], y[i + lag], i]); return out; }
