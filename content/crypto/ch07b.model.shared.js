// CRYPTO 7.9, 7.10, 7.12 and 7.13: exact arithmetic in small groups, and counts for large ones.
import { modpow, modinv, isPrime, factor, totient, sieve, gcd, rng } from '../../assets/js/viz/math.js';
export { modpow, modinv, isPrime, gcd, rng };

const keep = (f) => { const m = new Map(); return (...a) => { const k = a.join(' '); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
export const mod = (a, n) => ((a % n) + n) % n;

/* ── 7.9 ── */
export const units = keep((n) => Array.from({ length: n - 1 }, (_, i) => i + 1).filter((a) => gcd(a, n) === 1));
/** 1, g, g², … until the walk is back at 1. Its length is the order of g. */
export const walk = keep((g, n) => { const out = [1]; for (let a = g % n; a !== 1; a = (a * g) % n) out.push(a); return out; });
export const order = (g, n) => walk(g, n).length;
export const orders = keep((n) => units(n).map((a) => [a, order(a, n)]));
export const divisors = keep((n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0));
export const primesOf = keep((n) => factor(n).map((f) => Number(f[0])));
/** Least generator of the units mod n, or null when there is none. */
export const generator = keep((n) => units(n).find((a) => order(a, n) === units(n).length) ?? null);
/** For each prime q dividing p − 1: g^((p−1)/q). The element g generates exactly when none of them is 1. */
export const tests = (g, p) => primesOf(p - 1).map((q) => ({ q, e: (p - 1) / q, value: modpow(g, (p - 1) / q, p) }));
export const share = (p) => totient(p - 1) / (p - 1);
export const shares = keep((top) => sieve(top).filter((p) => p > 3).map((p) => ({ p, share: share(p), safe: isPrime((p - 1) / 2) })));
/** Jacobi symbol for a small a and a large odd n, by reciprocity. */
export function jacobi(a, n) {
  let r = 1; a = BigInt(a) % n;
  while (a) { while (!(a & 1n)) { a >>= 1n; const m = n & 7n; if (m === 3n || m === 5n) r = -r; } [a, n] = [n, a]; if ((a & 3n) === 3n && (n & 3n) === 3n) r = -r; a %= n; }
  return n === 1n ? r : 0;
}

/* ── groups of squares of a safe prime p = 2q + 1; 4 = 2² generates them, because q is prime ── */
export const powers = keep((g, p, n) => { const out = new Int32Array(n); let a = 1; for (let i = 0; i < n; i++) { out[i] = a; a = (a * g) % p; } return out; });

/* ── 7.10 ── */
/** One instance: secrets x, y, and a third element that is g^(xy) or g^z for a random z. */
export function instance(p, seed) {
  const q = (p - 1) / 2, r = rng(seed * 7919 + p), draw = () => Math.floor(r() * q), x = draw(), y = draw(), real = r() < 0.5, z = real ? (x * y) % q : draw(), P = powers(4, p, q);
  return { p, q, g: 4, x, y, z, X: P[x], Y: P[y], Z: P[z], K: P[(x * y) % q], real };
}
/** Which of the three problems a helper for one of them settles by the proved reductions. */
export const SOLVES = { none: [0, 0, 0], log: [1, 1, 1], cdh: [0, 1, 1], ddh: [0, 0, 1] };
/** Largest share of all secrets x that m group elements can settle when elements are only names: every pair settles at most one x, and one final guess is free. */
export const ceiling = (m, q) => Math.min(1, ((m * (m - 1)) / 2 + 1) / q);
/** Exponents x settled by an actual run over every x with m elements (g and g^x among them). Walk: compare g^x with g^1, g^2, …; table: g^1…g^T, then g^x·g^(jT) for j = 0, 1, …; the jump g^T is the last table entry, so every element computed is counted. */
export const settled = keep((kind, m, p) => {
  const q = (p - 1) / 2, P = powers(4, p, q); let n = 0;
  if (kind === 'walk') { const seen = new Set(); for (let i = 1; i < m; i++) seen.add(P[i % q]); for (let x = 0; x < q; x++) if (seen.has(P[x])) n++; return n; }
  const T = Math.floor(m / 2), at = new Map(); for (let i = 1; i <= T; i++) at.set(P[i % q], i); const step = P[T % q];
  for (let x = 0; x < q; x++) { let a = P[x]; for (let j = 0; j < m - T; j++) { if (at.has(a)) { n++; break; } a = (a * step) % p; } }
  return n;
});
/** log₂ of the chance after 2^k elements in a group of prime order near 2^b. */
export const chance = { walk: (k, b) => Math.min(0, k - b), table: (k, b) => Math.min(0, 2 * k - 2 - b), top: (k, b) => Math.min(0, 2 * k - 1 - b) };

/* ── 7.12 ── */
export const symbol = (a, p) => { const s = modpow(a, (p - 1) / 2, p); return s === 1 ? 1 : s === 0 ? 0 : -1; };
/** The group of a DDH game mod the safe prime p: all units, or the squares. */
export const group = keep((p, squares) => { const g0 = generator(p), g = squares ? (g0 * g0) % p : g0, n = squares ? (p - 1) / 2 : p - 1, P = powers(g, p, n); return { p, g, n, P, sign: Array.from(P, (a) => symbol(a, p)) }; });
/** What the distinguisher says to (X, Y, Z) given as exponents. */
export const says = (G, test, x, y, z) => { const s = G.sign; return test === 'alone' ? s[z] === 1 : s[z] === (s[x] === 1 || s[y] === 1 ? 1 : -1); };
/** Exact chances, by going through all x, y and all x, y, z. */
export const exact = keep((p, squares, test) => {
  const G = group(p, squares), n = G.n; let real = 0, random = 0, plus = 0; for (let z = 0; z < n; z++) if (G.sign[z] === 1) plus++;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) { if (says(G, test, x, y, (x * y) % n)) real++; random += test === 'alone' || G.sign[x] === 1 || G.sign[y] === 1 ? plus : n - plus; }
  return { n, real, random, ofReal: n * n, ofRandom: n ** 3, pReal: real / (n * n), pRandom: random / n ** 3, advantage: Math.abs(real / (n * n) - random / n ** 3) };
});
/** A played game: round after round a coin, secrets, and the distinguisher's word. */
export const MAXROUNDS = 5000;
export const played = keep((p, squares, test, seed) => {
  const G = group(p, squares), r = rng(seed * 104729 + p), d = () => Math.floor(r() * G.n), out = [{ real: 0, yesReal: 0, random: 0, yesRandom: 0 }];
  for (let i = 0; i < MAXROUNDS; i++) { const o = { ...out[i] }, x = d(), y = d(), real = r() < 0.5, z = real ? (x * y) % G.n : d(), yes = says(G, test, x, y, z); if (real) { o.real++; if (yes) o.yesReal++; } else { o.random++; if (yes) o.yesRandom++; } o.last = { x, y, z, isReal: real, yes }; out.push(o); }
  return out;
});
/** Smallest prime p above 41 with r | p − 1, with a generator. */
export const primeWith = keep((r) => { let p = r + 1; while (!isPrime(p) || p < 42) p += r; return { r, p, g: generator(p) }; });
/** The test for a prime factor r of the order: raise all three to (p−1)/r, take logs in the group of order r, compare. Share of Z accepted, counted over all Z for one pair of secrets. */
export const accepted = (r, x, y) => { const { p, g } = primeWith(r), e = (p - 1) / r, base = modpow(g, e, p), P = powers(base, p, r), log = new Map(Array.from(P, (a, i) => [a, i])), low = (k) => log.get(modpow(modpow(g, k, p), e, p)), want = (low(x) * low(y)) % r; let n = 0; for (let z = 0; z < p - 1; z++) if (low(z) === want) n++; return { n, of: p - 1, real: low((x * y) % (p - 1)) === want, want }; };
/** m ↦ whichever of m and p − m is a square; null when that does not pick exactly one. */
export const encode = (m, p) => { const a = symbol(m, p) === 1, b = symbol(p - m, p) === 1; return a === b ? null : a ? m : p - m; };
export const decode = (c, p) => (c <= (p - 1) / 2 ? c : p - c);

/* ── 7.13 ── */
export const TOYS = { p23: { p: 23, n: 11, g: 4 }, p47: { p: 47, n: 23, g: 4 }, all23: { p: 23, n: 22, g: 5 } };
export const digest = (G, h, x1, x2) => (modpow(G.g, x1, G.p) * modpow(h, x2, G.p)) % G.p;
/** What two inputs with x₁, x₂ and x₁′, x₂′ tell about a = log_g h, with every case. */
export function solve(G, h, A, B) {
  const dA = digest(G, h, ...A), dB = digest(G, h, ...B), n = G.n, left = mod(A[0] - B[0], n), right = mod(B[1] - A[1], n), d = gcd(right, n), out = { dA, dB, left, right, d, logs: [] };
  out.kind = A[0] === B[0] && A[1] === B[1] ? 'same' : dA !== dB ? 'differ' : right === 0 ? 'wrap' : d === 1 ? 'one' : 'several';
  if (out.kind === 'one' || out.kind === 'several') { const m = n / d, inv = m === 1 ? 0 : modinv((right / d) % m, m), a0 = mod((left / d) * inv, m); out.inverse = inv; for (let k = 0; k < d; k++) out.logs.push(a0 + k * m); out.found = out.logs.filter((a) => modpow(G.g, a, G.p) === h); }
  return out;
}
/** Safe primes p = 2q + 1: the least q of k bits. For large k, q = 2^(k−1) + add. */
export const SIZES = [[10, 81], [12, 15], [14, 51], [16, 3], [18, 249], [20, 63], [22, 477], [40, 333], [64, 1551], [128, 6225], [256, 115095]].map(([k, add]) => { const q = (1n << BigInt(k - 1)) + BigInt(add); return { k, q, p: 2n * q + 1n }; });
/** log₂ of the order q itself, and log₂ of √(πq/2), the mean number of random digests until the first repeat. */
export const log2Order = (k) => Math.log2(Number(SIZES.find((s) => s.k === k).q));
export const repeatLaw = (k) => 0.5 * (Math.log2(Math.PI / 2) + log2Order(k));
/** Digests computed before the first repeat, for random inputs to H with a random h; `runs` values. */
export const collisionRuns = keep((k, runs) => {
  const { p, q } = SIZES.find((s) => s.k === k), P = Number(p), Q = Number(q), r = rng(k), out = [];
  const table = powers(4, P, Q);
  for (let i = 0; i < runs; i++) { const h = table[1 + Math.floor(r() * (Q - 1))], hp = powers(h, P, Q), seen = new Map(); let n = 0; for (;;) { const a = Math.floor(r() * Q), b = Math.floor(r() * Q), d = (table[a] * hp[b]) % P; n++; const old = seen.get(d); if (old && (old[0] !== a || old[1] !== b)) break; seen.set(d, [a, b]); } out.push(n); }
  return out;
});
/** The owner of a = log_g h moves from any input to another with the same digest. */
export const trapdoor = (q, a, x1, x2, t) => [(((x1 + a * t) % q) + q) % q, (((x2 - t) % q) + q) % q];
/** Joint square-and-multiply over the bits of both exponents: one column per bit. */
export function schedule(x1, x2, L) {
  const cols = []; let S = 0, Mu = 0, started = false;
  for (let i = L - 1; i >= 0; i--) { const a = Math.floor(x1 / 2 ** i) % 2, b = Math.floor(x2 / 2 ** i) % 2, sq = started, mul = started && (a || b) ? 1 : 0; if (sq) S++; if (mul) Mu++; if (a || b) started = true; cols.push({ a, b, sq, mul }); }
  return { cols, S, M: Mu, table: 1 };
}
export const alone = (x) => { if (!x) return { S: 0, M: 0 }; const b = x.toString(2); return { S: b.length - 1, M: b.split('1').length - 2 }; };
