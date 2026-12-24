// Data for SOC 8.1 and 8.3.
/* Mean share of tokens (in %) given to the group account in rounds 1–10, read off figures 6 and 11 of R. M. Isaac, J. M. Walker and A. W. Williams,
 * Group size and the voluntary provision of public goods, Journal of Public Economics 54 (1994) 1–36, by us; reading error about 1 point.
 * Key: own return per token, then group size. Extra-credit sessions only. `runs`: number of experiments (their table 1). Means of groups; nothing about single people. */
export const GIVEN = {
  0.3: {
    4: { runs: 17, y: [31.2, 19.1, 21.2, 17.1, 22.5, 17.2, 13.6, 11.8, 12.4, 14.6] }, 10: { runs: 16, y: [42.5, 34, 32.8, 26.6, 29.2, 21.8, 20.7, 18, 20.5, 14.9] },
    40: { runs: 6, y: [47.3, 41.4, 50.1, 42.9, 49.3, 42.9, 47.1, 36.2, 41, 40.3] }, 100: { runs: 3, y: [48.5, 40.1, 46.5, 40.1, 42.7, 38.5, 37.7, 35.1, 37.8, 35.2] },
  },
  0.75: {
    4: { runs: 10, y: [48.2, 38.4, 50.2, 42.3, 48.2, 45.3, 44, 40.4, 40.6, 33] }, 10: { runs: 10, y: [46.6, 42.8, 50, 38.9, 45.6, 44.4, 45.4, 37.9, 44.5, 43.8] },
    40: { runs: 6, y: [44.1, 38.3, 42.1, 38.8, 42.3, 37.5, 39.7, 37.3, 36.4, 32.9] }, 100: { runs: 3, y: [43.6, 37.5, 41.9, 37.5, 40.7, 36, 36.8, 34.4, 35.2, 33.9] },
  },
  0.03: { 40: { runs: 6, y: [37.2, 26, 25.1, 15.7, 17.9, 15.3, 15, 11.6, 11.6, 9.9] } },
};
/* Northern cod, NAFO divisions 2J3KL: reported landings of all countries (t), 1954–1993, and total allowable catch (t), 1973–1993.
 * Source: P. M. Regular et al., Assessment of the Northern Cod Stock in NAFO Divisions 2J3KL in 2024, DFO Research Document 2025/048, table 1.
 * Contains information licensed under the Open Government Licence – Canada. */
export const LANDINGS = [315843, 232858, 236210, 254456, 206710, 359572, 467802, 505105, 507026, 509209, 602651, 545035, 524505, 611764, 810014, 753690, 520226, 439518, 458295, 354509, 372650, 287508, 214220, 172720, 138559, 166899, 175788, 170748, 229774, 232345, 232471, 231293, 266713, 239924, 268677, 253990, 219452, 172012, 40956, 11392];
export const LIMITS = [666000, 657000, 554000, 300000, 160000, 135000, 180000, 180000, 200000, 230000, 260000, 266000, 266000, 266000, 256000, 266000, 235000, 199262, 190000, 0, 0];
