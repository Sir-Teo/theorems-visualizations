// Models for LING 7.6 (grids of related signs), 7.10 (entropy of sign sequences) and 7.11 (tests of a decipherment). No drawing here.
import { GRID, POOLS, DERIVED, ENTROPY, PAIR_SIZES, GROWTH_SIZES, POSITIONS } from './ch07d.data.shared.js';

export const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Consonant and vowel of a value written in Latin letters ('' = no consonant). */
export const cons = (s) => s.match(/^[^aeiou]*/)[0];
export const vow = (s) => s.replace(/\d/g, '').at(-1);

/* ── 7.6: Kober's groups ── */
/** Six groups of three related words after Judson 2020, table 1.1 (from Kober 1946 and 1948): short form, form in -ja, form in -jo. */
export const GROUPS = [['ru', 'ki', 't'], ['ko', 'no', 's'], ['a', 'mi', 'ni', 's'], ['ri', 'jo', 'n'], ['qa', 'm'], ['da', 'w']].map((g) => { const stem = g.slice(0, -1), c = g.at(-1); return [[...stem, c + 'o'], [...stem, c + 'i', 'ja'], [...stem, c + 'i', 'jo']]; });
/** The ten signs that change: for each group [last sign of the short form, last but one of the long forms]. */
export const CHANGE = GROUPS.map((g) => [g[0].at(-1), g[1].at(-2)]);
/** Groups that support a link. 'C': the two signs replace each other after one stem, either the two changing signs of a group (short form against long forms) or the one sign in which two forms of equal length differ. 'V': they stand in the same place of two groups. */
export function support(a, b, type) {
  const out = [];
  if (type === 'C') { const pair = (x, y) => (x === a && y === b) || (x === b && y === a); GROUPS.forEach((g, i) => { if (pair(...CHANGE[i]) || g.some((f) => g.some((q) => { if (f.length !== q.length) return false; const d = f.flatMap((s, k) => (s === q[k] ? [] : [k])); return d.length === 1 && pair(f[d[0]], q[d[0]]); }))) out.push([i]); }); return out; }
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (const k of [0, 1]) { const p = CHANGE[i][k], q = CHANGE[j][k]; if ((p === a && q === b) || (p === b && q === a)) out.push([i, j]); }
  return out;
}
/** Every link needed to join all ten signs by the rule, in reading order. */
export const RULE_LINKS = [[CHANGE[0][0], CHANGE[0][1], 'C'], [CHANGE[1][0], CHANGE[1][1], 'C'], [CHANGE[0][1], CHANGE[1][1], 'V'], [CHANGE[0][0], CHANGE[1][0], 'V'], ...[3, 4, 5].flatMap((i) => [[CHANGE[i][0], CHANGE[i][1], 'C'], [CHANGE[0][1], CHANGE[i][1], 'V'], [CHANGE[0][0], CHANGE[i][0], 'V']])];
/** Build a grid from links [sign, sign, 'C' | 'V']: signs joined by C share a row, signs joined by V share a column. */
export function linkGrid(links) {
  const signs = [...new Set(links.flatMap(([a, b]) => [a, b]))];
  const classes = (t) => { const p = new Map(signs.map((s) => [s, s])), root = (x) => { while (p.get(x) !== x) x = p.get(x); return x; }; for (const [a, b, k] of links) if (k === t) p.set(root(b), root(a)); const ids = [], of = new Map(); for (const s of signs) { const r = root(s); if (!ids.includes(r)) ids.push(r); of.set(s, ids.indexOf(r)); } return { n: ids.length, of }; };
  const R = classes('C'), K = classes('V'), at = new Map();
  for (const s of signs) { const k = `${R.of.get(s)},${K.of.get(s)}`; at.set(k, [...(at.get(k) ?? []), s]); }
  return { signs, rows: R.n, cols: K.n, row: R.of, col: K.of, at, clashes: [...at.values()].filter((x) => x.length > 1) };
}

/** Is this Kober's grid of 1948? Ten signs, each pair that changes within a group in one row, all short-form signs in one column and all long-form signs in the other. */
export const isKober = (Z) => Z.signs.length === 10 && !Z.clashes.length && CHANGE.every(([a, b]) => Z.row.has(a) && Z.row.has(b) && Z.row.get(a) === Z.row.get(b) && Z.col.get(a) === Z.col.get(CHANGE[0][0]) && Z.col.get(b) === Z.col.get(CHANGE[0][1])) && Z.rows === 5 && Z.cols === 2;

/* ── 7.6: values spreading through Ventris's grid ── */
export const NROWS = 16, NCOLS = 5, VOWEL_ROW = 0;
/** The four words, as signs; the signs are called by the values used today. */
export const NAME_WORDS = [['a', 'mi', 'ni', 'so'], ['ko', 'no', 'so'], ['tu', 'ri', 'so'], ['pa', 'i', 'to']];
/** Towns of ancient Crete, spelled as on the tablets; i-ta-no and ra-u-ko are not in our word list and follow the rules for this script. */
export const NAMES = { Amnisos: 'a mi ni so', Aptara: 'a pa ta wa', Kydonia: 'ku do ni ja', Knossos: 'ko no so', Tylissos: 'tu ri so', Phaistos: 'pa i to', Lyktos: 'ru ki to', Itanos: 'i ta no', Rhaukos: 'ra u ko' };
export const LONG = ['Amnisos', 'Aptara', 'Kydonia'], SHORT = ['Knossos', 'Tylissos', 'Phaistos', 'Lyktos', 'Itanos', 'Rhaukos'];
export const RIGHT = ['Amnisos', 'Knossos', 'Tylissos', 'Phaistos'];
const CELL = new Map(GRID.map(([s, r, c]) => [s, [r, c]]));
export const cellOf = (s) => CELL.get(s);
/** The Greek words tried in the second step: endings -ja and -jo, boy, girl, shepherd (its first sign has no fixed column). */
export const GREEK_STEP = ['jo', 'ja', 'ko', 'wo', 'wa', 'me'];
/** names: for each word a town or null. Every sign of a named word claims a consonant for its row and a vowel for its column. */
export function spread(names, greek = false) {
  const rows = Array.from({ length: NROWS }, () => []), cols = Array.from({ length: NCOLS }, () => []), add = (sign, value) => { const at = CELL.get(sign); if (!at) return; rows[at[0]].push(cons(value)); cols[at[1]].push(vow(value)); };
  rows[VOWEL_ROW].push(''); // given: this row of the grid holds plain vowels
  names.forEach((n, i) => { if (n) NAMES[n].split(' ').forEach((v, j) => add(NAME_WORDS[i][j], v)); });
  if (greek) GREEK_STEP.forEach((s) => add(s, s));
  const settle = (list) => { const count = new Map(); for (const x of list) count.set(x, (count.get(x) ?? 0) + 1); let best; for (const [x, n] of count) if (best === undefined || n > count.get(best)) best = x; return { value: best, claims: [...count.keys()] }; };
  const R = rows.map(settle), K = cols.map(settle), clashes = [...R, ...K].reduce((s, x) => s + Math.max(0, x.claims.length - 1), 0);
  const read = (s) => { const at = CELL.get(s); if (!at) return [undefined, undefined]; return [R[at[0]].value, K[at[1]].value]; };
  return { rows: R, cols: K, clashes, read, full: (s) => { const [c, w] = read(s); return c === undefined || w === undefined ? null : c + w; } };
}
/** Words read as Greek today, with short meanings. Chosen by hand; none of the four town names is among them. */
export const WORDS = { 'to-so': 'so much (m.)', 'to-sa': 'so much (f.)', 'si-to': 'grain', 'to-no': 'chair', 'ko-to-na': 'plot of land', 'pa-ma-ko': 'medicine', 'ko-no': 'a kind of rush', 'mi-ta': 'mint', 'ma-ri-ta': 'a man’s name', 'a-ne-mo': 'winds', 'me-ri': 'honey', 'ki-to': 'tunic', 'ri-no': 'linen', 'na-si-jo': 'islander (a name)', 'a-ni-ja': 'reins', 'ko-wo': 'boy', 'ko-wa': 'girl', 'ne-wo': 'new', 'wa-na-ka': 'king', 'i-to-we-sa': 'with an upright', 'mi-to-we-sa': 'painted red', 'pa-ko-we': 'with sage', 'pa-ra-jo': 'old', 'ka-na-ko': 'safflower', 'po-me': 'shepherd', 'ka-ke-u': 'smith', 'ke-ra-me-u': 'potter', 'do-so-mo': 'offering', 'da-sa-to': 'allots', 'o-pe-ro': 'owing', 'e-ru-ta-ra': 'red', 'na-u-do-mo': 'shipbuilders', 'do-e-ro': 'slave (m.)', 'do-e-ra': 'slave (f.)', 'ta-to-mo': 'stall, pen', 'te-i-ja': 'divine', 'a-ja-me-no': 'inlaid', 'pu-ro': 'Pylos', 'di-pa': 'cup', 'ti-ri-po': 'tripod' };
export const LEARNED = new Set(['ko-wo', 'ko-wa', 'po-me']); // used in the second step, so no test of it
/** Read the test words with the present values: [[signs, reading, meaning or null], …] for the words whose signs all have a value. */
export function tryWords(S, greek = false) { const out = []; for (const w of Object.keys(WORDS)) { if (greek && LEARNED.has(w)) continue; const g = w.split('-').map(S.full); if (g.every(Boolean)) out.push([w, g.join('-'), Object.hasOwn(WORDS, g.join('-')) ? WORDS[g.join('-')] : null]); } return out; }
/** Signs of the grid that have a value now, and how many agree with the value used today (r stands for r and l, ra2 for ra). */
export function agreement(S) { let n = 0, ok = 0; for (const [s] of GRID) { const f = S.full(s); if (f) { n++; if (f === s.replace(/\d/g, '')) ok++; } } return [n, ok]; }
/** Contradictions for every way of giving three different short names and one long name to the four words. */
export function allStarts() { const out = []; for (const a of LONG) for (const b of SHORT) for (const c of SHORT) for (const d of SHORT) if (b !== c && b !== d && c !== d) { const names = [a, b, c, d], S = spread(names); out.push({ names, S, clashes: S.clashes }); } return out; }

/* ── 7.6: signs that begin words ── */
export const PLAIN = ['a', 'e', 'i', 'o', 'u'];
/** Extra signs without a consonant of the grid, with the way they are read today. */
export const EXTRA = { a2: 'a2 (ha)', a3: 'a3 (ai)', au: 'au' };
export const starters = (min) => { const above = POSITIONS.filter(([, n, i]) => i / n >= min).map((p) => p[0]); return { above, hits: PLAIN.filter((s) => above.includes(s)), wrong: above.filter((s) => !PLAIN.includes(s)), missed: PLAIN.filter((s) => !above.includes(s)) }; };

/* ── 7.10: entropy ── */
const unpack = (t) => { let K = 0; const seqs = t.split(' ').map((w) => Int32Array.from({ length: w.length / 2 }, (_, i) => { const x = parseInt(w.slice(2 * i, 2 * i + 2), 36); if (x >= K) K = x + 1; return x; })); return { seqs, K }; };
/** Computer-made sequences with the lengths of the Indus seals. */
function control(kind) {
  const r = rng(77), L = unpack(POOLS.indus).seqs.map((s) => s.length), K = kind === 'zipf' ? 400 : 209, w = Array.from({ length: K }, (_, i) => (kind === 'zipf' ? (i + 1) ** -1.5 : 1)), cum = []; let t = 0; for (const x of w) cum.push((t += x));
  const draw = () => { const u = r() * t; let a = 0, b = K - 1; while (a < b) { const m = (a + b) >> 1; if (cum[m] > u) b = m; else a = m + 1; } return a; };
  const next = shuffle(Array.from({ length: K }, (_, i) => i), r), seqs = []; let pairs = 0;
  while (pairs < 30000) { const n = L[Math.floor(r() * L.length)], s = new Int32Array(n); s[0] = draw(); for (let i = 1; i < n; i++) s[i] = kind === 'rigid' ? next[s[i - 1]] : draw(); seqs.push(s); pairs += n - 1; }
  return { seqs, K };
}
export const TRUE_ENTROPY = { zipf: (() => { const w = Array.from({ length: 400 }, (_, i) => (i + 1) ** -1.5), t = w.reduce((a, b) => a + b, 0); return -w.reduce((s, x) => s + (x / t) * Math.log2(x / t), 0); })(), uniform: Math.log2(209), rigid: 0 };
/** group: w writing, n symbols that write no language, c made by computer, u undeciphered. */
export const SYSTEMS = {
  vai: ['Vai syllables', 'w'], chinese: ['Chinese characters', 'w'], sumerian: ['Sumerian signs', 'w'], amharic: ['Amharic signs', 'w'], greek: ['Greek letters', 'w'], english: ['English letters', 'w'], hebrew: ['Hebrew letters', 'w'], linearB: ['Linear B signs', 'w'],
  barn: ['barn stars', 'n'], weather: ['weather icons', 'n'], totem: ['totem poles', 'n'], kudurru: ['kudurru symbols', 'n'], emoticons: ['emoticons', 'n'],
  rigid: ['fixed order', 'c'], uniform: ['all signs equal', 'c'], zipf: ['Zipf, no order', 'c'],
  indus: ['Indus seals', 'u'], linearA: ['Linear A signs', 'u'], voynich: ['Voynich letters', 'u'],
};
const store = new Map();
export function corpus(k) { if (!store.has(k)) { const c = POOLS[k] ? unpack(POOLS[k]) : control(k); c.pairs = c.seqs.reduce((s, x) => s + x.length - 1, 0); c.tokens = c.pairs + c.seqs.length; c.long = c.seqs.filter((s) => s.length > 1); store.set(k, c); } return store.get(k); }
/** Whole sequences drawn at random until they hold n neighbouring pairs (the last one is cut). */
export function samplePairs(k, n, r) { const c = corpus(k), S = shuffle([...c.long], r), out = []; let got = 0; for (const s of S) { const m = Math.min(s.length, n - got + 1); out.push(m < s.length ? s.slice(0, m) : s); got += m - 1; if (got >= n) return out; } return null; }
export function shuffled(seqs, r) { const all = shuffle(seqs.flatMap((s) => [...s]), r); let i = 0; return seqs.map((s) => Int32Array.from(all.slice(i, (i += s.length)))); }
const M = 512, first = new Float64Array(M), pair = new Float64Array(M * M);
/** Plug-in conditional entropy H(next sign | this sign), in bits, from the pairs inside the sequences. */
export function condEntropy(seqs) {
  let n = 0; const A = [], B = []; for (const s of seqs) for (let i = 1; i < s.length; i++) { const a = s[i - 1], p = a * M + s[i]; if (!first[a]++) A.push(a); if (!pair[p]++) B.push(p); n++; }
  let h = 0; for (const a of A) { h += first[a] * Math.log2(first[a]); first[a] = 0; } for (const p of B) { h -= pair[p] * Math.log2(pair[p]); pair[p] = 0; } return n && h / n > 1e-9 ? h / n : 0;
}
export const SIZES = PAIR_SIZES;
/** Mean over `runs` samples of n pairs: { h, s } in bits, s after shuffling the same signs. null if the corpus is too short. */
export function measure(k, n, runs) { if (corpus(k).pairs < n) return null; const r = rng(n * 7 + 13); let h = 0, s = 0; for (let i = 0; i < runs; i++) { const q = samplePairs(k, n, r); h += condEntropy(q); s += condEntropy(shuffled(q, r)); } return { h: h / runs, s: s / runs }; }
/** The same means from 2000 samples, computed beforehand: at 50 pairs a dozen samples would leave an error as large as the effect of the order. */
export const mean = (k, n) => { const d = ENTROPY[k][SIZES.indexOf(n)]; return d && { h: d[0], s: d[1] }; };
/** Balanced score of the rule "writing = value between lo and hi" on [[value, isWriting], …]: mean of the two shares called correctly. */
export const score = (pts, lo, hi) => { let w = 0, W = 0, n = 0, N = 0; for (const [x, is] of pts) { const inside = x >= lo && x <= hi; if (is) { W++; w += inside; } else { N++; n += !inside; } } return { w, W, n, N, both: (w / W + n / N) / 2 }; };
/** The best band there is for these points (limits taken from the points themselves, so that the quoted band can be set exactly). */
export function bestBand(pts) { const x = pts.map((p) => p[0]).sort((a, b) => a - b); let best; for (const lo of x) for (const hi of x) if (hi >= lo) { const s = score(pts, lo, hi); if (!best || s.both > best.both + 1e-12) best = { ...s, lo, hi }; } return best; }
/** Mean number of distinct signs, and of signs seen once, in the first n signs of randomly ordered sequences, at each of GROWTH_SIZES. */
export function growth(k, runs = 20) {
  if (DERIVED[k]) return DERIVED[k].g; const c = corpus(k), out = GROWTH_SIZES.map((n) => (c.tokens >= n ? [0, 0] : null)), r = rng(5);
  for (let q = 0; q < runs; q++) { const S = shuffle([...c.seqs], r), seen = new Uint16Array(c.K); let n = 0, d = 0, once = 0, g = 0; for (const s of S) { for (const x of s) { const m = ++seen[x]; if (m === 1) { d++; once++; } else if (m === 2) once--; n++; while (g < GROWTH_SIZES.length && n === GROWTH_SIZES[g]) { out[g][0] += d / runs; out[g][1] += once / runs; g++; } } if (g >= GROWTH_SIZES.length) break; } }
  return out;
}
/** Counts of pairs of the `top` commonest signs: { ids, m: rows of counts, share of all pairs shown }. */
export function pairTable(seqs, top) { const f = new Map(); let n = 0; for (const s of seqs) for (const x of s) f.set(x, (f.get(x) ?? 0) + 1); const ids = [...f].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, top).map((x) => x[0]), at = new Map(ids.map((x, i) => [x, i])), m = ids.map(() => new Float64Array(top)); let shown = 0; for (const s of seqs) for (let i = 1; i < s.length; i++) { n++; const a = at.get(s[i - 1]), b = at.get(s[i]); if (a !== undefined && b !== undefined) { m[a][b]++; shown++; } } return { ids, m, share: shown / n, types: f.size }; }

/* ── 7.11: the tripod tablet ── */
/** Entries of PY Ta 641 whose drawing and number are complete, after LiBER. legs: a tripod; ears: handles drawn; root: signs that carry the test. */
export const ENTRIES = [
  { line: 1, words: ['ti-ri-po-de', 'a3-ke-u', 'ke-re-si-jo', 'we-ke'], legs: true, count: 2, root: ['ti', 'ri', 'po'], means: 'tripods', dual: 'ti-ri-po-de', key: 0 },
  { line: 1, words: ['ti-ri-po', 'e-me', 'po-de', 'o-wo-we'], legs: true, count: 1, root: ['ti', 'ri', 'po'], means: 'tripod', key: 0 },
  { line: 2, words: ['di-pa', 'me-zo-e', 'qe-to-ro-we'], ears: 4, big: true, count: 1, root: ['qe', 'to', 'ro'], means: 'larger cup, four-eared', key: 2 },
  { line: 2, words: ['di-pa-e', 'me-zo-e', 'ti-ri-o-we-e'], ears: 3, big: true, count: 2, root: ['ti', 'ri'], means: 'larger cups, three-eared', dual: 'di-pa-e', key: 2 },
  { line: 2, words: ['di-pa', 'me-wi-jo', 'qe-to-ro-we'], ears: 4, count: 1, root: ['qe', 'to', 'ro'], means: 'smaller cup, four-eared', key: 2 },
  { line: 3, words: ['di-pa', 'me-wi-jo', 'ti-ri-jo-we'], ears: 3, count: 1, root: ['ti', 'ri'], means: 'smaller cup, three-eared', key: 2 },
  { line: 3, words: ['di-pa', 'me-wi-jo', 'a-no-we'], ears: 0, count: 1, root: ['a', 'no'], means: 'smaller cup, without ears', key: 2 },
];
/** Signs used in these entries, and the nine that carry the test. */
export const TABLET_SIGNS = [...new Set(ENTRIES.flatMap((e) => e.words.flatMap((w) => w.split('-'))))];
export const KEY_SIGNS = [...new Set(ENTRIES.flatMap((e) => e.root))];
/** Take k of the signs (k even) at random and exchange the values within pairs of them, so that each of the k has a wrong value. */
export function garble(k, r) { const map = new Map(TABLET_SIGNS.map((s) => [s, s])), pick = shuffle([...TABLET_SIGNS], r).slice(0, k); pick.forEach((s, i) => map.set(s, pick[i ^ 1])); return map; }
/** Does the word that names the shape still begin with its number word? */
export const fits = (e, map) => e.root.every((s) => map.get(s) === s);
/** Exact chance that all entries fit when k of the signs have wrong values: none of the k may be a key sign. */
export const allFit = (k) => { const N = TABLET_SIGNS.length, K = KEY_SIGNS.length; let p = 1; for (let i = 0; i < k; i++) p *= Math.max(0, N - K - i) / (N - i); return p; };
/** Mean number of entries that fit, exact: an entry with q key signs survives if none of them is among the k. */
export const meanFit = (k) => ENTRIES.reduce((s, e) => { const N = TABLET_SIGNS.length; let p = 1; for (let i = 0; i < k; i++) p *= Math.max(0, N - e.root.length - i) / (N - i); return s + p; }, 0);
/** What the words of an entry say, and what its drawing shows. With numbers: also one or two vessels. */
export const label = (e, numbers) => (e.legs ? 'tripod' : `ears ${e.ears}`) + (numbers ? (e.count === 2 ? ' two' : ' one') : '');
/** Deal the seven descriptions to the seven drawings in all 5040 ways: ways[m] = number of deals with m matches. */
export function deals(numbers) { const L = ENTRIES.map((e) => label(e, numbers)), ways = new Array(8).fill(0), used = new Array(7).fill(false), go = (i, m) => { if (i === 7) { ways[m]++; return; } for (let j = 0; j < 7; j++) if (!used[j]) { used[j] = true; go(i + 1, m + (L[j] === L[i])); used[j] = false; } }; go(0, 0); return ways; }

/* ── 7.11: how loose the spelling rules are ── */
const STOPS = { p: ['p', 'ph', 'b'], t: ['t', 'th'], k: ['k', 'kh', 'g'], q: ['kw', 'khw', 'gw'], d: ['d'], r: ['r', 'l'], z: ['z'], j: ['j'], w: ['w'], m: ['m'], n: ['n'], s: ['s'], '': ['', 'h'] };
/** Sounds that the first consonant of a sign may stand for, and sounds that may be left out after it. A simplification of the rules in Judson 2022. */
export const CODAS = ['', 's', 'n', 'r', 'l'];
export const onsets = (s) => STOPS[cons(s)];
/** Number of sound shapes one spelling allows here: onset choices × an unwritten consonant or none after each vowel. Clusters with borrowed vowels would add more. */
export const shapes = (word) => word.split('-').reduce((p, s) => p * onsets(s).length * CODAS.length, 1);
const uses = POSITIONS.reduce((s, p) => s + p[1], 0);
/** Chance that two signs taken at random from Linear B words are the same (from the signs with 20 uses or more). */
export const SAME = POSITIONS.reduce((s, p) => s + (p[1] / uses) ** 2, 0);
/** Distribution of −ln p over words of n independent signs, p being the chance that a second word drawn in the same way is the same: OF[n][j] is the share of words with −ln p = j·STEP. */
const STEP = 0.01, OF = [Float64Array.of(1)];
const spreadOf = (n) => { while (OF.length <= n) { const from = OF.at(-1), at = POSITIONS.map(([, q]) => [-Math.log(q / uses) / STEP, q / uses]), to = new Float64Array(from.length + Math.ceil(Math.max(...at.map((a) => a[0]))) + 1); for (const [x, p] of at) { const i = Math.floor(x), f = x - i; for (let j = 0; j < from.length; j++) { to[i + j] += from[j] * p * (1 - f); to[i + j + 1] += from[j] * p * f; } } OF.push(to); } return OF[n]; };
/** Chance that a meaningless word of n signs has the same spelling as at least one of D Greek words of that length, if all signs are drawn independently at their usual rates: the mean of 1 − (1 − p)^D over the meaningless words. */
export const luck = (n, D) => spreadOf(n).reduce((s, w, j) => (w ? s - w * Math.expm1(D * Math.log1p(-Math.exp(-j * STEP))) : s), 0);
