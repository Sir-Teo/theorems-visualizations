// Models for LING 8.5, 8.6, 8.13, 8.14 and 8.15: rules and counts run on the words of ch08b.data.shared.js. No drawing here.
import { BRANCHES, ROOTS, HITTITE, WORDS, SAUSSURE, GRIMM, VERNER, MODEL_VERBS, CHANCE } from './ch08b.data.shared.js';

/* ── 8.5 ── */
export const INITIALS = [...new Set(ROOTS.map((r) => r[0]))];
/** Count the first sounds of language l over the roots that begin with k, leaving out root number skip. → [[sound, words], …] most common first. */
export function tally(k, l, skip = -1) {
  const n = new Map(); ROOTS.forEach((r, i) => { const s = i !== skip && r[0] === k && r[3][l] && r[3][l][1]; if (s) n.set(s, (n.get(s) ?? 0) + 1); }); return [...n].sort((a, b) => b[1] - a[1]);
}
/** The sound expected from the other roots: at least two of them must agree and no other sound may be as common. */
export function expected(i, l) { const t = tally(ROOTS[i][0], l, i); return t.length && t[0][1] >= 2 && (t.length === 1 || t[1][1] < t[0][1]) ? t[0][0] : null; }
/** none | loan | other | grade (another form of the same root) | few | same | differs */
export function status(i, l) { const w = ROOTS[i][3][l]; if (!w) return 'none'; if (w[1] === null) return 'loan'; if (w[1] === false) return 'grade'; if (!w[1]) return 'other'; const e = expected(i, l); return e === null ? 'few' : e === w[1] ? 'same' : 'differs'; }
/** For the table: the commonest first sound, its count and the number of inherited words. */
export const outcome = (k, l) => { const t = tally(k, l), n = t.reduce((a, q) => a + q[1], 0); return n ? { top: t[0][0], best: t[0][1], n, tie: t.length > 1 && t[1][1] === t[0][1], all: t } : null; };

/* ── 8.6 ── */
const SON = { r: 'r̥', m: 'am', n: 'a' }, VOW = /^(a|e|i|o|u|ā|ō|ē|A|Ǫ)$/;
/** Run Saussure’s rules on a root: lose the e, then (infix) set na between the last two elements. unit: use the assumed last unit. → { steps, form, ok } */
export function build(r, unit = true) {
  const start = unit || !r.plain ? r.parts : r.plain, at = start.findIndex((q) => /^[eāō]$/.test(q)), reduced = start.filter((_, i) => i !== at), steps = [start, reduced]; let now = reduced;
  if (r.op === 'infix') { now = [...reduced.slice(0, -1), 'n', 'a', reduced.at(-1)]; steps.push(now); }
  const out = []; now.forEach((q, i) => { const last = out.at(-1), next = now[i + 1]; if (q === 'A') { if (last === 'a') out[out.length - 1] = 'ā'; else out.push('a'); } else if (q === 'Ǫ') out.push('o'); else if (SON[q] && i > 0 && last && !VOW.test(last) && next && !VOW.test(next)) out.push(SON[q]); else out.push(q); });
  const form = out.join(''); return { steps, form, ok: form === r.got };
}
export const KINDS = ['h₂', 'h₃', 'h₁', '?', 'none', 'own', 'loan'];
export const written = (k) => ({ n: HITTITE[k].length, h: HITTITE[k].filter((x) => x[3]).length });

/* ── 8.13 ── */
export const LANGS = ['Vedic', 'Greek', 'Latin', 'Gothic', 'Old Irish', 'Armenian', 'Hittite', 'Turkish', 'Hungarian'];
const ROWS = { Vedic: /^[bdgjkptc]h/, Greek: /^[ptc]h/, Armenian: /^.\u030c?ʿ/u, Hungarian: /^(sz|zs|cs|gy|ny|ty|ly)/ };
/** First sound as the spelling of language l shows it (l: number in LANGS). All vowels count as one sound, V. Letters with marks stay apart (Vedic ś, ṣ, s), an aspirate or a Hungarian pair of letters is one sound, and the u and i that Latin and Hittite spelling use for consonants are v and j. */
export function initial(word, l) {
  const w = word.toLowerCase().normalize('NFD').replace(/^[^\p{L}]+/u, ''), lang = LANGS[l]; if (!w) return null; const pair = ROWS[lang]?.exec(w); if (pair) return pair[0].normalize('NFC');
  if (lang === 'Latin' && /^[ui][aeiou]/.test(w) || lang === 'Hittite' && /^[ui]\u032f/.test(w)) return w[0] === 'u' ? 'v' : 'j';
  if (/^r\u0325/.test(w) || (w[0] === 'y' ? !['Vedic', 'Hungarian'].includes(lang) : 'aeiouæœəıøɨɯɑ'.includes(w[0]))) return 'V'; return w.match(/^.\p{M}*/u)[0].normalize('NFC');
}
export function pairs(a, b) { return WORDS.flatMap((w) => { if (!w[a + 1] || !w[b + 1]) return []; const x = initial(w[a + 1], a), y = initial(w[b + 1], b); return x && y ? [{ gloss: w[0], a: w[a + 1], b: w[b + 1], x, y }] : []; }); }
/** Small seeded generator (mulberry32). */
export const rng = (seed) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
/** Number of pairs of meanings that show the same pair of first sounds: Σ v(v−1)/2 over the table. */
export const recurring = (counts) => counts.reduce((s, v) => s + (v * (v - 1)) / 2, 0);
/** Compare the real pairing by meaning with `rounds` random pairings of the same two lists. */
export function chanceTest(a, b, rounds = 2000, seed = 1) {
  const p = pairs(a, b), freq = (f) => { const n = new Map(); p.forEach((q) => n.set(f(q), (n.get(f(q)) ?? 0) + 1)); return [...n].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)); };
  const A = freq((q) => q.x), B = freq((q) => q.y), ia = new Map(A.map((q, i) => [q[0], i])), ib = new Map(B.map((q, i) => [q[0], i])), xs = p.map((q) => ia.get(q.x)), ys = p.map((q) => ib.get(q.y)), w = B.length, cells = new Array(A.length * w).fill(0); xs.forEach((x, i) => { cells[x * w + ys[i]]++; });
  const real = recurring(cells), r = rng(seed), got = [], c = new Uint16Array(cells.length); let one = null;
  for (let k = 0; k < rounds; k++) { for (let i = ys.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = ys[i]; ys[i] = ys[j]; ys[j] = t; } c.fill(0); let s = 0; for (let i = 0; i < xs.length; i++) s += c[xs[i] * w + ys[i]]++; got.push(s); one ??= Array.from(c); }
  const sorted = [...got].sort((x, y) => x - y), above = got.filter((s) => s >= real).length; return { n: p.length, p, rows: A, cols: B, cells, one, real, oneScore: got[0], got: sorted, median: sorted[Math.floor(rounds / 2)], limit: sorted[Math.floor(rounds * 0.95)], above, rounds, chance: (above + 1) / (rounds + 1) };
}

/** Share of 200,000 shuffles that repeat at least as many pairs as the real pairing: the verdict rests on this fixed run, not on the 2,000 shuffles drawn on the page. */
export const LONG = 200000, longRun = (a, b) => CHANCE[a < b ? `${a} ${b}` : `${b} ${a}`] / LONG;

/* ── 8.14 ── */
export const word = (s) => { const m = s.match(/^(.*?)\[(.*?)\](.*)$/); return m ? { pre: m[1], hit: m[2], post: m[3], text: m[1] + m[2] + m[3] } : null; };
/** What each column should show; Gothic h (g) stands in the gap, and Old High German h (g) beside it, as Grimm says on p. 584. */
const WANT = { I: [['f'], ['b', 'v']], II: [['p'], ['f']], III: [['b'], ['p']], IV: [['þ'], ['d']], V: [['t'], ['z']], VI: [['d'], ['t']], VII: [['h', 'g'], ['h', 'g']], VIII: [['k'], ['ch']], IX: [['g'], ['k']] };
/** A line of Grimm’s: three words and, for Gothic (0) and High German (1), true, false or null when he gives none. */
export function line(eq, s) { const w = s.split('|').map((q) => (q === '–' ? null : word(q))); return { w, fit: [0, 1].map((i) => (w[i + 1] ? WANT[eq.n][i].includes(w[i + 1].hit) : null)) }; }
/** place: start, inside, or foot (the two words of the footnote on p. 590). */
export function score(eq, place) { const f = (eq[place] ?? []).flatMap((s) => line(eq, s).fit).filter((q) => q !== null); return { n: f.length, ok: f.filter(Boolean).length, words: (eq[place] ?? []).length }; }

/* ── 8.15 ── */
const V = /[aeiouāīūēōṛ]/, clean = (s) => s.normalize('NFD');
/** Is the vowel straight before the marked consonant accented? first: put the accent on the first vowel instead, as in later Germanic. */
export function accentBefore(sk, first = false) {
  const pre = clean(sk.split('|')[0]); let vowels = 0, hot = false; for (let i = 0; i < pre.length; i++) { let j = i + 1; while (j < pre.length && /\p{M}/u.test(pre[j])) j++; const c = pre.slice(i, j).normalize('NFC'); if (V.test(c.normalize('NFD')[0]) || /^r̥|^ṛ/.test(c)) { vowels++; hot = first ? vowels === 1 : c.normalize('NFD').includes('\u0301'); } i = j - 1; } return hot;
}
export const voiced = (gm) => /[dgbz]/.test(gm.split('|')[1]);
/** Verner’s rule: voiceless after the accent, voiced elsewhere. */
export const predicted = (sk, first) => !accentBefore(sk, first);
export const EQUATIONS = VERNER.map(([sk, gm, gloss, own]) => ({ sk, gm, gloss, own: own === 1, noted: own === 2, accent: accentBefore(sk), voiced: voiced(gm), ok: voiced(gm) === predicted(sk), okFirst: voiced(gm) === predicted(sk, true) }));
export const CAUSES = { ending: 2, length: 3, doubling: 4, accent: 5 };
/** Group the twelve forms by one feature. wrong: the fewest forms that any rule using only this feature must get wrong. */
export function groups(cause) { const g = new Map(); MODEL_VERBS.forEach(([, f]) => f.forEach((q) => { const k = q[CAUSES[cause]], c = g.get(k) ?? [0, 0]; c[q[1]]++; g.set(k, c); })); const rows = [...g]; return { rows, wrong: rows.reduce((s, [, c]) => s + Math.min(...c), 0) }; }
export { BRANCHES, SAUSSURE, GRIMM };
/** The forms in one cell of VERBS: 'slôh|l;slôg|d|a' → [{ form, sound, mark, off }]. mark: '' | a (by analogy) | u (not found); off: the sound is not the one the rule asks for in column j. */
export const cellForms = (s, j) => s.split(';').map((q) => { const [form, sound = '–', mark = ''] = q.split('|'); return { form, sound, mark, off: form !== '0' && sound !== '–' && (sound === 'd') !== j > 1 }; });
/** Attested forms with a consonant to judge: { n, ok, ana } (ana: forms that Verner marks as made by analogy). */
export function verbScore(verb) { const f = Object.values(verb.rows).flatMap((r) => r.flatMap((s, j) => cellForms(s, j))).filter((c) => c.form !== '0' && c.sound !== '–' && c.mark !== 'u'); return { n: f.length, ok: f.filter((c) => !c.off).length, ana: f.filter((c) => c.mark === 'a').length }; }
