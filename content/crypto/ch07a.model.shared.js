// Models for CRYPTO 7.2, 7.6, 7.7 and 7.8. Pure functions; exact whole numbers wherever a count or an equality is stated.
import { clamp, gcd, isPrime, modinv, modpow, rng } from '../../assets/js/viz/math.js';
export { clamp, gcd, isPrime, modinv, modpow, rng };

export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const memo = (make) => { let key, value; return (...args) => { const k = args.join('|'); if (k !== key) { value = make(...args); key = k; } return value; }; };

/* ── 7.2: exponentiation ──
   S is a squaring, M any other multiplication. A bit string starts with its leading 1. The run starts from the base, so the
   first bit costs nothing. All counts include the table of a window method. */
export const bitsOf = (e) => e.toString(2);
/** Operations of one method: a list of { op, at, reg }, `at` the bit that is being read, `reg` the exponent reached (Number; exact below 2^53), `dummy` for a result thrown away. */
export function run(method, bits, k = 4) {
  const out = [], L = bits.length; let reg = 1; const put = (op, at, next, o = {}) => { reg = next; out.push({ op, at, reg, ...o }); };
  if (method === 'binary' || method === 'always') {
    for (let i = 1; i < L; i++) { put('S', i, 2 * reg); if (bits[i] === '1') put('M', i, reg + 1); else if (method === 'always') put('M', i, reg, { dummy: true }); }
  } else if (method === 'ladder') { // two registers: reg and reg + 1
    out.push({ op: 'S', at: 0, reg, other: 2 });
    for (let i = 1; i < L; i++) { const one = bits[i] === '1', next = 2 * reg + (one ? 1 : 0); out.push({ op: 'M', at: i, reg: 2 * reg + 1, other: null }); reg = next; out.push({ op: 'S', at: i, reg, other: reg + 1 }); }
  } else { // sliding window: a table of odd powers up to 2^k − 1, then windows that begin and end with 1
    if (k > 1) { out.push({ op: 'S', at: -1, reg: 2, table: true }); for (let j = 3; j < 2 ** k; j += 2) out.push({ op: 'M', at: -1, reg: j, table: true }); }
    let i = 0, first = true; while (i < L) {
      if (bits[i] === '0') { put('S', i, 2 * reg); i++; continue; }
      let j = Math.min(L, i + k) - 1; while (bits[j] === '0') j--; const w = parseInt(bits.slice(i, j + 1), 2);
      if (first) { reg = w; first = false; } else { for (let q = i; q <= j; q++) put('S', q, 2 * reg); put('M', j, reg + w, { from: i }); }
      i = j + 1;
    }
  }
  return out;
}
export const pattern = (ops) => ops.map((o) => o.op).join('');
/** Number of operations without building the list; bits is an array of 0 and 1 with a leading 1. */
export function cost(method, bits, k = 4) {
  const L = bits.length; if (method === 'ladder') return 2 * L - 1; if (method === 'always') return 2 * (L - 1);
  if (method === 'binary' || k === 1) { let c = L - 1; for (let i = 1; i < L; i++) c += bits[i]; return c; }
  let c = 2 ** (k - 1), i = 0, first = true;
  while (i < L) { if (!bits[i]) { c++; i++; continue; } let j = Math.min(L, i + k) - 1; while (!bits[j]) j--; if (first) first = false; else c += j - i + 2; i = j + 1; }
  return c;
}
/** A random exponent of L bits: the leading bit is 1, each later bit is 1 with probability p. */
export function randomBits(L, p, r) { const b = new Uint8Array(L); b[0] = 1; for (let i = 1; i < L; i++) b[i] = r() < p ? 1 : 0; return b; }
export function meanCost(method, L, p, k = 4, trials = 12, seed = 5) { const r = rng(seed); let s = 0; for (let t = 0; t < trials; t++) s += cost(method, randomBits(L, p, r), k); return s / trials; }
/** Nearest power of ten to e − 1 for the mean exponent e of L bits whose later bits are 1 with probability p. */
export const directPower = (L, p) => Math.round((L - 1) * Math.log10(2) + Math.log10(1 + p * (1 - 2 ** (1 - L))));
/** The value of a run, computed operation by operation. */
export function values(ops, x, N) { const seen = new Map([[1, x % N]]); return ops.map((o) => { const v = modpow(x, o.reg, N); seen.set(o.reg, v); return v; }); }
/** All exponents with exactly L bits, sorted by what an onlooker sees: the number of operations, or their order. */
export function seen(method, view, L = 11, k = 3) {
  const sig = [], n = new Map(); for (let e = 2 ** (L - 1); e < 2 ** L; e++) { const p = pattern(run(method, bitsOf(e), k)), s = view === 'order' ? p : String(p.length); sig.push(s); n.set(s, (n.get(s) || 0) + 1); }
  return { sig, count: (e) => n.get(sig[e - 2 ** (L - 1)]), mean: [...n.values()].reduce((a, c) => a + c * c, 0) / sig.length, classes: n.size };
}

/* ── 7.6: random primes ── */
const SMALL = (() => { const s = []; for (let p = 3; p < 1000; p += 2) if (isPrime(p)) s.push(p); return s; })(), SMALL_BIG = SMALL.map(BigInt);
export const TRIAL_LIMIT = 1000;
export const KINDS = { all: { label: 'every number', factor: 1 }, odd: { label: 'only odd numbers', factor: 1 / 2 }, thirty: { label: 'no factor 2, 3 or 5', factor: 4 / 15 } };
/** A random number of exactly k bits. */
export function randomBig(k, r) { let x = 1n; for (let left = k - 1; left > 0;) { const n = Math.min(16, left); x = (x << BigInt(n)) | BigInt(Math.floor(r() * 2 ** n)); left -= n; } return x; }
/** One strong test (Miller–Rabin) of odd n with base a. */
export function strong(n, a) { const one = 1n, m = n - one; let d = m, s = 0; while (!(d & one)) { d >>= one; s++; } let x = modpow(a, d, n); if (x === one || x === m) return true; for (let i = 1; i < s; i++) { x = (x * x) % n; if (x === m) return true; } return false; }
/** Draw until a number passes: each draw is 'small' (a factor below 1000), 'test' (exposed by a strong test) or 'prime'. */
export function search(k, kind, r, rounds = 5) {
  const draws = []; for (;;) {
    let x = randomBig(k, r); if (kind === 'odd') x |= 1n; if (kind === 'thirty') while (x % 2n === 0n || x % 3n === 0n || x % 5n === 0n) x = randomBig(k, r);
    if (k <= 32) { const n = Number(x); let f = n % 2 === 0; for (const p of SMALL) { if (f || p * p > n) break; f = n % p === 0; } draws.push(f ? 'small' : isPrime(n) ? 'prime' : 'test'); } else {
      let f = !(x & 1n); if (!f) for (const p of SMALL_BIG) if (x % p === 0n) { f = true; break; }
      if (f) draws.push('small'); else { let ok = true; for (let t = 0; t < rounds && ok; t++) ok = strong(x, 2n + randomBig(k - 1, r) % (x - 3n)); draws.push(ok ? 'prime' : 'test'); }
    }
    if (draws.at(-1) === 'prime') return { draws, value: x };
  }
}
/** Mean number of draws by the prime number theorem: k ln 2 times the share of numbers that are drawn at all. */
export const predicted = (k, kind) => k * Math.LN2 * KINDS[kind].factor;

/** Shares of false witnesses among a = 1, …, n − 1 for odd composite n with the given prime factors [[p, e], …]. */
export function liars(n, f) {
  const nu2 = (x) => { let c = 0; while (x % 2 === 0) { x /= 2; c++; } return [x, c]; }, [d] = nu2(n - 1); let least = 99, S = 1, F = 1;
  for (const [p] of f) { const [u, s] = nu2(p - 1); least = Math.min(least, s); S *= gcd(d, u); F *= gcd(n - 1, p - 1); }
  const r = f.length; return { strong: ((1 + (2 ** (r * least) - 1) / (2 ** r - 1)) * S) / (n - 1), fermat: F / (n - 1) };
}
/** Sums over all odd k-bit numbers: how many are prime, and for each test the sum of (share of liars)^t over the composites, and the worst share. */
export function liarTable(k, rounds = 10) {
  const top = 2 ** k, spf = new Uint32Array(top), out = { k, primes: 0, composites: 0, strong: { sums: Array(rounds).fill(0), worst: 0, at: 0 }, fermat: { sums: Array(rounds).fill(0), worst: 0, at: 0 } };
  for (let i = 3; i * i < top; i += 2) if (!spf[i]) for (let j = i * i; j < top; j += 2 * i) if (!spf[j]) spf[j] = i;
  for (let n = top / 2 + 1; n < top; n += 2) { if (!spf[n]) { out.primes++; continue; } out.composites++; const f = []; for (let m = n; m > 1;) { const p = spf[m] || m; let e = 0; while (m % p === 0) { m /= p; e++; } f.push([p, e]); } const q = liars(n, f); for (const t of ['strong', 'fermat']) { const o = out[t]; let z = 1; for (let i = 0; i < rounds; i++) o.sums[i] += z *= q[t]; if (q[t] > o.worst) { o.worst = q[t]; o.at = n; } } }
  return out;
}
/** log2 of the bound of FIPS 186-5, App. C.1, formula (2): chance that a random odd k-bit number that survived t strong tests is composite. */
export function log2Bound(k, t) {
  const L2 = Math.log2, top = Math.floor(2 * Math.sqrt(k - 1) - 1), rows = jSums(k), c = L2((8 * (Math.PI ** 2 - 6)) / 3) + k - 2, head = L2(2.00743 * Math.LN2 * k) - k; let best = Infinity, inner = -Infinity;
  for (let M = 3; M <= top; M++) { inner = plus(inner, M - (M - 1) * t + rows[M]); best = Math.min(best, head + plus(k - 2 - M * t, c + inner)); }
  return best;
}
/** log2(2^a + 2^b) without overflow. */
const plus = (a, b) => { const m = Math.max(a, b); return m + Math.log2(1 + 2 ** (Math.min(a, b) - m)); };
/** For each m the log2 of the sum of 2^-(j + (k-1)/j) over j = 2..m; it does not depend on t. */
const jSums = memo((k) => { const out = [], top = Math.floor(2 * Math.sqrt(k - 1) - 1); let s = -Infinity; for (let j = 2; j <= top; j++) { s = plus(s, -(j + (k - 1) / j)); out[j] = s; } return out; });
/** If every composite passed with chance w, what share of the survivors would be composite? `odds` = composites per prime among the numbers drawn. */
export const naive = (odds, w, t) => { const a = odds * w ** t; return a / (1 + a); };

/** Devices that make their first prime from one of 2^b equally likely states. Returns for each the state and how many others share it. */
export function devices(n, b, seed) { const r = rng(seed), S = 2 ** b, state = Array.from({ length: n }, () => Math.min(S - 1, Math.floor(((r() * 2 ** 26 + r()) / 2 ** 26) * S))), many = new Map(); state.forEach((s) => many.set(s, (many.get(s) || 0) + 1)); return { state, others: state.map((s) => many.get(s) - 1) }; }
/** Chance that at least one other of n devices began in the same state. */
export const sharedChance = (n, b) => -Math.expm1((n - 1) * Math.log1p(-(2 ** -b)));
/** Chance that at least two of n devices began in the same state (exact product, as a sum of logarithms). */
export const anyShared = memo((n, b) => { const S = 2 ** b; if (n > S) return 1; let s = 0; for (let i = 1; i < n; i++) s += Math.log1p(-i / S); return -Math.expm1(s); });
/** The first prime at or above a number of 32 bits that is fixed by the state. */
export function primeFrom(state, salt) { let h = (Math.imul(state ^ (salt * 7919), 2654435761) ^ (state >>> 7)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; let x = 2 ** 31 + ((h ^ (h >>> 16)) >>> 1); if (x % 2 === 0) x++; while (!isPrime(x)) x += 2; return BigInt(x); }

/* ── 7.7: factoring ── */
/** log2 of L[1/3, (64/9)^(1/3)] for a number of `bits` bits: the heuristic cost of the number field sieve with its o(1) left out. */
export function log2Sieve(bits) { const l = bits * Math.LN2; return ((64 / 9) ** (1 / 3) * l ** (1 / 3) * Math.log(l) ** (2 / 3)) / Math.LN2; }
export const PRIMES = (() => { const n = 1 << 16, c = new Uint8Array(n), out = []; for (let i = 2; i < n; i++) { if (c[i]) continue; out.push(i); for (let j = i * i; j < n; j += i) c[j] = 1; } return out; })();
export const leastFactor = (n) => { for (const p of PRIMES) { if (p * p > n) return n; if (n % p === 0) return p; } return n; };
/** A random prime of exactly b bits. */
export function randomPrime(b, r) { for (;;) { const x = 2 ** (b - 1) + Math.floor(r() * 2 ** (b - 1)); if (isPrime(x)) return x; } }
/** `count` challenges of n bits. 'rsa': product of two different random primes of n/2 bits, redrawn until it has n bits; 'any': a random composite of n bits. */
export function challenges(kind, n, count, seed) {
  const r = rng(seed), out = []; while (out.length < count) {
    if (kind === 'rsa') { const p = randomPrime(n / 2, r), q = randomPrime(n / 2, r); if (p !== q && p * q >= 2 ** (n - 1)) out.push({ N: p * q, least: Math.min(p, q) }); }
    else { const N = 2 ** (n - 1) + Math.floor(r() * 2 ** (n - 1)); if (!isPrime(N)) out.push({ N, least: leastFactor(N) }); }
  } return out;
}
/** The record in force at a time (years as decimals); null before the first. */
export const recordAt = (list, year) => { let best = null; for (const q of list) if (q.when <= year && (!best || q.bits > best.bits)) best = q; return best; };
/** Smallest RSA size that NIST accepted for making new signatures; from 2005, when SP 800-57 appeared. */
export const minimumAt = (year) => (year < 2014 ? 1024 : 2048);

/* ── 7.8: RSA ── */
/** The map x → x^e mod N on 0 … N − 1, and how many roots each value has. */
export function rootTable(N, e) { const f = new Uint32Array(N), n = new Uint32Array(N); for (let x = 0; x < N; x++) { let r = 1, b = x, k = e; while (k) { if (k & 1) r = (r * b) % N; b = (b * b) % N; k >>= 1; } f[x] = r; n[r]++; } return { f, n }; }
/** Roots of x^e = y (mod N) with the factors, by the Chinese remainder theorem; works also when e shares a factor with p − 1. */
export function rootsWithFactors(y, e, p, q) {
  const part = (m) => { const d = modinv(e, m - 1), t = y % m; if (d !== null) return [modpow(t, d, m)]; const out = []; for (let x = 0; x < m; x++) if (modpow(x, e, m) === t) out.push(x); return out; }, c = modinv(p, q), A = part(p), B = part(q), out = [];
  for (const a of A) for (const b of B) out.push(a + p * ((((b - a) * c) % q + q) % q)); return out.sort((a, b) => a - b);
}
/** p and q from N and φ(N), with BigInt. */
export function fromPhi(N, phi) { const s = N - phi + 1n, D = s * s - 4n * N, w = bigRoot(D, 2n); return w * w === D ? [(s - w) / 2n, (s + w) / 2n] : null; }
/** Greatest whole number whose k-th power is at most n. */
export function bigRoot(n, k) { if (n < 2n) return n; let x = 1n << (BigInt(n.toString(2).length) / k + 1n); for (;;) { const y = ((k - 1n) * x + n / x ** (k - 1n)) / k; if (y >= x) return x; x = y; } }
/** Factor N from a pair (e, d): climb from g^t to g^(ed−1) and stop at a square root of 1 other than ±1. Returns the tries. */
export function fromExponent(N, e, d, bases) { let t = e * d - 1n, s = 0; while (!(t & 1n)) { t >>= 1n; s++; } const tries = []; for (const g of bases) { const h = gcd(g, N); let x = modpow(g, t, N), found = h > 1n ? h : null; for (let i = 0; i < s && !found; i++) { const y = (x * x) % N; if (y === 1n && x !== 1n && x !== N - 1n) found = gcd(x - 1n, N); x = y; } tries.push({ g, found }); if (found) break; } return { t, s, tries }; }
/** A box that returns some e-th root, used against N: pick x, ask for a root z of x^e, take gcd(x − z, N). Exact share of the x that succeed, if the box picks among the roots at random. */
export function boxShare(e, p, q) { const a = gcd(e, p - 1), b = gcd(e, q - 1); return { roots: a * b, share: (a + b - 2) / (a * b) }; }
/** Whether an attacker who knows only (N, 3) finds the message m from m³ mod N by taking ordinary cube roots of y, y + N, y + 2N, …; `wraps` is the number of N's to add. */
export function smallMessage(m, N) { const c = m ** 3n, y = c % N, wraps = c / N, r = bigRoot(y, 3n); return { y, wraps, root: r, exact: r ** 3n === y }; }
