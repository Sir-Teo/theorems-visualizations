// Models for GEO 8.1 (energy budget by latitude), 8.2 (the Held–Hou cell) and 8.3 (rings and parcels of air). SI units, angles in radians unless a name ends in Deg.
export const RAD = Math.PI / 180, EARTH = { a: 6.371e6, omega: 7.2921e-5, g: 9.80665 }, OA = EARTH.omega * EARTH.a;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sinD = (d) => Math.sin(d * RAD), cosD = (d) => Math.cos(d * RAD);
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
/** Straight-line reading of a table with rising x. */
export function at(xs, ys, x) { if (x <= xs[0]) return ys[0]; let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; const p = Math.min(1, (x - xs[i - 1]) / (xs[i] - xs[i - 1])); return ys[i - 1] + p * (ys[i] - ys[i - 1]); }

/* ── 8.1 ── x = sin(latitude), so equal steps of x are equal areas. */
export const CAP = 2 * Math.PI * EARTH.a ** 2 / 1e15; // PW for 1 W/m2 over one unit of x; the globe is 2 units
/** Bands from centre latitudes 4 degrees apart: edges in x, widths in x. */
export function bands(lat) { const step = lat[1] - lat[0], edge = [...lat.map((d) => d - step / 2), lat.at(-1) + step / 2].map((d) => sinD(clamp(d, -90, 90))); edge[0] = -1; edge[edge.length - 1] = 1; return { lat, mid: lat.map(sinD), edge, width: lat.map((_, i) => edge[i + 1] - edge[i]) }; }
export const areaMean = (B, f) => f.reduce((s, y, i) => s + y * B.width[i], 0) / 2;
/** Net radiation as a function of x: straight lines between the band centres, moved by a constant so that its mean over the globe is `mean`. Its exact integral from the South Pole. */
export function budget(B, absorbed, emitted, mean = 0) {
  const xs = [-1, ...B.mid, 1], raw = absorbed.map((y, i) => y - emitted[i]), n0 = [raw[0], ...raw, raw.at(-1)], cum = (n) => { const c = [0]; for (let i = 1; i < xs.length; i++) c.push(c[i - 1] + ((n[i] + n[i - 1]) / 2) * (xs[i] - xs[i - 1])); return c; };
  const shift = mean - cum(n0).at(-1) / 2, net = n0.map((y) => y + shift), sum = cum(net);
  const south = (x) => { let i = 1; while (i < xs.length - 1 && xs[i] < x) i++; const h = xs[i] - xs[i - 1], d = clamp(x, -1, 1) - xs[i - 1]; return CAP * (sum[i - 1] + net[i - 1] * d + ((net[i] - net[i - 1]) * d * d) / (2 * h)); }, total = CAP * sum.at(-1);
  const zeros = []; for (let i = 1; i < xs.length; i++) if (net[i - 1] * net[i] < 0) zeros.push(xs[i - 1] + ((xs[i] - xs[i - 1]) * net[i - 1]) / (net[i - 1] - net[i]));
  return { shift, net: (x) => at(xs, net, x), south, north: (x) => south(x) - total, total, zeros, xs };
}
export const OLR = { A: 203.3, B: 2.09 }, toT = (e) => (e - OLR.A) / OLR.B;
/** Steady diffusive climate: absorbed − (A + B T) + d/dx[D (1 − x²) dT/dx] = 0 on the bands. D in W/m2/K; Infinity mixes perfectly. */
export function diffusive(B, absorbed, D) {
  const n = absorbed.length, mean = areaMean(B, absorbed); if (D === Infinity) { const T = absorbed.map(() => toT(mean)); return { T, emitted: absorbed.map(() => mean) }; }
  const k = Array.from({ length: n - 1 }, (_, i) => (D * (1 - B.edge[i + 1] ** 2)) / (B.mid[i + 1] - B.mid[i])), c = [], d = [];
  for (let i = 0; i < n; i++) { const lo = i ? k[i - 1] / B.width[i] : 0, hi = i < n - 1 ? k[i] / B.width[i] : 0, m = OLR.B + lo + hi - (i ? lo * c[i - 1] : 0); c.push(hi / m); d.push((absorbed[i] - OLR.A + (i ? lo * d[i - 1] : 0)) / m); }
  const T = new Array(n); T[n - 1] = d[n - 1]; for (let i = n - 2; i >= 0; i--) T[i] = d[i] + c[i] * T[i + 1]; return { T, emitted: T.map((t) => OLR.A + OLR.B * t) };
}
/** Transport at the edges of the bands, PW, for any two curves; exact for band means. The mean of the difference is taken out. */
export function bandTransport(B, absorbed, emitted) { const m = areaMean(B, absorbed) - areaMean(B, emitted), F = [0]; absorbed.forEach((y, i) => F.push(F[i] + CAP * (y - emitted[i] - m) * B.width[i])); return F; }

/* ── 8.2 ── Held and Hou: temperatures as fractions of Theta_0 = 300 K, measured from the mean over the globe. y = sin(latitude). */
export const THETA0 = 300, thermal = (o) => (EARTH.g * o.H) / (EARTH.omega * (o.spin ?? 1) * EARTH.a) ** 2;
export const calm = (o, y) => o.dH * (1 / 3 - y * y);
/** Fall of temperature from the equator to y when the wind aloft is `share` times the angular-momentum wind, in gradient balance with no wind at the ground. */
export function fall(o, y) { const s = o.share ?? 1, c2 = 1 - y * y; if (y < 0.05) return (s * y ** 4 * (0.5 + y * y / 3) + s * s * y ** 6 / 6) / thermal(o); return (s * (-Math.log(c2) - y * y) + s * s * (1 / (2 * c2) + Math.log(c2) - c2 / 2)) / thermal(o); }
/** Integral of `fall` over y, from 0 to y, by parts. */
export function fallSum(o, y) { const s = o.share ?? 1; let J; if (y < 0.1) J = 2 * s * (y ** 5 / 5 + y ** 7 / 7 + y ** 9 / 9) + s * s * (y ** 7 / 7 + (2 * y ** 9) / 9); else { const L = Math.atanh(y); J = 2 * s * (L - y - y ** 3 / 3) + s * s * (y ** 3 / 3 + 2 * y - 2.5 * L + y / (2 * (1 - y * y))); } return y * fall(o, y) - J / thermal(o); }
const calmSum = (o, y) => (o.dH * (y - y ** 3)) / 3;
/** Equator temperature that makes the curves meet at y, and the one that makes the heat budget of the cell close. */
export const meet = (o, y) => calm(o, y) + fall(o, y), close = (o, y) => (calmSum(o, y) + fallSum(o, y)) / y;
export function solveCell(o) { const f = (y) => meet(o, y) - close(o, y); let a = 1e-3, b = 1 - 1e-12; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } const y = (a + b) / 2; return { y, deg: Math.asin(y) / RAD, top: meet(o, y) }; }
/** What is wrong with a guess, in kelvin: the jump at the edge, and the mean heat surplus of the cell (cell warmer than the calm state = heat lost). */
export const judge = (o, y, top) => ({ jump: THETA0 * (top - fall(o, y) - calm(o, y)), excess: THETA0 * (top - close(o, y)) });
export const squareRoot = (o) => Math.sqrt((5 / 3) * thermal(o) * o.dH) / RAD;
/** Latitude where the angular-momentum wind reaches the critical shear of two layers, factors of order one dropped (Held 2000): sin⁴/cos² = gH ΔV/(Ω a)². */
export const unstable = (o, dV = 0.1) => { const k = thermal(o) * dV, w = (-k + Math.sqrt(k * k + 4 * k)) / 2; return Math.asin(Math.sqrt(w)) / RAD; };
export const momentumWind = (deg, spin = 1) => (OA * spin * sinD(deg) ** 2) / cosD(deg);
export const calmWind = (o, deg) => OA * (o.spin ?? 1) * (Math.sqrt(1 + 2 * thermal(o) * o.dH) - 1) * cosD(deg);
export const mustMove = (o) => Math.atan(Math.sqrt(Math.sqrt(1 + 2 * thermal(o) * o.dH) - 1)) / RAD;
/** Latitudes where a row changes sign, by straight lines. */
export function crossings(xs, ys) { const out = []; for (let i = 1; i < xs.length; i++) if (ys[i - 1] !== 0 && ys[i - 1] * ys[i] <= 0) out.push(xs[i - 1] + ((xs[i] - xs[i - 1]) * ys[i - 1]) / (ys[i - 1] - ys[i])); return out; }
export const section = (N, season) => { const P = N[season].psi; return (lat, p) => { const c = clamp((lat + 90) / 2.5, 0, 72 - 1e-9), i = Math.floor(c), q = c - i; let j = 1; while (j < N.plev.length - 1 && N.plev[j] < p) j++; const r = clamp((p - N.plev[j - 1]) / (N.plev[j] - N.plev[j - 1]), 0, 1), row = (k) => (1 - q) * P[k][i] + q * P[k][i + 1]; return (1 - r) * row(j - 1) + r * row(j); }; };
/** The cells of the tropics at 500 hPa: the sign changes nearest the equator, and the strongest point of each cell between them. */
export function cells(N, season) {
  const f = section(N, season), mid = N.lat.map((d) => f(d, 500)), zeros = crossings(N.lat, mid).filter((z) => Math.abs(z) < 45), out = [];
  for (let k = 1; k < zeros.length; k++) { let best = { psi: 0 }; N.plev.forEach((p, j) => N.lat.forEach((d, i) => { if (d > zeros[k - 1] && d < zeros[k] && Math.abs(N[season].psi[j][i]) > Math.abs(best.psi) && Math.sign(N[season].psi[j][i]) === Math.sign(f((zeros[k - 1] + zeros[k]) / 2, 500))) best = { psi: N[season].psi[j][i], lat: d, p }; })); out.push({ from: zeros[k - 1], to: zeros[k], ...best }); }
  return out.filter((c) => Math.abs(c.psi) > 1);
}

/* ── 8.3 ── */
export const momentum = (deg, u) => EARTH.a * cosD(deg) * (OA * cosD(deg) + u);
/** Wind of a ring that left latitude `from` with wind u0 and lost no angular momentum. */
export const ringWind = (from, u0, deg) => (cosD(from) * (OA * cosD(from) + u0)) / cosD(deg) - OA * cosD(deg);
/** Share of the Coriolis push that is kept: local Rossby number 1 + (dM/dφ)/(2 Ω a² sin φ cos φ), from a row of winds; central differences over `step` rows. */
export function kept(lat, u, step = 1) { return lat.map((d, i) => { if (!u[i - step] && u[i - step] !== 0) return null; if (u[i + step] === undefined || Math.abs(d) < 5 || Math.abs(d) > 45) return null; const slope = (cosD(lat[i + step]) * u[i + step] - cosD(lat[i - step]) * u[i - step]) / ((lat[i + step] - lat[i - step]) * RAD); return slope / (2 * OA * sinD(d) * cosD(d)); }); }
/** One parcel sent north from the equator at speed V. free: only the turning of the sphere acts. pushed: a northward pressure force balances the turning, so v stays V. */
export function parcel(V, pushed, stop = 35) {
  const { a, omega } = EARTH, F = ([p, l, v]) => { const u = (OA * Math.sin(p) ** 2) / Math.cos(p); return [v / a, u / (a * Math.cos(p)), pushed ? 0 : -(2 * omega * Math.sin(p) + (u * Math.tan(p)) / a) * u]; };
  let s = [0, 0, V], t = 0; const out = [{ t: 0, lat: 0, lon: 0, u: 0, v: V }], h = pushed ? (stop * RAD * a) / V / 300 : 300, step = (y, k, d) => y.map((q, i) => q + d * k[i]);
  for (let n = 0; n < 6000; n++) { const k1 = F(s), k2 = F(step(s, k1, h / 2)), k3 = F(step(s, k2, h / 2)), k4 = F(step(s, k3, h)), z = s.map((q, i) => q + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); if (z[0] < 0) { const f = s[0] / (s[0] - z[0]); s = s.map((q, i) => q + f * (z[i] - q)); t += f * h; } else { s = z; t += h; } out.push({ t, lat: Math.max(0, s[0]) / RAD, lon: s[1] / RAD, u: momentumWind(s[0] / RAD), v: s[2] }); if (z[0] < 0 || (pushed && s[0] >= stop * RAD - 1e-9)) break; }
  return out;
}
/** Where a parcel with speed V is turned back: its whole speed has become eastward wind. */
export function turning(V) { let a = 0, b = 89.9; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (momentumWind(m) < V) a = m; else b = m; } return (a + b) / 2; }
