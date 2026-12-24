// Models for Waves 7.12 to 7.15: scalar light of one colour, time factor exp(-i omega t). Lengths in mm unless a line says otherwise.
export const TAU = 2 * Math.PI, NM = 1e-6; // 1 nm in mm
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
export const abs2 = (z) => z[0] * z[0] + z[1] * z[1];

/** Bessel functions J0 and J1 (rational and asymptotic fits, error below 1e-7). */
export function j0(x) {
  x = Math.abs(x); if (x < 8) { const y = x * x; return (57568490574 + y * (-13362590354 + y * (651619640.7 + y * (-11214424.18 + y * (77392.33017 + y * -184.9052456))))) / (57568490411 + y * (1029532985 + y * (9494680.718 + y * (59272.64853 + y * (267.8532712 + y))))); }
  const z = 8 / x, y = z * z, a = x - 0.785398164; return Math.sqrt(0.636619772 / x) * (Math.cos(a) * (1 + y * (-0.1098628627e-2 + y * (0.2734510407e-4 + y * (-0.2073370639e-5 + y * 0.2093887211e-6)))) - z * Math.sin(a) * (-0.1562499995e-1 + y * (0.1430488765e-3 + y * (-0.6911147651e-5 + y * (0.7621095161e-6 - y * 0.934935152e-7)))));
}

/* ── zones ── */
/** Reduced distance L of a source at g and a point at b (g may be Infinity). */
export const reduced = (g, b) => (Number.isFinite(g) ? (g * b) / (g + b) : b);
/** How many zones an opening of radius R offers (paraxial: the outer path is N/2 wavelengths longer). */
export const zones = (R, lambda, L) => (R * R) / (lambda * L);
/** Radius of zone n for a plane wave: exact path and paraxial. */
export const zoneRadius = (n, lambda, L) => Math.sqrt(n * lambda * L + (n * lambda * n * lambda) / 4);
/** Sum of the wavelets on the axis from one ring between u1 and u2 zones, in units of the free amplitude. */
export const ring = (u1, u2) => [Math.cos(Math.PI * u1) - Math.cos(Math.PI * u2), Math.sin(Math.PI * u1) - Math.sin(Math.PI * u2)];
/** Chain of the wavelets for a state per zone (1 open, 0 shut, -1 turned by half a wave), opening of N zones. */
export function chain(state, N, per = 24) {
  let x = 0, y = 0; const pts = [[0, 0]], starts = [];
  for (let n = 0; n < N - 1e-9; n++) { const s = state[n] ?? 0, end = Math.min(n + 1, N); starts.push(pts.length - 1); if (!s) continue; for (let k = 1; k <= per; k++) { const a = n + ((end - n) * (k - 1)) / per, b = n + ((end - n) * k) / per, d = ring(a, b); x += s * d[0]; y += s * d[1]; pts.push([x, y]); } }
  return { pts, starts, sum: [x, y], I: x * x + y * y };
}
/** No screen: all zones, each weaker than the one before by the share eps. */
export function openWave(eps = 0.06, count = 90, per = 24) { let x = 0, y = 0; const pts = [[0, 0]]; for (let k = 1; k <= count * per; k++) { const d = ring((k - 1) / per, k / per), w = Math.exp((-eps * (k - 0.5)) / per); x += w * d[0]; y += w * d[1]; pts.push([x, y]); } return { pts, sum: [x, y], I: x * x + y * y }; }

/* ── round hole and disc ── */
/** Field behind a round hole of N zones at p hole radii from the axis (in the plane of the hole, seen from the source), free = 1. */
export function holeField(N, p, n = Math.ceil(60 + 12 * N * (1 + p))) {
  n += n % 2; const h = 1 / n; let re = 0, im = 0;
  for (let i = 0; i <= n; i++) { const r = i * h, w = (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * r * j0(TAU * N * p * r), a = Math.PI * N * r * r; re += w * Math.cos(a); im += w * Math.sin(a); }
  const k = (TAU * N * h) / 3, a = Math.PI * N * p * p, c = Math.cos(a), s = Math.sin(a), x = k * (re * s + im * c), y = -k * (re * c - im * s); return [x, y];
}
/** Free wave in the same units is 1, so the disc gives 1 − hole. */
export const discField = (N, p, n) => { const [a, b] = holeField(N, p, n); return [1 - a, -b]; };
/** Table of brightness against p, 0..pmax, and a reader with straight interpolation. */
export function radial(field, N, pmax, count) {
  const T = Float64Array.from({ length: count + 1 }, (_, i) => abs2(field(N, (pmax * i) / count))), at = (p) => { const u = clamp((p / pmax) * count, 0, count - 1e-9), i = Math.floor(u); return T[i] + (u - i) * (T[i + 1] - T[i]); };
  return { T, at, pmax };
}
/** Mean of a radial table over windows of width w: what a picture with coarse dots can show. */
export function smoothed(R, w) { const n = R.T.length - 1, step = R.pmax / n, k = Math.max(0, Math.round(w / step / 2)); if (!k) return R; const T = R.T.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(n, i + k); j++) { s += R.T[j]; c++; } return s / c; }); return { ...R, at: (p) => { const u = clamp((p / R.pmax) * n, 0, n - 1e-9), i = Math.floor(u); return T[i] + (u - i) * (T[i + 1] - T[i]); } }; }

/* ── zone plate: key u = r²/r1², q = r1²/(λz), so foci stand at odd q ── */
/** Transmission of zone n (0-based) of a plate. */
export const plate = (kind, n) => (kind === 'flip' ? (n % 2 ? -1 : 1) : kind === 'block' ? (n % 2 ? 0 : 1) : 1);
/** Amplitude on the axis at q = f/z, for a wave coming in as a plane wave. */
export function plateAxis(kind, N, q) { let x = 0, y = 0; for (let n = 0; n < N; n++) { const t = plate(kind, n); if (!t) continue; const a = Math.PI * q * n, b = Math.PI * q * (n + 1); x += t * (Math.cos(a) - Math.cos(b)); y += t * (Math.sin(a) - Math.sin(b)); } return x * x + y * y; }
/** Share of the light that falls on a plate of many zones and goes into order m (0 = straight on). */
export const plateShare = (kind, m) => (m === 0 ? (kind === 'block' ? 0.25 : 0) : m % 2 === 0 ? 0 : (kind === 'block' ? 1 : 4) / (m * m * Math.PI * Math.PI));
const SIZE = 2048, PER = 16; let turn; // 16 samples per zone, Fourier transform of 2,048
function fft(re, im) {
  const n = SIZE; turn ??= [Float64Array.from({ length: n / 2 }, (_, k) => Math.cos((TAU * k) / n)), Float64Array.from({ length: n / 2 }, (_, k) => Math.sin((TAU * k) / n))]; const [C, S] = turn;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, st = n / len; for (let k = 0; k < h; k++) { const c = C[k * st], s = S[k * st]; for (let a = k; a < n; a += len) { const b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
}
/** Brightness behind a plate over q = f/z and κ = 2πq·r/r1, by Fourier transforms over u = r²/r1² (two rows of real numbers in one transform). The reader takes q and r/r1. */
export function plateMap(kind, N, qmax, rmax) {
  const dk = 1 / Math.sqrt(N), nk = Math.ceil((TAU * qmax * rmax) / dk) + 2, nq = Math.ceil((qmax * SIZE) / (2 * PER)) + 2, T = new Float32Array((nk + 1) * nq), re = new Float64Array(SIZE), im = new Float64Array(SIZE), root = Float64Array.from({ length: N * PER }, (_, i) => Math.sqrt((i + 0.5) / PER)), t = Array.from({ length: N }, (_, n) => plate(kind, n));
  const soft = Float64Array.from({ length: nq }, (_, j) => { const a = (Math.PI * j) / SIZE, w = (TAU * j) / SIZE; return (w * (a ? Math.sin(a) / a : 1)) ** 2 / 4; });
  for (let k = 0; k < nk; k += 2) { re.fill(0); im.fill(0); for (let i = 0; i < N * PER; i++) { const w = t[(i / PER) | 0]; if (w) { re[i] = w * j0(k * dk * root[i]); im[i] = w * j0((k + 1) * dk * root[i]); } } fft(re, im);
    for (let j = 0; j < nq; j++) { const m = (SIZE - j) % SIZE, a = re[j] + re[m], b = im[j] - im[m], c = im[j] + im[m], d = re[m] - re[j]; T[k * nq + j] = soft[j] * (a * a + b * b); T[(k + 1) * nq + j] = soft[j] * (c * c + d * d); } }
  return (q, r) => { const x = clamp((q * SIZE) / (2 * PER), 0, nq - 1.001), y = (TAU * q * r) / dk; if (y >= nk - 1) return 0; const i = Math.floor(y), j = Math.floor(x), a = y - i, b = x - j, o = i * nq + j; return (1 - a) * ((1 - b) * T[o] + b * T[o + 1]) + a * ((1 - b) * T[o + nq] + b * T[o + nq + 1]); };
}

/* ── obstacles of any outline ── */
const STEP = 4096, COS = Float64Array.from({ length: STEP + 1 }, (_, i) => Math.cos((TAU * i) / STEP)), SIN = Float64Array.from({ length: STEP + 1 }, (_, i) => Math.sin((TAU * i) / STEP));
/** Heights between −1/2 and +1/2 of the uneven edge, evenly spread, in a fixed random order (90 pieces). */
export const UNEVEN = (() => { let s = 7; const r = () => { s = (s * 48271) % 2147483647; return s / 2147483647; }, a = Array.from({ length: 90 }, (_, i) => (i + 0.5) / 90 - 0.5); for (let i = 89; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
export const TEETH = 20;
/** Outline of an obstacle of mean radius R whose edge goes up and down by s in all. */
export function outline(shape, R, s) {
  const pts = [], arc = (a, b, r, n) => { for (let k = 0; k <= n; k++) { const f = a + ((b - a) * k) / n; pts.push([r * Math.cos(f), r * Math.sin(f)]); } };
  if (shape === 'ellipse') { for (let k = 0; k < 240; k++) { const f = (TAU * k) / 240, r = R + (s / 2) * Math.cos(2 * f); pts.push([r * Math.cos(f), r * Math.sin(f)]); } }
  else if (shape === 'teeth') for (let k = 0; k < 2 * TEETH; k++) arc((TAU * k) / (2 * TEETH), (TAU * (k + 1)) / (2 * TEETH), R + (k % 2 ? -s / 2 : s / 2), 8);
  else UNEVEN.forEach((h, k) => arc((TAU * k) / 90, (TAU * (k + 1)) / 90, R + h * s, 3));
  return pts;
}
/** Field at the point (x, y) behind the obstacle, seen from the source in its plane; k = 1/(2λL). Exact within the paraxial law: a sum over the edge only. */
export function shadow(E, x, y, k) {
  let re = 0, im = 0, turn = 0; const n = E.length; let ax = E[n - 1][0] - x, ay = E[n - 1][1] - y;
  for (let i = 0; i < n; i++) { const bx = E[i][0] - x, by = E[i][1] - y, mx = (ax + bx) / 2, my = (ay + by) / 2, c = ax * by - ay * bx, d = ax * bx + ay * by, t = d > 0 && Math.abs(c) < 0.2 * d ? c / d * (1 - (c * c) / (d * d) / 3) : Math.atan2(c, d), w = (mx * mx + my * my) * k, f = (w - Math.floor(w)) * STEP | 0; re += t * COS[f]; im += t * SIN[f]; turn += t; ax = bx; ay = by; }
  return [1 + (re - turn) / TAU, im / TAU];
}
/** Points spread evenly over a disc of radius 1 (rings of 1, 6, 12, …). */
export const discPoints = (rings) => { const out = [[0, 0]]; for (let k = 1; k <= rings; k++) for (let j = 0; j < 6 * k; j++) { const r = Math.sqrt((3 * k * k + 3 * k + 1 + 3 * k * k - 3 * k + 1) / 2 / (3 * rings * rings + 3 * rings + 1)), f = (TAU * j) / (6 * k) + k; out.push([r * Math.cos(f), r * Math.sin(f)]); } return out; };
/** Centre of the shadow: brightness, free = 1, for a source whose blur in the plane of the obstacle has radius a. */
export function spot(E, lambda, L, a = 0) { const k = 1 / (2 * lambda * L); if (!a) return abs2(shadow(E, 0, 0, k)); const P = discPoints(7); let s = 0; for (const [x, y] of P) s += abs2(shadow(E, a * x, a * y, k)); return s / P.length; }
/** Width of the first zone outside the edge. */
export const outerZone = (R, lambda, L) => Math.sqrt(R * R + lambda * L) - R;
/** Middle of the shadow for a point source: the mean of the arrows from every part of the edge, squared. Uses the radius of the edge in each direction. */
export const edgeRadii = (shape, R, s) => (shape === 'teeth' ? [R + s / 2, R - s / 2] : shape === 'ellipse' ? seq(0, 90, 90, (f) => R + (s / 2) * Math.cos((f + 0.5) / 91 * Math.PI)).slice(0, 91) : UNEVEN.map((h) => R + h * s));
export function spotCurve(shape, R, s, lambda, L) { let x = 0, y = 0; const r = edgeRadii(shape, R, s); for (const q of r) { const a = (Math.PI * q * q) / (lambda * L); x += Math.cos(a); y += Math.sin(a); } return (x * x + y * y) / (r.length * r.length); }
/** The rule for teeth of full height s: cos²(πRs/(λL)). */
export const toothRule = (R, s, lambda, L) => Math.cos((Math.PI * R * s) / (lambda * L)) ** 2;
/** On the axis of a disc in a plane wave, x = b/R: bare sum, Kirchhoff, first Rayleigh–Sommerfeld. */
export const axisLaws = (x) => { const c = x / Math.hypot(1, x); return { bare: 1, kirchhoff: ((1 + c) / 2) ** 2, first: c * c }; };

/* ── straight edge ── */
/** Fresnel integrals: ∫0..v exp(iπt²/2) dt = [C, S]. */
export function cs(v) {
  const x = Math.abs(v), sg = v < 0 ? -1 : 1; let c, s;
  if (x < 1.6) { const t = (Math.PI / 2) * x * x; let a = x, k = 0; c = 0; s = 0; for (let n = 0; n < 40; n++) { const term = a / (2 * n + 1); if (n % 2 === 0) c += (n % 4 === 0 ? 1 : -1) * term; else s += (n % 4 === 1 ? 1 : -1) * term; a *= t / (n + 1); k = Math.abs(a); if (k < 1e-17) break; } }
  else { // continued fraction for the complementary error function of (1−i)√π x/2, by Lentz
    const p = Math.PI * x * x; let br = 1, bi = -p, cr = 1e30, ci = 0, m = br * br + bi * bi, dr = br / m, di = -bi / m, hr = dr, hi = di, n = -1;
    for (let k = 2; k < 200; k++) { n += 2; const a = -n * (n + 1); br += 4; let ur = a * dr + br, ui = a * di + bi; m = ur * ur + ui * ui; dr = ur / m; di = -ui / m; m = cr * cr + ci * ci; const er = br + (a * cr) / m, ei = bi - (a * ci) / m; cr = er; ci = ei; const fr = cr * dr - ci * di, fi = cr * di + ci * dr; ur = hr * fr - hi * fi; ui = hr * fi + hi * fr; hr = ur; hi = ui; if (Math.abs(fr - 1) + Math.abs(fi) < 1e-15) break; }
    const ar = x * hr + x * hi, ai = x * hi - x * hr, cc = Math.cos(p / 2), ss = Math.sin(p / 2), er = 1 - (cc * ar - ss * ai), ei = -(cc * ai + ss * ar); c = 0.5 * (er - ei); s = 0.5 * (er + ei); }
  return [sg * c, sg * s];
}
/** Brightness at v beside a straight edge (v > 0 in the light), free = 1: half the squared chord to the far eye. */
export const edge = (v) => { const [c, s] = cs(v); return ((c + 0.5) ** 2 + (s + 0.5) ** 2) / 2; };
/** Behind a slit as wide as dv on the curve, centre at v. */
export const slit = (v, dv) => { const a = cs(v - dv / 2), b = cs(v + dv / 2); return ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) / 2; };
export const slitFar = (v, dv) => { const x = (Math.PI * v * dv) / 2; return (dv * dv / 2) * (x ? (Math.sin(x) / x) ** 2 : 1); };
/** Places of the dark bands on the curve. */
export const DIPS = [1.8725, 2.739, 3.3913, 3.9371, 4.4159].map((x) => { let a = x - 0.05, b = x + 0.05; for (let i = 0; i < 60; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (edge(p) < edge(q)) b = q; else a = p; } return (a + b) / 2; });
/** The older idea: direct ray and ray turned at the edge, half a wave lost. */
export const OLD = [1, 2, 3, 4, 5].map((m) => Math.sqrt(4 * m));
/** Millimetres on the screen for v = 1. */
export const scale = (lambda, g, b) => Math.sqrt((lambda * b * (g + b)) / (2 * g));
/** Fresnel's dark bands beside a straight edge: number of the set-up, source to edge (mm), edge to micrometer (mm), bands 1 to 5 as seen (mm). Prize memoir of 1818, table in Crew 1900 p. 130; public domain. */
export const BANDS = [
  [1, 100, 798.5, [2.84, 4.14, 5.14, 5.96, 6.68]], [5, 510, 501, [1.05, 1.54, 1.9, 2.21, 2.49]], [10, 1011, 2010, [2.59, 3.79, 4.68, 5.45, 6.1]],
  [15, 3018, 253, [0.54, 0.8, 1, 1.16, 1.31]], [20, 3018, 3995, [3.19, 4.7, 5.83, 6.73, 7.58]], [25, 6007, 999, [1.13, 1.67, 2.06, 2.4, 2.69]]];
/** Seen minus computed for all 30 bands. */
export function misses(places, nm) { const rows = BANDS.flatMap(([no, g, b, seen]) => { const k = scale(nm * NM, g, b); return seen.map((x, m) => ({ no, m, seen: x, calc: k * places[m], miss: x - k * places[m] })); }); return { rows, rms: Math.sqrt(rows.reduce((s, r) => s + r.miss ** 2, 0) / rows.length), mean: rows.reduce((s, r) => s + r.miss, 0) / rows.length }; }
/** Wavelength (nm) that brings the computed bands nearest to all 30: x grows as √λ, so this is a straight-line fit. */
export const bestColour = (places) => { let a = 0, b = 0; for (const [, g, h, seen] of BANDS) { const k = scale(NM, g, h); seen.forEach((x, m) => { a += x * k * places[m]; b += (k * places[m]) ** 2; }); } return (a / b) ** 2; };

/* ── Gaussian beam: waist radius w0 where the brightness is exp(−2) of the axis ── */
export const beam = (w0, lambda) => { const zR = (Math.PI * w0 * w0) / lambda; return { zR, theta: lambda / (Math.PI * w0), w: (z) => w0 * Math.hypot(1, z / zR), R: (z) => z + (zR * zR) / z, axis: (z) => 1 / (1 + (z / zR) ** 2) }; };
/** Far field of a beam cut by a hole of radius a (in units of w): amplitude at q half angles; q = 0 of the uncut beam is 1. */
export function cutFar(a, q, n = 400) { const h = a / n; let s = 0; for (let i = 0; i <= n; i++) { const r = i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-r * r) * j0(2 * q * r) * r; } return (2 * s * h) / 3; }
/** Behind the hole on the axis, against the uncut beam: N zones in the hole. Exact in the paraxial law. */
export const cutAxis = (a, N) => { const e = Math.exp(-a * a); return 1 - 2 * e * Math.cos(Math.PI * N) + e * e; };
/** Angle (radians) where the exact far field of a waist w0 (in wavelengths) has fallen to exp(−2). */
export function exactAngle(w0) { let a = 0, b = Math.PI / 2; const f = (t) => Math.log(Math.cos(t)) - (Math.PI * w0 * Math.sin(t)) ** 2 + 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0) a = m; else b = m; } return a; }
/** Waves from a small waist: real part and size of the travelling part, z 0..Z and r 0..R in wavelengths, per dots per wavelength. */
export function smallWaist(w0, Z, R, per) {
  const n = 96, nz = Math.round(Z * per), nr = Math.round(R * per), re = new Float32Array((nz + 1) * (nr + 1)), im = new Float32Array(re.length), J = [], P = [];
  for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n) * (Math.PI / 2), s = Math.sin(t), c = Math.cos(t), a = Math.exp(-((Math.PI * w0 * s) ** 2)) * s * c * (Math.PI / 2 / n); J.push(Float64Array.from({ length: nr + 1 }, (_, i) => a * j0((TAU * s * i) / per))); P.push(Float64Array.from({ length: 2 * (nz + 1) }, (_, i) => (i % 2 ? Math.sin : Math.cos)((TAU * c * (i >> 1)) / per))); }
  for (let k = 0; k < n; k++) { const A = J[k], B = P[k]; if (Math.abs(A[0]) < 1e-9) continue; for (let i = 0; i <= nz; i++) { const c = B[2 * i], s = B[2 * i + 1], o = i * (nr + 1); for (let j = 0; j <= nr; j++) { re[o + j] += A[j] * c; im[o + j] += A[j] * s; } } }
  return { at: (z, r) => { const i = clamp(Math.round(z * per), 0, nz), j = clamp(Math.round(Math.abs(r) * per), 0, nr); return [re[i * (nr + 1) + j], im[i * (nr + 1) + j]]; } };
}
