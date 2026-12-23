// Published numbers for PSYCH 7.1 and 7.3. Anonymous settings and means only.

/** Wertheimer 1912, Z. Psychologie 61, Tables I (p. 179) and II (p. 180); public domain by age.
 *  All 29 rows: [observer, table, percept class, blank interval t, first exposure, second exposure, printed total, wording], times in ms.
 *  Classes: 0 both at once, 1 part motion, 2 one line moves, 3 one after the other. Printed totals are kept even where the sum is off. */
export const WERTHEIMER = [
  ['I', 1, 0, 32, 5, 5, 42, 'simultaneous'], ['I', 1, 2, 53, 7, 7, 67, 'dual whole motion'], ['I', 1, 2, 59, 7, 7, 73, 'optimal'], ['I', 1, 2, 116, 14, 14, 144, 'one line, very slow'], ['I', 1, 3, 178, 22, 22, 222, 'succession'],
  ['II', 1, 0, 36, 5, 5, 46, 'simultaneous'], ['II', 1, 2, 74, 9, 9, 92, 'optimal'],
  ['III', 1, 0, 31, 8, 8, 47, 'simultaneous'], ['III', 1, 1, 40, 10, 10, 60, 'partly simultaneous'], ['III', 1, 1, 50, 13, 13, 75, 'part motion'], ['III', 1, 2, 58, 15, 15, 87, 'dual whole turn'], ['III', 1, 2, 62, 16, 16, 93, 'optimal'], ['III', 1, 2, 64, 16, 16, 97, 'optimal'],
  ['I', 2, 2, 45, 33, 33, 111, 'optimal'],
  ['II', 2, 0, 33, 17, 8, 58, 'simultaneous'], ['II', 2, 2, 54, 28, 14, 96, 'one line turns'], ['II', 2, 2, 61, 31, 16, 108, 'slower turn'], ['II', 2, 2, 131, 67, 33, 231, 'very slow turn'], ['II', 2, 0, 45, 6, 8, 59, 'simultaneity, § 8'], ['II', 2, 2, 70, 9, 13, 94, 'one line turns'], ['II', 2, 2, 90, 11, 17, 118, 'slower turn'], ['II', 2, 3, 153, 19, 28, 200, 'succession'],
  ['III', 2, 0, 32, 15, 15, 62, 'simultaneous'], ['III', 2, 1, 45, 20, 20, 85, 'part motion'], ['III', 2, 2, 49, 22, 22, 93, 'one line turns'], ['III', 2, 1, 105, 57, 57, 200, 'part motion'], ['III', 2, 0, 32, 17, 9, 58, 'simultaneous'], ['III', 2, 2, 50, 25, 12, 87, 'one line turns'], ['III', 2, 2, 53, 28, 14, 95, 'one line turns'],
].map(([who, table, kind, t, a, b, g, words]) => ({ who, table, kind, t, a, b, g, words }));

/** Korte 1915 as reconstructed by Gepshtein & Kubovy 2007, Fig. 3; read off that figure by eye, about ±0.1 of a rating point and ±0.2°.
 *  The article is copyright ARVO: cited numbers in a redrawn plot, not an open data set. Rating 0–3, 3 = good motion; null = not tested.
 *  The three observers were the experimenters themselves and are named in the publication. */
export const KORTE = {
  gaps: [3.35, 5.1, 6.9, 8.6, 10.35, 12.1, 13.8], blanks: [183, 219, 256],
  rating: {
    Korte: [[2.5, 3, 2, 1.5, 1.2, null, null], [1.5, 2.5, 2, 1.2, null, null, null], [null, 1.2, 1.3, 1.8, 3, null, null]],
    Wulf: [[1.8, 3, 2, 1.6, 1.4, null, null], [null, 1.2, 2, 2.8, 3, 2.8, 1.5], [null, 1.3, 1.5, 2, 2.2, 2.5, 3]],
    Koffka: [[2.6, 3, 1.2, 0.8, 0, 0, 0], [0.5, 2.5, 2, 1.5, 1, null, null], [null, 1.2, 1.4, 1.8, 3, null, null]],
  },
};

/** Gepshtein & Kubovy 2007, eq. 6: S3 = 1.16 S1 − 2 T1 (degrees, seconds), T3 = 2 T1; tested S1 (degrees). */
export const LATTICE = { a: 1.16, b: 2, gaps: [0.38, 0.65, 1.1, 1.9, 3] };

/** Hershenson 1989, Fig. 1 (experiment 1, three trained people); read off the figure, error about 3%. Copyright article: cited numbers in a redrawn plot.
 *  `slopes` are the published exponents [up to 180 s, from 180 s]. */
export const HERSHENSON = {
  watched: [30, 60, 180, 300, 600, 900], tau: [6.3, 10.1, 13.9, 18.5, 24.1, 32.5], total: [15.2, 22.5, 27.7, 36.9, 51.9, 63.5],
  slopes: { total: [0.33, 0.49], tau: [0.41, 0.52] }, readingError: 0.03,
};
