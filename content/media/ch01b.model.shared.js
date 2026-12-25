// Models for MEDIA 1.5–1.8. Plain functions, tested in tests/wave-media1b.test.mjs.
import { ROLLS } from './ch01b.data.shared.js';

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ── 1.5 Drums ── */
/** Words and phrases: glosses from Finnegan 2012 after Carrington; the beats are invented. L low, H high. */
export const WORDS = [
  { id: 'manioc', bare: 'LH', food: true, phrase: 'the manioc which remains in the fallow ground', stock: 'LHLLHLHHLLHL' },
  { id: 'plantain', bare: 'LH', food: true, phrase: 'plantain to be propped up', stock: 'LHHLLHHL' },
  { id: 'above', bare: 'LH' }, { id: 'forest', bare: 'LH' },
  { id: 'moon', bare: 'HH', phrase: 'the moon looks down at the earth', stock: 'HHLHLLHLL' },
  { id: 'rain', bare: 'LL', phrase: 'the bad spirit son of spitting cobra and sunshine', stock: 'LLHLHHLLLHLHH' },
  { id: 'money', bare: 'HL', phrase: 'the pieces of metal which arrange palavers', stock: 'HLLHHLHLLLH' },
  { id: 'war', bare: 'HL', phrase: 'war watches for opportunities', stock: 'HLHHLLHL' },
];
export const beatsOf = (w, form) => (form === 'stock' ? w.stock ?? w.bare : form === 'thrice' ? w.bare.repeat(3) : w.bare);
/** Beats at the start on which two messages agree. */
export const common = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };

export const MAXB = 24, MAXV = 1024;
const RAW = (() => { const r = rng(11), t = new Float64Array(MAXV * MAXB), g = new Uint8Array(MAXV * MAXB); for (let i = 0; i < t.length; i++) { t[i] = r(); g[i] = Math.floor(4 * r()); } return { t, g }; })();
/** Beat b of meaning w: 0 low, 1 high, plus 2 × the class of the pause when rhythm is used. */
export const symbol = (w, b, low, rhythm) => (RAW.t[w * MAXB + b] < low ? 0 : 1) + (rhythm ? 2 * RAW.g[w * MAXB + b] : 0);
/** For each meaning: the number of beats after which it no longer fits what was drummed (MAXB + 1 = still fits after all). */
export function dropOut(target, V, low, rhythm) { const o = new Uint8Array(V); for (let w = 0; w < V; w++) { let b = 0; while (b < MAXB && symbol(w, b, low, rhythm) === symbol(target, b, low, rhythm)) b++; o[w] = b + 1; } return o; }
export const agree = (low, rhythm) => (low * low + (1 - low) * (1 - low)) / (rhythm ? 4 : 1);
/** Mean number of other meanings with the same first n beats, random phrases. */
export const rivals = (V, n, low, rhythm) => (V - 1) * agree(low, rhythm) ** n;

const binom = (n, p) => { const o = new Float64Array(n + 1); o[0] = 1; for (let i = 0; i < n; i++) for (let j = i + 1; j >= 0; j--) o[j] = o[j] * (1 - p) + (j ? o[j - 1] * p : 0); return o; };
/** One right phrase, V − 1 rivals: chance to name the right one if each rival is farther with chance a and equally far with chance b (ties by lot). */
export const pick = (a, b, V) => (V * b < 1e-10 * a ? a ** (V - 1) : ((a + b) ** V - a ** V) / (V * b));
/** Chance that a best-possible listener names the meaning: N beats, all new, equal tones, each misheard with chance e. */
export function newBeats(N, e, V) { const own = binom(N, e), riv = binom(N, 0.5); let below = 0, s = 0; for (let d = 0; d <= N; d++) { s += own[d] * pick(Math.max(0, 1 - below - riv[d]), riv[d], V); below += riv[d]; } return Math.min(1, s); }
/** The same for a phrase of n beats drummed k times. Returns e ↦ chance; the table over error patterns is built once. */
export function repeated(n, k, V) {
  const rows = [], W = n * k, fact = [1]; for (let i = 1; i <= n; i++) fact[i] = fact[i - 1] * i;
  // c[m] = number of beats that are misheard m times out of k; a rival that differs in such a beat gains 2m − k agreements. d: chances of the rival's lead.
  const add = (d, g) => { const z = new Float64Array(2 * W + 1); for (let x = 0; x <= 2 * W; x++) if (d[x]) { z[x] += d[x] / 2; z[x + g] += d[x] / 2; } return z; };
  const rec = (m, left, c, d) => { if (m === k) { c[k] = left; for (let t = 0; t < left; t++) d = add(d, -k); let far = 0, mult = fact[n]; c.forEach((q) => { mult /= fact[q]; }); for (let x = W + 1; x <= 2 * W; x++) far += d[x]; rows.push([mult, c.reduce((s, q, j) => s + q * j, 0), pick(far, d[W], V), c.slice()]); return; } for (let q = 0; q <= left; q++) { c[m] = q; rec(m + 1, left - q, c, d); d = add(d, k - 2 * m); } };
  const start = new Float64Array(2 * W + 1); start[W] = 1; rec(0, n, new Array(k + 1).fill(0), start); const ck = [1]; for (let j = 1; j <= k; j++) ck[j] = (ck[j - 1] * (k - j + 1)) / j;
  return (e) => { let s = 0; for (const [mult, bad, g, c] of rows) { let p = mult * e ** bad * (1 - e) ** (W - bad); for (let j = 1; j < k; j++) if (c[j]) p *= ck[j] ** c[j]; s += p * g; } return Math.min(1, s); };
}

/* ── 1.6 Surfaces ── */
export const YEARS = 1000, CAP = 60;
/** life: mean years in use before loss; keeps: share of lost pieces that the ground keeps until now (%). Only the life of palm leaf has a source (100–200 years). */
export const SURFACES = {
  clay: { name: 'clay tablet', place: 'Nineveh', life: 60, keeps: 60 },
  bamboo: { name: 'bamboo slip', place: 'Changsha', life: 60, keeps: 10 },
  palm: { name: 'palm leaf', place: 'Madurai', life: 150, keeps: 0 },
  birch: { name: 'birch bark', place: 'Novgorod', life: 20, keeps: 50 },
  parchment: { name: 'parchment', place: 'Novgorod', life: 300, keeps: 10 },
};
/** copies: new copies made from one copy during its mean life. All three are ours. */
export const JOBS = { tax: { name: 'tax list', copies: 0.2 }, letter: { name: 'letter', copies: 0 }, holy: { name: 'holy text', copies: 2 } };
/** Exact chance that nothing is known after `years`: no copy in use and none kept and dug up (chance g for each lost piece).
 *  One copy at the start, at most CAP at a time, copying stops at year `stop`. Backward equation, implicit steps (trapezium). */
export function unknown({ life, copies, g, stop = YEARS, years = YEARS }) {
  const K = CAP, mu = 1 / life; let u = new Float64Array(K + 1); u[0] = 1; const c = new Float64Array(K + 1), d = new Float64Array(K + 1);
  const run = (span, la) => { if (span <= 0) return; const h0 = Math.min(2.5, life / 8), n = Math.max(1, Math.ceil(span / h0));
    const go = (h, th) => { // (1 − th h A) u' = (1 + (1 − th) h A) u
      const v = new Float64Array(K + 1); v[0] = 1; const f = (1 - th) * h, q = th * h; for (let i = 1; i <= K; i++) { const b = i < K ? i * la : 0, m = i * mu; v[i] = u[i] + f * ((b ? b * u[i + 1] : 0) + m * (1 - g) * u[i - 1] - (b + m) * u[i]); }
      c[0] = 0; d[0] = 1; for (let i = 1; i <= K; i++) { const b = i < K ? i * la : 0, m = i * mu, lo = -q * m * (1 - g), den = 1 + q * (b + m) - lo * c[i - 1]; c[i] = (-q * b) / den; d[i] = (v[i] - lo * d[i - 1]) / den; }
      const w = new Float64Array(K + 1); w[K] = d[K]; for (let i = K - 1; i >= 0; i--) w[i] = d[i] - c[i] * w[i + 1]; u = w; };
    const h = span / n; for (let i = 0; i < 4; i++) go(h / 4, 1); for (let i = 1; i < n; i++) go(h, 0.5); };
  run(years - Math.min(stop, years), 0); run(Math.min(stop, years), copies * mu); return clamp(u[1], 0, 1);
}
/** Chances after 1,000 years: this object, the text in copies, the text at all. keeps, dug in per cent. */
export function fate({ life, copies, keeps, dug, stop = YEARS }) { const g = (keeps * dug) / 1e4, here = Math.exp(-YEARS / life); return { g, inUse: here, object: here + (1 - here) * g, copies: 1 - unknown({ life, copies, g: 0, stop }), known: 1 - unknown({ life, copies, g, stop }) }; }
/** One text run by chance: steps [year, copies in use], end of the first copy, years at which a later find was lost. */
export function oneText({ life, copies, keeps, dug, stop = YEARS }, r) {
  const g = (keeps * dug) / 1e4, mu = 1 / life, path = [[0, 1]], finds = []; let t = 0, n = 1, first = null;
  while (n > 0) { const la = t < stop && n < CAP ? copies * mu : 0, rate = n * (la + mu); let next = t - Math.log(1 - r()) / rate; if (t < stop && next > stop && stop < YEARS) { t = stop; continue; } if (next >= YEARS) break; t = next; if (r() * (la + mu) < la) n++; else { if (first === null && r() * n < 1) first = t; n--; if (r() < g) finds.push(t); } path.push([t, n]); }
  path.push([YEARS, n]); return { path, n, first, finds };
}
export const BARK = { finds: 1237, novgorod: 678, all: 762 };
/** Sheets that must have been thrown away if a share k was kept and a share d of the ground was dug (both in %). */
export const written = (k, d) => (BARK.finds * 1e4) / (k * d);

/* ── 1.7 Roll and codex ── */
export const OPENINGS = 63;
export function passages(seed) { const r = rng(1000 + seed); return Array.from({ length: 5 }, () => 1 + Math.floor(OPENINGS * r())); }
/** Openings tried by halving in the range lo … hi until `x` is open. */
export function halving(x, lo = 1, hi = OPENINGS) { const tries = []; while (lo <= hi) { const m = (lo + hi) >> 1; tries.push([m, lo, hi]); if (m === x) return tries; if (m < x) lo = m + 1; else hi = m - 1; } return tries; }
export const place = (x, L) => ((x - 0.5) / OPENINGS) * L;
/** Way of the roll (a list of places in metres) and the openings of the codex, passage by passage. */
export function race({ list, L, task, order, back }) {
  if (task === 'through') { const way = [0, L]; if (back) way.push(0); return { goals: [], way, metres: back ? 2 * L : L, tries: [], openings: OPENINGS }; }
  const goals = task === 'sorted' ? list.toSorted((a, b) => a - b) : list, way = [0], tries = []; let prev = 0;
  goals.forEach((x) => { if (!order && task === 'asked' && prev) way.push(0); way.push(place(x, L));
    if (order) tries.push(prev && x === prev ? [] : halving(x, task === 'sorted' ? prev + 1 : 1));
    else { const from = task === 'sorted' ? prev : 0; tries.push(Array.from({ length: x - from }, (_, i) => [from + 1 + i, from + 1, OPENINGS])); }
    prev = x; });
  if (back) way.push(0); let metres = 0; for (let i = 1; i < way.length; i++) metres += Math.abs(way[i] - way[i - 1]);
  return { goals, way, metres, tries, openings: tries.reduce((s, t) => s + t.length, 0) };
}
/** Means over random passages (exact for the roll with places spread evenly; openings by 4,000 fixed draws). */
export const meanMetres = ({ L, task, order, back }) => task === 'through' ? (back ? 2 * L : L) : task === 'sorted' ? (back ? 5 / 3 : 5 / 6) * L : (order ? 11 / 6 : 9 / 2) * L + (back ? L / 2 : 0);
export function meanOpenings(o) { if (o.task === 'through') return OPENINGS; let s = 0; for (let i = 0; i < 4000; i++) s += race({ ...o, L: 1, list: passages(i + 1) }).openings; return s / 4000; }
/** The reader's own hunt: both books looked at in the same places. */
export function hunt(target, tries, L) { let at = 0, metres = 0, lo = 1, hi = OPENINGS; tries.forEach((x) => { const p = place(x, L); metres += Math.abs(p - at); at = p; if (x < target) lo = Math.max(lo, x + 1); else if (x > target) hi = Math.min(hi, x - 1); else lo = hi = x; }); return { metres, openings: tries.length, lo, hi, found: tries.at(-1) === target }; }
/** Price of the codex if the roll costs 100. All in per cent. front: written share of the roll's front; page: written share of the codex pages; mat: material's share of the price of a roll; extra: work of planning and sewing. */
export function price({ front, page, mat, extra }) { const need = front / (2 * page); return { need, saved: mat * (1 - need), material: mat * need, writing: 100 - mat, total: 100 - mat + extra + mat * need }; }
const at = (c) => ROLLS.century.indexOf(c);
export const codexShare = (c) => ROLLS.codices[at(c)] / (ROLLS.codices[at(c)] + ROLLS.rolls[at(c)]);
/** Christian share of all books. The chart was not read for the 2nd century: there we take the Christian codices alone. */
export const christian = (c) => ROLLS.christianBooks[c] ?? ROLLS.christianCodices[c] * codexShare(c);
export const predict = (c, a, b) => a * christian(c) + b * (1 - christian(c));
export const othersNeeded = (c, a) => (codexShare(c) - a * christian(c)) / (1 - christian(c));

/* ── 1.8 Certificates ── */
/** Invented people and invented certificates. */
export const PEOPLE = [['the author', 1080, 1156], ['Umar', 1115, 1190], ['Zaynab', 1140, 1228], ['Ali', 1150, 1221], ['Hasan', 1160, 1212], ['Khalid', 1188, 1251], ['Yusuf', 1190, 1270], ['Maryam', 1209, 1292], ['Salma', 1230, 1300], ['Dawud', 1250, 1310], ['Ahmad', 1279, 1352], ['Layla', 1338, 1400]].map(([name, born, died]) => ({ name, born, died }));
const P = Object.fromEntries(PEOPLE.map((p, i) => [p.name, i]));
export const CERTS = [[1150, 'the author', ['Umar', 'Zaynab']], [1172, 'Umar', ['Ali', 'Hasan']], [1205, 'Ali', ['Khalid', 'Yusuf']], [1215, 'Zaynab', ['Maryam']], [1240, 'Khalid', ['Salma']], [1265, 'Yusuf', ['Dawud']], [1286, 'Maryam', ['Ahmad']], [1345, 'Ahmad', ['Layla']]].map(([year, t, l]) => ({ year, t: P[t], l: l.map((x) => P[x]) }));
/** The copying slip of the puzzle: certificate 3 is dated 1225 instead of 1205. */
export const SLIP = { i: 2, year: 1225 };
/** Read the certificates in order of date. Every link: 'dead' teacher, 'unborn' or 'gone' pupil, 'hangs' (teacher holds no licence yet), 'ok'. */
export function readChain(certs) {
  const from = PEOPLE.map(() => null); from[0] = { year: -Infinity, by: null, cert: null };
  const links = certs.map((c, i) => ({ ...c, i })).filter((c) => !c.lost).toSorted((a, b) => a.year - b.year || a.i - b.i).flatMap((c) => c.l.map((s) => { const T = PEOPLE[c.t], S = PEOPLE[s]; const state = c.year > T.died ? 'dead' : c.year < T.born ? 'early' : c.year < S.born ? 'unborn' : c.year > S.died ? 'gone' : from[c.t] && from[c.t].year < c.year ? 'ok' : 'hangs'; if (state === 'ok' && !from[s]) from[s] = { year: c.year, by: c.t, cert: c.i }; return { cert: c.i, year: c.year, t: c.t, s, state, tAge: c.year - T.born, sAge: c.year - S.born }; }));
  return { from, links };
}
export function chainTo(from, s) { const o = []; if (!from[s]) return null; while (s !== null) { o.unshift(s); s = from[s].by; } return o; }

export const MONTHS = ['Muharram', 'Safar', 'Rabi I', 'Rabi II', 'Jumada I', 'Jumada II', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu l-Qada', 'Dhu l-Hijja'], DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const leap = (y) => (11 * y + 14) % 30 < 11;
export const monthLength = (y, m) => (m === 12 ? (leap(y) ? 30 : 29) : m % 2 ? 30 : 29);
/** Julian day number (noon) of a date of the tabular Islamic calendar, civil epoch. */
export const jdn = (y, m, d) => d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439;
export const weekdayOf = (J) => J % 7; // 0 = Monday
/** Julian-calendar date of a Julian day number (certificates here are before 1582). */
export function julian(J) { const c = J + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor((1461 * d) / 4), m = Math.floor((5 * e + 2) / 153); return { day: e - Math.floor((153 * m + 2) / 5) + 1, month: m + 3 - 12 * Math.floor(m / 10), year: d - 4800 + Math.floor(m / 10) }; }
/** Weekday written minus weekday of the table, from −3 to 3. */
export const offBy = (w, y, m, d) => ((((w - weekdayOf(jdn(y, m, d)) + 3) % 7) + 7) % 7) - 3;
/** Teachers and pupils needed to bridge `span` years if a link lasts `years`. */
export const linksFor = (span, years) => Math.ceil(span / years);
