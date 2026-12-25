// Models for LIT 1.11–1.13: riddles that narrow a field, surprise after repeated reading, sorted evidence, counts of voices.
import { ACTIONS, CARDS, CLAIMS, PEOPLE, PIECES, RIDDLES, VOICES } from './ch01d.data.shared.js';

export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const wordsIn = (t) => (t.replace(/[—…]/g, ' ').match(/[\p{L}\d][\p{L}\d’-]*/gu) ?? []).length;

/* ── 1.11 ── */
export const ALL = Object.keys(ACTIONS);
/** Which lines are said. seen: 0–3 things seen; then purpose, custom, name. Returns the stops [{words, left}] and what still fits. */
export function riddle(k, { seen = 0, purpose = false, custom = false, name = false } = {}) {
  const r = RIDDLES[k], said = r.lines.map((_, i) => (i < 3 ? i < seen : i === 3 ? purpose : custom)); let left = ALL, words = 0; const stops = [{ words, left: left.length }];
  r.lines.forEach((l, i) => { if (!said[i]) return; left = left.filter((a) => l.fits.includes(a)); words += wordsIn(l.text); stops.push({ words, left: left.length }); });
  if (name) { left = [r.is]; words += wordsIn(ACTIONS[r.is]); stops.push({ words, left: 1 }); }
  return { is: r.is, said, left, words, stops };
}
/** Laplace’s rule: after h high and p plain poems, the chance expected for the next style, and its surprise in bits. */
export function surprise(h, p) { const n = h + p + 2, high = (h + 1) / n, plain = (p + 1) / n; return { high: { chance: high, bits: -Math.log2(high) }, plain: { chance: plain, bits: -Math.log2(plain) } }; }
export const isMarks = (d) => Array.isArray(d) && d.length === PIECES.length && d.every((m) => typeof m === 'string' && /^n?p?c?$/.test(m));
export const agreed = (marks) => marks.filter((m, i) => m === PIECES[i].marks).length;

/* ── 1.12 ── */
export const PLACES = ['int', 'ext', 'mid', 'none'];
export const OURS = CARDS.map((c) => c.place);
export const isPlaces = (d) => Array.isArray(d) && d.length === CARDS.length && d.every((x) => x === '?' || PLACES.includes(x));
/** A claim stands while at least one of its cards is admitted; the claim about worth also needs the step from plan to worth. */
export function standing(places, admit, step) {
  return CLAIMS.map((c) => { const legs = c.legs.map((id) => { const i = CARDS.findIndex((q) => q.id === id); return { i, on: places[i] !== '?' && admit.includes(places[i]) }; }), on = legs.filter((l) => l.on).length; return { ...c, legs, on, stands: on > 0 && (c.about !== 'worth' || step), needsStep: c.about === 'worth' && on > 0 && !step }; });
}

/* ── 1.13 ── */
export const FILTERS = { all: () => true, plain: (x) => !x.named, small: (x) => x.words <= 20 };
export function voices(filter = 'all') {
  const rows = VOICES.filter(FILTERS[filter]), by = {};
  for (const g of ['africa', 'out', 'home', 'marlow']) { const a = rows.filter((x) => x.group === g); by[g] = { voices: a.length, named: a.filter((x) => x.named).length, words: sum(a.map((x) => x.words)), most: Math.max(0, ...a.map((x) => x.words)) }; }
  return { rows, by, words: sum(rows.map((x) => x.words)) };
}
export const isAnswers = (d) => Array.isArray(d) && d.length === PEOPLE.length && d.every((a) => Array.isArray(a) && a.length === 3 && a.every((x) => x === null || x === 0 || x === 1 || x === 2));
/** How many people of a group have a yes, and how many are answered, for one question. */
export function tally(answers, group, q) { const a = answers.filter((_, i) => (group === 'europe' ? PEOPLE[i].group !== 'africa' : PEOPLE[i].group === group)).map((x) => x[q]); return { yes: a.filter((x) => x === 1).length, open: a.filter((x) => x === 2).length, done: a.filter((x) => x !== null).length, of: a.length }; }
