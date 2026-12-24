// Models for FLUID 7.5 (swimmers), 7.6 (corner eddies) and 7.7 (Stokes’ paradox). Written for this atlas; no outside data.
const PI = Math.PI;

/* ── 7.5 Swimmers made of straight thin links; drag per length: 1 along the link, xi across it (resistive-force theory) ── */

/** Fluid of the counterexample: the drag on a piece falls when it moves faster than about U0 (arm lengths per unit of time). Our own toy. */
export const TOY = { U0: 0.3, N: 0.2 };
const thin = (u2) => (1 + u2 / (TOY.U0 * TOY.U0)) ** ((TOY.N - 1) / 2);
/** Hinge speed of a symmetric two-arm swimmer: half angle b, its rate db, arms of length 1 that open towards +x. No net force. */
export function hingeSpeed(b, db, { xi = 2, toy = false } = {}) {
  const c = Math.cos(b), s = Math.sin(b), newton = (xi * s * db) / (2 * (c * c + xi * s * s));
  if (!toy || db === 0) return newton;
  const n = 16, F = (V) => { let q = 0; for (let i = 0; i < n; i++) { const p = (i + 0.5) / n, t = V * c, w = p * db - V * s; q += thin(t * t + w * w) * (t * c - xi * w * s); } return q; };
  let lo = Math.min(0, 3 * newton), hi = Math.max(0, 3 * newton); for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (F(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2;
}
/** One cycle: open from half angle b0 to b1, then close. `ratio` = opening time ÷ closing time; the cycle lasts 4 units. Returns [t (0–1), half angle, hinge place]. */
export function hingeCycle(b0, b1, ratio, o = {}, n = 120) {
  const T = 4, a = ratio / (1 + ratio), out = [[0, b0, 0]]; let x = 0;
  for (const [from, to, share, at] of [[b0, b1, a, 0], [b1, b0, 1 - a, a]]) for (let i = 0; i < n; i++) { const db = (to - from) / (share * T), h = (share * T) / n, b = from + ((to - from) * (i + 0.5)) / n; x += h * hingeSpeed(b, db, o); out.push([at + (share * (i + 1)) / n, from + ((to - from) * (i + 1)) / n, x]); }
  return out;
}
/** Exact place of the hinge in the Newtonian fluid with xi = 2, up to a constant. */
export const hingePlace = (b) => { const r = Math.SQRT2, c = Math.cos(b); return -Math.log((r + c) / (r - c)) / (2 * r); };

export const ARM = 1, BODY = 2;
/** Velocity [vx, vy, turning] of the middle link, in its own frame, for arm angles p (right) and q (left), both counted upwards. */
export function threeLink(p, q, dp, dq, xi = 2) {
  const H = BODY / 2, L = ARM, l2 = L / 2, cp = Math.cos(p), sp = Math.sin(p), cq = Math.cos(q), sq = Math.sin(q);
  // links: centre, direction, length, velocity of the centre from the shape change, turning from the shape change
  const K = [[0, 0, 1, 0, BODY, 0, 0, 0], [H + l2 * cp, l2 * sp, cp, sp, L, -l2 * sp * dp, l2 * cp * dp, dp], [-H - l2 * cq, l2 * sq, -cq, sq, L, l2 * sq * dq, l2 * cq * dq, -dq]];
  let a = 0, b = 0, c = 0, d = 0, e = 0, f = 0, r0 = 0, r1 = 0, r2 = 0;
  for (const [x, y, tx, ty, len, ux, uy, w] of K) {
    const xx = len * (tx * tx + xi * ty * ty), xy = len * (1 - xi) * tx * ty, yy = len * (ty * ty + xi * tx * tx), kr = (xi * len ** 3) / 12, mx = -y, my = x, gx = xx * mx + xy * my, gy = xy * mx + yy * my;
    a += xx; b += xy; c += gx; d += yy; e += gy; f += mx * gx + my * gy + kr; const fx = xx * ux + xy * uy, fy = xy * ux + yy * uy; r0 -= fx; r1 -= fy; r2 -= mx * fx + my * fy + kr * w;
  }
  const A = d * f - e * e, B = c * e - b * f, C = b * e - c * d, D = a * A + b * B + c * C;
  return [(A * r0 + B * r1 + C * r2) / D, (B * r0 + (a * f - c * c) * r1 + (b * c - a * e) * r2) / D, (C * r0 + (b * c - a * e) * r1 + (a * d - b * b) * r2) / D];
}
/** Common centre of the three links, in the frame of the middle one. */
export const centreOf = (p, q) => [(ARM * ARM * (Math.cos(p) - Math.cos(q))) / (2 * (2 * ARM + BODY)), (ARM * ARM * (Math.sin(p) + Math.sin(q))) / (2 * (2 * ARM + BODY))];
/** Swim once round a polygon in the plane of shapes. Each pose: [p, q, x, y, turn] of the middle link. Runge–Kutta, n steps per side. */
export function swim(corners, xi = 2, n = 60) {
  let x = 0, y = 0, w = 0; const out = [[...corners[0], 0, 0, 0]], h = 1 / n;
  for (let k = 0; k + 1 < corners.length; k++) {
    const [p0, q0] = corners[k], dp = corners[k + 1][0] - p0, dq = corners[k + 1][1] - q0;
    const f = (s, a) => { const v = threeLink(p0 + s * dp, q0 + s * dq, dp, dq, xi), c = Math.cos(a), z = Math.sin(a); return [c * v[0] - z * v[1], z * v[0] + c * v[1], v[2]]; };
    for (let i = 0; i < n; i++) { const s = i * h, a = f(s, w), b = f(s + h / 2, w + (h / 2) * a[2]), c = f(s + h / 2, w + (h / 2) * b[2]), d = f(s + h, w + h * c[2]); x += (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); w += (h / 6) * (a[2] + 2 * b[2] + 2 * c[2] + d[2]); out.push([p0 + ((i + 1) / n) * dp, q0 + ((i + 1) / n) * dq, x, y, w]); }
  }
  return out;
}
/** Common centre of a pose in the frame of the water. */
export const centreAt = ([p, q, x, y, w]) => { const [a, b] = centreOf(p, q); return [x + a * Math.cos(w) - b * Math.sin(w), y + a * Math.sin(w) + b * Math.cos(w)]; };
/** Net result of one closed stroke: shift of the common centre along and across the first direction of the body, and turn. */
export function netOf(poses) { const a = centreAt(poses[0]), b = centreAt(poses.at(-1)); return { along: b[0] - a[0], across: b[1] - a[1], turn: poses.at(-1)[4] }; }
export const square = (a) => [[a, a], [-a, a], [-a, -a], [a, -a], [a, a]];
export const thereBack = (a) => [[a, a], [-a, a], [-a, -a], [-a, a], [a, a]];
/** Shift for small strokes = this × area enclosed in the plane of shapes (radians squared); formula of Giraldi, Martinon & Zoppello for arms L and body B. */
export const smallStroke = (xi = 2, L = ARM, B = BODY) => ((xi - 1) * L ** 3 * B * (3 * L + 2 * B)) / (2 * L + B) ** 4;

/* ── 7.6 Slow flow in a corner of full angle A (radians) between two fixed walls ── */

/** Complex λ of the leading solution. kind 'across': flow crosses the bisector; 'along': mirror-symmetric flow (also: half of it with a free flat surface). */
export function exponent(A, kind = 'across') {
  const k = Math.sin(A) / A, sgn = kind === 'across' ? 1 : -1, crit = kind === 'across' ? K_ACROSS : K_ALONG; // sin z = −sgn·k·z, z = A(λ − 1)
  if (k > crit) { // complex pair: Newton, walked down from the narrow wedge
    let x = kind === 'across' ? 4.212392 : 7.497676, y = kind === 'across' ? 2.250729 : 2.768678; const steps = 40;
    for (let j = 1; j <= steps; j++) { const kj = crit + (1 - crit) * (((k - crit) / (1 - crit)) ** (j / steps)); for (let i = 0; i < 40; i++) { const fr = Math.sin(x) * Math.cosh(y) + sgn * kj * x, fi = Math.cos(x) * Math.sinh(y) + sgn * kj * y, dr = Math.cos(x) * Math.cosh(y) + sgn * kj, di = -Math.sin(x) * Math.sinh(y), n = dr * dr + di * di, ex = (fr * dr + fi * di) / n, ey = (fi * dr - fr * di) / n; x -= ex; y -= ey; if (Math.abs(ex) + Math.abs(ey) < 1e-14) break; } }
    return { re: 1 + x / A, im: Math.abs(y) / A };
  }
  let lo = kind === 'across' ? PI : 2 * PI, hi = kind === 'across' ? Z_ACROSS : Z_ALONG; const f = (z) => Math.sin(z) + sgn * k * z, s = Math.sign(f(lo)); for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) * s > 0) lo = m; else hi = m; } return { re: 1 + (lo + hi) / (2 * A), im: 0 };
}
const Z_ACROSS = 4.493409457909064, Z_ALONG = 7.725251836937707; // tan z = z
const K_ACROSS = -Math.cos(Z_ACROSS), K_ALONG = Math.cos(Z_ALONG);
const angleFor = (k) => { let lo = 0.1, hi = PI; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sin(m) / m > k) lo = m; else hi = m; } return lo; };
/** Full angles at which the eddies end. */
export const CRITICAL = { across: angleFor(K_ACROSS), along: angleFor(K_ALONG), free: angleFor(K_ALONG) / 2 };
/** log10 of the factors from one eddy to the next: size, speed, stream function. null without eddies. */
export function ratios({ re, im }) { if (!(im > 0)) return null; const s = PI / im / Math.LN10; return { size: s, speed: s * (re - 1), psi: s * re, strain: s * (re - 2) }; }

/** The corner flow: ψ and its separable parts. r = 1 is the outer border of eddy 1 on the bisector (or an arbitrary unit when there are no eddies). */
export function cornerFlow(A) {
  const al = A / 2, L = exponent(A), { re: a, im: b } = L;
  const ccos = (x, y) => [Math.cos(x) * Math.cosh(y), -Math.sin(x) * Math.sinh(y)], mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const c1 = ccos((a - 2) * al, b * al), c2 = ccos(a * al, b * al), f = (t) => { const p = mul(c1, ccos(a * t, b * t)), q = mul(c2, ccos((a - 2) * t, b * t)); return [p[0] - q[0], p[1] - q[1]]; };
  const N = 400, f0 = f(0), top = Math.hypot(...f0), mod = new Float64Array(N + 1), rho = new Float64Array(N + 1); let last = Math.atan2(f0[1], f0[0]); const arg0 = last;
  for (let i = 0; i <= N; i++) { const t = (al * Math.min(i, N - 0.6)) / N, z = f(t); let g = Math.atan2(z[1], z[0]); while (g - last > PI) g -= 2 * PI; while (g - last < -PI) g += 2 * PI; last = g; mod[i] = i === N ? 0 : Math.hypot(...z) / top; rho[i] = b > 0 ? -(g - arg0) / b : 0; }
  const read = (T, t) => { const u = Math.min(1, Math.abs(t) / al) * N, i = Math.min(N - 1, Math.floor(u)); return T[i] + (u - i) * (T[i + 1] - T[i]); };
  const modulus = (t) => read(mod, t), border = (t) => read(rho, t), span = b > 0 ? PI / b : Infinity;
  /** sign (+1 anticlockwise) and ln|ψ| at (ln r, θ) */
  const at = (lr, t) => { const m = modulus(t); if (b === 0) return [1, a * lr + Math.log(m)]; const s = Math.sin(((border(t) - lr) * PI) / span); return [s >= 0 ? 1 : -1, a * lr + Math.log(m * Math.abs(s))]; };
  const tc = b > 0 ? Math.atan2(b, a) / PI : 0, peak = b > 0 ? a * -span * tc + Math.log(Math.sin(PI * tc)) : 0; // centre of eddy 1: r = exp(−span·tc); ln ψ there
  /** Closed streamline ψ = c × (value at the centre) of eddy 1, as [ln r, θ]; other eddies are copies. */
  const loop = (c, n = 60) => {
    if (b === 0) return null; const aim = Math.log(c) + peak, best = (t) => a * (border(t) - span * tc) + Math.log(modulus(t) * Math.sin(PI * tc)); let lo = 0, hi = al * 0.9999; if (best(0) <= aim) return []; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (best(m) > aim) lo = m; else hi = m; } const end = lo;
    const g = (t, u) => a * (border(t) - span * u) + Math.log(modulus(t) * Math.sin(PI * u)), solve = (t, u0, u1) => { let p = u0, q = u1; for (let i = 0; i < 46; i++) { const m = (p + q) / 2; if (g(t, m) > aim) q = m; else p = m; } return border(t) - span * q; };
    const up = [], down = []; for (let i = 0; i <= n; i++) { const t = -end * Math.cos((PI * i) / n); up.push([solve(t, 1e-300, tc), t]); down.push([solve(t, 1, tc), t]); } return [...up, ...down.reverse()];
  };
  /** Streamline without eddies: r at angle θ for ψ = c. */
  const pass = (c, t) => (c / modulus(t)) ** (1 / a);
  return { L, al, at, border, modulus, span, loop, pass, centre: b > 0 ? -span * tc : null, peak };
}
/** kT ÷ (6π × viscosity × radius) for a dye molecule of radius 0.5 nm at 293 K, m²/s. */
export const dye = (mu) => (1.380649e-23 * 293) / (6 * PI * mu * 5e-10);

/* ── 7.7 Slow flow past a cylinder or a sphere of radius 1; speeds in units of U, u = 0 on the body ── */
export const EULER = 0.5772156649015329;
/** Along-stream functions: u_r = g cosθ, u_θ = −h sinθ; so u_x = g cos² + h sin², u_y = (g − h) sinθ cosθ. */
export const cylinder = (C, D = 0) => { const A = (C + 2 * D) / 2, B = -(C + 4 * D) / 2; return { force: 4 * PI * C, g: (r) => A / r ** 2 + B + C * Math.log(r) + D * r * r, h: (r) => -A / r ** 2 + B + C * (Math.log(r) + 1) + 3 * D * r * r }; };
/** Sphere with force F/(μUa): for large r the speed tends to F/6π. */
export const sphere = (F) => { const c = F / (6 * PI); return { force: F, far: c, g: (r) => c * (1 - 1.5 / r + 0.5 / r ** 3), h: (r) => c * (1 - 0.75 / r - 0.25 / r ** 3) }; };
/** The same bodies when the uniform stream is imposed on a ring (or shell) of radius R. */
export function cylinderIn(R) { // unknowns C and E = D R²
  const q = 1 / (R * R), l = Math.log(R), a1 = q / 2 - 0.5 + l, b1 = q * q - 2 * q + 1, a2 = -q / 2 - 0.5 + l + 1, b2 = -q * q - 2 * q + 3, d = a1 * b2 - a2 * b1, C = (b2 - b1) / d, E = (a1 - a2) / d; return cylinder(C, E * q);
}
export function sphereIn(R) { // g = A/r³ + B/r + C + D r², B = 2D − 3A, C = 2A − 3D, unknowns A and E = D R²
  const q = 1 / (R * R), i = 1 / R, a1 = i ** 3 - 3 * i + 2, b1 = 2 * q * i - 3 * q + 1, a2 = -3 * i ** 3 + 3 * i, b2 = -2 * q * i + 2, d = a1 * b2 - a2 * b1, A = b2 / d, D = (-a2 / d) * q, B = 2 * D - 3 * A, C = 2 * A - 3 * D;
  const g = (r) => A / r ** 3 + B / r + C + D * r * r; return { force: -4 * PI * B, g, h: (r) => -A / (2 * r ** 3) + B / (2 * r) + C + 2 * D * r * r };
}
export const along = (S, r, t) => { const c = Math.cos(t), s = Math.sin(t); return [S.g(r) * c * c + S.h(r) * s * s, (S.g(r) - S.h(r)) * s * c]; };
/** e^x K0(x) and e^x K1(x), polynomial fits of Abramowitz & Stegun 9.8 (error below 2·10⁻⁷). */
export function besselK(x) {
  if (x <= 2) { const t = (x / 3.75) ** 2, y = (x * x) / 4, l = Math.log(x / 2), i0 = 1 + t * (3.5156229 + t * (3.0899424 + t * (1.2067492 + t * (0.2659732 + t * (0.0360768 + t * 0.0045813))))), i1 = x * (0.5 + t * (0.87890594 + t * (0.51498869 + t * (0.15084934 + t * (0.02658733 + t * (0.00301532 + t * 0.00032411)))))), e = Math.exp(x);
    return [e * (-l * i0 - EULER + y * (0.4227842 + y * (0.23069756 + y * (0.0348859 + y * (0.00262698 + y * (0.0001075 + y * 0.0000074)))))), e * (l * i1 + (1 / x) * (1 + y * (0.15443144 + y * (-0.67278579 + y * (-0.18156897 + y * (-0.01919402 + y * (-0.00110404 - y * 0.00004686)))))))]; }
  const z = 2 / x, s = 1 / Math.sqrt(x);
  return [s * (1.25331414 + z * (-0.07832358 + z * (0.02189568 + z * (-0.01062446 + z * (0.00587872 + z * (-0.0025154 + z * 0.00053208)))))), s * (1.25331414 + z * (0.23498619 + z * (-0.0365562 + z * (0.01504268 + z * (-0.00780353 + z * (0.00325614 - z * 0.00068245))))))];
}
/** Lamb’s C for Oseen’s equation; Re is built with the diameter. Force per length = 4πμU·C. */
export const lamb = (Re) => 1 / (0.5 - EULER - Math.log(Re / 8));
/** Lamb’s approximate solution of Oseen’s equation round the cylinder: u at (r, θ), stream along +x. */
export function oseen(Re) {
  const C = lamb(Re), k = Re / 4; // k = U/2ν in units of 1/a
  return { C, k, force: 4 * PI * C, at: (r, t) => { const c = Math.cos(t), s = Math.sin(t), x = k * r, [K0, K1] = besselK(x), e = Math.exp(x * (c - 1)); return [1 - C * e * (K0 + c * K1) + (C * c) / x + (C * Math.cos(2 * t)) / (2 * r * r), -C * e * s * K1 + (C * s) / x + (C * Math.sin(2 * t)) / (2 * r * r)]; } };
}
