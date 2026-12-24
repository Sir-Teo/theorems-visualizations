// Data for ECOL 7.1–7.3 and 7.11. Single published numbers, cited with credit; no table or figure is copied whole.

/** H. T. Odum 1957, Ecological Monographs 27, Fig. 7 in the corrected version reprinted by Kormondy (1965, pp. 189–190): kcal per m² per year.
 *  Living matter in g dry weight per m²: Odum 1957, Fig. 21, as redrawn by Kemp & Boynton 2004, Fig. 2. Odum calls the flows “extremely tentative”. */
export const SILVER = {
  sun: 1700000, absorbed: 410000, brought: 406, carried: 2500,
  levels: [
    { name: 'plants', taken: 20810, burnt: 11977, net: 8833, stock: 809 },
    { name: 'plant-eaters', taken: 3368, burnt: 1890, net: 1478, stock: 37 },
    { name: 'meat-eaters', taken: 383, burnt: 316, net: 67, stock: 11 },
    { name: 'top meat-eaters', taken: 21, burnt: 13, net: 6, stock: 1.5 },
  ],
  decomposersBurnt: 4600,
};

/** R. L. Lindeman 1942, Ecology 23, Tables II–IV, read in the abridged reprint in Kormondy (1965, p. 182): g-cal per cm² per year.
 *  [growth, burnt, eaten, decomposed]; `error` belongs to growth; `printed` are the totals and efficiencies (%) as printed. */
export const LINDEMAN = {
  sun: 118872,
  cedar: { name: 'Cedar Bog Lake', levels: ['plants', 'plant-eaters', 'meat-eaters'], parts: [[70.4, 23.4, 14.8, 2.8], [7.0, 4.4, 3.1, 0.3], [1.3, 1.8, 0, 0]], error: [10.14, 1.07, 0.43], total: [111.3, 14.8, 3.1], printed: [0.10, 13.3, 22.3] },
  mendota: { name: 'Lake Mendota', levels: ['plants', 'plant-eaters', 'meat-eaters', 'top meat-eaters'], parts: [[321, 107, 42, 10], [24, 15, 2.3, 0.3], [1, 1, 0.3, 0], [0.12, 0.2, 0, 0]], total: [480, 41.6, 2.3, 0.3], printed: [0.40, 8.7, 5.5, 13.0] },
};

/** Our own summary of the Global Forest Carbon Database ForC (github.com/forc-db/ForC, read 24 December 2026; Anderson-Teixeira et al. 2016, 2018).
 *  The database page calls itself open but shows no licence file, so only medians and quartiles are shipped, never its rows. Forests only, one mean per site.
 *  Mg C per ha per year. `model` and `warm` are medians, over the same sites, of the Miami rule and of its temperature curve alone (g dry matter per m² per year). */
export const FORESTS = [
  { from: -15, to: 0, n: 29, net: [1.98, 2.3, 3.71], m: 13, gross: [6.74, 7.27, 8.8], rain: 565, model: 442, warm: 442 },
  { from: 0, to: 5, n: 59, net: [2.2, 2.96, 3.64], m: 46, gross: [6.86, 9.09, 11.93], rain: 634, model: 762, warm: 762 },
  { from: 5, to: 10, n: 95, net: [4.19, 5.9, 7.66], m: 81, gross: [11.13, 13.5, 16.64], rain: 903, model: 1104, warm: 1187 },
  { from: 10, to: 15, n: 31, net: [4.9, 6.8, 8.05], m: 37, gross: [13.32, 16.49, 19.97], rain: 1400, model: 1522, warm: 1647 },
  { from: 15, to: 20, n: 28, net: [5.96, 8.45, 10.3], m: 34, gross: [13.98, 17.73, 23.18], rain: 1749, model: 1929, warm: 1995 },
  { from: 20, to: 25, n: 11, net: [8.78, 11.54, 13.58], m: 18, gross: [26.26, 31.21, 34.49], rain: 1900, model: 2150, warm: 2417 },
  { from: 25, to: 30, n: 24, net: [6.33, 9.85, 12.06], m: 22, gross: [30.82, 32.85, 37.17], rain: 1202, model: 1648, warm: 2549 },
];
/** Net divided by gross on the 139 ForC plots that have both: quartiles. */
export const PAIRS = { n: 139, q: [0.292, 0.374, 0.453] };
/** Living carbon in the sea, Gt C (Bar-On, Phillips & Milo 2018); world net production 104.9 Pg C a year, “roughly equal” on land and in the sea (Field et al. 1998). */
export const OCEAN = { makers: 1, eaters: 5, net: 104.9 / 2 };
