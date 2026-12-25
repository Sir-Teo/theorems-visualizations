// Models for LIT 1.5–1.8: matching words, one weight for the poet’s intention, four questions to a scene, agreement of readers.
import { N_LINES, LINES_WITH, FOUND, TEMPEST, RICHARDS } from './ch01b.data.shared.js';

export const sum = (a) => a.reduce((s, x) => s + x, 0);
export const words = (s) => (s.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:['-][a-z]+)*/g) ?? []);

/* ── 1.5: score of a page = sum over the shared words of (1 − z) + z·log10(N/n) ── */
export const ELIOT = { dante: 'I had not thought death had undone so many', barge: 'The Chair she sat in, like a burnished throne', pearls: 'Those are pearls that were his eyes' };
export const SOURCE = { dante: 'That ever Death so many had undone.', barge: 'The barge she sat in, like a burnished throne,', pearls: 'Those are pearls that were his eyes:' };
export const rarity = (w) => Math.log10(N_LINES / LINES_WITH[w]);
export const weigh = (w, z) => 1 - z + z * rarity(w);
export const shared = (key, line) => { const has = new Set(words(line)); return [...new Set(words(ELIOT[key]))].filter((w) => has.has(w)); };
/** The five best pages for weight z. Ties in the score are put in order by the rarity of the shared words. */
export function search(key, z, without = null) {
  const all = FOUND[key].filter(([file]) => file !== without).map(([file, line]) => { const hit = shared(key, line); return { file, line, hit, score: sum(hit.map((w) => weigh(w, z))), rare: sum(hit.map(rarity)), source: line === SOURCE[key] }; });
  return all.sort((a, b) => (Math.abs(a.score - b.score) > 1e-9 ? b.score - a.score : b.rare - a.rare)).slice(0, 5);
}

/* ── 1.6: one weight w for all evidence, move ≈ w·evidence ── */
/** answers: [[evidence, move] | null, …]. Least squares through the origin. */
export function weightOf(answers) {
  const a = answers.map((p, i) => p && { i, e: p[0], m: p[1] }).filter(Boolean), ee = sum(a.map((p) => p.e * p.e));
  if (!a.length) return { n: 0, w: null, worst: null, miss: 0 };
  const w = ee ? sum(a.map((p) => p.e * p.m)) / ee : null, off = a.map((p) => ({ i: p.i, d: p.m - (w ?? 0) * p.e }));
  const worst = off.reduce((x, y) => (Math.abs(y.d) > Math.abs(x.d) + 1e-9 ? y : x)); return { n: a.length, w, worst: worst.i, miss: Math.abs(worst.d), sign: Math.sign(worst.d) };
}
/** The poem as printed in a year; [text, mark]: mark 'v' = differs from 1807, 'n' = new stanza. */
const POEM = ['I wandered lonely as a cloud', 'That floats on high o’er vales and hills,', 'When all at once I saw a crowd,', ['A host, of dancing daffodils;', 'A host, of golden daffodils;'], ['Along the Lake, beneath the trees,', 'Beside the lake, beneath the trees,'], ['Ten thousand dancing in the breeze.', 'Fluttering and dancing in the breeze.'], '', '+Continuous as the stars that shine', '+And twinkle on the milky way,', '+They stretched in never-ending line', '+Along the margin of a bay:', '+Ten thousand saw I at a glance,', '+Tossing their heads in sprightly dance.', '+', 'The waves beside them danced; but they', 'Out-did the sparkling waves in glee:', { t: 'A poet could not but be gay,', u: 'A poet could not be but gay,' }, ['In such a laughing company:', 'In such a jocund company:'], 'I gazed—and gazed—but little thought', 'What wealth the show to me had brought:', '', 'For oft, when on my couch I lie', 'In vacant or in pensive mood,', 'They flash upon that inward eye', 'Which is the bliss of solitude;', 'And then my heart with pleasure fills,', 'And dances with the daffodils.'];
export function poemIn(year) {
  const late = year >= 1815, odd = year >= 1836 && year < 1840;
  return POEM.flatMap((l) => (Array.isArray(l) ? [[l[late ? 1 : 0], late ? 'v' : '']] : typeof l === 'object' ? [[odd ? l.u : l.t, odd ? 'v' : '']] : l[0] === '+' ? (late ? [[l.slice(1), 'n']] : []) : [[l, '']]));
}

/* ── 1.7: which lines hold evidence for a question ── */
export const LAMPS = {
  made: { name: 'how is it made?', color: 'red', list: [] },
  own: { name: 'who owns the island?', color: 'orange', list: ['mine', 'own', "island's", 'island', 'isle', 'king', 'subjects', 'takest', 'keep'] },
  woman: { name: 'who is a woman here?', color: 'purple', list: ['mother', 'dam', 'sycorax', 'child', 'peopled', 'hag-seed'] },
  work: { name: 'who works?', color: 'teal', list: ['slave', 'fire', 'wood', 'fuel', 'serves', 'offices', 'business', 'work', 'teach', 'taught', 'pains', 'profit', 'command'] },
};
export const LAMP_KEYS = Object.keys(LAMPS);
/** The speech “Abhorred slave” in rows of TEMPEST. */
export const DISPUTED = (() => { const a = TEMPEST.findIndex((r) => r[2] === 'Abhorred slave,'), b = TEMPEST.findIndex((r) => r[2].startsWith('Who hadst deserved')); return [a, b]; })();
export const speaker = (i, folio) => (i >= DISPUTED[0] && i <= DISPUTED[1] ? (folio ? 'Mir' : 'Pros') : TEMPEST[i][1]);
/** Lines of verse: number and the rows that make it up. */
export const LINES = [...new Set(TEMPEST.map((r) => r[0]))].map((n) => ({ n, rows: TEMPEST.map((r, i) => i).filter((i) => TEMPEST[i][0] === n) }));
export const hits = (lamp, i) => words(TEMPEST[i][2]).filter((w) => LAMPS[lamp].list.includes(w));
/** Does the rule of the lamp mark this line? */
export function ruled(lamp, line, folio) {
  if (lamp === 'made') return line.rows.length > 1;
  return line.rows.some((i) => hits(lamp, i).length > 0 || (lamp === 'woman' && speaker(i, folio) === 'Mir'));
}
/** flips: Set of “lamp:number” that the reader has changed. */
export const lit = (lamp, line, folio, flips) => ruled(lamp, line, folio) !== flips.has(`${lamp}:${line.n}`);
export const wordsIn = (s) => s.split(/\s+/).filter(Boolean).length;
export function shares(folio) { const out = { Pros: 0, Cal: 0, Mir: 0, Ari: 0 }; TEMPEST.forEach((r, i) => { out[speaker(i, folio)] += wordsIn(r[2]); }); return out; }
/** Act I scene 2, counted in the Folger text (which follows the Folio): words by speaker, of 4,110. */
export const SCENE = { total: 4110, folio: { Pros: 2356, Mir: 628, Ari: 558, Cal: 234 }, moved: { Pros: 2452, Mir: 532, Ari: 558, Cal: 234 } };

/* ── 1.8: agreement of readers ── */
export const agree = (p) => sum(p.map((x) => x * x));
/** Very many readers of each poem; rows of shares, each poem with equal weight. */
export function kappaRows(rows) { const po = sum(rows.map(agree)) / rows.length, pool = rows[0].map((_, k) => sum(rows.map((r) => r[k])) / rows.length), pe = agree(pool); return { po, pe, pool, kappa: (po - pe) / (1 - pe) }; }
export const SHARES = RICHARDS.map((r) => r.slice(2).map((x) => x / 100));
/** Verdict counts per poem of a class of n readers → Fleiss’s kappa. */
export function fleiss(counts, n) { const po = sum(counts.map((c) => (sum(c.map((x) => x * x)) - n) / (n * (n - 1)))) / counts.length, pool = [0, 1, 2].map((k) => sum(counts.map((c) => c[k])) / (n * counts.length)), pe = agree(pool); return { po, pe, pool, kappa: pe > 1 - 1e-12 ? null : (po - pe) / (1 - pe) }; }
/** Shares of the three verdicts when a share u dislikes: the rest is split as in Richards’s table (385 : 155). */
export const mood = (u) => { const r = 1 - u; return [(r * 385) / 540, u, (r * 155) / 540]; };
/** An invented class. Each poem has one shared verdict, drawn from p; a reader takes it with probability s and otherwise draws one from p. */
export function classOf(r, { n, poems, s, p }) { const draw = () => { const x = r(); return x < p[0] ? 0 : x < p[0] + p[1] ? 1 : 2; }, grid = [], counts = []; for (let i = 0; i < poems; i++) { const t = draw(), row = [], c = [0, 0, 0]; for (let j = 0; j < n; j++) { const v = r() < s ? t : draw(); row.push(v); c[v]++; } grid.push(row); counts.push(c); } return { grid, counts, ...fleiss(counts, n) }; }
export const expectedAgreement = (s, p) => s * s + (1 - s * s) * agree(p);
/** Beta distribution on 0–100 with a given mean and SD. */
export const betaOf = (mean, sd) => { const m = mean / 100, k = (m * (1 - m)) / (sd / 100) ** 2 - 1; return [m * k, (1 - m) * k]; };
