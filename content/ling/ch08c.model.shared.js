// Models for LING 8.7 (long vowels), 8.8 (repelling vowels) and 8.9 (irregular verbs).

/* ── 8.8: vowels that keep their distance (the sum used by Liljencrants and Lindblom, 1972) ── */
export const mel = (f) => 1000 * Math.log2(1 + f / 1000), hertz = (m) => 1000 * (2 ** (m / 1000) - 1);
/** Our edge of the vowel space: means of 33 men, Peterson and Barney 1952 (heed, had, hod, hawed, who’d), as [F1, F2] in Hz. It is not the edge used in 1972. */
export const EDGE_HZ = [[267, 2294], [664, 1727], [718, 1091], [568, 836], [307, 876]];
/** Points of the model are [mel of F2, mel of F1]. */
export const toMel = ([f1, f2]) => [mel(f2), mel(f1)], toHz = ([x, y]) => [hertz(y), hertz(x)];
export const EDGE = EDGE_HZ.map(toMel);
const SIDES = EDGE.map((p, i) => { const q = EDGE[(i + 1) % EDGE.length], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); return { p, q, ux: dx / l, uy: dy / l, l }; });
export const CENTRE = EDGE.reduce((a, p) => [a[0] + p[0] / EDGE.length, a[1] + p[1] / EDGE.length], [0, 0]);
const TURN = Math.sign(SIDES[0].ux * (CENTRE[1] - SIDES[0].p[1]) - SIDES[0].uy * (CENTRE[0] - SIDES[0].p[0]));
export const inside = (x, y, eps = 1e-6) => SIDES.every((s) => TURN * (s.ux * (y - s.p[1]) - s.uy * (x - s.p[0])) >= -eps);
/** The point itself if it lies in the vowel space, otherwise the nearest point of the edge. */
export function clampIn([x, y]) { if (inside(x, y)) return [x, y]; let best, d = Infinity; for (const s of SIDES) { const t = Math.min(s.l, Math.max(0, (x - s.p[0]) * s.ux + (y - s.p[1]) * s.uy)), a = s.p[0] + t * s.ux, b = s.p[1] + t * s.uy, e = (a - x) ** 2 + (b - y) ** 2; if (e < d) { d = e; best = [a, b]; } } return best; }
/** Crowding: the sum over all pairs of 1/distance², times a million (distances in mel). */
export function crowding(X) { let e = 0; for (let i = 0; i < X.length; i++) for (let j = 0; j < i; j++) e += 1e6 / Math.max(1, (X[i][0] - X[j][0]) ** 2 + (X[i][1] - X[j][1]) ** 2); return e; }
const DIRS = [...Array.from({ length: 16 }, (_, k) => [Math.cos((k * Math.PI) / 8), Math.sin((k * Math.PI) / 8)]), ...SIDES.flatMap((s) => [[s.ux, s.uy], [-s.ux, -s.uy]])];
/** Move one vowel at a time downhill until no step helps. `held`: indices that may not move; h0: first step in mel. */
export function settle(X0, held = [], h0 = 40) {
  const X = X0.map((p) => [...p]), n = X.length; let h = h0;
  const own = (i, x, y) => { let e = 0; for (let j = 0; j < n; j++) if (j !== i) e += 1e6 / Math.max(1, (x - X[j][0]) ** 2 + (y - X[j][1]) ** 2); return e; };
  for (let sweep = 0; sweep < 4000 && h > 0.2; sweep++) {
    let moved = false;
    for (let i = 0; i < n; i++) { if (held.includes(i)) continue; let e = own(i, X[i][0], X[i][1]); for (const [a, b] of DIRS) { const x = X[i][0] + h * a, y = X[i][1] + h * b; if (!inside(x, y)) continue; const q = own(i, x, y); if (q < e - 1e-7) { X[i][0] = x; X[i][1] = y; e = q; moved = true; } } }
    if (!moved) h /= 2;
  }
  return X;
}
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** n vowels start at random near the centre (within 60 mel), as in the reports of the 1972 model, and settle. */
export function start(n, seed) { const r = rng(1000 * n + seed); return Array.from({ length: n }, () => { const a = 2 * Math.PI * r(), d = 60 * Math.sqrt(r()); return [CENTRE[0] + d * Math.cos(a), CENTRE[1] + d * Math.sin(a)]; }); }
/** Sorted from the front high corner round to the back, for stable numbering. */
export const order = (X) => X.slice().sort((a, b) => b[0] - b[1] * 0.35 - (a[0] - a[1] * 0.35));
export const gap = (X) => { let g = Infinity; for (let i = 0; i < X.length; i++) for (let j = 0; j < i; j++) g = Math.min(g, Math.hypot(X[i][0] - X[j][0], X[i][1] - X[j][1])); return g; };

/** The model has several resting patterns, so for some targets the order of the moves changes the end.
 *  The same two moves in either order: vowel a goes to A, vowel b goes to B; everything else settles after each move. */
export function twoMoves(X, [a, A], [b, B], aFirst) { const go = (Y, moves) => { const Z = Y.map((p) => [...p]); for (const [i, P] of moves) Z[i] = [...P]; return settle(Z, [a, b], 20); }; const one = go(X, [aFirst ? [a, A] : [b, B]]); return [X, one, go(one, [[a, A], [b, B]])]; }

/* ── 8.9: irregular verbs ── */
/** Total count of all verbs in CELEX, as printed with the table in the authors’ manuscript. */
export const CELEX = 3310984;
export const SPANS = { all: { from: 'old', to: 'modern', years: 1200 }, early: { from: 'old', to: 'middle', years: 400 }, late: { from: 'middle', to: 'modern', years: 800 } };
/** k equal bins on a log axis between the rarest and the commonest verb, as in the authors’ own program (they use six). */
export function bins(rows, k = 6) {
  const f = rows.map((r) => Math.log10(r.count / CELEX)), lo = Math.log10((0.99 * Math.min(...rows.map((r) => r.count))) / CELEX), hi = Math.max(...f) + 0.001, w = (hi - lo) / k;
  return Array.from({ length: k }, (_, i) => { const q = rows.filter((_, j) => Math.min(k - 1, Math.floor((f[j] - lo) / w)) === i); return { lo: lo + i * w, hi: lo + (i + 1) * w, mid: lo + (i + 0.5) * w, rows: q, old: q.filter((r) => r.old).length, middle: q.filter((r) => r.middle).length, modern: q.filter((r) => r.modern).length }; });
}
/** Half-life in years for a verb of relative frequency f: h = h4·(f/10⁻⁴)^power. */
export const halfLife = (f, h4, power) => h4 * (f / 1e-4) ** power;
export const survive = (h, years) => 2 ** (-years / h);
/** Half-life of a group that went from n0 to n1 in so many years. Infinity when none was lost, 0 when all were. */
export const groupLife = (n0, n1, years) => (n1 >= n0 ? Infinity : n1 <= 0 ? 0 : (years * Math.LN2) / Math.log(n0 / n1));
/** Log-likelihood of the table: each verb keeps or loses its irregular forms on its own. */
export function likelihood(rows, span, h4, power) { let L = 0; const { from, to, years } = SPANS[span]; for (const r of rows) { if (!r[from]) continue; const p = Math.min(1 - 1e-12, Math.max(1e-300, survive(halfLife(r.count / CELEX, h4, power), years))); L += r[to] ? Math.log(p) : Math.log(1 - p); } return L; }
/** Best values by a search that halves its step. fixed: keep the power at this value. */
export function fitLaw(rows, span, fixed) { let a = Math.log10(1500), p = fixed ?? 0.5, best = likelihood(rows, span, 10 ** a, p); for (let s = 0.4; s > 1e-4; ) { let hit = false; for (const [da, dp] of [[s, 0], [-s, 0], [0, s], [0, -s], [s, s], [s, -s], [-s, s], [-s, -s]]) { const q = fixed === undefined ? p + dp : p, L = likelihood(rows, span, 10 ** (a + da), q); if (L > best + 1e-10) { best = L; a += da; p = q; hit = true; break; } } if (!hit) s /= 2; } return { h4: 10 ** a, power: p, L: best }; }
/** Least-squares line through the bins that lost some verbs but not all, as in the paper: slope of log half-life. */
export function binSlope(B, span) { const { from, to, years } = SPANS[span], q = B.map((b) => [b.mid, groupLife(b[from], b[to], years)]).filter((x) => x[1] > 0 && Number.isFinite(x[1])).map(([x, h]) => [x, Math.log10(h)]); if (q.length < 2) return null; const mx = q.reduce((s, z) => s + z[0], 0) / q.length, my = q.reduce((s, z) => s + z[1], 0) / q.length, slope = q.reduce((s, z) => s + (z[0] - mx) * (z[1] - my), 0) / q.reduce((s, z) => s + (z[0] - mx) ** 2, 0); return { slope, at: (x) => 10 ** (my + slope * (x - mx)), n: q.length }; }

/* Frequency increment test (Feder, Kryazhimskiy and Plotkin 2014): is a series steadier than pure copying? */
const lg = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log((2.5066282746310005 * s) / x); };
function betaI(a, b, x) { if (x <= 0) return 0; if (x >= 1) return 1; if (x > (a + 1) / (a + b + 2)) return 1 - betaI(b, a, 1 - x); let c = 1, d = 1 - ((a + b) * x) / (a + 1); d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d); let h = d; for (let m = 1; m < 300; m++) { let q = (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / (1 + q * d); c = 1 + q / c; h *= d * c; q = (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / (1 + q * d); c = 1 + q / c; const e = d * c; h *= e; if (Math.abs(e - 1) < 1e-13) break; } return (Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log(1 - x)) * h) / a; }
/** Two-sided p-value of Student’s t with n degrees of freedom. */
export const studentP = (t, n) => betaI(n / 2, 0.5, n / (n + t * t));
export function incrementTest(share, times) {
  const Y = []; for (let i = 1; i < share.length; i++) { const p = share[i - 1]; if (!(p > 0 && p < 1)) return null; Y.push((share[i] - p) / Math.sqrt(2 * p * (1 - p) * (times[i] - times[i - 1]))); }
  const n = Y.length; if (n < 2) return null; const m = Y.reduce((a, b) => a + b, 0) / n, v = Y.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1); if (!(v > 0)) return null; const t = m / Math.sqrt(v / n); return { t, p: studentP(t, n - 1), n, Y };
}
/** Group yearly pairs [irregular, regular] into bins of `width` years: the share is the sum of the first over the sum of both. The last bin is dropped if it is not full. */
export function grouped(irr, reg, first, last, y0, width, shift = 0) { const out = []; for (let a = first + shift; a + width - 1 <= last; a += width) { let i = 0, r = 0; for (let y = a; y < a + width; y++) { i += irr[y - y0]; r += reg[y - y0]; } if (i + r > 0) out.push({ year: a + width / 2, share: i / (i + r) }); } return out; }

/* ── 8.7: long vowels ── */
/** The two parts of a vowel: a long vowel [iː] is [i, i], a diphthong [aɪ] is [a, ɪ]. */
export const parts = (form) => (form.endsWith('ː') ? [form[0], form[0]] : [form[0], form[1]]);
/** What kind of letter Hart would need for a vowel of the table: close, mid or open; one sound or two. */
export function letterKind(form) { const [a, b] = parts(form); return `${'iɪuʊ'.includes(a) ? 'close' : 'aæ'.includes(a) ? 'open' : 'mid'}${a === b ? '' : ' + glide'}`; }
export const HART_KIND = { ei: 'mid + glide', ou: 'mid + glide', ị: 'close', ụ: 'close', ẹ: 'mid', ọ: 'mid', ạ: 'open' };
/** Which combinations of ō and ū an account allows. Strict: one change happens when, and only when, the other does. Loose: where ō came up, ū has gone.
 *  Push and drag differ in what comes first and why, not in the outcomes they allow, so both use the same rule. */
const linked = (oUp, uSplit, strict) => (strict ? oUp === uSplit : !oUp || uSplit);
export const ACCOUNTS = { push: linked, drag: linked, none: () => true };
const RATE = 16000;
/** A synthetic vowel: a pulse train through five resonators whose first three move from [F1, F2, F3] `from` to `to`. */
export function vowelSound(from, to, seconds = 0.6) {
  const n = Math.round(seconds * RATE), out = new Float32Array(n), B = [70, 95, 130, 200, 280], y1 = [0, 0, 0, 0, 0], y2 = [0, 0, 0, 0, 0], co = B.map(() => [0, 0, 0]); let ph = 0, top = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, g = Math.min(1, Math.max(0, (t - 0.2) / 0.55));
    if (i % 32 === 0) for (let k = 0; k < 5; k++) { const F = k < 3 ? from[k] + g * (to[k] - from[k]) : [3500, 4500][k - 3], c = -Math.exp((-2 * Math.PI * B[k]) / RATE), b = 2 * Math.exp((-Math.PI * B[k]) / RATE) * Math.cos((2 * Math.PI * F) / RATE); co[k] = [1 - b - c, b, c]; }
    ph += (125 - 25 * t) / RATE; if (ph >= 1) ph -= 1; const x = ph / 0.6; let s = x < 1 ? 2 * x - 3 * x * x : 0;
    for (let k = 0; k < 5; k++) { const y = co[k][0] * s + co[k][1] * y1[k] + co[k][2] * y2[k]; y2[k] = y1[k]; y1[k] = y; s = y; }
    out[i] = s * Math.min(1, i / 480, (n - 1 - i) / 960); top = Math.max(top, Math.abs(out[i]));
  }
  if (top > 0) for (let i = 0; i < n; i++) out[i] *= 0.85 / top; return out;
}
export const SAMPLE_RATE = RATE;
