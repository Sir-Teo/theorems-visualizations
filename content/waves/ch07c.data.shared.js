// Measured numbers for WAVES 7.9 and 7.10. All bare numbers, typed from page images or the text layer of the sources named here.
// Fraunhofer 1821–22, English in J. S. Ames (ed.), Prismatic and Diffraction Spectra (1898), pp. 26–27; public domain. Read on the page images (archive.org).
/** One Paris inch in millimetres. */
export const PARIS = 27.07;
/** Grating No. 1: angle from the axis [degrees, minutes, seconds] of each solar line in the orders 1, 2, 3, 4. */
export const LINES = {
  C: [[0, 42, 42.3], [1, 25, 25]],
  D: [[0, 38, 19.3], [1, 16, 38], [1, 55, 0], [2, 33, 14.7]],
  E: [[0, 34, 12.6], [1, 8, 28.3], [1, 42, 42.7], [2, 16, 59.7]],
  F: [[0, 31, 32.6], [1, 3, 10], [1, 34, 44]],
  G: [[0, 27, 57.3], [0, 55, 51.7]],
  H: [[0, 25, 42.3], [0, 51, 31.7]],
};
/** Ten wire gratings: [width of an opening, thickness of a wire, his product (opening + wire) × sine for line D], Paris inches; the product in units of 1e-8. */
export const GRATINGS = [[0.000628, 0.001324, 2176], [0.001112, 0.001817, 2177], [0.000972, 0.001964, 2176], [0.000549, 0.003359, 2178], [0.003862, 0.002021, 2174], [0.001036, 0.006759, 2175], [0.00567, 0.0061, 2174], [0.014256, 0.003299, 2174], [0.01347, 0.006999, 2173], [0.002878, 0.022486, 2173]];
/** Sodium pair in air, nm. NIST Handbook of Basic Atomic Spectroscopic Data (US government). */
export const SODIUM = [588.995, 589.5924];
// W. H. and W. L. Bragg, X Rays and Crystal Structure (1915), pp. 18–19: palladium rays on a cube face of rock salt.
export const BRAGG = { angles: [5.9, 11.85, 18.15], d: 2.81, lambda: 0.576 };
/** Palladium K-alpha, mean of the two lines weighted 2 : 1, ångström; from the photon energies in the X-Ray Data Booklet (LBNL), table 1-2. */
export const PALLADIUM = 0.5869;
