// Data for NT 7.6: Gauss's own table of lattice points, and the published history of the exponent.

/** Gauss, De nexu inter multitudinem classium… (from the papers left behind), Werke II (1863, reprint 1876), p. 271: pairs (A, number of whole-number points with x² + y² ≤ A).
 *  Public domain. Retyped from the scan at archive.org/details/werkecarlf02gausrich and confirmed by an exact recount. */
export const GAUSS = [[100, 317], [200, 633], [300, 949], [400, 1257], [500, 1581], [600, 1885], [700, 2209], [800, 2521], [900, 2821], [1000, 3149], [2000, 6293], [3000, 9425], [4000, 12581], [5000, 15705], [6000, 18853], [7000, 21993], [8000, 25137], [9000, 28269], [10000, 31417], [20000, 62845], [30000, 94237], [40000, 125629], [50000, 157093], [60000, 188453], [70000, 219901], [80000, 251305], [90000, 282697], [100000, 314197]];

/** Upper bounds: [year, numerator, denominator of the exponent of the SQUARED radius, who, kind]. Twice the fraction is the exponent of the radius.
 *  Facts from the table in Cen, Gao, Zhang & Zhang, arXiv 2610.21730, p. 2 (a secondary source), and from the preprints themselves. */
export const BOUNDS = [
  [1906, 1, 3, 'Sierpiński'], [1923, 33, 100, 'van der Corput'], [1924, 37, 112, 'Littlewood & Walfisz; Landau'], [1927, 163, 494, 'Walfisz'], [1928, 27, 82, 'Nieland'], [1934, 15, 46, 'Titchmarsh'], [1942, 13, 40, 'Hua'],
  [1963, 12, 37, 'Chen (after Yin 1962)'], [1984, 35, 108, 'Nowak'], [1985, 139, 429, 'Kolesnik'], [1988, 7, 22, 'Iwaniec & Mozzochi'], [1993, 23, 73, 'Huxley'], [2003, 131, 416, 'Huxley'],
];
/** Not refereed as far as was found on 23 December 2026: [year with month as decimals, exponent of the RADIUS, who]. */
export const PREPRINTS = [[2023.65, 0.6289663519, 'Li & Yang'], [2026.79, 209 / 335, 'Cen, Gao, Zhang & Zhang'], [2026.95, 590 / 949, 'Hu']];
/** Claimed in 2017, withdrawn on 16 July 2023. */
export const WITHDRAWN = [2017, 517 / 824, 'Bourgain & Watt'];
