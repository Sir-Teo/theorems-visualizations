// Models for ANTHRO 1.5, 1.6, 1.7 and 1.12: small finite checks. Every world, village and society here is invented by us.

/* ── 1.5: does tolerance follow? Two societies, one practice. ── */
/** Worlds: each code says of the practice (P) and of interfering with others (I) whether it is allowed; right is set by each code (rel) or by one rule for all. */
export const TRUTHS = [{ rel: true }, ...[[1, 0], [1, 1], [0, 0], [0, 1]].map(([P, I]) => ({ rel: false, P: !!P, I: !!I }))];
export const WORLDS = TRUTHS.flatMap((t, r) => Array.from({ length: 16 }, (_, c) => ({ r, c, truth: t, A: { P: !(c & 8), I: !(c & 2) }, B: { P: !(c & 4), I: !(c & 1) } })));
/** What is allowed to a member of society s in world w. */
export const right = (w, s, act) => (w.truth.rel ? w[s][act] : w.truth[act]);
export const CLAIMS = {
  D: (w) => w.A.P !== w.B.P,
  M: (w) => w.truth.rel,
  E: (w) => !w.A.I && !w.B.I,
  U: (w) => !w.truth.rel && !w.truth.I,
  N: (w) => !right(w, 'A', 'I') && !right(w, 'B', 'I'),
};
/** Entailment by complete enumeration: worlds where all premises hold, and those among them where the conclusion fails. */
export const entails = (premises, goal) => { const holds = WORLDS.map((w) => premises.every((p) => CLAIMS[p](w))), breaks = WORLDS.map((w, i) => holds[i] && !CLAIMS[goal](w)); return { holds, breaks, n: holds.filter(Boolean).length, bad: breaks.filter(Boolean).length }; };

/* ── 1.6: a rule of tolerance applied to those who break it ── */
export const RULES = ['all', 'own', 'harm', 'first'];
/** n of five societies condemn a practice of each other one. counts: condemning is itself a practice; wrong: the rule calls its breakers wrong; hurts: condemning harms those condemned; looked: the condemners understood first.
 *  Returns the breakers, whether the rule's own verdict on them is an act that the rule forbids, and whether the rule thereby conflicts with itself. */
export function tolerate(rule, n, { counts = true, wrong = true, hurts = false, looked = false } = {}) {
  const breakers = rule === 'own' ? (n >= 1 ? [0] : []) : rule === 'first' && looked ? [] : Array.from({ length: n }, (_, i) => i);
  const forbids = rule === 'all' ? counts : rule === 'harm' ? counts && !hurts : false, verdict = wrong && breakers.length > 0;
  return { breakers, verdict, forbids, conflict: verdict && forbids };
}

/* ── 1.7: two ways of cutting the same set ── */
/** Compare two partitions, given as labels: counts of pairs that both join, both separate, only the inside separates (missed), only the outside separates (added). */
export function comparePartitions(inside, outside) {
  const out = { both: 0, apart: 0, missed: 0, added: 0, pairs: 0 };
  for (let i = 1; i < inside.length; i++) for (let j = 0; j < i; j++) { out[relation(inside, outside, i, j)]++; out.pairs++; }
  return out;
}
export const relation = (inside, outside, i, j) => { const a = inside[i] === inside[j], b = outside[i] === outside[j]; return a ? (b ? 'both' : 'added') : b ? 'missed' : 'apart'; };
/** Labels made from the chosen features of each thing. */
export const gridOf = (things, features) => things.map((t) => features.map((f) => t[f]).join('|'));

/* ── 1.12: the village ── */
/** serves[c][k]: custom c serves need k; there[c]: the custom is present. */
export const met = (serves, there) => serves[0].map((_, k) => serves.some((row, c) => there[c] && row[k]));
/** Customs whose removal alone loses a need that is met now. */
export const indispensable = (serves, there) => { const now = met(serves, there); return serves.map((_, c) => there[c] && met(serves, there.map((t, i) => t && i !== c)).some((m, k) => now[k] && !m)); };
/** Pairs of present customs whose joint removal loses a need. */
export function criticalPairs(serves, there) { const now = met(serves, there), at = there.flatMap((t, i) => (t ? [i] : [])), bad = []; let all = 0; for (let a = 0; a < at.length; a++) for (let b = a + 1; b < at.length; b++) { all++; const left = met(serves, there.map((t, i) => t && i !== at[a] && i !== at[b])); if (left.some((m, k) => now[k] && !m)) bad.push([at[a], at[b]]); } return { bad, all }; }
/** Balance of each group: `worth` for every need met, less the costs it bears. */
export const balance = (serves, there, costs, worth) => { const gain = worth * met(serves, there).filter(Boolean).length; return costs[0].map((_, g) => gain - costs.reduce((s, row, c) => s + (there[c] ? row[g] : 0), 0)); };
/** Shares of households with custom C, with custom D, and with neither, over the generations. Feedback: a household line grows by 1 + benefit (C also by its edge); without feedback every share stays. */
export function history(c0, d0, { benefit = 0.3, edge = 0, feedback = true, steps = 40 } = {}) {
  const out = [[c0, d0, Math.max(0, 1 - c0 - d0)]]; if (!feedback) { for (let t = 0; t < steps; t++) out.push([...out[0]]); return out; }
  for (let t = 0; t < steps; t++) { const [c, d, n] = out[t], a = c * (1 + benefit + edge), b = d * (1 + benefit), s = a + b + n; out.push([a / s, b / s, n / s]); }
  return out;
}
/** Forty invented villages with their own beginnings: both shares between 1% and 30%, spread evenly in two different orders. */
export const BEGINNINGS = Array.from({ length: 40 }, (_, i) => [0.01 + (0.29 * ((i * 0.6180339887498949) % 1)), 0.01 + (0.29 * ((i * 0.41421356237309515 + 0.3) % 1))]);
