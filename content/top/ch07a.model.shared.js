// Models for TOP 7.1–7.4 and 7.17: exact rationals and 5-adic distances, the two metrics of an open interval, uniform
// distances between maps, space-filling curves with exact integer arithmetic, and integral equations by iteration.

/* ── exact rationals [p, q] with BigInt p and q > 0 ── */
const abs = (n) => (n < 0n ? -n : n), gcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
export const rat = (p, q = 1n) => { p = BigInt(p); q = BigInt(q); if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return [p / g, q / g]; };
export const minus = ([a, b], [c, d]) => rat(a * d - c * b, b * d);
export const times = ([a, b], [c, d]) => rat(a * c, b * d);
/** The nearest ordinary number, also when numerator and denominator have thousands of digits. */
export function num([p, q]) {
  if (!p) return 0; const bits = (n) => n.toString(16).length * 4, s = Math.max(0, 64 - (bits(abs(p)) - bits(q)));
  let x = Number((abs(p) << BigInt(s)) / q); for (let k = s; k > 0; k -= 1000) x *= 2 ** -Math.min(k, 1000); return p < 0n ? -x : x;
}
/** The p-adic valuation: how often p divides the fraction. Infinity for 0. */
export function valuation([a, b], p = 5n) { if (!a) return Infinity; let k = 0; a = abs(a); while (a % p === 0n) { a /= p; k++; } while (b % p === 0n) { b /= p; k--; } return k; }
export const usual = (x, y) => Math.abs(num(minus(x, y)));
export const padic = (x, y, p = 5) => { const k = valuation(minus(x, y), BigInt(p)); return k === Infinity ? 0 : p ** -k; };
/** First n base-p digits of a fraction whose denominator p does not divide, lowest digit first. */
export function digits([a, b], n, p = 5n) { const m = p ** BigInt(n), mod = (z) => ((z % m) + m) % m; let [r0, r1, s0, s1] = [m, mod(b), 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; } if (r0 !== 1n) throw new Error('p divides the denominator'); let z = mod(a * s0); return Array.from({ length: n }, () => { const d = Number(z % p); z /= p; return d; }); }

/* ── 7.1 ── */
export const newton = (n) => { let x = rat(2); for (let k = 0; k < n; k++) x = rat(x[0] ** 2n + 2n * x[1] ** 2n, 2n * x[0] * x[1]); return x; };
/** The root of r² + 1 modulo 5^k that is 2 modulo 5, between 0 and 5^k. */
export function rootOfMinusOne(k) { let r = 2n, m = 5n; for (let i = 1; i < k; i++) { m *= 5n; while ((r * r + 1n) % m) r += m / 5n; } return r; }
const isqrt = (n) => { let x = 1n << BigInt((n.toString(2).length >> 1) + 1); while (true) { const y = (x + n / x) / 2n; if (y >= x) return x; x = y; } }; // Newton from above, whole numbers
export const decimal = (n) => { const m = 10n ** BigInt(n); return rat(isqrt(2n * m * m), m); }; // √2 cut after n decimals
export const RULED = { // term(n) for n = 0, 1, …; limits as {value, rational} for each distance, or null when there is none
  newton: { term: newton, usual: { value: Math.SQRT2, name: '√2', old: false }, padic: null },
  minusone: { term: (n) => rat(rootOfMinusOne(n + 1)), usual: null, padic: { digits: () => digits(rat(rootOfMinusOne(16)), 12), name: '√−1', old: false } },
  both: { term: (n) => rat(5n ** BigInt(n), 5n ** BigInt(n) + 1n), usual: { value: 1, name: '1', old: true }, padic: { digits: () => digits(rat(0), 12), name: '0', old: true } },
  geometric: { term: (n) => rat((5n ** BigInt(n + 1) - 1n) / 4n), usual: null, padic: { digits: () => digits(rat(-1n, 4n), 12), name: '−1/4', old: true } },
};
export const RATIO = 0.36; // radius of a small disc ÷ radius of the disc around it
/** Centre of the disc that belongs to a list of 5-adic digits, inside the unit disc. */
export function discAt(list) { let x = 0, y = 0, s = 1; for (const d of list) { const a = Math.PI / 2 - (2 * Math.PI * d) / 5; x += s * (1 - RATIO) * 0.96 * Math.cos(a); y += s * (1 - RATIO) * 0.96 * Math.sin(a); s *= RATIO; } return [x, y]; }
export const PAIRS = { // sequences for the second mode; point: the point of the completion they make
  newton: { name: 'Newton for √2', term: newton, point: Math.SQRT2 }, decimals: { name: 'decimals of √2', term: decimal, point: Math.SQRT2 },
  constant: { name: '3/2, 3/2, 3/2, …', term: () => rat(3, 2), point: 1.5 }, halving: { name: '1, 5/4, 11/8, …', term: (n) => minus(rat(3, 2), rat(1n, 2n ** BigInt(n + 1))), point: 1.5 },
  jumping: { name: '1, 2, 1, 2, …', term: (n) => rat(n % 2 ? 2 : 1), point: null },
};
/** The function t ↦ |x − t| − |0 − t| that stands for the point x. */
export const standsFor = (x, t) => Math.abs(x - t) - Math.abs(t);

/* ── 7.2 ── */
export const stretch = (x) => Math.tan((Math.PI * x) / 2);
export const newDistance = (x, y) => Math.abs(stretch(x) - stretch(y));
export const toward = (c, n) => c * (1 - 1 / n);
export const HOLES = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]];
/** Height of the lifted line over x when the first k fractions are taken out. */
export const lift = (x, k) => { let h = 0; for (let j = 0; j < k; j++) { const d = Math.abs(x - HOLES[j][0] / HOLES[j][1]); h += d ? 1 / ((j + 1) * d) : Infinity; } return h; };
export const near = (t, n) => t + 0.23 / n;
export const mended = (x, y, k) => Math.abs(x - y) + Math.abs(lift(x, k) - lift(y, k));

/* ── 7.3 ── */
const saw = (x) => Math.abs(x - Math.round(x));
/** Sums of ever finer zigzags: f_n has the zigzags number 0 to n. */
export const zigzag = (n, x) => { let s = 0; for (let k = 0; k <= n; k++) s += saw(2 ** k * x) / 2 ** k; return s; };
const PEAK = [0]; // PEAK[N] = max of the first N zigzags; the sum is linear between multiples of 2^-N, so its maximum is found exactly
export const peak = (N) => { for (let j = PEAK.length; j <= Math.min(N, 12); j++) { let m = 0; for (let i = 0; i <= 2 ** j; i++) m = Math.max(m, zigzag(j - 1, i / 2 ** j)); PEAK.push(m); } return PEAK[Math.min(N, 12)]; };
export const ramp = (n, x) => Math.max(0, Math.min(1, n * (x - 0.5)));
export const cut2 = (n) => num(decimal(n - 1)); // 1, 1.4, 1.41, …
export const MAPS = { // f(n, x), limit(x), rho(m, n) in the bounded uniform metric, tail(N) = sup of rho over all m, n ≥ N, off(n) = distance to the limit
  zigzag: { X: [0, 1], f: zigzag, limit: (x) => zigzag(45, x), rho: (m, n) => (m === n ? 0 : 2 ** -(Math.min(m, n) + 1) * peak(Math.abs(m - n))), tail: (N) => 2 ** -(N + 1) * (2 / 3), off: (n) => 2 ** -(n + 1) * (2 / 3) },
  ramp: { X: [0, 1], f: ramp, limit: (x) => (x > 0.5 ? 1 : 0), rho: (m, n) => 1 - Math.min(m, n) / Math.max(m, n), tail: () => 1, off: () => 1 },
  tilt: { X: [-10, 10], f: (n, x) => x * (1 + 1 / n), limit: (x) => x, rho: (m, n) => (m === n ? 0 : 1), tail: () => 1, off: () => 1 },
  gap: { X: [0, 1], f: (n) => cut2(n), limit: null, rho: (m, n) => Math.abs(cut2(m) - cut2(n)), tail: (N) => num(minus(decimal(24), decimal(N - 1))), off: null },
};

/* ── 7.4: every node is a pair of whole numbers of time steps and of length units ── */
const HILBERT = [(a, b, S) => [b, a], (a, b, S) => [a, b + S], (a, b, S) => [a + S, b + S], (a, b, S) => [2 * S - b, S - a]];
/** The place the Hilbert curve gives to the point (a, b) of a unit square of side S0 inside cell k of level n; the big square has side S0·2^n. */
export function hilbertPlace(k, n, a, b, S0) { let S = S0; for (let j = 0; j < n; j++) { [a, b] = HILBERT[k % 4](a, b, S); k = Math.floor(k / 4); S *= 2; } return [a, b]; }
/** Peano's own digits: (x, y) of k/9^n in units of 3^-n, for 0 ≤ k ≤ 9^n. */
export function peanoPoint(k, n) { if (k === 9 ** n) return [3 ** n, 3 ** n]; const d = []; for (let j = 0; j < 2 * n; j++) { d.unshift(k % 3); k = Math.floor(k / 3); } let x = 0, y = 0, odd = 0, even = 0; for (let j = 0; j < 2 * n; j += 2) { x = 3 * x + (even % 2 ? 2 - d[j] : d[j]); odd += d[j]; y = 3 * y + (odd % 2 ? 2 - d[j + 1] : d[j + 1]); even += d[j + 1]; }
  return [x + (even % 2 ? 1 : 0), y + (odd % 2 ? 1 : 0)]; } // the rest of the expansion is zero, and a turned zero is one
/** A polygon {T, side, t, x, y}: node j is reached at time t[j]/T and lies at (x[j], y[j])/side. */
export function polygon(kind, n) {
  const t = [], x = [], y = [], put = (a, [b, c]) => { t.push(a); x.push(b); y.push(c); };
  if (kind === 'peano') { const K = 9 ** n; for (let k = 0; k <= K; k++) put(k, peanoPoint(k, n)); return { T: K, side: 3 ** n, t, x, y }; }
  const K = 4 ** n, side = 2 ** (n + 1);
  if (kind === 'tent') { for (let k = 0; k < K; k++) { put(2 * k, hilbertPlace(k, n, 0, 0, 2)); put(2 * k + 1, hilbertPlace(k, n, 1, 1, 2)); } put(2 * K, [side, 0]); return { T: 2 * K, side, t, x, y }; }
  if (kind === 'centres' || n === 0) { put(0, hilbertPlace(0, n, 1, 1, 2)); for (let k = 0; k < K; k++) put(2 * k + 1, hilbertPlace(k, n, 1, 1, 2)); put(2 * K, hilbertPlace(K - 1, n, 1, 1, 2)); return { T: 2 * K, side, t, x, y }; }
  for (let k = 0; k < K; k++) put(k, hilbertPlace(k, n, 1, 1, 2)); return { T: K - 1, side, t, x, y }; // constant speed
}
export function along(P, s) { const z = s * P.T; let a = 0, b = P.t.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (P.t[m] <= z) a = m; else b = m; } const q = (z - P.t[a]) / (P.t[b] - P.t[a]); return [(P.x[a] + q * (P.x[b] - P.x[a])) / P.side, (P.y[a] + q * (P.y[b] - P.y[a])) / P.side]; }
/** Largest gap max(|Δx|, |Δy|) between two polygons, exactly, and the first time it is reached. Between joint nodes the gap is convex, so nodes are enough. */
export function gapOf(P, Q) {
  const g = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, L = P.T * Q.T / g(P.T, Q.T), cp = L / P.T, cq = L / Q.T, side = Q.side; // Q is the finer one, so P.side divides Q.side
  const e = side / P.side; let i = 0, j = 0, top = -1n, low = 1n, at = 0, best = -1; // floats only sort out nodes that are clearly smaller; the rest is decided with whole numbers
  const step = (R, k) => R.t[k + 1] - R.t[k];
  while (true) {
    const T = Math.min(P.t[i + 1] * cp, Q.t[j + 1] * cq), look = (z) => { const hp = step(P, i) * cp, hq = step(Q, j) * cq, rp = z - P.t[i] * cp, rq = z - Q.t[j] * cq; const d = (U) => Math.abs((U(P, i) * hp + (U(P, i + 1) - U(P, i)) * rp) * e * hq - (U(Q, j) * hq + (U(Q, j + 1) - U(Q, j)) * rq) * hp); const m = Math.max(d((R, k) => R.x[k]), d((R, k) => R.y[k])), r = m / (hp * hq * side); if (r < best * (1 - 1e-9)) return; const a = BigInt(m), b = BigInt(hp * hq) * BigInt(side); if (a * low > top * b) { top = a; low = b; at = z; best = r; } };
    if (!i && !j) look(0); look(T); if (T === L) break; if (P.t[i + 1] * cp === T) i++; if (Q.t[j + 1] * cq === T) j++;
  }
  return { gap: rat(top, low), at: rat(at, L) };
}
export const LAST = { tent: 5, centres: 5, uniform: 5, peano: 3 }; // largest n whose gap to level n + 1 is computed
/** A bound for the distance from level n to the limit: the sum of all later gaps (a geometric series), as a fraction; null when no closed form is used. */
export const tailGap = (kind, n) => (kind === 'tent' ? rat(3, 2 ** (n + 2)) : kind === 'centres' ? (n ? rat(3, 2 ** (n + 2)) : rat(5, 8)) : kind === 'peano' ? rat(1, 3 ** n) : null);
/** Point of the limit curve at time s, from 24 base-4 or 14 base-9 digits. */
export function limitPoint(kind, s) { if (s >= 1) return kind === 'peano' ? [1, 1] : [1, 0]; if (kind === 'peano') { const n = 14, d = []; for (let j = 0; j < 2 * n; j++) { s *= 3; const a = Math.min(2, Math.floor(s)); d.push(a); s -= a; } let x = 0, y = 0, o = 0, e = 0, w = 1 / 3; for (let j = 0; j < 2 * n; j += 2) { x += w * (e % 2 ? 2 - d[j] : d[j]); o += d[j]; y += w * (o % 2 ? 2 - d[j + 1] : d[j + 1]); e += d[j + 1]; w /= 3; } return [x, y]; }
  const d = []; for (let j = 0; j < 24; j++) { s *= 4; const a = Math.min(3, Math.floor(s)); d.push(a); s -= a; } let p = [0.5, 0.5]; for (const a of d.reverse()) p = HILBERT[a](p[0], p[1], 1).map((z) => z / 2); return p; }
/** All times at which the limit curve is at (a/s, b/s), as fractions in increasing order; s is a power of 2 (Hilbert) or of 3 (Peano). */
export function visits(kind, a, b, s) {
  const seen = new Map(), out = (t) => seen.set(t.join('/'), t);
  const go = (a, b, s, shift, size) => { const put = (p, q) => { const [c, d] = times(rat(p, q), size); out(rat(shift[0] * d + c * shift[1], shift[1] * d)); };
    if ((a === 0 || a === s) && (b === 0 || b === s)) { const u = a / s, w = b / s; if (kind === 'peano') put(...(u ? (w ? [1, 1] : [3, 4]) : w ? [1, 4] : [0, 1])); else put(...(u ? (w ? [2, 3] : [1, 1]) : w ? [1, 3] : [0, 1])); return; }
    if (s === 1) throw new Error('not a grid point');
    const next = (i, base, p, q) => { const small = times(size, rat(1, base)), [c, d] = times(small, rat(i)); go(p, q, s / Math.sqrt(base), rat(shift[0] * d + c * shift[1], shift[1] * d), small); };
    if (kind === 'peano') { const h = s / 3; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) { const x = a - c * h, y = b - r * h; if (x < 0 || x > h || y < 0 || y > h) continue; const second = c % 2 ? 2 - r : r; next(3 * c + second, 9, second % 2 ? h - x : x, c % 2 ? h - y : y); } return; }
    const h = s / 2; if (a <= h && b <= h) next(0, 4, b, a); if (a <= h && b >= h) next(1, 4, a, b - h); if (a >= h && b >= h) next(2, 4, a - h, b - h); if (a >= h && b <= h) next(3, 4, h - b, 2 * h - a);
  };
  go(a, b, s, rat(0), rat(1)); return [...seen.values()].sort((p, q) => (p[0] * q[1] < q[0] * p[1] ? -1 : 1));
}

/* ── 7.17: f = g + λ∫K f on [0, 1] ── */
export const GRID = 400, XS = Array.from({ length: GRID + 1 }, (_, i) => i / GRID);
/** Running integral of a table from 0, with the four-point rule (exact for cubics). */
export function running(y) { const N = y.length - 1, h = 1 / (24 * N), out = new Float64Array(N + 1); for (let i = 0; i < N; i++) out[i + 1] = out[i] + h * (i === 0 ? 9 * y[0] + 19 * y[1] - 5 * y[2] + y[3] : i === N - 1 ? 9 * y[N] + 19 * y[N - 1] - 5 * y[N - 2] + y[N - 3] : -y[i - 1] + 13 * y[i] + 13 * y[i + 1] - y[i + 2]); return out; }
export const EQUATIONS = {
  product: { g: (x) => x, apply: (f) => { const c = running(f.map((z, i) => z * XS[i]))[GRID]; return XS.map((x) => c * x); }, norm: () => 0.5, limit: 3, exact: (l) => (l === 3 ? null : (x) => x / (1 - l / 3)) },
  string: { g: () => 1, apply: (f) => { const A = running(f.map((z, i) => z * XS[i])), B = running(f.map((z, i) => z * (1 - XS[i]))); return XS.map((x, i) => (1 - x) * A[i] + x * (B[GRID] - B[i])); }, norm: () => 1 / 8, limit: Math.PI ** 2, exact: (l) => { const s = Math.sqrt(Math.abs(l)); return l > 0 ? (x) => Math.cos(s * x) + Math.tan(s / 2) * Math.sin(s * x) : l < 0 ? (x) => Math.cosh(s * (x - 0.5)) / Math.cosh(s / 2) : () => 1; } },
  volterra: { g: () => 1, apply: (f) => Array.from(running(f)), norm: (a) => (a ? (1 - Math.exp(-a)) / a : 1), limit: Infinity, exact: (l) => (x) => Math.exp(l * x) },
};
/** Weighted largest value: max of e^(−ax)|f(x)|. */
export const size = (f, a = 0) => f.reduce((m, z, i) => Math.max(m, Math.exp(-a * XS[i]) * Math.abs(z)), 0);
export const gapF = (f, h, a = 0) => size(f.map((z, i) => z - h[i]), a);
export function iterate(kind, l, start, n, a = 0) {
  const E = EQUATIONS[kind], g = XS.map(E.g), ex = E.exact(l), exact = ex ? XS.map(ex) : null, F = [start]; for (let k = 0; k < n; k++) { const K = E.apply(F[k]); F.push(g.map((z, i) => z + l * K[i])); }
  const M = Math.abs(l) * E.norm(a), first = gapF(F[1] ?? E.apply(start).map((z, i) => g[i] + l * z), start, a);
  return { F, exact, M, rate: E.limit === Infinity ? 0 : Math.abs(l) / E.limit, errors: exact ? F.map((f) => gapF(f, exact, a)) : null, bounds: M < 1 ? F.map((_, k) => (M ** k / (1 - M)) * first) : null };
}
/* maps for the last mode: a contraction of [1, 2] with fixed point √2, and one that only shrinks every distance a little */
export const HALF = (x) => x - (x * x - 2) / 4, SLOW = (x) => x + 1 / x;
export const orbit = (T, x, n) => { const o = [x]; for (let k = 0; k < n; k++) o.push(T(o[k])); return o; };
