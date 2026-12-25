// Models for AGRI 1.1 to 1.4. Pure functions, no drawing.
import { CROPS, CASSIDY, HAMLETS, FARM_CLASSES } from './ch01.data.shared.js';
export const sum = (xs) => xs.reduce((a, b) => a + b, 0);
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ── 1.1 One harvest, many yardsticks ── */
export const KEYS = Object.keys(CROPS);
export const YARDSTICKS = {
  mass: { label: 'tonnes', unit: 'million t' }, area: { label: 'hectares', unit: 'million ha' }, energy: { label: 'food energy', unit: 'trillion kcal' },
  protein: { label: 'protein', unit: 'million t' }, money: { label: 'money', unit: 'billion US$' }, dense: { label: 'energy per hectare', unit: 'million kcal per ha' },
};
/** Value of a crop under a yardstick, in the unit above; null when the place does not grow it or FAOSTAT prints no figure. */
export function value(key, crop, place = 'world') {
  const c = CROPS[crop], d = c[place]; if (!d) return null; const [kt, kha, usd] = d;
  if (key === 'mass') return kt / 1e3; if (key === 'area') return kha / 1e3; if (key === 'money') return usd === null ? null : usd / 1e3;
  if (key === 'energy') return (kt * 1e3 * c.kcal * 1e4) / 1e12; if (key === 'protein') return (kt * c.protein) / 1e5;
  return (kt * c.kcal * 1e4) / kha / 1e6;
}
/** All crops with a figure, largest first. */
export const ranking = (key, place = 'world') => KEYS.map((k) => ({ k, x: value(key, k, place) })).filter((r) => r.x !== null).sort((a, b) => b.x - a.x);
/** 1 + the number of crops ahead; null without a figure. */
export function rankOf(key, crop, place = 'world') { const x = value(key, crop, place); return x === null ? null : 1 + KEYS.filter((k) => value(key, k, place) > x).length; }
const MIXED = ['energy', 'protein', 'money'];
/** Crops with all three figures, each figure as a share of the total of this list. */
export function shares(place = 'world') {
  const ks = KEYS.filter((k) => MIXED.every((m) => value(m, k, place) !== null)), tot = MIXED.map((m) => sum(ks.map((k) => value(m, k, place))));
  return ks.map((k) => ({ k, s: MIXED.map((m, i) => value(m, k, place) / tot[i]) }));
}
/** Score = weighted mean of the three shares, weights any numbers ≥ 0 that are not all 0. */
export function mix(list, w) { const W = sum(w); return list.map(({ k, s }) => ({ k, s, x: sum(s.map((a, i) => a * w[i])) / W })).sort((a, b) => b.x - a.x); }
/** Crops that are ahead on all three measures: they stay ahead at every mix. */
export const beatenBy = (list, crop) => { const c = list.find((r) => r.k === crop); return c ? list.filter((r) => r.k !== crop && r.s.every((x, i) => x > c.s[i])).map((r) => r.k) : null; };
/** Best place of a crop over all mixes with whole weights that add up to n. */
export function bestPlace(list, crop, n = 60) { const c = list.find((r) => r.k === crop); let best = Infinity; for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const w = [i, j, n - i - j], f = (r) => r.s[0] * w[0] + r.s[1] * w[1] + r.s[2] * w[2], x = f(c); let p = 1; for (const r of list) if (f(r) > x) p++; if (p < best) best = p; } return best; }

/* ── 1.2 People fed from one hectare ── */
/** People fed per hectare. Shares and efficiency in %. */
export function deliver({ produced, feed, other, eff }) { const food = 100 - feed - other, back = (feed * eff) / 100; return { food, plant: (produced * food) / 100, animal: (produced * back) / 100, lost: (produced * (feed - back)) / 100, fuel: (produced * other) / 100, fed: (produced * (food + back)) / 100, share: food + back }; }
/** Efficiency (%) that turns the printed shares into the printed people fed. */
export const needed = (c) => ((c.delivered / c.produced) * 100 - c.food) / c.feed * 100;
/** The same, for every value that rounds to the printed ones (people ±0.05, shares ±0.5). */
export function neededRange(c) { const all = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) for (const e of [-1, 1]) all.push((((c.delivered + 0.05 * a) / (c.produced + 0.05 * b)) * 100 - (c.food + 0.5 * d)) / (c.feed + 0.5 * e) * 100); return [Math.max(0, Math.min(...all)), Math.max(...all)]; }
/** A ration of 1,000 kcal: `edible` % of it people could have eaten. Whole-number arithmetic, so a balance of 0 is exact. */
export const ration = (edible, eff) => ({ spent: 10 * edible, back: 10 * eff, net: 10 * (eff - edible) });
export const PLACES = Object.keys(CASSIDY);

/* ── 1.3 A farm as a web ── */
// Boxes [name, x, y, speed, outside?]; x, y in 0..1. speed: part of the gap to the new level that is closed in one year.
// Arrows [from, to, kind, what, weight]: the part of that need of the receiving box that the arrow covers. What is missing to 1 comes from stores or neighbours.
// Every weight and speed is invented for this page.
export const WEBS = {
  andes: { name: 'Andes: potatoes and llamas', crop: ['field'], boxes: { pasture: ['pasture', 0.5, 0, 1, true], llamas: ['llamas', 0.5, 0.3, 0.5], sheep: ['sheep', 0.88, 0.2, 0.5], hearth: ['hearth', 0.12, 0.5, 1], field: ['potato field', 0.88, 0.55, 0.4], home: ['household', 0.12, 1, 0.8], market: ['trade', 0.88, 1, 0.8] },
    arrows: [['pasture', 'llamas', 'food', 'grass', 0.9], ['pasture', 'sheep', 'food', 'grass', 0.9], ['llamas', 'hearth', 'fuel', 'dung to burn', 0.6], ['pasture', 'hearth', 'fuel', 'shrubs', 0.2], ['llamas', 'field', 'soil', 'dung', 0.2], ['sheep', 'field', 'soil', 'dung', 0.4], ['hearth', 'field', 'soil', 'ash', 0.1], ['home', 'field', 'work', 'work', 0.8], ['home', 'llamas', 'work', 'herding', 0.6], ['hearth', 'home', 'fuel', 'cooked meals', 0.7], ['field', 'home', 'food', 'potatoes', 0.6], ['llamas', 'market', 'cash', 'wool and loads', 0.5], ['field', 'market', 'cash', 'potatoes', 0.3], ['market', 'home', 'food', 'maize', 0.3]] },
  java: { name: 'West Java: garden, rice, pond', crop: ['paddy', 'garden'], boxes: { garden: ['home garden', 0.12, 0.2, 0.4], animals: ['hens, sheep', 0.5, 0, 0.6], paddy: ['rice field', 0.88, 0.2, 0.6], pond: ['fishpond', 0.12, 0.65, 0.6], shop: ['shop', 0.88, 0.65, 1], home: ['household', 0.5, 1, 0.8] },
    arrows: [['garden', 'animals', 'food', 'leaves', 0.5], ['paddy', 'animals', 'food', 'straw and bran', 0.3], ['animals', 'garden', 'soil', 'dung', 0.3], ['pond', 'garden', 'soil', 'mud', 0.3], ['animals', 'paddy', 'soil', 'dung', 0.1], ['shop', 'paddy', 'soil', 'fertiliser', 0.8], ['home', 'pond', 'food', 'kitchen scraps', 0.6], ['home', 'garden', 'work', 'work', 0.7], ['home', 'paddy', 'work', 'work', 0.8], ['home', 'shop', 'cash', 'wages', 0.5], ['garden', 'shop', 'cash', 'fruit sold', 0.4], ['paddy', 'home', 'food', 'rice', 0.5], ['garden', 'home', 'food', 'fruit, greens', 0.15], ['pond', 'home', 'food', 'fish', 0.05], ['shop', 'home', 'food', 'bought food', 0.3]] },
  sahel: { name: 'Sahel: millet and cattle', crop: ['field'], boxes: { range: ['rangeland', 0.5, 0, 1, true], herd: ['herds', 0.12, 0.25, 0.5], camp: ['herders’ camp', 0.12, 0.75, 0.8], field: ['millet field', 0.88, 0.25, 0.4], village: ['village', 0.88, 0.75, 0.8], market: ['market', 0.5, 1, 0.8] },
    arrows: [['range', 'herd', 'food', 'grass', 0.6], ['field', 'herd', 'food', 'stubble', 0.3], ['camp', 'herd', 'work', 'herding', 0.9], ['herd', 'field', 'soil', 'manure', 0.5], ['village', 'field', 'work', 'work', 0.9], ['field', 'village', 'food', 'grain', 0.7], ['market', 'village', 'food', 'bought food', 0.2], ['herd', 'camp', 'food', 'milk', 0.4], ['village', 'camp', 'food', 'grain for manure', 0.4], ['herd', 'market', 'cash', 'animals sold', 0.5], ['field', 'market', 'cash', 'grain sold', 0.3]] },
  iowa: { name: 'Iowa: maize for sale', crop: ['field'], boxes: { supplier: ['supplier', 0.12, 0.2, 1], field: ['maize field', 0.5, 0, 0.6], soil: ['soil', 0.88, 0.2, 0.2], sold: ['grain sold', 0.88, 0.65, 1], account: ['farm account', 0.5, 1, 0.8], home: ['household', 0.12, 0.65, 0.8] },
    arrows: [['supplier', 'field', 'soil', 'fertiliser', 0.7], ['soil', 'field', 'soil', 'soil nitrogen', 0.3], ['field', 'soil', 'soil', 'stalks', 0.7], ['field', 'sold', 'food', 'grain', 1], ['sold', 'account', 'cash', 'payment', 0.9], ['account', 'supplier', 'cash', 'payment', 0.9], ['account', 'home', 'cash', 'income', 0.7], ['home', 'field', 'work', 'work', 0.7]] },
};
export const YEARS = 15, FEELS = 0.95;
/** Levels of all boxes, year 0 (all 1) to YEARS. cut: index of the arrow taken away, −1 for none. sack: bought nitrogen fills the soil need of the crop fields.
 * Rule: a box heads for its scarcest need; within one need the arrows add up. Levels stay between 0 and 1. */
export function run(web, cut = -1, sack = false, years = YEARS) {
  const W = WEBS[web], ks = Object.keys(W.boxes), out = [Object.fromEntries(ks.map((k) => [k, 1]))];
  for (let t = 1; t <= years; t++) {
    const x = out[t - 1], y = {};
    for (const k of ks) {
      const needs = {}; W.arrows.forEach(([a, b, kind, , w], i) => { if (b === k) (needs[kind] ??= []).push(w * (i === cut ? 0 : x[a]) - w); });
      const goal = Math.min(1, ...Object.entries(needs).map(([kind, d]) => (kind === 'soil' && sack && W.crop.includes(k) ? 1 : 1 + sum(d))));
      y[k] = clamp(x[k] + W.boxes[k][3] * (goal - x[k]), 0, 1);
    }
    out.push(y);
  }
  return out;
}
/** First year in which each box is below 95% of its old level; null if never. */
export const firstFelt = (runs) => Object.fromEntries(Object.keys(runs[0]).map((k) => { const t = runs.findIndex((x) => x[k] < FEELS); return [k, t < 0 ? null : t]; }));
/** Mean loss (0..1) over the boxes inside the farm after the last year, for every arrow cut in turn. */
export function damage(web, sack) { const W = WEBS[web], ks = Object.keys(W.boxes).filter((k) => !W.boxes[k][4]); return W.arrows.map((_, i) => { const end = run(web, i, sack).at(-1); return 1 - sum(ks.map((k) => end[k])) / ks.length; }); }

/** Nitrogen account of a hamlet, kg per ha and year. people: count the food they buy. reuse: none, mud, waste, both (Table 10). loss: what the reader assumes leaks away.
 * With people left out, their waste is an inflow that replaces as much fertiliser: only the mud then lowers the surplus. */
export function account(hamlet, { people = true, reuse = 'none', loss = 0 } = {}) {
  const h = HAMLETS[hamlet], ha = h.m2 / 1e4, rows = Object.entries(h.rows).filter(([k]) => people || k !== 'people');
  const net = sum(rows.map(([, r]) => r[2])) / ha, saved = h.saved[people ? reuse : { waste: 'none', both: 'mud' }[reuse] ?? reuse], surplus = net - saved; return { rows, net, saved, surplus, loss, left: surplus - loss, bought: h.rows.people[0] / ha };
}

/* ── 1.4 Farms and their land ── */
/** Cumulative shares [upper limit, farms, land], from [0, 0, 0] to [Infinity, 1, 1]. */
export function lorenz(classes = FARM_CLASSES) { const N = sum(classes.map((c) => c[1])), A = sum(classes.map((c) => c[2])); let n = 0, a = 0; return [[0, 0, 0], ...classes.map(([u, h, l]) => [u, (n += h) / N, (a += l) / A])]; }
export const gini = (L) => 1 - sum(L.slice(1).map(([, f, l], i) => (f - L[i][1]) * (l + L[i][2])));
/** Two invented countries. land: country A’s part of all land; small: part of A’s land in small farms; smallB: the same in B; times: value per ha in A, B = 1; inside: value per ha of small against large farms within each country. */
export function twoCountries({ land, small, smallB, times, inside }) {
  const c = [[land, small, times], [1 - land, smallB, 1]].map(([l, s, v]) => { const big = v / (s * inside + 1 - s); return { l, s, v, big, little: big * inside, foodSmall: l * s * big * inside, food: l * v }; });
  const L = sum(c.map((x) => x.l * x.s)), F = sum(c.map((x) => x.foodSmall)), T = sum(c.map((x) => x.food)); return { c, landShare: L, foodShare: F / T, ratio: (F / L) / ((T - F) / (1 - L)) };
}
