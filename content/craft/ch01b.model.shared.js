// Models for CRAFT 1.4–1.6: carriers of size, dividers, crossed ropes, orders of work, undoing, test plans and Sortwell’s tiles.
import { SILICA, RATIO, TEMP } from './ch01b.data.shared.js';

/* ── 1.4 ── */
/** Hand breadths in one cubit: mean of the men’s own ratios in ANSUR II. Both makers get it here. */
export const PALMS = 5.45;
/** End gap of a line stepped off n times, in per cent of one true step, after 0…k corrections of one m-th of the gap.
 *  wide: how much too wide the dividers are at first (% of a step). Stops when the gap passes a whole step: then the count itself is lost. */
export function dividerGaps(n, wide, m, k) {
  const out = [n * wide]; while (out.length <= k && Math.abs(out.at(-1)) <= 100) out.push(out.at(-1) * (m - n) / m); return out;
}
/** What repeating the correction does, decided in whole numbers. */
export const dividerLaw = (n, m) => (m === n ? 'once' : 2 * m === n ? 'flips' : 2 * m < n ? 'grows' : m < n ? 'crosses' : 'creeps');
/** Four ends of two crossed ropes: lengths 1 and b, tied at shares s and u of their lengths, spread by deg. Order A, B, C, D around. */
export function ropeEnds(b, s, u, deg) {
  const c = Math.cos(deg * Math.PI / 180), q = Math.sin(deg * Math.PI / 180); return [[-s, 0], [-u * b * c, -u * b * q], [1 - s, 0], [(1 - u) * b * c, (1 - u) * b * q]];
}
/** Inside angles of a convex polygon, in degrees. */
export const corners = (P) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], x = [a[0] - p[0], a[1] - p[1]], y = [b[0] - p[0], b[1] - p[1]]; return Math.atan2(Math.abs(x[0] * y[1] - x[1] * y[0]), x[0] * y[0] + x[1] * y[1]) * 180 / Math.PI; });
/** Name of the four-sided figure, from whole per cents and whole degrees. */
export function ropeShape(b, s, u, deg) {
  if (s === 50 && u === 50) return b === 100 ? (deg === 90 ? 'square' : 'rectangle') : deg === 90 ? 'rhombus' : 'parallelogram';
  if (s === u || s === 100 - u) return b === 100 ? 'even trapezium' : 'trapezium'; return 'uneven';
}

/* ── 1.5 ── steps: [name, name in the net, x, y in the net]; arrows: [before, after, price of breaking it]. Our own simplified lists. */
export const JOBS = {
  jug: { name: 'jug', steps: [['wedge the clay', 'wedge', 0.5, 0], ['throw the jug', 'throw', 0.3, 1], ['make the handle', 'handle', 0.8, 1.6], ['let the jug stiffen', 'stiffen', 0.3, 2], ['join the handle', 'join', 0.7, 3], ['trim the foot', 'trim', 0.2, 3], ['dry', 'dry', 0.5, 4], ['first firing', 'fire', 0.5, 5], ['glaze', 'glaze', 0.5, 6], ['glaze firing', 'glaze fire', 0.5, 7]],
    arrows: [[0, 1, 'lumps and air stay in the wall'], [0, 2, 'lumps and air stay in the handle'], [1, 3, 'there is no jug yet to stiffen'], [3, 5, 'soft clay gives way under the tool'], [3, 4, 'the soft wall gives way, and wall and handle differ in dampness'], [2, 4, 'there is no handle yet to join'], [5, 6, 'dry clay chips instead of cutting'], [4, 6, 'the damp handle still shrinks and the dry jug does not: a higher risk of cracks'], [6, 7, 'steam from damp clay can burst the wall'], [7, 8, 'raw clay softens under a wet glaze; some potters do manage it, with other recipes'], [8, 9, 'there is no glaze yet to melt']], start: [0, 1, 3, 5, 2, 6, 4, 7, 8, 9] },
  shirt: { name: 'shirt', steps: [['cut the cloth', 'cut', 0.5, 0], ['sew the shoulders', 'yoke', 0.06, 1], ['sew the front bands', 'bands', 0.33, 1.6], ['make the collar', 'collar', 0.62, 1], ['make the cuffs', 'cuffs', 0.97, 1.6], ['set the sleeves flat', 'sleeves', 0.06, 2.4], ['put the collar on', 'collar on', 0.5, 3.4], ['close the sides', 'close', 0.06, 3.8], ['put the cuffs on', 'cuffs on', 0.8, 5], ['hem', 'hem', 0.25, 5.6], ['cut the buttonholes', 'holes', 0.6, 7]],
    arrows: [[0, 1, 'there are no pieces yet to sew'], [0, 2, 'there are no pieces yet to sew'], [0, 3, 'there are no pieces yet to sew'], [0, 4, 'there are no pieces yet to sew'], [1, 5, 'the sleeve has no shoulder yet to hang on'], [1, 6, 'the neck is still open at the shoulders'], [2, 6, 'the front edges are not yet folded, so the collar has no end'], [3, 6, 'there is no collar yet to put on'], [5, 7, 'the sleeve must now be set into a closed ring: possible, but harder to reach'], [7, 8, 'the cuff is a ring and the sleeve still lies open'], [4, 8, 'there are no cuffs yet to put on'], [7, 9, 'the hem is cut through by the side seams'], [2, 9, 'the front edges are not yet folded at the hem'], [6, 10, 'the top buttonhole sits in the collar'], [8, 10, 'the last buttonholes sit in the cuffs']], start: [0, 1, 7, 2, 3, 6, 5, 4, 8, 9, 10] },
  chair: { name: 'chair', steps: [['split the log', 'split', 0.5, 0], ['shave the legs', 'legs', 0.2, 1], ['shave the rungs', 'rungs', 0.55, 1], ['shave the slats', 'slats', 0.87, 1.6], ['dry the rungs', 'dry', 0.55, 2.2], ['bore the legs', 'bore', 0.2, 2.2], ['join front and back', 'join', 0.5, 3.6], ['join the sides', 'sides', 0.5, 4.8], ['oil the frame', 'oil', 0.5, 5.9], ['weave the seat', 'seat', 0.5, 7]],
    arrows: [[0, 1, 'there is no wood yet to shave'], [0, 2, 'there is no wood yet to shave'], [0, 3, 'there is no wood yet to shave'], [2, 4, 'a rung dried first loses its fit when it is shaved'], [1, 5, 'the holes shift when the leg is shaved'], [5, 6, 'there are no holes yet for the rungs'], [4, 6, 'the damp rung shrinks in its hole and works loose'], [3, 6, 'the back is closed and the slats cannot be put in'], [6, 7, 'there are no frames yet to join'], [7, 8, 'oil on the rung ends keeps the glue off'], [7, 9, 'there is no frame yet to weave on'], [8, 9, 'the oil soils the woven seat']], start: [0, 1, 2, 5, 6, 4, 3, 7, 9, 8] },
};
/** Number of orders that respect every arrow, by sets of finished steps. */
export function countOrders(job) {
  const n = job.steps.length, need = Array(n).fill(0), ways = new Float64Array(1 << n); for (const [a, b] of job.arrows) need[b] |= 1 << a; ways[0] = 1;
  for (let s = 0; s < 1 << n; s++) if (ways[s]) for (let k = 0; k < n; k++) if (!(s >> k & 1) && (need[k] & s) === need[k]) ways[s | 1 << k] += ways[s]; return ways[(1 << n) - 1];
}
export const factorial = (n) => (n < 2 ? 1 : n * factorial(n - 1));
/** Arrows that run backwards in an order (a list of step numbers). */
export const broken = (job, order) => { const at = []; order.forEach((s, i) => { at[s] = i; }); return job.arrows.filter(([a, b]) => at[a] > at[b]); };
export const isOrder = (job, o) => Array.isArray(o) && o.length === job.steps.length && [...o].sort((a, b) => a - b).every((x, i) => x === i);
/** All steps that rest on step k, directly or through others. */
export function after(job, k) { const s = new Set([k]); let grew = true; while (grew) { grew = false; for (const [a, b] of job.arrows) if (s.has(a) && !s.has(b)) { s.add(b); grew = true; } } s.delete(k); return s; }

/* Shrinkage still to come. gap > 0: the added part ends smaller than its place. */
/** Handle on a pot: seats 100 mm apart when joined; both shrinkages in per cent of the present length. */
export const handleGap = (handle, pot, L = 100) => L * (handle - pot) / 100;
export const FIBRE = 28, OAK = 0.105, DRY = 12, TENON = 25;
/** Change of a 25 mm width of white oak from moisture m (%) to 12 %, across the grain along the rings; straight line up to 28 %. Positive: it shrinks. */
export const oakLoss = (m, width = TENON) => width * OAK * (Math.min(m, FIBRE) - DRY) / FIBRE;
export const tenonGap = (tenon, post) => oakLoss(tenon) - oakLoss(post);

/** Mistakes: made at step `at`. Phases: from step `from` on (null = at once) the repair is of this kind and starts again at step `root`.
 *  undo: nothing is lost but work; bin: the clay goes back, all work is lost; scrap: material is lost too. */
export const SLIPS = {
  jug: [{ name: 'a lump left in the clay', short: 'lump in the clay', at: 0, phases: [[null, 'bin', 0], [7, 'scrap', 0]] }, { name: 'the handle set crooked', short: 'crooked handle', at: 4, phases: [[null, 'undo', 2], [6, 'bin', 0], [7, 'scrap', 0]] }, { name: 'the glaze put on too thick', short: 'glaze too thick', at: 8, phases: [[null, 'undo', 8], [9, 'scrap', 0]] }],
  shirt: [{ name: 'the cloth cut too small', short: 'cloth too small', at: 0, phases: [[null, 'scrap', 0]] }, { name: 'left and right sleeve swapped', short: 'sleeves swapped', at: 5, phases: [[null, 'undo', 5]] }, { name: 'the collar put on crooked', short: 'crooked collar', at: 6, phases: [[null, 'undo', 6]] }],
  chair: [{ name: 'the rungs left damp', short: 'damp rungs', at: 4, phases: [[null, 'undo', 4], [6, 'glue', 4]] }, { name: 'a leg bored at a wrong angle', short: 'wrong leg angle', at: 5, phases: [[null, 'scrap', 1], [6, 'glue', 1]] }, { name: 'a slat shaved too short', short: 'slat too short', at: 3, phases: [[null, 'scrap', 3], [6, 'glue', 3]] }],
};
/** The job in the order of its list, all arrows respected. If the slip is noticed after `done` steps: which steps must be done again, and what is lost. */
export function repair(job, slip, done, opens) {
  if (done <= slip.at) return null; let ph = slip.phases[0]; for (const p of slip.phases) if (p[0] !== null && done > p[0]) ph = p;
  let [, kind, root] = ph; if (kind === 'glue') { if (opens) kind = slip.phases[0][1]; else { kind = 'scrap'; root = 0; } }
  const set = new Set([root, ...after(job, root)].filter((s) => s < done)); if (root === 0) for (let i = 0; i < done; i++) set.add(i);
  return { kind, again: [...set].sort((a, b) => a - b) };
}

/* ── 1.6 ── */
export const SUSPECTS = ['clay', 'glaze', 'coat', 'heat', 'air'], TILES = 6;
/** 25 explanations: one change alone; either of two, each enough; two that fail only together. */
export const STORIES = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) STORIES.push({ kind: i === j ? 'one' : i < j ? 'either' : 'both', a: Math.min(i, j), b: Math.max(i, j), row: i, col: j });
/** Does a tile with this set of changes (bits) fail under this explanation? */
export const fails = (st, bits) => { const p = bits >> st.a & 1, q = bits >> st.b & 1; return !!(st.kind === 'both' ? p & q : p | q); };
/** Explanations that give the same results as the true one on all fired tiles. */
export const left = (truth, plan) => STORIES.filter((s) => plan.every((bits) => fails(s, bits) === fails(truth, bits)));
export const PLANS = { one: [1, 2, 4, 8, 16, 0], rest: [30, 29, 27, 23, 15, 31], mixed: [3, 5, 9, 22, 26, 28] };
/** Batches in fixed order: first a single cause, then two that act only together, then two that are each enough, then the other 22 mixed. */
export const BATCHES = (() => { const f = (k, a, b) => STORIES.findIndex((s) => s.kind === k && s.a === a && s.b === b), first = [f('one', 2, 2), f('both', 1, 3), f('either', 0, 4)], rest = STORIES.map((_, i) => i).filter((i) => !first.includes(i)); return [...first, ...rest.map((_, i) => rest[(i * 9 + 4) % rest.length])]; })();

export const LOWEST = Math.min(...TEMP.flat());
/** Best tile on a line through (i, j): along = 'ratio' keeps silica i, 'silica' keeps ratio j. Stays on a tie unless `move`, which then goes to the tied tile. */
export function bestOnLine(i, j, along, move = false) {
  const line = along === 'ratio' ? RATIO.map((_, q) => [i, q]) : SILICA.map((_, p) => [p, j]), low = Math.min(...line.map(([p, q]) => TEMP[p][q]));
  if (TEMP[i][j] > low) return line.find(([p, q]) => TEMP[p][q] === low); if (!move) return [i, j]; return line.find(([p, q]) => TEMP[p][q] === low && !(p === i && q === j)) ?? [i, j];
}
/** Two glazes, two ratios (columns 0 and r): predicted fourth tile if the two effects simply add, and the measured one. */
export function fourTiles(a, b, r) { const T = [TEMP[a][0], TEMP[a][r], TEMP[b][0], TEMP[b][r]]; return { T, riseA: T[1] - T[0], riseB: T[3] - T[2], sum: T[1] + T[2] - T[0], miss: T[3] - (T[1] + T[2] - T[0]) }; }
