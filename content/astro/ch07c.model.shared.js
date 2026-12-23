// Models for ASTRO 7.9, 7.10 and 7.12. No page access: everything here is tested in tests/wave-astro7c.test.mjs.

export const G = 6.6743e-11, KB = 1.380649e-23, MU = 1.66053907e-27, MSUN = 1.98847e30, RSUN = 6.957e8, LSUN = 3.828e26, SIGMA = 5.670374e-8, DAY = 86400, YEAR = 365.25 * DAY;
/** One fixed step of the classical Runge–Kutta rule for an array state. */
function rk4(f, y, h) {
  const n = y.length, a = f(y), b = f(y.map((q, i) => q + (h / 2) * a[i])), c = f(y.map((q, i) => q + (h / 2) * b[i])), d = f(y.map((q, i) => q + h * c[i])), out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = y[i] + (h / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i]);
  return out;
}

/* ── 7.9: an isothermal core under an envelope ──
   U = d ln m / d ln r and V = −d ln P / d ln r. Across the core's edge r, m and P are continuous and the density drops by the ratio a of molecular weights,
   so U and V both drop by a. */
/** Isothermal gas sphere, from the centre out: xi, U, V and the density ratio centre/here. Steps of 1% in radius. */
export const CORE = (() => {
  const h = 0.01, xi0 = 0.02; let y = [Math.log(3 - (xi0 * xi0) / 5), Math.log((xi0 * xi0) / 3), (xi0 * xi0) / 6], t = Math.log(xi0); const f = ([u, v]) => [3 - Math.exp(v) - Math.exp(u), Math.exp(u) - 1, Math.exp(v)], out = [];
  for (let i = 0; t < Math.log(600); i++) { if (i % 4 === 0) out.push({ xi: Math.exp(t), U: Math.exp(y[0]), V: Math.exp(y[1]), contrast: Math.exp(y[2]) }); y = rk4(f, y, h); t += h; }
  return out;
})();
/** Envelope of polytropic index n, from its base (U, V) to the surface: share of the star's mass inside the base, and base radius over star radius.
 *  Units: base radius 1, core mass 1. h = (n + 1) P / (rho) falls to 0 at the surface; null if it never does within `far` base radii. */
export function envelope(U, V, n, step = 0.03, far = 1000) {
  let r = 1, m = 1, h = (n + 1) / V; const h0 = h, C = U, rho = (x) => (x > 0 ? (x / h0) ** n : 0);
  while (r < far) {
    const d = step * r, k1h = -m / (r * r), k1m = C * r * r * rho(h), r2 = r + d / 2, k2h = -(m + (d / 2) * k1m) / (r2 * r2), k2m = C * r2 * r2 * rho(h + (d / 2) * k1h), k3h = -(m + (d / 2) * k2m) / (r2 * r2), k3m = C * r2 * r2 * rho(h + (d / 2) * k2h), r4 = r + d, k4h = -(m + d * k3m) / (r4 * r4), k4m = C * r4 * r4 * rho(h + d * k3h);
    const nh = h + (d / 6) * (k1h + 2 * k2h + 2 * k3h + k4h), nm = m + (d / 6) * (k1m + 2 * k2m + 2 * k3m + k4m);
    if (nh <= 0) { const s = h / (h - nh); return { q: 1 / (m + s * (nm - m)), x: 1 / (r + s * d) }; }
    r = r4; h = nh; m = nm;
  }
  return null;
}
/** Core share of the mass for every possible core edge along the isothermal sphere. */
export function shares(a, n, step) { const out = []; for (const c of CORE) { const e = envelope(c.U / a, c.V / a, n, step); out.push(e ? { ...c, q: e.q, x: e.x } : { ...c, q: 0, x: 0 }); } return out; }
/** Largest share that can be held (parabola through the three highest points). */
export function limit(S) { let j = 1; for (let i = 1; i < S.length - 1; i++) if (S[i].q > S[j].q) j = i; const [a, b, c] = [S[j - 1].q, S[j].q, S[j + 1].q], d = (0.5 * (a - c)) / (a - 2 * b + c); return { q: b - 0.25 * (a - c) * d, at: j, contrast: S[j].contrast, x: S[j].x, xi: S[j].xi }; }
/** The same largest share, faster: only cores up to a density ratio of 200, for curves of the limit. */
const NEAR = CORE.filter((c, i) => c.contrast > 3 && c.contrast < 200 && i % 2 === 0);
export const quickLimit = (a, n) => limit(NEAR.map((c) => ({ ...c, ...(envelope(c.U / a, c.V / a, n, 0.06) ?? { q: 0, x: 0 }) }))).q;
/** Push over need, at the core radius where the core comes closest to holding the envelope (1 or more: it can be held). */
export function closest(q, a, n, N = need(q, a, n)) { let best = { ratio: 0 }; for (let j = 1; j < CORE.length && CORE[j].contrast < 100; j++) { const c = push[j]; for (let i = 1; i < N.length && N[i].r > N[i - 1].r; i++) if (c.r >= N[i - 1].r && c.r < N[i].r) { const s = (c.r - N[i - 1].r) / (N[i].r - N[i - 1].r), p = N[i - 1].p + s * (N[i].p - N[i - 1].p); if (c.p / p > best.ratio) best = { ratio: c.p / p, r: c.r, push: c.p, need: p, x: N[i].x }; break; } } return best; }
/** First (least concentrated) core edge that gives the share q, or null above the limit. */
export function holds(S, q) { const top = limit(S); if (q > top.q) return null; for (let i = 1; i <= top.at + 1; i++) if (S[i].q >= q || i === top.at) { const a = S[i - 1], b = S[i], s = Math.min(1, Math.max(0, (q - a.q) / (b.q - a.q))), mix = (k) => a[k] + s * (b[k] - a[k]); return { U: mix('U'), V: mix('V'), x: mix('x'), contrast: mix('contrast') }; } return null; }
/** Push of the core at its edge against its radius, for a fixed core mass and temperature. Radius in units of G m mu / kT, pressure in units of G m² / (4 pi (that radius)⁴). */
export const push = CORE.map((c) => ({ r: 1 / c.V, p: c.U * c.V ** 3 }));
/** Pressure an envelope of index n needs at its base, against the same radius: envelopes built inward from the surface, each cut where the mass inside is the share q.
 *  The list starts with the most extended envelope. */
function family(n) {
  const all = []; for (let j = 0; j <= 170; j++) { const C = j < 110 ? 0.025 * (20 / 0.025) ** (j / 110) : 20 * (3e5 / 20) ** ((j - 110) / 60), pts = []; let s = 1, m = 1, h = 0; // s = R / r, m = share inside, h = temperature in units of G M mu / ((n + 1) k R)
    while (s < 1e13 && m > 0.008) { const d = 0.05 * Math.min(1, 0.1 + (s - 1)) * s, a = (hh, ss) => (-C * (hh > 0 ? hh ** n : 0)) / ss ** 4, k1h = m, k1m = a(h, s), k2h = m + (d / 2) * k1m, k2m = a(h + (d / 2) * k1h, s + d / 2), k3h = m + (d / 2) * k2m, k3m = a(h + (d / 2) * k2h, s + d / 2), k4h = m + d * k3m, k4m = a(h + d * k3h, s + d); h += (d / 6) * (k1h + 2 * k2h + 2 * k3h + k4h); m += (d / 6) * (k1m + 2 * k2m + 2 * k3m + k4m); s += d; if (m > 0) pts.push(s, m, ((n + 1) * m * s) / h, (C * h ** n) / (s ** 3 * m)); }
    all.push(Float64Array.from(pts)); }
  return all;
}
const families = {};
export function need(q, a, n) { families[n] ??= family(n); const out = []; for (const T of families[n]) for (let i = 5; i < T.length; i += 4) if (T[i] <= q) { const s = (T[i - 4] - q) / (T[i - 4] - T[i]), V = a * (T[i - 3] + s * (T[i + 1] - T[i - 3])), U = a * (T[i - 2] + s * (T[i + 2] - T[i - 2])); out.push({ r: 1 / V, p: U * V ** 3, x: 1 / (T[i - 5] + s * (T[i - 1] - T[i - 5])) }); break; } return out; }

/* ── Gas of helium: ideal nuclei, Fermi–Dirac electrons at any speed, radiation (used in 7.9 and 7.10). cgs units inside. ── */
const me = 9.1093837e-28, c = 2.99792458e10, hP = 6.62607015e-27, k = 1.380649e-16, mu = 1.66053907e-24, arad = 7.565733e-15, GG = 6.6743e-8;
/** Gauss–Legendre nodes on 0..1. */
const GAUSS = ((n) => { const out = []; for (let i = 0; i < n; i++) { let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), d = 1; for (let it = 0; it < 50; it++) { let p = 1, q = 0; for (let j = 1; j <= n; j++) [p, q] = [((2 * j - 1) * x * p - (j - 1) * q) / j, p]; d = (n * (x * p - q)) / (x * x - 1); const s = p / d; x -= s; if (Math.abs(s) < 1e-15) break; } out.push([(x + 1) / 2, 1 / ((1 - x * x) * d * d)]); } return out; })(48);
/** Electrons at degeneracy eta (Fermi energy over kT) and temperature T: number per cm³, its slope in eta, pressure and kinetic energy per cm³. */
export function electrons(eta, T) {
  const th = (k * T) / (me * c * c), A = 8 * Math.PI * ((me * c) / hP) ** 3, e0 = Math.max(eta, 0), cuts = e0 > 25 ? [0, Math.sqrt(e0 - 18), Math.sqrt(e0 + 18), Math.sqrt(e0 + 45)] : [0, Math.sqrt(e0 + 45)]; let n = 0, dn = 0, P = 0, E = 0;
  for (let j = 1; j < cuts.length; j++) for (const [g, w] of GAUSS) { const u = cuts[j - 1] + (cuts[j] - cuts[j - 1]) * g, x = u * u, dx = 2 * u * (cuts[j] - cuts[j - 1]) * w, z = x - eta, f = z > 200 ? 0 : 1 / (Math.exp(z) + 1), y = x * th, p = Math.sqrt(y * (y + 2)), a = (1 + y) * p * dx; n += a * f; dn += a * f * (1 - f); P += p * p * p * f * dx; E += a * y * f; }
  return { n: A * th * n, dn: A * th * dn, P: (A * th * me * c * c * P) / 3, E: A * th * me * c * c * E };
}
/** Everything about helium at (eta, T): density, pressure and energy per gram. Two nucleons per electron, four per nucleus. */
export function helium(eta, T) { const e = electrons(eta, T), rho = 2 * mu * e.n, gas = (rho * k * T) / (4 * mu), rad = (arad * T ** 4) / 3; return { eta, T, rho, P: e.P + gas + rad, Pe: e.P, gas, rad, u: (e.E + 1.5 * gas + 3 * rad) / rho }; }
/** Solve g(eta) = 0 for a rising function. */
function etaFor(g, guess = 0) { let lo = guess - 2, hi = guess + 2, w = 2; while (g(lo) > 0 && w < 1e5) { w *= 2; hi = lo; lo -= w; } w = 2; while (g(hi) < 0 && w < 1e5) { w *= 2; lo = hi; hi += w; } for (let i = 0; i < 60 && hi - lo > 1e-9 * (1 + Math.abs(lo)); i++) { const m = (lo + hi) / 2; if (g(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
export const atDensity = (rho, T, guess) => helium(etaFor((e) => Math.log((2 * mu * electrons(e, T).n) / rho), guess), T);
export const atPressure = (P, T, guess) => helium(etaFor((e) => Math.log(helium(e, T).P / P), guess), T);

/* ── 7.9 again: an isothermal helium core with real electrons ──
   With slow electrons the shape depends on one number only, core mass / T^(3/4). Tables are made at 20 million K and scaled. */
const T0 = 2e7, R0 = (m, T) => (GG * m * MSUN * 1e3 * (4 / 3) * mu) / (k * T); // cm
const lnTable = (() => { let E; return () => (E ??= Array.from({ length: 341 }, (_, i) => { const e = electrons(-15 + i / 4, T0); return [Math.log(e.n), Math.log(e.dn), Math.log(e.P)]; })); })();
/** Isothermal spheres of real helium at 20 million K, one for each degeneracy eta at the centre. At every mass m (in suns) inside: radius (suns) and the share q
 *  of a star that would have its core edge there, for an n = 3 envelope and molecular weights 4/3 and 0.6. The star may be up to FAR core radii wide: beyond that
 *  the envelope is close to having no surface at all. A row stops where no star of up to 8.7 (T / 20)^0.75 suns can have its edge further out. */
export const RATIO = 4 / 3 / 0.6, FAR = 1e4, STEEP = 13;
export const realCores = (() => { let out; return () => {
  if (out) return out; const E = lnTable(), at = (x, j) => { const y = Math.min(339.999, Math.max(0, (x + 15) * 4)), i = Math.floor(y); return Math.exp(E[i][j] + (y - i) * (E[i + 1][j] - E[i][j])); }, K1 = 8 * Math.PI * mu, K2 = (GG * 2 * mu) / (k * T0), Ms = MSUN * 1e3, Rs = RSUN * 100; out = [];
  for (let eta = -7; eta <= 26; eta += eta < 4.5 ? 0.25 : eta < 6 ? 0.5 : eta < 16 ? 1 : 0.5) { let x = eta, r = 1e7, M = (K1 / 3) * r ** 3 * at(x, 0), row = [], high = false; for (let i = 0; i < 900 && x > -13 && M < 0.8 * Ms; i++) {
    const h = 0.05 * r, n1 = at(x, 0), g1 = (-K2 * M * n1) / (r * r * (n1 + at(x, 1) / 2)), r2 = r + h / 2, x2 = x + (h / 2) * g1, M2 = M + (h / 2) * K1 * r * r * n1, n2 = at(x2, 0); M += h * K1 * r2 * r2 * n2; x -= (h * K2 * M2 * n2) / (r2 * r2 * (n2 + at(x2, 1) / 2)); r += h;
    if (M > 0.004 * Ms && (i % 2 || eta >= STEEP)) { const n = at(x, 0), P = at(x, 2) + (n * k * T0) / 2, rho = 2 * mu * n, V = (GG * M * rho) / (r * P) / RATIO, U = (4 * Math.PI * r ** 3 * rho) / M / RATIO; const e = V < (eta < STEEP ? 3.98 : 4.6) ? envelope(U, V, 3, 0.1, FAR) : null; row.push({ eta, m: M / Ms, r: r / Rs, U, V, q: e ? e.q : 0, x: e ? e.x : 0 }); high ||= e && e.q * Ms > 1.5 * M; if (high && e && e.q * Ms < M / 9) break; } }
    out.push(row); }
  return out; }; })();
/** Static models of a star of `mass` suns with a core at T (million K), in order of central degeneracy: core share, core radius (suns), core over star radius.
 *  Going out along each isothermal sphere, the share q an edge there would need starts above the share m / mass it has and falls below it: that crossing is the model.
 *  The opposite crossing, deeper in, belongs to stars less than about 0.3 suns wide, whose dense envelopes are no ideal gas; it is left out. The two sets stay apart
 *  while mass / (T / 20)^0.75 is above about 0.7. From central degeneracy STEEP on, q falls so fast that the crossing is found by halving; when q jumps there, the
 *  star's radius has run away and no model exists: the chain ends. `upto` stops it earlier. */
export function sequence(mass, T, upto = Infinity) {
  const f = (T / 20) ** 0.75, g = (T / 20) ** -0.25, out = [], over = (z) => z.q - (z.m * f) / mass, geo = (a, b, k) => Math.sqrt(a[k] * b[k]);
  const join = (a, b) => { const s = over(a) / (over(a) - over(b)), mix = (k) => a[k] + s * (b[k] - a[k]); return { eta: a.eta, q: mix('q'), r: mix('r') * g, x: mix('x') }; };
  const halve = (a, b) => { for (let i = 0; i < 16 && a.q - b.q > 2e-4; i++) { const U = geo(a, b, 'U'), V = geo(a, b, 'V'), e = envelope(U, V, 3, 0.05, FAR); if (!e) return null; const z = { eta: a.eta, U, V, m: geo(a, b, 'm'), r: geo(a, b, 'r'), ...e }; if (over(z) > 0) a = z; else b = z; } return a.q - b.q > 1e-2 ? null : join(a, b); };
  for (const row of realCores()) { if (row[0]?.eta > upto) break; let hit = null; for (let i = 1; i < row.length && !hit; i++) { const a = row[i - 1], b = row[i]; if (a.q > 0 && b.q > 0 && over(a) > 0 && over(b) <= 0) hit = a.eta < STEEP ? join(a, b) : halve(a, b); } if (hit) out.push(hit); else if (out.length) break; }
  return out;
}
/** Where the sequence folds back: the largest share on the ordinary side and the smallest one reached after it; null if the share only rises. */
export function fold(S) { for (let i = 1; i < S.length - 1; i++) if (S[i].q > S[i - 1].q && S[i].q > S[i + 1].q) { let j = i; for (let l = i; l < S.length; l++) if (S[l].q < S[j].q) j = l; if (S[i].q - S[j].q > 1e-4) return { top: S[i], low: S[j], at: i, end: j }; } return null; }

/* ── 7.10: one zone of helium running away ── */
/** Heat of helium burning, erg per gram and second. sh62: the two power laws printed in 1962. modern: the usual exponential form. */
export const RATES = {
  sh62: (rho, T) => { const x = Math.log10(T); return 10 ** ((x < 8.32 ? -248 + 30 * x : -81.6 + 10 * x) + 2 * Math.log10(rho)); },
  modern: (rho, T) => 5.1e8 * rho * rho * (T / 1e9) ** -3 * Math.exp(-4.4 / (T / 1e9)),
};
export const steepness = (T) => 44 / (T / 1e8) - 3;
/** States of the zone while its degeneracy falls, for one of three ways the gas may give way. swell: P ∝ rho^(4/3), a core that swells evenly under its own weight;
 *  pressure or density: that quantity is held. Ordered by falling eta, so nothing is singular where the temperature peaks. */
export function route(way, P0, Tstart, Tend = 5e8, n = 160) {
  const s0 = atPressure(P0, Tstart, 20), out = [s0], K = P0 / s0.rho ** (4 / 3);
  if (way !== 'swell') { for (let i = 1; i <= n; i++) { const T = Tstart * (Tend / Tstart) ** (i / n), g = out[i - 1].eta; out.push(way === 'pressure' ? atPressure(P0, T, g) : atDensity(s0.rho, T, g)); } return out; }
  let lT = Math.log(Tstart); for (let i = 1; i <= n; i++) { const w = i / n, eta = s0.eta - (s0.eta + 2) * w, g = (x) => { const h = helium(eta, Math.exp(x)); return Math.log(h.P / (K * h.rho ** (4 / 3))); }; let a = lT - 0.05, b = lT + 0.05, ga = g(a), gb = g(b); for (let it = 0; it < 12 && Math.abs(gb) > 1e-11; it++) { const c2 = b - (gb * (b - a)) / (gb - ga); a = b; ga = gb; b = c2; gb = g(b); } lT = b; out.push(helium(eta, Math.exp(b))); }
  return out;
}
/** Seconds along a route: dq = du + P d(1/rho), dt = dq / rate, by the trapezium rule for 1/rate in dq. */
export function clock(S, rate) { const t = [0]; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], dq = b.u - a.u + ((a.P + b.P) / 2) * (1 / b.rho - 1 / a.rho), ea = rate(a.rho, a.T), eb = rate(b.rho, b.T), l = Math.log(eb / ea); t.push(t[i - 1] + (dq / ea) * (Math.abs(l) < 1e-6 ? 1 : (1 - Math.exp(-l)) / l)); } return t; }

/** The same clock with crude steps: the temperature rises by the factor 1 + step each time, at the rate of the start of the step. Rows [seconds, T]. */
export function crude(S, rate, step) {
  const heat = [0]; for (let i = 1; i < S.length; i++) heat.push(heat[i - 1] + S[i].u - S[i - 1].u + ((S[i].P + S[i - 1].P) / 2) * (1 / S[i].rho - 1 / S[i - 1].rho));
  const top = S[S.length - 1].T, at = (T) => { let i = 1; while (i < S.length - 1 && S[i].T < T) i++; const s = Math.log(T / S[i - 1].T) / Math.log(S[i].T / S[i - 1].T); return { q: heat[i - 1] + s * (heat[i] - heat[i - 1]), rho: S[i - 1].rho * (S[i].rho / S[i - 1].rho) ** s }; };
  const out = [[0, S[0].T]]; let T = S[0].T, t = 0, z = at(T); while (T < top * (1 - 1e-9)) { const T2 = Math.min(top, T * (1 + step)), z2 = at(T2); t += (z2.q - z.q) / rate(z.rho, T); T = T2; z = z2; out.push([t, T]); } return out;
}
/** Density (g/cm³) above which, at temperature T, a little heat warms a zone that swells evenly, and below which it cools it: there dlnP/dlnrho at fixed T is 4/3. */
export function turning(T) { const X = (eta) => { const e = electrons(eta, T), h = 2 * mu * e.n; return ((e.n + e.dn / 2) * k * T * e.n) / ((e.P + (h * k * T) / (4 * mu) + (arad * T ** 4) / 3) * e.dn); }; let lo = -3, hi = 60; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (X(m) > 4 / 3) hi = m; else lo = m; } return 2 * mu * electrons((lo + hi) / 2, T).n; }
/** Give a zone `dose` erg per gram while it swells evenly (P ∝ rho^(4/3)). Returns the states passed. */
export function addHeat(rho, T, dose) {
  let s = atDensity(rho, T, 5), q = 0; const K = s.P / s.rho ** (4 / 3), out = [s];
  for (let i = 0; i < 400; i++) { const eta = s.eta - 0.05 * Math.max(1, s.eta / 4), g = (x) => { const h = helium(eta, Math.exp(x)); return Math.log(h.P / (K * h.rho ** (4 / 3))); }; let a = Math.log(s.T) - 0.02, b = a + 0.04, ga = g(a), gb = g(b); for (let it = 0; it < 8 && Math.abs(gb) > 1e-9; it++) { const z = b - (gb * (b - a)) / (gb - ga); a = b; ga = gb; b = z; gb = g(b); } const n = helium(eta, Math.exp(b)), dq = n.u - s.u + ((n.P + s.P) / 2) * (1 / n.rho - 1 / s.rho); if (q + dq >= dose) { const f = (dose - q) / dq; out.push({ T: s.T * (n.T / s.T) ** f, rho: s.rho * (n.rho / s.rho) ** f, eta: s.eta + f * (n.eta - s.eta) }); break; } q += dq; s = n; out.push(n); }
  return out;
}

/* ── 7.12: a mass on two springs, one of them a layer that takes in heat ──
   Radius x, layer density x⁻³. The rest of the envelope is an adiabatic gas (5/3) that gives the share 1 − w of the push; the layer gives w and has
   temperature ∝ density^g · exp(g S), pressure = density · temperature. Heat leaves with luminosity l = x⁴ T⁴ / kappa, kappa ∝ density^n T^(−s).
   Time in units of sqrt(R³ / GM); `leak` = heat passing in that time over the layer's P/rho. */
export const PLAIN = 2 / 3, VALVE = { n: 1, s: 3.5, w: 0.3 };
export const neutralHeating = (n = VALVE.n, s = VALVE.s) => (n + 4 / 3) / (4 + s);
/** Rates of change of [x, speed, S] (exact, any size of swing), with the layer's quantities. */
export function layer(x, S, g, { n, s } = VALVE) { const rho = x ** -3, T = rho ** g * Math.exp(g * S), P = rho * T, kappa = rho ** n * T ** -s; return { rho, T, P, kappa, l: (x ** 4 * T ** 4) / kappa }; }
const swing = (g, leak, w) => (y) => { const [x, v, S] = y, z = layer(x, S, g); return [v, x * x * (w * z.P + (1 - w) * x ** -5) - 1 / (x * x), (-leak * (z.l - 1) * z.rho) / z.P]; };
/** Adiabatic frequency for small swings. */
export const omega = (g, w = VALVE.w) => Math.sqrt(3 * ((1 - w) * (5 / 3) + w * (1 + g)) - 4);
/** Growth of small swings over the frequency, from the eigenvalues of the linearised equations; `drag` is a damping rate standing for the deeper star. */
export function growth(g, leak, { w = VALVE.w, n = VALVE.n, s = VALVE.s, drag = 0 } = {}) {
  const k0 = 3 * ((1 - w) * (5 / 3) + w * (1 + g)) - 4, lx = 4 - 3 * g * (4 + s) + 3 * n, lS = g * (4 + s); // λ³ + leak lS λ² + 2 drag … : roots of (λ² + 2 drag λ + k0)(λ + leak lS) + w g leak lx = 0
  const p = leak * lS + 2 * drag, q = k0 + 2 * drag * leak * lS, r = k0 * leak * lS + w * g * leak * lx; let a = -p; // one real root by Newton, then the pair
  const F = (z) => ((z + p) * z + q) * z + r; let lo = -1e4, hi = 1e3; for (let i = 0; i < 90; i++) { a = (lo + hi) / 2; if (F(a) > 0) hi = a; else lo = a; } const re = -(p + a) / 2, im2 = q + a * (a + p) - re * re; return im2 > 0 ? { ratio: re / Math.sqrt(im2), re, im: Math.sqrt(im2) } : { ratio: NaN, re, im: 0 };
}
/** Follow the full equations from x = 1 + kick for a number of periods. Rows: t, x, layer volume, layer pressure, heat flow out, opacity. */
export function pulse(g, leak, { kick = 0.05, w = VALVE.w, turns = 12, per = leak > 2 ? 360 : 90 } = {}) { const T = (2 * Math.PI) / omega(g, w), h = T / per, f = swing(g, leak, w), out = []; // start on the slow mode itself: the heat stored in the layer already fits the swing
  const L = growth(g, leak, { w }), a = L.re + leak * g * (4 + VALVE.s), k = leak * (4 - 3 * g * (4 + VALVE.s) + 3 * VALVE.n); let y = [1 + kick, L.re * kick, (-k * a * kick) / (a * a + L.im ** 2)]; for (let i = 0; i <= turns * per; i++) { const z = layer(y[0], y[2], g);  out.push({ t: (i * h) / T, x: y[0], v: y[0] ** 3, P: z.P, l: z.l, kappa: z.kappa, S: y[2] }); y = rk4(f, y, h); if (!(Math.abs(y[0] - 1) < 0.35)) break; } return out; }
/** Rows where the radius is greatest: a full turn runs from one to the next. */
export const crests = (R) => { const out = []; for (let i = 1; i < R.length - 1; i++) if (R[i].x > R[i - 1].x && R[i].x >= R[i + 1].x) out.push(i); return out; };
/** Work done by the layer over rows a..b, in units of its P/rho: positive = it pushes the star. */
export const work = (R, a, b) => { let W = 0; for (let i = a + 1; i <= b; i++) W += ((R[i].P + R[i - 1].P) / 2) * (R[i].v - R[i - 1].v); return W; };
/** Period of a homogeneous one-zone star, days. */
export const oneZonePeriod = (mass, radius, gamma = 5 / 3) => (2 * Math.PI) / Math.sqrt(((3 * gamma - 4) * G * mass * MSUN) / (radius * RSUN) ** 3) / DAY;
export const constantQ = (period, mass, radius) => period * Math.sqrt(mass / radius ** 3);
export const radiusOf = (logL, logT) => Math.sqrt((10 ** logL * LSUN) / (4 * Math.PI * SIGMA)) / (10 ** (2 * logT)) / RSUN;
