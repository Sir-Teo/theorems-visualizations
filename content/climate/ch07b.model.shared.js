// Models for CLIMATE 7.10 (splitting a record into trend and season) and 7.11 (a carbon cycle with isotopes and oxygen).
// No DOM, no v: pure functions, tested in tests/wave-climate7b.test.mjs.
import { CO2, EMISSIONS, FLASKS, ISOTOPES, LONG, OXYGEN } from './ch07b.data.shared.js';

/* ── small linear algebra ── */
/** Solve A x = b by elimination with pivoting; b may be a matrix (rows). Works on copies. */
export function solve(A, b) {
  const n = A.length, m = Array.isArray(b[0]) ? b[0].length : 0, M = A.map((r, i) => [...r, ...(m ? b[i] : [b[i]])]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) { if (r === c || !M[r][c]) continue; const f = M[r][c] / M[c][c]; for (let k = c; k < M[r].length; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = M.map((r, i) => r.slice(n).map((q) => q / r[i])); return m ? x : x.map((r) => r[0]);
}
/** Least squares: minimise Σ w (y − row·x)². */
export function lsq(rows, y, w) {
  const n = rows[0].length, A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  rows.forEach((r, i) => { const q = w ? w[i] : 1; if (!q) return; for (let j = 0; j < n; j++) { b[j] += q * r[j] * y[i]; for (let k = j; k < n; k++) A[j][k] += q * r[j] * r[k]; } });
  for (let j = 0; j < n; j++) for (let k = 0; k < j; k++) A[j][k] = A[k][j];
  return solve(A, b);
}
/** Straight line with standard errors. */
export function line(x, y) {
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { sxx += (x[i] - mx) ** 2; sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) ** 2; }
  const slope = sxy / sxx, sse = Math.max(0, syy - slope * sxy); return { slope, at: (q) => my + slope * (q - mx), se: Math.sqrt(sse / (n - 2) / sxx), r: sxy / Math.sqrt(sxx * syy) };
}

/* ── 7.10: trend, season, rest ── */
const TAU = 2 * Math.PI;
const waves = (t, H) => { const r = []; for (let k = 1; k <= H; k++) r.push(Math.cos(TAU * k * t), Math.sin(TAU * k * t)); return r; };
/** A yearly pattern from harmonic coefficients: function of the decimal year, with its swing and the times of its extremes. */
export function season(c) {
  const f = (t) => { let s = 0; for (let k = 0; 2 * k < c.length; k++) s += c[2 * k] * Math.cos(TAU * (k + 1) * t) + c[2 * k + 1] * Math.sin(TAU * (k + 1) * t); return s; };
  let hi = -Infinity, lo = Infinity, tHigh = 0, tLow = 0; for (let i = 0; i < 365; i++) { const q = f(i / 365); if (q > hi) { hi = q; tHigh = i / 365; } if (q < lo) { lo = q; tLow = i / 365; } }
  return { f, swing: c.length ? hi - lo : 0, tHigh, tLow };
}
/** Polynomial of degree `deg` plus H annual harmonics fitted to the points with |t − mid| ≤ width/2. */
export function windowFit(data, mid, width, H = 3, deg = 2) {
  const p = data.filter(([t]) => Math.abs(t - mid) <= width / 2), powers = (t) => { const r = [1]; for (let k = 1; k <= deg; k++) r.push(r[k - 1] * (t - mid)); return r; };
  const c = lsq(p.map(([t]) => [...powers(t), ...waves(t, H)]), p.map((q) => q[1])), s = season(c.slice(deg + 1)), trend = (t) => powers(t).reduce((a, q, i) => a + q * c[i], 0);
  return { n: p.length, points: p, trend, season: s, swing: s.swing, slope: c[1] ?? 0, level: c[0] };
}
/**
 * Split a whole record into trend + season + rest.
 * trend: 'line' | 'curve' (cubic) | 'window' (local parabola over `width` years, bell-shaped weights)
 * H: harmonics (0–4); grow: the season may change its size and shape in proportion to time.
 */
export function split(data, { trend = 'curve', width = 4, H = 2, grow = false } = {}) {
  const T0 = 1992, deg = trend === 'line' ? 1 : 3, y = data.map((p) => p[1]), t = data.map((p) => p[0]), powers = (q) => { const r = []; for (let k = 0; k <= deg; k++) r.push(((q - T0) / 30) ** k); return r; };
  const cyc = (q) => { const s = waves(q, H); return grow ? [...s, ...s.map((x) => (x * (q - T0)) / 30)] : s; }, nc = cyc(0).length;
  let c = lsq(data.map(([q]) => [...powers(q), ...cyc(q)]), y), pattern = c.slice(deg + 1), base = t.map((q) => powers(q).reduce((a, p, i) => a + p * c[i], 0));
  const of = (coef, q) => cyc(q).reduce((a, x, i) => a + x * coef[i], 0);
  if (trend === 'window') { // alternate: smooth what the season leaves, then fit the season to what the trend leaves
    for (let it = 0; it < 3; it++) {
      base = smooth(t, y.map((v, i) => v - of(pattern, t[i])), width);
      if (nc) pattern = lsq(data.map(([q]) => [1, ...cyc(q)]), y.map((v, i) => v - base[i])).slice(1);
    }
    base = smooth(t, y.map((v, i) => v - of(pattern, t[i])), width);
  }
  const cycle = t.map((q) => (nc ? of(pattern, q) : 0)), rest = y.map((v, i) => v - base[i] - cycle[i]), rms = Math.sqrt(rest.reduce((a, r) => a + r * r, 0) / rest.length);
  const at = (q) => season(grow ? pattern.slice(0, nc / 2).map((a, i) => a + (pattern[nc / 2 + i] * (q - T0)) / 30) : pattern);
  return { t, base, cycle, rest, rms, ...regular(t, rest), at };
}
/** Local parabola with weights (1 − u²)², u = distance / (width/2). Evenly spaced months are assumed only for the search window. */
export function smooth(t, y, width) {
  const h = width / 2, n = t.length, out = new Array(n); let a = 0, b = 0;
  for (let i = 0; i < n; i++) {
    while (t[a] < t[i] - h) a++; while (b < n && t[b] <= t[i] + h) b++;
    let s0 = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, r0 = 0, r1 = 0, r2 = 0;
    for (let j = a; j < b; j++) { const d = t[j] - t[i], u = d / h, w = (1 - u * u) ** 2, d2 = d * d; s0 += w; s1 += w * d; s2 += w * d2; s3 += w * d2 * d; s4 += w * d2 * d2; r0 += w * y[j]; r1 += w * d * y[j]; r2 += w * d2 * y[j]; }
    const D = s0 * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s2 * s3) + s2 * (s1 * s3 - s2 * s2);
    out[i] = Math.abs(D) > 1e-12 ? (r0 * (s2 * s4 - s3 * s3) - s1 * (r1 * s4 - r2 * s3) + s2 * (r1 * s3 - r2 * s2)) / D : r0 / s0;
  }
  return out;
}
/** What order is left in the rest: a mean pattern through the year (peak to trough of the 12 month means), and slow drifts (likeness of one month to the next, after every season, fitted or not, is removed). */
function regular(t, r) {
  const m = new Array(12).fill(0), k = new Array(12).fill(0); t.forEach((q, i) => { const j = Math.floor(((q % 1) * 12) + 1e-6) % 12; m[j] += r[i]; k[j]++; });
  const mean = m.map((x, i) => x / Math.max(1, k[i])), rows = t.map((q) => { const s = waves(q, 4); return [1, ...s, ...s.map((x) => (x * (q - 1992)) / 30)]; }), c = lsq(rows, r), d = r.map((x, i) => x - rows[i].reduce((s, q, j) => s + q * c[j], 0));
  let a = 0, b = 0; for (let i = 1; i < d.length; i++) if (t[i] - t[i - 1] < 0.09) { a += d[i] * d[i - 1]; b += d[i] * d[i]; }
  return { monthly: mean, yearly: Math.max(...mean) - Math.min(...mean), likeness: a / b };
}
/** Student's t for a two-sided 99% range, by degrees of freedom from 4 on. */
const T99 = [4.604, 4.032, 3.707, 3.499, 3.355, 3.25, 3.169, 3.106, 3.055, 3.012, 2.977, 2.947];
/** Swing in non-overlapping windows of `width` years. From six windows on, a line through them: `range` is the 99% range of its slope, `clear` whether that range leaves out zero. Fewer points can lie near a line by luck, so they get no line. */
export function swings(data, width, H = 3) {
  const out = []; for (let start = data[0][0] - 1 / 24; start + width <= data.at(-1)[0] + 1 / 24 + 1e-9; start += width) { const mid = start + width / 2, n = data.filter(([t]) => Math.abs(t - mid) <= width / 2).length; if (n >= width * 10) out.push({ mid, swing: windowFit(data, mid, width, H, 2).swing }); }
  if (out.length < 6) return { points: out, line: null };
  const fit = line(out.map((p) => p.mid), out.map((p) => p.swing)), range = fit.se * T99[Math.min(out.length - 6, T99.length - 1)]; return { points: out, line: fit, range, clear: Math.abs(fit.slope) > range };
}
/** Growth in each calendar year: seasonally adjusted mean of November to February, minus the same one year earlier. */
export function yearlyGrowth(data) {
  const s = split(data, { trend: 'window', width: 2.5, H: 3, grow: true }), adj = new Map(data.map(([t, y], i) => [Math.round(t * 12 - 0.5), y - s.cycle[i]])), out = [];
  const turn = (y) => { let s = 0; for (const m of [-2, -1, 0, 1]) s += adj.get(y * 12 + m) ?? NaN; return s / 4; };
  for (let y = 1959; y <= 2025; y++) { const a = turn(y), b = turn(y + 1); if (Number.isFinite(b - a)) out.push([y, b - a]); }
  return out;
}
/** Growth = a + b·(year − 1992) + c·index, index = mean of the 12 months that end `lag` months before the end of the year. */
export function ninoFit(growth, nino, lag, skip = () => false) {
  const at = new Map(nino.map(([t, x]) => [Math.round(t * 12 - 0.5), x])), rows = growth.map(([y, g]) => { let s = 0; for (let m = 0; m < 12; m++) s += at.get(y * 12 + m - lag) ?? NaN; return { y, g, x: s / 12, used: !skip(y) }; }), use = rows.filter((r) => r.used && Number.isFinite(r.x));
  const c = lsq(use.map((r) => [1, r.y - 1992, r.x]), use.map((r) => r.g)), res = (key) => { const q = lsq(use.map((r) => [1, r.y - 1992]), use.map((r) => r[key])); return use.map((r) => r[key] - q[0] - q[1] * (r.y - 1992)); }, a = res('g'), b = res('x');
  const dot = (p, q) => p.reduce((s, v, i) => s + v * q[i], 0); rows.forEach((r) => { r.above = r.g - c[0] - c[1] * (r.y - 1992); }); return { rows, trend: (y) => c[0] + c[1] * (y - 1992), perDegree: c[2], r: dot(a, b) / Math.sqrt(dot(a, a) * dot(b, b)) };
}

/* ── 7.11: carbon, ¹³C, ¹⁴C and oxygen in air, plants, soil and a layered ocean ── */
export const FIRST = 1850, LAST = 2023, PGC_PER_PPM = 2.124;
/** Fall of O₂/N₂ in per meg for each PgC burned with one O₂ per carbon atom: 10¹⁵ g / 12.011 g per mol, over 3.706·10¹⁹ mol of O₂. */
export const PER_MEG = (1e15 / 12.011 / 3.706e19) * 1e6;
export const BASE = {
  npp: 56.5, plants: 450, soil: 1700, // PgC/yr (half of AR6's 113 PgC/yr of photosynthesis) and PgC; mean stay on land 38 years
  gas: 54, rho: 9, mixed: 100, depth: 4200, // gross air–sea exchange (AR6); 9 PgC per metre of depth, so 900 in the mixed layer
  mix: 6000, beta: 0.14, // the two fitted numbers: vertical mixing (m²/yr) and growth of plants with ln CO₂
  plant13: 18, sea13: 8.6, down13: 2, // ‰: plants below air; sea water above air in balance; loss on entering the sea
  life14: 5700 / Math.LN2, land: 1.05, // mean life of ¹⁴C in years; O₂ per C in the land sink (Resplandy et al. 2019, as used in the Global Carbon Budget)
};
/** Ocean layers: thickness h (mixed layer first, then growing downward) and conductance g between neighbours, m/yr. */
function layers(p, nz) {
  const n = nz - 1, first = 1600 / nz, rest = p.depth - p.mixed, len = (q) => (first * (q ** n - 1)) / (q - 1); let a = 1.0001, b = 2; for (let i = 0; i < 60; i++) { const q = (a + b) / 2; if (len(q) < rest) a = q; else b = q; }
  const h = [p.mixed]; for (let i = 0; i < n; i++) h.push(first * a ** i); return { h, g: h.slice(1).map((x, i) => (2 * p.mix) / (x + h[i])) };
}
/** Pressure of CO₂ over the mixed layer relative to its start, from the relative change x of its carbon (fit to the seawater chemistry of 7.15 at 18 °C, 286–500 ppm). */
export const buffer = (x) => Math.exp(x * (9.519 + 15.156 * x));
/**
 * Yearly states 1850–2023 for a list of sources { source(year) → PgC/yr, from: 'rock' | 'land' | 'sea', d13 (‰, null = fresh plants), o2 (O₂ used per C) }.
 * swap 0–1: how much of the two-way exchange carries isotopes; the net flows of carbon do not depend on it.
 */
export function run(parts, { swap = 1, params = {}, steps = 5, nz = 16 } = {}) {
  const p = { ...BASE, ...params }, A0 = CO2[0] * PGC_PER_PPM, { h, g } = layers(p, nz), C0 = h.map((d) => p.rho * d), dt = 1 / steps, lam = 1 / p.life14, r0 = 1 + ISOTOPES[0][1] / 1000, d0 = 1 + ISOTOPES[0][0] / 1000;
  // Natural ¹⁴C: solve for the steady ratios of plants, soil and sea under the air of 1850; production makes up for all decay.
  const n = nz + 2, M = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  M[0][0] = p.npp + lam * p.plants; b[0] = p.npp * r0; M[1][0] = -p.npp; M[1][1] = p.npp + lam * p.soil; M[2][2] = p.gas; b[2] = p.gas * r0;
  for (let i = 0; i < nz; i++) { const k = i + 2; M[k][k] += lam * C0[i]; if (i < nz - 1) { const f = g[i] * p.rho; M[k][k] += f; M[k][k + 1] -= f; M[k + 1][k + 1] += f; M[k + 1][k] -= f; } }
  const eq = solve(M, b), nat = { land: p.npp * (r0 - eq[1]), sea: p.gas * (r0 - eq[2]) }, made = lam * A0 * r0 + nat.land + nat.sea;
  const aP = 1 - p.plant13 / 1000, aD = 1 - p.down13 / 1000, sea0 = d0 + p.sea13 / 1000, aU = (d0 * aD) / sea0;
  const old = []; { let z = 0; h.forEach((d, i) => { if (z >= 1000) old.push(i + 3); z += d; }); } const oldC = old.reduce((s, k) => s + C0[k - 3], 0);
  // c: carbon in PgC; y, z: carbon × (1 + δ¹³C), carbon × (1 + Δ¹⁴C). Boxes: 0 air, 1 plants, 2 soil, 3… sea from the top down.
  const N = nz + 3, c = Float64Array.from([A0, p.plants, p.soil, ...C0]), y = Float64Array.from([A0 * d0, p.plants * d0 * aP, p.soil * d0 * aP, ...C0.map((q) => q * sea0)]), z = Float64Array.from([A0 * r0, p.plants * eq[0], p.soil * eq[1], ...C0.map((q, i) => q * eq[i + 2])]);
  const dc = new Float64Array(N), dy = new Float64Array(N), dz = new Float64Array(N), rows = [], land0 = p.plants + p.soil, sum = (a) => a.reduce((s, q) => s + q, 0), sea = sum(C0); let added = 0, o2 = 0, dug = 0;
  const book = () => rows.push({ year: FIRST + rows.length, ppm: c[0] / PGC_PER_PPM, d13: (y[0] / c[0] - 1) * 1000, D14: (z[0] / c[0] - 1) * 1000, o2, sea: sum(c.subarray(3)) - sea, land: c[1] + c[2] - land0, air: c[0] - A0, added, dug, surface14: (z[3] / c[3] - 1) * 1000 });
  const one = (gross, net, n0) => n0 + swap * (gross - n0) + (1 - swap) * net; book();
  for (let Y = FIRST; Y < LAST; Y++) {
    const E = parts.map((q) => q.source(Y));
    for (let k = 0; k < steps; k++) {
      dc.fill(0); dy.fill(0); dz.fill(0);
      const ra = y[0] / c[0], qa = z[0] / c[0], up = p.npp * (1 + p.beta * Math.log(c[0] / A0)), fall = (p.npp * c[1]) / p.plants, resp = (p.npp * c[2]) / p.soil, nl = up - resp, x1 = y[1] / c[1], x2 = y[2] / c[2], w1 = z[1] / c[1], w2 = z[2] / c[2];
      dc[0] -= nl; dc[1] += up - fall; dc[2] += fall - resp; dy[1] += up * ra * aP - fall * x1; dz[1] += up * qa - fall * w1; dy[2] += fall * x1 - resp * x2; dz[2] += fall * w1 - resp * w2;
      dy[0] -= one(up * ra * aP - resp * x2, nl * (nl > 0 ? ra * aP : x2), 0); dz[0] -= one(up * qa - resp * w2, nl * (nl > 0 ? qa : w2), nat.land);
      const down = (p.gas * c[0]) / A0, back = p.gas * buffer(c[3] / C0[0] - 1), ns = down - back, rm = y[3] / c[3], qm = z[3] / c[3], fy = down * ra * aD - back * rm * aU, fz = down * qa - back * qm;
      dc[0] -= ns; dc[3] += ns; dy[3] += fy; dz[3] += fz; dy[0] -= one(fy, ns * (ns > 0 ? ra * aD : rm * aU), 0); dz[0] -= one(fz, ns * (ns > 0 ? qa : qm), nat.sea);
      for (let i = 0; i < nz - 1; i++) { const a = i + 3, u = 1 / h[i], v = 1 / h[i + 1], F = g[i] * (c[a] * u - c[a + 1] * v), G = g[i] * (y[a] * u - y[a + 1] * v), H = g[i] * (z[a] * u - z[a + 1] * v); dc[a] -= F; dc[a + 1] += F; dy[a] -= G; dy[a + 1] += G; dz[a] -= H; dz[a + 1] += H; }
      for (let i = 0; i < N; i++) dz[i] -= lam * z[i]; dz[0] += made;
      parts.forEach((q, j) => {
        const e = E[j], r13 = q.d13 === null ? x1 : 1 + q.d13 / 1000; dc[0] += e; dy[0] += e * r13; added += e * dt; o2 -= e * q.o2 * PER_MEG * dt;
        if (q.from === 'rock') { dug += e * dt; return; }
        for (const m of q.from === 'land' ? [1, 2] : old) { const f = e * (q.from === 'land' ? 0.5 : C0[m - 3] / oldC), w = z[m] / c[m]; dc[m] -= f; dy[m] -= f * r13; dz[m] -= f * w; dz[0] += f * w; }
      });
      o2 += nl * p.land * PER_MEG * dt; for (let i = 0; i < N; i++) { c[i] += dc[i] * dt; y[i] += dy[i] * dt; z[i] += dz[i] * dt; }
    }
    book();
  }
  return rows;
}
const total = (a) => a.slice(0, LAST - FIRST).reduce((s, x) => s + x, 0), dug = EMISSIONS.map((r) => r[0] - r[2]), cleared = EMISSIONS.map((r) => r[1]);
/** What the books say, PgC added from 1850 to the start of 2023. */
export const BOOKS = { fossil: total(dug), land: total(cleared) };
export const SUSPECTS = {
  volcano: { from: 'rock', o2: 0, d13: -5 }, fossil: { from: 'rock', o2: 1.4, d13: -26 }, plants: { from: 'land', o2: 1.05, d13: null }, sea: { from: 'sea', o2: 0, d13: -10 },
};
/** One suspect adds `amount` PgC with the timing of the recorded fossil emissions. */
export const accuse = (who, amount, d13) => [{ ...SUSPECTS[who], ...(d13 === undefined ? {} : { d13 }), source: (y) => (amount * dug[y - FIRST]) / BOOKS.fossil }];
/** Fossil fuel and land clearing as recorded by the Global Carbon Budget. */
export const recorded = (d13 = -26) => [{ ...SUSPECTS.fossil, d13, source: (y) => dug[y - FIRST] }, { ...SUSPECTS.plants, source: (y) => cleared[y - FIRST] }];
/** Mean yearly loop of two records: [ppm above trend, ‰ above trend] for the 12 months, with the slope and the source it points to. */
export function yearlyLoop(co2, c13) {
  const months = new Map(co2.map((q) => [Math.round(q[0] * 12), q[1]])), both = c13.filter(([t]) => months.has(Math.round(t * 12))), a = split(both.map(([t]) => [t, months.get(Math.round(t * 12))]), { trend: 'window', width: 5, H: 2 }), b = split(both, { trend: 'window', width: 5, H: 2 });
  const mean = (s) => { const v = new Array(12).fill(0), k = new Array(12).fill(0); s.t.forEach((t, i) => { const m = Math.floor((t % 1) * 12 + 1e-6) % 12; v[m] += s.rest[i] + s.cycle[i]; k[m]++; }); const w = v.map((x, i) => x / k[i]), c = w.reduce((p, q) => p + q, 0) / 12; return w.map((x) => x - c); };
  const x = mean(a), y = mean(b), avg = (r, i) => r.reduce((s, q) => s + q[i], 0) / r.length, C = avg(both.map(([t]) => [months.get(Math.round(t * 12))]), 0), d = avg(both, 1), slope = line(x, y).slope; return { loop: x.map((q, i) => [q, y[i]]), slope, C, d, source: d + slope * C };
}
/** The single source that simple mixing would need: least squares of δ·C against C, 1850–2023. */
export const naiveSource = () => line(ISOTOPES.map((_, i) => CO2[i]), ISOTOPES.map((r, i) => r[0] * CO2[i])).slope;
/** Simple mixing from the air of 1850 with one source and no exchange. */
export const mixed = (ppm, d13) => (ISOTOPES[0][0] * CO2[0] + d13 * (ppm - CO2[0])) / ppm;
/** Change of Δ¹⁴C per year around `mid` over `width` years: observed, by fossil dilution, and by everything else (‰ per year). */
export function pushes(mid, width) {
  const i0 = Math.round(mid - width / 2) - FIRST, i1 = i0 + width; let f = 0; for (let i = i0; i < i1; i++) { const R = 1000 + (ISOTOPES[i][1] + ISOTOPES[i + 1][1]) / 2, C = ((CO2[i] + CO2[i + 1]) / 2) * PGC_PER_PPM; f -= (R * dug[i]) / C / width; }
  const seen = (ISOTOPES[i1][1] - ISOTOPES[i0][1]) / width; return { from: FIRST + i0, to: FIRST + i1, seen, fossil: f, rest: seen - f };
}
/** ¹⁴C atoms in the air relative to 1950 (= 1). */
export const atoms = (year) => { const q = (y) => (1 + ISOTOPES[y - FIRST][1] / 1000) * CO2[y - FIRST]; return q(year) / q(1950); };
/** The four tests of a run against the records: value in the model, measured value, tolerance, verdict. */
export function judge(rows) {
  const at = (y) => rows[y - FIRST], test = (model, seen, within) => ({ model, seen, within, ok: Math.abs(model - seen) <= within });
  return {
    co2: test(at(2023).ppm, CO2[173], 5), c13: test(at(2023).d13, ISOTOPES[173][0], 0.4), c14: test(at(1950).D14 - at(1850).D14, ISOTOPES[100][1] - ISOTOPES[0][1], 7),
    o2: test((at(2023).o2 - at(1991).o2) / 32, (OXYGEN[32] - OXYGEN[0]) / 32, 6),
  };
}
/** All stations of the latitude view, north to south; the long continuous records replace the flasks where they exist. */
export const STATIONS = [
  ...FLASKS, { id: 'brw', name: 'Utqiaġvik, Alaska', lat: 71.3, data: LONG.brw }, { id: 'mlo', name: 'Mauna Loa, Hawaii, 3.4 km up', lat: 19.4, high: true, data: LONG.mlo }, { id: 'spo', name: 'South Pole', lat: -90, data: LONG.spo },
].sort((a, b) => b.lat - a.lat);
