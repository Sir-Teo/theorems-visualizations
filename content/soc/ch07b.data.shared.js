// Data for SOC 7.4 and 7.6.

/** Four replication projects with markets and surveys. Counts and means: Gordon, Viganola, Dreber, Johannesson and Pfeiffer (2021),
 *  "Predicting replicability", PLoS ONE 16(4), e0248780, Table 1; Creative Commons Attribution. Totals are added up here from the parts:
 *  50 replicated and 75 right calls of the markets (the table prints 51 and 76; the text of the paper has 75).
 *  n findings, `came` replicated, `market`/`survey` right calls, `price`/`belief` mean forecast. */
export const PROJECTS = [
  { key: 'rpp', name: 'psychology', n: 40, came: 15, market: 28, survey: 23, price: 0.556, belief: 0.546 },
  { key: 'eerp', name: 'economics', n: 18, came: 11, market: 11, survey: 11, price: 0.751, belief: 0.711 },
  { key: 'ml2', name: 'Many Labs 2', n: 24, came: 11, market: 18, survey: 16, price: 0.644, belief: 0.647 },
  { key: 'ssrp', name: 'social science', n: 21, came: 13, market: 18, survey: 18, price: 0.634, belief: 0.605 },
];

/** Our own runs of the model in ch07b.model.shared.js: 100 landscapes for each smoothness, teams of ten.
 *  Rows: [smoothness, mean score of the random team minus that of the blue team, its standard deviation between landscapes, landscapes won by the random team].
 *  same: the ten best agents; sets: the ten best with ten different step sets; other: the ten best of another, independent landscape. */
export const SWEEP = {
  same: [[1, 1.99, 1.09, 100], [2, 1.65, 1.04, 96], [3, 0.86, 0.74, 88], [4, 0.05, 0.73, 57], [5, -0.34, 0.65, 34], [6, -0.43, 0.62, 28], [7, -0.51, 0.67, 21], [8, -0.39, 0.58, 28], [9, -0.44, 0.47, 15], [10, -0.31, 0.47, 27]],
  sets: [[1, 0.49, 0.47, 88], [2, 0.22, 0.58, 69], [3, -0.22, 0.63, 34], [4, -0.48, 0.68, 28], [5, -0.63, 0.65, 17], [6, -0.59, 0.60, 13], [7, -0.62, 0.67, 14], [8, -0.46, 0.58, 20], [9, -0.49, 0.47, 13], [10, -0.35, 0.47, 24]],
  other: [[1, 2.47, 1.40, 99], [2, 2.17, 1.30, 98], [3, 0.94, 0.86, 91], [4, 0.20, 0.83, 59], [5, -0.23, 0.67, 40], [6, -0.30, 0.61, 36], [7, -0.31, 0.69, 30], [8, -0.22, 0.57, 41], [9, -0.30, 0.50, 24], [10, -0.18, 0.46, 36]],
};
