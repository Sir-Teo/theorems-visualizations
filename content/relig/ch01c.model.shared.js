// Models for Religions and Worldviews 1.8 to 1.10. No drawing here.
import { FAMILIES, LISTS, OTHER, ROWS, TEXTS, VOICES, WORDS } from './ch01c.data.shared.js';

/* ── 1.8 ── */
/** How many of the lists in ids name each row. */
export const named = (ids) => ROWS.map((r) => ids.filter((l) => r.in.includes(l)).length);
/** Likeness of two sets given as arrays of booleans: shared entries over entries in either (1 for two empty sets). */
export function likeness(a, b) { let both = 0, either = 0; a.forEach((x, i) => { if (x && b[i]) both++; if (x || b[i]) either++; }); return { both, either, value: either ? both / either : 1 }; }
export const asSet = (id) => ROWS.map((r) => r.in.includes(id));
/** Lists closest to the reader’s own; every tie is returned. */
export function closest(mine) { const all = LISTS.map((l) => ({ l, ...likeness(mine, asSet(l.id)) })), top = all.reduce((m, x) => (x.both * m.either > m.both * x.either ? x : m)); return all.filter((x) => x.both * top.either === top.both * x.either); }
/** Who stays under a rule. 'people': at least t million; 'reach': at least t % of one world region; 'book': a sacred book by Müller’s count. null: no figure to judge by. */
export function stays(row, rule, t) { if (rule === 'book') return !!row.book; if (rule === 'people') return row.people >= t ? true : row.own || (row.other && t > OTHER.people) ? false : null; return row.reach ? row.reach[0] >= t : null; }
export const FIVE = ['chr', 'isl', 'hin', 'bud', 'jew'];
const people = FIVE.map((id) => ROWS.find((r) => r.id === id).people), allPeople = people.reduce((a, b) => a + b, 0), words = FIVE.map((id) => WORDS[id]);
export const FIVE_WORDS = words.reduce((a, b) => a + b, 0);
/** Words for each of the five if a share m of the space follows the number of followers and the rest is shared equally. */
export const planned = (m) => people.map((p) => FIVE_WORDS * ((1 - m) / 5 + (m * p) / allPeople));
/** Words that would have to move from one chapter to another to turn the book into the plan. */
export const moved = (m) => planned(m).reduce((s, x, i) => s + Math.abs(x - words[i]), 0) / 2;

/* ── 1.9 ── */
/** Is a passage covered? part: 0 none, 1 to 4, null not coded; power: 0 nobody, 1 authority accepted, 2 command or penalty. lens: 0 the five parts, 1 with the pages on authority, 2 with power as a part of its own. any: one of the five parts is enough, whatever power is in the passage. */
export function covered(part, power, lens, any = false) { if (part == null || power == null) return null; if (any && part > 0) return true; if (power > lens) return false; return part > 0 || (power > 0 && power <= lens); }
/** Uses of the power and inner words of a text, one family left out (−1: none), per 1,000 words, and the share of power words among both. */
export function profile(t, out = -1) { const sum = (a, k) => a.reduce((s, x, i) => s + (i + k === out ? 0 : x), 0), p = sum(t.power, 0), q = sum(t.inner, 6); return { p, q, x: (1000 * p) / t.n, y: (1000 * q) / t.n, share: p / (p + q) }; }
export function spread(t) { const all = FAMILIES.map((_, i) => profile(t, i).share); return [Math.min(...all), Math.max(...all)]; }
export const TEXT = Object.fromEntries(TEXTS.map((t) => [t.id, t]));

/* ── 1.10 ── */
/** Answer of one voice to one step: 1 yes, −1 no, 0 not said. What is allowed higher up is allowed below; what is refused lower down is refused above. */
export const answer = ([yes, no], step) => (yes >= step ? 1 : no && no <= step ? -1 : 0);
/** Test “all / most / some Christians say that pictures may (side 1) or may not (side −1) …” on the voices in ids. */
export function test(ids, marks, step, side, how) {
  const a = ids.map((i) => answer(marks[i], step)), agree = ids.filter((_, k) => a[k] === side), against = ids.filter((_, k) => a[k] === -side), silent = ids.filter((_, k) => !a[k]);
  const holds = !ids.length ? null : how === 'all' ? agree.length === ids.length : how === 'most' ? 2 * agree.length > ids.length : agree.length > 0;
  return { agree, against, silent, holds };
}
export const inside = (from, to, area) => VOICES.map((_, i) => i).filter((i) => i >= from && i <= to && (area === 'any' || VOICES[i].area === area));
const choose = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };
/** Of all ways to pick k of the voices that answer (yes and no counted), those in which all picked agree. */
export const oneVoice = (yes, no, k) => ({ same: choose(yes, k) + choose(no, k), all: choose(yes + no, k) });
