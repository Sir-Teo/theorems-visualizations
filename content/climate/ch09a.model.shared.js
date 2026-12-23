// Models for CLIMATE 9.1 and 9.2: means of station networks, correlation maps, and fingerprint regression.
import { twoBox, at } from './ch03.shared.js';

const RAD = Math.PI / 180, EARTH_KM = 6371;
export const mean = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length; };
export const rms = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / a.length); };
/** Least-squares slope of y against its index. */
export function slope(y) { const n = y.length, m = (n - 1) / 2; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (i - m) * y[i]; b += (i - m) ** 2; } return a / b; }
export function correlation(x, y) { const n = x.length, a = mean(x), b = mean(y); let xy = 0, xx = 0, yy = 0; for (let i = 0; i < n; i++) { const p = x[i] - a, q = y[i] - b; xy += p * q; xx += p * p; yy += q * q; } return xy / Math.sqrt(xx * yy); }
/** Great-circle distance in km between two points given in degrees. */
export function distance(lat1, lon1, lat2, lon2) { const a = Math.sin(((lat2 - lat1) * RAD) / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(((lon2 - lon1) * RAD) / 2) ** 2; return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a))); }
/** The circle of points `km` away from a place, as runs of [lon, lat] cut at the date line (null between runs). */
export function ring(lat, lon, km, n = 180) {
  const d = km / EARTH_KM, out = []; let last = null;
  for (let i = 0; i <= n; i++) { const b = (2 * Math.PI * i) / n, s = Math.sin(lat * RAD) * Math.cos(d) + Math.cos(lat * RAD) * Math.sin(d) * Math.cos(b), f = Math.asin(s), l = lon * RAD + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat * RAD), Math.cos(d) - Math.sin(lat * RAD) * s), x = ((((l / RAD + 180) % 360) + 360) % 360) - 180; if (last !== null && Math.abs(x - last) > 180) out.push(null); out.push([x, f / RAD]); last = x; }
  return out;
}
/** Uniform random numbers in [0, 1) from a seed (mulberry32). */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Unpack the 5° grid: anomalies of `cells` over `years` (°C, relative to 1961–1990) and the 1961–1990 mean temperature of each cell. */
export function unpack(G) {
  const cells = [], N = G.years; for (let j = 0; j < 36; j++) for (let i = 0; i < 72; i++) if (G.mask[j][i] === '1') cells.push([-87.5 + 5 * j, -177.5 + 5 * i]);
  const n = cells.length, A = new Float32Array(n * N), clim = new Float32Array(n), w = new Float64Array(n), code = (s, k) => { const c = s.charCodeAt(k); return c === 126 ? 92 - 35 : c - 35; };
  const table = Float32Array.from({ length: 91 }, (_, q) => G.scale * Math.sinh((q - 45) * G.step)); for (let k = 0; k < n * N; k++) A[k] = table[code(G.data, k)];
  let W = 0; for (let k = 0; k < n; k++) { clim[k] = (code(G.clim, 2 * k) * 90 + code(G.clim, 2 * k + 1)) / 50 - 80; w[k] = Math.cos(cells[k][0] * RAD); W += w[k]; }
  for (let k = 0; k < n; k++) w[k] /= W;
  const full = new Float64Array(N); let level = 0; for (let k = 0; k < n; k++) { level += w[k] * clim[k]; for (let t = 0; t < N; t++) full[t] += w[k] * A[k * N + t]; }
  const index = new Int32Array(36 * 72).fill(-1); cells.forEach(([la, lo], k) => { index[Math.round((la + 87.5) / 5) * 72 + Math.round((lo + 177.5) / 5)] = k; });
  return { cells, N, start: G.start, A, clim, w, full, level, at: (lon, lat) => index[Math.min(35, Math.max(0, Math.floor((lat + 90) / 5))) * 72 + ((Math.floor((lon + 180) / 5) % 72) + 72) % 72] };
}
/** An order in which cells become stations: drawn without repetition, with chance proportional to area. `allowed(lat, lon)` limits the region. */
export function drawOrder(F, seed, allowed = () => true) { const r = rng(seed); return F.cells.map(([la, lo], k) => [k, allowed(la, lo) ? -Math.log(1 - r()) / F.w[k] : (r(), Infinity)]).filter((q) => q[1] < Infinity).sort((a, b) => a[1] - b[1]).map((q) => q[0]); }
/** Mean of a set of stations in each year. Every station reports in a year with chance `duty`. Returns the mean anomaly and the mean absolute temperature. */
export function network(F, stations, duty = 1, seed = 1) {
  const { N, A, clim } = F, anomaly = new Float64Array(N), absolute = new Float64Array(N), count = new Int32Array(N);
  for (const k of stations) { const r = rng(seed * 7919 + k * 104729); for (let t = 0; t < N; t++) if (duty >= 1 || r() < duty) { const a = A[k * N + t]; count[t]++; anomaly[t] += a; absolute[t] += a + clim[k]; } }
  for (let t = 0; t < N; t++) { anomaly[t] = count[t] ? anomaly[t] / count[t] : NaN; absolute[t] = count[t] ? absolute[t] / count[t] : NaN; }
  return { anomaly, absolute, count };
}
/** Slope per year of a series with gaps (NaN). */
export function trend(y) { let n = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (let i = 0; i < y.length; i++) if (y[i] === y[i]) { n++; sx += i; sy += y[i]; xx += i * i; xy += i * y[i]; } return (n * xy - sx * sy) / (n * xx - sx * sx); }
/** Every cell's yearly anomalies with mean 0 and sum of squares 1; `detrend` removes each cell's straight line first. */
export function standard(F, detrend) {
  const { N, A } = F, Z = new Float32Array(A.length), mid = (N - 1) / 2; let xx = 0; for (let t = 0; t < N; t++) xx += (t - mid) ** 2;
  for (let k = 0; k < A.length; k += N) { let m = 0, s = 0, q = 0; for (let t = 0; t < N; t++) { m += A[k + t]; s += (t - mid) * A[k + t]; } m /= N; s = detrend ? s / xx : 0; for (let t = 0; t < N; t++) { const v = A[k + t] - m - s * (t - mid); Z[k + t] = v; q += v * v; } q = Math.sqrt(q); for (let t = 0; t < N; t++) Z[k + t] /= q; }
  return Z;
}
/** Correlation of every cell with cell k, from the table made by standard(). */
export function correlationMap(F, Z, k) { const { N } = F, out = new Float32Array(F.cells.length); for (let j = 0; j < out.length; j++) { let s = 0; for (let t = 0; t < N; t++) s += Z[j * N + t] * Z[k * N + t]; out[j] = s; } return out; }

/* ── fingerprints ── */
/** Remove memory phi from a series: the result has independent entries if the series is first-order autoregressive with lag-one correlation phi. */
export function whiten(z, phi) { const o = new Float64Array(z.length), c = Math.sqrt(1 - phi * phi); o[0] = z[0]; for (let i = 1; i < z.length; i++) o[i] = (z[i] - phi * z[i - 1]) / c; return o; }
export function invert(M) { const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i]; for (let j = 0; j < 2 * n; j++) A[i][j] /= d; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j]; } } return A.map((r) => r.slice(n)); }
const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
/** Generalised least squares y ≈ Σ β_i x_i for noise with lag-one correlation phi and standard deviation sd (estimated from the misfit when absent). */
export function gls(y, X, phi = 0, sd) {
  const wy = whiten(y, phi), wx = X.map((x) => whiten(x, phi)), P = invert(wx.map((a) => wx.map((b) => dot(a, b)))), b = wx.map((a) => dot(a, wy)), beta = P.map((r) => dot(r, b)), left = Float64Array.from(y, (v, i) => X.reduce((s, x, j) => s - beta[j] * x[i], v)), wl = whiten(left, phi), q = dot(wl, wl), s = sd ?? Math.sqrt(q / (y.length - X.length));
  return { beta, V: P.map((r) => r.map((v) => v * s * s)), left, phi, sd: s, chi2: q / (s * s), dof: y.length - X.length };
}
/** Noise models: 'white' (years independent, size from the misfit), 'fit' (memory and size from the misfit, repeated until steady), or {phi, sd} given beforehand. */
export function fit(y, X, noise) {
  if (typeof noise === 'object') return gls(y, X, noise.phi, noise.sd);
  let R = gls(y, X, 0); if (noise === 'white') return R;
  for (let i = 0; i < 40; i++) { const r = R.left, phi = Math.min(0.98, dot(r.slice(1), r.slice(0, -1)) / dot(r, r)), sd = Math.sqrt(dot(r, r) / (y.length - X.length)), Q = gls(y, X, phi, sd), step = Math.abs(phi - R.phi); R = Q; if (step < 1e-5) break; }
  return R;
}
/** Value and 5–95% half-width of Σ c_i β_i. */
export function combine(R, c) { const Vc = R.V.map((r) => dot(r, c)); return [dot(R.beta, c), 1.645 * Math.sqrt(dot(Vc, c))]; }
/** Temperature response of chapter 3's two boxes to yearly forcing from `start`; yearly means, relative to the mean over 1850–1900. */
export function respond(F, start, lam, gam = 0.7) {
  const n = F.length, S = twoBox((t) => F[Math.min(n - 1, Math.floor(t + 1e-9))], lam, { C: 8, Cd: 100, gam }, n, 0.25), y = Float64Array.from({ length: n }, (_, i) => (S.T[4 * i] / 2 + S.T[4 * i + 1] + S.T[4 * i + 2] + S.T[4 * i + 3] + S.T[4 * i + 4] / 2) / 4).slice(1850 - start), b = mean(y.slice(0, 51));
  return y.map((v) => v - b);
}
/** Quantile q of a sorted list, by linear interpolation. */
export const pick = (a, q) => { const p = q * (a.length - 1), i = Math.floor(p); return a[i] + (p - i) * ((a[i + 1] ?? a[i]) - a[i]); };
