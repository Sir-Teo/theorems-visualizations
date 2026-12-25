// Models for LING 9.9 (time depth and look-alikes), 9.10 (evidence for the parents of a creole) and 9.11 (how a language falls silent). No drawing here.
export const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const memo = (f, size = 40) => { const m = new Map(); return (...a) => { const k = a.join('|'); if (!m.has(k)) { if (m.size >= size) m.delete(m.keys().next().value); m.set(k, f(...a)); } return m.get(k); }; };

/* ── 9.9 a: two word lists that drift apart ── */
/** Share of the list on which both languages still keep a recognisable form of the old word. t in millennia since the split. */
export const shared = (t, keep, clear = 1) => (keep * clear) ** (2 * t);
/** Chance that one meaning matches: a kept word, or else a look-alike by chance. */
export const matchRate = (t, keep, clear, luck) => { const c = shared(t, keep, clear); return c + (1 - c) * luck; };
/** Binomial probabilities P(X = 0..n). */
export const binomial = memo((n, p) => { const q = new Float64Array(n + 1); if (p <= 0) { q[0] = 1; return q; } if (p >= 1) { q[n] = 1; return q; } let l = n * Math.log1p(-p); const o = Math.log(p) - Math.log1p(-p); for (let k = 0; k <= n; k++) { q[k] = Math.exp(l); l += Math.log(n - k) - Math.log(k + 1) + o; } return q; }, 400);
export const tail = (n, p, k) => { const q = binomial(n, p); let s = 0; for (let i = n; i >= k; i--) s += q[i]; return Math.min(1, s); };
/** Fewest matches that unrelated lists reach in at most 5% of cases. */
export const needed = memo((n, luck) => { const q = binomial(n, luck); let s = 0, k = n + 1; while (k > 0 && s + q[k - 1] <= 0.05) { k -= 1; s += q[k]; } return k; }, 400);
/** Chance that the test finds two related languages t millennia after the split. */
export const power = (t, keep, clear, luck, n) => tail(n, matchRate(t, keep, clear, luck), needed(n, luck));
/** Age at which the chance to find the relation has fallen to one half; null if that lies beyond 60 millennia. */
export const halfAge = memo((keep, clear, luck, n) => { let a = 0, b = 60; if (power(b, keep, clear, luck, n) > 0.5) return null; for (let i = 0; i < 45; i++) { const m = (a + b) / 2; if (power(m, keep, clear, luck, n) > 0.5) a = m; else b = m; } return (a + b) / 2; }, 400);
/** One run, meaning by meaning. 0 no match, 1 kept and recognisable, 2 kept but no longer recognisable, 3 look-alike by chance. */
export const drift = memo((t, keep, clear, luck, n, seed) => { const r = rng(seed * 7919 + 13), out = new Uint8Array(n), both = keep ** (2 * t), seen = clear ** (2 * t); for (let i = 0; i < n; i++) { const a = r(), b = r(), c = r(), kept = a < both; out[i] = kept && b < seen ? 1 : c < luck ? 3 : kept ? 2 : 0; } return out; }, 20);
export const matches = (tiles) => tiles.reduce((s, x) => s + (x === 1 || x === 3 ? 1 : 0), 0);
/** Share of 200 simulated pairs that pass the test, at each age. */
export const trials = memo((keep, clear, luck, n, ages) => { const r = rng(4242), k = needed(n, luck); return ages.split(',').map(Number).map((t) => { const c = shared(t, keep, clear); let hit = 0; for (let j = 0; j < 200; j++) { let m = 0; for (let i = 0; i < n; i++) if (r() < c || r() < luck) m += 1; hit += m >= k ? 1 : 0; } return hit / 200; }); }, 30);

/* ── 9.9 b: real word lists ── */
const CLASS = {}; for (const [c, s] of Object.entries({ P: 'pbfv', T: 'td8', S: 'szcCjSZ', K: 'kgxqGX', M: 'm', N: 'nN5', R: 'rlL', W: 'w', J: 'y', H: 'h7' })) for (const x of s) CLASS[x] = c;
/** The first `len` consonant classes of a word in ASJP spelling; a word that starts with a vowel starts with H. */
export function skeleton(word, len = 2) { const q = [...word].filter((x) => CLASS[x]).map((x) => CLASS[x]); if ('aeiouE3'.includes(word[0])) q.unshift('H'); while (q.length < len) q.push('H'); return q.slice(0, len).join(''); }
const words = (cell, all) => (all ? cell : cell.slice(0, 1));
/** Every word of list a against every word of list b (lists: 100 arrays of forms; [] = no entry). */
export function matrix(a, b, all = true, len = 2) {
  const ids = []; for (let i = 0; i < 100; i++) if (a[i]?.length && b[i]?.length) ids.push(i);
  const m = ids.length, A = ids.map((i) => new Set(words(a[i], all).map((w) => skeleton(w, len)))), B = ids.map((i) => words(b[i], all).map((w) => skeleton(w, len))), grid = new Uint8Array(m * m); let total = 0, seen = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (B[j].some((x) => A[i].has(x))) { grid[i * m + j] = 1; total += 1; if (i === j) seen += 1; }
  return { ids, m, grid, seen, expected: total / m };
}
export const RUNS = 20000;
/** Shuffle the meanings of the second list RUNS times; how often are there as many matches as in the real order? */
export function shuffleTest({ m, grid, seen }, runs = RUNS) { const r = rng(1), ix = Uint8Array.from({ length: m }, (_, i) => i), counts = new Array(m + 1).fill(0); let ge = 0; for (let k = 0; k < runs; k++) { let c = 0; for (let i = m - 1; i >= 0; i--) { const j = Math.floor(r() * (i + 1)), t = ix[i]; ix[i] = ix[j]; ix[j] = t; c += grid[i * m + ix[i]]; } counts[c] += 1; if (c >= seen) ge += 1; } return { counts, ge, p: ge / runs }; }
export const pairIndex = (i, j, n) => { const a = Math.min(i, j), b = Math.max(i, j); return (a * (2 * n - a - 1)) / 2 + (b - a - 1); };

/* ── 9.10: which features count as evidence ── */
/** Rows: [id, question, codes], codes = one character per language in the order given by `langs`.
 *  step 'all': features on which English and the donor differ; 'has': the donor has it, English lacks it; 'control': and the control language lacks it too.
 *  yes = how often Tok Pisin sides with the donor (all) or has the feature (has, control). base = the same for features that English, the donor (and the control) all lack. */
export function sieve(rows, langs, donor, step) {
  const at = (r, k) => r[2][langs.indexOf(k)], other = donor === 'fon' ? 'tolai' : 'fon', known = rows.filter((r) => at(r, donor) !== '?');
  const has = known.filter((r) => at(r, 'english') === '0' && at(r, donor) !== '0'), lacks = known.filter((r) => at(r, 'english') === '0' && at(r, donor) === '0');
  const keep = step === 'all' ? known.filter((r) => at(r, 'english') !== at(r, donor)) : step === 'has' ? has : has.filter((r) => at(r, other) === '0'), none = step === 'control' ? lacks.filter((r) => at(r, other) === '0') : lacks;
  const mine = step === 'all' ? (r) => at(r, 'tokpisin') === at(r, donor) : (r) => at(r, 'tokpisin') !== '0';
  return { at, other, known: known.length, rows: [...keep.filter(mine), ...keep.filter((r) => !mine(r))], yes: keep.filter(mine).length, english: keep.filter((r) => at(r, 'tokpisin') === at(r, 'english')).length, unknown: step === 'control' ? has.filter((r) => at(r, other) === '?').length : 0, base: [none.filter((r) => at(r, 'tokpisin') !== '0').length, none.length] };
}

/* ── 9.11: the world map with larger cells ── */
/** Cells [lat, lon, counts...] of 5 degrees joined to cells of 10 degrees; the new cells begin at latitudes 0, ±10, ... and longitudes 5, 5 ± 10, ..., counted from 125° W eastwards to 235. */
export const coarser = (cells) => { const m = new Map(); for (const [lat, lon, ...q] of cells) { const a = 10 * Math.floor(lat / 10), w = 10 * Math.floor((lon - 5) / 10) + 5, b = w < -125 ? w + 360 : w, k = `${a},${b}`, old = m.get(k); if (old) q.forEach((x, i) => { old[2 + i] += x; }); else m.set(k, [a, b, ...q]); } return [...m.values()]; };

/* ── 9.11: speakers by age ── */
export const TOP = 100;
/** Share of a birth cohort still alive at age a: Gompertz law, risk of death times e per ten years of age, half of all people reach 74 (our choice). */
export const alive = (a) => 2 ** (-(Math.exp(a / 10) - 1) / (Math.exp(7.4) - 1));
export const AGEING = Array.from({ length: TOP }, (_, a) => alive(a)), LIFE = AGEING.reduce((s, x) => s + x, 0);
/** share[y][a]: share of the people aged a who speak the language, y years after the start. Before the start everybody does.
 *  pass: share of speaking parents who pass the language on. nest: share of the other children who learn it in a nursery or school, from year `from` on. */
export const community = memo((pass, nest, from, years) => {
  let now = new Float64Array(TOP).fill(1); const out = [now];
  for (let y = 1; y <= years; y++) { const next = new Float64Array(TOP); for (let a = 1; a < TOP; a++) next[a] = now[a - 1]; let s = 0, n = 0; for (let a = 20; a < 40; a++) { s += now[a] * AGEING[a]; n += AGEING[a]; } const home = pass * (s / n); next[0] = home + (1 - home) * (y >= from ? nest : 0); out.push(next); now = next; }
  return out;
}, 30);
/** People aged a in a community of constant size. */
export const people = (size, a) => (size * AGEING[a]) / LIFE;
export const speakers = (size, share) => { let s = 0; for (let a = 0; a < TOP; a++) s += people(size, a) * share[a]; return s; };
/** Krauss's question: who still speaks it? Youngest ten-year group in which at least one person in ten does; null if none. */
export const youngest = (share) => { for (let g = 0; g < 10; g++) { let s = 0, n = 0; for (let a = 10 * g; a < 10 * g + 10; a++) { s += share[a] * AGEING[a]; n += AGEING[a]; } if (s >= 0.1 * n) return g; } return null; };
/** Long-run share of children who learn the language. */
export const rest = (pass, nest) => (pass >= 1 ? 1 : nest / (1 - pass + pass * nest));
/** First year with fewer than one expected speaker; null if there is none within the table. */
export const silent = (size, table) => { for (let y = 0; y < table.length; y++) if (speakers(size, table[y]) < 1) return y; return null; };
/** 95% interval for a share (Wilson). */
export const wilson = (k, n) => { if (!n) return [0, 1]; const z = 1.96, p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, (c - h) / d), Math.min(1, (c + h) / d)]; };
