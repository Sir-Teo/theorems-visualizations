// Models for PHIL 7.4 (random chords), 7.5 (two envelopes) and 7.6 (Sleeping Beauty). Pure functions, no drawing.

/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const se = (share, n) => Math.sqrt((share * (1 - share)) / n);
/** Wilson's interval for a share of k in n: all p with |k/n − p| ≤ z · se(p, n). It stays honest when k is 0 or n. */
export function wilson(k, n, z = 2) { const s = k / n, w = (z * z) / n, mid = (s + w / 2) / (1 + w), half = (z * Math.sqrt((s * (1 - s)) / n + w / (4 * n))) / (1 + w); return [Math.max(0, mid - half), Math.min(1, mid + half)]; }

/* ── 7.4: chords of a circle of radius 1. A line is (phi, p): the points with x cos(phi) + y sin(phi) = p. ── */
export const SIDE = Math.sqrt(3) / 2; // half the triangle's side, as a share of the diameter: x = L / (2R)
export const RULES = ['ends', 'radius', 'middle'];
/** One random line that cuts the unit circle. ends: two uniform points on the rim. radius: uniform direction, uniform distance. middle: midpoint uniform over the area (note the square root). */
export function line(rule, r) {
  const a = 2 * Math.PI * r(), u = r();
  if (rule === 'ends') { const b = 2 * Math.PI * u; return [(a + b) / 2, Math.cos((b - a) / 2)]; }
  return [a, rule === 'radius' ? u : Math.sqrt(u)];
}
export function lines(rule, n, seed) { const r = rng(seed), phi = new Float64Array(n), p = new Float64Array(n); for (let i = 0; i < n; i++) [phi[i], p[i]] = line(rule, r); return { phi, p, n }; }
/** Exact share of chords longer than x = L / (2R). */
export const longer = (rule, x) => (x <= 0 ? 1 : x >= 1 ? 0 : rule === 'ends' ? 1 - (2 / Math.PI) * Math.asin(x) : rule === 'radius' ? Math.sqrt(1 - x * x) : 1 - x * x);
/** Distribution function of the signed distance p of a line from the centre. */
const below = (rule, p) => { const q = Math.max(-1, Math.min(1, p)); return rule === 'ends' ? 0.5 + Math.asin(q) / Math.PI : rule === 'radius' ? (1 + q) / 2 : 0.5 + (Math.sign(q) * q * q) / 2; };
/** The same lines met by another circle: centre at distance d, radius k. Returns the share of lines that meet it, and the share of long chords among them. */
export function moved(rule, d, k, n = 720) {
  let all = 0, long = 0; for (let i = 0; i < n; i++) { const c = d * Math.cos((2 * Math.PI * (i + 0.5)) / n); all += below(rule, c + k) - below(rule, c - k); long += below(rule, c + k / 2) - below(rule, c - k / 2); }
  return { met: all / n, long: all > 0 ? long / all : 0 };
}
/** Count in a sample: the circle has centre (cx, cy) and radius k. */
export function movedSample(L, cx, cy, k) { let met = 0, long = 0; for (let i = 0; i < L.n; i++) { const q = Math.abs(L.p[i] - cx * Math.cos(L.phi[i]) - cy * Math.sin(L.phi[i])); if (q < k) { met++; if (q < k / 2) long++; } } return { met, long }; }
/** Straws of length s (in radii) that fall with uniform centre and direction and must cut the rim twice: exact share of chords longer than x. */
export function strawLonger(s, x) { const cut = (h) => s * h - (h * Math.sqrt(Math.max(0, 1 - h * h)) + Math.asin(Math.min(1, h))); return x >= 1 ? 0 : cut(Math.sqrt(1 - Math.max(0, x) ** 2)) / cut(1); }
/** Throw until n chords are made. Straw: centre uniform in a disc of radius 1 + s/2 (all others miss). Stick: balanced on a random point of the rim, falls in a uniform direction, length 2. Keeps the first `keep` throws of each kind for drawing: [x0, y0, x1, y1]. */
export function throwChords(device, n, s, seed, keep = 60) {
  const r = rng(seed), chords = new Float64Array(n), good = [], bad = []; let made = 0, tries = 0, long = 0;
  while (made < n) {
    tries++; let ax, ay, bx, by, p, ok;
    if (device === 'stick') { const a = 2 * Math.PI * r(), t = 2 * Math.PI * r(); ax = Math.cos(a); ay = Math.sin(a); bx = ax + 2 * Math.cos(t); by = ay + 2 * Math.sin(t); p = Math.abs(ax * Math.sin(t) - ay * Math.cos(t)); ok = ax * Math.cos(t) + ay * Math.sin(t) < 0; }
    else { const R = 1 + s / 2, q = R * Math.sqrt(r()), a = 2 * Math.PI * r(), t = Math.PI * r(), cx = q * Math.cos(a), cy = q * Math.sin(a), ux = Math.cos(t), uy = Math.sin(t); p = Math.abs(cx * uy - cy * ux); const along = Math.abs(cx * ux + cy * uy); ok = p < 1 && along + Math.sqrt(1 - p * p) <= s / 2; ax = cx - (ux * s) / 2; ay = cy - (uy * s) / 2; bx = cx + (ux * s) / 2; by = cy + (uy * s) / 2; if (!ok && !(p < 1 && along - Math.sqrt(1 - p * p) < s / 2)) { p = 9; } }
    if (ok) { chords[made] = Math.sqrt(1 - p * p); if (p < 0.5) long++; if (good.length < keep) good.push([ax, ay, bx, by, p]); made++; } else if (p !== 9 && bad.length < keep / 2) bad.push([ax, ay, bx, by]);
  }
  return { chords, tries, long, good, bad };
}
/** Share of a sample longer than x, as the corners of the falling step curve from (0, 1) to (1, 0): one step at every value. Values closer together than `gap` (less than half a pixel) share the step at the last of them, which keeps 5000 chords quick to draw. */
export function survival(xs, gap = 1 / 2000) { const s = Float64Array.from(xs).sort(), n = s.length, out = [[0, 1]]; let first = 0; for (let i = 0; i < n; i++) if (i === n - 1 || s[i + 1] - s[first] > gap) { out.push([s[i], 1 - first / n], [s[i], 1 - (i + 1) / n]); first = i + 1; } out.push([1, 0]); return out; }

/* ── 7.5: two envelopes ── */
/** Priors for the smaller amount x. S is the scale: uniform up to S; exponential with mean S/2; lognormal with median S/3; and g = c/x between S/20 and S. */
export const PRIORS = ['flat', 'exponential', 'lognormal', 'even'];
const SIG = 0.7, LOW = 20;
export function density(prior, S, x) {
  if (x <= 0) return 0;
  if (prior === 'flat') return x <= S ? 1 / S : 0;
  if (prior === 'exponential') return (2 / S) * Math.exp((-2 * x) / S);
  if (prior === 'lognormal') return Math.exp(-0.5 * (Math.log(x / (S / 3)) / SIG) ** 2) / (x * SIG * Math.sqrt(2 * Math.PI));
  return x >= S / LOW && x <= S ? 1 / (x * Math.log(LOW)) : 0;
}
export const meanSmall = (prior, S) => ({ flat: S / 2, exponential: S / 2, lognormal: (S / 3) * Math.exp((SIG * SIG) / 2), even: (S * (1 - 1 / LOW)) / Math.log(LOW) })[prior];
export function drawSmall(prior, S, r) {
  const u = r(); if (prior === 'flat') return S * u; if (prior === 'exponential') return (-S / 2) * Math.log(1 - u);
  if (prior === 'lognormal') return (S / 3) * Math.exp(SIG * Math.sqrt(-2 * Math.log(1 - u)) * Math.cos(2 * Math.PI * r())); return (S / LOW) * LOW ** u;
}
/** Seen amount y: density of seeing it, chance that the other holds double, expected gain from switching (null where y cannot occur). For densities the smaller-amount term carries a factor 2. */
export function seen(prior, S, y) { const a = density(prior, S, y), b = density(prior, S, y / 2), total = 2 * a + b; if (!(total > 0)) return { f: 0, double: null, gain: null }; const double = (2 * a) / total; return { f: a / 2 + b / 4, double, gain: y * (1.5 * double - 0.5) }; }
/** Average gain over all games, split into the amounts where switching looks good and those where it looks bad. Midpoint sum. */
export function bestGain(prior, S, n = 6000) { const ends = prior === 'flat' || prior === 'even', top = ends ? 2 * S : 40 * S; let good = 0, bad = 0, before = 0; for (let i = 1; i <= n; i++) { const e = top * (i / n) ** (ends ? 1 : 3), q = seen(prior, S, (e + before) / 2); if (q.gain !== null) { const c = q.gain * q.f * (e - before); if (c > 0) good += c; else bad += c; } before = e; } return { good, bad }; }
/** Play n games; bins of the seen amount with the mean relative gain of switching. */
export function games(prior, S, n, width, bins, seed) {
  const r = rng(seed), sum = new Float64Array(bins), sq = new Float64Array(bins), at = new Float64Array(bins), count = new Float64Array(bins); let total = 0, total2 = 0, kept = 0;
  for (let i = 0; i < n; i++) { const x = drawSmall(prior, S, r), small = r() < 0.5, y = small ? x : 2 * x, other = small ? 2 * x : x, g = other - y, b = Math.floor(y / width); total += g; total2 += g * g; kept += y; if (b < bins) { count[b]++; at[b] += y; sum[b] += g / y; sq[b] += (g / y) ** 2; } }
  const mean = total / n; return { mean, se: Math.sqrt(Math.max(0, total2 / n - mean * mean) / n), kept: kept / n, bins: Array.from(count, (c, b) => (c ? { n: c, y: at[b] / c, gain: sum[b] / c, se: Math.sqrt(Math.max(0, sq[b] / c - (sum[b] / c) ** 2) / c) } : { n: 0 })) };
}
/** Ladder: the smaller amount is 2^n with probability proportional to r^n, n = 0 … top (top = Infinity allowed when r < 1). gaps: only even n. */
export function ladder(r, top, gaps = false) {
  const weight = (n) => (n < 0 || n > top || (gaps && n % 2) ? 0 : r ** n), q = gaps ? r * r : r, terms = gaps ? Math.floor(top / 2) + 1 : top + 1, sum = top === Infinity ? 1 / (1 - q) : Math.abs(q - 1) < 1e-12 ? terms : (1 - q ** terms) / (1 - q);
  const p = (n) => weight(n) / sum;
  /** seen amount 2^n: chance of seeing it, chance that the other is double, gain from switching as a share of the amount */
  const see = (n) => { const a = p(n), b = p(n - 1), t = a + b; return t > 0 ? { f: t / 2, double: a / t, gain: (1.5 * a) / t - 0.5 } : { f: 0, double: null, gain: null }; };
  /** average gain of always switching, counting only games in which the seen amount is at most 2^m: the sum telescopes to p(m) 2^m / 2 */
  const upTo = (m) => (p(m) * 2 ** m) / 2;
  const partialMean = (m) => { let s = 0; for (let n = 0; n <= Math.min(m, top); n++) s += p(n) * 2 ** n; return s; };
  const finite = top !== Infinity || 2 * r < 1 - 1e-9;
  return { p, see, upTo, partialMean, finite, mean: top !== Infinity ? partialMean(top) : finite ? (gaps ? (1 - r * r) / (1 - 4 * r * r) : (1 - r) / (1 - 2 * r)) : Infinity };
}
/** Chance of switching after seeing y. */
export const SWITCH = { falling: (y, c) => Math.exp(-y / c), limit: (y, c) => (y <= c ? 1 : 0), always: () => 1, half: () => 0.5, rising: (y, c) => 1 - Math.exp(-y / c) };
/** Pair a and 2a, one handed over at random: average gain over keeping. */
export const switchGain = (rule, a, c) => (a / 2) * (SWITCH[rule](a, c) - SWITCH[rule](2 * a, c));
export function playSwitch(rule, a, c, n, seed) { const r = rng(seed), f = SWITCH[rule]; let g = 0, g2 = 0, big = 0; for (let i = 0; i < n; i++) { const small = r() < 0.5, y = small ? a : 2 * a, sw = r() < f(y, c), d = sw ? (small ? a : -a) : 0; g += d; g2 += d * d; if (small === sw) big++; } const m = g / n; return { gain: m, se: Math.sqrt(Math.max(0, g2 / n - m * m) / n), big: big / n }; }

/* ── 7.6: Sleeping Beauty. Heads: one waking; tails: k wakings. ── */
export const perWaking = (p, k) => p / (p + k * (1 - p));
/** Toss n times: 1 = heads. */
export function tosses(n, p, seed) { const r = rng(seed); return Uint8Array.from({ length: n }, () => (r() < p ? 1 : 0)); }
export function tally(coin, n, k) { let heads = 0; for (let i = 0; i < n; i++) heads += coin[i]; return { heads, tails: n - heads, wakings: heads + k * (n - heads), byToss: heads / n, byWaking: heads / (heads + k * (n - heads)) }; }
/** Penalty for credence h in heads: squared error or logarithm (natural units). */
export const penalty = { square: (h, heads) => (heads ? (1 - h) ** 2 : h * h), log: (h, heads) => -Math.log(heads ? h : 1 - h) };
/** Expected penalty for one experiment with a fair coin: added over all wakings, or each experiment counted once. */
export const expected = (kind, h, k, count) => 0.5 * penalty[kind](h, true) + 0.5 * (count === 'waking' ? k : 1) * penalty[kind](h, false);
/** Expected profit for one experiment from tickets that cost c and pay 1 on heads, one per waking or one per experiment. */
export const ticket = (c, k, count) => 0.5 * (1 - c) - 0.5 * (count === 'waking' ? k : 1) * c;
/** The bookmaker's pair of bets against credence h (fair coin). The waking bet is one that someone with this credence and this theory calls exactly fair: x at stake on heads, y on tails, at each waking.
 *  causal: "this one bet" → h x = (1 − h) y. evidential: "if I accept now I accept at every waking" → h x = (1 − h) k y. Stakes are scaled to x + k y = 30, so that the Sunday bet is an even bet of 15 (Hitchcock's numbers at h = 1/2, k = 2). */
export function book(h, k, theory) {
  const ratio = ((1 - h) / h) * (theory === 'evidential' ? k : 1), y = 30 / (ratio + k), x = ratio * y, side = x < k * y ? 1 : -1; // side 1: the waking bet wins on heads
  const wake = { heads: side * x, tails: -side * y }, sunday = { heads: -side * 15, tails: side * 15 };
  return { x, y, side, wake, sunday, heads: wake.heads + sunday.heads, tails: k * wake.tails + sunday.tails, loss: Math.abs(x - k * y) / 2 };
}
/** Credence on waking and after "it is Monday": [heads, tails first waking, tails later wakings] and heads afterwards. */
export function position(who, k) { if (who === 'third') return { wake: [1 / (k + 1), 1 / (k + 1), (k - 1) / (k + 1)], monday: 1 / 2 }; return { wake: [1 / 2, 1 / (2 * k), (k - 1) / (2 * k)], monday: who === 'lewis' ? k / (k + 1) : 1 / 2 }; }
/** What ordinary conditioning on "it is Monday" makes of a credence on waking. */
export const conditioned = ([h, first]) => h / (h + first);
/** Chance that the amount seen is above y (used to say what lies beyond the plot). */
export function above(prior, S, y) { const over = (t) => { if (prior === 'flat') return Math.max(0, 1 - t / S); if (prior === 'exponential') return Math.exp((-2 * t) / S); if (prior === 'even') return t >= S ? 0 : t <= S / LOW ? 1 : Math.log(S / t) / Math.log(LOW); let s = 0; const a = Math.log(t / (S / 3)) / SIG, n = 400, w = 8 / n; for (let i = 0; i < n; i++) { const z = a + (i + 0.5) * w; s += Math.exp((-z * z) / 2) * w; } return s / Math.sqrt(2 * Math.PI); }; return (over(y) + over(y / 2)) / 2; }
