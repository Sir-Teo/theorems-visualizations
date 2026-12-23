// Two-dimensional turbulence on a doubly periodic square of side 2π, for GEO 7.4 and 7.5.
//   ζ_t + u·∇ζ + βv = −μζ − νK⁸ζ + stirring,   ζ = ∇²ψ, u = −ψ_y, v = ψ_x
// Fourier (pseudo-spectral) method with the 2/3 rule, fourth-order Runge–Kutta with an exact factor for the linear terms.
// Fields are held as z = Σ ζ e^{−ik·x} / N² (true Fourier coefficients), stored row by row: index = N·row(ky) + column(kx).

const TAU = 2 * Math.PI;

/** Seeded generator of uniform numbers (mulberry32). */
export const random = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/**
 * In-place complex FFT of an N×N array, N a power of two. sign −1 is the forward transform (rows, then columns), +1 the backward one
 * (columns, then rows); neither is scaled. With a cut-off kd, columns with |kx| > kd are skipped: they are zero going in, or not wanted coming out.
 */
export function makeFFT(N, kd = N) {
  const bits = Math.log2(N), rev = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); return r; });
  const C = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos((TAU * i) / N)), S = Float64Array.from({ length: N / 2 }, (_, i) => Math.sin((TAU * i) / N));
  const parts = 2 * kd + 1 < N ? [[0, kd + 1], [N - kd, N]] : [[0, N]];
  const rows = (re, im, sign) => {
    for (let o = 0; o < N * N; o += N) {
      for (let i = 0; i < N; i++) { const r = rev[i]; if (r > i) { let t = re[o + i]; re[o + i] = re[o + r]; re[o + r] = t; t = im[o + i]; im[o + i] = im[o + r]; im[o + r] = t; } }
      for (let a = o; a < o + N; a += 2) { const x = re[a + 1], y = im[a + 1]; re[a + 1] = re[a] - x; im[a + 1] = im[a] - y; re[a] += x; im[a] += y; }
      for (let h = 2; h < N; h *= 2) { const st = N / (2 * h); for (let k = 0; k < h; k++) { const c = C[k * st], s = sign * S[k * st]; for (let a = o + k; a < o + N; a += 2 * h) { const b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
    }
  };
  const cols = (re, im, sign, [from, to]) => {
    for (let i = 0; i < N; i++) { const r = rev[i]; if (r > i) for (let p = i * N + from, q = r * N + from, e = i * N + to; p < e; p++, q++) { let t = re[p]; re[p] = re[q]; re[q] = t; t = im[p]; im[p] = im[q]; im[q] = t; } }
    for (let h = 1; h < N; h *= 2) { const st = N / (2 * h); for (let k = 0; k < h; k++) { const c = C[k * st], s = sign * S[k * st]; for (let g = k; g < N; g += 2 * h) for (let a = g * N + from, b = (g + h) * N + from, e = g * N + to; a < e; a++, b++) { const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
  };
  return (re, im, sign) => { if (sign < 0) rows(re, im, sign); for (const p of parts) cols(re, im, sign, p); if (sign > 0) rows(re, im, sign); };
}

/**
 * A run of two-dimensional turbulence.
 * o: N points a side, beta, drag μ, nu (coefficient of K⁸), kf and eps (stirring ring |K − kf| ≤ 1 and its energy input per unit time),
 *    k0 (start from eddies in a ring |K − k0| ≤ 1.5 with energy E0), dye (carry a second field with the same start spectrum that the flow moves but that does not drive the flow), dt, seed, auto (halve dt whenever speed × largest wavenumber × dt passes 1.8; the scheme fails near 2.8).
 */
export function turbulence(o) {
  const { N = 64, beta = 0, drag = 0, nu = 0, kf = 0, eps = 0, k0 = 0, E0 = 1, dye = false, seed = 1, auto = false } = o; let { dt = 0.005 } = o;
  const M = N * N, F = () => new Float64Array(M), kd = Math.floor(N / 3), fft = makeFFT(N, kd), rnd = random(seed), half = N / 2;
  const kx = F(), ky = F(), iK = F(), K = F(), keep = new Uint8Array(M), shell = new Uint16Array(M), live = [], mate = new Uint32Array(M);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const p = j * N + i, a = i < half ? i : i - N, b = j < half ? j : j - N, q = a * a + b * b; kx[p] = a; ky[p] = b; iK[p] = q ? 1 / q : 0; K[p] = Math.sqrt(q); shell[p] = Math.round(K[p]); mate[p] = ((N - j) % N) * N + ((N - i) % N);
    if (q && Math.abs(a) <= kd && Math.abs(b) <= kd) { keep[p] = 1; live.push(p); }
  }
  const idx = Uint32Array.from(live), n = idx.length, bins = Math.ceil(kd * Math.SQRT2) + 1;
  const h1r = F(), h1i = F(), f1r = F(), f1i = F(); // exact factors over half a step and a whole step
  const factors = () => { for (const p of idx) { const d = -drag - nu * K[p] ** 8, w = beta * kx[p] * iK[p], a = Math.exp((d * dt) / 2), b = Math.exp(d * dt); h1r[p] = a * Math.cos((w * dt) / 2); h1i[p] = a * Math.sin((w * dt) / 2); f1r[p] = b * Math.cos(w * dt); f1i[p] = b * Math.sin(w * dt); } }; factors();
  const Ar = F(), Ai = F(), Br = F(), Bi = F();
  // −u·∇ζ, written −(∂xx − ∂yy)(uv) + ∂xy(u² − v²), so that one transform brings u + iv to the grid and one takes both products back.
  // The dye c moves by −∂x(uc) − ∂y(vc), with one transform each way. The 2/3 rule makes both exact for the waves that are kept.
  let fastest = 0;
  const advect = (y, out) => {
    const [zr, zi] = y[0], [nr, ni] = out[0]; Ar.fill(0); Ai.fill(0);
    for (let q = 0; q < n; q++) { const p = idx[q], a = zr[p], b = zi[p], x = kx[p], l = ky[p], s = iK[p]; Ar[p] = (x * a - l * b) * s; Ai[p] = (x * b + l * a) * s; } // û = i ky z/K², v̂ = −i kx z/K²
    fft(Ar, Ai, 1);
    if (dye) { const [cr, ci] = y[1], [mr, mi] = out[1]; Br.fill(0); Bi.fill(0); for (let q = 0; q < n; q++) { const p = idx[q]; Br[p] = cr[p]; Bi[p] = ci[p]; } fft(Br, Bi, 1); for (let p = 0; p < M; p++) { const c = Br[p] / M; Br[p] = Ar[p] * c; Bi[p] = Ai[p] * c; } fft(Br, Bi, -1);
      for (let q = 0; q < n; q++) { const p = idx[q], m = mate[p], a = (Br[p] + Br[m]) / 2, b = (Bi[p] - Bi[m]) / 2, c = (Bi[p] + Bi[m]) / 2, d = (Br[m] - Br[p]) / 2; mr[p] = kx[p] * b + ky[p] * d; mi[p] = -kx[p] * a - ky[p] * c; } }
    let top = 0; for (let p = 0; p < M; p++) { const u = Ar[p], v = Ai[p], e = u * u + v * v; if (e > top) top = e; Ar[p] = (u * v) / M; Ai[p] = (u * u - v * v) / M; }
    fastest = Math.sqrt(top);
    fft(Ar, Ai, -1);
    for (let q = 0; q < n; q++) { const p = idx[q], m = mate[p], x = kx[p], l = ky[p], e = (x * x - l * l) / 2, g = (x * l) / 2; nr[p] = e * (Ar[p] + Ar[m]) - g * (Ai[p] + Ai[m]); ni[p] = e * (Ai[p] - Ai[m]) - g * (Ar[m] - Ar[p]); }
  };
  // coefficients: z the vorticity, c the dye
  const fields = dye ? 2 : 1, z = Array.from({ length: fields }, () => [F(), F()]), k = Array.from({ length: 4 }, () => Array.from({ length: 2 }, () => [F(), F()])), w = [[F(), F()], [F(), F()]];
  const rhs = advect;
  const energy = (f = z[0]) => { let s = 0; for (const p of idx) s += (f[0][p] ** 2 + f[1][p] ** 2) * iK[p]; return s / 2; };
  const enstrophy = (f = z[0]) => { let s = 0; for (const p of idx) s += f[0][p] ** 2 + f[1][p] ** 2; return s / 2; };
  /** A random real field in the ring |K − c| ≤ half-width, scaled to a given energy. */
  const ring = (c, wide) => {
    const list = Array.from(idx).filter((p) => Math.abs(K[p] - c) <= wide && p <= mate[p]), fr = new Float64Array(list.length), fi = new Float64Array(list.length);
    return (add, E) => { let s = 0; list.forEach((p, i) => { const r = Math.sqrt(-2 * Math.log(1 - rnd())), a = TAU * rnd(); fr[i] = r * Math.cos(a); fi[i] = r * Math.sin(a); s += (fr[i] ** 2 + fi[i] ** 2) * iK[p]; }); const g = Math.sqrt(E / s); list.forEach((p, i) => add(p, g * fr[i], g * fi[i])); };
  };
  const put = (f) => (p, a, b) => { f[0][p] += a; f[1][p] += b; f[0][mate[p]] += a; f[1][mate[p]] -= b; };
  if (k0) z.forEach((f) => ring(k0, 1.5)(put(f), E0));
  const stir = (p, a, b) => { const d = a * (2 * z[0][0][p] + a) + b * (2 * z[0][1][p] + b); run.input[0] += d * iK[p]; run.input[1] += d; put(z[0])(p, a, b); }; // each wave and its mirror image: twice half
  const kick = kf && eps ? ring(kf, 1) : null;
  const fine = {}, run = {
    N, kd, bins, dt, steps: 0, time: 0, input: [0, 0], // energy and enstrophy put in so far
    moved: { E: new Float64Array(bins), Z: new Float64Array(bins) }, // stirred runs: net energy and enstrophy the flow has brought to each whole wavenumber so far, added up at every step
    z, idx, K, kx, ky, energy, enstrophy,
    step() {
      rhs(z, k[0]); if (kick) { const [a, b] = z[0], [c, d] = k[0][0]; for (let q = 0; q < n; q++) { const p = idx[q], t = (a[p] * c[p] + b[p] * d[p]) * dt; run.moved.E[shell[p]] += t * iK[p]; run.moved.Z[shell[p]] += t; } }
      for (let f = 0; f < fields; f++) { const [a, b] = z[f], [c, d] = k[0][f], [x, y] = w[f]; for (let q = 0; q < n; q++) { const p = idx[q], u = a[p] + (dt / 2) * c[p], s = b[p] + (dt / 2) * d[p]; x[p] = u * h1r[p] - s * h1i[p]; y[p] = u * h1i[p] + s * h1r[p]; } }
      rhs(w, k[1]);
      for (let f = 0; f < fields; f++) { const [a, b] = z[f], [c, d] = k[1][f], [x, y] = w[f]; for (let q = 0; q < n; q++) { const p = idx[q]; x[p] = a[p] * h1r[p] - b[p] * h1i[p] + (dt / 2) * c[p]; y[p] = a[p] * h1i[p] + b[p] * h1r[p] + (dt / 2) * d[p]; } }
      rhs(w, k[2]);
      for (let f = 0; f < fields; f++) { const [a, b] = z[f], [c, d] = k[2][f], [x, y] = w[f]; for (let q = 0; q < n; q++) { const p = idx[q]; x[p] = a[p] * f1r[p] - b[p] * f1i[p] + dt * (c[p] * h1r[p] - d[p] * h1i[p]); y[p] = a[p] * f1i[p] + b[p] * f1r[p] + dt * (c[p] * h1i[p] + d[p] * h1r[p]); } }
      rhs(w, k[3]);
      for (let f = 0; f < fields; f++) {
        const [a, b] = z[f], [c1, d1] = k[0][f], [c2, d2] = k[1][f], [c3, d3] = k[2][f], [c4, d4] = k[3][f], g = dt / 6;
        for (let q = 0; q < n; q++) { const p = idx[q], fr = f1r[p], fi = f1i[p], hr = h1r[p], hi = h1i[p], u = a[p] + g * c1[p], s = b[p] + g * d1[p], c = 2 * g * (c2[p] + c3[p]), d = 2 * g * (d2[p] + d3[p]); a[p] = u * fr - s * fi + c * hr - d * hi + g * c4[p]; b[p] = u * fi + s * fr + c * hi + d * hr + g * d4[p]; }
      }
      if (kick) kick(stir, eps * dt); run.steps++; run.time += dt; if (auto && fastest * kd * dt > 1.8) { dt /= 2; run.dt = dt; factors(); } return run;
    },
    /** Energy per whole wavenumber (|K| rounded); for the dye, the energy it would have if it were vorticity. */
    spectrum(f = z[0], out = new Float64Array(bins)) { for (const p of idx) out[shell[p]] += ((f[0][p] ** 2 + f[1][p] ** 2) * iK[p]) / 2; return out; },
    /** Net energy and enstrophy passed by the flow to wavenumbers above k + ½, for k = 0, 1, … (negative: towards large scales). */
    flux(f = 0) {
      rhs(z, k[0]); const [a, b] = z[f], [c, d] = k[0][f], E = new Float64Array(bins), Z = new Float64Array(bins); for (const p of idx) { const t = a[p] * c[p] + b[p] * d[p]; E[shell[p]] -= t * iK[p]; Z[shell[p]] -= t; }
      for (let i = 1; i < bins; i++) { E[i] += E[i - 1]; Z[i] += Z[i - 1]; } return { E, Z };
    },
    /** Values of a field, 'vorticity', 'dye' or 'wind' (eastward), on a grid of P ≥ N points a side (exact Fourier interpolation), row 0 at y = 0. Waves above cut are left out. */
    grid(what = 'vorticity', P = N, cut = Infinity) {
      const g = P === N ? [fft, Ar, Ai] : (fine[P] ||= [makeFFT(P, kd), new Float64Array(P * P), new Float64Array(P * P)]), [go, re, im] = g, [a, b] = z[what === 'dye' ? 1 : 0]; re.fill(0); im.fill(0);
      for (const p of idx) if (K[p] <= cut) { const q = ((ky[p] + P) % P) * P + ((kx[p] + P) % P); if (what === 'wind') { re[q] = -ky[p] * iK[p] * b[p]; im[q] = ky[p] * iK[p] * a[p]; } else { re[q] = a[p]; im[q] = b[p]; } }
      go(re, im, 1); return Float32Array.from(re);
    },
    /** Eastward wind averaged along x, at the N values of y. */
    zonal() { const out = new Float64Array(N); for (let j = 0; j < N; j++) { let s = 0; for (let b = 1; b <= kd; b++) { const p = b * N, a = -z[0][1][p] / b, c = z[0][0][p] / b, t = (TAU * b * j) / N; s += 2 * (a * Math.cos(t) - c * Math.sin(t)); } out[j] = s; } return out; },
    zonalEnergy() { let s = 0; for (let b = 1; b <= kd; b++) { const p = b * N; s += (z[0][0][p] ** 2 + z[0][1][p] ** 2) / (b * b); } return s; },
  };
  return run;
}

/**
 * Mean flow of energy (or enstrophy) to wavenumbers above k + ½ between two records of `moved`, per unit of input: single snapshots fluctuate far too much for this.
 * The input goes into kf − 1 to kf + 1; `shares` splits it into what leaves to larger eddies, what leaves to smaller ones, and the rest, which is lost or kept in that band.
 */
export const meanFlux = (from, to, input) => { let s = 0; return from.map((x, k) => { s += to[k] - x; return input > 0 ? -s / input : 0; }); };
export const shares = (flux, kf) => { const up = -flux[kf - 2], down = flux[kf + 1]; return { up, down, rest: 1 - up - down }; };

/** Mean wavenumber of a spectrum, weighted by energy. */
export const meanK = (S) => { let a = 0, b = 0; S.forEach((e, k) => { a += k * e; b += e; }); return b ? a / b : 0; };
/** Least-squares slope of log E against log k for whole k from a to b, with its standard error. */
export function slope(S, a, b) {
  const X = [], Y = []; for (let k = a; k <= b; k++) if (S[k] > 0) { X.push(Math.log(k)); Y.push(Math.log(S[k])); }
  const n = X.length; if (n < 3) return null; const mx = X.reduce((s, x) => s + x, 0) / n, my = Y.reduce((s, y) => s + y, 0) / n; let xx = 0, xy = 0; X.forEach((x, i) => { xx += (x - mx) ** 2; xy += (x - mx) * (Y[i] - my); });
  const m = xy / xx, c = my - m * mx; let r = 0; X.forEach((x, i) => { r += (Y[i] - c - m * x) ** 2; }); return { m, c, se: Math.sqrt(r / (n - 2) / xx) };
}

/** The two experiments of 7.4: 64 points a side, energy 1 at the start or stirring that puts in energy 1 per unit time. */
export const decayRun = ({ k0 = 10, friction = true, dye = false, seed = 1, N = 64 } = {}) => turbulence({ N, k0, dye, nu: friction ? 1e-11 : 0, dt: 0.01, seed, auto: true });
export const stirRun = ({ kf = 15, drag = 0.1, small = 1, seed = 1, N = 64 } = {}) => turbulence({ N, kf, eps: 1, drag, nu: 2e-11 * small, dt: 0.01, seed, auto: true });
/** Where a power law may be fitted: k = 3 to 2kf/3 below the stirring if that gives at least five whole wavenumbers, or kf + 2 to 18 above it if that gives seven. */
export const fitRange = (kf) => { const b = Math.floor((2 * kf) / 3); return b >= 7 ? { a: 3, b, side: 'below' } : kf + 2 <= 12 ? { a: kf + 2, b: 18, side: 'above' } : null; };
/** Energy 1 leaves wavenumber b and goes to a < b < c. Keeping energy and enstrophy fixes the two shares (Fjørtoft's argument). */
export const triad = (a, b, c) => { const low = (c * c - b * b) / (c * c - a * a); return { low, high: 1 - low, zLow: (low * a * a) / (b * b), zHigh: ((1 - low) * c * c) / (b * b) }; };

/** Aircraft spectrum as a schematic: the k⁻³ law with Lindborg's (1999) constant 0.19 and enstrophy flux 1.8e-13 s⁻³, and a k^(−5/3) line joined to it. Wavelengths in km, E in m³ s⁻². */
export const JOIN = 500;
export const steepLaw = (km) => 0.19 * (1.8e-13) ** (2 / 3) * (TAU / (km * 1e3)) ** -3;
export const airLaw = (km) => (km >= JOIN ? steepLaw(km) : steepLaw(JOIN) * (km / JOIN) ** (5 / 3));

/* ── 7.5 ── */
/** Unpack 8-bit base64 numbers. */
export const unpack = (q) => { const s = atob(q), o = new Int8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; };
/** Rhines wavenumber √(β/(2U)) (Rhines 1975) or √(β/U); U is the root-mean-square speed. */
export const rhinesK = (beta, U, half = true) => (U > 0 ? Math.sqrt(beta / ((half ? 2 : 1) * U)) : 0);
/** Wavenumber where the turnover of the eddies is as fast as a Rossby wave, (β³/ε)^(1/5). */
export const crossK = (beta, eps) => (eps > 0 ? (beta ** 3 / eps) ** 0.2 : 0);
/** The "dumbbell" of Vallis & Maltrud (1993): waves are faster than eddies inside it, |K| < k_β |cos θ|^(3/5). Never true on kx = 0. */
export const insideDumbbell = (kx, ky, kb) => { const k = Math.hypot(kx, ky); return k > 0 && kx !== 0 && k < kb * (Math.abs(kx) / k) ** 0.6; };
/** Energy shares of a folded spectrum (n × n: |ky| rows, |kx| columns): zonal line, waves inside the dumbbell, the rest. Give it all waves, not a cut map. */
export const energyShares = (S, kb, n = Math.sqrt(S.length)) => { let zonal = 0, inside = 0, rest = 0; for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const e = S[b * n + a]; if (!a) zonal += e; else if (insideDumbbell(a, b, kb)) inside += e; else rest += e; } const all = zonal + inside + rest; return { zonal: zonal / all, inside: inside / all, rest: rest / all }; };

/** Jupiter as an ellipsoid; latitude is planetographic (the angle of the local vertical), so f = 2Ω sin φ. */
export const JOVE = { a: 71.492e6, c: 66.854e6, omega: TAU / (9.925 * 3600) };
const E2 = 1 - (JOVE.c / JOVE.a) ** 2, RAD = Math.PI / 180, meridian = (lat) => (JOVE.a * (1 - E2)) / (1 - E2 * Math.sin(lat * RAD) ** 2) ** 1.5;
export const joveBeta = (lat) => (2 * JOVE.omega * Math.cos(lat * RAD)) / meridian(lat);
/** Distance from the equator along the meridian (m). */
export const joveY = (lat) => { let s = 0; for (let i = 0; i < 60; i++) s += meridian((lat * (i + 0.5)) / 60); return (s / 60) * lat * RAD; };
/** Local eastward maxima that stand at least `rise` above the higher of the two troughs that part them from faster wind (or from the end of the data). */
export function eastwardJets(P, rise) {
  const out = []; for (let i = 1; i < P.length - 1; i++) if (P[i].u > P[i - 1].u && P[i].u >= P[i + 1].u) {
    let l = P[i].u, r = P[i].u; for (let j = i - 1; j >= 0 && P[j].u <= P[i].u; j--) l = Math.min(l, P[j].u); for (let j = i + 1; j < P.length && P[j].u <= P[i].u; j++) r = Math.min(r, P[j].u); if (P[i].u - Math.max(l, r) >= rise) out.push(i); }
  return out;
}
/** For each pair of neighbouring eastward jets: the distance between them and the Rhines wavelength 2π/k from the wind between them. */
export function jetGaps(P, rise, { half = true, local = false } = {}) {
  const J = eastwardJets(P, rise), gaps = []; for (let g = 0; g + 1 < J.length; g++) { const S = P.slice(J[g], J[g + 1] + 1), m = local ? S.reduce((s, p) => s + p.u, 0) / S.length : 0, U = Math.sqrt(S.reduce((s, p) => s + (p.u - m) ** 2, 0) / S.length), a = P[J[g]].lat, b = P[J[g + 1]].lat, lat = (a + b) / 2; gaps.push({ a, b, lat, U, D: joveY(b) - joveY(a), L: TAU / rhinesK(joveBeta(lat), U, half) }); }
  return { J, gaps };
}
/** Median ratio, extremes and correlation of the logarithms of measured and expected spacing. */
export function gapScore(gaps) {
  const n = gaps.length; if (!n) return null; const r = gaps.map((g) => g.D / g.L).sort((a, b) => a - b), X = gaps.map((g) => Math.log(g.L)), Y = gaps.map((g) => Math.log(g.D)), mx = X.reduce((s, x) => s + x, 0) / n, my = Y.reduce((s, x) => s + x, 0) / n; let xy = 0, xx = 0, yy = 0; X.forEach((x, i) => { xy += (x - mx) * (Y[i] - my); xx += (x - mx) ** 2; yy += (Y[i] - my) ** 2; });
  return { n, median: n % 2 ? r[(n - 1) / 2] : (r[n / 2 - 1] + r[n / 2]) / 2, lo: r[0], hi: r[n - 1], corr: n > 2 ? xy / Math.sqrt(xx * yy) : NaN };
}
export const jupiterProfile = (D, year, edge = 65) => D[year].u.map((u, i) => ({ lat: D.from + i * D.step, u, s: D[year].s[i] })).filter((p) => p.u !== null && Math.abs(p.lat) <= edge);
