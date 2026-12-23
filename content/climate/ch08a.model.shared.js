// Orbit and insolation for CLIMATE 8.1–8.3 and 8.12.
// Orbital elements: the trigonometric series of A. Berger (1978), "Long-Term Variations of Daily Insolation and Quaternary Climatic Changes",
// J. Atmos. Sci. 35, 2362. The numbers below are the published coefficients, read from the file shr_orb_mod.F90 of the CIME model code
// and rounded to the digits shown; no program code was copied. CIME is Copyright (c) 2017, University Corporation for Atmospheric Research (UCAR); Sandia Corporation;
// UChicago Argonne, LLC. Its licence permits use, copying and redistribution on condition that the copyright notice, the conditions and the disclaimer are kept; full text:
// https://github.com/ESMCI/cime/blob/cime5.8.0/LICENSE.TXT
// Each entry is amplitude, rate (arc seconds per year), phase (degrees);
// amplitudes are arc seconds for obliquity and precession, and eccentricity itself for the second list. Time counts from 1950.
const OBLIQUITY = `
  -2462.2214,31.609974,251.9025 -857.3232,32.620504,280.8325 -629.3232,24.172203,128.3057 -414.2805,31.983787,292.7252 -311.7633,44.828336,15.3747 308.9409,30.973257,263.7951
  -162.5534,43.668246,308.4258 -116.1078,32.246691,240.0099 101.119,30.599444,222.9725 -67.6856,42.681324,268.7809 24.9079,43.836462,316.7998 22.5811,47.439436,319.6024
  -21.1648,63.219948,143.805 -15.655,64.230478,172.7351 15.3937,1.01053,28.93 14.6661,7.437771,123.5968 -11.7273,55.782177,20.2082 10.2743,0.373813,40.8226
  6.4915,13.218362,123.4722 5.8539,62.583231,155.6977 -5.4872,63.593761,184.6277 -5.429,76.43831,267.2772 5.161,45.815258,55.0196 5.0786,8.448301,152.5268
  -4.0736,56.792707,49.1382 3.7227,49.747842,204.6609 3.3972,12.058272,56.5233 -2.8347,75.27822,200.3284 -2.6551,65.241008,201.6651 -2.5718,64.604291,213.5577
  -2.4712,1.647247,17.0374 2.4625,7.811584,164.4194 2.2464,12.207832,94.5422 -2.0756,63.856665,131.9124 -1.9714,56.15599,61.0309 -1.8813,77.44884,296.2073
  -1.8469,6.801054,135.4894 1.8187,62.209418,114.875 1.7602,20.656133,247.0691 -1.5429,48.344406,256.6114 1.4739,55.14546,32.1008 -1.4594,69.000539,143.6804
  1.4192,11.07135,16.8784 -1.1819,74.291298,160.6835 1.1756,11.047742,27.5932 -1.1316,0.636717,348.1074 1.0897,12.844549,82.6496`;
const ECCENTRICITY = `
  0.01860798,4.207205,28.620089 0.01627522,7.346091,193.788772 -.0130066,17.857263,308.307024 0.00988829,17.220546,320.199637 -.003367,16.846733,279.376984 0.00333077,5.199079,87.195
  -.002354,18.231076,349.129677 0.00140015,26.216758,128.443387 0.001007,6.359169,154.14388 0.000857,16.210016,291.269597 0.0006499,3.065181,114.860583 0.000599,16.583829,332.092251
  0.000378,18.49398,296.414411 -.000337,6.190953,145.76991 0.000276,18.867793,337.237063 0.000182,17.425567,152.092288 -.000174,6.186001,126.839891 -.000124,18.417441,210.667199
  0.0000125,0.667863,72.108838`;
const PRECESSION = `
  7391.0226,31.609974,251.9025 2555.1527,32.620504,280.8325 2022.7629,24.172203,128.3057 -1973.6518,0.636717,348.1074 1240.2322,31.983787,292.7252 953.8679,3.138886,165.1686
  -931.7537,30.973257,263.7951 872.3795,44.828336,15.3747 606.3545,0.991874,58.5749 -496.0274,0.373813,40.8226 456.9608,43.668246,308.4258 346.9462,32.246691,240.0099
  -305.8413,30.599444,222.9725 249.6173,2.147012,106.5937 -199.1027,10.511172,114.5182 191.0561,42.681324,268.7809 -175.2937,13.650058,279.6869 165.9069,0.986922,39.6448
  161.1286,9.874455,126.4108 139.7878,13.013341,291.5795 -133.5228,0.262904,307.2848 117.0674,0.004952,18.93 104.6907,1.142024,273.7596 95.3227,63.219948,143.805
  86.7825,0.205021,191.8927 86.0858,2.151964,125.5237 70.5894,64.230478,172.7351 -69.9719,43.836462,316.7998 -62.5817,47.439436,319.6024 61.545,1.384343,69.7526
  -57.9364,7.437771,123.5968 57.19,18.829299,217.6432 -57.0236,9.500642,85.5882 -54.2119,0.431696,156.2147 53.2834,1.16009,66.9489 52.1224,55.782177,20.2082
  -49.006,12.639528,250.7568 -48.3119,1.155138,48.0188 -45.4192,0.168216,8.3739 -42.2358,1.647247,17.0374 -34.7971,10.884985,155.3409 34.4624,5.610937,94.1709
  -33.8357,12.658184,221.112 33.6689,1.01053,28.93 -31.2522,1.983748,117.1498 -30.8799,14.023871,320.5095 28.4641,0.560178,262.3602 -27.1961,1.273434,336.2148
  27.0861,12.021467,233.0046 -26.3437,62.583231,155.6977 24.7254,63.593761,184.6277 24.6732,76.43831,267.2772 24.4273,4.28091,78.9281 24.0127,13.218362,123.4722
  21.715,17.818769,188.7132 -21.5375,8.359495,180.1364 18.1148,56.792707,49.1382 -16.9603,8.448301,152.5268 -16.1765,1.978796,98.2198 15.5568,8.863925,97.4808
  15.4847,0.186365,221.5376 15.2151,8.996212,168.2438 14.5047,6.771027,161.1199 -14.3873,45.815258,55.0196 13.1351,12.002811,262.6495 12.8776,75.27822,200.3284
  11.9867,65.241008,201.6651 11.9386,18.870667,294.6547 11.7031,22.009553,99.8233 11.6018,64.604291,213.5577 -11.2617,11.498094,154.1631 -10.4664,0.578834,232.7153
  10.4334,9.237738,138.3034 -10.2377,49.747842,204.6609 10.1934,2.147012,106.5938 -10.128,1.196895,250.4676 10.0289,2.133898,332.3345 -10.0034,0.173168,27.3039`;
const read = (s) => s.trim().split(/\s+/).map((r) => r.split(',').map(Number)), RAD = Math.PI / 180, SEC = RAD / 3600;
const OBL = read(OBLIQUITY), ECC = read(ECCENTRICITY), PRE = read(PRECESSION);
/** Solar constant used in this chapter part, W m⁻² (nominal solar luminosity at one astronomical unit). */
export const S0 = 1361;
export const YEAR = 365.2422, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = (d) => ((d % 360) + 360) % 360;
const PSI = 50.439273, ZETA = 3.392506, TILT0 = 23.320556;
/**
 * Orbit a number of thousand years before 1950: eccentricity e, tilt (obliquity, degrees), peri (longitude of perihelion from the moving
 * vernal equinox as astronomers count it, degrees; about 90 when the Earth is nearest the Sun at the December solstice) and p = e sin(peri), climatic precession.
 * With terms < 19 only the largest terms of the eccentricity series are kept.
 */
export function elements(ka, terms = ECC.length) {
  const t = -1000 * ka; let c = 0, s = 0, o = 0, m = 0;
  for (let i = 0; i < terms; i++) { const [a, r, b] = ECC[i], x = r * SEC * t + b * RAD; c += a * Math.cos(x); s += a * Math.sin(x); }
  for (const [a, r, b] of OBL) o += a * Math.cos(r * SEC * t + b * RAD);
  for (const [a, r, b] of PRE) m += a * Math.sin(r * SEC * t + b * RAD);
  const e = Math.hypot(c, s), peri = wrap(Math.atan2(s, c) / RAD + (PSI * t + m) / 3600 + ZETA);
  return { e, tilt: TILT0 + o / 3600, peri, p: e * Math.sin(peri * RAD) };
}
let HISTORY = null;
/** The elements every thousand years, 0 to 800 thousand years ago. */
export function history() {
  if (HISTORY) return HISTORY; // the same sums as elements(), with each term turned by a fixed angle per step instead of calling sin and cos
  const N = 801, c = new Float64Array(N), s = new Float64Array(N), o = new Float64Array(N), m = new Float64Array(N);
  const add = (rows, cos, sin) => { for (const [a, r, b] of rows) { let x = a * Math.cos(b * RAD), y = a * Math.sin(b * RAD); const u = Math.cos(-1000 * r * SEC), w = Math.sin(-1000 * r * SEC); for (let k = 0; k < N; k++) { if (cos) cos[k] += x; if (sin) sin[k] += y; const z = x * u - y * w; y = x * w + y * u; x = z; } } };
  add(ECC, c, s); add(OBL, o, null); add(PRE, null, m);
  return (HISTORY = Array.from({ length: N }, (_, k) => { const e = Math.hypot(c[k], s[k]), peri = wrap(Math.atan2(s[k], c[k]) / RAD + (m[k] - 1000 * k * PSI) / 3600 + ZETA); return { e, tilt: TILT0 + o[k] / 3600, peri, p: e * Math.sin(peri * RAD) }; }));
}
/** Lines of the series: [period in thousand years, amplitude]; tilt in degrees, climatic precession and eccentricity lines as they stand. */
export const tiltLines = () => OBL.map(([a, r]) => [1296 / r, Math.abs(a) / 3600]);
export const precessionLines = () => ECC.map(([a, r]) => [1296 / (r + PSI), Math.abs(a)]);
/** Eccentricity is the length of a sum of turning arrows; two arrows i and j beat with this period (thousand years). */
export const beat = (i, j) => 1296 / Math.abs(ECC[i][1] - ECC[j][1]);

/** The turning arrows whose sum has the length e and points to perihelion among the stars: [x, y] of each term. */
export const arrows = (ka) => ECC.map(([a, r, b]) => { const x = -1000 * ka * r * SEC + b * RAD; return [a * Math.cos(x), a * Math.sin(x)]; });

/** Daily mean sunlight at the top of the atmosphere (W m⁻²) at latitude lat when the Sun's longitude is lon (degrees; 0 at the March equinox, 90 at the June solstice). */
export function daily({ e, tilt, peri }, lon, lat, S = S0) {
  const sd = Math.sin(tilt * RAD) * Math.sin(lon * RAD), cd = Math.sqrt(1 - sd * sd), sp = Math.sin(lat * RAD), cp = Math.cos(lat * RAD), a = sp * sd, b = cp * cd;
  const h = a >= b ? Math.PI : a <= -b ? 0 : Math.acos(-a / b), q = (1 - e * Math.cos((lon - peri) * RAD)) / (1 - e * e);
  return Math.max(0, (S / Math.PI) * q * q * (h * a + b * Math.sin(h)));
}
/** True anomaly (radians) from mean anomaly M (radians), by Kepler's equation. */
export function anomaly(M, e) {
  let E = M + e * Math.sin(M); for (let i = 0; i < 30; i++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-11) break; }
  return 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
}
/** Mean anomaly (radians, −π to π) from true anomaly: elapsed share of the year × 2π. */
export function mean(nu, e) { const E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2)); return E - e * Math.sin(E); }
/** The Sun's longitude (degrees) at n equal steps of time through the year, starting half a step after the March equinox. */
export function longitudes({ e, peri }, n = 365) {
  const M0 = mean((180 - peri) * RAD, e), out = new Float64Array(n); // perihelion lies at solar longitude peri + 180
  for (let i = 0; i < n; i++) out[i] = wrap(anomaly(M0 + (2 * Math.PI * (i + 0.5)) / n, e) / RAD + peri + 180);
  return out;
}
/** Daily sunlight at one latitude at n equal steps of time through the year. */
export function year(o, lat, n = 365, S = S0) {
  const { e, tilt, peri } = o; if (e > 0.07) return Float64Array.from(longitudes(o, n), (l) => daily(o, l, lat, S));
  // for nearly circular orbits: Kepler's equation as its series in e, up to the fifth power (error below 1e-6 rad), then the same formula as daily()
  const k1 = 2 * e - e ** 3 / 4 + (5 * e ** 5) / 96, k2 = 1.25 * e * e - (11 / 24) * e ** 4, k3 = (13 / 12) * e ** 3 - (43 / 64) * e ** 5, k4 = (103 / 96) * e ** 4, k5 = (1097 / 960) * e ** 5;
  const M0 = mean((180 - peri) * RAD, e), out = new Float64Array(n), dc = Math.cos((2 * Math.PI) / n), ds = Math.sin((2 * Math.PI) / n), se = Math.sin(tilt * RAD), sp = Math.sin(lat * RAD), cp = Math.cos(lat * RAD), w = (peri + 180) * RAD;
  let c = Math.cos(M0 + Math.PI / n), s = Math.sin(M0 + Math.PI / n), M = M0 + Math.PI / n;
  for (let i = 0; i < n; i++) {
    const s2 = 2 * s * c, c2 = 1 - 2 * s * s, s3 = s2 * c + c2 * s, c3 = c2 * c - s2 * s, s4 = 2 * s2 * c2, s5 = s2 * c3 + c2 * s3, nu = M + k1 * s + k2 * s2 + k3 * s3 + k4 * s4 + k5 * s5;
    const sd = se * Math.sin(nu + w), cd = Math.sqrt(1 - sd * sd), a = sp * sd, b = cp * cd, h = a >= b ? Math.PI : a <= -b ? 0 : Math.acos(-a / b), q = (1 + e * Math.cos(nu)) / (1 - e * e);
    out[i] = Math.max(0, (S / Math.PI) * q * q * (h * a + (h > 0 && h < Math.PI ? Math.sqrt(b * b - a * a) : 0)));
    const z = c * dc - s * ds; s = c * ds + s * dc; c = z; M += (2 * Math.PI) / n;
  }
  return out;
}
export const average = (a) => { let s = 0; for (const x of a) s += x; return s / a.length; };
const GJ = (YEAR * 86400) / 1e9;
/** Sunlight of the caloric summer half-year: the brighter half of the days (GJ m⁻²). */
export function caloric(W) { const n = W.length, a = Float64Array.from(W).sort(); let s = 0; for (let i = n >> 1; i < n; i++) s += a[i]; if (n % 2) s -= a[n >> 1] / 2; return (s * GJ) / n; }
/** Sunlight of the days that receive at least `limit` (GJ m⁻²), and the number of those days. */
export function summer(W, limit) { // straight lines between the days, so that the season begins and ends where the line crosses the limit, not at a whole day
  let s = 0, k = 0; const n = W.length;
  for (let i = 0; i < n; i++) { const a = W[i], b = W[i + 1 === n ? 0 : i + 1], hi = a > b ? a : b, lo = a > b ? b : a; if (hi < limit) continue; if (lo >= limit) { s += (a + b) / 2; k++; } else { const f = (hi - limit) / (hi - lo); s += (f * (hi + limit)) / 2; k += f; } }
  return { energy: (s * GJ) / n, days: (k * YEAR) / n };
}

/** Share of the variance of a yearly-spaced series (step in thousand years) with periods between a and b thousand years: straight line removed, Hann window. */
export function bandShare(y, bands, step = 1) {
  const n = y.length, m = average(y), x = Float64Array.from(y, (v, i) => (v - m) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1)))), out = bands.map(() => 0); let all = 0;
  const top = Math.min(n >> 1, Math.ceil((n * step) / 10)); // the orbit puts nothing faster than 10 thousand years into these series
  for (let k = 1; k <= top; k++) { let c = 1, s = 0, re = 0, im = 0; const dc = Math.cos((2 * Math.PI * k) / n), ds = Math.sin((2 * Math.PI * k) / n); for (let i = 0; i < n; i++) { re += x[i] * c; im += x[i] * s; const q = c * dc - s * ds; s = c * ds + s * dc; c = q; } const P = re * re + im * im, T = (n * step) / k; all += P; bands.forEach(([a, b], j) => { if (T >= a && T <= b) out[j] += P; }); }
  return out.map((q) => q / all);
}

/** Second law: for `parts` slices of an orbit starting at perihelion, by equal angles or equal times: share of the year, mean strength of sunlight and heat received, each relative to a circular orbit's slice. `law` false: the planet turns through equal angles in equal times. */
export function slices(e, parts, by = 'angle', law = true) {
  const edge = (i) => { const x = (2 * Math.PI * i) / parts; return by === 'angle' || !law ? x : i === parts ? 2 * Math.PI : (anomaly(x, e) + 2 * Math.PI) % (2 * Math.PI); }, n = 60;
  return Array.from({ length: parts }, (_, i) => {
    const a = edge(i), b = edge(i + 1); let T = 0, E = 0, A = 0;
    for (let k = 0; k < n; k++) { const nu = a + ((b - a) * (k + 0.5)) / n, r = (1 - e * e) / (1 + e * Math.cos(nu)), dA = (r * r * (b - a)) / n / 2, dt = law ? dA / Math.sqrt(1 - e * e) : (b - a) / n / 2; T += dt / Math.PI; E += dt / Math.PI / (r * r); A += dA; }
    return { a, b, time: T * parts, heat: E * parts, strength: E / T, area: (A * parts) / (Math.PI * Math.sqrt(1 - e * e)) };
  });
}
/** Year-round sunlight on the whole planet relative to a circular orbit of the same mean distance: a sum over n equal steps of time. */
export function yearTotal(e, law = true, n = 720) { let s = 0; for (let i = 0; i < n; i++) { const M0 = (2 * Math.PI * (i + 0.5)) / n, nu = law ? anomaly(M0, e) : M0, r = (1 - e * e) / (1 + e * Math.cos(nu)); s += 1 / (r * r); } return s / n; }
/** Days from the March to the September equinox. */
export const summerDays = ({ e, peri }) => { const d = (mean((360 - peri) * RAD, e) - mean((180 - peri) * RAD, e)) / (2 * Math.PI); return YEAR * (d - Math.floor(d)); };
/** Daily sunlight at one latitude for a list of orbits, one array of n days each (fast enough to run once when a view opens). */
export const yearTable = (orbits, lat, n = 365) => orbits.map((o) => year(o, lat, n));
/** Value of a series sampled every thousand years at time t. */
export const at = (a, t) => { const i = clamp(Math.floor(t), 0, a.length - 2); return a[i] + clamp(t - i, 0, 1) * (a[i + 1] - a[i]); };
export function standard(a) { const m = average(a), s = Math.sqrt(average(a.map((x) => (x - m) ** 2))); return a.map((x) => (x - m) / s); }
/** Mean of a standardised series at a set of dates. */
export const score = (z, dates) => average(dates.map((t) => at(z, t)));

/** One canonical unit: the solar constant times a hundred-thousandth of a year. GJ m⁻² → canonical units. */
export const canonical = (gj, S = S0) => (gj * 1e9 * 1e5) / (S * YEAR * 86400);
/** Milankovitch's coefficient of e sin(perihelion) at latitude lat, and the change of summer half-year heat (canonical units), Kanon eq. 187 and 189. */
export const kanonM = (lat) => Math.round(((200000 / Math.PI ** 2) * Math.cos(lat * RAD)) / 10) * 10;
export const kanonHeat = (tiltGain, lat, dTilt, dP) => tiltGain * dTilt - kanonM(lat) * dP;
/** Summer half-year heat now (orbit of 1800) for latitudes 25° to 89° N, canonical units, and its inverse: the latitude that gets a given heat today. */
let NOW = null; export const today = (lat) => canonical(caloric(year(elements(0.15), lat)));
export function equivalent(heat) { NOW ??= Array.from({ length: 65 }, (_, i) => today(25 + i)); if (heat >= NOW[0]) return 25; for (let i = 1; i < NOW.length; i++) if (NOW[i] <= heat) return 24 + i + (NOW[i - 1] - heat) / (NOW[i - 1] - NOW[i]); return 89; }
/** Local maxima of y in [t, y] points, ends excluded. */
export const peaks = (P) => P.filter((p, i) => i > 0 && i < P.length - 1 && p[1] > P[i - 1][1] && p[1] >= P[i + 1][1]);
/** Stretches of a series sampled every thousand years that lie at or above a level; stretches at most `gap` apart are joined. */
export function spells(a, level, gap = 10) { const out = []; let s = -1; for (let i = 0; i <= a.length; i++) { const on = i < a.length && a[i] >= level; if (on && s < 0) s = i; if (!on && s >= 0) { const l = out[out.length - 1]; if (l && s - l[1] <= gap) l[1] = i - 1; else out.push([s, i - 1]); s = -1; } } return out; }
export function correlation(a, b) { const m = average(a), n = average(b); let x = 0, y = 0, z = 0; for (let i = 0; i < a.length; i++) { x += (a[i] - m) * (b[i] - n); y += (a[i] - m) ** 2; z += (b[i] - n) ** 2; } return x / Math.sqrt(y * z); }
