// DG 7.12-7.14: surfaces of revolution with constant mean or constant Gaussian curvature.
// A meridian is (x, r): x along the axis, r the distance from it. Curvatures follow S = -dN with the normal that points to the
// axis where x grows along the meridian: k_p = cos(phi)/r and k_m = -phi', with phi the slope angle. A sphere then has H = +1/R.
const PI = Math.PI;
export const TAU = 2 * Math.PI;
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const seq = (a, b, n, f = (x) => x) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));
const GX = [-0.906179845938664, -0.538469310105683, 0, 0.538469310105683, 0.906179845938664], GW = [0.236926885056189, 0.478628670499366, 0.568888888888889, 0.478628670499366, 0.236926885056189];
/** Five-point Gauss rule on one interval, or on n equal parts of it. */
export function gauss(f, a, b, n = 1) { let sum = 0; const h = (b - a) / n; for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) sum += GW[i] * f(a + h * (k + 0.5 + GX[i] / 2)); return (sum * h) / 2; }

/* ── measuring a drawn meridian ── */
/** Curvatures from three neighbouring points of a meridian: no formula of the curve is used. */
export function measure(p, q, s) {
  const ax = q[0] - p[0], ay = q[1] - p[1], bx = s[0] - q[0], by = s[1] - q[1], A = Math.hypot(ax, ay), B = Math.hypot(bx, by), cx = s[0] - p[0], cy = s[1] - p[1], C = Math.hypot(cx, cy);
  const km = (-2 * (ax * by - ay * bx)) / (A * B * C), tx = (ax / A) * B + (bx / B) * A, ty = (ay / A) * B + (by / B) * A, kp = tx / Math.hypot(tx, ty) / q[1];
  return { km, kp, H: (km + kp) / 2, K: km * kp };
}
/** Area and enclosed volume of the surface spun from a list of points (cones between neighbours). */
export function spun(pts) { let area = 0, volume = 0, length = 0; for (let i = 1; i < pts.length; i++) { const [x0, r0] = pts[i - 1], [x1, r1] = pts[i], l = Math.hypot(x1 - x0, r1 - r0); length += l; area += Math.PI * (r0 + r1) * l; volume += (Math.PI / 3) * (r0 * r0 + r0 * r1 + r1 * r1) * (x1 - x0); } return { area, volume, length }; }

/* ── 7.12 a conic with major axis 2 (a = 1) and eccentricity e rolls; theta/2pi counts turns, theta is also the length of the focus trace ── */
const rho = (e, th) => Math.hypot(1 - e, 2 * Math.sqrt(e) * Math.sin(th / 2)); // = distance of the focus from the tangent
const slope = (e, th) => { const d = rho(e, th); return d ? (1 - e + 2 * e * Math.sin(th / 2) ** 2) / d : 0; };
/** Table of the focus height along the axis over one turn, finer near the neck. */
export function rollTable(e, n = 240) {
  const w = Math.max(Math.abs(1 - e), 1e-3), top = Math.asinh(Math.PI / w), th = seq(0, 1, n, (q) => w * Math.sinh(q * top)), x = [0]; th[n] = Math.PI;
  for (let i = 1; i <= n; i++) x.push(x[i - 1] + gauss((t) => slope(e, t), th[i - 1], th[i]));
  return { e, th, x, period: 2 * x[n] };
}
/** Focus position (x, r) after the angle theta; x = 0 at the neck. */
export function focus(T, theta) {
  const k = Math.round(theta / TAU), t = theta - k * TAU, u = Math.min(Math.PI, Math.abs(t)); let a = 0, b = T.th.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T.th[m] <= u) a = m; else b = m; }
  return [k * T.period + Math.sign(t) * (T.x[a] + gauss((q) => slope(T.e, q), T.th[a], u)), rho(T.e, t)];
}
/** Pose of the conic: tangent and normal of the axis in the frame of the conic, and the touching point there (null when it is at infinity). */
export function pose(T, theta) {
  const e = T.e, C = Math.cos(theta), S = Math.sin(theta), d = rho(e, theta), den = 1 - e + 2 * e * Math.sin(theta / 2) ** 2, at = focus(T, theta), t = theta - TAU * Math.round(theta / TAU);
  const tx = d ? [-S / d, (C - e) / d] : [-1, 0], nx = d ? [(e - C) / d, -S / d] : [0, -1];
  const world = ([p, q]) => [at[0] + (p - e) * tx[0] + q * tx[1], at[1] + (p - e) * nx[0] + q * nx[1]];
  const touch = e === 1 ? [-1, 0] : Math.abs(den) < 1e-9 ? null : [(C - e) / den, ((1 - e * e) * S) / den];
  return { at, world, touch, t };
}
/** The pen is fixed at (q e, 0) in the conic: q = 1 the focus, q = 0 the centre. */
export function pen(T, theta, q = 1) { if (q === 1) return focus(T, theta); return pose(T, theta).world([q * T.e, 0]); }
/** Curvatures measured on the pen's trace at theta, from three points close together. */
export function traceCurvature(T, theta, q = 1) {
  const e = T.e, t = theta - TAU * Math.round(theta / TAU), h = 0.01 * clamp(Math.hypot(1 - e, t), 1e-5, 1), step = (z) => { const m = t + z, d = rho(e, m), s = d ? (q - 1) * e : 0, dx = gauss((y) => slope(e, y), t, m); return [dx + (d ? (s * -Math.sin(m)) / d : 0), d + (d ? (s * (e - Math.cos(m))) / d : 0)]; };
  return measure(step(-h), step(0), step(h));
}
/** The same two curvatures from the geometry of rolling, with no differences taken. The path stands at right angles to the line from the pen
    to the touching point, so k_p = cos(phi)/r is 1/(length D of that line); with rho_c the radius of curvature of the conic there, k_m = 1/D -+ r rho_c/D^3. */
export function exactCurvature(T, theta, q = 1) {
  const e = T.e, t = theta - TAU * Math.round(theta / TAU); let km, kp; if (e === 1) km = kp = 0.5;
  else {
    const den = 1 - e + 2 * e * Math.sin(t / 2) ** 2; if (Math.abs(den) < 1e-6) return traceCurvature(T, theta, q);
    const d = rho(e, t), s = (q - 1) * e, r = d + (s * (e - Math.cos(t))) / d, X = (Math.cos(t) - e) / den, b2 = 1 - e * e, Y = (b2 * Math.sin(t)) / den; // slope of the path: along the axis r, down to the touching point
    const D = Math.hypot(X - q * e, Y), cr = Math.abs((e * X) ** 2 - 1) ** 1.5 / Math.sqrt(Math.abs(b2)); kp = Math.sign(den) / D; km = kp - (Math.sign(1 - e) * r * cr) / D ** 3;
  }
  return { km, kp, H: (km + kp) / 2, K: km * kp };
}
/** Angles for drawing the pen's trace. Over half a turn the measure "length + 0.4 times the angle turned" is cut into equal parts, so round arcs stay
    round and narrow necks are not skipped, for every pen. */
export function sampler(T, q = 1) {
  const e = T.e, w = Math.max(Math.abs(1 - e), 1e-3), top = Math.asinh(PI / w), n = 900, th = seq(0, 1, n, (x) => 0.7 * w * Math.sinh(x * top) + 0.3 * PI * x); th[n] = PI;
  const sum = [0]; let a = pen(T, 0, q), dir = 0; for (let i = 1; i <= n; i++) { const p = pen(T, th[i], q), dx = p[0] - a[0], dy = p[1] - a[1], g = Math.atan2(dy, dx), turn = i > 1 ? Math.abs(Math.atan2(Math.sin(g - dir), Math.cos(g - dir))) : 0; sum.push(sum[i - 1] + Math.hypot(dx, dy) + 0.4 * turn); a = p; dir = g; }
  return (end, step) => {
    const m = Math.max(4, Math.ceil(sum[n] / step)), half = [0]; for (let i = 1, j = 0; i < m; i++) { const s = (sum[n] * i) / m; while (sum[j + 1] < s) j++; half.push(th[j] + ((th[j + 1] - th[j]) * (s - sum[j])) / (sum[j + 1] - sum[j])); } half.push(PI);
    const out = []; for (let k = 0; k * PI < end - 1e-9; k++) for (let i = 0; i < m; i++) { const t = k % 2 ? (k + 1) * PI - half[m - i] : k * PI + half[i]; if (t < end - 1e-9) out.push(t); } return [...out, end];
  };
}
/** Smallest and largest value of f near sampled points [[t, f(t)], ...]: the best samples are refined, so the answer does not hang on the sampling. */
export function extremes(list, f, end) {
  return [-1, 1].map((g) => { let b = 0; list.forEach((q, i) => { if (g * q[1] > g * list[b][1]) b = i; }); let lo = list[Math.max(0, b - 1)][0], hi = Math.min(end, list[Math.min(list.length - 1, b + 1)][0]), best = list[b][1]; const u = (Math.sqrt(5) - 1) / 2; for (let k = 0; k < 24; k++) { const c = hi - u * (hi - lo), d = lo + u * (hi - lo), x = f(c), y = f(d); best = g * Math.max(g * best, g * x, g * y); if (g * x > g * y) hi = d; else lo = c; } return best; });
}
export const kindOf = (e) => (e === 0 ? 'cylinder' : e < 1 ? 'unduloid' : e === 1 ? 'spheres' : 'nodoid');
/** Perimeter of an ellipse with half-axes A and B. */
export const perimeter = (A, B) => gauss((t) => Math.hypot(A * Math.sin(t), B * Math.cos(t)), 0, TAU, 200);

/* A film between two rings of radius 1 at x = -L/2 and L/2, with radius m in the middle.
   With y = sin(H s)/H and c = 1 - 2 H m: r^2 = m^2 + c y^2 and x' = (m + c H y^2)/r, for every sign of H. */
const wave = (H, s) => (Math.abs(H * s) < 1e-7 ? s : Math.sin(H * s) / H);
function reach(H, m) { const c = 1 - 2 * H * m, y = Math.sqrt(Math.max(0, (1 - m * m) / c)), z = clamp(H * y, -1, 1); return Math.abs(z) < 1e-7 ? y : Math.asin(z) / H; }
const along = (H, m) => (s) => { const c = 1 - 2 * H * m, y = wave(H, s); return (m + c * H * y * y) / Math.sqrt(m * m + c * y * y); };
/** Distance along the axis from the middle to the ring radius, for given H and m. */
export const span = (H, m) => gauss(along(H, m), 0, reach(H, m), 24);
export function film(m, L, n = 60) {
  let H = 0.5, s = L / 2;
  if (m !== 1) {
    // the reach falls with H for a bulge and grows with H for a neck
    let lo = m > 1 ? 1 / (m + 1) : -1 / (1 - m), hi = m > 1 ? 1 / (m - 1) : 1 / (1 + m); // the ring must lie between the two extreme radii
    // false position with halved weights (Illinois), and a plain halving at every fourth step
    let fl = null, fh = null, side = 0; for (let i = 0; i < 60; i++) {
      H = fl === null || fh === null || i % 4 === 3 ? (lo + hi) / 2 : (lo * fh - hi * fl) / (fh - fl); if (!(H > lo && H < hi)) H = (lo + hi) / 2;
      const f = (span(H, m) - L / 2) * (m > 1 ? 1 : -1); if (Math.abs(f) < 1e-13 || hi - lo < 1e-15) break;
      if (f > 0) { lo = H; fl = f; if (side === 1 && fh !== null) fh /= 2; side = 1; } else { hi = H; fh = f; if (side === -1 && fl !== null) fl /= 2; side = -1; }
    }
    s = reach(H, m);
  }
  const c = 1 - 2 * H * m, half = [[0, m]]; for (let i = 1; i <= n; i++) { const a = (s * (i - 1)) / n, b = (s * i) / n, y = wave(H, b); half.push([half[i - 1][0] + gauss(along(H, m), a, b), Math.sqrt(m * m + c * y * y)]); }
  const pts = [...half.slice(1).reverse().map(([x, r]) => [-x, r]), ...half];
  return { H, m, L, pts, volume: spun(pts).volume, flux: m - H * m * m };
}
export const globe = (L) => Math.hypot(1, L / 2); // middle radius for which the film is part of a sphere
/** Which kind of Delaunay surface the film is a piece of. In r cos(phi) - H r^2 = flux: unduloids have 0 < 4 H flux < 1, nodoids H flux < 0. */
export function filmKind(f, L) { const near = (a, b) => Math.abs(a - b) < 1e-9; if (near(f.m, 1)) return 'cylinder'; if (near(f.m, globe(L))) return 'sphere'; if (Math.abs(f.H) < 1e-9) return 'catenoid'; return f.H * f.flux > 0 ? 'unduloid' : 'nodoid'; }
/** Middle radii of the catenoids between the rings (none when the rings are too far apart), largest first. */
export function necks(L) { const g = (m) => m * Math.cosh(L / 2 / m) - 1, out = []; for (let m = 1; m > 0.03; m -= 0.002) if (g(m) * g(m - 0.002) <= 0) { let a = m - 0.002, b = m; for (let i = 0; i < 50; i++) { const c = (a + b) / 2; if (g(c) * g(a) <= 0) b = c; else a = c; } out.push((a + b) / 2); } return out; }
/** The highest pressure over all middle radii (golden section between the cylinder and a big bubble). */
export function peak(L) { let a = 1, b = 3; const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 40; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (film(c, L, 1).H > film(d, L, 1).H) b = d; else a = c; } const m = (a + b) / 2; return { m, H: film(m, L, 1).H }; }

/* ── 7.13 ── */
const sech = (v) => 1 / Math.cosh(v);
/** Curves to spin about the x-axis, starting at radius R. The first is the tractrix with leash R; u is a parameter that grows away from the start. */
export const SPUN = {
  tractrix: { at: (u, R) => [R * (u - Math.tanh(u)), R * sech(u)], end: (R) => Math.acosh(Math.exp(3.3 / R)) },
  exponential: { at: (u, R) => [R * u, R * Math.exp(-u)], end: (R) => 3.3 / R },
  hyperbola: { at: (u, R) => [R * u, R / (1 + u)], end: (R) => 3.3 / R },
};
/** Curvatures, tangent length down to the axis and length from the start, measured on the curve at u. */
export function spinProbe(kind, u, R = 1) {
  const f = SPUN[kind].at, h = 1e-3 * Math.min(1, Math.max(u, 0.02)), p = f(u - h, R), q = f(u, R), s = f(u + h, R), k = measure(p, q, s), dx = s[0] - p[0], dr = s[1] - p[1];
  return { ...k, at: q, leash: q[1] * Math.hypot(dx / dr, 1), foot: q[0] - (q[1] * dx) / dr };
}
/** On the horn with leash 1, the walk of length s from the rim ends at radius e^-s. */
export const hornAt = (s) => { const u = Math.acosh(Math.exp(s)); return [u - Math.tanh(u), Math.exp(-s)]; };
/** Upper half-plane: metric (dx^2 + dy^2)/y^2; the point (x, y) with y >= 1 sits on the horn at angle x and radius 1/y. */
export const lift = (x, y) => { const v = Math.acosh(Math.max(1, y)); return [Math.cos(x) / y, Math.sin(x) / y, v - Math.tanh(v)]; };
/** Shortest line of the half-plane between two points of the rim at a distance d along it: a half circle's arc about (d/2, 0). */
export function route(d, n = 240) {
  const D = Math.abs(d), R = Math.hypot(1, D / 2), b = Math.asinh(D / 2), pts = seq(-b, b, n, (q) => [Math.sign(d) * (D / 2 + R * Math.tanh(q)), R * sech(q)]);
  return { pts, top: R, length: 2 * b, rim: D };
}
export function length3(pts) { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(...pts[i].map((x, k) => x - pts[i - 1][k])); return l; }

/* ── 7.14 r'' + K r = 0 with arc length s, K = 1, 0 or -1. All starting values are whole twentieths, so equality is decided exactly. ── */
export const GRID = 20;
/** Type and ends of the meridian with r = i/20 and r' = j/20 at s = 0. C = r'^2 + K r^2 keeps its value along it. */
export function start(K, i, j) { return shape(K, i / GRID, j / GRID, (j * j + K * i * i) / GRID ** 2); }
/** The member of the family with the given C, placed at its natural start (widest or narrowest circle, tip or rim). */
export function member(K, C) { const a = Math.sqrt(Math.abs(C)); return K > 0 ? shape(1, a, 0, C) : C > 0 ? shape(-1, 1e-12, a, C) : C < 0 ? shape(-1, a, 0, C) : shape(-1, 1, -1, 0); }
const LONG = 3.6; // how much of an endless surface is drawn
function shape(K, r0, p0, C) {
  const a = Math.sqrt(Math.abs(C)); let r, p, lo, hi, type, low = 'rim', high = 'rim';
  if (K === 1) { // r = a sin(s + q)
    const q = Math.atan2(r0, p0); r = (s) => a * Math.sin(s + q); p = (s) => a * Math.cos(s + q); const b = C > 1 ? Math.acos(1 / a) : 0; lo = b - q; hi = Math.PI - b - q;
    type = C < 1 ? 'spindle' : C === 1 ? 'sphere' : 'barrel'; if (C <= 1) low = high = C === 1 ? 'pole' : 'cone';
  } else if (K === 0) {
    r = (s) => r0 + p0 * s; p = () => p0; type = p0 === 0 ? 'cylinder' : C === 1 ? 'plane' : 'cone'; lo = p0 > 0 ? -r0 / p0 : -LONG / 2; hi = p0 < 0 ? -r0 / p0 : LONG / 2; const tip = C === 1 ? 'pole' : 'cone'; low = p0 > 0 ? tip : 'on'; high = p0 < 0 ? tip : 'on';
    if (p0 > 0) hi = Math.max(1.2, lo + LONG); if (p0 < 0) lo = Math.min(-1.2, hi - LONG);
  } else if (C > 0) { // r = a |sinh(s + q)|
    const sg = Math.sign(p0), q = Math.asinh(r0 / a), b = Math.acosh(1 / a); type = 'tip and rim'; r = (s) => a * Math.sinh(sg * s + q); p = (s) => sg * a * Math.cosh(sg * s + q);
    if (sg > 0) { lo = -q; hi = b - q; low = 'cone'; } else { lo = q - b; hi = q; high = 'cone'; }
  } else if (C === 0) { const sg = Math.sign(p0); type = 'horn'; r = (s) => r0 * Math.exp(sg * s); p = (s) => sg * r(s); const rim = -Math.log(r0); if (sg > 0) { hi = rim; lo = rim - LONG; low = 'on'; } else { lo = -rim; hi = LONG - rim; high = 'on'; } }
  else { const q = Math.asinh(p0 / a), b = Math.asinh(1 / a); type = 'two rims'; r = (s) => a * Math.cosh(s + q); p = (s) => a * Math.sinh(s + q); lo = -b - q; hi = b - q; }
  return { K, C, a, r, p, lo, hi, low, high, type };
}
/** Points (x, r) of the meridian; the rule of equal steps in an angle keeps the square-root ends exact. */
export function meridian(z, n = 60) {
  const m = (z.lo + z.hi) / 2, w = (z.hi - z.lo) / 2, g = (q) => Math.sqrt(Math.max(0, 1 - z.p(m + w * Math.sin(q)) ** 2)) * w * Math.cos(q), pts = []; let x = 0;
  for (let i = 0; i <= n; i++) { const q = -Math.PI / 2 + (Math.PI * i) / n; if (i) x += gauss(g, q - Math.PI / n, q, 2); pts.push([x, Math.max(0, z.r(m + w * Math.sin(q))), m + w * Math.sin(q)]); }
  return pts;
}
export const endless = (z) => z.low === 'on' || z.high === 'on';
/** Exact areas: infinite pieces only when the horn is meant. */
export const areaOf = (z) => (z.K === 1 ? 4 * Math.PI * Math.min(1, z.a) : z.K === 0 ? Infinity : z.C > 0 ? TAU * (1 - z.a) : z.C === 0 ? TAU : 2 * TAU);
/** Bending a slice of the unit sphere: the slice has the share w of the sphere; on r = a sin s it covers the angle 2 pi w/a. */
export const peel = (w, bend) => { const a = 1 + (w - 1) * bend; return { a, angle: Math.min(TAU, (TAU * w) / a), H: (a + 1 / a) / 2 }; };
