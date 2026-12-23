// Models for TOP 7.9–7.12: nested balls in the plane, lists of fractions, thin open sets round them, Cantor-type sets, and limits of tent functions. No drawing here.
export const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ── exact fractions {n, d} with d > 0 ── */
const gcdB = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
export const gcd = (a, b) => { a = Math.abs(a); while (b) [a, b] = [b, a % b]; return a; };
export const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; return { n: n / g, d: d / g }; };
export const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d), mul = (a, b) => Q(a.n * b.n, a.d * b.d);
export const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const lg = (x) => { const s = String(x), k = Math.min(16, s.length); return Math.log10(Number(s.slice(0, k))) + s.length - k; };
/** log10 of a positive fraction of any size. */
export const log10 = (a) => lg(a.n) - lg(a.d);
/** Nearest double, also when numerator and denominator are far too long for one. */
export const num = (a) => (a.n === 0n ? 0 : (a.n < 0n ? -1 : 1) * 10 ** log10({ n: a.n < 0n ? -a.n : a.n, d: a.d }));
/** First k decimals, cut and not rounded. */
export const decimals = (a, k) => { const neg = a.n < 0n, x = ((neg ? -a.n : a.n) * 10n ** BigInt(k)) / a.d, s = String(x).padStart(k + 1, '0'); return `${neg ? '−' : ''}${s.slice(0, -k)}.${s.slice(-k)}`; };
const floorQ = (a) => (a.n >= 0n ? a.n / a.d : -((-a.n + a.d - 1n) / a.d));
/** The fraction with the least denominator strictly between a and b. */
export function simplest(a, b) {
  const f = floorQ(a), F = Q(f); if (cmp(Q(f + 1n), b) < 0) return Q(f + 1n);
  const lo = sub(a, F), hi = sub(b, F); if (lo.n === 0n) return add(F, Q(1n, hi.d / hi.n + 1n));
  const y = simplest(Q(hi.d, hi.n), Q(lo.d, lo.n)); return add(F, Q(y.d, y.n));
}
/** For ordinary numbers a < 1 and b, the same by the smallest denominator q for which some p/q lies strictly between a and b. */
export function simplestDen(a, b) { for (let q = 1; q < 1e6; q++) { const p = Math.floor(a * q) + 1; if (p / q < b && p / q > a) return q; } return Infinity; }

/* ── lists of fractions ── */
/** Fractions of [0, 1] by denominator, then by size: 0, 1, 1/2, 1/3, 2/3, 1/4, … (first K). */
export function fractions(K) { const out = []; for (let q = 1; out.length < K; q++) for (let p = 0; p <= q && out.length < K; p++) if (gcd(p, q) === 1) out.push([p, q]); return out; }
let LIST = [];
/** The same list, kept between calls. */
export const firstFractions = (K) => { if (LIST.length < K) LIST = fractions(K); return LIST.slice(0, K); };
/** All fractions of [0, 1] with denominator at most m. */
export function upToDen(m) { const out = []; for (let q = 1; q <= m; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) out.push([p, q]); return out; }
const PHI = (() => { const N = 12001, a = Array.from({ length: N }, (_, i) => i); for (let i = 2; i < N; i++) if (a[i] === i) for (let j = i; j < N; j += i) a[j] -= a[j] / i; const c = [0, 2]; for (let i = 2; i < N; i++) c[i] = c[i - 1] + a[i]; return c; })();
/** Place of p/q in the list `fractions`. */
export function place(p, q) { if (q === 1) return p + 1; let k = PHI[q - 1]; for (let i = 1; i <= p; i++) if (gcd(i, q) === 1) k++; return k; }
/** How many fractions of [0, 1] have denominator at most m. */
export const countUpTo = (m) => PHI[m];

/* ── 7.9: sets through the centre of a ball, and the next ball ── */
/** Distance from t to the middle-thirds Cantor set. */
export function toCantor(t) { let s = 1; if (t <= 0) return -t; if (t >= 1) return t - 1; for (let i = 0; i < 40; i++) { if (t > 1 / 3 && t < 2 / 3) return s * Math.min(t - 1 / 3, 2 / 3 - t); t = t <= 1 / 3 ? 3 * t : 3 * t - 2; s /= 3; } return 0; }
/** The set of kind k, laid through the centre of the current ball. */
export function setThrough(k, { x, y, r }, i) {
  const th = 0.5 + 2.4 * i;
  if (k === 'l') return { k, x, y, th };
  if (k === 'c') return { k, x: x + 0.22 * Math.cos(th), y: y + 0.22 * Math.sin(th), R: 0.22 };
  if (k === 'd') return { k, x: x - 0.15, y: y - 0.15, s: 0.6 };
  if (k === 'g') return { k, x, y, h: 0.8 * r };
  return { k, x, y, R: 1.5 * r };
}
/** Distance from a point to such a set. */
export function distance(S, x, y) {
  if (S.k === 'l') return Math.abs((x - S.x) * Math.sin(S.th) - (y - S.y) * Math.cos(S.th));
  if (S.k === 'c') return Math.abs(Math.hypot(x - S.x, y - S.y) - S.R);
  if (S.k === 'd') return S.s * Math.hypot(toCantor((x - S.x) / S.s), toCantor((y - S.y) / S.s));
  if (S.k === 'g') { const u = (x - S.x) / S.h, w = (y - S.y) / S.h; return S.h * Math.min(Math.abs(u - Math.round(u)), Math.abs(w - Math.round(w))); }
  return Math.max(0, Math.hypot(x - S.x, y - S.y) - S.R);
}
/** A closed ball inside B that misses S, or null if S swallows B. The search looks for the roomiest place; 15% of the room stays as a gap. */
export function nextBall(B, S) {
  const room = (u, w) => Math.min(distance(S, B.x + B.r * u, B.y + B.r * w), B.r * (1 - Math.hypot(u, w))); let best = { q: 0, u: 0, w: 0 };
  const look = (u, w) => { const q = room(u, w); if (q > best.q * (1 + 1e-9)) { best = { q, u, w }; return true; } return false; };
  for (let i = 1; i < 14; i++) for (let j = 0; j < 40; j++) { const a = (2 * Math.PI * j) / 40 + 0.3, p = i / 14; look(p * Math.cos(a), p * Math.sin(a)); }
  for (let h = 0.04; h > 1e-4;) { const { u, w } = best; if (![[h, 0], [-h, 0], [0, h], [0, -h], [h, h], [-h, h], [h, -h], [-h, -h]].map(([a, b]) => look(u + a, w + b)).some(Boolean)) h /= 2; }
  return best.q > 0 ? { x: B.x + B.r * best.u, y: B.y + B.r * best.w, r: 0.85 * best.q } : null;
}
/** The whole play for a string of set kinds; it stops when nothing is left of the ball. */
export function play(W, kinds) { const steps = []; let B = W; for (const [i, k] of [...kinds].entries()) { const S = setThrough(k, B, i), N = nextBall(B, S); steps.push({ from: B, S, ball: N }); if (!N) break; B = N; } return steps; }
/** Intervals of stage n of the middle-thirds set. */
export const cantorStage = (n) => { let a = [[0, 1]]; for (let i = 0; i < n; i++) a = a.flatMap(([p, q]) => { const t = (q - p) / 3; return [[p, p + t], [q - t, q]]; }); return a; };

/** Nested closed intervals [a, b] in the line: when the next fraction of the list falls inside, keep the longer side without a twentieth of it at each end. */
export function dodge(a, b, steps) { const L = firstFractions(steps), out = [{ a, b, hit: false }]; for (const [p, q] of L) { const x = p / q, hit = x >= a && x <= b; if (hit) { if (b - x > x - a) a = x; else b = x; const m = (b - a) / 20; a += m; b -= m; } out.push({ a, b, hit }); } return out; }

/* ── 7.10: lengths ── */
/** Merge intervals and clip them to [lo, hi]. */
export function merge(list, lo = 0, hi = 1) { const s = list.filter(([a, b]) => b > lo && a < hi).sort((p, q) => p[0] - q[0]), out = []; for (let [a, b] of s) { a = Math.max(a, lo); b = Math.min(b, hi); const t = out.at(-1); if (t && a <= t[1]) t[1] = Math.max(t[1], b); else out.push([a, b]); } return out; }
export const total = (list) => list.reduce((s, [a, b]) => s + b - a, 0);
export const gaps = (list) => { const out = []; let x = 0; for (const [a, b] of list) { if (a > x) out.push([x, a]); x = b; } if (x < 1) out.push([x, 1]); return out; };
/** Length of the k-th interval: rule 'half' ε/2^k, rule 'slow' ε/(k(k+1)). Both add up to ε over all k. */
export const lengthOf = (rule, eps, k) => (rule === 'half' ? eps / 2 ** k : eps / (k * (k + 1)));
export const logLength = (rule, eps, k) => Math.log10(eps) - (rule === 'half' ? k * Math.log10(2) : Math.log10(k) + Math.log10(k + 1));
export const thin = (rule, eps, K) => firstFractions(K).map(([p, q], i) => { const h = lengthOf(rule, eps, i + 1) / 2; return [p / q - h, p / q + h]; });
/** Fat Cantor set: at step i the 2^(i−1) middle intervals of length 2δ/4^i are taken out, δ in all. */
export function fat(delta, n) { let a = [[0, 1]]; for (let i = 1; i <= n; i++) { const g = (2 * delta) / 4 ** i; a = a.flatMap(([p, q]) => { const m = (p + q) / 2; return [[p, m - g / 2], [m + g / 2, q]]; }); } return a; }

/* ── 7.11: a countable set as an intersection of open sets? ── */
const inD = { q: () => true, z: (p, q) => q === 1, d: (p, q) => (q & (q - 1)) === 0 };
/** The first K members of the set: q all fractions, d those with denominator a power of 2, z the integers. Between −1 and 2, except for the integers. */
export function listOf(D, K) { if (D === 'z') return range(K).map((i) => [i % 2 ? (i + 1) / 2 : -i / 2, 1]); const out = [[1, 2], [0, 1], [1, 1], [-1, 1], [2, 1], [-1, 2], [3, 2]]; for (let q = 3; out.length < K; q++) if (inD[D](1, q)) for (let p = -q; p <= 2 * q; p++) if (gcd(p, q) === 1) out.push([p, q]); return out.slice(0, K); }
/** Radius of the interval round a member with denominator q in the n-th open set: s^n/q³ with s = 1/base. */
export const radius = (base, n, q) => Q(1n, BigInt(base) ** BigInt(n) * BigInt(q) ** 3n);
/** Member of D with the least denominator strictly between a and b, or null. */
export function member(D, a, b) { if (D === 'q') return simplest(a, b); const top = (k) => { const e = 1n << BigInt(k); return [floorQ({ n: a.n * e, d: a.d }) + 1n, e]; }, fits = (k) => { const [p, e] = top(k); return p * b.d < b.n * e; };
  if (fits(0)) return Q(top(0)[0]); if (D === 'z') return null;
  let lo = 0, hi = 1; while (!fits(hi)) { lo = hi; hi *= 2; } while (hi - lo > 1) { const m = (lo + hi) >> 1; if (fits(m)) hi = m; else lo = m; } return Q(...top(hi)); }
/** The argument: closed intervals J_1 ⊃ J_2 ⊃ …, J_n inside U_n and without the n-th member. Stops when U_n has no room in the interval. */
export function argument(D, base, a, b, depth) {
  const L = listOf(D, depth), steps = []; let J = [a, b];
  for (let n = 1; n <= depth; n++) {
    const q = Q(...L[n - 1]); let r = member(D, J[0], J[1]);
    if (!r) { const lo = Q(floorQ(J[0])), hi = Q(floorQ(J[0]) + 1n); r = cmp(sub(J[0], lo), sub(hi, J[1])) <= 0 ? lo : hi; }
    const h = radius(base, n, r.d), lo = sub(r, h), hi = add(r, h), A = cmp(lo, J[0]) > 0 ? lo : J[0], B = cmp(hi, J[1]) < 0 ? hi : J[1];
    if (cmp(A, B) >= 0) { steps.push({ n, from: J, q, r, h, J: null }); break; }
    const cuts = [A, ...[r, q].filter((x, i) => cmp(x, A) > 0 && cmp(x, B) < 0 && !(i && cmp(x, r) === 0)).sort(cmp), B]; let best = 0;
    for (let i = 1; i + 1 < cuts.length; i++) if (cmp(sub(cuts[i + 1], cuts[i]), sub(cuts[best + 1], cuts[best])) >= 0) best = i;
    const l = sub(cuts[best + 1], cuts[best]), N = [add(cuts[best], mul(l, Q(1, 4))), add(cuts[best], mul(l, Q(3, 4)))];
    steps.push({ n, from: J, q, r, h, A, B, J: N }); J = N;
  }
  return steps;
}
/** Largest denominator that can matter for √d and the radius h/q³, h < 1. As d·q² − m² is a whole number and not 0, |√d − m/q| ≥ 1/(q²(√d + m/q)); if this distance is under h/q³ ≤ h, then q < h(2√d + h). */
export const reachOf = (d, h) => Math.ceil(h * (2 * Math.sqrt(d) + h)) - 1;
/** First n for which √d − k lies outside U_n, k whole, d no square. Decided for ALL members, because only the denominators up to reachOf can matter. */
export function leaves(D, base, [d, k]) { const x = Math.sqrt(d) - k; for (let n = 1; ; n++) { const h = base ** -n; let inside = false; for (let q = 1; q <= reachOf(d, h); q++) if (inD[D](1, q)) { const p = Math.round(x * q); if (gcd(p, q) === 1 && Math.abs(x - p / q) < h / q ** 3) inside = true; } if (!inside) return n; } }

/* ── 7.12: tents round the fractions ── */
export const width = (n) => 1 / (2 * n ** 3);
/** f_n at a fraction p/q, exactly for the tents of height 1/q' (kind 't') or 1 (kind 'i'), q' ≤ n, radius 1/(2n³). */
export function tentAt(kind, n, p, q) { let best = 0; for (let k = 1; k <= n; k++) { const c = Math.round((p * k) / q); for (const j of [c - 1, c, c + 1]) if (j >= 0 && j <= k && gcd(j, k) === 1) best = Math.max(best, (1 - (2 * n ** 3 * Math.abs(p * k - j * q)) / (q * k)) / (kind === 't' ? k : 1)); } return best; }
/** Corners of the graph of f_n. For n ≥ 2 the tents do not meet. */
export function tentPath(kind, n) { const w = width(n), pts = upToDen(n).map(([p, q]) => [p / q, kind === 't' ? 1 / q : 1]).sort((a, b) => a[0] - b[0]), out = []; for (const [x, h] of pts) { if (x > 0) out.push([x - w, 0]); out.push([x, h]); if (x < 1) out.push([x + w, 0]); } return out; }
/** Largest minus least value on (x−δ, x+δ) inside [0, 1] of the limit: Thomae's function 't' or the limit 'p' of x^n. */
export function wobble(f, x, d) { if (f === 'p') return x + d > 1 && x - d < 1 ? 1 : 0; return x - d < 0 || x + d > 1 ? 1 : 1 / simplestDen(x - d, x + d); }
/** The set A_N(ε) = {x : |f_n(x) − f_m(x)| ≤ ε for all n, m ≥ N} with ε = e/100: its interior, and the rest, made of end points, `iso` (fractions with denominator ≤ N, where all f_n from N on are equal) and `touch` (two removed open intervals meet there; decided exactly). */
export function agree(f, N, e) {
  if (f === 'p') { const c = (e / 100) ** (1 / N); return { inner: [[0, c]], rest: [c, 1], iso: [1], touch: [] }; }
  const out = [], iso = [], touch = [], gone = []; for (let q = 1; q * e < 100; q++) for (let p = 0; p <= q; p++) if (gcd(p, q) === 1) { const h = width(Math.max(N, q)) * (1 - (e / 100) * q); out.push([p / q - h, p / q + h, p, q]); if (q <= N) iso.push(p / q); }
  const end = ([, , p, q], s) => add(Q(p, q), Q(s * (100 - e * q), 200n * BigInt(Math.max(N, q)) ** 3n)); out.sort((a, b) => a[0] - b[0]);
  for (const I of out) { const t = gone.at(-1), d = t ? I[0] - t[1] : 1, c = Math.abs(d) > 1e-12 ? d : cmp(end(I, -1), end(t[2], 1)); if (c < 0) { if (I[1] > t[1]) { t[1] = I[1]; t[2] = I; } } else { if (c === 0) touch.push(I[0]); gone.push([I[0], I[1], I]); } }
  const inner = gaps(gone).filter(([a, b]) => b - a > 1e-12); return { inner, iso, touch, rest: [...inner.flat().filter((x) => x > 0 && x < 1), ...iso, ...touch].sort((a, b) => a - b) };
}
/** sup of |f_n(x) − f_m(x)| over n, m ≥ N, for x that is no fraction with denominator ≤ N (Thomae) or any x < 1 (powers); denominators up to m. At a fraction with denominator ≤ N all f_n from N on are equal: use spreadAt. */
export function spread(f, N, x, m = 60) { if (f === 'p') return x < 1 ? x ** N : 0; let s = 0; for (let q = 1; q <= m; q++) { const p = Math.round(x * q); s = Math.max(s, (1 - Math.abs(x - p / q) / width(Math.max(N, q))) / q); } return s; }
export const spreadAt = (N, p, q) => (q <= N ? 0 : spread('t', N, p / q));
/** A point at which the tents of height 1 come back for ever: r_1 = 1/2, and r_(j+1) is the simplest fraction in [r_j + 1/(8q³), r_j + 1/(4q³)]. */
export function comeback(k) { const out = []; let r = Q(1, 2), J; for (let i = 0; i < k; i++) { const c = r.d ** 3n; J = [add(r, Q(1n, 8n * c)), add(r, Q(1n, 4n * c))]; out.push({ r, J }); r = simplest(J[0], J[1]); } return { steps: out, x: mul(add(J[0], J[1]), Q(1, 2)) }; }
/** Convergents p/q of x with q ≤ max, and their distance from x. A fraction nearer than 1/(2q²) is a convergent, so only these can carry a tent over x. */
export function convergents(x, max = 1e15) { const out = []; let a = x, [p0, p1, q0, q1] = [0n, 1n, 1n, 0n]; for (;;) { const f = floorQ(a); [p0, p1, q0, q1] = [p1, f * p1 + p0, q1, f * q1 + q0]; if (Number(q1) > max) break; const r = Q(p1, q1), e = sub(x, r); out.push({ r, q: Number(q1), dist: Math.abs(num(e)) }); const t = sub(a, Q(f)); if (t.n === 0n) break; a = Q(t.d, t.n); } return out; }
export const tentValue = (conv, n) => conv.reduce((s, c) => (c.q <= n ? Math.max(s, 1 - 2 * n ** 3 * c.dist) : s), 0);
const isqrt = (n) => { let x = 10n ** BigInt(Math.ceil(String(n).length / 2)); for (;;) { const y = (x + n / x) / 2n; if (y >= x) return x; x = y; } };
/** √2 − 1 to 60 decimals. */
export const ROOT = sub(Q(isqrt(2n * 10n ** 120n), 10n ** 60n), Q(1));
/** The points √d − k of 7.11, as [d, k]. */
export const POINTS = { root: [2, 1], ten: [10, 3] };
