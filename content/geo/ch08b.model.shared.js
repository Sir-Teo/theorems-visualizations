// Models for GEO 8.4, 8.5, 8.6 and 8.9: a stirred layer, column budgets from a reanalysis, the drag balance of the trades, the energy flux equator, and rings of air under Hadley's rule and under angular momentum.
import { CELL, EDDY, GROUND, LANDBITS, RAIN, RAINZ, SINK, SINKZ } from './ch08b.data.shared.js';

export const RAD = Math.PI / 180, TAU = 2 * Math.PI, A = 6.371e6, OMEGA = 7.2921e-5, DAY = 86400, GRAV = 9.80665, SPIN = OMEGA * A; // SPIN: eastward speed of the ground at the equator, m/s
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), coriolis = (lat, spin = 1) => 2 * OMEGA * spin * Math.sin(lat * RAD);
const seq = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ── 8.4a: waves stirred in a layer ── Small barotropic waves exp(ik(x - ct)) in a channel with v = 0 at y = +-Y, on air at rest: steady response to a vorticity source S(y) that moves west at speed C,
   with vorticity lost at the rate K(y). i k C z + K z + i k beta p = S, z = p'' - k^2 p. The push on the mean wind is the mean of v'z' = -d(u'v')/dy, so its sum over the channel is exactly zero. */
export const LAYER = { Y: 4000, n: 400, k: TAU / 5e6, C: 5, beta: 1.6e-11, source: 6e-11, loss: 4 }; // km; points; one wave = 5000 km; m/s; 1/(m s) near 45 degrees; 1/s2; days
export const BREAK = { all: () => 1, outside: (d) => 1 - Math.exp(-(d ** 4)), inside: (d) => Math.exp(-d * d), none: () => 0 }; // d = distance from the middle of the stirred band, in units chosen in stir()
export function stir(at, width, where) {
  const { Y, n, k, C, beta, source, loss } = LAYER, h = (2e3 * Y) / n, N = n - 1, o = 1 / h / h, cr = new Float64Array(N), ci = new Float64Array(N), dr = new Float64Array(N), di = new Float64Array(N), re = new Float64Array(n + 1), im = new Float64Array(n + 1), push = new Float64Array(n + 1), flux = new Float64Array(n + 1), breaks = new Float64Array(n + 1);
  const y = (i) => -Y + (i * 2 * Y) / n, reach = where === 'outside' ? 2 * width : width;
  for (let i = 0; i <= n; i++) breaks[i] = BREAK[where]((y(i) - at) / reach);
  for (let i = 0; i < N; i++) {
    const S = source * Math.exp(-(((y(i + 1) - at) / width) ** 2)), K = breaks[i + 1] / (loss * DAY), w = k * C, m = K * K + w * w; let r = -2 * o - k * k + (k * beta * w) / m, q = (k * beta * K) / m, a = (S * K) / m, b = (-S * w) / m;
    if (i) { r -= o * cr[i - 1]; q -= o * ci[i - 1]; a -= o * dr[i - 1]; b -= o * di[i - 1]; }
    const s = r * r + q * q; cr[i] = (o * r) / s; ci[i] = (-o * q) / s; dr[i] = (a * r + b * q) / s; di[i] = (b * r - a * q) / s;
  }
  for (let i = N - 1; i >= 0; i--) { re[i + 1] = dr[i] - (i < N - 1 ? cr[i] * re[i + 2] - ci[i] * im[i + 2] : 0); im[i + 1] = di[i] - (i < N - 1 ? cr[i] * im[i + 2] + ci[i] * re[i + 2] : 0); }
  // flux u'v' on the half points, exact partner of the push: u = -dp/dy, v = ikp
  const half = new Float64Array(n); for (let i = 0; i < n; i++) half[i] = (-k * (im[i + 1] * re[i] - re[i + 1] * im[i])) / (2 * h);
  for (let i = 1; i < n; i++) push[i] = -(half[i] - half[i - 1]) / h; for (let i = 1; i < n; i++) flux[i] = (half[i] + half[i - 1]) / 2; flux[0] = half[0]; flux[n] = half[n - 1];
  if (where === 'none') { push.fill(0); flux.fill(0); } // a real equation: the two are zero up to rounding
  let east = 0, west = 0, top = 0, speed = 0; for (let i = 0; i <= n; i++) { if (push[i] > 0) east += push[i]; else west -= push[i]; const m = Math.hypot(re[i], im[i]); if (m > top) top = m; } speed = k * top;
  return { y, re, im, push, flux, breaks, east, west, top, speed }; // push m/s2; flux m2/s2; speed: strongest north-south wind of the wave, m/s
}
/** Share of all push, counted without sign, that falls outside the stirred band of half-width `width` (km) round `at`. */
export function outside(r, at, width) { let out = 0, all = 0; r.push.forEach((p, i) => { all += Math.abs(p); if (Math.abs(r.y(i) - at) > width + 1e-6) out += Math.abs(p); }); return all ? out / all : 0; }

/* ── 8.4b: ERA5, 3 degrees ── */
export const LAT3 = seq(-90, 90, 60, (x) => x), LAT25 = seq(-90, 90, 72, (x) => x), RAINLAT = seq(-88.75, 88.75, 71, (x) => x);
const EDGE = [0, ...EDDY.lev.slice(1).map((p, i) => (p + EDDY.lev[i]) * 50), EDDY.lev[EDDY.lev.length - 1] * 100]; // Pa
const done = {};
/** By latitude: column sum of u*v* (N/m), push on the ground (0.001 N/m2), wind at 1000 hPa, and at 200 hPa eddy convergence and Coriolis force (m/s per day). */
export function eddies(season) {
  if (done[season]) return done[season]; const E = EDDY[season], n = LAT3.length, l200 = EDDY.lev.indexOf(200), uv = (l, j) => E.uv[l * n + j] / 10, c = LAT3.map((q) => Math.cos(q * RAD));
  const column = LAT3.map((_, j) => EDDY.lev.reduce((s, _, l) => s + uv(l, j) * (EDGE[l + 1] - EDGE[l]), 0) / GRAV), in2 = (j) => j >= 2 && j <= n - 3;
  const push = LAT3.map((_, j) => (j && j < n - 1 ? (-(column[j + 1] * c[j + 1] ** 2 - column[j - 1] * c[j - 1] ** 2) / (6 * RAD) / (A * c[j] ** 2)) * 1e3 : 0)), wind = E.u1000.map((x) => x / 10);
  const eddy = LAT3.map((_, j) => (in2(j) ? (-(uv(l200, j + 2) * c[j + 2] ** 2 - uv(l200, j - 2) * c[j - 2] ** 2) / (12 * RAD) / (A * c[j] ** 2)) * DAY : 0)), turn = LAT3.map((q, j) => (in2(j) ? coriolis(q) * ((E.v200[j - 1] + E.v200[j] + E.v200[j + 1]) / 300) * DAY : 0));
  let east = 0, west = 0; push.forEach((p, j) => { const x = p * 1e-3 * c[j] ** 2 * TAU * A * A * A * 3 * RAD; if (x > 0) east += x; else west -= x; }); // torque of the column push on the ground, N m
  return (done[season] = { uv, column, push, wind, eddy, turn, east, west, carried: column.map((x, j) => x * c[j] ** 2 * TAU * A * A) });
}
/** Share of the area between lo and hi degrees, both sides, where push and wind near the ground have the same sign. */
export function agree(season, lo = 15, hi = 75) { const e = eddies(season); let a = 0, b = 0; LAT3.forEach((q, j) => { if (Math.abs(q) < lo || Math.abs(q) > hi) return; const w = Math.cos(q * RAD); b += w; if (e.push[j] * e.wind[j] > 0) a += w; }); return a / b; }
/** Bilinear value in a table of rows (levels) by latitude; levels in hPa, interpolated in pressure. */
export function section(rows, levels, nlat) { const step = 180 / (nlat - 1); return (lat, p) => { let l = 1; while (l < levels.length - 1 && levels[l] < p) l++; const w = clamp((p - levels[l - 1]) / (levels[l] - levels[l - 1]), 0, 1), x = clamp((lat + 90) / step, 0, nlat - 1 - 1e-9), j = Math.floor(x), u = x - j, g = (r) => rows[r * nlat + j] * (1 - u) + rows[r * nlat + j + 1] * u; return g(l - 1) * (1 - w) + g(l) * w; }; }
const upT = {}, tLev = [...CELL.lev].reverse();
export const uvAt = (s) => { const f = section(EDDY[s].uv, EDDY.lev, 61); return (lat, p) => f(lat, p) / 10; };
/** 10^10 kg/s, positive = northward aloft. */
export const psiAt = (s) => { const f = section(CELL[s].psi, CELL.psiLev, 73); return (lat, p) => f(lat, p) / 100; };
export const tempAt = (s) => { if (!upT[s]) upT[s] = [...CELL.lev.keys()].reverse().flatMap((l) => CELL[s].T.slice(l * 73, l * 73 + 73)); const f = section(upT[s], tLev, 73); return (lat, p) => f(lat, p) / 10; };
/** What the overturning at this latitude does, from the flow and the temperature contrast at 500 hPa over 10 degrees. */
export function cellKind(season, lat) { const p = psiAt(season)(lat, 500), T = tempAt(season), d = T(Math.min(90, lat + 5), 500) - T(Math.max(-90, lat - 5), 500); return { psi: p, contrast: d, kind: Math.abs(p) < 0.3 || Math.abs(d) < 1 ? 'weak' : p * d < 0 ? 'direct' : 'indirect' }; } // northward aloft toward colder air is direct

/* ── 8.5a: rain and the rule for deserts ── */
export const LAND = Uint8Array.from({ length: 72 * 144 }, (_, i) => (parseInt(LANDBITS[i >> 2], 16) >> (3 - (i & 3))) & 1);
export const cellOf = (lon, lat) => { const j = clamp(Math.floor((lat + 90) / 2.5), 0, 71), i = Math.floor((((lon % 360) + 360) % 360) / 2.5) % 144; return { i: j * 144 + i, row: j, col: i, lat: -88.75 + 2.5 * j, lon: ((1.25 + 2.5 * i + 180) % 360) - 180, rain: RAIN[j * 144 + i], land: LAND[j * 144 + i] === 1 }; };
/** Vertical motion at 500 hPa in hPa per day, positive = sinking; the table ends at 60 degrees. */
export function sinking(season, lon, lat) { const y = clamp((lat + 60) / 2.5, 0, 48 - 1e-9), j = Math.floor(y), v = y - j, x = (((lon % 360) + 360) % 360) / 5, i = Math.floor(x), u = x - i, g = (a, b) => SINK[season][a * 72 + (b % 72)]; return ((1 - v) * ((1 - u) * g(j, i) + u * g(j, i + 1)) + v * ((1 - u) * g(j + 1, i) + u * g(j + 1, i + 1))) * 0.864; }
export const DRY = 250, SCORED = 60; // mm a year; the rule is scored on land between 60S and 60N
let sinkCells = null; const sinks = () => (sinkCells ??= Uint8Array.from({ length: 72 * 144 }, (_, i) => { const lat = -88.75 + 2.5 * Math.floor(i / 144); return Math.abs(lat) < SCORED && sinking('annual', 1.25 + 2.5 * (i % 144), lat) > 0 ? 1 : 0; }));
/** 0 not scored (sea, or beyond 60 degrees), 1 rightly not called, 2 dry and called desert, 3 dry but missed, 4 called desert but not dry. */
export function judge(lo, hi, needSink) {
  const S = sinks(), kind = new Uint8Array(72 * 144), sum = [0, 0, 0, 0, 0];
  for (let c = 0; c < kind.length; c++) { const lat = -88.75 + 2.5 * Math.floor(c / 144), q = Math.abs(lat); if (!LAND[c] || q > SCORED) continue; const dry = RAIN[c] < DRY, says = q >= lo && q <= hi && (!needSink || S[c]); kind[c] = dry ? (says ? 2 : 3) : says ? 4 : 1; sum[kind[c]] += Math.cos(lat * RAD); }
  const dry = sum[2] + sum[3], said = sum[2] + sum[4], all = dry + sum[1] + sum[4]; return { kind, caught: sum[2] / dry, right: said ? sum[2] / said : null, base: dry / all, said: said / all };
}
export const zonalRain = RAINLAT.map((_, j) => RAIN.slice(j * 144, j * 144 + 144).reduce((a, b) => a + b, 0) / 144);
export const sinkMean = SINKZ.map((x) => (x / 10) * 0.864); // hPa per day at the latitudes LAT25

/* ── 8.5b: trades from the drag balance f v = u / T ── */
export const ground = (season) => ({ u: GROUND[season].u.map((x) => x / 100), v: GROUND[season].v.map((x) => x / 100) });
export const slab = (lat, v, T, spin = 1) => coriolis(lat, spin) * v * T * DAY;
/** Root-mean-square miss and agreement of direction between 10 and 25 degrees, both sides (14 latitudes). */
export function tradeFit(season, T, spin = 1) { const g = ground(season); let e = 0, n = 0, same = 0; LAT25.forEach((q, j) => { const w = Math.abs(q); if (w < 10 || w > 25) return; const m = slab(q, g.v[j], T, spin); e += (m - g.u[j]) ** 2; n++; if (m * g.u[j] > 0) same++; }); return { rms: Math.sqrt(e / n), same, n }; }

/* ── 8.5c: the energy flux equator, to first order ── F0: northward energy carried by the air across the whole equator, PW; N0: net energy input to the air there, W/m2. */
export const PER_PW = 1e15 / (TAU * A); // W per metre of the equator
export const fluxEquator = (F0, N0) => (N0 > 0 ? (-F0 * PER_PW) / (A * N0) / RAD : null);
export const fluxNeeded = (lat, N0) => (-lat * RAD * A * N0) / PER_PW;
export const rainAt = (month, j) => RAINZ[month * 72 + j] / 100;
export function rainCentre(month) { let a = 0, b = 0; RAINLAT.forEach((q, j) => { if (Math.abs(q) > 20) return; const w = Math.cos(q * RAD) * rainAt(month, j); a += w * q; b += w; }); return a / b; }

/* ── 8.6 and 8.9: rings ── */
/** Eastward wind of a ring moved from latitude p to q, at rest at the start. 'speed' = Hadley's rule (keeps its eastward speed), 'spin' = keeps its angular momentum. */
export const ring = (rule, p, q) => { const a = Math.cos(p * RAD), b = Math.cos(q * RAD); return rule === 'speed' ? SPIN * (a - b) : (SPIN * (a * a - b * b)) / b; };
export const ratio = (p, q) => 1 + Math.cos(p * RAD) / Math.cos(q * RAD);
/** Longitude gained by the ring on a journey of T days at even speed; [latitude, degrees east]. */
export function drift(rule, p, q, T, n = 240) { const out = [[p, 0]]; let lon = 0; for (let i = 0; i < n; i++) { const m = p + ((q - p) * (i + 0.5)) / n; lon += ((ring(rule, p, m) / (A * Math.cos(m * RAD))) * ((T * DAY) / n)) / RAD; out.push([p + ((q - p) * (i + 1)) / n, lon]); } return out; }
/** One step from latitude p to q without drag, for a ring that already has the wind u. */
const step = (rule, u, p, q) => { const a = Math.cos(p * RAD), b = Math.cos(q * RAD); return rule === 'speed' ? u + SPIN * (a - b) : (u * a + SPIN * (a * a - b * b)) / b; };
/** Journey along the ground from p to q at speed v (m/s), wind lost to drag in the time T (days): [latitude, wind]; `felt` is what the ground received, per unit mass: the sum of the losses, times the distance from the axis for 'spin'. */
export function dragged(rule, p, q, v, T, u0 = 0, steps = 0) { const days = (Math.abs(q - p) * RAD * A) / v / DAY, n = steps || clamp(Math.ceil((3 * days) / T), 300, 1200), keep = Math.exp(-days / n / T / 2), // half of the drag before and half after each step of the journey
  out = [[p, u0]]; let u = u0, east = 0, west = 0; for (let i = 0; i < n; i++) { const a = p + ((q - p) * i) / n, b = p + ((q - p) * (i + 1)) / n, arm = (z) => (rule === 'speed' ? 1 : Math.cos(z * RAD)), w = step(rule, u * keep, a, b), lost = (1 - keep) * (u * arm(a) + w * arm(b)); u = w * keep; if (lost > 0) east += lost; else west -= lost; out.push([b, u]); } return { rows: out, days, end: u, east, west }; }
export const windAt = (rows, lat) => { for (let i = 1; i < rows.length; i++) { const [a, x] = rows[i - 1], [b, y] = rows[i]; if ((lat - a) * (lat - b) <= 0) return x + ((lat - a) / (b - a)) * (y - x); } return null; };
/** Drag time at which a ring from p has the easterly wind `want` (m/s, positive number) at latitude q; null if it never does. */
export function dragFor(rule, p, q, v, want) { const f = (T) => -dragged(rule, p, q, v, T).end; let a = 0.01, b = 1e4; if (f(b) < want || f(a) > want) return null; for (let i = 0; i < 60; i++) { const m = Math.sqrt(a * b); if (f(m) < want) a = m; else b = m; } return Math.sqrt(a * b); }
/** Hadley's circulation, lap after lap: along the ground from `out` degrees to the equator with drag, back aloft without it. Lap 0 starts from rest at `out`. */
export function laps(rule, out, v, T, n) { const all = []; let u = 0; for (let i = 0; i < n; i++) { const g = dragged(rule, out, 0, v, T, u, 200); all.push({ ...g, start: u }); u = step(rule, g.end, 0, out); } return all; }
export const settled = (rule, out, v, T) => { const g0 = dragged(rule, out, 0, v, T, 0, 200), g1 = dragged(rule, out, 0, v, T, 1, 200), r0 = step(rule, g0.end, 0, out), r1 = step(rule, g1.end, 0, out), u = r0 / (1 - (r1 - r0)); return { ...dragged(rule, out, 0, v, T, u, 200), start: u, left: r1 - r0 }; }; // linear map of one lap: fixed point, and the share of a difference left after a lap

/** Free motion on the turning Earth without drag, for `hours`; bearing in degrees clockwise from north. 'spin': the full equations for a level surface; 'speed': Hadley's rule taken at its word, east-west speed set by latitude only, no force north or south. Rows [hours, km east, km north, u, v]. */
export function launch(rule, lat0, speed, bearing, hours = 24, n = 288) {
  const u0 = speed * Math.sin(bearing * RAD), v0 = speed * Math.cos(bearing * RAD), dt = (hours * 3600) / n, f = ([x, p, u, v]) => { const c = Math.cos(p), s = Math.sin(p); return rule === 'speed' ? [u / c, v / A, OMEGA * s * v, 0] : [u / c, v / A, (2 * OMEGA * s + (u * s) / (A * c)) * v, -(2 * OMEGA * s + (u * s) / (A * c)) * u]; };
  let y = [0, lat0 * RAD, u0, v0]; const c0 = Math.cos(lat0 * RAD), out = [[0, 0, 0, u0, v0]], add = (a, k, h) => a.map((q, i) => q + h * k[i]);
  for (let i = 1; i <= n; i++) { const a = f(y), b = f(add(y, a, dt / 2)), c = f(add(y, b, dt / 2)), d = f(add(y, c, dt)); y = y.map((q, j) => q + (dt / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); out.push([(i * hours) / n, (y[0] * c0) / 1e3, ((y[1] - lat0 * RAD) * A) / 1e3, y[2], y[3]]); }
  return out;
}
/* ── 8.9 ── Hadley's own figures */
export const MILE = 1609.344, HIS = { ratio: 0.917, miles: 2083, equator: 2083 / 0.083, tropic: 23.5 }; // statute mile (our reading); the equator follows from the other two
/** Miles covered in one day by the ground at the equator and by a ring that came there from latitude p. */
export function sum(rule, p) { const c = p === HIS.tropic ? HIS.ratio : Math.cos(p * RAD), air = HIS.equator * (rule === 'speed' ? c : c * c); return { ground: HIS.equator, air, lag: HIS.equator - air, perMinute: (HIS.equator - air) / 1440, ms: ((HIS.equator - air) * MILE) / DAY, c }; }
/** Hadley's winds against the reanalysis on 5 degree belts from 5 to 60 degrees: he has air moving toward the equator everywhere, from the east up to `edge`, from the west beyond. */
export function verdict(season, edge) { const g = ground(season), rows = []; for (const s of [-1, 1]) for (let q = 5; q <= 60; q += 5) { const j = (s * q + 90) / 2.5; rows.push({ lat: s * q, u: g.u[j], v: g.v[j], his: [q < edge ? -1 : 1, -s] }); } return { rows, eastWest: rows.filter((r) => r.u * r.his[0] > 0).length, northSouth: rows.filter((r) => r.v * r.his[1] > 0).length }; }
/** Area under the wind near the ground with the lever arm: sums of u cos^2(lat) for west winds and for east winds, in m/s of a mean over all latitudes. */
export function winds(season) { const g = ground(season); let w = 0, e = 0, n = 0; LAT25.forEach((q, j) => { const c = Math.cos(q * RAD), x = g.u[j] * c * c; n += c; if (x > 0) w += x; else e -= x; }); return { west: w / n, east: e / n }; }
