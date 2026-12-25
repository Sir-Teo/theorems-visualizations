// Models for ANTHRO 1.8–1.11: 2 × 2 tables, copies of related societies, borrowing on a map, Tylor's counts, universal claims.

/** Seeded uniform numbers in [0, 1) (mulberry32). */
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── tables [a, b, c, d]: a = both, b = first only, c = second only, d = neither ── */
export const total = ([a, b, c, d]) => a + b + c + d;
/** Correlation of two yes/no traits; NaN if one of them never varies. */
export function phi([a, b, c, d]) { const m = (a + b) * (c + d) * (a + c) * (b + d); return m > 0 ? (a * d - b * c) / Math.sqrt(m) : NaN; }
export const chi2 = (t) => { const p = phi(t); return Number.isFinite(p) ? total(t) * p * p : 0; };
const LF = [0]; const lf = (n) => { while (LF.length <= n) LF.push(LF[LF.length - 1] + Math.log(LF.length)); return LF[n]; };
const lc = (n, k) => lf(n) - lf(k) - lf(n - k);
/** Chance of k marked among A drawn, when B of N are marked. */
export const hyper = (k, N, A, B) => (k < Math.max(0, A + B - N) || k > Math.min(A, B) ? 0 : Math.exp(lc(B, k) + lc(N - B, A - k) - lc(N, A)));
export function tails(o, N, A, B) { let up = 0, low = 0; for (let k = 0; k <= Math.min(A, B); k++) { const p = hyper(k, N, A, B); if (k >= o) up += p; if (k <= o) low += p; } return { up: Math.min(1, up), low: Math.min(1, low) }; }
/** Fisher's exact test, two-sided: all tables with the same margins that are no more likely. */
export function fisher([a, b, c, d]) { const N = a + b + c + d, A = a + b, B = a + c, p0 = hyper(a, N, A, B) * (1 + 1e-9); let s = 0; for (let k = 0; k <= Math.min(A, B); k++) { const p = hyper(k, N, A, B); if (p <= p0) s += p; } return Math.min(1, s); }
/** Chance that Fisher's p falls below the level when the traits are unrelated, with the margins of this table: 0 if a margin is empty, never above the level. */
export function falseRate([a, b, c, d], level = 0.05) { const N = a + b + c + d, A = a + b, B = a + c, p = Array.from({ length: Math.min(A, B) + 1 }, (_, k) => hyper(k, N, A, B)).filter((x) => x > 0).sort((x, y) => x - y); let s = 0, size = 0; for (let i = 0; i < p.length;) { let j = i; while (j < p.length && p[j] <= p[i] * (1 + 1e-9)) s += p[j++]; if (s < level) size = s; i = j; } return size; }
export function wilson(k, n, z = 1.959964) { if (!n) return [0, 1]; const p = k / n, q = z * z / n, m = (p + q / 2) / (1 + q), h = (z * Math.sqrt((p * (1 - p)) / n + q / 4 / n)) / (1 + q); return [Math.max(0, m - h), Math.min(1, m + h)]; }
/** Difference of two shares with a 95% interval (Newcombe's method from two Wilson intervals). */
export function gap([a, b, c, d]) { const p = a / (a + b), q = c / (c + d), [l1, u1] = wilson(a, a + b), [l2, u2] = wilson(c, c + d); return { d: p - q, lo: p - q - Math.hypot(p - l1, u2 - q), hi: p - q + Math.hypot(u1 - p, q - l2) }; }
/** Two-sided tail of the normal law. */
export function tail2(z) { const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x); const r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return r; }

/* ── 1.8: from counts by descent to a 2 × 2 table, and coding errors ── */
/** row = [with trait: matri, patri, other, without: matri, patri, other]; pick = 0, 1 or 2. */
export const cross = (r, pick) => { const s = (i) => r[i] + r[i + 1] + r[i + 2]; return [r[pick], s(0) - r[pick], r[3 + pick], s(3) - r[3 + pick]]; };
export const addRows = (rows) => rows.reduce((a, r) => a.map((x, i) => x + r[i]), [0, 0, 0, 0, 0, 0]);
/** Tables after a share e of the codes is wrong. 'one': non-matrilineal herders become matrilineal; 'both': every descent code can flip; 'hope': start from no link, coders overlook matriliny among herders. */
export function miscode([a, b, c, d], kind, e) {
  if (kind === 'one') { const k = e * b; return [a + k, b - k, c, d]; }
  if (kind === 'both') return [a * (1 - e) + b * e, b * (1 - e) + a * e, c * (1 - e) + d * e, d * (1 - e) + c * e];
  const n = a + b + c + d, r = (a + c) / n, A = a + b, C = c + d; return [A * r * (1 - e), A * (1 - r) + A * r * e, C * r, C * (1 - r)];
}

/* ── 1.9: families of copies ── */
export const FAMILIES = 20, RUNS = 3000;
/** One invented world: K families of m societies, two customs each. link: tie between the customs of a founder (0 none, 1 perfect); redraw: chance that a member draws a custom anew. Founders use the random numbers r, members q, so another family size keeps the founders. */
export function world(r, q, m, redraw, link, K = FAMILIES) { const x = new Uint8Array(K * m), y = new Uint8Array(K * m); for (let f = 0; f < K; f++) { const a = r() < 0.5 ? 1 : 0, b = r() < (1 + link) / 2 ? a : 1 - a; for (let j = 0; j < m; j++) { const i = f * m + j; x[i] = q() < redraw ? (q() < 0.5 ? 1 : 0) : a; y[i] = q() < redraw ? (q() < 0.5 ? 1 : 0) : b; } } return { x, y }; }
export function tableOf(x, y, step = 1) { const t = [0, 0, 0, 0]; for (let i = 0; i < x.length; i += step) t[(1 - x[i]) * 2 + (1 - y[i])]++; return t; }
/** z = φ√n: the line of the 5% test is at ±1.96; 0 when a custom does not vary. */
export const zOf = (t) => { const p = phi(t); return Number.isFinite(p) ? p * Math.sqrt(total(t)) : 0; };
export function manyWorlds(seed, m, redraw, link, one, runs = RUNS) { const r = rng(seed), q = rng(seed + 50000), z = new Float64Array(runs); let out = 0; for (let k = 0; k < runs; k++) { const w = world(r, q, m, redraw, link); z[k] = zOf(tableOf(w.x, w.y, one ? m : 1)); if (Math.abs(z[k]) > 1.959964) out++; } return { z, share: out / runs }; }
/** False alarms when every family is copied m times without a change. */
export const alarmRule = (m) => tail2(1.959964 / Math.sqrt(m));

/* ── 1.9: customs borrowed from neighbours on a 30 × 30 map; families are blocks of 3 × 3 ── */
export const SIDE = 30, BLOCK = 3, FAR = 6;
export function borrow(r, rounds, kin = true) { // both customs start by family (or, without kin, at random) and then spread on their own; one round = on average each society copies each custom once from a neighbour
  const n = SIDE * SIDE, make = () => { const g = new Uint8Array(n), B = SIDE / BLOCK, f = Uint8Array.from({ length: B * B }, () => (r() < 0.5 ? 1 : 0)); for (let i = 0; i < n; i++) g[i] = !kin ? (r() < 0.5 ? 1 : 0) : f[Math.floor(Math.floor(i / SIDE) / BLOCK) * B + Math.floor((i % SIDE) / BLOCK)]; for (let k = 0; k < rounds * n; k++) { const i = Math.floor(r() * n), cx = i % SIDE, cy = (i - cx) / SIDE, q = Math.floor(r() * 4), X = cx + (q === 0 ? 1 : q === 1 ? -1 : 0), Y = cy + (q === 2 ? 1 : q === 3 ? -1 : 0); if (X >= 0 && X < SIDE && Y >= 0 && Y < SIDE) g[i] = g[Y * SIDE + X]; } return g; };
  return { x: make(), y: make() };
}
/** Societies counted: 'all', 'family' (the middle of each block), 'far' (blocks FAR steps apart). */
export function chosen(rule) { const out = []; for (let i = 0; i < SIDE * SIDE; i++) { const x = i % SIDE, y = (i - x) / SIDE, s = rule === 'far' ? FAR : BLOCK; if (rule === 'all' || (x % s === 1 && y % s === 1)) out.push(i); } return out; }
export function tableAt({ x, y }, list) { const t = [0, 0, 0, 0]; for (const i of list) t[(1 - x[i]) * 2 + (1 - y[i])]++; return t; }

/* ── 1.9: at most `cap` societies from each language family of the Atlas; groups = [[a, b, c, d, number of such families]] ── */
export function drawCapped(groups, cap, r) { const t = [0, 0, 0, 0]; for (const g of groups) for (let f = 0; f < g[4]; f++) { const left = [g[0], g[1], g[2], g[3]]; let n = left[0] + left[1] + left[2] + left[3]; if (n <= cap) { for (let i = 0; i < 4; i++) t[i] += left[i]; continue; } for (let k = 0; k < cap; k++) { let u = Math.floor(r() * n), i = 0; while (u >= left[i]) u -= left[i++]; left[i]--; n--; t[i]++; } } return t; }
export const cappedSize = (groups, cap) => groups.reduce((s, g) => s + g[4] * Math.min(cap, g[0] + g[1] + g[2] + g[3]), 0);
export function manyDraws(groups, cap, seed, runs) { const r = rng(seed), p = new Float64Array(runs); let sig = 0, both = 0; for (let k = 0; k < runs; k++) { const t = drawCapped(groups, cap, r); p[k] = phi(t); both += t[0]; if (chi2(t) > 3.841459) sig++; } const s = Array.from(p).sort((x, y) => x - y); return { p, sig: sig / runs, both: both / runs, mid: s[runs >> 1], lo: s[Math.floor(0.025 * runs)], hi: s[Math.ceil(0.975 * runs) - 1] }; }

/* ── 1.10: Tylor ── */
/** Deal number i: the places (0 … N − 1) on which B marks fall at random. */
export function hand(seed, i, N, B) { const r = rng(seed * 7919 + i), at = new Map(), out = []; for (let j = 0; j < B; j++) { const q = j + Math.floor(r() * (N - j)), x = at.get(q) ?? q; at.set(q, at.get(j) ?? j); out.push(x); } return out; }
export const inside = (list, from, to) => { let n = 0; for (const x of list) if (x >= from && x < to) n++; return n; };
/** Tylor's reading of the stages. contact[c][s]: the two sides live in contact there; seen[c][s]: peoples. order: stages from the earliest. Returns one verdict for each custom and stage. */
export function strata(order, contact, seen, needsContact, lasts) { return contact.map((touch, c) => order.map((s, i) => { const before = order.slice(0, i).some((q) => touch[q]); if (touch[s]) return 'home'; if (before) return seen[c][s] > 0 ? 'survival' : lasts ? 'missing' : 'gone'; return seen[c][s] > 0 ? (needsContact ? 'early' : 'elsewhere') : 'none'; })); }
export const clashes = (v) => v.flat().filter((x) => x === 'missing' || x === 'early').length;

/* ── 1.11: claims about every society, tested on sixteen imaginable ones ── */
/** Cell i of 16 has feature k if bit k is set. Has: the usual tie must have all features of `mask`. Returns the cells a claim rules out. */
export const CELLS = Array.from({ length: 16 }, (_, i) => i);
export const outHas = (mask) => CELLS.filter((i) => (i & mask) !== mask);
/** Bit k set = the rulebook ALLOWS marriage with kin k. 'all': every kin on the list must be forbidden. 'some': at least one of them. An empty list claims nothing. */
export const outBan = (mask, how) => CELLS.filter((i) => mask > 0 && (how === 'all' ? (i & mask) !== 0 : (i & mask) === mask));
/** A record fixes some bits (know) and leaves the rest open: the cells where it may lie. */
export const mayLie = ({ know, bits }) => CELLS.filter((i) => (i & know) === (bits & know));
export const verdict = (rec, out) => { const c = mayLie(rec), n = c.filter((i) => out.includes(i)).length; return n === c.length ? 'exception' : n ? 'open' : 'fits'; };
/** Share of all sets of ties (non-empty) that hold no tie of the definition: what "at least one such tie in every society" rules out. */
export const noneShare = (kinds) => (2 ** (16 - kinds) - 1) / (2 ** 16 - 1);
export const bits = (m) => { let n = 0; for (; m; m >>= 1) n += m & 1; return n; };
/** Largest share of exceptions that still leaves a 5% chance of meeting at most k of them in n independent societies. */
export function upper(k, n) { if (k >= n) return 1; if (k === 0) return 1 - 0.05 ** (1 / n); let lo = k / n, hi = 1; for (let i = 0; i < 60; i++) { const q = (lo + hi) / 2; let s = 0; for (let j = 0; j <= k; j++) s += Math.exp(lc(n, j) + j * Math.log(q) + (n - j) * Math.log1p(-q)); if (s > 0.05) lo = q; else hi = q; } return (lo + hi) / 2; }
